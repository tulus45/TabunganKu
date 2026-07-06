import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/DataTable";
import { TransactionTypeBadge } from "@/components/TransactionTypeBadge";
import { BalanceCard } from "@/components/BalanceCard";
import { api, type Student, type Transaction } from "@/lib/api";
import { formatRupiah, formatTanggal } from "@/lib/mock-data";
import { EmptyState } from "@/components/EmptyState";
import { toast } from "sonner";

export const Route = createFileRoute("/app/riwayat/$id")({
  head: () => ({ meta: [{ title: "Riwayat Siswa" }] }),
  component: RiwayatSiswaPage,
});

function RiwayatSiswaPage() {
  const { id } = Route.useParams();
  const [student, setStudent] = useState<Student | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);

  useEffect(() => {
    Promise.all([api.getStudent(id), api.getStudentTransactions(id)])
      .then(([nextStudent, nextTransactions]) => {
        setStudent(nextStudent);
        setTransactions(nextTransactions);
      })
      .catch((error) => toast.error(error instanceof Error ? error.message : "Gagal memuat riwayat siswa."));
  }, [id]);

  if (!student) return <EmptyState title="Siswa tidak ditemukan" />;

  return (
    <div className="mx-auto max-w-3xl">
      <Button asChild variant="ghost" size="sm" className="mb-2"><Link to="/app/siswa"><ArrowLeft className="mr-1.5 h-4 w-4" />Kembali</Link></Button>
      <h1 className="text-xl font-bold lg:text-2xl">{student.name}</h1>
      <p className="text-xs text-muted-foreground">Kelas {student.className} · NIS {student.nis}</p>
      <div className="mt-4"><BalanceCard saldo={student.balance} sub="Saldo saat ini" /></div>

      <h2 className="mb-2 mt-6 text-sm font-bold">Riwayat Transaksi</h2>
      <DataTable
        data={transactions}
        columns={[
          { key: "date", header: "Tanggal", render: (row) => formatTanggal(row.createdAt) },
          { key: "type", header: "Jenis", render: (row) => <TransactionTypeBadge jenis={translateType(row.type)} /> },
          { key: "amount", header: "Nominal", render: (row) => <span className={row.type === "withdraw" ? "font-semibold text-destructive" : "font-semibold text-primary"}>{row.type === "withdraw" ? "-" : "+"}{formatRupiah(row.amount)}</span> },
          { key: "note", header: "Catatan", render: (row) => row.note || "-" },
          { key: "by", header: "Diinput Oleh", render: (row) => row.createdByName },
        ]}
      />
    </div>
  );
}

function translateType(type: Transaction["type"]) {
  if (type === "deposit") return "setoran";
  if (type === "withdraw") return "penarikan";
  return "koreksi";
}

