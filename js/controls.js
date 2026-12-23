/* Masukan dari gembok, keyboard, dan gamepad. Diteruskan ke `controls` milik layar aktif. */

/* ---------- Gembok: tahan untuk membuka menu pendamping ---------- */
const UNLOCK_HOLD_MS = 1800;
const lockButton = $('kunci');
let unlockTimer;

const cancelUnlock = () => {
  clearTimeout(unlockTimer);
  lockButton.classList.remove('hd');
};
lockButton.onpointerdown = event => {
  event.preventDefault();
  lockButton.classList.add('hd');
  unlockTimer = setTimeout(() => {
    cancelUnlock();
    openPanel();
  }, UNLOCK_HOLD_MS);
};
['pointerup', 'pointerleave', 'pointercancel'].forEach(type =>
  lockButton.addEventListener(type, cancelUnlock),
);

/* ---------- Keyboard ---------- */
const CONFIRM_KEYS = ['Enter', ' ', 'ArrowRight'];
const KEY_DIRECTION = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };

document.addEventListener('keydown', event => {
  const { key } = event;
  if (event.ctrlKey && event.shiftKey && key.toLowerCase() === 'l') {
    event.preventDefault();
    openPanel();
    return;
  }
  if (!session.locked || !$('pn').hidden || session.control !== 'keyboard') return;
  if (key === ' ' || key.startsWith('Arrow')) event.preventDefault();
  if (event.repeat) return;

  if (KEY_DIRECTION[key]) controls.move?.(KEY_DIRECTION[key]);
  if (CONFIRM_KEYS.includes(key)) {
    controls.ok?.();
    controls.hold?.(true);
  }
  if (/^[1-3]$/.test(key)) controls.pick?.(Number(key) - 1);
});

document.addEventListener('keyup', event => {
  if (CONFIRM_KEYS.includes(event.key)) controls.hold?.(false);
});

/* ---------- Gamepad ----------
   Analog = kursor, L1/L2/R1/R2 = tombol aksi (klik, tahan untuk menyeret), D-pad = pindah pilihan.
   Peramban tidak bisa menggerakkan mouse komputer, jadi kursornya digambar di dalam aplikasi. */
const ACTION_BUTTONS = [4, 5, 6, 7];
const DPAD = { up: 12, down: 13, left: 14, right: 15 };
const DEAD_ZONE = 0.2;
const CURSOR_SPEED = 0.5; /* piksel per milidetik pada analog penuh */

const cursor = document.createElement('div');
cursor.style.cssText =
  'position:fixed;width:56px;height:56px;margin:-28px 0 0 -28px;border:7px solid #111;border-radius:50%;' +
  'background:rgba(211,47,47,.6);box-shadow:0 0 0 4px #fff;pointer-events:none;z-index:50;display:none';
document.body.append(cursor);

const pointer = { x: innerWidth / 2, y: innerHeight / 2 };
let previousPad = {};
let previousTime = 0;
let drag = null;

const pointerEvent = () => ({ clientX: pointer.x, clientY: pointer.y });
const cursorVisible = () => cursor.style.display !== 'none';
const axis = value => (Math.abs(value || 0) > DEAD_ZONE ? value : 0);

function moveCursor(pad, elapsed) {
  const x = axis(pad.axes[0]);
  const y = axis(pad.axes[1]);
  if (x || y) {
    pointer.x = clamp(pointer.x + x * elapsed * CURSOR_SPEED, 0, innerWidth);
    pointer.y = clamp(pointer.y + y * elapsed * CURSOR_SPEED, 0, innerHeight);
    cursor.style.display = 'block';
    drag?.move(pointerEvent());
  }
}

function pressAction() {
  if (!cursorVisible()) {
    controls.ok?.();
    controls.hold?.(true);
    return;
  }
  const button = document.elementFromPoint(pointer.x, pointer.y)?.closest('button');
  if (button && button !== lockButton) button.click();
  else if (controls.cursor?.down(pointerEvent())) drag = controls.cursor;
}

function releaseAction() {
  drag?.up();
  drag = null;
  controls.hold?.(false);
}

function readGamepad(pad, elapsed) {
  const pressed = index => Boolean(pad.buttons[index]?.pressed);
  const state = {
    previous: pressed(DPAD.left) || pressed(DPAD.up),
    next: pressed(DPAD.right) || pressed(DPAD.down),
    action: ACTION_BUTTONS.some(pressed),
  };
  moveCursor(pad, elapsed);

  const toNext = state.next && !previousPad.next;
  const toPrevious = state.previous && !previousPad.previous;
  if (toNext || toPrevious) {
    cursor.style.display = 'none';
    controls.move?.(toNext ? 1 : -1);
  }
  cursor.style.left = pointer.x + 'px';
  cursor.style.top = pointer.y + 'px';

  if (state.action !== Boolean(previousPad.action)) {
    if (state.action) pressAction();
    else releaseAction();
  }
  previousPad = state;
}

function pollGamepad(now = 0) {
  const elapsed = Math.min(50, now - previousTime);
  previousTime = now;
  const pad = navigator.getGamepads ? [...navigator.getGamepads()].find(Boolean) : null;

  if (pad && session.locked && session.control === 'gamepad' && $('pn').hidden) {
    readGamepad(pad, elapsed);
  } else {
    cursor.style.display = 'none';
    previousPad = {};
    drag = null;
  }
  requestAnimationFrame(pollGamepad);
}
pollGamepad();
