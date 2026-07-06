import { useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { api, type SchoolClass, type Student } from "@/lib/api";
import { formatRupiah } from "@/lib/mock-data";
import { toast } from "sonner";

export function TrxForm({ jenis, initialSiswaId }: { jenis: "setoran" | "penarikan"; initialSiswaId?: string }) {
  const navigate = useNavigate();
  const [classes, setClasses] = useState<SchoolClass[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [siswaId, setSiswaId] = useState(initialSiswaId ?? "");
  const [kelasId, setKelasId] = useState("");
  const [nominal, setNominal] = useState<number>(0);
  const [catatan, setCatatan] = useState("");
  const [tanggal, setTanggal] = useState(new Date().toISOString().slice(0, 10));
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    Promise.all([api.getClasses(), api.getStudents()])
      .then(([nextClasses, nextStudents]) => {
        setClasses(nextClasses);
        setStudents(nextStudents);
      })
      .catch((error) => {
        toast.error(error instanceof Error ? error.message : "Gagal memuat data transaksi.");
      });
  }, []);

  useEffect(() => {
    if (!initialSiswaId || students.length === 0) return;
    const selectedStudent = students.find((student) => student.id === initialSiswaId);
    if (selectedStudent) {
      setSiswaId(selectedStudent.id);
      setKelasId(selectedStudent.classId);
    }
  }, [initialSiswaId, students]);

  const filteredSiswa = useMemo(
    () => (kelasId ? students.filter((student) => student.classId === kelasId) : students),
    [kelasId, students],
  );
  const siswa = students.find((student) => student.id === siswaId);
  const saldoSebelum = siswa?.balance ?? 0;
  const saldoSetelah = jenis === "setoran" ? saldoSebelum + nominal : saldoSebelum - nominal;
  const isSetoran = jenis === "setoran";

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!siswaId || !nominal) {
      toast.error("Lengkapi data terlebih dahulu");
      return;
    }
    if (!isSetoran && nominal > saldoSebelum) {
      toast.error("Saldo tidak mencukupi");
      return;
    }

    setIsSubmitting(true);
    try {
      const payload = {
        studentId: siswaId,
        amount: nominal,
        note: catatan,
        createdAt: `${tanggal}T08:00:00.000Z`,
      };
      if (isSetoran) {
        await api.createDeposit(payload);
      } else {
        await api.createWithdraw(payload);
      }
      toast.success(isSetoran ? "Setoran tersimpan" : "Penarikan tersimpan");
      navigate({ to: "/app/dashboard" });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Gagal menyimpan transaksi.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-xl">
      <h1 className="text-xl font-bold lg:text-2xl">{isSetoran ? "Input Setoran" : "Input Penarikan"}</h1>
      <p className="text-xs text-muted-foreground">
        {isSetoran ? "Catat setoran tabungan siswa." : "Catat penarikan saldo tabungan siswa."}
      </p>

      <form className="mt-5 space-y-3 rounded-2xl border border-border bg-card p-5" onSubmit={submit}>
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label>Pilih Kelas</Label>
            <Select value={kelasId} onValueChange={setKelasId}>
              <SelectTrigger><SelectValue placeholder="Semua kelas" /></SelectTrigger>
              <SelectContent>
                {classes.map((kelas) => <SelectItem key={kelas.id} value={kelas.id}>{kelas.name}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label>Pilih Siswa</Label>
            <Select value={siswaId} onValueChange={setSiswaId}>
              <SelectTrigger><SelectValue placeholder="Siswa" /></SelectTrigger>
              <SelectContent>
                {filteredSiswa.map((student) => <SelectItem key={student.id} value={student.id}>{student.name}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
        </div>
        <div className="space-y-1.5">
          <Label>Nominal {isSetoran ? "Setoran" : "Penarikan"}</Label>
          <Input inputMode="numeric" placeholder="Rp 0" value={nominal || ""} onChange={(event) => setNominal(Number(event.target.value.replace(/\D/g, "")) || 0)} />
        </div>
        <div className="space-y-1.5">
          <Label>Catatan (opsional)</Label>
          <Textarea placeholder="Misal: tabungan harian" value={catatan} onChange={(event) => setCatatan(event.target.value)} />
        </div>
        <div className="space-y-1.5">
          <Label>Tanggal Transaksi</Label>
          <Input type="date" value={tanggal} onChange={(event) => setTanggal(event.target.value)} />
        </div>

        {siswa ? (
          <div className={`rounded-xl border p-3 ${isSetoran ? "border-primary/30 bg-primary-soft/40" : "border-destructive/30 bg-red-50"}`}>
            <p className="text-xs font-semibold uppercase text-muted-foreground">Preview Transaksi</p>
            <p className="mt-1 font-semibold">{siswa.name}</p>
            <div className="mt-2 grid grid-cols-3 gap-2 text-sm">
              <div><p className="text-[11px] text-muted-foreground">Saldo Sebelum</p><p className="font-semibold">{formatRupiah(saldoSebelum)}</p></div>
              <div><p className="text-[11px] text-muted-foreground">{isSetoran ? "Setoran" : "Penarikan"}</p><p className={`font-semibold ${isSetoran ? "text-primary" : "text-destructive"}`}>{isSetoran ? "+" : "-"}{formatRupiah(nominal)}</p></div>
              <div><p className="text-[11px] text-muted-foreground">Saldo Sesudah</p><p className="font-semibold">{formatRupiah(saldoSetelah)}</p></div>
            </div>
          </div>
        ) : null}

        <div className="flex justify-end pt-2">
          <Button type="submit" className="w-full sm:w-auto" size="lg" disabled={isSubmitting}>{isSubmitting ? "Menyimpan..." : isSetoran ? "Simpan Setoran" : "Simpan Penarikan"}</Button>
        </div>
      </form>
    </div>
  );
}

