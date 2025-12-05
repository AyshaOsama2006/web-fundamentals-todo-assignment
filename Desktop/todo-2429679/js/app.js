// File: js/app.js
// Student: Aysha Radwan (12429679)
// To-Do List JS logic – works with HTML & CSS provided

const STUDENT_ID = "12429679";
const API_KEY = "nYs43u5f1oGK9";
const API_BASE = "https://portal.almasar101.com/assignment/api";

const form = document.getElementById("task-form");
const input = document.getElementById("task-input");
const statusDiv = document.getElementById("status");
const taskList = document.getElementById("task-list");

// Helper: show messages
function setStatus(msg, isError = false) {
  if (!statusDiv) return;
  statusDiv.textContent = msg || "";
  statusDiv.style.color = isError ? "#d9363e" : "#666666";
}

// Load tasks when page opens
document.addEventListener("DOMContentLoaded", async () => {
  setStatus("Loading tasks...");
  try {
    const res = await fetch(`${API_BASE}/get.php?stdid=${STUDENT_ID}&key=${API_KEY}`);
    if (!res.ok) throw new Error("Failed to load tasks");

    const data = await res.json();
    setStatus("");

    if (!data.tasks || data.tasks.length === 0) {
      setStatus("No tasks yet.");
      return;
    }

    data.tasks.forEach(task => addTaskToDOM(task));
  } catch (err) {
    console.error(err);
    setStatus("Error loading tasks: " + err.message, true);
  }
});

// Add new task on form submit
if (form) {
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const title = input.value.trim();
    if (!title) {
      setStatus("Please type a task first!", true);
      return;
    }

    setStatus("Adding task...");
    try {
      const res = await fetch(`${API_BASE}/add.php?stdid=${STUDENT_ID}&key=${API_KEY}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title })
      });

      if (!res.ok) throw new Error("Failed to add task");

      const data = await res.json();
      if (data.success) {
        addTaskToDOM(data.task);
        input.value = "";
        setStatus("Task added!");
      } else {
        throw new Error(data.message || "Unknown error");
      }
    } catch (err) {
      console.error(err);
      setStatus(err.message, true);
    }
  });
}

// Render a task into the list
function addTaskToDOM(task) {
  const li = document.createElement("li");
  li.className = "task-item";

  const span = document.createElement("span");
  span.className = "task-title";
  span.textContent = task.title;

  const actions = document.createElement("div");
  actions.className = "task-actions";

  const delBtn = document.createElement("button");
  delBtn.className = "task-delete";
  delBtn.textContent = "Delete";
  delBtn.addEventListener("click", () => deleteTask(task.id, li));

  actions.appendChild(delBtn);
  li.appendChild(span);
  li.appendChild(actions);
  taskList.appendChild(li);
}

// Delete a task
async function deleteTask(id, liElement) {
  if (!confirm("Delete this task?")) return;

  setStatus("Deleting...");
  try {
    const res = await fetch(`${API_BASE}/delete.php?stdid=${STUDENT_ID}&key=${API_KEY}&id=${id}`);
    if (!res.ok) throw new Error("Failed to delete task");

    const data = await res.json();
    if (data.success) {
      liElement.remove();
      setStatus("Task deleted!");
    } else {
      throw new Error(data.message || "Unknown error");
    }
  } catch (err) {
    console.error(err);
    setStatus(err.message, true);
  }
}
