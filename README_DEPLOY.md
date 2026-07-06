# README_DEPLOY

Panduan deploy TabunganKu ke VPS Ubuntu.

## Target Deploy

- Folder project: `/var/www/tabunganku`
- Domain: `tabunganku.alus.my.id`
- Port backend: `4719`
- PM2 process name: `tabunganku-api`
- Web server: `nginx`
- Process manager: `pm2`

## 1. Masuk ke VPS

```bash
ssh root@IP_SERVER
```

## 2. Install dependency server jika belum ada

```bash
sudo apt update
sudo apt install -y git curl nginx
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt install -y nodejs
sudo npm install -g pm2
```

## 3. Siapkan folder

```bash
sudo mkdir -p /var/www
cd /var/www
```

## 4. Clone repo

```bash
sudo git clone https://github.com/tulus45/tabungan-cerita-anak tabunganku
cd /var/www/tabunganku
```

Jika folder sudah ada:

```bash
cd /var/www/tabunganku
git pull
```

## 5. Install dependency

Rekomendasi paling sederhana karena project sudah workspace root:

```bash
cd /var/www/tabunganku
npm install
```

Jika ingin per folder:

```bash
cd /var/www/tabunganku/server
npm install
cd /var/www/tabunganku/client
npm install
```

## 6. Buat file .env backend

Buat file `/var/www/tabunganku/server/.env` dengan isi:

```env
PORT=4719
JWT_SECRET=isi_secret_yang_kuat
DATABASE_URL=./database/tabunganku.sqlite
NODE_ENV=production
CORS_ORIGIN=https://tabunganku.alus.my.id
```

## 7. Jalankan migration dan buat super admin pertama

Dari root project:

```bash
cd /var/www/tabunganku
npm run migrate
export SUPER_ADMIN_NAME="Super Admin"
export SUPER_ADMIN_PHONE="081234567890"
export SUPER_ADMIN_PASSWORD="passwordku123"
npm run create-super-admin
```

Atau langsung dari folder server:

```bash
cd /var/www/tabunganku/server
npm run migrate
export SUPER_ADMIN_NAME="Super Admin"
export SUPER_ADMIN_PHONE="081234567890"
export SUPER_ADMIN_PASSWORD="passwordku123"
npm run create-super-admin
```

## 8. Build frontend

```bash
cd /var/www/tabunganku/client
npm run build
```

Hasil build akan berada di:

```bash
/var/www/tabunganku/client/dist
```

## 9. Jalankan backend dengan PM2

```bash
cd /var/www/tabunganku/server
pm2 start npm --name tabunganku-api -- start
pm2 save
pm2 startup
```

## 10. Buat konfigurasi Nginx

```bash
sudo nano /etc/nginx/sites-available/tabunganku
```

Isi konfigurasi Nginx:

```nginx
server {
    server_name tabunganku.alus.my.id;

    root /var/www/tabunganku/client/dist;
    index index.html;

    location /api/ {
        proxy_pass http://127.0.0.1:4719/api/;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }

    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

## 11. Aktifkan site

```bash
sudo ln -s /etc/nginx/sites-available/tabunganku /etc/nginx/sites-enabled/tabunganku
sudo nginx -t
sudo systemctl reload nginx
```

## 12. Pasang SSL

```bash
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d tabunganku.alus.my.id
```

## 13. Cek status

```bash
pm2 status
pm2 logs tabunganku-api
sudo systemctl status nginx
```

## 14. Update aplikasi berikutnya

```bash
cd /var/www/tabunganku
git pull
```

Jika frontend berubah:

```bash
cd /var/www/tabunganku/client
npm install
npm run build
```

Jika backend berubah:

```bash
cd /var/www/tabunganku/server
npm install
npm run migrate
pm2 restart tabunganku-api
```

Reload Nginx jika konfigurasi berubah:

```bash
sudo nginx -t
sudo systemctl reload nginx
```

## Catatan Deploy

- Port backend tetap `4719`.
- Nama proses PM2 harus `tabunganku-api`.
- Domain production harus `tabunganku.alus.my.id`.
- `npm run create-super-admin` aman untuk production karena tidak mereset database dan tidak menghapus data yang sudah ada.
- Jangan jalankan `npm run seed` di production kecuali memang ingin menghapus dan mengisi ulang seluruh data demo.
