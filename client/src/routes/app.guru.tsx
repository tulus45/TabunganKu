import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { KeyRound, Pencil, Plus, Trash2, UserPlus } from "lucide-react";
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
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/DataTable";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PasswordSuggestionField } from "@/components/PasswordSuggestionField";
import { api, type SchoolClass, type Teacher } from "@/lib/api";
import { generatePassword } from "@/lib/mock-data";
import { getSession } from "@/lib/session";
import { toast } from "sonner";

const defaultForm = {
  name: "",
  phone: "",
  classId: "",
  status: "active",
};

const teacherSorter = new Intl.Collator("id", { numeric: true, sensitivity: "base" });

function sortClassNames(classNames: string[]) {
  return [...classNames].sort((left, right) => teacherSorter.compare(left, right));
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

function openTeacherResetPasswordWhatsApp({
  teacherName,
  teacherPhone,
  password,
  schoolName,
}: {
  teacherName: string;
  teacherPhone: string;
  password: string;
  schoolName?: string;
}) {
  const normalizedPhone = normalizeWhatsAppPhone(teacherPhone);
  if (!normalizedPhone) {
    return { opened: false, reason: "Nomor WhatsApp guru belum valid." };
  }

  const lines = [
    `Halo ${teacherName || "Bapak/Ibu Guru"},`,
    "",
    schoolName
      ? `Password akun guru TabunganKu untuk ${schoolName} sudah direset.`
      : "Password akun guru TabunganKu Anda sudah direset.",
    `Nomor login: ${teacherPhone}`,
    `Password baru: ${password}`,
    "Silakan login lalu segera ganti password Anda demi keamanan akun.",
    "",
    "Salam,",
    "Admin Sekolah TabunganKu",
  ];

  if (typeof window !== "undefined") {
    const popup = window.open(`https://wa.me/${normalizedPhone}?text=${encodeURIComponent(lines.join("\n"))}`, "_blank", "noopener,noreferrer");
    return popup ? { opened: true } : { opened: false, reason: "WhatsApp tidak berhasil dibuka. Periksa izin popup browser." };
  }

  return { opened: false };
}

export const Route = createFileRoute("/app/guru")({
  head: () => ({ meta: [{ title: "Manajemen Guru" }] }),
  component: GuruPage,
});

function GuruPage() {
  const session = getSession();
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [classes, setClasses] = useState<SchoolClass[]>([]);
  const [open, setOpen] = useState(false);
  const [editingTeacher, setEditingTeacher] = useState<Teacher | null>(null);
  const [deletingTeacher, setDeletingTeacher] = useState<Teacher | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [form, setForm] = useState(defaultForm);
  const [password, setPassword] = useState(generatePassword());

  const loadData = () => {
    Promise.all([api.getTeachers(), api.getClasses()])
      .then(([nextTeachers, nextClasses]) => {
        setTeachers(nextTeachers);
        setClasses(nextClasses);
      })
      .catch((error) => toast.error(error instanceof Error ? error.message : "Gagal memuat data guru."));
  };

  useEffect(() => {
    loadData();
  }, []);

  const sortedTeachers = useMemo(
    () =>
      [...teachers]
        .map((teacher) => ({
          ...teacher,
          classNames: sortClassNames(teacher.classNames),
        }))
        .sort(
          (left, right) =>
            teacherSorter.compare(left.classNames[0] ?? "", right.classNames[0] ?? "") ||
            teacherSorter.compare(left.name, right.name) ||
            teacherSorter.compare(left.phone, right.phone),
        ),
    [teachers],
  );

  const sortedClasses = useMemo(
    () =>
      [...classes].sort(
        (left, right) =>
          teacherSorter.compare(left.level, right.level) ||
          teacherSorter.compare(left.name, right.name),
      ),
    [classes],
  );

  const resetForm = () => {
    setEditingTeacher(null);
    setForm(defaultForm);
    setPassword(generatePassword());
  };

  const openCreateDialog = () => {
    resetForm();
    setOpen(true);
  };

  const openEditDialog = (teacher: Teacher) => {
    setEditingTeacher(teacher);
    setForm({
      name: teacher.name,
      phone: teacher.phone,
      classId: "",
      status: teacher.isActive ? "active" : "inactive",
    });
    setOpen(true);
  };

  const closeDialog = (nextOpen: boolean) => {
    setOpen(nextOpen);
    if (!nextOpen) {
      resetForm();
    }
  };

  const saveTeacher = async (event: React.FormEvent) => {
    event.preventDefault();
    setIsSaving(true);
    try {
      if (editingTeacher) {
        await api.updateTeacher(editingTeacher.id, {
          name: form.name,
          phone: form.phone,
          isActive: form.status === "active",
        });
        toast.success(`Data guru ${form.name} berhasil diperbarui.`);
      } else {
        const result = await api.createTeacher({
          name: form.name,
          phone: form.phone,
          password,
          classIds: form.classId ? [form.classId] : [],
        });
        toast.success(`Guru ditambahkan. Password awal: ${result.password}`);
      }
      closeDialog(false);
      loadData();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : editingTeacher ? "Gagal memperbarui guru." : "Gagal menambahkan guru.");
    } finally {
      setIsSaving(false);
    }
  };

  const resetPassword = async (teacher: Teacher) => {
    const nextPassword = generatePassword();
    try {
      await api.resetPassword(teacher.id, nextPassword);
      const waResult = openTeacherResetPasswordWhatsApp({
        teacherName: teacher.name,
        teacherPhone: teacher.phone,
        password: nextPassword,
        schoolName: session?.access.schoolName,
      });

      if (waResult.opened) {
        toast.success(`Password ${teacher.name} berhasil direset dan WhatsApp dibuka.`);
      } else if (waResult.reason) {
        toast.success(`Password baru ${teacher.name}: ${nextPassword}. ${waResult.reason}`);
      } else {
        toast.success(`Password baru ${teacher.name}: ${nextPassword}`);
      }

      loadData();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Gagal reset password.");
    }
  };

  const handleDeleteTeacher = async () => {
    if (!deletingTeacher) {
      return;
    }

    setIsDeleting(true);
    try {
      await api.deleteTeacher(deletingTeacher.id);
      toast.success(`Guru ${deletingTeacher.name} berhasil dihapus.`);
      setDeletingTeacher(null);
      loadData();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Gagal menghapus guru.");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div>
      <div className="mb-5 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
        <div className="min-w-0">
          <h1 className="text-xl font-bold lg:text-2xl">Manajemen Guru</h1>
          <p className="text-xs text-muted-foreground">Kelola data guru, status akun, dan penugasan kelas.</p>
        </div>
        <div className="flex shrink-0 gap-2">
          <Button asChild variant="outline"><Link to="/app/assign-guru"><UserPlus className="mr-1.5 h-4 w-4" />Assign Kelas</Link></Button>
          <Button onClick={openCreateDialog}><Plus className="mr-1.5 h-4 w-4" /> Tambah Guru</Button>
        </div>
      </div>

      <Dialog open={open} onOpenChange={closeDialog}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editingTeacher ? "Edit Guru" : "Tambah Guru"}</DialogTitle></DialogHeader>
          <form className="space-y-3" onSubmit={saveTeacher}>
            <div className="space-y-1.5"><Label>Nama Guru</Label><Input placeholder="Bu Siti" value={form.name} onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))} /></div>
            <div className="space-y-1.5"><Label>Nomor HP</Label><Input placeholder="0812xxxx" value={form.phone} onChange={(event) => setForm((current) => ({ ...current, phone: event.target.value }))} /></div>

            {editingTeacher ? (
              <>
                <div className="space-y-1.5">
                  <Label>Status Akun</Label>
                  <Select value={form.status} onValueChange={(value) => setForm((current) => ({ ...current, status: value }))}>
                    <SelectTrigger><SelectValue placeholder="Pilih status" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="active">Aktif</SelectItem>
                      <SelectItem value="inactive">Nonaktif</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="rounded-xl border border-dashed border-border bg-muted/30 px-3 py-2 text-xs text-muted-foreground">
                  Penugasan kelas saat ini: {editingTeacher.classNames.join(", ") || "Belum ada"}. Untuk mengubah penugasan, gunakan menu <span className="font-medium text-foreground">Assign Kelas</span>.
                </div>
              </>
            ) : (
              <>
                <div className="space-y-1.5">
                  <Label>Kelas yang Dipegang</Label>
                  <Select value={form.classId} onValueChange={(value) => setForm((current) => ({ ...current, classId: value }))}>
                    <SelectTrigger><SelectValue placeholder="Pilih kelas" /></SelectTrigger>
                    <SelectContent>{sortedClasses.map((kelas) => <SelectItem key={kelas.id} value={kelas.id}>{kelas.name}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <PasswordSuggestionField value={password} onChange={setPassword} />
              </>
            )}

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => closeDialog(false)} disabled={isSaving}>Batal</Button>
              <Button type="submit" disabled={isSaving}>{isSaving ? "Menyimpan..." : "Simpan"}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog open={Boolean(deletingTeacher)} onOpenChange={(nextOpen) => !nextOpen && setDeletingTeacher(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus Guru?</AlertDialogTitle>
            <AlertDialogDescription>
              {deletingTeacher
                ? `Guru ${deletingTeacher.name} akan dihapus dari sekolah ini. Akses login guru dan penugasan kelasnya akan dilepas.`
                : "Data guru akan dihapus dari sekolah ini."}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Batal</AlertDialogCancel>
            <AlertDialogAction asChild>
              <Button variant="destructive" onClick={() => void handleDeleteTeacher()} disabled={isDeleting}>
                {isDeleting ? "Menghapus..." : "Ya, Hapus Guru"}
              </Button>
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <DataTable
        data={sortedTeachers}
        columns={[
          { key: "name", header: "Nama", render: (row) => <span className="font-medium">{row.name}</span> },
          { key: "phone", header: "Nomor HP", render: (row) => row.phone },
          { key: "classes", header: "Kelas", render: (row) => row.classNames.join(", ") || "-" },
          { key: "status", header: "Status", render: (row) => <span className={`inline-flex rounded-full px-2 py-0.5 text-xs ${row.isActive ? "bg-primary-soft text-primary" : "bg-muted text-muted-foreground"}`}>{row.isActive ? "Aktif" : "Nonaktif"}</span> },
          {
            key: "actions",
            header: "Aksi",
            render: (row) => (
              <div className="flex gap-1">
                <Button size="icon" variant="ghost" title="Edit guru" onClick={() => openEditDialog(row)}><Pencil className="h-4 w-4" /></Button>
                <Button size="icon" variant="ghost" title="Reset password & kirim WA" onClick={() => void resetPassword(row)}><KeyRound className="h-4 w-4" /></Button>
                <Button size="icon" variant="ghost" title="Hapus guru" onClick={() => setDeletingTeacher(row)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
              </div>
            ),
          },
        ]}
      />
    </div>
  );
}



