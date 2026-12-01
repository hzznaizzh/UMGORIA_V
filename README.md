# UMGORIA — UMKM Growth Journey

Aplikasi asesmen kesehatan organisasi UMKM dengan frontend, PHP API, PostgreSQL 16, Docker Compose, dan workflow n8n.

## Isi paket
- `public/`: landing page, login, registrasi, dashboard, asesmen, hasil, dan PHP API.
- `database/init/01_schema_seed.sql`: skema relasional, constraint, indeks, dan 10 baris data contoh dari modul.
- `database/analysis_queries.sql`: lima query analisis termasuk JOIN dan GROUP BY + HAVING.
- `n8n/workflows/umgoria-predict.json`: Webhook prediksi, validasi skala, klasifikasi, insert ke `survei` dan `prediksi_log`.
- `n8n/workflows/umgoria-daily-summary.json`: Schedule 07.00 WIB, ringkasan PostgreSQL, IF dan notifikasi Telegram bersyarat.
- `docker-compose.yml`: service PostgreSQL, PHP Apache, dan n8n.

## Prasyarat
Docker Desktop dengan Docker Compose v2 dan browser modern. Semua perintah dijalankan dari folder `UMGORIA_FINAL`.

## Menjalankan aplikasi
1. Salin `.env.example` menjadi `.env`.
2. Ganti `POSTGRES_PASSWORD` dan `N8N_ENCRYPTION_KEY` dengan nilai rahasia sendiri. Jangan unggah `.env` ke Git.
3. Jalankan `docker compose up -d --build`.
4. Buka aplikasi di `http://localhost:8080`.
5. Buka n8n di `http://localhost:5678` dan buat akun pemilik lokal.
6. Di n8n, buat credential PostgreSQL:
   - Host: `postgres`
   - Database: `umgoria` (atau nilai `POSTGRES_DB` di `.env`)
   - User: nilai `POSTGRES_USER`
   - Password: nilai `POSTGRES_PASSWORD`
   - Port: `5432`
   - SSL: nonaktif untuk jaringan Docker lokal.
7. Import `n8n/workflows/umgoria-predict.json`, pilih credential PostgreSQL pada node `Simpan ke PostgreSQL`, simpan, lalu aktifkan workflow.
8. Import `n8n/workflows/umgoria-daily-summary.json`, pilih credential PostgreSQL pada node `Ringkasan PostgreSQL`, simpan. Aktifkan workflow untuk menjalankan Schedule otomatis.
9. Untuk Telegram: buat bot melalui BotFather, siapkan credential Telegram di n8n, ganti `GANTI_DENGAN_CHAT_ID` pada node `Kirim Telegram Prioritas`, lalu pilih credential tersebut.
10. Daftar akun melalui aplikasi, masuk, lalu isi asesmen. Form mengirim POST ke `http://localhost:5678/webhook/predict`.

## Arsitektur alur
- Pendaftaran/login dan pembacaan dashboard: Browser → PHP API → PostgreSQL.
- Asesmen real-time: Browser → n8n Webhook `/webhook/predict` → Code validation → IF → PostgreSQL `survei` + `prediksi_log` → Respond to Webhook → halaman hasil.
- Pemantauan periodik: Schedule Trigger pukul 07.00 WIB → query agregat PostgreSQL → IF jumlah `KURANG_SEHAT` > 0 → notifikasi Telegram (jika credential tersedia).

## Aturan skor dari modul
Enam faktor: sumber daya, kepemimpinan, lingkungan kerja, nilai organisasi, stabilitas, dan kinerja. Masing-masing dinilai 1–5; total 6–30.
- 25–30: `SANGAT_SEHAT`
- 19–24: `SEHAT`
- 13–18: `CUKUP_SEHAT`
- 6–12: `KURANG_SEHAT`

## Data contoh
Seed berisi 10 baris contoh pembelajaran, bukan dataset 428 responden. Modul menyebut dataset lengkap 428 responden anonim disediakan melalui repositori/CSV dosen; file CSV tersebut belum ada di paket ini. Setelah memperoleh file asli, impor mengikuti Jobsheet 6 dan verifikasi `SELECT COUNT(*) FROM survei;`. Jangan menganggap 10 data seed sebagai 428 responden.

## Catatan dan batasan
- Aplikasi ini merupakan implementasi lokal untuk prototipe/tugas. Sebelum deployment publik, perlu penguatan autentikasi webhook (ID UMKM tidak boleh dipercaya hanya karena dikirim browser), HTTPS, rate limiting login, backup, kebijakan privasi, dan pengujian keamanan.
- Schedule sudah menyusun ringkasan dan cabang notifikasi; pengiriman Telegram memerlukan credential dan Chat ID yang kamu konfigurasi sendiri.
- Volume PostgreSQL menyimpan data secara persisten. Perubahan berkas SQL init tidak diterapkan otomatis pada volume lama.
- `docker compose down` menjaga volume. Hindari `docker compose down -v` karena menghapus data database dan konfigurasi n8n.
- Workflow import mungkin meminta pemilihan ulang credential PostgreSQL/Telegram. Credential tidak disertakan di ZIP.

## Perintah bantu
```bash
docker compose ps
docker compose logs -f web
docker compose logs -f n8n
docker compose exec postgres psql -U umgoria_admin -d umgoria
docker compose down
```
