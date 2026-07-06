import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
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
import { api, type SchoolClass } from "@/lib/api";
import { formatRupiah } from "@/lib/mock-data";
import { toast } from "sonner";

const defaultForm = {
  name: "",
  level: "",
  academicYear: "2026/2027",
};

export const Route = createFileRoute("/app/kelas")({
  head: () => ({ meta: [{ title: "Manajemen Kelas" }] }),
  component: KelasPage,
});

function KelasPage() {
  const [classes, setClasses] = useState<SchoolClass[]>([]);
  const [open, setOpen] = useState(false);
  const [editingClass, setEditingClass] = useState<SchoolClass | null>(null);
  const [deletingClass, setDeletingClass] = useState<SchoolClass | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [form, setForm] = useState(defaultForm);

  const loadClasses = () => {
    api.getClasses().then(setClasses).catch((error) => toast.error(error instanceof Error ? error.message : "Gagal memuat kelas."));
  };

  useEffect(() => {
    loadClasses();
  }, []);

  const resetForm = () => {
    setForm(defaultForm);
    setEditingClass(null);
  };

  const openCreateDialog = () => {
    resetForm();
    setOpen(true);
  };

  const openEditDialog = (kelas: SchoolClass) => {
    setEditingClass(kelas);
    setForm({
      name: kelas.name,
      level: kelas.level,
      academicYear: kelas.academicYear,
    });
    setOpen(true);
  };

  const closeDialog = (nextOpen: boolean) => {
    setOpen(nextOpen);
    if (!nextOpen) {
      resetForm();
    }
  };

  const saveClass = async (event: React.FormEvent) => {
    event.preventDefault();
    setIsSaving(true);
    try {
      if (editingClass) {
        await api.updateClass(editingClass.id, form);
        toast.success(`Kelas ${form.name} berhasil diperbarui.`);
      } else {
        await api.createClass(form);
        toast.success("Kelas ditambahkan");
      }
      closeDialog(false);
      loadClasses();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : editingClass ? "Gagal memperbarui kelas." : "Gagal menambah kelas.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteClass = async () => {
    if (!deletingClass) {
      return;
    }

    setIsDeleting(true);
    try {
      await api.deleteClass(deletingClass.id);
      toast.success(`Kelas ${deletingClass.name} berhasil dihapus.`);
      setDeletingClass(null);
      loadClasses();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Gagal menghapus kelas.");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div>
      <div className="mb-5 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
        <div className="min-w-0">
          <h1 className="text-xl font-bold lg:text-2xl">Manajemen Kelas</h1>
          <p className="text-xs text-muted-foreground">Kelola kelas, wali kelas, dan tahun ajaran. Kelas yang masih memiliki siswa tidak bisa dihapus.</p>
        </div>
        <Button onClick={openCreateDialog}><Plus className="mr-1.5 h-4 w-4" /> Tambah Kelas</Button>
      </div>

      <Dialog open={open} onOpenChange={closeDialog}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editingClass ? "Edit Kelas" : "Tambah Kelas"}</DialogTitle></DialogHeader>
          <form className="space-y-3" onSubmit={saveClass}>
            <div className="space-y-1.5"><Label>Nama Kelas</Label><Input placeholder="1A" value={form.name} onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))} /></div>
            <div className="space-y-1.5"><Label>Tingkat</Label><Input placeholder="1" value={form.level} onChange={(event) => setForm((current) => ({ ...current, level: event.target.value }))} /></div>
            <div className="space-y-1.5"><Label>Tahun Ajaran</Label><Input value={form.academicYear} onChange={(event) => setForm((current) => ({ ...current, academicYear: event.target.value }))} /></div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => closeDialog(false)} disabled={isSaving}>Batal</Button>
              <Button type="submit" disabled={isSaving}>{isSaving ? "Menyimpan..." : "Simpan"}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog open={Boolean(deletingClass)} onOpenChange={(nextOpen) => !nextOpen && setDeletingClass(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus Kelas?</AlertDialogTitle>
            <AlertDialogDescription>
              {deletingClass
                ? `Kelas ${deletingClass.name} akan dihapus. Tindakan ini hanya tersedia untuk kelas yang belum memiliki siswa.`
                : "Kelas ini akan dihapus permanen."}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Batal</AlertDialogCancel>
            <AlertDialogAction asChild>
              <Button variant="destructive" onClick={() => void handleDeleteClass()} disabled={isDeleting}>
                {isDeleting ? "Menghapus..." : "Ya, Hapus Kelas"}
              </Button>
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <DataTable
        data={classes}
        columns={[
          { key: "name", header: "Kelas", render: (row) => <span className="font-medium">{row.name}</span> },
          { key: "level", header: "Tingkat", render: (row) => row.level },
          { key: "year", header: "Tahun Ajaran", render: (row) => row.academicYear },
          { key: "teachers", header: "Wali Kelas", render: (row) => row.teacherNames?.join(", ") || "-" },
          { key: "students", header: "Siswa", render: (row) => row.studentCount ?? 0 },
          { key: "balance", header: "Saldo", render: (row) => formatRupiah(row.totalBalance ?? 0) },
          {
            key: "actions",
            header: "Aksi",
            render: (row) => {
              const hasStudents = Number(row.studentCount ?? 0) > 0;
              return (
                <div className="flex gap-1">
                  <Button size="icon" variant="ghost" title="Edit kelas" onClick={() => openEditDialog(row)}>
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button
                    size="icon"
                    variant="ghost"
                    title={hasStudents ? "Kelas yang masih memiliki siswa belum bisa dihapus" : "Hapus kelas"}
                    onClick={() => setDeletingClass(row)}
                    disabled={hasStudents}
                  >
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              );
            },
          },
        ]}
      />
    </div>
  );
}
