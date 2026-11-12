function validateRegister(body) {
  if (!body.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email)) {
    return 'Valid email address is required';
  }
  if (!body.password || body.password.length < 6) {
    return 'Password must be at least 6 characters';
  }
  if (!body.name || body.name.trim().length === 0) {
    return 'Full name is required';
  }
  return null;
}

function validateLogin(body) {
  if (!body.email) return 'Email is required';
  if (!body.password) return 'Password is required';
  return null;
}

function validateTask(body) {
  if (!body.name || body.name.trim().length === 0) {
    return 'Task name is required';
  }
  return null;
}

function validateSkillAssessment(body) {
  const name = body.name || body.skill_name || body.title;
  const skillId = body.skill_id || body.skillId;
  if (!skillId && !name) {
    return 'Skill ID or name is required';
  }
  if (body.level !== undefined) {
    const lvl = Number(body.level);
    if (isNaN(lvl) || lvl < 0 || lvl > 100) {
      return 'Level must be a number between 0 and 100';
    }
  }
  return null;
}

module.exports = {
  validateRegister,
  validateLogin,
  validateTask,
  validateSkillAssessment,
};
