
"use client";

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { PlayCircle, Trophy, ShieldAlert } from 'lucide-react';
import Image from 'next/image';

export function LandingPage() {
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
        </CardContent>
        <CardFooter className="flex flex-col sm:flex-row justify-around gap-4 pt-6">
          <Button asChild size="lg" className="w-full sm:w-auto">
            <Link href="/game">
              <PlayCircle className="mr-2 h-5 w-5" />
              Start New Game
            </Link>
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
