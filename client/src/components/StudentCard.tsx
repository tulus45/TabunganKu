import { User } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { formatRupiah } from "@/lib/mock-data";
import { Button } from "@/components/ui/button";

export function StudentCard({
  id,
  nama,
  kelas,
  saldo,
}: {
  id: string;
  nama: string;
  kelas: string;
  saldo: number;
}) {
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-border bg-card p-3 shadow-sm">
      <div className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-primary-soft text-primary">
        <User className="h-5 w-5" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold">{nama}</p>
        <p className="text-xs text-muted-foreground">
          Kelas {kelas} - {formatRupiah(saldo)}
        </p>
      </div>
      <div className="flex shrink-0 gap-1">
        <Button asChild size="sm" variant="outline">
          <Link to="/app/riwayat/$id" params={{ id }}>
            Riwayat
          </Link>
        </Button>
        <Button asChild size="sm">
          <Link to="/app/input-setoran" search={{ siswa: id }}>
            Setor
          </Link>
        </Button>
      </div>
    </div>
  );
}
