# AGENTS.md

Guidance for AI agents working on the **Timber Tycoon** (木材工坊 Tycoon) codebase — a React + TypeScript + Zustand casual production-line management game.

## Build & Dev Commands

| Command | Description |
| --- | --- |
| `npm install` | Install dependencies |
| `npm run dev` | Start Vite dev server on port 5173 |
| `npm run build` | TypeScript compile (`tsc -b`) + Vite production build |
| `npm run typecheck` | TypeScript type checking only (`tsc -b --noEmit`) |
| `npm run preview` | Preview the production build |

## Linting & Code Quality

**No linter is configured.** There is no ESLint or Prettier in the project. TypeScript strict mode in `tsconfig.json` serves as the primary code quality gate.

Always run `npm run typecheck` after making changes to verify types pass before considering work complete.

## Project Conventions

### TypeScript

- **Strict mode enabled** in `tsconfig.json`:
  - `strict: true`
  - `noUnusedLocals: true` — unused local variables are errors
  - `noUnusedParameters: true` — unused function parameters are errors
  - `noFallthroughCasesInSwitch: true`
  - `forceConsistentCasingInFileNames: true`
- Target: ES2020, module: ESNext, moduleResolution: bundler
- JSX: `react-jsx` (no need to import React in every file)

### State Management

- State is managed via **Zustand** (`src/state/gameStore.ts`).
- The store is the single source of truth for game state; UI components derive their view from it.
- Mutations go through store actions — never mutate store state directly outside of actions.

### Game Logic

- Pure game logic lives in **`src/engine/`** (`automation.ts`, `economy.ts`).
- Engine modules must have **no React dependencies** — they are pure functions operating on plain state objects. This keeps them unit-testable and reusable.

### Balance & Configuration

- All tuning constants live in **`src/config/balance.ts`** (tick rate, costs, yields, speeds, etc.).
- The game is config-driven: adjust balance in one place rather than scattering magic numbers through logic or components.

### Styling

- Components use plain **CSS class names** (no CSS modules, no CSS-in-JS).
- Stylesheets live in **`src/styles/`**.
- Match existing class naming conventions when adding new styles.

### Imports & Exports

- Import paths are **relative** — no path aliases are configured (no `@/` or `~/`).
- Use **named exports** for components (e.g. `export function GameScene()` rather than default exports).

### Language

- **Traditional Chinese** is used for all player-facing strings (UI labels, tooltips, logs, notifications).
- Code identifiers (variables, functions, types) remain in English.

## Architecture Notes

### Game Loop

- `useGameLoop` hook runs at `BALANCE.tickMs` (250ms) intervals.
- On each tick it calls `store.tick(dt)`, which advances automation, economy, and any time-based systems.
- Tick logic should remain deterministic and side-effect-light; UI updates flow from the store re-rendering subscribers.

### Player Movement

- `useKeyboardControls` tracks WASD and arrow keys, exposing a movement state (direction vector or pressed-key set).
- The **`GameScene`** component also supports **mouse/touch control**: press and hold inside the scene to make the player walk toward the pointer. The mouse direction vector is added to the keyboard direction in the per-frame movement loop, so both inputs can be combined (and keyboard overrides visually because its unit vector dominates when both are active).
- The **`GameScene`** component consumes this state and applies movement to the player entity, handling collision/bounds as needed.

### Station Proximity

- `GameScene` detects the nearest interactive station each frame/tick.
- It stores the nearest station's id in **`gameStore.nearbyStationId`**.
- Other components read `nearbyStationId` to enable/disable interaction prompts (chop, craft, sell, etc.).

### Modals

- The store tracks an **`openModal`** state (modal type/id or `null`).
- Modal overlay components read `openModal` to show/hide themselves.
- Open/close actions go through store actions (e.g. `openModal(name)` / `closeModal()`) so modal state is centralized and testable.

## Art Pipeline (美術管線)

The game is transitioning from emoji-based placeholders to pixel-art / semi-3D sprite resources. The art pipeline defines how visual assets are created, imported, and consumed.

### Current State

- **Emoji placeholders** are used for all station icons, worker icons, HUD indicators, and the player sprite (see `docs/visual-regression-checklist.md` for the full audit).
- Type definitions for sprite sheets already exist in **`src/types/sprite.ts`** (`Direction`, `AnimationState`, `SpriteFrame`, `SpriteSheetLayout`, `PlayerSpriteProps`) but are **not yet consumed** by any component.
- No external image assets exist yet (`<img>`, `url()`, SVG). All visuals are emoji + CSS.

### Asset Naming & Organization

- Sprite sheets and individual assets belong in **`src/assets/sprites/`** (to be created when art is produced).
- File naming convention: `{entity}-{state}-{direction}.png` for individual frames, or `{entity}.png` for sprite sheets.
  - Examples: `player-walk-right.png`, `player-spritesheet.png`, `station-woodarea.png`
- Vite handles assets via `import` or `new URL('./path', import.meta.url)`. Prefer `import` for static assets so they enter the build graph and get hashed filenames.

### Player Sprite Sheet

- The player sprite uses a **sprite sheet** approach defined by `SpriteSheetLayout` in `src/types/sprite.ts`.
- Sheet layout: rows = directions (`up`, `down`, `left`, `right`), columns = animation frames (`idle`, `walk`, `interact`).
- The `.player__sprite` CSS class in `src/styles/components.css` currently uses `font-size` + `filter: drop-shadow` for emoji. When the sprite sheet is ready:
  1. Replace the `<span>` emoji content with a `<div>` using `background-image`.
  2. Use `background-position` offsets driven by the `SpriteFrame` interface.
  3. Animate frames via the `useGameLoop` 16ms tick (or a dedicated animation hook).
- Refer to `PlayerSpriteProps` (`facing`, `isMoving`, `isInteracting`) for the component contract.

### Station & Worker Icons

- Station icons are defined in `STATIONS[].icon` (`src/config/stations.ts`) and worker icons in `BALANCE.workerTiers[].icon` (`src/config/balance.ts`).
- Both currently hold emoji strings. To switch to pixel art, the icon field should transition from `string` (emoji) to either:
  - A CSS class name referencing a `background-image` sprite, **or**
  - An imported asset URL consumed by a new `<SpriteIcon>` component.
- The `accentVar` field on `StationDef` already provides per-station theming via CSS custom properties — keep this for sprite tinting/overlays.
- Do **not** hardcode image paths in components. Centralize icon → asset mapping in a config module (e.g. `src/config/artAssets.ts`) so the rest of the codebase stays asset-agnostic.

### HUD Icons

- HUD resource icons (`💰`, `🪵`, `🪚`, `📦`) in `src/components/HUD.tsx` are inline emoji.
- The `.hud-stat--money::before` pseudo-element in `src/styles/components.css` also creates an emoji via `content`.
- Replace with pixel-art icons using CSS `background-image` on a dedicated icon element (or pseudo-element with `background` instead of `content`).

### Modal Icons

- `App.tsx` passes emoji strings (`🎒`, `⚙️`, `🗺️`) as the `icon` prop to `UpgradeModal` and `AreaUnlockModal`.
- The `.upgrade-icon` class renders the icon at 72×72px. Pixel-art icons at 2× or 3× resolution (144px or 216px source) will render crisp on HiDPI displays.

### Art Style Guidelines

- **Style**: pixel art or semi-3D (low-poly) — pick one and stay consistent across all assets.
- **Palette**: align with the existing CSS color tokens in `src/styles/tokens.css` (`--color-wood` #c08a4a, `--color-plank` #e0b878, `--color-crate` #b5763c, `--color-accent` #7bd88f) so sprites blend with the UI.
- **Dark mode**: the game uses `color-scheme: dark` with a green-tinted dark palette. Ensure sprites have sufficient contrast against `--color-bg-elevated` (#1f2a24) and `--color-surface` (#27342c). See `docs/visual-regression-checklist.md` for WCAG AA contrast requirements.
- **Size**: station/worker/HUD icons at 44×44px source (matches `.station-marker__icon`); player sprite frames at 36×36px (matches `.player`); modal icons at 72×72px.

### Accessibility & Art

- All decorative sprites must have `aria-hidden="true"` (already the pattern for current emoji in station markers and player).
- Interactive sprites (if any station becomes clickable) need `role="button"` + `aria-label` + `tabindex={0}`.
- Animations must respect `prefers-reduced-motion` — the global CSS already disables all animations when this media query is active.

### Quality Gate

Before merging art asset changes:
1. `npm run typecheck` passes with 0 errors.
2. `npm run build` succeeds and bundle size remains reasonable (target: JS gzip < 80 kB, CSS gzip < 10 kB after sprite assets).
3. No missing image errors (404s) in the browser console.
4. Visual regression: compare against the baseline screenshots documented in `docs/visual-regression-checklist.md`.
5. All replaced emoji entries are accounted for in the checklist's "Emoji Usage Audit" table.

## Testing & Verification

Integration and regression test documentation lives in **`docs/`**:

| Document | Scope |
| --- | --- |
| `docs/integration-test-checklist.md` | Functional test cases: normal flows, boundary conditions, exception flows across all subsystems (movement, stations, automation, tick, save/reset, economy, modals, accessibility) |
| `docs/performance-benchmark.md` | Performance baseline: bundle size, load metrics, frame rate, memory analysis, code quality gates, tick efficiency |
| `docs/visual-regression-checklist.md` | Visual audit: emoji replacement status, layout integrity, responsive layout, dark mode contrast (WCAG AA), missing asset checks, animation verification, cross-browser consistency |

Run `npm run typecheck` as the primary code-quality gate after any change. There is no configured linter or test runner — testing is manual + the checklists above.

## Working Tips for Agents

1. **Run `npm run typecheck` early and often** — it is the fastest feedback loop available and catches unused vars, type mismatches, and missing members.
2. **Add tuning constants to `src/config/balance.ts`** rather than hardcoding numbers in logic or components.
3. **Keep engine code React-free** — new game mechanics go in `src/engine/` as pure functions.
4. **Prefer named exports and relative imports** to stay consistent with the existing codebase.
5. **Use Traditional Chinese for any new player-facing text**, English for code identifiers.
6. **Centralize art asset mappings** in a config module (e.g. `src/config/artAssets.ts`) rather than scattering image imports in components.
7. **Check `docs/visual-regression-checklist.md`** before and after art changes to track emoji-to-sprite migration status.
8. **Keep files under 500 lines** — `src/styles/components.css` currently exceeds this (593 lines) and should be split by subsystem when next modified.
