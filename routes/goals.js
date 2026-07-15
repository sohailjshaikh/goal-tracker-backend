const express = require('express');
const router = express.Router();
const protect = require('../middleware/authMiddleware');
const { createGoal, getGoals, updateProgress, deleteGoal } = require('../controllers/goalController');

router.use(protect); // every route below this requires a valid JWT token

router.get('/', getGoals);
router.post('/', createGoal);
router.patch('/:id/progress', updateProgress);
router.delete('/:id', deleteGoal);

module.exports = router;    