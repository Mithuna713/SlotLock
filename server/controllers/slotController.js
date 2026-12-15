const Slot = require('../models/Slot');

const getUserName = (req) => {
  const name = req.body?.userName;
  return typeof name === 'string' ? name.trim() : '';
};

// Why did the update match nothing: missing slot, or not allowed?
const sendRejection = async (res, id, message) => {
  const exists = await Slot.exists({ _id: id });
  res.status(exists ? 409 : 404).json({ message: exists ? message : 'Slot not found' });
};

const createSlot = async (req, res) => {
  const { resource, startTime } = req.body || {};
  const slot = await Slot.create({ resource, startTime });
  res.status(201).json({ data: slot });
};

const listSlots = async (req, res) => {
  const now = new Date();
  const slots = await Slot.find().sort({ startTime: 1 }).lean();
  const data = slots.map((s) =>
    s.status === 'held' && s.holdExpiresAt <= now
      ? { ...s, status: 'available', heldBy: null, holdExpiresAt: null }
      : s
  );
  res.json({ data });
};

const holdSlot = async (req, res) => {
  const { id } = req.params;
  const userName = getUserName(req);
  if (!userName) return res.status(400).json({ message: 'userName is required' });

  const now = new Date();
  // Check and update happen in one step, so only one request can win
  const slot = await Slot.findOneAndUpdate(
    {
      _id: id,
      $or: [{ status: 'available' }, { status: 'held', holdExpiresAt: { $lte: now } }],
    },
    { status: 'held', heldBy: userName, holdExpiresAt: new Date(now.getTime() + 2 * 60 * 1000) },
    { returnDocument: 'after' }
  );

  if (!slot) return sendRejection(res, id, 'Slot is already held or booked');
  res.json({ data: slot });
};

const confirmHold = async (req, res) => {
  const { id } = req.params;
  const userName = getUserName(req);
  if (!userName) return res.status(400).json({ message: 'userName is required' });

  const slot = await Slot.findOneAndUpdate(
    { _id: id, status: 'held', heldBy: userName, holdExpiresAt: { $gt: new Date() } },
    { status: 'booked', bookedBy: userName, holdExpiresAt: null },
    { returnDocument: 'after' }
  );

  if (!slot) return sendRejection(res, id, 'Hold expired or belongs to someone else');
  res.json({ data: slot });
};

module.exports = { createSlot, listSlots, holdSlot, confirmHold };