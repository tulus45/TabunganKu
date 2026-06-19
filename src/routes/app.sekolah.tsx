import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Plus, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { DataTable } from "@/components/DataTable";
import { AdBanner } from "@/components/AdBanner";
import { sekolahList, kelasList, siswaList } from "@/lib/mock-data";

export const Route = createFileRoute("/app/sekolah")({
  head: () => ({ meta: [{ title: "Daftar Sekolah" }] }),
  component: () => {
    const [detailSekolah, setDetailSekolah] = useState<typeof sekolahList[number] | null>(null);

    const detailKelas = detailSekolah
      ? kelasList.filter((k) => k.sekolahId === detailSekolah.id).map((k) => ({
          ...k,
          jumlahSiswa: siswaList.filter((sw) => sw.kelasId === k.id).length,
        }))
      : [];
    const detailTotal = detailKelas.reduce((acc, k) => acc + k.jumlahSiswa, 0);

    return (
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
              key: "kelas",
              header: "Jumlah Kelas",
              render: (s) => {
                const n = kelasList.filter((k) => k.sekolahId === s.id).length;
                return <span className="text-sm">{n}</span>;
              },
            },
            {
              key: "siswa",
              header: "Jumlah Siswa",
              render: (s) => {
                const kelas = kelasList.filter((k) => k.sekolahId === s.id);
                const total = kelas.reduce(
                  (acc, k) => acc + siswaList.filter((sw) => sw.kelasId === k.id).length,
                  0,
                );
                return <span className="text-sm">{total}</span>;
              },
            },
            {
              key: "act",
              header: "",
              render: (s) => (
                <Button variant="ghost" size="sm" onClick={() => setDetailSekolah(s)}>
                  <Eye className="mr-1.5 h-4 w-4" />
                  Detail
                </Button>
              ),
            },
          ]}
        />
        <AdBanner />

        <Dialog open={!!detailSekolah} onOpenChange={(open) => !open && setDetailSekolah(null)}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Detail Siswa per Kelas</DialogTitle>
            </DialogHeader>
            {detailSekolah && (
              <div className="space-y-3">
                <div className="text-sm font-medium">{detailSekolah.nama}</div>
                {detailKelas.length === 0 ? (
                  <p className="text-sm text-muted-foreground">Belum ada kelas</p>
                ) : (
                  <div className="divide-y divide-border rounded-md border border-border">
                    {detailKelas.map((k) => (
                      <div key={k.id} className="flex items-center justify-between px-3 py-2 text-sm">
                        <span className="font-medium">{k.nama}</span>
                        <span className="text-muted-foreground">{k.jumlahSiswa} siswa</span>
                      </div>
                    ))}
                    <div className="flex items-center justify-between bg-muted/40 px-3 py-2 text-sm font-semibold">
                      <span>Total</span>
                      <span>{detailTotal} siswa</span>
                    </div>
                  </div>
                )}
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    );
  },
});