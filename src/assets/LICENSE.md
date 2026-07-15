# Art Asset Licenses

All Kenney assets used in this project are licensed under **CC0 1.0 Universal**
(https://creativecommons.org/publicdomain/zero/1.0/).

No attribution is required, but credit is appreciated.

## Assets Used

| Asset Pack | Source | Usage |
|---|---|---|
| Roguelike Characters | https://kenney.nl/assets/roguelike-characters | Player sprite frames (4-direction walk) |
| Tiny Town | https://kenney.nl/assets/tiny-town | Station building tiles reference |
| Tiny Farm | https://kenney.nl/assets/tiny-farm | Farm/timber area tiles reference |
| Game Icons | https://kenney.nl/assets/game-icons | HUD and UI icons (gear, cart, lock, etc.) |
| UI Pack - Pixel Adventure | https://kenney.nl/assets/ui-pack-pixel-adventure | UI panel/button tiles |

## Programmatic Pixel Art

In addition to the downloaded Kenney assets, much of the visual style is
implemented as **programmatic pixel art** — SVG-based pixel art generated from
grid arrays and color palettes (see `src/components/ui/PixelIcon.tsx` and
`src/assets/icons/index.ts`). This approach keeps the bundle small and allows
infinite resolution scaling.

## Asset Directory Structure

```
src/assets/
├── sprites/
│   ├── player/          # Player walk frames (16x16 PNG, extracted from Kenney Roguelike Characters)
│   │   ├── player_down_0.png ... player_down_3.png
│   │   ├── player_left_0.png ... player_left_3.png
│   │   ├── player_right_0.png ... player_right_3.png
│   │   └── player_up_0.png ... player_up_3.png
│   └── tiles/           # Tilemap spritesheets (Kenney Tiny Town / Tiny Farm)
│       ├── tiny-town-tilemap.png
│       └── tiny-farm-tilemap.png
└── icons/
    ├── game/            # 50x50 UI icons (Kenney Game Icons)
    │   ├── basket.png, cart.png, gear.png, locked.png, unlocked.png
    │   ├── wrench.png, exclamation.png, checkmark.png, information.png
    │   ├── warning.png, star.png, door.png
    │   └── sheet_white1x.png (spritesheet)
    └── ui/              # 16x16 UI tiles (Kenney UI Pack - Pixel Adventure)
        ├── tile_0000.png ... tile_0160.png
        └── ui-sheet-small-thin.png (spritesheet)
```
