import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/DataTable";
import { TransactionTypeBadge } from "@/components/TransactionTypeBadge";
import { BalanceCard } from "@/components/BalanceCard";
import { siswaById, kelasById, transaksiBySiswa, formatRupiah, formatTanggal } from "@/lib/mock-data";
import { EmptyState } from "@/components/EmptyState";

export const Route = createFileRoute("/app/riwayat/$id")({
  head: () => ({ meta: [{ title: "Riwayat Siswa" }] }),
  component: () => {
    const { id } = Route.useParams();
    const sw = siswaById(id);
    if (!sw) return <EmptyState title="Siswa tidak ditemukan" />;
    const k = kelasById(sw.kelasId);
    const trx = transaksiBySiswa(id);

    return (
      <div className="mx-auto max-w-3xl">
        <Button asChild variant="ghost" size="sm" className="mb-2"><Link to="/app/siswa"><ArrowLeft className="mr-1.5 h-4 w-4" />Kembali</Link></Button>
        <h1 className="text-xl font-bold lg:text-2xl">{sw.nama}</h1>
        <p className="text-xs text-muted-foreground">Kelas {k?.nama} · NIS {sw.nis}</p>
        <div className="mt-4"><BalanceCard saldo={sw.saldo} sub="Saldo saat ini" /></div>

        <h2 className="mt-6 mb-2 text-sm font-bold">Riwayat Transaksi</h2>
        <DataTable
          data={trx}
          columns={[
            { key: "t", header: "Tanggal", render: (t) => formatTanggal(t.tanggal) },
            { key: "j", header: "Jenis", render: (t) => <TransactionTypeBadge jenis={t.jenis} /> },
            { key: "n", header: "Nominal", render: (t) => <span className={t.jenis === "penarikan" ? "font-semibold text-destructive" : "font-semibold text-primary"}>{t.jenis === "penarikan" ? "-" : "+"}{formatRupiah(t.nominal)}</span> },
            { key: "c", header: "Catatan", render: (t) => t.catatan ?? "-" },
            { key: "d", header: "Diinput Oleh", render: (t) => t.diinputOleh },
          ]}
        />
      </div>
    );
  },
});