export type GameLocation = "HOME" | "AWAY";
export type GameResult = "W" | "L";

export interface TeamStats {
  fgm: number;
  fga: number;
  fg3m: number;
  fg3a: number;
  ftm: number;
  fta: number;
  offensiveRebounds: number;
  defensiveRebounds: number;
  rebounds: number;
  assists: number;
  steals: number;
  blocks: number;
  turnovers: number;
  personalFouls: number;
  points: number;
}

export interface Game {
  id: string;
  date: string;
  opponent: string;
  opponentAbbreviation: string;
  location: GameLocation;
  result: GameResult;
  lakersScore: number;
  opponentScore: number;
  pointDifferential: number;
  lakersStats: TeamStats;
  opponentStats: TeamStats;
}

export interface Player {
  id: number;
  name: string;
  position?: string;
  jerseyNumber?: number;
}

export interface PlayerGameStats {
  gameId: string;
  playerId: number;
  starter: boolean;
  minutes: number;
  points: number;
  fgm: number;
  fga: number;
  fg3m: number;
  fg3a: number;
  ftm: number;
  fta: number;
  offensiveRebounds: number;
  defensiveRebounds: number;
  rebounds: number;
  assists: number;
  steals: number;
  blocks: number;
  turnovers: number;
  personalFouls: number;
  plusMinus: number;
}
