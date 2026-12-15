const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const fail = (status, message) => Object.assign(new Error(message), { status });

const isAdmin = (email) =>
  (process.env.ADMIN_EMAILS || '')
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean)
    .includes(email);
const roleOf = (user) => (isAdmin(user.email) ? 'admin' : 'user');

const sign = (user) =>
  jwt.sign({ id: user._id, name: user.name, role: roleOf(user) }, process.env.JWT_SECRET, { expiresIn: '7d' });
const publicUser = (u) => ({ id: u._id, name: u.name, email: u.email, role: roleOf(u) });

const register = async (req, res, next) => {
  try {
    const name = String(req.body?.name || '').trim();
    const email = String(req.body?.email || '').trim().toLowerCase();
    const password = String(req.body?.password || '');

    if (!name) throw fail(400, 'Name is required');
    if (!/^\S+@\S+\.\S+$/.test(email)) throw fail(400, 'Enter a valid email');
    if (password.length < 6) throw fail(400, 'Password must be at least 6 characters');
    if (await User.exists({ email })) throw fail(409, 'Email is already registered');
    if (await User.exists({ name })) throw fail(409, 'That name is taken, choose another');

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({ name, email, passwordHash });
    res.status(201).json({ token: sign(user), user: publicUser(user) });
  } catch (err) {
    next(err.code === 11000 ? fail(409, 'Email or name is already registered') : err);
  }
};

const login = async (req, res, next) => {
  try {
    const email = String(req.body?.email || '').trim().toLowerCase();
    const password = String(req.body?.password || '');

    const user = await User.findOne({ email });
    const ok = user && (await bcrypt.compare(password, user.passwordHash));
    if (!ok) throw fail(401, 'Wrong email or password');

    res.json({ token: sign(user), user: publicUser(user) });
  } catch (err) {
    next(err);
  }
};

const me = (req, res) => res.json({ user: req.user });

module.exports = { register, login, me };