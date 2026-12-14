# How to Build the "Today" Task App & Apply the 5 UI Motion Fixes

This guide breaks down how to build the **Today** mobile task app from `@ale.uiux`'s TikTok video (*"UI animation tips: same app, same pixels, but one feels cheap. It's the motion."*) and implement all 5 micro-interaction fixes in clean HTML, CSS, and JavaScript.

---

## 1. Run the App Locally

No build tools or `npm install` are required.

- **Fastest way**: Double-click `index.html` in `C:\TASK` to open it in your browser.
- **With a local server** (recommended):
  ```powershell
  cd C:\TASK
  python -m http.server 8000
  ```
  Then open `http://localhost:8000` in your browser.

Use the **Cheap / Premium** switcher at the top—or the individual **Test** buttons in the right-hand Motion Lab—to compare every animation rule live on the exact same pixels.

---

## 2. Step-by-Step: Building the Task App Structure

### Step A — Layout & Visual Hierarchy (`index.html` + `styles.css`)
1. **Canvas & Surface**: Use a soft off-white canvas (`#F6F7F9`) with pure white rounded cards (`#FFFFFF`, `border-radius: 16px`), a subtle `1px solid rgba(15, 23, 42, 0.06)` border, and a light diffused shadow (`0 2px 8px rgba(15, 23, 42, 0.035)`).
2. **Header**:
   - Date eyebrow (`Wednesday, 10 Dec`) in muted gray (`#8E95A2`).
   - Bold screen title (`Today`, `28px`, tight tracking `-0.03em`).
   - Top-right circular overflow button (`...`) that anchors a floating popover menu (`Edit list`, `Sort by time`, `Share`, `Delete done`).
3. **Sync Banner**: A compact white pill/card showing a green checkmark, **`Synced`**, and the live task count (`5 tasks for today`).
4. **Color-Coded Task Cards**: Each task row has three regions:
   - Left: `21px` circular checkbox with a category-colored ring (`blue` Work, `coral` Personal/Home, `green` Travel/Trip, `purple` Design).
   - Center: Task title + muted `Category · Time` subtitle.
   - Right: Soft tinted pill badge matching the ring color.
5. **Focus Mode Card**: White card with title (`Focus mode`), subtitle (`Mute notifications until 18:00`), and an iOS-style pill toggle switch.
6. **Primary CTA & Navigation**:
   - Full-width dark pill button (`#14171F`) for **`+ New task`** that opens a bottom sheet form.
   - 4-icon bottom navigation bar (**Home**, **Calendar**, **Search**, **Profile**).

### Step B — State & Persistence (`app.js`)
1. Store tasks in an array of objects (`id`, `title`, `category`, `pill`, `time`, `theme`, `done`) and persist changes to `localStorage`.
2. Render each task card with a CSS custom property `--i` equal to its list index (`0, 1, 2, ...`) so CSS can compute staggered delays automatically.
3. Wire up interactions:
   - Tap a task or checkbox to toggle completion.
   - Tap **`+ New task`** to open the bottom sheet and add a new item.
   - Tap **`Focus mode`** to toggle muted notifications.
   - Tap **`...`** to toggle Edit mode (inline delete), sort tasks chronologically, copy a shareable text list, or delete completed tasks.

---

## 3. Implementing the 5 Motion Fixes

Each fix below replaces a "cheap" default with a subtle, responsive micro-interaction.

### Fix 1 / 5 — Easing (Never Linear)
- **Cheap**: `linear` (`700ms`) — constant speed with an abrupt mechanical stop.
- **Premium**: `ease-out` (`cubic-bezier(0.22, 1, 0.36, 1)`) — fast start, soft stop.

```css
/* Applied to the Synced banner entrance */
.sync-banner.animate-in {
  animation: syncSlideIn 700ms cubic-bezier(0.22, 1, 0.36, 1) both;
}

@keyframes syncSlideIn {
  from {
    opacity: 0;
    transform: translateY(-28px) scale(0.97);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}
```

### Fix 2 / 5 — Stagger (40 ms Cascade)
- **Cheap**: Every card appears at the exact same millisecond (`0ms` delay).
- **Premium**: Each card starts `40ms` after the previous one (`index * 40ms`).

```js
// In app.js when rendering each task card
li.style.setProperty("--i", String(index));
```

```css
/* In styles.css */
.task-card.animate-in {
  animation: cardEnter 460ms cubic-bezier(0.22, 1, 0.36, 1) both;
  animation-delay: calc(var(--i, 0) * 40ms);
}
```

### Fix 3 / 5 — Press Feedback (`scale(0.96)` + Spring)
- **Cheap**: No scale response when pressing `+ New task`.
- **Premium**: Compress quickly to `scale(0.96)` on press, then spring back on release.

```css
.pressable {
  transition: transform 340ms cubic-bezier(0.34, 1.56, 0.64, 1);
}

.pressable:active {
  transform: scale(0.96);
  transition: transform 90ms ease-out;
}
```

### Fix 4 / 5 — Duration (200–300 ms, Not 1000 ms)
- **Cheap**: `1000ms` transitions feel sluggish and make the app feel slow.
- **Premium**: `250ms` transitions feel crisp, responsive, and calm.

```css
.toggle-switch {
  transition: background-color 250ms cubic-bezier(0.22, 1, 0.36, 1);
}

.toggle-thumb {
  transition: transform 250ms cubic-bezier(0.22, 1, 0.36, 1);
}
```

### Fix 5 / 5 — Origin (Open Menus From the Trigger Button)
- **Cheap**: Scaling a popover from `center center` makes it feel visually detached from the `...` button.
- **Premium**: Anchor `transform-origin: top right` directly to the trigger button so the menu blooms out of where you tapped.

```css
.overflow-menu {
  transform-origin: top right;
  opacity: 0;
  transform: translateY(-4px) scale(0.84);
  transition:
    opacity 250ms cubic-bezier(0.22, 1, 0.36, 1),
    transform 250ms cubic-bezier(0.22, 1, 0.36, 1);
}

.overflow-menu.is-open {
  opacity: 1;
  transform: translateY(0) scale(1);
}
```

---

## 4. Reusing These Rules in Figma, React, or AI Prompts

- **CSS / Tailwind**: Use `duration-250`, `ease-out`, `active:scale-[0.96]`, and `origin-top-right` on dropdown menus.
- **Figma Prototypes**: Replace `Linear` smart animate curves with `Ease Out` (`250ms`), add `40ms` staggered delays on list frames, use `While Pressing -> Scale 96%` with a Spring curve on buttons, and anchor menus to the trigger corner.
- **Prompting AI UI tools**: Paste this checklist into your prompt:
  > Use ease-out curves (never linear), 40ms stagger on list items, `scale(0.96)` spring press feedback on buttons, 200–300ms UI transition durations, and `transform-origin` anchored to the trigger button for menus/popovers.
