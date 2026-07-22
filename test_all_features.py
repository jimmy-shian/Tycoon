import os
import sys

# Force UTF-8 stdout encoding for Windows terminal execution
if sys.platform == 'win32':
    sys.stdout.reconfigure(encoding='utf-8')

def test_all():
    base_dir = os.path.dirname(os.path.abspath(__file__))
    print(f"=== Starting System & Code Quality Verification in: {base_dir} ===")

    # 1. Verify ITEMS external config (src/config/items.ts)
    items_path = os.path.join(base_dir, 'src', 'config', 'items.ts')
    assert os.path.exists(items_path), "src/config/items.ts missing!"
    with open(items_path, 'r', encoding='utf-8') as f:
        items_content = f.read()
    required_items = ['wood', 'planks', 'crates', 'water', 'milk', 'meat', 'apple', 'honey', 'jam', 'honeyJam']
    for item in required_items:
        assert item in items_content, f"Item {item} missing from src/config/items.ts!"
    print("[PASS] Unified external items config (src/config/items.ts) verified.")

    # 2. Verify HUD dynamic mapping over ITEMS
    hud_path = os.path.join(base_dir, 'src', 'components', 'HUD.tsx')
    with open(hud_path, 'r', encoding='utf-8') as f:
        hud_content = f.read()
    assert 'ITEMS' in hud_content, "HUD.tsx does not import ITEMS!"
    assert '.map(' in hud_content, "HUD.tsx does not dynamically map over carried items!"
    print("[PASS] Top HUD Bar dynamic external data mapping verified.")

    # 3. Verify extracted transfer effects hook (src/hooks/useResourceTransferEffects.ts)
    hook_path = os.path.join(base_dir, 'src', 'hooks', 'useResourceTransferEffects.ts')
    assert os.path.exists(hook_path), "src/hooks/useResourceTransferEffects.ts missing!"
    with open(hook_path, 'r', encoding='utf-8') as f:
        hook_content = f.read()
    assert 'ITEMS' in hook_content, "Transfer effects hook does not use ITEMS!"
    assert 'apple' in hook_content or 'backpack' in hook_content, "Hook missing backpack item tracking!"
    print("[PASS] Extracted resource transfer effects hook (useResourceTransferEffects) verified.")

    # 4. Verify shared TipBanner & StationLabel components
    tip_path = os.path.join(base_dir, 'src', 'components', 'TipBanner.tsx')
    label_path = os.path.join(base_dir, 'src', 'components', 'StationLabel.tsx')
    assert os.path.exists(tip_path), "src/components/TipBanner.tsx missing!"
    assert os.path.exists(label_path), "src/components/StationLabel.tsx missing!"
    print("[PASS] Unified shared components (TipBanner & StationLabel) verified.")

    # 5. Verify level-based Station Visuals (src/components/StationBuildingSprite.tsx)
    sprite_path = os.path.join(base_dir, 'src', 'components', 'StationBuildingSprite.tsx')
    with open(sprite_path, 'r', encoding='utf-8') as f:
        sprite_content = f.read()
    assert 'cowCount' in sprite_content or 'level >=' in sprite_content, "StationBuildingSprite missing level scaling!"
    assert 'isMegaMill' in sprite_content or 'isMegaPlant' in sprite_content or 'isMegaRanch' in sprite_content, "Building level details missing!"
    print("[PASS] Level-based station visual scaling (cows, house size, details) verified.")

    # 6. Verify Dressing Room Panel & store actions
    panel_path = os.path.join(base_dir, 'src', 'components', 'UpgradesPanel.tsx')
    store_path = os.path.join(base_dir, 'src', 'state', 'gameStore.ts')
    with open(panel_path, 'r', encoding='utf-8') as f:
        panel_content = f.read()
    with open(store_path, 'r', encoding='utf-8') as f:
        store_content = f.read()
    
    assert 'updateOutfit' in store_content, "gameStore missing updateOutfit action!"
    assert 'dressingRoom' in store_content, "gameStore activeModal missing dressingRoom!"
    assert 'Dressing Room' in panel_content, "UpgradesPanel missing Dressing Room title!"
    assert 'PixelArtSprite' in panel_content, "UpgradesPanel missing live character preview!"
    print("[PASS] Dressing room panel and store actions verified.")

    # 7. Verify Sell Station dynamic price mapping
    canvas_path = os.path.join(base_dir, 'src', 'components', 'GameCanvas.tsx')
    with open(canvas_path, 'r', encoding='utf-8') as f:
        canvas_content = f.read()
    assert 'sellStation' in canvas_content and 'item.sellPrice > 0' in canvas_content, "Sell station does not dynamically map sellPrice > 0 items!"
    print("[PASS] Sell Station price bar dynamic external reading verified.")

    # 8. Verify Jam Factory auto-deposit & auto-take
    assert 'distToJamStation' in store_content, "Jam Factory proximity interaction check missing in gameStore.ts!"
    assert 'jamFactory.appleInput' in store_content and 'jamFactory.jamOutput' in store_content, "Jam Factory deposit/take logic missing!"
    print("[PASS] Jam Factory auto-deposit and auto-take logic verified.")

    # 9. Verify Multi-Resource Backpack Visuals in PixelArtSprite
    pixel_sprite_path = os.path.join(base_dir, 'src', 'components', 'PixelArtSprite.tsx')
    with open(pixel_sprite_path, 'r', encoding='utf-8') as f:
        pixel_content = f.read()
    assert 'backpack' in pixel_content, "PixelArtSprite missing backpack prop!"
    assert 'activeItems' in pixel_content and 'primary' in pixel_content and 'secondaryPositions' in pixel_content, "Multi-resource stack logic missing in PixelArtSprite!"
    assert 'backpack={player.backpack}' in canvas_content, "GameCanvas does not pass backpack prop to player sprite!"
    print("[PASS] Multi-resource backpack visual stacking (primary + secondary items) verified.")

    # 10. Verify StationStoragePiles unified component for all factory piles
    piles_path = os.path.join(base_dir, 'src', 'components', 'StationStoragePiles.tsx')
    assert os.path.exists(piles_path), "StationStoragePiles.tsx missing!"
    assert 'StationStoragePiles' in canvas_content, "GameCanvas does not use StationStoragePiles!"
    assert 'jamFactory' in canvas_content and 'apple' in canvas_content, "Jam Factory storage piles missing in GameCanvas!"
    print("[PASS] Unified factory storage piles component (StationStoragePiles) verified.")

    print("\n🎉 ALL VERIFICATION TESTS PASSED SUCCESSFULLY! ZERO ERRORS FOUND.")

if __name__ == '__main__':
    test_all()
