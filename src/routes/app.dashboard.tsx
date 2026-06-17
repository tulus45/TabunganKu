import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Building2, Users, BookOpen, GraduationCap, UserCog, Wallet, Activity, ArrowDownCircle, ArrowUpCircle, FileDown, Plus, History } from "lucide-react";
import { getSession } from "@/lib/session";
import { StatCard } from "@/components/StatCard";
import { AdBanner } from "@/components/AdBanner";
import { BalanceCard } from "@/components/BalanceCard";
import { TransactionTypeBadge } from "@/components/TransactionTypeBadge";
import { DataTable } from "@/components/DataTable";
import { Button } from "@/components/ui/button";
import {
  sekolahList, kelasList, guruList, siswaList, transaksiList,
  formatRupiah, formatTanggal, siswaById, kelasById,
} from "@/lib/mock-data";

export const Route = createFileRoute("/app/dashboard")({
  head: () => ({ meta: [{ title: "Dashboard · TabunganKu" }] }),
  component: DashboardRouter,
});

function DashboardRouter() {
  const navigate = useNavigate();
  const [role, setRole] = useState<string | null>(null);
  const [sekolahId, setSekolahId] = useState<string>("");
  const [anakIds, setAnakIds] = useState<string[]>([]);

  useEffect(() => {
    const s = getSession();
    if (!s) { navigate({ to: "/login" }); return; }
    setRole(s.akses.role);
    setSekolahId(s.akses.sekolahId);
    setAnakIds(s.akses.anakIds ?? []);
  }, [navigate]);

  if (!role) return null;
  if (role === "super_admin") return <SuperAdminDash />;
  if (role === "admin_sekolah") return <AdminSekolahDash sekolahId={sekolahId} />;
  if (role === "guru") return <GuruDash sekolahId={sekolahId} />;
  return <WaliMuridDash anakIds={anakIds} />;
}

function PageHeader({ title, subtitle, actions }: { title: string; subtitle?: string; actions?: React.ReactNode }) {
  return (
    <div className="mb-5 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
      <div className="min-w-0">
        <h1 className="truncate text-xl font-bold lg:text-2xl">{title}</h1>
        {subtitle && <p className="text-xs text-muted-foreground">{subtitle}</p>}
      </div>
      {actions && <div className="flex shrink-0 gap-2">{actions}</div>}
    </div>
  );
}

function SuperAdminDash() {
  return (
    <div>
      <PageHeader title="Dashboard Super Admin" subtitle="Ringkasan platform TabunganKu" />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Total Sekolah" value={sekolahList.length} icon={Building2} />
        <StatCard label="Sekolah Aktif" value={sekolahList.length} icon={Building2} tone="info" />
        <StatCard label="Total Pengguna" value={guruList.length + siswaList.length} icon={Users} tone="neutral" />
        <StatCard label="Transaksi Bulan Ini" value={transaksiList.length} icon={Activity} tone="primary" />
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        <Button asChild variant="outline" className="h-auto justify-start py-4"><Link to="/app/sekolah"><Building2 className="mr-2 h-4 w-4" /> Daftar Sekolah</Link></Button>
        <Button asChild variant="outline" className="h-auto justify-start py-4"><Link to="/app/sekolah/tambah"><Plus className="mr-2 h-4 w-4" /> Tambah Sekolah</Link></Button>
        <Button asChild variant="outline" className="h-auto justify-start py-4"><Link to="/app/statistik"><Activity className="mr-2 h-4 w-4" /> Statistik Penggunaan</Link></Button>
        <Button asChild variant="outline" className="h-auto justify-start py-4"><Link to="/app/iklan"><FileDown className="mr-2 h-4 w-4" /> Pengaturan Iklan</Link></Button>
      </div>

      <AdBanner />
    </div>
  );
}

function AdminSekolahDash({ sekolahId }: { sekolahId: string }) {
  const kelas = kelasList.filter((k) => k.sekolahId === sekolahId);
  const guru = guruList.filter((g) => g.sekolahId === sekolahId);
  const siswa = siswaList.filter((s) => s.sekolahId === sekolahId);
  const totalSaldo = siswa.reduce((sum, s) => sum + s.saldo, 0);
  const trx = transaksiList.filter((t) => siswa.some((s) => s.id === t.siswaId));
  const sekolah = sekolahList.find((s) => s.id === sekolahId);

  return (
    <div>
      <PageHeader title="Dashboard Admin" subtitle={sekolah?.nama} />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        <StatCard label="Kelas" value={kelas.length} icon={BookOpen} />
        <StatCard label="Siswa" value={siswa.length} icon={GraduationCap} tone="info" />
        <StatCard label="Guru" value={guru.length} icon={UserCog} tone="neutral" />
        <StatCard label="Total Saldo" value={formatRupiah(totalSaldo)} icon={Wallet} />
        <StatCard label="Transaksi Hari Ini" value={trx.length} icon={Activity} tone="info" />
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-2">
        <div>
          <h2 className="mb-2 text-sm font-bold">Daftar Kelas</h2>
          <DataTable
            data={kelas}
            columns={[
              { key: "n", header: "Kelas", render: (k) => <span className="font-medium">{k.nama}</span> },
              { key: "s", header: "Siswa", render: (k) => k.jumlahSiswa },
              { key: "t", header: "Total Saldo", render: (k) => formatRupiah(k.totalSaldo) },
            ]}
          />
        </div>
        <div>
          <h2 className="mb-2 text-sm font-bold">Aktivitas Transaksi Terbaru</h2>
          <div className="space-y-2">
            {trx.slice(0, 6).map((t) => {
              const sw = siswaById(t.siswaId);
              return (
                <div key={t.id} className="flex items-center justify-between rounded-xl border border-border bg-card p-3 text-sm">
                  <div className="min-w-0">
                    <p className="truncate font-medium">{sw?.nama}</p>
                    <p className="text-xs text-muted-foreground">{formatTanggal(t.tanggal)} · oleh {t.diinputOleh}</p>
                  </div>
                  <div className="shrink-0 text-right">
                    <TransactionTypeBadge jenis={t.jenis} />
                    <p className={`mt-1 text-sm font-semibold ${t.jenis === "penarikan" ? "text-destructive" : "text-primary"}`}>
                      {t.jenis === "penarikan" ? "-" : "+"}{formatRupiah(t.nominal)}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <AdBanner />
    </div>
  );
}

function GuruDash({ sekolahId }: { sekolahId: string }) {
  const kelas = kelasList.filter((k) => k.sekolahId === sekolahId);
  const siswa = siswaList.filter((s) => s.sekolahId === sekolahId);
  const totalSaldo = siswa.reduce((sum, s) => sum + s.saldo, 0);
  const trx = transaksiList.filter((t) => siswa.some((s) => s.id === t.siswaId));

  return (
    <div>
      <PageHeader title="Dashboard Guru" subtitle="Bu Siti · SD Harapan Bangsa" />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Kelas Dipegang" value={kelas.length} icon={BookOpen} />
        <StatCard label="Jumlah Siswa" value={siswa.length} icon={GraduationCap} tone="info" />
        <StatCard label="Total Saldo Kelas" value={formatRupiah(totalSaldo)} icon={Wallet} />
        <StatCard label="Transaksi Hari Ini" value={trx.length} icon={Activity} tone="info" />
      </div>

      <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
        <Button asChild><Link to="/app/input-setoran"><ArrowDownCircle className="mr-1.5 h-4 w-4" />Setoran</Link></Button>
        <Button asChild variant="outline"><Link to="/app/input-penarikan"><ArrowUpCircle className="mr-1.5 h-4 w-4" />Penarikan</Link></Button>
        <Button asChild variant="outline"><Link to="/app/rekap-kelas"><Wallet className="mr-1.5 h-4 w-4" />Rekap</Link></Button>
        <Button asChild variant="outline"><Link to="/app/siswa"><Plus className="mr-1.5 h-4 w-4" />Tambah Siswa</Link></Button>
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-2">
        <div>
          <h2 className="mb-2 text-sm font-bold">Daftar Siswa</h2>
          <div className="space-y-2">
            {siswa.slice(0, 5).map((sw) => {
              const k = kelasById(sw.kelasId);
              return (
                <Link key={sw.id} to="/app/riwayat/$id" params={{ id: sw.id }} className="block">
                  <div className="flex items-center justify-between rounded-xl border border-border bg-card p-3 text-sm hover:bg-muted/40">
                    <div className="min-w-0">
                      <p className="truncate font-medium">{sw.nama}</p>
                      <p className="text-xs text-muted-foreground">Kelas {k?.nama} · NIS {sw.nis}</p>
                    </div>
                    <p className="shrink-0 font-semibold text-primary">{formatRupiah(sw.saldo)}</p>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
        <div>
          <h2 className="mb-2 text-sm font-bold">Riwayat Transaksi Terbaru</h2>
          <div className="space-y-2">
            {trx.slice(0, 6).map((t) => {
              const sw = siswaById(t.siswaId);
              return (
                <div key={t.id} className="flex items-center justify-between rounded-xl border border-border bg-card p-3 text-sm">
                  <div className="min-w-0">
                    <p className="truncate font-medium">{sw?.nama}</p>
                    <p className="text-xs text-muted-foreground">{formatTanggal(t.tanggal)}</p>
                  </div>
                  <div className="shrink-0 text-right">
                    <TransactionTypeBadge jenis={t.jenis} />
                    <p className={`mt-1 text-sm font-semibold ${t.jenis === "penarikan" ? "text-destructive" : "text-primary"}`}>
                      {t.jenis === "penarikan" ? "-" : "+"}{formatRupiah(t.nominal)}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <AdBanner />
    </div>
  );
}

function WaliMuridDash({ anakIds }: { anakIds: string[] }) {
  const [selected, setSelected] = useState<string | null>(anakIds.length === 1 ? anakIds[0] : null);
  const anakList = anakIds.map((id) => siswaById(id)!).filter(Boolean);

  if (anakIds.length > 1 && !selected) {
    return (
      <div>
        <PageHeader title="Pilih Anak" subtitle="Pilih anak yang ingin Anda lihat" />
        <div className="grid gap-3 sm:grid-cols-2">
          {anakList.map((a) => {
            const k = kelasById(a.kelasId);
            return (
              <button key={a.id} onClick={() => setSelected(a.id)} className="rounded-2xl border border-border bg-card p-4 text-left transition hover:border-primary">
                <div className="grid h-10 w-10 place-items-center rounded-xl bg-primary-soft text-primary">
                  <GraduationCap className="h-5 w-5" />
                </div>
                <p className="mt-3 font-semibold">{a.nama}</p>
                <p className="text-xs text-muted-foreground">Kelas {k?.nama} · NIS {a.nis}</p>
                <p className="mt-2 text-lg font-bold text-primary">{formatRupiah(a.saldo)}</p>
              </button>
            );
          })}
        </div>
        <AdBanner />
      </div>
    );
  }

  const anak = siswaById(selected ?? anakIds[0]);
  if (!anak) return null;
  const k = kelasById(anak.kelasId);
  const sekolah = sekolahList.find((s) => s.id === anak.sekolahId);
  const trx = transaksiList.filter((t) => t.siswaId === anak.id).slice(0, 5);

  return (
    <div>
      <PageHeader title={anak.nama} subtitle={`Kelas ${k?.nama} · ${sekolah?.nama}`} actions={
        anakIds.length > 1 ? <Button variant="outline" size="sm" onClick={() => setSelected(null)}>Ganti Anak</Button> : null
      } />
      <BalanceCard saldo={anak.saldo} sub={`Saldo terbaru per ${formatTanggal(new Date().toISOString())}`} />

      <div className="mt-5 flex items-center justify-between">
        <h2 className="text-sm font-bold">Riwayat Transaksi Terbaru</h2>
        <Button asChild variant="ghost" size="sm"><Link to="/app/riwayat-saya"><History className="mr-1.5 h-4 w-4" />Lihat Semua</Link></Button>
      </div>
      <div className="mt-2 space-y-2">
        {trx.map((t) => (
          <div key={t.id} className="flex items-center justify-between rounded-xl border border-border bg-card p-3 text-sm">
            <div className="min-w-0">
              <TransactionTypeBadge jenis={t.jenis} />
              <p className="mt-1 text-xs text-muted-foreground">{formatTanggal(t.tanggal)} {t.catatan ? `· ${t.catatan}` : ""}</p>
            </div>
            <p className={`shrink-0 font-semibold ${t.jenis === "penarikan" ? "text-destructive" : "text-primary"}`}>
              {t.jenis === "penarikan" ? "-" : "+"}{formatRupiah(t.nominal)}
            </p>
          </div>
        ))}
      </div>

      <AdBanner />
    </div>
  );
}