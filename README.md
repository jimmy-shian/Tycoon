# Timber Tycoon (木材工坊 Tycoon)

A casual production-line management game where you harvest wood, process it into planks and crates, hire workers, and expand your timber empire.

## Features

- **Harvest Wood** — Chop trees in the forest area
- **Sawmill Processing** — Convert 2 wood → 1 plank at the sawmill
- **Sell Planks** — Sell planks for $6 each at the sell station
- **Crate Production** — Convert 1 plank → 1 crate, sell for $18 (unlock for $500)
- **Worker Automation** — Hire workers for harvesting, processing, selling, and crate production
- **Upgrades** — Upgrade backpack capacity (+15 per level) and machine speed (-70ms per level, min 220ms)
- **Area Unlock** — Unlock new areas for expansion

## Controls

| Key | Action |
|-----|--------|
| `WASD` / `Arrow Keys` | Move player |
| `E` / `Space` / `Enter` | Interact with nearby station |

## Game Loop

The game runs on a **tick-based loop at 250ms intervals** (`BALANCE.tickMs = 250`). On each tick:

1. Worker automation processes tasks (harvest, process, sell, crate)
2. Sawmill progress advances
3. Economy calculations run
4. UI updates via Zustand store subscriptions

## Tech Stack

- **React 18** — UI framework
- **TypeScript 5.6** — Type-safe development
- **Zustand 4.5** — State management
- **Vite 5.4** — Build tool & dev server

## Development Commands

```bash
# Install dependencies
npm install

# Start dev server (port 5173)
npm run dev

# Type-check only
npm run typecheck

# Production build
npm run build

# Preview production build
npm run preview
```

## Project Structure

```
src/
├── engine/          # Pure game logic (no React deps)
│   ├── automation.ts   # Worker automation logic
│   └── economy.ts      # Economy calculations
├── state/
│   └── gameStore.ts    # Zustand store (single source of truth)
├── components/      # React UI components
│   └── ui/             # Reusable UI primitives
├── config/          # Game balance & configuration
│   ├── balance.ts      # All tuning constants
│   └── stations.ts     # Station definitions & worker tiers
├── hooks/           # Custom React hooks
│   ├── useGameLoop.ts  # 250ms tick loop
│   └── useKeyboard.ts  # WASD/Arrow key handling
├── types/
│   ├── game.ts         # Core TypeScript type definitions
│   └── sprite.ts       # Sprite sheet layout types (art pipeline)
├── styles/          # Plain CSS (no modules/CSS-in-JS)
│   ├── global.css
│   ├── tokens.css      # CSS custom properties
│   └── components.css  # Component styles
├── utils/           # Helpers
│   ├── format.ts       # Number formatting
│   └── math.ts         # Math utilities
├── App.tsx          # Root component
└── main.tsx         # Entry point
docs/                # Test & verification documentation
├── integration-test-checklist.md    # Functional test cases
├── performance-benchmark.md         # Performance baseline report
└── visual-regression-checklist.md   # Visual audit & emoji tracking
```

## Art Assets (美術資源)

The game is currently in a **transitional phase** from emoji-based placeholders to pixel-art / semi-3D sprite resources.

### Current Visuals

All visual elements (station icons, worker icons, HUD indicators, player sprite, modal icons) use **inline emoji** rendered via CSS. No external image assets exist yet. Type definitions for the future sprite sheet system are already defined in `src/types/sprite.ts`:

- `Direction` — four cardinal directions (`up`, `down`, `left`, `right`)
- `AnimationState` — three states (`idle`, `walk`, `interact`)
- `SpriteSheetLayout` — per-direction frame sequences for each animation state
- `PlayerSpriteProps` — component contract for the player sprite (`facing`, `isMoving`, `isInteracting`)

### Planned Art Pipeline

When art assets are produced:

1. **Asset location**: `src/assets/sprites/` (to be created)
2. **Naming convention**: `{entity}-{state}-{direction}.png` for frames, `{entity}.png` for sheets
3. **Player sprite sheet**: rows = directions, columns = animation frames; consumed via `background-position` offsets
4. **Station & worker icons**: CSS `background-image` on a `<SpriteIcon>` component (icon → asset mapping centralized in `src/config/artAssets.ts`)
5. **HUD icons**: replace inline emoji with CSS `background-image` pixel-art icons
6. **Modal icons**: 72×72px source (2×/3× for HiDPI)

### Art Style Guidelines

- **Style**: pixel art or semi-3D (low-poly) — consistent across all assets
- **Palette**: aligned with CSS tokens in `src/styles/tokens.css` (wood #c08a4a, plank #e0b878, crate #b5763c, accent #7bd88f)
- **Dark mode**: sprites must have sufficient contrast against `--color-bg-elevated` (#1f2a24) and `--color-surface` (#27342c) per WCAG AA
- **Source sizes**: station/worker/HUD icons 44×44px; player sprite frames 36×36px; modal icons 72×72px
- **Accessibility**: decorative sprites use `aria-hidden="true"`; animations respect `prefers-reduced-motion`

### Emoji Audit

23 emoji placeholders are tracked in the "Emoji Usage Audit" table in `docs/visual-regression-checklist.md`. Each replacement must update the audit before merging.

## Game Balance

| Mechanic | Values |
|----------|--------|
| **Wood → Plank** | 2:1 ratio |
| **Plank Sell Price** | $6 |
| **Crate Sell Price** | $18 (1 plank → 1 crate) |
| **Crate Unlock Cost** | $500 |
| **Base Backpack Capacity** | 20 wood (+15 per level) |
| **Base Sawmill Time** | 900ms (-70ms/level, min 220ms) |
| **Worker Tiers** | Harvest ($120), Process ($320), Sell ($800), Crate ($2000) |
| **Upgrade Cost Growth** | Backpack ×1.6, Machine ×1.7 (exponential) |
| **Start Money** | $0 |

## License

Private — not for public distribution.