const express = require('express');
const router = express.Router();
const { getRecommendations, getMindGarden, getBadges } = require('../controllers/wellnessController');
const { protect } = require('../middleware/auth');

router.use(protect);
router.get('/recommendations', getRecommendations);
router.get('/garden', getMindGarden);
router.get('/badges', getBadges);

module.exports = router;
