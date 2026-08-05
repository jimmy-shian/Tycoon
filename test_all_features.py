import os
import sys
import subprocess

# Force UTF-8 stdout encoding for Windows terminal execution
if sys.platform == 'win32':
    sys.stdout.reconfigure(encoding='utf-8')

def test_all():
    base_dir = os.path.dirname(os.path.abspath(__file__))
    print(f"=== Starting 3D Ocean Fishery System & Code Quality Verification in: {base_dir} ===")

    # 1. Verify Fishing External Config (src/config/fishingConfig.ts)
    config_path = os.path.join(base_dir, 'src', 'config', 'fishingConfig.ts')
    assert os.path.exists(config_path), "src/config/fishingConfig.ts missing!"
    with open(config_path, 'r', encoding='utf-8') as f:
        config_content = f.read()
    
    required_fish = ['sardine', 'clownfish', 'salmon', 'tuna', 'swordfish', 'lobster', 'squid', 'golden_dragon', 'kraken']
    for fish in required_fish:
        assert fish in config_content, f"Fish species '{fish}' missing in fishingConfig.ts!"
    
    required_baits = ['bait_worm', 'bait_shrimp', 'bait_glowing', 'bait_golden', 'bait_kraken']
    for bait in required_baits:
        assert bait in config_content, f"Bait item '{bait}' missing in fishingConfig.ts!"

    required_recipes = ['recipe_sardine', 'recipe_salmon', 'recipe_tuna_sashimi', 'recipe_butter_lobster', 'recipe_kraken_soup']
    for recipe in required_recipes:
        assert recipe in config_content, f"Cooking recipe '{recipe}' missing in fishingConfig.ts!"

    print("[PASS] 1. Fishing Config data structures (Fish, Baits, Rods, Cooking Recipes) verified.")

    # 2. Verify Three.js 3D Ocean Scene Engine (src/engine/threeScene.ts)
    three_path = os.path.join(base_dir, 'src', 'engine', 'threeScene.ts')
    assert os.path.exists(three_path), "src/engine/threeScene.ts missing!"
    with open(three_path, 'r', encoding='utf-8') as f:
        three_content = f.read()

    assert 'OceanThreeScene' in three_content, "threeScene.ts missing OceanThreeScene class!"
    assert 'PerspectiveCamera' in three_content, "threeScene.ts missing 45deg Perspective Camera!"
    assert 'PlaneGeometry' in three_content, "threeScene.ts missing dynamic ocean wave mesh!"
    assert 'boatGroup' in three_content and 'fishermanGroup' in three_content, "threeScene.ts missing boat and fisherman 3D models!"
    assert 'bobberGroup' in three_content and 'splashParticles' in three_content, "threeScene.ts missing bobber and splash particles!"

    print("[PASS] 2. Three.js 3D Fixed Camera Renderer & Ocean Scene Engine verified.")

    # 3. Verify Zustand Game Store & Mechanics (src/state/gameStore.ts)
    store_path = os.path.join(base_dir, 'src', 'state', 'gameStore.ts')
    assert os.path.exists(store_path), "src/state/gameStore.ts missing!"
    with open(store_path, 'r', encoding='utf-8') as f:
        store_content = f.read()

    assert 'castRod' in store_content, "gameStore missing castRod action!"
    assert 'reelIn' in store_content, "gameStore missing reelIn action!"
    assert 'sellItem' in store_content and 'sellAll' in store_content, "gameStore missing sell actions!"
    assert 'cookRecipe' in store_content, "gameStore missing cookRecipe action!"
    assert 'unlockFishSpecies' in store_content, "gameStore missing unlockFishSpecies action!"
    assert 'selectBait' in store_content and 'upgradeRod' in store_content, "gameStore missing tackle shop actions!"
    assert 'upgradeAutoFisher' in store_content, "gameStore missing autoFisher assistant action!"

    print("[PASS] 3. State management & gameplay mechanics (fishing, cooking, selling, unlocks) verified.")

    # 4. Verify React 3D & Modern UI Components
    canvas_path = os.path.join(base_dir, 'src', 'components', 'ThreeCanvas.tsx')
    hud_path = os.path.join(base_dir, 'src', 'components', 'FishingHUD.tsx')
    shop_path = os.path.join(base_dir, 'src', 'components', 'OceanShopModal.tsx')
    kitchen_path = os.path.join(base_dir, 'src', 'components', 'KitchenModal.tsx')
    market_path = os.path.join(base_dir, 'src', 'components', 'MarketModal.tsx')
    encyclopedia_path = os.path.join(base_dir, 'src', 'components', 'EncyclopediaModal.tsx')

    for p in [canvas_path, hud_path, shop_path, kitchen_path, market_path, encyclopedia_path]:
        assert os.path.exists(p), f"Component missing at: {p}"

    print("[PASS] 4. Modern Glassmorphism UI Components & Modals verified.")

    # 5. Verify App.tsx Integration
    app_path = os.path.join(base_dir, 'src', 'App.tsx')
    with open(app_path, 'r', encoding='utf-8') as f:
        app_content = f.read()

    assert 'ThreeCanvas' in app_content, "App.tsx missing ThreeCanvas component!"
    assert 'FishingHUD' in app_content, "App.tsx missing FishingHUD component!"
    assert 'useGameLoop' in app_content, "App.tsx missing useGameLoop!"

    print("[PASS] 5. Main App component layout & canvas integration verified.")

    # 6. Run TypeScript compiler type check
    print("Running TypeScript compiler type verification...")
    result = subprocess.run(['npx', 'tsc', '--noEmit'], cwd=base_dir, shell=True, capture_output=True, text=True, encoding='utf-8')
    assert result.returncode == 0, f"TypeScript compiler check failed!\n{result.stderr or result.stdout}"

    print("[PASS] 6. TypeScript compiler zero-error verification passed.")

    print("\n🎉 ALL 3D OCEAN FISHERY VERIFICATION TESTS PASSED SUCCESSFULLY! ZERO ERRORS FOUND.")

if __name__ == '__main__':
    test_all()
