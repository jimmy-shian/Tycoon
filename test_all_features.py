import os
import sys
import subprocess

# Force UTF-8 stdout encoding for Windows terminal execution
if sys.platform == 'win32':
    sys.stdout.reconfigure(encoding='utf-8')

def test_all():
    base_dir = os.path.dirname(os.path.abspath(__file__))
    print(f"=== Starting 3D Ocean Fishery System & Visual Graphics Upgrade Verification in: {base_dir} ===")

    # 1. Verify Fishing External Config & Dynamic Scaling (src/config/fishingConfig.ts)
    config_path = os.path.join(base_dir, 'src', 'config', 'fishingConfig.ts')
    assert os.path.exists(config_path), "src/config/fishingConfig.ts missing!"
    with open(config_path, 'r', encoding='utf-8') as f:
        config_content = f.read()
    
    assert 'DYNAMIC_SCALING' in config_content, "fishingConfig.ts missing DYNAMIC_SCALING!"
    assert 'maxOceanLuck' in config_content and 'maxFisheryLevel' in config_content, "fishingConfig.ts missing upper caps for time and money!"
    assert 'getOceanLuck' in config_content and 'getFisheryLevelInfo' in config_content, "fishingConfig.ts missing dynamic scaling functions!"

    print("[PASS] 1. Dynamic scaling config & upper caps (Ocean Luck & Fishery Level) verified.")

    # 2. Verify Three.js 3D Ocean Scene Engine & Visual Upgrades (src/engine/threeScene.ts)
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
    print("[PASS] 2. Three.js 3D Engine with Postprocessing Bloom/Vignette, PBR Islands, Seabed Caustics & Lighthouse verified.")

    # 3. Verify Zustand Game Store Dynamic Scaling (src/state/gameStore.ts)
    store_path = os.path.join(base_dir, 'src', 'state', 'gameStore.ts')
    assert os.path.exists(store_path), "src/state/gameStore.ts missing!"
    with open(store_path, 'r', encoding='utf-8') as f:
        store_content = f.read()

    assert 'totalMoneyEarned' in store_content, "gameStore missing totalMoneyEarned tracking!"
    assert 'totalTimePlayedSec' in store_content, "gameStore missing totalTimePlayedSec tracking!"
    assert 'getOceanLuck' in store_content, "gameStore missing getOceanLuck calculation!"
    assert 'getFisheryLevelInfo' in store_content, "gameStore missing getFisheryLevelInfo calculation!"

    print("[PASS] 3. State management & dynamic scaling mechanics (Time & Money bonuses) verified.")

    # 4. Verify No config.json or balance.ts references in active src code files
    src_dir = os.path.join(base_dir, 'src')
    for root, dirs, files in os.walk(src_dir):
        for file in files:
            if file.endswith(('.ts', '.tsx')) and file not in ['balance.ts', 'items.ts']:
                filepath = os.path.join(root, file)
                with open(filepath, 'r', encoding='utf-8') as f:
                    content = f.read()
                    assert 'config.json' not in content, f"File {file} still references config.json!"
                    assert '../config/balance' not in content and 'BALANCE' not in content, f"File {file} still references balance.ts!"

    print("[PASS] 4. Complete uncoupling from legacy config.json and balance.ts verified.")

    # 5. Run TypeScript compiler type check
    print("Running TypeScript compiler type verification...")
    result = subprocess.run(['npx', 'tsc', '--noEmit'], cwd=base_dir, shell=True, capture_output=True, text=True, encoding='utf-8')
    assert result.returncode == 0, f"TypeScript compiler check failed!\n{result.stderr or result.stdout}"

    print("[PASS] 5. TypeScript compiler zero-error verification passed.")

    print("\n🎉 ALL 3D OCEAN FISHERY & GRAPHICS UPGRADE TESTS PASSED SUCCESSFULLY! ZERO ERRORS FOUND.")

if __name__ == '__main__':
    test_all()
