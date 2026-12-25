/* ALUR: pendamping isi kode anak -> pilih grade -> layar dikunci -> 3 game berurutan -> hasil */
const CONTROL_MODES = [
  { id: 'seret', icon: 'hand', label: 'Sentuh layar' },
  { id: 'gamepad', icon: 'stick', label: 'Stik modifikasi' },
  { id: 'ketuk', icon: 'button', label: 'Tombol besar' },
  { id: 'keyboard', icon: 'keyboard', label: 'Papan ketik' },
];
const GAMES = [
  {
    id: 'benda',
    name: 'Cocokkan Bentuk',
    short: 'Bentuk',
    intro: 'Kita cocokkan bentuk. Pindahkan benda ke tempat yang sama.',
    art: '<circle cx="45" cy="50" r="36"/><rect x="104" y="14" width="72" height="72" rx="8"/><path d="M239 12l40 74h-80z"/>',
    run: () => matchGame('benda'),
  },
  {
    id: 'warna',
    name: 'Cocokkan Warna',
    short: 'Warna',
    intro: 'Kita cocokkan warna. Masukkan bola ke wadah yang warnanya sama.',
    art: '<circle cx="55" cy="50" r="36" style="fill:var(--red)"/><circle cx="140" cy="50" r="36" style="fill:var(--white)"/><circle cx="225" cy="50" r="36" style="fill:var(--ink)"/>',
    run: () => matchGame('warna'),
  },
  {
    id: 'pola',
    name: 'Ikuti Pola',
    short: 'Pola',
    intro: 'Kita ikuti jalur. Gerakkan bola mengikuti garis sampai ujung.',
    art: '<path d="M30 60C80 0 110 0 140 50S210 100 250 40" fill="none" style="stroke:var(--bar)" stroke-width="14" stroke-linecap="round"/><circle cx="30" cy="60" r="18" style="fill:var(--red)"/>',
    run: () => polaGame(),
  },
];
const gameArt = game =>
  `<svg viewBox="0 0 280 100" fill="none" style="stroke:var(--ink)" stroke-width="5" stroke-linejoin="round" aria-hidden="true">${game.art}</svg>`;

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
      g => `<button class="grade" data-v="${g}" aria-pressed="${g === session.grade}"><i>${g}</i>
        <span class="grow"><b>Grade ${g}</b><small>${GRADES[g].label}</small></span>${icon('check', 'tick')}</button>`,
    )
    .join('');
  const modes = CONTROL_MODES.map(
    m => `<button class="ctl" data-v="${m.id}" aria-pressed="${m.id === session.control}">
      ${icon(m.icon)}<span class="grow">${m.label}</span>${icon('check', 'tick')}</button>`,
  ).join('');
  return `<header class="top"><span class="logo">${icon('logo')}</span>
      <div class="grow"><b>Teman Belajar</b><small>SLB Muhammadiyah Licin</small></div>
      <button class="chip" id="pend">Pendamping</button></header>
    <div class="column setup"><h1>Siapkan sesi latihan</h1><div>
      <label class="lbl" for="nm">Kode anak</label>
      <div class="field"><input id="nm" maxlength="30" autocomplete="off" autocapitalize="characters" placeholder="Contoh: A-01" value="${escapeHtml(session.name)}"><small id="sk"></small></div>
      <p class="err" id="er" role="alert"></p>
      <span class="lbl">Tingkat bantuan</span><div id="gg">${grades}</div></div><div>
      <span class="lbl">Cara bermain</span><div class="grid" id="cc">${modes}</div>
      <div class="note">${stickPicture('', 92)}<div class="grow">
        <small>4 tombol biru untuk memilih, analog kanan untuk menggerakkan bola.</small>
        <button class="link" id="ut">Uji tombol stik</button></div></div>
      <button class="cta" id="go">${icon('lock')}Mulai dan kunci layar</button></div></div>`;
}

/* Nomor sesi untuk kode yang sedang diketik */
function updateSessionNumber() {
  const code = $('nm')?.value.trim();
  if ($('sk')) $('sk').textContent = code ? sessionLabel(historyOf(code).length + 1) : '';
}

function showSetup() {
  unlockScreen();
  resetScreen();
  session.running = false;
  session.paused = false;
  setFrozen(false);
  document.body.classList.remove('game', 'jeda');
  main.innerHTML = setupTemplate();
  bindChoices('gg', value => (session.grade = Number(value)));
  bindChoices('cc', value => (session.control = value));
  updateSessionNumber();
  $('nm').oninput = () => {
    session.name = $('nm').value.trim();
    session.results = {};
    session.notes = { k1: '', k2: '' };
    $('er').textContent = '';
    updateSessionNumber();
  };
  $('pend').onclick = () => openPanel();
  $('ut').onclick = () => showStickTest();
  $('go').onclick = () => {
    const name = $('nm').value.trim();
    if (!name) {
      $('er').textContent = 'Isi kode anak dulu.';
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
  session.running = true;
  session.paused = false;
  notesOwner = ''; /* kotak catatan dimuat ulang untuk sesi baru */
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
  if (GRADES[session.grade].intro !== 'tiap' && session.gameIndex > 0) {
    game.run();
    return;
  }

  const begin = () => {
    if (frozen()) return;
    resetScreen();
    game.run();
  };
  gameScreen(
    game.name,
    `<div class="center">${gameArt(game)}<p class="ins">${game.intro}</p><button class="cta" id="mu">Mulai</button></div>`,
    () => game.intro,
  );
  $('mu').onclick = begin;
  controls.ok = begin;
  later(() => say(game.intro), 500);
  $('mu').focus({ preventScroll: true });
}

function saveSession(stopped = false) {
  const record = {
    t: new Date().toISOString(),
    n: session.name,
    g: session.grade,
    c: session.control,
    r: session.results,
    k1: session.notes.k1,
    k2: session.notes.k2,
    ...(stopped && { stop: true }),
  };
  writeHistory([...readHistory(), record]);
  enqueue({ sesi: record });
  session.notes = { k1: '', k2: '' };
}

/* Dipanggil dari menu pendamping saat anak tidak nyaman */
function stopSession() {
  if (!session.running) return;
  saveSession(true);
  showSetup();
}

function finishSession() {
  resetScreen();
  session.running = false;
  saveSession();
  playSound('finish');
  later(() => say('Selesai! Hebat!'), 900);
  gameScreen(
    'Selesai',
    `<div class="center"><p class="ins">Selesai! Hebat!</p>
      <div class="row"><button class="cta" id="ag">Main lagi</button><button class="cta alt" id="sl">Selesai</button></div>
      <small>Pendamping: tekan Selesai untuk membuka layar dan melihat hasil.</small></div>`,
    () => 'Selesai! Hebat!',
  );
  $('sl').onclick = showSetup;
  $('ag').onclick = startSession;
  controls.ok = startSession;
  $('ag').focus({ preventScroll: true });
}
