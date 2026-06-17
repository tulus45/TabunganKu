import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Wallet, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getSession, setSession } from "@/lib/session";
import { toast } from "sonner";

export const Route = createFileRoute("/ubah-password")({
  head: () => ({ meta: [{ title: "Ubah Password · TabunganKu" }] }),
  component: UbahPassword,
});

function UbahPassword() {
  const navigate = useNavigate();
  const [pw, setPw] = useState("");
  const [pw2, setPw2] = useState("");

  useEffect(() => {
    const s = getSession();
    if (!s) navigate({ to: "/login" });
  }, [navigate]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pw.length < 6) return toast.error("Minimal 6 karakter.");
    if (pw !== pw2) return toast.error("Password tidak cocok.");
    const s = getSession();
    if (!s) return;
    setSession({ ...s, mustChangePassword: false });
    toast.success("Password berhasil disimpan");
    navigate({ to: "/app/dashboard" });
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
          <div className="flex items-center gap-2">
            <div className="grid h-9 w-9 place-items-center rounded-xl bg-primary-soft text-primary">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <h1 className="text-lg font-bold">Buat Password Baru</h1>
          </div>
          <p className="mt-2 text-xs text-muted-foreground">
            Untuk keamanan akun Anda, silakan buat password baru sebelum melanjutkan.
          </p>
          <form onSubmit={submit} className="mt-5 space-y-3">
            <div className="space-y-1.5">
              <Label>Password baru</Label>
              <Input type="password" value={pw} onChange={(e) => setPw(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label>Ulangi password baru</Label>
              <Input type="password" value={pw2} onChange={(e) => setPw2(e.target.value)} />
            </div>
            <Button type="submit" className="w-full" size="lg">Simpan Password</Button>
          </form>
        </div>
      </div>
    </div>
  );
}