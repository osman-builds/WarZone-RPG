"use client";

import type { ReactNode } from 'react';
import { createContext, useContext, useState, useCallback, useRef } from 'react';

export interface PlayerStats {
  name: string;
  level: number;
  health: number;
  maxHealth: number;
  xp: number;
  xpToNextLevel: number;
  kills: number;
  score: number;
  gear: string[];
  currentLocation: string;
  gameProgress: string;
}

export interface Mission {
  missionObjective: string;
  estimatedCompletionTime: string;
  reward: string;
  objective: string;
}

export interface LogEntry {
  id: string;
  timestamp: Date;
  message: string;
  type: 'info' | 'success' | 'warning' | 'danger';
}

interface GameState {
  playerStats: PlayerStats;
  currentMission: Mission | null;
  isLoadingMission: boolean;
  gameLog: LogEntry[];
}

interface GameContextType extends GameState {
  setPlayerStats: (stats: Partial<PlayerStats>) => void;
  setCurrentMission: (mission: Mission | null) => void;
  updateGameProgress: (progress: string) => void;
  setMissionLoadingStatus: (isLoading: boolean) => void;
  addLogEntry: (message: string, type: LogEntry['type']) => void;
  gainXP: (amount: number) => void;
  addKill: () => void;
  addScore: (points: number) => void;
  completeMission: () => void;
}

const initialPlayerStats: PlayerStats = {
  name: 'Operator',
  level: 1,
  health: 100,
  maxHealth: 100,
  xp: 0,
  xpToNextLevel: 100,
  kills: 0,
  score: 0,
  gear: ['Standard Issue Rifle', 'Kevlar Vest'],
  currentLocation: 'Firebase Phoenix',
  gameProgress: 'Newly deployed to the warzone. Awaiting first mission orders.',
};

const GameContext = createContext<GameContextType | undefined>(undefined);

export function GameProvider({ children }: { children: ReactNode }) {
  const [playerStats, setPlayerStatsState] = useState<PlayerStats>(initialPlayerStats);
  const [currentMission, setCurrentMissionState] = useState<Mission | null>(null);
  const [isLoadingMission, setIsLoadingMission] = useState<boolean>(false);
  const logIdRef = useRef(1); // monotonically incrementing — never duplicates
  const [gameLog, setGameLog] = useState<LogEntry[]>([
    { id: '0', timestamp: new Date(), message: 'Operator deployed to Firebase Phoenix. Awaiting orders.', type: 'info' },
  ]);

  const addLogEntry = useCallback((message: string, type: LogEntry['type'] = 'info') => {
    const id = String(logIdRef.current++);
    setGameLog(prev => [
      { id, timestamp: new Date(), message, type },
      ...prev.slice(0, 49),
    ]);
  }, []);

  const setPlayerStats = useCallback((newStats: Partial<PlayerStats>) => {
    setPlayerStatsState(prev => ({ ...prev, ...newStats }));
  }, []);

  const setCurrentMission = useCallback((mission: Mission | null) => {
    setCurrentMissionState(mission);
  }, []);

  const updateGameProgress = useCallback((progress: string) => {
    setPlayerStatsState(prev => ({ ...prev, gameProgress: progress }));
  }, []);

  const setMissionLoadingStatus = useCallback((isLoading: boolean) => {
    setIsLoadingMission(isLoading);
  }, []);

  const gainXP = useCallback((amount: number) => {
    setPlayerStatsState(prev => {
      const newXP = prev.xp + amount;
      if (newXP >= prev.xpToNextLevel) {
        const newLevel = prev.level + 1;
        addLogEntry(`LEVEL UP! You reached Level ${newLevel}!`, 'success');
        return {
          ...prev,
          xp: newXP - prev.xpToNextLevel,
          xpToNextLevel: Math.floor(prev.xpToNextLevel * 1.5),
          level: newLevel,
          maxHealth: prev.maxHealth + 10,
          health: Math.min(prev.health + 10, prev.maxHealth + 10),
        };
      }
      return { ...prev, xp: newXP };
    });
  }, [addLogEntry]);

  const addKill = useCallback(() => {
    setPlayerStatsState(prev => ({ ...prev, kills: prev.kills + 1 }));
    addLogEntry('Enemy neutralized. +1 Kill.', 'danger');
  }, [addLogEntry]);

  const addScore = useCallback((points: number) => {
    setPlayerStatsState(prev => ({ ...prev, score: prev.score + points }));
  }, []);

  const completeMission = useCallback(() => {
    setPlayerStatsState(prev => {
      const scoreGain = prev.level * 500;
      addLogEntry(`Mission complete! +${scoreGain} score, +${prev.level * 50} XP.`, 'success');
      return { ...prev, score: prev.score + scoreGain };
    });
    gainXP(playerStats.level * 50);
    setCurrentMissionState(null);
  }, [gainXP, playerStats.level, addLogEntry]);

  return (
    <GameContext.Provider value={{
      playerStats,
      currentMission,
      isLoadingMission,
      gameLog,
      setPlayerStats,
      setCurrentMission,
      updateGameProgress,
      setMissionLoadingStatus,
      addLogEntry,
      gainXP,
      addKill,
      addScore,
      completeMission,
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
