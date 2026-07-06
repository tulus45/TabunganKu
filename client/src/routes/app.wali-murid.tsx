import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { KeyRound, Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/DataTable";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { api, type ParentUser, type SchoolClass } from "@/lib/api";
import { generatePassword } from "@/lib/mock-data";
import { getSession } from "@/lib/session";
import { toast } from "sonner";

const defaultForm = {
  name: "",
  phone: "",
};

function normalizeWhatsAppPhone(phone: string) {
  const digits = String(phone ?? "").replace(/\D/g, "");
  if (!digits) {
    return "";
  }

  if (digits.startsWith("62")) {
    return digits;
  }

  if (digits.startsWith("0")) {
    return `62${digits.slice(1)}`;
  }

  if (digits.startsWith("8")) {
    return `62${digits}`;
  }

  return digits;
}

function formatGender(gender: string) {
  if (gender === "L") {
    return "Laki-laki";
  }

  if (gender === "P") {
    return "Perempuan";
  }

  return gender || "-";
}

function formatLastLogin(value?: string | null) {
  if (!value) {
    return "Belum pernah login";
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return "Belum pernah login";
  }

  return date.toLocaleString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function openParentResetPasswordWhatsApp({
  parentName,
  parentPhone,
  password,
  schoolName,
}: {
  parentName: string;
  parentPhone: string;
  password: string;
  schoolName?: string;
}) {
  const normalizedPhone = normalizeWhatsAppPhone(parentPhone);
  if (!normalizedPhone) {
    return { opened: false, reason: "Nomor WhatsApp wali murid belum valid." };
  }

  const lines = [
    `Halo ${parentName || "Bapak/Ibu Wali Murid"},`,
    "",
    schoolName
      ? `Password akun wali murid TabunganKu untuk ${schoolName} sudah direset.`
      : "Password akun wali murid TabunganKu Anda sudah direset.",
    `Nomor login: ${parentPhone}`,
    `Password baru: ${password}`,
    "Silakan login lalu segera ganti password Anda demi keamanan akun.",
    "",
    "Salam,",
    "Admin Sekolah TabunganKu",
  ];

  if (typeof window !== "undefined") {
    const popup = window.open(`https://wa.me/${normalizedPhone}?text=${encodeURIComponent(lines.join("\n"))}`, "_blank", "noopener,noreferrer");
    return popup ? { opened: true } : { opened: false, reason: "WhatsApp tidak berhasil dibuka. Periksa izin popup browser." };
  }

  return { opened: false };
}

function openParentPhoneChangeWhatsApp({
  parentName,
  parentPhone,
  password,
  schoolName,
}: {
  parentName: string;
  parentPhone: string;
  password: string;
  schoolName?: string;
}) {
  const normalizedPhone = normalizeWhatsAppPhone(parentPhone);
  if (!normalizedPhone) {
    return { opened: false, reason: "Nomor WhatsApp wali murid baru belum valid." };
  }

  const lines = [
    `Halo ${parentName || "Bapak/Ibu Wali Murid"},`,
    "",
    schoolName
      ? `Nomor login akun wali murid TabunganKu untuk ${schoolName} sudah diperbarui.`
      : "Nomor login akun wali murid TabunganKu Anda sudah diperbarui.",
    `Nomor login baru: ${parentPhone}`,
    `Password sementara: ${password}`,
    "Saat login pertama, Anda akan diminta membuat password baru.",
    "",
    "Salam,",
    "Admin Sekolah TabunganKu",
  ];

  if (typeof window !== "undefined") {
    const popup = window.open(`https://wa.me/${normalizedPhone}?text=${encodeURIComponent(lines.join("\n"))}`, "_blank", "noopener,noreferrer");
    return popup ? { opened: true } : { opened: false, reason: "WhatsApp tidak berhasil dibuka. Periksa izin popup browser." };
  }

  return { opened: false };
}

function renderStack(values: string[]) {
  if (values.length === 0) {
    return <span className="text-muted-foreground">-</span>;
  }

  return (
    <div className="space-y-1">
      {values.map((value, index) => <div key={`${value}-${index}`}>{value}</div>)}
    </div>
  );
}

export const Route = createFileRoute("/app/wali-murid")({
  head: () => ({ meta: [{ title: "Wali Murid" }] }),
  component: WaliMuridPage,
});

function WaliMuridPage() {
  const session = getSession();
  const [parents, setParents] = useState<ParentUser[]>([]);
  const [classes, setClasses] = useState<SchoolClass[]>([]);
  const [selectedClassId, setSelectedClassId] = useState("all");
  const [open, setOpen] = useState(false);
  const [editingParent, setEditingParent] = useState<ParentUser | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [form, setForm] = useState(defaultForm);

  const loadData = () => {
    Promise.all([api.getParents(), api.getClasses()])
      .then(([nextParents, nextClasses]) => {
        setParents(nextParents);
        setClasses(nextClasses);
      })
      .catch((error) => toast.error(error instanceof Error ? error.message : "Gagal memuat data wali murid."));
  };

  useEffect(() => {
    loadData();
  }, []);

  const resetForm = () => {
    setEditingParent(null);
    setForm(defaultForm);
  };

  const openEditDialog = (parent: ParentUser) => {
    setEditingParent(parent);
    setForm({
      name: parent.name,
      phone: parent.phone,
    });
    setOpen(true);
  };

  const closeDialog = (nextOpen: boolean) => {
    setOpen(nextOpen);
    if (!nextOpen) {
      resetForm();
    }
  };

  const filteredParents = useMemo(
    () => parents.filter((parent) => selectedClassId === "all" || parent.classIds.includes(selectedClassId)),
    [parents, selectedClassId],
  );

  const getVisibleIndexes = (parent: ParentUser) => {
    const maxLength = Math.max(
      parent.childNames.length,
      parent.childNisList.length,
      parent.childGenderList.length,
      parent.relationshipList.length,
      parent.classIds.length,
      parent.classNames.length,
    );

    return Array.from({ length: maxLength }, (_, index) => index).filter(
      (index) => selectedClassId === "all" || parent.classIds[index] === selectedClassId,
    );
  };

  const getVisibleValues = (parent: ParentUser, values: string[], mapper?: (value: string) => string) => {
    const visibleValues = getVisibleIndexes(parent)
      .map((index) => values[index])
      .filter((value): value is string => Boolean(value));

    return mapper ? visibleValues.map(mapper) : visibleValues;
  };

  const saveParent = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!editingParent) {
      return;
    }

    const phoneChanged = normalizeWhatsAppPhone(form.phone) !== normalizeWhatsAppPhone(editingParent.phone);
    const nextPassword = phoneChanged ? generatePassword() : "";

    setIsSaving(true);
    try {
      await api.updateParent(editingParent.id, {
        name: form.name,
        phone: form.phone,
      });

      if (phoneChanged) {
        await api.resetPassword(editingParent.id, nextPassword);
        const waResult = openParentPhoneChangeWhatsApp({
          parentName: form.name,
          parentPhone: form.phone,
          password: nextPassword,
          schoolName: session?.access.schoolName,
        });

        if (waResult.opened) {
          toast.success(`Data wali murid ${form.name} berhasil diperbarui, password baru dibuat, dan WhatsApp dibuka.`);
        } else if (waResult.reason) {
          toast.success(`Data wali murid ${form.name} berhasil diperbarui. Password sementara: ${nextPassword}. ${waResult.reason}`);
        } else {
          toast.success(`Data wali murid ${form.name} berhasil diperbarui. Password sementara: ${nextPassword}`);
        }
      } else {
        toast.success(`Data wali murid ${form.name} berhasil diperbarui.`);
      }

      closeDialog(false);
      loadData();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Gagal memperbarui wali murid.");
    } finally {
      setIsSaving(false);
    }
  };

  const resetPassword = async (parent: ParentUser) => {
    const nextPassword = generatePassword();
    try {
      await api.resetPassword(parent.id, nextPassword);
      const waResult = openParentResetPasswordWhatsApp({
        parentName: parent.name,
        parentPhone: parent.phone,
        password: nextPassword,
        schoolName: session?.access.schoolName,
      });

      if (waResult.opened) {
        toast.success(`Password ${parent.name} berhasil direset dan WhatsApp dibuka.`);
      } else if (waResult.reason) {
        toast.success(`Password baru ${parent.name}: ${nextPassword}. ${waResult.reason}`);
      } else {
        toast.success(`Password baru ${parent.name}: ${nextPassword}`);
      }

      loadData();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Gagal reset password wali murid.");
    }
  };

  return (
    <div>
      <h1 className="text-xl font-bold lg:text-2xl">Daftar Wali Murid</h1>

      <div className="mb-4 mt-5 max-w-xs">
        <div className="space-y-1.5">
          <Label>Filter Kelas</Label>
          <Select value={selectedClassId} onValueChange={setSelectedClassId}>
            <SelectTrigger><SelectValue placeholder="Semua kelas" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Semua Kelas</SelectItem>
              {classes.map((kelas) => <SelectItem key={kelas.id} value={kelas.id}>{kelas.name}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
      </div>

      <Dialog open={open} onOpenChange={closeDialog}>
        <DialogContent>
          <DialogHeader><DialogTitle>Edit Wali Murid</DialogTitle></DialogHeader>
          <form className="space-y-3" onSubmit={saveParent}>
            <div className="space-y-1.5">
              <Label>Nama Wali Murid</Label>
              <Input placeholder="Pak Budi" value={form.name} onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))} />
            </div>
            <div className="space-y-1.5">
              <Label>Nomor HP Wali Murid</Label>
              <Input placeholder="0812xxxx" value={form.phone} onChange={(event) => setForm((current) => ({ ...current, phone: event.target.value }))} />
            </div>
            <div className="rounded-xl border border-dashed border-border bg-muted/30 px-3 py-2 text-xs text-muted-foreground">
              Nomor HP ini juga menjadi nomor login wali murid. Jika nomor diganti lalu disimpan, sistem akan membuat password sementara baru dan mengirimkannya ke WhatsApp nomor baru.
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => closeDialog(false)} disabled={isSaving}>Batal</Button>
              <Button type="submit" disabled={isSaving}>{isSaving ? "Menyimpan..." : "Simpan"}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <DataTable
        data={filteredParents}
        empty={selectedClassId === "all" ? "Belum ada wali murid." : "Belum ada wali murid pada kelas ini."}
        containerClassName="max-h-[28rem] overflow-auto lg:max-h-[34rem]"
        stickyHeader
        columns={[
          { key: "name", header: "Nama Wali", render: (row) => <span className="font-medium">{row.name}</span> },
          { key: "phone", header: "Nomor HP", render: (row) => row.phone },
          { key: "children", header: "Nama Anak", render: (row) => renderStack(getVisibleValues(row, row.childNames)) },
          { key: "nis", header: "NIS", render: (row) => renderStack(getVisibleValues(row, row.childNisList)) },
          { key: "gender", header: "Jenis Kelamin", render: (row) => renderStack(getVisibleValues(row, row.childGenderList, formatGender)) },
          { key: "class", header: "Kelas", render: (row) => renderStack(getVisibleValues(row, row.classNames)) },
          { key: "relationship", header: "Hubungan Wali", render: (row) => renderStack(getVisibleValues(row, row.relationshipList)) },
          {
            key: "lastLoginAt",
            header: "Terakhir Login",
            className: "min-w-[170px] align-top",
            render: (row) => <span className={row.lastLoginAt ? "" : "text-muted-foreground"}>{formatLastLogin(row.lastLoginAt)}</span>,
          },
          {
            key: "actions",
            header: "Aksi",
            className: "min-w-[220px]",
            render: (row) => (
              <div className="flex flex-wrap gap-2">
                <Button size="sm" variant="outline" onClick={() => openEditDialog(row)}>
                  <Pencil className="mr-1.5 h-4 w-4" /> Edit
                </Button>
                <Button size="sm" variant="outline" onClick={() => void resetPassword(row)}>
                  <KeyRound className="mr-1.5 h-4 w-4" /> Reset & Kirim WA
                </Button>
              </div>
            ),
          },
        ]}
      />
    </div>
  );
}








