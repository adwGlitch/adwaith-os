# ADWAITH.OS

**An interactive desktop-inspired personal operating system and portfolio.**

*Not just a portfolio. An operating system built around me.*

Built for **Adwaith Krishna S** — B.Tech Electronics & Communication Engineering student at College of Engineering Kidangoor, focusing on AI & Machine Learning, Embedded Systems & IoT, Robotics, and Signal Processing.

> Built upon the open-source MIT architecture of [dhiraj-os](https://github.com/uppadadhiraj/dhiraj-os) (original copyright preserved in [`LICENSE`](./LICENSE)), re-architected, re-branded, and expanded into ADWAITH.OS.

---

## Screenshots

- *Screenshots placeholder:* Powered-Off Screen & BIOS/POST Boot Sequence
- *Screenshots placeholder:* Desktop Shell, Window Manager & Start Menu
- *Screenshots placeholder:* `SETTINGS.exe` & Wallpaper Studio
- *Screenshots placeholder:* `FILE.exe`, `NOTES.exe`, `CALCULATOR.exe` & `CALENDAR.exe`
- *Screenshots placeholder:* `GAMES.exe` (Solitaire, Minesweeper, Chess, Snake, Tic-Tac-Toe, 2048)

---

## Feature Overview

### Power-On & Boot Experience
- **Manual Power-Off Entry (`SYSTEM POWERED OFF`)** — does not auto-boot on open; explicit browser refresh returns to standby while in-app navigation keeps the OS running.
- **Deterministic Power State Machine** — `POWERED_OFF → POWERING_ON → POST → KERNEL_LOADING → DESKTOP_STARTING → RUNNING` (+ `SHUTTING_DOWN`).
- **Simulated BIOS / POST, Kernel & Welcome Splash**, optional synthesized WebAudio startup sound (muted by default), keyboard skip, and `prefers-reduced-motion` support.
- **Lock Screen** — Start Menu convenience overlay displaying live time, date, and active wallpaper.

### Desktop Shell & Window Manager (M1)
- Drag-and-drop desktop icon positioning snapped to a persistent grid, icon size options (`sm` / `md` / `lg`), New Folder / New Shortcut actions, and right-click context menus.
- Centralized window manager supporting drag, resize, minimize, maximize, restore, focus/z-index, left/right edge split snapping, top-edge drag-to-maximize, and `Alt+Tab` window cycling.
- Taskbar with Start button, Search/Run (`Ctrl+K`), quick launch, running window buttons, **Quick Settings** popover, **Notification Center** popover, sound toggle, and clock/date.
- Start Menu with live search across installed apps and projects, pinned row, recently used apps, and recommended featured projects.

### Settings & Personalization Engine (M2)
- 10-category **`SETTINGS.exe`** (`/settings`): System, Personalization, Display, Sound, Notifications, Applications, Storage, Privacy, Accessibility, and About.
- **Wallpaper Studio** — 4 built-in SVG wallpapers plus custom image uploads stored as binary `Blob`s in IndexedDB (PNG/JPG/WebP/GIF, max 8 MB), fit modes (`fill` / `fit` / `stretch` / `center`), collections, and optional slideshow.
- **Theme Engine** — Dark / Light / System themes, accent presets + custom picker, transparency, blur, corner radius, scaling, high-contrast mode, strong focus rings, and reduced motion synchronized live across all windows.

### Core Applications & OS Services (M3)
- **`FILE.exe` (`/files`)** — IndexedDB virtual filesystem (`/Desktop`, `/Documents`, `/Downloads`, `/Pictures`, `/Projects`, `/Games`) with folder/file CRUD, browser file import, rename, copy, cut, paste, recursive delete, search, sorting, grid/list views, image preview, inline text editor, and download.
- **`NOTES.exe` (`/notes`)** — IndexedDB notes with debounced autosave, formatting toolbar, search, pin, duplicate, delete, and safe React Markdown preview (zero `dangerouslySetInnerHTML`).
- **`TERMINAL.exe` (`/terminal`)** — Simulated shell with safe command allowlist, history, Tab completion, and app launching.
- **`CALCULATOR.exe` (`/calculator`)** — Standard & scientific modes (`deg`/`rad`) with a safe recursive-descent parser (zero `eval` / `Function`).
- **`CALENDAR.exe` (`/calendar`)** — Month view with color-coded all-day/timed events, search, and `localStorage` persistence.
- **`TASKMGR.exe` (`/task-manager`)** — Live window manager controls (`Ctrl+Shift+Esc`) with clearly labeled simulated CPU/RAM estimates.

### Classic Games Center (M4)
- **`GAMES.exe` (`/games`)** — Library launcher with search, categories, favorites, rules drawer, and IndexedDB-backed stats.
- **`SOLITAIRE.exe`**, **`MINESWEEPER.exe`**, **`CHESS.exe`** (2-player via `chess.js`), **`CHIP_SNAKE.exe`**, **`TICTACTOE.exe`** (2P + minimax AI), and **`2048.exe`**.

### Project Hub, Session & Data Safety (M5)
- **`PROJECTS.exe`** & 49+ static `/projects/[slug]` windows preserving verified `@adwGlitch` GitHub repository metadata, plus local-only personal workspace notes.
- **Session Manager** — save/restore/clear open window layout with optional auto-restore on startup.
- **Backup & Restore (`adwaith-os-backup` v1)** — versioned JSON export/import including Base64-serialized custom wallpapers, unique-ID & format validation, Base64 verification, and **Merge** / **Replace** restore modes.
- **Data Integrity Scanner** — non-destructive check for orphaned VFS items, missing custom wallpapers, and invalid session entries.

---

## Technology Stack

Based on `package.json`:

- **Framework:** Next.js `16.3.8` (App Router, Turbopack)
- **UI:** React `19.2.8`, Tailwind CSS `^4`
- **Language:** TypeScript `^5`
- **Chess Engine:** `chess.js`
- **Audio:** Synthesized Web Audio API (zero external audio files)
- **Testing:** Vitest `^5.0.3`, Playwright `^1.63.0`, `@axe-core/playwright`
- **Linting:** ESLint `^9` (`eslint-config-next`)

---

## Getting Started

```bash
npm install
npm run dev
```

Open `http://localhost:3000`. The OS opens on the **SYSTEM POWERED OFF** screen — click the green power button to boot.

### Verification & Build

```bash
npm run lint          # ESLint
npm run typecheck     # next typegen && tsc --noEmit
npm run test          # Vitest unit tests (10 files, 71 tests)
npm run contrast      # WCAG palette contrast check
npm run build         # Next.js production build (85 static routes)
npm run test:e2e      # Playwright E2E suite (optional)
```

*(On Windows PowerShell with restricted script execution policies, use `npm.cmd`.)*

---

## Architecture & Project Structure

```text
src/
├── app/              # Next.js App Router pages, deep links, SEO, print view
├── components/
│   ├── os/           # Desktop, Taskbar, StartMenu, WindowManager, Boot/PowerOff, LockScreen, SettingsSync
│   ├── apps/         # Portfolio apps + Settings, Files, Notes, Calculator, Calendar, TaskManager
│   └── games/        # GamesCenter + Solitaire, Minesweeper, Chess, TicTacToe, Game2048
├── data/             # Verified profile, projects, skills, journey, GitHub snapshot
└── lib/
    ├── power/        # Power lifecycle state machine
    ├── wm/           # Window manager reducer & types
    ├── settings/     # Centralized settings store & Wallpaper Studio
    ├── storage/      # Shared IndexedDB wrapper (`adwaithos-db` v1), backup & integrity
    ├── vfs/          # Virtual filesystem service
    ├── session/      # Session persistence & validation
    ├── calculator/   # Safe recursive-descent expression evaluator
    ├── games/        # Game registry, IndexedDB store & pure game engines
    └── terminal/     # Safe command parser & allowlist
```

---

## Privacy & Local-First Approach

ADWAITH.OS stores user data strictly inside the browser (`localStorage`, `sessionStorage`, and `IndexedDB`). There is no mandatory account, backend, cloud sync, or analytics tracking.

## Known Limitations

- Browser-based OS simulation: no host filesystem, shell, or hardware access.
- `TASKMGR.exe` CPU/RAM numbers are deterministic simulated estimates.
- Lock Screen is a client-side convenience overlay, not authentication.
- Full JSON backup omits raw non-text `Blob` contents of imported VFS files (custom wallpaper `Blob`s are Base64-serialized).
- See [`RELEASE_REPORT.md`](./RELEASE_REPORT.md) for the complete QA & release readiness breakdown.

## License

MIT — see [`LICENSE`](./LICENSE) (existing repository license preserved).
