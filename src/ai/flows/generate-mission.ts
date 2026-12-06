/**
 * @fileOverview Pure-code mission generator — no AI/API required.
 * Generates missions deterministically from player state + randomness.
 */

export interface GenerateMissionInput {
  playerLevel: number;
  currentLocation: string;
  gameProgress: string;
  difficulty: 'easy' | 'medium' | 'hard';
}

export interface GenerateMissionOutput {
  missionObjective: string;
  estimatedCompletionTime: string;
  reward: string;
}

// ─── Mission building blocks ───────────────────────────────────────────────

const OBJECTIVES_EASY = [
  'Secure the perimeter of the forward operating base.',
  'Retrieve intelligence documents from the abandoned outpost.',
  'Escort the wounded soldier back to base camp.',
  'Disable the enemy communications relay.',
  'Plant a tracker on the enemy supply convoy.',
  'Scout the river crossing for enemy activity.',
  'Neutralise the enemy sniper threatening allied movement.',
];

const OBJECTIVES_MEDIUM = [
  'Infiltrate the enemy command post and extract encryption keys.',
  'Destroy the enemy armoured vehicle depot before reinforcements arrive.',
  'Liberate the captured allied operative from the enemy compound.',
  'Sabotage the enemy fuel supply lines under cover of darkness.',
  'Hold the checkpoint against three waves of enemy assault.',
  'Eliminate the enemy commander coordinating the northern offensive.',
  'Secure and hold the strategic bridge for 15 minutes.',
];

const OBJECTIVES_HARD = [
  'Storm the heavily fortified enemy stronghold and neutralise all resistance.',
  'Survive a full enemy encirclement and extract with the VIP alive.',
  'Destroy enemy anti-air batteries to allow air support extraction.',
  'Conduct a deep-penetration raid on the enemy headquarters.',
  'Dismantle the enemy nuclear device before the 20-minute countdown expires.',
  'Lead a full assault on the enemy-held city district under heavy fire.',
  'Ambush and destroy an elite enemy special forces unit tracking your team.',
];

const TIMES_EASY = ['10–15 minutes', '15–20 minutes', '20 minutes', '10 minutes'];
const TIMES_MEDIUM = ['25–35 minutes', '30 minutes', '20–30 minutes', '35 minutes'];
const TIMES_HARD = ['45–60 minutes', '50 minutes', '1 hour', '40–60 minutes'];

const REWARDS_BY_LEVEL = (level: number, difficulty: string): string => {
  const xpBase = difficulty === 'easy' ? 50 : difficulty === 'medium' ? 150 : 300;
  const xp = xpBase + level * 20;
  const scoreBase = difficulty === 'easy' ? 200 : difficulty === 'medium' ? 500 : 1000;
  const score = scoreBase + level * 50;

  const gearRewards: string[] = [];
  if (difficulty === 'medium' && level >= 3) gearRewards.push('Upgraded Tactical Vest');
  if (difficulty === 'hard' && level >= 2) gearRewards.push('Precision Sniper Rifle');
  if (difficulty === 'hard' && level >= 5) gearRewards.push('Heavy Explosive Launcher');
  if (level >= 4 && difficulty !== 'easy') gearRewards.push('Night Vision Goggles');

  const gearStr = gearRewards.length > 0 ? ` + ${gearRewards[0]}` : '';
  return `+${xp} XP, +${score.toLocaleString()} score${gearStr}`;
};

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function locationFlavour(location: string): string {
  const loc = location.toLowerCase();
  if (loc.includes('forest') || loc.includes('mountain')) return 'in the rugged terrain';
  if (loc.includes('dock') || loc.includes('coast')) return 'along the coastal perimeter';
  if (loc.includes('factory') || loc.includes('industrial')) return 'inside the industrial complex';
  if (loc.includes('village') || loc.includes('city')) return 'through the urban battlefield';
  return 'in the operational area';
}

// ─── Main export ───────────────────────────────────────────────────────────

export async function generateMission(
  input: GenerateMissionInput
): Promise<GenerateMissionOutput> {
  // Simulate a brief async "generation" delay for UX
  await new Promise(resolve => setTimeout(resolve, 600 + Math.random() * 400));

  const { playerLevel, currentLocation, difficulty } = input;

  const objectivePool =
    difficulty === 'easy' ? OBJECTIVES_EASY :
    difficulty === 'hard' ? OBJECTIVES_HARD :
    OBJECTIVES_MEDIUM;

  const timePool =
    difficulty === 'easy' ? TIMES_EASY :
    difficulty === 'hard' ? TIMES_HARD :
    TIMES_MEDIUM;

  const baseObjective = pick(objectivePool);
  const flavour = locationFlavour(currentLocation);
  const missionObjective = `[Level ${playerLevel}] ${baseObjective} Operate ${flavour} near ${currentLocation}.`;

  return {
    missionObjective,
    estimatedCompletionTime: pick(timePool),
    reward: REWARDS_BY_LEVEL(playerLevel, difficulty),
  };
}
