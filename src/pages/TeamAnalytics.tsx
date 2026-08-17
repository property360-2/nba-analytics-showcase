import { useMemo } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { SORTED_GAMES } from "../data";
import {
  getHomeAwayStats,
  getSeasonSummary,
  getWinLossComparison,
} from "../analytics/teamAnalytics";
import { getStatisticalRelationships } from "../analytics/gameAnalytics";
import { SectionHeading } from "../components/ui/SectionHeading";
import { Card, CardHeader } from "../components/ui/Card";
import { StatTile } from "../components/ui/StatTile";
import { WinLossComparison } from "../components/team/WinLossComparison";
import { InsightsSection } from "../components/insights/InsightsSection";
import { ChartTooltip } from "../components/charts/ChartTooltip";
import { CHART_COLORS } from "../components/charts/theme";
import { rollingWeightedPct, round, sum } from "../utils/stats";
import { formatNumber, formatPct } from "../utils/format";

export function TeamAnalytics() {
  const summary = useMemo(() => getSeasonSummary(SORTED_GAMES), []);
  const winLoss = useMemo(() => getWinLossComparison(SORTED_GAMES), []);
  const homeAway = useMemo(() => getHomeAwayStats(SORTED_GAMES), []);
  const relationships = useMemo(() => getStatisticalRelationships(SORTED_GAMES), []);

  const shootingTrend = useMemo(() => {
    const fgm = SORTED_GAMES.map((g) => g.lakersStats.fgm);
    const fga = SORTED_GAMES.map((g) => g.lakersStats.fga);
    const fg3m = SORTED_GAMES.map((g) => g.lakersStats.fg3m);
    const fg3a = SORTED_GAMES.map((g) => g.lakersStats.fg3a);
    const ftm = SORTED_GAMES.map((g) => g.lakersStats.ftm);
    const fta = SORTED_GAMES.map((g) => g.lakersStats.fta);
    const fg = rollingWeightedPct(fgm, fga, 5);
    const fg3 = rollingWeightedPct(fg3m, fg3a, 5);
    const ft = rollingWeightedPct(ftm, fta, 5);
    return SORTED_GAMES.map((g, i) => ({
      label: g.date.slice(5),
      fgPct: fg[i],
      fg3Pct: fg3[i],
      ftPct: ft[i],
    }));
  }, []);

  const shootingWinLoss = useMemo(() => {
    const pick = (key: string) => winLoss.find((m) => m.key === key);
    return [
      { metric: "FG%", Wins: pick("fgPct")?.winAverage ?? 0, Losses: pick("fgPct")?.lossAverage ?? 0 },
      { metric: "3P%", Wins: pick("fg3Pct")?.winAverage ?? 0, Losses: pick("fg3Pct")?.lossAverage ?? 0 },
      { metric: "FT%", Wins: pick("ftPct")?.winAverage ?? 0, Losses: pick("ftPct")?.lossAverage ?? 0 },
    ];
  }, [winLoss]);

  const rebounding = useMemo(() => {
    const or = SORTED_GAMES.map((g) => g.lakersStats.offensiveRebounds);
    const dr = SORTED_GAMES.map((g) => g.lakersStats.defensiveRebounds);
    const re = SORTED_GAMES.map((g) => g.lakersStats.rebounds);
    return {
      orb: (sum(or) / or.length).toFixed(1),
      drb: (sum(dr) / dr.length).toFixed(1),
      reb: (sum(re) / re.length).toFixed(1),
    };
  }, []);

  const ballMovement = useMemo(() => {
    const assists = sum(SORTED_GAMES.map((g) => g.lakersStats.assists));
    const turnovers = sum(SORTED_GAMES.map((g) => g.lakersStats.turnovers));
    return {
      assists: (assists / SORTED_GAMES.length).toFixed(1),
      turnovers: (turnovers / SORTED_GAMES.length).toFixed(1),
      ratio: round(assists / turnovers, 2).toFixed(2),
    };
  }, []);

  const homeAwayBar = useMemo(
    () => [
      { metric: "Points scored", Home: homeAway.home.avgPointsScored, Away: homeAway.away.avgPointsScored },
      { metric: "Points allowed", Home: homeAway.home.avgPointsAllowed, Away: homeAway.away.avgPointsAllowed },
      { metric: "Point diff", Home: homeAway.home.avgPointDifferential, Away: homeAway.away.avgPointDifferential },
    ],
    [homeAway],
  );

  const scatterData = useMemo(() => {
    const build = (key: "fgPct" | "fg3Pct" | "turnovers") =>
      SORTED_GAMES.map((g) => {
        const s = g.lakersStats;
        const x =
          key === "fgPct"
            ? s.fga > 0
              ? (s.fgm / s.fga) * 100
              : 0
            : key === "fg3Pct"
              ? s.fg3a > 0
                ? (s.fg3m / s.fg3a) * 100
                : 0
              : s.turnovers;
        return { x: round(x, 1), y: g.pointDifferential, result: g.result };
      });
    return {
      fgPct: build("fgPct"),
      fg3Pct: build("fg3Pct"),
      turnovers: build("turnovers"),
    };
  }, []);

  return (
    <div className="space-y-12">
      <header>
        <h1 className="text-2xl font-black tracking-tight text-foreground sm:text-3xl">
          Team Analytics
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-muted">
          How the Lakers' statistical profile differs between wins and losses, at home and on
          the road, and how individual statistics relate to game outcomes.
        </p>
      </header>

      {/* Win vs Loss */}
      <section aria-labelledby="winloss">
        <SectionHeading
          title="What changes when the Lakers win?"
          description="Averages per game, split by result. Differences are observations, not causes."
        />
        <div className="mt-4 grid gap-6 lg:grid-cols-5">
          <Card className="lg:col-span-3">
            <CardHeader
              title="Win vs. loss comparison"
              subtitle="Average team statistics in wins versus losses"
            />
            <div className="px-2 py-3">
              <WinLossComparison metrics={winLoss} />
            </div>
          </Card>
          <Card className="lg:col-span-2">
            <CardHeader title="Shooting efficiency" subtitle="Win vs. loss shooting percentages" />
            <div className="px-2 py-4">
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={shootingWinLoss} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="metric" tickLine={false} axisLine={false} />
                  <YAxis domain={[0, 60]} tickLine={false} axisLine={false} />
                  <Tooltip content={<ChartTooltip />} cursor={{ fill: "rgba(85,37,131,0.08)" }} />
                  <Legend />
                  <Bar dataKey="Wins" fill={CHART_COLORS.win} radius={[3, 3, 0, 0]} />
                  <Bar dataKey="Losses" fill={CHART_COLORS.loss} radius={[3, 3, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </div>
      </section>

      {/* Shooting */}
      <section aria-labelledby="shooting">
        <SectionHeading
          title="Shooting"
          description="Season shooting averages and a 5-game rolling shooting trend."
        />
        <div className="mt-4 grid gap-6 lg:grid-cols-3">
          <div className="grid grid-cols-3 gap-3 lg:col-span-1 lg:grid-cols-1">
            <StatTile label="Field goal %" value={formatPct(summary.avgFgPct)} />
            <StatTile label="Three-point %" value={formatPct(summary.avgFg3Pct)} />
            <StatTile label="Free throw %" value={formatPct(summary.avgFtPct)} />
          </div>
          <Card className="lg:col-span-2">
            <CardHeader title="Shooting trend" subtitle="5-game rolling FG% / 3P% / FT%" />
            <div className="px-2 py-4 sm:px-4">
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={shootingTrend} margin={{ top: 8, right: 16, left: -16, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="label" tickLine={false} axisLine={false} minTickGap={32} />
                  <YAxis domain={[0, 100]} tickLine={false} axisLine={false} />
                  <Tooltip content={<ChartTooltip />} cursor={{ stroke: CHART_COLORS.muted, strokeDasharray: "3 3" }} />
                  <Legend />
                  <Line type="monotone" dataKey="fgPct" name="FG%" stroke={CHART_COLORS.gold} strokeWidth={2} dot={false} />
                  <Line type="monotone" dataKey="fg3Pct" name="3P%" stroke={CHART_COLORS.purple} strokeWidth={2} dot={false} />
                  <Line type="monotone" dataKey="ftPct" name="FT%" stroke={CHART_COLORS.cyan} strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </div>
      </section>

      {/* Rebounding & Ball movement */}
      <section aria-labelledby="rebounding">
        <div className="grid gap-6 lg:grid-cols-2">
          <div>
            <SectionHeading title="Rebounding" />
            <div className="mt-4 grid grid-cols-3 gap-3">
              <StatTile label="Off. rebounds" value={rebounding.orb} sub="per game" />
              <StatTile label="Def. rebounds" value={rebounding.drb} sub="per game" />
              <StatTile label="Total rebounds" value={rebounding.reb} sub="per game" />
            </div>
          </div>
          <div>
            <SectionHeading title="Ball Movement" />
            <div className="mt-4 grid grid-cols-3 gap-3">
              <StatTile label="Assists" value={ballMovement.assists} sub="per game" />
              <StatTile label="Turnovers" value={ballMovement.turnovers} sub="per game" />
              <StatTile label="Assist / TO" value={ballMovement.ratio} sub="ratio" />
            </div>
          </div>
        </div>
      </section>

      {/* Home vs Away */}
      <section aria-labelledby="homeaway">
        <SectionHeading
          title="Home vs. Away"
          description="Splitting the season by venue to measure any home-court advantage."
        />
        <div className="mt-4 grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader title="Home / away scoring" subtitle="Average points and margin by venue" />
            <div className="px-2 py-4 sm:px-4">
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={homeAwayBar} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="metric" tickLine={false} axisLine={false} />
                  <YAxis tickLine={false} axisLine={false} />
                  <Tooltip content={<ChartTooltip />} cursor={{ fill: "rgba(85,37,131,0.08)" }} />
                  <Legend />
                  <ReferenceLine y={0} stroke={CHART_COLORS.muted} />
                  <Bar dataKey="Home" fill={CHART_COLORS.gold} radius={[3, 3, 0, 0]} />
                  <Bar dataKey="Away" fill={CHART_COLORS.purple} radius={[3, 3, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>
          <div className="grid grid-cols-2 gap-3">
            <StatTile
              label="Home record"
              value={`${homeAway.home.wins}–${homeAway.home.losses}`}
              sub={`${formatPct(homeAway.home.winPercentage)} win rate`}
            />
            <StatTile
              label="Away record"
              value={`${homeAway.away.wins}–${homeAway.away.losses}`}
              sub={`${formatPct(homeAway.away.winPercentage)} win rate`}
            />
            <StatTile
              label="Home scoring"
              value={formatNumber(homeAway.home.avgPointsScored)}
              sub="points per game"
            />
            <StatTile
              label="Away scoring"
              value={formatNumber(homeAway.away.avgPointsScored)}
              sub="points per game"
            />
            <StatTile
              label="Home margin"
              value={formatNumber(homeAway.home.avgPointDifferential)}
              sub="avg point diff"
            />
            <StatTile
              label="Away margin"
              value={formatNumber(homeAway.away.avgPointDifferential)}
              sub="avg point diff"
            />
          </div>
        </div>
      </section>

      {/* Statistical relationships */}
      <section aria-labelledby="relationships">
        <SectionHeading
          title="Statistical Relationships"
          description="How strongly each statistic is linearly associated with winning. Correlation does not imply causation."
        />
        <div className="mt-4 grid gap-6 lg:grid-cols-3">
          {[
            { key: "FG% vs. point differential", data: scatterData.fgPct, xLabel: "FG%", xMin: 30, xMax: 60 },
            { key: "3P% vs. point differential", data: scatterData.fg3Pct, xLabel: "3P%", xMin: 0, xMax: 60 },
            { key: "Turnovers vs. point differential", data: scatterData.turnovers, xLabel: "Turnovers", xMin: 0, xMax: 25 },
          ].map((plot) => (
            <Card key={plot.key}>
              <CardHeader title={plot.key} />
              <div className="px-2 py-3">
                <ResponsiveContainer width="100%" height={220}>
                  <ScatterChart margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis
                      type="number"
                      dataKey="x"
                      name={plot.xLabel}
                      domain={[plot.xMin, plot.xMax]}
                      tickLine={false}
                      axisLine={false}
                    />
                    <YAxis type="number" dataKey="y" name="Margin" tickLine={false} axisLine={false} />
                    <Tooltip content={<ChartTooltip />} cursor={{ strokeDasharray: "3 3" }} />
                    <ReferenceLine y={0} stroke={CHART_COLORS.muted} />
                    <Scatter name="Wins" data={plot.data.filter((d) => d.result === "W")} fill={CHART_COLORS.win} />
                    <Scatter name="Losses" data={plot.data.filter((d) => d.result === "L")} fill={CHART_COLORS.loss} />
                  </ScatterChart>
                </ResponsiveContainer>
              </div>
            </Card>
          ))}
        </div>

        <Card className="mt-6">
          <CardHeader
            title="Correlation with game outcome"
            subtitle="Pearson r against win/loss and against point differential"
          />
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-sm">
              <thead>
                <tr className="border-b border-line text-xs uppercase tracking-wide text-muted">
                  <th scope="col" className="px-4 py-2.5 text-left font-semibold">
                    Statistic
                  </th>
                  <th scope="col" className="px-4 py-2.5 text-right font-semibold">
                    r vs. point diff
                  </th>
                  <th scope="col" className="px-4 py-2.5 text-right font-semibold">
                    r vs. win/loss
                  </th>
                </tr>
              </thead>
              <tbody>
                {relationships.map((r) => (
                  <tr key={r.key} className="border-b border-line/60 last:border-0 hover:bg-surface-2/50">
                    <td className="px-4 py-2.5 font-medium text-foreground">{r.label}</td>
                    <td className="px-4 py-2.5 text-right tabular-nums text-foreground">
                      {r.rWithPointDifferential === null ? "—" : r.rWithPointDifferential.toFixed(2)}
                    </td>
                    <td className="px-4 py-2.5 text-right tabular-nums text-foreground">
                      {r.rWithOutcome === null ? "—" : r.rWithOutcome.toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </section>

      <InsightsSection />
    </div>
  );
}
