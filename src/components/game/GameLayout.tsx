"use client";

import { useState } from 'react';
import { StatusDisplay } from './StatusDisplay';
import { ActionMenu } from './ActionMenu';
import { MissionGeneratorForm } from './MissionGeneratorForm';
import { GameHeader } from './GameHeader';
import { GameLog } from './GameLog';
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from '@/components/ui/scroll-area';

export function GameLayout() {
  const [activeTab, setActiveTab] = useState('actions');

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <GameHeader />
      <main className="flex-grow container mx-auto p-4 md:p-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          {/* Left Column — HUD */}
          <div className="lg:col-span-1 space-y-4">
            <StatusDisplay />
            <GameLog />
          </div>

          {/* Right Column — Interaction */}
          <div className="lg:col-span-2 space-y-6">
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="actions">Actions</TabsTrigger>
                <TabsTrigger value="mission-generator">Mission HQ</TabsTrigger>
              </TabsList>
              <TabsContent value="actions">
                <Card>
                  <CardContent className="pt-6">
                    <ActionMenu onGenerateMissionClick={() => setActiveTab('mission-generator')} />
                  </CardContent>
                </Card>
              </TabsContent>
              <TabsContent value="mission-generator">
                <ScrollArea className="h-[calc(100vh-250px)]">
                  <MissionGeneratorForm />
                </ScrollArea>
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </main>
      <footer className="py-4 text-center text-sm text-muted-foreground border-t border-border">
        WarZone RPG — Tactical Interface Active
      </footer>
    </div>
  );
}
