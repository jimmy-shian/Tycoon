export interface ProgressBarProps {
  value: number;
  max?: number;
  label?: string;
  tone?: "accent" | "wood" | "money" | "info";
}

export function ProgressBar({
  value,
  max = 1,
  label,
  tone = "accent",
}: ProgressBarProps) {
  const ratio = max > 0 ? Math.max(0, Math.min(1, value / max)) : 0;
  const pct = Math.round(ratio * 100);

  return (
    <div
      className="progress"
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={Math.round(value)}
      aria-label={label}
    >
      <div
        className={`progress__fill progress__fill--${tone}`}
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}
