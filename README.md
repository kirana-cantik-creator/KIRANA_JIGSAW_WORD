# Kirana Jigsaw World
© KIRANA CANTIK

## Menjalankan
`python3 -m http.server 8000`, lalu buka http://localhost:8000

## GitHub Pages
1. Buat repository, unggah isi folder ini (index.html di root).
2. Settings > Pages > Deploy from a branch > main / root.
3. Buka alamatnya di Chrome Android > menu > Instal aplikasi.

## APK
Cara termudah: masukkan alamat GitHub Pages ke https://www.pwabuilder.com lalu buat paket Android.
Cara Capacitor: salin file web ke `www/`, lalu `npm i @capacitor/core @capacitor/cli @capacitor/android`,
`npx cap init`, `npx cap add android`, `npx cap open android`, Build APK.

## Mengembangkan
Gambar ada di gallery.js. Saat mengubah file, naikkan versi `V` di service-worker.js.

## Belum tersedia
Journey Mode, misi harian dan mingguan, tema terbuka, bahasa Inggris, pilihan warna tema,
paket gambar online, sinkronisasi, leaderboard, onboarding, tray terpisah,
15 kategori lain (sekarang 5 kategori, 15 gambar).
