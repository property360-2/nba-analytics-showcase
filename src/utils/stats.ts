export function round(value: number, decimals = 1): number {
  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor;
}

export function sum(values: number[]): number {
  return values.reduce((acc, v) => acc + v, 0);
}

export function mean(values: number[]): number | null {
  if (values.length === 0) return null;
  return sum(values) / values.length;
}

/** Percentage (0-100) from made/attempted. Returns null when attempted <= 0. */
export function pct(made: number, attempted: number): number | null {
  if (attempted <= 0) return null;
  return round((made / attempted) * 100, 1);
}

export function ratio(made: number, attempted: number): number | null {
  if (attempted <= 0) return null;
  return made / attempted;
}

/** eFG% = (FGM + 0.5 * 3PM) / FGA, as 0-100 percentage. */
export function effectiveFgPct(fgm: number, fg3m: number, fga: number): number | null {
  if (fga <= 0) return null;
  return round(((fgm + 0.5 * fg3m) / fga) * 100, 1);
}

/** TS% = PTS / (2 * (FGA + 0.44 * FTA)), as 0-100 percentage. */
export function trueShootingPct(points: number, fga: number, fta: number): number | null {
  const denom = 2 * (fga + 0.44 * fta);
  if (denom <= 0) return null;
  return round((points / denom) * 100, 1);
}

/** Pearson correlation coefficient, or null when undefined. */
export function pearsonCorrelation(xs: number[], ys: number[]): number | null {
  const n = Math.min(xs.length, ys.length);
  if (n < 2) return null;

  const pairs: Array<[number, number]> = [];
  for (let i = 0; i < n; i++) {
    const x = xs[i];
    const y = ys[i];
    if (x === undefined || y === undefined || !Number.isFinite(x) || !Number.isFinite(y)) {
      continue;
    }
    pairs.push([x, y]);
  }
  if (pairs.length < 2) return null;

  let sumX = 0;
  let sumY = 0;
  for (const [x, y] of pairs) {
    sumX += x;
    sumY += y;
  }
  const mx = sumX / pairs.length;
  const my = sumY / pairs.length;

  let numerator = 0;
  let dx2 = 0;
  let dy2 = 0;
  for (const [x, y] of pairs) {
    numerator += (x - mx) * (y - my);
    dx2 += (x - mx) ** 2;
    dy2 += (y - my) ** 2;
  }

  if (dx2 === 0 || dy2 === 0) return null;
  return round(numerator / Math.sqrt(dx2 * dy2), 3);
}

/** Rolling mean of the last `window` values (trailing, includes current). */
export function rollingMean(values: Array<number | null>, window: number): Array<number | null> {
  return values.map((_, index) => {
    const start = Math.max(0, index - window + 1);
    const slice = values.slice(start, index + 1).filter((v): v is number => v !== null);
    if (slice.length === 0) return null;
    return round(sum(slice) / slice.length, 1);
  });
}

/** Weighted rolling percentage over the last `window` games. */
export function rollingWeightedPct(
  made: number[],
  attempted: number[],
  window: number,
): Array<number | null> {
  return made.map((_, index) => {
    const start = Math.max(0, index - window + 1);
    let m = 0;
    let a = 0;
    for (let i = start; i <= index; i++) {
      m += made[i] ?? 0;
      a += attempted[i] ?? 0;
    }
    if (a <= 0) return null;
    return round((m / a) * 100, 1);
  });
}
