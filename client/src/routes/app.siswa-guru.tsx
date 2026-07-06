import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Plus } from "lucide-react";
import { StudentCard } from "@/components/StudentCard";
import { PasswordSuggestionField } from "@/components/PasswordSuggestionField";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { api, type SchoolClass, type Student } from "@/lib/api";
import { generatePassword } from "@/lib/mock-data";
import { toast } from "sonner";

function buildDefaultForm(classes: SchoolClass[] = []) {
  return {
    name: "",
    nis: "",
    gender: "L",
    classId: classes.length === 1 ? classes[0].id : "",
    parentName: "",
    parentPhone: "",
    relationship: "ayah",
  };
}

export const Route = createFileRoute("/app/siswa-guru")({
  validateSearch: (search: Record<string, unknown>) => ({
    open: search.open === "create" ? "create" : undefined,
  }),
  head: () => ({ meta: [{ title: "Siswa Saya" }] }),
  component: SiswaGuruPage,
});

function SiswaGuruPage() {
  const navigate = useNavigate();
  const { open } = Route.useSearch();
  const [students, setStudents] = useState<Student[]>([]);
  const [classes, setClasses] = useState<SchoolClass[]>([]);
  const [isCreateOpen, setCreateOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [password, setPassword] = useState(generatePassword());
  const [form, setForm] = useState(() => buildDefaultForm());

  const loadData = () => {
    Promise.all([api.getStudents(), api.getClasses()])
      .then(([nextStudents, nextClasses]) => {
        setStudents(nextStudents);
        setClasses(nextClasses);
      })
      .catch((error) => toast.error(error instanceof Error ? error.message : "Gagal memuat siswa."));
  };

  const resetForm = (nextClasses: SchoolClass[] = classes) => {
    setForm(buildDefaultForm(nextClasses));
    setPassword(generatePassword());
  };

  const openCreateDialog = () => {
    resetForm();
    setCreateOpen(true);
    void navigate({ to: "/app/siswa-guru", search: { open: "create" } });
  };

  const closeCreateDialog = (nextOpen: boolean) => {
    setCreateOpen(nextOpen);
    if (!nextOpen) {
      resetForm();
      void navigate({ to: "/app/siswa-guru", search: {}, replace: true });
    }
  };

  const saveStudent = async (event: React.FormEvent) => {
    event.preventDefault();
    setIsSaving(true);

    try {
      const result = await api.createStudent({ ...form, parentPassword: password });
      const hasParentInput = Boolean(form.parentName.trim() && form.parentPhone.trim());
      toast.success(
        result.generatedParentPassword
          ? `Siswa ditambahkan. Password wali: ${result.generatedParentPassword}`
          : hasParentInput
            ? `Siswa ditambahkan. Akun wali murid dengan nomor ${form.parentPhone} berhasil dihubungkan ke siswa ini.`
            : "Siswa ditambahkan",
      );
      closeCreateDialog(false);
      loadData();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Gagal menambahkan siswa.");
    } finally {
      setIsSaving(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (classes.length === 1) {
      setForm((current) => (current.classId ? current : { ...current, classId: classes[0].id }));
    }
  }, [classes]);

  useEffect(() => {
    if (open === "create") {
      setCreateOpen(true);
      return;
    }

    setCreateOpen(false);
  }, [open]);

  return (
    <div>
      <div className="mb-5 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
        <div className="min-w-0">
          <h1 className="text-xl font-bold lg:text-2xl">Siswa Saya</h1>
          <p className="text-xs text-muted-foreground">Daftar siswa kelas yang Anda pegang.</p>
        </div>
        <Button onClick={openCreateDialog}><Plus className="mr-1.5 h-4 w-4" />Tambah Siswa</Button>
      </div>

      <Dialog open={isCreateOpen} onOpenChange={closeCreateDialog}>
        <DialogContent className="max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>Tambah Siswa</DialogTitle></DialogHeader>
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
              <div className="space-y-1.5"><Label>Nama Wali Murid</Label><Input placeholder="Pak Budi" value={form.parentName} onChange={(event) => setForm((current) => ({ ...current, parentName: event.target.value }))} /></div>
              <div className="space-y-1.5"><Label>Nomor HP Wali</Label><Input placeholder="0812xxxx" value={form.parentPhone} onChange={(event) => setForm((current) => ({ ...current, parentPhone: event.target.value }))} /></div>
              <div className="space-y-1.5 sm:col-span-2">
                <Label>Hubungan Wali</Label>
                <Select value={form.relationship} onValueChange={(value) => setForm((current) => ({ ...current, relationship: value }))}><SelectTrigger><SelectValue placeholder="Ayah/Ibu/Wali" /></SelectTrigger>
                  <SelectContent><SelectItem value="ayah">Ayah</SelectItem><SelectItem value="ibu">Ibu</SelectItem><SelectItem value="wali">Wali</SelectItem></SelectContent>
                </Select>
              </div>
            </div>

            <PasswordSuggestionField label="Default Password Wali Murid" value={password} onChange={setPassword} />

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => closeCreateDialog(false)} disabled={isSaving}>Batal</Button>
              <Button type="submit" disabled={isSaving}>{isSaving ? "Menyimpan..." : "Simpan"}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {students.length > 0 ? (
        <div className="mt-5 grid gap-2 sm:grid-cols-2">
          {students.map((student) => <StudentCard key={student.id} id={student.id} nama={student.name} kelas={student.className} saldo={student.balance} />)}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-border bg-card/50 px-6 py-12 text-center text-sm text-muted-foreground">
          Belum ada siswa pada kelas yang Anda pegang.
        </div>
      )}
    </div>
  );
}
