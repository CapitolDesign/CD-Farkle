export interface Player {
  id: string;
  name: string;
  score: number;
  lastRoll: number | null;
  farkleCount: number;
  rollCount: number;
  bestRoll: number;
}

export interface RollEntry {
  id: string;
  playerId: string;
  playerName: string;
  points: number;
  previousScore: number;
  newScore: number;
  round: number;
  timestamp: number;
}

export interface LastTransition {
  id: string;
  fromPlayerName: string;
  toPlayerName: string;
  points: number;
}

export const WINNING_SCORE = 10000;

export const DEFAULT_PLAYER_NAMES: string[] = [
  'Martin',
  'Karen',
  'Asher',
  'Michael',
  'Mat',
  'Destiny',
  'Haily',
  'Donny',
];

export function createInitialPlayers(names: string[] = DEFAULT_PLAYER_NAMES): Player[] {
  return names.map((name, idx) => ({
    id: `player-${idx}-${name.toLowerCase().replace(/[^a-z0-9]/g, '')}-${Math.random().toString(36).slice(2, 6)}`,
    name,
    score: 0,
    lastRoll: null,
    farkleCount: 0,
    rollCount: 0,
    bestRoll: 0,
  }));
}
