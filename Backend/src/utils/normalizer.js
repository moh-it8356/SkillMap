/**
 * Canonical Skill Normalizer and Fuzzy Matcher
 */

const CANONICAL_MAP = {
  'js': 'JavaScript',
  'javascript': 'JavaScript',
  'es6': 'JavaScript',
  'ts': 'TypeScript',
  'typescript': 'TypeScript',
  'py': 'Python',
  'python': 'Python',
  'python3': 'Python',
  'html': 'HTML & CSS',
  'css': 'HTML & CSS',
  'html5': 'HTML & CSS',
  'css3': 'HTML & CSS',
  'html & css': 'HTML & CSS',
  'react': 'React.js',
  'reactjs': 'React.js',
  'react.js': 'React.js',
  'node': 'Node.js',
  'nodejs': 'Node.js',
  'node.js': 'Node.js',
  'express': 'Express.js',
  'expressjs': 'Express.js',
  'express.js': 'Express.js',
  'sql': 'SQL',
  'mysql': 'SQL',
  'postgresql': 'PostgreSQL',
  'postgres': 'PostgreSQL',
  'mongodb': 'MongoDB',
  'mongo': 'MongoDB',
  'git': 'Git & GitHub',
  'github': 'Git & GitHub',
  'git & github': 'Git & GitHub',
  'rest': 'REST APIs',
  'rest api': 'REST APIs',
  'restful': 'REST APIs',
  'rest apis': 'REST APIs',
  'docker': 'Docker',
  'kubernetes': 'Kubernetes',
  'k8s': 'Kubernetes',
  'aws': 'AWS',
  'cloud': 'Cloud Computing',
  'ml': 'Machine Learning',
  'machine learning': 'Machine Learning',
  'dsa': 'Data Structures & Algorithms',
  'algorithms': 'Data Structures & Algorithms',
  'data structures': 'Data Structures & Algorithms',
};

function normalizeSkillName(name) {
  if (!name || typeof name !== 'string') return '';
  const cleaned = name.trim().toLowerCase();
  if (CANONICAL_MAP[cleaned]) {
    return CANONICAL_MAP[cleaned];
  }
  // Strip extra special chars
  const simple = cleaned.replace(/[^a-z0-9]/g, '');
  if (CANONICAL_MAP[simple]) {
    return CANONICAL_MAP[simple];
  }
  // Default to Title Cased
  return name.trim();
}

function matchSkill(query, skillCatalog) {
  const normQuery = normalizeSkillName(query).toLowerCase();
  return skillCatalog.find(s => {
    const sNorm = normalizeSkillName(s.name).toLowerCase();
    return sNorm === normQuery || s.name.toLowerCase() === normQuery;
  }) || null;
}

module.exports = {
  normalizeSkillName,
  matchSkill,
  CANONICAL_MAP,
};
