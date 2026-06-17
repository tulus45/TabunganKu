import { createFileRoute } from "@tanstack/react-router";
import { FileDown, Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/DataTable";
import { kelasList, siswaList, transaksiList, formatRupiah } from "@/lib/mock-data";
import { toast } from "sonner";

export const Route = createFileRoute("/app/rekap-kelas")({
  head: () => ({ meta: [{ title: "Rekap Kelas" }] }),
  component: () => {
    const k = kelasList[0];
    const siswa = siswaList.filter((s) => s.kelasId === k.id);
    const rows = siswa.map((s) => {
      const trx = transaksiList.filter((t) => t.siswaId === s.id);
      const setor = trx.filter((t) => t.jenis === "setoran").reduce((a, b) => a + b.nominal, 0);
      const tarik = trx.filter((t) => t.jenis === "penarikan").reduce((a, b) => a + b.nominal, 0);
      return { id: s.id, nama: s.nama, setor, tarik, saldo: s.saldo };
    });

    return (
      <div>
        <div className="mb-5 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
          <div className="min-w-0">
            <h1 className="text-xl font-bold lg:text-2xl">Rekap Kelas {k.nama}</h1>
            <p className="text-xs text-muted-foreground">Tahun ajaran {k.tahunAjaran} · {siswa.length} siswa · Total saldo {formatRupiah(k.totalSaldo)}</p>
          </div>
          <div className="flex shrink-0 gap-2">
            <Button variant="outline" onClick={() => toast.success("Export Excel disiapkan")}><FileDown className="mr-1.5 h-4 w-4" />Excel</Button>
            <Button variant="outline" onClick={() => toast.success("Cetak PDF disiapkan")}><Printer className="mr-1.5 h-4 w-4" />PDF</Button>
          </div>
        </div>
        <DataTable
          data={rows}
          columns={[
            { key: "n", header: "Nama Siswa", render: (r) => <span className="font-medium">{r.nama}</span> },
            { key: "s", header: "Total Setoran", render: (r) => <span className="text-primary">{formatRupiah(r.setor)}</span> },
            { key: "t", header: "Total Penarikan", render: (r) => <span className="text-destructive">{formatRupiah(r.tarik)}</span> },
            { key: "sl", header: "Saldo Akhir", render: (r) => <span className="font-semibold">{formatRupiah(r.saldo)}</span> },
          ]}
        />
      </div>
    );
  },
});