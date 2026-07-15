const express = require('express');
const router = express.Router();
const protect = require('../middleware/authMiddleware');
const { getHistory, getStreak } = require('../controllers/historyController');

router.use(protect);
router.get('/', getHistory);
router.get('/streak', getStreak);

module.exports = router;