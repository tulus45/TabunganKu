import { createFileRoute, Link } from "@tanstack/react-router";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/DataTable";
import { AdBanner } from "@/components/AdBanner";
import { sekolahList, kelasList, siswaList } from "@/lib/mock-data";

export const Route = createFileRoute("/app/sekolah")({
  head: () => ({ meta: [{ title: "Daftar Sekolah" }] }),
  component: () => (
    <div>
      <div className="mb-5 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
        <div className="min-w-0">
          <h1 className="text-xl font-bold lg:text-2xl">Daftar Sekolah</h1>
          <p className="text-xs text-muted-foreground">Kelola sekolah yang terdaftar di TabunganKu.</p>
        </div>
        <Button asChild><Link to="/app/sekolah/tambah"><Plus className="mr-1.5 h-4 w-4" /> Tambah</Link></Button>
      </div>
      <DataTable
        data={sekolahList}
        columns={[
          { key: "n", header: "Nama Sekolah", render: (s) => <span className="font-medium">{s.nama}</span> },
          { key: "a", header: "Alamat", render: (s) => s.alamat },
          {
            key: "sw",
            header: "Jumlah Siswa per Kelas",
            render: (s) => {
              const kelas = kelasList.filter((k) => k.sekolahId === s.id);
              if (kelas.length === 0) return <span className="text-muted-foreground">Belum ada kelas</span>;
              const total = kelas.reduce(
                (acc, k) => acc + siswaList.filter((sw) => sw.kelasId === k.id).length,
                0,
              );
              return (
                <div className="flex flex-wrap items-center gap-1.5">
                  {kelas.map((k) => {
                    const n = siswaList.filter((sw) => sw.kelasId === k.id).length;
                    return (
                      <span
                        key={k.id}
                        className="inline-flex items-center gap-1 rounded-md border border-border bg-muted/40 px-2 py-0.5 text-xs"
                      >
                        <span className="font-medium">{k.nama}</span>
                        <span className="text-muted-foreground">{n}</span>
                      </span>
                    );
                  })}
                  <span className="ml-1 text-xs font-semibold">Total: {total}</span>
                </div>
              );
            },
          },
        ]}
      />
      <AdBanner />
    </div>
  ),
});