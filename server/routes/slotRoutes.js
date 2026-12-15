const express = require('express');
const router = express.Router();
const {
  createSlot,
  listSlots,
  holdSlot,
  confirmHold,
} = require('../controllers/slotController');

router.post('/slots', createSlot);
router.get('/slots', listSlots);
router.post('/slots/:id/hold', holdSlot);
router.post('/slots/:id/confirm', confirmHold);

module.exports = router;