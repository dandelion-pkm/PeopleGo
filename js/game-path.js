/* Game 3: ikuti jalur dengan bola. Seret dan stik mengikuti garis; kontrol lain menahan tombol. */
const PATHS = [
  'M60 150L540 150',
  'M70 220C170 40 270 40 320 150S470 270 530 90',
  'M40 150C90 40 140 40 190 150S290 260 340 150S440 40 490 150',
  'M40 250L170 50L300 250L430 50L560 250',
];
const PATH_POINTS = 120;
const LOOK_AHEAD = 14; /* titik ke depan yang diperiksa, agar jalur tidak bisa dipotong */
const HOLD_STEP_MS = 70;
const HELP_STEP_MS = 50;
const PATH_STICK_SPEED = 0.16; /* satuan viewBox per milidetik pada analog penuh */

function pathInstruction() {
  if (session.control === 'seret') return 'Geser bola mengikuti garis sampai ujung';
  if (session.control === 'gamepad') return 'Gerakkan bola mengikuti garis sampai ujung';
  return 'Tahan tombol agar bola berjalan sampai ujung';
}

function polaGame() {
  const grade = GRADES[session.grade];
  const result = (session.results.pola = newResult());

  let round = 0;
  let timer = null;
  /* Status jalur yang sedang berjalan */
  let svg, line, ball, ring, hand, cueLayer, points, progress, pointer;
  let failed, cued, finished, dragging, startedAt;

  const stopMoving = () => {
    cancel(timer);
    timer = null;
  };
  /* Ulangi `tick` tiap `ms` memakai pewaktu yang ikut beku saat jeda */
  const repeat = (tick, ms) => {
    timer = later(() => {
      timer = null;
      if (tick() !== false) repeat(tick, ms);
    }, ms);
  };

  const draw = () => {
    const length = line.getTotalLength();
    line.style.strokeDasharray = `${(length * progress) / PATH_POINTS} ${length + 10}`;
    /* dasharray berujung bulat akan menyisakan titik saat panjang 0 */
    line.style.visibility = progress ? '' : 'hidden';
    ball.setAttribute('cx', points[progress].x);
    ball.setAttribute('cy', points[progress].y);
  };

  const nextPath = () => {
    if (++round < grade.paths.length) showPath();
    else nextGame();
  };

  function showCue() {
    cued = true;
    cueLayer.style.display = '';
    hand.style.display = '';
  }

  function finishQuestion() {
    finished = true;
    stopMoving();
    if (ring) ring.style.display = 'none';
    result.t++;
    result.w += elapsedSince(startedAt);
  }

  function win() {
    if (!failed) result.b++;
    finishQuestion();
    praise();
    later(nextPath, PRAISE_MS);
  }

  function help() {
    result.h++;
    finishQuestion();
    progress = 0;
    draw();
    const message = 'Ayo kita coba bersama.';
    showMessage(message);
    say(message);
    repeat(() => {
      progress = Math.min(PATH_POINTS, progress + 2);
      draw();
      if (progress < PATH_POINTS) return true;
      later(nextPath, PRAISE_MS);
      return false;
    }, HELP_STEP_MS);
  }

  /* Tidak ada tanda atau suara gagal */
  function fail() {
    failed++;
    result.u++;
    result.km++;
    if (failed >= MAX_FAILS) help();
    else if (failed >= grade.cueAfter && !cued) {
      showCue();
      if (grade.voice) say(pathInstruction());
    }
  }

  function hold(pressed) {
    if (!pressed) {
      stopMoving();
    } else if (!finished && !timer && !frozen()) {
      repeat(() => {
        progress = Math.min(PATH_POINTS, progress + 1);
        draw();
        if (progress < PATH_POINTS) return true;
        win();
        return false;
      }, HOLD_STEP_MS);
    }
  }

  /* Majukan bola ke titik terdekat di depan posisi penunjuk */
  function follow(at) {
    let closest = progress;
    let gap = Infinity;
    for (let i = progress; i <= Math.min(progress + LOOK_AHEAD, PATH_POINTS); i++) {
      const d = distance(at, points[i]);
      if (d < gap) {
        gap = d;
        closest = i;
      }
    }
    result.ds += Math.min(1, gap / grade.tolerance);
    result.dc++;
    if (gap < grade.tolerance && closest > progress) {
      progress = closest;
      draw();
    }
    if (progress >= PATH_POINTS - 3) {
      progress = PATH_POINTS;
      draw();
      dragging = false;
      win();
    }
  }

  const dragHandlers = {
    down: event => {
      if (finished || distance(svgPoint(svg, event), points[progress]) >= grade.tolerance + 35) return false;
      dragging = true;
      return true;
    },
    move: event => {
      if (dragging && !finished) follow(svgPoint(svg, event));
    },
    up: () => {
      if (!dragging) return;
      dragging = false;
      const started = progress > 5;
      progress = 0;
      draw();
      if (started) fail();
    },
  };

  const showRing = () => {
    ring.setAttribute('cx', pointer.x);
    ring.setAttribute('cy', pointer.y);
  };

  /* Stik: lingkaran penunjuk digerakkan analog. Jauh keluar jalur dihitung meleset,
     lalu penunjuk kembali ke bola tanpa mengulang dari awal. */
  function stick(x, y, elapsed) {
    if (finished || (!x && !y)) return;
    pointer = {
      x: clamp(pointer.x + x * elapsed * PATH_STICK_SPEED, 0, 600),
      y: clamp(pointer.y + y * elapsed * PATH_STICK_SPEED, 0, 300),
    };
    follow(pointer);
    if (!finished && distance(pointer, points[progress]) > grade.tolerance * 1.8) {
      pointer = { ...points[progress] };
      fail();
    }
    showRing();
  }

  function drawScene() {
    const stage = $('stage');
    stage.innerHTML = '';
    svg = createSvg(stage, 'svg', { viewBox: '-40 -10 680 320' });
    const stroke = {
      fill: 'none',
      'stroke-width': 34,
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
      d: PATHS[grade.paths[round]],
    };
    const guide = createSvg(svg, 'path', { ...stroke, stroke: 'var(--soft)' });
    line = createSvg(svg, 'path', { ...stroke, stroke: 'var(--bar)' });

    const length = guide.getTotalLength();
    points = Array.from({ length: PATH_POINTS + 1 }, (_, i) => {
      const { x, y } = guide.getPointAtLength((length * i) / PATH_POINTS);
      return { x, y };
    });

    const end = points[PATH_POINTS];
    createSvg(svg, 'circle', { cx: end.x, cy: end.y, r: 30, fill: 'var(--surface)', stroke: 'var(--ink)', 'stroke-width': 4 });
    cueLayer = createSvg(svg, 'g', { class: 'cue' });
    guideDots(cueLayer, PATHS[grade.paths[round]]).setAttribute('stroke-width', 5);
    guideBox(cueLayer, end.x - 40, end.y - 40, 80, 80).setAttribute('stroke-width', 4);
    ball = createSvg(svg, 'circle', { class: 'ball', r: 30, fill: 'var(--red)', stroke: 'var(--ink)', 'stroke-width': 5 });
    ring = null;
    if (session.control === 'gamepad') {
      ring = createSvg(svg, 'circle', { r: 40, fill: 'none', stroke: 'var(--ink)', 'stroke-width': 5 });
      pointer = { ...points[progress] };
      showRing();
    }
    hand = createSvg(svg, 'g');
    drawHand(hand, points[0].x + 8, points[0].y + 14).firstChild.firstChild.setAttribute(
      'transform',
      'rotate(-20) scale(2.6) translate(-11 -3)',
    );
    cueLayer.style.display = hand.style.display = cued ? '' : 'none';
    draw();
    if (session.control === 'seret') bindDrag(svg, dragHandlers);
  }

  function createHoldButton() {
    $('kb').innerHTML = '';
    if (session.control !== 'ketuk') return;
    const button = document.createElement('button');
    button.className = 'kb';
    button.textContent = 'Tahan di sini';
    button.onpointerdown = () => hold(true);
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(type =>
      button.addEventListener(type, () => hold(false)),
    );
    $('kb').append(button);
  }

  function showPath() {
    failed = 0;
    finished = false;
    dragging = false;
    progress = 0;
    cued = grade.cueAfter === 0;
    stopMoving();
    startedAt = clock();

    $('fr').textContent = `Jalur ${round + 1} dari ${grade.paths.length}`;
    createHoldButton();
    drawScene();
    startQuestion(pathInstruction(), grade.voice);
    controls = { hold, ...(session.control === 'gamepad' && { stick, button: () => {} }) };
  }

  buildArena(GAMES[2].name, '');
  stopGame = stopMoving;
  showPath();
}
