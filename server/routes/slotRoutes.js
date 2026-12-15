const express = require('express');
const auth = require('../middleware/auth');
const { createSlot, listSlots, holdSlot, confirmHold } = require('../controllers/slotController');

const router = express.Router();

router.post('/slots', auth, auth.requireAdmin, createSlot);
router.get('/slots', listSlots);
router.post('/slots/:id/hold', auth, holdSlot);
router.post('/slots/:id/confirm', auth, confirmHold);

module.exports = router;