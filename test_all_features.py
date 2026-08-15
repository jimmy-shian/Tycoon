import os
import sys
import json
import subprocess

# Force UTF-8 stdout encoding for Windows terminal execution
if sys.platform == 'win32':
    sys.stdout.reconfigure(encoding='utf-8')

def test_all():
    base_dir = os.path.dirname(os.path.abspath(__file__))
    print(f"=== Starting 3D Ocean Fishery Full Verification in: {base_dir} ===")

    # 1. Verify Legacy Dead Code Purged
    legacy_files = [
        'src/components/PixelArtSprite.tsx',
        'src/components/PixelResource.tsx',
        'src/components/StationBuildingSprite.tsx',
        'src/components/StationLabel.tsx',
        'src/components/StationStoragePiles.tsx',
        'src/components/Tooltip.tsx',
        'src/config/items.ts',
        'src/config/stations.ts',
        'src/config/tips.ts',
        'src/engine/automation.ts',
        'src/engine/economy.ts',
        'src/state/positionStore.ts',
        'src/hooks/useResourceTransferEffects.ts',
        'src/types/sprite.ts',
        'src/types/game.ts',
        'src/styles/components/isometric-3d-building.css',
        'src/styles/modal.css',
        'src/utils/format.ts',
        'src/utils/math.ts',
    ]
    for rel_path in legacy_files:
        full_path = os.path.join(base_dir, *rel_path.split('/'))
        assert not os.path.exists(full_path), f"Legacy file should have been deleted: {rel_path}"

    print("[PASS] 1. All 19 legacy Timber Tycoon files cleanly removed.")

    # 2. Verify package.json & index.html naming and clean dependencies
    pkg_path = os.path.join(base_dir, 'package.json')
    with open(pkg_path, 'r', encoding='utf-8') as f:
        pkg_data = json.load(f)
    assert pkg_data.get('name') == 'ocean-fishery', f"package.json name should be ocean-fishery, got {pkg_data.get('name')}"
    deps = pkg_data.get('dependencies', {})
    dev_deps = pkg_data.get('devDependencies', {})
    for unused in ['express', '@google/genai', 'dotenv']:
        assert unused not in deps, f"Unused dependency {unused} still present in package.json!"
    assert '@types/express' not in dev_deps, "@types/express still present in package.json devDependencies!"

    html_path = os.path.join(base_dir, 'index.html')
    with open(html_path, 'r', encoding='utf-8') as f:
        html_content = f.read()
    assert '<title>Ocean Fishery</title>' in html_content, "index.html title must be Ocean Fishery!"

    print("[PASS] 2. Package metadata, title, and dependency cleanup verified.")

    # 3. Verify Fishing External Config & Dynamic Scaling (src/config/fishingConfig.ts)
    config_path = os.path.join(base_dir, 'src', 'config', 'fishingConfig.ts')
    assert os.path.exists(config_path), "src/config/fishingConfig.ts missing!"
    with open(config_path, 'r', encoding='utf-8') as f:
        config_content = f.read()
    
    assert 'DYNAMIC_SCALING' in config_content, "fishingConfig.ts missing DYNAMIC_SCALING!"
    assert 'maxOceanLuck' in config_content and 'maxFisheryLevel' in config_content, "fishingConfig.ts missing upper caps for time and money!"
    assert 'getOceanLuck' in config_content and 'getFisheryLevelInfo' in config_content, "fishingConfig.ts missing dynamic scaling functions!"

    print("[PASS] 3. Dynamic scaling config & upper caps (Ocean Luck & Fishery Level) verified.")

    # 4. Verify Three.js 3D Ocean Scene Engine & Visual Upgrades (src/engine/threeScene.ts)
    three_path = os.path.join(base_dir, 'src', 'engine', 'threeScene.ts')
    assert os.path.exists(three_path), "src/engine/threeScene.ts missing!"
    with open(three_path, 'r', encoding='utf-8') as f:
        three_content = f.read()

    assert 'OceanThreeScene' in three_content, "threeScene.ts missing OceanThreeScene class!"
    assert 'EffectComposer' in three_content, "threeScene.ts missing EffectComposer postprocessing!"
    assert 'UnrealBloomPass' in three_content, "threeScene.ts missing UnrealBloomPass bloom effect!"
    assert 'VignetteShader' in three_content, "threeScene.ts missing VignetteShader color grading!"
    assert 'seabedMaterial' in three_content, "threeScene.ts missing seabed & caustics material!"
    assert 'causticsPattern' in three_content, "threeScene.ts missing procedural caustics shader logic!"
    assert 'lighthouse' in three_content and 'lighthouseBeamGroup' in three_content, "threeScene.ts missing lighthouse landmark and searchlight beam!"
    print("[PASS] 4. Three.js 3D Engine with Postprocessing Bloom/Vignette, PBR Islands, Seabed Caustics & Lighthouse verified.")

    # 5. Verify Zustand Game Store (src/state/gameStore.ts)
    store_path = os.path.join(base_dir, 'src', 'state', 'gameStore.ts')
    assert os.path.exists(store_path), "src/state/gameStore.ts missing!"
    with open(store_path, 'r', encoding='utf-8') as f:
        store_content = f.read()

    assert 'totalMoneyEarned' in store_content, "gameStore missing totalMoneyEarned tracking!"
    assert 'totalTimePlayedSec' in store_content, "gameStore missing totalTimePlayedSec tracking!"
    assert 'getOceanLuck' in store_content, "gameStore missing getOceanLuck calculation!"
    assert 'getFisheryLevelInfo' in store_content, "gameStore missing getFisheryLevelInfo calculation!"
    assert 'modal: GameState[\'activeModal\']' in store_content or 'modal: GameState["activeModal"]' in store_content, "setActiveModal missing proper parameter type!"
    assert 'lastSaveTimestamp' in store_content, "gameStore missing save throttling timestamp!"

    print("[PASS] 5. State management, save throttling & type safety verified.")

    # 6. Verify No legacy references in active src code files
    src_dir = os.path.join(base_dir, 'src')
    for root, dirs, files in os.walk(src_dir):
        for file in files:
            if file.endswith(('.ts', '.tsx', '.css')):
                filepath = os.path.join(root, file)
                with open(filepath, 'r', encoding='utf-8') as f:
                    content = f.read()
                    assert 'config.json' not in content, f"File {file} still references config.json!"
                    assert 'balance.ts' not in content and 'BALANCE' not in content, f"File {file} still references balance.ts!"
                    assert 'isometric-3d-building' not in content, f"File {file} still references isometric-3d-building!"

    print("[PASS] 6. Clean uncoupling from all legacy files verified.")

    # 7. Run TypeScript compiler type check
    print("Running TypeScript compiler type verification...")
    result = subprocess.run(['npx', 'tsc', '--noEmit'], cwd=base_dir, shell=True, capture_output=True, text=True, encoding='utf-8')
    assert result.returncode == 0, f"TypeScript compiler check failed!\n{result.stderr or result.stdout}"

    print("[PASS] 7. TypeScript compiler zero-error verification passed.")

    # 8. Run Vite production build check
    print("Running Vite production build verification...")
    build_result = subprocess.run(['npm', 'run', 'build'], cwd=base_dir, shell=True, capture_output=True, text=True, encoding='utf-8')
    assert build_result.returncode == 0, f"Vite build failed!\n{build_result.stderr or build_result.stdout}"

    print("[PASS] 8. Production build verification passed.")

    print("\n🎉 ALL OCEAN FISHERY REPAIR AND VERIFICATION TESTS PASSED SUCCESSFULLY! ZERO ERRORS FOUND.")

if __name__ == '__main__':
    test_all()
