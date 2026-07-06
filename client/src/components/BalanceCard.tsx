import { Wallet } from "lucide-react";
import { formatRupiah } from "@/lib/mock-data";

export function BalanceCard({
  label = "Saldo Tabungan",
  saldo,
  sub,
}: {
  label?: string;
  saldo: number;
  sub?: string;
}) {
  return (
    <div className="rounded-2xl bg-gradient-to-br from-primary to-primary/80 p-5 text-primary-foreground shadow-sm">
      <div className="flex items-center justify-between">
        <span className="text-sm opacity-90">{label}</span>
        <Wallet className="h-5 w-5 opacity-90" />
      </div>
      <p className="mt-3 text-3xl font-bold tracking-tight">{formatRupiah(saldo)}</p>
      {sub && <p className="mt-1 text-xs opacity-80">{sub}</p>}
    </div>
  );
}
