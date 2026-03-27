const express = require('express');
const router = express.Router();
const { createEntry, getEntries, getEntry, updateEntry, deleteEntry, getDailyPrompt } = require('../controllers/journalController');
const { protect } = require('../middleware/auth');

router.use(protect);
router.get('/prompt', getDailyPrompt);
router.post('/', createEntry);
router.get('/', getEntries);
router.get('/:id', getEntry);
router.put('/:id', updateEntry);
router.delete('/:id', deleteEntry);

module.exports = router;
