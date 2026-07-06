import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { Search } from "lucide-react";
import { AdBanner } from "@/components/AdBanner";
import { DataTable } from "@/components/DataTable";
import { Input } from "@/components/ui/input";
import { api, type School } from "@/lib/api";
import { toast } from "sonner";

type RegencyRow = {
  id: string;
  regency: string;
  province: string;
  schoolCount: number;
  teacherCount: number;
  studentCount: number;
};

export const Route = createFileRoute("/app/kabupaten")({
  head: () => ({ meta: [{ title: "Rekapitulasi jumlah user TabungaKu per kabupaten/kota" }] }),
  component: KabupatenPage,
});

function KabupatenPage() {
  const [schools, setSchools] = useState<School[]>([]);
  const [search, setSearch] = useState("");

  useEffect(() => {
    api.getSchools()
      .then(setSchools)
      .catch((error) => toast.error(error instanceof Error ? error.message : "Gagal memuat data kabupaten."));
  }, []);

  const regencyRows = useMemo(() => {
    const rows = new Map();

    schools.forEach((school) => {
      const regency = school.regency?.trim() || "Belum diisi";
      const province = school.province?.trim() || "-";
      const key = [province, regency].join("::");
      const current = rows.get(key);

      if (current) {
        current.schoolCount += 1;
        current.teacherCount += school.teacherCount ?? 0;
        current.studentCount += school.studentCount ?? 0;
        return;
      }

      rows.set(key, {
        id: key,
        regency,
        province,
        schoolCount: 1,
        teacherCount: school.teacherCount ?? 0,
        studentCount: school.studentCount ?? 0,
      });
    });

    return [...rows.values()].sort(
      (left, right) =>
        right.schoolCount - left.schoolCount ||
        left.province.localeCompare(right.province, "id") ||
        left.regency.localeCompare(right.regency, "id"),
    );
  }, [schools]);

  const filteredRows = useMemo(() => {
    const keyword = search.trim().toLowerCase();
    if (!keyword) {
      return regencyRows;
    }

    return regencyRows.filter((row) => [row.regency, row.province].join(" ").toLowerCase().includes(keyword));
  }, [regencyRows, search]);

  return (
    <div>
      <div className="mb-5 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
        <div className="min-w-0">
          <h1 className="text-xl font-bold lg:text-2xl">Rekapitulasi jumlah user TabungaKu per kabupaten/kota</h1>
        </div>
        <div className="rounded-xl bg-primary-soft px-3 py-2 text-right text-primary">
          <p className="text-[11px] text-primary/80">Total kabupaten/kota</p>
          <p className="text-base font-bold">{regencyRows.length}</p>
        </div>
      </div>

      <div className="mb-4 max-w-lg">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            className="pl-9"
            placeholder="Cari kabupaten/kota atau provinsi"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>
      </div>

      <DataTable
        containerClassName="max-h-[28rem] overflow-auto lg:max-h-[34rem]"
        stickyHeader
        data={filteredRows}
        columns={[
          { key: "province", header: "Provinsi", render: (row) => row.province },
          { key: "regency", header: "Kabupaten/Kota", render: (row) => <span className="font-medium">{row.regency}</span> },
          { key: "schoolCount", header: "Jumlah Sekolah", className: "text-center", render: (row) => <span className="block text-center">{row.schoolCount}</span> },
          { key: "teacherCount", header: "Jumlah Akun Guru", className: "text-center", render: (row) => <span className="block text-center">{row.teacherCount}</span> },
          { key: "studentCount", header: "Jumlah Siswa", className: "text-center", render: (row) => <span className="block text-center">{row.studentCount}</span> },
        ]}
        empty={search.trim() ? "Tidak ada kabupaten yang cocok dengan pencarian." : "Belum ada data kabupaten."}
      />

      <AdBanner />
    </div>
  );
}
