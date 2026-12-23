# Teman Belajar (PKM-PM, koordinasi visuomotor anak ASD)

Tanpa build tool. Perlu Node.js 18 atau lebih baru, tanpa `npm install`.

```
npm start                              # komputer ini saja: http://127.0.0.1:3000
HOST=0.0.0.0 PIN=ganti-ini npm start   # HP/tablet di Wi-Fi yang sama
```
Di Windows PowerShell: `$env:HOST="0.0.0.0"; $env:PIN="ganti-ini"; npm start`

Saat diminta login, nama pengguna bebas, kata sandi = PIN. Riwayat tersimpan di `data/riwayat.json` (cadangkan berkas ini).
Koneksi memakai HTTP tanpa enkripsi, jadi gunakan hanya di Wi-Fi tepercaya dan jangan dibuka ke internet.
Lewat Wi-Fi (bukan localhost), peramban tidak bisa menahan layar tetap menyala; atur di pengaturan perangkat.
`index.html` tetap bisa dibuka langsung tanpa server.

## Alur (notulensi observasi 22 Okt 2026)
1. Pendamping mengisi **nama anak**, memilih **grade 4 sampai 1** dan **cara bermain**.
2. Tekan **Mulai**: layar **dikunci**, 3 game berjalan berurutan sesuai grade.
3. Hasil masuk Panel Pendamping untuk didiskusikan dengan wali murid.

Membuka menu pendamping saat terkunci: **tahan gembok 2 detik** (pojok kanan atas) atau **Ctrl+Shift+L**.
Catatan: pengunci ini bekerja di dalam peramban (layar penuh, Back dan menu salin dimatikan). Gestur sistem
HP/tablet tidak bisa diblokir peramban, jadi pakai juga *Pin layar* (Android) atau *Akses Terpandu* (iOS).

## Tiga game
Cocokkan Bentuk, Cocokkan Warna (bola ke wadah semerah/seputih/sehitam itu), Ikuti Pola (bola menelusuri jalur).

## Grade (ubah di `js/decision.js`)
| Grade | Bantuan | Tampilan |
|---|---|---|
| 4 | Satu tujuan, tangan penunjuk selalu tampil | hanya bola |
| 3 | Dua langkah berurutan, tangan muncul setelah gagal 2x | + orang |
| 2 | Tiga tujuan, penjelasan per game, tangan setelah gagal 2x | + lapangan |
| 1 | Satu penjelasan di awal, tangan setelah gagal 3x | + gawang |

Gagal maksimal **4 kali** per soal; setelah itu game membantu dan lanjut (dicatat sebagai "dibantu").

## Kontrol
Sentuh/mouse (seret, kursor besar), tombol besar, keyboard (panah + Enter/Spasi, atau 1 sampai 3), gamepad (D-pad/stik + tombol A).
Untuk Ikuti Pola pada kontrol non-seret: tahan tombol agar bola berjalan.

## Penilaian (Panel Pendamping)
Per game dicatat: benar pertama, ulang, dibantu, **salah pilih** (pemahaman) dan **meleset** (kendali gerak) secara terpisah, waktu rata-rata per soal, dan ketepatan (seberapa dekat bola jatuh ke tengah target, atau seberapa dekat dengan garis jalur; hanya terisi pada kontrol seret).
Layar **Perkembangan** menampilkan tabel dan grafik persen benar pertama per sesi (10 sesi terakhir) untuk bahan laporan PKM.
**Simpan catatan** menyimpan kondisi sebelum dan respons sesudah bermain pada sesi terakhir.
Ambang saran grade ada di `AMBANG` pada `js/decision.js` (sementara, sampai ada acuan dari Mas Aji).

## Desain sensorik
Palet hanya merah, putih, hitam. Gerakan lambat, objek sedikit. Suara hanya 4 (instruksi, benar, coba lagi, selesai), masing-masing singkat.

## Berkas
```
js/decision.js  manajemen decision: konfigurasi per grade, saran grade
js/games.js     alur game: 3 jenis game
js/app.js       setup, pengunci layar, kontrol keyboard/gamepad, alur sesi
js/panel.js     Panel Pendamping, riwayat, ringkasan
js/core.js, audio.js   utilitas, bunyi dan ucapan
arsip/          modul lama (komunikasi, emosi, kognitif, dll.), tidak dimuat lagi (satu-satunya salinan)
```
Riwayat sesi disimpan di server (`data/riwayat.json`) dan disalin ke `localStorage` perangkat.

## Batasan yang perlu ditulis di laporan
- Tugas seret di layar melatih koordinasi mata-tangan, bukan genggam/jepit; jangan diklaim sebagai latihan motorik halus penuh.
- Skor benar-pertama bisa naik karena anak hafal game; ukur juga dengan instrumen motorik terstandar atau skala sekolah (pra dan pasca).
- Grade diatur manual oleh pendamping; ambang saran grade masih sementara.
- Palet merah-putih-hitam berdasar saran pendamping, bukan bukti efek warna; Cocokkan Warna bukan untuk mengajarkan warna dasar.
- Belum ada uji ke anak, validasi ahli, atau tindak lanjut.
"# anakhebat" 
"# PeopleGo" 
