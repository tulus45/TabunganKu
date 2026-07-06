import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { MessageCircle, School as SchoolIcon, X } from "lucide-react";
import { toast } from "sonner";
import { SearchableSelect } from "@/components/SearchableSelect";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { api, type School } from "@/lib/api";
import { getRegencyOptions, provinceOptions } from "@/lib/indonesia-regions";
import { formatTanggal } from "@/lib/mock-data";
import { getSession, setSession } from "@/lib/session";

export const Route = createFileRoute("/app/profil-sekolah")({
  head: () => ({ meta: [{ title: "Profil Sekolah" }] }),
  component: ProfilSekolahPage,
});

const MAX_LOGO_SIZE = 320;
const MAX_LOGO_DATA_URL_LENGTH = 1_500_000;
const SUPER_ADMIN_WHATSAPP = "085111344717";

const provinceSelectOptions = provinceOptions.map((province) => ({
  value: province.name,
  label: province.name,
  searchText: `${province.code} ${province.name}`,
}));

function normalizeWhatsAppPhone(phone: string) {
  const digits = String(phone ?? "").replace(/\D/g, "");
  if (!digits) {
    return "";
  }

  if (digits.startsWith("62")) {
    return digits;
  }

  if (digits.startsWith("0")) {
    return `62${digits.slice(1)}`;
  }

  if (digits.startsWith("8")) {
    return `62${digits}`;
  }

  return digits;
}

async function resizeLogo(file: File) {
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Gagal membaca file gambar."));
    reader.onload = () => {
      if (typeof reader.result !== "string") {
        reject(new Error("Format gambar tidak didukung."));
        return;
      }
      resolve(reader.result);
    };
    reader.readAsDataURL(file);
  });

  return new Promise<string>((resolve, reject) => {
    const image = new Image();
    image.onerror = () => reject(new Error("Gagal memproses gambar logo."));
    image.onload = () => {
      const longestSide = Math.max(image.naturalWidth, image.naturalHeight);
      const scale = longestSide > MAX_LOGO_SIZE ? MAX_LOGO_SIZE / longestSide : 1;
      const width = Math.max(1, Math.round(image.naturalWidth * scale));
      const height = Math.max(1, Math.round(image.naturalHeight * scale));
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;

      const context = canvas.getContext("2d");
      if (!context) {
        reject(new Error("Browser tidak mendukung resize gambar."));
        return;
      }

      context.imageSmoothingEnabled = true;
      context.imageSmoothingQuality = "high";
      context.clearRect(0, 0, width, height);
      context.drawImage(image, 0, 0, width, height);
      const resizedDataUrl = canvas.toDataURL("image/webp", 0.82);
      if (resizedDataUrl.length > MAX_LOGO_DATA_URL_LENGTH) {
        reject(new Error("Ukuran logo masih terlalu besar setelah diperkecil. Coba gunakan gambar yang lebih ringan."));
        return;
      }

      resolve(resizedDataUrl);
    };
    image.src = dataUrl;
  });
}

function hasPendingAdminChange(school: School | null) {
  if (!school) {
    return false;
  }

  return Boolean(school.pendingAdminName?.trim() || school.pendingAdminPhone?.trim() || school.pendingAdminRequestedAt);
}

function ProfilSekolahPage() {
  const session = getSession();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [school, setSchool] = useState<School | null>(null);
  const [isProcessingLogo, setIsProcessingLogo] = useState(false);
  const [isSubmittingAdminRequest, setIsSubmittingAdminRequest] = useState(false);
  const [form, setForm] = useState({
    name: "",
    address: "",
    phone: "",
    province: "",
    regency: "",
    district: "",
    logoUrl: "",
  });
  const [adminChangeRequest, setAdminChangeRequest] = useState({
    newAdminName: "",
    newAdminPhone: "",
    note: "",
  });

  const regencySelectOptions = getRegencyOptions(form.province).map((regency) => ({
    value: regency.label,
    label: regency.label,
    searchText: `${regency.code} ${regency.name} ${regency.type}`,
  }));

  useEffect(() => {
    if (!session?.access.schoolId) return;
    api.getSchool(session.access.schoolId)
      .then((nextSchool) => {
        setSchool(nextSchool);
        setForm({
          name: nextSchool.name,
          address: nextSchool.address,
          phone: nextSchool.phone,
          province: nextSchool.province ?? "",
          regency: nextSchool.regency ?? "",
          district: nextSchool.district ?? "",
          logoUrl: nextSchool.logoUrl ?? "",
        });
        setAdminChangeRequest({
          newAdminName: nextSchool.pendingAdminName ?? "",
          newAdminPhone: nextSchool.pendingAdminPhone ?? "",
          note: nextSchool.pendingAdminNote ?? "",
        });
      })
      .catch((error) => toast.error(error instanceof Error ? error.message : "Gagal memuat profil sekolah."));
  }, [session?.access.schoolId]);

  const handleLogoChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("File yang dipilih harus berupa gambar.");
      return;
    }

    try {
      setIsProcessingLogo(true);
      const resizedLogoUrl = await resizeLogo(file);
      setForm((current) => ({ ...current, logoUrl: resizedLogoUrl }));
      toast.success("Logo siap disimpan.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Gagal memproses logo.");
    } finally {
      setIsProcessingLogo(false);
    }
  };

  const submitAdminChangeRequest = async () => {
    if (!school) {
      return;
    }

    if (!adminChangeRequest.newAdminName.trim()) {
      toast.error("Nama admin baru wajib diisi.");
      return;
    }

    if (!adminChangeRequest.newAdminPhone.trim()) {
      toast.error("Nomor HP admin baru wajib diisi.");
      return;
    }

    const superAdminPhone = normalizeWhatsAppPhone(SUPER_ADMIN_WHATSAPP);
    if (!superAdminPhone) {
      toast.error("Nomor WhatsApp Super Admin belum valid.");
      return;
    }

    try {
      setIsSubmittingAdminRequest(true);
      const updatedSchool = await api.submitSchoolAdminChangeRequest(school.id, {
        newAdminName: adminChangeRequest.newAdminName.trim(),
        newAdminPhone: adminChangeRequest.newAdminPhone.trim(),
        note: adminChangeRequest.note.trim(),
      });

      setSchool(updatedSchool);
      setAdminChangeRequest({
        newAdminName: updatedSchool.pendingAdminName ?? "",
        newAdminPhone: updatedSchool.pendingAdminPhone ?? "",
        note: updatedSchool.pendingAdminNote ?? "",
      });

      const currentAdminPhone = updatedSchool.adminPhone?.trim() || "-";
      const lines = [
        "Halo Super Admin TabunganKu,",
        "",
        "Saya mengajukan perubahan data admin sekolah.",
        `Sekolah: ${updatedSchool.name}`,
        `Nama admin lama: ${updatedSchool.adminName || "-"}`,
        `Nomor HP admin lama: ${currentAdminPhone}`,
        `Nama admin baru: ${updatedSchool.pendingAdminName?.trim() || adminChangeRequest.newAdminName.trim()}`,
        `Nomor HP admin baru: ${updatedSchool.pendingAdminPhone?.trim() || adminChangeRequest.newAdminPhone.trim()}`,
      ];

      const nextNote = updatedSchool.pendingAdminNote?.trim() || adminChangeRequest.note.trim();
      if (nextNote) {
        lines.push(`Catatan: ${nextNote}`);
      }

      lines.push("", "Mohon diproses. Permintaan ini dikirim oleh admin sekolah melalui akun yang sedang aktif.");

      if (typeof window !== "undefined") {
        window.open(`https://wa.me/${superAdminPhone}?text=${encodeURIComponent(lines.join("\n"))}`, "_blank", "noopener,noreferrer");
      }

      toast.success("Permintaan perubahan admin tersimpan dan WhatsApp ke Super Admin dibuka.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Gagal mengirim permintaan perubahan admin.");
    } finally {
      setIsSubmittingAdminRequest(false);
    }
  };

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!school) return;

    if (!form.province) {
      toast.error("Provinsi wajib dipilih.");
      return;
    }

    if (!form.regency) {
      toast.error("Kabupaten/Kota wajib dipilih.");
      return;
    }

    try {
      const updated = await api.updateSchool(school.id, form);
      setSchool(updated);
      setForm({
        name: updated.name,
        address: updated.address,
        phone: updated.phone,
        province: updated.province ?? "",
        regency: updated.regency ?? "",
        district: updated.district ?? "",
        logoUrl: updated.logoUrl ?? "",
      });
      setAdminChangeRequest({
        newAdminName: updated.pendingAdminName ?? "",
        newAdminPhone: updated.pendingAdminPhone ?? "",
        note: updated.pendingAdminNote ?? "",
      });
      if (session?.access.schoolId === updated.id) {
        setSession({
          ...session,
          access: {
            ...session.access,
            schoolName: updated.name,
            schoolLogoUrl: updated.logoUrl ?? "",
          },
        });
      }
      toast.success("Perubahan disimpan");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Gagal menyimpan perubahan.");
    }
  };

  const pendingRequestExists = hasPendingAdminChange(school);

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="text-xl font-bold lg:text-2xl">Profil Sekolah</h1>
      <form className="mt-5 space-y-4 rounded-2xl border border-border bg-card p-5" onSubmit={save}>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <div className="relative h-24 w-24 shrink-0">
            <div className="grid h-full w-full place-items-center overflow-hidden rounded-2xl border border-border bg-primary-soft/40 text-primary">
              {form.logoUrl ? (
                <img
                  src={form.logoUrl}
                  alt={`Logo ${form.name || school?.name || "sekolah"}`}
                  className="h-full w-full object-contain p-2"
                />
              ) : (
                <SchoolIcon className="h-10 w-10" />
              )}
            </div>
            <button
              type="button"
              className="absolute inset-0 rounded-2xl focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none"
              onClick={() => fileInputRef.current?.click()}
              disabled={isProcessingLogo}
              aria-label={form.logoUrl ? "Ganti logo sekolah" : "Unggah logo sekolah"}
            >
              <span className="absolute inset-x-1 bottom-1 rounded-md bg-background/90 px-1.5 py-1 text-[10px] font-medium text-foreground shadow-sm backdrop-blur-sm transition hover:bg-background">
                {isProcessingLogo ? "Memproses..." : form.logoUrl ? "Ganti Logo" : "Unggah Logo"}
              </span>
            </button>
            {form.logoUrl ? (
              <Button
                type="button"
                variant="secondary"
                size="icon"
                className="absolute -right-1 -top-1 z-10 h-7 w-7 rounded-full border border-border bg-background/95 shadow-sm"
                onClick={() => setForm((current) => ({ ...current, logoUrl: "" }))}
                aria-label="Hapus logo sekolah"
              >
                <X className="h-3.5 w-3.5" />
              </Button>
            ) : null}
          </div>
          <div className="space-y-2">
            <p className="text-xs text-muted-foreground">
              Klik area logo untuk unggah atau ganti. Gambar ukuran berapa pun akan diperkecil otomatis dan tetap proporsional.
            </p>
            <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleLogoChange} />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label>Nama Sekolah</Label>
          <Input value={form.name} onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))} />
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

        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-1.5">
            <Label>Kecamatan / Distrik</Label>
            <Input
              placeholder="Contoh: Banjarsari"
              value={form.district}
              onChange={(event) => setForm((current) => ({ ...current, district: event.target.value }))}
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
        </div>

        <div className="space-y-1.5">
          <Label>Alamat</Label>
          <Textarea value={form.address} onChange={(event) => setForm((current) => ({ ...current, address: event.target.value }))} />
        </div>

        <div className="rounded-2xl border border-border/70 bg-muted/20 p-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-1.5">
              <Label>Nama Admin Sekolah</Label>
              <Input value={school?.adminName || "-"} readOnly className="bg-muted/40" />
            </div>
            <div className="space-y-1.5">
              <Label>Nomor HP Admin</Label>
              <Input value={school?.adminPhone || "-"} readOnly className="bg-muted/40" />
            </div>
          </div>

          {pendingRequestExists ? (
            <div className="mt-4 rounded-xl border border-primary/20 bg-primary-soft/30 p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="text-sm font-semibold">Permintaan Tersimpan</h2>
                </div>
                <div className="rounded-xl bg-background/80 px-3 py-2 text-right text-xs">
                  <div className="text-muted-foreground">Dikirim</div>
                  <div className="font-medium">{school?.pendingAdminRequestedAt ? formatTanggal(school.pendingAdminRequestedAt) : "-"}</div>
                </div>
              </div>

              <div className="mt-4 grid gap-4 md:grid-cols-2">
                <div className="space-y-1">
                  <div className="text-xs text-muted-foreground">Nama admin baru</div>
                  <div className="font-medium">{school?.pendingAdminName || "-"}</div>
                </div>
                <div className="space-y-1">
                  <div className="text-xs text-muted-foreground">Nomor HP admin baru</div>
                  <div className="font-medium">{school?.pendingAdminPhone || "-"}</div>
                </div>
                <div className="space-y-1 md:col-span-2">
                  <div className="text-xs text-muted-foreground">Pengirim permintaan</div>
                  <div className="font-medium">
                    {[school?.pendingAdminRequestedByName, school?.pendingAdminRequestedByPhone].filter(Boolean).join(" Â· ") || "-"}
                  </div>
                </div>
                {school?.pendingAdminNote ? (
                  <div className="space-y-1 md:col-span-2">
                    <div className="text-xs text-muted-foreground">Catatan</div>
                    <div className="text-sm leading-6">{school.pendingAdminNote}</div>
                  </div>
                ) : null}
              </div>
            </div>
          ) : null}

          <div className="mt-4 rounded-xl border border-border/70 bg-card p-4">
            <div className="space-y-1">
              <h2 className="text-sm font-semibold">Permintaan Ganti Admin</h2>
            </div>

            <div className="mt-4 grid gap-4 md:grid-cols-2">
              <div className="space-y-1.5">
                <Label>Nama Admin Baru</Label>
                <Input
                  placeholder="Nama admin baru"
                  value={adminChangeRequest.newAdminName}
                  onChange={(event) => setAdminChangeRequest((current) => ({ ...current, newAdminName: event.target.value }))}
                />
              </div>
              <div className="space-y-1.5">
                <Label>Nomor HP Admin Baru</Label>
                <Input
                  placeholder="0812xxxx"
                  value={adminChangeRequest.newAdminPhone}
                  onChange={(event) => setAdminChangeRequest((current) => ({ ...current, newAdminPhone: event.target.value }))}
                />
              </div>
            </div>

            <div className="mt-4 space-y-1.5">
              <Label>Catatan</Label>
              <Textarea
                placeholder="Contoh: nomor lama sudah tidak aktif per bulan ini"
                value={adminChangeRequest.note}
                onChange={(event) => setAdminChangeRequest((current) => ({ ...current, note: event.target.value }))}
              />
            </div>

            <div className="mt-4 flex justify-end">
              <Button type="button" variant="outline" onClick={() => void submitAdminChangeRequest()} disabled={isSubmittingAdminRequest}>
                <MessageCircle className="mr-2 h-4 w-4" />
                {isSubmittingAdminRequest ? "Menyimpan Permintaan..." : "Kirim Permintaan ke Super Admin"}
              </Button>
            </div>
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <Button type="submit" disabled={isProcessingLogo || isSubmittingAdminRequest}>Simpan Perubahan</Button>
        </div>
      </form>
    </div>
  );
}
