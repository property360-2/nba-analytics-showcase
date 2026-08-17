import type { GameLocation } from "./data";

export interface SeasonSummary {
  gamesPlayed: number;
  wins: number;
  losses: number;
  winPercentage: number;
  avgPointsScored: number;
  avgPointsAllowed: number;
  avgPointDifferential: number;
  avgFgPct: number;
  avgFg3Pct: number;
  avgFtPct: number;
  avgRebounds: number;
  avgAssists: number;
  avgTurnovers: number;
}

export interface MetricComparison {
  key: string;
  label: string;
  winAverage: number;
  lossAverage: number;
  difference: number;
  /** true when higher is conventionally "better" for this metric */
  higherIsBetter: boolean;
  unit: "pct" | "number";
}

export interface SplitStats {
  games: number;
  wins: number;
  losses: number;
  winPercentage: number;
  avgPointsScored: number;
  avgPointsAllowed: number;
  avgPointDifferential: number;
}

export interface HomeAwayStats {
  home: SplitStats;
  away: SplitStats;
}

export interface OpponentSeasonStats {
  opponent: string;
  abbreviation: string;
  gamesPlayed: number;
  wins: number;
  losses: number;
  winPercentage: number;
  avgLakersScore: number;
  avgOpponentScore: number;
  avgPointDifferential: number;
}

export interface MonthlyPerformance {
  key: string;
  label: string;
  gamesPlayed: number;
  wins: number;
  losses: number;
  winPercentage: number;
  avgPointsScored: number;
  avgPointsAllowed: number;
  avgPointDifferential: number;
}

export interface PlayerSeasonStats {
  playerId: number;
  name: string;
  position?: string;
  jerseyNumber?: number;
  gamesPlayed: number;
  gamesStarted: number;
  totalMinutes: number;
  mpg: number;
  ppg: number;
  rpg: number;
  apg: number;
  spg: number;
  bpg: number;
  tpg: number;
  fgPct: number | null;
  fg3Pct: number | null;
  ftPct: number | null;
  efgPct: number | null;
  tsPct: number | null;
  plusMinusPerGame: number;
}

export interface PlayerTrendPoint {
  gameId: string;
  date: string;
  opponent: string;
  result: "W" | "L";
  points: number;
  rebounds: number;
  assists: number;
  fgPct: number | null;
  fg3Pct: number | null;
  plusMinus: number;
  pointsRolling: number | null;
  reboundsRolling: number | null;
  assistsRolling: number | null;
  fgPctRolling: number | null;
  fg3PctRolling: number | null;
  plusMinusRolling: number | null;
}

export interface CorrelationResult {
  key: string;
  label: string;
  rWithPointDifferential: number | null;
  rWithOutcome: number | null;
}

export interface Insight {
  id: string;
  title: string;
  body: string;
  magnitude: "strong" | "moderate" | "mild";
}

export type OpponentSortKey =
  | "winPercentage"
  | "wins"
  | "losses"
  | "avgPointDifferential";

export type GameFilter = {
  result: "ALL" | "W" | "L";
  location: "ALL" | GameLocation;
  opponent: string | null;
  month: string | null;
};
