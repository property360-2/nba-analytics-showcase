import { useMemo } from "react";
import { Lightbulb } from "lucide-react";
import { GAMES, PLAYERS, PLAYER_GAME_STATS } from "../../data";
import { getKeyInsights } from "../../analytics/insights";
import { SectionHeading } from "../ui/SectionHeading";
import { Card } from "../ui/Card";
import type { Insight } from "../../types/analytics";

const MAGNITUDE: Record<Insight["magnitude"], { label: string; className: string }> = {
  strong: { label: "Strong", className: "bg-nba-gold/15 text-nba-gold border-nba-gold/40" },
  moderate: {
    label: "Moderate",
    className: "bg-nba-purple-light/20 text-nba-gold-light border-nba-purple-light/40",
  },
  mild: { label: "Context", className: "bg-surface-3 text-muted border-line-strong" },
};

export function InsightsSection() {
  const insights = useMemo(
    () => getKeyInsights(GAMES, PLAYERS, PLAYER_GAME_STATS),
    [],
  );

  return (
    <section aria-labelledby="key-insights">
      <SectionHeading
        title="Key Insights"
        description="Findings generated directly from the season data — no hardcoded conclusions."
      />
      <div className="mt-4 space-y-3">
        {insights.map((insight, index) => (
          <Card key={insight.id} className="p-5">
            <div className="flex items-start gap-4">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-nba-purple/20 text-nba-gold">
                <span className="text-sm font-bold">{index + 1}</span>
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-sm font-semibold text-foreground">{insight.title}</h3>
                  <span
                    className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${MAGNITUDE[insight.magnitude].className}`}
                  >
                    {MAGNITUDE[insight.magnitude].label}
                  </span>
                </div>
                <p className="mt-1.5 text-sm leading-relaxed text-muted">{insight.body}</p>
              </div>
            </div>
          </Card>
        ))}
      </div>
      <p className="mt-3 flex items-center gap-1.5 text-xs text-dim">
        <Lightbulb className="h-3.5 w-3.5" aria-hidden="true" />
        Insights reflect associations observed in the data, not causal claims.
      </p>
    </section>
  );
}
