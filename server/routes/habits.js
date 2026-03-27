const express = require('express');
const router = express.Router();
const { logHabit, getHabits, getTodayHabits } = require('../controllers/habitsController');
const { protect } = require('../middleware/auth');

router.use(protect);
router.post('/', logHabit);
router.get('/', getHabits);
router.get('/today', getTodayHabits);

module.exports = router;
