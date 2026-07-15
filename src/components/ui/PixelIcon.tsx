import type { CSSProperties } from "react";

export type PixelPalette = Record<string, string>;

export interface PixelIconDef {
  grid: string[];
  palette: PixelPalette;
}

export interface PixelIconProps {
  def: PixelIconDef;
  size?: number;
  className?: string;
  style?: CSSProperties;
  ariaLabel?: string;
}

export function PixelIcon({
  def,
  size = 24,
  className,
  style,
  ariaLabel,
}: PixelIconProps) {
  const rows = def.grid.length;
  const cols = def.grid[0]?.length ?? 0;
  const cell = 1;

  const rects: JSX.Element[] = [];
  for (let y = 0; y < rows; y++) {
    const row = def.grid[y];
    for (let x = 0; x < cols; x++) {
      const char = row[x];
      if (char === " " || char === ".") continue;
      const fill = def.palette[char];
      if (!fill) continue;
      rects.push(
        <rect
          key={`${x}-${y}`}
          x={x * cell}
          y={y * cell}
          width={cell}
          height={cell}
          fill={fill}
        />,
      );
    }
  }

  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox={`0 0 ${cols} ${rows}`}
      style={style}
      shapeRendering="crispEdges"
      role={ariaLabel ? "img" : undefined}
      aria-label={ariaLabel}
      aria-hidden={ariaLabel ? undefined : true}
    >
      {rects}
    </svg>
  );
}
