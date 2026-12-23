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
};
const sound = { volume: 0.6, muted: false, speech: true };

/* Penangan kontrol milik layar yang sedang tampil: move, ok, pick, hold, cursor */
let controls = {};
let stopGame = null;

/* Pewaktu dilacak agar bisa dibatalkan saat pindah layar (tidak ada suara "nyasar") */
const timers = new Set();
const later = (fn, ms) => {
  const id = setTimeout(() => {
    timers.delete(id);
    fn();
  }, ms);
  timers.add(id);
  return id;
};
const clearTimers = () => {
  timers.forEach(clearTimeout);
  timers.clear();
};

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
