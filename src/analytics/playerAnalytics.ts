import type { Game, Player, PlayerGameStats } from "../types/data";
import type { PlayerSeasonStats, PlayerTrendPoint } from "../types/analytics";
import {
  effectiveFgPct,
  mean,
  pct,
  rollingMean,
  rollingWeightedPct,
  round,
  sum,
  trueShootingPct,
} from "../utils/stats";

export function getPlayerSeasonStats(
  players: Player[],
  stats: PlayerGameStats[],
): PlayerSeasonStats[] {
  const playerById = new Map(players.map((p) => [p.id, p]));
  const grouped = new Map<number, PlayerGameStats[]>();
  for (const s of stats) {
    const bucket = grouped.get(s.playerId) ?? [];
    bucket.push(s);
    grouped.set(s.playerId, bucket);
  }

  const result: PlayerSeasonStats[] = [];
  for (const [playerId, records] of grouped) {
    const player = playerById.get(playerId);
    if (!player) continue;

    const gp = records.length;
    const totalMinutes = sum(records.map((r) => r.minutes));
    const fgm = sum(records.map((r) => r.fgm));
    const fga = sum(records.map((r) => r.fga));
    const fg3m = sum(records.map((r) => r.fg3m));
    const fg3a = sum(records.map((r) => r.fg3a));
    const ftm = sum(records.map((r) => r.ftm));
    const fta = sum(records.map((r) => r.fta));
    const points = sum(records.map((r) => r.points));

    result.push({
      playerId,
      name: player.name,
      position: player.position,
      jerseyNumber: player.jerseyNumber,
      gamesPlayed: gp,
      gamesStarted: records.filter((r) => r.starter).length,
      totalMinutes: round(totalMinutes, 0),
      mpg: round(totalMinutes / gp, 1),
      ppg: round(points / gp, 1),
      rpg: round(sum(records.map((r) => r.rebounds)) / gp, 1),
      apg: round(sum(records.map((r) => r.assists)) / gp, 1),
      spg: round(sum(records.map((r) => r.steals)) / gp, 1),
      bpg: round(sum(records.map((r) => r.blocks)) / gp, 1),
      tpg: round(sum(records.map((r) => r.turnovers)) / gp, 1),
      fgPct: pct(fgm, fga),
      fg3Pct: pct(fg3m, fg3a),
      ftPct: pct(ftm, fta),
      efgPct: effectiveFgPct(fgm, fg3m, fga),
      tsPct: trueShootingPct(points, fga, fta),
      plusMinusPerGame: round(sum(records.map((r) => r.plusMinus)) / gp, 1),
    });
  }

  return result.sort((a, b) => b.ppg - a.ppg);
}

export function getPlayerTrends(
  games: Game[],
  stats: PlayerGameStats[],
  playerId: number,
  window = 5,
): PlayerTrendPoint[] {
  const gameById = new Map(games.map((g) => [g.id, g]));
  const records = stats
    .filter((s) => s.playerId === playerId)
    .sort((a, b) => a.gameId.localeCompare(b.gameId));

  const dated = records
    .map((r) => {
      const game = gameById.get(r.gameId);
      if (!game) return null;
      return { game, record: r };
    })
    .filter((x): x is { game: Game; record: PlayerGameStats } => x !== null)
    .sort((a, b) => a.game.date.localeCompare(b.game.date));

  const points = dated.map((d) => d.record.points);
  const rebounds = dated.map((d) => d.record.rebounds);
  const assists = dated.map((d) => d.record.assists);
  const plusMinus = dated.map((d) => d.record.plusMinus);
  const fgm = dated.map((d) => d.record.fgm);
  const fga = dated.map((d) => d.record.fga);
  const fg3m = dated.map((d) => d.record.fg3m);
  const fg3a = dated.map((d) => d.record.fg3a);

  const pointsRolling = rollingMean(points, window);
  const reboundsRolling = rollingMean(rebounds, window);
  const assistsRolling = rollingMean(assists, window);
  const plusMinusRolling = rollingMean(plusMinus, window);
  const fgPctRolling = rollingWeightedPct(fgm, fga, window);
  const fg3PctRolling = rollingWeightedPct(fg3m, fg3a, window);

  return dated.map((d, i) => ({
    gameId: d.game.id,
    date: d.game.date,
    opponent: d.game.opponent,
    result: d.game.result,
    points: d.record.points,
    rebounds: d.record.rebounds,
    assists: d.record.assists,
    fgPct: pct(d.record.fgm, d.record.fga),
    fg3Pct: pct(d.record.fg3m, d.record.fg3a),
    plusMinus: d.record.plusMinus,
    pointsRolling: pointsRolling[i] ?? null,
    reboundsRolling: reboundsRolling[i] ?? null,
    assistsRolling: assistsRolling[i] ?? null,
    fgPctRolling: fgPctRolling[i] ?? null,
    fg3PctRolling: fg3PctRolling[i] ?? null,
    plusMinusRolling: plusMinusRolling[i] ?? null,
  }));
}

export function getPlayerById(players: Player[], playerId: number): Player | undefined {
  return players.find((p) => p.id === playerId);
}

export function totalTeamMinutes(stats: PlayerGameStats[]): number {
  return sum(stats.map((s) => s.minutes));
}

export function avgTeamPoints(stats: PlayerGameStats[]): number | null {
  return mean(stats.map((s) => s.points));
}
