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

export function GameLayout() {
  const [activeTab, setActiveTab] = useState('actions');

  return (
    <div className="relative min-h-screen flex flex-col bg-background">

      {/* ── Three.js 3D battlefield background ── */}
      <Scene3DCanvas mode="active" />

      {/* Scanlines on top */}
      <div className="fixed inset-0 z-[1] pointer-events-none scanlines opacity-50" />

      {/* GameHeader sits above the 3D scene */}
      <div className="relative z-20">
        <GameHeader />
      </div>

      {/* Main HUD — perspective container gives the whole layout 3D depth */}
      <main
        className="relative z-10 flex-grow container mx-auto p-4 md:p-6"
        style={{ perspective: '1800px', perspectiveOrigin: '50% 30%' }}
      >
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">

          {/* Left Column — Status HUD, 3D tilted */}
          <div
            className="lg:col-span-1 space-y-4"
            style={{ transform: 'perspective(1200px) rotateY(3deg) translateZ(10px)', transformStyle: 'preserve-3d', transition: 'transform 0.6s ease' }}
          >
            <StatusDisplay />
            <GameLog />
          </div>

          {/* Right Column — Actions, slight opposite tilt */}
          <div
            className="lg:col-span-2 space-y-6"
            style={{ transform: 'perspective(1200px) rotateY(-1.5deg) translateZ(5px)', transformStyle: 'preserve-3d', transition: 'transform 0.6s ease' }}
          >
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList className="grid w-full grid-cols-2 shadow-3d">
                <TabsTrigger value="actions" className="font-brand uppercase tracking-widest text-xs">
                  Actions
                </TabsTrigger>
                <TabsTrigger value="mission-generator" className="font-brand uppercase tracking-widest text-xs">
                  Mission HQ
                </TabsTrigger>
              </TabsList>
              <TabsContent value="actions">
                <Card className="shadow-3d border-border/60 bg-card/80 backdrop-blur-sm">
                  <CardContent className="pt-6">
                    <ActionMenu onGenerateMissionClick={() => setActiveTab('mission-generator')} />
                  </CardContent>
                </Card>
              </TabsContent>
              <TabsContent value="mission-generator">
                <Card className="shadow-3d border-border/60 bg-card/80 backdrop-blur-sm">
                  <ScrollArea className="h-[calc(100vh-280px)]">
                    <div className="p-1">
                      <MissionGeneratorForm />
                    </div>
                  </ScrollArea>
                </Card>
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </main>

      <footer className="relative z-10 py-4 text-center text-xs text-muted-foreground/50 border-t border-border/30 font-brand tracking-widest uppercase">
        WarZone RPG — Tactical Interface Active
      </footer>
    </div>
  );
}
