import React from 'react';
import { useGameStore } from '../../state/gameStore';
import { StatusBar } from './StatusBar';
import { ModalButtons } from './ModalButtons';
import { ControlHint } from './ControlHint';
import { ReelProgress } from './ReelProgress';
import { Notification } from './Notification';
import { GearDisplay } from './GearDisplay';
import { WaitingIndicator } from './WaitingIndicator';
import { CastPowerMeter } from './CastPowerMeter';

export const HUDLayout: React.FC = () => {
  return (
    <>
      <StatusBar />
      <ModalButtons />
      <ControlHint />
      <CastPowerMeter />
      <ReelProgress />
      <Notification />
      <GearDisplay />
      <WaitingIndicator />
    </>
  );
};
