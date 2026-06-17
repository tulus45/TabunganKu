import { createFileRoute, Link } from "@tanstack/react-router";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/DataTable";
import { AdBanner } from "@/components/AdBanner";
import { sekolahList, kelasList, siswaList, formatRupiah } from "@/lib/mock-data";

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
          { key: "k", header: "Kelas", render: (s) => kelasList.filter((k) => k.sekolahId === s.id).length },
          { key: "sw", header: "Siswa", render: (s) => siswaList.filter((sw) => sw.sekolahId === s.id).length },
          { key: "sl", header: "Total Saldo", render: (s) => formatRupiah(siswaList.filter((sw) => sw.sekolahId === s.id).reduce((a, b) => a + b.saldo, 0)) },
        ]}
      />
      <AdBanner />
    </div>
  ),
});