// Study Planner Application
let tasks = [];
let currentTab = 'home';
let editingTaskId = null;

// Initialize the application
function initStudyPlanner() {
    tasks = loadTasks();
    setupEventListeners();
    updateHomeStats();
    updateDashboard();
    renderTasks();
    updateTimeline();
    updateTimelineStats();
    updateProgress();
    updateAchievementBadges();
    setupReminders();
}

// Local Storage Functions
function loadTasks() {
    const saved = localStorage.getItem('studyPlannerTasks');
    return saved ? JSON.parse(saved) : [];
}

function saveTasks() {
    localStorage.setItem('studyPlannerTasks', JSON.stringify(tasks));
}

// Event Listeners
function setupEventListeners() {
    // Navigation links - let href handle navigation naturally
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', (e) => {
            // Remove active class from all nav links
            document.querySelectorAll('.nav-link').forEach(navLink => {
                navLink.classList.remove('active');
            });
            // Add active class to clicked link
            e.target.closest('.nav-link').classList.add('active');
        });
    });

    // Task form
    document.getElementById('add-task-btn').addEventListener('click', () => {
        showTaskForm();
    });

    document.getElementById('task-form').addEventListener('submit', (e) => {
        e.preventDefault();
        createTask();
    });

    document.getElementById('cancel-task').addEventListener('click', () => {
        hideTaskForm();
    });

    // Filters
    document.getElementById('filter-status').addEventListener('change', () => {
        renderTasks();
    });

    document.getElementById('filter-priority').addEventListener('change', () => {
        renderTasks();
    });

    document.getElementById('filter-subject').addEventListener('change', () => {
        renderTasks();
    });

    // Timeline controls
    document.getElementById('timeline-week').addEventListener('click', () => {
        switchTimelineView('week');
    });

    document.getElementById('timeline-month').addEventListener('click', () => {
        switchTimelineView('month');
    });

    // Modal
    document.querySelector('.close').addEventListener('click', () => {
        closeModal();
    });

    document.getElementById('save-edit').addEventListener('click', () => {
        saveEdit();
    });

    document.getElementById('cancel-edit').addEventListener('click', () => {
        closeModal();
    });

    // Close modal when clicking outside
    window.addEventListener('click', (e) => {
        const modal = document.getElementById('task-modal');
        if (e.target === modal) {
            closeModal();
        }
    });
}

// Tab Management - Handle hash changes
function handleHashChange() {
    const hash = window.location.hash.substring(1) || 'home';
    const tabName = ['home', 'dashboard', 'tasks', 'timeline', 'progress'].includes(hash) ? hash : 'home';
    
    // Update active nav link
    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.remove('active');
    });
    const activeLink = document.querySelector(`[href="#${tabName}"]`);
    if (activeLink) {
        activeLink.classList.add('active');
    }

    // Update active content
    document.querySelectorAll('.tab-content').forEach(content => {
        content.classList.remove('active');
    });
    document.getElementById(tabName).classList.add('active');

    // Show/hide hero section based on current tab
    const heroSection = document.querySelector('.hero-home-only');
    if (tabName === 'home') {
        heroSection.classList.remove('hidden');
    } else {
        heroSection.classList.add('hidden');
    }

    currentTab = tabName;

    // Close mobile menu if open
    const navMenu = document.querySelector('.nav-menu');
    const hamburger = document.querySelector('.hamburger');
    navMenu.classList.remove('active');
    hamburger.classList.remove('active');

    // Update content based on tab
    switch (tabName) {
        case 'home':
            updateHomeStats();
            break;
        case 'dashboard':
            updateDashboard();
            break;
        case 'tasks':
            renderTasks();
            break;
        case 'timeline':
            updateTimeline();
            updateTimelineStats();
            break;
        case 'progress':
            updateProgress();
            updateAchievementBadges();
            break;
    }
}

// Task Management
function showTaskForm() {
    document.getElementById('task-form-container').style.display = 'block';
    document.getElementById('task-form').reset();
    document.getElementById('task-due-date').value = getDefaultDueDate();
}

function hideTaskForm() {
    document.getElementById('task-form-container').style.display = 'none';
    document.getElementById('task-form').reset();
}

function getDefaultDueDate() {
    const now = new Date();
    now.setDate(now.getDate() + 1);
    return now.toISOString().slice(0, 16);
}

function createTask() {
    const formData = new FormData(document.getElementById('task-form'));
    const task = {
        id: Date.now().toString(),
        title: formData.get('title'),
        description: formData.get('description'),
        dueDate: formData.get('dueDate'),
        priority: formData.get('priority'),
        subject: formData.get('subject'),
        status: 'pending',
        createdAt: new Date().toISOString(),
        completedAt: null
    };

    tasks.push(task);
    saveTasks();
    hideTaskForm();
    renderTasks();
    updateDashboard();
    updateTimeline();
    updateTimelineStats();
    updateProgress();
    updateAchievementBadges();
    updateSubjectFilter();

    // Show success message
    showNotification('Task created successfully!', 'success');
}

function editTask(taskId) {
    const task = tasks.find(t => t.id === taskId);
    if (!task) return;

    editingTaskId = taskId;
    
    // Populate edit form
    document.getElementById('edit-task-id').value = task.id;
    document.getElementById('edit-task-title').value = task.title;
    document.getElementById('edit-task-description').value = task.description;
    document.getElementById('edit-task-due-date').value = task.dueDate;
    document.getElementById('edit-task-priority').value = task.priority;
    document.getElementById('edit-task-subject').value = task.subject;
    document.getElementById('edit-task-status').value = task.status;

    // Show modal
    document.getElementById('task-modal').style.display = 'block';
}

function saveEdit() {
    const formData = new FormData(document.getElementById('edit-task-form'));
    const taskId = formData.get('id');
    
    const taskIndex = tasks.findIndex(t => t.id === taskId);
    if (taskIndex === -1) return;

    const task = tasks[taskIndex];
    task.title = formData.get('title');
    task.description = formData.get('description');
    task.dueDate = formData.get('dueDate');
    task.priority = formData.get('priority');
    task.subject = formData.get('subject');
    task.status = formData.get('status');
    
    if (task.status === 'completed' && !task.completedAt) {
        task.completedAt = new Date().toISOString();
    } else if (task.status === 'pending') {
        task.completedAt = null;
    }

    tasks[taskIndex] = task;
    saveTasks();
    closeModal();
    renderTasks();
    updateDashboard();
    updateTimeline();
    updateTimelineStats();
    updateProgress();
    updateAchievementBadges();

    showNotification('Task updated successfully!', 'success');
}

function deleteTask(taskId) {
    if (confirm('Are you sure you want to delete this task?')) {
        tasks = tasks.filter(t => t.id !== taskId);
        saveTasks();
        renderTasks();
        updateDashboard();
        updateTimeline();
        updateTimelineStats();
        updateProgress();
        updateAchievementBadges();
        updateSubjectFilter();

        showNotification('Task deleted successfully!', 'success');
    }
}

function toggleTaskStatus(taskId) {
    const task = tasks.find(t => t.id === taskId);
    if (!task) return;

    task.status = task.status === 'completed' ? 'pending' : 'completed';
    task.completedAt = task.status === 'completed' ? new Date().toISOString() : null;
    
    saveTasks();
    renderTasks();
    updateDashboard();
    updateTimeline();
    updateTimelineStats();
    updateProgress();
    updateAchievementBadges();

    const message = task.status === 'completed' ? 'Task completed!' : 'Task marked as pending';
    showNotification(message, 'success');
}

function closeModal() {
    document.getElementById('task-modal').style.display = 'none';
    editingTaskId = null;
}

// Task Rendering
function renderTasks() {
    const tasksList = document.getElementById('tasks-list');
    const filteredTasks = getFilteredTasks();

    if (filteredTasks.length === 0) {
        tasksList.innerHTML = '<div class="text-center" style="padding: 2rem; color: #6c757d;">No tasks found. Create your first task to get started!</div>';
        return;
    }

    tasksList.innerHTML = filteredTasks.map(task => createTaskHTML(task)).join('');
}

function getFilteredTasks() {
    const statusFilter = document.getElementById('filter-status').value;
    const priorityFilter = document.getElementById('filter-priority').value;
    const subjectFilter = document.getElementById('filter-subject').value;

    return tasks.filter(task => {
        const isOverdue = new Date(task.dueDate) < new Date() && task.status === 'pending';
        const currentStatus = isOverdue ? 'overdue' : task.status;

        const statusMatch = statusFilter === 'all' || currentStatus === statusFilter;
        const priorityMatch = priorityFilter === 'all' || task.priority === priorityFilter;
        const subjectMatch = subjectFilter === 'all' || task.subject === subjectFilter;

        return statusMatch && priorityMatch && subjectMatch;
    }).sort((a, b) => {
        // Sort by due date, then by priority
        const dateA = new Date(a.dueDate);
        const dateB = new Date(b.dueDate);
        
        if (dateA.getTime() !== dateB.getTime()) {
            return dateA - dateB;
        }
        
        const priorityOrder = { high: 3, medium: 2, low: 1 };
        return priorityOrder[b.priority] - priorityOrder[a.priority];
    });
}

function createTaskHTML(task) {
    const isOverdue = new Date(task.dueDate) < new Date() && task.status === 'pending';
    const currentStatus = isOverdue ? 'overdue' : task.status;
    const dueDate = new Date(task.dueDate);
    const formattedDate = dueDate.toLocaleDateString();
    const formattedTime = dueDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    return `
        <div class="task-item ${task.priority} ${currentStatus} ${task.status}" data-task-id="${task.id}">
            <div class="task-header">
                <div>
                    <div class="task-title">${escapeHtml(task.title)}</div>
                    <div class="task-meta">
                        <span class="priority-${task.priority}">${task.priority.toUpperCase()}</span>
                        <span class="status-${currentStatus}">${currentStatus.toUpperCase()}</span>
                        ${task.subject ? `<span style="background: #e3f2fd; color: #1565c0;">${escapeHtml(task.subject)}</span>` : ''}
                    </div>
                </div>
                <div class="task-actions">
                    <button class="btn btn-success" onclick="toggleTaskStatus('${task.id}')">
                        <i class="fas fa-${task.status === 'completed' ? 'undo' : 'check'}"></i>
                        ${task.status === 'completed' ? 'Undo' : 'Complete'}
                    </button>
                    <button class="btn btn-secondary" onclick="editTask('${task.id}')">
                        <i class="fas fa-edit"></i> Edit
                    </button>
                    <button class="btn btn-danger" onclick="deleteTask('${task.id}')">
                        <i class="fas fa-trash"></i> Delete
                    </button>
                </div>
            </div>
            ${task.description ? `<div class="task-description">${escapeHtml(task.description)}</div>` : ''}
            <div class="task-meta">
                <span><i class="fas fa-calendar"></i> Due: ${formattedDate} at ${formattedTime}</span>
                ${isOverdue ? '<span style="color: #e74c3c; font-weight: bold;"><i class="fas fa-exclamation-triangle"></i> OVERDUE</span>' : ''}
            </div>
        </div>
    `;
}

// Dashboard Updates
function updateDashboard() {
    const totalTasks = tasks.length;
    const completedTasks = tasks.filter(t => t.status === 'completed').length;
    const pendingTasks = tasks.filter(t => t.status === 'pending').length;
    const overdueTasks = tasks.filter(t => {
        return new Date(t.dueDate) < new Date() && t.status === 'pending';
    }).length;

    document.getElementById('total-tasks').textContent = totalTasks;
    document.getElementById('completed-tasks').textContent = completedTasks;
    document.getElementById('pending-tasks').textContent = pendingTasks;
    document.getElementById('overdue-tasks').textContent = overdueTasks;

    // Update recent tasks
    updateRecentTasks();
}

function updateRecentTasks() {
    const recentTasksList = document.getElementById('recent-tasks-list');
    const recentTasks = tasks
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .slice(0, 5);

    if (recentTasks.length === 0) {
        recentTasksList.innerHTML = '<div class="text-center" style="padding: 1rem; color: #6c757d;">No tasks yet. Create your first task!</div>';
        return;
    }

    recentTasksList.innerHTML = recentTasks.map(task => {
        const isOverdue = new Date(task.dueDate) < new Date() && task.status === 'pending';
        const currentStatus = isOverdue ? 'overdue' : task.status;
        const dueDate = new Date(task.dueDate);
        const formattedDate = dueDate.toLocaleDateString();

        return `
            <div class="task-item ${task.priority} ${currentStatus}" style="margin-bottom: 1rem;">
                <div class="task-title">${escapeHtml(task.title)}</div>
                <div class="task-meta">
                    <span class="priority-${task.priority}">${task.priority.toUpperCase()}</span>
                    <span class="status-${currentStatus}">${currentStatus.toUpperCase()}</span>
                    <span><i class="fas fa-calendar"></i> ${formattedDate}</span>
                </div>
            </div>
        `;
    }).join('');
}

// Timeline Management
function updateTimeline() {
    const timelineContainer = document.getElementById('timeline-container');
    const timelineView = document.querySelector('.timeline-controls .btn.active').id.replace('timeline-', '');
    
    const timelineData = getTimelineData(timelineView);
    
    if (timelineData.length === 0) {
        timelineContainer.innerHTML = '<div class="text-center" style="padding: 2rem; color: #6c757d;">No tasks scheduled. Create some tasks to see your timeline!</div>';
        return;
    }

    timelineContainer.innerHTML = `
        <div class="timeline">
            ${timelineData.map(day => createTimelineDayHTML(day)).join('')}
        </div>
    `;
}

function getTimelineData(view) {
    const now = new Date();
    const startDate = new Date(now);
    const endDate = new Date(now);

    if (view === 'week') {
        startDate.setDate(now.getDate() - now.getDay());
        endDate.setDate(startDate.getDate() + 6);
    } else {
        startDate.setDate(1);
        endDate.setMonth(endDate.getMonth() + 1, 0);
    }

    const timelineData = [];
    const currentDate = new Date(startDate);

    while (currentDate <= endDate) {
        const dayTasks = tasks.filter(task => {
            const taskDate = new Date(task.dueDate);
            return taskDate.toDateString() === currentDate.toDateString();
        });

        if (dayTasks.length > 0) {
            timelineData.push({
                date: new Date(currentDate),
                tasks: dayTasks
            });
        }

        currentDate.setDate(currentDate.getDate() + 1);
    }

    return timelineData;
}

function createTimelineDayHTML(day) {
    const isOverdue = day.date < new Date();
    const isToday = day.date.toDateString() === new Date().toDateString();
    
    return `
        <div class="timeline-item ${isOverdue ? 'overdue' : ''} ${isToday ? 'today' : ''}">
            <div class="timeline-date">
                ${day.date.toLocaleDateString('en-US', { 
                    weekday: 'long', 
                    year: 'numeric', 
                    month: 'long', 
                    day: 'numeric' 
                })}
                ${isToday ? ' (Today)' : ''}
            </div>
            <div class="timeline-tasks">
                ${day.tasks.map(task => createTimelineTaskHTML(task)).join('')}
            </div>
        </div>
    `;
}

function createTimelineTaskHTML(task) {
    const isOverdue = new Date(task.dueDate) < new Date() && task.status === 'pending';
    const dueTime = new Date(task.dueDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    return `
        <div class="timeline-task ${task.priority} ${task.status}">
            <div style="display: flex; justify-content: space-between; align-items: center;">
                <span style="font-weight: 600;">${escapeHtml(task.title)}</span>
                <span style="font-size: 0.9rem; color: #6c757d;">${dueTime}</span>
            </div>
            ${task.subject ? `<div style="font-size: 0.8rem; color: #6c757d; margin-top: 0.25rem;">${escapeHtml(task.subject)}</div>` : ''}
            ${isOverdue ? '<div style="color: #e74c3c; font-size: 0.8rem; margin-top: 0.25rem;"><i class="fas fa-exclamation-triangle"></i> Overdue</div>' : ''}
        </div>
    `;
}

function switchTimelineView(view) {
    document.querySelectorAll('.timeline-controls .btn').forEach(btn => {
        btn.classList.remove('active');
    });
    document.getElementById(`timeline-${view}`).classList.add('active');
    updateTimeline();
}

// Progress Tracking
function updateProgress() {
    updateCompletionRate();
    updateSubjectProgress();
    updateProgressDetails();
}

// Timeline Stats
function updateTimelineStats() {
    const now = new Date();
    const today = now.toDateString();
    const weekStart = new Date(now);
    weekStart.setDate(now.getDate() - now.getDay());
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

    const todayTasks = tasks.filter(task => {
        const taskDate = new Date(task.dueDate).toDateString();
        return taskDate === today;
    }).length;

    const weekTasks = tasks.filter(task => {
        const taskDate = new Date(task.dueDate);
        return taskDate >= weekStart && taskDate <= now;
    }).length;

    const monthTasks = tasks.filter(task => {
        const taskDate = new Date(task.dueDate);
        return taskDate >= monthStart && taskDate <= now;
    }).length;

    document.getElementById('timeline-today-tasks').textContent = todayTasks;
    document.getElementById('timeline-week-tasks').textContent = weekTasks;
    document.getElementById('timeline-month-tasks').textContent = monthTasks;
}

// Progress Details
function updateProgressDetails() {
    const totalTasks = tasks.length;
    const completedTasks = tasks.filter(t => t.status === 'completed').length;
    const successRate = totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0;

    document.getElementById('progress-completed').textContent = completedTasks;
    document.getElementById('progress-total').textContent = totalTasks;
    document.getElementById('success-rate').textContent = `${Math.round(successRate)}%`;
}

// Achievement Badges
function updateAchievementBadges() {
    const totalTasks = tasks.length;
    const completedTasks = tasks.filter(t => t.status === 'completed').length;
    const onTimeTasks = tasks.filter(task => {
        if (task.status !== 'completed') return false;
        const dueDate = new Date(task.dueDate);
        const completedDate = new Date(task.completedAt);
        return completedDate <= dueDate;
    }).length;

    // First Task Badge
    const firstTaskBadge = document.getElementById('first-task-badge');
    if (totalTasks > 0) {
        firstTaskBadge.classList.add('earned');
    }

    // Streak Master Badge (5+ tasks completed)
    const streakBadge = document.getElementById('streak-badge');
    if (completedTasks >= 5) {
        streakBadge.classList.add('earned');
    }

    // Completionist Badge (80%+ completion rate)
    const completionBadge = document.getElementById('completion-badge');
    const completionRate = totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0;
    if (completionRate >= 80) {
        completionBadge.classList.add('earned');
    }

    // Punctual Badge (90%+ on-time completion)
    const punctualBadge = document.getElementById('punctual-badge');
    const punctualRate = completedTasks > 0 ? (onTimeTasks / completedTasks) * 100 : 0;
    if (punctualRate >= 90) {
        punctualBadge.classList.add('earned');
    }
}

function updateCompletionRate() {
    const totalTasks = tasks.length;
    const completedTasks = tasks.filter(t => t.status === 'completed').length;
    const completionRate = totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0;

    document.getElementById('completion-percentage').textContent = `${Math.round(completionRate)}%`;
    
    const circle = document.querySelector('.progress-ring-fill');
    const radius = 90;
    const circumference = 2 * Math.PI * radius;
    const offset = circumference - (completionRate / 100) * circumference;
    
    circle.style.strokeDasharray = circumference;
    circle.style.strokeDashoffset = offset;
}

function updateSubjectProgress() {
    const subjectProgressList = document.getElementById('subject-progress-list');
    const subjects = [...new Set(tasks.map(t => t.subject).filter(s => s))];
    
    if (subjects.length === 0) {
        subjectProgressList.innerHTML = '<div class="text-center" style="padding: 1rem; color: #6c757d;">No subjects assigned to tasks yet.</div>';
        return;
    }

    subjectProgressList.innerHTML = subjects.map(subject => {
        const subjectTasks = tasks.filter(t => t.subject === subject);
        const completedSubjectTasks = subjectTasks.filter(t => t.status === 'completed');
        const progress = subjectTasks.length > 0 ? (completedSubjectTasks.length / subjectTasks.length) * 100 : 0;

        return `
            <div class="subject-item">
                <div class="subject-name">${escapeHtml(subject)}</div>
                <div class="subject-bar">
                    <div class="subject-progress-fill" style="width: ${progress}%"></div>
                </div>
                <div class="subject-percentage">${Math.round(progress)}%</div>
            </div>
        `;
    }).join('');
}

// Subject Filter Management
function updateSubjectFilter() {
    const subjectFilter = document.getElementById('filter-subject');
    const subjects = [...new Set(tasks.map(t => t.subject).filter(s => s))];
    
    subjectFilter.innerHTML = '<option value="all">All</option>' +
        subjects.map(subject => `<option value="${escapeHtml(subject)}">${escapeHtml(subject)}</option>`).join('');
}

// Reminder System
function setupReminders() {
    // Check for overdue tasks every minute
    setInterval(() => {
        checkOverdueTasks();
    }, 60000);

    // Check for upcoming tasks every 5 minutes
    setInterval(() => {
        checkUpcomingTasks();
    }, 300000);
}

function checkOverdueTasks() {
    const overdueTasks = tasks.filter(task => {
        return new Date(task.dueDate) < new Date() && task.status === 'pending';
    });

    if (overdueTasks.length > 0) {
        showNotification(`You have ${overdueTasks.length} overdue task(s)!`, 'warning');
    }
}

function checkUpcomingTasks() {
    const now = new Date();
    const oneHourFromNow = new Date(now.getTime() + 60 * 60 * 1000);
    
    const upcomingTasks = tasks.filter(task => {
        const dueDate = new Date(task.dueDate);
        return dueDate > now && dueDate <= oneHourFromNow && task.status === 'pending';
    });

    if (upcomingTasks.length > 0) {
        showNotification(`You have ${upcomingTasks.length} task(s) due within the next hour!`, 'info');
    }
}

// Notification System
function showNotification(message, type = 'info') {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${type === 'success' ? '#4CAF50' : type === 'warning' ? '#ff9800' : type === 'error' ? '#f44336' : '#2196F3'};
        color: white;
        padding: 1rem 1.5rem;
        border-radius: 5px;
        box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
        z-index: 1001;
        max-width: 300px;
        animation: slideInRight 0.3s ease-out;
    `;
    
    notification.innerHTML = `
        <div style="display: flex; align-items: center; gap: 0.5rem;">
            <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'warning' ? 'exclamation-triangle' : type === 'error' ? 'times-circle' : 'info-circle'}"></i>
            <span>${message}</span>
        </div>
    `;

    document.body.appendChild(notification);

    // Remove notification after 5 seconds
    setTimeout(() => {
        notification.style.animation = 'slideOutRight 0.3s ease-in';
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 300);
    }, 5000);
}

// Utility Functions
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Export/Import functionality
function exportTasks() {
    const dataStr = JSON.stringify(tasks, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    
    const link = document.createElement('a');
    link.href = url;
    link.download = `study-planner-tasks-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    
    URL.revokeObjectURL(url);
    showNotification('Tasks exported successfully!', 'success');
}

function importTasks(event) {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
        try {
            const importedTasks = JSON.parse(e.target.result);
            if (Array.isArray(importedTasks)) {
                tasks = importedTasks;
                saveTasks();
                renderTasks();
                updateDashboard();
                updateTimeline();
                updateProgress();
                updateSubjectFilter();
                showNotification('Tasks imported successfully!', 'success');
            } else {
                throw new Error('Invalid file format');
            }
        } catch (error) {
            showNotification('Error importing tasks. Please check the file format.', 'error');
        }
    };
    reader.readAsText(file);
}

// Add CSS animations for notifications
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
    
    @keyframes slideOutRight {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(100%); opacity: 0; }
    }
`;
document.head.appendChild(style);

// Mobile Menu Setup
function setupMobileMenu() {
    const hamburger = document.querySelector('.hamburger');
    const navMenu = document.querySelector('.nav-menu');

    hamburger.addEventListener('click', () => {
        hamburger.classList.toggle('active');
        navMenu.classList.toggle('active');
    });

    // Close menu when clicking on a link
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', () => {
            hamburger.classList.remove('active');
            navMenu.classList.remove('active');
        });
    });
}

// Home Stats Update
function updateHomeStats() {
    const totalTasks = tasks.length;
    const completedTasks = tasks.filter(t => t.status === 'completed').length;
    const pendingTasks = tasks.filter(t => t.status === 'pending').length;
    const overdueTasks = tasks.filter(t => {
        return new Date(t.dueDate) < new Date() && t.status === 'pending';
    }).length;

    document.getElementById('home-total-tasks').textContent = totalTasks;
    document.getElementById('home-completed-tasks').textContent = completedTasks;
    document.getElementById('home-pending-tasks').textContent = pendingTasks;
    document.getElementById('home-overdue-tasks').textContent = overdueTasks;
}

// Handle hash changes
window.addEventListener('hashchange', handleHashChange);

// Initialize the application
document.addEventListener('DOMContentLoaded', () => {
    initStudyPlanner();
    setupMobileMenu();
    
    // Set initial hash if none exists
    if (!window.location.hash) {
        window.location.hash = '#home';
    } else {
        // Handle initial hash
        handleHashChange();
    }
});

// Add keyboard shortcuts
document.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey) {
        switch (e.key) {
            case 'n':
                e.preventDefault();
                if (currentTab === 'tasks') {
                    showTaskForm();
                }
                break;
            case '1':
                e.preventDefault();
                window.location.hash = '#home';
                break;
            case '2':
                e.preventDefault();
                window.location.hash = '#dashboard';
                break;
            case '3':
                e.preventDefault();
                window.location.hash = '#tasks';
                break;
            case '4':
                e.preventDefault();
                window.location.hash = '#timeline';
                break;
            case '5':
                e.preventDefault();
                window.location.hash = '#progress';
                break;
        }
    }
});
