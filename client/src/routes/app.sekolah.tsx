import { createFileRoute, Link, Outlet, useRouterState } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { KeyRound, MessageCircle, PencilLine, Plus, Search, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { DataTable } from "@/components/DataTable";
import { AdBanner } from "@/components/AdBanner";
import { SearchableSelect } from "@/components/SearchableSelect";
import { PasswordSuggestionField } from "@/components/PasswordSuggestionField";
import { api, type School } from "@/lib/api";
import { getRegencyOptions, provinceOptions } from "@/lib/indonesia-regions";
import { formatTanggal, generatePassword } from "@/lib/mock-data";
import { toast } from "sonner";

type EditSchoolForm = {
  name: string;
  address: string;
  phone: string;
  province: string;
  regency: string;
  adminName: string;
  adminPhone: string;
  adminPassword: string;
  resetAdminPassword: boolean;
};

type SubmitResult = {
  passwordToShare: string;
  shouldSharePassword: boolean;
  adminName: string;
  adminPhone: string;
  passwordWasReset: boolean;
  approvePendingAdminChange: boolean;
  requestWasApproved: boolean;
};

const provinceSelectOptions = provinceOptions.map((province) => ({
  value: province.name,
  label: province.name,
  searchText: `${province.code} ${province.name}`,
}));

function createEditForm(school?: School | null): EditSchoolForm {
  const hasAdmin = Boolean(school?.adminUserId);
  const suggestedAdminName = school?.pendingAdminName?.trim() || school?.adminName || "";
  const suggestedAdminPhone = school?.pendingAdminPhone?.trim() || school?.adminPhone || "";

  return {
    name: school?.name ?? "",
    address: school?.address ?? "",
    phone: school?.phone ?? "",
    province: school?.province ?? "",
    regency: school?.regency ?? "",
    adminName: suggestedAdminName,
    adminPhone: suggestedAdminPhone,
    adminPassword: hasAdmin ? "" : school ? generatePassword() : "",
    resetAdminPassword: !hasAdmin && Boolean(school),
  };
}

function hasPendingAdminChange(school?: School | null) {
  return Boolean(school?.pendingAdminName?.trim() || school?.pendingAdminPhone?.trim() || school?.pendingAdminRequestedAt);
}

function isMoreThanSixMonthsAgo(value?: string | null) {
  if (!value) {
    return false;
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return false;
  }

  const threshold = new Date();
  threshold.setMonth(threshold.getMonth() - 6);
  return date < threshold;
}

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

function sendAdminWhatsAppMessage({
  schoolName,
  adminName,
  adminPhone,
  password,
  passwordWasReset,
  requestWasApproved,
}: {
  schoolName: string;
  adminName: string;
  adminPhone: string;
  password: string;
  passwordWasReset: boolean;
  requestWasApproved: boolean;
}) {
  const normalizedPhone = normalizeWhatsAppPhone(adminPhone);
  if (!normalizedPhone) {
    toast.error("Nomor admin sekolah belum valid untuk WhatsApp.");
    return false;
  }

  const lines = [`Halo ${adminName || "Admin Sekolah"},`, ""];

  if (requestWasApproved) {
    lines.push(`Permintaan perubahan admin untuk ${schoolName} sudah disetujui.`);
    lines.push(`Nomor login baru: ${adminPhone}`);
  } else {
    lines.push(`Berikut akses TabunganKu untuk ${schoolName}:`);
    lines.push(`Nomor login: ${adminPhone}`);
  }

  if (password) {
    lines.push(`Password: ${password}`);
  } else {
    lines.push("Password: gunakan password terakhir yang sudah diberikan oleh Super Admin.");
  }

  if (requestWasApproved) {
    lines.push("Silakan gunakan nomor baru di atas untuk login ke TabunganKu.");
  }

  if (passwordWasReset) {
    lines.push("Setelah login, segera ganti password Anda demi keamanan akun.");
  }

  lines.push("", "Salam,", "Super Admin TabunganKu");

  if (typeof window !== "undefined") {
    window.open(`https://wa.me/${normalizedPhone}?text=${encodeURIComponent(lines.join("\n"))}`, "_blank", "noopener,noreferrer");
    return true;
  }

  return false;
}

function LastTransactionCell({ school }: { school: School }) {
  if (!school.lastTransactionAt) {
    return <span className="text-muted-foreground">Belum ada transaksi</span>;
  }

  const isStale = isMoreThanSixMonthsAgo(school.lastTransactionAt);

  return (
    <div className="space-y-1">
      <div>{formatTanggal(school.lastTransactionAt)}</div>
      {isStale ? <Badge variant="destructive">Lebih dari 6 bulan</Badge> : null}
    </div>
  );
}

export const Route = createFileRoute("/app/sekolah")({
  head: () => ({ meta: [{ title: "Daftar Sekolah" }] }),
  component: SekolahPage,
});

function SekolahPage() {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const isTambahPage = pathname === "/app/sekolah/tambah";
  const [schools, setSchools] = useState<School[]>([]);
  const [search, setSearch] = useState("");
  const [editingSchool, setEditingSchool] = useState<School | null>(null);
  const [deletingSchool, setDeletingSchool] = useState<School | null>(null);
  const [editForm, setEditForm] = useState<EditSchoolForm>(createEditForm());
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isLoadingEditDetail, setIsLoadingEditDetail] = useState(false);

  useEffect(() => {
    if (isTambahPage) {
      return;
    }

    api.getSchools().then(setSchools).catch((error) => toast.error(error instanceof Error ? error.message : "Gagal memuat daftar sekolah."));
  }, [isTambahPage]);

  const filteredSchools = useMemo(() => {
    const keyword = search.trim().toLowerCase();
    if (!keyword) {
      return schools;
    }

    return schools.filter((school) => {
      const haystack = [school.name, school.regency, school.province, school.address, school.phone]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return haystack.includes(keyword);
    });
  }, [schools, search]);

  const regencySelectOptions = useMemo(
    () =>
      getRegencyOptions(editForm.province).map((regency) => ({
        value: regency.label,
        label: regency.label,
        searchText: `${regency.code} ${regency.name} ${regency.type}`,
      })),
    [editForm.province],
  );

  const openEditDialog = async (school: School) => {
    try {
      setIsLoadingEditDetail(true);
      const detail = await api.getSchool(school.id);
      setEditingSchool(detail);
      setEditForm(createEditForm(detail));
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Gagal memuat detail sekolah.");
    } finally {
      setIsLoadingEditDetail(false);
    }
  };

  const closeEditDialog = () => {
    if (isSaving || isLoadingEditDetail) {
      return;
    }

    setEditingSchool(null);
    setEditForm(createEditForm());
  };

  const openDeleteDialog = (school: School) => {
    setDeletingSchool(school);
  };

  const closeDeleteDialog = () => {
    if (isDeleting) {
      return;
    }

    setDeletingSchool(null);
  };

  const toggleAdminPasswordReset = () => {
    setEditForm((current) => {
      if (current.resetAdminPassword) {
        return { ...current, resetAdminPassword: false, adminPassword: "" };
      }

      return {
        ...current,
        resetAdminPassword: true,
        adminPassword: current.adminPassword || generatePassword(),
      };
    });
  };

  const validateEditForm = ({ sendViaWhatsApp = false }: { sendViaWhatsApp?: boolean } = {}) => {
    if (!editingSchool) {
      return null;
    }

    if (!editForm.name.trim()) {
      toast.error("Nama sekolah wajib diisi.");
      return null;
    }

    if (!editForm.province) {
      toast.error("Provinsi wajib dipilih.");
      return null;
    }

    if (!editForm.regency) {
      toast.error("Kabupaten/Kota wajib dipilih.");
      return null;
    }

    const hasExistingAdmin = Boolean(editingSchool.adminUserId);
    const hasAdminInput = Boolean(
      editForm.adminName.trim() || editForm.adminPhone.trim() || editForm.adminPassword.trim() || editForm.resetAdminPassword,
    );
    const hasPendingRequest = hasPendingAdminChange(editingSchool);
    const pendingAdminName = String(editingSchool.pendingAdminName ?? "").trim();
    const pendingAdminPhone = String(editingSchool.pendingAdminPhone ?? "").trim();
    const adminMatchesPending =
      hasPendingRequest &&
      editForm.adminName.trim() === pendingAdminName &&
      editForm.adminPhone.trim() === pendingAdminPhone;

    if (hasExistingAdmin || hasAdminInput) {
      if (!editForm.adminName.trim()) {
        toast.error("Nama admin sekolah wajib diisi.");
        return null;
      }

      if (!editForm.adminPhone.trim()) {
        toast.error("Nomor HP admin sekolah wajib diisi.");
        return null;
      }
    }

    let passwordToShare = editForm.adminPassword.trim();
    let passwordWasReset = editForm.resetAdminPassword;

    if (sendViaWhatsApp && hasExistingAdmin && adminMatchesPending && !passwordWasReset && !passwordToShare) {
      passwordToShare = generatePassword();
      passwordWasReset = true;
    }

    if ((!hasExistingAdmin && hasAdminInput) || passwordWasReset) {
      if (!passwordToShare) {
        toast.error("Password admin wajib diisi.");
        return null;
      }

      if (passwordToShare.length < 6) {
        toast.error("Password admin minimal 6 karakter.");
        return null;
      }
    }

    return {
      passwordToShare,
      shouldSharePassword: Boolean(passwordToShare) && (!hasExistingAdmin || passwordWasReset),
      adminName: editForm.adminName.trim(),
      adminPhone: editForm.adminPhone.trim(),
      passwordWasReset,
      approvePendingAdminChange: adminMatchesPending,
      requestWasApproved: adminMatchesPending,
    } satisfies SubmitResult;
  };

  const persistEdit = async ({ sendViaWhatsApp = false }: { sendViaWhatsApp?: boolean } = {}) => {
    if (!editingSchool) {
      return;
    }

    const submitResult = validateEditForm({ sendViaWhatsApp });
    if (!submitResult) {
      return;
    }

    try {
      setIsSaving(true);
      const payload = {
        ...editForm,
        adminPassword: submitResult.passwordToShare,
        resetAdminPassword: submitResult.passwordWasReset,
        approvePendingAdminChange: submitResult.approvePendingAdminChange,
      };
      const updatedSchool = await api.updateSchool(editingSchool.id, payload);
      setSchools((current) => current.map((school) => (school.id === updatedSchool.id ? { ...school, ...updatedSchool } : school)));
      setEditingSchool(updatedSchool);
      setEditForm(createEditForm(updatedSchool));

      if (sendViaWhatsApp) {
        const opened = sendAdminWhatsAppMessage({
          schoolName: updatedSchool.name,
          adminName: submitResult.adminName || updatedSchool.adminName || "Admin Sekolah",
          adminPhone: submitResult.adminPhone || updatedSchool.adminPhone || "",
          password: submitResult.shouldSharePassword ? submitResult.passwordToShare : "",
          passwordWasReset: submitResult.passwordWasReset,
          requestWasApproved: submitResult.requestWasApproved,
        });

        toast.success(
          opened
            ? submitResult.requestWasApproved
              ? "Perubahan admin disetujui, data sekolah disimpan, dan WhatsApp dibuka."
              : "Data sekolah disimpan dan WhatsApp dibuka."
            : submitResult.requestWasApproved
              ? "Perubahan admin disetujui dan data sekolah disimpan."
              : "Data sekolah disimpan.",
        );
        return;
      }

      toast.success(
        submitResult.shouldSharePassword
          ? `Data sekolah disimpan. Password admin: ${submitResult.passwordToShare}`
          : submitResult.requestWasApproved
            ? "Perubahan admin berhasil disetujui."
            : "Data sekolah berhasil diperbarui.",
      );
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Gagal memperbarui sekolah.");
    } finally {
      setIsSaving(false);
    }
  };

  const saveEdit = async (event: React.FormEvent) => {
    event.preventDefault();
    await persistEdit();
  };

  const confirmDelete = async (event: React.MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    if (!deletingSchool) {
      return;
    }

    try {
      setIsDeleting(true);
      await api.deleteSchool(deletingSchool.id);
      setSchools((current) => current.filter((school) => school.id !== deletingSchool.id));
      toast.success(`Sekolah ${deletingSchool.name} berhasil dihapus.`);
      setDeletingSchool(null);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Gagal menghapus sekolah.");
    } finally {
      setIsDeleting(false);
    }
  };

  if (isTambahPage) {
    return <Outlet />;
  }

  return (
    <>
      <div>
        <div className="mb-5 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
          <div className="min-w-0">
            <h1 className="text-xl font-bold lg:text-2xl">Daftar Sekolah</h1>
            <p className="text-xs text-muted-foreground">Kelola sekolah yang terdaftar di TabunganKu.</p>
          </div>
          <Button asChild>
            <Link to="/app/sekolah/tambah">
              <Plus className="mr-1.5 h-4 w-4" /> Tambah
            </Link>
          </Button>
        </div>

        <div className="mb-4 max-w-lg">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              className="pl-9"
              placeholder="Cari nama sekolah, wilayah, alamat, atau telepon"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>
        </div>

        <DataTable
          containerClassName="max-h-[28rem] overflow-auto lg:max-h-[34rem]"
          stickyHeader
          data={filteredSchools}
          columns={[
            { key: "name", header: "Nama Sekolah", render: (row) => <span className="font-medium">{row.name}</span> },
            {
              key: "region",
              header: "Wilayah",
              render: (row) => (row.regency || row.province ? [row.regency, row.province].filter(Boolean).join(", ") : "-"),
            },
            {
              key: "lastTransactionAt",
              header: "Transaksi Terakhir",
              className: "min-w-[180px] align-top",
              render: (row) => <LastTransactionCell school={row} />,
            },
            { key: "address", header: "Alamat", render: (row) => row.address || "-" },
            { key: "classes", header: "Jumlah Kelas", className: "text-center", render: (row) => <span className="block text-center">{row.classCount ?? 0}</span> },
            { key: "students", header: "Jumlah Siswa", className: "text-center", render: (row) => <span className="block text-center">{row.studentCount ?? 0}</span> },
            {
              key: "actions",
              header: "Aksi",
              className: "min-w-[180px]",
              render: (row) => (
                <div className="flex flex-wrap gap-2">
                  <Button type="button" size="sm" variant="outline" disabled={isLoadingEditDetail} onClick={() => void openEditDialog(row)}>
                    <PencilLine className="h-4 w-4" /> Edit
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    className="border-destructive/40 text-destructive hover:text-destructive"
                    onClick={() => openDeleteDialog(row)}
                  >
                    <Trash2 className="h-4 w-4" /> Hapus
                  </Button>
                </div>
              ),
            },
          ]}
          empty={search.trim() ? "Tidak ada sekolah yang cocok dengan pencarian." : "Belum ada sekolah"}
        />
        <AdBanner />
      </div>

      <Dialog open={Boolean(editingSchool)} onOpenChange={(open) => !open && closeEditDialog()}>
        <DialogContent className="flex max-h-[90vh] max-w-3xl flex-col gap-0 overflow-hidden p-0 sm:rounded-2xl">
          <DialogHeader className="shrink-0 border-b px-6 py-5 pr-12">
            <DialogTitle>Edit Sekolah</DialogTitle>
            <DialogDescription>
              Perbarui data sekolah dan akun admin sekolah dari satu tempat.
            </DialogDescription>
          </DialogHeader>

          <form className="flex min-h-0 flex-1 flex-col" onSubmit={saveEdit}>
            <div className="flex-1 space-y-4 overflow-y-auto px-6 py-4">
            <div className="space-y-1.5">
              <Label>Nama Sekolah</Label>
              <Input
                value={editForm.name}
                onChange={(event) => setEditForm((current) => ({ ...current, name: event.target.value }))}
                disabled={isSaving}
              />
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-1.5">
                <Label>Provinsi</Label>
                <SearchableSelect
                  value={editForm.province}
                  onChange={(value) => setEditForm((current) => ({ ...current, province: value, regency: "" }))}
                  options={provinceSelectOptions}
                  placeholder="Pilih provinsi"
                  searchPlaceholder="Cari provinsi..."
                  emptyLabel="Provinsi tidak ditemukan."
                  disabled={isSaving}
                />
              </div>
              <div className="space-y-1.5">
                <Label>Kabupaten/Kota</Label>
                <SearchableSelect
                  value={editForm.regency}
                  onChange={(value) => setEditForm((current) => ({ ...current, regency: value }))}
                  options={regencySelectOptions}
                  placeholder={editForm.province ? "Pilih kabupaten/kota" : "Pilih provinsi dulu"}
                  searchPlaceholder="Cari kabupaten/kota..."
                  emptyLabel={editForm.province ? "Kabupaten/Kota tidak ditemukan." : "Pilih provinsi terlebih dahulu."}
                  disabled={!editForm.province || isSaving}
                />
              </div>
            </div>


            <div className="space-y-1.5">
              <Label>Alamat</Label>
              <Textarea
                value={editForm.address}
                onChange={(event) => setEditForm((current) => ({ ...current, address: event.target.value }))}
                disabled={isSaving}
              />
            </div>

            <div className="space-y-1.5">
              <Label>Nomor Telepon Sekolah</Label>
              <Input
                value={editForm.phone}
                onChange={(event) => setEditForm((current) => ({ ...current, phone: event.target.value }))}
                disabled={isSaving}
              />
            </div>

            <div className="rounded-2xl border border-border bg-muted/20 p-4">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-sm font-semibold">Admin Sekolah</h3>
                  <p className="text-xs text-muted-foreground">Lengkapi data admin sekolah. Jika ada permintaan ganti admin, field di bawah akan terisi otomatis.</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {hasPendingAdminChange(editingSchool) ? <Badge variant="secondary">Ada permintaan ganti admin</Badge> : null}
                  {editingSchool?.adminMustChangePassword ? <Badge variant="secondary">Menunggu ganti password</Badge> : null}
                </div>
              </div>

              {!editingSchool?.adminUserId ? (
                <p className="mb-4 text-xs text-muted-foreground">
                  Sekolah ini belum punya akun admin. Isi nama, nomor HP, dan password awal jika ingin membuat akun admin sekolah.
                </p>
              ) : null}

              {hasPendingAdminChange(editingSchool) ? (
                <div className="mb-4 rounded-xl border border-primary/20 bg-primary-soft/30 p-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h4 className="text-sm font-semibold">Permintaan Ganti Admin Tersimpan</h4>
                      <p className="text-xs text-muted-foreground">Gunakan tombol Simpan & Kirim WA untuk approve dan mengirim password baru ke admin yang diminta.</p>
                    </div>
                    <div className="rounded-xl bg-background/80 px-3 py-2 text-right text-xs">
                      <div className="text-muted-foreground">Dikirim</div>
                      <div className="font-medium">{editingSchool?.pendingAdminRequestedAt ? formatTanggal(editingSchool.pendingAdminRequestedAt) : "-"}</div>
                    </div>
                  </div>

                  <div className="mt-4 grid gap-4 md:grid-cols-2">
                    <div className="space-y-1">
                      <div className="text-xs text-muted-foreground">Admin saat ini</div>
                      <div className="font-medium">{[editingSchool?.adminName, editingSchool?.adminPhone].filter(Boolean).join(" · ") || "-"}</div>
                    </div>
                    <div className="space-y-1">
                      <div className="text-xs text-muted-foreground">Admin baru yang diminta</div>
                      <div className="font-medium">{[editingSchool?.pendingAdminName, editingSchool?.pendingAdminPhone].filter(Boolean).join(" · ") || "-"}</div>
                    </div>
                    <div className="space-y-1 md:col-span-2">
                      <div className="text-xs text-muted-foreground">Pengirim permintaan</div>
                      <div className="font-medium">{[editingSchool?.pendingAdminRequestedByName, editingSchool?.pendingAdminRequestedByPhone].filter(Boolean).join(" · ") || "-"}</div>
                    </div>
                    {editingSchool?.pendingAdminNote ? (
                      <div className="space-y-1 md:col-span-2">
                        <div className="text-xs text-muted-foreground">Catatan</div>
                        <div className="text-sm leading-6">{editingSchool.pendingAdminNote}</div>
                      </div>
                    ) : null}
                  </div>
                </div>
              ) : null}

              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-1.5">
                  <Label>Nama Admin Sekolah</Label>
                  <Input
                    placeholder="Admin Sekolah"
                    value={editForm.adminName}
                    onChange={(event) => setEditForm((current) => ({ ...current, adminName: event.target.value }))}
                    disabled={isSaving}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Nomor HP Admin</Label>
                  <Input
                    placeholder="0811xxxx"
                    value={editForm.adminPhone}
                    onChange={(event) => setEditForm((current) => ({ ...current, adminPhone: event.target.value }))}
                    disabled={isSaving}
                  />
                </div>
              </div>

              {editingSchool?.adminUserId ? (
                <div className="mt-4 flex flex-wrap gap-3">
                  <Button type="button" variant="outline" onClick={toggleAdminPasswordReset} disabled={isSaving}>
                    <KeyRound className="mr-1.5 h-4 w-4" />
                    {editForm.resetAdminPassword ? "Batalkan Reset Password" : "Reset Password Admin"}
                  </Button>
                  {hasPendingAdminChange(editingSchool) ? (
                    <p className="text-xs text-muted-foreground">Jika langsung klik Simpan & Kirim WA, sistem akan membuat password baru otomatis untuk admin yang disetujui.</p>
                  ) : null}
                </div>
              ) : null}

              {(editForm.resetAdminPassword || !editingSchool?.adminUserId) ? (
                <div className="mt-4">
                  <PasswordSuggestionField
                    key={`${editingSchool?.id ?? "new"}-${editForm.resetAdminPassword ? "reset" : "create"}`}
                    label={!editingSchool?.adminUserId ? "Password Admin Awal" : "Password Baru Admin"}
                    value={editForm.adminPassword}
                    onChange={(value) => setEditForm((current) => ({ ...current, adminPassword: value }))}
                  />
                </div>
              ) : null}
            </div>

            </div>

            <DialogFooter className="shrink-0 gap-2 border-t bg-background px-6 py-4">
              <Button type="button" variant="outline" onClick={closeEditDialog} disabled={isSaving}>
                Batal
              </Button>
              <Button type="button" variant="outline" onClick={() => void persistEdit({ sendViaWhatsApp: true })} disabled={isSaving}>
                <MessageCircle className="mr-1.5 h-4 w-4" /> {hasPendingAdminChange(editingSchool) ? "Approve, Simpan & Kirim WA" : "Simpan & Kirim WA"}
              </Button>
              <Button type="submit" disabled={isSaving}>
                {isSaving ? "Menyimpan..." : "Simpan Perubahan"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog open={Boolean(deletingSchool)} onOpenChange={(open) => !open && closeDeleteDialog()}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus Sekolah?</AlertDialogTitle>
            <AlertDialogDescription>
              {deletingSchool
                ? `Sekolah ${deletingSchool.name} akan dihapus beserta kelas, siswa, transaksi, dan akses sekolah yang terhubung.`
                : "Data sekolah akan dihapus permanen."}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Batal</AlertDialogCancel>
            <AlertDialogAction asChild>
              <Button type="button" variant="destructive" onClick={confirmDelete} disabled={isDeleting}>
                {isDeleting ? "Menghapus..." : "Ya, Hapus Sekolah"}
              </Button>
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
