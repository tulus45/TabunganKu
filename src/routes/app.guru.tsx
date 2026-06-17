import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Plus, Pencil, KeyRound, PowerOff, UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/DataTable";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PasswordSuggestionField } from "@/components/PasswordSuggestionField";
import { guruList, kelasList, generatePassword } from "@/lib/mock-data";
import { toast } from "sonner";

export const Route = createFileRoute("/app/guru")({
  head: () => ({ meta: [{ title: "Manajemen Guru" }] }),
  component: GuruPage,
});

function GuruPage() {
  const [open, setOpen] = useState(false);
  const [pw, setPw] = useState(generatePassword());
  return (
    <div>
      <div className="mb-5 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
        <div className="min-w-0">
          <h1 className="text-xl font-bold lg:text-2xl">Manajemen Guru</h1>
          <p className="text-xs text-muted-foreground">Tambah guru dan tugaskan ke kelas.</p>
        </div>
        <div className="flex shrink-0 gap-2">
          <Button asChild variant="outline"><Link to="/app/assign-guru"><UserPlus className="mr-1.5 h-4 w-4" />Assign Kelas</Link></Button>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild><Button><Plus className="mr-1.5 h-4 w-4" /> Tambah Guru</Button></DialogTrigger>
            <DialogContent>
              <DialogHeader><DialogTitle>Tambah Guru</DialogTitle></DialogHeader>
              <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); setOpen(false); toast.success("Guru ditambahkan"); }}>
                <div className="space-y-1.5"><Label>Nama Guru</Label><Input placeholder="Bu Siti" /></div>
                <div className="space-y-1.5"><Label>Nomor HP</Label><Input placeholder="0812xxxx" /></div>
                <div className="space-y-1.5">
                  <Label>Kelas yang Dipegang</Label>
                  <Select>
                    <SelectTrigger><SelectValue placeholder="Pilih kelas" /></SelectTrigger>
                    <SelectContent>{kelasList.map((k) => <SelectItem key={k.id} value={k.id}>{k.nama}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <PasswordSuggestionField value={pw} onChange={setPw} />
                <DialogFooter><Button type="submit">Simpan</Button></DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>
      <DataTable
        data={guruList}
        columns={[
          { key: "n", header: "Nama", render: (g) => <span className="font-medium">{g.nama}</span> },
          { key: "hp", header: "Nomor HP", render: (g) => g.hp },
          { key: "k", header: "Kelas", render: (g) => g.kelas.join(", ") },
          { key: "s", header: "Status", render: (g) => (
            <span className={`inline-flex rounded-full px-2 py-0.5 text-xs ${g.aktif ? "bg-primary-soft text-primary" : "bg-muted text-muted-foreground"}`}>
              {g.aktif ? "Aktif" : "Nonaktif"}
            </span>
          ) },
          { key: "a", header: "Aksi", render: () => (
            <div className="flex gap-1">
              <Button size="icon" variant="ghost"><Pencil className="h-4 w-4" /></Button>
              <Button size="icon" variant="ghost"><KeyRound className="h-4 w-4" /></Button>
              <Button size="icon" variant="ghost"><PowerOff className="h-4 w-4 text-destructive" /></Button>
            </div>
          ) },
        ]}
      />
    </div>
  );
}