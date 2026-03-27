const express = require('express');
const router = express.Router();
const { logMood, getMoodHistory, getMoodAnalytics, getMoodPrediction, deleteMoodLog } = require('../controllers/moodController');
const { protect } = require('../middleware/auth');

router.use(protect);
router.post('/', logMood);
router.get('/', getMoodHistory);
router.get('/analytics', getMoodAnalytics);
router.get('/predict', getMoodPrediction);
router.delete('/:id', deleteMoodLog);

module.exports = router;
