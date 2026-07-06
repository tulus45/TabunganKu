import { createFileRoute } from "@tanstack/react-router";
import { TrxForm } from "@/components/TrxForm";

export const Route = createFileRoute("/app/input-penarikan")({
  validateSearch: (s: Record<string, unknown>) => ({ siswa: typeof s.siswa === "string" ? s.siswa : undefined }),
  head: () => ({ meta: [{ title: "Input Penarikan" }] }),
  component: PenarikanPage,
});

function PenarikanPage() {
  const { siswa } = Route.useSearch();
  return <TrxForm jenis="penarikan" initialSiswaId={siswa} />;
}
