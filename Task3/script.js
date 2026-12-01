
// ======================================
// TASKFLOW - TODO APPLICATION
// ======================================


// 1. GET HTML ELEMENTS

const taskForm = document.getElementById("taskForm");
const taskInput = document.getElementById("taskInput");
const taskList = document.getElementById("taskList");
const emptyMessage = document.getElementById("emptyMessage");

const totalTasks = document.getElementById("totalTasks");
const pendingTasks = document.getElementById("pendingTasks");
const completedTasks = document.getElementById("completedTasks");

const progressText = document.getElementById("progressText");
const progressFill = document.getElementById("progressFill");

const taskFlowTitle = document.getElementById("taskFlowTitle");

const filterButtons = document.querySelectorAll(".filter-btn");
const statisticCards = document.querySelectorAll(".clickable-card");


// 2. LOAD TASKS FROM LOCAL STORAGE

let tasks = [];

try {
    const savedTasks = JSON.parse(localStorage.getItem("tasks"));

    tasks = Array.isArray(savedTasks) ? savedTasks : [];

} catch (error) {
    console.error("Unable to load saved tasks:", error);
    tasks = [];
}


// Current Filter

let currentFilter = "all";


// 3. DISPLAY CURRENT DATE

const currentDate = document.getElementById("currentDate");

if (currentDate) {
    currentDate.textContent = new Date().toLocaleDateString(
        "en-IN",
        {
            day: "numeric",
            month: "short",
            year: "numeric"
        }
    );
}


// 4. SAVE TASKS IN LOCAL STORAGE

function saveTasks() {

    localStorage.setItem(
        "tasks",
        JSON.stringify(tasks)
    );

}


// 5. DISPLAY TASKS

function displayTasks() {

    taskList.innerHTML = "";

    // Filter Tasks

    const filteredTasks = tasks.filter(task => {

        if (currentFilter === "pending") {
            return !task.completed;
        }

        if (currentFilter === "completed") {
            return task.completed;
        }

        return true;

    });


    // Empty Message

    if (filteredTasks.length === 0) {

        emptyMessage.style.display = "block";

        if (currentFilter === "all") {
            emptyMessage.textContent =
                "No tasks yet. Add your first task!";
        }
        else if (currentFilter === "pending") {
            emptyMessage.textContent =
                "No pending tasks available!";
        }
        else {
            emptyMessage.textContent =
                "No completed tasks available!";
        }

    } else {

        emptyMessage.style.display = "none";

    }


    // Create Each Task

    filteredTasks.forEach(task => {

        const taskItem = document.createElement("div");

        taskItem.className = "task-item";


        if (task.completed) {
            taskItem.classList.add("completed");
        }


        // Task Content

        const taskContent = document.createElement("div");

        taskContent.className = "task-content";


        // Checkbox

        const checkbox = document.createElement("input");

        checkbox.type = "checkbox";

        checkbox.checked = task.completed;

        checkbox.addEventListener("change", function () {

            toggleTask(task.id);

        });


        // Task Name

        const taskText = document.createElement("span");

        taskText.className = "task-text";

        taskText.textContent = task.text;


        taskContent.appendChild(checkbox);

        taskContent.appendChild(taskText);


        // Action Buttons

        const actions = document.createElement("div");

        actions.className = "task-actions";


        // Edit Button

        const editButton = document.createElement("button");

        editButton.className = "edit-btn";

        editButton.textContent = "Edit";

        editButton.addEventListener("click", function () {

            editTask(task.id);

        });


        // Delete Button

        const deleteButton = document.createElement("button");

        deleteButton.className = "delete-btn";

        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", function () {

            deleteTask(task.id);

        });


        actions.appendChild(editButton);

        actions.appendChild(deleteButton);


        // Add Everything to Task Item

        taskItem.appendChild(taskContent);

        taskItem.appendChild(actions);

        taskList.appendChild(taskItem);

    });


    // Update Statistics

    updateStatistics();

}


// 6. ADD NEW TASK

taskForm.addEventListener("submit", function (event) {

    event.preventDefault();

    const taskName = taskInput.value.trim();


    if (taskName === "") {

        alert("Please enter a task!");

        return;

    }


    // Create New Task

    const newTask = {

        id: Date.now(),

        text: taskName,

        completed: false

    };


    tasks.push(newTask);


    // Save and Display

    saveTasks();

    taskInput.value = "";

    currentFilter = "all";

    updateSelectedCards();

    displayTasks();

});


// 7. COMPLETE OR UNCOMPLETE TASK

function toggleTask(id) {

    tasks = tasks.map(task => {

        if (task.id === id) {

            return {

                ...task,

                completed: !task.completed

            };

        }

        return task;

    });


    saveTasks();

    displayTasks();

}


// 8. DELETE TASK

function deleteTask(id) {

    const confirmDelete = confirm(
        "Are you sure you want to delete this task?"
    );


    if (!confirmDelete) {
        return;
    }


    tasks = tasks.filter(task => task.id !== id);


    saveTasks();

    displayTasks();

}


// 9. EDIT TASK

function editTask(id) {

    const task = tasks.find(task => task.id === id);

    if (!task) {
        return;
    }


    const updatedText = prompt(
        "Edit your task:",
        task.text
    );


    if (updatedText === null) {
        return;
    }


    if (updatedText.trim() === "") {

        alert("Task cannot be empty!");

        return;

    }


    task.text = updatedText.trim();


    saveTasks();

    displayTasks();

}


// 10. UPDATE TASK STATISTICS

function updateStatistics() {

    const total = tasks.length;


    const completed = tasks.filter(
        task => task.completed
    ).length;


    const pending = total - completed;


    totalTasks.textContent = total;

    pendingTasks.textContent = pending;

    completedTasks.textContent = completed;


    // Calculate Progress

    const progress = total === 0
        ? 0
        : Math.round((completed / total) * 100);


    progressText.textContent = progress + "%";

    progressFill.style.width = progress + "%";

}


// 11. FILTER BUTTONS

filterButtons.forEach(button => {

    button.addEventListener("click", function () {

        currentFilter = button.dataset.filter;

        updateSelectedCards();

        displayTasks();

    });

});


// 12. UPDATE SELECTED CARD AND FILTER BUTTON

function updateSelectedCards() {

    // Highlight Selected Statistics Card

    statisticCards.forEach(card => {

        card.classList.toggle(
            "selected",
            card.dataset.filter === currentFilter
        );

    });


    // Highlight Selected Filter Button

    filterButtons.forEach(button => {

        button.classList.toggle(
            "active",
            button.dataset.filter === currentFilter
        );

    });

}


// 13. OPEN TASKS BASED ON SELECTED CARD

function showTasks(filter) {

    currentFilter = filter;

    updateSelectedCards();

    displayTasks();


    // Scroll to Task Section

    const taskSection = document.querySelector(".task-section");

    if (taskSection) {

        taskSection.scrollIntoView({

            behavior: "smooth",

            block: "start"

        });

    }

}


// 14. TASKFLOW HEADING CLICK

if (taskFlowTitle) {

    taskFlowTitle.addEventListener("click", function () {

        showTasks("all");

    });


    // Keyboard Support

    taskFlowTitle.addEventListener("keydown", function (event) {

        if (event.key === "Enter" || event.key === " ") {

            event.preventDefault();

            showTasks("all");

        }

    });

}


// 15. STATISTICS CARD CLICK

statisticCards.forEach(card => {

    card.addEventListener("click", function () {

        showTasks(card.dataset.filter);

    });


    // Keyboard Support

    card.addEventListener("keydown", function (event) {

        if (event.key === "Enter" || event.key === " ") {

            event.preventDefault();

            showTasks(card.dataset.filter);

        }

    });

});


// 16. INITIAL APPLICATION DISPLAY

updateSelectedCards();

displayTasks();
