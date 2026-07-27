/* ============================================================
   SkillMap — index.js
   Full frontend logic: navigation, data, rendering, modals
   ============================================================ */

// ==================== DATA ====================

let skills = [
  { id: 1, name: 'HTML & CSS',    category: 'web',   level: 85, icon: '🌐', color: '#ede9fe', badge: 'Advanced' },
  { id: 2, name: 'JavaScript',    category: 'web',   level: 72, icon: '⚡', color: '#fef3c7', badge: 'Intermediate' },
  { id: 3, name: 'React.js',      category: 'web',   level: 55, icon: '⚛️', color: '#cffafe', badge: 'Intermediate' },
  { id: 4, name: 'Python',        category: 'data',  level: 78, icon: '🐍', color: '#d1fae5', badge: 'Intermediate' },
  { id: 5, name: 'SQL',           category: 'data',  level: 60, icon: '🗄️', color: '#fef3c7', badge: 'Intermediate' },
  { id: 6, name: 'Git & GitHub',  category: 'tools', level: 80, icon: '🔧', color: '#fee2e2', badge: 'Advanced' },
  { id: 7, name: 'Node.js',       category: 'web',   level: 30, icon: '🟢', color: '#d1fae5', badge: 'Beginner' },
  { id: 8, name: 'Machine Learning', category: 'data', level: 25, icon: '🤖', color: '#ede9fe', badge: 'Beginner' },
  { id: 9, name: 'Communication', category: 'soft',  level: 90, icon: '🗣️', color: '#fef3c7', badge: 'Advanced' },
];

let tasks = [
  { id: 1, name: 'Read React component lifecycle docs', desc: 'Official React docs - useEffect section', due: 'today',    completed: false },
  { id: 2, name: 'Practice 5 DSA problems on LeetCode', desc: 'Arrays and Strings chapter',              due: 'today',    completed: false },
  { id: 3, name: 'Update GitHub portfolio with new project', desc: 'Add SkillMap project with README',   due: 'today',    completed: false },
  { id: 4, name: 'Complete Python pandas tutorial',    desc: 'Kaggle Learn - Pandas course',              due: 'upcoming', completed: false },
  { id: 5, name: 'Watch JavaScript closures video',    desc: 'Fireship.io JS closures explained',         due: 'today',    completed: true  },
  { id: 6, name: 'Complete CSS Flexbox practice',      desc: 'Flexbox Froggy game',                       due: 'today',    completed: true  },
  { id: 7, name: 'Build a REST API with Node.js',      desc: 'Express.js tutorial project',               due: 'upcoming', completed: false },
  { id: 8, name: 'Read SQL joins documentation',       desc: 'W3Schools + practice exercises',            due: 'overdue',  completed: false },
  { id: 9, name: 'Set up CI/CD with GitHub Actions',   desc: 'DevOps learning path',                      due: 'upcoming', completed: false },
  { id: 10, name: 'Create personal roadmap notes',     desc: "Summarize this week's learnings",           due: 'upcoming', completed: true  },
];

const roadmapItems = [
  { phase: 'Phase 1', title: 'HTML & CSS Fundamentals', desc: 'Learn semantic HTML, CSS layouts, Flexbox, Grid', status: 'done',     duration: 'Week 1–2', resources: ['MDN Web Docs', 'CSS Tricks'] },
  { phase: 'Phase 2', title: 'JavaScript Basics',       desc: 'Variables, functions, DOM, events, ES6+',          status: 'done',     duration: 'Week 3–5', resources: ['javascript.info', 'Eloquent JS'] },
  { phase: 'Phase 3', title: 'Version Control (Git)',   desc: 'Git commands, GitHub workflow, branching',          status: 'done',     duration: 'Week 6',   resources: ['Pro Git Book', 'GitHub Guides'] },
  { phase: 'Phase 4', title: 'React.js Fundamentals',  desc: 'Components, props, state, hooks, routing',          status: 'done',     duration: 'Week 7–9', resources: ['React Docs', 'Scrimba React'] },
  { phase: 'Phase 5', title: 'Node.js & Express',      desc: 'Server-side JS, REST APIs, middleware',             status: 'active',   duration: 'Week 10–12',resources: ['Node.js Docs', 'The Odin Project'] },
  { phase: 'Phase 6', title: 'Databases (SQL/MongoDB)', desc: 'Relational DB, NoSQL, CRUD, queries',              status: 'active',   duration: 'Week 13–15',resources: ['SQLZoo', 'MongoDB University'] },
  { phase: 'Phase 7', title: 'Deployment & DevOps',    desc: 'Docker basics, GitHub Actions, Vercel, Netlify',    status: 'pending',  duration: 'Week 16–17',resources: ['Docker Docs', 'Vercel'] },
  { phase: 'Phase 8', title: 'Capstone Project',       desc: 'Build a full-stack portfolio project',              status: 'pending',  duration: 'Week 18–20',resources: ['Your ideas!'] },
];

const resources = [
  { icon: '📹', title: 'React Complete Guide',      source: 'Udemy • 48 hrs',  link: '#', badge: 'Most Popular' },
  { icon: '📖', title: 'You Don\'t Know JS',         source: 'Open Source Book', link: '#', badge: 'Free' },
  { icon: '🎮', title: 'CSS Grid Garden',            source: 'Interactive Game', link: '#', badge: 'Fun!' },
  { icon: '💻', title: 'freeCodeCamp Curriculum',   source: 'freeCodeCamp.org', link: '#', badge: 'Free' },
  { icon: '🎓', title: 'Full-Stack Open 2024',       source: 'University of Helsinki', link: '#', badge: 'Free' },
];

const weeklyData = [
  { day: 'Mon', hours: 2.5 },
  { day: 'Tue', hours: 3.0 },
  { day: 'Wed', hours: 1.5 },
  { day: 'Thu', hours: 4.0 },
  { day: 'Fri', hours: 2.0 },
  { day: 'Sat', hours: 3.5 },
  { day: 'Sun', hours: 2.0 },
];

// ==================== NAVIGATION ====================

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

  // Hide all sections
  document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));

  // Show target section
  document.getElementById('section-' + sectionId).classList.add('active');

  // Update nav active state
  document.querySelectorAll('.nav-links a').forEach(a => {
    a.classList.toggle('active', a.dataset.section === sectionId);
  });

  // Update page title
  document.getElementById('pageTitle').textContent = pageTitles[sectionId] || sectionId;

  // Scroll main content to top
  document.getElementById('mainContent').scrollTo({ top: 0, behavior: 'smooth' });

  // On mobile: close sidebar
  if (window.innerWidth < 640) {
    document.getElementById('sidebar').classList.add('collapsed');
    document.getElementById('mainContent').classList.add('expanded');
  }
}

// ==================== SIDEBAR TOGGLE ====================

function toggleSidebar() {
  const sidebar = document.getElementById('sidebar');
  const mainContent = document.getElementById('mainContent');
  sidebar.classList.toggle('collapsed');
  mainContent.classList.toggle('expanded');
}

// ==================== MODAL ====================

function openModal(id) {
  document.getElementById(id).classList.add('open');
}

function closeModal(id) {
  document.getElementById(id).classList.remove('open');
}



// ==================== SKILL HELPERS ====================

function getLevelLabel(level) {
  if (level >= 80) return { text: 'Advanced',     cls: 'badge-blue' };
  if (level >= 50) return { text: 'Intermediate', cls: 'badge-amber' };
  return              { text: 'Beginner',      cls: 'badge-red' };
}

function getBarClass(level) {
  if (level >= 80) return '';
  if (level >= 50) return 'amber';
  return 'red';
}

// ==================== RENDER SKILLS GRID ====================

function renderSkills(filter = 'all') {
  const grid = document.getElementById('skillsGrid');
  if (!grid) return;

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
    grid.innerHTML = '<div class="empty-state" style="grid-column:1/-1"><div class="empty-icon">🔍</div><h3>No skills found</h3><p>Try a different filter or add a new skill.</p></div>';
    return;
  }

  grid.innerHTML = filtered.map(skill => {
    const lbl = getLevelLabel(skill.level);
    const barCls = getBarClass(skill.level);
    return `
      <div class="skill-card" data-category="${skill.category}" data-level="${skill.level}">
        <div class="skill-card-icon" style="background:${skill.color}">${skill.icon}</div>
        <div class="skill-card-header">
          <h3>${skill.name}</h3>
          <span class="badge ${lbl.cls}">${lbl.text}</span>
        </div>
        <p>${getCategoryLabel(skill.category)} • Last updated today</p>
        <div class="skill-level-label"><span>Proficiency</span><span>${skill.level}%</span></div>
        <div class="progress-bar-wrap">
          <div class="progress-bar ${barCls}" style="width:${skill.level}%"></div>
        </div>
        <div style="display:flex;justify-content:space-between;margin-top:14px;">
          <button class="btn btn-outline btn-sm" onclick="editSkillLevel(${skill.id})">✏️ Update</button>
          <button class="btn btn-sm" style="background:#fee2e2;color:#b91c1c;border:none;" onclick="removeSkill(${skill.id})">🗑️</button>
        </div>
      </div>`;
  }).join('');
}

function getCategoryLabel(cat) {
  const map = { web:'Web Dev', data:'Data / AI', tools:'Tools', soft:'Soft Skills', other:'Other' };
  return map[cat] || cat;
}

function filterSkills(btn, filter) {
  document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  renderSkills(filter);
}

function addSkill() {
  const name     = document.getElementById('skillName').value.trim();
  const category = document.getElementById('skillCategory').value;
  const level    = parseInt(document.getElementById('skillLevel').value);
  if (!name) { alert('Please enter a skill name.'); return; }

  const icons = { web:'💻', data:'📊', tools:'🔧', soft:'💬', other:'⭐' };
  const colors = { web:'#cffafe', data:'#d1fae5', tools:'#fef3c7', soft:'#ede9fe', other:'#f1f5f9' };

  skills.push({
    id: Date.now(), name, category, level,
    icon: icons[category] || '⭐',
    color: colors[category] || '#f1f5f9',
    badge: getLevelLabel(level).text,
  });

  document.getElementById('skillName').value = '';
  document.getElementById('skillLevel').value = 50;
  document.getElementById('skillLevelVal').textContent = '50';
  document.getElementById('skillNote').value = '';

  closeModal('addSkillModal');
  renderSkills('all');
  renderDashboardSkills();
  renderAnalysis();
}

function removeSkill(id) {
  if (!confirm('Remove this skill?')) return;
  skills = skills.filter(s => s.id !== id);
  renderSkills('all');
  renderDashboardSkills();
  renderAnalysis();
}

function editSkillLevel(id) {
  const skill = skills.find(s => s.id === id);
  if (!skill) return;
  const newLevel = parseInt(prompt(`Update proficiency for "${skill.name}" (0–100):`, skill.level));
  if (isNaN(newLevel) || newLevel < 0 || newLevel > 100) return;
  skill.level = newLevel;
  skill.badge = getLevelLabel(newLevel).text;
  renderSkills('all');
  renderDashboardSkills();
  renderAnalysis();
}

// ==================== DASHBOARD SKILLS ====================

function renderDashboardSkills() {
  const ids = ['html','js','react','python','sql','git'];
  const top6 = skills.slice(0, 6);
  top6.forEach((skill, i) => {
    const el = document.getElementById('dash-skill-' + ids[i]);
    if (!el) return;
    const barCls = getBarClass(skill.level);
    el.innerHTML = `
      <div style="display:flex;justify-content:space-between;font-size:13px;font-weight:600;color:var(--text-main);margin-bottom:6px;">
        <span>${skill.icon} ${skill.name}</span>
        <span style="color:var(--text-muted)">${skill.level}%</span>
      </div>
      <div class="progress-bar-wrap">
        <div class="progress-bar ${barCls}" style="width:${skill.level}%"></div>
      </div>`;
  });
}

// ==================== RENDER TASKS ====================

function renderTasks(filter = 'all', search = '') {
  const list = document.getElementById('taskList');
  if (!list) return;

  let filtered = tasks.filter(t => {
    const matchSearch = t.name.toLowerCase().includes(search.toLowerCase());
    if (filter === 'pending')   return !t.completed && matchSearch;
    if (filter === 'completed') return t.completed  && matchSearch;
    if (filter === 'today')     return t.due === 'today' && matchSearch;
    return matchSearch;
  });

  if (filtered.length === 0) {
    list.innerHTML = '<li><div class="empty-state"><div class="empty-icon">✅</div><h3>No tasks here</h3><p>All clear — or try a different filter.</p></div></li>';
  } else {
    list.innerHTML = filtered.map(task => {
      const dueClass = task.due;
      const dueLabel = task.due === 'overdue' ? '⚠️ Overdue' : task.due === 'today' ? '📅 Today' : '🗓️ Upcoming';
      return `
        <li class="task-item ${task.completed ? 'completed' : ''}" onclick="toggleTask(${task.id})">
          <div class="task-checkbox">${task.completed ? '✓' : ''}</div>
          <div class="task-body">
            <h4>${task.name}</h4>
            <p>${task.desc}</p>
          </div>
          <span class="task-due ${dueClass}">${dueLabel}</span>
        </li>`;
    }).join('');
  }

  // Update counters
  const totalEl = document.getElementById('taskTotalCount');
  const doneEl = document.getElementById('taskDoneCount');
  const pendingEl = document.getElementById('taskPendingCount');

  if (totalEl) totalEl.textContent = tasks.length;
  if (doneEl) doneEl.textContent = tasks.filter(t => t.completed).length;
  if (pendingEl) pendingEl.textContent = tasks.filter(t => !t.completed).length;
}

function filterTasks() {
  const searchInput = document.getElementById('taskSearch');
  const filterSelect = document.getElementById('taskFilter');
  if (!searchInput || !filterSelect) return;

  const search = searchInput.value;
  const filter = filterSelect.value;
  renderTasks(filter, search);
}

function toggleTask(id) {
  const task = tasks.find(t => t.id === id);
  if (task) {
    task.completed = !task.completed;
    filterTasks();
  }
}

function addTask() {
  const name     = document.getElementById('taskName').value.trim();
  const desc     = document.getElementById('taskDesc').value.trim();
  const due      = document.getElementById('taskPriority').value;
  if (!name) { alert('Please enter a task name.'); return; }

  tasks.unshift({ id: Date.now(), name, desc: desc || 'No description', due, completed: false });

  document.getElementById('taskName').value = '';
  document.getElementById('taskDesc').value = '';
  document.getElementById('taskDue').value  = '';

  closeModal('addTaskModal');
  filterTasks();
}

// ==================== ROADMAP ====================

function renderRoadmap() {
  const container = document.getElementById('roadmapTimeline');
  if (!container) return;

  container.innerHTML = roadmapItems.map((item, i) => {
    const statusBadge =
      item.status === 'done'    ? '<span class="badge badge-green">✅ Completed</span>' :
      item.status === 'active'  ? '<span class="badge badge-blue">🔵 In Progress</span>' :
                                  '<span class="badge badge-gray">⬜ Pending</span>';
    return `
      <div class="roadmap-item ${item.status}">
        <div class="roadmap-card">
          <div class="roadmap-card-top">
            <div>
              <h3>${item.phase}: ${item.title}</h3>
              <p>${item.desc}</p>
            </div>
            ${statusBadge}
          </div>
          <div style="display:flex;align-items:center;justify-content:space-between;margin-top:8px;">
            <span style="font-size:11px;color:var(--text-muted);">⏱️ ${item.duration}</span>
          </div>
          <div class="roadmap-resources">
            ${item.resources.map(r => `<span class="badge badge-cyan">📚 ${r}</span>`).join('')}
          </div>
        </div>
      </div>`;
  }).join('');

  // Resources
  const resList = document.getElementById('resourceList');
  if (resList) {
    resList.innerHTML = resources.map(r => `
    <div style="display:flex;align-items:center;gap:12px;padding:12px;border-radius:10px;border:1.5px solid var(--border);transition:all .25s ease;cursor:pointer;"
         onmouseover="this.style.borderColor='var(--primary)'" onmouseout="this.style.borderColor='var(--border)'">
      <div style="font-size:24px;">${r.icon}</div>
      <div style="flex:1;">
        <div style="font-size:13px;font-weight:700;color:var(--text-main);">${r.title}</div>
        <div style="font-size:11px;color:var(--text-muted);">${r.source}</div>
      </div>
      <span class="badge badge-blue">${r.badge}</span>
    </div>`).join('');
  }
}

// ==================== ANALYSIS ====================

function renderAnalysis() {
  // Bar Chart
  const barChart = document.getElementById('barChart');
  if (!barChart) return;

  const maxH = 180;
  barChart.innerHTML = skills.map(s => `
    <div class="chart-bar-group">
      <div class="chart-bar" style="height:${Math.round(s.level / 100 * maxH)}px" data-value="${s.level}"></div>
      <div class="chart-label">${s.icon}<br>${s.name.split(' ')[0]}</div>
    </div>`).join('');

  // Detail list
  const detail = document.getElementById('analysisDetailList');
  if (!detail) return;

  detail.innerHTML = skills.map(s => {
    const lbl = getLevelLabel(s.level);
    const barCls = getBarClass(s.level);
    return `
      <div>
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:6px;">
          <div style="display:flex;align-items:center;gap:10px;">
            <span style="font-size:20px;">${s.icon}</span>
            <div>
              <div style="font-size:14px;font-weight:700;color:var(--text-main);">${s.name}</div>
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

  // Monthly Progress (reuse in progress section)
  renderMonthlyProgress();
}

// ==================== PROGRESS ====================

function renderWeeklyBars() {
  const container = document.getElementById('weeklyBars');
  if (!container) return;

  const maxH = 80;
  const maxHrs = Math.max(...weeklyData.map(d => d.hours));
  container.innerHTML = weeklyData.map(d => `
    <div class="week-bar-wrap">
      <div style="font-size:10px;color:var(--text-muted);font-weight:600;margin-bottom:4px;">${d.hours}h</div>
      <div class="week-bar" style="height:${Math.round(d.hours / maxHrs * maxH)}px" title="${d.hours} hours"></div>
      <div class="week-label">${d.day}</div>
    </div>`).join('');
}

function renderMonthlyProgress() {
  const el = document.getElementById('monthlyProgressList');
  if (!el) return;
  const monthlyData = skills.map(s => ({
    ...s, prev: Math.max(0, s.level - Math.floor(Math.random() * 20 + 5))
  }));

  el.innerHTML = monthlyData.map(s => {
    const gain = s.level - s.prev;
    const barCls = getBarClass(s.level);
    return `
      <div>
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
          <span style="font-size:13px;font-weight:600;color:var(--text-main);">${s.icon} ${s.name}</span>
          <div style="display:flex;align-items:center;gap:10px;">
            <span style="font-size:11px;color:var(--success);font-weight:700;">+${gain}% this month</span>
            <span style="font-size:13px;font-weight:800;color:var(--primary);">${s.level}%</span>
          </div>
        </div>
        <div class="progress-bar-wrap">
          <div class="progress-bar ${barCls}" style="width:${s.level}%"></div>
        </div>
      </div>`;
  }).join('');
}

// Mini task toggle (dashboard)
function toggleMiniTask(el) {
  el.classList.toggle('done');
  const p = el.nextElementSibling;
  if (el.classList.contains('done')) {
    el.textContent = '✓';
    p.classList.add('done-text');
  } else {
    el.textContent = '';
    p.classList.remove('done-text');
  }
}

// ==================== NEW UI INTERACTIONS ====================

function toggleNotifDropdown() {
  const notif = document.getElementById('notifDropdown');
  const profile = document.getElementById('profileDropdown');
  if (profile.classList.contains('show')) profile.classList.remove('show');
  notif.classList.toggle('show');
}

function clearNotifications() {
  document.getElementById('notifList').innerHTML = '<div style="text-align:center;padding:20px;color:var(--text-muted);">All caught up! 🎉</div>';
  document.getElementById('notifBadge').style.display = 'none';
}

function toggleProfileDropdown() {
  const profile = document.getElementById('profileDropdown');
  const notif = document.getElementById('notifDropdown');
  if (notif.classList.contains('show')) notif.classList.remove('show');
  profile.classList.toggle('show');
}

function showProfileToast(message) {
  toggleProfileDropdown(); // Close the dropdown

  const container = document.getElementById('toastContainer');
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.innerHTML = message;
  
  container.appendChild(toast);

  setTimeout(() => {
    toast.classList.add('hide');
    setTimeout(() => {
      if(container.contains(toast)) container.removeChild(toast);
    }, 300);
  }, 3000);
}

function changePath() {
  const select = document.getElementById('newPathSelect');
  const pathName = select.options[select.selectedIndex].text;
  
  closeModal('changePathModal');
  showProfileToast('✅ Roadmap updated to ' + pathName);
  
  // Here we would typically update the roadmap items and re-render
}

// ==================== INIT ====================

function init() {
  renderSkills('all');
  renderDashboardSkills();
  renderTasks();
  renderRoadmap();
  renderAnalysis();
  renderWeeklyBars();

  // Close modal when clicking outside it
  document.querySelectorAll('.modal-overlay').forEach(overlay => {
    overlay.addEventListener('click', function(e) {
      if (e.target === this) closeModal(this.id);
    });
  });

  // Close dropdowns when clicking outside
  document.addEventListener('click', function(e) {
    const notifBtn = document.getElementById('notifBtn');
    const notifDrop = document.getElementById('notifDropdown');
    const avatarBtn = document.getElementById('avatarBtn');
    const profileDrop = document.getElementById('profileDropdown');

    if (!notifBtn.contains(e.target) && !notifDrop.contains(e.target)) {
      notifDrop.classList.remove('show');
    }
    if (!avatarBtn.contains(e.target) && !profileDrop.contains(e.target)) {
      profileDrop.classList.remove('show');
    }
  });
}

// Run on page load
window.addEventListener('DOMContentLoaded', init);