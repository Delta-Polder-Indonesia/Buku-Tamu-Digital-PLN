# Deployment Vercel + PostgreSQL

1. Hubungkan repository ke Vercel. Framework Vite; build npm run build; output dist; install npm install.
2. Siapkan PostgreSQL terkelola dengan TLS dan connection pooling yang sesuai serverless.
3. Atur DATABASE_URL, SESSION_SECRET (min. 32 karakter acak), PII_ENCRYPTION_KEY (64 hex), dan PGSSL=true bila diperlukan.
4. Jalankan npm run db:migrate dari lingkungan tepercaya sebelum membuka aplikasi.
5. Buat admin pertama dengan ADMIN_EMAIL dan ADMIN_PASSWORD (min. 14 karakter) melalui npm run db:seed-admin; hapus variabel bootstrap setelah selesai.
6. Buat lokasi, inventaris kartu, dan akun satpam dari admin pusat.
7. Uji QR, registrasi, check-in, check-out, ekspor, dan pembatasan akses.
8. Aktifkan backup, monitoring, rate limiting persisten/WAF, dan kebijakan retensi.

Build sukses bukan bukti seluruh alur produksi siap. Uji integrasi database dan prosedur fisik satpam wajib dilakukan.