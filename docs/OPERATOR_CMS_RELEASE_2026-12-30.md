# Operator dan CMS berita, 30 Desember 2026

## Cakupan

- Operator `/operator/`: layanan memiliki kolom nama PIC internal dan pilihan tim kontak yang sudah dikelola di Brand & Kontak. Nama staf tidak tampil ke publik otomatis. Status tampil/draf diberi label yang jelas. Tim kontak dipakai untuk CTA layanan, inquiry, dan daftar cakupan pada direktori telepon. Grup lama tetap menjadi fallback untuk data yang belum memiliki tim eksplisit.
- CMS berita `/operator/?module=news`: editor berformat mendukung bold, italic, underline, judul, daftar, tabel, tautan, tempel HTML, serta unggah banyak gambar dan keterangan gambar. HTML/CSS yang disimpan melewati daftar elemen, atribut, URL, dan properti gaya yang aman di browser dan PHP. CSS bebas yang dapat mengeksekusi kode atau mengubah tata letak situs tidak diterima.
- Berita `/berita/` dan `/berita/{slug}/`: isi berformat tampil di React dan HTML server. Isi artikel lama berbentuk teks tetap terbaca. Berita draf tetap tidak tampil.
- Demo Windows memuat ekstensi PHP `fileinfo` yang memang diperlukan API unggah. Tes CMS lama diperbaiki agar memilih kelompok `air` berdasarkan ID, bukan urutan data.

## Audit integrasi

Sebelum perubahan, checkout `develop` dan `main` lokal berada di `d2d6689`. Fetch menemukan `origin/main` lebih baru (`af0a073` dan `1fbc4a7`) dengan pembaruan Vite serta header/kompresi `.htaccess`. Keduanya sudah digabung ke branch kerja sebelum verifikasi akhir. Data CMS privat tetap server authoritative; tes hanya menulis ke demo localhost dan memulihkan data.

## Verifikasi lokal

- `npm run standards:check`: PASS, 418 file skill terkunci.
- `npm run build`: PASS, 37 halaman publik dibangun. Peringatan CSS `:target-current` sudah ada di aturan legal dan tidak berasal dari editor.
- `npm run php:lint`: PASS, 21 berkas PHP.
- `npm run seo:check`: PASS, 9 layanan ID/EN, 22 artikel, Operator noindex.
- `npm run test:cms`: PASS. Auth/CSRF, routing kontak, 40 kombinasi rute/viewport, axe, keyboard, dan reduced motion.
- `npm run test:operator-editor`: PASS. PIC dan status layanan, draf tidak tampil di API publik, kontak PIC tampil pada HTML layanan setelah diterbitkan, tempel HTML berbahaya disaring, tabel dan dua gambar terunggah, serta isi berita tampil di HTML server dan React. Data dan dua aset uji dipulihkan/dihapus setelah tes.
- Tes juga mengisi nama PIC internal dan memastikan nama tersebut tidak tersedia pada API publik.
- `npm audit --omit=dev --audit-level=high`: PASS, 0 kerentanan setelah DOMPurify dinaikkan ke 3.5.2. Dependensi Vite 8.4.5 dari pekerjaan produksi lain juga ikut dalam verifikasi.
- Rute yang diperiksa langsung: `/operator/`, `/berita/{slug}/`; tes CMS juga mencakup `/berita/`, `/layanan/`, detail layanan, kontak, kalkulator, dan rute lain dalam suite. Lebar 375/768/1024/1440 diuji untuk editor tanpa overflow; 375/1440 untuk berita berformat. Screenshot `test-results/operator-editor-375.png`, `operator-editor-1440.png`, `operator-news-375.png`, dan `operator-news-1440.png` ditinjau visual. Screenshot 768/1024 dihasilkan dan diperiksa oleh assertion overflow, belum ditinjau visual manual.
- Kontrol yang dicoba: pilih PIC, pilih status, simpan layanan, buat artikel, toolbar tabel, tempel teks berformat, unggah dua gambar, simpan dan buka berita. Pemeriksaan keyboard pada suite CMS utama lolos; navigasi keyboard seluruh tombol toolbar belum diuji satu per satu. Tidak ada exception JavaScript pada alur editor yang diuji.

## Anti Slop delivery review

- Hard Gate: PASS untuk area yang diubah. Tidak ada aset/nama/angka pelanggan fiktif, tautan kosong, atau overflow pada viewport uji. Toolbar memakai tombol berlabel; editor memiliki fokus terlihat, state mengunggah, dan pesan galat. HTML berita disaring di browser dan server. Kontras warna baru mengikuti palet operator yang sudah ada; rasio numerik khusus belum diukur.
- Purpose Gate: PASS. Teal maritim mempertahankan identitas GAEKS; cyan dipakai sebagai aksen tindakan. Panel editor putih dipakai sebagai simulasi permukaan baca artikel, sedangkan rail operator tetap gelap untuk orientasi.
- Liveliness: PASS. Arah operator pada `DESIGN.md`: ENERGY 1, RHYTHM 2, MOTION 1. Editor menjadi fokus layar; daftar pengaturan tetap ringkas dan tidak menambah animasi dekoratif.
- Craftsmanship: PASS pada alur teruji. Tombol toolbar dan unggah memiliki aksi nyata, status sukses/galat, dan tata letak mobile yang tidak meluap. Klaim performa, WCAG penuh, dan keberhasilan shipment tidak dibuat.

## Batas verifikasi

Belum ada uji konten dari semua aplikasi sumber clipboard atau browser Safari. CSS dari sumber luar dipertahankan untuk properti teks aman yang didukung, bukan seluruh CSS arbitrer. Integrasi ERP nyata tidak diuji.

## Bukti rilis awal

Commit fitur `a6b1764` sudah masuk `develop` dan `main`. CI staging [52585918057](https://github.com/gaeksgroup-hash/gaeks-freight/actions/runs/52585918057) dan CI produksi [52586401900](https://github.com/gaeksgroup-hash/gaeks-freight/actions/runs/52586401900) selesai `success`. Audit baca saja pada `gaeks.com` melihat bundle Operator baru dengan kontrol PIC, status tampil, dan unggah banyak gambar. `/operator/`, `/berita/`, `/layanan/`, dan `/kontak/telepon/` mengembalikan HTTP 200 pada 375 dan 1440 px tanpa overflow atau exception JavaScript. Header Operator `noindex, nofollow, noarchive`; staging juga tetap noindex. Screenshot `test-results/live-operator-375.png` dan `live-operator-1440.png` ditinjau visual. Audit ini tidak masuk ke akun operator produksi dan tidak mengubah konten produksi.
