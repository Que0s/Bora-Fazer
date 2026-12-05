/* Guarda tarefas neste navegador. */

const STORAGE_KEY = "para-fazer-tarefas-v1";
const taskForm = document.querySelector("#task-form");
const taskList = document.querySelector("#task-list");
const emptyState = document.querySelector("#empty-state");
const formMessage = document.querySelector("#form-message");
let tasks = loadTasks();
let activeFilter = "all";

/* Recupera dados salvos ou começa com uma lista vazia. */

function loadTasks() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(saved) ? saved.filter((task) => task && task.id && task.title) : [];
  } catch {
    return [];
  }
}

/* Persiste a lista para esta versão do protótipo. */

function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

/* Mostra a data de hoje no cabeçalho do formulário. */

function showToday() {
  const options = { weekday: "long", day: "numeric", month: "long" };
  const today = new Intl.DateTimeFormat("pt-BR", options).format(new Date());
  document.querySelector("#today-label").textContent = today.charAt(0).toUpperCase() + today.slice(1);
}

/* Evita que o texto digitado seja interpretado como HTML. */

function makeText(tag, className, value) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  element.textContent = value;
  return element;
}

/* Formata datas locais sem deslocamento de fuso horário. */

function formatDate(value) {
  if (!value) return "";
  const [year, month, day] = value.split("-").map(Number);
  const options = { day: "numeric", month: "short" };
  return new Intl.DateTimeFormat("pt-BR", options).format(new Date(year, month - 1, day));
}

/* Monta pequenos detalhes de prazo e conclusão. */

function getTaskMeta(task) {
  const parts = [];
  if (task.startDate || task.endDate) {
    const dates = [task.startDate && formatDate(task.startDate), task.endDate && formatDate(task.endDate)].filter(Boolean);
    parts.push(`◷ ${dates.join(" → ")}`);
  }
  if (task.startTime || task.endTime) {
    const times = [task.startTime, task.endTime].filter(Boolean).join(" → ");
    parts.push(`◌ ${times}`);
  }
  if (task.done && task.completedAt) {
    const date = new Intl.DateTimeFormat("pt-BR", { day: "numeric", month: "short" }).format(new Date(task.completedAt));
    parts.push(`✓ concluída ${date}`);
  }
  const duration = [];
  if (task.durationDays) duration.push(`${task.durationDays}d`);
  if (task.durationHours) duration.push(`${task.durationHours}h`);
  if (task.durationMinutes) duration.push(`${task.durationMinutes}min`);
  if (duration.length) parts.push(`⌛ ${duration.join(" ")}`);
  return parts;
}

/* Cria uma linha com numeração, conclusão, estrela e exclusão. */

function renderTask(task, index) {
  const row = document.createElement("li");
  row.className = ["task-row", task.done && "is-done", task.important && "is-important"]
    .filter(Boolean)
    .join(" ");
  const number = makeText("span", "task-number", String(index + 1).padStart(2, "0"));
  number.setAttribute("aria-hidden", "true");

  const main = makeText("div", "task-main", "");
  const check = makeText("button", "task-check", task.done ? "✓" : "");
  check.type = "button";
  check.setAttribute("aria-label", task.done ? `Reabrir ${task.title}` : `Concluir ${task.title}`);
  check.addEventListener("click", () => {
    const completedAt = task.done ? null : new Date().toISOString();
    updateTask(task.id, { done: !task.done, completedAt });
  });
  const copy = makeText("div", "task-copy", "");
  copy.append(makeText("span", "task-name", task.title));
  const metaValues = getTaskMeta(task);
  if (metaValues.length) {
    const meta = makeText("div", "task-meta", "");
    metaValues.forEach((value) => meta.append(makeText("span", "", value)));
    copy.append(meta);
  }
  main.append(check, copy);

  const actions = makeText("div", "task-actions", "");
  const status = makeText("span", `task-status${task.done ? " done" : ""}`, task.done ? "Concluída" : "A fazer");
  const star = makeText("button", "task-star", task.important ? "★" : "☆");
  star.type = "button";
  const starLabel = task.important
    ? `Remover ${task.title} das importantes`
    : `Marcar ${task.title} como importante`;
  star.setAttribute("aria-label", starLabel);
  star.setAttribute("aria-pressed", String(Boolean(task.important)));
  star.addEventListener("click", () => {
    updateTask(task.id, { important: !task.important });
  });
  const remove = makeText("button", "delete-task", "×");
  remove.type = "button";
  remove.setAttribute("aria-label", `Excluir ${task.title}`);
  remove.addEventListener("click", () => {
    removeTask(task.id);
  });
  actions.append(status, star, remove);
  row.append(number, main, actions);
  return row;
}

/* Renderiza a lista escolhida e mantém os números em ordem. */

function renderTasks() {
  const sort = document.querySelector("#sort-tasks").value;
  let visible = tasks.filter((task) => {
    if (activeFilter === "all") return true;
    if (activeFilter === "pending") return !task.done;
    if (activeFilter === "done") return task.done;
    return task.important;
  });
  if (sort === "important") visible.sort((a, b) => Number(b.important) - Number(a.important) || b.createdAt - a.createdAt);
  else if (sort === "created") visible.sort((a, b) => b.createdAt - a.createdAt);
  else {
    visible.sort((a, b) => {
      const dateA = a.endDate || a.startDate || "9999";
      const dateB = b.endDate || b.startDate || "9999";
      return dateA.localeCompare(dateB) || b.createdAt - a.createdAt;
    });
  }
  taskList.replaceChildren(...visible.map(renderTask));
  emptyState.hidden = visible.length > 0;
  taskList.hidden = visible.length === 0;
  updateOverview();
}

/* Atualiza contadores, porcentagem e mensagens do overview. */

function updateOverview() {
  const done = tasks.filter((task) => task.done).length;
  const pending = tasks.length - done;
  const important = tasks.filter((task) => task.important).length;
  const percent = tasks.length ? Math.round((done / tasks.length) * 100) : 0;
  document.querySelector("#total-count").textContent = tasks.length;
  document.querySelector("#pending-count").textContent = pending;
  document.querySelector("#done-count").textContent = done;
  document.querySelector("#important-count").textContent = important;
  document.querySelector("#planner-done-total").textContent = done;
  document.querySelector("#completion-label").textContent = `${percent}%`;
  document.querySelector("#completion-bar").style.width = `${percent}%`;
  let completionMessage = "Toda jornada começa com uma tarefa.";
  if (tasks.length && percent === 100) completionMessage = "Tudo concluído. Você arrasou!";
  else if (tasks.length) completionMessage = `${pending} ${pending === 1 ? "passo" : "passos"} esperando por você.`;
  document.querySelector("#completion-message").textContent = completionMessage;
  document.querySelector("#filter-all-count").textContent = tasks.length;
  document.querySelector("#filter-pending-count").textContent = pending;
  document.querySelector("#filter-done-count").textContent = done;
  document.querySelector("#filter-important-count").textContent = important;
}

/* Adiciona uma tarefa após conferir campos e datas. */

taskForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const formData = new FormData(taskForm);
  const title = String(formData.get("title") || "").trim();
  const startDate = String(formData.get("startDate") || "");
  const endDate = String(formData.get("endDate") || "");
  const startTime = String(formData.get("startTime") || "");
  const endTime = String(formData.get("endTime") || "");
  if (!title) {
    formMessage.textContent = "Escreva o nome da tarefa para continuar.";
    document.querySelector("#task-title").focus();
    return;
  }
  if (startDate && endDate && endDate < startDate) {
    formMessage.textContent = "A data de fim precisa ser igual ou depois da data de início.";
    document.querySelector("#end-date").focus();
    return;
  }
  if (startDate === endDate && startTime && endTime && endTime < startTime) {
    formMessage.textContent = "A hora de fim precisa ser depois da hora de início.";
    document.querySelector("#end-time").focus();
    return;
  }
  tasks.unshift({
    id: crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`,
    title, startDate, endDate, startTime, endTime,
    durationDays: Number(formData.get("durationDays") || 0),
    durationHours: Number(formData.get("durationHours") || 0),
    durationMinutes: Number(formData.get("durationMinutes") || 0),
    important: formData.get("important") === "on", done: false, createdAt: Date.now(), completedAt: null
  });
  saveTasks();
  activeFilter = "all";
  setActiveFilterButton();
  renderTasks();
  taskForm.reset();
  formMessage.textContent = "Tarefa adicionada! Você consegue. ✦";
  document.querySelector("#task-title").focus();
});

/* Atualiza um ou mais dados de uma tarefa existente. */

function updateTask(id, changes) {
  tasks = tasks.map((task) => task.id === id ? { ...task, ...changes } : task);
  saveTasks();
  renderTasks();
}

/* Remove uma tarefa escolhida pelo usuário. */

function removeTask(id) {
  tasks = tasks.filter((task) => task.id !== id);
  saveTasks();
  renderTasks();
}

/* Mantém o estado visual dos três filtros sincronizado. */

function setActiveFilterButton() {
  document.querySelectorAll(".filter-button").forEach((button) => {
    const selected = button.dataset.filter === activeFilter;
    button.classList.toggle("is-active", selected);
    button.setAttribute("aria-pressed", String(selected));
  });
}

/* Troca a lista entre todas, pendentes e concluídas. */

document.querySelectorAll(".filter-button").forEach((button) => {
  button.addEventListener("click", () => {
    activeFilter = button.dataset.filter;
    setActiveFilterButton();
    renderTasks();
  });
});

/* Atualiza a lista quando a preferência de ordenação muda. */

document.querySelector("#sort-tasks").addEventListener("change", renderTasks);

/* Apaga apenas tarefas já concluídas após confirmação do navegador. */

document.querySelector("#clear-done").addEventListener("click", () => {
  if (!tasks.some((task) => task.done)) {
    formMessage.textContent = "Ainda não há tarefas concluídas para limpar.";
    return;
  }
  if (window.confirm("Apagar do histórico todas as tarefas concluídas?")) {
    tasks = tasks.filter((task) => !task.done);
    saveTasks();
    renderTasks();
  }
});

/* Inicializa data e interface com as tarefas já guardadas. */

showToday();
renderTasks();
