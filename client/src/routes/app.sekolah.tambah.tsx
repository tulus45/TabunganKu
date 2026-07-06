import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { SearchableSelect } from "@/components/SearchableSelect";
import { api } from "@/lib/api";
import { getRegencyOptions, provinceOptions } from "@/lib/indonesia-regions";
import { toast } from "sonner";

export const Route = createFileRoute("/app/sekolah/tambah")({
  head: () => ({ meta: [{ title: "Tambah Sekolah" }] }),
  component: TambahSekolah,
});

function TambahSekolah() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "",
    address: "",
    phone: "",
    province: "",
    regency: "",
    adminName: "",
    adminPhone: "",
    adminPassword: "admin123",
  });

  const provinceSelectOptions = provinceOptions.map((province) => ({
    value: province.name,
    label: province.name,
    searchText: `${province.code} ${province.name}`,
  }));

  const regencySelectOptions = getRegencyOptions(form.province).map((regency) => ({
    value: regency.label,
    label: regency.label,
    searchText: `${regency.code} ${regency.name} ${regency.type}`,
  }));

  const save = async (event: React.FormEvent) => {
    event.preventDefault();

    if (!form.province) {
      toast.error("Provinsi wajib dipilih.");
      return;
    }

    if (!form.regency) {
      toast.error("Kabupaten/Kota wajib dipilih.");
      return;
    }

    try {
      await api.createSchool(form);
      toast.success("Sekolah berhasil ditambahkan");
      navigate({ to: "/app/sekolah" });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Gagal menambah sekolah.");
    }
  };

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="text-xl font-bold lg:text-2xl">Tambah Sekolah</h1>
      <form className="mt-5 space-y-4 rounded-2xl border border-border bg-card p-5" onSubmit={save}>
        <div className="space-y-1.5">
          <Label>Nama Sekolah</Label>
          <Input
            placeholder="SD Harapan Bangsa"
            value={form.name}
            onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
          />
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-1.5">
            <Label>Provinsi</Label>
            <SearchableSelect
              value={form.province}
              onChange={(value) => setForm((current) => ({ ...current, province: value, regency: "" }))}
              options={provinceSelectOptions}
              placeholder="Pilih provinsi"
              searchPlaceholder="Cari provinsi..."
              emptyLabel="Provinsi tidak ditemukan."
            />
          </div>
          <div className="space-y-1.5">
            <Label>Kabupaten/Kota</Label>
            <SearchableSelect
              value={form.regency}
              onChange={(value) => setForm((current) => ({ ...current, regency: value }))}
              options={regencySelectOptions}
              placeholder={form.province ? "Pilih kabupaten/kota" : "Pilih provinsi dulu"}
              searchPlaceholder="Cari kabupaten/kota..."
              emptyLabel={form.province ? "Kabupaten/Kota tidak ditemukan." : "Pilih provinsi terlebih dahulu."}
              disabled={!form.province}
            />
          </div>
        </div>


        <div className="space-y-1.5">
          <Label>Alamat</Label>
          <Textarea
            placeholder="Jl. Melati No. 12"
            value={form.address}
            onChange={(event) => setForm((current) => ({ ...current, address: event.target.value }))}
          />
        </div>

        <div className="space-y-1.5">
          <Label>Nomor Telepon</Label>
          <Input
            placeholder="022-1234567"
            value={form.phone}
            onChange={(event) => setForm((current) => ({ ...current, phone: event.target.value }))}
          />
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-1.5">
            <Label>Nama Admin Sekolah</Label>
            <Input
              placeholder="Admin Sekolah"
              value={form.adminName}
              onChange={(event) => setForm((current) => ({ ...current, adminName: event.target.value }))}
            />
          </div>
          <div className="space-y-1.5">
            <Label>Nomor HP Admin</Label>
            <Input
              placeholder="0811xxxx"
              value={form.adminPhone}
              onChange={(event) => setForm((current) => ({ ...current, adminPhone: event.target.value }))}
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label>Password Admin Awal</Label>
          <Input
            value={form.adminPassword}
            onChange={(event) => setForm((current) => ({ ...current, adminPassword: event.target.value }))}
          />
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="outline" onClick={() => navigate({ to: "/app/sekolah" })}>
            Batal
          </Button>
          <Button type="submit">Simpan</Button>
        </div>
      </form>
    </div>
  );
}