import { createFileRoute } from "@tanstack/react-router";
import { StudentCard } from "@/components/StudentCard";
import { siswaList, kelasList } from "@/lib/mock-data";

export const Route = createFileRoute("/app/siswa-guru")({
  head: () => ({ meta: [{ title: "Siswa Saya" }] }),
  component: () => (
    <div>
      <h1 className="text-xl font-bold lg:text-2xl">Siswa Saya</h1>
      <p className="text-xs text-muted-foreground">Daftar siswa kelas yang Anda pegang.</p>
      <div className="mt-5 grid gap-2 sm:grid-cols-2">
        {siswaList.map((s) => {
          const k = kelasList.find((x) => x.id === s.kelasId);
          return <StudentCard key={s.id} id={s.id} nama={s.nama} kelas={k?.nama ?? ""} saldo={s.saldo} />;
        })}
      </div>
    </div>
  ),
});