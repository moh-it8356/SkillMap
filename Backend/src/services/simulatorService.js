const db = require('../config/db');
const { getReadinessReport } = require('./readinessService');

function simulateCareerProgression(userId, hoursPerWeek = 15, targetRoleId = null) {
  const readiness = getReadinessReport(userId, targetRoleId);
  const remainingPercent = Math.max(0, 100 - readiness.compositeScore);

  // Assumption: ~10 study hours required per 1% readiness improvement
  const totalHoursNeeded = remainingPercent * 10;
  const validHoursPerWeek = Math.max(1, Number(hoursPerWeek) || 15);
  const weeksToReady = Math.ceil(totalHoursNeeded / validHoursPerWeek);
  const monthsToReady = Math.round((weeksToReady / 4.33) * 10) / 10;

  // Base market salary estimates in INR LPA (or USD)
  const salaryMap = {
    'Full Stack Developer': { entry: '6.5 - 9.0 LPA', senior: '18 - 28 LPA' },
    'Frontend Developer': { entry: '5.5 - 8.0 LPA', senior: '15 - 24 LPA' },
    'Backend Developer': { entry: '6.5 - 9.5 LPA', senior: '18 - 30 LPA' },
    'Data Scientist': { entry: '7.5 - 11.0 LPA', senior: '22 - 35 LPA' },
    'DevOps Engineer': { entry: '7.0 - 10.5 LPA', senior: '20 - 32 LPA' },
  };

  const title = readiness.jobRole.title || 'Full Stack Developer';
  const salaryRange = salaryMap[title] || { entry: '6.0 - 8.5 LPA', senior: '16 - 25 LPA' };

  return {
    jobRole: readiness.jobRole,
    currentReadiness: readiness.compositeScore,
    simulationParameters: {
      hoursPerWeek: validHoursPerWeek,
      estimatedHoursRemaining: totalHoursNeeded,
      estimatedWeeksToJobReady: weeksToReady,
      estimatedMonthsToJobReady: monthsToReady,
    },
    projectedTimeline: [
      { month: 1, projectedReadiness: Math.min(100, Math.round(readiness.compositeScore + (validHoursPerWeek * 4.33) / 10)) },
      { month: 2, projectedReadiness: Math.min(100, Math.round(readiness.compositeScore + (validHoursPerWeek * 8.66) / 10)) },
      { month: 3, projectedReadiness: Math.min(100, Math.round(readiness.compositeScore + (validHoursPerWeek * 13) / 10)) },
    ],
    marketCompensation: salaryRange,
  };
}

module.exports = {
  simulateCareerProgression,
};
