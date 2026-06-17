import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { DataTable } from "@/components/DataTable";
import { BalanceCard } from "@/components/BalanceCard";
import { TransactionTypeBadge } from "@/components/TransactionTypeBadge";
import { AdBanner } from "@/components/AdBanner";
import { siswaById, transaksiBySiswa, formatRupiah, formatTanggal } from "@/lib/mock-data";
import { getSession } from "@/lib/session";
import { EmptyState } from "@/components/EmptyState";

export const Route = createFileRoute("/app/riwayat-saya")({
  head: () => ({ meta: [{ title: "Riwayat Tabungan" }] }),
  component: RiwayatSaya,
});

function RiwayatSaya() {
  const navigate = useNavigate();
  const [anakId, setAnakId] = useState<string | null>(null);

  useEffect(() => {
    const s = getSession();
    if (!s) { navigate({ to: "/login" }); return; }
    const ids = s.akses.anakIds ?? [];
    setAnakId(ids[0] ?? null);
  }, [navigate]);

  if (!anakId) return <EmptyState title="Belum ada data anak" />;
  const anak = siswaById(anakId);
  if (!anak) return <EmptyState title="Data tidak ditemukan" />;
  const trx = transaksiBySiswa(anakId);

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="text-xl font-bold lg:text-2xl">{anak.nama}</h1>
      <p className="text-xs text-muted-foreground">Riwayat lengkap tabungan</p>
      <div className="mt-4"><BalanceCard saldo={anak.saldo} /></div>

      <h2 className="mt-6 mb-2 text-sm font-bold">Riwayat Transaksi</h2>
      <DataTable
        data={trx}
        columns={[
          { key: "t", header: "Tanggal", render: (t) => formatTanggal(t.tanggal) },
          { key: "j", header: "Jenis", render: (t) => <TransactionTypeBadge jenis={t.jenis} /> },
          { key: "n", header: "Nominal", render: (t) => <span className={t.jenis === "penarikan" ? "font-semibold text-destructive" : "font-semibold text-primary"}>{t.jenis === "penarikan" ? "-" : "+"}{formatRupiah(t.nominal)}</span> },
          { key: "c", header: "Catatan", render: (t) => t.catatan ?? "-" },
        ]}
      />

      <AdBanner />
    </div>
  );
}