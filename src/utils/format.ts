export function formatMoney(value: number): string {
  return `$${Math.floor(value).toLocaleString("en-US")}`;
}

export function formatNumber(value: number): string {
  return Math.floor(value).toLocaleString("en-US");
}

export function formatCost(value: number): string {
  if (value >= 1000) {
    return `$${Math.round(value / 100) / 10}k`;
  }
  return `$${Math.floor(value)}`;
}

export function formatPercent(value: number): string {
  const clamped = Math.max(0, Math.min(1, value));
  return `${Math.round(clamped * 100)}%`;
}
