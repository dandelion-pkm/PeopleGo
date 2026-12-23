/* Bagian yang dipakai semua game */
const MAX_ANSWER_MS = 60000;
const HAND = '👉';

/* Nama field hasil dipakai di riwayat: b benar pertama, u ulang, h dibantu, t total soal,
   w total waktu, ds/dc jumlah dan banyaknya ukuran ketepatan, ks salah pilih, km meleset */
const newResult = () => ({ b: 0, u: 0, h: 0, t: 0, w: 0, ds: 0, dc: 0, ks: 0, km: 0 });
const elapsedSince = start => Math.min(MAX_ANSWER_MS, Date.now() - start);
const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const clamp = (value, min, max) => Math.min(Math.max(value, min), max);
const isDragControl = () => session.control === 'seret' || session.control === 'gamepad';

/* Sentuh/mouse memakai pointer event, gamepad memakai kursor buatan */
function bindDrag(element, handlers) {
  if (session.control === 'gamepad') {
    controls.cursor = handlers;
    return;
  }
  element.onpointerdown = event => {
    if (handlers.down(event)) element.setPointerCapture(event.pointerId);
  };
  element.onpointermove = handlers.move;
  element.onpointerup = handlers.up;
  element.onpointercancel = handlers.up;
}

function showFeedback(message, star = '') {
  $('sm').textContent = message;
  $('sx').textContent = star;
}

function praise() {
  const message = 'Benar! Hebat!';
  showFeedback(message, '★');
  playSound('correct');
  later(() => say(message), 500);
}

function encourage() {
  showFeedback('Coba lagi');
  playSound('retry');
  say('Coba lagi');
}

/* Titik kemajuan di bawah area bermain */
function showProgress(done, total) {
  $('dt').innerHTML = Array.from({ length: total }, (_, i) => `<i class="${i < done ? 'on' : ''}"></i>`).join(
    '',
  );
}

function startQuestion(instruction, speak) {
  $('ip').textContent = instruction;
  showFeedback('');
  playSound('instruction');
  if (speak) later(() => say(instruction), 600);
}

function buildArena() {
  main.innerHTML = `<div class="ins"><p id="ip"></p><button id="sp" aria-label="Dengarkan instruksi">🔈</button></div>
    <div class="fb"><span id="sm" aria-live="polite"></span><span id="sx"></span></div>
    <div id="ar"></div><div class="row" id="kb"></div><div class="dt" id="dt"></div>`;
  $('sp').onclick = () => say($('ip').textContent);
}

/* Latar sesuai grade: 1 orang, 2 lapangan, 3 gawang */
function decoration(level) {
  const field = `<g fill="none" stroke="#111" stroke-width="2" stroke-opacity=".3">
    <rect x="1%" y="2%" width="98%" height="96%" rx="12"/><line x1="50%" y1="2%" x2="50%" y2="98%"/><circle cx="50%" cy="50%" r="14%"/></g>`;
  const person = `<svg x="2%" y="55%" width="64" height="100" viewBox="0 0 64 100">
    <circle cx="32" cy="14" r="12" fill="#fff" stroke="#111" stroke-width="4"/>
    <rect x="14" y="30" width="36" height="38" rx="10" fill="#D32F2F" stroke="#111" stroke-width="4"/>
    <path d="M22 70V96M42 70V96" stroke="#111" stroke-width="6" stroke-linecap="round"/></svg>`;
  const goal = `<svg x="87%" y="10%" width="12%" height="80%" viewBox="0 0 60 200" preserveAspectRatio="none">
    <path d="M6 6H54V194H6Z" fill="none" stroke="#111" stroke-width="6"/>
    <path d="M6 50H54M6 100H54M6 150H54M30 6V194" stroke="#111" stroke-width="1.5" stroke-opacity=".4"/></svg>`;
  const parts = [level >= 2 && field, level >= 1 && person, level >= 3 && goal].filter(Boolean);
  return `<svg class="dc" aria-hidden="true">${parts.join('')}</svg>`;
}
