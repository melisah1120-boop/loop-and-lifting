let tasks = [];

let currentTaskIndex = 0;
let timeLeft = 0;
let timerInterval = null;
let isRunning = false;

const taskName = document.getElementById("taskName");
const timer = document.getElementById("timer");
const taskList = document.getElementById("taskList");

const startBtn = document.getElementById("startBtn");
const pauseBtn = document.getElementById("pauseBtn");
const nextBtn = document.getElementById("nextBtn");
const resetBtn = document.getElementById("resetBtn");

const taskSelect = document.getElementById("taskSelect");
const customTask = document.getElementById("customTask");
const taskMinutes = document.getElementById("taskMinutes");
const addTaskBtn = document.getElementById("addTaskBtn");

const installBanner = document.getElementById("installBanner");
const closeBanner = document.getElementById("closeBanner");

// Simple alarm sound
function playAlarm() {
  const alarm = new Audio("https://actions.google.com/sounds/v1/alarms/beep_short.ogg");
  alarm.play();
}

function formatTime(seconds) {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;

  return `${String(minutes).padStart(2, "0")}:${String(remainingSeconds).padStart(2, "0")}`;
}

function saveTasks() {
  localStorage.setItem("tasks", JSON.stringify(tasks));
}

function loadTasks() {
  const saved = localStorage.getItem("tasks");

  if (saved) {
    tasks = JSON.parse(saved);

    if (tasks.length > 0) {
      currentTaskIndex = 0;
      timeLeft = tasks[0].time;
    }
  }
}

function addTask() {
  let name = taskSelect.value;

  if (name === "Custom") {
    name = customTask.value.trim();
  }

  const minutes = Number(taskMinutes.value);

  if (!name || minutes <= 0) {
    alert("Please add a task name and time.");
    return;
  }

  tasks.push({
    name: name,
    time: minutes * 60
  });

  if (tasks.length === 1) {
    currentTaskIndex = 0;
    timeLeft = tasks[0].time;
  }

  customTask.value = "";
  taskMinutes.value = "";

  saveTasks();
  updateDisplay();
}

function removeTask(index) {
  tasks.splice(index, 1);

  if (currentTaskIndex >= tasks.length) {
    currentTaskIndex = 0;
  }

  if (tasks.length > 0) {
    timeLeft = tasks[currentTaskIndex].time;
  } else {
    timeLeft = 0;
  }

  saveTasks();
  updateDisplay();
}

function updateDisplay() {
  if (tasks.length === 0) {
    taskName.textContent = "Add a task to start";
    timer.textContent = "00:00";
  } else {
    taskName.textContent = tasks[currentTaskIndex].name;
    timer.textContent = formatTime(timeLeft);
  }

  renderTaskList();
}

function renderTaskList() {
  taskList.innerHTML = "";

  tasks.forEach((task, index) => {
    const li = document.createElement("li");

    li.innerHTML = `
      <span>${task.name} — ${Math.floor(task.time / 60)} min</span>
      <button onclick="removeTask(${index})">Remove</button>
    `;

    if (index === currentTaskIndex) {
      li.classList.add("active");
    }

    taskList.appendChild(li);
  });
}

function startTimer() {
  if (isRunning || tasks.length === 0) return;

  isRunning = true;

  timerInterval = setInterval(() => {
    if (timeLeft > 0) {
      timeLeft--;
      updateDisplay();
    } else {
      playAlarm();
      nextTask();
    }
  }, 1000);
}

function pauseTimer() {
  clearInterval(timerInterval);
  isRunning = false;
}

function nextTask() {
  pauseTimer();

  if (tasks.length === 0) return;

  currentTaskIndex++;

  if (currentTaskIndex >= tasks.length) {
    currentTaskIndex = 0;
    alert("Loop complete! You did it.");
  } else {
    alert(`Time for: ${tasks[currentTaskIndex].name}`);
  }

  timeLeft = tasks[currentTaskIndex].time;
  updateDisplay();
}

function resetTimer() {
  pauseTimer();

  if (tasks.length > 0) {
    timeLeft = tasks[currentTaskIndex].time;
  }

  updateDisplay();
}

addTaskBtn.addEventListener("click", addTask);
startBtn.addEventListener("click", startTimer);
pauseBtn.addEventListener("click", pauseTimer);
nextBtn.addEventListener("click", nextTask);
resetBtn.addEventListener("click", resetTimer);

if (closeBanner) {
  closeBanner.addEventListener("click", () => {
    installBanner.style.display = "none";
  });
}

loadTasks();
updateDisplay();
