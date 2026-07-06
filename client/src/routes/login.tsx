import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { MessageCircle, Wallet } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { api } from "@/lib/api";
import { setPendingLogin, setSession } from "@/lib/session";
import { toast } from "sonner";

export const Route = createFileRoute("/login")({
  head: () => ({ meta: [{ title: "Masuk - TabunganKu" }] }),
  component: LoginPage,
});

function LoginPage() {
  const navigate = useNavigate();
  const [hp, setHp] = useState("");
  const [pw, setPw] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!hp.trim() || !pw.trim()) {
      toast.error("Nomor HP dan password wajib diisi.");
      return;
    }

    setIsSubmitting(true);
    try {
      const loginResult = await api.login(hp, pw);
      setPendingLogin({
        loginToken: loginResult.loginToken,
        user: loginResult.user,
        accessOptions: loginResult.accessOptions,
      });

      if (loginResult.accessOptions.length > 1) {
        navigate({ to: "/pilih-akses" });
        return;
      }

      const selected = loginResult.accessOptions[0];
      const sessionResult = await api.selectContext(loginResult.loginToken, selected.id);
      setSession({
        token: sessionResult.token,
        user: sessionResult.user,
        access: sessionResult.access,
        mustChangePassword: sessionResult.mustChangePassword,
      });

      navigate({ to: sessionResult.mustChangePassword ? "/ubah-password" : "/app/dashboard" });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Login gagal.");
    } finally {
      setIsSubmitting(false);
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
              <Input id="hp" inputMode="numeric" placeholder="08xxxxxxxxxx" value={hp} onChange={(event) => setHp(event.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="pw">Password</Label>
              <Input id="pw" type="password" placeholder="********" value={pw} onChange={(event) => setPw(event.target.value)} />
            </div>
            <Button type="submit" className="w-full" size="lg" disabled={isSubmitting}>
              {isSubmitting ? "Memproses..." : "Masuk"}
            </Button>
          </form>
          <div className="mt-4 flex items-center justify-between text-xs">
            <button type="button" className="text-primary hover:underline">Butuh bantuan login?</button>
            <span className="text-muted-foreground">Hubungi admin sekolah Anda.</span>
          </div>
        </div>
        <div className="mt-3 rounded-2xl border border-dashed border-border bg-card/80 p-4 text-center shadow-sm">
          <p className="text-sm font-semibold">Butuh akses demo admin sekolah?</p>

          <Button asChild variant="outline" className="mt-3 w-full">
            <Link to="/minta-demo">
              <MessageCircle className="mr-2 h-4 w-4" />
              Minta Akses Demo
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}