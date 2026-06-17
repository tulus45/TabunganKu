export type Role = "super_admin" | "admin_sekolah" | "guru" | "wali_murid";

export const roleLabels: Record<Role, string> = {
  super_admin: "Super Admin",
  admin_sekolah: "Admin Sekolah",
  guru: "Guru",
  wali_murid: "Wali Murid",
};

export const formatRupiah = (n: number) =>
  "Rp" + n.toLocaleString("id-ID");

export const formatTanggal = (iso: string) => {
  const d = new Date(iso);
  return d.toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

export const sekolahList = [
  { id: "s1", nama: "SD Harapan Bangsa", alamat: "Jl. Melati No. 12, Bandung", telepon: "022-1234567" },
  { id: "s2", nama: "MI Al Ikhlas", alamat: "Jl. Kenanga No. 5, Bandung", telepon: "022-7654321" },
];

export const kelasList = [
  { id: "k1", sekolahId: "s1", nama: "1A", tingkat: "1", tahunAjaran: "2024/2025", guruId: "g1", jumlahSiswa: 24, totalSaldo: 1250000 },
  { id: "k2", sekolahId: "s1", nama: "1B", tingkat: "1", tahunAjaran: "2024/2025", guruId: "g2", jumlahSiswa: 22, totalSaldo: 980000 },
  { id: "k3", sekolahId: "s1", nama: "2A", tingkat: "2", tahunAjaran: "2024/2025", guruId: "g1", jumlahSiswa: 26, totalSaldo: 1850000 },
  { id: "k4", sekolahId: "s2", nama: "1A", tingkat: "1", tahunAjaran: "2024/2025", guruId: "g3", jumlahSiswa: 20, totalSaldo: 720000 },
];

export const guruList = [
  { id: "g1", sekolahId: "s1", nama: "Bu Siti", hp: "0812-3456-7890", kelas: ["1A", "2A"], aktif: true },
  { id: "g2", sekolahId: "s1", nama: "Pak Ahmad", hp: "0813-2222-3333", kelas: ["1B"], aktif: true },
  { id: "g3", sekolahId: "s2", nama: "Bu Nurul", hp: "0852-1111-9999", kelas: ["1A"], aktif: true },
];

export const siswaList = [
  { id: "sw1", sekolahId: "s1", kelasId: "k1", nama: "Ahmad Maulana", nis: "2024001", jk: "L", wali: "Pak Budi", waliHp: "0811-1111-1111", saldo: 75000, aktif: true },
  { id: "sw2", sekolahId: "s1", kelasId: "k1", nama: "Siti Aisyah", nis: "2024002", jk: "P", wali: "Ibu Rina", waliHp: "0812-2222-2222", saldo: 120000, aktif: true },
  { id: "sw3", sekolahId: "s1", kelasId: "k1", nama: "Bima Pratama", nis: "2024003", jk: "L", wali: "Pak Doni", waliHp: "0813-3333-3333", saldo: 45000, aktif: true },
  { id: "sw4", sekolahId: "s1", kelasId: "k3", nama: "Citra Lestari", nis: "2023010", jk: "P", wali: "Ibu Sari", waliHp: "0814-4444-4444", saldo: 200000, aktif: true },
  { id: "sw5", sekolahId: "s2", kelasId: "k4", nama: "Dimas Aryo", nis: "2024050", jk: "L", wali: "Pak Hadi", waliHp: "0815-5555-5555", saldo: 60000, aktif: true },
];

export type Transaksi = {
  id: string;
  siswaId: string;
  tanggal: string;
  jenis: "setoran" | "penarikan" | "koreksi";
  nominal: number;
  catatan?: string;
  diinputOleh: string;
};

export const transaksiList: Transaksi[] = [
  { id: "t1", siswaId: "sw1", tanggal: "2025-06-15", jenis: "setoran", nominal: 10000, catatan: "Tabungan harian", diinputOleh: "Bu Siti" },
  { id: "t2", siswaId: "sw1", tanggal: "2025-06-14", jenis: "setoran", nominal: 5000, diinputOleh: "Bu Siti" },
  { id: "t3", siswaId: "sw1", tanggal: "2025-06-10", jenis: "penarikan", nominal: 3000, catatan: "Beli buku", diinputOleh: "Bu Siti" },
  { id: "t4", siswaId: "sw2", tanggal: "2025-06-15", jenis: "setoran", nominal: 10000, diinputOleh: "Bu Siti" },
  { id: "t5", siswaId: "sw2", tanggal: "2025-06-13", jenis: "setoran", nominal: 5000, diinputOleh: "Bu Siti" },
  { id: "t6", siswaId: "sw3", tanggal: "2025-06-15", jenis: "setoran", nominal: 5000, diinputOleh: "Bu Siti" },
  { id: "t7", siswaId: "sw4", tanggal: "2025-06-14", jenis: "setoran", nominal: 20000, diinputOleh: "Bu Siti" },
];

export type AksesAkun = {
  sekolahId: string;
  sekolahNama: string;
  role: Role;
  // untuk wali murid: anak yg terkait
  anakIds?: string[];
};

// Akun dummy berdasarkan nomor HP
export const aksesPerHp: Record<string, AksesAkun[]> = {
  // Super admin
  "08111111111": [{ sekolahId: "*", sekolahNama: "TabunganKu", role: "super_admin" }],
  // Admin sekolah + guru di SD Harapan Bangsa
  "08122334455": [
    { sekolahId: "s1", sekolahNama: "SD Harapan Bangsa", role: "admin_sekolah" },
    { sekolahId: "s1", sekolahNama: "SD Harapan Bangsa", role: "guru" },
    { sekolahId: "s2", sekolahNama: "MI Al Ikhlas", role: "wali_murid", anakIds: ["sw5"] },
  ],
  // Guru saja
  "08123456789": [{ sekolahId: "s1", sekolahNama: "SD Harapan Bangsa", role: "guru" }],
  // Wali murid satu anak
  "08111111112": [
    { sekolahId: "s1", sekolahNama: "SD Harapan Bangsa", role: "wali_murid", anakIds: ["sw1"] },
  ],
  // Wali murid banyak anak
  "08111111113": [
    { sekolahId: "s1", sekolahNama: "SD Harapan Bangsa", role: "wali_murid", anakIds: ["sw2", "sw4"] },
  ],
};

export const DEMO_HP = "08122334455";
export const DEMO_PASS = "demo123";

export const siswaById = (id: string) => siswaList.find((s) => s.id === id);
export const kelasById = (id: string) => kelasList.find((k) => k.id === id);
export const transaksiBySiswa = (id: string) =>
  transaksiList.filter((t) => t.siswaId === id).sort((a, b) => b.tanggal.localeCompare(a.tanggal));

export const generatePassword = (prefix = "TK") => {
  const n = Math.floor(100000 + Math.random() * 900000);
  return `${prefix}-${n}`;
};