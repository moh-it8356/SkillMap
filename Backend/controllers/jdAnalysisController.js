const { getDb } = require('../database/connection');

// Known technical skill keywords for extraction
const SKILL_KEYWORDS = [
  // Languages
  'javascript', 'typescript', 'python', 'java', 'c\\+\\+', 'c#', 'go', 'golang', 'rust',
  'ruby', 'php', 'swift', 'kotlin', 'scala', 'r programming', 'r language',
  // Web
  'html', 'css', 'html5', 'css3', 'react', 'reactjs', 'react.js', 'angular', 'angularjs',
  'vue', 'vuejs', 'vue.js', 'next.js', 'nextjs', 'nuxt', 'svelte',
  'node', 'nodejs', 'node.js', 'express', 'expressjs', 'express.js',
  'django', 'flask', 'fastapi', 'spring', 'spring boot', 'springboot',
  'rest api', 'restful', 'graphql', 'websocket', 'webpack', 'vite',
  'tailwind', 'tailwindcss', 'bootstrap', 'sass', 'scss', 'less',
  // Data
  'sql', 'mysql', 'postgresql', 'postgres', 'mongodb', 'redis', 'elasticsearch',
  'cassandra', 'dynamodb', 'firebase', 'supabase', 'sqlite',
  'pandas', 'numpy', 'scipy', 'scikit-learn', 'sklearn', 'matplotlib',
  'tensorflow', 'pytorch', 'keras', 'opencv',
  'machine learning', 'deep learning', 'nlp', 'natural language processing',
  'computer vision', 'data analysis', 'data science', 'data engineering',
  'big data', 'hadoop', 'spark', 'apache spark', 'kafka', 'airflow',
  'power bi', 'tableau', 'looker', 'etl',
  'statistics', 'statistical analysis',
  // DevOps / Cloud
  'docker', 'kubernetes', 'k8s', 'aws', 'amazon web services',
  'azure', 'gcp', 'google cloud', 'linux', 'unix', 'bash',
  'terraform', 'ansible', 'puppet', 'chef',
  'ci/cd', 'cicd', 'jenkins', 'github actions', 'gitlab ci',
  'nginx', 'apache', 'helm', 'prometheus', 'grafana',
  // Tools
  'git', 'github', 'gitlab', 'bitbucket', 'jira', 'confluence',
  'postman', 'swagger', 'openapi',
  'vs code', 'visual studio', 'intellij', 'vim',
  'figma', 'sketch', 'adobe xd',
  // Testing
  'jest', 'mocha', 'cypress', 'selenium', 'puppeteer', 'playwright',
  'junit', 'pytest', 'unittest',
  'tdd', 'bdd', 'unit testing', 'integration testing', 'end-to-end testing',
  // Concepts
  'data structures', 'algorithms', 'dsa',
  'system design', 'microservices', 'monolith',
  'oop', 'object oriented', 'functional programming',
  'design patterns', 'solid principles',
  'agile', 'scrum', 'kanban',
  'devops', 'sre', 'site reliability',
  'cybersecurity', 'security', 'penetration testing',
  'api design', 'api development',
  // Mobile
  'react native', 'flutter', 'dart', 'android', 'ios',
  'swift ui', 'swiftui', 'jetpack compose',
  // Other
  'blockchain', 'web3', 'solidity',
  'ar', 'vr', 'augmented reality', 'virtual reality',
  'iot', 'internet of things',
  'embedded systems', 'robotics',
];

// Map extracted keyword to canonical skill name in our DB
const KEYWORD_TO_SKILL = {
  'html': 'HTML & CSS', 'html5': 'HTML & CSS', 'css': 'HTML & CSS', 'css3': 'HTML & CSS',
  'javascript': 'JavaScript', 'js': 'JavaScript',
  'typescript': 'TypeScript', 'ts': 'TypeScript',
  'react': 'React.js', 'reactjs': 'React.js', 'react.js': 'React.js',
  'angular': 'Angular', 'angularjs': 'Angular',
  'vue': 'Vue.js', 'vuejs': 'Vue.js', 'vue.js': 'Vue.js',
  'node': 'Node.js', 'nodejs': 'Node.js', 'node.js': 'Node.js',
  'express': 'Express.js', 'expressjs': 'Express.js', 'express.js': 'Express.js',
  'next.js': 'Next.js', 'nextjs': 'Next.js',
  'python': 'Python',
  'java': 'Java',
  'c\\+\\+': 'C++', 'c++': 'C++',
  'c#': 'C#',
  'go': 'Go', 'golang': 'Go',
  'rust': 'Rust',
  'ruby': 'Ruby',
  'php': 'PHP',
  'swift': 'Swift',
  'kotlin': 'Kotlin',
  'sql': 'SQL', 'mysql': 'SQL', 'postgresql': 'PostgreSQL', 'postgres': 'PostgreSQL',
  'mongodb': 'MongoDB', 'mongo': 'MongoDB',
  'git': 'Git & GitHub', 'github': 'Git & GitHub', 'gitlab': 'Git & GitHub',
  'docker': 'Docker',
  'kubernetes': 'Kubernetes', 'k8s': 'Kubernetes',
  'aws': 'AWS', 'amazon web services': 'AWS',
  'azure': 'Azure',
  'gcp': 'GCP', 'google cloud': 'GCP',
  'linux': 'Linux', 'unix': 'Linux', 'bash': 'Linux',
  'terraform': 'Terraform',
  'ansible': 'Ansible',
  'ci/cd': 'CI/CD', 'cicd': 'CI/CD', 'jenkins': 'Jenkins', 'github actions': 'CI/CD',
  'nginx': 'Nginx',
  'machine learning': 'Machine Learning', 'ml': 'Machine Learning',
  'deep learning': 'Deep Learning', 'dl': 'Deep Learning',
  'tensorflow': 'TensorFlow',
  'pytorch': 'PyTorch',
  'nlp': 'NLP', 'natural language processing': 'NLP',
  'computer vision': 'Computer Vision',
  'data analysis': 'Data Analysis', 'data science': 'Data Analysis',
  'pandas': 'Pandas',
  'numpy': 'NumPy',
  'power bi': 'Power BI',
  'tableau': 'Tableau',
  'statistics': 'Statistics', 'statistical analysis': 'Statistics',
  'react native': 'React Native',
  'flutter': 'Flutter',
  'android': 'Android (Java/Kotlin)',
  'ios': 'iOS (Swift)',
  'rest api': 'REST APIs', 'restful': 'REST APIs', 'api design': 'REST APIs',
  'graphql': 'GraphQL',
  'tailwind': 'Tailwind CSS', 'tailwindcss': 'Tailwind CSS',
  'bootstrap': 'Bootstrap',
  'data structures': 'Data Structures & Algorithms', 'algorithms': 'Data Structures & Algorithms', 'dsa': 'Data Structures & Algorithms',
  'system design': 'System Design', 'microservices': 'System Design',
  'oop': 'OOP Concepts', 'object oriented': 'OOP Concepts',
  'design patterns': 'Design Patterns',
  'agile': 'Agile / Scrum', 'scrum': 'Agile / Scrum',
  'unit testing': 'Testing (Unit/Integration)', 'integration testing': 'Testing (Unit/Integration)',
  'jest': 'Testing (Unit/Integration)', 'pytest': 'Testing (Unit/Integration)',
  'cybersecurity': 'Cybersecurity Basics', 'security': 'Cybersecurity Basics',
  'devops': 'CI/CD',
  'apache spark': 'Apache Spark', 'spark': 'Apache Spark',
  'r programming': 'R Programming',
  'communication': 'Communication',
  'problem solving': 'Problem Solving',
  'teamwork': 'Teamwork',
  'leadership': 'Leadership',
};

function extractSkillsFromText(text) {
  const lower = text.toLowerCase();
  const found = new Set();

  for (const keyword of SKILL_KEYWORDS) {
    const regex = new RegExp(`\\b${keyword}\\b`, 'gi');
    if (regex.test(lower)) {
      const canonical = KEYWORD_TO_SKILL[keyword.toLowerCase()] || keyword;
      found.add(canonical);
    }
  }

  return Array.from(found);
}


// POST /api/jd-analysis
function analyzeJobDescription(req, res, next) {
  try {
    const { job_description } = req.body;

    if (!job_description || job_description.trim().length < 20) {
      return res.status(400).json({ error: 'Please provide a job description (at least 20 characters).' });
    }

    const db = getDb();

    // Extract skills from JD
    const extractedSkills = extractSkillsFromText(job_description);

    // Get user's skills
    const userSkills = db.prepare(`
      SELECT s.name, us.level
      FROM user_skills us
      JOIN skills s ON s.id = us.skill_id
      WHERE us.user_id = ?
    `).all(req.userId);

    const userSkillMap = {};
    for (const us of userSkills) {
      userSkillMap[us.name.toLowerCase()] = us.level;
    }

    // Compare
    const matched = [];
    const missing = [];
    for (const skill of extractedSkills) {
      const userLevel = userSkillMap[skill.toLowerCase()];
      if (userLevel !== undefined && userLevel > 0) {
        matched.push({ name: skill, userLevel });
      } else {
        missing.push({ name: skill, userLevel: 0 });
      }
    }

    const matchPercentage = extractedSkills.length > 0
      ? Math.round((matched.length / extractedSkills.length) * 100)
      : 0;

    // Generate recommendations
    const recommendations = missing.map(s => ({
      skill: s.name,
      message: `Learn ${s.name} to improve your match for this position.`,
    }));

    // Save analysis
    const result = db.prepare(`
      INSERT INTO jd_analyses (user_id, job_description, extracted_skills, matched_skills, missing_skills, match_percentage, recommendations)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(
      req.userId,
      job_description,
      JSON.stringify(extractedSkills),
      JSON.stringify(matched),
      JSON.stringify(missing),
      matchPercentage,
      JSON.stringify(recommendations)
    );

    res.json({
      id: result.lastInsertRowid,
      extractedSkills,
      matched,
      missing,
      matchPercentage,
      recommendations,
      totalExtracted: extractedSkills.length,
      totalMatched: matched.length,
      totalMissing: missing.length,
    });
  } catch (err) {
    next(err);
  }
}

module.exports = { analyzeJobDescription, extractSkillsFromText };
