/* MANAJEMEN DECISION: hanya di sini grade membedakan game (notulensi observasi 22 Okt 2026).
   dc  = dekorasi tampilan: 0 hanya bola, 1 + orang, 2 + lapangan, 3 + gawang
   tg  = jumlah tujuan pilihan; steps = langkah berurutan per soal; rounds = jumlah soal
   cue = gagal berapa kali sebelum tangan penunjuk muncul (0 = selalu tampil)
   v   = ucapan instruksi tiap soal; intro 'tiap' = penjelasan per game, 'awal' = sekali saja
   tol = toleransi menelusuri jalur; pt = daftar jalur game Ikuti Pola */
const GR={
 4:{d:'Dibantu penuh',dc:0,tg:1,steps:1,rounds:3,cue:0,v:1,intro:'tiap',tol:75,pt:[0]},
 3:{d:'Sedikit mengerti perintah',dc:1,tg:2,steps:2,rounds:3,cue:2,v:1,intro:'tiap',tol:65,pt:[0,1]},
 2:{d:'Menjalankan perintah sendiri',dc:2,tg:3,steps:1,rounds:4,cue:2,v:1,intro:'tiap',tol:55,pt:[1,2]},
 1:{d:'Mandiri',dc:3,tg:3,steps:1,rounds:5,cue:3,v:0,intro:'awal',tol:45,pt:[1,2,3]}};
/* AMBANG SARAN GRADE: ganti angka ini begitu acuan resmi dari Mas Aji turun. naik = batas benar-pertama untuk disarankan ke grade lebih mandiri; turun = batas porsi soal dibantu untuk disarankan ke grade lebih terbantu. */
const AMBANG={naik:.8,turun:.4};
const MAXGAGAL=4; /* anak boleh gagal maksimal 4 kali, lalu dibantu */
/* Saran grade untuk didiskusikan dengan wali murid. Ambang sementara, belum dari acuan Mas Aji. */
function saran(){let t=0,b=0,h=0;for(const k in SS.res){const s=SS.res[k];t+=s.t;b+=s.b;h+=s.h}
  if(!t)return'Belum ada data sesi.';const g=SS.gr;
  return(h==0&&b/t>=AMBANG.naik&&g>1?`Anak lancar tanpa dibantu. Pertimbangkan Grade ${g-1} (bantuan dikurangi).`:h>=t*AMBANG.turun&&g<4?`Anak banyak dibantu. Pertimbangkan Grade ${g+1} (bantuan ditambah).`:'Tetap di grade ini dulu.')+' Ambang masih sementara (lihat AMBANG di decision.js); putusan akhir di pendamping atau terapis.'}
