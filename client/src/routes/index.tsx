import { Link, createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  Wallet,
  ArrowDownCircle,
  ArrowUpCircle,
  ChevronDown,
  FileDown,
  History,
  Gift,
} from "lucide-react";
import { BalanceCard } from "@/components/BalanceCard";
import { TransactionTypeBadge } from "@/components/TransactionTypeBadge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { formatRupiah } from "@/lib/mock-data";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "TabunganKu - Rekap tabungan siswa jadi lebih mudah" },
      {
        name: "description",
        content: "Aplikasi sederhana untuk sekolah dan guru mencatat tabungan siswa.",
      },
      { property: "og:title", content: "TabunganKu" },
      { property: "og:description", content: "Rekap tabungan siswa jadi lebih mudah." },
    ],
  }),
  component: Landing,
});

const fitur = [
  {
    icon: ArrowDownCircle,
    t: "Catat uang tabungan",
    d: "Input nominal langsung dari HP, praktis tanpa ribet.",
  },
  {
    icon: ArrowUpCircle,
    t: "Catat penarikan",
    d: "Pencatatan penarikan saldo tabungan dengan rapi dan jelas.",
  },
  {
    icon: Wallet,
    t: "Rekap saldo otomatis",
    d: "Saldo per siswa dan per kelas dihitung otomatis.",
  },
  {
    icon: History,
    t: "Riwayat untuk wali murid",
    d: "Wali murid bisa melihat saldo dan riwayat tabungan anaknya.",
  },
  {
    icon: FileDown,
    t: "Export laporan",
    d: "Unduh laporan kelas dalam format Excel atau PDF.",
  },
  {
    icon: Gift,
    t: "100% Gratis !!!",
    d: "Nikmati fitur lengkap tanpa biaya, janji selamanya.",
  },
];

const previewTabs = [
  { id: "guru-setoran", label: "Guru Setoran" },
  { id: "guru-penarikan", label: "Guru Penarikan" },
  { id: "wali-murid", label: "Wali Murid" },
] as const;

type ParentTransaction = {
  id: string;
  date: string;
  type: "setoran" | "penarikan";
  amount: number;
  note: string;
};

const parentTransactions: ParentTransaction[] = [
  { id: "trx-1", date: "15 Jun 2025", type: "setoran", amount: 10000, note: "Tabungan pekan pertama" },
  { id: "trx-2", date: "14 Jun 2025", type: "setoran", amount: 5000, note: "Setoran rutin" },
  { id: "trx-3", date: "10 Jun 2025", type: "penarikan", amount: 3000, note: "Beli buku tugas" },
];

function Landing() {
  const [activePreviewIndex, setActivePreviewIndex] = useState(0);
  const activePreviewId = previewTabs[activePreviewIndex]?.id ?? "guru-setoran";

  useEffect(() => {
    const intervalId = window.setInterval(() => {
      setActivePreviewIndex((current) => (current + 1) % previewTabs.length);
    }, 4500);

    return () => window.clearInterval(intervalId);
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:py-4">
        <div className="flex items-center gap-2">
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-primary text-primary-foreground">
            <Wallet className="h-5 w-5" />
          </div>
          <span className="text-lg font-bold">TabunganKu</span>
        </div>
        <div className="flex items-center gap-2">
          <Button asChild variant="ghost">
            <Link to="/login">Masuk</Link>
          </Button>
          <Button asChild>
            <Link to="/minta-demo">Minta Demo</Link>
          </Button>
        </div>
      </header>

      <section className="mx-auto max-w-6xl px-4 pt-4 pb-4 lg:pt-6 lg:pb-5">
        <div className="grid gap-8 lg:grid-cols-[0.95fr_1.05fr] lg:items-stretch">
          <div>
            <span className="inline-flex items-center rounded-full bg-primary-soft px-3 py-1 text-xs font-semibold text-primary">
              Untuk sekolah & madrasah
            </span>
            <h1 className="landing-hero-title mt-4 max-w-xl text-3xl font-extrabold leading-[0.98] tracking-tight text-foreground sm:text-4xl lg:text-5xl">
              <span className="block">Solusi Cerdas</span>
              <span className="block">Tabungan Sekolah.</span>
            </h1>
            <p className="mt-4 max-w-xl text-base text-muted-foreground">
              Satu aplikasi sederhana, wujud bakti tiada tara.
              <br />
              Guru menuntun dengan teladan, murid membangun masa depan.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Button asChild size="lg">
                <Link to="/login">Masuk</Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link to="/minta-demo">Minta Demo</Link>
              </Button>
            </div>
            <p className="mt-3 text-xs text-muted-foreground">
              Gratis selamanya &middot; Mudah diakses &middot; Solusi praktis untuk guru
            </p>

            <div className="mt-8 hidden lg:block">
              <h2 className="text-xl font-bold">Semua fitur yang Anda butuhkan untuk tabungan sekolah.</h2>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {fitur.map((f) => (
                  <div key={`desktop-${f.t}`} className="rounded-2xl border border-border bg-card p-3">
                    <div className="grid h-9 w-9 place-items-center rounded-xl bg-primary-soft text-primary">
                      <f.icon className="h-4 w-4" />
                    </div>
                    <h3 className="mt-3 text-sm font-semibold">{f.t}</h3>
                    <p className="mt-1 text-[11px] leading-5 text-muted-foreground">{f.d}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="rounded-[2rem] border border-border bg-card p-3 shadow-sm lg:h-full">
            <div className="flex h-full flex-col rounded-[1.5rem] border border-border/70 bg-background p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-primary">Tampilan Sesuai Aplikasi</p>
                  <p className="mt-1 text-sm text-muted-foreground">Preview ini mengikuti struktur layar yang benar-benar dipakai di dalam aplikasi.</p>
                </div>
                <div className="flex items-center gap-1.5">
                  {previewTabs.map((preview, index) => (
                    <button
                      key={preview.id}
                      type="button"
                      aria-label={`Tampilkan ${preview.label}`}
                      onClick={() => setActivePreviewIndex(index)}
                      className={`h-2.5 rounded-full transition-all ${
                        index === activePreviewIndex ? "w-7 bg-primary" : "w-2.5 bg-primary/25 hover:bg-primary/40"
                      }`}
                    />
                  ))}
                </div>
              </div>

              <div className="mt-4 h-[36rem] overflow-hidden rounded-[1.75rem] bg-muted/25 p-3 sm:h-[39rem] lg:min-h-0 lg:flex-1 lg:h-auto">
                <div key={activePreviewId} className="pointer-events-none h-full select-none animate-in fade-in slide-in-from-right-2 duration-500">
                  {activePreviewId === "guru-setoran" ? <TeacherTransactionPreview kind="setoran" /> : null}
                  {activePreviewId === "guru-penarikan" ? <TeacherTransactionPreview kind="penarikan" /> : null}
                  {activePreviewId === "wali-murid" ? <ParentHistoryPreview /> : null}
                </div>
              </div>

            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pt-3 pb-8 lg:hidden">
        <h2 className="text-2xl font-bold">Semua fitur yang Anda butuhkan untuk tabungan sekolah.</h2>
        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {fitur.map((f) => (
            <div key={f.t} className="rounded-2xl border border-border bg-card p-4">
              <div className="grid h-10 w-10 place-items-center rounded-xl bg-primary-soft text-primary">
                <f.icon className="h-5 w-5" />
              </div>
              <h3 className="mt-3 text-sm font-semibold">{f.t}</h3>
              <p className="mt-1 text-xs text-muted-foreground">{f.d}</p>
            </div>
          ))}
        </div>
      </section>

      <footer className="mt-8 border-t border-border bg-muted/30">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 py-6 text-xs text-muted-foreground sm:flex-row">
          <p>&copy; {new Date().getFullYear()} TabunganKu - Aplikasi rekap tabungan siswa.</p>
          <p>Dibuat untuk para guru dan anak didiknya</p>
        </div>
      </footer>
    </div>
  );
}

function TeacherTransactionPreview({ kind }: { kind: "setoran" | "penarikan" }) {
  const isSetoran = kind === "setoran";
  const title = isSetoran ? "Input Setoran" : "Input Penarikan";
  const description = isSetoran ? "Catat setoran tabungan siswa." : "Catat penarikan saldo tabungan siswa.";
  const nominal = isSetoran ? 25000 : 10000;
  const saldoSebelum = isSetoran ? 125000 : 90000;
  const saldoSesudah = isSetoran ? saldoSebelum + nominal : saldoSebelum - nominal;
  const studentName = isSetoran ? "Ahmad Maulana" : "Naila Putri";
  const className = isSetoran ? "1A" : "3A";
  const note = isSetoran ? "Tabungan pekan pertama" : "Beli buku tugas";
  const date = isSetoran ? "2025-06-15" : "2025-06-10";

  return (
    <div className="mx-auto flex h-full w-full max-w-xl flex-col rounded-[1.4rem] border border-border/70 bg-background p-3 sm:p-4">
      <h1 className="text-xl font-bold lg:text-2xl">{title}</h1>
      <p className="text-xs text-muted-foreground">{description}</p>

      <form className="mt-5 flex h-full flex-col rounded-2xl border border-border bg-card p-5">
        <div className="space-y-3">
          <div className="grid gap-3 sm:grid-cols-2">
            <ReadonlySelectField label="Pilih Kelas" value={className} />
            <ReadonlySelectField label="Pilih Siswa" value={studentName} />
          </div>

          <div className="space-y-1.5">
            <Label>Nominal {isSetoran ? "Setoran" : "Penarikan"}</Label>
            <Input readOnly inputMode="numeric" value={String(nominal)} />
          </div>

          <div className="space-y-1.5">
            <Label>Catatan (opsional)</Label>
            <Textarea readOnly value={note} />
          </div>

          <div className="space-y-1.5">
            <Label>Tanggal Transaksi</Label>
            <Input readOnly type="date" value={date} />
          </div>

          <div className={`rounded-xl border p-3 ${isSetoran ? "border-primary/30 bg-primary-soft/40" : "border-destructive/30 bg-red-50"}`}>
            <p className="text-xs font-semibold uppercase text-muted-foreground">Preview Transaksi</p>
            <p className="mt-1 font-semibold">{studentName}</p>
            <div className="mt-2 grid grid-cols-3 gap-2 text-sm">
              <div>
                <p className="text-[11px] text-muted-foreground">Saldo Sebelum</p>
                <p className="font-semibold">{formatRupiah(saldoSebelum)}</p>
              </div>
              <div>
                <p className="text-[11px] text-muted-foreground">{isSetoran ? "Setoran" : "Penarikan"}</p>
                <p className={`font-semibold ${isSetoran ? "text-primary" : "text-destructive"}`}>
                  {isSetoran ? "+" : "-"}
                  {formatRupiah(nominal)}
                </p>
              </div>
              <div>
                <p className="text-[11px] text-muted-foreground">Saldo Sesudah</p>
                <p className="font-semibold">{formatRupiah(saldoSesudah)}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-auto flex justify-end pt-2">
          <Button type="button" className="w-full sm:w-auto" size="lg">
            {isSetoran ? "Simpan Setoran" : "Simpan Penarikan"}
          </Button>
        </div>
      </form>
    </div>
  );
}

function ParentHistoryPreview() {
  return (
    <div className="mx-auto flex h-full w-full max-w-xl flex-col rounded-[1.4rem] border border-border/70 bg-background p-3 sm:p-4">
      <h1 className="text-xl font-bold lg:text-2xl">Ahmad Maulana</h1>
      <p className="text-xs text-muted-foreground">Kelas 1A - NIS 20260101</p>

      <div className="mt-4 flex flex-wrap gap-2">
        <Button type="button" size="sm" className="rounded-full">
          Ahmad Maulana
        </Button>
        <Button type="button" variant="outline" size="sm" className="rounded-full">
          Aisyah Maulana
        </Button>
      </div>

      <div className="mt-4">
        <BalanceCard saldo={150000} />
      </div>

      <h2 className="mb-2 mt-6 text-sm font-bold">Riwayat Transaksi</h2>
      <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
        <table className="w-full table-fixed border-separate border-spacing-0 text-sm">
          <thead className="bg-muted/50 text-xs uppercase tracking-wide text-muted-foreground">
            <tr>
              <th className="px-3 py-3 text-left font-medium leading-4 whitespace-normal">Tanggal</th>
              <th className="px-3 py-3 text-left font-medium leading-4 whitespace-normal">Jenis</th>
              <th className="px-3 py-3 text-left font-medium leading-4 whitespace-normal">Nominal</th>
              <th className="px-3 py-3 text-left font-medium leading-4 whitespace-normal">Catatan</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {parentTransactions.map((transaction) => (
              <tr key={transaction.id} className="hover:bg-muted/30">
                <td className="px-3 py-3 align-top leading-5">{transaction.date}</td>
                <td className="px-3 py-3 align-top leading-5">
                  <TransactionTypeBadge jenis={transaction.type} />
                </td>
                <td className="px-3 py-3 align-top leading-5">
                  <span className={transaction.type === "penarikan" ? "font-semibold text-destructive" : "font-semibold text-primary"}>
                    {transaction.type === "penarikan" ? "-" : "+"}
                    {formatRupiah(transaction.amount)}
                  </span>
                </td>
                <td className="px-3 py-3 align-top leading-5">{transaction.note}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function ReadonlySelectField({ label, value }: { label: string; value: string }) {
  return (
    <div className="space-y-1.5">
      <Label>{label}</Label>
      <div className="flex h-9 w-full items-center justify-between whitespace-nowrap rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm">
        <span>{value}</span>
        <ChevronDown className="h-4 w-4 opacity-50" />
      </div>
    </div>
  );
}