import type { ReactNode } from "react";

type BadgeTone = "win" | "loss" | "home" | "away" | "gold" | "purple" | "neutral";

const TONES: Record<BadgeTone, string> = {
  win: "bg-win/10 text-win border-win/30",
  loss: "bg-loss/10 text-loss border-loss/30",
  home: "bg-nba-gold/10 text-nba-gold border-nba-gold/30",
  away: "bg-nba-purple-light/15 text-nba-purple-light border-nba-purple-light/30",
  gold: "bg-nba-gold/15 text-nba-gold border-nba-gold/40",
  purple: "bg-nba-purple-light/20 text-nba-gold-light border-nba-purple-light/40",
  neutral: "bg-surface-3 text-muted border-line-strong",
};

export function Badge({
  tone = "neutral",
  children,
}: {
  tone?: BadgeTone;
  children: ReactNode;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${TONES[tone]}`}
    >
      {children}
    </span>
  );
}
