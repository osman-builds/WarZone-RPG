
"use client";

import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Binoculars, Backpack, Bed, Wand2 } from 'lucide-react';

interface ActionMenuProps {
  onGenerateMissionClick: () => void;
}

export function ActionMenu({ onGenerateMissionClick }: ActionMenuProps) {
  const { toast } = useToast();

  const handlePlaceholderAction = (actionName: string) => {
    toast({
      title: "Action: " + actionName,
      description: `${actionName} functionality is not yet implemented.`,
      variant: "default",
    });
  };

  return (
    <div className="p-4 bg-card rounded-lg shadow-md space-y-3">
      <h3 className="text-lg font-semibold text-primary mb-2 border-b pb-2">Player Actions</h3>
      <Button onClick={onGenerateMissionClick} className="w-full justify-start">
        <Wand2 className="mr-2 h-5 w-5" />
        Generate New Mission
      </Button>
      <Button onClick={() => handlePlaceholderAction("Scout Area")} variant="outline" className="w-full justify-start">
        <Binoculars className="mr-2 h-5 w-5" />
        Scout Area
      </Button>
      <Button onClick={() => handlePlaceholderAction("Check Inventory")} variant="outline" className="w-full justify-start">
        <Backpack className="mr-2 h-5 w-5" />
        Check Inventory
      </Button>
      <Button onClick={() => handlePlaceholderAction("Rest")} variant="outline" className="w-full justify-start">
        <Bed className="mr-2 h-5 w-5" />
        Rest & Recover
      </Button>
    </div>
  );
}
