interface TooltipEntry {
  name?: string | number;
  value?: string | number;
  color?: string;
  dataKey?: string | number;
}

interface ChartTooltipProps {
  active?: boolean;
  label?: string | number;
  payload?: TooltipEntry[];
  labelFormatter?: (label: string | number) => string;
  valueFormatter?: (value: string | number, name: string) => string;
}

export function ChartTooltip({
  active,
  label,
  payload,
  labelFormatter,
  valueFormatter,
}: ChartTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;

  return (
    <div className="rounded-lg border border-line-strong bg-ink/95 px-3 py-2 text-xs shadow-lg">
      {label !== undefined ? (
        <p className="mb-1.5 font-semibold text-foreground">
          {labelFormatter ? labelFormatter(label) : label}
        </p>
      ) : null}
      <div className="space-y-1">
        {payload.map((entry, index) => (
          <div key={index} className="flex items-center gap-2">
            <span
              className="h-2 w-2 shrink-0 rounded-full"
              style={{ backgroundColor: entry.color ?? "#9b9ba8" }}
              aria-hidden="true"
            />
            <span className="text-muted">{entry.name}</span>
            <span className="ml-auto pl-3 font-medium tabular-nums text-foreground">
              {valueFormatter ? valueFormatter(entry.value ?? "", String(entry.name)) : entry.value}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
