// Состояние приложения (State)
let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
let currentFilter = 'all';

// DOM Элементы
const tasksList = document.getElementById('tasksList');
const taskForm = document.getElementById('taskForm');
const modalOverlay = document.getElementById('modalOverlay');
const openModalBtn = document.getElementById('openModalBtn');
const closeModalBtn = document.getElementById('closeModalBtn');
const filterBtns = document.querySelectorAll('.filter-btn');

// Элементы статистики
const totalTasksEl = document.getElementById('totalTasks');
const activeTasksEl = document.getElementById('activeTasks');
const completedTasksEl = document.getElementById('completedTasks');

// Установка текущей даты в Header
document.getElementById('currentDate').innerText = new Date().toLocaleDateString('ru-RU', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
});

// Функции управления модальным окном
function toggleModal() {
    modalOverlay.classList.toggle('active');
    if(!modalOverlay.classList.contains('active')) {
        taskForm.reset();
    }
}

// Рендеринг списка задач и обновление счетчиков
function renderApp() {
    tasksList.innerHTML = '';
    
    // Фильтрация
    const filteredTasks = tasks.filter(task => {
        if (currentFilter === 'active') return !task.completed;
        if (currentFilter === 'completed') return task.completed;
        return true;
    });

    // Отрисовка элементов
    filteredTasks.forEach(task => {
        const li = document.createElement('li');
        li.className = `task-item ${task.completed ? 'completed' : ''}`;
        li.innerHTML = `
            <div class="task-info">
                <h4 class="task-title">${task.title}</h4>
                <p>${task.desc || 'Нет описания'}</p>
            </div>
            <div class="task-actions">
                <button class="action-btn complete-btn" onclick="toggleTaskStatus(${task.id})">
                    ${task.completed ? '↩️' : '✅'}
                </button>
                <button class="action-btn delete-btn" onclick="deleteTask(${task.id})">🗑️</button>
            </div>
        `;
        tasksList.appendChild(li);
    });

    // Обновление статистики
    const total = tasks.length;
    const completed = tasks.filter(t => t.completed).length;
    
    totalTasksEl.innerText = total;
    activeTasksEl.innerText = total - completed;
    completedTasksEl.innerText = completed;

    // Сохранение в LocalStorage
    localStorage.setItem('tasks', JSON.stringify(tasks));
}

// Добавление новой задачи
taskForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const newTask = {
        id: Date.now(),
        title: document.getElementById('taskTitle').value,
        desc: document.getElementById('taskDesc').value,
        completed: false
    };

    tasks.push(newTask);
    toggleModal();
    renderApp();
});

// Изменение статуса задачи
window.toggleTaskStatus = function(id) {
    tasks = tasks.map(task => task.id === id ? { ...task, completed: !task.completed } : task);
    renderApp();
};

// Удаление задачи
window.deleteTask = function(id) {
    tasks = tasks.filter(task => task.id !== id);
    renderApp();
};

// Обработка кликов по фильтрам
filterBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
        filterBtns.forEach(b => b.classList.remove('active'));
        e.target.classList.add('active');
        currentFilter = e.target.dataset.filter;
        renderApp();
    });
});

// Слушатели событий для модалки
openModalBtn.addEventListener('click', toggleModal);
closeModalBtn.addEventListener('click', toggleModal);
modalOverlay.addEventListener('click', (e) => {
    if(e.target === modalOverlay) toggleModal();
});

// Инициализация приложения при загрузке
renderApp();