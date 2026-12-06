"use client";

import { useGameContext } from '@/contexts/GameContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Terminal } from 'lucide-react';
import { cn } from '@/lib/utils';

const typeStyles = {
  info: 'text-foreground/70',
  success: 'text-green-400',
  warning: 'text-yellow-400',
  danger: 'text-red-400',
};

const typePrefixes = {
  info: '[INFO]',
  success: '[OK]',
  warning: '[WARN]',
  danger: '[ALERT]',
};

export function GameLog() {
  const { gameLog } = useGameContext();

  return (
    <Card className="shadow-lg">
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2 text-base">
          <Terminal className="h-5 w-5 text-primary" />
          Combat Log
        </CardTitle>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-48 font-mono">
          <div className="space-y-1 text-xs pr-2">
            {gameLog.length === 0 ? (
              <p className="text-muted-foreground italic">No events logged yet.</p>
            ) : (
              gameLog.map((entry) => (
                <div key={entry.id} className={cn('flex gap-2', typeStyles[entry.type])}>
                  <span className="text-muted-foreground shrink-0">
                    {entry.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                  </span>
                  <span className="font-bold shrink-0">{typePrefixes[entry.type]}</span>
                  <span>{entry.message}</span>
                </div>
              ))
            )}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
