const express = require('express');
const auth = require('../middleware/auth');
const {
  createSlot,
  listSlots,
  holdSlot,
  confirmHold,
  cancelSlot,
} = require('../controllers/slotController');

const router = express.Router();

router.post('/slots', auth, auth.requireAdmin, createSlot);
router.get('/slots', listSlots);
router.post('/slots/:id/hold', auth, holdSlot);
router.post('/slots/:id/confirm', auth, confirmHold);
router.post('/slots/:id/cancel', auth, cancelSlot);

module.exports = router;