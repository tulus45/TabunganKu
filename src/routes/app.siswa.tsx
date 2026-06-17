import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Plus, Pencil, History, ArrowDownCircle, ArrowUpCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/DataTable";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PasswordSuggestionField } from "@/components/PasswordSuggestionField";
import { siswaList, kelasList, formatRupiah, generatePassword } from "@/lib/mock-data";
import { toast } from "sonner";

export const Route = createFileRoute("/app/siswa")({
  head: () => ({ meta: [{ title: "Manajemen Siswa" }] }),
  component: SiswaPage,
});

function SiswaPage() {
  const [open, setOpen] = useState(false);
  const [pw, setPw] = useState(generatePassword("WL"));
  return (
    <div>
      <div className="mb-5 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
        <div className="min-w-0">
          <h1 className="text-xl font-bold lg:text-2xl">Manajemen Siswa</h1>
          <p className="text-xs text-muted-foreground">Kelola data siswa dan wali murid.</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild><Button><Plus className="mr-1.5 h-4 w-4" /> Tambah Siswa</Button></DialogTrigger>
          <DialogContent className="max-h-[90vh] overflow-y-auto">
            <DialogHeader><DialogTitle>Tambah Siswa</DialogTitle></DialogHeader>
            <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); setOpen(false); toast.success("Siswa ditambahkan"); }}>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1.5"><Label>Nama Siswa</Label><Input placeholder="Ahmad Maulana" /></div>
                <div className="space-y-1.5"><Label>NIS</Label><Input placeholder="2024001" /></div>
                <div className="space-y-1.5">
                  <Label>Jenis Kelamin</Label>
                  <Select><SelectTrigger><SelectValue placeholder="Pilih" /></SelectTrigger>
                    <SelectContent><SelectItem value="L">Laki-laki</SelectItem><SelectItem value="P">Perempuan</SelectItem></SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label>Kelas</Label>
                  <Select><SelectTrigger><SelectValue placeholder="Kelas" /></SelectTrigger>
                    <SelectContent>{kelasList.map((k) => <SelectItem key={k.id} value={k.id}>{k.nama}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5"><Label>Nama Wali Murid</Label><Input placeholder="Pak Budi" /></div>
                <div className="space-y-1.5"><Label>Nomor HP Wali</Label><Input placeholder="0812xxxx" /></div>
                <div className="space-y-1.5 sm:col-span-2">
                  <Label>Hubungan Wali</Label>
                  <Select><SelectTrigger><SelectValue placeholder="Ayah/Ibu/Wali" /></SelectTrigger>
                    <SelectContent><SelectItem value="ayah">Ayah</SelectItem><SelectItem value="ibu">Ibu</SelectItem><SelectItem value="wali">Wali</SelectItem></SelectContent>
                  </Select>
                </div>
              </div>
              <PasswordSuggestionField label="Default Password Wali Murid" value={pw} onChange={setPw} />
              <DialogFooter><Button type="submit">Simpan</Button></DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>
      <DataTable
        data={siswaList}
        columns={[
          { key: "n", header: "Nama", render: (s) => <span className="font-medium">{s.nama}</span> },
          { key: "nis", header: "NIS", render: (s) => s.nis },
          { key: "k", header: "Kelas", render: (s) => kelasList.find((k) => k.id === s.kelasId)?.nama },
          { key: "w", header: "Wali", render: (s) => s.wali },
          { key: "sl", header: "Saldo", render: (s) => <span className="font-semibold text-primary">{formatRupiah(s.saldo)}</span> },
          { key: "a", header: "Aksi", render: (s) => (
            <div className="flex gap-1">
              <Button asChild size="icon" variant="ghost" title="Riwayat"><Link to="/app/riwayat/$id" params={{ id: s.id }}><History className="h-4 w-4" /></Link></Button>
              <Button asChild size="icon" variant="ghost" title="Setoran"><Link to="/app/input-setoran" search={{ siswa: s.id }}><ArrowDownCircle className="h-4 w-4 text-primary" /></Link></Button>
              <Button asChild size="icon" variant="ghost" title="Penarikan"><Link to="/app/input-penarikan" search={{ siswa: s.id }}><ArrowUpCircle className="h-4 w-4 text-destructive" /></Link></Button>
              <Button size="icon" variant="ghost"><Pencil className="h-4 w-4" /></Button>
            </div>
          ) },
        ]}
      />
    </div>
  );
}