import type { ReactNode } from "react";

export function KpiCard({
  label,
  value,
  sub,
  icon,
  accent = "gold",
}: {
  label: string;
  value: string;
  sub?: ReactNode;
  icon?: ReactNode;
  accent?: "gold" | "purple" | "default";
}) {
  const accentBar = {
    gold: "bg-nba-gold",
    purple: "bg-nba-purple-light",
    default: "bg-line-strong",
  }[accent];

  return (
    <div className="relative overflow-hidden rounded-xl border border-line bg-surface p-5">
      <div className={`absolute inset-y-0 left-0 w-1 ${accentBar}`} aria-hidden="true" />
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium uppercase tracking-wider text-muted">{label}</p>
          <p className="mt-2 text-2xl font-bold tabular-nums tracking-tight text-foreground">
            {value}
          </p>
          {sub ? <div className="mt-1 text-xs text-muted">{sub}</div> : null}
        </div>
        {icon ? (
          <div className="shrink-0 rounded-lg bg-surface-2 p-2 text-nba-gold">{icon}</div>
        ) : null}
      </div>
    </div>
  );
}
