const db = require('../config/db');
const { extractSkillsFromText } = require('./jobAnalysisService');

function getResumes(userId) {
  return db.query(`
    SELECT id, filename, original_name, file_size, extracted_skills, match_data, created_at
    FROM resume_files
    WHERE user_id = ?
    ORDER BY created_at DESC
  `, [userId]).map(r => ({
    ...r,
    extracted_skills: typeof r.extracted_skills === 'string' ? JSON.parse(r.extracted_skills) : r.extracted_skills,
    match_data: typeof r.match_data === 'string' ? JSON.parse(r.match_data || '{}') : r.match_data,
  }));
}

function saveResumeAnalysis(userId, { filename, original_name, file_path, file_size, mime_type, extracted_text }) {
  const catalog = db.query('SELECT name FROM skills');
  const extractedSkills = extractSkillsFromText(extracted_text, catalog);

  // Match against target roles
  const activeRoadmap = db.get(`
    SELECT jr.title as role_title, jr.id as role_id
    FROM learning_roadmaps lr
    JOIN job_roles jr ON jr.id = lr.job_role_id
    WHERE lr.user_id = ? AND lr.status = 'active'
  `, [userId]);

  const targetRoleTitle = activeRoadmap ? activeRoadmap.role_title : 'Full Stack Developer';
  const role = db.get('SELECT id FROM job_roles WHERE title = ?', [targetRoleTitle]) || db.get('SELECT id FROM job_roles LIMIT 1');

  let matchPercentage = 60;
  if (role) {
    const roleSkills = db.query(`
      SELECT s.name FROM job_role_skills jrs
      JOIN skills s ON s.id = jrs.skill_id
      WHERE jrs.job_role_id = ?
    `, [role.id]).map(s => s.name);

    const common = extractedSkills.filter(s => roleSkills.includes(s));
    matchPercentage = roleSkills.length > 0 ? Math.round((common.length / roleSkills.length) * 100) : 50;
  }

  const matchData = {
    role: targetRoleTitle,
    matchPercentage,
    matchedCount: extractedSkills.length,
    skills: extractedSkills,
  };

  const res = db.run(`
    INSERT INTO resume_files (
      user_id, filename, original_name, file_path, file_size, mime_type, extracted_text, extracted_skills, match_data
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `, [
    userId,
    filename,
    original_name,
    file_path,
    file_size,
    mime_type,
    extracted_text,
    JSON.stringify(extractedSkills),
    JSON.stringify(matchData),
  ]);

  return {
    id: res.lastInsertRowid,
    filename,
    original_name,
    extractedSkills,
    matchData,
  };
}

module.exports = {
  getResumes,
  saveResumeAnalysis,
};
