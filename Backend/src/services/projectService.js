const db = require('../config/db');

function getRecommendedProjects(userId) {
  const userSkills = db.query(`
    SELECT s.name, us.level
    FROM user_skills us
    JOIN skills s ON s.id = us.skill_id
    WHERE us.user_id = ?
  `, [userId]);

  const projects = [
    {
      id: 1,
      title: 'Real-Time Collaborative Code Editor',
      category: 'Full Stack',
      difficulty: 'Advanced',
      skillsCovered: ['React.js', 'Node.js', 'WebSockets', 'Express.js', 'Docker'],
      estimatedHours: 45,
      description: 'Build a web-based code sharing environment with syntax highlighting, live multi-cursor sync, and containerized code execution.',
    },
    {
      id: 2,
      title: 'E-Commerce Microservices Platform',
      category: 'Backend & Cloud',
      difficulty: 'Intermediate',
      skillsCovered: ['Node.js', 'Express.js', 'REST APIs', 'PostgreSQL', 'Docker'],
      estimatedHours: 35,
      description: 'Architect decoupled product, order, and payment services with JWT auth, database migrations, and Stripe integration.',
    },
    {
      id: 3,
      title: 'Interactive SaaS Analytics Dashboard',
      category: 'Frontend',
      difficulty: 'Intermediate',
      skillsCovered: ['React.js', 'JavaScript', 'HTML & CSS', 'REST APIs'],
      estimatedHours: 25,
      description: 'Create responsive SVG charting components, dark mode toggle, exportable CSV summaries, and live data polling.',
    },
    {
      id: 4,
      title: 'Automated CI/CD DevOps Pipeline',
      category: 'DevOps',
      difficulty: 'Advanced',
      skillsCovered: ['Git & GitHub', 'Docker', 'Kubernetes', 'AWS'],
      estimatedHours: 30,
      description: 'Configure automated GitHub Actions workflow to run linting, unit tests, Docker container builds, and deployment to AWS ECS.',
    },
  ];

  return projects;
}

module.exports = {
  getRecommendedProjects,
};
