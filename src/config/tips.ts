import { GameState } from '../types/game';

/**
 * Evaluates game state and returns contextual guidance tip.
 */
export function getContextualTip(state: GameState): string {
  const { stats, money, crateMachine } = state;
  if (stats.totalWoodHarvested === 0) {
    return '🌲 歡迎加入！請利用 鍵盤 WASD / 方向鍵 控制角色移動到左上角的「林木區」砍伐木頭！';
  }
  if (stats.totalWoodHarvested > 0 && stats.totalPlanksProduced === 0) {
    return '🪚 太棒了！背著木頭移動到左下角「鋸木廠」上，會自動將 2 個木頭加工為 1 個木板！';
  }
  if (stats.totalPlanksProduced > 0 && stats.totalMoneyEarned === 0 && money === 0) {
    return '🏪 很好！帶著木板移動到右側的「販售站」上，將自動售出獲得金錢！';
  }
  if (money >= 120 && stats.totalMoneyEarned < 300) {
    return '👷 恭喜賺到第一桶金！走到上方「招募中心」或點「工坊管理」，雇用你的第一名「自動化伐木工」吧！';
  }
  if (money >= 500 && !crateMachine.unlocked) {
    return '📦 已累積充足資金！前往右下角「裝箱廠」或按 E 鍵，花費 $500 解鎖高價的「木箱生產鏈」！';
  }
  return '🚀 自動化擴建中！不斷升級背包容量與鋸木機速度，並雇用更多專業工人，打造最強木材帝國！';
}
