import { createFileRoute } from "@tanstack/react-router";
import { TrxForm } from "@/components/TrxForm";

export const Route = createFileRoute("/app/input-setoran")({
  validateSearch: (s: Record<string, unknown>) => ({ siswa: typeof s.siswa === "string" ? s.siswa : undefined }),
  head: () => ({ meta: [{ title: "Input Setoran" }] }),
  component: SetoranPage,
});

function SetoranPage() {
  const { siswa } = Route.useSearch();
  return <TrxForm jenis="setoran" initialSiswaId={siswa} />;
}
