import { useMemo, useState } from "react";
import {
  Bar,
  CartesianGrid,
  Cell,
  ComposedChart,
  Legend,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { PLAYERS, PLAYER_GAME_STATS, SORTED_GAMES } from "../data";
import { getPlayerSeasonStats, getPlayerTrends } from "../analytics/playerAnalytics";
import { SectionHeading } from "../components/ui/SectionHeading";
import { Card, CardHeader } from "../components/ui/Card";
import { Badge } from "../components/ui/Badge";
import { EmptyState } from "../components/ui/EmptyState";
import { DataTable, type Column } from "../components/tables/DataTable";
import { ChartTooltip } from "../components/charts/ChartTooltip";
import { CHART_COLORS } from "../components/charts/theme";
import { PlayerAvatar } from "../components/players/PlayerAvatar";
import type { PlayerSeasonStats } from "../types/analytics";
import { formatPct, formatPlusMinus } from "../utils/format";

function surname(name: string): string {
  const parts = name.split(" ");
  return parts.length > 1 ? parts.slice(1).join(" ") : name;
}

interface TrendDatum {
  label: string;
  points: number;
  pointsRolling: number | null;
  rebounds: number;
  reboundsRolling: number | null;
  assists: number;
  assistsRolling: number | null;
  fgPct: number | null;
  fg3Pct: number | null;
  plusMinus: number;
  plusMinusRolling: number | null;
}

export function PlayerAnalytics() {
  const seasonStats = useMemo(
    () => getPlayerSeasonStats(PLAYERS, PLAYER_GAME_STATS),
    [],
  );

  const [selectedId, setSelectedId] = useState<number>(
    () => seasonStats[0]?.playerId ?? PLAYERS[0]?.id ?? 0,
  );
  const [compareId, setCompareId] = useState<number | null>(null);
  const [window, setWindow] = useState(5);

  const selected = seasonStats.find((s) => s.playerId === selectedId);
  const compare = compareId ? seasonStats.find((s) => s.playerId === compareId) : undefined;

  const trends = useMemo(
    () => getPlayerTrends(SORTED_GAMES, PLAYER_GAME_STATS, selectedId, window),
    [selectedId, window],
  );

  const trendData = useMemo(
    () =>
      trends.map((t) => ({
        label: t.date.slice(5),
        points: t.points,
        pointsRolling: t.pointsRolling,
        rebounds: t.rebounds,
        reboundsRolling: t.reboundsRolling,
        assists: t.assists,
        assistsRolling: t.assistsRolling,
        fgPct: t.fgPctRolling,
        fg3Pct: t.fg3PctRolling,
        plusMinus: t.plusMinus,
        plusMinusRolling: t.plusMinusRolling,
      })),
    [trends],
  );

  const columns: Column<PlayerSeasonStats>[] = [
    {
      key: "name",
      header: "Player",
      sortValue: (r) => r.name,
      render: (r) => (
        <button
          type="button"
          onClick={() => setSelectedId(r.playerId)}
          className={`flex items-center gap-2.5 font-medium hover:underline ${
            r.playerId === selectedId ? "text-nba-gold" : "text-foreground"
          }`}
        >
          <PlayerAvatar playerId={r.playerId} name={r.name} size={30} />
          <span className="text-left">
            {r.jerseyNumber !== undefined ? (
              <span className="text-xs text-muted">#{r.jerseyNumber} </span>
            ) : null}
            {r.name}
          </span>
        </button>
      ),
    },
    {
      key: "gp",
      header: "GP",
      align: "right",
      sortNumeric: (r) => r.gamesPlayed,
      render: (r) => r.gamesPlayed,
    },
    {
      key: "ppg",
      header: "PPG",
      align: "right",
      sortNumeric: (r) => r.ppg,
      render: (r) => r.ppg.toFixed(1),
    },
    {
      key: "rpg",
      header: "RPG",
      align: "right",
      sortNumeric: (r) => r.rpg,
      render: (r) => r.rpg.toFixed(1),
    },
    {
      key: "apg",
      header: "APG",
      align: "right",
      sortNumeric: (r) => r.apg,
      render: (r) => r.apg.toFixed(1),
    },
    {
      key: "fgPct",
      header: "FG%",
      align: "right",
      sortNumeric: (r) => r.fgPct ?? -1,
      render: (r) => formatPct(r.fgPct),
    },
    {
      key: "fg3Pct",
      header: "3P%",
      align: "right",
      sortNumeric: (r) => r.fg3Pct ?? -1,
      render: (r) => formatPct(r.fg3Pct),
    },
    {
      key: "tsPct",
      header: "TS%",
      align: "right",
      sortNumeric: (r) => r.tsPct ?? -1,
      render: (r) => formatPct(r.tsPct),
    },
  ];

  return (
    <div className="space-y-10">
      <header>
        <h1 className="text-2xl font-black tracking-tight text-foreground sm:text-3xl">
          Player Analytics
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-muted">
          Season-long and game-by-game performance for every Lakers player, with shooting
          efficiency and plus/minus.
        </p>
      </header>

      {/* Player selector */}
      <section aria-label="Select a player">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {seasonStats.map((s) => (
              <button
                key={s.playerId}
                type="button"
                onClick={() => setSelectedId(s.playerId)}
                aria-pressed={s.playerId === selectedId}
                className={`inline-flex items-center gap-2 rounded-full border py-1 pl-1 pr-3 text-xs font-medium transition-colors ${
                  s.playerId === selectedId
                    ? "border-nba-gold/50 bg-nba-gold/15 text-nba-gold"
                    : "border-line bg-surface text-muted hover:border-line-strong hover:text-foreground"
                }`}
              >
                <PlayerAvatar playerId={s.playerId} name={s.name} size={22} />
                {s.jerseyNumber !== undefined ? (
                  <span className="opacity-70">#{s.jerseyNumber}</span>
                ) : null}
                {surname(s.name)}
              </button>
            ))}
          </div>
          <label className="flex items-center gap-2 text-xs text-muted">
            Rolling window
            <select
              value={window}
              onChange={(e) => setWindow(Number(e.target.value))}
              className="rounded-md border border-line bg-surface px-2 py-1.5 text-sm text-foreground focus:border-nba-gold focus:outline-none"
            >
              {[3, 5, 10].map((w) => (
                <option key={w} value={w}>
                  {w} games
                </option>
              ))}
            </select>
          </label>
        </div>
      </section>

      {/* Summary card */}
      {selected ? (
        <section aria-label={`${selected.name} summary`}>
          <Card className="overflow-hidden">
            <div className="flex flex-wrap items-center gap-4 border-b border-line bg-gradient-to-r from-nba-purple-dark/40 to-transparent px-5 py-4">
              <PlayerAvatar playerId={selected.playerId} name={selected.name} size={64} rounded="md" />
              <div className="min-w-0 flex-1">
                <h2 className="text-xl font-bold tracking-tight text-foreground">
                  {selected.name}
                </h2>
                <div className="mt-1 flex flex-wrap items-center gap-2">
                  {selected.jerseyNumber !== undefined ? (
                    <Badge tone="gold">#{selected.jerseyNumber}</Badge>
                  ) : null}
                  {selected.position ? <Badge tone="purple">{selected.position}</Badge> : null}
                  <span className="text-xs text-muted">
                    {selected.gamesPlayed} GP · {selected.gamesStarted} starts
                  </span>
                </div>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-px bg-line sm:grid-cols-4 lg:grid-cols-6">
              <SummaryCell label="PPG" value={selected.ppg.toFixed(1)} />
              <SummaryCell label="RPG" value={selected.rpg.toFixed(1)} />
              <SummaryCell label="APG" value={selected.apg.toFixed(1)} />
              <SummaryCell label="MPG" value={selected.mpg.toFixed(1)} />
              <SummaryCell label="SPG" value={selected.spg.toFixed(1)} />
              <SummaryCell label="BPG" value={selected.bpg.toFixed(1)} />
              <SummaryCell label="FG%" value={formatPct(selected.fgPct)} />
              <SummaryCell label="3P%" value={formatPct(selected.fg3Pct)} />
              <SummaryCell label="FT%" value={formatPct(selected.ftPct)} />
              <SummaryCell label="eFG%" value={formatPct(selected.efgPct)} />
              <SummaryCell label="TS%" value={formatPct(selected.tsPct)} />
              <SummaryCell label="+/- per game" value={formatPlusMinus(selected.plusMinusPerGame)} />
            </div>
          </Card>
        </section>
      ) : null}

      {/* Trends */}
      {trends.length > 0 ? (
        <section aria-label="Player trends">
          <SectionHeading
            title="Performance Trends"
            description={`Game-by-game with a ${window}-game rolling average.`}
          />
          <div className="mt-4 grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader title="Scoring" subtitle="Points per game" />
              <div className="px-2 py-4">
                <TrendComposed data={trendData} barKey="points" lineKey="pointsRolling" color={CHART_COLORS.gold} label="Points" />
              </div>
            </Card>
            <Card>
              <CardHeader title="Rebounding" subtitle="Rebounds per game" />
              <div className="px-2 py-4">
                <TrendComposed data={trendData} barKey="rebounds" lineKey="reboundsRolling" color={CHART_COLORS.purple} label="Rebounds" />
              </div>
            </Card>
            <Card>
              <CardHeader title="Playmaking" subtitle="Assists per game" />
              <div className="px-2 py-4">
                <TrendComposed data={trendData} barKey="assists" lineKey="assistsRolling" color={CHART_COLORS.cyan} label="Assists" />
              </div>
            </Card>
            <Card>
              <CardHeader title="Shooting efficiency" subtitle={`${window}-game rolling percentages`} />
              <div className="px-2 py-4 sm:px-4">
                <ResponsiveContainer width="100%" height={260}>
                  <LineChart data={trendData} margin={{ top: 8, right: 16, left: -16, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="label" tickLine={false} axisLine={false} minTickGap={32} />
                    <YAxis domain={[0, 100]} tickLine={false} axisLine={false} />
                    <Tooltip content={<ChartTooltip />} cursor={{ stroke: CHART_COLORS.muted, strokeDasharray: "3 3" }} />
                    <Legend />
                    <Line type="monotone" dataKey="fgPct" name="FG%" stroke={CHART_COLORS.gold} strokeWidth={2} dot={false} />
                    <Line type="monotone" dataKey="fg3Pct" name="3P%" stroke={CHART_COLORS.purple} strokeWidth={2} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </Card>
            <Card className="lg:col-span-2">
              <CardHeader title="Plus / minus" subtitle="Net point differential while on the court" />
              <div className="px-2 py-4 sm:px-4">
                <ResponsiveContainer width="100%" height={240}>
                  <ComposedChart data={trendData} margin={{ top: 8, right: 16, left: -16, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="label" tickLine={false} axisLine={false} minTickGap={32} />
                    <YAxis tickLine={false} axisLine={false} />
                    <Tooltip content={<ChartTooltip />} cursor={{ fill: "rgba(85,37,131,0.08)" }} />
                    <ReferenceLine y={0} stroke={CHART_COLORS.muted} />
                    <Legend />
                    <Bar dataKey="plusMinus" name="+/-" radius={[2, 2, 0, 0]}>
                      {trendData.map((t, i) => (
                        <Cell key={i} fill={(t.plusMinus ?? 0) >= 0 ? CHART_COLORS.win : CHART_COLORS.loss} />
                      ))}
                    </Bar>
                    <Line type="monotone" dataKey="plusMinusRolling" name={`${window}G avg`} stroke={CHART_COLORS.goldLight} strokeWidth={2.5} dot={false} />
                  </ComposedChart>
                </ResponsiveContainer>
              </div>
            </Card>
          </div>
        </section>
      ) : (
        <EmptyState title="No game data" description="This player has no recorded games." />
      )}

      {/* Comparison */}
      <section aria-label="Player comparison">
        <SectionHeading title="Compare Players" description="Select a second player to compare." />
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <select
            value={compareId ?? ""}
            onChange={(e) => setCompareId(e.target.value ? Number(e.target.value) : null)}
            className="rounded-md border border-line bg-surface px-3 py-2 text-sm text-foreground focus:border-nba-gold focus:outline-none"
          >
            <option value="">— Compare with another player —</option>
            {seasonStats
              .filter((s) => s.playerId !== selectedId)
              .map((s) => (
                <option key={s.playerId} value={s.playerId}>
                  {s.name}
                </option>
              ))}
          </select>
        </div>
        {compare && selected ? (
          <Card className="mt-4">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-sm">
                <thead>
                  <tr className="border-b border-line text-xs uppercase tracking-wide text-muted">
                    <th scope="col" className="px-4 py-2.5 text-left font-semibold">
                      Stat
                    </th>
                    <th scope="col" className="px-4 py-2.5 text-right font-semibold">
                      <span className="inline-flex items-center justify-end gap-2">
                        <PlayerAvatar playerId={selected.playerId} name={selected.name} size={26} />
                        {selected.name}
                      </span>
                    </th>
                    <th scope="col" className="px-4 py-2.5 text-right font-semibold">
                      <span className="inline-flex items-center justify-end gap-2">
                        <PlayerAvatar playerId={compare.playerId} name={compare.name} size={26} />
                        {compare.name}
                      </span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {comparisonRows(selected, compare).map((row) => (
                    <tr key={row.label} className="border-b border-line/60 last:border-0">
                      <td className="px-4 py-2.5 text-muted">{row.label}</td>
                      <td className="px-4 py-2.5 text-right font-medium tabular-nums text-foreground">
                        {row.a}
                      </td>
                      <td className="px-4 py-2.5 text-right font-medium tabular-nums text-foreground">
                        {row.b}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        ) : null}
      </section>

      {/* Full table */}
      <section aria-label="Season player stats">
        <SectionHeading
          title="Season Statistics"
          description="All players who appeared in at least one game. Click a name to view trends."
        />
        <Card className="mt-4">
          <DataTable
            data={seasonStats}
            columns={columns}
            rowKey={(r) => r.playerId}
            initialSortKey="ppg"
            initialSortDirection="desc"
          />
        </Card>
      </section>
    </div>
  );
}

function SummaryCell({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-surface px-4 py-3">
      <p className="text-[11px] font-medium uppercase tracking-wide text-muted">{label}</p>
      <p className="mt-0.5 text-lg font-bold tabular-nums text-foreground">{value}</p>
    </div>
  );
}

function TrendComposed({
  data,
  barKey,
  lineKey,
  color,
  label,
}: {
  data: TrendDatum[];
  barKey: "points" | "rebounds" | "assists";
  lineKey: "pointsRolling" | "reboundsRolling" | "assistsRolling";
  color: string;
  label: string;
}) {
  return (
    <ResponsiveContainer width="100%" height={260}>
      <ComposedChart data={data} margin={{ top: 8, right: 16, left: -16, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" vertical={false} />
        <XAxis dataKey="label" tickLine={false} axisLine={false} minTickGap={32} />
        <YAxis tickLine={false} axisLine={false} allowDecimals={false} />
        <Tooltip content={<ChartTooltip />} cursor={{ fill: "rgba(85,37,131,0.08)" }} />
        <Legend />
        <Bar dataKey={barKey} name={label} fill={color} radius={[2, 2, 0, 0]} opacity={0.85} />
        <Line type="monotone" dataKey={lineKey} name="5G avg" stroke="#ffffff" strokeWidth={2.5} dot={false} />
      </ComposedChart>
    </ResponsiveContainer>
  );
}

function comparisonRows(a: PlayerSeasonStats, b: PlayerSeasonStats) {
  return [
    { label: "Games played", a: String(a.gamesPlayed), b: String(b.gamesPlayed) },
    { label: "Minutes per game", a: a.mpg.toFixed(1), b: b.mpg.toFixed(1) },
    { label: "Points per game", a: a.ppg.toFixed(1), b: b.ppg.toFixed(1) },
    { label: "Rebounds per game", a: a.rpg.toFixed(1), b: b.rpg.toFixed(1) },
    { label: "Assists per game", a: a.apg.toFixed(1), b: b.apg.toFixed(1) },
    { label: "Steals per game", a: a.spg.toFixed(1), b: b.spg.toFixed(1) },
    { label: "Blocks per game", a: a.bpg.toFixed(1), b: b.bpg.toFixed(1) },
    { label: "FG%", a: formatPct(a.fgPct), b: formatPct(b.fgPct) },
    { label: "3P%", a: formatPct(a.fg3Pct), b: formatPct(b.fg3Pct) },
    { label: "FT%", a: formatPct(a.ftPct), b: formatPct(b.ftPct) },
    { label: "eFG%", a: formatPct(a.efgPct), b: formatPct(b.efgPct) },
    { label: "TS%", a: formatPct(a.tsPct), b: formatPct(b.tsPct) },
    { label: "+/- per game", a: formatPlusMinus(a.plusMinusPerGame), b: formatPlusMinus(b.plusMinusPerGame) },
  ];
}
