"use client";

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { useGameContext } from '@/contexts/GameContext';
import { useToast } from '@/hooks/use-toast';
import { Binoculars, Backpack, Bed, Wand2, Skull, Shield, Package } from 'lucide-react';

const SCOUT_LOCATIONS = [
  { location: 'Abandoned Factory', enemies: Math.floor(Math.random() * 5) + 1, intel: 'Enemy supply cache spotted nearby.' },
  { location: 'Ruined Village', enemies: Math.floor(Math.random() * 3), intel: 'Civilians reported. Minimal hostiles.' },
  { location: 'Mountain Pass', enemies: Math.floor(Math.random() * 8) + 2, intel: 'Heavy fortification detected.' },
  { location: 'Coastal Docks', enemies: Math.floor(Math.random() * 4) + 1, intel: 'Enemy patrol boats active.' },
  { location: 'Dense Forest', enemies: Math.floor(Math.random() * 6) + 1, intel: 'Ambush positions identified.' },
];

interface ActionMenuProps {
  onGenerateMissionClick: () => void;
}

export function ActionMenu({ onGenerateMissionClick }: ActionMenuProps) {
  const { playerStats, setPlayerStats, gainXP, addKill, addScore, addLogEntry } = useGameContext();
  const { toast } = useToast();
  const [inventoryOpen, setInventoryOpen] = useState(false);
  const [scoutResult, setScoutResult] = useState<{ location: string; enemies: number; intel: string } | null>(null);
  const [scoutOpen, setScoutOpen] = useState(false);
  const [cooldowns, setCooldowns] = useState<Record<string, boolean>>({});

  const setCooldown = (action: string, ms: number) => {
    setCooldowns(prev => ({ ...prev, [action]: true }));
    setTimeout(() => setCooldowns(prev => ({ ...prev, [action]: false })), ms);
  };

  const handleScout = () => {
    if (cooldowns['scout']) return;
    const result = SCOUT_LOCATIONS[Math.floor(Math.random() * SCOUT_LOCATIONS.length)];
    const fixedResult = {
      location: result.location,
      enemies: Math.floor(Math.random() * 7) + (playerStats.level > 3 ? 3 : 1),
      intel: result.intel,
    };
    setScoutResult(fixedResult);
    setScoutOpen(true);
    setPlayerStats({ currentLocation: fixedResult.location });
    gainXP(10);
    addScore(50);
    addLogEntry(`Scouted ${fixedResult.location}: ${fixedResult.enemies} enemies spotted. ${fixedResult.intel}`, 'warning');
    setCooldown('scout', 3000);
    toast({ title: '🔭 Area Scouted', description: `Intelligence gathered from ${fixedResult.location}.` });
  };

  const handleEngage = () => {
    if (!scoutResult) return;
    const enemies = scoutResult.enemies;
    const hitChance = 0.6 + playerStats.level * 0.05;
    let kills = 0;
    let damageReceived = 0;
    for (let i = 0; i < enemies; i++) {
      if (Math.random() < hitChance) {
        kills++;
        addKill();
        gainXP(25);
        addScore(100);
      } else {
        damageReceived += Math.floor(Math.random() * 15) + 5;
      }
    }
    const newHealth = Math.max(0, playerStats.health - damageReceived);
    setPlayerStats({ health: newHealth });
    addLogEntry(`Engaged at ${scoutResult.location}: ${kills}/${enemies} neutralized. Took ${damageReceived} damage.`, 'danger');
    toast({
      title: `⚔️ Engagement Complete`,
      description: `${kills} enemies neutralized. Took ${damageReceived} damage.`,
      variant: newHealth < 30 ? 'destructive' : 'default',
    });
    setScoutOpen(false);
    setScoutResult(null);
  };

  const handleInventory = () => {
    setInventoryOpen(true);
  };

  const handleRest = () => {
    if (cooldowns['rest']) return;
    if (playerStats.health >= playerStats.maxHealth) {
      toast({ title: 'Already at full health', description: 'No recovery needed.', variant: 'default' });
      return;
    }
    const healAmount = Math.floor(playerStats.maxHealth * 0.3);
    const newHealth = Math.min(playerStats.health + healAmount, playerStats.maxHealth);
    setPlayerStats({ health: newHealth });
    gainXP(5);
    addLogEntry(`Rested and recovered ${healAmount} HP. Health: ${newHealth}/${playerStats.maxHealth}.`, 'success');
    setCooldown('rest', 5000);
    toast({
      title: '💤 Rested & Recovered',
      description: `Restored ${healAmount} HP. Health: ${newHealth}/${playerStats.maxHealth}.`,
    });
  };

  return (
    <div className="space-y-3">
      <h3 className="text-xs font-brand font-bold uppercase tracking-widest text-primary mb-3 border-b border-border/30 pb-2">
        ◈ Player Actions
      </h3>

      <Button onClick={onGenerateMissionClick} className="w-full justify-start btn-3d font-brand uppercase tracking-wider text-xs">
        <Wand2 className="mr-2 h-4 w-4" />
        Generate New Mission
      </Button>

      <Button
        onClick={handleScout}
        variant="outline"
        className="w-full justify-start btn-3d font-brand uppercase tracking-wider text-xs border-border/50 bg-muted/20 hover:bg-muted/40"
        disabled={cooldowns['scout']}
      >
        <Binoculars className="mr-2 h-4 w-4" />
        {cooldowns['scout'] ? 'Scouting…' : 'Scout Area'}
      </Button>

      <Button
        onClick={handleInventory}
        variant="outline"
        className="w-full justify-start btn-3d font-brand uppercase tracking-wider text-xs border-border/50 bg-muted/20 hover:bg-muted/40"
      >
        <Backpack className="mr-2 h-4 w-4" />
        Check Inventory
      </Button>

      <Button
        onClick={handleRest}
        variant="outline"
        className="w-full justify-start btn-3d font-brand uppercase tracking-wider text-xs border-border/50 bg-muted/20 hover:bg-muted/40"
        disabled={cooldowns['rest'] || playerStats.health >= playerStats.maxHealth}
      >
        <Bed className="mr-2 h-4 w-4" />
        {cooldowns['rest'] ? 'Resting…' : 'Rest & Recover'}
      </Button>

      {/* Scout Result Dialog */}
      <Dialog open={scoutOpen} onOpenChange={setScoutOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Binoculars className="h-5 w-5 text-primary" />
              Scout Report — {scoutResult?.location}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="flex items-center gap-3">
              <Skull className="h-5 w-5 text-destructive" />
              <span className="text-sm">Enemy count: <strong>{scoutResult?.enemies}</strong></span>
            </div>
            <div className="flex items-center gap-3">
              <Shield className="h-5 w-5 text-blue-400" />
              <span className="text-sm">{scoutResult?.intel}</span>
            </div>
            <Separator />
            <p className="text-xs text-muted-foreground">Your location has been updated. You can now engage the enemy.</p>
            <div className="flex gap-3">
              <Button onClick={handleEngage} variant="destructive" className="flex-1">
                <Skull className="mr-2 h-4 w-4" /> Engage Enemy
              </Button>
              <Button onClick={() => setScoutOpen(false)} variant="outline" className="flex-1">
                Retreat
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Inventory Dialog */}
      <Dialog open={inventoryOpen} onOpenChange={setInventoryOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Package className="h-5 w-5 text-primary" />
              Inventory — {playerStats.name}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div>
              <p className="text-xs text-muted-foreground uppercase tracking-wider mb-2">Equipped Gear</p>
              <div className="flex flex-wrap gap-2">
                {playerStats.gear.map((item, i) => (
                  <Badge key={i} variant="secondary">{item}</Badge>
                ))}
              </div>
            </div>
            <Separator />
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="p-3 bg-muted/40 rounded-md">
                <p className="text-muted-foreground text-xs">Level</p>
                <p className="font-bold text-lg">{playerStats.level}</p>
              </div>
              <div className="p-3 bg-muted/40 rounded-md">
                <p className="text-muted-foreground text-xs">Total Kills</p>
                <p className="font-bold text-lg">{playerStats.kills}</p>
              </div>
              <div className="p-3 bg-muted/40 rounded-md">
                <p className="text-muted-foreground text-xs">Score</p>
                <p className="font-bold text-lg">{playerStats.score.toLocaleString()}</p>
              </div>
              <div className="p-3 bg-muted/40 rounded-md">
                <p className="text-muted-foreground text-xs">XP</p>
                <p className="font-bold text-lg">{playerStats.xp} / {playerStats.xpToNextLevel}</p>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
