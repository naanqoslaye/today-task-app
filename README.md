# Today — Task App & 5 UI Motion Fixes

An interactive mobile task app recreating the **"Today"** screen and **5 UI motion fixes** from `@ale.uiux`'s TikTok (*"Same app, same pixels, but one feels cheap. It's the motion."*).

## Live Motion Lab

Switch between **Cheap** and **Premium** modes—or toggle each rule individually—to feel the difference in real time:

1. **Easing** — `ease-out` (`cubic-bezier(0.22, 1, 0.36, 1)`) vs `linear` on the Synced banner entrance.
2. **Stagger** — `40ms` per-card cascade vs dropping all task cards at once.
3. **Press feedback** — `scale(0.96)` + spring-back on `+ New task` vs static button taps.
4. **Duration** — Crisp `250ms` transitions on the Focus mode switch & checkboxes vs sluggish `1000ms`.
5. **Origin** — Popover menu (`...`) opening from `transform-origin: top right` vs floating in from the center.

## Features

- Create, complete, edit/delete, sort by time, search, and filter tasks (persisted in `localStorage`)
- **Focus mode** toggle (`Mute notifications until 18:00`)
- Top-right `...` overflow menu (`Edit list`, `Sort by time`, `Share`, `Delete done`)
- 4-tab bottom navigation (**Today**, **Calendar**, **Search**, **Profile**)
- Zero dependencies / zero build step

## Run Locally

Open `index.html` directly in your browser, or run:

```bash
python -m http.server 8000
```

Then visit `http://localhost:8000`.

See [HOW_TO_BUILD.md](./HOW_TO_BUILD.md) for the complete step-by-step tutorial and CSS/JS animation snippets.
