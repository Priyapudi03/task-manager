let tasks = JSON.parse(localStorage.getItem('tasks_v3')) || [];

const quotes = [
    { text: "It always seems impossible until it's done.", author: "Nelson Mandela" },
    { text: "Your limit is only your imagination.", author: "Anonymous" },
    { text: "Focus on being productive instead of busy.", author: "Tim Ferriss" }
];

// Elements
const taskForm = document.getElementById('task-form');
const taskModal = document.getElementById('task-modal');
const dateFilter = document.getElementById('date-filter');

// Load
window.onload = () => {
    const today = new Date().toISOString().split('T')[0];

    dateFilter.value = today;
    document.getElementById('task-date').value = today;
    document.getElementById('nav-date').innerText = new Date().toDateString();

    render();
    setQuote();
    setInterval(checkReminders, 60000);
};

// Modal
document.getElementById('open-modal-btn').onclick = () => {
    taskModal.style.display = "block";
};

document.querySelector('.close-btn').onclick = () => {
    taskModal.style.display = "none";
};

// Task Submit
taskForm.onsubmit = (e) => {
    e.preventDefault();

    const newTask = {
        id: Date.now(),
        title: document.getElementById('task-title').value,
        priority: document.getElementById('task-priority').value,
        repeat: document.getElementById('task-repeat').value,
        date: document.getElementById('task-date').value,
        time: document.getElementById('task-time').value,
        completed: false
    };

    tasks.push(newTask);
    save();

    taskForm.reset();
    taskModal.style.display = "none";
};

// Save
function save() {
    localStorage.setItem('tasks_v3', JSON.stringify(tasks));
    render();
}

// Delete
function deleteTask(id) {
    tasks = tasks.filter(t => t.id !== id);
    save();
}

// Toggle
function toggleTask(id) {
    const task = tasks.find(t => t.id === id);
    if (task) task.completed = !task.completed;
    save();
}

// Visibility Logic
function isTaskVisible(task, selectedDateStr) {
    const date = new Date(selectedDateStr);
    const dayName = date.toLocaleDateString('en-US', { weekday: 'long' });

    if (task.repeat === 'daily') return true;
    if (task.repeat === 'weekly' && task.day === dayName) return true;
    if (task.repeat === 'none' && task.date === selectedDateStr) return true;

    return false;
}

// Render
function render() {
    const selectedDate = dateFilter.value;

    const lists = {
        main: document.getElementById('task-list'),
        priority: document.getElementById('priority-list'),
        reminder: document.getElementById('reminder-list'),
        recurring: document.getElementById('recurring-list')
    };

    // Clear
    Object.values(lists).forEach(l => {
        if (l) l.innerHTML = '';
    });

    let done = 0, total = 0;

    tasks.forEach(task => {
        const visible = isTaskVisible(task, selectedDate);

        if (visible) {
            total++;
            if (task.completed) done++;

            lists.main.appendChild(createCard(task));

            if (!task.completed && lists.reminder) {
                const rem = document.createElement('div');
                rem.className = "reminder-item";
                rem.innerHTML = `<small>${task.time}</small> - ${task.title}`;
                lists.reminder.appendChild(rem);
            }
        }

        if (task.priority === 'High' && !task.completed && lists.priority) {
            lists.priority.appendChild(createCard(task));
        }

        if (task.repeat !== 'none' && lists.recurring) {
            lists.recurring.appendChild(createCard(task));
        }
    });

    updateProgress(done, total);
}

// 🔥 UPDATED CARD DESIGN (IMPORTANT)
function createCard(task) {
    const div = document.createElement('div');

    div.className = `task-card ${task.priority.toLowerCase()} ${task.completed ? 'completed' : ''}`;

    div.innerHTML = `
        <div class="task-left">
            <input type="checkbox" ${task.completed ? 'checked' : ''} 
                onclick="toggleTask(${task.id})">
        </div>

        <div class="task-info">
            <span class="task-title">${task.title}</span>

            <div class="task-meta">
                <span>⏰ ${task.time}</span>
                <span> • ${task.repeat === 'none' ? task.date : task.repeat}</span>
            </div>
        </div>

        <div class="task-actions">
            <button class="delete-btn" onclick="deleteTask(${task.id})">
                🗑
            </button>
        </div>
    `;

    return div;
}

// Progress
function updateProgress(done, total) {
    const p = total === 0 ? 0 : Math.round((done / total) * 100);

    document.getElementById('progress-fill').style.width = p + '%';
    document.getElementById('percent-text').innerText = p + '%';
}

// Quotes
function setQuote() {
    const q = quotes[Math.floor(Math.random() * quotes.length)];

    document.getElementById('quote-display').innerText = `"${q.text}"`;
    document.getElementById('quote-author').innerText = `- ${q.author}`;
}

// Reminder
function checkReminders() {
    const now = new Date();

    const time =
        now.getHours().toString().padStart(2, '0') +
        ":" +
        now.getMinutes().toString().padStart(2, '0');

    tasks.forEach(t => {
        if (!t.completed &&
            t.time === time &&
            isTaskVisible(t, now.toISOString().split('T')[0])) {

            alert(`⏰ REMINDER: ${t.title}`);
        }
    });
}

// Dark Mode
document.getElementById('dark-mode-toggle').onclick = () => {
    document.body.classList.toggle('dark-mode');
};

// Date Filter
dateFilter.onchange = render;