/* Bagian yang dipakai semua game */
const MAX_ANSWER_MS = 60000;
const PRAISE_MS = 1800;

/* Nama field hasil dipakai di riwayat: b benar pertama, u ulang, h dibantu, t total soal,
   w total waktu, ds/dc jumlah dan banyaknya ukuran ketepatan, ks salah pilih, km meleset */
const newResult = () => ({ b: 0, u: 0, h: 0, t: 0, w: 0, ds: 0, dc: 0, ks: 0, km: 0 });
const elapsedSince = start => Math.min(MAX_ANSWER_MS, clock() - start);
const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

function createSvg(parent, tag, attributes = {}, text) {
  const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [name, value] of Object.entries(attributes)) {
    /* token warna hanya bekerja lewat style, bukan atribut SVG */
    if (String(value).startsWith('var(')) node.style.setProperty(name, value);
    else node.setAttribute(name, value);
  }
  if (text) node.textContent = text;
  parent.append(node);
  return node;
}

const svgPoint = (svg, event) => {
  const point = svg.createSVGPoint();
  point.x = event.clientX;
  point.y = event.clientY;
  return point.matrixTransform(svg.getScreenCTM().inverse());
};

/* Seret dengan sentuh atau mouse. Satu jari saja; sentuhan lain diabaikan. */
function bindDrag(element, handlers) {
  let id = null;
  element.onpointerdown = event => {
    if (id !== null || frozen() || !handlers.down(event)) return;
    id = event.pointerId;
    element.setPointerCapture(id);
  };
  element.onpointermove = event => {
    if (event.pointerId === id && !frozen()) handlers.move(event);
  };
  element.onpointerup = element.onpointercancel = event => {
    if (event.pointerId !== id) return;
    id = null;
    if (!frozen()) handlers.up(event);
  };
}

/* ---------- Kerangka layar permainan ---------- */
function gameBar(title) {
  const steps = GAMES.map((game, i) => {
    const done = i < session.gameIndex;
    const now = i === session.gameIndex;
    return `<li${now ? ' aria-current="step"' : ''}>${done ? icon('check') + '<span class="sr">Selesai:</span>' : ''}${game.short}</li>`;
  }).join('');
  return `<header class="gtop"><span class="logo">${icon('logo')}</span><h1 class="grow">${title}</h1>
    <ol class="steps" aria-label="Tahap permainan">${session.running ? steps : ''}</ol>
    <button class="ib" id="sp" aria-label="Dengarkan instruksi">${icon(sound.muted ? 'mute' : 'sound')}</button>
    <button class="ib" id="kunci" aria-label="Tahan 2 detik untuk membuka menu pendamping">${icon('lock')}<i></i></button></header>`;
}

/* Isi layar permainan: bilah atas, kartu arena, bilah bawah */
function gameScreen(title, arena, spoken, progress = '') {
  document.body.classList.add('game');
  main.innerHTML = `${gameBar(title)}
    <div class="play"><div class="arena" id="ar">${arena}</div></div>
    <footer class="foot"><span id="fl"></span><span id="fr">${progress}</span></footer>`;
  $('fl').textContent = `Kode ${session.name}, Grade ${session.grade}`;
  $('sp').onclick = () => say(spoken());
  bindUnlockButton($('kunci'));
  showPauseVeil();
}

function showPauseVeil() {
  document.querySelector('.veil')?.remove();
  if (!session.paused || !$('ar')) return;
  $('ar').insertAdjacentHTML(
    'beforeend',
    '<div class="veil" role="status"><p class="ins">Istirahat dulu</p></div>',
  );
}

function buildArena(title, progress) {
  gameScreen(
    title,
    '<h2 class="ins" id="ip" aria-live="polite"></h2><div class="stage" id="stage"></div><div class="keys" id="kb"></div>',
    () => $('ip').textContent,
    progress,
  );
}

/* Kalimat di atas arena juga dipakai untuk pujian dan ajakan */
const showMessage = message => ($('ip').textContent = message);

function praise() {
  const message = 'Benar! Hebat!';
  showMessage(message);
  playSound('correct');
  later(() => say(message), 500);
}

function startQuestion(instruction, speak) {
  showMessage(instruction);
  playSound('instruction');
  if (speak) later(() => say(instruction), 600);
}

/* Ukuran panggung mengikuti bentuk layar; viewBox dipilih sesuai orientasi */
const isPortrait = () => {
  const stage = $('stage');
  return stage.clientWidth < 600 || stage.clientWidth < stage.clientHeight * 1.15;
};

/* Gambar ulang hanya bila orientasi berubah (ukuran lain sudah diskalakan SVG) */
function watchOrientation(redraw) {
  let portrait = isPortrait();
  const observer = new ResizeObserver(() => {
    if (!$('stage') || isPortrait() === portrait) return;
    portrait = isPortrait();
    redraw();
  });
  observer.observe($('stage'));
  return () => observer.disconnect();
}

/* Tangan penunjuk, ujung jari berada di (x, y) */
function drawHand(parent, x, y) {
  const outer = createSvg(parent, 'g', { transform: `translate(${x} ${y})`, 'pointer-events': 'none' });
  const inner = createSvg(outer, 'g', { class: 'handmove' });
  const hand = createSvg(inner, 'g', { transform: 'rotate(-20) scale(3.8) translate(-11 -3)' });
  hand.innerHTML = `<path d="${ICON_PATHS.hand.match(/d="([^"]+)"/)[1]}" style="fill:var(--surface);stroke:var(--ink)" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>`;
  return outer;
}

/* Jalur titik-titik dari objek ke tujuan */
const guideDots = (parent, d) =>
  createSvg(parent, 'path', {
    d,
    fill: 'none',
    stroke: 'var(--guide)',
    'stroke-width': 6,
    'stroke-dasharray': '2 18',
    'stroke-linecap': 'round',
    'pointer-events': 'none',
  });

/* Garis putus-putus di sekeliling tujuan */
const guideBox = (parent, x, y, width, height) =>
  createSvg(parent, 'rect', {
    x,
    y,
    width,
    height,
    rx: 18,
    fill: 'none',
    stroke: 'var(--hint)',
    'stroke-width': 6,
    'stroke-dasharray': '18 10',
    'pointer-events': 'none',
  });
