// SceneRegistry：讓非 React 程式碼（useKeyboard interval）能直接讀取目前掛載的場景實例。
// 解決 window.__oceanSceneRef 間接參考在 React render 時序下可能取到舊值的競態問題。
import type { OceanThreeScene } from '../engine/threeScene';

export const sceneRegistry: { current: OceanThreeScene | null } = {
  current: null,
};
