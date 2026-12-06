'use client';

import { useGameContext } from '@/contexts/GameContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Terminal } from 'lucide-react';
import { cn } from '@/lib/utils';

const typeStyles = {
  info:    'text-foreground/60',
  success: 'text-green-400',
  warning: 'text-yellow-400',
  danger:  'text-red-400',
};

const typePrefixes = {
  info:    '[INFO]',
  success: '[OK]  ',
  warning: '[WARN]',
  danger:  '[ALRT]',
};

export function GameLog() {
  const { gameLog } = useGameContext();

  return (
    <Card className="shadow-3d hud-panel-3d border-border/60 bg-card/75 backdrop-blur-md">
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2 text-xs font-brand uppercase tracking-widest text-primary">
          <Terminal className="h-4 w-4" />
          Combat Log
        </CardTitle>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-44">
          <div className="space-y-0.5 font-mono pr-2">
            {gameLog.length === 0 ? (
              <p className="text-muted-foreground/50 italic text-xs">No events logged yet.</p>
            ) : (
              gameLog.map((entry) => (
                <div key={entry.id} className={cn('flex gap-1.5 text-[10px] leading-relaxed', typeStyles[entry.type])}>
                  <span className="text-muted-foreground/40 shrink-0 tabular-nums">
                    {entry.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                  </span>
                  <span className="font-bold shrink-0 opacity-70">{typePrefixes[entry.type]}</span>
                  <span className="break-words min-w-0">{entry.message}</span>
                </div>
              ))
            )}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
