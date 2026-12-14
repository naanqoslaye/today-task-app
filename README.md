# Today — Premium Task App (Web & Android PWA)

A clean, standalone daily task app built with all **5 UI motion fixes** baked in permanently—designed to run seamlessly as both a **Web app** and an installable, offline-ready **Android app**.

## Built-in Motion Polish

1. **Ease-out curves** (`cubic-bezier(0.22, 1, 0.36, 1)`) — fast start, soft stop (never linear).
2. **40ms list stagger** — task cards cascade in smoothly rather than dropping all at once.
3. **Tactile press (`scale(0.96)` + spring)** — buttons compress on press and spring back on release.
4. **Crisp 250ms transitions** — responsive switches, checkboxes, bottom sheets, and tab indicators.
5. **Button-anchored menu origin** — the `...` overflow menu blooms directly from `transform-origin: top right`.

## Features

- Create, edit, complete, sort by time, search, filter, and delete tasks (saved locally in `localStorage`)
- **Focus mode** toggle (`Mute notifications until 18:00`)
- Native **Android Share Sheet** support (`navigator.share`) with clipboard fallback
- **4-tab navigation**: Today, Schedule (interactive 7-day strip), Search, and Profile (daily progress + Android install)
- **Android PWA support**: full-screen `standalone` launch, custom app icons (`192×192`, `512×512`, maskable), offline service worker (`sw.js`), and Android home-screen shortcut (`New task`)

## Use on Android & Web

### Option 1: Install Directly on Android (Instant, Recommended)
1. Host the repo with **GitHub Pages** (`Settings → Pages → Branch: main / (root)`), which gives you an HTTPS URL (`https://naanqoslaye.github.io/today-task-app/`).
2. Open that URL in **Chrome on Android**.
3. Tap **Profile → Install on Android** (or tap Chrome's menu `⋮ → Install app` / `Add to Home screen`).
4. **Today** now launches full-screen from your Android app drawer with its own icon and works completely offline.

### Option 2: Package as an Android `.apk` (Optional)
If you want a standalone `.apk` file to sideload or publish to Google Play:
- Visit [pwabuilder.com](https://www.pwabuilder.com/), enter your GitHub Pages URL, and download a signed Android APK / AAB package in one click; **or**
- Wrap this folder with [Capacitor](https://capacitorjs.com/) (`npx cap init Today com.today.tasks --web-dir . && npx cap add android`).

### Run Locally on Desktop
Open `index.html` directly, or start a local server:

```bash
python -m http.server 8000
```

See [HOW_TO_BUILD.md](./HOW_TO_BUILD.md) for the breakdown of the 5 motion rules and CSS/JS code patterns.
