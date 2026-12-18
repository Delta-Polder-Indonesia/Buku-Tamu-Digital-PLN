# PRD — Buku Tamu Digital PLN

## Aktor
- Admin pusat: seluruh lokasi, QR, akun satpam, inventaris kartu, laporan.
- Satpam: hanya lokasi tugas; memeriksa registrasi, menyerahkan dan menerima kartu.
- Pengunjung: tanpa akun; registrasi melalui QR lokasi.

## Alur
1. Scan QR unik lokasi; server memvalidasi kode aktif.
2. Pengunjung mengisi nama, NIK 16 digit, HP, perusahaan, keperluan, dan tanda tangan.
3. Pendaftaran berstatus PENDING.
4. Satpam memeriksa pengunjung, memasukkan nomor kartu fisik, lalu mengonfirmasi penyerahan. Status IN_PROGRESS.
5. Saat pulang satpam menerima kartu fisik, memasukkan nomor kartu, dan mengonfirmasi. Status COMPLETED; waktu keluar disimpan.

## Aturan
- Nomor kartu dimasukkan satpam, bukan pengunjung.
- Satu kartu hanya boleh dipakai satu kunjungan aktif.
- Kartu harus terdaftar pada lokasi kunjungan.
- Check-out hanya setelah kartu diterima secara fisik.
- Riwayat lama tidak dihapus saat NIK datang kembali.
- Admin pusat melihat semua lokasi; satpam hanya lokasi tugasnya.
- QR mengidentifikasi lokasi, bukan bukti kehadiran fisik.

## Privasi
NIK dienkripsi AES-256-GCM; HMAC mendeteksi pendaftaran aktif duplikat. Nomor HP, tanda tangan, dan riwayat kunjungan dibatasi akses. Tetapkan dasar pemrosesan, pemberitahuan privasi, retensi, dan prosedur hak subjek data sebelum produksi.

## Kriteria penerimaan
QR lokasi A tidak dapat membuat kunjungan di B; QR nonaktif ditolak; validasi NIK/tanda tangan berjalan; satpam A tidak dapat mengakses B; kartu pinjaman tidak dapat dipakai lagi; nomor kartu salah ditolak; daftar/laporan terpisah per lokasi; NIK/tanda tangan tidak tampil pada daftar/log; mutasi operasional diaudit.