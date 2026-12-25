/* Stik modifikasi: hanya 4 tombol dan 1 analog. Nomor tombol dan sumbu bergantung pada
   rakitan, jadi dipetakan lewat layar uji dan disimpan di perangkat ini. */
const STICK_KEY = 'tb_stik';
const BUTTON_NAMES = ['kiri', 'atas', 'kanan', 'bawah'];
/* Bawaan untuk pemetaan standar: empat tombol muka dan analog kanan */
const DEFAULT_STICK = {
  buttons: { kiri: 2, atas: 3, kanan: 1, bawah: 0 },
  x: { axis: 2, sign: 1 },
  y: { axis: 3, sign: 1 },
};
const DEAD_ZONE = 0.25;

function readStickMap() {
  try {
    const map = JSON.parse(localStorage.getItem(STICK_KEY));
    if (map && BUTTON_NAMES.every(name => Number.isInteger(map.buttons?.[name])) && map.x && map.y) return map;
  } catch (e) {
    /* belum dipetakan atau penyimpanan dimatikan */
  }
  return null;
}
let savedStick = readStickMap(); /* cadangan di memori bila penyimpanan dimatikan */
const stickMap = () => savedStick || DEFAULT_STICK;

function saveStickMap(map) {
  savedStick = map;
  try {
    localStorage.setItem(STICK_KEY, JSON.stringify(map));
  } catch (e) {
    /* hanya berlaku sampai halaman ditutup */
  }
}

const firstPad = () => (navigator.getGamepads ? [...navigator.getGamepads()].find(Boolean) : null);
const axisValue = (pad, { axis, sign }) => {
  const value = (pad.axes[axis] || 0) * sign;
  return Math.abs(value) > DEAD_ZONE ? clamp(value, -1, 1) : 0;
};

/* ---------- Layar uji stik ---------- */
const TEST_STEPS = [
  { key: 'kiri', text: 'Tekan tombol KIRI' },
  { key: 'atas', text: 'Tekan tombol ATAS' },
  { key: 'kanan', text: 'Tekan tombol KANAN' },
  { key: 'bawah', text: 'Tekan tombol BAWAH' },
  { key: 'x', part: 'analog', text: 'Dorong analog ke KANAN, tahan sebentar' },
  { key: 'y', part: 'analog', text: 'Dorong analog ke BAWAH, tahan sebentar' },
];

function showStickTest() {
  if (session.locked) return;
  resetScreen();
  let step = 0;
  let map = { buttons: {} };
  let baseline = null; /* posisi diam sumbu; sebagian papan tidak diam di 0 */
  let ready = false; /* semua harus dilepas sebelum langkah berikutnya */

  main.innerHTML = `<header class="top"><span class="logo">${icon('logo')}</span>
      <div class="grow"><b>Uji tombol stik</b><small id="pad"></small></div>
      <button class="chip" id="tb0">Kembali</button></header>
    <div class="column"><h1 id="ts" aria-live="polite"></h1>
      ${stickPicture('stickview', 320)}
      <div class="card"><b>Tombol yang ditekan</b><div class="pads" id="pb0"></div></div>
      <div class="card"><b>Sumbu analog</b><div class="pads" id="pa"></div></div>
      <button class="cta alt" id="again">Ulangi dari awal</button></div>`;
  const view = document.querySelector('.stickview');

  const render = () => {
    const current = TEST_STEPS[step];
    $('ts').textContent = current
      ? `Langkah ${step + 1} dari ${TEST_STEPS.length}: ${current.text}`
      : 'Stik sudah dipetakan dan disimpan';
    view.querySelectorAll('[data-part]').forEach(part => {
      const active = current && part.dataset.part === (current.part || current.key);
      part.style.stroke = active ? 'var(--surface)' : 'none';
      part.setAttribute('stroke-width', active ? 3 : 0);
    });
  };
  const restart = () => {
    step = 0;
    map = { buttons: {} };
    ready = false;
    baseline = null;
    render();
  };

  const advance = () => {
    step++;
    ready = false;
    if (step === TEST_STEPS.length) saveStickMap(map);
    render();
  };

  const poll = () => {
    const pad = firstPad();
    $('pad').textContent = pad ? 'Stik terhubung' : 'Sambungkan stik, lalu tekan salah satu tombol';
    if (pad) {
      baseline ||= [...pad.axes];
      const pressed = pad.buttons.map((b, i) => (b.pressed ? i : -1)).filter(i => i >= 0);
      const deltas = pad.axes.map((value, i) => value - (baseline[i] || 0));
      $('pb0').innerHTML = pad.buttons
        .map((b, i) => `<span class="${b.pressed ? 'on' : ''}">${i}</span>`)
        .join('');
      $('pa').innerHTML = pad.axes
        .map((v, i) => `<span class="${Math.abs(deltas[i]) > DEAD_ZONE ? 'on' : ''}">${i}: ${v.toFixed(1)}</span>`)
        .join('');

      const resting = !pressed.length && deltas.every(d => Math.abs(d) < DEAD_ZONE);
      if (!ready) ready = resting;
      else if (step < TEST_STEPS.length) {
        const { key } = TEST_STEPS[step];
        if (BUTTON_NAMES.includes(key)) {
          const free = pressed.find(i => !Object.values(map.buttons).includes(i));
          if (free !== undefined) {
            map.buttons[key] = free;
            advance();
          }
        } else {
          const sizes = deltas.map((d, i) => (key === 'y' && i === map.x.axis ? 0 : Math.abs(d)));
          const axis = sizes.indexOf(Math.max(...sizes));
          if (sizes[axis] > 0.6) {
            map[key] = { axis, sign: Math.sign(deltas[axis]) };
            advance();
          }
        }
      }
    }
    later(poll, 60);
  };

  $('tb0').onclick = showSetup;
  $('again').onclick = restart;
  render();
  poll();
}
