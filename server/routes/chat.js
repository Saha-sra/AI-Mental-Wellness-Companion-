const express = require('express');
const router = express.Router();
const { sendMessage, getHistory, getConversation, clearHistory } = require('../controllers/chatController');
const { protect } = require('../middleware/auth');
const rateLimit = require('express-rate-limit');

const chatLimiter = rateLimit({
  windowMs: 1 * 60 * 1000,
  max: 20,
  message: { error: 'Slow down! Maximum 20 messages per minute.' },
});

router.use(protect);
router.post('/message', chatLimiter, sendMessage);
router.get('/history', getHistory);
router.get('/history/:id', getConversation);
router.delete('/history', clearHistory);

module.exports = router;
