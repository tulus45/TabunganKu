import { ArrowDownCircle, ArrowUpCircle, RefreshCw } from "lucide-react";

export function TransactionTypeBadge({ jenis }: { jenis: "setoran" | "penarikan" | "koreksi" }) {
  const map = {
    setoran: { label: "Setoran", cls: "bg-primary-soft text-primary", Icon: ArrowDownCircle },
    penarikan: { label: "Penarikan", cls: "bg-red-50 text-destructive", Icon: ArrowUpCircle },
    koreksi: { label: "Koreksi", cls: "bg-blue-50 text-info", Icon: RefreshCw },
  } as const;
  const { label, cls, Icon } = map[jenis];
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ${cls}`}>
      <Icon className="h-3 w-3" />
      {label}
    </span>
  );
}
