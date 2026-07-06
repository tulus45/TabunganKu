import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Wallet } from "lucide-react";
import type { AksesAkun } from "@/lib/mock-data";
import { clearPendingLogin, getPendingLogin, setSession } from "@/lib/session";
import { api } from "@/lib/api";
import { SchoolAccessCard } from "@/components/SchoolAccessCard";
import { toast } from "sonner";

export const Route = createFileRoute("/pilih-akses")({
  head: () => ({ meta: [{ title: "Pilih Akses - TabunganKu" }] }),
  component: PilihAkses,
});

function PilihAkses() {
  const navigate = useNavigate();
  const [pending, setPending] = useState<ReturnType<typeof getPendingLogin>>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const currentPending = getPendingLogin();
    if (!currentPending) {
      navigate({ to: "/login" });
      return;
    }
    setPending(currentPending);
  }, [navigate]);

  const pilih = async (akses: AksesAkun) => {
    if (!pending) return;
    setIsSubmitting(true);
    try {
      const sessionResult = await api.selectContext(pending.loginToken, akses.id);
      setSession({
        token: sessionResult.token,
        user: sessionResult.user,
        access: sessionResult.access,
        mustChangePassword: sessionResult.mustChangePassword,
      });
      clearPendingLogin();
      navigate({ to: sessionResult.mustChangePassword ? "/ubah-password" : "/app/dashboard" });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Gagal memilih akses.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!pending) return null;

  return (
    <div className="min-h-screen bg-background px-4 py-10">
      <div className="mx-auto max-w-md">
        <div className="mb-6 flex items-center gap-2">
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-primary text-primary-foreground">
            <Wallet className="h-5 w-5" />
          </div>
          <span className="text-lg font-bold">TabunganKu</span>
        </div>
        <h1 className="text-xl font-bold">Pilih akses</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Nomor HP Anda terhubung ke beberapa akses. Silakan pilih salah satu.
        </p>
        <div className="mt-5 space-y-2">
          {pending.accessOptions.map((akses) => (
            <SchoolAccessCard
              key={akses.id}
              sekolahNama={akses.schoolName}
              role={akses.role}
              onSelect={() => {
                if (!isSubmitting) {
                  void pilih(akses);
                }
              }}
            />
          ))}
        </div>
        <Link to="/login" className="mt-6 block text-center text-xs text-muted-foreground hover:underline">
          Kembali ke halaman masuk
        </Link>
      </div>
    </div>
  );
}

