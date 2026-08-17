import type { Game, Player, PlayerGameStats } from "../types/data";
import type { Insight } from "../types/analytics";
import { getSeasonSummary, getWinLossComparison, getHomeAwayStats } from "./teamAnalytics";
import { getStatisticalRelationships } from "./gameAnalytics";
import { formatNumber, formatPct, formatPlusMinus } from "../utils/format";

function magnitudeForPctDiff(diff: number): Insight["magnitude"] {
  const abs = Math.abs(diff);
  if (abs >= 4) return "strong";
  if (abs >= 1.5) return "moderate";
  return "mild";
}

export function getKeyInsights(
  games: Game[],
  _players: Player[],
  _stats: PlayerGameStats[],
): Insight[] {
  const insights: Insight[] = [];
  const summary = getSeasonSummary(games);
  const winLoss = getWinLossComparison(games);
  const homeAway = getHomeAwayStats(games);
  const relationships = getStatisticalRelationships(games);

  insights.push({
    id: "record",
    title: "Season record",
    body: `The Lakers finished the regular season ${summary.wins}–${summary.losses} (${formatPct(summary.winPercentage)}), outscoring opponents by an average of ${formatPlusMinus(summary.avgPointDifferential)} points per game.`,
    magnitude: "mild",
  });

  const metric = (key: string) => winLoss.find((m) => m.key === key);

  const fg = metric("fgPct");
  if (fg && Math.abs(fg.difference) >= 0.5) {
    insights.push({
      id: "fg",
      title: "Shooting efficiency",
      body: `Field-goal percentage was ${formatPct(fg.winAverage)} in wins versus ${formatPct(fg.lossAverage)} in losses — a ${formatPlusMinus(fg.difference)} percentage-point gap observed in winning games.`,
      magnitude: magnitudeForPctDiff(fg.difference),
    });
  }

  const tov = metric("turnovers");
  if (tov && Math.abs(tov.difference) >= 0.5) {
    const fewer = tov.difference < 0;
    insights.push({
      id: "turnovers",
      title: "Turnovers",
      body: `The Lakers averaged ${formatNumber(tov.winAverage)} turnovers in wins and ${formatNumber(tov.lossAverage)} in losses — ${fewer ? "fewer" : "more"} turnovers were associated with winning games.`,
      magnitude: magnitudeForPctDiff(tov.difference),
    });
  }

  const fg3 = metric("fg3Pct");
  if (fg3 && Math.abs(fg3.difference) >= 1.5) {
    insights.push({
      id: "fg3",
      title: "Three-point shooting",
      body: `Three-point percentage was ${formatPct(fg3.winAverage)} in wins versus ${formatPct(fg3.lossAverage)} in losses, a ${formatPlusMinus(fg3.difference)} percentage-point difference.`,
      magnitude: magnitudeForPctDiff(fg3.difference),
    });
  }

  const homeDiff = homeAway.home.winPercentage - homeAway.away.winPercentage;
  insights.push({
    id: "homeaway",
    title: "Home vs. away",
    body: `At home the Lakers went ${homeAway.home.wins}–${homeAway.home.losses} (${formatPct(homeAway.home.winPercentage)}), while on the road they went ${homeAway.away.wins}–${homeAway.away.losses} (${formatPct(homeAway.away.winPercentage)}) — a ${formatPlusMinus(homeDiff)} percentage-point home advantage.`,
    magnitude: magnitudeForPctDiff(homeDiff),
  });

  const strongest = relationships
    .filter((r) => r.key !== "pointDifferential" && r.rWithOutcome !== null)
    .sort((a, b) => Math.abs(b.rWithOutcome ?? 0) - Math.abs(a.rWithOutcome ?? 0))[0];

  if (strongest && strongest.rWithOutcome !== null && Math.abs(strongest.rWithOutcome) >= 0.25) {
    insights.push({
      id: "correlation",
      title: "Stat most associated with outcomes",
      body: `Across all 82 games, ${strongest.label} showed the strongest linear association with win/loss outcome (r = ${strongest.rWithOutcome.toFixed(2)}). Correlation does not imply causation.`,
      magnitude: "moderate",
    });
  }

  return insights;
}
