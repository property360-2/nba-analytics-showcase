import { useState } from "react";

const HEADSHOT_BASE = "https://cdn.nba.com/headshots/nba/latest/260x190";

function initialsOf(name: string): string {
  const parts = name.split(" ").filter(Boolean);
  const first = parts[0]?.[0] ?? "";
  const last = parts.length > 1 ? (parts[parts.length - 1]?.[0] ?? "") : "";
  return (first + last).toUpperCase() || "?";
}

export function PlayerAvatar({
  playerId,
  name,
  size = 48,
  rounded = "full",
}: {
  playerId: number;
  name: string;
  size?: number;
  rounded?: "full" | "md";
}) {
  const [failed, setFailed] = useState(false);
  const radius = rounded === "full" ? "9999px" : "0.5rem";

  if (failed) {
    return (
      <span
        className="inline-flex shrink-0 items-center justify-center bg-gradient-to-br from-nba-purple to-nba-purple-dark font-bold text-nba-gold"
        style={{ width: size, height: size, borderRadius: radius, fontSize: size * 0.36 }}
        role="img"
        aria-label={name}
      >
        {initialsOf(name)}
      </span>
    );
  }

  return (
    <img
      src={`${HEADSHOT_BASE}/${playerId}.png`}
      alt={name}
      width={size}
      height={size}
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className="shrink-0 bg-surface-2 object-cover"
      style={{ width: size, height: size, borderRadius: radius }}
    />
  );
}
