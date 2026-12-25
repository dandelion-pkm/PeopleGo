# Teman Belajar (PKM-PM, koordinasi mata-tangan anak autisme)

SLB Muhammadiyah Licin. HTML, CSS, JavaScript, dan Node.js tanpa framework, build tool, atau paket tambahan.
Bisa dipakai tanpa internet.

## Menjalankan
`index.html` bisa dibuka langsung (riwayat tersimpan di peramban itu saja). Untuk menyimpan ke komputer,
pakai server (Node.js 18 atau lebih baru, tanpa `npm install`):

```
npm start                              # komputer ini saja: http://127.0.0.1:3000
HOST=0.0.0.0 PIN=ganti-ini npm start   # HP/tablet di Wi-Fi yang sama
```
Di Windows PowerShell: `$env:HOST="0.0.0.0"; $env:PIN="ganti-ini"; npm start`

Saat diminta login, nama pengguna bebas, kata sandi = PIN. Riwayat tersimpan di `data/riwayat.json` (cadangkan berkas ini).
Koneksi memakai HTTP tanpa enkripsi, jadi gunakan hanya di Wi-Fi tepercaya dan jangan dibuka ke internet.
Lewat Wi-Fi (bukan localhost), peramban tidak bisa menahan layar tetap menyala; atur di pengaturan perangkat.
Setelah memperbarui aplikasi, **matikan lalu jalankan ulang server**. Server lama membuang tanda "tidak selesai".

## Alur sesi
1. Pendamping mengisi **kode anak** (contoh A-01, jangan nama), memilih **tingkat bantuan** dan **cara bermain**.
   Nomor sesi anak tampil di samping kode (target 12 sesi).
2. **Mulai dan kunci layar**: 3 game berjalan berurutan (Cocokkan Bentuk, Cocokkan Warna, Ikuti Pola).
3. Hasil masuk Panel Pendamping.

### Menu pendamping saat terkunci
**Tahan gembok 2 detik** atau tekan **Ctrl+Shift+L**. Selama menu terbuka, permainan berhenti sementara.
- **Jeda**: layar "Istirahat dulu". Buka menu lagi lalu tekan **Lanjutkan**. Waktu jeda tidak dihitung.
- **Hentikan sesi**: untuk anak yang tidak nyaman. Sesi tetap tersimpan, ditandai **tidak selesai**, dan ikut dihitung dalam nomor sesi.

Pengunci bekerja di dalam peramban (layar penuh, Back dan menu salin dimatikan). Gestur sistem HP/tablet
tidak bisa diblokir, jadi pakai juga *Pin layar* (Android) atau *Akses Terpandu* (iOS).

## Tingkat bantuan (ubah di `js/decision.js`)
| Grade | Arti | Soal Bentuk dan Warna | Jalur Pola | Petunjuk |
|---|---|---|---|---|
| 4 | Dipandu fisik penuh | 3 soal, 1 tujuan | 1 | selalu tampil |
| 3 | Bantuan fisik sebagian | 6 soal (3 ronde x 2 langkah), 2 tujuan | 2 | setelah 2 kali salah |
| 2 | Isyarat verbal atau tunjuk berulang | 4 soal, 3 tujuan | 2 | setelah 2 kali salah |
| 1 | Mandiri setelah satu instruksi | 5 soal, 3 tujuan | 3 | setelah 2 kali salah |

Petunjuk: tangan penunjuk, jalur titik-titik, dan garis putus-putus di tujuan. Tidak ada tanda, suara, atau kata gagal.
Setelah 4 kali salah pada satu soal, game membantu lalu lanjut (dicatat "dibantu").

## Cara bermain
- **Sentuh layar**: seret bola atau benda. Mouse juga bisa.
- **Tombol besar**: ketuk tombol pilihan. Di Ikuti Pola, tahan tombol.
- **Papan ketik**: panah memindah pilihan, Enter/Spasi memilih, atau tekan 1 sampai 3. Di Ikuti Pola, tahan Enter, Spasi, atau panah kanan.
- **Stik modifikasi**: analog menggerakkan bola. Tombol kiri/kanan memindah pilihan, atas/bawah memilih.
  Setelah bola digeser dengan analog, tombol mana pun meletakkannya. Di Ikuti Pola cukup analog.
  Tombol dan sumbu lain diabaikan.

### Uji tombol stik (wajib sekali untuk tiap perangkat)
Nomor tombol dan sumbu bergantung pada rakitan. Tekan **Uji tombol stik** di layar pengaturan, lalu ikuti
6 langkah. Hasilnya disimpan di peramban perangkat itu. Ulangi bila ganti stik yang rakitannya berbeda,
ganti peramban, atau data peramban dihapus.

## Panel Pendamping
Ringkasan sesi terakhir (benar pertama, tingkat bantuan, waktu bermain), grafik sampai 12 sesi, tabel per game,
salah pilih (pemahaman) dan meleset (kendali gerak), catatan sebelum dan sesudah, **Salin ringkasan**.
Bagian **Lainnya**: data rinci, saran grade, riwayat, suara, uji stik, hapus riwayat anak.
Ambang saran grade ada di `THRESHOLDS` pada `js/decision.js` (masih sementara).
Untuk melihat anak lain, isi kodenya di layar pengaturan lalu tekan **Pendamping**.

## Data
Tiap sesi: `t` waktu, `n` kode anak, `g` grade, `c` cara bermain, `r` hasil per game, `k1`/`k2` catatan,
dan `stop: true` bila dihentikan. Data lama tetap terbaca; nama lama tampil apa adanya sebagai kode.
Peramban menyimpan maksimal 200 sesi terakhir.

## Berkas
```
server.js            server Node.js dan API riwayat
css/tokens.css       warna dan jarak
css/font.css         Atkinson Hyperlegible (ditanam, lisensi di font-LICENSE.txt)
js/core.js           status sesi, pewaktu yang bisa dijeda
js/icons.js          ikon SVG dan gambar stik
js/audio.js          bunyi dan ucapan
js/decision.js       konfigurasi per grade, saran grade
js/storage.js        riwayat di localStorage dan sinkronisasi ke server
js/game-common.js    bagian yang dipakai semua game
js/game-match.js     Cocokkan Bentuk dan Cocokkan Warna
js/game-path.js      Ikuti Pola
js/app.js            pengaturan sesi, pengunci layar, alur sesi
js/stick.js          pemetaan dan layar uji stik
js/controls.js       gembok, keyboard, stik
js/panel.js          Panel Pendamping
js/main.js           titik mulai
arsip/               modul lama, tidak dimuat
```
Script memakai variabel global bersama, jadi urutan `<script>` di `index.html` jangan diubah sembarangan.

## Batasan yang perlu ditulis di laporan
- Seret di layar melatih ketepatan menunjuk, bukan genggaman; jangan diklaim sebagai latihan motorik halus penuh.
- Skor benar-pertama bisa naik karena anak hafal game; ukur juga dengan tugas di luar permainan (pra, pasca, tindak lanjut).
- Game bukan instrumen data awal 10 percobaan per tugas, dan tidak ada tugas memindahkan benda nyata.
- Grade diatur manual oleh pendamping; "dipandu fisik" dilakukan pendamping, bukan aplikasi.
- Suara ucapan memakai suara Indonesia bawaan perangkat; tanpa internet, pastikan suara itu terpasang.
- Belum diuji dengan stik fisik, TV sekolah, anak, atau ahli.
