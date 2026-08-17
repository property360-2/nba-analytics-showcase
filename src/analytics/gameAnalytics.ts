import type { Game } from "../types/data";
import type { CorrelationResult, OpponentSeasonStats } from "../types/analytics";
import { mean, pearsonCorrelation, pct, round } from "../utils/stats";

export function getOpponentStats(games: Game[]): OpponentSeasonStats[] {
  const map = new Map<string, { name: string; games: Game[] }>();
  for (const g of games) {
    const entry = map.get(g.opponentAbbreviation) ?? { name: g.opponent, games: [] };
    entry.games.push(g);
    map.set(g.opponentAbbreviation, entry);
  }

  const result: OpponentSeasonStats[] = [];
  for (const [abbr, entry] of map) {
    const bucket = entry.games;
    const wins = bucket.filter((g) => g.result === "W").length;
    result.push({
      opponent: entry.name,
      abbreviation: abbr,
      gamesPlayed: bucket.length,
      wins,
      losses: bucket.length - wins,
      winPercentage: round((wins / bucket.length) * 100, 1),
      avgLakersScore: round(mean(bucket.map((g) => g.lakersScore)) ?? 0, 1),
      avgOpponentScore: round(mean(bucket.map((g) => g.opponentScore)) ?? 0, 1),
      avgPointDifferential: round(mean(bucket.map((g) => g.pointDifferential)) ?? 0, 1),
    });
  }

  return result.sort((a, b) => b.winPercentage - a.winPercentage);
}

export function getOpponentList(games: Game[]): Array<{ name: string; abbreviation: string }> {
  const map = new Map<string, string>();
  for (const g of games) {
    if (!map.has(g.opponentAbbreviation)) {
      map.set(g.opponentAbbreviation, g.opponent);
    }
  }
  return [...map.entries()]
    .map(([abbreviation, name]) => ({ name, abbreviation }))
    .sort((a, b) => a.abbreviation.localeCompare(b.abbreviation));
}

export function getSeasonMonths(games: Game[]): Array<{ key: string; label: string }> {
  const set = new Set<string>();
  for (const g of games) set.add(g.date.slice(0, 7));
  return [...set]
    .sort()
    .map((key) => {
      const parts = key.split("-");
      const year = Number(parts[0]);
      const month = Number(parts[1]);
      const label = new Date(year, month - 1, 1).toLocaleDateString("en-US", {
        month: "short",
        year: "numeric",
      });
      return { key, label };
    });
}

interface StatDef {
  key: string;
  label: string;
  extract: (g: Game) => number;
}

const RELATIONSHIP_STATS: StatDef[] = [
  { key: "fgPct", label: "FG%", extract: (g) => pct(g.lakersStats.fgm, g.lakersStats.fga) ?? 0 },
  { key: "fg3Pct", label: "3P%", extract: (g) => pct(g.lakersStats.fg3m, g.lakersStats.fg3a) ?? 0 },
  { key: "ftPct", label: "FT%", extract: (g) => pct(g.lakersStats.ftm, g.lakersStats.fta) ?? 0 },
  { key: "rebounds", label: "Rebounds", extract: (g) => g.lakersStats.rebounds },
  { key: "assists", label: "Assists", extract: (g) => g.lakersStats.assists },
  { key: "turnovers", label: "Turnovers", extract: (g) => g.lakersStats.turnovers },
  { key: "pointDifferential", label: "Point diff.", extract: (g) => g.pointDifferential },
];

export function getStatisticalRelationships(games: Game[]): CorrelationResult[] {
  const pointDiff = games.map((g) => g.pointDifferential);
  const outcome = games.map((g) => (g.result === "W" ? 1 : 0));

  return RELATIONSHIP_STATS.map((stat) => {
    const values = games.map(stat.extract);
    return {
      key: stat.key,
      label: stat.label,
      rWithPointDifferential:
        stat.key === "pointDifferential"
          ? null
          : pearsonCorrelation(values, pointDiff),
      rWithOutcome: pearsonCorrelation(values, outcome),
    };
  });
}
