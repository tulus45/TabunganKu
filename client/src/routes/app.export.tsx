import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { ArrowLeftRight, FileSpreadsheet, Filter, Printer, Table2 } from "lucide-react";
import { DataTable } from "@/components/DataTable";
import { TransactionTypeBadge } from "@/components/TransactionTypeBadge";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { api, type SchoolClass, type SchoolReport, type Transaction } from "@/lib/api";
import { exportSchoolReportPdf } from "@/lib/report-pdf";
import { exportTransactionReportPdf } from "@/lib/transaction-report-pdf";
import { getSession } from "@/lib/session";
import { toast } from "sonner";

export const Route = createFileRoute("/app/export")({
  head: () => ({ meta: [{ title: "Export Laporan" }] }),
  component: ExportPage,
});

const numberFormatter = new Intl.NumberFormat("id-ID");
const dateFormatter = new Intl.DateTimeFormat("id-ID", {
  day: "2-digit",
  month: "short",
  year: "numeric",
});
const timeFormatter = new Intl.DateTimeFormat("id-ID", {
  hour: "2-digit",
  minute: "2-digit",
});

function formatNominal(value: number) {
  return numberFormatter.format(Number(value ?? 0));
}

function formatDateLabel(value: string) {
  return dateFormatter.format(new Date(value));
}

function formatTimeLabel(value: string) {
  return timeFormatter.format(new Date(value));
}

function renderStack(values: string[], className = "") {
  if (values.length === 0) {
    return <span className="text-muted-foreground">-</span>;
  }

  return (
    <div className={className || "space-y-1"}>
      {values.map((value, index) => <div key={`${value}-${index}`}>{value}</div>)}
    </div>
  );
}

function translateTransactionType(type: Transaction["type"]) {
  if (type === "deposit") {
    return "setoran" as const;
  }

  if (type === "withdraw") {
    return "penarikan" as const;
  }

  return "koreksi" as const;
}

function formatSignedAmount(transaction: Transaction) {
  const amount = Math.abs(Number(transaction.amount ?? 0));

  if (transaction.type === "withdraw") {
    return `-${formatNominal(amount)}`;
  }

  if (transaction.type === "correction" && Number(transaction.amount ?? 0) < 0) {
    return `-${formatNominal(amount)}`;
  }

  return `+${formatNominal(amount)}`;
}

function compareClassName(left: string, right: string) {
  return left.localeCompare(right, "id", { numeric: true });
}

function getDefaultClassSelection(classes: SchoolClass[]) {
  if (classes.length === 1) {
    return classes[0].id;
  }

  return "all";
}

function ExportPage() {
  const session = getSession();
  const [report, setReport] = useState<SchoolReport | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [activeTab, setActiveTab] = useState("school");
  const [selectedSchoolClassId, setSelectedSchoolClassId] = useState("all");
  const [selectedTransactionClassId, setSelectedTransactionClassId] = useState("all");
  const [selectedTransactionStudentId, setSelectedTransactionStudentId] = useState("all");
  const [isLoadingReport, setIsLoadingReport] = useState(true);
  const [isLoadingTransactions, setIsLoadingTransactions] = useState(true);
  const [isExportingSchoolExcel, setIsExportingSchoolExcel] = useState(false);
  const [isExportingSchoolPdf, setIsExportingSchoolPdf] = useState(false);
  const [isExportingTransactionPdf, setIsExportingTransactionPdf] = useState(false);

  useEffect(() => {
    setIsLoadingReport(true);
    api.getSchoolReport()
      .then(setReport)
      .catch((error) => {
        setReport(null);
        toast.error(error instanceof Error ? error.message : "Gagal memuat rekap sekolah.");
      })
      .finally(() => setIsLoadingReport(false));
  }, []);

  const classes = useMemo(() => {
    if (!report || report.scope !== "school") {
      return [] as SchoolClass[];
    }

    return [...(report.classes ?? [])].sort(
      (left, right) =>
        Number(left.level ?? 0) - Number(right.level ?? 0) ||
        left.name.localeCompare(right.name, "id", { numeric: true }),
    );
  }, [report]);

  useEffect(() => {
    const defaultClassId = getDefaultClassSelection(classes);

    setSelectedSchoolClassId((current) => {
      if (classes.length === 0) {
        return "all";
      }

      if (current === "all") {
        return defaultClassId;
      }

      return classes.some((item) => item.id === current) ? current : defaultClassId;
    });

    setSelectedTransactionClassId((current) => {
      if (classes.length === 0) {
        return "all";
      }

      if (current === "all") {
        return defaultClassId;
      }

      return classes.some((item) => item.id === current) ? current : defaultClassId;
    });
  }, [classes]);

  const studentOptions = useMemo(() => {
    if (!report || report.scope !== "school") {
      return [];
    }

    return [...(report.students ?? [])].sort(
      (left, right) =>
        compareClassName(left.className, right.className) ||
        left.studentName.localeCompare(right.studentName, "id", { numeric: true }),
    );
  }, [report]);

  const transactionStudentOptions = useMemo(() => (
    studentOptions.filter((student) => selectedTransactionClassId === "all" || student.classId === selectedTransactionClassId)
  ), [selectedTransactionClassId, studentOptions]);

  useEffect(() => {
    if (selectedTransactionStudentId === "all") {
      return;
    }

    if (!transactionStudentOptions.some((student) => student.id === selectedTransactionStudentId)) {
      setSelectedTransactionStudentId("all");
    }
  }, [selectedTransactionStudentId, transactionStudentOptions]);

  useEffect(() => {
    setIsLoadingTransactions(true);

    const params: Record<string, string> = {};
    if (selectedTransactionClassId !== "all") {
      params.classId = selectedTransactionClassId;
    }
    if (selectedTransactionStudentId !== "all") {
      params.studentId = selectedTransactionStudentId;
    }

    api.getTransactions(Object.keys(params).length > 0 ? params : undefined)
      .then(setTransactions)
      .catch((error) => {
        setTransactions([]);
        toast.error(error instanceof Error ? error.message : "Gagal memuat riwayat transaksi.");
      })
      .finally(() => setIsLoadingTransactions(false));
  }, [selectedTransactionClassId, selectedTransactionStudentId]);

  const filteredStudents = useMemo(() => {
    if (!report || report.scope !== "school") {
      return [];
    }

    const students = report.students ?? [];
    return students.filter((student) => selectedSchoolClassId === "all" || student.classId === selectedSchoolClassId);
  }, [report, selectedSchoolClassId]);

  const filteredSummary = useMemo(() => ({
    studentCount: filteredStudents.length,
    totalDeposit: filteredStudents.reduce((sum, row) => sum + row.totalDeposit, 0),
    totalWithdraw: filteredStudents.reduce((sum, row) => sum + row.totalWithdraw, 0),
    totalCorrection: filteredStudents.reduce((sum, row) => sum + row.totalCorrection, 0),
    totalBalance: filteredStudents.reduce((sum, row) => sum + row.balance, 0),
  }), [filteredStudents]);

  const transactionSummary = useMemo(() => ({
    transactionCount: transactions.length,
    totalDeposit: transactions.filter((item) => item.type === "deposit").reduce((sum, item) => sum + item.amount, 0),
    totalWithdraw: transactions.filter((item) => item.type === "withdraw").reduce((sum, item) => sum + item.amount, 0),
    totalCorrection: transactions.filter((item) => item.type === "correction").reduce((sum, item) => sum + item.amount, 0),
    lastTransactionAt: transactions[0]?.createdAt ?? null,
  }), [transactions]);

  const selectedSchoolClass = classes.find((item) => item.id === selectedSchoolClassId) ?? null;
  const selectedTransactionClass = classes.find((item) => item.id === selectedTransactionClassId) ?? null;
  const selectedTransactionStudent = transactionStudentOptions.find((item) => item.id === selectedTransactionStudentId) ?? null;

  const handleExportSchool = async () => {
    try {
      setIsExportingSchoolExcel(true);
      await api.exportSchool(selectedSchoolClassId === "all" ? undefined : selectedSchoolClassId);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Gagal mengunduh rekap sekolah.");
    } finally {
      setIsExportingSchoolExcel(false);
    }
  };

  const handleExportSchoolPdf = async () => {
    if (!report || report.scope !== "school") {
      return;
    }

    try {
      setIsExportingSchoolPdf(true);
      await exportSchoolReportPdf(report, selectedSchoolClassId);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Gagal membuat PDF rekap sekolah.");
    } finally {
      setIsExportingSchoolPdf(false);
    }
  };

  const handleExportTransactionPdf = async () => {
    if (!report || report.scope !== "school") {
      return;
    }

    try {
      setIsExportingTransactionPdf(true);
      await exportTransactionReportPdf({
        schoolName: session?.access.schoolName ?? report.school?.name ?? "Sekolah Aktif",
        filters: {
          classLabel: selectedTransactionClass?.name ?? "Semua Kelas",
          studentLabel: selectedTransactionStudent?.studentName ?? "Semua Siswa",
        },
        transactions,
      });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Gagal membuat PDF riwayat transaksi.");
    } finally {
      setIsExportingTransactionPdf(false);
    }
  };

  if (isLoadingReport) {
    return <div className="text-sm text-muted-foreground">Memuat rekap sekolah...</div>;
  }

  if (!report) {
    return <div className="text-sm text-muted-foreground">Rekap sekolah belum tersedia.</div>;
  }

  if (report.scope !== "school") {
    return (
      <div className="mx-auto max-w-3xl rounded-2xl border border-dashed border-border bg-card/60 p-6 text-sm text-muted-foreground">
        Export Rekap Tabungan Siswa hanya tersedia saat Anda masuk dalam konteks sekolah aktif. Silakan pilih akses <span className="font-medium text-foreground">Admin Sekolah</span> atau <span className="font-medium text-foreground">Guru</span>.
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div>
        <h1 className="text-xl font-bold lg:text-2xl">Export Laporan</h1>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="h-auto w-full justify-start gap-2 rounded-2xl bg-muted/50 p-1.5">
          <TabsTrigger value="school" className="rounded-xl px-4 py-2">Rekap Tabungan Siswa</TabsTrigger>
          <TabsTrigger value="transactions" className="rounded-xl px-4 py-2">Riwayat Transaksi</TabsTrigger>
        </TabsList>

        <TabsContent value="school" className="mt-0">
          <div className="rounded-2xl border border-border bg-card p-4 shadow-sm">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
              <div>
                <div className="grid h-10 w-10 place-items-center rounded-xl bg-primary-soft text-primary"><Table2 className="h-5 w-5" /></div>
                <h2 className="mt-3 text-sm font-semibold">Rekap Tabungan Siswa</h2>
                <p className="mt-1 text-xs text-muted-foreground">Data siswa, orang tua, dan nominal tabungan siap diexport ke Excel maupun PDF.</p>
              </div>
              <div className="w-full lg:w-auto">
                <div className="mx-auto flex w-full max-w-[320px] flex-col gap-3 lg:mx-0 lg:ml-auto">
                  <div className="space-y-1.5">
                    <Label>Filter Kelas</Label>
                    <Select value={selectedSchoolClassId} onValueChange={setSelectedSchoolClassId}>
                      <SelectTrigger><SelectValue placeholder="Semua kelas" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">Semua Kelas</SelectItem>
                        {classes.map((kelas) => <SelectItem key={kelas.id} value={kelas.id}>{kelas.name}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    <Button className="w-full" variant="outline" onClick={() => void handleExportSchool()} disabled={filteredStudents.length === 0 || isExportingSchoolExcel || isExportingSchoolPdf || isExportingTransactionPdf}>
                      <FileSpreadsheet className="mr-1.5 h-4 w-4" />
                      {isExportingSchoolExcel ? "Menyiapkan Excel..." : selectedSchoolClass ? `Excel ${selectedSchoolClass.name}` : "Export to Excel"}
                    </Button>
                    <Button className="w-full" onClick={() => void handleExportSchoolPdf()} disabled={filteredStudents.length === 0 || isExportingSchoolPdf || isExportingSchoolExcel || isExportingTransactionPdf}>
                      <Printer className="mr-1.5 h-4 w-4" />
                      {isExportingSchoolPdf ? "Membuat PDF..." : selectedSchoolClass ? `PDF ${selectedSchoolClass.name}` : "Export to PDF"}
                    </Button>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
              <div className="rounded-xl border border-border/70 bg-muted/20 p-3">
                <p className="text-xs text-muted-foreground">Kelas Aktif</p>
                <p className="mt-1 text-lg font-bold text-foreground">{selectedSchoolClass?.name ?? "Semua"}</p>
              </div>
              <div className="rounded-xl border border-border/70 bg-muted/20 p-3">
                <p className="text-xs text-muted-foreground">Jumlah Siswa</p>
                <p className="mt-1 text-lg font-bold text-foreground">{numberFormatter.format(filteredSummary.studentCount)}</p>
              </div>
              <div className="rounded-xl border border-border/70 bg-muted/20 p-3">
                <p className="text-xs text-muted-foreground">Total Setoran</p>
                <p className="mt-1 text-lg font-bold text-foreground">{formatNominal(filteredSummary.totalDeposit)}</p>
              </div>
              <div className="rounded-xl border border-border/70 bg-muted/20 p-3">
                <p className="text-xs text-muted-foreground">Total Penarikan</p>
                <p className="mt-1 text-lg font-bold text-foreground">{formatNominal(filteredSummary.totalWithdraw)}</p>
              </div>
              <div className="rounded-xl border border-border/70 bg-muted/20 p-3">
                <p className="text-xs text-muted-foreground">Saldo Akhir</p>
                <p className="mt-1 text-lg font-bold text-primary">{formatNominal(filteredSummary.totalBalance)}</p>
              </div>
            </div>

            <div className="mt-4 flex items-center gap-2 text-xs text-muted-foreground">
              <Filter className="h-3.5 w-3.5" />
              Tabel, file Excel, dan file PDF mengikuti filter kelas yang dipilih. Jika memilih semua kelas, PDF akan dipisah per kelas.
            </div>

            <div className="mt-4">
              <DataTable
                data={filteredStudents}
                empty={selectedSchoolClass ? `Belum ada siswa pada kelas ${selectedSchoolClass.name}.` : "Belum ada data siswa untuk direkap."}
                containerClassName="max-h-[34rem] overflow-auto"
                tableClassName="min-w-0 table-fixed text-[11px] lg:text-sm"
                stickyHeader
                columns={[
                  {
                    key: "className",
                    header: "Kelas",
                    className: "w-[6%]",
                    headerClassName: "whitespace-nowrap",
                    cellClassName: "font-medium",
                    render: (row) => row.className,
                  },
                  {
                    key: "studentName",
                    header: "Nama Siswa",
                    className: "w-[15%]",
                    cellClassName: "break-words font-medium leading-4 lg:leading-5",
                    render: (row) => <span className="font-medium">{row.studentName}</span>,
                  },
                  {
                    key: "nis",
                    header: "NIS",
                    className: "w-[9%]",
                    cellClassName: "break-all leading-4 lg:leading-5",
                    render: (row) => row.nis,
                  },
                  {
                    key: "gender",
                    header: "JK",
                    className: "w-[7%]",
                    headerClassName: "text-center",
                    cellClassName: "text-center",
                    render: (row) => (row.gender === "L" ? "L" : "P"),
                  },
                  {
                    key: "parentNames",
                    header: "Orang Tua",
                    className: "w-[17%]",
                    cellClassName: "break-words",
                    render: (row) => renderStack(row.parentNames, "space-y-1 break-words text-[11px] leading-4 lg:text-xs"),
                  },
                  {
                    key: "parentPhones",
                    header: "No. HP",
                    className: "w-[11%]",
                    cellClassName: "break-all",
                    render: (row) => renderStack(row.parentPhones, "space-y-1 break-all font-mono text-[11px] leading-4 lg:text-xs"),
                  },
                  {
                    key: "totalDeposit",
                    header: "Setoran",
                    className: "w-[9%] text-right",
                    headerClassName: "text-right",
                    cellClassName: "text-right",
                    render: (row) => <span className="block whitespace-nowrap text-right">{formatNominal(row.totalDeposit)}</span>,
                  },
                  {
                    key: "totalWithdraw",
                    header: "Tarik",
                    className: "w-[8%] text-right",
                    headerClassName: "text-right",
                    cellClassName: "text-right",
                    render: (row) => <span className="block whitespace-nowrap text-right">{formatNominal(row.totalWithdraw)}</span>,
                  },
                  {
                    key: "totalCorrection",
                    header: "Koreksi",
                    className: "w-[8%] text-right",
                    headerClassName: "text-right",
                    cellClassName: "text-right",
                    render: (row) => <span className="block whitespace-nowrap text-right">{formatNominal(row.totalCorrection)}</span>,
                  },
                  {
                    key: "balance",
                    header: "Saldo",
                    className: "w-[10%] text-right",
                    headerClassName: "text-right",
                    cellClassName: "text-right",
                    render: (row) => <span className="block whitespace-nowrap text-right font-semibold text-primary">{formatNominal(row.balance)}</span>,
                  },
                ]}
              />
            </div>
          </div>
        </TabsContent>

        <TabsContent value="transactions" className="mt-0">
          <div className="rounded-2xl border border-border bg-card p-4 shadow-sm">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
              <div>
                <div className="grid h-10 w-10 place-items-center rounded-xl bg-primary-soft text-primary"><ArrowLeftRight className="h-5 w-5" /></div>
                <h2 className="mt-3 text-sm font-semibold">Riwayat Transaksi</h2>
                <p className="mt-1 text-xs text-muted-foreground">Detail setiap transaksi siswa lengkap dengan tanggal, catatan, dan petugas input.</p>
              </div>
              <div className="flex flex-col gap-3 sm:min-w-[260px] lg:min-w-[460px]">
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label>Filter Kelas</Label>
                    <Select value={selectedTransactionClassId} onValueChange={setSelectedTransactionClassId}>
                      <SelectTrigger><SelectValue placeholder="Semua kelas" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">Semua Kelas</SelectItem>
                        {classes.map((kelas) => <SelectItem key={kelas.id} value={kelas.id}>{kelas.name}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                    <Label>Filter Nama Siswa</Label>
                    <Select value={selectedTransactionStudentId} onValueChange={setSelectedTransactionStudentId}>
                      <SelectTrigger><SelectValue placeholder="Semua siswa" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">Semua Siswa</SelectItem>
                        {transactionStudentOptions.map((student) => (
                          <SelectItem key={student.id} value={student.id}>{student.studentName}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="flex justify-end">
                  <Button onClick={() => void handleExportTransactionPdf()} disabled={transactions.length === 0 || isExportingTransactionPdf || isExportingSchoolPdf || isExportingSchoolExcel}>
                    <Printer className="mr-1.5 h-4 w-4" />
                    {isExportingTransactionPdf ? "Membuat PDF..." : "Export to PDF"}
                  </Button>
                </div>
              </div>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-6">
              <div className="rounded-xl border border-border/70 bg-muted/20 p-3">
                <p className="text-xs text-muted-foreground">Kelas Aktif</p>
                <p className="mt-1 text-lg font-bold text-foreground">{selectedTransactionClass?.name ?? "Semua"}</p>
              </div>
              <div className="rounded-xl border border-border/70 bg-muted/20 p-3">
                <p className="text-xs text-muted-foreground">Siswa Aktif</p>
                <p className="mt-1 text-lg font-bold text-foreground">{selectedTransactionStudent?.studentName ?? "Semua Siswa"}</p>
              </div>
              <div className="rounded-xl border border-border/70 bg-muted/20 p-3">
                <p className="text-xs text-muted-foreground">Jumlah Transaksi</p>
                <p className="mt-1 text-lg font-bold text-foreground">{numberFormatter.format(transactionSummary.transactionCount)}</p>
              </div>
              <div className="rounded-xl border border-border/70 bg-muted/20 p-3">
                <p className="text-xs text-muted-foreground">Total Setoran</p>
                <p className="mt-1 text-lg font-bold text-foreground">{formatNominal(transactionSummary.totalDeposit)}</p>
              </div>
              <div className="rounded-xl border border-border/70 bg-muted/20 p-3">
                <p className="text-xs text-muted-foreground">Total Penarikan</p>
                <p className="mt-1 text-lg font-bold text-foreground">{formatNominal(transactionSummary.totalWithdraw)}</p>
              </div>
              <div className="rounded-xl border border-border/70 bg-muted/20 p-3">
                <p className="text-xs text-muted-foreground">Transaksi Terakhir</p>
                <p className="mt-1 text-base font-bold text-primary">{transactionSummary.lastTransactionAt ? formatDateLabel(transactionSummary.lastTransactionAt) : "-"}</p>
                <p className="text-xs text-muted-foreground">{transactionSummary.lastTransactionAt ? formatTimeLabel(transactionSummary.lastTransactionAt) : "Belum ada transaksi"}</p>
              </div>
            </div>

            <div className="mt-4 flex items-center gap-2 text-xs text-muted-foreground">
              <Filter className="h-3.5 w-3.5" />
              Filter transaksi dimulai dari kelas, lalu nama siswa. File PDF mengikuti filter yang sedang dipilih.
            </div>

            <div className="mt-4">
              {isLoadingTransactions ? (
                <div className="text-sm text-muted-foreground">Memuat riwayat transaksi...</div>
              ) : (
                <DataTable
                  data={transactions}
                  empty={selectedTransactionStudent ? `Belum ada transaksi untuk ${selectedTransactionStudent.studentName}.` : selectedTransactionClass ? `Belum ada transaksi pada kelas ${selectedTransactionClass.name}.` : "Belum ada data transaksi untuk direkap."}
                  containerClassName="max-h-[34rem] overflow-auto"
                  tableClassName="min-w-0 table-fixed text-[11px] lg:text-sm"
                  stickyHeader
                  columns={[
                    {
                      key: "createdAt",
                      header: "Tanggal",
                      className: "w-[14%]",
                      cellClassName: "leading-4",
                      render: (row) => (
                        <div>
                          <div className="font-medium">{formatDateLabel(row.createdAt)}</div>
                          <div className="text-[11px] text-muted-foreground">{formatTimeLabel(row.createdAt)}</div>
                        </div>
                      ),
                    },
                    {
                      key: "studentName",
                      header: "Nama Siswa",
                      className: "w-[15%]",
                      cellClassName: "break-words font-medium leading-4 lg:leading-5",
                      render: (row) => <span className="font-medium">{row.studentName}</span>,
                    },
                    {
                      key: "nis",
                      header: "NIS",
                      className: "w-[10%]",
                      cellClassName: "break-all",
                      render: (row) => row.nis,
                    },
                    {
                      key: "className",
                      header: "Kelas",
                      className: "w-[8%]",
                      cellClassName: "font-medium",
                      render: (row) => row.className,
                    },
                    {
                      key: "type",
                      header: "Jenis",
                      className: "w-[13%]",
                      render: (row) => <TransactionTypeBadge jenis={translateTransactionType(row.type)} />,
                    },
                    {
                      key: "amount",
                      header: "Nominal",
                      className: "w-[11%] text-right",
                      headerClassName: "text-right",
                      cellClassName: "text-right",
                      render: (row) => (
                        <span className={`block whitespace-nowrap text-right font-semibold ${row.type === "withdraw" || (row.type === "correction" && row.amount < 0) ? "text-destructive" : "text-primary"}`}>
                          {formatSignedAmount(row)}
                        </span>
                      ),
                    },
                    {
                      key: "note",
                      header: "Catatan",
                      className: "w-[17%]",
                      cellClassName: "break-words text-muted-foreground",
                      render: (row) => row.note || "-",
                    },
                    {
                      key: "createdByName",
                      header: "Diinput Oleh",
                      className: "w-[12%]",
                      cellClassName: "break-words",
                      render: (row) => row.createdByName,
                    },
                  ]}
                />
              )}
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
