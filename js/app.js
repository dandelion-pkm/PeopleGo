/* ALUR: pendamping isi nama -> pilih grade -> layar dikunci -> 3 game berurutan -> hasil */
const CONTROL_MODES = [
  { id: 'seret', icon: '👆', label: 'Sentuh / mouse (seret)' },
  { id: 'ketuk', icon: '🔘', label: 'Tombol besar' },
  { id: 'keyboard', icon: '⌨️', label: 'Keyboard' },
  { id: 'gamepad', icon: '🎮', label: 'Gamepad' },
];
const GAMES = [
  {
    id: 'benda',
    name: 'Cocokkan Bentuk',
    icon: '▲●■',
    intro: 'Kita cocokkan bentuk. Pindahkan benda ke tempat yang sama.',
    run: () => matchGame('benda'),
  },
  {
    id: 'warna',
    name: 'Cocokkan Warna',
    icon: '●',
    intro: 'Kita cocokkan warna. Masukkan bola ke wadah yang warnanya sama.',
    run: () => matchGame('warna'),
  },
  {
    id: 'pola',
    name: 'Ikuti Pola',
    icon: '〰',
    intro: 'Kita ikuti jalur. Gerakkan bola mengikuti garis sampai ujung.',
    run: () => polaGame(),
  },
];

/* ---------- Pengunci layar ---------- */
const pushLockState = () => {
  try {
    history.pushState({ lk: 1 }, '', '#main');
  } catch (e) {
    /* tidak didukung pada file:// tertentu */
  }
};

function lockScreen() {
  if (session.locked) return;
  session.locked = true;
  document.body.classList.add('lk');
  pushLockState();
  try {
    document.documentElement.requestFullscreen?.().catch(() => {});
    navigator.wakeLock
      ?.request('screen')
      .then(lock => (session.wakeLock = lock))
      .catch(() => {});
  } catch (e) {
    /* layar penuh tidak didukung */
  }
}

function unlockScreen() {
  session.locked = false;
  document.body.classList.remove('lk');
  try {
    if (document.fullscreenElement) document.exitFullscreen();
    session.wakeLock?.release();
  } catch (e) {
    /* sudah terlepas */
  }
}

window.addEventListener('popstate', () => {
  if (session.locked) pushLockState();
});
window.addEventListener('beforeunload', event => {
  if (!session.locked) return;
  event.preventDefault();
  event.returnValue = '';
});
document.addEventListener('contextmenu', event => {
  if (session.locked) event.preventDefault();
});

/* ---------- Layar dan alur sesi ---------- */
function resetScreen() {
  if (stopGame) {
    stopGame();
    stopGame = null;
  }
  clearTimers();
  controls = {};
  stopSpeaking();
}

/* Pilihan tunggal pada sekelompok tombol */
function bindChoices(containerId, onChoose) {
  const buttons = [...$(containerId).querySelectorAll('button')];
  buttons.forEach(button => {
    button.onclick = () => {
      onChoose(button.dataset.v);
      buttons.forEach(other => other.setAttribute('aria-pressed', other === button));
    };
  });
}

function setupTemplate() {
  const grades = [4, 3, 2, 1]
    .map(
      g =>
        `<button data-v="${g}" aria-pressed="${g === session.grade}"><b>Grade ${g}</b><small>${GRADES[g].label}</small></button>`,
    )
    .join('');
  const modes = CONTROL_MODES.map(
    m =>
      `<button data-v="${m.id}" aria-pressed="${m.id === session.control}"><span aria-hidden="true">${m.icon}</span>${m.label}</button>`,
  ).join('');
  return `<h1>Teman Belajar</h1><p class="sub">Pendamping: isi nama, pilih grade, lalu tekan Mulai. Layar akan dikunci.</p>
    <label class="fld">Nama atau kode anak (pakai kode agar privasi terjaga)<input id="nm" maxlength="30" autocomplete="off" value="${escapeHtml(session.name)}"></label>
    <p class="sub"><b>Grade anak</b></p><div class="gr" id="gg">${grades}</div>
    <p class="sub"><b>Cara bermain</b></p><div class="gr" id="cc">${modes}</div>
    <p id="er" role="alert"></p><button class="pr" id="go">Mulai</button>`;
}

function showSetup() {
  unlockScreen();
  resetScreen();
  $('ttl').textContent = 'Teman Belajar';
  main.innerHTML = setupTemplate();
  bindChoices('gg', value => (session.grade = Number(value)));
  bindChoices('cc', value => (session.control = value));
  $('go').onclick = () => {
    const name = $('nm').value.trim();
    if (!name) {
      $('er').textContent = 'Isi nama atau kode anak dulu.';
      $('nm').focus();
      return;
    }
    session.name = name;
    startSession();
  };
}

function startSession() {
  session.gameIndex = 0;
  session.results = {};
  startAudio();
  lockScreen();
  showGame();
}

function nextGame() {
  session.gameIndex++;
  showGame();
}

function showGame() {
  resetScreen();
  const game = GAMES[session.gameIndex];
  if (!game) {
    finishSession();
    return;
  }
  $('ttl').textContent = game.name;
  if (GRADES[session.grade].intro !== 'tiap' && session.gameIndex > 0) {
    game.run();
    return;
  }

  const begin = () => {
    resetScreen();
    game.run();
  };
  main.innerHTML = `<div class="end"><div class="b5" aria-hidden="true">${game.icon}</div><h1>${game.name}</h1>
    <div class="ins" style="justify-content:center"><p style="text-align:center">${game.intro}</p></div>
    <button class="pr" id="mu">Mulai</button></div>`;
  $('mu').onclick = begin;
  controls.ok = begin;
  later(() => say(game.intro), 500);
  $('mu').focus({ preventScroll: true });
}

function saveSession() {
  const record = {
    t: new Date().toISOString(),
    n: session.name,
    g: session.grade,
    c: session.control,
    r: session.results,
  };
  writeHistory([...readHistory(), record]);
  enqueue({ sesi: record });
}

function finishSession() {
  resetScreen();
  $('ttl').textContent = 'Selesai';
  saveSession();
  playSound('finish');
  later(() => say(`Selesai! Hebat, ${session.name}!`), 900);
  main.innerHTML = `<div class="end"><div class="b5" style="color:var(--ac)" aria-hidden="true">★★★</div>
    <h1>Selesai! ${escapeHtml(session.name)} hebat!</h1>
    <div class="row"><button class="pr" id="ag">Main lagi</button><button id="sl">Selesai</button></div>
    <p class="sub">Pendamping: tekan Selesai untuk membuka layar dan melihat hasil di Panel Pendamping.</p></div>`;
  $('sl').onclick = showSetup;
  $('ag').onclick = startSession;
  controls.ok = startSession;
  $('ag').focus({ preventScroll: true });
}
