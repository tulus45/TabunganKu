# TabunganKu

TabunganKu adalah aplikasi multi-sekolah untuk rekap tabungan siswa. Frontend memakai React + Vite, backend memakai Express, dan database awal memakai SQLite.

## Struktur Project

- `client/` frontend React + Vite
- `server/` backend Express
- `server/database/` SQLite, migration, dan seed
- `server/routes/` routing API
- `server/controllers/` controller API
- `server/middleware/` middleware auth dan error
- `server/services/` logika bisnis
- `server/utils/` helper umum

## Requirement

- Node.js 22+ disarankan
- npm 10+

## Setup Lokal

1. Install dependency root workspace:

```bash
npm install
```

2. Siapkan environment backend:

```bash
copy server/.env.example server/.env
```

Isi default development:

```env
PORT=4719
JWT_SECRET=dev_secret_change_later
DATABASE_URL=./database/tabunganku.sqlite
NODE_ENV=development
CORS_ORIGIN=http://localhost:5173
```

3. Jalankan migration:

```bash
npm run migrate
```

4. Isi seed data awal:

```bash
npm run seed
```

Perhatian: `npm run seed` hanya untuk demo lokal. Script ini akan menghapus seluruh data pada database aktif lalu mengisi ulang akun demo, 6 kelas, 60 siswa, dan wali murid untuk setiap siswa.

Untuk bootstrap super admin tanpa mereset database, set `SUPER_ADMIN_NAME`, `SUPER_ADMIN_PHONE`, dan `SUPER_ADMIN_PASSWORD`, lalu jalankan `npm run create-super-admin`.

5. Jalankan frontend dan backend bersamaan:

```bash
npm run dev
```

Frontend akan berjalan di `http://localhost:5173` dan backend di `http://localhost:4719`.

## Script Penting

```bash
npm run dev
npm run build
npm start
npm run migrate
npm run seed
npm run create-super-admin
```

## Akun Seed Awal

- Super Admin
  - HP: `085111344717`
  - Password: `password##45`
- Admin Sekolah
  - HP: `081111111111`
  - Password: `admin123`
- Guru
  - Ada 6 akun guru, masing-masing untuk 1 kelas
  - 1A: `082222222221` (`Bu Siti`)
  - 2A: `082222222222` (`Pak Rudi`)
  - 3A: `082222222223` (`Bu Lina`)
  - 4A: `082222222224` (`Pak Dedi`)
  - 5A: `082222222225` (`Bu Rina`)
  - 6A: `082222222226` (`Pak Arman`)
  - Password awal semua akun guru seed: `guru123`
  - Wajib ubah password: `ya`
- Wali Murid
  - Contoh HP: `083333333333`
  - Password awal semua akun wali seed: `wali123`
  - Wajib ubah password: `ya`
  - Setiap siswa seed otomatis dibuatkan 1 wali murid

## Fitur MVP yang Sudah Disiapkan

- Login nomor HP + password
- Pilih context akses sekolah/role
- Wajib ubah password pertama kali
- Multi-tenant berbasis `school_id`
- Manajemen sekolah
- Manajemen kelas
- Manajemen guru
- Assign guru ke kelas
- Manajemen siswa dan wali murid
- Input setoran dan penarikan
- Saldo siswa otomatis
- Riwayat transaksi siswa dan wali murid
- Export Excel
- Placeholder iklan ringan

## Catatan Teknis

- Semua query backend dibatasi berdasarkan context `school_id` dari token aktif.
- Backend tidak mengambil `school_id` mentah dari frontend untuk operasi sekolah biasa.
- SQLite memakai modul bawaan Node 22+ (`node:sqlite`), jadi pastikan versi Node modern tersedia.
- Frontend tetap mempertahankan UI dasar dari prototype Lovable, lalu data mock diganti ke API utama.




