import React from 'react';
import { PixelLog, PixelPlank, PixelCrate, PixelWater, PixelMilk } from './PixelResource';

export type StorageItemType = 
  | 'wood' 
  | 'plank' 
  | 'crate' 
  | 'water' 
  | 'milk' 
  | 'meat' 
  | 'apple' 
  | 'honey' 
  | 'jam' 
  | 'honeyJam';

export interface StorageItem {
  type: StorageItemType;
  count: number;
}

interface StationStoragePilesProps {
  inputs: StorageItem[];
  outputs: StorageItem[];
  progress?: number;
  progressBarColor?: string;
}

function renderPileItem(type: StorageItemType, key: string) {
  switch (type) {
    case 'wood':
      return <PixelLog key={key} />;
    case 'plank':
      return <PixelPlank key={key} />;
    case 'crate':
      return <PixelCrate key={key} />;
    case 'water':
      return <PixelWater key={key} />;
    case 'milk':
      return <PixelMilk key={key} />;
    case 'apple':
      return <span key={key} className="text-xl drop-shadow">🍎</span>;
    case 'honey':
      return <span key={key} className="text-xl drop-shadow">🍯</span>;
    case 'jam':
      return <span key={key} className="text-xl drop-shadow">🫙</span>;
    case 'honeyJam':
      return <span key={key} className="text-xl drop-shadow">🏺</span>;
    case 'meat':
      return <span key={key} className="text-xl drop-shadow">🥩</span>;
    default:
      return null;
  }
}

/**
 * Generate triangle/pyramid formation positions for stacked items
 * Max 50 items rendered in triangular pattern
 * Built from BOTTOM UP - first items at bottom row, last item at tip
 */
function getTrianglePositions(count: number): { x: number; y: number; zIndex: number }[] {
  const positions: { x: number; y: number; zIndex: number }[] = [];
  const maxRender = Math.min(50, count);
  
  // Triangle formation: build from bottom up
  // Bottom row has most items, tip has 1 item
  // For 50 items: we need ~10 rows (1+2+3+...+10 = 55, so 10 rows with last row partial)
  // First placed items go to bottom row (row 9), last item goes to top (row 0)
  
  const itemSpacing = 10; // horizontal spacing
  const rowSpacing = 8; // vertical spacing between rows
  const baseY = 35; // bottom row Y position
  const maxRows = 10;
  
  // Calculate how many rows we need and items per row
  let remainingItems = maxRender;
  const rowsData: { itemsInRow: number; rowIndex: number }[] = [];
  
  for (let row = maxRows - 1; row >= 0 && remainingItems > 0; row--) {
    const maxItemsInRow = row + 1;
    const itemsInRow = Math.min(maxItemsInRow, remainingItems);
    rowsData.push({ itemsInRow, rowIndex: row });
    remainingItems -= itemsInRow;
  }
  
  // Now assign positions - first items (index 0, 1, 2...) go to bottom rows
  let itemIndex = 0;
  for (const rowData of rowsData) {
    const row = rowData.rowIndex;
    const itemsInRow = rowData.itemsInRow;
    const rowWidth = (itemsInRow - 1) * itemSpacing;
    const rowStartX = -rowWidth / 2;
    const y = baseY - (maxRows - 1 - row) * rowSpacing;
    
    for (let col = 0; col < itemsInRow; col++) {
      positions.push({
        x: rowStartX + col * itemSpacing,
        y: y,
        zIndex: 20 + row + col,
      });
      itemIndex++;
    }
  }
  
  return positions;
}

export function StationStoragePiles({
  inputs,
  outputs,
  progress,
  progressBarColor = 'bg-amber-400',
}: StationStoragePilesProps) {
  // Flatten input items into render array with triangle positions
  const inputPileItems: { type: StorageItemType; id: string; x: number; y: number; zIndex: number }[] = [];
  inputs.forEach((item) => {
    const positions = getTrianglePositions(item.count);
    positions.forEach((pos, i) => {
      inputPileItems.push({ 
        type: item.type, 
        id: `input-${item.type}-${i}`,
        x: pos.x,
        y: pos.y,
        zIndex: pos.zIndex,
      });
    });
  });

  // Flatten output items into render array with triangle positions
  const outputPileItems: { type: StorageItemType; id: string; x: number; y: number; zIndex: number }[] = [];
  outputs.forEach((item) => {
    const positions = getTrianglePositions(item.count);
    positions.forEach((pos, i) => {
      outputPileItems.push({ 
        type: item.type, 
        id: `output-${item.type}-${i}`,
        x: pos.x,
        y: pos.y,
        zIndex: pos.zIndex,
      });
    });
  });

  return (
    <>
      <div className="absolute inset-0 pointer-events-none">
        {/* Left Side: Input Storage Pile - Triangle Formation */}
        {inputPileItems.map((item) => (
          <div
            key={item.id}
            className="absolute transition-transform duration-300 ease-out"
            style={{
              left: `${item.x}px`,
              top: `${item.y}px`,
              zIndex: item.zIndex,
            }}
          >
            {renderPileItem(item.type, item.id)}
          </div>
        ))}

        {/* Right Side: Output Storage Pile - Triangle Formation */}
        {outputPileItems.map((item) => (
          <div
            key={item.id}
            className="absolute transition-transform duration-300 ease-out animate-pulse"
            style={{
              right: `${-item.x}px`,
              top: `${item.y}px`,
              zIndex: item.zIndex,
            }}
          >
            {renderPileItem(item.type, item.id)}
          </div>
        ))}
      </div>

      {/* Progress Bar Overlay at Station Base */}
      {progress !== undefined && progress >= 0 && (
        <div className="w-full bg-black/75 py-0.5 px-2 rounded-lg text-xs text-center border border-emerald-900/30 z-20">
          <div className="w-full h-1.5 bg-zinc-950 rounded-full overflow-hidden">
            <div
              className={`h-full ${progressBarColor} transition-all duration-100 ease-linear`}
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      )}
    </>
  );
}
