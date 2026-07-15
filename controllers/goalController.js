const Goal = require('../models/Goal');
const { calculatePeriod, checkAndResetGoal } = require('../utils/resetLogic');

// CREATE a new goal
const createGoal = async (req, res) => {
  try {
    const { title, type, targetValue, unit } = req.body;

    if (!title || !type || !targetValue) {
      return res.status(400).json({ message: 'Please provide title, type, and targetValue' });
    }

    if (!['daily', 'weekly', 'monthly'].includes(type)) {
      return res.status(400).json({ message: 'Type must be daily, weekly, or monthly' });
    }

    const { periodStart, periodEnd } = calculatePeriod(type);

    const goal = new Goal({
      userId: req.userId,
      title,
      type,
      targetValue,
      unit: unit || '',
      periodStart,
      periodEnd
    });

    await goal.save();

    res.status(201).json({ message: 'Goal created successfully', goal });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// GET all goals for the logged-in user (auto-resets expired ones first)
const getGoals = async (req, res) => {
  try {
    let goals = await Goal.find({ userId: req.userId });

    // Check each goal for reset before returning
    goals = await Promise.all(goals.map(goal => checkAndResetGoal(goal)));

    res.status(200).json({ goals });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// UPDATE progress on a goal
const updateProgress = async (req, res) => {
  try {
    const { amount } = req.body;

    if (amount === undefined) {
      return res.status(400).json({ message: 'Please provide an amount to add' });
    }

    const goal = await Goal.findOne({ _id: req.params.id, userId: req.userId });

    if (!goal) {
      return res.status(404).json({ message: 'Goal not found' });
    }

    goal.currentProgress += Number(amount);

    if (goal.currentProgress >= goal.targetValue) {
      goal.status = 'completed';
    }

    await goal.save();

    res.status(200).json({ message: 'Progress updated', goal });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// DELETE a goal
const deleteGoal = async (req, res) => {
  try {
    const goal = await Goal.findOneAndDelete({ _id: req.params.id, userId: req.userId });

    if (!goal) {
      return res.status(404).json({ message: 'Goal not found' });
    }

    res.status(200).json({ message: 'Goal deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = { createGoal, getGoals, updateProgress, deleteGoal };