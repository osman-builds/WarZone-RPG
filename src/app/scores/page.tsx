
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import Link from 'next/link';
import { GameHeader } from '@/components/game/GameHeader';
import { Trophy } from 'lucide-react';

export default function ScoresPage() {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <GameHeader />
      <main className="flex-grow flex flex-col items-center justify-center p-6">
        <Card className="w-full max-w-lg text-center shadow-xl">
          <CardHeader>
            <Trophy className="w-16 h-16 mx-auto text-primary mb-4" />
            <CardTitle className="text-3xl font-bold">Top Scores</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xl text-muted-foreground mb-6">
              This feature is currently under development.
            </p>
            <p className="text-lg text-foreground/80 mb-8">
              Check back soon to see the hall of fame and compare your achievements!
            </p>
            <Button asChild>
              <Link href="/">Return to Home</Link>
            </Button>
          </CardContent>
        </Card>
      </main>
      <footer className="py-6 text-center text-muted-foreground">
        <p>&copy; {new Date().getFullYear()} WarZone RPG. All rights reserved.</p>
      </footer>
    </div>
  );
}
