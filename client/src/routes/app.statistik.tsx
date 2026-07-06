import { createFileRoute, Navigate } from "@tanstack/react-router";

export const Route = createFileRoute("/app/statistik")({
  head: () => ({ meta: [{ title: "Statistik Penggunaan" }] }),
  component: StatistikRedirectPage,
});

function StatistikRedirectPage() {
  return <Navigate to="/app/dashboard" replace />;
}
