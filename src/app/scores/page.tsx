"use client";

import { useEffect, useState } from 'react';
import { useGameContext } from '@/contexts/GameContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import Link from 'next/link';
import { GameHeader } from '@/components/game/GameHeader';
import { Trophy, Medal, Star, Crosshair, Zap } from 'lucide-react';

interface ScoreEntry {
  name: string;
  score: number;
  kills: number;
  level: number;
  savedAt: string;
}

const STORAGE_KEY = 'warzone_rpg_scores';

function loadScores(): ScoreEntry[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveScore(entry: Omit<ScoreEntry, 'savedAt'>) {
  const scores = loadScores();
  const newEntry: ScoreEntry = { ...entry, savedAt: new Date().toISOString() };
  // Deduplicate by name: keep highest score
  const existing = scores.findIndex(s => s.name === entry.name);
  if (existing >= 0) {
    if (entry.score > scores[existing].score) scores[existing] = newEntry;
  } else {
    scores.push(newEntry);
  }
  scores.sort((a, b) => b.score - a.score);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(scores.slice(0, 10)));
}

const rankIcon = (index: number) => {
  if (index === 0) return <Trophy className="h-5 w-5 text-yellow-400" />;
  if (index === 1) return <Medal className="h-5 w-5 text-gray-400" />;
  if (index === 2) return <Medal className="h-5 w-5 text-amber-600" />;
  return <Star className="h-4 w-4 text-muted-foreground" />;
};

export default function ScoresPage() {
  const { playerStats } = useGameContext();
  const [scores, setScores] = useState<ScoreEntry[]>([]);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setScores(loadScores());
  }, []);

  const handleSaveScore = () => {
    if (playerStats.score === 0) return;
    saveScore({
      name: playerStats.name,
      score: playerStats.score,
      kills: playerStats.kills,
      level: playerStats.level,
    });
    setScores(loadScores());
    setSaved(true);
  };

  const handleClearScores = () => {
    localStorage.removeItem(STORAGE_KEY);
    setScores([]);
    setSaved(false);
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <GameHeader />
      <main className="flex-grow container mx-auto p-6 max-w-2xl">
        <Card className="shadow-xl">
          <CardHeader className="text-center">
            <Trophy className="w-12 h-12 mx-auto text-primary mb-3" />
            <CardTitle className="text-3xl font-bold">Hall of Fame</CardTitle>
            <p className="text-muted-foreground text-sm">The top operatives across all engagements</p>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Current session stat */}
            {playerStats.score > 0 && (
              <>
                <div className="p-4 rounded-md bg-muted/30 border border-primary/30">
                  <p className="text-xs text-muted-foreground uppercase tracking-wider mb-2">Current Session — {playerStats.name}</p>
                  <div className="grid grid-cols-3 gap-2 text-sm">
                    <div className="text-center">
                      <p className="text-muted-foreground text-xs">Score</p>
                      <p className="font-bold text-primary">{playerStats.score.toLocaleString()}</p>
                    </div>
                    <div className="text-center">
                      <p className="text-muted-foreground text-xs">Kills</p>
                      <p className="font-bold">{playerStats.kills}</p>
                    </div>
                    <div className="text-center">
                      <p className="text-muted-foreground text-xs">Level</p>
                      <p className="font-bold">{playerStats.level}</p>
                    </div>
                  </div>
                  <Button
                    onClick={handleSaveScore}
                    size="sm"
                    className="w-full mt-3"
                    disabled={saved}
                  >
                    {saved ? 'Score Saved ✓' : 'Save Score to Leaderboard'}
                  </Button>
                </div>
                <Separator />
              </>
            )}

            {/* Leaderboard */}
            {scores.length === 0 ? (
              <div className="text-center py-10">
                <Trophy className="h-12 w-12 mx-auto text-muted-foreground mb-3" />
                <p className="text-muted-foreground">No scores saved yet.</p>
                <p className="text-sm text-muted-foreground mt-1">Play a game and save your score to see it here!</p>
              </div>
            ) : (
              <div className="space-y-2">
                {scores.map((entry, i) => (
                  <div
                    key={i}
                    className={`flex items-center gap-4 p-3 rounded-md ${
                      i === 0 ? 'bg-yellow-400/10 border border-yellow-400/30' :
                      i === 1 ? 'bg-gray-400/10 border border-gray-400/20' :
                      i === 2 ? 'bg-amber-600/10 border border-amber-600/20' :
                      'bg-muted/20'
                    }`}
                  >
                    <div className="w-6 flex justify-center">{rankIcon(i)}</div>
                    <div className="flex-1">
                      <p className="font-semibold">{entry.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(entry.savedAt).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="flex gap-4 text-sm text-right">
                      <div>
                        <p className="text-muted-foreground text-xs">Score</p>
                        <p className="font-bold text-primary">{entry.score.toLocaleString()}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground text-xs flex items-center gap-1 justify-end"><Crosshair className="h-3 w-3" /></p>
                        <p className="font-bold">{entry.kills}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground text-xs flex items-center gap-1 justify-end"><Zap className="h-3 w-3" /></p>
                        <p className="font-bold">Lv.{entry.level}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <Separator />
            <div className="flex gap-3">
              <Button asChild className="flex-1">
                <Link href="/game">Back to Game</Link>
              </Button>
              {scores.length > 0 && (
                <Button variant="outline" onClick={handleClearScores} className="flex-1">
                  Clear Scores
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      </main>
      <footer className="py-6 text-center text-muted-foreground text-sm">
        <p>&copy; {new Date().getFullYear()} WarZone RPG. All rights reserved.</p>
      </footer>
    </div>
  );
}
