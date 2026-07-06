import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState, type ChangeEvent } from "react";
import { ImagePlus, Save, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { EmptyState } from "@/components/EmptyState";
import { StudentAvatar } from "@/components/StudentAvatar";
import { Button } from "@/components/ui/button";
import { api, type Student } from "@/lib/api";
import { formatRupiah } from "@/lib/mock-data";
import { getSession } from "@/lib/session";

export const Route = createFileRoute("/app/profile")({
  head: () => ({ meta: [{ title: "Profile Anak - TabunganKu" }] }),
  component: ProfileAnakPage,
});

const MAX_PHOTO_SIZE = 320;
const MAX_PHOTO_DATA_URL_LENGTH = 1_500_000;

async function resizeStudentPhoto(file: File) {
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Gagal membaca file gambar."));
    reader.onload = () => {
      if (typeof reader.result !== "string") {
        reject(new Error("Format gambar tidak didukung."));
        return;
      }
      resolve(reader.result);
    };
    reader.readAsDataURL(file);
  });

  return new Promise<string>((resolve, reject) => {
    const image = new Image();
    image.onerror = () => reject(new Error("Gagal memproses foto siswa."));
    image.onload = () => {
      const longestSide = Math.max(image.naturalWidth, image.naturalHeight);
      const scale = longestSide > MAX_PHOTO_SIZE ? MAX_PHOTO_SIZE / longestSide : 1;
      const width = Math.max(1, Math.round(image.naturalWidth * scale));
      const height = Math.max(1, Math.round(image.naturalHeight * scale));
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;

      const context = canvas.getContext("2d");
      if (!context) {
        reject(new Error("Browser tidak mendukung resize gambar."));
        return;
      }

      context.imageSmoothingEnabled = true;
      context.imageSmoothingQuality = "high";
      context.clearRect(0, 0, width, height);
      context.drawImage(image, 0, 0, width, height);
      const resizedDataUrl = canvas.toDataURL("image/webp", 0.82);
      if (resizedDataUrl.length > MAX_PHOTO_DATA_URL_LENGTH) {
        reject(new Error("Ukuran foto masih terlalu besar setelah diperkecil. Coba gunakan gambar yang lebih ringan."));
        return;
      }

      resolve(resizedDataUrl);
    };
    image.src = dataUrl;
  });
}

function formatGender(gender: string) {
  return gender === "L" ? "Laki-laki" : gender === "P" ? "Perempuan" : "-";
}

function ReadOnlyField({ label, value, className = "" }: { label: string; value: string; className?: string }) {
  return (
    <div className={`rounded-2xl border border-border/70 bg-muted/20 p-4 ${className}`.trim()}>
      <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">{label}</p>
      <p className="mt-1 text-sm font-medium text-foreground">{value || "-"}</p>
    </div>
  );
}

function ProfileAnakPage() {
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const photoAreaRef = useRef<HTMLDivElement | null>(null);
  const [students, setStudents] = useState<Student[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [photoDraft, setPhotoDraft] = useState("");
  const [isProcessingPhoto, setIsProcessingPhoto] = useState(false);
  const [isSavingPhoto, setIsSavingPhoto] = useState(false);
  const [isPhotoMenuOpen, setIsPhotoMenuOpen] = useState(false);

  useEffect(() => {
    const session = getSession();
    if (!session) {
      void navigate({ to: "/login" });
      return;
    }

    if (session.access.role !== "wali_murid") {
      void navigate({ to: "/app/dashboard" });
    }
  }, [navigate]);

  useEffect(() => {
    let cancelled = false;

    api.getStudents()
      .then((nextStudents) => {
        if (cancelled) {
          return;
        }

        setStudents(nextStudents);
        setSelectedId((current) => {
          if (current && nextStudents.some((student) => student.id === current)) {
            return current;
          }
          return nextStudents[0]?.id ?? null;
        });
      })
      .catch((error) => {
        if (!cancelled) {
          toast.error(error instanceof Error ? error.message : "Gagal memuat profile anak.");
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const selectedStudent = useMemo(
    () => students.find((student) => student.id === selectedId) ?? null,
    [selectedId, students],
  );

  useEffect(() => {
    setPhotoDraft(selectedStudent?.photoUrl ?? "");
    setIsPhotoMenuOpen(false);
  }, [selectedStudent?.id, selectedStudent?.photoUrl]);

  useEffect(() => {
    if (!isPhotoMenuOpen) {
      return;
    }

    const closeOnOutsideClick = (event: MouseEvent | TouchEvent) => {
      const target = event.target;
      if (!(target instanceof Node)) {
        return;
      }

      if (photoAreaRef.current?.contains(target)) {
        return;
      }

      setIsPhotoMenuOpen(false);
    };

    document.addEventListener("mousedown", closeOnOutsideClick);
    document.addEventListener("touchstart", closeOnOutsideClick);
    return () => {
      document.removeEventListener("mousedown", closeOnOutsideClick);
      document.removeEventListener("touchstart", closeOnOutsideClick);
    };
  }, [isPhotoMenuOpen]);

  const hasPhotoChanges = selectedStudent ? photoDraft !== (selectedStudent.photoUrl ?? "") : false;

  const handlePhotoChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) {
      return;
    }

    if (!file.type.startsWith("image/")) {
      toast.error("File yang dipilih harus berupa gambar.");
      return;
    }

    try {
      setIsProcessingPhoto(true);
      const resizedPhoto = await resizeStudentPhoto(file);
      setPhotoDraft(resizedPhoto);
      setIsPhotoMenuOpen(false);
      toast.success("Foto siap disimpan.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Gagal memproses foto siswa.");
    } finally {
      setIsProcessingPhoto(false);
    }
  };

  const savePhoto = async () => {
    if (!selectedStudent) {
      return;
    }

    try {
      setIsSavingPhoto(true);
      const updatedStudent = await api.updateStudent(selectedStudent.id, { photoUrl: photoDraft });
      setStudents((current) => current.map((student) => (student.id === updatedStudent.id ? updatedStudent : student)));
      setPhotoDraft(updatedStudent.photoUrl ?? "");
      setIsPhotoMenuOpen(false);
      toast.success("Foto anak berhasil disimpan.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Gagal menyimpan foto anak.");
    } finally {
      setIsSavingPhoto(false);
    }
  };

  if (!selectedStudent) {
    return <EmptyState title="Belum ada data anak" />;
  }

  return (
    <div className="mx-auto max-w-5xl">
      <h1 className="text-xl font-bold lg:text-2xl">Profile Anak</h1>
      

      <div className="mt-5 grid gap-4 lg:grid-cols-[380px_minmax(0,1fr)]">
        <section className="flex h-full flex-col rounded-2xl border border-border bg-card p-5 shadow-sm lg:p-6">
          {students.length > 1 ? (
            <div className="mb-5 space-y-2">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Pilih Anak</p>
              <div className="flex flex-wrap gap-2">
                {students.map((student) => {
                  const active = student.id === selectedStudent.id;
                  return (
                    <button
                      key={student.id}
                      type="button"
                      onClick={() => setSelectedId(student.id)}
                      className={`rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                        active
                          ? "border-primary bg-primary-soft text-primary"
                          : "border-border bg-background text-foreground hover:border-primary/50"
                      }`}
                    >
                      {student.name}
                    </button>
                  );
                })}
              </div>
            </div>
          ) : null}

          <div className="flex flex-col items-center text-center">
            <div ref={photoAreaRef} className="relative flex flex-col items-center">
              <button
                type="button"
                className={`group relative rounded-full transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30 ${
                  isPhotoMenuOpen ? "scale-[1.01]" : "hover:scale-[1.01]"
                }`}
                onClick={() => setIsPhotoMenuOpen((current) => !current)}
                disabled={isProcessingPhoto || isSavingPhoto}
                aria-label="Kelola foto anak"
                aria-expanded={isPhotoMenuOpen}
              >
                <StudentAvatar
                  name={selectedStudent.name}
                  photoUrl={photoDraft}
                  className="h-40 w-40 border-2 border-primary/15 text-xl shadow-md sm:h-44 sm:w-44"
                  fallbackClassName="bg-primary-soft text-primary text-2xl"
                />
                <span className={`absolute inset-0 rounded-full bg-gradient-to-t from-black/22 via-transparent to-transparent transition ${isPhotoMenuOpen ? "opacity-100" : "opacity-0 group-hover:opacity-100"}`} />
                <span className="absolute inset-x-5 bottom-3 rounded-full bg-background/92 px-3 py-1.5 text-[11px] font-medium text-foreground shadow-sm backdrop-blur-sm">
                  Kelola Foto
                </span>
              </button>

              <div
                className={`absolute top-full z-10 mt-3 flex items-center gap-2 rounded-full border border-border bg-background/95 px-2 py-2 shadow-lg backdrop-blur-sm transition ${
                  isPhotoMenuOpen ? "pointer-events-auto translate-y-0 opacity-100" : "pointer-events-none -translate-y-1 opacity-0"
                }`}
              >
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="rounded-full"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isProcessingPhoto || isSavingPhoto}
                >
                  <ImagePlus className="mr-1.5 h-4 w-4" />
                  {photoDraft ? "Ganti Foto" : "Unggah Foto"}
                </Button>
                {photoDraft ? (
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-9 w-9 rounded-full text-destructive hover:text-destructive"
                    onClick={() => {
                      setPhotoDraft("");
                      setIsPhotoMenuOpen(false);
                    }}
                    disabled={isProcessingPhoto || isSavingPhoto}
                    aria-label="Hapus foto anak"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                ) : null}
              </div>
            </div>

            <p className="mt-16 text-xl font-bold text-foreground sm:mt-18">{selectedStudent.name}</p>
            <p className="mt-1 text-sm text-muted-foreground">Kelas {selectedStudent.className} - NIS {selectedStudent.nis}</p>
            <p className="mt-1 text-xs text-muted-foreground">{selectedStudent.parentNames.join(", ") || "Wali Murid"}</p>
          </div>

          <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handlePhotoChange} />

          {hasPhotoChanges ? (
            <div className="mt-auto pt-6">
              <Button type="button" className="w-full rounded-xl" onClick={() => void savePhoto()} disabled={isProcessingPhoto || isSavingPhoto}>
                <Save className="mr-2 h-4 w-4" />
                {isSavingPhoto ? "Menyimpan Foto..." : "Simpan Foto"}
              </Button>
            </div>
          ) : null}
        </section>

        <section className="h-full rounded-2xl border border-border bg-card p-5 shadow-sm lg:p-6">
          <div className="grid gap-3 sm:grid-cols-2">
            <ReadOnlyField label="Nama Siswa" value={selectedStudent.name} />
            <ReadOnlyField label="NIS" value={selectedStudent.nis} />
            <ReadOnlyField label="Kelas" value={selectedStudent.className} />
            <ReadOnlyField label="Jenis Kelamin" value={formatGender(selectedStudent.gender)} />
            <ReadOnlyField label="Saldo Saat Ini" value={formatRupiah(selectedStudent.balance)} />
            <ReadOnlyField label="Status" value={selectedStudent.isActive ? "Aktif" : "Nonaktif"} />
            <ReadOnlyField label="Wali Murid" value={selectedStudent.parentNames.join(", ") || "-"} className="sm:col-span-2" />
            <ReadOnlyField label="Nomor HP Wali" value={selectedStudent.parentPhones.join(", ") || "-"} className="sm:col-span-2" />
          </div>
        </section>
      </div>
    </div>
  );
}