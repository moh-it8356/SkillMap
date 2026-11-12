const db = require('../config/db');
const { normalizeSkillName, CANONICAL_MAP } = require('../utils/normalizer');

function extractSkillsFromText(text, catalog) {
  const lower = text.toLowerCase();
  const matched = [];

  // 1. Direct catalog skill matching
  catalog.forEach(s => {
    const sName = s.name.toLowerCase();
    const regex = new RegExp(`\\b${sName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i');
    if (regex.test(lower)) {
      matched.push(s.name);
    }
  });

  // 2. Canonical alias dictionary matching (e.g. 'react' -> 'React.js', 'git' -> 'Git & GitHub')
  for (const [alias, canonicalName] of Object.entries(CANONICAL_MAP)) {
    const regex = new RegExp(`\\b${alias.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i');
    if (regex.test(lower)) {
      matched.push(canonicalName);
    }
  }

  return Array.from(new Set(matched));
}

function analyzeJobDescription(userId, jobDescription) {
  if (!jobDescription || jobDescription.trim().length === 0) {
    const err = new Error('Job description text is required');
    err.statusCode = 400;
    throw err;
  }

  const catalog = db.query('SELECT name FROM skills');
  const extractedSkills = extractSkillsFromText(jobDescription, catalog);

  // Compare with user's skills
  const userSkills = db.query(`
    SELECT s.name, us.level
    FROM user_skills us
    JOIN skills s ON s.id = us.skill_id
    WHERE us.user_id = ?
  `, [userId]);

  const userSkillMap = new Map();
  userSkills.forEach(us => userSkillMap.set(us.name.toLowerCase(), us.level));

  const matched = [];
  const missing = [];

  extractedSkills.forEach(skillName => {
    const level = userSkillMap.get(skillName.toLowerCase());
    if (level !== undefined && level >= 50) {
      matched.push({ name: skillName, level });
    } else {
      missing.push({ name: skillName, currentLevel: level || 0 });
    }
  });

  const total = extractedSkills.length;
  const matchPercentage = total > 0 ? Math.round((matched.length / total) * 100) : 0;

  // Save to database
  const res = db.run(`
    INSERT INTO jd_analyses (user_id, job_description, extracted_skills, matched_skills, missing_skills, match_percentage)
    VALUES (?, ?, ?, ?, ?, ?)
  `, [
    userId,
    jobDescription,
    JSON.stringify(extractedSkills),
    JSON.stringify(matched.map(m => m.name)),
    JSON.stringify(missing.map(m => m.name)),
    matchPercentage,
  ]);

  return {
    id: res.lastInsertRowid,
    matchPercentage,
    totalSkillsIdentified: total,
    matchedCount: matched.length,
    missingCount: missing.length,
    matchedSkills: matched,
    missingSkills: missing,
    allExtractedSkills: extractedSkills,
    matched,
    missing,
    extractedSkills,
    recommendations: missing.slice(0, 3).map(m => `Focus on learning ${m.name} to boost JD match`),
  };
}

module.exports = {
  analyzeJobDescription,
  extractSkillsFromText,
};
