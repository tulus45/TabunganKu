import { Link, createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowLeft, MessageCircle, ShieldCheck, Wallet } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { SUPER_ADMIN_WHATSAPP, normalizeWhatsAppPhone, openWhatsAppChat } from "@/lib/whatsapp";

export const Route = createFileRoute("/minta-demo")({
  head: () => ({ meta: [{ title: "Minta Akses Demo - TabunganKu" }] }),
  component: DemoRequestPage,
});

function DemoRequestPage() {
  const [form, setForm] = useState({
    name: "",
    schoolName: "",
    role: "",
    phone: "",
    note: "",
  });
  const [hasOpenedWhatsApp, setHasOpenedWhatsApp] = useState(false);

  const submit = (event: React.FormEvent) => {
    event.preventDefault();

    if (!form.name.trim()) {
      toast.error("Nama lengkap wajib diisi.");
      return;
    }

    if (!form.schoolName.trim()) {
      toast.error("Nama sekolah atau madrasah wajib diisi.");
      return;
    }

    if (!form.role.trim()) {
      toast.error("Jabatan wajib diisi.");
      return;
    }

    const requesterPhone = normalizeWhatsAppPhone(form.phone);
    if (!requesterPhone) {
      toast.error("Nomor WhatsApp wajib diisi dengan format yang valid.");
      return;
    }

    const lines = [
      "Halo TabunganKu, saya ingin meminta akses demo admin sekolah.",
      "",
      `Nama: ${form.name.trim()}`,
      `Sekolah/Madrasah: ${form.schoolName.trim()}`,
      `Jabatan: ${form.role.trim()}`,
      `Nomor WhatsApp: ${requesterPhone}`,
    ];

    if (form.note.trim()) {
      lines.push(`Kebutuhan demo: ${form.note.trim()}`);
    }

    lines.push("", "Mohon info langkah berikutnya untuk mendapatkan akses demo.");

    const waResult = openWhatsAppChat(SUPER_ADMIN_WHATSAPP, lines);
    if (!waResult.opened) {
      toast.error(waResult.reason);
      return;
    }

    setHasOpenedWhatsApp(true);
    toast.success("WhatsApp terbuka. Silakan kirim pesan untuk meminta akses demo.");
  };

  return (
    <div className="grid min-h-screen place-items-center bg-gradient-to-b from-primary-soft/40 to-background px-4 py-8">
      <div className="w-full max-w-xl">
        <div className="mb-4 flex items-center justify-between gap-3">
          <Button asChild variant="ghost" size="sm">
            <Link to="/">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Kembali
            </Link>
          </Button>
          <div className="flex items-center gap-2">
            <div className="grid h-10 w-10 place-items-center rounded-2xl bg-primary text-primary-foreground">
              <Wallet className="h-5 w-5" />
            </div>
            <span className="text-lg font-bold">TabunganKu</span>
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
          <div className="flex items-start gap-3 rounded-2xl border border-primary/15 bg-primary-soft/30 p-4">
            <div className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-primary text-primary-foreground">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-lg font-bold">Minta Akses Demo</h1>
              <p className="mt-1 text-sm text-muted-foreground">
                Isi form singkat untuk mendapatkan akses demo
              </p>
            </div>
          </div>

          <form onSubmit={submit} className="mt-5 space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="request-name">Nama Lengkap</Label>
                <Input
                  id="request-name"
                  placeholder="Nama Anda"
                  value={form.name}
                  onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="request-role">Jabatan</Label>
                <Input
                  id="request-role"
                  placeholder="Contoh: Kepala Sekolah"
                  value={form.role}
                  onChange={(event) => setForm((current) => ({ ...current, role: event.target.value }))}
                />
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="request-school">Nama Sekolah / Madrasah</Label>
                <Input
                  id="request-school"
                  placeholder="Contoh: SD Harapan Bangsa"
                  value={form.schoolName}
                  onChange={(event) => setForm((current) => ({ ...current, schoolName: event.target.value }))}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="request-phone">Nomor WhatsApp</Label>
                <Input
                  id="request-phone"
                  inputMode="tel"
                  placeholder="08xxxxxxxxxx"
                  value={form.phone}
                  onChange={(event) => setForm((current) => ({ ...current, phone: event.target.value }))}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="request-note">Kebutuhan Demo</Label>
              <Textarea
                id="request-note"
                placeholder="Contoh: ingin melihat alur setoran, penarikan, dan akses wali murid"
                value={form.note}
                onChange={(event) => setForm((current) => ({ ...current, note: event.target.value }))}
              />
            </div>

            <Button type="submit" className="w-full" size="lg">
              <MessageCircle className="mr-2 h-4 w-4" />
              Kirim Permintaan ke WhatsApp
            </Button>
          </form>

          {hasOpenedWhatsApp ? (
            <div className="mt-4 rounded-2xl border border-border/70 bg-muted/25 p-4 text-sm text-muted-foreground">
              Setelah pesan terkirim, akses demo bisa dibagikan manual oleh admin. Jika Anda sudah menerima kredensial, lanjut masuk dari halaman login biasa.
            </div>
          ) : null}

          <div className="mt-4 text-center text-xs text-muted-foreground">
            Sudah punya akun? <Link to="/login" className="font-medium text-primary hover:underline">Masuk di sini</Link>
          </div>
        </div>
      </div>
    </div>
  );
}