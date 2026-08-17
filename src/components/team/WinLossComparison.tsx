import type { MetricComparison } from "../../types/analytics";
import { formatNumber, formatPct, formatPlusMinus } from "../../utils/format";

function valueText(metric: MetricComparison, value: number): string {
  return metric.unit === "pct" ? formatPct(value) : formatNumber(value, 1);
}

export function WinLossComparison({ metrics }: { metrics: MetricComparison[] }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-sm">
        <thead>
          <tr className="border-b border-line text-xs uppercase tracking-wide text-muted">
            <th scope="col" className="px-4 py-2.5 text-left font-semibold">
              Metric
            </th>
            <th scope="col" className="px-4 py-2.5 text-right font-semibold">
              In wins
            </th>
            <th scope="col" className="px-4 py-2.5 text-right font-semibold">
              In losses
            </th>
            <th scope="col" className="hidden px-4 py-2.5 sm:table-cell">
              Comparison
            </th>
            <th scope="col" className="px-4 py-2.5 text-right font-semibold">
              &Delta;
            </th>
          </tr>
        </thead>
        <tbody>
          {metrics.map((metric) => {
            const max = Math.max(metric.winAverage, metric.lossAverage, 0.0001);
            const winWidth = (metric.winAverage / max) * 100;
            const lossWidth = (metric.lossAverage / max) * 100;
            const favorable =
              metric.higherIsBetter ? metric.difference > 0 : metric.difference < 0;

            return (
              <tr
                key={metric.key}
                className="border-b border-line/60 last:border-0 hover:bg-surface-2/50"
              >
                <td className="px-4 py-2.5 font-medium text-foreground">{metric.label}</td>
                <td className="px-4 py-2.5 text-right tabular-nums text-foreground">
                  {valueText(metric, metric.winAverage)}
                </td>
                <td className="px-4 py-2.5 text-right tabular-nums text-foreground">
                  {valueText(metric, metric.lossAverage)}
                </td>
                <td className="hidden px-4 py-2.5 sm:table-cell">
                  <div className="flex items-center gap-1" aria-hidden="true">
                    <span
                      className="flex h-2.5 justify-end rounded-l-sm bg-nba-gold/80"
                      style={{ width: `${winWidth}%`, maxWidth: "45%" }}
                    />
                    <span
                      className="h-2.5 rounded-r-sm bg-loss/70"
                      style={{ width: `${lossWidth}%`, maxWidth: "45%" }}
                    />
                  </div>
                </td>
                <td
                  className={`px-4 py-2.5 text-right font-semibold tabular-nums ${
                    metric.difference === 0
                      ? "text-muted"
                      : favorable
                        ? "text-win"
                        : "text-loss"
                  }`}
                >
                  {formatPlusMinus(metric.difference)}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
