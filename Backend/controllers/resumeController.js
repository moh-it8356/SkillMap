const path = require('path');
const fs = require('fs');
const multer = require('multer');
const { getDb } = require('../database/connection');
const { extractSkillsFromText } = require('./jdAnalysisController');

// Configure multer for file uploads
const uploadDir = process.env.UPLOAD_DIR || path.join(__dirname, '..', 'uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    const uniqueName = `${Date.now()}-${Math.round(Math.random() * 1e9)}${path.extname(file.originalname)}`;
    cb(null, uniqueName);
  },
});

const fileFilter = (req, file, cb) => {
  const allowed = [
    'application/pdf',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document', // .docx
    'application/msword', // .doc
  ];
  if (allowed.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Only PDF and DOCX files are allowed.'), false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: parseInt(process.env.MAX_FILE_SIZE) || 5 * 1024 * 1024 },
});

// Extract text from PDF
async function extractPdfText(filePath) {
  try {
    const pdfParse = require('pdf-parse');
    const dataBuffer = fs.readFileSync(filePath);
    const data = await pdfParse(dataBuffer);
    return data.text || '';
  } catch (err) {
    console.error('PDF parse error:', err.message);
    return '';
  }
}

// Extract text from DOCX
async function extractDocxText(filePath) {
  try {
    const mammoth = require('mammoth');
    const result = await mammoth.extractRawText({ path: filePath });
    return result.value || '';
  } catch (err) {
    console.error('DOCX parse error:', err.message);
    return '';
  }
}

// POST /api/resume/upload
async function uploadResume(req, res, next) {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded. Please select a PDF or DOCX file.' });
    }

    const file = req.file;
    const ext = path.extname(file.originalname).toLowerCase();

    // Extract text
    let extractedText = '';
    if (ext === '.pdf') {
      extractedText = await extractPdfText(file.path);
    } else if (ext === '.docx' || ext === '.doc') {
      extractedText = await extractDocxText(file.path);
    }

    if (!extractedText || extractedText.trim().length < 10) {
      return res.status(400).json({ error: 'Could not extract text from the uploaded file. Please try a different file.' });
    }

    // Extract skills from resume text
    const extractedSkills = extractSkillsFromText(extractedText);

    const db = getDb();

    // Get user's selected job role (from active roadmap)
    const roadmap = db.prepare(`
      SELECT lr.job_role_id, jr.title AS role_title
      FROM learning_roadmaps lr
      JOIN job_roles jr ON jr.id = lr.job_role_id
      WHERE lr.user_id = ? AND lr.status = 'active'
      ORDER BY lr.created_at DESC LIMIT 1
    `).get(req.userId);

    // Get user's current skills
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

    // Compare with job role requirements if available
    let roleSkills = [];
    if (roadmap) {
      roleSkills = db.prepare(`
        SELECT s.name, jrs.required_level
        FROM job_role_skills jrs
        JOIN skills s ON s.id = jrs.skill_id
        WHERE jrs.job_role_id = ?
      `).all(roadmap.job_role_id);
    }

    const roleSkillNames = roleSkills.map(s => s.name.toLowerCase());

    const matched = [];
    const missing = [];
    const suggestions = [];

    // Check which role skills appear in resume
    for (const rs of roleSkills) {
      const inResume = extractedSkills.some(es => es.toLowerCase() === rs.name.toLowerCase());
      if (inResume) {
        matched.push({ name: rs.name, required_level: rs.required_level });
      } else {
        missing.push({ name: rs.name, required_level: rs.required_level });
        suggestions.push(`Add "${rs.name}" to your resume — it's required for ${roadmap.role_title}.`);
      }
    }

    // Skills in resume but not in role requirements (bonus skills)
    const bonusSkills = extractedSkills.filter(
      es => !roleSkillNames.includes(es.toLowerCase())
    );

    const analysisResult = {
      extractedSkills,
      matched,
      missing,
      bonusSkills,
      suggestions,
      matchPercentage: roleSkills.length > 0
        ? Math.round((matched.length / roleSkills.length) * 100)
        : 0,
      role: roadmap ? roadmap.role_title : null,
    };

    // Save to database
    const result = db.prepare(`
      INSERT INTO resume_files (user_id, filename, original_name, file_path, file_size, mime_type, extracted_text, extracted_skills, analysis_result)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      req.userId,
      file.filename,
      file.originalname,
      file.path,
      file.size,
      file.mimetype,
      extractedText,
      JSON.stringify(extractedSkills),
      JSON.stringify(analysisResult)
    );

    res.json({
      message: 'Resume uploaded and analyzed successfully!',
      id: result.lastInsertRowid,
      filename: file.originalname,
      ...analysisResult,
    });
  } catch (err) {
    next(err);
  }
}

// GET /api/resume/list
function getResumes(req, res, next) {
  try {
    const db = getDb();
    const resumes = db.prepare(`
      SELECT id, filename, original_name, file_size, mime_type, extracted_skills, analysis_result, created_at
      FROM resume_files
      WHERE user_id = ?
      ORDER BY created_at DESC
    `).all(req.userId);

    // Parse JSON fields
    const parsed = resumes.map(r => ({
      ...r,
      extracted_skills: JSON.parse(r.extracted_skills || '[]'),
      analysis_result: JSON.parse(r.analysis_result || '{}'),
    }));

    res.json({ resumes: parsed });
  } catch (err) {
    next(err);
  }
}

module.exports = { upload, uploadResume, getResumes };
