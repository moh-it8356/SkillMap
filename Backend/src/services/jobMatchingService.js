const db = require('../config/db');

function getMatchedJobs(userId) {
  const userSkills = db.query(`
    SELECT s.name, us.level
    FROM user_skills us
    JOIN skills s ON s.id = us.skill_id
    WHERE us.user_id = ?
  `, [userId]);

  const userSkillNames = new Set(userSkills.map(s => s.name.toLowerCase()));

  // Curated job opportunities
  const sampleJobs = [
    {
      id: 1,
      title: 'Junior Full Stack Developer',
      company: 'Innovatech Labs',
      location: 'Remote / Bengaluru',
      type: 'Full-time',
      experience: '0-2 years',
      salary: '₹7 - ₹10 LPA',
      requiredSkills: ['JavaScript', 'React.js', 'Node.js', 'SQL', 'Git & GitHub'],
    },
    {
      id: 2,
      title: 'Frontend Engineer Intern',
      company: 'CloudScale Systems',
      location: 'Hybrid / Pune',
      type: 'Internship',
      experience: 'Fresh Graduate',
      salary: '₹35,000 / month',
      requiredSkills: ['HTML & CSS', 'JavaScript', 'React.js', 'Git & GitHub'],
    },
    {
      id: 3,
      title: 'Backend API Engineer',
      company: 'FinTrack Solutions',
      location: 'Remote',
      type: 'Full-time',
      experience: '1-3 years',
      salary: '₹8 - ₹12 LPA',
      requiredSkills: ['Node.js', 'Express.js', 'PostgreSQL', 'REST APIs', 'Docker'],
    },
    {
      id: 4,
      title: 'Junior Data Analyst',
      company: 'Quantum Analytics',
      location: 'Hyderabad',
      type: 'Full-time',
      experience: '0-1 years',
      salary: '₹6 - ₹8.5 LPA',
      requiredSkills: ['Python', 'SQL', 'Pandas', 'Data Analysis'],
    },
  ];

  return sampleJobs.map(job => {
    const matched = job.requiredSkills.filter(s => userSkillNames.has(s.toLowerCase()));
    const matchPercentage = Math.round((matched.length / job.requiredSkills.length) * 100);
    return {
      ...job,
      matchPercentage,
      matchedSkills: matched,
      missingSkills: job.requiredSkills.filter(s => !userSkillNames.has(s.toLowerCase())),
    };
  }).sort((a, b) => b.matchPercentage - a.matchPercentage);
}

module.exports = {
  getMatchedJobs,
};
