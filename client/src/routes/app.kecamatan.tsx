import { createFileRoute, Navigate } from "@tanstack/react-router";

export const Route = createFileRoute("/app/kecamatan")({
  component: KecamatanRedirectPage,
});

function KecamatanRedirectPage() {
  return <Navigate to="/app/kabupaten" replace />;
}
