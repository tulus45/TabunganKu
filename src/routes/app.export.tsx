import { createFileRoute } from "@tanstack/react-router";
import { FileDown, FileSpreadsheet, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export const Route = createFileRoute("/app/export")({
  head: () => ({ meta: [{ title: "Export Laporan" }] }),
  component: () => (
    <div className="mx-auto max-w-2xl">
      <h1 className="text-xl font-bold lg:text-2xl">Export Laporan</h1>
      <p className="text-xs text-muted-foreground">Unduh laporan tabungan dalam format Excel atau PDF.</p>
      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        {[
          { t: "Rekap Per Kelas", d: "Total setoran, penarikan, dan saldo per kelas." },
          { t: "Riwayat Transaksi", d: "Seluruh transaksi pada periode tertentu." },
          { t: "Daftar Siswa", d: "Data siswa beserta saldo terkini." },
          { t: "Laporan Bulanan", d: "Ringkasan aktivitas tabungan bulanan." },
        ].map((x) => (
          <div key={x.t} className="rounded-2xl border border-border bg-card p-4">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-primary-soft text-primary"><FileText className="h-5 w-5" /></div>
            <h3 className="mt-3 text-sm font-semibold">{x.t}</h3>
            <p className="mt-1 text-xs text-muted-foreground">{x.d}</p>
            <div className="mt-3 flex gap-2">
              <Button variant="outline" size="sm" onClick={() => toast.success("Excel diunduh")}><FileSpreadsheet className="mr-1.5 h-3.5 w-3.5" />Excel</Button>
              <Button variant="outline" size="sm" onClick={() => toast.success("PDF diunduh")}><FileDown className="mr-1.5 h-3.5 w-3.5" />PDF</Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  ),
});