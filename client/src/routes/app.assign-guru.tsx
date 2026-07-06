import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Pencil, Trash2 } from "lucide-react";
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
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { api, type SchoolClass, type Teacher, type TeacherClassAssignment } from "@/lib/api";
import { toast } from "sonner";

export const Route = createFileRoute("/app/assign-guru")({
  head: () => ({ meta: [{ title: "Assign Guru ke Kelas" }] }),
  component: AssignGuruPage,
});

function AssignGuruPage() {
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [classes, setClasses] = useState<SchoolClass[]>([]);
  const [assignments, setAssignments] = useState<TeacherClassAssignment[]>([]);
  const [editingAssignment, setEditingAssignment] = useState<TeacherClassAssignment | null>(null);
  const [deletingAssignment, setDeletingAssignment] = useState<TeacherClassAssignment | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [teacherUserId, setTeacherUserId] = useState("");
  const [classId, setClassId] = useState("");

  const loadData = () => {
    Promise.all([api.getTeachers(), api.getClasses(), api.getTeacherClasses()])
      .then(([nextTeachers, nextClasses, nextAssignments]) => {
        setTeachers(nextTeachers);
        setClasses(nextClasses);
        setAssignments(nextAssignments);
      })
      .catch((error) => toast.error(error instanceof Error ? error.message : "Gagal memuat data penugasan."));
  };

  useEffect(() => {
    loadData();
  }, []);

  const resetForm = () => {
    setEditingAssignment(null);
    setTeacherUserId("");
    setClassId("");
  };

  const startEditAssignment = (assignment: TeacherClassAssignment) => {
    setEditingAssignment(assignment);
    setTeacherUserId(assignment.teacherUserId);
    setClassId(assignment.classId);
  };

  const saveAssignment = async (event: React.FormEvent) => {
    event.preventDefault();
    setIsSaving(true);
    try {
      if (editingAssignment) {
        await api.updateTeacherClass(editingAssignment.id, { teacherUserId, classId });
        toast.success("Penugasan guru berhasil diperbarui.");
      } else {
        await api.createTeacherClass({ teacherUserId, classId });
        toast.success("Tugas guru disimpan");
      }
      resetForm();
      loadData();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Gagal menyimpan penugasan.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteAssignment = async () => {
    if (!deletingAssignment) {
      return;
    }

    setIsDeleting(true);
    try {
      await api.deleteTeacherClass(deletingAssignment.id);
      toast.success("Penugasan guru berhasil dihapus.");
      if (editingAssignment?.id === deletingAssignment.id) {
        resetForm();
      }
      setDeletingAssignment(null);
      loadData();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Gagal menghapus penugasan.");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="text-xl font-bold lg:text-2xl">Assign Guru ke Kelas</h1>
      <p className="text-xs text-muted-foreground">Atur guru pemegang setiap kelas.</p>

      <form className="mt-5 grid gap-3 rounded-2xl border border-border bg-card p-5 sm:grid-cols-2" onSubmit={saveAssignment}>
        <div className="sm:col-span-2">
          <h2 className="text-sm font-semibold">{editingAssignment ? "Edit Penugasan Guru" : "Tambah Penugasan Guru"}</h2>
          <p className="mt-1 text-xs text-muted-foreground">
            {editingAssignment
              ? "Ubah guru atau kelas pada assignment ini. Kelas lama akan langsung tergantikan."
              : "Pilih guru lalu tentukan kelas yang ingin dipegang."}
          </p>
        </div>
        <div className="space-y-1.5">
          <Label>Pilih Guru</Label>
          <Select value={teacherUserId} onValueChange={setTeacherUserId}>
            <SelectTrigger><SelectValue placeholder="Guru" /></SelectTrigger>
            <SelectContent>{teachers.map((teacher) => <SelectItem key={teacher.id} value={teacher.id}>{teacher.name}</SelectItem>)}</SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label>Pilih Kelas</Label>
          <Select value={classId} onValueChange={setClassId}>
            <SelectTrigger><SelectValue placeholder="Kelas" /></SelectTrigger>
            <SelectContent>{classes.map((row) => <SelectItem key={row.id} value={row.id}>{row.name}</SelectItem>)}</SelectContent>
          </Select>
        </div>
        <div className="flex gap-2 sm:col-span-2 sm:justify-end">
          {editingAssignment ? (
            <Button type="button" variant="outline" onClick={resetForm} disabled={isSaving}>
              Batal
            </Button>
          ) : null}
          <Button type="submit" disabled={isSaving || !teacherUserId || !classId}>
            {isSaving ? "Menyimpan..." : editingAssignment ? "Simpan Perubahan" : "Simpan"}
          </Button>
        </div>
      </form>

      <div className="mt-6">
        <h2 className="text-sm font-bold">Penugasan Saat Ini</h2>
        <div className="mt-2">
          <DataTable
            data={assignments}
            empty="Belum ada penugasan guru."
            columns={[
              { key: "teacherName", header: "Guru", render: (row) => <span className="font-medium">{row.teacherName}</span> },
              { key: "className", header: "Kelas", render: (row) => row.className },
              {
                key: "actions",
                header: "Aksi",
                render: (row) => (
                  <div className="flex gap-1">
                    <Button size="icon" variant="ghost" title="Edit penugasan" onClick={() => startEditAssignment(row)}>
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button size="icon" variant="ghost" title="Hapus penugasan" onClick={() => setDeletingAssignment(row)}>
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                ),
              },
            ]}
          />
        </div>
      </div>

      <AlertDialog open={Boolean(deletingAssignment)} onOpenChange={(nextOpen) => !nextOpen && setDeletingAssignment(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus Penugasan?</AlertDialogTitle>
            <AlertDialogDescription>
              {deletingAssignment
                ? `Penugasan ${deletingAssignment.teacherName} untuk kelas ${deletingAssignment.className} akan dihapus dari daftar.`
                : "Penugasan guru akan dihapus dari daftar."}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Batal</AlertDialogCancel>
            <AlertDialogAction asChild>
              <Button variant="destructive" onClick={() => void handleDeleteAssignment()} disabled={isDeleting}>
                {isDeleting ? "Menghapus..." : "Ya, Hapus Penugasan"}
              </Button>
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
