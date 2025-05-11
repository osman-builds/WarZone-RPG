
import { Crosshair } from 'lucide-react';
import Link from 'next/link';

export function GameHeader() {
  return (
    <header className="py-4 px-6 bg-card shadow-md sticky top-0 z-50">
      <div className="container mx-auto flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 text-2xl font-bold text-primary hover:text-primary/80 transition-colors">
          <Crosshair className="h-8 w-8" />
          <span>WarZone RPG</span>
        </Link>
        <nav className="flex gap-4">
          <Link href="/" className="text-foreground hover:text-primary transition-colors">Home</Link>
          <Link href="/game" className="text-foreground hover:text-primary transition-colors">Game</Link>
          <Link href="/scores" className="text-foreground hover:text-primary transition-colors">Scores</Link>
        </nav>
      </div>
    </header>
  );
}
