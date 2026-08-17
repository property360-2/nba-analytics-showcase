import type { Game, TeamStats } from "../types/data";
import type {
  HomeAwayStats,
  MetricComparison,
  MonthlyPerformance,
  SeasonSummary,
  SplitStats,
} from "../types/analytics";
import { mean, pct, rollingMean, round, sum } from "../utils/stats";

function fgPctOf(stats: TeamStats): number | null {
  return pct(stats.fgm, stats.fga);
}
function fg3PctOf(stats: TeamStats): number | null {
  return pct(stats.fg3m, stats.fg3a);
}
function ftPctOf(stats: TeamStats): number | null {
  return pct(stats.ftm, stats.fta);
}

export function getSeasonSummary(games: Game[]): SeasonSummary {
  const lakers = games.map((g) => g.lakersStats);
  const wins = games.filter((g) => g.result === "W").length;
  const losses = games.length - wins;

  return {
    gamesPlayed: games.length,
    wins,
    losses,
    winPercentage: round((wins / games.length) * 100, 1),
    avgPointsScored: round(mean(lakers.map((s) => s.points)) ?? 0, 1),
    avgPointsAllowed: round(mean(games.map((g) => g.opponentStats.points)) ?? 0, 1),
    avgPointDifferential: round(mean(games.map((g) => g.pointDifferential)) ?? 0, 1),
    avgFgPct: round(mean(lakers.map(fgPctOf).filter((v): v is number => v !== null)) ?? 0, 1),
    avgFg3Pct: round(mean(lakers.map(fg3PctOf).filter((v): v is number => v !== null)) ?? 0, 1),
    avgFtPct: round(mean(lakers.map(ftPctOf).filter((v): v is number => v !== null)) ?? 0, 1),
    avgRebounds: round(mean(lakers.map((s) => s.rebounds)) ?? 0, 1),
    avgAssists: round(mean(lakers.map((s) => s.assists)) ?? 0, 1),
    avgTurnovers: round(mean(lakers.map((s) => s.turnovers)) ?? 0, 1),
  };
}

type MetricDef = {
  key: string;
  label: string;
  higherIsBetter: boolean;
  unit: "pct" | "number";
  extract: (g: Game) => number | null;
};

const METRICS: MetricDef[] = [
  { key: "points", label: "Points", higherIsBetter: true, unit: "number", extract: (g) => g.lakersStats.points },
  { key: "fgPct", label: "FG%", higherIsBetter: true, unit: "pct", extract: (g) => fgPctOf(g.lakersStats) },
  { key: "fg3Pct", label: "3P%", higherIsBetter: true, unit: "pct", extract: (g) => fg3PctOf(g.lakersStats) },
  { key: "ftPct", label: "FT%", higherIsBetter: true, unit: "pct", extract: (g) => ftPctOf(g.lakersStats) },
  { key: "rebounds", label: "Rebounds", higherIsBetter: true, unit: "number", extract: (g) => g.lakersStats.rebounds },
  { key: "offensiveRebounds", label: "Off. rebounds", higherIsBetter: true, unit: "number", extract: (g) => g.lakersStats.offensiveRebounds },
  { key: "assists", label: "Assists", higherIsBetter: true, unit: "number", extract: (g) => g.lakersStats.assists },
  { key: "steals", label: "Steals", higherIsBetter: true, unit: "number", extract: (g) => g.lakersStats.steals },
  { key: "blocks", label: "Blocks", higherIsBetter: true, unit: "number", extract: (g) => g.lakersStats.blocks },
  { key: "turnovers", label: "Turnovers", higherIsBetter: false, unit: "number", extract: (g) => g.lakersStats.turnovers },
  { key: "pointDifferential", label: "Point diff", higherIsBetter: true, unit: "number", extract: (g) => g.pointDifferential },
];

export function getWinLossComparison(games: Game[]): MetricComparison[] {
  const wins = games.filter((g) => g.result === "W");
  const losses = games.filter((g) => g.result === "L");

  return METRICS.map((m) => {
    const winAvg = mean(wins.map(m.extract).filter((v): v is number => v !== null));
    const lossAvg = mean(losses.map(m.extract).filter((v): v is number => v !== null));
    return {
      key: m.key,
      label: m.label,
      higherIsBetter: m.higherIsBetter,
      unit: m.unit,
      winAverage: round(winAvg ?? 0, 1),
      lossAverage: round(lossAvg ?? 0, 1),
      difference: round((winAvg ?? 0) - (lossAvg ?? 0), 1),
    };
  });
}

function toSplitStats(games: Game[]): SplitStats {
  const wins = games.filter((g) => g.result === "W").length;
  return {
    games: games.length,
    wins,
    losses: games.length - wins,
    winPercentage: round((wins / games.length) * 100, 1),
    avgPointsScored: round(mean(games.map((g) => g.lakersScore)) ?? 0, 1),
    avgPointsAllowed: round(mean(games.map((g) => g.opponentScore)) ?? 0, 1),
    avgPointDifferential: round(mean(games.map((g) => g.pointDifferential)) ?? 0, 1),
  };
}

export function getHomeAwayStats(games: Game[]): HomeAwayStats {
  return {
    home: toSplitStats(games.filter((g) => g.location === "HOME")),
    away: toSplitStats(games.filter((g) => g.location === "AWAY")),
  };
}

export function getMonthlyPerformance(games: Game[]): MonthlyPerformance[] {
  const map = new Map<string, Game[]>();
  for (const g of games) {
    const key = g.date.slice(0, 7); // YYYY-MM
    const bucket = map.get(key) ?? [];
    bucket.push(g);
    map.set(key, bucket);
  }

  const months: MonthlyPerformance[] = [];
  for (const [key, bucket] of map) {
    const wins = bucket.filter((g) => g.result === "W").length;
    const year = Number(key.slice(0, 4));
    const month = Number(key.slice(5, 7));
    const label = new Date(year, month - 1, 1).toLocaleDateString("en-US", {
      month: "short",
      year: "numeric",
    });
    months.push({
      key,
      label,
      gamesPlayed: bucket.length,
      wins,
      losses: bucket.length - wins,
      winPercentage: round((wins / bucket.length) * 100, 1),
      avgPointsScored: round(mean(bucket.map((g) => g.lakersScore)) ?? 0, 1),
      avgPointsAllowed: round(mean(bucket.map((g) => g.opponentScore)) ?? 0, 1),
      avgPointDifferential: round(mean(bucket.map((g) => g.pointDifferential)) ?? 0, 1),
    });
  }

  return months.sort((a, b) => a.key.localeCompare(b.key));
}

export interface ScoringTrendPoint {
  date: string;
  label: string;
  pointsScored: number;
  pointsAllowed: number;
  pointDifferential: number;
  pointsScoredRolling: number | null;
  pointsAllowedRolling: number | null;
}

export function getScoringTrends(games: Game[], window = 5): ScoringTrendPoint[] {
  const scored = games.map((g) => g.lakersScore);
  const allowed = games.map((g) => g.opponentScore);
  const scoredRolling = rollingMean(scored, window);
  const allowedRolling = rollingMean(allowed, window);

  return games.map((g, i) => ({
    date: g.date,
    label: g.date.slice(5),
    pointsScored: g.lakersScore,
    pointsAllowed: g.opponentScore,
    pointDifferential: g.pointDifferential,
    pointsScoredRolling: scoredRolling[i] ?? null,
    pointsAllowedRolling: allowedRolling[i] ?? null,
  }));
}

export interface ShootingTrendPoint {
  date: string;
  label: string;
  fgPct: number | null;
  fg3Pct: number | null;
  ftPct: number | null;
}

export function getShootingTrends(games: Game[]): ShootingTrendPoint[] {
  return games.map((g) => ({
    date: g.date,
    label: g.date.slice(5),
    fgPct: fgPctOf(g.lakersStats),
    fg3Pct: fg3PctOf(g.lakersStats),
    ftPct: ftPctOf(g.lakersStats),
  }));
}

export interface CumulativeRecordPoint {
  gameIndex: number;
  date: string;
  label: string;
  wins: number;
  losses: number;
  winPct: number;
}

export function getCumulativeRecord(games: Game[]): CumulativeRecordPoint[] {
  let wins = 0;
  return games.map((g, i) => {
    if (g.result === "W") wins += 1;
    const losses = i + 1 - wins;
    return {
      gameIndex: i + 1,
      date: g.date,
      label: `G${i + 1}`,
      wins,
      losses,
      winPct: round((wins / (i + 1)) * 100, 1),
    };
  });
}

export function totalPoints(games: Game[]): number {
  return sum(games.map((g) => g.lakersScore));
}
