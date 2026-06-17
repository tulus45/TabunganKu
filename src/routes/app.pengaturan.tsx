import { createFileRoute } from "@tanstack/react-router";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";

export const Route = createFileRoute("/app/pengaturan")({
  head: () => ({ meta: [{ title: "Pengaturan" }] }),
  component: () => (
    <div className="mx-auto max-w-xl">
      <h1 className="text-xl font-bold lg:text-2xl">Pengaturan</h1>
      <p className="text-xs text-muted-foreground">Atur preferensi sekolah Anda.</p>
      <div className="mt-5 space-y-3 rounded-2xl border border-border bg-card p-5">
        {[
          ["Tampilkan iklan ringan", true],
          ["Notifikasi transaksi ke wali murid", true],
          ["Wajibkan ganti password berkala", false],
        ].map(([t, v]) => (
          <div key={t as string} className="flex items-center justify-between rounded-xl bg-muted/40 p-3">
            <Label>{t as string}</Label>
            <Switch defaultChecked={v as boolean} />
          </div>
        ))}
      </div>
    </div>
  ),
});