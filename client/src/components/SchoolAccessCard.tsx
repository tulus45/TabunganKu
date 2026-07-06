import { School, ChevronRight } from "lucide-react";
import { roleLabels, type Role } from "@/lib/mock-data";

export function SchoolAccessCard({
  sekolahNama,
  role,
  onSelect,
}: {
  sekolahNama: string;
  role: Role;
  onSelect: () => void;
}) {
  return (
    <button
      onClick={onSelect}
      className="flex w-full items-center gap-3 rounded-2xl border border-border bg-card p-4 text-left shadow-sm transition hover:border-primary hover:bg-primary-soft/30"
    >
      <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-primary-soft text-primary">
        <School className="h-6 w-6" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold">{sekolahNama}</p>
        <p className="text-xs text-muted-foreground">{roleLabels[role]}</p>
      </div>
      <ChevronRight className="h-5 w-5 shrink-0 text-muted-foreground" />
    </button>
  );
}
