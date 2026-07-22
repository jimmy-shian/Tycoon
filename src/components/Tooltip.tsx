import React, { useState, useRef } from 'react';

interface TooltipProps {
  text: string;
  children: React.ReactNode;
  position?: 'top' | 'bottom' | 'left' | 'right';
  maxWidth?: string;
  key?: React.Key;
}

export function Tooltip({ text, children, position = 'top', maxWidth = 'max-w-[180px]' }: TooltipProps) {
  const [visible, setVisible] = useState(false);
  const [coords, setCoords] = useState({ top: 0, left: 0, transform: 'translate(-50%, -100%)' });
  const [effectivePos, setEffectivePos] = useState<'top' | 'bottom' | 'left' | 'right'>(position);
  const triggerRef = useRef<HTMLSpanElement>(null);

  const updatePosition = () => {
    if (!triggerRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    let currentPos = position;

    // Auto-flip if item is too close to top of screen
    if (currentPos === 'top' && rect.top < 50) {
      currentPos = 'bottom';
    }

    let top = rect.top - 8;
    let left = rect.left + rect.width / 2;
    let transform = 'translate(-50%, -100%)';

    if (currentPos === 'bottom') {
      top = rect.bottom + 8;
      transform = 'translate(-50%, 0)';
    } else if (currentPos === 'right') {
      top = rect.top + rect.height / 2;
      left = rect.right + 8;
      transform = 'translate(0, -50%)';
    } else if (currentPos === 'left') {
      top = rect.top + rect.height / 2;
      left = rect.left - 8;
      transform = 'translate(-100%, -50%)';
    }

    const minLeft = 10;
    const maxLeft = window.innerWidth - 10;
    if (left < minLeft) left = minLeft;
    if (left > maxLeft) left = maxLeft;

    setCoords({ top, left, transform });
    setEffectivePos(currentPos);
  };

  const handleMouseEnter = () => {
    updatePosition();
    setVisible(true);
  };

  const handleMouseLeave = () => {
    setVisible(false);
  };

  let arrowClasses = 'bottom-[-3.5px] left-1/2 -translate-x-1/2 rotate-45 border-r border-b';
  if (effectivePos === 'bottom') {
    arrowClasses = 'top-[-3.5px] left-1/2 -translate-x-1/2 rotate-45 border-l border-t';
  } else if (effectivePos === 'right') {
    arrowClasses = 'left-[-3.5px] top-1/2 -translate-y-1/2 rotate-45 border-l border-b';
  } else if (effectivePos === 'left') {
    arrowClasses = 'right-[-3.5px] top-1/2 -translate-y-1/2 rotate-45 border-r border-t';
  }

  return (
    <span
      ref={triggerRef}
      className="relative inline-flex items-center cursor-help"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onFocus={handleMouseEnter}
      onBlur={handleMouseLeave}
      onMouseMove={updatePosition}
    >
      {children}
      {visible && (
        <div
          className={[
            'fixed z-50 pointer-events-none',
            'bg-zinc-950/95 border border-emerald-500/40 text-slate-100',
            'text-[10px] sm:text-xs leading-snug font-bold px-2.5 py-1.5 rounded-lg',
            'shadow-[0_0_0_1px_rgba(0,0,0,0.8),0_8px_24px_rgba(0,0,0,0.6)]',
            'whitespace-nowrap backdrop-blur-sm',
            maxWidth,
            'animate-tooltip-in',
          ].join(' ')}
          style={{ top: `${coords.top}px`, left: `${coords.left}px`, transform: coords.transform }}
        >
          {text}
          <span className={`absolute w-1.5 h-1.5 bg-zinc-950 border-emerald-500/40 ${arrowClasses}`} />
        </div>
      )}
    </span>
  );
}
