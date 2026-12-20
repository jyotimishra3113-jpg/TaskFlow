// ===== DOM References =====
const tabButtons = document.querySelectorAll('.tab');
const views = document.querySelectorAll('.view');
const createTaskBtn = document.getElementById('create-task-btn');

const taskCounter = document.getElementById('task-counter');
const statTotal = document.getElementById('stat-total');
const statPending = document.getElementById('stat-pending');
const statCompleted = document.getElementById('stat-completed');

const summaryTotal = document.getElementById('summary-total');
const summaryPending = document.getElementById('summary-pending');
const summaryCompleted = document.getElementById('summary-completed');
const summaryHigh = document.getElementById('summary-high');

const progressRingFill = document.getElementById('progress-ring-fill');
const progressPercent = document.getElementById('progress-percent');

const filterButtons = document.querySelectorAll('.filter-btn');

const taskForm = document.getElementById('task-form');
const taskTitleInput = document.getElementById('task-title');
const taskCategoryInput = document.getElementById('task-subject');
const taskPrioritySelect = document.getElementById('task-priority');
const taskList = document.getElementById('task-list');

const timerDisplay = document.getElementById('timer-display');
const startBtn = document.getElementById('start-btn');
const pauseBtn = document.getElementById('pause-btn');
const resetBtn = document.getElementById('reset-btn');

// ===== View Navigation =====
function switchView(targetId) {
  tabButtons.forEach((btn) => {
    const isSelected = btn.dataset.target === targetId;
    btn.classList.toggle('active', isSelected);
    btn.setAttribute('aria-selected', String(isSelected));
  });

  views.forEach((view) => {
    view.hidden = view.id !== targetId;
  });
}

function openTasksAndFocus() {
  switchView('tasks-view');
  taskTitleInput.focus();
}

tabButtons.forEach((btn) => {
  btn.addEventListener('click', () => switchView(btn.dataset.target));
});

// "+ Create new task" sidebar button
createTaskBtn.addEventListener('click', openTasksAndFocus);

// ===== Tasks State & localStorage =====
const STORAGE_KEY = 'tasks';
const VALID_PRIORITIES = new Set(['low', 'medium', 'high']);

let tasks = loadTasks();
let currentFilter = 'all'; // 'all' | 'pending' | 'completed'
let editingTaskId = null;

function loadTasks() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    const parsed = saved ? JSON.parse(saved) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function getSafePriority(priority) {
  return VALID_PRIORITIES.has(priority) ? priority : 'medium';
}

// ===== Stats, Summary & Progress Ring =====
function updateStats() {
  const total = tasks.length;
  const completed = tasks.filter((task) => task.done).length;
  const pending = total - completed;
  const highPriority = tasks.filter((task) => task.priority === 'high' && !task.done).length;
  const percent = total === 0 ? 0 : Math.round((completed / total) * 100);

  taskCounter.textContent = `${completed} / ${total} done`;

  statTotal.textContent = total;
  statPending.textContent = pending;
  statCompleted.textContent = completed;

  summaryTotal.textContent = total;
  summaryPending.textContent = pending;
  summaryCompleted.textContent = completed;
  summaryHigh.textContent = highPriority;

  progressRingFill.style.setProperty('--progress', percent);
  progressPercent.textContent = `${percent}%`;
}

// ===== Filter Handling =====
function getFilteredTasks() {
  if (currentFilter === 'pending') {
    return tasks.filter((task) => !task.done);
  }
  if (currentFilter === 'completed') {
    return tasks.filter((task) => task.done);
  }
  return tasks;
}

filterButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    currentFilter = btn.dataset.filter;
    filterButtons.forEach((b) => b.classList.toggle('active', b === btn));
    editingTaskId = null;
    renderTasks();
  });
});

// ===== Rendering =====
function createEmptyItem(message) {
  const li = document.createElement('li');
  li.className = 'empty-state';
  li.textContent = message;
  return li;
}

// Render inline edit controls for a task inside #task-list
function createEditRow(task) {
  const form = document.createElement('form');
  form.className = 'task-edit-form';

  const titleInput = document.createElement('input');
  titleInput.type = 'text';
  titleInput.className = 'task-edit-input title';
  titleInput.value = task.title;
  titleInput.placeholder = 'Task title';
  titleInput.required = true;

  const categoryInput = document.createElement('input');
  categoryInput.type = 'text';
  categoryInput.className = 'task-edit-input category';
  categoryInput.value = task.subject || '';
  categoryInput.placeholder = 'Category (optional)';

  const prioritySelect = document.createElement('select');
  prioritySelect.className = 'task-edit-select';
  ['low', 'medium', 'high'].forEach((level) => {
    const option = document.createElement('option');
    option.value = level;
    option.textContent = level.charAt(0).toUpperCase() + level.slice(1);
    option.selected = getSafePriority(task.priority) === level;
    prioritySelect.appendChild(option);
  });

  const saveBtn = document.createElement('button');
  saveBtn.type = 'submit';
  saveBtn.className = 'btn-save';
  saveBtn.textContent = 'Save';

  const cancelBtn = document.createElement('button');
  cancelBtn.type = 'button';
  cancelBtn.className = 'btn-cancel';
  cancelBtn.textContent = 'Cancel';
  cancelBtn.addEventListener('click', () => {
    editingTaskId = null;
    renderTasks();
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const updatedTitle = titleInput.value.trim();
    if (!updatedTitle) {
      titleInput.focus();
      return;
    }
    updateTask(task.id, updatedTitle, categoryInput.value.trim(), prioritySelect.value);
  });

  form.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      editingTaskId = null;
      renderTasks();
    }
  });

  form.append(titleInput, categoryInput, prioritySelect, saveBtn, cancelBtn);
  return { form, titleInput };
}

// Render the full filtered task list inside #task-list
function renderTaskList() {
  taskList.innerHTML = '';

  const filtered = getFilteredTasks();

  if (filtered.length === 0) {
    const messages = {
      all: 'No tasks yet. Add one above to get started.',
      pending: 'No pending tasks right now.',
      completed: 'No completed tasks yet.',
    };
    taskList.appendChild(createEmptyItem(messages[currentFilter] || messages.all));
    return;
  }

  const fragment = document.createDocumentFragment();
  let focusInput = null;

  filtered.forEach((task) => {
    const li = document.createElement('li');
    li.className = 'task-item';
    li.dataset.id = String(task.id);
    if (task.done) li.classList.add('completed');

    if (editingTaskId === task.id) {
      const { form, titleInput } = createEditRow(task);
      li.appendChild(form);
      focusInput = titleInput;
    } else {
      const checkbox = document.createElement('input');
      checkbox.type = 'checkbox';
      checkbox.className = 'task-checkbox';
      checkbox.checked = task.done;
      checkbox.setAttribute('aria-label', `Mark "${task.title}" as ${task.done ? 'incomplete' : 'done'}`);
      checkbox.addEventListener('change', () => toggleTask(task.id, li, checkbox));

      const content = document.createElement('div');
      content.className = 'task-content';

      const titleEl = document.createElement('span');
      titleEl.className = 'task-title';
      titleEl.textContent = task.title;
      content.appendChild(titleEl);

      if (task.subject) {
        const categoryEl = document.createElement('span');
        categoryEl.className = 'task-subject';
        categoryEl.textContent = task.subject;
        content.appendChild(categoryEl);
      }

      const safePriority = getSafePriority(task.priority);
      const badge = document.createElement('span');
      badge.className = `priority-badge priority-${safePriority}`;
      badge.textContent = safePriority;

      const actions = document.createElement('div');
      actions.className = 'task-actions';

      const editBtn = document.createElement('button');
      editBtn.type = 'button';
      editBtn.className = 'btn-edit';
      editBtn.textContent = 'Edit';
      editBtn.setAttribute('aria-label', `Edit "${task.title}"`);
      editBtn.addEventListener('click', () => {
        editingTaskId = task.id;
        renderTaskList();
      });

      const deleteBtn = document.createElement('button');
      deleteBtn.type = 'button';
      deleteBtn.className = 'btn-delete';
      deleteBtn.textContent = 'Delete';
      deleteBtn.setAttribute('aria-label', `Delete "${task.title}"`);
      deleteBtn.addEventListener('click', () => deleteTask(task.id));

      actions.append(editBtn, deleteBtn);
      li.append(checkbox, content, badge, actions);
    }

    fragment.appendChild(li);
  });

  taskList.appendChild(fragment);

  if (focusInput) {
    focusInput.focus({ preventScroll: true });
    focusInput.select();
  }
}

function renderTasks() {
  renderTaskList();
  updateStats();
}

// ===== Task CRUD Operations =====
taskForm.addEventListener('submit', (event) => {
  event.preventDefault();

  const title = taskTitleInput.value.trim();
  const subject = taskCategoryInput.value.trim();
  const priority = taskPrioritySelect.value;

  if (!title) {
    taskTitleInput.focus();
    return;
  }

  tasks.push({
    id: Date.now(),
    title,
    subject,
    priority,
    done: false,
  });

  saveTasks();
  taskForm.reset();
  taskTitleInput.focus();
  renderTasks();
});

function toggleTask(id, listItem, checkbox) {
  let updatedTask = null;
  tasks = tasks.map((task) => {
    if (task.id === id) {
      updatedTask = { ...task, done: !task.done };
      return updatedTask;
    }
    return task;
  });
  saveTasks();

  // In-place update when viewing "All" avoids rebuilding the whole list
  if (currentFilter === 'all' && listItem && checkbox && updatedTask) {
    listItem.classList.toggle('completed', updatedTask.done);
    checkbox.checked = updatedTask.done;
    checkbox.setAttribute(
      'aria-label',
      `Mark "${updatedTask.title}" as ${updatedTask.done ? 'incomplete' : 'done'}`
    );
    updateStats();
  } else {
    renderTasks();
  }
}

function updateTask(id, title, subject, priority) {
  tasks = tasks.map((task) =>
    task.id === id ? { ...task, title, subject, priority } : task
  );
  editingTaskId = null;
  saveTasks();
  renderTasks();
}

function deleteTask(id) {
  if (editingTaskId === id) {
    editingTaskId = null;
  }
  tasks = tasks.filter((task) => task.id !== id);
  saveTasks();
  renderTasks();
}

// ===== Pomodoro Timer (drift-free timestamp countdown) =====
const FOCUS_DURATION = 25 * 60; // 25 minutes in seconds
let timeLeft = FOCUS_DURATION;
let endTime = null;
let timerId = null;

function updateTimerDisplay() {
  const minutes = String(Math.floor(timeLeft / 60)).padStart(2, '0');
  const seconds = String(timeLeft % 60).padStart(2, '0');
  timerDisplay.textContent = `${minutes}:${seconds}`;
}

function tickTimer() {
  const remaining = Math.max(0, Math.ceil((endTime - Date.now()) / 1000));
  if (remaining !== timeLeft) {
    timeLeft = remaining;
    updateTimerDisplay();
  }

  if (remaining <= 0) {
    clearInterval(timerId);
    timerId = null;
    endTime = null;
    alert('Focus session complete! Take a 5-minute break.');
  }
}

function startTimer() {
  if (timerId !== null) return;

  if (timeLeft <= 0) {
    timeLeft = FOCUS_DURATION;
    updateTimerDisplay();
  }

  endTime = Date.now() + timeLeft * 1000;
  timerId = setInterval(tickTimer, 250);
}

function pauseTimer() {
  if (timerId === null) return;
  timeLeft = Math.max(0, Math.ceil((endTime - Date.now()) / 1000));
  clearInterval(timerId);
  timerId = null;
  endTime = null;
  updateTimerDisplay();
}

function resetTimer() {
  clearInterval(timerId);
  timerId = null;
  endTime = null;
  timeLeft = FOCUS_DURATION;
  updateTimerDisplay();
}

startBtn.addEventListener('click', startTimer);
pauseBtn.addEventListener('click', pauseTimer);
resetBtn.addEventListener('click', resetTimer);

// ===== Initial Render =====
renderTasks();
updateTimerDisplay();
