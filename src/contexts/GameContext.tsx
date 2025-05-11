
"use client";

import type { ReactNode } from 'react';
import { createContext, useContext, useState, useCallback } from 'react';
import type { GenerateMissionOutput } from '@/ai/flows/generate-mission';

export interface PlayerStats {
  name: string;
  level: number;
  health: number;
  maxHealth: number;
  gear: string[];
  currentLocation: string;
  gameProgress: string;
}

export interface Mission extends GenerateMissionOutput {
  objective: string; // Overriding from GenerateMissionOutput for clarity, though it's the same.
}

interface GameState {
  playerStats: PlayerStats;
  currentMission: Mission | null;
  isLoadingMission: boolean;
}

interface GameContextType extends GameState {
  setPlayerStats: (stats: Partial<PlayerStats>) => void;
  setCurrentMission: (mission: Mission | null) => void;
  updateGameProgress: (progress: string) => void;
  setMissionLoadingStatus: (isLoading: boolean) => void;
}

const initialPlayerStats: PlayerStats = {
  name: 'Operator',
  level: 1,
  health: 100,
  maxHealth: 100,
  gear: ['Standard Issue Rifle', 'Kevlar Vest'],
  currentLocation: 'Firebase Phoenix',
  gameProgress: 'Newly deployed to the warzone. Awaiting first mission orders.',
};

const GameContext = createContext<GameContextType | undefined>(undefined);

export function GameProvider({ children }: { children: ReactNode }) {
  const [playerStats, setPlayerStatsState] = useState<PlayerStats>(initialPlayerStats);
  const [currentMission, setCurrentMissionState] = useState<Mission | null>(null);
  const [isLoadingMission, setIsLoadingMission] = useState<boolean>(false);

  const setPlayerStats = useCallback((newStats: Partial<PlayerStats>) => {
    setPlayerStatsState(prevStats => ({ ...prevStats, ...newStats }));
  }, []);

  const setCurrentMission = useCallback((mission: Mission | null) => {
    setCurrentMissionState(mission);
  }, []);
  
  const updateGameProgress = useCallback((progress: string) => {
    setPlayerStatsState(prevStats => ({ ...prevStats, gameProgress: progress }));
  }, []);

  const setMissionLoadingStatus = useCallback((isLoading: boolean) => {
    setIsLoadingMission(isLoading);
  }, []);

  return (
    <GameContext.Provider value={{ 
      playerStats, 
      currentMission, 
      isLoadingMission,
      setPlayerStats, 
      setCurrentMission, 
      updateGameProgress,
      setMissionLoadingStatus
    }}>
      {children}
    </GameContext.Provider>
  );
}

export function useGameContext() {
  const context = useContext(GameContext);
  if (context === undefined) {
    throw new Error('useGameContext must be used within a GameProvider');
  }
  return context;
}
