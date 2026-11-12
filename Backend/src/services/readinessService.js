const db = require('../config/db');
const { calculateSkillGap } = require('./skillGapService');

function getReadinessReport(userId, targetRoleId = null) {
  let roleId = targetRoleId;
  if (!roleId) {
    const activeRoadmap = db.get("SELECT job_role_id FROM learning_roadmaps WHERE user_id = ? AND status = 'active'", [userId]);
    if (activeRoadmap) {
      roleId = activeRoadmap.job_role_id;
    } else {
      const firstRole = db.get('SELECT id FROM job_roles LIMIT 1');
      roleId = firstRole ? firstRole.id : 1;
    }
  }

  const gap = calculateSkillGap(userId, roleId);

  // Roadmap factor
  const activeRoadmap = db.get("SELECT progress_percent FROM learning_roadmaps WHERE user_id = ? AND status = 'active'", [userId]);
  const roadmapScore = activeRoadmap ? activeRoadmap.progress_percent : 0;

  // Composite readiness formula:
  // 60% Skill gap coverage + 40% Roadmap completion
  const compositeScore = Math.round((gap.readinessScore * 0.6) + (roadmapScore * 0.4));

  let tier = 'Early Learner';
  let recommendation = 'Focus on building fundamental skills and completing foundational roadmap milestones.';

  if (compositeScore >= 80) {
    tier = 'Job Ready 🚀';
    recommendation = 'You are ready to apply for junior/entry-level positions and start technical interviews!';
  } else if (compositeScore >= 50) {
    tier = 'Industry Competitive 💼';
    recommendation = 'Strong core proficiency. Build 1-2 capstone portfolio projects to bridge remaining gaps.';
  }

  return {
    jobRole: gap.jobRole,
    compositeScore,
    tier,
    recommendation,
    breakdown: {
      skillGapReadiness: gap.readinessScore,
      roadmapProgress: roadmapScore,
      totalSkillsRequired: gap.stats.totalRequired,
      skillsMet: gap.stats.metCount,
      skillsMissing: gap.stats.missingCount,
    },
    topGaps: gap.skills.filter(s => s.status !== 'Met').slice(0, 4),
  };
}

module.exports = {
  getReadinessReport,
};
