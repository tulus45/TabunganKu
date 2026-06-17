import { createFileRoute } from "@tanstack/react-router";
import { Link } from "@tanstack/react-router";
import { Wallet, ArrowDownCircle, ArrowUpCircle, Users, FileDown, History, School, GraduationCap, UserCog, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "TabunganKu — Rekap tabungan siswa jadi lebih mudah" },
      { name: "description", content: "Aplikasi sederhana untuk sekolah dan guru mencatat tabungan siswa." },
      { property: "og:title", content: "TabunganKu" },
      { property: "og:description", content: "Rekap tabungan siswa jadi lebih mudah." },
    ],
  }),
  component: Landing,
});

const fitur = [
  { icon: ArrowDownCircle, t: "Catat setoran siswa", d: "Input setoran cepat dari HP saat anak menabung di sekolah." },
  { icon: ArrowUpCircle, t: "Catat penarikan", d: "Pencatatan penarikan saldo tabungan dengan rapi dan jelas." },
  { icon: Wallet, t: "Rekap saldo otomatis", d: "Saldo per siswa dan per kelas dihitung otomatis." },
  { icon: History, t: "Riwayat untuk wali murid", d: "Wali murid bisa melihat saldo dan riwayat tabungan anaknya." },
  { icon: FileDown, t: "Export laporan", d: "Unduh laporan kelas dalam format Excel atau PDF." },
  { icon: CheckCircle2, t: "Gratis dengan iklan ringan", d: "Selalu gratis dipakai sekolah. Iklan tidak mengganggu." },
];

const untukSiapa = [
  { icon: School, t: "Sekolah", d: "Kelola data sekolah, kelas, guru, dan siswa dalam satu tempat." },
  { icon: UserCog, t: "Guru", d: "Input setoran dan penarikan harian dengan cepat." },
  { icon: Users, t: "Wali Murid", d: "Pantau saldo dan riwayat tabungan anak kapan saja." },
];

function Landing() {
  return (
    <div className="min-h-screen bg-background">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
        <div className="flex items-center gap-2">
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-primary text-primary-foreground">
            <Wallet className="h-5 w-5" />
          </div>
          <span className="text-lg font-bold">TabunganKu</span>
        </div>
        <div className="flex items-center gap-2">
          <Button asChild variant="ghost"><Link to="/login">Masuk</Link></Button>
          <Button asChild><Link to="/login" search={{ demo: 1 }}>Coba Demo</Link></Button>
        </div>
      </header>

      <section className="mx-auto max-w-6xl px-4 py-12 lg:py-20">
        <div className="grid items-center gap-10 lg:grid-cols-2">
          <div>
            <span className="inline-flex items-center rounded-full bg-primary-soft px-3 py-1 text-xs font-semibold text-primary">
              Untuk sekolah & madrasah
            </span>
            <h1 className="mt-4 text-4xl font-black tracking-tight text-foreground lg:text-5xl">
              Rekap tabungan siswa jadi lebih mudah.
            </h1>
            <p className="mt-4 max-w-xl text-base text-muted-foreground">
              Aplikasi sederhana untuk membantu sekolah dan guru mencatat tabungan siswa,
              melihat saldo, dan membagikan informasi tabungan kepada wali murid.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Button asChild size="lg"><Link to="/login">Masuk</Link></Button>
              <Button asChild size="lg" variant="outline"><Link to="/login" search={{ demo: 1 }}>Coba Demo</Link></Button>
            </div>
            <p className="mt-3 text-xs text-muted-foreground">Gratis · Tanpa kartu kredit · Cocok untuk SD/MI/TK</p>
          </div>
          <div className="rounded-3xl border border-border bg-card p-6 shadow-sm">
            <div className="rounded-2xl bg-gradient-to-br from-primary to-primary/80 p-5 text-primary-foreground">
              <p className="text-sm opacity-90">Saldo Tabungan</p>
              <p className="mt-1 text-3xl font-bold">Rp150.000</p>
              <p className="mt-1 text-xs opacity-80">Ahmad Maulana · Kelas 1A</p>
            </div>
            <div className="mt-4 space-y-2">
              {[
                { t: "Setoran", n: "+ Rp10.000", d: "15 Jun 2025" },
                { t: "Setoran", n: "+ Rp5.000", d: "14 Jun 2025" },
                { t: "Penarikan", n: "- Rp3.000", d: "10 Jun 2025" },
              ].map((x, i) => (
                <div key={i} className="flex items-center justify-between rounded-xl bg-muted/50 px-3 py-2 text-sm">
                  <div>
                    <p className="font-medium">{x.t}</p>
                    <p className="text-xs text-muted-foreground">{x.d}</p>
                  </div>
                  <span className={x.n.startsWith("-") ? "font-semibold text-destructive" : "font-semibold text-primary"}>{x.n}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-10">
        <h2 className="text-2xl font-bold">Fitur utama</h2>
        <p className="mt-1 text-sm text-muted-foreground">Semua yang dibutuhkan untuk mengelola tabungan siswa.</p>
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

      <section className="mx-auto max-w-6xl px-4 py-10">
        <h2 className="text-2xl font-bold">Untuk siapa?</h2>
        <div className="mt-6 grid gap-3 sm:grid-cols-3">
          {untukSiapa.map((u) => (
            <div key={u.t} className="rounded-2xl border border-border bg-card p-5 text-center">
              <div className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-primary-soft text-primary">
                <u.icon className="h-6 w-6" />
              </div>
              <h3 className="mt-3 text-base font-semibold">{u.t}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{u.d}</p>
            </div>
          ))}
        </div>
      </section>

      <footer className="mt-10 border-t border-border bg-muted/30">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 py-6 text-xs text-muted-foreground sm:flex-row">
          <p>© {new Date().getFullYear()} TabunganKu — Aplikasi rekap tabungan siswa.</p>
          <p>Dibuat untuk sekolah Indonesia.</p>
        </div>
      </footer>
    </div>
  );
}
