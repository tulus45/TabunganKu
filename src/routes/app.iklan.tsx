import { createFileRoute } from "@tanstack/react-router";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { AdBanner } from "@/components/AdBanner";

export const Route = createFileRoute("/app/iklan")({
  head: () => ({ meta: [{ title: "Pengaturan Iklan" }] }),
  component: () => (
    <div className="mx-auto max-w-xl">
      <h1 className="text-xl font-bold lg:text-2xl">Pengaturan Iklan</h1>
      <p className="text-xs text-muted-foreground">Kelola iklan ringan yang muncul di dashboard.</p>
      <div className="mt-5 space-y-3 rounded-2xl border border-border bg-card p-5">
        {[
          ["Tampilkan iklan di dashboard admin", true],
          ["Tampilkan iklan di dashboard guru", true],
          ["Tampilkan iklan di dashboard wali murid", true],
          ["Tampilkan iklan di halaman login", false],
          ["Tampilkan iklan di form transaksi", false],
        ].map(([t, v]) => (
          <div key={t as string} className="flex items-center justify-between rounded-xl bg-muted/40 p-3">
            <Label>{t as string}</Label>
            <Switch defaultChecked={v as boolean} />
          </div>
        ))}
      </div>
      <AdBanner />
    </div>
  ),
});