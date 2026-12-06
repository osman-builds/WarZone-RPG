'use client';

import { useGameContext } from '@/contexts/GameContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import {
  User, Star, Heart, Shield, MapPin, ClipboardList,
  Clock, Award, Loader2, Crosshair, Zap, CheckCircle2,
} from 'lucide-react';

export function StatusDisplay() {
  const { playerStats, currentMission, isLoadingMission, completeMission } = useGameContext();

  return (
    <Card className="shadow-3d hud-panel-3d sticky top-20 border-border/60 bg-card/75 backdrop-blur-md">
      <CardHeader>
        <div className="flex items-center gap-3">
          {/* Avatar circle with 3D ring */}
          <div
            className="w-10 h-10 rounded-full border-2 border-primary/60 flex items-center justify-center bg-muted/40"
            style={{ boxShadow: '0 0 12px rgba(197,160,40,0.3), inset 0 1px 0 rgba(255,255,255,0.05)' }}
          >
            <User className="w-5 h-5 text-primary" />
          </div>
          <div>
            <CardTitle className="text-xl font-brand tracking-wide">{playerStats.name}</CardTitle>
            <CardDescription className="font-mono text-xs tracking-widest uppercase">
              Lv.{playerStats.level} Operative
            </CardDescription>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Health */}
        <div className="space-y-1">
          <div className="flex items-center justify-between text-xs">
            <div className="flex items-center gap-1.5 text-muted-foreground">
              <Heart className="w-3.5 h-3.5" />
              <span className="font-brand uppercase tracking-wider">Health</span>
            </div>
            <span className="font-brand font-bold text-xs tabular-nums">
              {playerStats.health} / {playerStats.maxHealth}
            </span>
          </div>
          <div className="progress-3d">
            <Progress
              value={(playerStats.health / playerStats.maxHealth) * 100}
              aria-label="Player health"
              className={`h-2 ${playerStats.health < playerStats.maxHealth * 0.3 ? '[&>div]:bg-destructive' : '[&>div]:bg-green-500'}`}
            />
          </div>
        </div>

        {/* XP */}
        <div className="space-y-1">
          <div className="flex items-center justify-between text-xs">
            <div className="flex items-center gap-1.5 text-muted-foreground">
              <Zap className="w-3.5 h-3.5" />
              <span className="font-brand uppercase tracking-wider">XP</span>
            </div>
            <span className="font-brand font-bold text-xs tabular-nums">
              {playerStats.xp} / {playerStats.xpToNextLevel}
            </span>
          </div>
          <div className="progress-3d">
            <Progress
              value={(playerStats.xp / playerStats.xpToNextLevel) * 100}
              aria-label="XP progress"
              className="h-2 [&>div]:bg-blue-500"
            />
          </div>
        </div>

        <Separator className="opacity-30" />

        {/* Stats grid */}
        <div className="grid grid-cols-2 gap-2 text-xs">
          {[
            { icon: <Star className="w-4 h-4 text-yellow-400" />, label: 'Rank', value: `Lv.${playerStats.level}` },
            { icon: <MapPin className="w-4 h-4 text-blue-400" />, label: 'Location', value: playerStats.currentLocation },
            { icon: <Crosshair className="w-4 h-4 text-red-400" />, label: 'Kills', value: String(playerStats.kills) },
            { icon: <Award className="w-4 h-4 text-primary" />, label: 'Score', value: playerStats.score.toLocaleString() },
          ].map(({ icon, label, value }) => (
            <div
              key={label}
              className="flex items-center gap-2 p-2 rounded bg-muted/20 border border-border/30"
              style={{ boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.03)' }}
            >
              {icon}
              <div className="min-w-0">
                <p className="text-muted-foreground text-[10px] font-brand uppercase tracking-wider">{label}</p>
                <p className="font-bold truncate">{value}</p>
              </div>
            </div>
          ))}

          {/* Gear — full width */}
          <div
            className="col-span-2 flex items-start gap-2 p-2 rounded bg-muted/20 border border-border/30"
            style={{ boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.03)' }}
          >
            <Shield className="w-4 h-4 text-green-400 mt-0.5 shrink-0" />
            <div className="min-w-0">
              <p className="text-muted-foreground text-[10px] font-brand uppercase tracking-wider mb-1">Gear</p>
              <div className="flex flex-wrap gap-1">
                {playerStats.gear.map((item, i) => (
                  <span key={i} className="text-[10px] font-mono bg-muted/50 border border-border/30 rounded px-1.5 py-0.5">
                    {item}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        <Separator className="opacity-30" />

        {/* Mission panel */}
        <div>
          <div className="flex items-center gap-2 mb-2">
            <ClipboardList className="w-4 h-4 text-primary" />
            <h3 className="text-sm font-brand font-bold uppercase tracking-wider text-primary">Current Mission</h3>
          </div>
          {isLoadingMission ? (
            <div className="flex items-center justify-center p-4 gap-2">
              <Loader2 className="w-5 h-5 animate-spin text-primary" />
              <span className="text-xs font-mono text-muted-foreground animate-pulse">Generating intel…</span>
            </div>
          ) : currentMission ? (
            <div className="space-y-2 p-3 rounded border border-dashed border-primary/40 bg-primary/5"
              style={{ boxShadow: '0 0 20px rgba(197,160,40,0.07)' }}
            >
              <p className="font-bold text-xs text-primary leading-snug">{currentMission.missionObjective}</p>
              <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
                <Clock className="w-3 h-3" />
                <span>ETA: <span className="text-foreground">{currentMission.estimatedCompletionTime}</span></span>
              </div>
              <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
                <Award className="w-3 h-3" />
                <span>Reward: <span className="text-foreground">{currentMission.reward}</span></span>
              </div>
              <Button
                onClick={completeMission}
                size="sm"
                className="w-full mt-1 btn-3d text-xs font-brand uppercase tracking-widest"
              >
                <CheckCircle2 className="mr-1.5 h-3.5 w-3.5" />
                Complete Mission
              </Button>
            </div>
          ) : (
            <p className="text-muted-foreground italic text-xs font-mono">
              No mission assigned. Generate one in Mission HQ.
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
