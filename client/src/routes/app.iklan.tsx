import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { AdBanner } from "@/components/AdBanner";
import { api, type AdSetting } from "@/lib/api";
import { toast } from "sonner";

export const Route = createFileRoute("/app/iklan")({
  head: () => ({ meta: [{ title: "Pengaturan Iklan" }] }),
  component: IklanPage,
});

function IklanPage() {
  const [settings, setSettings] = useState<AdSetting[]>([]);

  useEffect(() => {
    api.getAdSettings().then(setSettings).catch((error) => toast.error(error instanceof Error ? error.message : "Gagal memuat pengaturan iklan."));
  }, []);

  const toggle = async (placement: string, checked: boolean) => {
    const nextSettings = settings.map((item) => item.placement === placement ? { ...item, isEnabled: checked } : item);
    setSettings(nextSettings);
    try {
      const saved = await api.saveAdSettings(nextSettings);
      setSettings(saved);
      toast.success("Pengaturan iklan disimpan");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Gagal menyimpan pengaturan iklan.");
    }
  };

  return (
    <div className="mx-auto max-w-xl">
      <h1 className="text-xl font-bold lg:text-2xl">Pengaturan Iklan</h1>
      <p className="text-xs text-muted-foreground">Kelola iklan ringan yang muncul di dashboard.</p>
      <div className="mt-5 space-y-3 rounded-2xl border border-border bg-card p-5">
        {settings.map((setting) => (
          <div key={setting.placement} className="flex items-center justify-between rounded-xl bg-muted/40 p-3">
            <Label>{setting.label}</Label>
            <Switch checked={setting.isEnabled} onCheckedChange={(checked) => void toggle(setting.placement, checked)} />
          </div>
        ))}
      </div>
      <AdBanner />
    </div>
  );
}

