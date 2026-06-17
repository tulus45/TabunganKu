import { createFileRoute } from "@tanstack/react-router";
import { DataTable } from "@/components/DataTable";
import { siswaList } from "@/lib/mock-data";

export const Route = createFileRoute("/app/wali-murid")({
  head: () => ({ meta: [{ title: "Wali Murid" }] }),
  component: () => (
    <div>
      <h1 className="text-xl font-bold lg:text-2xl">Daftar Wali Murid</h1>
      <p className="text-xs text-muted-foreground">Wali murid terhubung otomatis berdasarkan data siswa.</p>
      <div className="mt-5">
        <DataTable
          data={siswaList}
          columns={[
            { key: "w", header: "Nama Wali", render: (s) => <span className="font-medium">{s.wali}</span> },
            { key: "hp", header: "Nomor HP", render: (s) => s.waliHp },
            { key: "a", header: "Anak", render: (s) => s.nama },
          ]}
        />
      </div>
    </div>
  ),
});