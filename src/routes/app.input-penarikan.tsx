import { createFileRoute } from "@tanstack/react-router";
import { TrxForm } from "./app.input-setoran";

export const Route = createFileRoute("/app/input-penarikan")({
  validateSearch: (s: Record<string, unknown>) => ({ siswa: typeof s.siswa === "string" ? s.siswa : undefined }),
  head: () => ({ meta: [{ title: "Input Penarikan" }] }),
  component: () => <TrxForm jenis="penarikan" />,
});