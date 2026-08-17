import { useMemo } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Activity, TrendingUp, Trophy, Shield, Target, Scale } from "lucide-react";
import { SORTED_GAMES } from "../data";
import {
  getMonthlyPerformance,
  getScoringTrends,
  getSeasonSummary,
} from "../analytics/teamAnalytics";
import { KpiCard } from "../components/ui/KpiCard";
import { Card, CardHeader } from "../components/ui/Card";
import { SectionHeading } from "../components/ui/SectionHeading";
import { WinLossStrip } from "../components/charts/WinLossStrip";
import { ChartTooltip } from "../components/charts/ChartTooltip";
import { CHART_COLORS } from "../components/charts/theme";
import { formatPct, formatPlusMinus, formatShortDate } from "../utils/format";

export function Overview() {
  const summary = useMemo(() => getSeasonSummary(SORTED_GAMES), []);
  const monthly = useMemo(() => getMonthlyPerformance(SORTED_GAMES), []);
  const scoringTrends = useMemo(() => getScoringTrends(SORTED_GAMES, 5), []);

  const gameSeries = useMemo(
    () =>
      SORTED_GAMES.map((g, i) => ({
        game: i + 1,
        label: formatShortDate(g.date),
        opponent: g.opponent,
        result: g.result,
        pointsScored: g.lakersScore,
        pointsAllowed: g.opponentScore,
        pointDifferential: g.pointDifferential,
      })),
    [],
  );

  const gameLabel = (label: string | number) => {
    const game = gameSeries[Number(label) - 1];
    return game ? `G${label} · ${game.label} · vs ${game.opponent}` : `G${label}`;
  };

  return (
    <div className="space-y-10">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-2xl border border-nba-purple-light/30 bg-gradient-to-br from-nba-purple-dark via-surface to-ink p-8 sm:p-12">
        <div
          className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-nba-gold/10 blur-3xl"
          aria-hidden="true"
        />
        <div className="relative">
          <p className="text-xs font-semibold uppercase tracking-[0.35em] text-nba-gold">
            NBA Performance Dashboard
          </p>
          <h1 className="mt-3 text-3xl font-black tracking-tight text-foreground sm:text-5xl">
            LOS ANGELES LAKERS
          </h1>
          <p className="mt-2 text-lg font-medium text-nba-gold-light sm:text-xl">
            2024–25 Regular Season
          </p>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted">
            An interactive, data-driven breakdown of the Lakers' 82-game regular season —
            team performance, win/loss splits, shooting trends, player contributions, and
            opponent matchups. Every figure is computed from official NBA game data.
          </p>
          <div className="mt-6 inline-flex flex-wrap items-center gap-2 text-sm">
            <span className="rounded-full bg-surface/60 px-3 py-1 font-semibold text-foreground ring-1 ring-line-strong">
              {summary.wins}–{summary.losses}
            </span>
            <span className="rounded-full bg-surface/60 px-3 py-1 font-semibold text-nba-gold ring-1 ring-line-strong">
              {formatPct(summary.winPercentage)} win rate
            </span>
            <span className="rounded-full bg-surface/60 px-3 py-1 font-semibold text-foreground ring-1 ring-line-strong">
              {formatPlusMinus(summary.avgPointDifferential)} avg margin
            </span>
          </div>
        </div>
      </section>

      {/* KPI cards */}
      <section aria-label="Season key performance indicators">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          <KpiCard
            label="Wins"
            value={String(summary.wins)}
            icon={<Trophy className="h-5 w-5" />}
            accent="gold"
          />
          <KpiCard
            label="Losses"
            value={String(summary.losses)}
            icon={<Shield className="h-5 w-5" />}
            accent="purple"
          />
          <KpiCard
            label="Win %"
            value={formatPct(summary.winPercentage)}
            icon={<TrendingUp className="h-5 w-5" />}
          />
          <KpiCard
            label="PPG"
            value={summary.avgPointsScored.toFixed(1)}
            sub="points scored"
            icon={<Target className="h-5 w-5" />}
          />
          <KpiCard
            label="Opp. PPG"
            value={summary.avgPointsAllowed.toFixed(1)}
            sub="points allowed"
            icon={<Activity className="h-5 w-5" />}
          />
          <KpiCard
            label="Point Diff"
            value={formatPlusMinus(summary.avgPointDifferential)}
            sub="per game"
            icon={<Scale className="h-5 w-5" />}
          />
        </div>
      </section>

      {/* Season snapshot */}
      <section>
        <SectionHeading
          title="Season Snapshot"
          description="Averages across all 82 regular-season games."
        />
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {[
            { label: "FG%", value: formatPct(summary.avgFgPct) },
            { label: "3P%", value: formatPct(summary.avgFg3Pct) },
            { label: "FT%", value: formatPct(summary.avgFtPct) },
            { label: "Rebounds", value: summary.avgRebounds.toFixed(1) },
            { label: "Assists", value: summary.avgAssists.toFixed(1) },
            { label: "Turnovers", value: summary.avgTurnovers.toFixed(1) },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-lg border border-line bg-surface px-4 py-3"
            >
              <p className="text-[11px] font-medium uppercase tracking-wide text-muted">
                {stat.label}
              </p>
              <p className="mt-1 text-lg font-bold tabular-nums text-foreground">
                {stat.value}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Win/Loss timeline */}
      <section>
        <SectionHeading
          title="Win / Loss Timeline"
          description="Every game of the season, month by month. Green = win, red = loss."
        />
        <Card className="mt-4">
          <CardHeader
            title="Game-by-game results"
            subtitle={`${summary.wins} wins · ${summary.losses} losses`}
          />
          <div className="px-5 py-5">
            <WinLossStrip games={SORTED_GAMES} />
          </div>
        </Card>
      </section>

      {/* Points scored vs allowed */}
      <section>
        <SectionHeading
          title="Scoring Trends"
          description="Points scored versus points allowed across the season, with a 5-game rolling average."
        />
        <Card className="mt-4">
          <CardHeader title="Points scored vs. points allowed" />
          <div className="px-2 py-4 sm:px-4">
            <ResponsiveContainer width="100%" height={320}>
              <LineChart data={scoringTrends} margin={{ top: 8, right: 16, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis
                  dataKey="label"
                  tickLine={false}
                  axisLine={false}
                  minTickGap={32}
                />
                <YAxis tickLine={false} axisLine={false} domain={[80, 150]} />
                <Tooltip
                  content={<ChartTooltip />}
                  cursor={{ stroke: CHART_COLORS.muted, strokeDasharray: "3 3" }}
                />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="pointsScored"
                  name="Scored"
                  stroke={CHART_COLORS.gold}
                  strokeWidth={2}
                  dot={false}
                />
                <Line
                  type="monotone"
                  dataKey="pointsAllowed"
                  name="Allowed"
                  stroke={CHART_COLORS.slate}
                  strokeWidth={2}
                  dot={false}
                />
                <Line
                  type="monotone"
                  dataKey="pointsScoredRolling"
                  name="Scored (5G avg)"
                  stroke={CHART_COLORS.gold}
                  strokeWidth={2.5}
                  strokeDasharray="6 3"
                  dot={false}
                  legendType="none"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </section>

      {/* Point differential + monthly in a 2-col grid */}
      <section>
        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader
              title="Point differential by game"
              subtitle="Win (green) / loss (red) margin for each game"
            />
            <div className="px-2 py-4 sm:px-4">
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={gameSeries} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis
                    dataKey="game"
                    tickFormatter={(v: number) => `G${v}`}
                    interval={7}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis tickLine={false} axisLine={false} />
                  <Tooltip
                    content={<ChartTooltip labelFormatter={gameLabel} />}
                    cursor={{ fill: "rgba(85,37,131,0.08)" }}
                  />
                  <ReferenceLine y={0} stroke={CHART_COLORS.muted} />
                  <Bar dataKey="pointDifferential" name="Margin" radius={[2, 2, 0, 0]}>
                    {gameSeries.map((g) => (
                      <Cell
                        key={g.game}
                        fill={g.result === "W" ? CHART_COLORS.win : CHART_COLORS.loss}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>

          <Card>
            <CardHeader
              title="Monthly performance"
              subtitle="Wins and losses by calendar month"
            />
            <div className="px-2 py-4 sm:px-4">
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={monthly} margin={{ top: 8, right: 8, left: -24, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="label" tickLine={false} axisLine={false} />
                  <YAxis allowDecimals={false} tickLine={false} axisLine={false} />
                  <Tooltip content={<ChartTooltip />} cursor={{ fill: "rgba(85,37,131,0.08)" }} />
                  <Legend />
                  <Bar dataKey="wins" name="Wins" fill={CHART_COLORS.win} radius={[3, 3, 0, 0]} />
                  <Bar dataKey="losses" name="Losses" fill={CHART_COLORS.loss} radius={[3, 3, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </div>
      </section>
    </div>
  );
}
