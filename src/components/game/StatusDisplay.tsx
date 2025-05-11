
"use client";

import { useGameContext } from '@/contexts/GameContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Progress } from '@/components/ui/progress';
import { User, Star, Heart, Shield, MapPin, ClipboardList, Clock, Award, Loader2 } from 'lucide-react';

export function StatusDisplay() {
  const { playerStats, currentMission, isLoadingMission } = useGameContext();

  return (
    <Card className="shadow-lg sticky top-20"> {/* Added sticky positioning */}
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
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center gap-2 text-muted-foreground">
              <Heart className="w-4 h-4" />
              <span>Health</span>
            </div>
            <span className="font-semibold">{playerStats.health} / {playerStats.maxHealth}</span>
          </div>
          <Progress value={(playerStats.health / playerStats.maxHealth) * 100} aria-label="Player health" />
        </div>

        <Separator />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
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
              <p className="font-semibold">{playerStats.currentLocation}</p>
            </div>
          </div>
          <div className="flex items-start gap-2 col-span-1 sm:col-span-2">
            <Shield className="w-5 h-5 text-green-400 mt-1" />
            <div>
              <p className="text-muted-foreground">Gear</p>
              <ul className="list-disc list-inside font-semibold">
                {playerStats.gear.map((item, index) => (
                  <li key={index}>{item}</li>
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
              <p className="font-semibold text-lg text-primary">{currentMission.missionObjective}</p>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Clock className="w-4 h-4" />
                <span>Est. Time: <span className="font-medium text-foreground">{currentMission.estimatedCompletionTime}</span></span>
              </div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Award className="w-4 h-4" />
                <span>Reward: <span className="font-medium text-foreground">{currentMission.reward}</span></span>
              </div>
            </div>
          ) : (
            <p className="text-muted-foreground italic">No mission assigned. Generate a new one!</p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
