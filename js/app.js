/**
 * AI-Powered Smart Task Management System
 * Main Application Entry Point
 * 
 * This file initializes the application and handles page-specific logic.
 */

// ===================================
// Application State
// ===================================
const AppState = {
    currentUser: null,
    tasks: [],
    
    /**
     * Initialize application state from localStorage
     */
    init() {
        this.loadSession();
        this.loadTasks();
    },
    
    /**
     * Load user session from sessionStorage
     */
    loadSession() {
        const session = sessionStorage.getItem('currentSession');
        if (session) {
            this.currentUser = JSON.parse(session);
        }
    },
    
    /**
     * Load tasks from localStorage
     */
    loadTasks() {
        const tasks = localStorage.getItem('tasks');
        if (tasks) {
            this.tasks = JSON.parse(tasks);
        }
    },
    
    /**
     * Save tasks to localStorage
     */
    saveTasks() {
        localStorage.setItem('tasks', JSON.stringify(this.tasks));
    }
};

// ===================================
// Authentication Functions
// ===================================
const Auth = {
    /**
     * Handle user login
     * @param {string} username 
     * @param {string} password 
     * @returns {boolean} Success status
     */
    login(username, password) {
        // Simple authentication (in production, this would be more secure)
        if (username && password) {
            const session = {
                userId: Date.now().toString(),
                username: username,
                loginTime: new Date().toISOString(),
                expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()
            };
            
            sessionStorage.setItem('currentSession', JSON.stringify(session));
            AppState.currentUser = session;
            return true;
        }
        return false;
    },
    
    /**
     * Handle user logout
     */
    logout() {
        sessionStorage.removeItem('currentSession');
        AppState.currentUser = null;
        window.location.href = 'index.html';
    },
    
    /**
     * Check if user is authenticated
     * @returns {boolean}
     */
    isAuthenticated() {
        return AppState.currentUser !== null;
    }
};

// ===================================
// Page-Specific Initialization
// ===================================

/**
 * Initialize the current page based on its content
 */
function initializePage() {
    AppState.init();
    
    // Set active navigation link based on current page
    setActiveNavLink();
    
    // Add logo click handler
    initializeLogoClick();
    
    // Homepage - Modal and CTA handlers
    const getStartedBtn = document.getElementById('getStartedBtn');
    const loginLink = document.getElementById('loginLink');
    const footerLoginLink = document.getElementById('footerLoginLink');
    const loginModal = document.getElementById('loginModal');
    const modalClose = document.querySelector('.modal-close');
    
    if (getStartedBtn) {
        getStartedBtn.addEventListener('click', showLoginModal);
    }
    
    if (loginLink) {
        loginLink.addEventListener('click', (e) => {
            e.preventDefault();
            showLoginModal();
        });
    }
    
    if (footerLoginLink) {
        footerLoginLink.addEventListener('click', (e) => {
            e.preventDefault();
            showLoginModal();
        });
    }
    
    if (modalClose) {
        modalClose.addEventListener('click', hideLoginModal);
    }
    
    if (loginModal) {
        loginModal.addEventListener('click', (e) => {
            if (e.target === loginModal) {
                hideLoginModal();
            }
        });
    }
    
    // Login Page
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }
    
    // Dashboard Page
    const createTaskBtn = document.getElementById('createTaskBtn');
    if (createTaskBtn) {
        if (!Auth.isAuthenticated()) {
            window.location.href = 'index.html';
            return;
        }
        
        // Load and display tasks
        loadDashboard();
        
        // Initialize filters
        initializeFilters();
        
        createTaskBtn.addEventListener('click', () => {
            window.location.href = 'tasks.html';
        });
        
        const viewSuggestionsBtn = document.getElementById('viewSuggestionsBtn');
        if (viewSuggestionsBtn) {
            viewSuggestionsBtn.addEventListener('click', () => {
                window.location.href = 'analytics.html';
            });
        }
    }
    
    // Task Form Page
    const taskForm = document.getElementById('taskForm');
    if (taskForm) {
        if (!Auth.isAuthenticated()) {
            window.location.href = 'index.html';
            return;
        }
        taskForm.addEventListener('submit', handleTaskSubmit);
        
        // Initialize character counter
        updateDescriptionCount();
        
        const cancelBtn = document.getElementById('cancelBtn');
        if (cancelBtn) {
            cancelBtn.addEventListener('click', () => {
                window.location.href = 'dashboard.html';
            });
        }
    }
    
    // Analytics Page
    const analyticsPage = document.querySelector('.analytics-page');
    if (analyticsPage) {
        if (!Auth.isAuthenticated()) {
            window.location.href = 'index.html';
            return;
        }
        loadAnalyticsPage();
    }
    
    // Logout buttons (present on multiple pages)
    const logoutBtns = document.querySelectorAll('#logoutBtn');
    logoutBtns.forEach(btn => {
        btn.addEventListener('click', Auth.logout);
    });
    
    // Update user greeting on all pages
    updateUserGreeting();
}

// ===================================
// Navigation Functions
// ===================================

/**
 * Set active navigation link based on current page
 */
function setActiveNavLink() {
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    const navLinks = document.querySelectorAll('.main-nav .nav-link');
    
    navLinks.forEach(link => {
        const linkPage = link.getAttribute('href');
        
        // Remove active class from all links
        link.classList.remove('active');
        
        // Add active class to current page link
        if (linkPage === currentPage) {
            link.classList.add('active');
        }
        
        // Special case: if on index.html or no specific page, don't highlight any
        if (currentPage === 'index.html' || currentPage === '') {
            link.classList.remove('active');
        }
    });
}

/**
 * Initialize logo click handler
 */
function initializeLogoClick() {
    const logoElements = document.querySelectorAll('.logo-text');
    
    logoElements.forEach(logo => {
        logo.style.cursor = 'pointer';
        logo.addEventListener('click', () => {
            // If authenticated, go to dashboard, otherwise go to homepage
            if (Auth.isAuthenticated()) {
                window.location.href = 'dashboard.html';
            } else {
                window.location.href = 'index.html';
            }
        });
    });
}

/**
 * Update user greeting with username
 */
function updateUserGreeting() {
    const greetingElements = document.querySelectorAll('#userGreeting');
    
    if (AppState.currentUser && greetingElements.length > 0) {
        const username = AppState.currentUser.username || 'User';
        greetingElements.forEach(element => {
            element.textContent = `Welcome, ${username}`;
        });
    }
}

// ===================================
// Modal Functions
// ===================================

/**
 * Show login modal
 */
function showLoginModal() {
    const modal = document.getElementById('loginModal');
    if (modal) {
        modal.classList.add('show');
    }
}

/**
 * Hide login modal
 */
function hideLoginModal() {
    const modal = document.getElementById('loginModal');
    if (modal) {
        modal.classList.remove('show');
    }
}

// ===================================
// Event Handlers
// ===================================

/**
 * Handle login form submission
 * @param {Event} e 
 */
function handleLogin(e) {
    e.preventDefault();
    
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    const errorMessage = document.getElementById('errorMessage');
    
    if (Auth.login(username, password)) {
        window.location.href = 'dashboard.html';
    } else {
        errorMessage.textContent = 'Invalid username or password';
        errorMessage.classList.add('show');
    }
}

/**
 * Handle task form submission
 * Validates inputs, stores task in localStorage, and redirects to dashboard
 * @param {Event} e 
 */
function handleTaskSubmit(e) {
    e.preventDefault();
    
    // Clear previous errors
    clearFormErrors();
    
    // Get form values
    const title = document.getElementById('taskTitle').value.trim();
    const description = document.getElementById('taskDescription').value.trim();
    const deadline = document.getElementById('taskDeadline').value;
    const priority = document.querySelector('input[name="priority"]:checked').value;
    const category = document.getElementById('taskCategory').value;
    const status = document.getElementById('taskStatus') ? 
        document.getElementById('taskStatus').value : 'not_started';
    
    // Validate inputs
    let isValid = true;
    
    // Validate title (minimum 3 characters)
    if (title.length < 3) {
        showFieldError('titleError', 'Task title must be at least 3 characters long');
        isValid = false;
    }
    
    // Validate title (maximum 255 characters)
    if (title.length > 255) {
        showFieldError('titleError', 'Task title must not exceed 255 characters');
        isValid = false;
    }
    
    // Validate deadline (cannot be in the past)
    if (deadline) {
        const selectedDate = new Date(deadline);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        
        if (selectedDate < today) {
            showFieldError('deadlineError', 'Deadline cannot be in the past');
            isValid = false;
        }
    }
    
    // If validation fails, stop submission
    if (!isValid) {
        showFormMessage('Please correct the errors above', 'error');
        return;
    }
    
    // Create task object
    const task = {
        id: Date.now().toString(),
        userId: AppState.currentUser.userId,
        title: title,
        description: description,
        priority: priority,
        dueDate: deadline || null,
        category: category || null,
        status: status,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        completedAt: null
    };
    
    // Add task to state
    AppState.tasks.push(task);
    
    // Save to localStorage
    try {
        AppState.saveTasks();
        
        // Show success message
        showFormMessage('Task created successfully! Redirecting...', 'success');
        
        // Redirect to dashboard after short delay
        setTimeout(() => {
            window.location.href = 'dashboard.html';
        }, 1000);
        
    } catch (error) {
        // Handle storage errors
        showFormMessage('Failed to save task. Please try again.', 'error');
        console.error('Storage error:', error);
    }
}

/**
 * Show field-specific error message
 * @param {string} errorElementId 
 * @param {string} message 
 */
function showFieldError(errorElementId, message) {
    const errorElement = document.getElementById(errorElementId);
    if (errorElement) {
        errorElement.textContent = message;
        errorElement.style.display = 'block';
        
        // Add error class to input
        const inputId = errorElementId.replace('Error', '');
        const input = document.getElementById(inputId);
        if (input) {
            input.classList.add('error');
        }
    }
}

/**
 * Clear all form errors
 */
function clearFormErrors() {
    const errorElements = document.querySelectorAll('.field-error');
    errorElements.forEach(element => {
        element.textContent = '';
        element.style.display = 'none';
    });
    
    const errorInputs = document.querySelectorAll('.form-input.error');
    errorInputs.forEach(input => {
        input.classList.remove('error');
    });
}

/**
 * Show form-level message
 * @param {string} message 
 * @param {string} type - 'success' or 'error'
 */
function showFormMessage(message, type) {
    const formMessage = document.getElementById('formMessage');
    if (formMessage) {
        formMessage.textContent = message;
        formMessage.className = 'form-message ' + type;
        formMessage.style.display = 'block';
    }
}

/**
 * Update character count for description field
 */
function updateDescriptionCount() {
    const description = document.getElementById('taskDescription');
    const countElement = document.getElementById('descriptionCount');
    
    if (description && countElement) {
        description.addEventListener('input', () => {
            countElement.textContent = description.value.length;
        });
    }
}

// ===================================
// Dashboard Functions
// ===================================

/**
 * Current filter state
 */
const FilterState = {
    search: '',
    priority: 'all',
    status: 'all'
};

/**
 * Initialize filter controls
 */
function initializeFilters() {
    const searchInput = document.getElementById('searchInput');
    const priorityFilter = document.getElementById('priorityFilter');
    const statusFilter = document.getElementById('statusFilter');
    const resetBtn = document.getElementById('resetFiltersBtn');
    
    // Search input with debounce
    let searchTimeout;
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            clearTimeout(searchTimeout);
            searchTimeout = setTimeout(() => {
                FilterState.search = e.target.value.toLowerCase().trim();
                applyFilters();
            }, 300); // 300ms debounce
        });
    }
    
    // Priority filter
    if (priorityFilter) {
        priorityFilter.addEventListener('change', (e) => {
            FilterState.priority = e.target.value;
            applyFilters();
        });
    }
    
    // Status filter
    if (statusFilter) {
        statusFilter.addEventListener('change', (e) => {
            FilterState.status = e.target.value;
            applyFilters();
        });
    }
    
    // Reset filters button
    if (resetBtn) {
        resetBtn.addEventListener('click', resetFilters);
    }
}

/**
 * Apply current filters to tasks
 */
function applyFilters() {
    // Get current user's tasks
    let tasks = AppState.tasks.filter(task => task.userId === AppState.currentUser.userId);
    
    // Apply search filter
    if (FilterState.search) {
        tasks = tasks.filter(task => 
            task.title.toLowerCase().includes(FilterState.search) ||
            (task.description && task.description.toLowerCase().includes(FilterState.search))
        );
    }
    
    // Apply priority filter
    if (FilterState.priority !== 'all') {
        tasks = tasks.filter(task => task.priority === FilterState.priority);
    }
    
    // Apply status filter
    if (FilterState.status !== 'all') {
        tasks = tasks.filter(task => task.status === FilterState.status);
    }
    
    // Update display with filtered tasks
    displayFilteredTasks(tasks);
    
    // Update active filters display
    updateActiveFiltersDisplay();
    
    // Update statistics with filtered tasks
    updateOverviewStats(tasks);
}

/**
 * Display filtered tasks
 * @param {Array} tasks 
 */
function displayFilteredTasks(tasks) {
    const pendingTasks = tasks.filter(t => t.status !== 'completed');
    const completedTasks = tasks.filter(t => t.status === 'completed');
    
    // Update pending tasks
    const pendingContainer = document.getElementById('pendingTasksList');
    const pendingBadge = document.getElementById('pendingBadge');
    
    pendingBadge.textContent = pendingTasks.length;
    pendingContainer.innerHTML = '';
    
    if (pendingTasks.length === 0) {
        pendingContainer.innerHTML = `
            <div class="empty-state">
                <span class="empty-icon">📝</span>
                <p>${FilterState.search || FilterState.priority !== 'all' || FilterState.status !== 'all' 
                    ? 'No tasks match your filters' 
                    : 'No pending tasks'}</p>
            </div>
        `;
    } else {
        pendingTasks.slice(0, 5).forEach(task => {
            pendingContainer.appendChild(createTaskItem(task));
        });
        
        // Show "view more" if there are more than 5 tasks
        if (pendingTasks.length > 5) {
            const viewMore = document.createElement('div');
            viewMore.className = 'view-more-tasks';
            viewMore.textContent = `+ ${pendingTasks.length - 5} more task${pendingTasks.length - 5 !== 1 ? 's' : ''}`;
            pendingContainer.appendChild(viewMore);
        }
    }
    
    // Update completed tasks
    const completedContainer = document.getElementById('completedTasksList');
    const completedBadge = document.getElementById('completedBadge');
    
    completedBadge.textContent = completedTasks.length;
    completedContainer.innerHTML = '';
    
    if (completedTasks.length === 0) {
        completedContainer.innerHTML = `
            <div class="empty-state">
                <span class="empty-icon">✅</span>
                <p>${FilterState.search || FilterState.priority !== 'all' || FilterState.status !== 'all' 
                    ? 'No completed tasks match your filters' 
                    : 'No completed tasks yet'}</p>
            </div>
        `;
    } else {
        completedTasks.slice(0, 5).forEach(task => {
            completedContainer.appendChild(createTaskItem(task, true));
        });
        
        // Show "view more" if there are more than 5 tasks
        if (completedTasks.length > 5) {
            const viewMore = document.createElement('div');
            viewMore.className = 'view-more-tasks';
            viewMore.textContent = `+ ${completedTasks.length - 5} more task${completedTasks.length - 5 !== 1 ? 's' : ''}`;
            completedContainer.appendChild(viewMore);
        }
    }
    
    // Update productivity summary with filtered tasks
    updateProductivitySummary(tasks);
}

/**
 * Update active filters display
 */
function updateActiveFiltersDisplay() {
    const activeFiltersContainer = document.getElementById('activeFilters');
    const activeFilterTags = document.getElementById('activeFilterTags');
    
    const hasActiveFilters = FilterState.search || 
                            FilterState.priority !== 'all' || 
                            FilterState.status !== 'all';
    
    if (!hasActiveFilters) {
        activeFiltersContainer.style.display = 'none';
        return;
    }
    
    activeFiltersContainer.style.display = 'flex';
    activeFilterTags.innerHTML = '';
    
    // Add search tag
    if (FilterState.search) {
        const tag = createFilterTag('Search', `"${FilterState.search}"`, () => {
            document.getElementById('searchInput').value = '';
            FilterState.search = '';
            applyFilters();
        });
        activeFilterTags.appendChild(tag);
    }
    
    // Add priority tag
    if (FilterState.priority !== 'all') {
        const tag = createFilterTag('Priority', FilterState.priority, () => {
            document.getElementById('priorityFilter').value = 'all';
            FilterState.priority = 'all';
            applyFilters();
        });
        activeFilterTags.appendChild(tag);
    }
    
    // Add status tag
    if (FilterState.status !== 'all') {
        const statusLabel = FilterState.status.replace('_', ' ');
        const tag = createFilterTag('Status', statusLabel, () => {
            document.getElementById('statusFilter').value = 'all';
            FilterState.status = 'all';
            applyFilters();
        });
        activeFilterTags.appendChild(tag);
    }
}

/**
 * Create a filter tag element
 * @param {string} label 
 * @param {string} value 
 * @param {Function} onRemove 
 * @returns {HTMLElement}
 */
function createFilterTag(label, value) {
    const tag = document.createElement('span');
    tag.className = 'filter-tag';
    tag.innerHTML = `
        <span class="filter-tag-label">${label}:</span>
        <span class="filter-tag-value">${value}</span>
        <button class="filter-tag-remove" onclick="removeFilter('${label.toLowerCase()}')">✕</button>
    `;
    return tag;
}

/**
 * Remove a specific filter
 * @param {string} filterType 
 */
function removeFilter(filterType) {
    switch(filterType) {
        case 'search':
            document.getElementById('searchInput').value = '';
            FilterState.search = '';
            break;
        case 'priority':
            document.getElementById('priorityFilter').value = 'all';
            FilterState.priority = 'all';
            break;
        case 'status':
            document.getElementById('statusFilter').value = 'all';
            FilterState.status = 'all';
            break;
    }
    applyFilters();
}

/**
 * Reset all filters
 */
function resetFilters() {
    // Reset filter state
    FilterState.search = '';
    FilterState.priority = 'all';
    FilterState.status = 'all';
    
    // Reset UI controls
    document.getElementById('searchInput').value = '';
    document.getElementById('priorityFilter').value = 'all';
    document.getElementById('statusFilter').value = 'all';
    
    // Reload dashboard with all tasks
    loadDashboard();
    
    // Hide active filters
    document.getElementById('activeFilters').style.display = 'none';
}

/**
 * TASK COMPLETION WORKFLOW:
 * 
 * 1. User clicks "Complete" button on a pending task
 * 2. completeTask() function is called with task ID
 * 3. Task status is updated to "completed" in AppState
 * 4. completedAt timestamp is set to current time
 * 5. Changes are persisted to localStorage
 * 6. Dashboard is reloaded to reflect changes
 * 7. Task automatically moves from "Pending Tasks" to "Completed Tasks" section
 * 8. Visual changes:
 *    - Title gets strikethrough and checkmark
 *    - Background becomes light green
 *    - "Complete" button is replaced with completion time
 *    - Status badge updates to "Completed"
 * 9. Statistics are updated (completion rate, progress bar, etc.)
 * 10. Success toast notification is shown
 * 
 * All changes persist across page refreshes via localStorage.
 */

// ===================================
// AI Smart Prioritization Engine
// ===================================

/**
 * AI PRIORITIZATION RULES:
 * 
 * 1. Overdue tasks (past deadline) → URGENT priority suggestion
 * 2. Tasks due within 24 hours → HIGH priority suggestion
 * 3. Tasks due within 3 days → MEDIUM priority suggestion
 * 4. Tasks pending for 7+ days → ATTENTION NEEDED
 * 5. Tasks pending for 14+ days → STALE WARNING
 * 
 * Suggestions are displayed as labels beside tasks with action buttons.
 */

/**
 * Analyze task and generate priority suggestion
 * @param {Object} task 
 * @returns {Object|null} Suggestion object or null
 */
function analyzePrioritySuggestion(task) {
    // Skip completed tasks
    if (task.status === 'completed') {
        return null;
    }
    
    const now = new Date();
    const createdDate = new Date(task.createdAt);
    const daysOld = Math.floor((now - createdDate) / (1000 * 60 * 60 * 24));
    
    // Check if task has a deadline
    if (task.dueDate) {
        const deadline = new Date(task.dueDate);
        const daysUntilDeadline = Math.floor((deadline - now) / (1000 * 60 * 60 * 24));
        const hoursUntilDeadline = Math.floor((deadline - now) / (1000 * 60 * 60));
        
        // Rule 1: Overdue tasks
        if (daysUntilDeadline < 0) {
            return {
                type: 'urgent',
                label: '🚨 OVERDUE',
                message: `This task is ${Math.abs(daysUntilDeadline)} day(s) overdue!`,
                suggestedPriority: 'high',
                reason: 'Task has passed its deadline',
                color: '#dc3545'
            };
        }
        
        // Rule 2: Due within 24 hours
        if (hoursUntilDeadline <= 24 && hoursUntilDeadline >= 0) {
            if (task.priority !== 'high') {
                return {
                    type: 'deadline-soon',
                    label: '⚡ DUE SOON',
                    message: `Due in ${hoursUntilDeadline} hour(s)`,
                    suggestedPriority: 'high',
                    reason: 'Deadline is within 24 hours',
                    color: '#ff6b6b'
                };
            }
        }
        
        // Rule 3: Due within 3 days
        if (daysUntilDeadline <= 3 && daysUntilDeadline > 1) {
            if (task.priority === 'low') {
                return {
                    type: 'deadline-approaching',
                    label: '⏰ APPROACHING',
                    message: `Due in ${daysUntilDeadline} days`,
                    suggestedPriority: 'medium',
                    reason: 'Deadline is approaching soon',
                    color: '#ffc107'
                };
            }
        }
    }
    
    // Rule 4: Long pending tasks (7+ days)
    if (daysOld >= 7 && daysOld < 14) {
        return {
            type: 'attention-needed',
            label: '👀 NEEDS ATTENTION',
            message: `Pending for ${daysOld} days`,
            suggestedPriority: task.priority,
            reason: 'Task has been pending for a while',
            color: '#17a2b8'
        };
    }
    
    // Rule 5: Stale tasks (14+ days)
    if (daysOld >= 14) {
        return {
            type: 'stale',
            label: '⚠️ STALE TASK',
            message: `Pending for ${daysOld} days`,
            suggestedPriority: task.priority,
            reason: 'Task has been pending for too long',
            color: '#6c757d'
        };
    }
    
    return null;
}

/**
 * Apply suggested priority to a task
 * @param {string} taskId 
 * @param {string} newPriority 
 */
function applySuggestedPriority(taskId, newPriority) {
    // Find task
    const taskIndex = AppState.tasks.findIndex(t => t.id === taskId);
    
    if (taskIndex === -1) {
        alert('Task not found');
        return;
    }
    
    const oldPriority = AppState.tasks[taskIndex].priority;
    
    // Update task priority
    AppState.tasks[taskIndex].priority = newPriority;
    AppState.tasks[taskIndex].updatedAt = new Date().toISOString();
    
    // Save to localStorage
    try {
        AppState.saveTasks();
        
        // Reload dashboard
        loadDashboard();
        
        // Show success message
        showToast(`✨ Priority updated from ${oldPriority} to ${newPriority}`, 'success');
    } catch (error) {
        alert('Failed to update priority. Please try again.');
        console.error('Storage error:', error);
    }
}

/**
 * Dismiss a suggestion for a task
 * @param {string} taskId 
 */
function dismissSuggestion(taskId) {
    // Store dismissed suggestions in sessionStorage (temporary)
    const dismissed = JSON.parse(sessionStorage.getItem('dismissedSuggestions') || '[]');
    if (!dismissed.includes(taskId)) {
        dismissed.push(taskId);
        sessionStorage.setItem('dismissedSuggestions', JSON.stringify(dismissed));
    }
    
    // Hide the suggestion visually
    const suggestionElement = document.querySelector(`[data-suggestion-id="${taskId}"]`);
    if (suggestionElement) {
        suggestionElement.style.transition = 'all 0.3s ease';
        suggestionElement.style.opacity = '0';
        suggestionElement.style.transform = 'translateX(-10px)';
        setTimeout(() => {
            suggestionElement.remove();
        }, 300);
    }
}

/**
 * Check if suggestion is dismissed
 * @param {string} taskId 
 * @returns {boolean}
 */
function isSuggestionDismissed(taskId) {
    const dismissed = JSON.parse(sessionStorage.getItem('dismissedSuggestions') || '[]');
    return dismissed.includes(taskId);
}

/**
 * Load and display dashboard data
 */
function loadDashboard() {
    // Get current user's tasks
    const userTasks = AppState.tasks.filter(task => task.userId === AppState.currentUser.userId);
    
    // Update overview statistics
    updateOverviewStats(userTasks);
    
    // Generate and display daily recommendations
    displayDailyRecommendations(userTasks);
    
    // Display pending tasks
    displayPendingTasks(userTasks);
    
    // Display completed tasks
    displayCompletedTasks(userTasks);
    
    // Update productivity summary
    updateProductivitySummary(userTasks);
}

/**
 * Update overview statistics panel
 * @param {Array} tasks 
 */
function updateOverviewStats(tasks) {
    const totalTasks = tasks.length;
    const pendingTasks = tasks.filter(t => t.status === 'not_started').length;
    const inProgressTasks = tasks.filter(t => t.status === 'in_progress').length;
    const completedTasks = tasks.filter(t => t.status === 'completed').length;
    const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
    
    // Update counts
    document.getElementById('totalTasksCount').textContent = totalTasks;
    document.getElementById('pendingTasksCount').textContent = pendingTasks;
    document.getElementById('inProgressTasksCount').textContent = inProgressTasks;
    document.getElementById('completedTasksCount').textContent = completedTasks;
    
    // Update progress bar
    document.getElementById('completionProgress').style.width = completionRate + '%';
    document.getElementById('completionText').textContent = completionRate + '% Complete';
}

// ===================================
// Daily Recommendations Engine
// ===================================

/**
 * RECOMMENDATION ALGORITHM:
 * 
 * Priority scoring system (higher score = higher recommendation):
 * 1. Overdue tasks: +100 points
 * 2. Due today: +80 points
 * 3. Due tomorrow: +60 points
 * 4. Due within 3 days: +40 points
 * 5. High priority: +30 points
 * 6. Medium priority: +20 points
 * 7. In progress status: +25 points
 * 8. Task age (7+ days): +15 points
 * 
 * Top 5 tasks by score are recommended.
 */

/**
 * Generate and display daily recommendations
 * @param {Array} tasks 
 */
function displayDailyRecommendations(tasks) {
    // Filter to only pending tasks
    const pendingTasks = tasks.filter(t => t.status !== 'completed');
    
    if (pendingTasks.length === 0) {
        document.getElementById('recommendationsBadge').textContent = '0';
        document.getElementById('recommendationsList').innerHTML = `
            <div class="empty-state">
                <span class="empty-icon">✨</span>
                <p>No pending tasks. Great job!</p>
            </div>
        `;
        return;
    }
    
    // Score and rank tasks
    const scoredTasks = pendingTasks.map(task => ({
        task: task,
        score: calculateRecommendationScore(task),
        reason: getRecommendationReason(task)
    }));
    
    // Sort by score (highest first)
    scoredTasks.sort((a, b) => b.score - a.score);
    
    // Get top 5 recommendations
    const recommendations = scoredTasks.slice(0, 5);
    
    // Update badge
    document.getElementById('recommendationsBadge').textContent = recommendations.length;
    
    // Display recommendations
    const container = document.getElementById('recommendationsList');
    container.innerHTML = '';
    
    recommendations.forEach((rec, index) => {
        container.appendChild(createRecommendationItem(rec, index + 1));
    });
}

/**
 * Calculate recommendation score for a task
 * @param {Object} task 
 * @returns {number}
 */
function calculateRecommendationScore(task) {
    let score = 0;
    const now = new Date();
    
    // Check deadline
    if (task.dueDate) {
        const deadline = new Date(task.dueDate);
        const daysUntil = Math.floor((deadline - now) / (1000 * 60 * 60 * 24));
        
        if (daysUntil < 0) {
            score += 100; // Overdue
        } else if (daysUntil === 0) {
            score += 80; // Due today
        } else if (daysUntil === 1) {
            score += 60; // Due tomorrow
        } else if (daysUntil <= 3) {
            score += 40; // Due within 3 days
        }
    }
    
    // Priority scoring
    if (task.priority === 'high') {
        score += 30;
    } else if (task.priority === 'medium') {
        score += 20;
    }
    
    // Status scoring
    if (task.status === 'in_progress') {
        score += 25; // Prioritize tasks already started
    }
    
    // Task age scoring
    const createdDate = new Date(task.createdAt);
    const daysOld = Math.floor((now - createdDate) / (1000 * 60 * 60 * 24));
    if (daysOld >= 7) {
        score += 15; // Old tasks need attention
    }
    
    return score;
}

/**
 * Get recommendation reason for a task
 * @param {Object} task 
 * @returns {string}
 */
function getRecommendationReason(task) {
    const now = new Date();
    const reasons = [];
    
    // Check deadline
    if (task.dueDate) {
        const deadline = new Date(task.dueDate);
        const daysUntil = Math.floor((deadline - now) / (1000 * 60 * 60 * 24));
        
        if (daysUntil < 0) {
            reasons.push(`⚠️ Overdue by ${Math.abs(daysUntil)} day(s)`);
        } else if (daysUntil === 0) {
            reasons.push('🔥 Due today');
        } else if (daysUntil === 1) {
            reasons.push('⏰ Due tomorrow');
        } else if (daysUntil <= 3) {
            reasons.push(`📅 Due in ${daysUntil} days`);
        }
    }
    
    // Priority
    if (task.priority === 'high') {
        reasons.push('🎯 High priority');
    }
    
    // Status
    if (task.status === 'in_progress') {
        reasons.push('🚀 In progress');
    }
    
    // Task age
    const createdDate = new Date(task.createdAt);
    const daysOld = Math.floor((now - createdDate) / (1000 * 60 * 60 * 24));
    if (daysOld >= 7) {
        reasons.push(`⏳ Pending ${daysOld} days`);
    }
    
    return reasons.length > 0 ? reasons.join(' • ') : 'Recommended for today';
}

/**
 * Create a recommendation item element
 * @param {Object} recommendation 
 * @param {number} rank 
 * @returns {HTMLElement}
 */
function createRecommendationItem(recommendation, rank) {
    const { task, reason } = recommendation;
    const item = document.createElement('div');
    item.className = 'recommendation-item';
    item.dataset.taskId = task.id;
    
    // Get priority class
    const priorityClass = `priority-${task.priority}`;
    
    // Check if overdue
    const isOverdue = task.dueDate && new Date(task.dueDate) < new Date();
    
    item.innerHTML = `
        <div class="recommendation-rank">${rank}</div>
        <div class="recommendation-content">
            <div class="recommendation-header">
                <h4 class="recommendation-title">${escapeHtml(task.title)}</h4>
                <span class="recommendation-priority ${priorityClass}">
                    ${task.priority.toUpperCase()}
                </span>
            </div>
            <div class="recommendation-reason ${isOverdue ? 'overdue-reason' : ''}">
                ${reason}
            </div>
            <div class="recommendation-actions">
                <button class="btn-recommendation-action btn-start" onclick="startTask('${task.id}')">
                    ▶️ Start Now
                </button>
                <button class="btn-recommendation-action btn-view" onclick="viewTaskDetails('${task.id}')">
                    👁️ View
                </button>
            </div>
        </div>
    `;
    
    return item;
}

/**
 * Start a recommended task (set to in progress)
 * @param {string} taskId 
 */
function startTask(taskId) {
    const taskIndex = AppState.tasks.findIndex(t => t.id === taskId);
    
    if (taskIndex === -1) {
        alert('Task not found');
        return;
    }
    
    // Update task status to in progress
    AppState.tasks[taskIndex].status = 'in_progress';
    AppState.tasks[taskIndex].updatedAt = new Date().toISOString();
    
    try {
        AppState.saveTasks();
        loadDashboard();
        showToast('🚀 Task started! Good luck!', 'success');
    } catch (error) {
        alert('Failed to update task. Please try again.');
        console.error('Storage error:', error);
    }
}

/**
 * View task details (placeholder - could navigate to detail page)
 * @param {string} taskId 
 */
function viewTaskDetails(taskId) {
    const task = AppState.tasks.find(t => t.id === taskId);
    
    if (!task) {
        alert('Task not found');
        return;
    }
    
    // For now, show an alert with task details
    // In a full implementation, this would navigate to a task detail page
    const details = `
Task: ${task.title}
Description: ${task.description || 'No description'}
Priority: ${task.priority.toUpperCase()}
Status: ${task.status.replace('_', ' ').toUpperCase()}
Due Date: ${task.dueDate ? formatDate(task.dueDate) : 'No deadline'}
Category: ${task.category || 'None'}
    `.trim();
    
    alert(details);
}

/**
 * Update overview statistics panel
 * @param {Array} tasks 
 */
function updateOverviewStats(tasks) {
    const totalTasks = tasks.length;
    const pendingTasks = tasks.filter(t => t.status === 'not_started').length;
    const inProgressTasks = tasks.filter(t => t.status === 'in_progress').length;
    const completedTasks = tasks.filter(t => t.status === 'completed').length;
    const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
    
    // Update counts
    document.getElementById('totalTasksCount').textContent = totalTasks;
    document.getElementById('pendingTasksCount').textContent = pendingTasks;
    document.getElementById('inProgressTasksCount').textContent = inProgressTasks;
    document.getElementById('completedTasksCount').textContent = completedTasks;
    
    // Update progress bar
    document.getElementById('completionProgress').style.width = completionRate + '%';
    document.getElementById('completionText').textContent = completionRate + '% Complete';
}

/**
 * Display pending tasks in the dashboard
 * @param {Array} tasks 
 */
function displayPendingTasks(tasks) {
    const pendingTasks = tasks.filter(t => t.status !== 'completed');
    const container = document.getElementById('pendingTasksList');
    const badge = document.getElementById('pendingBadge');
    
    // Update badge count
    badge.textContent = pendingTasks.length;
    
    // Clear container
    container.innerHTML = '';
    
    if (pendingTasks.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <span class="empty-icon">📝</span>
                <p>No pending tasks</p>
            </div>
        `;
        return;
    }
    
    // Display up to 5 most recent pending tasks
    pendingTasks.slice(0, 5).forEach(task => {
        container.appendChild(createTaskItem(task));
    });
}

/**
 * Display completed tasks in the dashboard
 * @param {Array} tasks 
 */
function displayCompletedTasks(tasks) {
    const completedTasks = tasks.filter(t => t.status === 'completed');
    const container = document.getElementById('completedTasksList');
    const badge = document.getElementById('completedBadge');
    
    // Update badge count
    badge.textContent = completedTasks.length;
    
    // Clear container
    container.innerHTML = '';
    
    if (completedTasks.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <span class="empty-icon">✅</span>
                <p>No completed tasks yet</p>
            </div>
        `;
        return;
    }
    
    // Display up to 5 most recent completed tasks
    completedTasks.slice(0, 5).forEach(task => {
        container.appendChild(createTaskItem(task, true));
    });
}

/**
 * Create a task item element
 * @param {Object} task 
 * @param {Boolean} isCompleted 
 * @returns {HTMLElement}
 */
function createTaskItem(task, isCompleted = false) {
    const taskItem = document.createElement('div');
    taskItem.className = 'task-item' + (isCompleted ? ' task-completed' : '');
    taskItem.dataset.taskId = task.id;
    taskItem.dataset.status = task.status; // Add status data attribute for visual indicator
    
    // Format deadline
    const deadlineText = task.dueDate ? formatDate(task.dueDate) : 'No deadline';
    const isOverdue = task.dueDate && new Date(task.dueDate) < new Date() && !isCompleted;
    
    // Get priority class
    const priorityClass = `priority-${task.priority}`;
    const priorityLabel = task.priority.charAt(0).toUpperCase() + task.priority.slice(1);
    
    // Get status badge
    const statusBadge = getStatusBadge(task.status);
    
    // Add category if exists
    const categoryIcon = getCategoryIcon(task.category);
    
    // Get AI priority suggestion
    const suggestion = analyzePrioritySuggestion(task);
    const showSuggestion = suggestion && !isSuggestionDismissed(task.id);
    
    taskItem.innerHTML = `
        <div class="task-item-header">
            <h4 class="task-item-title ${isCompleted ? 'completed-title' : ''}">
                ${isCompleted ? '<span class="checkmark">✓</span> ' : ''}
                ${escapeHtml(task.title)}
            </h4>
            <span class="task-item-priority ${priorityClass}">${priorityLabel}</span>
        </div>
        ${task.category ? `<div class="task-item-category">${categoryIcon} ${task.category}</div>` : ''}
        
        ${showSuggestion ? `
            <div class="ai-suggestion" data-suggestion-id="${task.id}" style="border-left-color: ${suggestion.color}">
                <div class="suggestion-header">
                    <span class="suggestion-label" style="color: ${suggestion.color}">${suggestion.label}</span>
                    <button class="suggestion-dismiss" onclick="dismissSuggestion('${task.id}')" title="Dismiss">✕</button>
                </div>
                <div class="suggestion-message">${suggestion.message}</div>
                <div class="suggestion-reason">💡 ${suggestion.reason}</div>
                ${suggestion.suggestedPriority !== task.priority ? `
                    <div class="suggestion-actions">
                        <button class="btn-suggestion-apply" onclick="applySuggestedPriority('${task.id}', '${suggestion.suggestedPriority}')">
                            ✨ Set to ${suggestion.suggestedPriority.toUpperCase()}
                        </button>
                    </div>
                ` : ''}
            </div>
        ` : ''}
        
        <div class="task-item-meta">
            <span class="task-item-due ${isOverdue ? 'overdue' : ''}">
                📅 ${deadlineText}
            </span>
            <span class="task-item-status">${statusBadge}</span>
        </div>
        <div class="task-item-actions">
            ${!isCompleted ? `
                <button class="btn-task-action btn-complete" onclick="completeTask('${task.id}')">
                    ✓ Complete
                </button>
            ` : `
                <span class="completed-info">
                    Completed ${formatCompletedDate(task.completedAt)}
                </span>
            `}
            <button class="btn-task-action btn-delete" onclick="deleteTask('${task.id}')">
                🗑️ Delete
            </button>
        </div>
    `;
    
    return taskItem;
}

/**
 * Get category icon
 * @param {string} category 
 * @returns {string}
 */
function getCategoryIcon(category) {
    const icons = {
        'work': '💼',
        'personal': '👤',
        'shopping': '🛒',
        'health': '🏥',
        'finance': '💰',
        'education': '📚',
        'home': '🏠',
        'other': '📌'
    };
    return icons[category] || '📌';
}

/**
 * Format completed date
 * @param {string} dateString 
 * @returns {string}
 */
function formatCompletedDate(dateString) {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);
    
    if (diffMins < 1) {
        return 'just now';
    } else if (diffMins < 60) {
        return diffMins + ' min' + (diffMins !== 1 ? 's' : '') + ' ago';
    } else if (diffHours < 24) {
        return diffHours + ' hour' + (diffHours !== 1 ? 's' : '') + ' ago';
    } else if (diffDays < 7) {
        return diffDays + ' day' + (diffDays !== 1 ? 's' : '') + ' ago';
    } else {
        return 'on ' + date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    }
}

/**
 * Get status badge HTML
 * @param {string} status 
 * @returns {string}
 */
function getStatusBadge(status) {
    const badges = {
        'not_started': '<span class="status-badge status-not-started">Not Started</span>',
        'in_progress': '<span class="status-badge status-in-progress">In Progress</span>',
        'completed': '<span class="status-badge status-completed">Completed</span>'
    };
    return badges[status] || '';
}

/**
 * Format date for display
 * @param {string} dateString 
 * @returns {string}
 */
function formatDate(dateString) {
    const date = new Date(dateString);
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    // Reset time for comparison
    date.setHours(0, 0, 0, 0);
    today.setHours(0, 0, 0, 0);
    tomorrow.setHours(0, 0, 0, 0);
    
    if (date.getTime() === today.getTime()) {
        return 'Today';
    } else if (date.getTime() === tomorrow.getTime()) {
        return 'Tomorrow';
    } else {
        return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    }
}

/**
 * Escape HTML to prevent XSS
 * @param {string} text 
 * @returns {string}
 */
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

/**
 * Complete a task
 * @param {string} taskId 
 */
function completeTask(taskId) {
    // Find task
    const taskIndex = AppState.tasks.findIndex(t => t.id === taskId);
    
    if (taskIndex === -1) {
        alert('Task not found');
        return;
    }
    
    // Get the task element for animation
    const taskElement = document.querySelector(`[data-task-id="${taskId}"]`);
    
    // Add completion animation
    if (taskElement) {
        taskElement.style.transition = 'all 0.3s ease';
        taskElement.style.opacity = '0.5';
        taskElement.style.transform = 'scale(0.95)';
    }
    
    // Update task status after short delay for animation
    setTimeout(() => {
        // Update task status
        AppState.tasks[taskIndex].status = 'completed';
        AppState.tasks[taskIndex].completedAt = new Date().toISOString();
        AppState.tasks[taskIndex].updatedAt = new Date().toISOString();
        
        // Save to localStorage
        try {
            AppState.saveTasks();
            
            // Reload dashboard to move task to completed section
            loadDashboard();
            
            // Show success message
            showToast('🎉 Task completed successfully!', 'success');
        } catch (error) {
            alert('Failed to update task. Please try again.');
            console.error('Storage error:', error);
            
            // Restore visual state on error
            if (taskElement) {
                taskElement.style.opacity = '1';
                taskElement.style.transform = 'scale(1)';
            }
        }
    }, 300);
}

/**
 * Delete a task
 * @param {string} taskId 
 */
function deleteTask(taskId) {
    // Confirm deletion
    if (!confirm('Are you sure you want to delete this task? This action cannot be undone.')) {
        return;
    }
    
    // Get the task element for animation
    const taskElement = document.querySelector(`[data-task-id="${taskId}"]`);
    
    // Add deletion animation
    if (taskElement) {
        taskElement.style.transition = 'all 0.3s ease';
        taskElement.style.opacity = '0';
        taskElement.style.transform = 'translateX(-20px)';
    }
    
    // Delete after animation
    setTimeout(() => {
        // Find and remove task
        const taskIndex = AppState.tasks.findIndex(t => t.id === taskId);
        
        if (taskIndex === -1) {
            alert('Task not found');
            return;
        }
        
        // Remove task from array
        AppState.tasks.splice(taskIndex, 1);
        
        // Save to localStorage
        try {
            AppState.saveTasks();
            
            // Reload dashboard
            loadDashboard();
            
            // Show success message
            showToast('🗑️ Task deleted successfully!', 'success');
        } catch (error) {
            alert('Failed to delete task. Please try again.');
            console.error('Storage error:', error);
            
            // Restore visual state on error
            if (taskElement) {
                taskElement.style.opacity = '1';
                taskElement.style.transform = 'translateX(0)';
            }
        }
    }, 300);
}

/**
 * Update productivity summary panel
 * @param {Array} tasks 
 */
function updateProductivitySummary(tasks) {
    const completedTasks = tasks.filter(t => t.status === 'completed');
    const totalTasks = tasks.length;
    
    // Today's progress
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayCompleted = completedTasks.filter(t => {
        const completedDate = new Date(t.completedAt);
        completedDate.setHours(0, 0, 0, 0);
        return completedDate.getTime() === today.getTime();
    }).length;
    document.getElementById('todayProgress').textContent = todayCompleted + ' task' + (todayCompleted !== 1 ? 's' : '');
    
    // This week's progress
    const weekStart = new Date(today);
    weekStart.setDate(today.getDate() - today.getDay());
    const weekCompleted = completedTasks.filter(t => {
        return new Date(t.completedAt) >= weekStart;
    }).length;
    document.getElementById('weekProgress').textContent = weekCompleted + ' task' + (weekCompleted !== 1 ? 's' : '');
    
    // Completion rate
    const completionRate = totalTasks > 0 ? Math.round((completedTasks.length / totalTasks) * 100) : 0;
    document.getElementById('completionRate').textContent = completionRate + '%';
    
    // Average completion time
    if (completedTasks.length > 0) {
        const totalTime = completedTasks.reduce((sum, task) => {
            const created = new Date(task.createdAt);
            const completed = new Date(task.completedAt);
            const hours = (completed - created) / (1000 * 60 * 60);
            return sum + hours;
        }, 0);
        const avgHours = Math.round(totalTime / completedTasks.length);
        const avgDays = Math.floor(avgHours / 24);
        const remainingHours = avgHours % 24;
        
        let avgText = '';
        if (avgDays > 0) {
            avgText = avgDays + 'd ' + remainingHours + 'h';
        } else {
            avgText = avgHours + ' hours';
        }
        document.getElementById('avgCompletionTime').textContent = avgText;
    } else {
        document.getElementById('avgCompletionTime').textContent = '-';
    }
    
    // Priority distribution
    const highPriority = tasks.filter(t => t.priority === 'high').length;
    const mediumPriority = tasks.filter(t => t.priority === 'medium').length;
    const lowPriority = tasks.filter(t => t.priority === 'low').length;
    
    const highPercent = totalTasks > 0 ? (highPriority / totalTasks) * 100 : 0;
    const mediumPercent = totalTasks > 0 ? (mediumPriority / totalTasks) * 100 : 0;
    const lowPercent = totalTasks > 0 ? (lowPriority / totalTasks) * 100 : 0;
    
    document.getElementById('highPriorityBar').style.width = highPercent + '%';
    document.getElementById('mediumPriorityBar').style.width = mediumPercent + '%';
    document.getElementById('lowPriorityBar').style.width = lowPercent + '%';
    
    document.getElementById('highPriorityCount').textContent = highPriority;
    document.getElementById('mediumPriorityCount').textContent = mediumPriority;
    document.getElementById('lowPriorityCount').textContent = lowPriority;
}

/**
 * Show toast notification
 * @param {string} message 
 * @param {string} type 
 */
function showToast(message, type = 'info') {
    // Simple toast implementation
    // In a production app, you'd want a more sophisticated toast system
    const toast = document.createElement('div');
    toast.className = 'toast toast-' + type;
    toast.textContent = message;
    toast.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 1rem 1.5rem;
        background-color: ${type === 'success' ? '#28a745' : '#dc3545'};
        color: white;
        border-radius: 0.5rem;
        box-shadow: 0 4px 12px rgba(0,0,0,0.2);
        z-index: 10000;
        animation: slideIn 0.3s ease;
    `;
    
    document.body.appendChild(toast);
    
    setTimeout(() => {
        toast.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => {
            document.body.removeChild(toast);
        }, 300);
    }, 3000);
}

/**
 * Handle AI suggestions generation
 */
function handleGenerateSuggestions() {
    const container = document.getElementById('suggestionsContainer');
    
    if (AppState.tasks.length < 5) {
        container.innerHTML = '<p class="empty-state">You need at least 5 tasks to generate AI suggestions.</p>';
        return;
    }
    
    // Placeholder for AI suggestions
    container.innerHTML = '<p>AI suggestion generation will be implemented in the next phase.</p>';
}

/**
 * Load analytics data
 */
function loadAnalytics() {
    const userTasks = AppState.tasks.filter(task => task.userId === AppState.currentUser.userId);
    
    // Calculate statistics
    const totalTasks = userTasks.length;
    const notStarted = userTasks.filter(t => t.status === 'not_started').length;
    const inProgress = userTasks.filter(t => t.status === 'in_progress').length;
    const completed = userTasks.filter(t => t.status === 'completed').length;
    const completionRate = totalTasks > 0 ? ((completed / totalTasks) * 100).toFixed(1) : 0;
    
    // Update UI
    document.getElementById('totalTasks').textContent = totalTasks;
    document.getElementById('notStartedCount').textContent = notStarted;
    document.getElementById('inProgressCount').textContent = inProgress;
    document.getElementById('completedCount').textContent = completed;
    document.getElementById('completionRate').textContent = completionRate + '%';
}

// ===================================
// Analytics Page Functions
// ===================================

/**
 * Load complete analytics page
 */
function loadAnalyticsPage() {
    const userTasks = AppState.tasks.filter(task => task.userId === AppState.currentUser.userId);
    
    // Load key metrics
    loadKeyMetrics(userTasks);
    
    // Load progress visualization
    loadProgressVisualization(userTasks);
    
    // Load priority distribution
    loadPriorityDistribution(userTasks);
    
    // Load additional insights
    loadAdditionalInsights(userTasks);
}

/**
 * Load key metrics cards
 * @param {Array} tasks 
 */
function loadKeyMetrics(tasks) {
    const totalTasks = tasks.length;
    const completedTasks = tasks.filter(t => t.status === 'completed').length;
    const pendingTasks = tasks.filter(t => t.status !== 'completed').length;
    const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
    
    // Update metric cards with animation
    animateValue('analyticsTotal', 0, totalTasks, 1000);
    animateValue('analyticsCompleted', 0, completedTasks, 1000);
    animateValue('analyticsPending', 0, pendingTasks, 1000);
    animateValue('analyticsRate', 0, completionRate, 1000, '%');
}

/**
 * Load progress visualization bars
 * @param {Array} tasks 
 */
function loadProgressVisualization(tasks) {
    const totalTasks = tasks.length;
    
    if (totalTasks === 0) {
        // Show empty state
        document.getElementById('completedPercentage').textContent = '0%';
        document.getElementById('inProgressPercentage').textContent = '0%';
        document.getElementById('notStartedPercentage').textContent = '0%';
        return;
    }
    
    const completed = tasks.filter(t => t.status === 'completed').length;
    const inProgress = tasks.filter(t => t.status === 'in_progress').length;
    const notStarted = tasks.filter(t => t.status === 'not_started').length;
    
    const completedPercent = Math.round((completed / totalTasks) * 100);
    const inProgressPercent = Math.round((inProgress / totalTasks) * 100);
    const notStartedPercent = Math.round((notStarted / totalTasks) * 100);
    
    // Update percentages
    document.getElementById('completedPercentage').textContent = completedPercent + '%';
    document.getElementById('inProgressPercentage').textContent = inProgressPercent + '%';
    document.getElementById('notStartedPercentage').textContent = notStartedPercent + '%';
    
    // Update counts
    document.getElementById('completedCount').textContent = completed + ' task' + (completed !== 1 ? 's' : '');
    document.getElementById('inProgressCount').textContent = inProgress + ' task' + (inProgress !== 1 ? 's' : '');
    document.getElementById('notStartedCount').textContent = notStarted + ' task' + (notStarted !== 1 ? 's' : '');
    
    // Animate progress bars
    setTimeout(() => {
        document.getElementById('completedBar').style.width = completedPercent + '%';
        document.getElementById('inProgressBar').style.width = inProgressPercent + '%';
        document.getElementById('notStartedBar').style.width = notStartedPercent + '%';
    }, 100);
}

/**
 * Load priority distribution
 * @param {Array} tasks 
 */
function loadPriorityDistribution(tasks) {
    const totalTasks = tasks.length;
    
    if (totalTasks === 0) {
        document.getElementById('highPriorityAnalytics').textContent = '0';
        document.getElementById('mediumPriorityAnalytics').textContent = '0';
        document.getElementById('lowPriorityAnalytics').textContent = '0';
        return;
    }
    
    const highPriority = tasks.filter(t => t.priority === 'high').length;
    const mediumPriority = tasks.filter(t => t.priority === 'medium').length;
    const lowPriority = tasks.filter(t => t.priority === 'low').length;
    
    const highPercent = Math.round((highPriority / totalTasks) * 100);
    const mediumPercent = Math.round((mediumPriority / totalTasks) * 100);
    const lowPercent = Math.round((lowPriority / totalTasks) * 100);
    
    // Update counts
    document.getElementById('highPriorityAnalytics').textContent = highPriority;
    document.getElementById('mediumPriorityAnalytics').textContent = mediumPriority;
    document.getElementById('lowPriorityAnalytics').textContent = lowPriority;
    
    // Animate progress bars
    setTimeout(() => {
        document.getElementById('highPriorityAnalyticsBar').style.width = highPercent + '%';
        document.getElementById('mediumPriorityAnalyticsBar').style.width = mediumPercent + '%';
        document.getElementById('lowPriorityAnalyticsBar').style.width = lowPercent + '%';
    }, 100);
}

/**
 * Load additional insights
 * @param {Array} tasks 
 */
function loadAdditionalInsights(tasks) {
    const completedTasks = tasks.filter(t => t.status === 'completed');
    
    // Today's activity
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayCompleted = completedTasks.filter(t => {
        const completedDate = new Date(t.completedAt);
        completedDate.setHours(0, 0, 0, 0);
        return completedDate.getTime() === today.getTime();
    }).length;
    document.getElementById('todayActivity').textContent = todayCompleted;
    
    // This week's activity
    const weekStart = new Date(today);
    weekStart.setDate(today.getDate() - today.getDay());
    const weekCompleted = completedTasks.filter(t => {
        return new Date(t.completedAt) >= weekStart;
    }).length;
    document.getElementById('weekActivity').textContent = weekCompleted;
    
    // Average completion time
    if (completedTasks.length > 0) {
        const totalTime = completedTasks.reduce((sum, task) => {
            const created = new Date(task.createdAt);
            const completed = new Date(task.completedAt);
            const hours = (completed - created) / (1000 * 60 * 60);
            return sum + hours;
        }, 0);
        const avgHours = Math.round(totalTime / completedTasks.length);
        const avgDays = Math.floor(avgHours / 24);
        const remainingHours = avgHours % 24;
        
        let avgText = '';
        if (avgDays > 0) {
            avgText = avgDays + 'd ' + remainingHours + 'h';
        } else {
            avgText = avgHours + 'h';
        }
        document.getElementById('avgTime').textContent = avgText;
    } else {
        document.getElementById('avgTime').textContent = '-';
    }
    
    // Overdue tasks
    const now = new Date();
    const overdueTasks = tasks.filter(t => {
        if (t.status === 'completed' || !t.dueDate) return false;
        return new Date(t.dueDate) < now;
    }).length;
    document.getElementById('overdueTasks').textContent = overdueTasks;
}

/**
 * Animate a number value
 * @param {string} elementId 
 * @param {number} start 
 * @param {number} end 
 * @param {number} duration 
 * @param {string} suffix 
 */
function animateValue(elementId, start, end, duration, suffix = '') {
    const element = document.getElementById(elementId);
    if (!element) return;
    
    const range = end - start;
    const increment = range / (duration / 16); // 60fps
    let current = start;
    
    const timer = setInterval(() => {
        current += increment;
        if ((increment > 0 && current >= end) || (increment < 0 && current <= end)) {
            current = end;
            clearInterval(timer);
        }
        element.textContent = Math.round(current) + suffix;
    }, 16);
}

// ===================================
// Initialize on Page Load
// ===================================
document.addEventListener('DOMContentLoaded', initializePage);
