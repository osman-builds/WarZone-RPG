
"use client";

import { useState } from 'react';
import { StatusDisplay } from './StatusDisplay';
import { ActionMenu } from './ActionMenu';
import { MissionGeneratorForm } from './MissionGeneratorForm';
import { GameHeader } from './GameHeader';
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from '@/components/ui/scroll-area';

export function GameLayout() {
  // This state could be used to toggle visibility of mission generator or other panels
  const [showMissionGenerator, setShowMissionGenerator] = useState(true);

  const handleGenerateMissionClick = () => {
    setShowMissionGenerator(true); 
    // Potentially scroll to the mission generator or switch a tab
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <GameHeader />
      <main className="flex-grow container mx-auto p-4 md:p-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          {/* Left Column / HUD - Status Display */}
          <div className="lg:col-span-1 space-y-6">
            <StatusDisplay />
          </div>

          {/* Right Column / Main Interaction Area */}
          <div className="lg:col-span-2 space-y-6">
            <Tabs defaultValue="actions" className="w-full">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="actions">Actions</TabsTrigger>
                <TabsTrigger value="mission-generator">Mission HQ</TabsTrigger>
              </TabsList>
              <TabsContent value="actions">
                <Card>
                  <CardContent className="pt-6">
                    <ActionMenu onGenerateMissionClick={() => {
                       // Potentially switch to the mission generator tab
                       // For now, it's a separate tab the user can click
                    }} />
                  </CardContent>
                </Card>
              </TabsContent>
              <TabsContent value="mission-generator">
                 <ScrollArea className="h-[calc(100vh-250px)]"> {/* Adjust height as needed */}
                    <MissionGeneratorForm />
                 </ScrollArea>
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </main>
      <footer className="py-4 text-center text-sm text-muted-foreground border-t border-border">
        WarZone RPG - Tactical Interface Active
      </footer>
    </div>
  );
}
