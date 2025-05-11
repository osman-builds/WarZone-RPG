
"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useGameContext, type Mission } from '@/contexts/GameContext';
import { generateMission, type GenerateMissionInput } from '@/ai/flows/generate-mission';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2 } from "lucide-react";
import { useState } from "react";

const formSchema = z.object({
  gameProgress: z.string().min(10, {
    message: "Progress description must be at least 10 characters.",
  }).max(500, {
    message: "Progress description must not exceed 500 characters."
  }),
  difficulty: z.enum(['easy', 'medium', 'hard']),
});

export function MissionGeneratorForm() {
  const { playerStats, setCurrentMission, updateGameProgress, setMissionLoadingStatus } = useGameContext();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      gameProgress: playerStats.gameProgress,
      difficulty: 'medium',
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsSubmitting(true);
    setMissionLoadingStatus(true);
    try {
      const missionInput: GenerateMissionInput = {
        playerLevel: playerStats.level,
        currentLocation: playerStats.currentLocation,
        gameProgress: values.gameProgress,
        difficulty: values.difficulty,
      };
      
      const newMission = await generateMission(missionInput);
      
      // The AI flow already returns the correct structure for Mission
      setCurrentMission(newMission as Mission);
      updateGameProgress(values.gameProgress); // Update game progress in context

      toast({
        title: "Mission Generated!",
        description: `New objective: ${newMission.missionObjective}`,
        variant: "default",
      });
    } catch (error) {
      console.error("Failed to generate mission:", error);
      toast({
        title: "Error Generating Mission",
        description: "Could not generate a new mission. Please try again.",
        variant: "destructive",
      });
      setCurrentMission(null);
    } finally {
      setIsSubmitting(false);
      setMissionLoadingStatus(false);
    }
  }

  return (
    <Card className="shadow-lg">
      <CardHeader>
        <CardTitle className="text-xl">Mission Parameters</CardTitle>
        <CardDescription>Configure and generate a new mission based on current intel.</CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="gameProgress"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Current Situation Report</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Describe recent activities, objectives completed, or notable events..."
                      className="resize-y min-h-[100px]"
                      {...field}
                    />
                  </FormControl>
                  <FormDescription>
                    This intel helps in tailoring the next mission. (Current: {playerStats.gameProgress.substring(0,50)}...)
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="difficulty"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Mission Difficulty</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select mission difficulty" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="easy">Easy</SelectItem>
                      <SelectItem value="medium">Medium</SelectItem>
                      <SelectItem value="hard">Hard</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormDescription>
                    Adjust the challenge level for the generated mission.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
             <div className="flex items-center gap-4">
              <Input type="text" disabled value={`Player Level: ${playerStats.level}`} className="bg-muted/50" />
              <Input type="text" disabled value={`Location: ${playerStats.currentLocation}`} className="bg-muted/50" />
            </div>
            <Button type="submit" disabled={isSubmitting} className="w-full">
              {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {isSubmitting ? "Generating..." : "Generate Mission"}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
