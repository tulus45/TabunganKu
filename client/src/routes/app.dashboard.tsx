import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import {
  type LucideIcon,
  Activity,
  ArrowDownCircle,
  ArrowUpCircle,
  BookOpen,
  Building2,
  GraduationCap,
  History,
  Plus,
  UserCog,
  Users,
  Wallet,
} from "lucide-react";
import {
  api,
  type PlatformLeaderboardSchool,
  type School,
  type SchoolClass,
  type SchoolReport,
  type Student,
  type Teacher,
  type Transaction,
} from "@/lib/api";
import { getSession } from "@/lib/session";
import { type Role, formatRupiah, formatTanggal } from "@/lib/mock-data";
import { cn } from "@/lib/utils";
import { StatCard } from "@/components/StatCard";
import { AdBanner } from "@/components/AdBanner";
import { IndonesiaSchoolMap } from "@/components/IndonesiaSchoolMap";
import { BalanceCard } from "@/components/BalanceCard";
import { TransactionTypeBadge } from "@/components/TransactionTypeBadge";
import { DataTable } from "@/components/DataTable";
import { StudentAvatar } from "@/components/StudentAvatar";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/app/dashboard")({
  head: () => ({ meta: [{ title: "Dashboard - TabunganKu" }] }),
  component: DashboardRouter,
});

function PageHeader({ title, subtitle, actions }: { title: string; subtitle?: string; actions?: React.ReactNode }) {
  return (
    <div className="mb-5 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
      <div className="min-w-0">
        <h1 className="truncate text-xl font-bold lg:text-2xl">{title}</h1>
        {subtitle ? <p className="text-xs text-muted-foreground">{subtitle}</p> : null}
      </div>
      {actions ? <div className="flex shrink-0 gap-2">{actions}</div> : null}
    </div>
  );
}

function getToneClass(tone: "primary" | "info" | "neutral" | "danger" = "primary") {
  return tone === "primary"
    ? "bg-primary-soft text-primary"
    : tone === "info"
      ? "bg-blue-50 text-info"
      : tone === "danger"
        ? "bg-red-50 text-destructive"
        : "bg-muted text-muted-foreground";
}

function SectionCard({
  title,
  subtitle,
  icon: Icon,
  tone = "primary",
  className,
  bodyClassName,
  children,
}: {
  title: string;
  subtitle?: string;
  icon?: LucideIcon;
  tone?: "primary" | "info" | "neutral" | "danger";
  className?: string;
  bodyClassName?: string;
  children: React.ReactNode;
}) {
  const toneClass = getToneClass(tone);

  return (
    <section className={cn("rounded-2xl border border-border bg-card p-4 shadow-sm", className)}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="truncate text-sm font-bold text-foreground">{title}</h2>
          {subtitle ? <p className="mt-1 text-xs text-muted-foreground">{subtitle}</p> : null}
        </div>
        {Icon ? (
          <div className={cn("grid h-9 w-9 shrink-0 place-items-center rounded-xl", toneClass)}>
            <Icon className="h-4 w-4" />
          </div>
        ) : null}
      </div>
      <div className={cn("mt-3.5", bodyClassName)}>{children}</div>
    </section>
  );
}

function LeaderboardCard<T extends { id: string }>({
  title,
  subtitle,
  icon: Icon,
  tone = "primary",
  items,
  empty,
  compact = false,
  className,
  bodyClassName,
  renderLabel,
  renderValue,
  renderMeta,
}: {
  title: string;
  subtitle?: string;
  icon: LucideIcon;
  tone?: "primary" | "info";
  items: T[];
  empty: string;
  compact?: boolean;
  className?: string;
  bodyClassName?: string;
  renderLabel: (item: T) => string;
  renderValue: (item: T) => string;
  renderMeta: (item: T) => string;
}) {
  const toneClass = getToneClass(tone);

  return (
    <SectionCard
      title={title}
      subtitle={subtitle}
      icon={Icon}
      tone={tone}
      className={className}
      bodyClassName={cn(compact ? "space-y-2.5" : "space-y-3", bodyClassName)}
    >
      {items.map((item, index) => (
        <div
          key={item.id}
          className={cn(
            "flex items-center rounded-xl border border-border/70 bg-muted/20",
            compact ? "gap-2.5 px-2.5 py-2.5" : "gap-3 p-3",
          )}
        >
          <div
            className={cn(
              "grid shrink-0 place-items-center rounded-full font-bold",
              compact ? "h-8 w-8 text-xs" : "h-9 w-9 text-sm",
              toneClass,
            )}
          >
            {index + 1}
          </div>
          <div className="min-w-0 flex-1">
            <p className={cn("truncate text-foreground", compact ? "text-sm font-semibold leading-5" : "font-medium")}>
              {renderLabel(item)}
            </p>
            <p className="text-xs text-muted-foreground">{renderMeta(item)}</p>
          </div>
          <p className={cn("shrink-0 text-right font-bold text-foreground", compact ? "text-[15px]" : "text-sm")}>
            {renderValue(item)}
          </p>
        </div>
      ))}
      {items.length === 0 ? <p className="text-sm text-muted-foreground">{empty}</p> : null}
    </SectionCard>
  );
}

function getCurrentMonthLabel() {
  return new Intl.DateTimeFormat("id-ID", {
    month: "long",
    year: "numeric",
  }).format(new Date());
}

function DashboardRouter() {
  const navigate = useNavigate();
  const [role, setRole] = useState<Role | null>(null);

  useEffect(() => {
    const session = getSession();
    if (!session) {
      navigate({ to: "/login" });
      return;
    }
    setRole(session.access.role);
  }, [navigate]);

  if (!role) return null;
  if (role === "super_admin") return <SuperAdminDash />;
  if (role === "admin_sekolah") return <AdminSekolahDash />;
  if (role === "guru") return <GuruDash />;
  return <WaliMuridDash />;
}

function SuperAdminDash() {
  const [report, setReport] = useState<SchoolReport | null>(null);
  const [schools, setSchools] = useState<School[]>([]);
  const currentMonthLabel = useMemo(() => getCurrentMonthLabel(), []);

  useEffect(() => {
    Promise.allSettled([api.getSchoolReport(), api.getSchools()]).then(([reportResult, schoolsResult]) => {
      setReport(reportResult.status === "fulfilled" ? reportResult.value : null);
      setSchools(schoolsResult.status === "fulfilled" ? schoolsResult.value : []);
    });
  }, []);

  const summary = report?.summary ?? {};
  const topSavingsSchools = report?.topSavingsSchools ?? [];
  const topTransactionSchools = report?.topTransactionSchools ?? [];
  const topStudentSchools = useMemo(() => {
    const schools = report?.schools ?? [];
    return [...schools]
      .filter((school) => school.studentCount > 0)
      .sort(
        (left, right) =>
          right.studentCount - left.studentCount ||
          right.classCount - left.classCount ||
          left.name.localeCompare(right.name, "id"),
      )
      .slice(0, 3);
  }, [report]);

  return (
    <div>
      <PageHeader title="Dashboard Super Admin" subtitle={`Ringkasan platform TabunganKu - ${currentMonthLabel}`} />
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-3">
        <StatCard label="Total Sekolah" value={summary.schoolCount ?? 0} icon={Building2} />
        <StatCard label="Pengguna Guru" value={summary.teacherCount ?? 0} icon={Users} tone="info" />
        <StatCard label="Total Siswa" value={summary.studentCount ?? 0} icon={GraduationCap} tone="neutral" />
        <StatCard label="Total Tabungan" value={formatRupiah(summary.totalBalance ?? 0)} icon={Wallet} tone="primary" />
        <StatCard label="Transaksi Bulan Ini" value={summary.monthlyTransactionCount ?? 0} icon={Activity} tone="info" />
        <StatCard label="Tabungan Bulan Ini" value={formatRupiah(summary.monthlyNetSavings ?? 0)} icon={Wallet} tone="primary" />
      </div>


      <div className="mt-6 grid gap-5 xl:grid-cols-3">
        <LeaderboardCard
          title="Top 3 Tabungan Terbanyak"
          subtitle="Peringkat berdasarkan total tabungan aktif per sekolah."
          icon={Wallet}
          items={topSavingsSchools}
          empty="Belum ada sekolah dengan tabungan aktif."
          renderLabel={(item) => item.name}
          renderValue={(item) => formatRupiah(item.totalBalance)}
          renderMeta={(item) => `${item.studentCount} siswa - ${item.classCount} kelas`}
        />
        <LeaderboardCard
          title="Top 3 Transaksi Terbanyak"
          subtitle="Peringkat berdasarkan jumlah transaksi sekolah."
          icon={Activity}
          tone="info"
          items={topTransactionSchools}
          empty="Belum ada transaksi yang tercatat."
          renderLabel={(item) => item.name}
          renderValue={(item) => `${item.transactionCount} trx`}
          renderMeta={(item) => `${formatRupiah(item.totalBalance)} - ${item.studentCount} siswa`}
        />
        <LeaderboardCard
          title="Top 3 Jumlah Siswa Terbanyak"
          subtitle="Peringkat berdasarkan jumlah siswa aktif per sekolah."
          icon={GraduationCap}
          items={topStudentSchools}
          empty="Belum ada sekolah yang memiliki siswa aktif."
          renderLabel={(item) => item.name}
          renderValue={(item) => `${item.studentCount} siswa`}
          renderMeta={(item) => `${item.classCount} kelas - ${item.transactionCount} trx`}
        />
      </div>

      <div className="mt-6">
        <IndonesiaSchoolMap schools={schools} />
      </div>

      <AdBanner />
    </div>
  );
}

function AdminSekolahDash() {
  const session = getSession();
  const [report, setReport] = useState<SchoolReport | null>(null);
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);

  useEffect(() => {
    Promise.all([
      api.getSchoolReport(),
      api.getTeachers(),
      api.getTransactions({ limit: "5" }),
    ])
      .then(([nextReport, nextTeachers, nextTransactions]) => {
        setReport(nextReport);
        setTeachers(nextTeachers);
        setTransactions(nextTransactions);
      })
      .catch(() => {
        setReport(null);
        setTeachers([]);
        setTransactions([]);
      });
  }, []);

  const classes = report?.classes ?? [];
  const summary = report?.summary ?? {};
  const students = report?.students ?? [];
  const topStudents = useMemo(() => {
    return [...students]
      .sort(
        (left, right) =>
          right.balance - left.balance ||
          right.totalDeposit - left.totalDeposit ||
          left.studentName.localeCompare(right.studentName, "id"),
      )
      .slice(0, 5);
  }, [students]);

  return (
    <div>
      <PageHeader title="Dashboard Admin" subtitle={session?.access.schoolName} />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        <StatCard label="Kelas" value={summary.classCount ?? 0} icon={BookOpen} />
        <StatCard label="Siswa" value={summary.studentCount ?? 0} icon={GraduationCap} tone="info" />
        <StatCard label="Guru" value={teachers.length} icon={UserCog} tone="neutral" />
        <StatCard label="Total Saldo" value={formatRupiah(summary.totalBalance ?? 0)} icon={Wallet} />
        <StatCard label="Transaksi Bulan Ini" value={summary.monthlyTransactionCount ?? 0} icon={Activity} tone="info" />
      </div>

      <div className="mt-5 grid items-start gap-4 lg:grid-cols-[1.08fr_1fr_1fr]">
        <SectionCard title="Daftar Kelas" icon={BookOpen} tone="neutral" className="h-full">
          <DataTable
            data={classes}
            containerClassName="max-h-[22rem] overflow-auto rounded-xl border-border/70 shadow-none"
            tableClassName="min-w-0 table-fixed text-xs"
            stickyHeader
            columns={[
              {
                key: "name",
                header: "Kelas",
                className: "w-[16%] align-top",
                headerClassName: "px-2.5 py-2.5 text-[11px]",
                cellClassName: "px-2.5 py-2",
                render: (row) => <span className="font-semibold">{row.name}</span>,
              },
              {
                key: "teachers",
                header: "Guru",
                className: "w-[40%] align-top whitespace-normal",
                headerClassName: "px-2.5 py-2.5 text-[11px]",
                cellClassName: "px-2.5 py-2",
                render: (row) => <span className="block whitespace-normal break-words leading-5">{row.teacherNames?.join(", ") || "-"}</span>,
              },
              {
                key: "studentCount",
                header: "Siswa",
                className: "w-[14%] text-center align-top",
                headerClassName: "px-2.5 py-2.5 text-center text-[11px]",
                cellClassName: "px-2.5 py-2 text-center",
                render: (row) => <span className="block text-center">{row.studentCount}</span>,
              },
              {
                key: "balance",
                header: "Total Saldo",
                className: "w-[30%] text-right align-top",
                headerClassName: "px-2.5 py-2.5 text-right text-[11px]",
                cellClassName: "px-2.5 py-2 text-right",
                render: (row) => <span className="block text-right">{formatRupiah(row.totalBalance)}</span>,
              },
            ]}
            empty="Belum ada kelas"
          />
        </SectionCard>
        <div className="h-full">
          <LeaderboardCard
            title="Top 5 Siswa dengan Tabungan Terbanyak"
            compact
            icon={GraduationCap}
            className="h-full"
            bodyClassName="max-h-[22rem] overflow-auto pr-1"
            items={topStudents}
            empty="Belum ada siswa."
            renderLabel={(item) => item.studentName}
            renderValue={(item) => formatRupiah(item.balance)}
            renderMeta={(item) => `${item.className} - Setoran ${formatRupiah(item.totalDeposit)}`}
          />
        </div>
        <SectionCard title="Aktivitas Transaksi Terbaru" icon={History} tone="info" className="h-full">
          <div className="space-y-1.5">
            {transactions.slice(0, 5).map((transaction) => (
              <div key={transaction.id} className="flex items-center justify-between gap-3 rounded-xl border border-border/70 bg-muted/20 px-2.5 py-2 text-sm">
                <div className="min-w-0">
                  <p className="truncate font-semibold leading-5">{transaction.studentName}</p>
                  <p className="text-xs text-muted-foreground">{formatTanggal(transaction.createdAt)} - oleh {transaction.createdByName}</p>
                </div>
                <div className="shrink-0 text-right">
                  <TransactionTypeBadge jenis={translateType(transaction.type)} />
                  <p className={`mt-1 text-[15px] font-semibold ${transaction.type === "withdraw" ? "text-destructive" : "text-primary"}`}>
                    {transaction.type === "withdraw" ? "-" : "+"}{formatRupiah(transaction.amount)}
                  </p>
                </div>
              </div>
            ))}
            {transactions.length === 0 ? <p className="text-sm text-muted-foreground">Belum ada transaksi.</p> : null}
          </div>
        </SectionCard>
      </div>

      <AdBanner />
    </div>
  );
}

function GuruDash() {
  const session = getSession();
  const [classes, setClasses] = useState<SchoolClass[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);

  useEffect(() => {
    Promise.all([
      api.getClasses(),
      api.getStudents(),
      api.getTransactions({ limit: "5" }),
    ])
      .then(([nextClasses, nextStudents, nextTransactions]) => {
        setClasses(nextClasses);
        setStudents(nextStudents);
        setTransactions(nextTransactions);
      })
      .catch(() => {
        setClasses([]);
        setStudents([]);
        setTransactions([]);
      });
  }, []);

  const totalSaldo = students.reduce((sum, student) => sum + student.balance, 0);
  const topStudents = useMemo(() => {
    return [...students]
      .sort((left, right) => right.balance - left.balance || left.name.localeCompare(right.name, "id"))
      .slice(0, 5);
  }, [students]);

  return (
    <div>
      <PageHeader title="Dashboard Guru" subtitle={`${session?.user.name ?? "Guru"} - ${session?.access.schoolName ?? ""}`} />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Kelas Dipegang" value={classes.length} icon={BookOpen} />
        <StatCard label="Jumlah Siswa" value={students.length} icon={GraduationCap} tone="info" />
        <StatCard label="Total Saldo Kelas" value={formatRupiah(totalSaldo)} icon={Wallet} />
        <StatCard label="Transaksi Terbaru" value={transactions.length} icon={Activity} tone="info" />
      </div>

      <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
        <Button asChild><Link to="/app/input-setoran"><ArrowDownCircle className="mr-1.5 h-4 w-4" />Setoran</Link></Button>
        <Button asChild variant="outline"><Link to="/app/input-penarikan"><ArrowUpCircle className="mr-1.5 h-4 w-4" />Penarikan</Link></Button>
        <Button asChild variant="outline"><Link to="/app/export"><Wallet className="mr-1.5 h-4 w-4" />Rekap</Link></Button>
        <Button asChild variant="outline"><Link to="/app/siswa-guru" search={{ open: "create" }}><Plus className="mr-1.5 h-4 w-4" />Tambah Siswa</Link></Button>
      </div>

      <div className="mt-5 grid gap-4 lg:grid-cols-2">
        <SectionCard title="Top 5 Siswa dengan Tabungan Terbanyak" icon={GraduationCap} className="h-full">
          <div className="space-y-1.5">
            {topStudents.map((student, index) => (
              <Link key={student.id} to="/app/riwayat/$id" params={{ id: student.id }} className="block">
                <div className="flex items-center gap-2.5 rounded-xl border border-border/70 bg-muted/20 px-2.5 py-2 transition hover:bg-muted/40">
                  <div className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-primary-soft text-xs font-bold text-primary">
                    {index + 1}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold leading-5 text-foreground">{student.name}</p>
                    <p className="text-xs text-muted-foreground">Kelas {student.className} - NIS {student.nis}</p>
                  </div>
                  <p className="shrink-0 text-right text-[15px] font-bold text-foreground">{formatRupiah(student.balance)}</p>
                </div>
              </Link>
            ))}
            {topStudents.length === 0 ? <p className="text-sm text-muted-foreground">Belum ada siswa pada kelas yang ditugaskan.</p> : null}
          </div>
        </SectionCard>
        <SectionCard title="Riwayat Transaksi Terbaru" icon={History} tone="info" className="h-full">
          <div className="space-y-1.5">
            {transactions.slice(0, 5).map((transaction) => (
              <div key={transaction.id} className="flex items-center justify-between gap-3 rounded-xl border border-border/70 bg-muted/20 px-2.5 py-2 text-sm">
                <div className="min-w-0">
                  <p className="truncate font-semibold leading-5">{transaction.studentName}</p>
                  <p className="text-xs text-muted-foreground">{formatTanggal(transaction.createdAt)} - {transaction.className}</p>
                </div>
                <div className="shrink-0 text-right">
                  <TransactionTypeBadge jenis={translateType(transaction.type)} />
                  <p className={`mt-1 text-[15px] font-semibold ${transaction.type === "withdraw" ? "text-destructive" : "text-primary"}`}>
                    {transaction.type === "withdraw" ? "-" : "+"}{formatRupiah(transaction.amount)}
                  </p>
                </div>
              </div>
            ))}
            {transactions.length === 0 ? <p className="text-sm text-muted-foreground">Belum ada transaksi.</p> : null}
          </div>
        </SectionCard>
      </div>

      <AdBanner />
    </div>
  );
}

function WaliMuridDash() {
  const [students, setStudents] = useState<Student[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);

  useEffect(() => {
    api.getStudents()
      .then((nextStudents) => {
        setStudents(nextStudents);
        const firstId = nextStudents[0]?.id ?? null;
        setSelectedId(firstId);
      })
      .catch(() => setStudents([]));
  }, []);

  useEffect(() => {
    if (!selectedId) {
      setTransactions([]);
      return;
    }
    api.getStudentTransactions(selectedId)
      .then(setTransactions)
      .catch(() => setTransactions([]));
  }, [selectedId]);

  const selectedStudent = useMemo(() => students.find((student) => student.id === selectedId) ?? null, [students, selectedId]);

  if (students.length > 1 && !selectedStudent) {
    return (
      <div>
        <PageHeader title="Pilih Anak" subtitle="Pilih anak yang ingin Anda lihat" />
        <div className="grid gap-3 sm:grid-cols-2">
          {students.map((student) => (
            <button key={student.id} onClick={() => setSelectedId(student.id)} className="rounded-2xl border border-border bg-card p-4 text-left transition hover:border-primary">
              <StudentAvatar
                name={student.name}
                photoUrl={student.photoUrl}
                className="h-12 w-12 border border-primary/10"
                fallbackClassName="bg-primary-soft text-primary"
              />
              <p className="mt-3 font-semibold">{student.name}</p>
              <p className="text-xs text-muted-foreground">Kelas {student.className} - NIS {student.nis}</p>
              <p className="mt-2 text-lg font-bold text-primary">{formatRupiah(student.balance)}</p>
            </button>
          ))}
        </div>
        <AdBanner />
      </div>
    );
  }

  if (!selectedStudent) {
    return <div className="text-sm text-muted-foreground">Belum ada data anak.</div>;
  }

  return (
    <div>
      <PageHeader
        title={selectedStudent.name}
        subtitle={`Kelas ${selectedStudent.className} - NIS ${selectedStudent.nis} - ${selectedStudent.parentNames.join(", ") || "Wali Murid"}`}
        actions={
          <>
            {students.length > 1 ? <Button variant="outline" size="sm" onClick={() => setSelectedId(null)}>Ganti Anak</Button> : null}
            <StudentAvatar
              name={selectedStudent.name}
              photoUrl={selectedStudent.photoUrl}
              className="h-12 w-12 border border-border shadow-sm"
              fallbackClassName="bg-primary-soft text-primary"
            />
          </>
        }
      />
      <BalanceCard saldo={selectedStudent.balance} sub={`Saldo terbaru per ${formatTanggal(new Date())}`} />

      <div className="mt-5 flex items-center justify-between">
        <h2 className="text-sm font-bold">Riwayat Transaksi Terbaru</h2>
        <Button asChild variant="ghost" size="sm"><Link to="/app/riwayat-saya" search={{ siswa: selectedStudent.id }}><History className="mr-1.5 h-4 w-4" />Lihat Semua</Link></Button>
      </div>
      <div className="mt-2 space-y-2">
        {transactions.slice(0, 5).map((transaction) => (
          <div key={transaction.id} className="flex items-center justify-between rounded-xl border border-border bg-card p-3 text-sm">
            <div className="min-w-0">
              <TransactionTypeBadge jenis={translateType(transaction.type)} />
              <p className="mt-1 text-xs text-muted-foreground">{formatTanggal(transaction.createdAt)} {transaction.note ? `- ${transaction.note}` : ""}</p>
            </div>
            <p className={`shrink-0 font-semibold ${transaction.type === "withdraw" ? "text-destructive" : "text-primary"}`}>
              {transaction.type === "withdraw" ? "-" : "+"}{formatRupiah(transaction.amount)}
            </p>
          </div>
        ))}
        {transactions.length === 0 ? <p className="text-sm text-muted-foreground">Belum ada transaksi.</p> : null}
      </div>

      <AdBanner />
    </div>
  );
}

function translateType(type: Transaction["type"]) {
  if (type === "deposit") return "setoran";
  if (type === "withdraw") return "penarikan";
  return "koreksi";
}
