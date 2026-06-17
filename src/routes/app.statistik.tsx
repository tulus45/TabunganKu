import { createFileRoute } from "@tanstack/react-router";
import { Activity, Users, Building2, Wallet } from "lucide-react";
import { StatCard } from "@/components/StatCard";
import { AdBanner } from "@/components/AdBanner";
import { sekolahList, guruList, siswaList, transaksiList, formatRupiah } from "@/lib/mock-data";

export const Route = createFileRoute("/app/statistik")({
  head: () => ({ meta: [{ title: "Statistik Penggunaan" }] }),
  component: () => {
    const total = transaksiList.reduce((a, b) => a + (b.jenis === "penarikan" ? -b.nominal : b.nominal), 0);
    return (
      <div>
        <h1 className="text-xl font-bold lg:text-2xl">Statistik Penggunaan</h1>
        <p className="text-xs text-muted-foreground">Aktivitas seluruh platform TabunganKu.</p>
        <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
          <StatCard label="Sekolah" value={sekolahList.length} icon={Building2} />
          <StatCard label="Pengguna Aktif" value={guruList.length + siswaList.length} icon={Users} tone="info" />
          <StatCard label="Transaksi" value={transaksiList.length} icon={Activity} />
          <StatCard label="Total Saldo" value={formatRupiah(total)} icon={Wallet} tone="primary" />
        </div>
        <AdBanner />
      </div>
    );
  },
});