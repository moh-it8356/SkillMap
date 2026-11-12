// ==============================================================================
// SkillMap - Frontend Core & Backend Integration Module
// ==============================================================================

const API_BASE = '/api';

// Cached user state
let currentUser = null;
let userSkillsCache = [];
let userTasksCache = [];
let jobRolesCache = [];
let activeRoadmapCache = null;
let activeRoadmapTasksCache = [];

// ==================== AUTHENTICATION & API UTILITIES ====================

function getToken() {
  return localStorage.getItem('skillmap_token');
}

function setSession(token, user) {
  if (token) localStorage.setItem('skillmap_token', token);
  if (user) {
    currentUser = user;
    localStorage.setItem('skillmap_user', JSON.stringify(user));
  }
}

async function handleLogout() {
  // 1. Instantly clear authentication session state from browser storage
  const token = localStorage.getItem('skillmap_token');
  localStorage.removeItem('skillmap_token');
  localStorage.removeItem('skillmap_user');
  sessionStorage.clear();
  currentUser = null;

  // 2. Best-effort notification to backend to invalidate session
  if (token) {
    try {
      fetch(`${API_BASE}/auth/logout`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      }).catch(() => {});
    } catch (e) {}
  }

  // 3. User feedback toast and instantaneous redirect to login page
  if (typeof showProfileToast === 'function') {
    showProfileToast('👋 Logged out successfully. Redirecting...');
  }
  setTimeout(() => {
    window.location.replace('index.html');
  }, 200);
}

// Global fetch wrapper with automatic JWT Bearer token and 401 handling
async function apiFetch(endpoint, options = {}) {
  const token = getToken();
  const headers = { ...options.headers };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  // Do not set Content-Type if body is FormData (for file uploads)
  if (!(options.body instanceof FormData) && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }

  try {
    const res = await fetch(`${API_BASE}${endpoint}`, {
      ...options,
      headers,
    });

    if (res.status === 401) {
      // Session expired or unauthorized
      localStorage.removeItem('skillmap_token');
      localStorage.removeItem('skillmap_user');
      window.location.href = 'index.html';
      throw new Error('Session expired. Please log in again.');
    }

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || data.message || `Request failed with status ${res.status}`);
    }
    return data.data !== undefined ? data.data : data;
  } catch (err) {
    console.error(`API Error [${endpoint}]:`, err.message);
    throw err;
  }
}

// Ensure user is authenticated on protected pages
function requireAuth() {
  const isLoginPage = window.location.pathname.endsWith('index.html') ||
                      window.location.pathname.endsWith('login.html') ||
                      window.location.pathname === '/' ||
                      window.location.pathname === '';

  const token = getToken();
  if (!token && !isLoginPage) {
    window.location.replace('index.html');
    return false;
  }
  return true;
}

// Immediate auth guard execution on script load
requireAuth();

// ==================== NAVIGATION & SIDEBAR ====================

const pageTitles = {
  dashboard: 'Dashboard',
  skills:    'My Skills',
  analysis:  'Skill Analysis',
  roadmap:   'Learning Roadmap',
  tasks:     'My Tasks',
  progress:  'Progress',
};

function navigate(event, sectionId) {
  if (event) event.preventDefault();

  document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
  const target = document.getElementById('section-' + sectionId);
  if (target) target.classList.add('active');

  document.querySelectorAll('.nav-links a').forEach(a => {
    a.classList.toggle('active', a.dataset.section === sectionId);
  });

  const titleEl = document.getElementById('pageTitle');
  if (titleEl) titleEl.textContent = pageTitles[sectionId] || sectionId;

  const main = document.getElementById('mainContent');
  if (main) main.scrollTo({ top: 0, behavior: 'smooth' });

  if (window.innerWidth < 640) {
    const sidebar = document.getElementById('sidebar');
    if (sidebar) sidebar.classList.add('collapsed');
    if (main) main.classList.add('expanded');
  }
}

function toggleSidebar() {
  const sidebar = document.getElementById('sidebar');
  const mainContent = document.getElementById('mainContent');
  if (sidebar) sidebar.classList.toggle('collapsed');
  if (mainContent) mainContent.classList.toggle('expanded');
}

// ==================== MODALS ====================

function openModal(id) {
  const el = document.getElementById(id);
  if (el) el.classList.add('open');
}

function closeModal(id) {
  const el = document.getElementById(id);
  if (el) el.classList.remove('open');
}

// ==================== TOAST & DROPDOWNS ====================

function toggleNotifDropdown() {
  const notif = document.getElementById('notifDropdown');
  const profile = document.getElementById('profileDropdown');
  if (profile && profile.classList.contains('show')) profile.classList.remove('show');
  if (notif) notif.classList.toggle('show');
}

function clearNotifications() {
  const notifList = document.getElementById('notifList');
  if (notifList) notifList.innerHTML = '<div style="text-align:center;padding:20px;color:var(--text-muted);">All caught up! 🎉</div>';
  const badge = document.getElementById('notifBadge');
  if (badge) badge.style.display = 'none';
}

function toggleProfileDropdown() {
  const profile = document.getElementById('profileDropdown');
  const notif = document.getElementById('notifDropdown');
  if (notif && notif.classList.contains('show')) notif.classList.remove('show');
  if (profile) profile.classList.toggle('show');
}

function showProfileToast(message) {
  const profile = document.getElementById('profileDropdown');
  if (profile && profile.classList.contains('show')) profile.classList.remove('show');

  let container = document.getElementById('toastContainer');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toastContainer';
    container.className = 'toast-container';
    document.body.appendChild(container);
  }

  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.innerHTML = message;
  container.appendChild(toast);

  setTimeout(() => {
    toast.classList.add('hide');
    setTimeout(() => {
      if (container.contains(toast)) container.removeChild(toast);
    }, 300);
  }, 3500);
}

// ==================== USER PROFILE & MODALS ====================

async function loadCurrentUser() {
  try {
    const data = await apiFetch('/auth/me');
    if (data && data.user) {
      currentUser = data.user;
      localStorage.setItem('skillmap_user', JSON.stringify(currentUser));
      updateUserUI();
    }
  } catch (err) {
    // If stored in localStorage, use cached
    const cached = localStorage.getItem('skillmap_user');
    if (cached) {
      try { currentUser = JSON.parse(cached); updateUserUI(); } catch (e) {}
    }
  }
}

function getInitials(name) {
  if (!name) return 'U';
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function updateUserUI() {
  if (!currentUser) return;
  const initials = getInitials(currentUser.name);

  // Avatar button
  const avatarBtn = document.getElementById('avatarBtn');
  if (avatarBtn) avatarBtn.textContent = initials;

  // Dropdown header
  const menuAvatar = document.getElementById('profileMenuAvatar') || document.querySelector('.profile-avatar-lg');
  if (menuAvatar) menuAvatar.textContent = initials;

  const menuName = document.getElementById('profileMenuName') || document.getElementById('profileDropdownName');
  if (menuName) menuName.textContent = currentUser.name;

  const menuSub = document.getElementById('profileMenuSub') || document.getElementById('profileDropdownSub');
  if (menuSub) {
    const college = currentUser.college ? ` • ${currentUser.college}` : '';
    const year = currentUser.year || 'Student';
    const branch = currentUser.branch ? ` • ${currentUser.branch}` : '';
    menuSub.textContent = `${year}${branch}${college}`;
  }

  // Dashboard welcome banner
  const welcomeH2 = document.querySelector('.welcome-banner h2');
  if (welcomeH2) {
    welcomeH2.textContent = `Welcome back, ${currentUser.name.split(' ')[0]}! 👋`;
  }
}

function ensureProfileModals() {
  if (document.getElementById('editProfileModal')) return;

  const modalHtml = `
    <!-- Edit Profile Modal -->
    <div class="modal-overlay" id="editProfileModal">
      <div class="modal" style="max-width: 480px;">
        <h3>👤 Edit Student Profile</h3>
        <p>Keep your academic & career details up to date</p>
        <div class="form-group">
          <label for="profileName">Full Name *</label>
          <input type="text" id="profileName" placeholder="Full name">
        </div>
        <div class="form-group">
          <label for="profileCollege">College / University</label>
          <input type="text" id="profileCollege" placeholder="e.g. Stanford / Anna University">
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">
          <div class="form-group">
            <label for="profileYear">Year of Study</label>
            <select id="profileYear">
              <option value="1st Year">1st Year</option>
              <option value="2nd Year">2nd Year</option>
              <option value="3rd Year">3rd Year</option>
              <option value="4th Year">4th Year</option>
              <option value="Graduate">Recent Graduate</option>
            </select>
          </div>
          <div class="form-group">
            <label for="profileBranch">Branch / Department</label>
            <input type="text" id="profileBranch" placeholder="e.g. Computer Science">
          </div>
        </div>
        <div class="form-group">
          <label for="profileBio">Bio / Career Goal</label>
          <textarea id="profileBio" rows="2" placeholder="e.g. Passionate about Full Stack Development & Cloud Architecture"></textarea>
        </div>
        <div class="modal-footer">
          <button class="btn btn-outline" onclick="closeModal('editProfileModal')">Cancel</button>
          <button class="btn btn-primary" onclick="saveProfileChanges()">Save Changes</button>
        </div>
      </div>
    </div>

    <!-- Change Password Modal -->
    <div class="modal-overlay" id="changePasswordModal">
      <div class="modal" style="max-width: 420px;">
        <h3>⚙️ Change Password</h3>
        <p>Update your account security credentials</p>
        <div class="form-group">
          <label for="currentPassword">Current Password *</label>
          <input type="password" id="currentPassword" placeholder="••••••••">
        </div>
        <div class="form-group">
          <label for="newPassword">New Password (min 6 characters) *</label>
          <input type="password" id="newPassword" placeholder="••••••••">
        </div>
        <div class="modal-footer">
          <button class="btn btn-outline" onclick="closeModal('changePasswordModal')">Cancel</button>
          <button class="btn btn-primary" onclick="savePasswordChange()">Update Password</button>
        </div>
      </div>
    </div>
  `;

  document.body.insertAdjacentHTML('beforeend', modalHtml);
}

function openProfileModal() {
  ensureProfileModals();
  const profileDropdown = document.getElementById('profileDropdown');
  if (profileDropdown) profileDropdown.classList.remove('show');

  if (currentUser) {
    const nameEl = document.getElementById('profileName');
    const colEl = document.getElementById('profileCollege');
    const yearEl = document.getElementById('profileYear');
    const branchEl = document.getElementById('profileBranch');
    const bioEl = document.getElementById('profileBio');

    if (nameEl) nameEl.value = currentUser.name || '';
    if (colEl) colEl.value = currentUser.college || '';
    if (yearEl && currentUser.year) yearEl.value = currentUser.year;
    if (branchEl) branchEl.value = currentUser.branch || '';
    if (bioEl) bioEl.value = currentUser.bio || '';
  }

  openModal('editProfileModal');
}

async function saveProfileChanges() {
  const name = document.getElementById('profileName').value.trim();
  const college = document.getElementById('profileCollege').value.trim();
  const year = document.getElementById('profileYear').value;
  const branch = document.getElementById('profileBranch').value.trim();
  const bio = document.getElementById('profileBio').value.trim();

  if (!name) {
    alert('Please enter your name.');
    return;
  }

  try {
    const data = await apiFetch('/auth/profile', {
      method: 'PUT',
      body: JSON.stringify({ name, college, year, branch, bio }),
    });

    currentUser = data.user;
    localStorage.setItem('skillmap_user', JSON.stringify(currentUser));
    updateUserUI();
    closeModal('editProfileModal');
    showProfileToast('✅ Profile updated successfully!');
  } catch (err) {
    alert('Failed to update profile: ' + err.message);
  }
}

function openSettingsModal() {
  ensureProfileModals();
  const profileDropdown = document.getElementById('profileDropdown');
  if (profileDropdown) profileDropdown.classList.remove('show');

  const cur = document.getElementById('currentPassword');
  const nw = document.getElementById('newPassword');
  if (cur) cur.value = '';
  if (nw) nw.value = '';

  openModal('changePasswordModal');
}

async function savePasswordChange() {
  const currentPassword = document.getElementById('currentPassword').value;
  const newPassword = document.getElementById('newPassword').value;

  if (!currentPassword) {
    alert('Please enter your current password.');
    return;
  }
  if (!newPassword || newPassword.length < 6) {
    alert('New password must be at least 6 characters long.');
    return;
  }

  try {
    await apiFetch('/auth/password', {
      method: 'PUT',
      body: JSON.stringify({ currentPassword, newPassword }),
    });

    closeModal('changePasswordModal');
    showProfileToast('🔒 Password changed successfully!');
  } catch (err) {
    alert('Failed to change password: ' + err.message);
  }
}

// ==================== SKILLS SECTION & CHECKLIST ASSESSMENT ====================

let currentChecklistSkill = null; // { skillId, name, category, totalItems, initialCompletedIds, draftCompletedIds, savedProficiency, savedLevel }
let currentChecklistItems = [];

function calculateProficiency(completedItems, totalItems) {
  if (!totalItems || totalItems <= 0) return 0;
  return Math.round((completedItems / totalItems) * 100);
}

function getProficiencyLevel(percentage) {
  const p = Math.max(0, Math.min(100, Math.round(percentage || 0)));
  if (p >= 80) return { level: 'Advanced', cls: 'badge-blue', barCls: 'blue' };
  if (p >= 50) return { level: 'Intermediate', cls: 'badge-amber', barCls: 'amber' };
  return { level: 'Beginner', cls: 'badge-red', barCls: 'red' };
}

function setsEqual(a, b) {
  if (!a || !b) return false;
  if (a.size !== b.size) return false;
  for (const item of a) {
    if (!b.has(item)) return false;
  }
  return true;
}

function getLevelLabel(level) {
  const info = getProficiencyLevel(level);
  return { text: info.level, cls: info.cls };
}

function getBarClass(level) {
  return getProficiencyLevel(level).barCls;
}

function getCategoryLabel(cat) {
  const map = {
    web: 'Web Development',
    data: 'Data / AI / ML',
    tools: 'Tools & DevOps',
    soft: 'Soft Skills',
    other: 'General',
  };
  return map[cat] || cat || 'General';
}

let activeSkillFilter = 'all';

async function fetchUserSkills() {
  try {
    const data = await apiFetch('/skills/user');
    userSkillsCache = Array.isArray(data) ? data : (data.skills || []);
    return userSkillsCache;
  } catch (err) {
    console.error('Failed to load user skills:', err);
    return userSkillsCache;
  }
}

async function renderSkills(filter = activeSkillFilter) {
  activeSkillFilter = filter;
  const grid = document.getElementById('skillsGrid');
  if (!grid) return;

  grid.innerHTML = '<div style="grid-column:1/-1;text-align:center;padding:40px;color:var(--text-muted);">Loading skills...</div>';

  const skills = await fetchUserSkills();

  const filtered = skills.filter(s => {
    if (filter === 'all') return true;
    if (filter === 'beginner')     return s.level < 50;
    if (filter === 'intermediate') return s.level >= 50 && s.level < 80;
    if (filter === 'advanced')     return s.level >= 80;
    if (filter === 'web')          return s.category === 'web';
    if (filter === 'data')         return s.category === 'data';
    return true;
  });

  if (filtered.length === 0) {
    grid.innerHTML = `
      <div class="empty-state" style="grid-column:1/-1">
        <div class="empty-icon">🔍</div>
        <h3>No skills found</h3>
        <p>No skills match this filter. Click "+ Add Skill" above to assess and add your skills.</p>
      </div>`;
    return;
  }

  grid.innerHTML = filtered.map(skill => {
    const lbl = getLevelLabel(skill.level);
    const barCls = getBarClass(skill.level);
    return `
      <div class="skill-card" id="skillCard-${skill.id}" data-skill-id="${skill.id}" data-category="${skill.category}" data-level="${skill.level}">
        <div class="skill-card-icon" style="background:${skill.color || '#f1f5f9'}">${skill.icon || '⭐'}</div>
        <div class="skill-card-header">
          <h3>${escapeHtml(skill.name)}</h3>
          <span class="badge ${lbl.cls}" id="skillCardBadge-${skill.id}">${lbl.text}</span>
        </div>
        <p>${getCategoryLabel(skill.category)} ${skill.notes ? '• ' + escapeHtml(skill.notes) : ''}</p>
        <div class="skill-level-label">
          <span>Proficiency</span>
          <span id="skillCardPercent-${skill.id}">${skill.level}%</span>
        </div>
        <div class="progress-bar-wrap">
          <div class="progress-bar ${barCls}" id="skillCardBar-${skill.id}" style="width:${skill.level}%;"></div>
        </div>
        <div style="display:flex;justify-content:space-between;margin-top:14px;gap:8px;">
          <button class="btn btn-outline btn-sm" style="flex:1;" onclick="openSkillChecklist(${skill.id})">✏️ Update Checklist</button>
          <button class="btn btn-sm" style="background:#fee2e2;color:#b91c1c;border:none;" title="Remove skill" onclick="confirmRemoveSkill(${skill.id}, '${escapeHtml(skill.name)}')">🗑️</button>
        </div>
      </div>`;
  }).join('');
}

function filterSkills(btn, filter) {
  document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
  if (btn) btn.classList.add('active');
  renderSkills(filter);
}

function updateSkillCard(skillId, data) {
  const card = document.getElementById(`skillCard-${skillId}`);
  if (!card) return;

  const pct = Math.max(0, Math.min(100, Math.round(data.proficiency || 0)));
  const levelInfo = getProficiencyLevel(pct);

  const percentEl = document.getElementById(`skillCardPercent-${skillId}`);
  if (percentEl) percentEl.textContent = `${pct}%`;

  const barEl = document.getElementById(`skillCardBar-${skillId}`);
  if (barEl) {
    barEl.style.width = `${pct}%`;
    barEl.className = `progress-bar ${levelInfo.barCls}`;
  }

  const badgeEl = document.getElementById(`skillCardBadge-${skillId}`);
  if (badgeEl) {
    badgeEl.textContent = levelInfo.level;
    badgeEl.className = `badge ${levelInfo.cls}`;
  }

  card.dataset.level = pct;
}

function ensureChecklistModal() {
  if (document.getElementById('skillChecklistModal')) return;

  const modalHtml = `
    <!-- Skill Checklist Modal -->
    <div class="checklist-modal-overlay" id="skillChecklistModal" role="dialog" aria-modal="true" aria-labelledby="checklistSkillName">
      <div class="modal checklist-modal">
        <div class="checklist-header">
          <div class="checklist-title-wrap">
            <span class="checklist-badge-cat" id="checklistSkillCategory">Web Dev</span>
            <h2 id="checklistSkillName">Skill Milestones</h2>
            <p class="checklist-subtitle">Select the milestones you've mastered to calculate your proficiency.</p>
          </div>
          <button class="checklist-close-btn" onclick="closeSkillChecklist()" aria-label="Close modal">&times;</button>
        </div>

        <div class="checklist-stats-bar">
          <div class="checklist-stat-box">
            <span class="stat-caption">Milestones Completed</span>
            <div class="stat-value" id="checklistCompletedRatio">0 / 0</div>
          </div>
          <div class="checklist-stat-box">
            <span class="stat-caption">Proficiency Score</span>
            <div class="stat-value highlight" id="checklistProficiencyText">0%</div>
          </div>
          <div class="checklist-stat-box">
            <span class="stat-caption">Current Level</span>
            <div id="checklistLevelBadgeWrap">
              <span class="badge badge-red" id="checklistLevelBadge">Beginner</span>
            </div>
          </div>
        </div>

        <div class="checklist-progress-wrap">
          <div class="progress-bar-wrap" style="height: 10px; border-radius: 999px;">
            <div class="progress-bar red" id="checklistProgressBar" style="width: 0%;"></div>
          </div>
        </div>

        <div class="checklist-scroll-area">
          <div class="checklist-section-title">
            <span>Your Learning Milestones</span>
            <span id="checklistCountBadge" style="font-size: 11px; color: #94a3b8; font-weight: normal;"></span>
          </div>
          <div id="checklistItemsList" class="checklist-items-list"></div>
        </div>

        <div class="checklist-footer">
          <div class="checklist-footer-status" id="checklistUnsavedHint">
            <span>● Select milestones to update proficiency</span>
          </div>
          <div class="checklist-footer-actions">
            <button class="btn btn-outline" id="checklistCancelBtn" onclick="closeSkillChecklist()">Cancel</button>
            <button class="btn btn-primary" id="checklistSaveBtn" onclick="saveSkillChecklist()">
              <span class="btn-text">Save Changes</span>
            </button>
          </div>
        </div>
      </div>
    </div>`;

  document.body.insertAdjacentHTML('beforeend', modalHtml);
}

function setupChecklistEscapeHandler() {
  document.addEventListener('keydown', checklistKeydownHandler);
  const modal = document.getElementById('skillChecklistModal');
  if (modal) {
    modal.onclick = function(e) {
      if (e.target === modal) closeSkillChecklist();
    };
  }
}

function removeChecklistEscapeHandler() {
  document.removeEventListener('keydown', checklistKeydownHandler);
}

function checklistKeydownHandler(e) {
  if (e.key === 'Escape') {
    closeSkillChecklist();
  }
}

async function openSkillChecklist(skillId) {
  ensureChecklistModal();
  const modal = document.getElementById('skillChecklistModal');
  if (!modal) return;

  modal.classList.add('open');

  const itemsContainer = document.getElementById('checklistItemsList');
  if (itemsContainer) {
    itemsContainer.innerHTML = `
      <div class="checklist-loading">
        <div class="checklist-spinner"></div>
        <div>Loading skill milestones...</div>
      </div>`;
  }

  document.getElementById('checklistSkillName').textContent = 'Loading...';
  document.getElementById('checklistSkillCategory').textContent = 'Skill Milestones';
  document.getElementById('checklistCompletedRatio').textContent = '- / -';
  document.getElementById('checklistProficiencyText').textContent = '-%';
  document.getElementById('checklistProgressBar').style.width = '0%';
  document.getElementById('checklistSaveBtn').disabled = true;
  document.getElementById('checklistUnsavedHint').innerHTML = '<span>Loading checklist...</span>';

  try {
    const res = await apiFetch(`/skills/${skillId}/checklist`);
    if (!res || !res.success) {
      throw new Error(res?.error || 'Failed to load checklist');
    }

    const { data } = res;
    const initialCompleted = new Set(data.checklist.filter(i => i.completed).map(i => i.id));

    currentChecklistSkill = {
      skillId: data.skillId,
      name: data.name,
      category: data.category,
      totalItems: data.totalItems,
      initialCompletedIds: new Set(initialCompleted),
      draftCompletedIds: new Set(initialCompleted),
      savedProficiency: data.proficiency,
      savedLevel: data.level,
    };
    currentChecklistItems = data.checklist;

    renderChecklist(currentChecklistSkill, currentChecklistItems);
    setupChecklistEscapeHandler();
  } catch (err) {
    if (itemsContainer) {
      itemsContainer.innerHTML = `
        <div class="checklist-loading" style="color:#f87171;">
          <div style="font-size:24px;margin-bottom:8px;">⚠️</div>
          <div>Failed to load checklist: ${escapeHtml(err.message)}</div>
          <button class="btn btn-outline btn-sm" style="margin-top:14px;" onclick="openSkillChecklist(${skillId})">Retry</button>
        </div>`;
    }
    showProfileToast('❌ Failed to load checklist: ' + err.message);
  }
}

function renderChecklist(skillMeta, items) {
  const nameEl = document.getElementById('checklistSkillName');
  if (nameEl) nameEl.textContent = skillMeta.name;

  const catEl = document.getElementById('checklistSkillCategory');
  if (catEl) catEl.textContent = getCategoryLabel(skillMeta.category);

  const container = document.getElementById('checklistItemsList');
  if (!items || items.length === 0) {
    if (container) {
      container.innerHTML = `
        <div class="checklist-loading">
          <div>No milestones configured for this skill yet.</div>
        </div>`;
    }
    updateChecklistDisplay(0, 0);
    return;
  }

  container.innerHTML = items.map((item, index) => {
    const isChecked = skillMeta.draftCompletedIds.has(item.id);
    return `
      <div class="checklist-item ${isChecked ? 'checked' : ''}"
           id="checklistItem-${item.id}"
           onclick="handleChecklistToggle('${item.id}')"
           role="checkbox"
           aria-checked="${isChecked}"
           tabindex="0"
           onkeydown="if(event.key===' '||event.key==='Enter'){event.preventDefault();handleChecklistToggle('${item.id}');}">
        <div class="checklist-checkbox-custom">
          <svg class="checklist-check-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="20 6 9 17 4 12"></polyline>
          </svg>
        </div>
        <span class="checklist-item-text">${escapeHtml(item.text)}</span>
        <span class="checklist-item-order">#${index + 1}</span>
      </div>`;
  }).join('');

  updateChecklistDisplay(skillMeta.draftCompletedIds.size, items.length);

  const saveBtn = document.getElementById('checklistSaveBtn');
  if (saveBtn) saveBtn.disabled = true;

  const hintEl = document.getElementById('checklistUnsavedHint');
  if (hintEl) hintEl.innerHTML = '<span style="color:#94a3b8;">✓ All changes saved</span>';
}

function handleChecklistToggle(itemId) {
  if (!currentChecklistSkill) return;

  const set = currentChecklistSkill.draftCompletedIds;
  if (set.has(itemId)) {
    set.delete(itemId);
  } else {
    set.add(itemId);
  }

  const itemEl = document.getElementById(`checklistItem-${itemId}`);
  if (itemEl) {
    const isNowChecked = set.has(itemId);
    itemEl.classList.toggle('checked', isNowChecked);
    itemEl.setAttribute('aria-checked', isNowChecked);
  }

  const completedCount = set.size;
  const totalCount = currentChecklistItems.length;
  const proficiency = calculateProficiency(completedCount, totalCount);
  const levelInfo = getProficiencyLevel(proficiency);

  updateChecklistDisplay(completedCount, totalCount);

  // Live preview on the main skill card
  updateSkillCard(currentChecklistSkill.skillId, {
    proficiency,
    level: levelInfo.level,
    levelCls: levelInfo.cls,
    barCls: levelInfo.barCls,
  });

  // Check dirty state
  const isDirty = !setsEqual(currentChecklistSkill.initialCompletedIds, set);
  const saveBtn = document.getElementById('checklistSaveBtn');
  const hintEl = document.getElementById('checklistUnsavedHint');

  if (saveBtn) saveBtn.disabled = !isDirty;
  if (hintEl) {
    if (isDirty) {
      hintEl.innerHTML = '<span style="color:#f59e0b;font-weight:600;">● Unsaved changes</span>';
    } else {
      hintEl.innerHTML = '<span style="color:#94a3b8;">✓ All changes saved</span>';
    }
  }
}

function updateChecklistDisplay(completedCount, totalCount) {
  const proficiency = calculateProficiency(completedCount, totalCount);
  const levelInfo = getProficiencyLevel(proficiency);

  const ratioEl = document.getElementById('checklistCompletedRatio');
  if (ratioEl) ratioEl.textContent = `${completedCount} / ${totalCount}`;

  const pctEl = document.getElementById('checklistProficiencyText');
  if (pctEl) pctEl.textContent = `${proficiency}%`;

  const barEl = document.getElementById('checklistProgressBar');
  if (barEl) {
    barEl.style.width = `${proficiency}%`;
    barEl.className = `progress-bar ${levelInfo.barCls}`;
  }

  const badgeEl = document.getElementById('checklistLevelBadge');
  if (badgeEl) {
    badgeEl.textContent = levelInfo.level;
    badgeEl.className = `badge ${levelInfo.cls}`;
  }

  const countBadge = document.getElementById('checklistCountBadge');
  if (countBadge) {
    countBadge.textContent = `${completedCount} of ${totalCount} completed`;
  }
}

async function saveSkillChecklist() {
  if (!currentChecklistSkill) return;

  const saveBtn = document.getElementById('checklistSaveBtn');
  const cancelBtn = document.getElementById('checklistCancelBtn');
  const originalHtml = saveBtn ? saveBtn.innerHTML : 'Save Changes';

  if (saveBtn) {
    saveBtn.disabled = true;
    saveBtn.innerHTML = `
      <div style="display:inline-flex;align-items:center;gap:8px;">
        <div class="checklist-spinner" style="width:14px;height:14px;border-width:2px;margin:0;"></div>
        <span>Saving...</span>
      </div>`;
  }
  if (cancelBtn) cancelBtn.disabled = true;

  const completedItemIds = Array.from(currentChecklistSkill.draftCompletedIds);
  const skillId = currentChecklistSkill.skillId;
  const skillName = currentChecklistSkill.name;

  try {
    const res = await apiFetch(`/skills/${skillId}/checklist`, {
      method: 'PUT',
      body: JSON.stringify({ completedItemIds }),
    });

    if (!res || !res.success) {
      throw new Error(res?.error || 'Failed to save checklist');
    }

    const { data } = res;

    // Update confirmed state
    currentChecklistSkill.initialCompletedIds = new Set(completedItemIds);
    currentChecklistSkill.savedProficiency = data.proficiency;
    currentChecklistSkill.savedLevel = data.level;

    // Update cached user skill in memory so filters reflect new level
    const cached = userSkillsCache.find(s => s.id === skillId || s.skill_id === skillId);
    if (cached) {
      cached.level = data.proficiency;
    }

    // Update card with confirmed server state
    updateSkillCard(skillId, {
      proficiency: data.proficiency,
      level: data.level,
    });

    showProfileToast(`✅ "${skillName}" proficiency saved: ${data.proficiency}% (${data.level})!`);

    closeSkillChecklist(true);
  } catch (err) {
    showProfileToast('❌ Failed to save checklist: ' + err.message);
    if (saveBtn) {
      saveBtn.disabled = false;
      saveBtn.innerHTML = originalHtml;
    }
    if (cancelBtn) cancelBtn.disabled = false;
  }
}

function closeSkillChecklist(saved = false) {
  const modal = document.getElementById('skillChecklistModal');
  if (!modal) return;

  // If closing without saving, restore preview card to original saved state
  if (!saved && currentChecklistSkill) {
    updateSkillCard(currentChecklistSkill.skillId, {
      proficiency: currentChecklistSkill.savedProficiency,
      level: currentChecklistSkill.savedLevel,
    });
  }

  modal.classList.remove('open');
  currentChecklistSkill = null;
  currentChecklistItems = [];
  removeChecklistEscapeHandler();
}

async function addSkill() {
  const name     = document.getElementById('skillName').value.trim();
  const category = document.getElementById('skillCategory').value;
  const level    = parseInt(document.getElementById('skillLevel').value, 10);
  const notes    = document.getElementById('skillNote') ? document.getElementById('skillNote').value.trim() : '';

  if (!name) {
    showProfileToast('⚠️ Please enter a skill name.');
    return;
  }

  try {
    await apiFetch('/skills/user', {
      method: 'POST',
      body: JSON.stringify({
        name,
        skill_name: name,
        category,
        level,
        notes,
      }),
    });

    document.getElementById('skillName').value = '';
    document.getElementById('skillLevel').value = 50;
    const valEl = document.getElementById('skillLevelVal');
    if (valEl) valEl.textContent = '50';
    if (document.getElementById('skillNote')) document.getElementById('skillNote').value = '';

    closeModal('addSkillModal');
    showProfileToast(`✅ Skill "${name}" saved!`);
    await renderSkills(activeSkillFilter);
  } catch (err) {
    showProfileToast('❌ Failed to save skill: ' + err.message);
  }
}

function confirmRemoveSkill(id, name) {
  const modal = document.getElementById('removeSkillModal');
  const textEl = document.getElementById('removeSkillModalText');
  const confirmBtn = document.getElementById('confirmRemoveSkillBtn');

  if (textEl) textEl.textContent = `Are you sure you want to remove "${name}" from your tracked skills?`;

  if (confirmBtn) {
    confirmBtn.onclick = async function() {
      try {
        confirmBtn.disabled = true;
        await apiFetch(`/skills/user/${id}`, { method: 'DELETE' });
        closeModal('removeSkillModal');
        showProfileToast(`🗑️ Removed "${name}"`);
        await renderSkills(activeSkillFilter);
      } catch (err) {
        showProfileToast('❌ Failed to remove skill: ' + err.message);
      } finally {
        confirmBtn.disabled = false;
      }
    };
  }

  if (modal) {
    modal.classList.add('open');
  } else {
    // Fallback if modal not in DOM
    (async () => {
      try {
        await apiFetch(`/skills/user/${id}`, { method: 'DELETE' });
        showProfileToast(`🗑️ Removed "${name}"`);
        await renderSkills(activeSkillFilter);
      } catch (err) {
        showProfileToast('❌ Failed to remove skill: ' + err.message);
      }
    })();
  }
}

// ==================== DASHBOARD SECTION ====================

async function renderDashboard() {
  const dashSection = document.getElementById('section-dashboard');
  if (!dashSection) return;

  try {
    const data = await apiFetch('/dashboard');
    const { stats, topSkills, todayTasks, recentActivity, user } = data;

    if (user) {
      currentUser = user;
      updateUserUI();
    }

    // Direct ID-based stats updating (with animated progress bars)
    const skillsCountEl = document.getElementById('dashSkillsCount');
    const tasksCountEl = document.getElementById('dashTasksCount');
    const tasksSubEl = document.getElementById('dashTasksSub');
    const progressValEl = document.getElementById('dashProgressVal');
    const progressBarEl = document.getElementById('dashProgressBar');
    const progressRatioEl = document.getElementById('dashProgressRatio');
    const streakCountEl = document.getElementById('dashStreakCount');

    const totalTasks = stats.totalTasks || 0;
    const completedTasks = stats.tasksCompleted || 0;
    const remainingTasks = stats.remainingTasks !== undefined ? stats.remainingTasks : Math.max(0, totalTasks - completedTasks);
    const overallProgress = stats.overallProgress || (totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0);

    if (skillsCountEl) skillsCountEl.textContent = stats.skillsTracked || 0;
    if (tasksCountEl) tasksCountEl.textContent = completedTasks;
    if (tasksSubEl) tasksSubEl.textContent = `${remainingTasks} remaining`;
    if (progressValEl) progressValEl.textContent = `${overallProgress}%`;
    if (progressBarEl) {
      progressBarEl.style.width = `${overallProgress}%`;
      progressBarEl.className = 'progress-bar' + (overallProgress === 100 ? ' success' : '');
    }
    if (progressRatioEl) progressRatioEl.textContent = `${completedTasks} / ${totalTasks} tasks`;
    if (streakCountEl) streakCountEl.textContent = stats.dayStreak || 0;

    // Fallback for querySelector stat-cards if present
    const statCards = document.querySelectorAll('.stat-card');
    if (statCards.length >= 4) {
      if (!skillsCountEl) statCards[0].querySelector('h3').textContent = stats.skillsTracked || 0;
      if (!tasksCountEl) statCards[1].querySelector('h3').textContent = completedTasks;
      if (!progressValEl) statCards[2].querySelector('h3').textContent = `${overallProgress}%`;
      if (!streakCountEl) statCards[3].querySelector('h3').textContent = stats.dayStreak || 0;
    }

    // Top 6 skills overview
    const skillIds = ['html', 'js', 'react', 'python', 'sql', 'git'];
    skillIds.forEach(id => {
      const el = document.getElementById('dash-skill-' + id);
      if (el) el.innerHTML = '';
    });

    if (topSkills && topSkills.length > 0) {
      topSkills.forEach((skill, i) => {
        const el = document.getElementById('dash-skill-' + skillIds[i]);
        if (!el) return;
        const barCls = getBarClass(skill.level);
        el.innerHTML = `
          <div style="display:flex;justify-content:space-between;font-size:13px;font-weight:600;color:var(--text-main);margin-bottom:6px;">
            <span>${skill.icon || '⭐'} ${escapeHtml(skill.name)}</span>
            <span style="color:var(--text-muted)">${skill.level}%</span>
          </div>
          <div class="progress-bar-wrap">
            <div class="progress-bar ${barCls}" style="width:${skill.level}%"></div>
          </div>`;
      });
    }

    // Today's Tasks
    const todayList = document.getElementById('dashTodayTasksList');
    const todaySub = document.getElementById('dashTodayTasksSub');
    if (todayList) {
      todayList.innerHTML = '';
      const pendingCount = (todayTasks || []).filter(t => !t.completed).length;
      if (todaySub) todaySub.textContent = `${pendingCount} tasks remaining`;

      if (!todayTasks || todayTasks.length === 0) {
        todayList.innerHTML = '<div style="padding:20px 0;text-align:center;color:var(--text-muted);font-size:13px;">No tasks due today. All clear! 🎉</div>';
      } else {
        todayTasks.slice(0, 5).forEach(task => {
          const mini = document.createElement('div');
          mini.className = 'task-mini';
          mini.id = `dash-mini-task-${task.id}`;
          mini.innerHTML = `
            <div class="task-mini-checkbox ${task.completed ? 'done' : ''}" onclick="toggleDashboardTask(${task.id})">${task.completed ? '✓' : ''}</div>
            <p class="${task.completed ? 'done-text' : ''}" onclick="toggleDashboardTask(${task.id})" style="cursor:pointer;">${escapeHtml(task.name)}</p>
          `;
          todayList.appendChild(mini);
        });
      }
    }

    // Recent Activity list
    const activityList = document.querySelector('.activity-list');
    if (activityList && recentActivity) {
      if (recentActivity.length === 0) {
        activityList.innerHTML = '<li class="activity-item"><div class="activity-dot"></div><div><p>Welcome to SkillMap! Start by adding skills and tasks.</p><span>Just now</span></div></li>';
      } else {
        activityList.innerHTML = recentActivity.map(item => `
          <li class="activity-item">
            <div class="activity-dot green"></div>
            <div>
              <p>Completed task: ${escapeHtml(item.name)}</p>
              <span>${formatTimeAgo(item.completed_at)}</span>
            </div>
          </li>
        `).join('');
      }
    }
  } catch (err) {
    console.error('Failed to load dashboard:', err);
  }
}

async function toggleDashboardTask(taskId) {
  try {
    // Optimistic UI toggle for instant responsiveness
    const miniEl = document.getElementById(`dash-mini-task-${taskId}`);
    if (miniEl) {
      const box = miniEl.querySelector('.task-mini-checkbox');
      const p = miniEl.querySelector('p');
      if (box) {
        const isDone = box.classList.contains('done');
        box.classList.toggle('done', !isDone);
        box.textContent = isDone ? '' : '✓';
        if (p) p.classList.toggle('done-text', !isDone);
      }
    }
    const res = await apiFetch(`/tasks/${taskId}/toggle`, { method: 'PATCH' });
    if (res.overallStats) {
      const overall = res.overallStats;
      const progressValEl = document.getElementById('dashProgressVal');
      const progressBarEl = document.getElementById('dashProgressBar');
      const progressRatioEl = document.getElementById('dashProgressRatio');
      const tasksCountEl = document.getElementById('dashTasksCount');
      const tasksSubEl = document.getElementById('dashTasksSub');

      if (progressValEl) progressValEl.textContent = `${overall.overallProgress}%`;
      if (progressBarEl) progressBarEl.style.width = `${overall.overallProgress}%`;
      if (progressRatioEl) progressRatioEl.textContent = `${overall.completedTasks} / ${overall.totalTasks} tasks`;
      if (tasksCountEl) tasksCountEl.textContent = overall.completedTasks;
      if (tasksSubEl) tasksSubEl.textContent = `${overall.remainingTasks} remaining`;
    }
    await renderDashboard();
  } catch (err) {
    alert('Failed to update task: ' + err.message);
    await renderDashboard();
  }
}

// ==================== TASKS SECTION ====================

let activeTaskFilter = 'all';
let currentSearchTerm = '';

async function fetchUserTasks() {
  try {
    const data = await apiFetch('/tasks');
    const tasks = Array.isArray(data) ? data : (data.tasks || []);
    const stats = data && data.stats ? data.stats : null;
    userTasksCache = tasks;
    return { tasks, stats };
  } catch (err) {
    console.error('Failed to fetch tasks:', err);
    return { tasks: userTasksCache, stats: { total: 0, completed: 0, pending: 0 } };
  }
}

async function renderTasks(filter = activeTaskFilter, search = currentSearchTerm) {
  activeTaskFilter = filter;
  currentSearchTerm = search;

  const list = document.getElementById('taskList');
  if (!list) return;

  const { tasks, stats } = await fetchUserTasks();

  const total = stats && stats.totalTasks !== undefined ? stats.totalTasks : (stats && stats.total !== undefined ? stats.total : tasks.length);
  const completed = stats && stats.completedTasks !== undefined ? stats.completedTasks : (stats && stats.completed !== undefined ? stats.completed : tasks.filter(t => t.completed).length);
  const pending = stats && stats.remainingTasks !== undefined ? stats.remainingTasks : Math.max(0, total - completed);
  const progressPercent = stats && stats.overallProgress !== undefined
    ? stats.overallProgress
    : (stats && stats.progressPercent !== undefined ? stats.progressPercent : (total > 0 ? Math.round((completed / total) * 100) : 0));

  // Update counters
  const totalEl = document.getElementById('taskTotalCount');
  const doneEl = document.getElementById('taskDoneCount');
  const pendingEl = document.getElementById('taskPendingCount');

  if (totalEl) totalEl.textContent = total;
  if (doneEl) doneEl.textContent = completed;
  if (pendingEl) pendingEl.textContent = pending;

  // Update progress bar & percentage in tasks page
  const pBar = document.getElementById('tasksProgressBar');
  if (pBar) {
    pBar.style.width = `${progressPercent}%`;
    pBar.className = 'progress-bar' + (progressPercent === 100 ? ' success' : '');
  }

  const pPercent = document.getElementById('tasksProgressPercent');
  if (pPercent) pPercent.textContent = `${progressPercent}%`;

  const pRatio = document.getElementById('tasksProgressRatio');
  if (pRatio) pRatio.textContent = `${completed} of ${total} tasks completed`;

  const remText = document.getElementById('tasksRemainingText');
  if (remText) remText.textContent = `${pending} remaining`;

  let filtered = tasks.filter(t => {
    const matchSearch = (t.name + ' ' + (t.description || '')).toLowerCase().includes(search.toLowerCase());
    if (filter === 'pending')   return !t.completed && matchSearch;
    if (filter === 'completed') return t.completed  && matchSearch;
    if (filter === 'today')     return t.due === 'today' && matchSearch;
    return matchSearch;
  });

  if (filtered.length === 0) {
    list.innerHTML = '<li><div class="empty-state"><div class="empty-icon">✅</div><h3>No tasks here</h3><p>All clear — or try a different filter.</p></div></li>';
    return;
  }

  list.innerHTML = filtered.map(task => {
    const dueClass = task.due;
    const dueLabel = task.due === 'overdue' ? '⚠️ Overdue' : task.due === 'today' ? '📅 Today' : '🗓️ Upcoming';
    return `
      <li class="task-item ${task.completed ? 'completed' : ''}" id="task-row-${task.id}">
        <div class="task-checkbox" onclick="toggleTask(${task.id})">${task.completed ? '✓' : ''}</div>
        <div class="task-body" onclick="toggleTask(${task.id})">
          <h4>${escapeHtml(task.name)}</h4>
          <p>${escapeHtml(task.description || 'No description')}</p>
        </div>
        <div style="display:flex;align-items:center;gap:10px;">
          <span class="task-due ${dueClass}">${dueLabel}</span>
          <button class="btn btn-sm" style="background:#fee2e2;color:#b91c1c;border:none;padding:4px 8px;cursor:pointer;" onclick="deleteTask(${task.id})">🗑️</button>
        </div>
      </li>`;
  }).join('');
}

function filterTasks() {
  const searchInput = document.getElementById('taskSearch');
  const filterSelect = document.getElementById('taskFilter');
  const search = searchInput ? searchInput.value : '';
  const filter = filterSelect ? filterSelect.value : 'all';
  renderTasks(filter, search);
}

async function toggleTask(id) {
  try {
    // Optimistic toggle
    const row = document.getElementById(`task-row-${id}`);
    if (row) {
      const isDone = row.classList.contains('completed');
      row.classList.toggle('completed', !isDone);
      const box = row.querySelector('.task-checkbox');
      if (box) box.textContent = isDone ? '' : '✓';
    }

    const res = await apiFetch(`/tasks/${id}/toggle`, { method: 'PATCH' });
    showProfileToast(res.task && res.task.completed ? '✅ Task completed!' : 'Task marked as pending.');
    await renderTasks(activeTaskFilter, currentSearchTerm);

    if (document.getElementById('dashProgressBar')) {
      renderDashboard();
    }
  } catch (err) {
    alert('Failed to toggle task: ' + err.message);
    await renderTasks(activeTaskFilter, currentSearchTerm);
  }
}

async function deleteTask(id) {
  if (!confirm('Delete this task?')) return;
  try {
    await apiFetch(`/tasks/${id}`, { method: 'DELETE' });
    showProfileToast('🗑️ Task deleted.');
    await renderTasks(activeTaskFilter, currentSearchTerm);
    if (document.getElementById('dashProgressBar')) {
      renderDashboard();
    }
  } catch (err) {
    alert('Failed to delete task: ' + err.message);
  }
}

async function addTask() {
  const name     = document.getElementById('taskName').value.trim();
  const desc     = document.getElementById('taskDesc') ? document.getElementById('taskDesc').value.trim() : '';
  const dueEl    = document.getElementById('taskDue');
  const priority = document.getElementById('taskPriority') ? document.getElementById('taskPriority').value : 'medium';
  const todayStr = new Date().toISOString().split('T')[0];
  const dueVal   = (dueEl && dueEl.value) ? (dueEl.value === todayStr ? 'today' : dueEl.value) : 'today';

  if (!name) {
    showProfileToast('⚠️ Please enter a task name.');
    return;
  }

  try {
    await apiFetch('/tasks', {
      method: 'POST',
      body: JSON.stringify({
        name,
        description: desc,
        due: dueVal,
        priority,
      }),
    });

    document.getElementById('taskName').value = '';
    if (document.getElementById('taskDesc')) document.getElementById('taskDesc').value = '';
    closeModal('addTaskModal');
    showProfileToast('✅ Task added successfully!');
    await renderTasks(activeTaskFilter, currentSearchTerm);
    if (document.getElementById('dashProgressBar')) {
      renderDashboard();
    }
  } catch (err) {
    alert('Failed to create task: ' + err.message);
  }
}

// ==================== LEARNING ROADMAP SECTION ====================

async function loadJobRoles() {
  try {
    const data = await apiFetch('/jobroles');
    jobRolesCache = data.roles || [];
    return jobRolesCache;
  } catch (err) {
    console.error('Failed to load job roles:', err);
    return [];
  }
}

async function renderRoadmap() {
  const container = document.getElementById('roadmapTimeline');
  if (!container) return;

  try {
    const data = await apiFetch('/roadmap');
    activeRoadmapCache = data.roadmap;
    const tasks = data.tasks || [];
    const stats = data.stats || { total: 0, done: 0, inProgress: 0, pending: 0, progressPercent: 0 };

    // Update Current Path card elements
    const pathTitleEl = document.getElementById('roadmapPathTitle') || document.querySelector('.card-title');
    if (pathTitleEl && activeRoadmapCache) {
      pathTitleEl.textContent = `📍 Current Path: ${activeRoadmapCache.role_title || activeRoadmapCache.title}`;
    }

    const pathBadgeEl = document.getElementById('roadmapPathBadge');
    if (pathBadgeEl && activeRoadmapCache) {
      pathBadgeEl.textContent = activeRoadmapCache.role_title || 'Career Roadmap';
    }

    // Status badges
    const doneBadge = document.getElementById('rmDoneBadge');
    const pendingBadge = document.getElementById('rmPendingBadge');
    if (doneBadge) doneBadge.textContent = `✅ ${stats.done || stats.completed || 0} Done`;
    if (pendingBadge) pendingBadge.textContent = `⬜ ${stats.pending || 0} Pending`;

    const statusBadgesWrap = document.querySelector('.card div[style*="gap:10px"]');
    if (statusBadgesWrap && !doneBadge) {
      statusBadgesWrap.innerHTML = `
        <span class="badge badge-green">✅ ${stats.done || 0} Done</span>
        <span class="badge badge-blue">🔵 ${stats.inProgress || 0} In Progress</span>
        <span class="badge badge-gray">⬜ ${stats.pending || 0} Pending</span>
      `;
    }

    // Progress bar and text
    const pBar = document.getElementById('roadmapProgressBar') || document.querySelector('.card .progress-bar');
    if (pBar) {
      pBar.style.width = `${stats.progressPercent || 0}%`;
      pBar.className = 'progress-bar' + (stats.progressPercent === 100 ? ' success' : '');
    }

    const pText = document.getElementById('roadmapProgressText') || document.querySelector('.card p[style*="font-size:12px"]');
    if (pText) pText.textContent = `${stats.progressPercent || 0}% Complete`;

    const ratioText = document.getElementById('roadmapTaskRatioText');
    if (ratioText) ratioText.textContent = `${stats.done || stats.completed || 0} / ${stats.total || 0} tasks completed`;

    // Populate timeline
    if (tasks.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <div class="empty-icon">🗺️</div>
          <h3>No Active Roadmap Yet</h3>
          <p>Click "Change Path" above to select a career track and generate a personalized step-by-step roadmap based on your skill gaps.</p>
        </div>`;
    } else {
      container.innerHTML = tasks.map(item => {
        const isDone = item.status === 'done';
        const isInProgress = item.status === 'in_progress';
        const statusBadge = isDone
          ? `<span class="badge badge-green" id="rm-status-badge-${item.id}">✅ Completed</span>`
          : (isInProgress
            ? `<span class="badge badge-blue" id="rm-status-badge-${item.id}">🔵 In Progress</span>`
            : `<span class="badge badge-gray" id="rm-status-badge-${item.id}">⬜ Pending</span>`);

        return `
          <div class="roadmap-item ${item.status}" id="roadmap-task-${item.id}">
            <div class="roadmap-card ${isDone ? 'done' : ''}">
              <div class="roadmap-card-top">
                <div class="roadmap-checkbox-wrap">
                  <div class="roadmap-checkbox ${isDone ? 'done' : ''}"
                       id="rm-check-${item.id}"
                       onclick="toggleRoadmapTaskCompletion(${item.id})"
                       title="${isDone ? 'Click to mark as pending' : 'Click to mark as completed'}">
                    ${isDone ? '✓' : ''}
                  </div>
                  <div style="flex:1;">
                    <div style="display:flex;align-items:center;gap:8px;margin-bottom:4px;flex-wrap:wrap;">
                      <span style="font-size:11px;font-weight:700;color:var(--primary);text-transform:uppercase;">${escapeHtml(item.skill_name)} • ${escapeHtml(item.phase || 'Module')}</span>
                      ${statusBadge}
                    </div>
                    <h3 id="rm-title-${item.id}" style="${isDone ? 'text-decoration:line-through;color:#065f46;' : ''}">${escapeHtml(item.title)}</h3>
                    <p>${escapeHtml(item.description)}</p>
                  </div>
                </div>
              </div>
              <div style="display:flex;align-items:center;justify-content:space-between;margin-top:12px;padding-top:10px;border-top:1px solid #f1f5f9;flex-wrap:wrap;gap:8px;">
                <span style="font-size:11px;color:var(--text-muted);">⏱️ ${item.estimated_hours || 4} hours • Difficulty: ${item.difficulty || 'Intermediate'}</span>
                <button class="btn-task-toggle ${isDone ? 'done' : 'pending'}"
                        id="rm-btn-${item.id}"
                        onclick="toggleRoadmapTaskCompletion(${item.id})">
                  ${isDone ? '↺ Reopen Task' : '✓ Mark Completed'}
                </button>
              </div>
              ${item.resource_url ? `
                <div class="roadmap-resources">
                  <a href="${item.resource_url}" target="_blank" rel="noopener noreferrer" class="badge badge-cyan" style="text-decoration:none;">📚 ${escapeHtml(item.resource_title || 'Resource Link')} ↗</a>
                </div>` : ''}
            </div>
          </div>`;
      }).join('');
    }

    // Populate Resources list
    const resList = document.getElementById('resourceList');
    if (resList) {
      const defaultResources = [
        { icon: '📹', title: 'React Official Documentation', source: 'React.dev', url: 'https://react.dev/learn', badge: 'Official' },
        { icon: '📖', title: 'JavaScript.info Guide', source: 'Open Source', url: 'https://javascript.info/', badge: 'Free' },
        { icon: '🎮', title: 'Flexbox Froggy & Grid Garden', source: 'Interactive Games', url: 'https://flexboxfroggy.com/', badge: 'Interactive' },
        { icon: '💻', title: 'freeCodeCamp Full Stack', source: 'freeCodeCamp.org', url: 'https://www.freecodecamp.org/', badge: 'Free' },
        { icon: '🎓', title: 'Full-Stack Open 2024', source: 'University of Helsinki', url: 'https://fullstackopen.com/en/', badge: 'Deep Dive' },
      ];

      resList.innerHTML = defaultResources.map(r => `
        <a href="${r.url}" target="_blank" rel="noopener noreferrer" style="text-decoration:none;"
           style="display:flex;align-items:center;gap:12px;padding:12px;border-radius:10px;border:1.5px solid var(--border);transition:all .25s ease;"
           onmouseover="this.style.borderColor='var(--primary)'" onmouseout="this.style.borderColor='var(--border)'">
          <div style="display:flex;align-items:center;gap:12px;padding:12px;border-radius:10px;border:1.5px solid var(--border);">
            <div style="font-size:24px;">${r.icon}</div>
            <div style="flex:1;">
              <div style="font-size:13px;font-weight:700;color:var(--text-main);">${r.title}</div>
              <div style="font-size:11px;color:var(--text-muted);">${r.source}</div>
            </div>
            <span class="badge badge-blue">${r.badge}</span>
          </div>
        </a>`).join('');
    }

    // Populate path change select in modal
    const pathSelect = document.getElementById('newPathSelect');
    if (pathSelect && jobRolesCache.length === 0) {
      const roles = await loadJobRoles();
      if (roles.length > 0) {
        pathSelect.innerHTML = roles.map(r => `
          <option value="${r.id}">${escapeHtml(r.title)}</option>
        `).join('');
      }
    }
  } catch (err) {
    console.error('Failed to load roadmap:', err);
  }
}

async function toggleRoadmapTaskCompletion(taskId) {
  try {
    // Optimistic UI update
    const checkEl = document.getElementById(`rm-check-${taskId}`);
    const btnEl = document.getElementById(`rm-btn-${taskId}`);
    const titleEl = document.getElementById(`rm-title-${taskId}`);
    const cardEl = checkEl ? checkEl.closest('.roadmap-card') : null;
    const badgeEl = document.getElementById(`rm-status-badge-${taskId}`);

    const wasDone = checkEl && checkEl.classList.contains('done');
    const isNowDone = !wasDone;

    if (checkEl) {
      checkEl.classList.toggle('done', isNowDone);
      checkEl.textContent = isNowDone ? '✓' : '';
    }
    if (cardEl) {
      cardEl.classList.toggle('done', isNowDone);
    }
    if (btnEl) {
      btnEl.className = 'btn-task-toggle ' + (isNowDone ? 'done' : 'pending');
      btnEl.textContent = isNowDone ? '↺ Reopen Task' : '✓ Mark Completed';
    }
    if (titleEl) {
      titleEl.style.textDecoration = isNowDone ? 'line-through' : 'none';
      titleEl.style.color = isNowDone ? '#065f46' : 'var(--text-main)';
    }
    if (badgeEl) {
      badgeEl.className = isNowDone ? 'badge badge-green' : 'badge badge-gray';
      badgeEl.textContent = isNowDone ? '✅ Completed' : '⬜ Pending';
    }

    // Call toggle endpoint
    const res = await apiFetch(`/roadmap/tasks/${taskId}/toggle`, { method: 'PATCH' });

    // Update UI counters and progress bar from actual server response
    if (res.roadmapStats) {
      const rs = res.roadmapStats;
      const pBar = document.getElementById('roadmapProgressBar') || document.querySelector('.card .progress-bar');
      if (pBar) {
        pBar.style.width = `${rs.progressPercent}%`;
        pBar.className = 'progress-bar' + (rs.progressPercent === 100 ? ' success' : '');
      }

      const pText = document.getElementById('roadmapProgressText') || document.querySelector('.card p[style*="font-size:12px"]');
      if (pText) pText.textContent = `${rs.progressPercent}% Complete`;

      const ratioText = document.getElementById('roadmapTaskRatioText');
      if (ratioText) ratioText.textContent = `${rs.done} / ${rs.total} tasks completed`;

      const doneBadge = document.getElementById('rmDoneBadge');
      if (doneBadge) doneBadge.textContent = `✅ ${rs.done} Done`;

      const pendingBadge = document.getElementById('rmPendingBadge');
      if (pendingBadge) pendingBadge.textContent = `⬜ ${rs.pending} Pending`;
    }

    // Also update dashboard widgets if rendered
    if (res.overallStats && document.getElementById('dashProgressBar')) {
      const os = res.overallStats;
      const dashBar = document.getElementById('dashProgressBar');
      const dashVal = document.getElementById('dashProgressVal');
      const dashRatio = document.getElementById('dashProgressRatio');
      const dashTasks = document.getElementById('dashTasksCount');
      const dashSub = document.getElementById('dashTasksSub');

      if (dashBar) dashBar.style.width = `${os.overallProgress}%`;
      if (dashVal) dashVal.textContent = `${os.overallProgress}%`;
      if (dashRatio) dashRatio.textContent = `${os.completedTasks} / ${os.totalTasks} tasks`;
      if (dashTasks) dashTasks.textContent = os.completedTasks;
      if (dashSub) dashSub.textContent = `${os.remainingTasks} remaining`;
    }

    showProfileToast(res.task && res.task.status === 'done' ? '✅ Task marked as completed!' : 'Task marked as pending.');
  } catch (err) {
    alert('Failed to update task: ' + err.message);
    await renderRoadmap();
  }
}

async function updateRoadmapTaskStatus(taskId, newStatus) {
  try {
    const res = await apiFetch(`/roadmap/tasks/${taskId}`, {
      method: 'PATCH',
      body: JSON.stringify({ status: newStatus }),
    });
    showProfileToast(`✅ Task status updated!`);
    await renderRoadmap();
  } catch (err) {
    alert('Failed to update task: ' + err.message);
  }
}

async function changePath() {
  const select = document.getElementById('newPathSelect');
  if (!select) return;
  const roleId = select.value;
  const pathName = select.options[select.selectedIndex].text;

  try {
    await apiFetch('/roadmap/generate', {
      method: 'POST',
      body: JSON.stringify({ job_role_id: parseInt(roleId, 10) }),
    });

    closeModal('changePathModal');
    showProfileToast('✅ Roadmap generated for ' + pathName);
    await renderRoadmap();
  } catch (err) {
    alert('Failed to generate roadmap: ' + err.message);
  }
}

// ==================== SKILL ANALYSIS SECTION ====================

function switchAnalysisTab(tabId) {
  document.querySelectorAll('.analysis-tab-btn').forEach(b => b.classList.remove('active'));
  document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));

  const btn = event.currentTarget || document.querySelector(`.analysis-tab-btn[onclick*="${tabId}"]`);
  if (btn) btn.classList.add('active');

  const content = document.getElementById('tab-' + tabId);
  if (content) content.classList.add('active');

  if (tabId === 'roleGap') {
    populateJobRolesDropdown();
  }
}

async function renderAnalysis() {
  const barChart = document.getElementById('barChart');
  const detail = document.getElementById('analysisDetailList');
  if (!barChart && !detail) return;

  const skills = await fetchUserSkills();

  if (barChart) {
    const maxH = 180;
    if (skills.length === 0) {
      barChart.innerHTML = '<div style="width:100%;text-align:center;color:var(--text-muted);font-size:13px;padding:30px;">No skills assessed yet. Add skills to view chart.</div>';
    } else {
      barChart.innerHTML = skills.map(s => `
        <div class="chart-bar-group">
          <div class="chart-bar" style="height:${Math.max(12, Math.round(s.level / 100 * maxH))}px" data-value="${s.level}"></div>
          <div class="chart-label">${s.icon || '⭐'}<br>${escapeHtml(s.name.split(' ')[0])}</div>
        </div>`).join('');
    }
  }

  // Calculate Category Breakdown & Donut Ring
  const donutRing = document.getElementById('donutRing');
  const donutLegend = document.getElementById('donutLegend');
  const overviewBadges = document.getElementById('overviewBadges');

  if (donutRing && donutLegend) {
    const counts = { web: 0, data: 0, tools: 0, soft: 0, other: 0 };
    skills.forEach(s => {
      const cat = (s.category || '').toLowerCase();
      if (cat.includes('web') || cat.includes('front') || cat.includes('back')) counts.web++;
      else if (cat.includes('data') || cat.includes('ai') || cat.includes('ml')) counts.data++;
      else if (cat.includes('tool') || cat.includes('devops') || cat.includes('cloud') || cat.includes('infra')) counts.tools++;
      else if (cat.includes('soft')) counts.soft++;
      else counts.other++;
    });

    const total = skills.length || 1;
    const pWeb   = Math.round((counts.web / total) * 100);
    const pData  = Math.round((counts.data / total) * 100);
    const pTools = Math.round((counts.tools / total) * 100);
    const pSoft  = Math.round((counts.soft / total) * 100);
    const pOther = Math.max(0, 100 - (pWeb + pData + pTools + pSoft));

    donutRing.style.background = `conic-gradient(
      var(--primary) ${pWeb}%,
      var(--accent) ${pWeb}% ${pWeb + pData}%,
      var(--success) ${pWeb + pData}% ${pWeb + pData + pTools}%,
      var(--warning) ${pWeb + pData + pTools}% ${pWeb + pData + pTools + pSoft}%,
      var(--border) ${pWeb + pData + pTools + pSoft}% 100%
    )`;

    donutLegend.innerHTML = `
      <div class="legend-item"><div class="legend-dot" style="background:var(--primary)"></div>Web Dev (${pWeb}%)</div>
      <div class="legend-item"><div class="legend-dot" style="background:var(--accent)"></div>Data / AI (${pData}%)</div>
      <div class="legend-item"><div class="legend-dot" style="background:var(--success)"></div>Tools & DevOps (${pTools}%)</div>
      <div class="legend-item"><div class="legend-dot" style="background:var(--warning)"></div>Soft Skills (${pSoft}%)</div>
      <div class="legend-item"><div class="legend-dot" style="background:var(--border)"></div>Other (${pOther}%)</div>
    `;

    if (overviewBadges) {
      const topSkills = [...skills].sort((a, b) => b.level - a.level);
      const strong = topSkills.filter(s => s.level >= 80).slice(0, 3);
      const growing = topSkills.filter(s => s.level >= 50 && s.level < 80).slice(0, 3);
      const gaps = topSkills.filter(s => s.level < 50).slice(0, 3);

      overviewBadges.innerHTML = [
        ...strong.map(s => `<span class="badge badge-green">✅ Strong: ${escapeHtml(s.name)}</span>`),
        ...growing.map(s => `<span class="badge badge-amber">⚠️ Growing: ${escapeHtml(s.name)}</span>`),
        ...gaps.map(s => `<span class="badge badge-red">❌ Focus: ${escapeHtml(s.name)}</span>`),
      ].join('') || '<span style="font-size:12px;color:var(--text-muted);">Add more skills to view strengths and gaps.</span>';
    }
  }

  // Detail list
  if (detail) {
    if (skills.length === 0) {
      detail.innerHTML = '<div style="text-align:center;color:var(--text-muted);font-size:13px;padding:20px;">No skills in your profile yet.</div>';
    } else {
      detail.innerHTML = skills.map(s => {
        const lbl = getLevelLabel(s.level);
        const barCls = getBarClass(s.level);
        return `
          <div>
            <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:6px;">
              <div style="display:flex;align-items:center;gap:10px;">
                <span style="font-size:20px;">${s.icon || '⭐'}</span>
                <div>
                  <div style="font-size:14px;font-weight:700;color:var(--text-main);">${escapeHtml(s.name)}</div>
                  <div style="font-size:11px;color:var(--text-muted);">${getCategoryLabel(s.category)}</div>
                </div>
              </div>
              <div style="display:flex;align-items:center;gap:10px;">
                <span class="badge ${lbl.cls}">${lbl.text}</span>
                <span style="font-size:14px;font-weight:800;color:var(--text-main);min-width:38px;text-align:right;">${s.level}%</span>
              </div>
            </div>
            <div class="progress-bar-wrap">
              <div class="progress-bar ${barCls}" style="width:${s.level}%"></div>
            </div>
          </div>`;
      }).join('');
    }
  }
}

async function populateJobRolesDropdown() {
  const select = document.getElementById('targetRoleSelect');
  if (!select) return;

  const roles = await loadJobRoles();
  select.innerHTML = '<option value="">-- Choose Career Job Role --</option>' +
    roles.map(r => `<option value="${r.id}">${escapeHtml(r.title)}</option>`).join('');

  if (roles.length > 0 && !select.value) {
    select.value = roles[0].id;
    onRoleSelectChange(roles[0].id);
  }
}

async function onRoleSelectChange(roleId) {
  const container = document.getElementById('roleGapContainer');
  if (!container || !roleId) return;

  container.innerHTML = '<div style="text-align:center;padding:30px;color:var(--text-muted);">Analyzing role requirements and skill gaps...</div>';

  try {
    const data = await apiFetch(`/jobroles/${roleId}/analysis`);
    const { role, overallMatch, skills, strengths, partial, missing } = data;

    container.innerHTML = `
      <div style="display:grid;grid-template-columns:1fr 2fr;gap:20px;margin-bottom:24px;align-items:center;">
        <div style="background:linear-gradient(135deg,#eef2ff,#e0e7ff);border-radius:14px;padding:24px;text-align:center;">
          <div style="font-size:12px;font-weight:700;color:var(--primary);text-transform:uppercase;">Overall Role Readiness</div>
          <div style="font-size:48px;font-weight:900;color:var(--primary-dark);margin:8px 0;">${overallMatch}%</div>
          <div style="display:flex;justify-content:center;gap:10px;">
            <span class="badge badge-green">✅ ${strengths.length} Met</span>
            <span class="badge badge-amber">⚠️ ${partial.length} Developing</span>
            <span class="badge badge-red">❌ ${missing.length} Missing</span>
          </div>
          <button class="btn btn-primary btn-sm" style="margin-top:16px;width:100%;" onclick="generateRoadmapFromGap(${role.id})">🚀 Generate Roadmap for this Role</button>
        </div>

        <div>
          <h4 style="font-size:16px;font-weight:700;color:var(--text-main);margin-bottom:4px;">${escapeHtml(role.title)}</h4>
          <p style="font-size:13px;color:var(--text-muted);margin-bottom:14px;">${escapeHtml(role.description)}</p>

          <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px;">
            ${missing.map(m => `<span class="badge badge-red">❌ Missing: ${escapeHtml(m.skill_name)}</span>`).join('')}
            ${partial.map(p => `<span class="badge badge-amber">⚠️ Needs +${p.gap}%: ${escapeHtml(p.skill_name)}</span>`).join('')}
          </div>
        </div>
      </div>

      <h4 style="font-size:15px;font-weight:700;margin-bottom:14px;">Individual Technical Skill Gaps</h4>
      <div style="display:flex;flex-direction:column;gap:14px;">
        ${skills.map(s => {
          const statusCls = s.status === 'met' ? 'badge-green' : (s.status === 'partial' ? 'badge-amber' : 'badge-red');
          const statusText = s.status === 'met' ? 'Target Met' : (s.status === 'partial' ? `Gap: ${s.gap}%` : 'Not Started');
          return `
            <div style="border:1px solid var(--border);border-radius:10px;padding:12px 14px;">
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
                <div style="display:flex;align-items:center;gap:8px;">
                  <span>${s.icon || '⭐'}</span>
                  <span style="font-size:14px;font-weight:700;">${escapeHtml(s.skill_name)}</span>
                </div>
                <div style="display:flex;align-items:center;gap:10px;">
                  <span class="badge ${statusCls}">${statusText}</span>
                  <span style="font-size:12px;color:var(--text-muted);">Current: <strong>${s.user_level}%</strong> / Required: <strong>${s.required_level}%</strong></span>
                </div>
              </div>
              <div class="progress-bar-wrap">
                <div class="progress-bar ${s.status === 'met' ? 'blue' : (s.status === 'partial' ? 'amber' : 'red')}" style="width:${Math.min(100, Math.round(s.user_level / s.required_level * 100))}%;"></div>
              </div>
            </div>`;
        }).join('')}
      </div>
    `;
  } catch (err) {
    container.innerHTML = `<div style="text-align:center;padding:30px;color:var(--danger);">Failed to calculate analysis: ${escapeHtml(err.message)}</div>`;
  }
}

async function generateRoadmapFromGap(roleId) {
  try {
    await apiFetch('/roadmap/generate', {
      method: 'POST',
      body: JSON.stringify({ job_role_id: roleId }),
    });
    showProfileToast('🚀 Generated custom learning roadmap!');
    setTimeout(() => {
      window.location.href = 'roadmap.html';
    }, 600);
  } catch (err) {
    alert('Failed to generate roadmap: ' + err.message);
  }
}

// ==================== JOB DESCRIPTION ANALYZER ====================

async function handleAnalyzeJD() {
  const input = document.getElementById('jdInput');
  const btn = document.getElementById('btnAnalyzeJD');
  const resultContainer = document.getElementById('jdResultContainer');

  if (!input || !resultContainer) return;

  const jdText = input.value.trim();
  if (jdText.length < 20) {
    alert('Please paste a job description with at least 20 characters.');
    return;
  }

  btn.disabled = true;
  btn.textContent = 'Analyzing JD...';
  resultContainer.style.display = 'block';
  resultContainer.innerHTML = '<div style="text-align:center;padding:20px;color:var(--text-muted);">Scanning job description for technical skills and calculating profile match...</div>';

  try {
    const data = await apiFetch('/jd-analysis', {
      method: 'POST',
      body: JSON.stringify({ job_description: jdText }),
    });

    const { matchPercentage, extractedSkills, matched, missing, recommendations } = data;

    resultContainer.innerHTML = `
      <div style="background:var(--bg);border-radius:12px;padding:20px;border:1.5px solid var(--border);">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px;">
          <div>
            <h4 style="font-size:16px;font-weight:800;color:var(--text-main);">Job Posting Match Score</h4>
            <p style="font-size:12px;color:var(--text-muted);">${matched.length} of ${extractedSkills.length} identified technical skills matched in your profile</p>
          </div>
          <div style="font-size:32px;font-weight:900;color:var(--primary);">${matchPercentage}%</div>
        </div>

        <div style="margin-bottom:16px;">
          <h5 style="font-size:13px;font-weight:700;margin-bottom:8px;">✅ Matched Skills (${matched.length}):</h5>
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            ${matched.map(m => `<span class="badge badge-green">✓ ${escapeHtml(m.name)} (${m.userLevel}%)</span>`).join('') || '<span style="font-size:12px;color:var(--text-muted);">None yet</span>'}
          </div>
        </div>

        <div style="margin-bottom:16px;">
          <h5 style="font-size:13px;font-weight:700;margin-bottom:8px;">❌ Missing Skills to Learn (${missing.length}):</h5>
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            ${missing.map(m => `<span class="badge badge-red">✗ ${escapeHtml(m.name)}</span>`).join('') || '<span style="font-size:12px;color:var(--text-muted);">None! You meet all extracted skills!</span>'}
          </div>
        </div>

        ${recommendations && recommendations.length > 0 ? `
          <div style="border-top:1px solid var(--border);padding-top:14px;margin-top:14px;">
            <h5 style="font-size:13px;font-weight:700;margin-bottom:8px;">💡 Actionable Learning Recommendations:</h5>
            <ul style="padding-left:18px;font-size:13px;color:var(--text-muted);line-height:1.6;">
              ${recommendations.map(r => `<li>${escapeHtml(r.message)}</li>`).join('')}
            </ul>
          </div>` : ''}
      </div>
    `;
  } catch (err) {
    resultContainer.innerHTML = `<div style="padding:16px;background:#fee2e2;color:#b91c1c;border-radius:8px;">${escapeHtml(err.message)}</div>`;
  } finally {
    btn.disabled = false;
    btn.textContent = '🔍 Analyze Job Description';
  }
}

// ==================== RESUME ANALYZER ====================

function onResumeFileSelected(input) {
  const label = document.getElementById('resumeFileLabel');
  const btn = document.getElementById('btnUploadResume');
  if (input.files && input.files[0]) {
    const file = input.files[0];
    if (label) label.textContent = `Selected: ${file.name} (${Math.round(file.size / 1024)} KB)`;
    if (btn) btn.disabled = false;
  }
}

async function handleUploadResume() {
  const fileInput = document.getElementById('resumeFileInput');
  const btn = document.getElementById('btnUploadResume');
  const resultContainer = document.getElementById('resumeResultContainer');

  if (!fileInput || !fileInput.files[0]) {
    alert('Please select a PDF or DOCX resume file first.');
    return;
  }

  const formData = new FormData();
  formData.append('resume', fileInput.files[0]);

  btn.disabled = true;
  btn.textContent = 'Uploading & Parsing...';
  resultContainer.style.display = 'block';
  resultContainer.innerHTML = '<div style="text-align:center;padding:24px;color:var(--text-muted);">Extracting document text and scanning for technical skills...</div>';

  try {
    const data = await apiFetch('/resume/upload', {
      method: 'POST',
      body: formData,
    });

    const { filename, extractedSkills, matched, missing, suggestions, matchPercentage, role } = data;

    resultContainer.innerHTML = `
      <div style="background:var(--bg);border-radius:12px;padding:20px;border:1.5px solid var(--border);">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px;">
          <div>
            <h4 style="font-size:16px;font-weight:800;color:var(--text-main);">Resume Verification for: ${escapeHtml(role || 'Target Roles')}</h4>
            <p style="font-size:12px;color:var(--text-muted);">Parsed file: <strong>${escapeHtml(filename)}</strong></p>
          </div>
          <div style="font-size:32px;font-weight:900;color:var(--primary);">${matchPercentage}%</div>
        </div>

        <div style="margin-bottom:16px;">
          <h5 style="font-size:13px;font-weight:700;margin-bottom:8px;">🔍 Skills Detected in Resume (${extractedSkills.length}):</h5>
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            ${extractedSkills.map(s => `<span class="badge badge-cyan">📄 ${escapeHtml(s)}</span>`).join('') || '<span style="font-size:12px;color:var(--text-muted);">No technical skills detected</span>'}
          </div>
        </div>

        ${matched && matched.length > 0 ? `
          <div style="margin-bottom:16px;">
            <h5 style="font-size:13px;font-weight:700;margin-bottom:8px;">✅ Matched with Role Requirements:</h5>
            <div style="display:flex;gap:6px;flex-wrap:wrap;">
              ${matched.map(m => `<span class="badge badge-green">✓ ${escapeHtml(m.name)}</span>`).join('')}
            </div>
          </div>` : ''}

        ${missing && missing.length > 0 ? `
          <div style="margin-bottom:16px;">
            <h5 style="font-size:13px;font-weight:700;margin-bottom:8px;">⚠️ Missing from Resume for ${escapeHtml(role || 'Target Role')}:</h5>
            <div style="display:flex;gap:6px;flex-wrap:wrap;">
              ${missing.map(m => `<span class="badge badge-amber">✗ ${escapeHtml(m.name)}</span>`).join('')}
            </div>
          </div>` : ''}

        ${suggestions && suggestions.length > 0 ? `
          <div style="border-top:1px solid var(--border);padding-top:14px;margin-top:14px;">
            <h5 style="font-size:13px;font-weight:700;margin-bottom:8px;">📝 Resume Improvement Suggestions:</h5>
            <ul style="padding-left:18px;font-size:13px;color:var(--text-muted);line-height:1.6;">
              ${suggestions.map(s => `<li>${escapeHtml(s)}</li>`).join('')}
            </ul>
          </div>` : ''}
      </div>
    `;
  } catch (err) {
    resultContainer.innerHTML = `<div style="padding:16px;background:#fee2e2;color:#b91c1c;border-radius:8px;">${escapeHtml(err.message)}</div>`;
  } finally {
    btn.disabled = false;
    btn.textContent = '🚀 Upload & Analyze Resume';
  }
}

// ==================== PROGRESS SECTION ====================

async function renderProgress() {
  const container = document.getElementById('section-progress');
  if (!container) return;

  try {
    const data = await apiFetch('/progress');
    const { overallProgress, skills, tasks, roadmap, weeklyData, achievements } = data;

    const percent = overallProgress !== undefined ? overallProgress : 0;

    // Overall circular ring
    const ring = document.getElementById('progressRing') || document.querySelector('.big-ring');
    if (ring) {
      ring.style.background = `conic-gradient(var(--primary) 0 ${percent}%, var(--border) ${percent}% 100%)`;
    }

    const ringSpan = document.getElementById('progressRingVal') || document.querySelector('.big-ring-inner span');
    if (ringSpan) ringSpan.textContent = `${percent}%`;

    // Tasks counts (both user tasks and roadmap tasks)
    const totalTasks = tasks ? (tasks.totalTasks !== undefined ? tasks.totalTasks : (tasks.total + (roadmap ? roadmap.total : 0))) : 0;
    const completedTasks = tasks ? (tasks.completedTasks !== undefined ? tasks.completedTasks : (tasks.completed + (roadmap ? (roadmap.done || 0) : 0))) : 0;
    const remainingTasks = tasks ? (tasks.remainingTasks !== undefined ? tasks.remainingTasks : Math.max(0, totalTasks - completedTasks)) : 0;

    const doneCountEl = document.getElementById('progressDoneCount');
    const remCountEl = document.getElementById('progressRemainingCount');
    const totalCountEl = document.getElementById('progressTotalCount');

    if (doneCountEl) doneCountEl.textContent = completedTasks;
    if (remCountEl) remCountEl.textContent = remainingTasks;
    if (totalCountEl) totalCountEl.textContent = totalTasks;

    // Fallback if elements not using direct IDs
    const countsWrap = document.querySelector('.progress-overview div[style*="gap:16px"]');
    if (countsWrap && !doneCountEl) {
      countsWrap.innerHTML = `
        <div style="text-align:center;"><div style="font-size:18px;font-weight:800;color:var(--success);">${completedTasks}</div><div style="font-size:11px;color:var(--text-muted);">Completed Tasks</div></div>
        <div style="text-align:center;"><div style="font-size:18px;font-weight:800;color:var(--warning);">${remainingTasks}</div><div style="font-size:11px;color:var(--text-muted);">Remaining Tasks</div></div>
        <div style="text-align:center;"><div style="font-size:18px;font-weight:800;color:var(--primary);">${totalTasks}</div><div style="font-size:11px;color:var(--text-muted);">Total Tasks</div></div>
      `;
    }

    // Weekly study bars
    const weeklyBarsContainer = document.getElementById('weeklyBars');
    if (weeklyBarsContainer && weeklyData) {
      const maxH = 80;
      const maxHrs = Math.max(...weeklyData.map(d => d.hours), 1);
      const totalHrs = weeklyData.reduce((sum, d) => sum + d.hours, 0).toFixed(1);

      weeklyBarsContainer.innerHTML = weeklyData.map(d => `
        <div class="week-bar-wrap">
          <div style="font-size:10px;color:var(--text-muted);font-weight:600;margin-bottom:4px;">${d.hours}h</div>
          <div class="week-bar" style="height:${Math.max(6, Math.round(d.hours / maxHrs * maxH))}px" title="${d.hours} hours"></div>
          <div class="week-label">${d.day}</div>
        </div>`).join('');

      const totalEl = document.querySelector('.weekly-bars + div strong');
      if (totalEl) totalEl.textContent = `${totalHrs} hrs`;
    }

    // Monthly skill progress
    const monthlyList = document.getElementById('monthlyProgressList');
    if (monthlyList && skills) {
      if (skills.length === 0) {
        monthlyList.innerHTML = '<div style="text-align:center;color:var(--text-muted);padding:20px;">No skills to track yet.</div>';
      } else {
        monthlyList.innerHTML = skills.map(s => {
          const barCls = getBarClass(s.level);
          return `
            <div>
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
                <span style="font-size:13px;font-weight:600;color:var(--text-main);">${s.icon || '⭐'} ${escapeHtml(s.name)}</span>
                <div style="display:flex;align-items:center;gap:10px;">
                  <span style="font-size:11px;color:var(--success);font-weight:700;">+${s.gain || 0}% gain</span>
                  <span style="font-size:13px;font-weight:800;color:var(--primary);">${s.level}%</span>
                </div>
              </div>
              <div class="progress-bar-wrap">
                <div class="progress-bar ${barCls}" style="width:${s.level}%"></div>
              </div>
            </div>`;
        }).join('');
      }
    }

    // Achievements grid
    const achieveGrid = document.querySelector('.achievement-grid');
    if (achieveGrid && achievements) {
      achieveGrid.innerHTML = achievements.map(a => `
        <div class="achievement-card ${a.unlocked ? '' : 'locked'}">
          <div class="achievement-icon">${a.icon}</div>
          <h4>${escapeHtml(a.title)}</h4>
          <p>${escapeHtml(a.desc)}</p>
        </div>
      `).join('');
    }
  } catch (err) {
    console.error('Failed to load progress:', err);
  }
}

// ==================== UTILITY HELPERS ====================

function escapeHtml(text) {
  if (!text) return '';
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function formatTimeAgo(dateStr) {
  if (!dateStr) return 'Recently';
  const seconds = Math.floor((new Date() - new Date(dateStr)) / 1000);
  if (seconds < 60) return 'Just now';
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hr${hours > 1 ? 's' : ''} ago`;
  const days = Math.floor(hours / 24);
  return `${days} day${days > 1 ? 's' : ''} ago`;
}

// ==================== INITIALIZATION ====================

async function init() {
  if (!requireAuth()) return;

  // Ensure modal structures exist in DOM
  ensureProfileModals();

  // Load user data first
  await loadCurrentUser();

  // Call relevant page loaders based on elements present
  if (document.getElementById('section-dashboard')) {
    await renderDashboard();
  }
  if (document.getElementById('skillsGrid')) {
    await renderSkills();
  }
  if (document.getElementById('taskList')) {
    await renderTasks();
  }
  if (document.getElementById('roadmapTimeline')) {
    await renderRoadmap();
  }
  if (document.getElementById('barChart') || document.getElementById('roleGapContainer')) {
    await renderAnalysis();
    populateJobRolesDropdown();
  }
  if (document.getElementById('section-progress')) {
    await renderProgress();
  }

  // Setup modal overlay clicks
  document.querySelectorAll('.modal-overlay').forEach(overlay => {
    overlay.addEventListener('click', function(e) {
      if (e.target === this) closeModal(this.id);
    });
  });

  // Close dropdowns on outside click
  document.addEventListener('click', function(e) {
    const notifBtn = document.getElementById('notifBtn');
    const notifDrop = document.getElementById('notifDropdown');
    const avatarBtn = document.getElementById('avatarBtn');
    const profileDrop = document.getElementById('profileDropdown');

    if (notifBtn && notifDrop && !notifBtn.contains(e.target) && !notifDrop.contains(e.target)) {
      notifDrop.classList.remove('show');
    }
    if (avatarBtn && profileDrop && !avatarBtn.contains(e.target) && !profileDrop.contains(e.target)) {
      profileDrop.classList.remove('show');
    }
  });
}

// Run on page load
window.addEventListener('DOMContentLoaded', init);
