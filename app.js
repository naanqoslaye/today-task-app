(() => {
  "use strict";

  const STORAGE_KEY = "today_motion_tasks_v1";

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

  // App state
  const state = {
    tasks: loadTasks(),
    focusMode: false,
    editMode: false,
    activeTab: "today",
    searchQuery: "",
    searchFilter: "All",
    rules: {
      easing: true,
      stagger: true,
      press: true,
      duration: true,
      origin: true,
    },
  };

  // DOM references
  const els = {
    body: document.body,
    modePills: document.querySelectorAll(".mode-pill"),
    activeBadge: document.getElementById("activeBadge"),
    activeBadgeText: document.getElementById("activeBadgeText"),
    ruleCheckboxes: document.querySelectorAll('input[data-rule]'),
    testBtns: document.querySelectorAll(".test-btn"),
    replayAllBtn: document.getElementById("replayAllBtn"),

    appDateLabel: document.getElementById("appDateLabel"),
    appScreenTitle: document.getElementById("appScreenTitle"),
    syncBanner: document.getElementById("syncBanner"),
    syncStatusTitle: document.getElementById("syncStatusTitle"),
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
    timelineList: document.getElementById("timelineList"),

    searchInput: document.getElementById("searchInput"),
    filterChips: document.querySelectorAll(".filter-chip"),
    searchResults: document.getElementById("searchResults"),

    statTotal: document.getElementById("statTotal"),
    statDone: document.getElementById("statDone"),
    statFocus: document.getElementById("statFocus"),

    taskModalBackdrop: document.getElementById("taskModalBackdrop"),
    closeSheetBtn: document.getElementById("closeSheetBtn"),
    newTaskForm: document.getElementById("newTaskForm"),
    taskTitleInput: document.getElementById("taskTitleInput"),
    taskCategoryInput: document.getElementById("taskCategoryInput"),
    taskTimeInput: document.getElementById("taskTimeInput"),

    appToast: document.getElementById("appToast"),
  };

  let toastTimer = null;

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
      // Ignore storage quota errors
    }
  }

  function showToast(message) {
    els.appToast.textContent = message;
    els.appToast.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      els.appToast.classList.remove("is-visible");
    }, 2200);
  }

  /* ------------------------------------------------------------------------
     Motion Rules Controller (Cheap vs Premium + Per-Rule Overrides)
     ------------------------------------------------------------------------ */
  function syncMotionAttributes() {
    const ruleKeys = Object.keys(state.rules);
    let enabledCount = 0;

    ruleKeys.forEach((key) => {
      const on = state.rules[key];
      if (on) enabledCount++;
      els.body.dataset[`rule${capitalize(key)}`] = on ? "on" : "off";
      const input = document.querySelector(`input[data-rule="${key}"]`);
      if (input) input.checked = on;
    });

    const isAllPremium = enabledCount === ruleKeys.length;
    const isAllCheap = enabledCount === 0;

    els.modePills.forEach((btn) => {
      const mode = btn.dataset.mode;
      const active =
        (mode === "premium" && isAllPremium) ||
        (mode === "cheap" && isAllCheap);
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", String(active));
    });

    if (isAllPremium) {
      els.activeBadge.classList.remove("is-cheap");
      els.activeBadge.querySelector(".badge-icon").textContent = "✓";
      els.activeBadgeText.textContent = "Premium";
    } else if (isAllCheap) {
      els.activeBadge.classList.add("is-cheap");
      els.activeBadge.querySelector(".badge-icon").textContent = "✕";
      els.activeBadgeText.textContent = "Cheap";
    } else {
      els.activeBadge.classList.remove("is-cheap");
      els.activeBadge.querySelector(".badge-icon").textContent = "✦";
      els.activeBadgeText.textContent = `Custom (${enabledCount}/5)`;
    }
  }

  function setGlobalMode(mode) {
    const value = mode === "premium";
    Object.keys(state.rules).forEach((key) => {
      state.rules[key] = value;
    });
    syncMotionAttributes();
    switchTab("today");
    replayEntrance({ banner: true, cards: true });
  }

  function capitalize(str) {
    return str.charAt(0).toUpperCase() + str.slice(1);
  }

  /* ------------------------------------------------------------------------
     Render Functions
     ------------------------------------------------------------------------ */
  function createTaskCardElement(task, index, { animate = false, allowDelete = false } = {}) {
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
      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <polyline points="20 6 9 17 4 12"></polyline>
      </svg>
    `;
    checkBtn.addEventListener("click", () => toggleTaskDone(task.id));

    const body = document.createElement("div");
    body.className = "task-body";
    body.addEventListener("click", () => toggleTaskDone(task.id));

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
      delBtn.addEventListener("click", () => deleteTask(task.id, li));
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
    const remaining = state.tasks.filter((t) => !t.done).length;
    const completed = total - remaining;

    els.syncCountText.textContent =
      total === 1 ? "1 task for today" : `${total} tasks for today`;

    els.emptyState.hidden = total > 0;

    state.tasks.forEach((task, index) => {
      const card = createTaskCardElement(task, index, {
        animate,
        allowDelete: state.editMode,
      });
      els.taskList.append(card);
    });

    // Update Profile stats & secondary tabs
    els.statTotal.textContent = String(total);
    els.statDone.textContent = String(completed);
    els.statFocus.textContent = state.focusMode ? "On" : "Off";

    renderCalendarTimeline();
    renderSearchResults();
  }

  function renderCalendarTimeline() {
    els.timelineList.innerHTML = "";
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
      li.className = `timeline-row theme-${task.theme}`;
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
      els.searchResults.append(createTaskCardElement(task, index));
    });
  }

  function escapeHtml(str) {
    return str
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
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
      const delay = state.rules.duration ? 220 : 600;
      setTimeout(() => {
        state.tasks = state.tasks.filter((t) => t.id !== id);
        saveTasks();
        renderTasks({ animate: false });
      }, delay);
    } else {
      state.tasks = state.tasks.filter((t) => t.id !== id);
      saveTasks();
      renderTasks({ animate: false });
    }
  }

  function compareTaskTime(a, b) {
    const parseMinutes = (timeStr) => {
      const match = /^(\d{1,2}):(\d{2})$/.exec(String(timeStr).trim());
      if (!match) return 24 * 60 + 1; // "today" goes after timed items
      return parseInt(match[1], 10) * 60 + parseInt(match[2], 10);
    };
    return parseMinutes(a.time) - parseMinutes(b.time);
  }

  function toggleFocusMode(forceState) {
    state.focusMode =
      typeof forceState === "boolean" ? forceState : !state.focusMode;
    els.focusToggle.setAttribute("aria-checked", String(state.focusMode));
    els.focusCard.classList.toggle("is-focus-on", state.focusMode);
    els.focusSubtext.textContent = state.focusMode
      ? "Notifications muted until 18:00"
      : "Mute notifications until 18:00";
    els.statFocus.textContent = state.focusMode ? "On" : "Off";
  }

  /* ------------------------------------------------------------------------
     Animations & Live Demos for Rules 1–5
     ------------------------------------------------------------------------ */
  function replayEntrance({ banner = true, cards = true } = {}) {
    if (banner) {
      els.syncBanner.classList.remove("animate-in");
      void els.syncBanner.offsetWidth; // force reflow
      els.syncBanner.classList.add("animate-in");
    }
    if (cards) {
      renderTasks({ animate: true });
    }
  }

  function runRuleDemo(demo) {
    closeMenu();
    switchTab("today");

    switch (demo) {
      case "easing":
        replayEntrance({ banner: true, cards: false });
        break;
      case "stagger":
        replayEntrance({ banner: false, cards: true });
        break;
      case "press":
        // Visually press & release the "+ New task" button
        els.newTaskBtn.classList.remove("is-pressed");
        void els.newTaskBtn.offsetWidth;
        els.newTaskBtn.classList.add("is-pressed");
        setTimeout(() => {
          els.newTaskBtn.classList.remove("is-pressed");
        }, 170);
        break;
      case "duration":
        toggleFocusMode();
        break;
      case "origin":
        toggleMenu();
        break;
    }
  }

  /* ------------------------------------------------------------------------
     Overflow Menu (Rule 5)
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

  function handleMenuAction(action) {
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
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(summary).then(
          () => showToast("Today’s list copied to clipboard"),
          () => showToast("Ready to share Today’s list")
        );
      } else {
        showToast("Ready to share Today’s list");
      }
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
     New Task Sheet Modal
     ------------------------------------------------------------------------ */
  function openTaskSheet() {
    closeMenu();
    els.taskModalBackdrop.classList.add("is-open");
    els.taskModalBackdrop.setAttribute("aria-hidden", "false");
    setTimeout(() => els.taskTitleInput.focus(), 120);
  }

  function closeTaskSheet() {
    els.taskModalBackdrop.classList.remove("is-open");
    els.taskModalBackdrop.setAttribute("aria-hidden", "true");
    els.newTaskForm.reset();
    els.taskTimeInput.value = "18:30";
  }

  /* ------------------------------------------------------------------------
     Bottom Navigation Tabs
     ------------------------------------------------------------------------ */
  const TAB_TITLES = {
    today: { date: "Wednesday, 10 Dec", title: "Today" },
    calendar: { date: "December 2026", title: "Schedule" },
    search: { date: "Find quickly", title: "Search" },
    profile: { date: "Workspace", title: "Profile" },
  };

  function switchTab(tabName) {
    state.activeTab = tabName;
    closeMenu();

    const meta = TAB_TITLES[tabName] || TAB_TITLES.today;
    els.appDateLabel.textContent = meta.date;
    els.appScreenTitle.textContent = meta.title;

    els.navBtns.forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.tab === tabName);
    });

    els.tabPanels.forEach((panel) => {
      const isMatch = panel.dataset.tabPanel === tabName;
      panel.hidden = !isMatch;
      panel.classList.toggle("is-active", isMatch);
    });
  }

  /* ------------------------------------------------------------------------
     Event Listeners
     ------------------------------------------------------------------------ */
  function bindEvents() {
    // Global Cheap vs Premium mode pills
    els.modePills.forEach((btn) => {
      btn.addEventListener("click", () => setGlobalMode(btn.dataset.mode));
    });

    // Individual rule switches
    els.ruleCheckboxes.forEach((checkbox) => {
      checkbox.addEventListener("change", (e) => {
        const key = e.target.dataset.rule;
        state.rules[key] = e.target.checked;
        syncMotionAttributes();
      });
    });

    // Individual Test buttons
    els.testBtns.forEach((btn) => {
      btn.addEventListener("click", () => runRuleDemo(btn.dataset.demo));
    });

    // Replay all entrance animations
    els.replayAllBtn.addEventListener("click", () => {
      switchTab("today");
      replayEntrance({ banner: true, cards: true });
    });

    // Focus mode toggle
    els.focusToggle.addEventListener("click", () => toggleFocusMode());

    // New task modal
    els.newTaskBtn.addEventListener("click", openTaskSheet);
    els.closeSheetBtn.addEventListener("click", closeTaskSheet);
    els.taskModalBackdrop.addEventListener("click", (e) => {
      if (e.target === els.taskModalBackdrop) closeTaskSheet();
    });

    els.newTaskForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const title = els.taskTitleInput.value.trim();
      if (!title) return;
      const [category, pill, theme] = els.taskCategoryInput.value.split("|");
      const time = els.taskTimeInput.value.trim() || "today";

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

      // Animate just the newly added card in
      const lastCard = els.taskList.lastElementChild;
      if (lastCard) {
        lastCard.style.setProperty("--i", "0");
        lastCard.classList.add("animate-in");
      }
      showToast("Task added to Today");
    });

    // Overflow menu
    els.overflowBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      toggleMenu();
    });

    els.overflowMenu.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-action]");
      if (!btn) return;
      handleMenuAction(btn.dataset.action);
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

    // Bottom navigation
    els.navBtns.forEach((btn) => {
      btn.addEventListener("click", () => switchTab(btn.dataset.tab));
    });

    // Calendar day selector
    els.weekStrip.addEventListener("click", (e) => {
      const chip = e.target.closest(".day-chip");
      if (!chip) return;
      els.weekStrip
        .querySelectorAll(".day-chip")
        .forEach((c) => c.classList.remove("is-selected"));
      chip.classList.add("is-selected");
      showToast(`Viewing ${chip.dataset.day}`);
    });

    // Search & filter
    els.searchInput.addEventListener("input", (e) => {
      state.searchQuery = e.target.value;
      renderSearchResults();
    });

    els.filterChips.forEach((chip) => {
      chip.addEventListener("click", () => {
        state.searchFilter = chip.dataset.filter;
        els.filterChips.forEach((c) => c.classList.remove("is-active"));
        chip.classList.add("is-active");
        renderSearchResults();
      });
    });

    // Restore / reset demo tasks
    const resetDemo = () => {
      state.tasks = structuredClone(DEFAULT_TASKS);
      state.editMode = false;
      els.editMenuLabel.textContent = "Edit list";
      saveTasks();
      switchTab("today");
      replayEntrance({ banner: true, cards: true });
      showToast("Restored 5 demo tasks");
    };

    els.restoreSampleBtn.addEventListener("click", resetDemo);
    els.resetDemoBtn.addEventListener("click", resetDemo);
  }

  /* ------------------------------------------------------------------------
     Init
     ------------------------------------------------------------------------ */
  syncMotionAttributes();
  bindEvents();
  replayEntrance({ banner: true, cards: true });
})();
