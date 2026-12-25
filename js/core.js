/* Utilitas bersama dan status sesi */
const $ = id => document.getElementById(id);
const main = $('main');

const session = {
  name: '',
  grade: 4,
  control: 'seret',
  gameIndex: 0,
  results: {},
  locked: false,
  wakeLock: null,
  running: false /* sesi sedang berjalan (belum selesai atau dihentikan) */,
  paused: false /* dijeda pendamping lewat menu */,
  notes: { k1: '', k2: '' } /* catatan yang ditulis sebelum sesi tersimpan */,
};
const sound = { volume: 0.6, muted: false, speech: true };

/* Penangan kontrol milik layar yang sedang tampil: move, ok, pick, hold, stick, button */
let controls = {};
let stopGame = null;

/* Pewaktu dilacak agar bisa dibatalkan saat pindah layar (tidak ada suara "nyasar")
   dan dibekukan saat jeda atau saat menu pendamping terbuka. */
const timers = new Set();
let frozenAt = 0;
let frozenTotal = 0;

const frozen = () => frozenAt > 0;
/* Jam permainan: tidak berjalan selama beku, jadi waktu jeda tidak masuk hasil */
const clock = () => (frozenAt || Date.now()) - frozenTotal;

const arm = timer => {
  timer.start = Date.now();
  timer.id = setTimeout(() => {
    timers.delete(timer);
    timer.fn();
  }, timer.left);
};
const later = (fn, ms) => {
  const timer = { fn, left: ms };
  timers.add(timer);
  if (!frozen()) arm(timer);
  return timer;
};
const cancel = timer => {
  if (!timer) return;
  clearTimeout(timer.id);
  timers.delete(timer);
};
const clearTimers = () => timers.forEach(cancel);

function setFrozen(on) {
  if (on === frozen()) return;
  if (on) {
    frozenAt = Date.now();
    timers.forEach(timer => {
      clearTimeout(timer.id);
      timer.left = Math.max(0, timer.left - (frozenAt - timer.start));
    });
  } else {
    frozenTotal += Date.now() - frozenAt;
    frozenAt = 0;
    timers.forEach(arm);
  }
}

/* Acak Fisher-Yates, menghasilkan salinan baru */
const shuffle = list => {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
};

const escapeHtml = text =>
  String(text).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
