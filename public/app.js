const API_URL = '/api';

function getToken() {
  return localStorage.getItem('token');
}

function setToken(token) {
  localStorage.setItem('token', token);
}

function clearToken() {
  localStorage.removeItem('token');
}

function requireAuth() {
  if (!getToken()) {
    window.location.href = '/';
  }
}

function setMessage(element, message, isSuccess) {
  element.textContent = message;
  element.className = `message ${isSuccess ? 'success' : 'error'}`;
}

function authHeaders() {
  return {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${getToken()}`
  };
}

function getSelectedProjectId() {
  return localStorage.getItem('selectedProjectId');
}

function setSelectedProjectId(projectId) {
  localStorage.setItem('selectedProjectId', projectId);
}

async function getCurrentUser() {
  const res = await fetch(`${API_URL}/auth/me`, { headers: authHeaders() });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message || 'Failed to load user');
  }
  return data.user;
}

function initAuthPage() {
  if (getToken()) {
    window.location.href = '/dashboard.html';
    return;
  }

  const signupForm = document.getElementById('signup-form');
  const loginForm = document.getElementById('login-form');
  const signupMsg = document.getElementById('signup-msg');
  const loginMsg = document.getElementById('login-msg');

  signupForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = document.getElementById('signup-name').value;
    const email = document.getElementById('signup-email').value;
    const password = document.getElementById('signup-password').value;
    const role = document.getElementById('signup-role').value;

    try {
      const res = await fetch(`${API_URL}/auth/signup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password, role })
      });
      const data = await res.json();
      if (res.ok) {
        setMessage(signupMsg, 'Account created. Please login.', true);
        signupForm.reset();
      } else {
        setMessage(signupMsg, data.message || 'Signup failed', false);
      }
    } catch (error) {
      setMessage(signupMsg, error.message, false);
    }
  });

  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;

    try {
      const res = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();
      if (res.ok) {
        setToken(data.token);
        window.location.href = '/dashboard.html';
      } else {
        setMessage(loginMsg, data.message || 'Login failed', false);
      }
    } catch (error) {
      setMessage(loginMsg, error.message, false);
    }
  });
}

function initDashboardPage() {
  requireAuth();

  const statsWrap = document.getElementById('stats');
  const tasksWrap = document.getElementById('my-tasks');

  document.getElementById('logout-btn').addEventListener('click', () => {
    clearToken();
    window.location.href = '/';
  });

  document.getElementById('refresh-stats').addEventListener('click', loadStats);
  document.getElementById('refresh-tasks').addEventListener('click', loadMyTasks);

  loadStats();

  async function loadStats() {
    statsWrap.innerHTML = 'Loading...';
    try {
      const res = await fetch(`${API_URL}/dashboard/stats`, { headers: authHeaders() });
      const stats = await res.json();
      if (!res.ok) {
        statsWrap.innerHTML = stats.message || 'Failed to load stats';
        return;
      }
      statsWrap.innerHTML = `
        <div class="grid-3">
          <div class="list-item"><h3>Total</h3><p class="badge">${stats.totalTasks}</p></div>
          <div class="list-item"><h3>Completed</h3><p class="badge">${stats.completedTasks}</p></div>
          <div class="list-item"><h3>Pending</h3><p class="badge">${stats.pendingTasks}</p></div>
        </div>
        <div class="list-item" style="margin-top:12px;"><h3>Overdue</h3><p class="badge">${stats.overdueTasks}</p></div>
      `;
    } catch (error) {
      statsWrap.innerHTML = error.message;
    }
  }

  async function loadMyTasks() {
    tasksWrap.innerHTML = 'Loading...';
    try {
      const res = await fetch(`${API_URL}/tasks/my-tasks`, { headers: authHeaders() });
      const tasks = await res.json();
      if (!res.ok) {
        tasksWrap.innerHTML = tasks.message || 'Failed to load tasks';
        return;
      }

      if (!tasks.length) {
        tasksWrap.innerHTML = 'No tasks assigned.';
        return;
      }

      tasksWrap.innerHTML = tasks.map(task => `
        <div class="list-item">
          <h3>${task.title}</h3>
          <p class="muted">${task.description || 'No description'}</p>
          <p>Status: <strong>${task.status}</strong></p>
          <p>Due: ${task.dueDate ? new Date(task.dueDate).toLocaleDateString() : 'N/A'}</p>
          <p class="muted">Task ID: ${task._id}</p>
        </div>
      `).join('');
    } catch (error) {
      tasksWrap.innerHTML = error.message;
    }
  }
}

function initProjectsPage() {
  requireAuth();
  document.getElementById('logout-btn').addEventListener('click', () => {
    clearToken();
    window.location.href = '/';
  });

  const createForm = document.getElementById('project-form');
  const listWrap = document.getElementById('project-list');
  const msg = document.getElementById('project-msg');

  createForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = document.getElementById('project-name').value;
    const description = document.getElementById('project-description').value;

    try {
      const res = await fetch(`${API_URL}/projects/create`, {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({ name, description })
      });
      const data = await res.json();
      if (res.ok) {
        setMessage(msg, `Project created. ID: ${data.project._id}`, true);
        createForm.reset();
        loadProjects();
      } else {
        setMessage(msg, data.message || 'Failed to create project', false);
      }
    } catch (error) {
      setMessage(msg, error.message, false);
    }
  });

  document.getElementById('refresh-projects').addEventListener('click', loadProjects);
  loadProjects();

  async function loadProjects() {
    listWrap.innerHTML = 'Loading...';
    try {
      const res = await fetch(`${API_URL}/projects/my-projects`, { headers: authHeaders() });
      const projects = await res.json();
      if (!res.ok) {
        listWrap.innerHTML = projects.message || 'Failed to load projects';
        return;
      }

      if (!projects.length) {
        listWrap.innerHTML = 'No projects yet.';
        return;
      }

      listWrap.innerHTML = projects.map(project => `
        <div class="list-item">
          <h3>${project.name}</h3>
          <p class="muted">${project.description || 'No description'}</p>
          <p class="badge">Project ID: ${project._id}</p>
          <button class="btn" data-project-id="${project._id}">View Tasks</button>
        </div>
      `).join('');

      listWrap.querySelectorAll('button[data-project-id]').forEach(button => {
        button.addEventListener('click', () => {
          setSelectedProjectId(button.dataset.projectId);
          window.location.href = '/tasks.html';
        });
      });
    } catch (error) {
      listWrap.innerHTML = error.message;
    }
  }
}

function initTasksPage() {
  requireAuth();
  document.getElementById('logout-btn').addEventListener('click', () => {
    clearToken();
    window.location.href = '/';
  });

  const createForm = document.getElementById('task-form');
  const updateForm = document.getElementById('status-form');
  const assignForm = document.getElementById('assign-form');

  const createMsg = document.getElementById('task-msg');
  const updateMsg = document.getElementById('status-msg');
  const assignMsg = document.getElementById('assign-msg');

  const projectSelect = document.getElementById('task-project-select');
  const projectFilter = document.getElementById('task-project-filter');
  const tasksList = document.getElementById('task-list');
  const loadTasksBtn = document.getElementById('load-tasks');
  const selectedTaskEl = document.getElementById('selected-task');
  const assignSection = document.getElementById('assign-section');
  const assignUserSelect = document.getElementById('assign-user-select');

  let selectedTaskId = null;

  loadTasksBtn.addEventListener('click', () => {
    const projectId = projectFilter.value;
    if (projectId) {
      setSelectedProjectId(projectId);
      loadTasks(projectId);
      syncProjectSelect(projectId);
    }
  });

  projectFilter.addEventListener('change', () => {
    const projectId = projectFilter.value;
    setSelectedProjectId(projectId);
    syncProjectSelect(projectId);
  });

  createForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const title = document.getElementById('task-title').value;
    const description = document.getElementById('task-description').value;
    const projectId = projectSelect.value;
    const dueDate = document.getElementById('task-due').value;

    try {
      const res = await fetch(`${API_URL}/tasks/create`, {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({ title, description, projectId, dueDate })
      });
      const data = await res.json();
      if (res.ok) {
        setMessage(createMsg, 'Task created.', true);
        createForm.reset();
        loadTasks(projectId);
      } else {
        setMessage(createMsg, data.message || 'Failed to create task', false);
      }
    } catch (error) {
      setMessage(createMsg, error.message, false);
    }
  });

  updateForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!selectedTaskId) {
      setMessage(updateMsg, 'Select a task first.', false);
      return;
    }
    const status = document.getElementById('status-value').value;

    try {
      const res = await fetch(`${API_URL}/tasks/update-status/${selectedTaskId}`, {
        method: 'PATCH',
        headers: authHeaders(),
        body: JSON.stringify({ status })
      });
      const data = await res.json();
      if (res.ok) {
        setMessage(updateMsg, 'Status updated.', true);
        loadTasks(projectFilter.value);
      } else {
        setMessage(updateMsg, data.message || 'Failed to update status', false);
      }
    } catch (error) {
      setMessage(updateMsg, error.message, false);
    }
  });

  assignForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!selectedTaskId) {
      setMessage(assignMsg, 'Select a task first.', false);
      return;
    }
    const assignedTo = assignUserSelect.value;

    try {
      const res = await fetch(`${API_URL}/tasks/assign/${selectedTaskId}`, {
        method: 'PATCH',
        headers: authHeaders(),
        body: JSON.stringify({ assignedTo })
      });
      const data = await res.json();
      if (res.ok) {
        setMessage(assignMsg, 'Task assigned.', true);
        loadTasks(projectFilter.value);
      } else {
        setMessage(assignMsg, data.message || 'Failed to assign task', false);
      }
    } catch (error) {
      setMessage(assignMsg, error.message, false);
    }
  });

  initPage();

  async function initPage() {
    try {
      const user = await getCurrentUser();
      if (user.role !== 'admin') {
        assignSection.style.display = 'none';
      } else {
        await loadUsers();
      }
      await loadProjects();
    } catch (error) {
      tasksList.innerHTML = error.message;
    }
  }

  async function loadUsers() {
    try {
      const res = await fetch(`${API_URL}/users`, { headers: authHeaders() });
      const users = await res.json();
      if (!res.ok) {
        assignUserSelect.innerHTML = '<option value="">No users</option>';
        return;
      }
      assignUserSelect.innerHTML = users.map(user => `
        <option value="${user._id}">${user.name} (${user.role})</option>
      `).join('');
    } catch (error) {
      assignUserSelect.innerHTML = '<option value="">No users</option>';
    }
  }

  async function loadProjects() {
    const res = await fetch(`${API_URL}/projects/my-projects`, { headers: authHeaders() });
    const projects = await res.json();
    if (!res.ok || !projects.length) {
      projectSelect.innerHTML = '<option value="">No projects</option>';
      projectFilter.innerHTML = '<option value="">No projects</option>';
      tasksList.innerHTML = 'No projects available.';
      return;
    }

    projectSelect.innerHTML = projects.map(project => `
      <option value="${project._id}">${project.name}</option>
    `).join('');

    projectFilter.innerHTML = projects.map(project => `
      <option value="${project._id}">${project.name}</option>
    `).join('');

    const savedProjectId = getSelectedProjectId();
    const defaultProjectId = savedProjectId || projects[0]._id;
    projectSelect.value = defaultProjectId;
    projectFilter.value = defaultProjectId;
    loadTasks(defaultProjectId);
  }

  function syncProjectSelect(projectId) {
    projectSelect.value = projectId;
  }

  async function loadTasks(projectId) {
    tasksList.innerHTML = 'Loading...';
    selectedTaskId = null;
    selectedTaskEl.textContent = 'None';

    try {
      const res = await fetch(`${API_URL}/tasks/project/${projectId}`, { headers: authHeaders() });
      const tasks = await res.json();
      if (!res.ok) {
        tasksList.innerHTML = tasks.message || 'Failed to load tasks';
        return;
      }

      if (!tasks.length) {
        tasksList.innerHTML = 'No tasks yet for this project.';
        return;
      }

      tasksList.innerHTML = tasks.map(task => `
        <div class="list-item">
          <h3>${task.title}</h3>
          <p class="muted">${task.description || 'No description'}</p>
          <p>Status: <strong>${task.status}</strong></p>
          <p>Due: ${task.dueDate ? new Date(task.dueDate).toLocaleDateString() : 'N/A'}</p>
          <button class="btn" data-task-id="${task._id}" data-task-title="${task.title}">Select</button>
        </div>
      `).join('');

      tasksList.querySelectorAll('button[data-task-id]').forEach(button => {
        button.addEventListener('click', () => {
          selectedTaskId = button.dataset.taskId;
          selectedTaskEl.textContent = `${button.dataset.taskTitle} (${selectedTaskId})`;
          setMessage(updateMsg, '', true);
          setMessage(assignMsg, '', true);
        });
      });
    } catch (error) {
      tasksList.innerHTML = error.message;
    }
  }
}

const page = document.body.dataset.page;
if (page === 'auth') initAuthPage();
if (page === 'dashboard') initDashboardPage();
if (page === 'projects') initProjectsPage();
if (page === 'tasks') initTasksPage();
