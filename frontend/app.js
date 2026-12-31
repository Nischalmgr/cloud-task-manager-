const form = document.getElementById("task-form");
const taskList = document.getElementById("task-list");
const errorMsg = document.getElementById("error-msg");
const filterButtons = document.querySelectorAll(".filters button");

let currentFilter = "all";
let allTasks = [];

async function loadTasks() {
  try {
    const res = await fetch("/tasks");
    if (!res.ok) throw new Error("Failed to load tasks");
    allTasks = await res.json();
    renderTasks();
  } catch (err) {
    errorMsg.textContent = err.message;
  }
}

function isOverdue(task) {
  if (!task.due_date || task.completed) return false;
  const today = new Date().toISOString().split("T")[0];
  return task.due_date < today;
}

function renderTasks() {
  taskList.innerHTML = "";
  const filtered = allTasks.filter((t) => {
    if (currentFilter === "pending") return !t.completed;
    if (currentFilter === "completed") return t.completed;
    return true;
  });

  if (filtered.length === 0) {
    taskList.innerHTML = "<li style='color:#777; justify-content:center;'>No tasks found.</li>";
    return;
  }

  for (const task of filtered) {
    const li = document.createElement("li");
    if (task.completed) li.classList.add("completed");
    if (isOverdue(task)) li.classList.add("overdue");

    const info = document.createElement("div");
    const title = document.createElement("div");
    title.className = "task-title";
    title.textContent = task.title;

    const meta = document.createElement("div");
    meta.className = "task-meta";
    const dueText = task.due_date ? ` · Due: ${task.due_date}` : "";
    const overdueTag = isOverdue(task) ? " (OVERDUE)" : "";
    meta.innerHTML = `<span class="badge ${task.priority}">${task.priority}</span>${dueText}${overdueTag}`;

    info.appendChild(title);
    info.appendChild(meta);

    const actions = document.createElement("div");
    actions.className = "actions";

    const toggleBtn = document.createElement("button");
    toggleBtn.textContent = task.completed ? "Undo" : "Done";
    toggleBtn.onclick = () => toggleTask(task.id, !task.completed);

    const delBtn = document.createElement("button");
    delBtn.className = "btn-delete";
    delBtn.textContent = "Delete";
    delBtn.onclick = () => deleteTask(task.id);

    actions.appendChild(toggleBtn);
    actions.appendChild(delBtn);

    li.appendChild(info);
    li.appendChild(actions);
    taskList.appendChild(li);
  }
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  errorMsg.textContent = "";
  const title = document.getElementById("title").value.trim();
  const priority = document.getElementById("priority").value;
  const dueDate = document.getElementById("due-date").value || null;

  const res = await fetch("/tasks", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title, priority, due_date: dueDate }),
  });

  if (!res.ok) {
    const err = await res.json();
    errorMsg.textContent = err.detail || "Could not create task.";
    return;
  }

  form.reset();
  loadTasks();
});

async function toggleTask(id, completed) {
  await fetch(`/tasks/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ completed }),
  });
  loadTasks();
}

async function deleteTask(id) {
  await fetch(`/tasks/${id}`, { method: "DELETE" });
  loadTasks();
}

filterButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    filterButtons.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    currentFilter = btn.dataset.filter;
    renderTasks();
  });
});

loadTasks();
