import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { siswaList, kelasList, formatRupiah } from "@/lib/mock-data";
import { toast } from "sonner";

export const Route = createFileRoute("/app/input-setoran")({
  validateSearch: (s: Record<string, unknown>) => ({ siswa: typeof s.siswa === "string" ? s.siswa : undefined }),
  head: () => ({ meta: [{ title: "Input Setoran" }] }),
  component: () => <TrxForm jenis="setoran" />,
});

export function TrxForm({ jenis }: { jenis: "setoran" | "penarikan" }) {
  const navigate = useNavigate();
  const sp = Route.useSearch() as { siswa?: string };
  const [siswaId, setSiswaId] = useState(sp.siswa ?? "");
  const [kelasId, setKelasId] = useState("");
  const [nominal, setNominal] = useState<number>(0);
  const [catatan, setCatatan] = useState("");
  const [tanggal, setTanggal] = useState(new Date().toISOString().slice(0, 10));

  const filteredSiswa = kelasId ? siswaList.filter((s) => s.kelasId === kelasId) : siswaList;
  const siswa = siswaList.find((s) => s.id === siswaId);
  const saldoSebelum = siswa?.saldo ?? 0;
  const saldoSetelah = jenis === "setoran" ? saldoSebelum + nominal : saldoSebelum - nominal;

  const isSetoran = jenis === "setoran";

  return (
    <div className="mx-auto max-w-xl">
      <h1 className="text-xl font-bold lg:text-2xl">{isSetoran ? "Input Setoran" : "Input Penarikan"}</h1>
      <p className="text-xs text-muted-foreground">{isSetoran ? "Catat setoran tabungan siswa." : "Catat penarikan saldo tabungan siswa."}</p>

      <form
        className="mt-5 space-y-3 rounded-2xl border border-border bg-card p-5"
        onSubmit={(e) => {
          e.preventDefault();
          if (!siswaId || !nominal) return toast.error("Lengkapi data terlebih dahulu");
          if (!isSetoran && nominal > saldoSebelum) return toast.error("Saldo tidak mencukupi");
          toast.success(isSetoran ? "Setoran tersimpan" : "Penarikan tersimpan");
          navigate({ to: "/app/dashboard" });
        }}
      >
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label>Pilih Kelas</Label>
            <Select value={kelasId} onValueChange={setKelasId}>
              <SelectTrigger><SelectValue placeholder="Semua kelas" /></SelectTrigger>
              <SelectContent>{kelasList.map((k) => <SelectItem key={k.id} value={k.id}>{k.nama}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label>Pilih Siswa</Label>
            <Select value={siswaId} onValueChange={setSiswaId}>
              <SelectTrigger><SelectValue placeholder="Siswa" /></SelectTrigger>
              <SelectContent>{filteredSiswa.map((s) => <SelectItem key={s.id} value={s.id}>{s.nama}</SelectItem>)}</SelectContent>
            </Select>
          </div>
        </div>
        <div className="space-y-1.5">
          <Label>Nominal {isSetoran ? "Setoran" : "Penarikan"}</Label>
          <Input inputMode="numeric" placeholder="Rp 0" value={nominal || ""} onChange={(e) => setNominal(Number(e.target.value.replace(/\D/g, "")) || 0)} />
        </div>
        <div className="space-y-1.5">
          <Label>Catatan (opsional)</Label>
          <Textarea placeholder="Misal: tabungan harian" value={catatan} onChange={(e) => setCatatan(e.target.value)} />
        </div>
        <div className="space-y-1.5">
          <Label>Tanggal Transaksi</Label>
          <Input type="date" value={tanggal} onChange={(e) => setTanggal(e.target.value)} />
        </div>

        {siswa && (
          <div className={`rounded-xl border p-3 ${isSetoran ? "border-primary/30 bg-primary-soft/40" : "border-destructive/30 bg-red-50"}`}>
            <p className="text-xs font-semibold uppercase text-muted-foreground">Preview Transaksi</p>
            <p className="mt-1 font-semibold">{siswa.nama}</p>
            <div className="mt-2 grid grid-cols-3 gap-2 text-sm">
              <div><p className="text-[11px] text-muted-foreground">Saldo Sebelum</p><p className="font-semibold">{formatRupiah(saldoSebelum)}</p></div>
              <div><p className="text-[11px] text-muted-foreground">{isSetoran ? "Setoran" : "Penarikan"}</p><p className={`font-semibold ${isSetoran ? "text-primary" : "text-destructive"}`}>{isSetoran ? "+" : "-"}{formatRupiah(nominal)}</p></div>
              <div><p className="text-[11px] text-muted-foreground">Saldo Sesudah</p><p className="font-semibold">{formatRupiah(saldoSetelah)}</p></div>
            </div>
          </div>
        )}

        <div className="flex justify-end pt-2">
          <Button type="submit" className="w-full sm:w-auto" size="lg">{isSetoran ? "Simpan Setoran" : "Simpan Penarikan"}</Button>
        </div>
      </form>
    </div>
  );
}