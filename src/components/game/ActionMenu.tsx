'use client';

import dynamic from 'next/dynamic';
import { useState } from 'react';
import { useGameContext } from '@/contexts/GameContext';
import { useToast } from '@/hooks/use-toast';
import type { BattlefieldCallbacks } from './InteractiveBattlefield';
import { Wand2, Bed, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';

const InteractiveBattlefield = dynamic(
  () => import('./InteractiveBattlefield').then(m => ({ default: m.InteractiveBattlefield })),
  { ssr: false, loading: () => (
    <div className="w-full h-full flex items-center justify-center bg-background/80">
      <p className="text-[#C5A028] font-brand text-xs uppercase tracking-widest animate-pulse">Loading battlefield…</p>
    </div>
  )},
);

interface ActionMenuProps {
  onGenerateMissionClick: () => void;
}

export function ActionMenu({ onGenerateMissionClick }: ActionMenuProps) {
  const { playerStats, setPlayerStats, gainXP, addKill, addScore, addLogEntry } = useGameContext();
  const { toast } = useToast();
  const [restCooldown, setRestCooldown] = useState(false);

  const handleKill = () => {
    addKill();
    gainXP(25);
    addScore(100);
  };

  const handleDamage = (dmg: number) => {
    const newHp = Math.max(0, playerStats.health - dmg);
    setPlayerStats({ health: newHp });
    addLogEntry(`Took ${dmg} damage from enemy return fire. HP: ${newHp}/${playerStats.maxHealth}.`, 'danger');
    if (newHp < playerStats.maxHealth * 0.3) {
      toast({ title: '🩸 Critical health!', description: 'Find cover and rest.', variant: 'destructive' });
    }
  };

  const handleScout = (location: string, enemyCount: number) => {
    setPlayerStats({ currentLocation: location });
    gainXP(10);
    addScore(50);
    addLogEntry(`Moving into ${location} — ${enemyCount} enemies in range.`, 'warning');
    toast({ title: `📍 ${location}`, description: `${enemyCount} enemies nearby. Engage with caution.` });
  };

  const handleRest = () => {
    if (restCooldown) return;
    if (playerStats.health >= playerStats.maxHealth) {
      toast({ title: 'Already at full health' });
      return;
    }
    const heal = Math.floor(playerStats.maxHealth * 0.3);
    const newHp = Math.min(playerStats.health + heal, playerStats.maxHealth);
    setPlayerStats({ health: newHp });
    gainXP(5);
    addLogEntry(`Rested — recovered ${heal} HP. HP: ${newHp}/${playerStats.maxHealth}.`, 'success');
    toast({ title: `💤 Recovered ${heal} HP` });
    setRestCooldown(true);
    setTimeout(() => setRestCooldown(false), 5000);
  };

  const callbacks: BattlefieldCallbacks = {
    onKill: handleKill,
    onDamage: handleDamage,
    onScout: handleScout,
    onRest: handleRest,
    playerHealth: playerStats.health,
    playerMaxHealth: playerStats.maxHealth,
    playerLevel: playerStats.level,
  };

  return (
    <div className="flex flex-col h-full gap-3">
      {/* 3D interactive battlefield — takes all available height */}
      <div className="flex-1 min-h-[420px] rounded-md overflow-hidden border border-[#C5A028]/20 shadow-3d">
        <InteractiveBattlefield callbacks={callbacks} className="w-full h-full" />
      </div>

      {/* Minimal overlay controls below the viewport */}
      <div className="flex gap-2 flex-shrink-0">
        <Button
          onClick={onGenerateMissionClick}
          size="sm"
          className="flex-1 btn-3d font-brand uppercase tracking-wider text-xs"
        >
          <Wand2 className="mr-1.5 h-3.5 w-3.5" />
          Mission HQ
        </Button>
        <Button
          onClick={handleRest}
          size="sm"
          variant="outline"
          disabled={restCooldown || playerStats.health >= playerStats.maxHealth}
          className="flex-1 btn-3d font-brand uppercase tracking-wider text-xs border-border/50 bg-muted/20"
        >
          <Bed className="mr-1.5 h-3.5 w-3.5" />
          {restCooldown ? 'Resting…' : 'Rest'}
        </Button>
        <Button
          onClick={() => window.location.reload()}
          size="sm"
          variant="outline"
          className="btn-3d font-brand uppercase tracking-wider text-xs border-border/50 bg-muted/20 px-3"
          title="Respawn battlefield"
        >
          <RefreshCw className="h-3.5 w-3.5" />
        </Button>
      </div>
    </div>
  );
}
