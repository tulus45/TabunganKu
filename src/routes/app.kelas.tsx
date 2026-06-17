import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Plus, Pencil, PowerOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/DataTable";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { kelasList, guruList, formatRupiah } from "@/lib/mock-data";
import { toast } from "sonner";

export const Route = createFileRoute("/app/kelas")({
  head: () => ({ meta: [{ title: "Manajemen Kelas" }] }),
  component: KelasPage,
});

function KelasPage() {
  const [open, setOpen] = useState(false);
  return (
    <div>
      <div className="mb-5 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
        <div className="min-w-0">
          <h1 className="text-xl font-bold lg:text-2xl">Manajemen Kelas</h1>
          <p className="text-xs text-muted-foreground">Kelola kelas, wali kelas, dan tahun ajaran.</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild><Button><Plus className="mr-1.5 h-4 w-4" /> Tambah Kelas</Button></DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>Tambah Kelas</DialogTitle></DialogHeader>
            <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); setOpen(false); toast.success("Kelas ditambahkan"); }}>
              <div className="space-y-1.5"><Label>Nama Kelas</Label><Input placeholder="1A" /></div>
              <div className="space-y-1.5"><Label>Tingkat</Label><Input placeholder="1" /></div>
              <div className="space-y-1.5"><Label>Tahun Ajaran</Label><Input defaultValue="2024/2025" /></div>
              <DialogFooter><Button type="submit">Simpan</Button></DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>
      <DataTable
        data={kelasList}
        columns={[
          { key: "n", header: "Kelas", render: (k) => <span className="font-medium">{k.nama}</span> },
          { key: "t", header: "Tingkat", render: (k) => k.tingkat },
          { key: "ta", header: "Tahun Ajaran", render: (k) => k.tahunAjaran },
          { key: "g", header: "Wali Kelas", render: (k) => guruList.find((g) => g.id === k.guruId)?.nama ?? "-" },
          { key: "s", header: "Siswa", render: (k) => k.jumlahSiswa },
          { key: "sl", header: "Saldo", render: (k) => formatRupiah(k.totalSaldo) },
          { key: "a", header: "Aksi", render: () => (
            <div className="flex gap-1">
              <Button size="icon" variant="ghost"><Pencil className="h-4 w-4" /></Button>
              <Button size="icon" variant="ghost"><PowerOff className="h-4 w-4 text-destructive" /></Button>
            </div>
          ) },
        ]}
      />
    </div>
  );
}