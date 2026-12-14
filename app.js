(() => {
  "use strict";

  const STORAGE_KEY = "today_tasks_premium_v2";
  const FOCUS_KEY = "today_focus_mode_v2";
  const PROFILES_KEY = "today_profiles_v3";
  const ACTIVE_PROFILE_KEY = "today_active_profile_v3";

  /* ------------------------------------------------------------------------
     Local Date Helpers (Timezone-Safe YYYY-MM-DD)
     ------------------------------------------------------------------------ */
  function toDateKey(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const d = String(date.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }

  function parseDateKey(key) {
    const [y, m, d] = String(key).split("-").map(Number);
    return new Date(y, (m || 1) - 1, d || 1);
  }

  function todayKey() {
    return toDateKey(new Date());
  }

  function addDaysToKey(key, days) {
    const d = parseDateKey(key);
    d.setDate(d.getDate() + days);
    return toDateKey(d);
  }

  function formatTodayEyebrow() {
    const now = new Date();
    const weekday = now.toLocaleDateString(undefined, { weekday: "long" });
    const day = now.getDate();
    const month = now.toLocaleDateString(undefined, { month: "short" });
    return `${weekday}, ${day} ${month}`;
  }

  function formatShortDate(key) {
    const d = parseDateKey(key);
    return `${d.getDate()} ${d.toLocaleDateString(undefined, { month: "short" })}`;
  }

  function formatSelectedDateHeading(key) {
    const today = todayKey();
    const d = parseDateKey(key);
    const nice = d.toLocaleDateString(undefined, {
      weekday: "short",
      day: "numeric",
      month: "short",
    });
    if (key === today) return `Today · ${nice}`;
    if (key === addDaysToKey(today, 1)) return `Tomorrow · ${nice}`;
    if (key === addDaysToKey(today, -1)) return `Yesterday · ${nice}`;
    return d.toLocaleDateString(undefined, {
      weekday: "long",
      day: "numeric",
      month: "short",
    });
  }

  function getInitials(name) {
    const parts = String(name || "T")
      .trim()
      .split(/\s+/)
      .filter(Boolean);
    if (!parts.length) return "T";
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  function createDefaultTasks() {
    const today = todayKey();
    return [
      {
        id: "t1",
        title: "Send invoice to Studio Nord",
        category: "Work",
        pill: "Work",
        time: "10:00",
        date: today,
        theme: "blue",
        done: false,
      },
      {
        id: "t2",
        title: "Review homepage copy",
        category: "Work",
        pill: "Work",
        time: "11:30",
        date: today,
        theme: "blue",
        done: false,
      },
      {
        id: "t3",
        title: "Call Marta about the trip",
        category: "Personal",
        pill: "Home",
        time: "15:00",
        date: today,
        theme: "coral",
        done: false,
      },
      {
        id: "t4",
        title: "Book flights to Lisbon",
        category: "Travel",
        pill: "Trip",
        time: "today",
        date: today,
        theme: "green",
        done: false,
      },
      {
        id: "t5",
        title: "Update portfolio case study",
        category: "Design",
        pill: "Design",
        time: "17:00",
        date: today,
        theme: "purple",
        done: false,
      },
    ];
  }

  const DEFAULT_PROFILES = [
    {
      id: "p1",
      name: "Today Workspace",
      role: "Personal · Local sync",
      color: "blue",
    },
  ];

  const nowDate = new Date();
  const initialProfiles = loadProfiles();

  const state = {
    tasks: loadTasks(),
    focusMode: loadFocusMode(),
    profiles: initialProfiles,
    activeProfileId: loadActiveProfileId(initialProfiles),
    editMode: false,
    activeTab: "today",
    searchQuery: "",
    searchFilter: "All",
    viewYear: nowDate.getFullYear(),
    viewMonth: nowDate.getMonth(),
    selectedDateKey: todayKey(),
    selectedProfileColor: "blue",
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

    // Full-Month Schedule
    prevMonthBtn: document.getElementById("prevMonthBtn"),
    nextMonthBtn: document.getElementById("nextMonthBtn"),
    calendarMonthLabel: document.getElementById("calendarMonthLabel"),
    jumpTodayBtn: document.getElementById("jumpTodayBtn"),
    monthGrid: document.getElementById("monthGrid"),
    selectedDateHeading: document.getElementById("selectedDateHeading"),
    selectedDateCount: document.getElementById("selectedDateCount"),
    addScheduleTaskBtn: document.getElementById("addScheduleTaskBtn"),
    scheduleTaskList: document.getElementById("scheduleTaskList"),
    scheduleEmpty: document.getElementById("scheduleEmpty"),

    // Search
    searchInput: document.getElementById("searchInput"),
    filterChips: document.querySelectorAll(".filter-chip"),
    searchResults: document.getElementById("searchResults"),

    // Profile & Saved Names
    activeProfileAvatar: document.getElementById("activeProfileAvatar"),
    activeProfileName: document.getElementById("activeProfileName"),
    activeProfileRole: document.getElementById("activeProfileRole"),
    editActiveProfileBtn: document.getElementById("editActiveProfileBtn"),
    addNameBtn: document.getElementById("addNameBtn"),
    namesList: document.getElementById("namesList"),

    statTotal: document.getElementById("statTotal"),
    statDone: document.getElementById("statDone"),
    statFocus: document.getElementById("statFocus"),
    progressPercent: document.getElementById("progressPercent"),
    progressFill: document.getElementById("progressFill"),
    installCard: document.getElementById("installCard"),
    installHint: document.getElementById("installHint"),
    installAppBtn: document.getElementById("installAppBtn"),

    // Task Bottom Sheet
    taskModalBackdrop: document.getElementById("taskModalBackdrop"),
    sheetTitle: document.getElementById("sheetTitle"),
    closeSheetBtn: document.getElementById("closeSheetBtn"),
    taskForm: document.getElementById("taskForm"),
    taskIdInput: document.getElementById("taskIdInput"),
    taskTitleInput: document.getElementById("taskTitleInput"),
    taskDateInput: document.getElementById("taskDateInput"),
    taskCategoryInput: document.getElementById("taskCategoryInput"),
    taskTimeInput: document.getElementById("taskTimeInput"),
    taskAnytimeInput: document.getElementById("taskAnytimeInput"),
    deleteTaskSheetBtn: document.getElementById("deleteTaskSheetBtn"),
    submitTaskBtn: document.getElementById("submitTaskBtn"),

    // Profile Bottom Sheet
    profileModalBackdrop: document.getElementById("profileModalBackdrop"),
    profileSheetTitle: document.getElementById("profileSheetTitle"),
    closeProfileSheetBtn: document.getElementById("closeProfileSheetBtn"),
    profileForm: document.getElementById("profileForm"),
    profileIdInput: document.getElementById("profileIdInput"),
    profileNameInput: document.getElementById("profileNameInput"),
    profileRoleInput: document.getElementById("profileRoleInput"),
    profileColorSwatches: document.querySelectorAll("#profileColorSwatches .swatch"),
    deleteProfileBtn: document.getElementById("deleteProfileBtn"),
    submitProfileBtn: document.getElementById("submitProfileBtn"),

    appToast: document.getElementById("appToast"),
  };

  let toastTimer = null;

  /* ------------------------------------------------------------------------
     Persistence
     ------------------------------------------------------------------------ */
  function loadTasks() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return createDefaultTasks();
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return createDefaultTasks();
      const fallbackDate = todayKey();
      return parsed.map((t) => ({
        ...t,
        date: t.date && /^\d{4}-\d{2}-\d{2}$/.test(t.date) ? t.date : fallbackDate,
      }));
    } catch {
      return createDefaultTasks();
    }
  }

  function saveTasks() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state.tasks));
    } catch {
      // ignore storage errors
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
      // ignore
    }
  }

  function loadProfiles() {
    try {
      const raw = localStorage.getItem(PROFILES_KEY);
      if (!raw) return structuredClone(DEFAULT_PROFILES);
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) && parsed.length
        ? parsed
        : structuredClone(DEFAULT_PROFILES);
    } catch {
      return structuredClone(DEFAULT_PROFILES);
    }
  }

  function saveProfiles() {
    try {
      localStorage.setItem(PROFILES_KEY, JSON.stringify(state.profiles));
      localStorage.setItem(ACTIVE_PROFILE_KEY, state.activeProfileId);
    } catch {
      // ignore
    }
  }

  function loadActiveProfileId(profiles) {
    try {
      const saved = localStorage.getItem(ACTIVE_PROFILE_KEY);
      if (saved && profiles.some((p) => p.id === saved)) return saved;
    } catch {
      // ignore
    }
    return profiles[0].id;
  }

  function getActiveProfile() {
    return (
      state.profiles.find((p) => p.id === state.activeProfileId) ||
      state.profiles[0]
    );
  }

  function showToast(message) {
    els.appToast.textContent = message;
    els.appToast.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      els.appToast.classList.remove("is-visible");
    }, 2200);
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
     Task Card Component & Rendering
     ------------------------------------------------------------------------ */
  function createTaskCard(
    task,
    index,
    { animate = false, allowDelete = false, showDate = false } = {}
  ) {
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
    const dateSuffix =
      showDate && task.date !== todayKey() ? ` · ${formatShortDate(task.date)}` : "";
    meta.textContent = `${task.category} · ${task.time}${dateSuffix}`;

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

  function renderAll({ animateToday = false, animateSchedule = false } = {}) {
    renderTodayList({ animate: animateToday });
    renderMonthCalendar();
    renderSelectedDayTasks({ animate: animateSchedule });
    renderSearchResults();
    renderProfileMetrics();
  }

  function renderTodayList({ animate = false } = {}) {
    els.taskList.innerHTML = "";
    const today = todayKey();
    const todayTasks = state.tasks.filter((t) => t.date === today);

    const total = todayTasks.length;
    const completed = todayTasks.filter((t) => t.done).length;

    if (total === 0) {
      els.syncCountText.textContent = "No tasks for today";
    } else if (completed > 0) {
      els.syncCountText.textContent = `${completed} of ${total} completed`;
    } else {
      els.syncCountText.textContent =
        total === 1 ? "1 task for today" : `${total} tasks for today`;
    }

    els.emptyState.hidden = total > 0;

    todayTasks.forEach((task, index) => {
      els.taskList.append(
        createTaskCard(task, index, { animate, allowDelete: state.editMode })
      );
    });
  }

  /* ------------------------------------------------------------------------
     Full-Month Schedule Calendar
     ------------------------------------------------------------------------ */
  function renderMonthCalendar() {
    const year = state.viewYear;
    const month = state.viewMonth;
    const today = todayKey();

    const monthDate = new Date(year, month, 1);
    const monthTitle = monthDate.toLocaleDateString(undefined, {
      month: "long",
      year: "numeric",
    });
    els.calendarMonthLabel.textContent = monthTitle;

    if (state.activeTab === "calendar") {
      els.appDateLabel.textContent = monthTitle;
    }

    const currentNow = new Date();
    const isViewingCurrentToday =
      year === currentNow.getFullYear() &&
      month === currentNow.getMonth() &&
      state.selectedDateKey === today;
    els.jumpTodayBtn.hidden = isViewingCurrentToday;

    // Group task themes by date key for calendar dots
    const themesByDate = new Map();
    state.tasks.forEach((t) => {
      if (!themesByDate.has(t.date)) themesByDate.set(t.date, []);
      themesByDate.get(t.date).push(t.theme);
    });

    // Monday-first grid: Mon=0 ... Sun=6
    const firstWeekday = (monthDate.getDay() + 6) % 7;
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const totalCells = Math.ceil((firstWeekday + daysInMonth) / 7) * 7;

    els.monthGrid.innerHTML = "";

    for (let cell = 0; cell < totalCells; cell++) {
      const dayNum = cell - firstWeekday + 1;
      const cellDate = new Date(year, month, dayNum);
      const key = toDateKey(cellDate);
      const isOutside = cellDate.getMonth() !== month;
      const isToday = key === today;
      const isSelected = key === state.selectedDateKey;

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `cal-day${isOutside ? " is-outside" : ""}${
        isToday ? " is-today" : ""
      }${isSelected ? " is-selected" : ""}`;
      btn.dataset.date = key;
      btn.setAttribute("aria-label", formatSelectedDateHeading(key));
      btn.setAttribute("aria-pressed", String(isSelected));

      const numSpan = document.createElement("span");
      numSpan.className = "cal-day-num";
      numSpan.textContent = String(cellDate.getDate());
      btn.append(numSpan);

      const dotsWrap = document.createElement("span");
      dotsWrap.className = "cal-dots";
      const themes = themesByDate.get(key) || [];
      themes.slice(0, 3).forEach((theme) => {
        const dot = document.createElement("span");
        dot.className = `cal-dot cal-dot-${theme}`;
        dotsWrap.append(dot);
      });
      btn.append(dotsWrap);

      btn.addEventListener("click", () => {
        state.selectedDateKey = key;
        if (isOutside) {
          state.viewYear = cellDate.getFullYear();
          state.viewMonth = cellDate.getMonth();
        }
        renderMonthCalendar();
        renderSelectedDayTasks({ animate: true });
      });

      els.monthGrid.append(btn);
    }
  }

  function renderSelectedDayTasks({ animate = false } = {}) {
    const key = state.selectedDateKey;
    const dayTasks = state.tasks
      .filter((t) => t.date === key)
      .sort(compareTaskTime);

    els.selectedDateHeading.textContent = formatSelectedDateHeading(key);
    els.selectedDateCount.textContent =
      dayTasks.length === 0
        ? "No tasks scheduled"
        : dayTasks.length === 1
        ? "1 task scheduled · tap to edit"
        : `${dayTasks.length} tasks scheduled · tap to edit`;

    els.scheduleTaskList.innerHTML = "";
    els.scheduleEmpty.hidden = dayTasks.length > 0;

    dayTasks.forEach((task, index) => {
      els.scheduleTaskList.append(
        createTaskCard(task, index, { animate, allowDelete: state.editMode })
      );
    });
  }

  function changeMonth(delta) {
    const next = new Date(state.viewYear, state.viewMonth + delta, 1);
    state.viewYear = next.getFullYear();
    state.viewMonth = next.getMonth();
    // Move selection to the 1st of the viewed month (or today if current month)
    const now = new Date();
    if (
      state.viewYear === now.getFullYear() &&
      state.viewMonth === now.getMonth()
    ) {
      state.selectedDateKey = todayKey();
    } else {
      state.selectedDateKey = toDateKey(next);
    }
    renderMonthCalendar();
    renderSelectedDayTasks({ animate: true });
  }

  /* ------------------------------------------------------------------------
     Search
     ------------------------------------------------------------------------ */
  function renderSearchResults() {
    els.searchResults.innerHTML = "";
    const q = state.searchQuery.trim().toLowerCase();
    const matches = state.tasks
      .filter((task) => {
        const matchesFilter =
          state.searchFilter === "All" || task.pill === state.searchFilter;
        const matchesQuery =
          !q ||
          task.title.toLowerCase().includes(q) ||
          task.category.toLowerCase().includes(q) ||
          task.pill.toLowerCase().includes(q) ||
          task.date.includes(q);
        return matchesFilter && matchesQuery;
      })
      .sort((a, b) => a.date.localeCompare(b.date) || compareTaskTime(a, b));

    if (!matches.length) {
      const empty = document.createElement("li");
      empty.className = "empty-state";
      empty.textContent = "No matching tasks.";
      els.searchResults.append(empty);
      return;
    }

    matches.forEach((task, index) => {
      els.searchResults.append(createTaskCard(task, index, { showDate: true }));
    });
  }

  /* ------------------------------------------------------------------------
     Profile & Saved Names Directory
     ------------------------------------------------------------------------ */
  function renderProfiles() {
    const active = getActiveProfile();

    els.activeProfileAvatar.className = `profile-avatar avatar-${active.color || "blue"}`;
    els.activeProfileAvatar.textContent = getInitials(active.name);
    els.activeProfileName.textContent = active.name;
    els.activeProfileRole.textContent = active.role || "Personal · Local sync";

    els.namesList.innerHTML = "";
    state.profiles.forEach((profile) => {
      const isActive = profile.id === active.id;
      const li = document.createElement("li");
      li.className = `name-row${isActive ? " is-active" : ""}`;

      const selectBtn = document.createElement("button");
      selectBtn.type = "button";
      selectBtn.className = "name-select-btn";
      selectBtn.addEventListener("click", () => {
        if (state.activeProfileId === profile.id) return;
        state.activeProfileId = profile.id;
        saveProfiles();
        renderProfiles();
        showToast(`Switched to ${profile.name}`);
      });

      const avatar = document.createElement("span");
      avatar.className = `name-mini-avatar avatar-${profile.color || "blue"}`;
      avatar.textContent = getInitials(profile.name);

      const textWrap = document.createElement("div");
      textWrap.className = "name-text";

      const label = document.createElement("p");
      label.className = "name-label";
      label.textContent = profile.name;

      if (isActive) {
        const badge = document.createElement("span");
        badge.className = "name-active-badge";
        badge.textContent = "Active";
        label.append(badge);
      }

      const role = document.createElement("p");
      role.className = "name-role";
      role.textContent = profile.role || "Personal";

      textWrap.append(label, role);
      selectBtn.append(avatar, textWrap);

      const editBtn = document.createElement("button");
      editBtn.type = "button";
      editBtn.className = "name-edit-btn pressable";
      editBtn.textContent = "Edit";
      editBtn.setAttribute("aria-label", `Edit ${profile.name}`);
      editBtn.addEventListener("click", () => openProfileSheet(profile));

      li.append(selectBtn, editBtn);
      els.namesList.append(li);
    });
  }

  function renderProfileMetrics() {
    const total = state.tasks.length;
    const completed = state.tasks.filter((t) => t.done).length;
    const pct = total > 0 ? Math.round((completed / total) * 100) : 0;

    els.statTotal.textContent = String(total);
    els.statDone.textContent = String(completed);
    els.statFocus.textContent = state.focusMode ? "On" : "Off";
    els.progressPercent.textContent = `${pct}%`;
    els.progressFill.style.width = `${pct}%`;
  }

  function setSelectedProfileColor(color) {
    state.selectedProfileColor = color || "blue";
    els.profileColorSwatches.forEach((swatch) => {
      swatch.classList.toggle(
        "is-selected",
        swatch.dataset.color === state.selectedProfileColor
      );
    });
  }

  function openProfileSheet(profile = null) {
    closeMenu();
    if (profile && profile.id) {
      els.profileSheetTitle.textContent = "Edit profile";
      els.submitProfileBtn.textContent = "Save changes";
      els.profileIdInput.value = profile.id;
      els.profileNameInput.value = profile.name;
      els.profileRoleInput.value = profile.role || "";
      setSelectedProfileColor(profile.color || "blue");
      els.deleteProfileBtn.hidden = state.profiles.length <= 1;
    } else {
      els.profileSheetTitle.textContent = "Add name";
      els.submitProfileBtn.textContent = "Add name";
      els.profileIdInput.value = "";
      els.profileForm.reset();
      setSelectedProfileColor("blue");
      els.deleteProfileBtn.hidden = true;
    }

    els.profileModalBackdrop.classList.add("is-open");
    els.profileModalBackdrop.setAttribute("aria-hidden", "false");
    setTimeout(() => els.profileNameInput.focus({ preventScroll: true }), 270);
  }

  function closeProfileSheet() {
    els.profileModalBackdrop.classList.remove("is-open");
    els.profileModalBackdrop.setAttribute("aria-hidden", "true");
  }

  /* ------------------------------------------------------------------------
     Task Actions
     ------------------------------------------------------------------------ */
  function toggleTaskDone(id) {
    const task = state.tasks.find((t) => t.id === id);
    if (!task) return;
    task.done = !task.done;
    saveTasks();
    renderAll();
  }

  function deleteTask(id, cardEl) {
    if (cardEl) {
      cardEl.classList.add("is-removing");
      setTimeout(() => {
        state.tasks = state.tasks.filter((t) => t.id !== id);
        saveTasks();
        renderAll();
      }, 220);
    } else {
      state.tasks = state.tasks.filter((t) => t.id !== id);
      saveTasks();
      renderAll();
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
      renderTodayList({ animate: true });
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
      renderAll();
      showToast(state.editMode ? "Edit mode enabled" : "Edit mode off");
    } else if (action === "sort") {
      state.tasks.sort((a, b) => a.date.localeCompare(b.date) || compareTaskTime(a, b));
      saveTasks();
      renderAll({
        animateToday: state.activeTab === "today",
        animateSchedule: state.activeTab === "calendar",
      });
      showToast("Sorted tasks by time");
    } else if (action === "share") {
      const targetDate =
        state.activeTab === "calendar" ? state.selectedDateKey : todayKey();
      const list = state.tasks.filter((t) => t.date === targetDate);
      const summary = (list.length ? list : state.tasks)
        .map(
          (t) =>
            `${t.done ? "[x]" : "[ ]"} ${t.title} (${t.category} · ${t.time} · ${t.date})`
        )
        .join("\n");
      if (navigator.share) {
        try {
          await navigator.share({ title: "Today's Tasks", text: summary });
          return;
        } catch {
          // fall back
        }
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        try {
          await navigator.clipboard.writeText(summary);
          showToast("Copied tasks to clipboard");
          return;
        } catch {
          // ignore
        }
      }
      showToast("Ready to share tasks");
    } else if (action === "delete-done") {
      const before = state.tasks.length;
      state.tasks = state.tasks.filter((t) => !t.done);
      const removed = before - state.tasks.length;
      saveTasks();
      renderAll();
      showToast(
        removed > 0
          ? `Deleted ${removed} completed ${removed === 1 ? "task" : "tasks"}`
          : "No completed tasks to delete"
      );
    }
  }

  /* ------------------------------------------------------------------------
     Create / Edit Task Bottom Sheet
     ------------------------------------------------------------------------ */
  function syncAnytimeField() {
    const flexible = els.taskAnytimeInput.checked;
    els.taskTimeInput.disabled = flexible;
    els.taskTimeInput.style.opacity = flexible ? "0.45" : "1";
  }

  function openTaskSheet(existingTask = null, defaultDate = null) {
    closeMenu();

    if (existingTask && existingTask.id) {
      els.sheetTitle.textContent = "Edit task";
      els.submitTaskBtn.textContent = "Save changes";
      els.taskIdInput.value = existingTask.id;
      els.taskTitleInput.value = existingTask.title;
      els.taskDateInput.value = existingTask.date || todayKey();
      els.taskCategoryInput.value = `${existingTask.category}|${existingTask.pill}|${existingTask.theme}`;

      const isTimed = /^\d{2}:\d{2}$/.test(existingTask.time);
      els.taskAnytimeInput.checked = !isTimed;
      els.taskTimeInput.value = isTimed ? existingTask.time : "18:00";
      els.deleteTaskSheetBtn.hidden = false;
    } else {
      const targetDate = defaultDate || todayKey();
      els.sheetTitle.textContent =
        targetDate === todayKey()
          ? "New task"
          : `New task · ${formatShortDate(targetDate)}`;
      els.submitTaskBtn.textContent =
        targetDate === todayKey() ? "Add to Today" : "Add to Schedule";
      els.taskIdInput.value = "";
      els.taskForm.reset();
      els.taskDateInput.value = targetDate;
      els.taskAnytimeInput.checked = false;
      els.taskTimeInput.value = "18:00";
      els.deleteTaskSheetBtn.hidden = true;
    }

    syncAnytimeField();
    els.taskModalBackdrop.classList.add("is-open");
    els.taskModalBackdrop.setAttribute("aria-hidden", "false");
    setTimeout(() => els.taskTitleInput.focus({ preventScroll: true }), 270);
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

    const monthTitle = new Date(state.viewYear, state.viewMonth, 1).toLocaleDateString(
      undefined,
      { month: "long", year: "numeric" }
    );

    const headers = {
      today: { date: formatTodayEyebrow(), title: "Today" },
      calendar: { date: monthTitle, title: "Schedule" },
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
    } else if (tabName === "calendar") {
      renderMonthCalendar();
      renderSelectedDayTasks({ animate: true });
    } else if (tabName === "profile") {
      renderProfiles();
      renderProfileMetrics();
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
      els.installCard.hidden = true;
    }

    if (
      "serviceWorker" in navigator &&
      (location.protocol === "https:" ||
        location.hostname === "localhost" ||
        location.hostname === "127.0.0.1")
    ) {
      navigator.serviceWorker.register("./sw.js").catch(() => {
        // Ignore when opened via file://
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
    els.newTaskBtn.addEventListener("click", () => openTaskSheet(null, todayKey()));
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
      const date = els.taskDateInput.value || todayKey();
      const time = els.taskAnytimeInput.checked
        ? date === todayKey()
          ? "today"
          : "anytime"
        : els.taskTimeInput.value || "anytime";
      const existingId = els.taskIdInput.value;

      if (existingId) {
        const target = state.tasks.find((t) => t.id === existingId);
        if (target) {
          target.title = title;
          target.category = category;
          target.pill = pill;
          target.theme = theme;
          target.date = date;
          target.time = time;
        }
        saveTasks();
        closeTaskSheet();

        // Sync calendar view to updated date when on Schedule tab
        if (state.activeTab === "calendar") {
          const parsed = parseDateKey(date);
          state.selectedDateKey = date;
          state.viewYear = parsed.getFullYear();
          state.viewMonth = parsed.getMonth();
        }
        renderAll();
        showToast("Task updated");
      } else {
        state.tasks.push({
          id: `t_${Date.now()}`,
          title,
          category,
          pill,
          theme,
          date,
          time,
          done: false,
        });
        saveTasks();
        closeTaskSheet();

        if (state.activeTab === "calendar") {
          const parsed = parseDateKey(date);
          state.selectedDateKey = date;
          state.viewYear = parsed.getFullYear();
          state.viewMonth = parsed.getMonth();
        }
        renderAll({
          animateToday: state.activeTab === "today" && date === todayKey(),
          animateSchedule: state.activeTab === "calendar",
        });
        showToast(
          date === todayKey()
            ? "Task added to Today"
            : `Scheduled for ${formatShortDate(date)}`
        );
      }
    });

    // Full-Month Schedule Controls
    els.prevMonthBtn.addEventListener("click", () => changeMonth(-1));
    els.nextMonthBtn.addEventListener("click", () => changeMonth(1));
    els.jumpTodayBtn.addEventListener("click", () => {
      const now = new Date();
      state.viewYear = now.getFullYear();
      state.viewMonth = now.getMonth();
      state.selectedDateKey = todayKey();
      renderMonthCalendar();
      renderSelectedDayTasks({ animate: true });
    });
    els.addScheduleTaskBtn.addEventListener("click", () =>
      openTaskSheet(null, state.selectedDateKey)
    );

    // Profile Add / Edit Controls
    els.editActiveProfileBtn.addEventListener("click", () =>
      openProfileSheet(getActiveProfile())
    );
    els.addNameBtn.addEventListener("click", () => openProfileSheet(null));
    els.closeProfileSheetBtn.addEventListener("click", closeProfileSheet);
    els.profileModalBackdrop.addEventListener("click", (e) => {
      if (e.target === els.profileModalBackdrop) closeProfileSheet();
    });

    els.profileColorSwatches.forEach((swatch) => {
      swatch.addEventListener("click", () =>
        setSelectedProfileColor(swatch.dataset.color)
      );
    });

    els.deleteProfileBtn.addEventListener("click", () => {
      const id = els.profileIdInput.value;
      if (!id || state.profiles.length <= 1) return;
      state.profiles = state.profiles.filter((p) => p.id !== id);
      if (state.activeProfileId === id) {
        state.activeProfileId = state.profiles[0].id;
      }
      saveProfiles();
      closeProfileSheet();
      renderProfiles();
      showToast("Name removed");
    });

    els.profileForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = els.profileNameInput.value.trim();
      if (!name) return;
      const role = els.profileRoleInput.value.trim() || "Personal";
      const color = state.selectedProfileColor || "blue";
      const existingId = els.profileIdInput.value;

      if (existingId) {
        const target = state.profiles.find((p) => p.id === existingId);
        if (target) {
          target.name = name;
          target.role = role;
          target.color = color;
        }
        saveProfiles();
        closeProfileSheet();
        renderProfiles();
        showToast("Profile updated");
      } else {
        const created = {
          id: `p_${Date.now()}`,
          name,
          role,
          color,
        };
        state.profiles.push(created);
        state.activeProfileId = created.id;
        saveProfiles();
        closeProfileSheet();
        renderProfiles();
        showToast(`Added ${name}`);
      }
    });

    // Overflow Menu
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
        closeProfileSheet();
      }
    });

    // Bottom Navigation
    els.navBtns.forEach((btn) => {
      btn.addEventListener("click", () => switchTab(btn.dataset.tab));
    });

    // Search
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

    // Restore Sample Tasks
    const resetSampleTasks = () => {
      state.tasks = createDefaultTasks();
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
  renderProfiles();
  renderAll({ animateToday: false, animateSchedule: false });
  bindEvents();
  setupPWA();
  replayEntrance({ banner: true, cards: true });

  // Support Android App Shortcut ("New task")
  const params = new URLSearchParams(window.location.search);
  if (params.get("action") === "new") {
    setTimeout(() => openTaskSheet(null, todayKey()), 250);
  }
})();
