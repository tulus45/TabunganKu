import { createFileRoute } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { guruList, kelasList } from "@/lib/mock-data";
import { toast } from "sonner";

export const Route = createFileRoute("/app/assign-guru")({
  head: () => ({ meta: [{ title: "Assign Guru ke Kelas" }] }),
  component: () => (
    <div className="mx-auto max-w-3xl">
      <h1 className="text-xl font-bold lg:text-2xl">Assign Guru ke Kelas</h1>
      <p className="text-xs text-muted-foreground">Atur guru pemegang setiap kelas.</p>

      <form
        className="mt-5 grid gap-3 rounded-2xl border border-border bg-card p-5 sm:grid-cols-2"
        onSubmit={(e) => { e.preventDefault(); toast.success("Tugas guru disimpan"); }}
      >
        <div className="space-y-1.5">
          <Label>Pilih Guru</Label>
          <Select><SelectTrigger><SelectValue placeholder="Guru" /></SelectTrigger>
            <SelectContent>{guruList.map((g) => <SelectItem key={g.id} value={g.id}>{g.nama}</SelectItem>)}</SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label>Pilih Kelas</Label>
          <Select><SelectTrigger><SelectValue placeholder="Kelas" /></SelectTrigger>
            <SelectContent>{kelasList.map((k) => <SelectItem key={k.id} value={k.id}>{k.nama}</SelectItem>)}</SelectContent>
          </Select>
        </div>
        <div className="sm:col-span-2 flex justify-end"><Button type="submit">Simpan</Button></div>
      </form>

      <h2 className="mt-6 text-sm font-bold">Penugasan Saat Ini</h2>
      <div className="mt-2 overflow-x-auto rounded-2xl border border-border bg-card">
        <table className="w-full text-sm">
          <thead className="bg-muted/50 text-xs uppercase text-muted-foreground"><tr><th className="px-4 py-3 text-left">Guru</th><th className="px-4 py-3 text-left">Kelas</th></tr></thead>
          <tbody className="divide-y divide-border">
            {guruList.map((g) => (
              <tr key={g.id}><td className="px-4 py-3 font-medium">{g.nama}</td><td className="px-4 py-3">{g.kelas.join(", ")}</td></tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  ),
});