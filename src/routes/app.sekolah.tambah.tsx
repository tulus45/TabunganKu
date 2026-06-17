import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";

export const Route = createFileRoute("/app/sekolah/tambah")({
  head: () => ({ meta: [{ title: "Tambah Sekolah" }] }),
  component: TambahSekolah,
});

function TambahSekolah() {
  const navigate = useNavigate();
  return (
    <div className="mx-auto max-w-xl">
      <h1 className="text-xl font-bold lg:text-2xl">Tambah Sekolah</h1>
      <form
        className="mt-5 space-y-4 rounded-2xl border border-border bg-card p-5"
        onSubmit={(e) => { e.preventDefault(); toast.success("Sekolah berhasil ditambahkan"); navigate({ to: "/app/sekolah" }); }}
      >
        <div className="space-y-1.5"><Label>Nama Sekolah</Label><Input placeholder="SD Harapan Bangsa" /></div>
        <div className="space-y-1.5"><Label>Alamat</Label><Textarea placeholder="Jl. Melati No. 12" /></div>
        <div className="space-y-1.5"><Label>Nomor Telepon</Label><Input placeholder="022-1234567" /></div>
        <div className="space-y-1.5"><Label>Email Admin</Label><Input type="email" placeholder="admin@sekolah.id" /></div>
        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="outline" onClick={() => navigate({ to: "/app/sekolah" })}>Batal</Button>
          <Button type="submit">Simpan</Button>
        </div>
      </form>
    </div>
  );
}