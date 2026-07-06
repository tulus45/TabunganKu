import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { Plus, History, ArrowDownCircle, ArrowUpCircle, Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/DataTable";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PasswordSuggestionField } from "@/components/PasswordSuggestionField";
import { api, type SchoolClass, type Student } from "@/lib/api";
import { formatRupiah, generatePassword } from "@/lib/mock-data";
import { toast } from "sonner";

const defaultForm = {
  name: "",
  nis: "",
  gender: "L",
  classId: "",
  parentName: "",
  parentPhone: "",
  relationship: "ayah",
};

export const Route = createFileRoute("/app/siswa")({
  head: () => ({ meta: [{ title: "Manajemen Siswa" }] }),
  component: SiswaPage,
});

function SiswaPage() {
  const [students, setStudents] = useState<Student[]>([]);
  const [classes, setClasses] = useState<SchoolClass[]>([]);
  const [open, setOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [password, setPassword] = useState(generatePassword());
  const [selectedClassId, setSelectedClassId] = useState("all");
  const [form, setForm] = useState(defaultForm);

  const loadData = () => {
    Promise.all([api.getStudents(), api.getClasses()])
      .then(([nextStudents, nextClasses]) => {
        setStudents(nextStudents);
        setClasses(nextClasses);
      })
      .catch((error) => toast.error(error instanceof Error ? error.message : "Gagal memuat data siswa."));
  };

  useEffect(() => {
    loadData();
  }, []);

  const filteredStudents = useMemo(
    () => students.filter((student) => selectedClassId === "all" || student.classId === selectedClassId),
    [selectedClassId, students],
  );

  const resetForm = () => {
    setEditingStudent(null);
    setForm(defaultForm);
    setPassword(generatePassword());
  };

  const openCreateDialog = () => {
    resetForm();
    setOpen(true);
  };

  const openEditDialog = (student: Student) => {
    setEditingStudent(student);
    setPassword(generatePassword());
    setForm({
      name: student.name,
      nis: student.nis,
      gender: student.gender,
      classId: student.classId,
      parentName: "",
      parentPhone: "",
      relationship: "ayah",
    });
    setOpen(true);
  };

  const closeDialog = (nextOpen: boolean) => {
    setOpen(nextOpen);
    if (!nextOpen) {
      resetForm();
    }
  };

  const saveStudent = async (event: React.FormEvent) => {
    event.preventDefault();
    setIsSaving(true);

    let studentUpdated = false;

    try {
      if (editingStudent) {
        const hasParent = editingStudent.parentNames.length > 0;
        const wantsToAddParent = !hasParent && Boolean(form.parentName.trim() || form.parentPhone.trim());

        if (wantsToAddParent && (!form.parentName.trim() || !form.parentPhone.trim())) {
          throw new Error("Nama dan nomor HP wali murid wajib diisi jika ingin menambahkan wali murid.");
        }

        await api.updateStudent(editingStudent.id, {
          name: form.name,
          nis: form.nis,
          gender: form.gender,
          classId: form.classId,
        });
        studentUpdated = true;

        let successMessage = `Data siswa ${form.name} berhasil diperbarui.`;

        if (!hasParent && form.parentName.trim() && form.parentPhone.trim()) {
          const parentResult = await api.createParent({
            name: form.parentName,
            phone: form.parentPhone,
            password,
          });

          await api.createParentStudent({
            parentUserId: parentResult.parentId,
            studentId: editingStudent.id,
            relationship: form.relationship,
          });

          successMessage = parentResult.password
            ? `Data siswa ${form.name} berhasil diperbarui. Wali murid ditambahkan. Password wali: ${parentResult.password}`
            : `Data siswa ${form.name} berhasil diperbarui. Akun wali murid dengan nomor ${form.parentPhone} berhasil dihubungkan ke siswa ini.`;
        }

        toast.success(successMessage);
      } else {
        const result = await api.createStudent({ ...form, parentPassword: password });
        const hasParentInput = Boolean(form.parentName.trim() && form.parentPhone.trim());
        toast.success(
          result.generatedParentPassword
            ? `Siswa ditambahkan. Password wali: ${result.generatedParentPassword}`
            : hasParentInput
              ? `Siswa ditambahkan. Akun wali murid dengan nomor ${form.parentPhone} berhasil dihubungkan ke siswa ini.`
              : "Siswa ditambahkan",
        );
      }

      closeDialog(false);
      loadData();
    } catch (error) {
      if (editingStudent && studentUpdated) {
        loadData();
      }

      if (editingStudent && studentUpdated) {
        toast.error(error instanceof Error ? `Data siswa tersimpan, tetapi gagal menambahkan wali murid. ${error.message}` : "Data siswa tersimpan, tetapi gagal menambahkan wali murid.");
      } else {
        toast.error(error instanceof Error ? error.message : editingStudent ? "Gagal memperbarui siswa." : "Gagal menambahkan siswa.");
      }
    } finally {
      setIsSaving(false);
    }
  };

  const editingStudentHasParent = Boolean(editingStudent?.parentNames.length);
  const showParentFields = !editingStudent || !editingStudentHasParent;

  return (
    <div>
      <div className="mb-5 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
        <div className="min-w-0">
          <h1 className="text-xl font-bold lg:text-2xl">Manajemen Siswa</h1>
        </div>
        <Button onClick={openCreateDialog}><Plus className="mr-1.5 h-4 w-4" /> Tambah Siswa</Button>
      </div>

      <Dialog open={open} onOpenChange={closeDialog}>
        <DialogContent className="max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>{editingStudent ? "Edit Siswa" : "Tambah Siswa"}</DialogTitle></DialogHeader>
          <form className="space-y-3" onSubmit={saveStudent}>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5"><Label>Nama Siswa</Label><Input placeholder="Ahmad Maulana" value={form.name} onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))} /></div>
              <div className="space-y-1.5"><Label>NIS</Label><Input placeholder="2024001" value={form.nis} onChange={(event) => setForm((current) => ({ ...current, nis: event.target.value }))} /></div>
              <div className="space-y-1.5">
                <Label>Jenis Kelamin</Label>
                <Select value={form.gender} onValueChange={(value) => setForm((current) => ({ ...current, gender: value }))}><SelectTrigger><SelectValue placeholder="Pilih" /></SelectTrigger>
                  <SelectContent><SelectItem value="L">Laki-laki</SelectItem><SelectItem value="P">Perempuan</SelectItem></SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>Kelas</Label>
                <Select value={form.classId} onValueChange={(value) => setForm((current) => ({ ...current, classId: value }))}><SelectTrigger><SelectValue placeholder="Kelas" /></SelectTrigger>
                  <SelectContent>{classes.map((kelas) => <SelectItem key={kelas.id} value={kelas.id}>{kelas.name}</SelectItem>)}</SelectContent>
                </Select>
              </div>

              {showParentFields ? (
                <>
                  <div className="space-y-1.5"><Label>Nama Wali Murid</Label><Input placeholder="Pak Budi" value={form.parentName} onChange={(event) => setForm((current) => ({ ...current, parentName: event.target.value }))} /></div>
                  <div className="space-y-1.5"><Label>Nomor HP Wali</Label><Input placeholder="0812xxxx" value={form.parentPhone} onChange={(event) => setForm((current) => ({ ...current, parentPhone: event.target.value }))} /></div>
                  <div className="space-y-1.5 sm:col-span-2">
                    <Label>Hubungan Wali</Label>
                    <Select value={form.relationship} onValueChange={(value) => setForm((current) => ({ ...current, relationship: value }))}><SelectTrigger><SelectValue placeholder="Ayah/Ibu/Wali" /></SelectTrigger>
                      <SelectContent><SelectItem value="ayah">Ayah</SelectItem><SelectItem value="ibu">Ibu</SelectItem><SelectItem value="wali">Wali</SelectItem></SelectContent>
                    </Select>
                  </div>
                </>
              ) : null}
            </div>

            {editingStudent ? (
              editingStudentHasParent ? (
                <div className="rounded-xl border border-dashed border-border bg-muted/30 px-3 py-2 text-xs text-muted-foreground">
                  Wali murid yang terhubung saat ini: {editingStudent.parentNames.join(", ") || "Belum ada"}. Untuk mengubah data wali murid, gunakan menu <span className="font-medium text-foreground">Daftar Wali Murid</span>.
                </div>
              ) : (
                <>
                  <div className="rounded-xl border border-dashed border-amber-300 bg-amber-50 px-3 py-2 text-xs text-amber-900">
                    Siswa ini belum punya wali murid. Isi data di bawah untuk langsung membuat akun wali murid baru saat menyimpan perubahan siswa.
                  </div>
                  <PasswordSuggestionField label="Password Awal Wali Murid" value={password} onChange={setPassword} />
                </>
              )
            ) : (
              <PasswordSuggestionField label="Default Password Wali Murid" value={password} onChange={setPassword} />
            )}

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => closeDialog(false)} disabled={isSaving}>Batal</Button>
              <Button type="submit" disabled={isSaving}>{isSaving ? "Menyimpan..." : "Simpan"}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <div className="mb-4 max-w-xs">
        <div className="space-y-1.5">
          <Label>Filter Kelas</Label>
          <Select value={selectedClassId} onValueChange={setSelectedClassId}>
            <SelectTrigger><SelectValue placeholder="Semua kelas" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Semua Kelas</SelectItem>
              {classes.map((kelas) => <SelectItem key={kelas.id} value={kelas.id}>{kelas.name}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
      </div>

      <DataTable
        data={filteredStudents}
        empty={selectedClassId === "all" ? "Belum ada siswa." : "Belum ada siswa pada kelas ini."}
        containerClassName="max-h-[28rem] overflow-auto lg:max-h-[34rem]"
        stickyHeader
        columns={[
          { key: "name", header: "Nama", render: (row) => <span className="font-medium">{row.name}</span> },
          { key: "nis", header: "NIS", render: (row) => row.nis },
          { key: "gender", header: "Jenis Kelamin", render: (row) => row.gender === "L" ? "Laki-laki" : "Perempuan" },
          { key: "class", header: "Kelas", render: (row) => row.className },
          { key: "parent", header: "Wali", render: (row) => row.parentNames.join(", ") || "-" },
          { key: "balance", header: "Saldo", render: (row) => <span className="font-semibold text-primary">{formatRupiah(row.balance)}</span> },
          {
            key: "actions",
            header: "Aksi",
            render: (row) => (
              <div className="flex gap-1">
                <Button size="icon" variant="ghost" title="Edit siswa" onClick={() => openEditDialog(row)}><Pencil className="h-4 w-4" /></Button>
                <Button asChild size="icon" variant="ghost" title="Riwayat"><Link to="/app/riwayat/$id" params={{ id: row.id }}><History className="h-4 w-4" /></Link></Button>
                <Button asChild size="icon" variant="ghost" title="Setoran"><Link to="/app/input-setoran" search={{ siswa: row.id }}><ArrowDownCircle className="h-4 w-4 text-primary" /></Link></Button>
                <Button asChild size="icon" variant="ghost" title="Penarikan"><Link to="/app/input-penarikan" search={{ siswa: row.id }}><ArrowUpCircle className="h-4 w-4 text-destructive" /></Link></Button>
              </div>
            ),
          },
        ]}
      />
    </div>
  );
}
