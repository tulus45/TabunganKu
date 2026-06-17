import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Wallet } from "lucide-react";
import { aksesPerHp, type AksesAkun } from "@/lib/mock-data";
import { setSession } from "@/lib/session";
import { SchoolAccessCard } from "@/components/SchoolAccessCard";

export const Route = createFileRoute("/pilih-akses")({
  head: () => ({ meta: [{ title: "Pilih Akses · TabunganKu" }] }),
  component: PilihAkses,
});

function PilihAkses() {
  const navigate = useNavigate();
  const [hp, setHp] = useState<string | null>(null);
  const [akses, setAkses] = useState<AksesAkun[]>([]);

  useEffect(() => {
    const h = sessionStorage.getItem("tabunganku_hp");
    if (!h) { navigate({ to: "/login" }); return; }
    setHp(h);
    setAkses(aksesPerHp[h] ?? []);
  }, [navigate]);

  const pilih = (a: AksesAkun) => {
    const mustChange = a.role === "guru" || a.role === "wali_murid";
    setSession({ hp: hp!, akses: a, mustChangePassword: mustChange });
    navigate({ to: mustChange ? "/ubah-password" : "/app/dashboard" });
  };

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
          {akses.map((a, i) => (
            <SchoolAccessCard
              key={i}
              sekolahNama={a.sekolahNama}
              role={a.role}
              onSelect={() => pilih(a)}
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