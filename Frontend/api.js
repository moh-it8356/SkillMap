// ==============================================================================
// SkillMap - Integrated REST API Client Layer
// ==============================================================================

const API_BASE_URL = '/api';

class SkillMapAPI {
  static getToken() {
    return localStorage.getItem('skillmap_token');
  }

  static setSession(token, user) {
    if (token) localStorage.setItem('skillmap_token', token);
    if (user) localStorage.setItem('skillmap_user', JSON.stringify(user));
  }

  static clearSession() {
    localStorage.removeItem('skillmap_token');
    localStorage.removeItem('skillmap_user');
    sessionStorage.clear();
  }

  static async request(endpoint, options = {}) {
    const token = this.getToken();
    const headers = { ...options.headers };

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    if (!(options.body instanceof FormData) && !headers['Content-Type']) {
      headers['Content-Type'] = 'application/json';
    }

    try {
      const res = await fetch(`${API_BASE_URL}${endpoint}`, {
        ...options,
        headers,
      });

      if (res.status === 401) {
        this.clearSession();
        if (!window.location.pathname.endsWith('index.html') &&
            !window.location.pathname.endsWith('login.html') &&
            window.location.pathname !== '/') {
          window.location.replace('index.html');
        }
        throw new Error('Session expired. Please log in again.');
      }

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        throw new Error(data.error || data.message || `HTTP ${res.status}`);
      }

      // Return unpacked data if standardized envelope is present
      return data.data !== undefined ? data.data : data;
    } catch (err) {
      console.error(`SkillMap API [${endpoint}]:`, err.message);
      throw err;
    }
  }

  // Auth Endpoints
  static auth = {
    login: (credentials) => SkillMapAPI.request('/auth/login', { method: 'POST', body: JSON.stringify(credentials) }),
    register: (userData) => SkillMapAPI.request('/auth/register', { method: 'POST', body: JSON.stringify(userData) }),
    getMe: () => SkillMapAPI.request('/auth/me'),
    updateProfile: (profile) => SkillMapAPI.request('/auth/profile', { method: 'PUT', body: JSON.stringify(profile) }),
    changePassword: (passwords) => SkillMapAPI.request('/auth/password', { method: 'PUT', body: JSON.stringify(passwords) }),
    logout: () => SkillMapAPI.request('/auth/logout', { method: 'POST' }),
  };

  // Skills & Checklist Endpoints
  static skills = {
    getCatalog: () => SkillMapAPI.request('/skills/catalog'),
    getUserSkills: () => SkillMapAPI.request('/skills/user'),
    addOrUpdate: (skill) => SkillMapAPI.request('/skills/user', { method: 'POST', body: JSON.stringify(skill) }),
    delete: (id) => SkillMapAPI.request(`/skills/user/${id}`, { method: 'DELETE' }),
    getChecklist: (skillId) => SkillMapAPI.request(`/skills/${skillId}/checklist`),
    updateChecklist: (skillId, completedItemIds) =>
      SkillMapAPI.request(`/skills/${skillId}/checklist`, { method: 'PUT', body: JSON.stringify({ completedItemIds }) }),
  };

  // Tasks & Real-time Progress Endpoints
  static tasks = {
    getAll: (filter = 'all') => SkillMapAPI.request(`/tasks?filter=${filter}`),
    create: (task) => SkillMapAPI.request('/tasks', { method: 'POST', body: JSON.stringify(task) }),
    update: (id, task) => SkillMapAPI.request(`/tasks/${id}`, { method: 'PUT', body: JSON.stringify(task) }),
    delete: (id) => SkillMapAPI.request(`/tasks/${id}`, { method: 'DELETE' }),
    toggle: (id) => SkillMapAPI.request(`/tasks/${id}/toggle`, { method: 'PATCH' }),
  };

  // Roadmaps Endpoints
  static roadmap = {
    getActive: () => SkillMapAPI.request('/roadmap'),
    generate: (jobRoleId) => SkillMapAPI.request('/roadmap/generate', { method: 'POST', body: JSON.stringify({ jobRoleId }) }),
    updateTaskStatus: (taskId, status) => SkillMapAPI.request(`/roadmap/tasks/${taskId}`, { method: 'PATCH', body: JSON.stringify({ status }) }),
  };

  // Job Roles & Skill Gap Endpoints
  static career = {
    getRoles: () => SkillMapAPI.request('/career/roles'),
    getSkillGap: (jobRoleId) => SkillMapAPI.request(`/skill-gap/${jobRoleId}`),
  };

  // Dashboard & Metrics Endpoints
  static dashboard = {
    getData: () => SkillMapAPI.request('/dashboard'),
    getReadiness: (roleId) => SkillMapAPI.request(`/readiness${roleId ? `?roleId=${roleId}` : ''}`),
    simulate: (hoursPerWeek) => SkillMapAPI.request(`/simulator?hoursPerWeek=${hoursPerWeek}`),
  };

  // Resumes & Job Analysis
  static resume = {
    getAll: () => SkillMapAPI.request('/resume/list'),
    upload: (formData) => SkillMapAPI.request('/resume/upload', { method: 'POST', body: formData }),
    analyzeJd: (jobDescription) => SkillMapAPI.request('/jobs/analyze-jd', { method: 'POST', body: JSON.stringify({ jobDescription }) }),
  };
}

// Attach to window for standard script tag usage
if (typeof window !== 'undefined') {
  window.SkillMapAPI = SkillMapAPI;
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = SkillMapAPI;
}
