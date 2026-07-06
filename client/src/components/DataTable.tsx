import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export type Column<T> = {
  key: string;
  header: string;
  render: (row: T) => ReactNode;
  className?: string;
  headerClassName?: string;
  cellClassName?: string;
};

export function DataTable<T extends { id: string | number }>({
  columns,
  data,
  empty = "Belum ada data",
  containerClassName,
  tableClassName,
  stickyHeader = false,
}: {
  columns: Column<T>[];
  data: T[];
  empty?: string;
  containerClassName?: string;
  tableClassName?: string;
  stickyHeader?: boolean;
}) {
  if (data.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-border bg-card/50 px-6 py-12 text-center text-sm text-muted-foreground">
        {empty}
      </div>
    );
  }

  return (
    <div className={cn("overflow-x-auto rounded-2xl border border-border bg-card shadow-sm", containerClassName)}>
      <table className={cn("w-full min-w-[640px] border-separate border-spacing-0 text-sm", tableClassName)}>
        <thead className="bg-muted/50 text-xs uppercase tracking-wide text-muted-foreground">
          <tr>
            {columns.map((column) => (
              <th
                key={column.key}
                className={cn(
                  "px-3 py-3 text-left font-medium leading-4 whitespace-normal",
                  stickyHeader && "sticky top-0 z-20 bg-card shadow-[inset_0_-1px_0_hsl(var(--border))]",
                  column.className,
                  column.headerClassName,
                )}
              >
                {column.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {data.map((row) => (
            <tr key={row.id} className="hover:bg-muted/30">
              {columns.map((column) => (
                <td key={column.key} className={cn("px-3 py-3 align-top leading-5", column.className, column.cellClassName)}>
                  {column.render(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
