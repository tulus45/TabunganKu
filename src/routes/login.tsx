import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Wallet } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { aksesPerHp, DEMO_HP, DEMO_PASS } from "@/lib/mock-data";
import { setSession } from "@/lib/session";
import { toast } from "sonner";

export const Route = createFileRoute("/login")({
  validateSearch: (s: Record<string, unknown>) => ({ demo: s.demo ? 1 : undefined }),
  head: () => ({ meta: [{ title: "Masuk · TabunganKu" }] }),
  component: LoginPage,
});

function LoginPage() {
  const navigate = useNavigate();
  const { demo } = Route.useSearch();
  const [hp, setHp] = useState(demo ? DEMO_HP : "");
  const [pw, setPw] = useState(demo ? DEMO_PASS : "");

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const key = hp.replace(/\D/g, "");
    const akses = aksesPerHp[key] ?? aksesPerHp["0" + key];
    if (!akses) {
      toast.error("Nomor HP tidak terdaftar. Hubungi admin sekolah.");
      return;
    }
    if (!pw) {
      toast.error("Password tidak boleh kosong.");
      return;
    }
    // simpan hp sementara
    sessionStorage.setItem("tabunganku_hp", key);
    if (akses.length > 1) {
      navigate({ to: "/pilih-akses" });
    } else {
      const a = akses[0];
      const mustChange = a.role === "guru" || a.role === "wali_murid";
      setSession({ hp: key, akses: a, mustChangePassword: mustChange });
      navigate({ to: mustChange ? "/ubah-password" : "/app/dashboard" });
    }
  };

  return (
    <div className="grid min-h-screen place-items-center bg-gradient-to-b from-primary-soft/40 to-background px-4">
      <div className="w-full max-w-sm">
        <div className="mb-6 flex items-center justify-center gap-2">
          <div className="grid h-11 w-11 place-items-center rounded-2xl bg-primary text-primary-foreground">
            <Wallet className="h-6 w-6" />
          </div>
          <span className="text-xl font-bold">TabunganKu</span>
        </div>
        <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
          <h1 className="text-lg font-bold">Masuk ke akun Anda</h1>
          <p className="mt-1 text-xs text-muted-foreground">Gunakan nomor HP yang terdaftar di sekolah.</p>
          <form onSubmit={submit} className="mt-5 space-y-3">
            <div className="space-y-1.5">
              <Label htmlFor="hp">Nomor HP</Label>
              <Input id="hp" inputMode="numeric" placeholder="08xxxxxxxxxx" value={hp} onChange={(e) => setHp(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="pw">Password</Label>
              <Input id="pw" type="password" placeholder="••••••••" value={pw} onChange={(e) => setPw(e.target.value)} />
            </div>
            <Button type="submit" className="w-full" size="lg">Masuk</Button>
          </form>
          <div className="mt-4 flex items-center justify-between text-xs">
            <button className="text-primary hover:underline">Lupa password?</button>
            <span className="text-muted-foreground">Belum punya akun? Hubungi admin sekolah.</span>
          </div>
        </div>
        <div className="mt-3 space-y-2 text-center">
          <button
            type="button"
            onClick={() => { setHp("08111111111"); setPw("demo123"); }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-3 py-1.5 text-xs font-medium text-muted-foreground hover:bg-accent hover:text-foreground transition-colors"
          >
            Masuk sebagai Developer
          </button>
          <p className="text-[11px] text-muted-foreground">
            Demo: <code className="rounded bg-muted px-1">{DEMO_HP}</code> / <code className="rounded bg-muted px-1">{DEMO_PASS}</code>
          </p>
        </div>
      </div>
    </div>
  );
}