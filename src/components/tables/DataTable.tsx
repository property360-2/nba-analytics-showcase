import { useMemo, useState } from "react";
import type { ReactNode } from "react";
import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";

export type SortDirection = "asc" | "desc";

export interface Column<T> {
  key: string;
  header: string;
  align?: "left" | "right" | "center";
  /** Render content; defaults to sortValue. */
  render?: (row: T) => ReactNode;
  /** Value used for sorting. */
  sortValue?: (row: T) => string | number;
  /** Provide a numeric value if custom numeric sorting is needed. */
  sortNumeric?: (row: T) => number;
  className?: string;
}

interface DataTableProps<T> {
  data: T[];
  columns: Column<T>[];
  rowKey: (row: T) => string | number;
  initialSortKey?: string;
  initialSortDirection?: SortDirection;
  emptyMessage?: string;
  onRowClick?: (row: T) => void;
  rowClassName?: (row: T) => string;
}

const ALIGN = {
  left: "text-left",
  right: "text-right",
  center: "text-center",
} as const;

export function DataTable<T>({
  data,
  columns,
  rowKey,
  initialSortKey,
  initialSortDirection = "desc",
  emptyMessage = "No data available.",
  onRowClick,
  rowClassName,
}: DataTableProps<T>) {
  const [sortKey, setSortKey] = useState<string | null>(initialSortKey ?? null);
  const [direction, setDirection] = useState<SortDirection>(initialSortDirection);

  const sorted = useMemo(() => {
    if (!sortKey) return data;
    const column = columns.find((c) => c.key === sortKey);
    if (!column) return data;

    const sorted = [...data];
    sorted.sort((a, b) => {
      let cmp = 0;
      if (column.sortNumeric) {
        cmp = column.sortNumeric(a) - column.sortNumeric(b);
      } else if (column.sortValue) {
        const av = column.sortValue(a);
        const bv = column.sortValue(b);
        if (typeof av === "number" && typeof bv === "number") {
          cmp = av - bv;
        } else {
          cmp = String(av).localeCompare(String(bv));
        }
      }
      return direction === "asc" ? cmp : -cmp;
    });
    return sorted;
  }, [data, columns, sortKey, direction]);

  function handleSort(column: Column<T>) {
    if (!column.sortValue && !column.sortNumeric) return;
    if (sortKey === column.key) {
      setDirection((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(column.key);
      setDirection(column.sortNumeric ? "desc" : "asc");
    }
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-sm">
        <thead>
          <tr className="border-b border-line">
            {columns.map((column) => {
              const sortable = Boolean(column.sortValue || column.sortNumeric);
              const isActive = sortKey === column.key;
              return (
                <th
                  key={column.key}
                  scope="col"
                  className={`px-4 py-2.5 text-xs font-semibold uppercase tracking-wide text-muted ${ALIGN[column.align ?? "left"]} ${column.className ?? ""}`}
                >
                  {sortable ? (
                    <button
                      type="button"
                      onClick={() => handleSort(column)}
                      className={`inline-flex items-center gap-1 uppercase tracking-wide transition-colors hover:text-foreground ${isActive ? "text-foreground" : ""}`}
                      aria-label={`Sort by ${column.header}`}
                    >
                      {column.header}
                      {isActive ? (
                        direction === "asc" ? (
                          <ArrowUp className="h-3.5 w-3.5" />
                        ) : (
                          <ArrowDown className="h-3.5 w-3.5" />
                        )
                      ) : (
                        <ArrowUpDown className="h-3.5 w-3.5 opacity-40" />
                      )}
                    </button>
                  ) : (
                    column.header
                  )}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {sorted.length === 0 ? (
            <tr>
              <td
                colSpan={columns.length}
                className="px-4 py-10 text-center text-muted"
              >
                {emptyMessage}
              </td>
            </tr>
          ) : (
            sorted.map((row) => (
              <tr
                key={rowKey(row)}
                onClick={onRowClick ? () => onRowClick(row) : undefined}
                className={`border-b border-line/60 transition-colors last:border-0 ${
                  onRowClick ? "cursor-pointer" : ""
                } hover:bg-surface-2/60 ${rowClassName ? rowClassName(row) : ""}`}
              >
                {columns.map((column) => (
                  <td
                    key={column.key}
                    className={`px-4 py-2.5 tabular-nums text-foreground ${ALIGN[column.align ?? "left"]} ${column.className ?? ""}`}
                  >
                    {column.render
                      ? column.render(row)
                      : (column.sortValue?.(row) ?? "")}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
