const History = require('../models/History');

const getHistory = async (req, res) => {
  try {
    const history = await History.find({ userId: req.userId }).sort({ createdAt: -1 });
    res.status(200).json({ history });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const getStreak = async (req, res) => {
  try {
    const dailyHistory = await History.find({
      userId: req.userId,
      type: 'daily',
      wasCompleted: true
    }).sort({ periodStart: -1 });

    let streak = 0;
    let expectedDate = new Date();
    expectedDate.setHours(0, 0, 0, 0);

    for (const entry of dailyHistory) {
      const entryDate = new Date(entry.periodStart);
      entryDate.setHours(0, 0, 0, 0);

      const diffDays = Math.round((expectedDate - entryDate) / (1000 * 60 * 60 * 24));

      if (diffDays === 0 || diffDays === 1) {
        streak++;
        expectedDate = entryDate;
      } else if (diffDays > 1) {
        break;
      }
    }

    res.status(200).json({ streak });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = { getHistory, getStreak };