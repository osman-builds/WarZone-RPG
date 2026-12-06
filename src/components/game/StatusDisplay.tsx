"use client";

import { useGameContext } from '@/contexts/GameContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import { User, Star, Heart, Shield, MapPin, ClipboardList, Clock, Award, Loader2, Crosshair, Zap, CheckCircle2 } from 'lucide-react';

export function StatusDisplay() {
  const { playerStats, currentMission, isLoadingMission, completeMission } = useGameContext();

  return (
    <Card className="shadow-lg sticky top-20">
      <CardHeader>
        <div className="flex items-center gap-3">
          <User className="w-8 h-8 text-primary" />
          <div>
            <CardTitle className="text-2xl">{playerStats.name}</CardTitle>
            <CardDescription>Level {playerStats.level} Operative</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Health */}
        <div className="space-y-1">
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center gap-2 text-muted-foreground">
              <Heart className="w-4 h-4" />
              <span>Health</span>
            </div>
            <span className="font-semibold">{playerStats.health} / {playerStats.maxHealth}</span>
          </div>
          <Progress
            value={(playerStats.health / playerStats.maxHealth) * 100}
            aria-label="Player health"
            className={playerStats.health < playerStats.maxHealth * 0.3 ? '[&>div]:bg-destructive' : ''}
          />
        </div>

        {/* XP */}
        <div className="space-y-1">
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center gap-2 text-muted-foreground">
              <Zap className="w-4 h-4" />
              <span>XP</span>
            </div>
            <span className="font-semibold">{playerStats.xp} / {playerStats.xpToNextLevel}</span>
          </div>
          <Progress value={(playerStats.xp / playerStats.xpToNextLevel) * 100} aria-label="XP progress" className="[&>div]:bg-blue-500" />
        </div>

        <Separator />

        <div className="grid grid-cols-2 gap-3 text-sm">
          <div className="flex items-center gap-2">
            <Star className="w-5 h-5 text-yellow-400" />
            <div>
              <p className="text-muted-foreground">Rank</p>
              <p className="font-semibold">Level {playerStats.level}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <MapPin className="w-5 h-5 text-blue-400" />
            <div>
              <p className="text-muted-foreground">Location</p>
              <p className="font-semibold text-xs">{playerStats.currentLocation}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Crosshair className="w-5 h-5 text-red-400" />
            <div>
              <p className="text-muted-foreground">Kills</p>
              <p className="font-semibold">{playerStats.kills}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Award className="w-5 h-5 text-primary" />
            <div>
              <p className="text-muted-foreground">Score</p>
              <p className="font-semibold">{playerStats.score.toLocaleString()}</p>
            </div>
          </div>
          <div className="flex items-start gap-2 col-span-2">
            <Shield className="w-5 h-5 text-green-400 mt-1" />
            <div>
              <p className="text-muted-foreground">Gear</p>
              <ul className="list-disc list-inside font-semibold">
                {playerStats.gear.map((item, index) => (
                  <li key={index} className="text-xs">{item}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <Separator />

        <div>
          <div className="flex items-center gap-2 mb-2">
            <ClipboardList className="w-6 h-6 text-primary" />
            <h3 className="text-xl font-semibold">Current Mission</h3>
          </div>
          {isLoadingMission ? (
            <div className="flex items-center justify-center p-4">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
              <span className="ml-2">Generating Mission...</span>
            </div>
          ) : currentMission ? (
            <div className="space-y-3 p-3 bg-muted/30 rounded-md border border-dashed border-primary/50">
              <p className="font-semibold text-sm text-primary">{currentMission.missionObjective}</p>
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Clock className="w-4 h-4" />
                <span>Est. Time: <span className="font-medium text-foreground">{currentMission.estimatedCompletionTime}</span></span>
              </div>
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Award className="w-4 h-4" />
                <span>Reward: <span className="font-medium text-foreground">{currentMission.reward}</span></span>
              </div>
              <Button
                onClick={completeMission}
                size="sm"
                className="w-full mt-2"
                variant="default"
              >
                <CheckCircle2 className="mr-2 h-4 w-4" />
                Complete Mission
              </Button>
            </div>
          ) : (
            <p className="text-muted-foreground italic text-sm">No mission assigned. Generate a new one!</p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
