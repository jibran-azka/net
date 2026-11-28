# Topoly

**Topoly** adalah aplikasi *Network Intelligence* untuk mencatat inventaris infrastruktur, memetakan topologi jaringan, memantau kesehatan perangkat, dan menangani peringatan dalam satu workspace.

## Kapabilitas utama

| Modul | Fungsi |
| --- | --- |
| Dashboard | Ringkasan perangkat, status online/offline, availability, riwayat latency dan packet loss, device health, serta aktivitas terbaru. |
| Inventaris Jaringan | Menambah, mencari, memfilter, mengubah, dan menghapus perangkat jaringan. |
| Detail Perangkat | Mengelola IP address utama dan interface/port dari sebuah perangkat. |
| Device Template | Mengelompokkan perangkat agar inventaris, topologi, dan monitoring dapat difilter berdasarkan template. |
| Topologi Jaringan | Menyusun node perangkat, menyimpan posisi node, serta membuat koneksi antar-interface. |
| Network Monitoring | Mengatur interval pemeriksaan dan melihat status, latency, packet loss, serta histori pemeriksaan perangkat. |
| Alert Management | Mencari dan memfilter alert, lalu melakukan acknowledge atau resolve pada insiden. |
| Notifikasi | Melihat notifikasi terbaru dan menandainya sudah dibaca. |
| Workspace Tim | Membuat tim, berpindah workspace, mengundang anggota, dan mengelola anggota tim. |
| Pengaturan Akun | Profil, bahasa, tampilan, password, two-factor authentication, dan passkey. |

## Alur penggunaan

1. Buat akun dan verifikasi email.
2. Tambahkan perangkat ke **Inventaris Jaringan**.
3. Lengkapi IP address serta interface perangkat.
4. Buat koneksi antar-interface di **Topologi Jaringan**.
5. Aktifkan dan atur **Network Monitoring** untuk setiap perangkat.
6. Pantau status, latency, serta packet loss dari dashboard atau halaman monitoring.
7. Tindak lanjuti alert: **Active** → **Acknowledged** → **Resolved**.

> Koneksi topologi hanya dapat dibuat antar-interface dari perangkat berbeda, tidak boleh duplikat, dan tidak dapat dibuat bila perangkat sedang offline berdasarkan hasil monitoring terakhir.

## Jenis perangkat

Topoly mendukung router, switch, server, firewall, access point, wireless controller, modem, load balancer, PC, laptop, dan perangkat lain. Setiap perangkat memiliki status siklus hidup: `active`, `inactive`, atau `maintenance`.

## Teknologi

- Laravel 13 dan PHP 8.3+
- React 19, TypeScript, Inertia.js, dan Vite
- Tailwind CSS
- Database yang dikonfigurasi melalui Laravel (SQLite secara default pada `.env.example`)

## Prasyarat

- PHP 8.3 atau lebih baru
- Composer
- Node.js dan npm
- Database yang sesuai dengan konfigurasi `.env` (SQLite, SQL Server, MySQL, dan lainnya yang didukung Laravel)

## Instalasi

```bash
git clone <repository-url>
cd netatlas
composer install
copy .env.example .env
php artisan key:generate
```

Atur koneksi database di `.env`. Untuk SQLite, buat file database bila belum ada:

```bash
type nul > database\\database.sqlite
```

Kemudian jalankan migrasi dan instal dependensi frontend:

```bash
php artisan migrate
npm install
```

## Menjalankan aplikasi

Untuk pengembangan, jalankan backend dan frontend pada terminal terpisah:

```bash
php artisan serve
```

```bash
npm run dev
```

Aplikasi tersedia di `http://127.0.0.1:8000`.

Untuk memakai aset hasil build tanpa Vite dev server:

```bash
npm run build
php artisan serve
```

## Pengujian

```bash
php artisan test
```

Pemeriksaan frontend dan tipe:

```bash
npm run check
npm run types:check
```

## Deployment

Topoly harus dibangun dalam environment **PHP/Laravel**, bukan environment Node.js saja. Plugin `@laravel/vite-plugin-wayfinder` menjalankan `php artisan wayfinder:generate --with-form` saat `npm run build`, sehingga PHP CLI dan Composer wajib tersedia sebelum Vite dimulai.

Pada penyedia deployment, pilih runtime PHP 8.3+ dan gunakan build command berikut:

```sh
npm run build:cloud
```

Perintah tersebut menjalankan urutan berikut tanpa migrasi database:

1. Memastikan PHP CLI tersedia.
2. `composer install --no-dev --no-interaction --prefer-dist --optimize-autoloader`.
3. `npm ci --include=dev` agar Vite dan plugin Wayfinder tersedia saat build.
4. `npm run build`, yang menjalankan Wayfinder dengan `--with-form` dan membuat aset production.

Gunakan deploy command terpisah untuk migrasi yang aman bila memang diperlukan:

```sh
php artisan migrate --force
```

Jangan gunakan `migrate:fresh` pada environment deployment.

## Catatan konfigurasi

- Inertia SSR nonaktif secara default. Aktifkan `INERTIA_SSR_ENABLED=true` hanya jika renderer SSR berjalan pada URL yang dikonfigurasi.
- Saat development lokal, Vite menggunakan `127.0.0.1`; buka aplikasi menggunakan alamat tersebut agar aset frontend termuat dengan benar.
- Konfigurasi email berada di `.env`. Gunakan kredensial yang aman dan jangan menyimpan password asli dalam repository.

## Materi video tutorial

Dokumentasi video yang disarankan:

1. Pengenalan Topoly dan dashboard.
2. Menambah perangkat serta mengelola IP/interface.
3. Menggunakan device template dan filter inventaris.
4. Menyusun topologi jaringan.
5. Mengaktifkan monitoring dan membaca metrik.
6. Menangani alert, notifikasi, dan kolaborasi tim.
