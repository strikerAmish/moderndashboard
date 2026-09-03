// ============================================
// Date Display Functionality
// ============================================

function updateDate() {
  const now = new Date();
  const options = {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  };
  document.getElementById('currentDate').textContent = now.toLocaleDateString('en-US', options);
}

// Update date on page load
updateDate();

// ============================================
// Clock Functionality
// ============================================

function updateClock() {
  const now = new Date();
  document.getElementById('clock').textContent = now.toLocaleTimeString();
}

// Update clock immediately and then every second
updateClock();
setInterval(updateClock, 1000);

// ============================================
// Timer Functionality
// ============================================

let timerInterval = null;
let seconds = 0;

function updateTimer() {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;

  document.getElementById('timer').textContent = 
    `${String(hours).padStart(2, '0')}h ${String(minutes).padStart(2, '0')}m ${String(secs).padStart(2, '0')}s`;
}

function startTimer() {
  if (!timerInterval) {
    timerInterval = setInterval(() => {
      seconds++;
      updateTimer();
    }, 1000);
  }
}

function stopTimer() {
  clearInterval(timerInterval);
  timerInterval = null;
}

function resetTimer() {
  stopTimer();
  seconds = 0;
  updateTimer();
}

// ============================================
// Weather Functionality
// ============================================

async function fetchWeather() {
  try {
    // Using Open-Meteo API (free, no API key required)
    // Coordinates for Patna, India
    const response = await fetch(
      'https://api.open-meteo.com/v1/forecast?latitude=25.5941&longitude=85.1376&current_weather=true&hourly=temperature_2m,relativehumidity_2m,apparent_temperature'
    );

    if (!response.ok) throw new Error('Weather API error');

    const data = await response.json();
    const temp = Math.round(data.current_weather.temperature);
    const weatherCode = data.current_weather.weathercode;

    // Weather icon mapping based on WMO weather codes
    const weatherIcons = {
      0: '☀️', 1: '🌤️', 2: '⛅', 3: '☁️',
      45: '🌫️', 48: '🌫️', 51: '🌦️', 53: '🌦️', 55: '🌦️',
      61: '🌧️', 63: '🌧️', 65: '🌧️', 80: '🌦️', 81: '🌦️', 82: '🌦️',
      95: '⛈️', 96: '⛈️', 99: '⛈️'
    };

    const weatherDescriptions = {
      0: 'Clear sky', 1: 'Mainly clear', 2: 'Partly cloudy', 3: 'Overcast',
      45: 'Foggy', 48: 'Depositing rime fog', 51: 'Light drizzle', 53: 'Moderate drizzle', 55: 'Dense drizzle',
      61: 'Slight rain', 63: 'Moderate rain', 65: 'Heavy rain', 80: 'Slight rain showers', 81: 'Moderate rain showers', 82: 'Violent rain showers',
      95: 'Thunderstorm', 96: 'Thunderstorm with slight hail', 99: 'Thunderstorm with heavy hail'
    };

    // Update DOM elements
    document.getElementById('weatherIcon').textContent = weatherIcons[weatherCode] || '🌤️';
    document.getElementById('temperature').textContent = `${temp}°C`;
    document.getElementById('weatherDescription').textContent = weatherDescriptions[weatherCode] || 'Partly cloudy';
    document.getElementById('feelsLike').textContent = `Feels like ${temp}°C`;

  } catch (error) {
    console.error('Weather fetch error:', error);
    // Set default values on error
    document.getElementById('weatherIcon').textContent = '🌤️';
    document.getElementById('temperature').textContent = '25°C';
    document.getElementById('weatherDescription').textContent = 'Unable to load';
    document.getElementById('feelsLike').textContent = 'Please try again later';
  }
}

// Fetch weather on page load
fetchWeather();

// Refresh weather every 30 minutes
setInterval(fetchWeather, 30 * 60 * 1000);

// ============================================
// Task Management
// ============================================

const STORAGE_KEY = 'studyTasks';
let tasks = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];

function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function addTask() {
  const taskInput = document.getElementById('taskInput');
  const taskText = taskInput.value.trim();

  if (!taskText) {
    taskInput.focus();
    return;
  }

  const newTask = {
    id: Date.now(),
    text: taskText,
    completed: false,
    createdAt: new Date().toISOString()
  };

  tasks.push(newTask);
  taskInput.value = '';
  taskInput.focus();

  saveTasks();
  renderTasks();
}

function toggleTask(id) {
  const task = tasks.find(t => t.id === id);
  if (task) {
    task.completed = !task.completed;
    saveTasks();
    renderTasks();
  }
}

function deleteTask(id) {
  const index = tasks.findIndex(t => t.id === id);
  if (index > -1) {
    tasks.splice(index, 1);
    saveTasks();
    renderTasks();
  }
}

function renderTasks() {
  const taskList = document.getElementById('taskList');
  taskList.innerHTML = '';

  if (tasks.length === 0) {
    taskList.innerHTML = '<li style="text-align: center; padding: 2rem; color: #64748b;">No tasks yet. Add one to get started! 🚀</li>';
    updateProgress();
    return;
  }

  tasks.forEach((task) => {
    const li = document.createElement('li');
    li.className = 'task-item';

    const taskContent = document.createElement('div');
    taskContent.className = 'task-content';

    // Checkbox
    const checkbox = document.createElement('button');
    checkbox.className = `task-checkbox ${task.completed ? 'checked' : ''}`;
    checkbox.type = 'button';
    checkbox.onclick = (e) => {
      e.stopPropagation();
      toggleTask(task.id);
    };
    checkbox.innerHTML = task.completed ? '<i class="fas fa-check"></i>' : '';

    // Task text
    const taskText = document.createElement('span');
    taskText.className = `task-text ${task.completed ? 'completed' : ''}`;
    taskText.textContent = task.text;
    taskText.onclick = () => toggleTask(task.id);

    taskContent.appendChild(checkbox);
    taskContent.appendChild(taskText);

    // Delete button
    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'task-delete';
    deleteBtn.type = 'button';
    deleteBtn.innerHTML = '<i class="fas fa-trash"></i>';
    deleteBtn.onclick = (e) => {
      e.stopPropagation();
      deleteTask(task.id);
    };

    li.appendChild(taskContent);
    li.appendChild(deleteBtn);
    taskList.appendChild(li);
  });

  updateProgress();
}

function updateProgress() {
  const total = tasks.length;
  const completed = tasks.filter(t => t.completed).length;
  const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;

  // Update progress bar
  const progressBar = document.getElementById('progressBar');
  progressBar.style.width = `${percentage}%`;

  // Update progress text
  document.getElementById('progressText').textContent = `${percentage}%`;

  // Update task stats
  document.getElementById('taskStats').textContent = 
    `${completed} of ${total} ${total === 1 ? 'task' : 'tasks'} completed`;

  // Update chart
  updateChart(completed, Math.max(total - completed, 0));
}

// ============================================
// Chart Configuration
// ============================================

let workChart = null;

function initializeChart() {
  const ctx = document.getElementById('workChart');
  if (!ctx) return;

  workChart = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: ['Completed', 'Pending'],
      datasets: [{
        data: [0, 1],
        backgroundColor: [
          'rgba(16, 185, 129, 0.8)',    // Green
          'rgba(71, 85, 105, 0.3)'      // Gray
        ],
        borderColor: [
          'rgba(16, 185, 129, 1)',      // Green
          'rgba(71, 85, 105, 0.5)'      // Gray
        ],
        borderWidth: 2,
        borderRadius: 8
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: true,
      plugins: {
        legend: {
          display: false
        },
        tooltip: {
          backgroundColor: 'rgba(0, 0, 0, 0.8)',
          titleColor: '#fff',
          bodyColor: '#fff',
          borderColor: 'rgba(167, 139, 250, 0.5)',
          borderWidth: 1,
          padding: 12,
          displayColors: true,
          callbacks: {
            label: function(context) {
              const total = context.dataset.data.reduce((a, b) => a + b, 0);
              const percentage = total > 0 ? Math.round((context.parsed / total) * 100) : 0;
              return `${context.label}: ${context.parsed} (${percentage}%)`;
            }
          }
        }
      },
      cutout: '70%'
    }
  });
}

function updateChart(completed, pending) {
  if (!workChart) return;

  workChart.data.datasets[0].data = [completed, pending || 1];
  workChart.update();

  const total = completed + pending;
  const rating = total > 0 ? Math.round((completed / total) * 10) : 0;
  document.getElementById('rating').textContent = `${rating}/10`;
}

// ============================================
// Event Listeners
// ============================================

document.addEventListener('DOMContentLoaded', () => {
  // Initialize chart
  initializeChart();

  // Render tasks
  renderTasks();

  // Task input enter key handler
  const taskInput = document.getElementById('taskInput');
  if (taskInput) {
    taskInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        addTask();
      }
    });
  }
});

// ============================================
// Utility Functions
// ============================================

// Debounce function for resize events
function debounce(func, wait) {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}

// Handle window resize for responsive chart
window.addEventListener('resize', debounce(() => {
  if (workChart) {
    workChart.resize();
  }
}, 250));
