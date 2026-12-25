/* Masukan dari gembok, keyboard, dan stik. Diteruskan ke `controls` milik layar aktif. */

/* ---------- Gembok: tahan untuk membuka menu pendamping ---------- */
const UNLOCK_HOLD_MS = 1800;
let unlockTimer;

function bindUnlockButton(button) {
  const cancelUnlock = () => {
    clearTimeout(unlockTimer);
    button.classList.remove('hd');
  };
  cancelUnlock();
  button.onpointerdown = event => {
    event.preventDefault();
    button.classList.add('hd');
    unlockTimer = setTimeout(() => {
      cancelUnlock();
      openPanel();
    }, UNLOCK_HOLD_MS);
  };
  button.onpointerup = button.onpointerleave = button.onpointercancel = cancelUnlock;
}

/* ---------- Keyboard ---------- */
const CONFIRM_KEYS = ['Enter', ' '];
const HOLD_KEYS = ['Enter', ' ', 'ArrowRight'];
const KEY_DIRECTION = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };

document.addEventListener('keydown', event => {
  const { key } = event;
  if (event.ctrlKey && event.shiftKey && key.toLowerCase() === 'l') {
    event.preventDefault();
    openPanel();
    return;
  }
  if (!session.locked || !$('pn').hidden || session.control !== 'keyboard') return;
  /* Cegah Enter/Spasi sekaligus menekan tombol layar yang sedang fokus */
  if (HOLD_KEYS.includes(key) || key.startsWith('Arrow')) event.preventDefault();
  if (event.repeat || frozen()) return;

  if (KEY_DIRECTION[key]) controls.move?.(KEY_DIRECTION[key]);
  if (CONFIRM_KEYS.includes(key)) controls.ok?.();
  if (HOLD_KEYS.includes(key)) controls.hold?.(true);
  if (/^[1-3]$/.test(key)) controls.pick?.(Number(key) - 1);
});

document.addEventListener('keyup', event => {
  if (HOLD_KEYS.includes(event.key)) controls.hold?.(false);
});

/* ---------- Stik ----------
   Hanya 4 tombol dan 1 analog hasil pemetaan yang dibaca; masukan lain diabaikan. */
let heldButtons = null; /* null = tunggu semua dilepas dulu (mencegah tekanan "nyasar") */
let previousTime = 0;

function readStick(pad, elapsed) {
  const map = stickMap();
  const down = BUTTON_NAMES.filter(name => pad.buttons[map.buttons[name]]?.pressed);
  if (heldButtons === null) {
    if (down.length) return;
    heldButtons = [];
  }
  const fresh = down.find(name => !heldButtons.includes(name));
  heldButtons = down;
  if (fresh) {
    /* satu tombol saja per tekanan; layar tanpa arah memakai tombol mana pun sebagai "ok" */
    if (controls.button) controls.button(fresh);
    else controls.ok?.();
    return;
  }
  controls.stick?.(axisValue(pad, map.x), axisValue(pad, map.y), elapsed);
}

function pollStick(now = 0) {
  const elapsed = Math.min(50, now - previousTime);
  previousTime = now;
  const pad = firstPad();
  if (pad && session.locked && session.control === 'gamepad' && $('pn').hidden && !frozen()) {
    readStick(pad, elapsed);
  } else {
    heldButtons = null;
  }
  requestAnimationFrame(pollStick);
}
pollStick();
