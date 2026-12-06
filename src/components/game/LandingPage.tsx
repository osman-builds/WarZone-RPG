"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { PlayCircle, Trophy, ShieldAlert } from 'lucide-react';
import Image from 'next/image';
import { useGameContext } from '@/contexts/GameContext';
import Link from 'next/link';

export function LandingPage() {
  const router = useRouter();
  const { setPlayerStats, addLogEntry } = useGameContext();
  const [playerName, setPlayerName] = useState('');
  const [nameError, setNameError] = useState('');

  const handleStartGame = () => {
    const trimmed = playerName.trim();
    if (trimmed.length < 2) {
      setNameError('Enter a callsign (at least 2 characters).');
      return;
    }
    if (trimmed.length > 20) {
      setNameError('Callsign must be 20 characters or fewer.');
      return;
    }
    setPlayerStats({ name: trimmed });
    addLogEntry(`Operator "${trimmed}" deployed. Mission ready.`, 'info');
    router.push('/game');
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-background">
      <Card className="w-full max-w-md shadow-xl">
        <CardHeader className="items-center text-center">
          <ShieldAlert className="w-20 h-20 text-primary mb-4" />
          <CardTitle className="text-4xl font-bold">WarZone RPG</CardTitle>
          <CardDescription className="text-lg text-muted-foreground">
            Enter the theatre of war. Your mission awaits.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col items-center space-y-6">
          <Image
            src="https://picsum.photos/400/200"
            alt="Warzone Scenery"
            width={400}
            height={200}
            className="rounded-md object-cover"
            data-ai-hint="battlefield conflict"
          />
          <p className="text-center text-foreground/80">
            Forge your legend in a world of conflict. Generate unique missions, upgrade your gear, and climb the ranks.
          </p>
          <div className="w-full space-y-2">
            <Label htmlFor="callsign" className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">
              Operator Callsign
            </Label>
            <Input
              id="callsign"
              placeholder="Enter your callsign..."
              value={playerName}
              onChange={(e) => { setPlayerName(e.target.value); setNameError(''); }}
              onKeyDown={(e) => e.key === 'Enter' && handleStartGame()}
              maxLength={20}
              className="text-center text-lg font-mono"
            />
            {nameError && <p className="text-sm text-destructive">{nameError}</p>}
          </div>
        </CardContent>
        <CardFooter className="flex flex-col sm:flex-row justify-around gap-4 pt-6">
          <Button onClick={handleStartGame} size="lg" className="w-full sm:w-auto">
            <PlayCircle className="mr-2 h-5 w-5" />
            Deploy to Warzone
          </Button>
          <Button asChild variant="outline" size="lg" className="w-full sm:w-auto">
            <Link href="/scores">
              <Trophy className="mr-2 h-5 w-5" />
              Top Scores
            </Link>
          </Button>
        </CardFooter>
      </Card>
      <footer className="mt-12 text-center text-muted-foreground">
        <p>&copy; {new Date().getFullYear()} WarZone RPG. All rights reserved.</p>
      </footer>
    </div>
  );
}
