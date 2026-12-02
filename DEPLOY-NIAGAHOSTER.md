# Panduan Deploy Karirku ke Niagahoster (VPS + Domain)

> **Penting:** Untuk menjalankan Karirku (Node.js + Puppeteer/Chrome + SSE realtime), pilih **VPS KVM Niagahoster** (minimal **KVM 1 / RAM 2–4 GB**, OS **Ubuntu 22.04** atau **24.04 LTS**), **bukan** Shared Web Hosting biasa.

---

## 1. Sambungkan Domain ke IP VPS di Panel Niagahoster (hPanel)
1. Buka **hPanel Niagahoster → Domains → pilih domain Anda → DNS / Nameservers**.
2. Tambahkan / ubah **A Record**:
   - Type: `A` | Name: `@` | Points to: `IP_VPS_ANDA` | TTL: `3600`
   - Type: `A` | Name: `www` | Points to: `IP_VPS_ANDA` | TTL: `3600`
3. Tunggu propagasi DNS (biasanya 5–30 menit).

---

## 2. Login SSH ke VPS & Install Node.js 20, Chromium, PM2, Nginx
Masuk ke terminal SSH VPS (`ssh root@IP_VPS_ANDA`), lalu jalankan:

```bash
apt update && apt upgrade -y
apt install -y curl git nginx certbot python3-certbot-nginx chromium-browser

# Install Node.js 20 LTS
curl -fsSL https://deb.nodesource.com/setup_20.x | bash -
apt install -y nodejs

# Install PM2 agar server hidup 24 jam & auto-restart
npm install -g pm2
```

*(Jika `chromium-browser` tidak tersedia di repo Ubuntu Anda, gunakan `apt install -y chromium` atau install Google Chrome `.deb` — Karirku otomatis mendeteksi path Chrome/Chromium lewat `engine/chrome-config.js`.)*

---

## 3. Upload / Clone Proyek Karirku
```bash
mkdir -p /var/www/karirku
cd /var/www/karirku

# Opsi A: Clone dari GitHub Anda
git clone https://github.com/USERNAME/karirku.git .

# Opsi B: Upload dari laptop lewat SCP (jalankan dari PowerShell laptop)
# scp -r c:\PROJECT_FAUZAN\karirku\* root@IP_VPS_ANDA:/var/www/karirku/

npm install
```

Jalankan dengan PM2:
```bash
pm2 start server.js --name karirku
pm2 save
pm2 startup
```

Cek log apakah sudah aktif di port 3000:
```bash
pm2 logs karirku --lines 20
```

---

## 4. Konfigurasi Nginx + Domain (Mendukung SSE Realtime)
Buat file konfigurasi `/etc/nginx/sites-available/karirku`:

```bash
nano /etc/nginx/sites-available/karirku
```

Isi dengan (ganti `domainanda.com` dengan domain Niagahoster Anda):

```nginx
server {
    listen 80;
    server_name domainanda.com www.domainanda.com;

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;

        # Penting agar SSE (/api/events) & live search tidak terputus
        proxy_buffering off;
        proxy_cache off;
        proxy_read_timeout 300s;
    }
}
```

Aktifkan konfigurasi & reload Nginx:
```bash
ln -s /etc/nginx/sites-available/karirku /etc/nginx/sites-enabled/
rm -f /etc/nginx/sites-enabled/default
nginx -t && systemctl reload nginx
```

---

## 5. Aktifkan HTTPS / SSL Gratis
```bash
certbot --nginx -d domainanda.com -d www.domainanda.com
```
Ikuti petunjuk di layar. Setelah selesai, web Anda langsung aktif di **`https://domainanda.com`** dengan SSL yang otomatis diperpanjang!

---

## 6. Perintah Harian yang Berguna
- Lihat status server: `pm2 status`
- Lihat log scraping/error: `pm2 logs karirku`
- Update kode dari GitHub:
  ```bash
  cd /var/www/karirku && git pull && npm install && pm2 restart karirku
  ```
