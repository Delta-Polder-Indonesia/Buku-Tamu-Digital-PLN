# Buku Tamu Digital PLN
Sistem multi-lokasi: satu admin pusat, QR unik per lokasi, formulir pengunjung tanpa akun, dan operasional kartu oleh satpam.

## Fitur
- Form QR: nama, NIK, HP, perusahaan, keperluan, tanda tangan.
- Admin pusat: lokasi, QR, akun satpam, inventaris kartu, laporan.
- Satpam: akses lokasi tugas, check-in dan konfirmasi kartu kembali.
- NIK dienkripsi AES-256-GCM; HMAC untuk deteksi pendaftaran aktif duplikat.

## Lokal
Node.js 22+. Jalankan npm install, salin .env.example menjadi .env, isi DATABASE_URL, PII_ENCRYPTION_KEY (64 hex), SESSION_SECRET (min. 32 karakter), lalu npm run db:migrate. Isi ADMIN_EMAIL dan ADMIN_PASSWORD (min. 14 karakter), jalankan npm run db:seed-admin, lalu npm run dev. API lokal perlu Vercel CLI (vercel dev).

## Vercel
Build npm run build; output dist; install npm install. Atur DATABASE_URL, PII_ENCRYPTION_KEY, SESSION_SECRET, PGSSL. Migrasi dijalankan dari lingkungan tepercaya sebelum aplikasi dibuka.

NIK, nomor HP, tanda tangan, dan riwayat adalah data pribadi. Tetapkan dasar pemrosesan, pemberitahuan privasi, retensi, dan prosedur hak subjek data. Gunakan HTTPS, backup, monitoring, rate limiting persisten/WAF. QR statis dapat dibagikan dan tidak membuktikan kehadiran fisik.