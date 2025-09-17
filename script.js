class TodoApp {
    constructor() {
        this.tasks = this.loadTasks();
        this.currentFilter = 'all';
        this.initializeElements();
        this.bindEvents();
        this.render();
    }

    initializeElements() {
        this.taskInput = document.getElementById('taskInput');
        this.addBtn = document.getElementById('addBtn');
        this.taskList = document.getElementById('taskList');
        this.emptyState = document.getElementById('emptyState');
        this.totalTasks = document.getElementById('totalTasks');
        this.completedTasks = document.getElementById('completedTasks');
        this.pendingTasks = document.getElementById('pendingTasks');
        this.filterBtns = document.querySelectorAll('.filter-btn');
    }

    bindEvents() {
        this.addBtn.addEventListener('click', () => this.addTask());
        this.taskInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.addTask();
            }
        });

        this.filterBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.setFilter(e.target.dataset.filter);
            });
        });

        this.taskInput.addEventListener('input', () => {
            this.updateAddButtonState();
        });
    }

    addTask() {
        const text = this.taskInput.value.trim();
        if (!text) return;

        const task = {
            id: Date.now().toString(),
            text: text,
            completed: false,
            createdAt: new Date().toISOString()
        };

        this.tasks.unshift(task);
        this.taskInput.value = '';
        this.updateAddButtonState();
        this.saveTasks();
        this.render();
        this.animateTaskAdd();
    }

    toggleTask(taskId) {
        const task = this.tasks.find(t => t.id === taskId);
        if (task) {
            task.completed = !task.completed;
            task.completedAt = task.completed ? new Date().toISOString() : null;
            this.saveTasks();
            this.render();
        }
    }

    deleteTask(taskId) {
        const taskElement = document.querySelector(`[data-task-id="${taskId}"]`);
        if (taskElement) {
            taskElement.style.animation = 'slideOut 0.3s ease';
            setTimeout(() => {
                this.tasks = this.tasks.filter(t => t.id !== taskId);
                this.saveTasks();
                this.render();
            }, 300);
        }
    }

    setFilter(filter) {
        this.currentFilter = filter;
        this.filterBtns.forEach(btn => {
            btn.classList.toggle('active', btn.dataset.filter === filter);
        });
        this.render();
    }

    getFilteredTasks() {
        switch (this.currentFilter) {
            case 'completed':
                return this.tasks.filter(task => task.completed);
            case 'pending':
                return this.tasks.filter(task => !task.completed);
            default:
                return this.tasks;
        }
    }

    updateStats() {
        const total = this.tasks.length;
        const completed = this.tasks.filter(task => task.completed).length;
        const pending = total - completed;

        this.animateNumber(this.totalTasks, total);
        this.animateNumber(this.completedTasks, completed);
        this.animateNumber(this.pendingTasks, pending);
    }

    animateNumber(element, targetNumber) {
        const currentNumber = parseInt(element.textContent) || 0;
        const increment = targetNumber > currentNumber ? 1 : -1;
        const step = () => {
            const current = parseInt(element.textContent) || 0;
            if (current !== targetNumber) {
                element.textContent = current + increment;
                requestAnimationFrame(step);
            }
        };
        step();
    }

    updateAddButtonState() {
        const hasText = this.taskInput.value.trim().length > 0;
        this.addBtn.style.opacity = hasText ? '1' : '0.7';
        this.addBtn.style.transform = hasText ? 'scale(1)' : 'scale(0.95)';
    }

    animateTaskAdd() {
        const firstTask = this.taskList.querySelector('.task-item');
        if (firstTask) {
            firstTask.style.animation = 'none';
            firstTask.offsetHeight;
            firstTask.style.animation = 'slideIn 0.3s ease';
        }
    }

    render() {
        const filteredTasks = this.getFilteredTasks();
        
        this.taskList.innerHTML = '';
        
        if (filteredTasks.length === 0) {
            this.emptyState.classList.remove('hidden');
            this.updateEmptyStateMessage();
        } else {
            this.emptyState.classList.add('hidden');
            filteredTasks.forEach(task => {
                this.taskList.appendChild(this.createTaskElement(task));
            });
        }
        
        this.updateStats();
    }

    updateEmptyStateMessage() {
        const icon = this.emptyState.querySelector('i');
        const title = this.emptyState.querySelector('h3');
        const description = this.emptyState.querySelector('p');

        switch (this.currentFilter) {
            case 'completed':
                icon.className = 'fas fa-check-circle';
                title.textContent = '暂无已完成任务';
                description.textContent = '完成一些任务后会显示在这里';
                break;
            case 'pending':
                icon.className = 'fas fa-clock';
                title.textContent = '暂无待完成任务';
                description.textContent = '太棒了！所有任务都已完成';
                break;
            default:
                icon.className = 'fas fa-clipboard-list';
                title.textContent = '暂无待办事项';
                description.textContent = '添加一个新的任务开始吧！';
        }
    }

    createTaskElement(task) {
        const li = document.createElement('li');
        li.className = `task-item ${task.completed ? 'completed' : ''}`;
        li.setAttribute('data-task-id', task.id);
        
        li.innerHTML = `
            <div class="task-checkbox ${task.completed ? 'checked' : ''}" onclick="app.toggleTask('${task.id}')">
                ${task.completed ? '<i class="fas fa-check"></i>' : ''}
            </div>
            <span class="task-text">${this.escapeHtml(task.text)}</span>
            <div class="task-actions">
                <button class="delete-btn" onclick="app.deleteTask('${task.id}')" title="删除任务">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        `;
        
        return li;
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    saveTasks() {
        try {
            localStorage.setItem('todoApp_tasks', JSON.stringify(this.tasks));
        } catch (error) {
            console.error('Failed to save tasks to localStorage:', error);
            this.showNotification('保存失败，请检查浏览器存储权限', 'error');
        }
    }

    loadTasks() {
        try {
            const stored = localStorage.getItem('todoApp_tasks');
            return stored ? JSON.parse(stored) : [];
        } catch (error) {
            console.error('Failed to load tasks from localStorage:', error);
            this.showNotification('加载数据失败，使用默认设置', 'warning');
            return [];
        }
    }

    showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 1rem 1.5rem;
            background: ${type === 'error' ? 'var(--danger-color)' : type === 'warning' ? 'var(--warning-color)' : 'var(--primary-color)'};
            color: white;
            border-radius: var(--border-radius);
            box-shadow: var(--shadow-lg);
            z-index: 1000;
            animation: slideIn 0.3s ease;
            max-width: 300px;
            word-wrap: break-word;
        `;
        notification.textContent = message;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.style.animation = 'slideOut 0.3s ease';
            setTimeout(() => {
                document.body.removeChild(notification);
            }, 300);
        }, 3000);
    }

    exportTasks() {
        const data = {
            tasks: this.tasks,
            exportDate: new Date().toISOString(),
            version: '1.0'
        };
        
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `todos_${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
        this.showNotification('任务已导出成功', 'success');
    }

    importTasks(file) {
        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const data = JSON.parse(e.target.result);
                if (data.tasks && Array.isArray(data.tasks)) {
                    this.tasks = data.tasks;
                    this.saveTasks();
                    this.render();
                    this.showNotification('任务导入成功', 'success');
                } else {
                    throw new Error('Invalid file format');
                }
            } catch (error) {
                console.error('Import failed:', error);
                this.showNotification('导入失败，文件格式不正确', 'error');
            }
        };
        reader.readAsText(file);
    }
}

const app = new TodoApp();

const style = document.createElement('style');
style.textContent = `
    @keyframes slideOut {
        from {
            opacity: 1;
            transform: translateX(0);
        }
        to {
            opacity: 0;
            transform: translateX(100%);
        }
    }
    
    .notification {
        font-family: inherit;
        font-size: 0.875rem;
        font-weight: 500;
    }
`;
document.head.appendChild(style);

document.addEventListener('DOMContentLoaded', () => {
    const taskInput = document.getElementById('taskInput');
    if (taskInput) {
        taskInput.focus();
    }
});

document.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey) {
        switch (e.key) {
            case 'e':
                e.preventDefault();
                app.exportTasks();
                break;
            case 'n':
                e.preventDefault();
                document.getElementById('taskInput').focus();
                break;
        }
    }
});

window.addEventListener('beforeunload', () => {
    app.saveTasks();
});