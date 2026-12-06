'use client';

import { useState } from 'react';
import { StatusDisplay } from './StatusDisplay';
import { ActionMenu } from './ActionMenu';
import { MissionGeneratorForm } from './MissionGeneratorForm';
import { GameHeader } from './GameHeader';
import { GameLog } from './GameLog';
import { Scene3DCanvas } from './Scene3DCanvas';
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { AudioEngine } from './AudioEngine';

export function GameLayout() {
  const [activeTab, setActiveTab] = useState('battlefield');

  return (
    <div className="relative min-h-screen flex flex-col bg-background">

      {/* ── Ambient 3D background (behind everything) ── */}
      <Scene3DCanvas mode="active" />
      <div className="fixed inset-0 z-[1] pointer-events-none scanlines opacity-40" />

      {/* ── Covert military audio engine ── */}
      <AudioEngine />

      {/* Header */}
      <div className="relative z-20">
        <GameHeader />
      </div>

      <main className="relative z-10 flex-grow container mx-auto p-3 md:p-5">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 h-full items-start">

          {/* Left — HUD column */}
          <div
            className="lg:col-span-1 space-y-3"
            style={{ transform: 'perspective(1200px) rotateY(2deg)', transformStyle: 'preserve-3d' }}
          >
            <StatusDisplay />
            <GameLog />
          </div>

          {/* Centre + Right — full 3-col viewport */}
          <div
            className="lg:col-span-3 flex flex-col gap-3"
            style={{ transform: 'perspective(1200px) rotateY(-1deg)', transformStyle: 'preserve-3d' }}
          >
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full flex flex-col flex-1">
              <TabsList className="grid w-full grid-cols-2 shadow-3d shrink-0">
                <TabsTrigger value="battlefield" className="font-brand uppercase tracking-widest text-xs">
                  ⚔ Battlefield
                </TabsTrigger>
                <TabsTrigger value="mission-hq" className="font-brand uppercase tracking-widest text-xs">
                  ◈ Mission HQ
                </TabsTrigger>
              </TabsList>

              {/* Battlefield tab — interactive 3D + rest/mission buttons */}
              <TabsContent value="battlefield" className="flex-1 mt-0">
                <Card className="shadow-3d border-border/60 bg-card/70 backdrop-blur-sm h-full">
                  <CardContent className="p-3 h-full" style={{ minHeight: '520px' }}>
                    <ActionMenu onGenerateMissionClick={() => setActiveTab('mission-hq')} />
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Mission HQ tab */}
              <TabsContent value="mission-hq" className="mt-0">
                <Card className="shadow-3d border-border/60 bg-card/70 backdrop-blur-sm">
                  <ScrollArea className="h-[calc(100vh-280px)]">
                    <div className="p-3">
                      <MissionGeneratorForm />
                    </div>
                  </ScrollArea>
                </Card>
              </TabsContent>
            </Tabs>
          </div>

        </div>
      </main>

      <footer className="relative z-10 py-3 text-center text-[10px] text-muted-foreground/40 border-t border-border/20 font-brand tracking-widest uppercase">
        WarZone RPG — Tactical Interface Active
      </footer>
    </div>
  );
}
