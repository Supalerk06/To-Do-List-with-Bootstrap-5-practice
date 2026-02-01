// DOM
const taskInput = document.getElementById("task-input");
const priorityInput = document.getElementById("priority");
const addTaskBtn = document.querySelector("#task-form button");
const taskForm = document.getElementById("task-form");
const taskList = document.getElementById("task-list");
const totalTask = document.getElementById("total-task");
const activeTask = document.getElementById("active-task");
const searchInput = document.getElementById("search");
const clearBtn = document.getElementById("clear");
const filterAll = document.getElementById("filter-all");
const filterActive = document.getElementById("filter-active");
const filterCompleted = document.getElementById("filter-completed");

let tasks = [];
try {
  tasks = JSON.parse(localStorage.getItem("tasks")) || [];
} catch (e) {
  tasks = [];
}

let currentTask = null;

function totalAndActiveTask() {
  totalTask.textContent = tasks.length;
  activeTask.textContent = tasks.filter(
    (task) => task.status === "active",
  ).length;
}

function formatDateUS(UTC) {
  return new Date(UTC).toLocaleString("en-US", {
    month: "short", // Dec
    day: "2-digit", // 30
    year: "numeric", // 2025
    hour: "2-digit", // 04
    minute: "2-digit", // 52
    hour12: true, // PM
  });
}

function createTaskCard(title, priority, time, id, status) {
  const wrapDiv = document.createElement("div");
  const titleEl = document.createElement("h5");
  const priorityEl = document.createElement("h6");
  const timeEl = document.createElement("h6");
  const statusCheckbox = document.createElement("input");
  const editBtn = document.createElement("button");
  const deleteBtn = document.createElement("button");
  const btnDiv = document.createElement("div");

  titleEl.textContent = title;
  priorityEl.textContent = priority;
  timeEl.textContent = formatDateUS(time);
  editBtn.textContent = "Edit";
  deleteBtn.textContent = "Delete";
  editBtn.dataset.id = id;
  deleteBtn.dataset.id = id;

  statusCheckbox.setAttribute("type", "checkbox");
  statusCheckbox.dataset.id = id;

  statusCheckbox.classList.add("form-check-input");
  titleEl.classList.add("fw-bold");
  editBtn.classList.add("btn", "btn-success");
  deleteBtn.classList.add("btn", "btn-danger");
  btnDiv.classList.add("d-flex", "gap-3");
  priorityEl.classList.add(
    "text-white",
    "rounded-2",
    "p-2",
    "text-center",
    "fw-bold",
  );

  if (priority === "low") {
    priorityEl.classList.add("bg-success");
  } else if (priority === "medium") {
    priorityEl.classList.add("bg-warning");
  } else {
    priorityEl.classList.add("bg-danger");
  }

  wrapDiv.classList.add(
    "card",
    "shadow-sm",
    "bg-primary",
    "text-white",
    "p-3",
    "gap-3",
    "wrap-div",
    "d-flex",
    "flex-column",
    "flex-md-row",
    "align-items-start",
    "align-items-md-center",
    "justify-content-between",
  );

  if (status === "completed") {
    statusCheckbox.checked = true;
    wrapDiv.classList.add("completed");
  }

  statusCheckbox.addEventListener("change", (e) => {
    const taskId = e.target.dataset.id;
    const task = tasks.find((t) => t.id === taskId);
    if (!task) return;
    task.status = e.target.checked ? "completed" : "active";
    wrapDiv.classList.toggle("completed", task.status === "completed");
    localStorage.setItem("tasks", JSON.stringify(tasks));
    totalAndActiveTask();
  });

  editBtn.addEventListener("click", (e) => {
    const taskId = e.target.dataset.id;
    const task = tasks.find((t) => t.id === taskId);
    if (!task) return;
    taskInput.value = task.title;
    priorityInput.value = task.priority;
    currentTask = task;
    console.log(currentTask);
    addTaskBtn.textContent = `➕ Edit Task`;
  });
  deleteBtn.addEventListener("click", (e) => {
    let sure = confirm("Do you want to delete this Task?");
    if (sure) {
      const taskId = e.target.dataset.id;
      const task = tasks.findIndex((t) => t.id === taskId);
      tasks.splice(task, 1);
      localStorage.setItem("tasks", JSON.stringify(tasks));
      loadTaskCard();
    }
  });

  btnDiv.append(editBtn, deleteBtn);
  wrapDiv.append(statusCheckbox, titleEl, priorityEl, timeEl, btnDiv);
  return wrapDiv;
}



function loadTaskCard() {
  taskList.innerHTML = "";
  if (tasks.length === 0) {
    taskList.textContent = "No tasks available";
    taskList.classList.add("text-center", "fs-5");
  } else {
    tasks.forEach((task) => {
      const newTask = createTaskCard(
        task.title,
        task.priority,
        task.createdTime,
        task.id,
        task.status,
      );
      taskList.appendChild(newTask);
    });
    taskList.classList.remove("text-center", "fs-5");
  }
  totalAndActiveTask();
}



if (taskForm) {
  taskForm.addEventListener("submit", (e) => {
    e.preventDefault();
    if (taskInput.value && priorityInput.value) {
      if (currentTask) {
        if (
          taskInput.value === currentTask.title &&
          priorityInput.value === currentTask.priority
        ) {
          alert("Please do somthing with this task");
        } else {
          const taskIndex = tasks.findIndex((t) => t.id === currentTask.id);
          tasks[taskIndex].title = taskInput.value;
          tasks[taskIndex].priority = priorityInput.value;

          console.log(`Edit task successfully!, New task :${taskInput.value}`);
          taskInput.value = "";
          priorityInput.options[0].selected = true;
          localStorage.setItem("tasks", JSON.stringify(tasks));
          loadTaskCard();
          addTaskBtn.textContent = `➕ Add Task`;
          currentTask = null;
        }
      } else {
        tasks.push({
          id: crypto.randomUUID(),
          title: taskInput.value,
          priority: priorityInput.value,
          createdTime: new Date(),
          status: "active",
        });
        console.log(`Add task successfully!, New task :${taskInput.value}`);
        taskInput.value = "";
        priorityInput.options[0].selected = true;
        localStorage.setItem("tasks", JSON.stringify(tasks));
        loadTaskCard();
      }
    } else {
      alert("Please fill all fields");
    }
  });
}



searchInput.addEventListener("input", (e) => {
  taskList.innerHTML = "";
  let keyword = e.target.value.toLowerCase();
  let results =
    tasks.filter((task) => task.title.toLowerCase().includes(keyword)) || [];
  if (results.length === 0) {
    taskList.textContent = `Not found task name ${e.target.value}`;
    taskList.classList.add("text-center", "fs-5");
  } else {
    results.forEach((result) => {
      const newTask = createTaskCard(
        result.title,
        result.priority,
        result.createdTime,
        result.id,
        result.status,
      );
      taskList.appendChild(newTask);
    });
    taskList.classList.remove("text-center", "fs-5");
  }
});


filterActive.addEventListener("click", (e) => {
  taskList.innerHTML = "";
  let results = tasks.filter((task) => task.status === "active") || [];
  console.log(results);
  if (results.length === 0) {
    taskList.textContent = `You done all task`;
    taskList.classList.add("text-center", "fs-5");
  } else {
    results.forEach((result) => {
      const newTask = createTaskCard(
        result.title,
        result.priority,
        result.createdTime,
        result.id,
        result.status,
      );
      taskList.appendChild(newTask);
    });
    taskList.classList.remove("text-center", "fs-5");
  }
});


filterCompleted.addEventListener("click", (e) => {
  taskList.innerHTML = "";
  let results = tasks.filter((task) => task.status === "completed") || [];
  console.log(results);
  if (results.length === 0) {
    taskList.textContent = `You don't have any completed task yet`;
    taskList.classList.add("text-center", "fs-5");
  } else {
    results.forEach((result) => {
      const newTask = createTaskCard(
        result.title,
        result.priority,
        result.createdTime,
        result.id,
        result.status,
      );
      taskList.appendChild(newTask);
    });
    taskList.classList.remove("text-center", "fs-5");
  }
});

filterAll.addEventListener("click", loadTaskCard)

clearBtn.addEventListener("click", (e) => {
  const sure = confirm("Do you want to delete all task?");
  if (sure) {
    tasks = [];
    localStorage.setItem("tasks", JSON.stringify(tasks));
    loadTaskCard();
  }
});

const testLogBtn = document.getElementById("testLog");
testLogBtn.addEventListener("click", () => {
  console.table(tasks);
});



// execute

if (taskList) {
  loadTaskCard();
}