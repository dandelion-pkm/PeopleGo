/* MANAJEMEN DECISION: hanya di sini grade membedakan game (notulensi observasi 22 Okt 2026).
   decor     = tampilan: 0 hanya bola, 1 + orang, 2 + lapangan, 3 + gawang
   targets   = jumlah tujuan pilihan; steps = langkah berurutan per soal; rounds = jumlah soal
   cueAfter  = gagal berapa kali sebelum tangan penunjuk muncul (0 = selalu tampil)
   voice     = instruksi diucapkan tiap soal
   intro     = 'tiap' penjelasan per game, 'awal' sekali saja
   tolerance = toleransi menelusuri jalur; paths = jalur yang dipakai game Ikuti Pola */
const GRADES = {
  4: {
    label: 'Dibantu penuh',
    decor: 0,
    targets: 1,
    steps: 1,
    rounds: 3,
    cueAfter: 0,
    voice: true,
    intro: 'tiap',
    tolerance: 75,
    paths: [0],
  },
  3: {
    label: 'Sedikit mengerti perintah',
    decor: 1,
    targets: 2,
    steps: 2,
    rounds: 3,
    cueAfter: 2,
    voice: true,
    intro: 'tiap',
    tolerance: 65,
    paths: [0, 1],
  },
  2: {
    label: 'Menjalankan perintah sendiri',
    decor: 2,
    targets: 3,
    steps: 1,
    rounds: 4,
    cueAfter: 2,
    voice: true,
    intro: 'tiap',
    tolerance: 55,
    paths: [1, 2],
  },
  1: {
    label: 'Mandiri',
    decor: 3,
    targets: 3,
    steps: 1,
    rounds: 5,
    cueAfter: 3,
    voice: false,
    intro: 'awal',
    tolerance: 45,
    paths: [1, 2, 3],
  },
};

/* Ambang saran grade masih sementara, ganti setelah acuan dari Mas Aji ada.
   promote = porsi benar pertama untuk disarankan lebih mandiri
   assist  = porsi soal dibantu untuk disarankan lebih terbantu */
const THRESHOLDS = { promote: 0.8, assist: 0.4 };
const MAX_FAILS = 4; /* setelah gagal sebanyak ini, game membantu lalu lanjut */

function suggestGrade(results, grade) {
  let total = 0;
  let firstTry = 0;
  let helped = 0;
  for (const result of Object.values(results)) {
    total += result.t;
    firstTry += result.b;
    helped += result.h;
  }
  if (!total) return 'Belum ada data sesi.';

  let advice = 'Tetap di grade ini dulu.';
  if (helped === 0 && firstTry / total >= THRESHOLDS.promote && grade > 1) {
    advice = `Anak lancar tanpa dibantu. Pertimbangkan Grade ${grade - 1} (bantuan dikurangi).`;
  } else if (helped >= total * THRESHOLDS.assist && grade < 4) {
    advice = `Anak banyak dibantu. Pertimbangkan Grade ${grade + 1} (bantuan ditambah).`;
  }
  return `${advice} Ambang masih sementara (lihat THRESHOLDS di decision.js); putusan akhir di pendamping atau terapis.`;
}
