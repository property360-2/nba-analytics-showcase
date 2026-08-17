import type { Game } from "../../types/data";
import { formatMonth } from "../../utils/format";

export function WinLossStrip({ games }: { games: Game[] }) {
  const months = new Map<string, Game[]>();
  for (const g of games) {
    const key = g.date.slice(0, 7);
    const bucket = months.get(key) ?? [];
    bucket.push(g);
    months.set(key, bucket);
  }

  const entries = [...months.entries()];
  const totalWins = games.filter((g) => g.result === "W").length;
  const totalLosses = games.length - totalWins;

  return (
    <div>
      <div className="space-y-3">
        {entries.map(([monthKey, monthGames]) => (
          <div key={monthKey} className="flex items-center gap-3">
            <span className="w-14 shrink-0 text-right text-[11px] font-medium uppercase tracking-wide text-muted">
              {monthGames[0] ? formatMonth(monthGames[0].date) : monthKey}
            </span>
            <div className="flex flex-wrap gap-1">
              {monthGames.map((g, i) => (
                <span
                  key={g.id}
                  title={`${formatMonth(g.date)} · ${g.location === "HOME" ? "vs" : "@"} ${g.opponentAbbreviation} · ${g.lakersScore}–${g.opponentScore} (${g.result})`}
                  className={`h-4 w-4 rounded-[3px] ${
                    g.result === "W" ? "bg-win" : "bg-loss"
                  }`}
                  aria-label={`Game ${i + 1}: ${g.result === "W" ? "win" : "loss"} against ${g.opponent}`}
                />
              ))}
            </div>
          </div>
        ))}
      </div>
      <div className="mt-4 flex items-center gap-5 text-xs text-muted">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-[3px] bg-win" aria-hidden="true" />
          Win · {totalWins}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-[3px] bg-loss" aria-hidden="true" />
          Loss · {totalLosses}
        </span>
      </div>
    </div>
  );
}
