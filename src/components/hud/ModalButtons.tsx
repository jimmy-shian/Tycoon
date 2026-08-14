import React from 'react';
import { Anchor, ChefHat, Coins, BookOpen } from 'lucide-react';
import { useGameStore } from '../../state/gameStore';

type ModalId = 'shop' | 'kitchen' | 'market' | 'encyclopedia';

interface ButtonSpec {
  id: ModalId;
  label: string;
  hotkey: string;
  Icon: React.ComponentType<{ size?: number }>;
}

const buttons: ButtonSpec[] = [
  { id: 'shop', label: '漁具店', hotkey: '1', Icon: Anchor },
  { id: 'kitchen', label: '海鮮廚房', hotkey: '2', Icon: ChefHat },
  { id: 'market', label: '市集', hotkey: '3', Icon: Coins },
  { id: 'encyclopedia', label: '圖鑑', hotkey: '4', Icon: BookOpen },
];

export const ModalButtons: React.FC = () => {
  const { activeModal, setActiveModal } = useGameStore();

  return (
    <div className="absolute top-3 right-3 flex items-center gap-2 pointer-events-auto z-10">
      {buttons.map(({ id, label, hotkey, Icon }) => {
        const active = activeModal === id;
        return (
          <button
            key={id}
            onClick={() => setActiveModal(active ? null : id)}
            className={`hud-btn ${active ? 'hud-btn-active' : ''}`}
            aria-pressed={active}
            title={`${label} (${hotkey})`}
          >
            <Icon size={16} className="hud-icon" aria-hidden="true" />
            <span className="hud-label-clear">{label}</span>
            <span className="hud-hotkey" aria-hidden="true">{hotkey}</span>
          </button>
        );
      })}
    </div>
  );
};
