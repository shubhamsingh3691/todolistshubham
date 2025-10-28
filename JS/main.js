// Selectors

const toDoInput = document.querySelector('.todo-input');
const toDoBtn = document.querySelector('.todo-btn');
const toDoList = document.querySelector('.todo-list');
const standardTheme = document.querySelector('.standard-theme');
const lightTheme = document.querySelector('.light-theme');
const darkerTheme = document.querySelector('.darker-theme');

// Event Listeners

toDoBtn.addEventListener('click', addToDo);
toDoList.addEventListener('click', deletecheck);
document.addEventListener("DOMContentLoaded", getTodos);
standardTheme.addEventListener('click', () => changeTheme('standard'));
lightTheme.addEventListener('click', () => changeTheme('light'));
darkerTheme.addEventListener('click', () => changeTheme('darker'));

// Check if one theme has been set previously and apply it (or std theme if not found):
let savedTheme = localStorage.getItem('savedTheme');
savedTheme === null ?
    changeTheme('standard')
    : changeTheme(localStorage.getItem('savedTheme'));

// Functions;
function addToDo(event) {
    // Prevents form from submitting / Prevents form from relaoding;
    event.preventDefault();

    if (toDoInput.value === '') {
        alert("You must write something!");
        return;
    }

    // Create task object with category
    const task = {
        text: toDoInput.value.trim(),
        category: 'ongoing',
        id: Date.now() // Unique ID for each task
    };

    // Adding to local storage;
    savelocal(task);

    // Create and append todo item
    createTodoElement(task, toDoList);

    // CLearing the input;
    toDoInput.value = '';
}

// Create a todo element
function createTodoElement(task, container) {
    // toDo DIV;
    const toDoDiv = document.createElement("div");
    toDoDiv.classList.add('todo', `${savedTheme}-todo`);
    toDoDiv.setAttribute('data-task-id', task.id);

    // Create LI
    const newToDo = document.createElement('li');
    newToDo.innerText = task.text;
        newToDo.classList.add('todo-item');
        toDoDiv.appendChild(newToDo);

    // Status/category change button (for On-Hold)
    const statusBtn = document.createElement('button');
    statusBtn.innerHTML = '<i class="fas fa-pause"></i>';
    statusBtn.title = 'Move to On-Hold';
    statusBtn.classList.add('status-btn', `${savedTheme}-button`);
    toDoDiv.appendChild(statusBtn);

    // edit btn;
    const editBtn = document.createElement('button');
    editBtn.innerHTML = '<i class="fas fa-edit"></i>';
    editBtn.classList.add('edit-btn', `${savedTheme}-button`);
    toDoDiv.appendChild(editBtn);
    
    // check btn (moves to Completed);
        const checked = document.createElement('button');
        checked.innerHTML = '<i class="fas fa-check"></i>';
    checked.title = 'Mark as Completed';
        checked.classList.add('check-btn', `${savedTheme}-button`);
        toDoDiv.appendChild(checked);
    
    // delete btn (permanently removes task);
        const deleted = document.createElement('button');
    deleted.innerHTML = '<i class="fas fa-trash-alt"></i>';
    deleted.title = 'Delete Task';
        deleted.classList.add('delete-btn', `${savedTheme}-button`);
        toDoDiv.appendChild(deleted);

        // Append to list;
    container.appendChild(toDoDiv);
}

// Create a history item element
function createHistoryItem(task) {
    const historyItem = document.createElement('li');
    historyItem.classList.add('history-item');
    historyItem.setAttribute('data-task-id', task.id);

    const itemText = document.createElement('span');
    itemText.classList.add('history-item-text');
    itemText.innerText = task.text;
    historyItem.appendChild(itemText);

    const itemActions = document.createElement('div');
    itemActions.classList.add('history-item-actions');

    // Add buttons to change category
    const categories = ['ongoing', 'completed', 'onhold'];
    categories.forEach(cat => {
        if (cat !== task.category) {
            const catBtn = document.createElement('button');
            catBtn.innerText = cat === 'ongoing' ? 'On-Going' : 
                              cat === 'completed' ? 'Complete' :
                              'On-Hold';
            catBtn.classList.add('category-btn', `${savedTheme}-button`);
            catBtn.setAttribute('data-category', cat);
            itemActions.appendChild(catBtn);
        }
    });

    // Permanent delete from history button
    const deleteBtn = document.createElement('button');
    deleteBtn.innerHTML = '<i class="fas fa-trash-alt"></i>';
    deleteBtn.classList.add('permanent-delete-history-btn', `${savedTheme}-button`);
    deleteBtn.title = 'Permanently Delete';
    itemActions.appendChild(deleteBtn);

    historyItem.appendChild(itemActions);
    return historyItem;
}

function deletecheck(event){
    const item = event.target;

    // delete (permanently remove from site)
    if(item.classList[0] === 'delete-btn')
    {
        const todoDiv = item.closest('.todo');
        if (!todoDiv) return;
        
        const taskId = parseInt(todoDiv.getAttribute('data-task-id'));
        
        // Confirm before deletion
        if (confirm('Are you sure you want to delete this task? This action cannot be undone.')) {
            removeTaskPermanently(taskId);
            
            // animation
            todoDiv.classList.add("fall");
            todoDiv.addEventListener('transitionend', function(){
                todoDiv.remove();
            })
        }
    }

    // check (move to Completed)
    if(item.classList[0] === 'check-btn')
    {
        const todoDiv = item.closest('.todo');
        if (!todoDiv) return;
        
        const taskId = parseInt(todoDiv.getAttribute('data-task-id'));
        moveTaskToCategory(taskId, 'completed');
        
        // animation
        todoDiv.classList.add("fall");
        todoDiv.addEventListener('transitionend', function(){
            todoDiv.remove();
            displayHistory();
        })
    }

    // status (move to On-Hold)
    if(item.classList[0] === 'status-btn')
    {
        const todoDiv = item.closest('.todo');
        if (!todoDiv) return;
        
        const taskId = parseInt(todoDiv.getAttribute('data-task-id'));
        moveTaskToCategory(taskId, 'onhold');
        
        // animation
        todoDiv.classList.add("fall");
        todoDiv.addEventListener('transitionend', function(){
            todoDiv.remove();
            displayHistory();
        })
    }

    // edit
    if(item.classList[0] === 'edit-btn')
    {
        const todoDiv = item.closest('.todo');
        if (todoDiv) {
            editToDo(todoDiv);
        }
    }
}

// Move task to different category
function moveTaskToCategory(taskId, newCategory) {
    let todos = getTodosFromStorage();
    const taskIndex = todos.findIndex(t => t.id === taskId);
    
    if (taskIndex !== -1) {
        todos[taskIndex].category = newCategory;
        saveTodosToStorage(todos);
    }
}

// Handle history item actions
document.addEventListener('click', function(event) {
    // Check if click is on permanent delete button in history
    if (event.target.closest('.permanent-delete-history-btn')) {
        const historyItem = event.target.closest('.history-item');
        if (!historyItem) return;
        
        const taskId = parseInt(historyItem.getAttribute('data-task-id'));
        if (isNaN(taskId)) return;
        
        if (confirm('Are you sure you want to permanently delete this task? This action cannot be undone.')) {
            removeTaskPermanently(taskId);
            // Remove from UI immediately
            historyItem.style.transition = 'opacity 0.3s';
            historyItem.style.opacity = '0';
            setTimeout(() => {
                historyItem.remove();
                displayHistory(); // Refresh to show any empty category message
            }, 300);
        }
        return;
    }
    
    // Check if click is on category change button in history
    if (event.target.closest('.history-item-actions')) {
        const historyItem = event.target.closest('.history-item');
        if (!historyItem) return;
        
        const taskId = parseInt(historyItem.getAttribute('data-task-id'));
        if (isNaN(taskId)) return;
        
        // Category change button
        if (event.target.hasAttribute('data-category') || event.target.closest('[data-category]')) {
            const categoryBtn = event.target.hasAttribute('data-category') ? 
                event.target : event.target.closest('[data-category]');
            const newCategory = categoryBtn.getAttribute('data-category');
            moveTaskToCategory(taskId, newCategory);
            displayHistory();
            displayMainList();
        }
    }
});

// Saving to local storage:
function savelocal(task){
    let todos = getTodosFromStorage();
    todos.push(task);
    saveTodosToStorage(todos);
}

// Get todos from storage
function getTodosFromStorage() {
    if(localStorage.getItem('todos') === null) {
        return [];
    }
    else {
        // Handle migration from old format (array of strings) to new format (array of objects)
        let stored = JSON.parse(localStorage.getItem('todos'));
        if (stored.length > 0 && typeof stored[0] === 'string') {
            // Migrate old data
            stored = stored.map((text, index) => ({
                text: text,
                category: 'ongoing',
                id: Date.now() + index
            }));
        }
        // Remove any tasks with "dropped" or "deleted" categories (they should be permanently removed)
        const beforeLength = stored.length;
        stored = stored.filter(task => task.category !== 'dropped' && task.category !== 'deleted');
        
        // Save if any tasks were removed
        if (stored.length !== beforeLength) {
            saveTodosToStorage(stored);
        }
        
        return stored;
    }
}

// Save todos to storage
function saveTodosToStorage(todos) {
    localStorage.setItem('todos', JSON.stringify(todos));
}

// Display main list (only ongoing tasks)
function displayMainList() {
    const todos = getTodosFromStorage();
    toDoList.innerHTML = '';
    
    todos.forEach(task => {
        if (task.category === 'ongoing') {
            createTodoElement(task, toDoList);
        }
    });
}

// Display history
function displayHistory() {
    const todos = getTodosFromStorage();
    const categories = ['completed', 'ongoing', 'onhold'];
    
    categories.forEach(category => {
        const historyList = document.querySelector(`.history-list[data-category="${category}"]`);
        if (!historyList) return;
        
        historyList.innerHTML = '';
        const categoryTasks = todos.filter(t => t.category === category);
        
        if (categoryTasks.length === 0) {
            const emptyMsg = document.createElement('li');
            emptyMsg.classList.add('empty-category');
            emptyMsg.innerText = 'No tasks yet';
            historyList.appendChild(emptyMsg);
        } else {
            categoryTasks.forEach(task => {
                const historyItem = createHistoryItem(task);
                historyList.appendChild(historyItem);
            });
        }
    });
}

function getTodos() {
    displayMainList();
    displayHistory();
}

function removeLocalTodos(todo){
    // This function is kept for backwards compatibility but might not be used
    // Keeping for now in case it's called from somewhere
}

// Edit todo function
function editToDo(todoDiv) {
    const todoItem = todoDiv.querySelector('.todo-item');
    
    // Check if already in edit mode
    if (todoItem.classList.contains('editing')) {
        return;
    }

    // Get current text
    const currentText = todoItem.innerText;
    const taskId = parseInt(todoDiv.getAttribute('data-task-id'));
    
    // Create input field
    const editInput = document.createElement('input');
    editInput.type = 'text';
    editInput.value = currentText;
    editInput.classList.add('edit-input');
    
    // Replace todo item with input
    todoItem.classList.add('editing');
    const oldText = todoItem.innerText;
    todoItem.style.display = 'none';
    
    // Insert input before buttons
    todoDiv.insertBefore(editInput, todoDiv.querySelector('.status-btn'));
    editInput.focus();
    editInput.select();

    // Save function
    const saveEdit = () => {
        const newText = editInput.value.trim();
        if (newText === '') {
            alert("Task cannot be empty!");
            editInput.focus();
            return;
        }
        
        // Update the todo item
        todoItem.innerText = newText;
        todoItem.classList.remove('editing');
        todoItem.style.display = '';
        editInput.remove();
        
        // Update local storage
        updateLocalTodos(taskId, newText);
    };

    // Cancel function
    const cancelEdit = () => {
        todoItem.classList.remove('editing');
        todoItem.style.display = '';
        editInput.remove();
    };

    // Handle Enter key to save
    editInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            saveEdit();
        } else if (e.key === 'Escape') {
            cancelEdit();
        }
    });

    // Handle blur (click outside) to save
    editInput.addEventListener('blur', () => {
        saveEdit();
    });
}

// Update local storage function
function updateLocalTodos(taskId, newText) {
    let todos = getTodosFromStorage();
    const taskIndex = todos.findIndex(t => t.id === taskId);
    
    if (taskIndex !== -1) {
        todos[taskIndex].text = newText;
        saveTodosToStorage(todos);
        displayHistory(); // Update history if task is there
    }
}

// Remove task permanently
function removeTaskPermanently(taskId) {
    let todos = getTodosFromStorage();
    todos = todos.filter(t => t.id !== taskId);
    saveTodosToStorage(todos);
    // Immediately update both displays to ensure task is gone
    displayMainList();
    displayHistory();
}

// Change theme function:
function changeTheme(color) {
    localStorage.setItem('savedTheme', color);
    savedTheme = localStorage.getItem('savedTheme');

    document.body.className = color;
    // Change blinking cursor for darker theme:
    color === 'darker' ? 
        document.getElementById('title').classList.add('darker-title')
        : document.getElementById('title').classList.remove('darker-title');

    document.querySelector('input').className = `${color}-input`;
    
    // Change todo color without changing their status (completed or not):
    document.querySelectorAll('.todo').forEach(todo => {
        Array.from(todo.classList).some(item => item === 'completed') ? 
            todo.className = `todo ${color}-todo completed`
            : todo.className = `todo ${color}-todo`;
    });
    
    // Change buttons color according to their type (todo, check, edit, status or delete):
    document.querySelectorAll('button').forEach(button => {
        const classList = Array.from(button.classList);
        let updated = false;
        
        if (classList.includes('check-btn')) {
              button.className = `check-btn ${color}-button`;  
            updated = true;
        } else if (classList.includes('delete-btn')) {
                button.className = `delete-btn ${color}-button`; 
            updated = true;
        } else if (classList.includes('permanent-delete-history-btn')) {
            button.className = `permanent-delete-history-btn ${color}-button`;
            updated = true;
        } else if (classList.includes('edit-btn')) {
            button.className = `edit-btn ${color}-button`;
            updated = true;
        } else if (classList.includes('status-btn')) {
            button.className = `status-btn ${color}-button`;
            updated = true;
        } else if (classList.includes('todo-btn')) {
                button.className = `todo-btn ${color}-button`;
            updated = true;
        } else if (classList.includes('category-btn')) {
            // Preserve data-category attribute and other classes
            const dataCategory = button.getAttribute('data-category');
            const baseClass = dataCategory ? `category-btn ${color}-button` : `category-btn ${color}-button`;
            button.className = baseClass;
            if (dataCategory) {
                button.setAttribute('data-category', dataCategory);
            }
            updated = true;
        }
    });
}
