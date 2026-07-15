const History = require('../models/History');

// Calculates the periodStart and periodEnd for a goal based on its type
const calculatePeriod = (type, fromDate = new Date()) => {
  const now = new Date(fromDate);
  let periodStart, periodEnd;

  if (type === 'daily') {
    periodStart = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0);
    periodEnd = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 0);
  }

  else if (type === 'weekly') {
    const dayOfWeek = now.getDay();
    const diffToMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
    periodStart = new Date(now.getFullYear(), now.getMonth(), now.getDate() - diffToMonday, 0, 0, 0);
    periodEnd = new Date(periodStart);
    periodEnd.setDate(periodStart.getDate() + 7);
  }

  else if (type === 'monthly') {
    periodStart = new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0);
    periodEnd = new Date(now.getFullYear(), now.getMonth() + 1, 1, 0, 0, 0);
  }

  return { periodStart, periodEnd };
};

// Checks a single goal: if its period has ended, archive it and reset it
const checkAndResetGoal = async (goal) => {
  const now = new Date();

  if (now < goal.periodEnd) {
    // Period hasn't ended yet, nothing to do
    return goal;
  }

  // Period has ended — archive the current state into History
  const wasCompleted = goal.currentProgress >= goal.targetValue;

  await History.create({
    userId: goal.userId,
    goalId: goal._id,
    title: goal.title,
    type: goal.type,
    targetValue: goal.targetValue,
    finalProgress: goal.currentProgress,
    wasCompleted,
    periodStart: goal.periodStart,
    periodEnd: goal.periodEnd
  });

  // Calculate the new period starting from now
  const { periodStart, periodEnd } = calculatePeriod(goal.type, now);

  goal.currentProgress = 0;
  goal.periodStart = periodStart;
  goal.periodEnd = periodEnd;
  goal.status = 'active';

  await goal.save();

  return goal;
};

module.exports = { calculatePeriod, checkAndResetGoal };