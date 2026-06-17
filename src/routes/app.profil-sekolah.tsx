import { createFileRoute } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { sekolahList } from "@/lib/mock-data";
import { School } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/app/profil-sekolah")({
  head: () => ({ meta: [{ title: "Profil Sekolah" }] }),
  component: () => {
    const s = sekolahList[0];
    return (
      <div className="mx-auto max-w-2xl">
        <h1 className="text-xl font-bold lg:text-2xl">Profil Sekolah</h1>
        <form
          className="mt-5 space-y-4 rounded-2xl border border-border bg-card p-5"
          onSubmit={(e) => { e.preventDefault(); toast.success("Perubahan disimpan"); }}
        >
          <div className="flex items-center gap-4">
            <div className="grid h-20 w-20 place-items-center rounded-2xl bg-primary-soft text-primary">
              <School className="h-9 w-9" />
            </div>
            <Button type="button" variant="outline" size="sm">Unggah Logo</Button>
          </div>
          <div className="space-y-1.5"><Label>Nama Sekolah</Label><Input defaultValue={s.nama} /></div>
          <div className="space-y-1.5"><Label>Alamat</Label><Textarea defaultValue={s.alamat} /></div>
          <div className="space-y-1.5"><Label>Nomor Telepon</Label><Input defaultValue={s.telepon} /></div>
          <div className="flex justify-end pt-2">
            <Button type="submit">Simpan Perubahan</Button>
          </div>
        </form>
      </div>
    );
  },
});