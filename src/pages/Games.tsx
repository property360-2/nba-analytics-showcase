import { useMemo, useState } from "react";
import { MapPin, Search } from "lucide-react";
import { SORTED_GAMES } from "../data";
import {
  getOpponentList,
  getOpponentStats,
  getSeasonMonths,
} from "../analytics/gameAnalytics";
import { getHomeAwayStats } from "../analytics/teamAnalytics";
import { SectionHeading } from "../components/ui/SectionHeading";
import { Card, CardHeader } from "../components/ui/Card";
import { Badge } from "../components/ui/Badge";
import { StatTile } from "../components/ui/StatTile";
import { EmptyState } from "../components/ui/EmptyState";
import { DataTable, type Column } from "../components/tables/DataTable";
import type { Game } from "../types/data";
import type { OpponentSeasonStats } from "../types/analytics";
import { formatDate, formatPct, formatPlusMinus, formatShortDate } from "../utils/format";

type ResultFilter = "ALL" | "W" | "L";
type LocationFilter = "ALL" | "HOME" | "AWAY";

export function Games() {
  const opponents = useMemo(() => getOpponentList(SORTED_GAMES), []);
  const months = useMemo(() => getSeasonMonths(SORTED_GAMES), []);
  const opponentStats = useMemo(() => getOpponentStats(SORTED_GAMES), []);
  const homeAway = useMemo(() => getHomeAwayStats(SORTED_GAMES), []);

  const [search, setSearch] = useState("");
  const [result, setResult] = useState<ResultFilter>("ALL");
  const [location, setLocation] = useState<LocationFilter>("ALL");
  const [opponent, setOpponent] = useState<string>("ALL");
  const [month, setMonth] = useState<string>("ALL");
  const [selectedId, setSelectedId] = useState<string>(SORTED_GAMES[0]?.id ?? "");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return SORTED_GAMES.filter((g) => {
      if (result !== "ALL" && g.result !== result) return false;
      if (location !== "ALL" && g.location !== location) return false;
      if (opponent !== "ALL" && g.opponentAbbreviation !== opponent) return false;
      if (month !== "ALL" && g.date.slice(0, 7) !== month) return false;
      if (q && !`${g.opponent} ${g.opponentAbbreviation}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [search, result, location, opponent, month]);

  const selected = SORTED_GAMES.find((g) => g.id === selectedId);

  const gameColumns: Column<Game>[] = [
    {
      key: "date",
      header: "Date",
      sortValue: (g) => g.date,
      render: (g) => (
        <span className="whitespace-nowrap">{formatShortDate(g.date)}</span>
      ),
    },
    {
      key: "opponent",
      header: "Opponent",
      sortValue: (g) => g.opponent,
      render: (g) => (
        <span className="flex items-center gap-2">
          <span className="text-xs font-semibold text-muted">{g.opponentAbbreviation}</span>
          <span>{g.opponent}</span>
        </span>
      ),
    },
    {
      key: "location",
      header: "H/A",
      align: "center",
      sortValue: (g) => g.location,
      render: (g) =>
        g.location === "HOME" ? (
          <Badge tone="home">
            <MapPin className="h-3 w-3" aria-hidden="true" /> Home
          </Badge>
        ) : (
          <Badge tone="away">
            <MapPin className="h-3 w-3" aria-hidden="true" /> Away
          </Badge>
        ),
    },
    {
      key: "result",
      header: "Result",
      align: "center",
      sortValue: (g) => g.result,
      render: (g) => <Badge tone={g.result === "W" ? "win" : "loss"}>{g.result}</Badge>,
    },
    {
      key: "score",
      header: "Score",
      align: "right",
      sortNumeric: (g) => g.lakersScore,
      render: (g) => (
        <span className="whitespace-nowrap">
          <span className="text-foreground">{g.lakersScore}</span>
          <span className="text-muted">–{g.opponentScore}</span>
        </span>
      ),
    },
    {
      key: "margin",
      header: "Margin",
      align: "right",
      sortNumeric: (g) => g.pointDifferential,
      render: (g) => (
        <span
          className={
            g.pointDifferential >= 0 ? "text-win" : "text-loss"
          }
        >
          {formatPlusMinus(g.pointDifferential, 0)}
        </span>
      ),
    },
  ];

  const opponentColumns: Column<OpponentSeasonStats>[] = [
    {
      key: "opponent",
      header: "Opponent",
      sortValue: (o) => o.opponent,
      render: (o) => (
        <span className="flex items-center gap-2">
          <span className="text-xs font-semibold text-muted">{o.abbreviation}</span>
          <span>{o.opponent}</span>
        </span>
      ),
    },
    { key: "gp", header: "GP", align: "right", sortNumeric: (o) => o.gamesPlayed, render: (o) => o.gamesPlayed },
    { key: "w", header: "W", align: "right", sortNumeric: (o) => o.wins, render: (o) => o.wins },
    { key: "l", header: "L", align: "right", sortNumeric: (o) => o.losses, render: (o) => o.losses },
    {
      key: "winPct",
      header: "Win %",
      align: "right",
      sortNumeric: (o) => o.winPercentage,
      render: (o) => formatPct(o.winPercentage),
    },
    {
      key: "margin",
      header: "Avg margin",
      align: "right",
      sortNumeric: (o) => o.avgPointDifferential,
      render: (o) => formatPlusMinus(o.avgPointDifferential),
    },
  ];

  return (
    <div className="space-y-10">
      <header>
        <h1 className="text-2xl font-black tracking-tight text-foreground sm:text-3xl">
          Games &amp; Opponents
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-muted">
          Browse every game of the season, inspect head-to-head box scores, and see how the
          Lakers fared against each opponent.
        </p>
      </header>

      {/* Filters */}
      <Card className="p-4">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <label className="relative lg:col-span-2">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
              aria-hidden="true"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search opponent…"
              className="w-full rounded-md border border-line bg-surface-2 py-2 pl-9 pr-3 text-sm text-foreground placeholder:text-dim focus:border-nba-gold focus:outline-none"
            />
          </label>
          <FilterSelect
            label="Result"
            value={result}
            onChange={(v) => setResult(v as ResultFilter)}
            options={[
              { value: "ALL", label: "All results" },
              { value: "W", label: "Wins" },
              { value: "L", label: "Losses" },
            ]}
          />
          <FilterSelect
            label="Venue"
            value={location}
            onChange={(v) => setLocation(v as LocationFilter)}
            options={[
              { value: "ALL", label: "Home & away" },
              { value: "HOME", label: "Home" },
              { value: "AWAY", label: "Away" },
            ]}
          />
          <FilterSelect
            label="Opponent"
            value={opponent}
            onChange={setOpponent}
            options={[
              { value: "ALL", label: "All opponents" },
              ...opponents.map((o) => ({ value: o.abbreviation, label: o.name })),
            ]}
          />
          <FilterSelect
            label="Month"
            value={month}
            onChange={setMonth}
            options={[
              { value: "ALL", label: "All months" },
              ...months.map((m) => ({ value: m.key, label: m.label })),
            ]}
          />
        </div>
      </Card>

      {/* Game list + detail */}
      <section aria-label="Games">
        <div className="grid gap-6 lg:grid-cols-3">
          <Card className="lg:col-span-2">
            <CardHeader
              title="Game log"
              subtitle={`${filtered.length} of ${SORTED_GAMES.length} games`}
            />
            <DataTable
              data={filtered}
              columns={gameColumns}
              rowKey={(g) => g.id}
              initialSortKey="date"
              initialSortDirection="asc"
              emptyMessage="No games match the current filters."
              onRowClick={(g) => setSelectedId(g.id)}
              rowClassName={(g) => (g.id === selectedId ? "bg-nba-purple/10" : "")}
            />
          </Card>

          <div className="space-y-6">
            {selected ? (
              <GameDetail game={selected} />
            ) : (
              <EmptyState
                title="Select a game"
                description="Choose a game from the log to view its box-score comparison."
              />
            )}
            <div className="grid grid-cols-2 gap-3">
              <StatTile
                label="Home"
                value={`${homeAway.home.wins}–${homeAway.home.losses}`}
                sub={`${formatPct(homeAway.home.winPercentage)} win rate`}
              />
              <StatTile
                label="Away"
                value={`${homeAway.away.wins}–${homeAway.away.losses}`}
                sub={`${formatPct(homeAway.away.winPercentage)} win rate`}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Opponents */}
      <section aria-label="Opponents">
        <SectionHeading
          title="Opponent Performance"
          description="Head-to-head record and average margin against every opponent. Small samples should be interpreted cautiously."
        />
        <Card className="mt-4">
          <DataTable
            data={opponentStats}
            columns={opponentColumns}
            rowKey={(o) => o.abbreviation}
            initialSortKey="winPct"
            initialSortDirection="desc"
          />
        </Card>
      </section>
    </div>
  );
}

function FilterSelect({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: Array<{ value: string; label: string }>;
}) {
  return (
    <label className="flex flex-col gap-1">
      <span className="text-[11px] font-medium uppercase tracking-wide text-muted">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="rounded-md border border-line bg-surface-2 px-2 py-2 text-sm text-foreground focus:border-nba-gold focus:outline-none"
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  );
}

function GameDetail({ game }: { game: Game }) {
  const l = game.lakersStats;
  const o = game.opponentStats;
  const pct = (made: number, att: number) => (att > 0 ? (made / att) * 100 : 0);

  const rows = [
    { label: "FG%", lakers: pct(l.fgm, l.fga), opp: pct(o.fgm, o.fga), unit: "pct" },
    { label: "3P%", lakers: pct(l.fg3m, l.fg3a), opp: pct(o.fg3m, o.fg3a), unit: "pct" },
    { label: "FT%", lakers: pct(l.ftm, l.fta), opp: pct(o.ftm, o.fta), unit: "pct" },
    { label: "Rebounds", lakers: l.rebounds, opp: o.rebounds, unit: "n" },
    { label: "Assists", lakers: l.assists, opp: o.assists, unit: "n" },
    { label: "Steals", lakers: l.steals, opp: o.steals, unit: "n" },
    { label: "Blocks", lakers: l.blocks, opp: o.blocks, unit: "n" },
    { label: "Turnovers", lakers: l.turnovers, opp: o.turnovers, unit: "n" },
  ];

  return (
    <Card className="overflow-hidden">
      <div className="border-b border-line bg-gradient-to-r from-nba-purple-dark/40 to-transparent px-5 py-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs text-muted">
              {formatDate(game.date)} · {game.location === "HOME" ? "Crypto.com Arena" : game.opponent}
            </p>
            <h2 className="mt-1 text-lg font-bold text-foreground">
              Lakers vs {game.opponent}
            </h2>
          </div>
          <Badge tone={game.result === "W" ? "win" : "loss"}>{game.result}</Badge>
        </div>
        <div className="mt-3 flex items-end justify-between">
          <div>
            <p className="text-xs uppercase tracking-wide text-muted">Lakers</p>
            <p className="text-3xl font-black tabular-nums text-nba-gold">{game.lakersScore}</p>
          </div>
          <p className="pb-1 text-sm font-semibold text-muted">vs</p>
          <div className="text-right">
            <p className="text-xs uppercase tracking-wide text-muted">{game.opponentAbbreviation}</p>
            <p className="text-3xl font-black tabular-nums text-foreground">{game.opponentScore}</p>
          </div>
        </div>
      </div>
      <div className="px-5 py-4">
        <table className="w-full text-sm">
          <tbody>
            {rows.map((row) => {
              const max = Math.max(row.lakers, row.opp, 0.0001);
              return (
                <tr key={row.label} className="border-b border-line/50 last:border-0">
                  <td className="py-2 pr-2 font-medium text-foreground">{row.label}</td>
                  <td className="py-2 text-right tabular-nums text-muted">
                    {row.unit === "pct" ? `${row.lakers.toFixed(1)}%` : Math.round(row.lakers)}
                  </td>
                  <td className="px-3 py-2">
                    <div className="flex items-center gap-0.5" aria-hidden="true">
                      <span
                        className="flex h-1.5 justify-end rounded-l-sm bg-nba-gold"
                        style={{ width: `${(row.lakers / max) * 100}%`, maxWidth: "50%" }}
                      />
                      <span
                        className="h-1.5 rounded-r-sm bg-slate-600"
                        style={{ width: `${(row.opp / max) * 100}%`, maxWidth: "50%" }}
                      />
                    </div>
                  </td>
                  <td className="py-2 text-right tabular-nums text-muted">
                    {row.unit === "pct" ? `${row.opp.toFixed(1)}%` : Math.round(row.opp)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        <p className="mt-3 text-[11px] text-dim">
          Gold = Lakers · Gray = {game.opponentAbbreviation}
        </p>
      </div>
    </Card>
  );
}
