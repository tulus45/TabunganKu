import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { DataTable } from "@/components/DataTable";
import { BalanceCard } from "@/components/BalanceCard";
import { TransactionTypeBadge } from "@/components/TransactionTypeBadge";
import { AdBanner } from "@/components/AdBanner";
import { Button } from "@/components/ui/button";
import { api, type Student, type Transaction } from "@/lib/api";
import { formatRupiah, formatTanggal } from "@/lib/mock-data";
import { EmptyState } from "@/components/EmptyState";
import { toast } from "sonner";

export const Route = createFileRoute("/app/riwayat-saya")({
  validateSearch: (search: Record<string, unknown>) => ({
    siswa: typeof search.siswa === "string" ? search.siswa : undefined,
  }),
  head: () => ({ meta: [{ title: "Riwayat Tabungan" }] }),
  component: RiwayatSaya,
});

function RiwayatSaya() {
  const navigate = useNavigate();
  const { siswa } = Route.useSearch();
  const [students, setStudents] = useState<Student[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);

  useEffect(() => {
    let cancelled = false;

    api.getStudents()
      .then((nextStudents) => {
        if (cancelled) {
          return;
        }

        setStudents(nextStudents);
        setSelectedId((current) => {
          if (siswa && nextStudents.some((student) => student.id === siswa)) {
            return siswa;
          }
          if (current && nextStudents.some((student) => student.id === current)) {
            return current;
          }
          return nextStudents[0]?.id ?? null;
        });
      })
      .catch((error) => {
        if (!cancelled) {
          toast.error(error instanceof Error ? error.message : "Gagal memuat riwayat tabungan.");
        }
      });

    return () => {
      cancelled = true;
    };
  }, [siswa]);

  useEffect(() => {
    if (!selectedId) {
      setTransactions([]);
      return;
    }

    api.getStudentTransactions(selectedId)
      .then(setTransactions)
      .catch((error) => toast.error(error instanceof Error ? error.message : "Gagal memuat riwayat transaksi."));
  }, [selectedId]);

  const selectedStudent = useMemo(
    () => students.find((student) => student.id === selectedId) ?? null,
    [selectedId, students],
  );

  const handleSelectStudent = (studentId: string) => {
    setSelectedId(studentId);
    void navigate({ to: "/app/riwayat-saya", search: { siswa: studentId }, replace: true });
  };

  if (!selectedStudent) return <EmptyState title="Belum ada data anak" />;

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="text-xl font-bold lg:text-2xl">{selectedStudent.name}</h1>
      <p className="text-xs text-muted-foreground">Kelas {selectedStudent.className} - NIS {selectedStudent.nis}</p>

      {students.length > 1 ? (
        <div className="mt-4 flex flex-wrap gap-2">
          {students.map((student) => {
            const active = student.id === selectedStudent.id;
            return (
              <Button
                key={student.id}
                type="button"
                variant={active ? "default" : "outline"}
                size="sm"
                className="rounded-full"
                onClick={() => handleSelectStudent(student.id)}
              >
                {student.name}
              </Button>
            );
          })}
        </div>
      ) : null}

      <div className="mt-4"><BalanceCard saldo={selectedStudent.balance} /></div>

      <h2 className="mb-2 mt-6 text-sm font-bold">Riwayat Transaksi</h2>
      <DataTable
        data={transactions}
        columns={[
          { key: "date", header: "Tanggal", render: (row) => formatTanggal(row.createdAt) },
          { key: "type", header: "Jenis", render: (row) => <TransactionTypeBadge jenis={translateType(row.type)} /> },
          { key: "amount", header: "Nominal", render: (row) => <span className={row.type === "withdraw" ? "font-semibold text-destructive" : "font-semibold text-primary"}>{row.type === "withdraw" ? "-" : "+"}{formatRupiah(row.amount)}</span> },
          { key: "note", header: "Catatan", render: (row) => row.note || "-" },
        ]}
      />

      <AdBanner />
    </div>
  );
}

function translateType(type: Transaction["type"]) {
  if (type === "deposit") return "setoran";
  if (type === "withdraw") return "penarikan";
  return "koreksi";
}