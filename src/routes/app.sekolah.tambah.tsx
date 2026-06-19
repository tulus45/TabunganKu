import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { sekolahList } from "@/lib/mock-data";

export const Route = createFileRoute("/app/sekolah/tambah")({
  head: () => ({ meta: [{ title: "Tambah Sekolah" }] }),
  component: TambahSekolah,
});

function TambahSekolah() {
  const navigate = useNavigate();
  const [nama, setNama] = useState("");
  const [alamat, setAlamat] = useState("");
  const [telepon, setTelepon] = useState("");
  const [email, setEmail] = useState("");
  return (
    <div className="mx-auto max-w-xl">
      <h1 className="text-xl font-bold lg:text-2xl">Tambah Sekolah</h1>
      <form
        className="mt-5 space-y-4 rounded-2xl border border-border bg-card p-5"
        onSubmit={(e) => {
          e.preventDefault();
          if (!nama.trim()) { toast.error("Nama sekolah wajib diisi"); return; }
          sekolahList.push({
            id: "s" + (sekolahList.length + 1) + "-" + Date.now().toString(36),
            nama: nama.trim(),
            alamat: alamat.trim(),
            telepon: telepon.trim(),
          });
          toast.success("Sekolah berhasil ditambahkan");
          navigate({ to: "/app/sekolah" });
        }}
      >
        <div className="space-y-1.5"><Label>Nama Sekolah</Label><Input placeholder="SD Harapan Bangsa" value={nama} onChange={(e) => setNama(e.target.value)} /></div>
        <div className="space-y-1.5"><Label>Alamat</Label><Textarea placeholder="Jl. Melati No. 12" value={alamat} onChange={(e) => setAlamat(e.target.value)} /></div>
        <div className="space-y-1.5"><Label>Nomor Telepon</Label><Input placeholder="022-1234567" value={telepon} onChange={(e) => setTelepon(e.target.value)} /></div>
        <div className="space-y-1.5"><Label>Email Admin</Label><Input type="email" placeholder="admin@sekolah.id" value={email} onChange={(e) => setEmail(e.target.value)} /></div>
        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="outline" onClick={() => navigate({ to: "/app/sekolah" })}>Batal</Button>
          <Button type="submit">Simpan</Button>
        </div>
      </form>
    </div>
  );
}