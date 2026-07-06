export type Role = "super_admin" | "admin_sekolah" | "guru" | "wali_murid";

export type AksesAkun = {
  id: string;
  schoolId: string | null;
  schoolName: string;
  schoolLogoUrl?: string | null;
  role: Role;
  mustChangePassword?: boolean;
  isActive?: boolean;
  anakIds?: string[];
};

export const roleLabels: Record<Role, string> = {
  super_admin: "Super Admin",
  admin_sekolah: "Admin Sekolah",
  guru: "Guru",
  wali_murid: "Wali Murid",
};

export const formatRupiah = (value: number) =>
  "Rp" + Number(value || 0).toLocaleString("id-ID");

export const formatTanggal = (value: string | Date) => {
  const date = value instanceof Date ? value : new Date(value);
  return date.toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

export const generatePassword = (prefix = "TK") => {
  const numberPart = Math.floor(100000 + Math.random() * 900000);
  return `${prefix}-${numberPart}`;
};

export const sekolahList: never[] = [];
export const kelasList: never[] = [];
export const guruList: never[] = [];
export const siswaList: never[] = [];
export const transaksiList: never[] = [];
export const aksesPerHp: Record<string, AksesAkun[]> = {};
export const siswaById = () => undefined;
export const kelasById = () => undefined;
export const transaksiBySiswa = () => [];