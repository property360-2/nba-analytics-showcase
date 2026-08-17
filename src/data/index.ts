import type { Game, Player, PlayerGameStats } from "../types/data";
import gamesRaw from "./games.json";
import playersRaw from "./players.json";
import playerGameStatsRaw from "./playerGameStats.json";

export const GAMES = gamesRaw as Game[];
export const PLAYERS = playersRaw as Player[];
export const PLAYER_GAME_STATS = playerGameStatsRaw as PlayerGameStats[];

export const LAKERS_TEAM_NAME = "Los Angeles Lakers";

/** Games sorted chronologically (already sorted at ingest, kept as an invariant). */
export const SORTED_GAMES = [...GAMES].sort((a, b) => a.date.localeCompare(b.date));
