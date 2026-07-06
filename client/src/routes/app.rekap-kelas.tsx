import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { FileDown, Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/DataTable";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { api, type ClassReport, type SchoolClass } from "@/lib/api";
import { formatRupiah } from "@/lib/mock-data";
import { toast } from "sonner";

function formatGender(gender: string) {
  if (gender === "L") {
    return "Laki-laki";
  }

  if (gender === "P") {
    return "Perempuan";
  }

  return gender || "-";
}

export const Route = createFileRoute("/app/rekap-kelas")({
  head: () => ({ meta: [{ title: "Rekap Kelas" }] }),
  component: RekapKelasPage,
});

function RekapKelasPage() {
  const [classes, setClasses] = useState<SchoolClass[]>([]);
  const [selectedClassId, setSelectedClassId] = useState("");
  const [report, setReport] = useState<ClassReport | null>(null);

  useEffect(() => {
    api.getClasses()
      .then((nextClasses) => {
        setClasses(nextClasses);
        setSelectedClassId((current) => current || nextClasses[0]?.id || "");
      })
      .catch((error) => toast.error(error instanceof Error ? error.message : "Gagal memuat daftar kelas."));
  }, []);

  useEffect(() => {
    if (!selectedClassId) {
      setReport(null);
      return;
    }

    api.getClassReport(selectedClassId)
      .then(setReport)
      .catch((error) => toast.error(error instanceof Error ? error.message : "Gagal memuat rekap kelas."));
  }, [selectedClassId]);

  const selectedClass = report?.class ?? classes.find((kelas) => kelas.id === selectedClassId) ?? null;

  return (
    <div>
      <div className="mb-5 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
        <div className="min-w-0">
          <h1 className="text-xl font-bold lg:text-2xl">Rekap Kelas {selectedClass?.name ?? "-"}</h1>
          <p className="text-xs text-muted-foreground">
            {selectedClass
              ? `Tahun ajaran ${selectedClass.academicYear} - ${report?.summary.studentCount ?? 0} siswa - Total saldo ${formatRupiah(report?.summary.totalBalance ?? 0)}`
              : "Belum ada data kelas."}
          </p>
        </div>
        <div className="flex shrink-0 gap-2">
          <Button variant="outline" onClick={() => selectedClass ? void api.exportClass(selectedClass.id) : toast.error("Belum ada kelas.")}><FileDown className="mr-1.5 h-4 w-4" />Excel</Button>
          <Button variant="outline" onClick={() => toast.info("PDF belum tersedia. Gunakan export Excel untuk MVP ini.")}><Printer className="mr-1.5 h-4 w-4" />PDF</Button>
        </div>
      </div>

      <div className="mb-4 max-w-xs">
        <div className="space-y-1.5">
          <Label>Filter Kelas</Label>
          <Select value={selectedClassId} onValueChange={setSelectedClassId}>
            <SelectTrigger><SelectValue placeholder="Pilih kelas" /></SelectTrigger>
            <SelectContent>
              {classes.map((kelas) => <SelectItem key={kelas.id} value={kelas.id}>{kelas.name}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
      </div>

      <DataTable
        data={report?.students ?? []}
        containerClassName="max-h-[28rem] overflow-auto lg:max-h-[34rem]"
        stickyHeader
        columns={[
          { key: "name", header: "Nama Siswa", render: (row) => <span className="font-medium">{row.studentName}</span> },
          { key: "nis", header: "NIS", render: (row) => row.nis },
          { key: "gender", header: "Jenis Kelamin", render: (row) => formatGender(row.gender) },
          { key: "deposit", header: "Total Setoran", render: (row) => <span className="text-primary">{formatRupiah(row.totalDeposit)}</span> },
          { key: "withdraw", header: "Total Penarikan", render: (row) => <span className="text-destructive">{formatRupiah(row.totalWithdraw)}</span> },
          { key: "balance", header: "Saldo Akhir", render: (row) => <span className="font-semibold">{formatRupiah(row.balance)}</span> },
        ]}
      />
    </div>
  );
}