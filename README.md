# ADWAITH.OS

**A personal operating system. A portfolio reimagined.**

A browser-based desktop environment that transforms a traditional developer portfolio into an interactive operating system experience — engineered for **Adwaith Krishna S** (B.Tech ECE, College of Engineering Kidangoor).

![License: MIT](https://img.shields.io/badge/License-MIT-1e5c45.svg)
![Next.js 16](https://img.shields.io/badge/Next.js-16.3.8-0e2554.svg)
![TypeScript](https://img.shields.io/badge/TypeScript-5-1d467e.svg)
![Status: M7 Review](https://img.shields.io/badge/Status-M7%20Review-4ade80.svg)

![ADWAITH.OS Desktop](./docs/screenshots/adwaith-os-desktop.png)

---

## About ADWAITH.OS

ADWAITH.OS replaces a static scrolling portfolio with a responsive, local-first desktop OS simulation. Visitors power on the machine, watch a simulated BIOS/POST boot sequence, explore real projects inside draggable/snappable windows, browse an organized IndexedDB personal workspace, customize the theme and wallpapers, and play six classic PC games — all inside the browser with zero required accounts or cloud backend.

> Built upon the open-source MIT architecture of [dhiraj-os](https://github.com/uppadadhiraj/dhiraj-os) (original copyright preserved in [`LICENSE`](./LICENSE)), re-architected, re-branded, and expanded into ADWAITH.OS.

---

## Feature Showcase

### 1. Power-On & BIOS-Inspired Boot Experience
Visitors start on a dark graphite **`SYSTEM POWERED OFF`** screen and manually press the green power button to trigger the deterministic state machine: `POWERED_OFF → POWERING_ON → POST → KERNEL_LOADING → DESKTOP_STARTING → RUNNING → SHUTTING_DOWN`. Refreshing the browser returns cleanly to standby; in-app navigation keeps the desktop running.

![ADWAITH.OS Powered-Off Screen](./docs/screenshots/adwaith-os-boot.png)

### 2. Desktop Shell, Window Manager, Start Menu & Taskbar
- Draggable, grid-snapped desktop icons with customizable sizes (`sm` / `md` / `lg`), **New Folder** / **New Shortcut**, and right-click context menu (**Personalize…**, **Change Wallpaper…**, **Display Settings…**).
- Centralized window manager supporting drag, resize, minimize, maximize, restore, left/right edge split snapping, top-edge maximize, and `Alt+Tab` cycling.
- Start Menu with live search across all apps and projects, pinned quick launch, recently used apps, recommended featured projects, and expandable **All Apps** view.
- Taskbar with **Quick Settings**, **Notification Center**, search (`Ctrl+K`), sound toggle, clock/date, and **Lock** screen overlay.

### 3. `SETTINGS.exe` & Wallpaper Studio
10-category personalization suite covering **System**, **Personalization**, **Display**, **Sound**, **Notifications**, **Applications**, **Storage**, **Privacy**, **Accessibility**, and **About** — with Dark/Light/System themes, accent presets + custom picker, live CSS tokens (`IBM Plex Sans` UI typography), and IndexedDB `Blob` custom wallpaper uploads (`PNG` / `JPG` / `WebP` / `GIF`, max 8 MB).

![ADWAITH.OS Settings & Wallpaper Studio](./docs/screenshots/adwaith-os-settings.png)

### 4. `FILE.exe` & Personal Digital Workspace
IndexedDB-backed virtual filesystem (`adwaithos-db`) containing **44 Markdown documents across 15 structured folders** inside `/Documents` (`01_Profile` through `10_Resources`), seeded non-destructively with a safe v1→v2 upgrade that never overwrites user edits.

![ADWAITH.OS File Explorer](./docs/screenshots/adwaith-os-files.png)

### 5. Core Applications & OS Services
- **`NOTES.exe`** (`/notes`) — IndexedDB notes with debounced autosave, formatting toolbar, search, pin, duplicate, delete, and safe React Markdown preview.
- **`CALCULATOR.exe`** (`/calculator`) — Standard & scientific modes (`deg`/`rad`) powered by a safe recursive-descent expression parser (zero `eval`).
- **`CALENDAR.exe`** (`/calendar`) — Month view with color-coded all-day/timed events, search, and `localStorage` persistence.
- **`TASKMGR.exe`** (`/task-manager`) — Window controls (`Ctrl+Shift+Esc`) with clearly labeled simulated CPU/RAM estimates.
- **`TERMINAL.exe`** (`/terminal`) — Simulated shell with safe command allowlist, history, Tab completion, and app launching.
- **`PROJECTS.exe`** (`/projects`) — Verified `@adwGlitch` project hub with 49+ static project windows and local personal workspace notes.

### 6. `GAMES.exe` — Classic Games Center
Six playable games backed by the shared IndexedDB `games` store:
- **`SOLITAIRE.exe`** — Klondike (draw-1 / draw-3, undo, timer, score)
- **`MINESWEEPER.exe`** — Beginner (`9×9`), Intermediate (`16×16`), Expert (`30×16`), first-click safety, flag mode
- **`CHESS.exe`** — Two-player local chess powered by `chess.js`
- **`CHIP_SNAKE.exe`** — Classic grid Snake with Arrow/WASD/touch controls
- **`TICTACTOE.exe`** — 2-Player or optimal minimax Computer AI
- **`2048.exe`** — 4×4 tile-merging puzzle with undo & touch swipe support

### 7. Session Management, Backup & Restore
- Save/restore/clear open window sessions with optional auto-restore on startup.
- Versioned **`adwaith-os-backup` v1** JSON export/import (including Base64-serialized custom wallpapers), unique-ID & Base64 integrity checks, and **Merge** / **Replace** modes.
- Non-destructive data integrity scanner inside `SETTINGS.exe → Storage`.

---

## Technology Stack

- **Framework:** Next.js `16.3.8` (App Router, Turbopack)
- **UI:** React `19.2.8`, Tailwind CSS `^4`
- **Language:** TypeScript `^5`
- **Storage:** IndexedDB (`adwaithos-db` v1), `localStorage`, `sessionStorage`
- **Chess Rules:** `chess.js`
- **Audio:** Synthesized Web Audio API (no external audio files)
- **Testing:** Vitest `^5.0.3`, Playwright `^1.63.0`, `@axe-core/playwright`

---

## Getting Started

```bash
git clone https://github.com/adwGlitch/adwaith-os.git
cd adwaith-os
npm install
npm run dev
```

Open `http://localhost:3000`. The app starts on the **SYSTEM POWERED OFF** screen — click the green power button to boot ADWAITH.OS.

### Verification

```bash
npm run lint          # ESLint (0 errors)
npm run typecheck     # next typegen && tsc --noEmit
npm run test          # Vitest (11 test files, 74 tests)
npm run contrast      # WCAG palette contrast check
npm run build         # Next.js production build (84 static routes)
```

*(On Windows PowerShell with restricted script execution policies, use `npm.cmd`.)*

---

## Project Structure

```text
src/
├── app/              # Next.js App Router pages, deep links, SEO & print résumé
├── components/
│   ├── os/           # Desktop, Taskbar, StartMenu, WindowManager, Boot/PowerOff, LockScreen, SettingsSync
│   ├── apps/         # Portfolio apps + Settings, Files, Notes, Calculator, Calendar, TaskManager
│   └── games/        # GamesCenter + Solitaire, Minesweeper, Chess, TicTacToe, Game2048
├── data/             # Verified profile, projects, skills, journey & GitHub snapshot
└── lib/
    ├── power/        # Power lifecycle state machine
    ├── wm/           # Window manager reducer & types
    ├── settings/     # Centralized settings store & Wallpaper Studio
    ├── storage/      # IndexedDB wrapper, backup/restore & integrity scanner
    ├── vfs/          # Virtual filesystem & non-destructive personal workspace seeder
    ├── session/      # Session persistence & validation
    ├── calculator/   # Safe recursive-descent expression parser
    ├── games/        # Game registry, IndexedDB store & pure game engines
    └── terminal/     # Safe command parser & allowlist
```

---

## Privacy & Limitations

- **Local-first storage:** All user preferences, files, notes, events, game scores, and custom wallpapers remain strictly inside your browser. No account or cloud sync is required.
- **Simulation boundaries:** ADWAITH.OS does not access your host filesystem, shell, or hardware. `TASKMGR.exe` CPU/RAM values are deterministic simulated estimates.
- **Lock Screen:** A client-side convenience overlay, not strong authentication or a security boundary.
- **Backup scope:** JSON backups serialize custom wallpaper `Blob`s as Base64; raw non-text `Blob`s imported into `FILE.exe` are omitted from JSON exports.

## Credits & License

MIT — see [`LICENSE`](./LICENSE). Built upon the open-source MIT architecture of [dhiraj-os](https://github.com/uppadadhiraj/dhiraj-os) (original copyright © 2026 Venkata Dhiraj Reddy Uppada preserved per MIT terms).
