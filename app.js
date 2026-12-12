
/* =================================
   SCHOOL — главный файл приложения
================================= */

const STORAGE_KEY = "school_app_data_v1";

const defaultData = {
  schedule: {
    1: [
      { time: "08:30–09:15", name: "Предмет 1", room: "" },
      { time: "09:25–10:10", name: "Предмет 2", room: "" },
      { time: "10:25–11:10", name: "Предмет 3", room: "" },
      { time: "11:20–12:05", name: "Предмет 4", room: "" },
      { time: "12:15–13:00", name: "Предмет 5", room: "" }
    ],
    2: [],
    3: [],
    4: [],
    5: [],
    6: [],
    0: []
  },
  tasks: [
    {
      id: 1,
      subject: "Английский язык",
      description: "Карточка 4, учебник 5АБ, страница 29",
      date: "",
      done: false
    }
  ],
  notes: "",
  selectedDay: new Date().getDay()
};

let data = loadData();

const days = [
  "Воскресенье",
  "Понедельник",
  "Вторник",
  "Среда",
  "Четверг",
  "Пятница",
  "Суббота"
];

const shortDays = [
  "Вс", "Пн", "Вт", "Ср", "Чт", "Пт", "Сб"
];

/* =================================
   СОХРАНЕНИЕ
================================= */

function loadData() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return structuredClone(defaultData);

    const parsed = JSON.parse(saved);

    return {
      ...structuredClone(defaultData),
      ...parsed,
      schedule: {
        ...structuredClone(defaultData.schedule),
        ...(parsed.schedule || {})
      },
      tasks: Array.isArray(parsed.tasks) ? parsed.tasks : [],
      notes: parsed.notes || ""
    };
  } catch (error) {
    console.error("Ошибка загрузки:", error);
    return structuredClone(defaultData);
  }
}

function saveData() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[char]);
}

/* =================================
   ПЕРЕКЛЮЧЕНИЕ СТРАНИЦ
================================= */

function showPage(pageName) {
  document.querySelectorAll(".page").forEach(page => {
    page.classList.remove("active");
  });

  document.querySelectorAll(".nav-item").forEach(item => {
    item.classList.remove("active");
  });

  const page = document.getElementById(pageName);
  if (page) page.classList.add("active");

  const nav = document.querySelector(
    `.nav-item[data-page="${pageName}"]`
  );

  if (nav) nav.classList.add("active");

  if (pageName === "home") renderHome();
  if (pageName === "schedule") renderSchedule();
  if (pageName === "homework") renderHomework();
  if (pageName === "planner") renderPlanner();
}

/* =================================
   ДАТА
================================= */

function getTodayName() {
  return days[new Date().getDay()];
}

function formatDate(date) {
  return date.toLocaleDateString("ru-RU", {
    day: "numeric",
    month: "long"
  });
}

/* =================================
   ГЛАВНАЯ
================================= */

function renderHome() {
  const dateElement = document.getElementById("today-date");
  if (dateElement) {
    dateElement.textContent = formatDate(new Date());
  }

  const dayElement = document.getElementById("today-name");
  if (dayElement) {
    dayElement.textContent = getTodayName();
  }

  const todayLessons = data.schedule[new Date().getDay()] || [];
  const lessonContainer = document.getElementById("home-lessons");

  if (lessonContainer) {
    if (todayLessons.length === 0) {
      lessonContainer.innerHTML =
        '<div class="empty-state">На сегодня расписание пока не заполнено</div>';
    } else {
      lessonContainer.innerHTML = todayLessons.slice(0, 3).map((lesson, i) => `
        <div class="lesson">
          <div class="lesson-number">${i + 1}</div>
          <div class="lesson-info">
            <div class="lesson-name">${escapeHTML(lesson.name)}</div>
            <div class="lesson-room">${escapeHTML(lesson.time)}</div>
          </div>
        </div>
      `).join("");
    }
  }

  const pending = data.tasks.filter(task => !task.done).length;
  const homeworkCount = document.getElementById("homework-count");

  if (homeworkCount) {
    homeworkCount.textContent = pending;
  }
}

/* =================================
   РАСПИСАНИЕ
================================= */

function renderSchedule() {
  const container = document.getElementById("schedule-content");
  if (!container) return;

  const day = Number(data.selectedDay);
  const lessons = data.schedule[day] || [];

  container.innerHTML = `
    <div class="week-row">
      ${days.map((name, index) => `
        <button
          class="day-button ${day === index ? "active" : ""}"
          onclick="selectScheduleDay(${index})"
        >
          ${shortDays[index]}
        </button>
      `).join("")}
    </div>

    <h3 style="margin-top:20px">${days[day]}</h3>

    <div class="card">
      ${
        lessons.length
          ? lessons.map((lesson, index) => `
            <div class="lesson">
              <div class="lesson-number">${index + 1}</div>
              <div class="lesson-info">
                <div class="lesson-name">${escapeHTML(lesson.name)}</div>
                <div class="lesson-room">
                  ${escapeHTML(lesson.time)}
                  ${lesson.room ? " · Каб. " + escapeHTML(lesson.room) : ""}
                </div>
              </div>
              <button
                class="secondary-button"
                onclick="deleteLesson(${index})"
              >×</button>
            </div>
          `).join("")
          : '<div class="empty-state">Уроков пока нет</div>'
      }
    </div>

    <button class="primary-button" onclick="editSchedule()">
      + Добавить урок
    </button>
  `;
}

function selectScheduleDay(day) {
  data.selectedDay = day;
  saveData();
  renderSchedule();
}

function editSchedule() {
  const day = Number(data.selectedDay);

  const name = prompt("Название предмета:");
  if (!name || !name.trim()) return;

  const time = prompt("Время урока:", "08:30–09:15");
  if (time === null) return;

  const room = prompt("Номер кабинета (необязательно):", "");
  if (room === null) return;

  if (!Array.isArray(data.schedule[day])) {
    data.schedule[day] = [];
  }

  data.schedule[day].push({
    name: name.trim(),
    time: time.trim(),
    room: room.trim()
  });

  saveData();
  renderSchedule();
  renderHome();
}

function deleteLesson(index) {
  const day = Number(data.selectedDay);

  if (!confirm("Удалить этот урок?")) return;

  data.schedule[day].splice(index, 1);
  saveData();
  renderSchedule();
  renderHome();
}

/* =================================
   ДОМАШНИЕ ЗАДАНИЯ
================================= */

function renderHomework() {
  const container = document.getElementById("homework-content");
  if (!container) return;

  const pending = data.tasks.filter(task => !task.done);
  const completed = data.tasks.filter(task => task.done);

  function taskHTML(task) {
    return `
      <div class="task ${task.done ? "done" : ""}">
        <input
          class="task-check"
          type="checkbox"
          ${task.done ? "checked" : ""}
          onchange="toggleTask(${task.id})"
        >
        <div class="task-content">
          <div class="task-title">${escapeHTML(task.subject)}</div>
          <div class="task-description">
            ${escapeHTML(task.description)}
            ${task.date ? " · " + escapeHTML(task.date) : ""}
          </div>
        </div>
        <button
          class="secondary-button"
          onclick="deleteTask(${task.id})"
        >×</button>
      </div>
    `;
  }

  container.innerHTML = `
    <div class="card">
      <div class="card-header">
        <h3>Нужно выполнить</h3>
        <span class="card-label">${pending.length} заданий</span>
      </div>
      ${
        pending.length
          ? pending.map(taskHTML).join("")
          : '<div class="empty-state">Все задания выполнены!</div>'
      }
    </div>

    <div class="card">
      <h3>Выполнено</h3>
      ${
        completed.length
          ? completed.map(taskHTML).join("")
          : '<div class="empty-state">Здесь пока пусто</div>'
      }
    </div>

    <button class="primary-button" onclick="addTask()">
      + Добавить домашнее задание
    </button>
  `;
}

function addTask() {
  const subject = prompt("По какому предмету задание?");
  if (!subject || !subject.trim()) return;

  const description = prompt("Что задали?");
  if (!description || !description.trim()) return;

  const date = prompt("На какую дату? Например: 15 декабря", "");

  data.tasks.push({
    id: Date.now(),
    subject: subject.trim(),
    description: description.trim(),
    date: date ? date.trim() : "",
    done: false
  });

  saveData();
  renderHomework();
  renderHome();
}

function toggleTask(id) {
  const task = data.tasks.find(item => item.id === id);
  if (!task) return;

  task.done = !task.done;
  saveData();
  renderHomework();
  renderHome();
}

function deleteTask(id) {
  if (!confirm("Удалить задание?")) return;

  data.tasks = data.tasks.filter(task => task.id !== id);
  saveData();
  renderHomework();
  renderHome();
}

/* =================================
   ПЛАНЕР
================================= */

function renderPlanner() {
  const notes = document.getElementById("notes");

  if (notes && notes.value !== data.notes) {
    notes.value = data.notes;
  }

  const date = document.getElementById("planner-date");
  if (date) {
    date.textContent = formatDate(new Date());
  }
}

function saveNotes() {
  const notes = document.getElementById("notes");
  if (!notes) return;

  data.notes = notes.value;
  saveData();

  const status = document.getElementById("notes-status");
  if (status) {
    status.textContent = "Сохранено ✓";
    setTimeout(() => {
      status.textContent = "";
    }, 2000);
  }
}

/* =================================
   НАСТРОЙКИ И ЭКСПОРТ
================================= */

function exportData() {
  const file = new Blob(
    [JSON.stringify(data, null, 2)],
    { type: "application/json" }
  );

  const url = URL.createObjectURL(file);
  const link = document.createElement("a");

  link.href = url;
  link.download = "school-backup.json";
  link.click();

  URL.revokeObjectURL(url);
}

function clearAllData() {
  if (!confirm("Удалить все расписание, задания и заметки?")) return;

  localStorage.removeItem(STORAGE_KEY);
  data = structuredClone(defaultData);

  saveData();
  showPage("home");
  renderHome();
}

/* =================================
   ЗАПУСК
================================= */

document.addEventListener("DOMContentLoaded", () => {
  renderHome();
  renderSchedule();
  renderHomework();
  renderPlanner();

  const splash = document.getElementById("splash");

  if (splash) {
    setTimeout(() => {
      splash.style.display = "none";
    }, 500);
  }

  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("./sw.js").catch(error => {
        console.log("Service Worker:", error);
      });
    });
  }
});
