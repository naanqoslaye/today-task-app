(() => {
  "use strict";

  const STORAGE_KEY = "today_tasks_premium_v2";
  const FOCUS_KEY = "today_focus_mode_v2";

  const DEFAULT_TASKS = [
    {
      id: "t1",
      title: "Send invoice to Studio Nord",
      category: "Work",
      pill: "Work",
      time: "10:00",
      theme: "blue",
      done: false,
    },
    {
      id: "t2",
      title: "Review homepage copy",
      category: "Work",
      pill: "Work",
      time: "11:30",
      theme: "blue",
      done: false,
    },
    {
      id: "t3",
      title: "Call Marta about the trip",
      category: "Personal",
      pill: "Home",
      time: "15:00",
      theme: "coral",
      done: false,
    },
    {
      id: "t4",
      title: "Book flights to Lisbon",
      category: "Travel",
      pill: "Trip",
      time: "today",
      theme: "green",
      done: false,
    },
    {
      id: "t5",
      title: "Update portfolio case study",
      category: "Design",
      pill: "Design",
      time: "17:00",
      theme: "purple",
      done: false,
    },
  ];

  const state = {
    tasks: loadTasks(),
    focusMode: loadFocusMode(),
    editMode: false,
    activeTab: "today",
    searchQuery: "",
    searchFilter: "All",
    selectedDayOffset: 0,
    deferredInstallPrompt: null,
  };

  const els = {
    appDateLabel: document.getElementById("appDateLabel"),
    appScreenTitle: document.getElementById("appScreenTitle"),
    syncBanner: document.getElementById("syncBanner"),
    syncCountText: document.getElementById("syncCountText"),
    taskList: document.getElementById("taskList"),
    emptyState: document.getElementById("emptyState"),
    restoreSampleBtn: document.getElementById("restoreSampleBtn"),
    resetDemoBtn: document.getElementById("resetDemoBtn"),

    focusCard: document.getElementById("focusCard"),
    focusToggle: document.getElementById("focusToggle"),
    focusSubtext: document.getElementById("focusSubtext"),
    newTaskBtn: document.getElementById("newTaskBtn"),

    overflowBtn: document.getElementById("overflowBtn"),
    overflowMenu: document.getElementById("overflowMenu"),
    editMenuLabel: document.getElementById("editMenuLabel"),

    navBtns: document.querySelectorAll(".nav-btn"),
    tabPanels: document.querySelectorAll(".tab-panel"),

    weekStrip: document.getElementById("weekStrip"),
    timelineHeading: document.getElementById("timelineHeading"),
    timelineList: document.getElementById("timelineList"),

    searchInput: document.getElementById("searchInput"),
    filterChips: document.querySelectorAll(".filter-chip"),
    searchResults: document.getElementById("searchResults"),

    statTotal: document.getElementById("statTotal"),
    statDone: document.getElementById("statDone"),
    statFocus: document.getElementById("statFocus"),
    progressPercent: document.getElementById("progressPercent"),
    progressFill: document.getElementById("progressFill"),
    pwaStatusLabel: document.getElementById("pwaStatusLabel"),
    installCard: document.getElementById("installCard"),
    installHint: document.getElementById("installHint"),
    installAppBtn: document.getElementById("installAppBtn"),

    taskModalBackdrop: document.getElementById("taskModalBackdrop"),
    sheetTitle: document.getElementById("sheetTitle"),
    closeSheetBtn: document.getElementById("closeSheetBtn"),
    taskForm: document.getElementById("taskForm"),
    taskIdInput: document.getElementById("taskIdInput"),
    taskTitleInput: document.getElementById("taskTitleInput"),
    taskCategoryInput: document.getElementById("taskCategoryInput"),
    taskTimeInput: document.getElementById("taskTimeInput"),
    taskAnytimeInput: document.getElementById("taskAnytimeInput"),
    deleteTaskSheetBtn: document.getElementById("deleteTaskSheetBtn"),
    submitTaskBtn: document.getElementById("submitTaskBtn"),

    appToast: document.getElementById("appToast"),
  };

  let toastTimer = null;

  /* ------------------------------------------------------------------------
     Persistence & Formatting Helpers
     ------------------------------------------------------------------------ */
  function loadTasks() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return structuredClone(DEFAULT_TASKS);
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : structuredClone(DEFAULT_TASKS);
    } catch {
      return structuredClone(DEFAULT_TASKS);
    }
  }

  function saveTasks() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state.tasks));
    } catch {
      // Ignore storage errors
    }
  }

  function loadFocusMode() {
    try {
      return localStorage.getItem(FOCUS_KEY) === "1";
    } catch {
      return false;
    }
  }

  function saveFocusMode(val) {
    try {
      localStorage.setItem(FOCUS_KEY, val ? "1" : "0");
    } catch {
      // Ignore storage errors
    }
  }

  function formatTodayEyebrow() {
    const now = new Date();
    const weekday = now.toLocaleDateString(undefined, { weekday: "long" });
    const day = now.getDate();
    const month = now.toLocaleDateString(undefined, { month: "short" });
    return `${weekday}, ${day} ${month}`;
  }

  function formatMonthYear() {
    return new Date().toLocaleDateString(undefined, {
      month: "long",
      year: "numeric",
    });
  }

  function showToast(message) {
    els.appToast.textContent = message;
    els.appToast.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      els.appToast.classList.remove("is-visible");
    }, 2200);
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function compareTaskTime(a, b) {
    const toMinutes = (timeStr) => {
      const m = /^(\d{1,2}):(\d{2})$/.exec(String(timeStr).trim());
      if (!m) return 24 * 60 + 1;
      return parseInt(m[1], 10) * 60 + parseInt(m[2], 10);
    };
    return toMinutes(a.time) - toMinutes(b.time);
  }

  /* ------------------------------------------------------------------------
     Rendering
     ------------------------------------------------------------------------ */
  function createTaskCard(task, index, { animate = false, allowDelete = false } = {}) {
    const li = document.createElement("li");
    li.className = `task-card theme-${task.theme}${task.done ? " is-done" : ""}${
      animate ? " animate-in" : ""
    }`;
    li.style.setProperty("--i", String(index));
    li.dataset.id = task.id;

    const checkBtn = document.createElement("button");
    checkBtn.type = "button";
    checkBtn.className = "task-check";
    checkBtn.setAttribute(
      "aria-label",
      task.done ? `Mark "${task.title}" incomplete` : `Complete "${task.title}"`
    );
    checkBtn.innerHTML = `
      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <polyline points="20 6 9 17 4 12"></polyline>
      </svg>
    `;
    checkBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      toggleTaskDone(task.id);
    });

    const body = document.createElement("div");
    body.className = "task-body";
    body.addEventListener("click", () => openTaskSheet(task));

    const title = document.createElement("p");
    title.className = "task-title";
    title.textContent = task.title;

    const meta = document.createElement("p");
    meta.className = "task-meta";
    meta.textContent = `${task.category} · ${task.time}`;

    body.append(title, meta);
    li.append(checkBtn, body);

    if (allowDelete) {
      const delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "task-delete-btn pressable";
      delBtn.setAttribute("aria-label", `Delete ${task.title}`);
      delBtn.textContent = "✕";
      delBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        deleteTask(task.id, li);
      });
      li.append(delBtn);
    } else {
      const pill = document.createElement("span");
      pill.className = "task-pill";
      pill.textContent = task.pill;
      li.append(pill);
    }

    return li;
  }

  function renderTasks({ animate = false } = {}) {
    els.taskList.innerHTML = "";

    const total = state.tasks.length;
    const completed = state.tasks.filter((t) => t.done).length;
    const pct = total > 0 ? Math.round((completed / total) * 100) : 0;

    if (total === 0) {
      els.syncCountText.textContent = "No tasks for today";
    } else if (completed > 0) {
      els.syncCountText.textContent = `${completed} of ${total} completed`;
    } else {
      els.syncCountText.textContent =
        total === 1 ? "1 task for today" : `${total} tasks for today`;
    }

    els.emptyState.hidden = total > 0;

    state.tasks.forEach((task, index) => {
      els.taskList.append(
        createTaskCard(task, index, { animate, allowDelete: state.editMode })
      );
    });

    // Update Profile metrics
    els.statTotal.textContent = String(total);
    els.statDone.textContent = String(completed);
    els.statFocus.textContent = state.focusMode ? "On" : "Off";
    els.progressPercent.textContent = `${pct}%`;
    els.progressFill.style.width = `${pct}%`;

    renderCalendarTimeline();
    renderSearchResults();
  }

  function renderWeekStrip() {
    els.weekStrip.innerHTML = "";
    const today = new Date();
    for (let offset = -2; offset <= 4; offset++) {
      const d = new Date(today);
      d.setDate(today.getDate() + offset);
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `day-chip pressable${
        offset === state.selectedDayOffset ? " is-selected" : ""
      }`;
      btn.dataset.offset = String(offset);
      const label = d.toLocaleDateString(undefined, { weekday: "short" });
      btn.innerHTML = `<span>${escapeHtml(label)}</span><strong>${d.getDate()}</strong>`;
      btn.addEventListener("click", () => {
        state.selectedDayOffset = offset;
        renderWeekStrip();
        renderCalendarTimeline();
      });
      els.weekStrip.append(btn);
    }
  }

  function renderCalendarTimeline() {
    els.timelineList.innerHTML = "";
    const d = new Date();
    d.setDate(d.getDate() + state.selectedDayOffset);
    const headingDate = d.toLocaleDateString(undefined, {
      weekday: "long",
      month: "short",
      day: "numeric",
    });
    els.timelineHeading.textContent =
      state.selectedDayOffset === 0 ? `Today · ${headingDate}` : headingDate;

    const sorted = [...state.tasks].sort(compareTaskTime);
    if (!sorted.length) {
      const empty = document.createElement("li");
      empty.className = "timeline-row";
      empty.textContent = "No tasks scheduled.";
      els.timelineList.append(empty);
      return;
    }

    sorted.forEach((task) => {
      const li = document.createElement("li");
      li.className = `timeline-row theme-${task.theme}${task.done ? " is-done" : ""}`;
      li.innerHTML = `
        <span class="timeline-time">${escapeHtml(task.time)}</span>
        <span class="timeline-dot"></span>
        <span>${escapeHtml(task.title)}</span>
      `;
      els.timelineList.append(li);
    });
  }

  function renderSearchResults() {
    els.searchResults.innerHTML = "";
    const q = state.searchQuery.trim().toLowerCase();
    const matches = state.tasks.filter((task) => {
      const matchesFilter =
        state.searchFilter === "All" || task.pill === state.searchFilter;
      const matchesQuery =
        !q ||
        task.title.toLowerCase().includes(q) ||
        task.category.toLowerCase().includes(q) ||
        task.pill.toLowerCase().includes(q);
      return matchesFilter && matchesQuery;
    });

    if (!matches.length) {
      const empty = document.createElement("li");
      empty.className = "empty-state";
      empty.textContent = "No matching tasks.";
      els.searchResults.append(empty);
      return;
    }

    matches.forEach((task, index) => {
      els.searchResults.append(createTaskCard(task, index));
    });
  }

  /* ------------------------------------------------------------------------
     Task Actions
     ------------------------------------------------------------------------ */
  function toggleTaskDone(id) {
    const task = state.tasks.find((t) => t.id === id);
    if (!task) return;
    task.done = !task.done;
    saveTasks();
    renderTasks({ animate: false });
  }

  function deleteTask(id, cardEl) {
    if (cardEl) {
      cardEl.classList.add("is-removing");
      setTimeout(() => {
        state.tasks = state.tasks.filter((t) => t.id !== id);
        saveTasks();
        renderTasks({ animate: false });
      }, 220);
    } else {
      state.tasks = state.tasks.filter((t) => t.id !== id);
      saveTasks();
      renderTasks({ animate: false });
    }
  }

  function applyFocusModeUI() {
    els.focusToggle.setAttribute("aria-checked", String(state.focusMode));
    els.focusCard.classList.toggle("is-focus-on", state.focusMode);
    els.focusSubtext.textContent = state.focusMode
      ? "Notifications muted until 18:00"
      : "Mute notifications until 18:00";
    els.statFocus.textContent = state.focusMode ? "On" : "Off";
  }

  function toggleFocusMode() {
    state.focusMode = !state.focusMode;
    saveFocusMode(state.focusMode);
    applyFocusModeUI();
  }

  function replayEntrance({ banner = true, cards = true } = {}) {
    if (banner) {
      els.syncBanner.classList.remove("animate-in");
      void els.syncBanner.offsetWidth;
      els.syncBanner.classList.add("animate-in");
    }
    if (cards) {
      renderTasks({ animate: true });
    }
  }

  /* ------------------------------------------------------------------------
     Overflow Menu (Rule 5: anchored to top-right trigger button)
     ------------------------------------------------------------------------ */
  function openMenu() {
    els.overflowMenu.classList.add("is-open");
    els.overflowMenu.setAttribute("aria-hidden", "false");
    els.overflowBtn.setAttribute("aria-expanded", "true");
  }

  function closeMenu() {
    els.overflowMenu.classList.remove("is-open");
    els.overflowMenu.setAttribute("aria-hidden", "true");
    els.overflowBtn.setAttribute("aria-expanded", "false");
  }

  function toggleMenu() {
    if (els.overflowMenu.classList.contains("is-open")) {
      closeMenu();
    } else {
      openMenu();
    }
  }

  async function handleMenuAction(action) {
    closeMenu();

    if (action === "edit") {
      state.editMode = !state.editMode;
      els.editMenuLabel.textContent = state.editMode ? "Done editing" : "Edit list";
      renderTasks({ animate: false });
      showToast(state.editMode ? "Edit mode enabled" : "Edit mode off");
    } else if (action === "sort") {
      state.tasks.sort(compareTaskTime);
      saveTasks();
      replayEntrance({ banner: false, cards: true });
      showToast("Sorted tasks by time");
    } else if (action === "share") {
      const summary = state.tasks
        .map((t) => `${t.done ? "[x]" : "[ ]"} ${t.title} (${t.category} · ${t.time})`)
        .join("\n");
      if (navigator.share) {
        try {
          await navigator.share({ title: "Today's Tasks", text: summary });
          return;
        } catch {
          // User cancelled share sheet or unsupported; fall back silently
        }
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        try {
          await navigator.clipboard.writeText(summary);
          showToast("Copied today's tasks");
          return;
        } catch {
          // ignore
        }
      }
      showToast("Ready to share today's tasks");
    } else if (action === "delete-done") {
      const before = state.tasks.length;
      state.tasks = state.tasks.filter((t) => !t.done);
      const removed = before - state.tasks.length;
      saveTasks();
      renderTasks({ animate: false });
      showToast(
        removed > 0
          ? `Deleted ${removed} completed ${removed === 1 ? "task" : "tasks"}`
          : "No completed tasks to delete"
      );
    }
  }

  /* ------------------------------------------------------------------------
     Create / Edit Bottom Sheet
     ------------------------------------------------------------------------ */
  function syncAnytimeField() {
    const flexible = els.taskAnytimeInput.checked;
    els.taskTimeInput.disabled = flexible;
    els.taskTimeInput.style.opacity = flexible ? "0.45" : "1";
  }

  function openTaskSheet(existingTask = null) {
    closeMenu();

    if (existingTask && existingTask.id) {
      els.sheetTitle.textContent = "Edit task";
      els.submitTaskBtn.textContent = "Save changes";
      els.taskIdInput.value = existingTask.id;
      els.taskTitleInput.value = existingTask.title;
      els.taskCategoryInput.value = `${existingTask.category}|${existingTask.pill}|${existingTask.theme}`;

      const isTimed = /^\d{2}:\d{2}$/.test(existingTask.time);
      els.taskAnytimeInput.checked = !isTimed;
      els.taskTimeInput.value = isTimed ? existingTask.time : "18:00";
      els.deleteTaskSheetBtn.hidden = false;
    } else {
      els.sheetTitle.textContent = "New task";
      els.submitTaskBtn.textContent = "Add to Today";
      els.taskIdInput.value = "";
      els.taskForm.reset();
      els.taskAnytimeInput.checked = false;
      els.taskTimeInput.value = "18:00";
      els.deleteTaskSheetBtn.hidden = true;
    }

    syncAnytimeField();
    els.taskModalBackdrop.classList.add("is-open");
    els.taskModalBackdrop.setAttribute("aria-hidden", "false");
    setTimeout(() => els.taskTitleInput.focus(), 140);
  }

  function closeTaskSheet() {
    els.taskModalBackdrop.classList.remove("is-open");
    els.taskModalBackdrop.setAttribute("aria-hidden", "true");
  }

  /* ------------------------------------------------------------------------
     Bottom Navigation Tabs
     ------------------------------------------------------------------------ */
  function switchTab(tabName) {
    state.activeTab = tabName;
    closeMenu();

    const headers = {
      today: { date: formatTodayEyebrow(), title: "Today" },
      calendar: { date: formatMonthYear(), title: "Schedule" },
      search: { date: "Find quickly", title: "Search" },
      profile: { date: "Workspace", title: "Profile" },
    };
    const meta = headers[tabName] || headers.today;
    els.appDateLabel.textContent = meta.date;
    els.appScreenTitle.textContent = meta.title;

    els.navBtns.forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.tab === tabName);
    });

    els.tabPanels.forEach((panel) => {
      const match = panel.dataset.tabPanel === tabName;
      panel.hidden = !match;
      panel.classList.toggle("is-active", match);
    });

    if (tabName === "today") {
      replayEntrance({ banner: false, cards: true });
    }
  }

  /* ------------------------------------------------------------------------
     Android PWA Service Worker & Install Prompt
     ------------------------------------------------------------------------ */
  function setupPWA() {
    const isStandalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      window.navigator.standalone === true;

    if (isStandalone) {
      els.pwaStatusLabel.textContent = "Installed Android / Web App · Offline ready";
      els.installCard.hidden = true;
    }

    if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost" || location.hostname === "127.0.0.1")) {
      navigator.serviceWorker.register("./sw.js").catch(() => {
        // Ignore registration error when opened via file://
      });
    }

    window.addEventListener("beforeinstallprompt", (e) => {
      e.preventDefault();
      state.deferredInstallPrompt = e;
      els.installAppBtn.hidden = false;
      els.installHint.textContent =
        "Ready to install! Tap below to add Today as a full-screen Android app.";
    });

    window.addEventListener("appinstalled", () => {
      state.deferredInstallPrompt = null;
      els.installCard.hidden = true;
      els.pwaStatusLabel.textContent = "Installed App · Offline ready";
      showToast("Today app installed");
    });

    els.installAppBtn.addEventListener("click", async () => {
      if (!state.deferredInstallPrompt) return;
      state.deferredInstallPrompt.prompt();
      const { outcome } = await state.deferredInstallPrompt.userChoice;
      state.deferredInstallPrompt = null;
      els.installAppBtn.hidden = true;
      if (outcome === "accepted") {
        showToast("Installing Today app...");
      }
    });
  }

  /* ------------------------------------------------------------------------
     Event Binding
     ------------------------------------------------------------------------ */
  function bindEvents() {
    els.syncBanner.addEventListener("click", () => {
      replayEntrance({ banner: true, cards: true });
      showToast("All tasks synced locally");
    });

    els.focusToggle.addEventListener("click", toggleFocusMode);
    els.newTaskBtn.addEventListener("click", () => openTaskSheet());
    els.closeSheetBtn.addEventListener("click", closeTaskSheet);
    els.taskAnytimeInput.addEventListener("change", syncAnytimeField);

    els.taskModalBackdrop.addEventListener("click", (e) => {
      if (e.target === els.taskModalBackdrop) closeTaskSheet();
    });

    els.deleteTaskSheetBtn.addEventListener("click", () => {
      const id = els.taskIdInput.value;
      if (!id) return;
      closeTaskSheet();
      deleteTask(id);
      showToast("Task deleted");
    });

    els.taskForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const title = els.taskTitleInput.value.trim();
      if (!title) return;

      const [category, pill, theme] = els.taskCategoryInput.value.split("|");
      const time = els.taskAnytimeInput.checked
        ? "today"
        : els.taskTimeInput.value || "today";
      const existingId = els.taskIdInput.value;

      if (existingId) {
        const target = state.tasks.find((t) => t.id === existingId);
        if (target) {
          target.title = title;
          target.category = category;
          target.pill = pill;
          target.theme = theme;
          target.time = time;
        }
        saveTasks();
        closeTaskSheet();
        renderTasks({ animate: false });
        showToast("Task updated");
      } else {
        state.tasks.push({
          id: `t_${Date.now()}`,
          title,
          category,
          pill,
          time,
          theme,
          done: false,
        });
        saveTasks();
        closeTaskSheet();
        renderTasks({ animate: false });
        const lastCard = els.taskList.lastElementChild;
        if (lastCard) {
          lastCard.style.setProperty("--i", "0");
          lastCard.classList.add("animate-in");
        }
        showToast("Task added to Today");
      }
    });

    els.overflowBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      toggleMenu();
    });

    els.overflowMenu.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-action]");
      if (btn) handleMenuAction(btn.dataset.action);
    });

    document.addEventListener("click", (e) => {
      if (
        els.overflowMenu.classList.contains("is-open") &&
        !els.overflowMenu.contains(e.target) &&
        !els.overflowBtn.contains(e.target)
      ) {
        closeMenu();
      }
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        closeMenu();
        closeTaskSheet();
      }
    });

    els.navBtns.forEach((btn) => {
      btn.addEventListener("click", () => switchTab(btn.dataset.tab));
    });

    els.searchInput.addEventListener("input", (e) => {
      state.searchQuery = e.target.value;
      renderSearchResults();
    });

    els.filterChips.forEach((chip) => {
      chip.addEventListener("click", () => {
        state.searchFilter = chip.dataset.filter;
        els.filterChips.forEach((c) => c.classList.toggle("is-active", c === chip));
        renderSearchResults();
      });
    });

    const resetSampleTasks = () => {
      state.tasks = structuredClone(DEFAULT_TASKS);
      state.editMode = false;
      els.editMenuLabel.textContent = "Edit list";
      saveTasks();
      switchTab("today");
      replayEntrance({ banner: true, cards: true });
      showToast("Restored sample tasks");
    };

    els.restoreSampleBtn.addEventListener("click", resetSampleTasks);
    els.resetDemoBtn.addEventListener("click", resetSampleTasks);
  }

  /* ------------------------------------------------------------------------
     Init
     ------------------------------------------------------------------------ */
  els.appDateLabel.textContent = formatTodayEyebrow();
  applyFocusModeUI();
  renderWeekStrip();
  bindEvents();
  setupPWA();
  replayEntrance({ banner: true, cards: true });

  // Support Android App Shortcut ("New task")
  const params = new URLSearchParams(window.location.search);
  if (params.get("action") === "new") {
    setTimeout(() => openTaskSheet(), 250);
  }
})();
