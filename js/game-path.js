/* Game 3: ikuti jalur dengan bola. Seret mengikuti garis; kontrol lain menahan tombol. */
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

function createSvg(parent, tag, attributes, text) {
  const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [name, value] of Object.entries(attributes)) node.setAttribute(name, value);
  if (text) node.textContent = text;
  parent.append(node);
  return node;
}

function pathInstruction() {
  if (session.control === 'seret') return 'Geser bola mengikuti garis sampai ujung.';
  if (session.control === 'gamepad') return 'Arahkan ke bola, tahan tombol, lalu ikuti garis.';
  return 'Tahan tombol agar bola berjalan sampai ujung.';
}

function polaGame() {
  const grade = GRADES[session.grade];
  const result = (session.results.pola = newResult());

  let round = 0;
  let interval = 0;
  /* Status jalur yang sedang berjalan */
  let svg, line, ball, hand, points, progress, failed, finished, dragging, startedAt;

  const stopMoving = () => {
    clearInterval(interval);
    interval = 0;
  };

  const draw = () => {
    const length = line.getTotalLength();
    line.style.strokeDasharray = `${(length * progress) / PATH_POINTS} ${length + 10}`;
    ball.setAttribute('cx', points[progress].x);
    ball.setAttribute('cy', points[progress].y);
  };

  const nextPath = () => {
    if (++round < grade.paths.length) showPath();
    else nextGame();
  };

  function finishQuestion() {
    finished = true;
    stopMoving();
    result.t++;
    result.w += elapsedSince(startedAt);
  }

  function win() {
    if (!failed) result.b++;
    finishQuestion();
    praise();
    later(nextPath, 1600);
  }

  function help() {
    result.h++;
    finishQuestion();
    progress = 0;
    draw();
    const message = 'Ayo kita coba bersama.';
    showFeedback(message);
    say(message);
    interval = setInterval(() => {
      progress = Math.min(PATH_POINTS, progress + 2);
      draw();
      if (progress >= PATH_POINTS) {
        stopMoving();
        later(nextPath, 1800);
      }
    }, HELP_STEP_MS);
  }

  function fail() {
    failed++;
    result.u++;
    result.km++;
    encourage();
    if (failed >= MAX_FAILS) help();
    else if (failed >= grade.cueAfter) hand.style.display = '';
  }

  function hold(pressed) {
    if (finished) return;
    if (!pressed) {
      stopMoving();
    } else if (!interval) {
      interval = setInterval(() => {
        progress = Math.min(PATH_POINTS, progress + 1);
        draw();
        if (progress >= PATH_POINTS) win();
      }, HOLD_STEP_MS);
    }
  }

  const toSvg = event => {
    const point = svg.createSVGPoint();
    point.x = event.clientX;
    point.y = event.clientY;
    return point.matrixTransform(svg.getScreenCTM().inverse());
  };

  const dragHandlers = {
    down: event => {
      if (finished || distance(toSvg(event), points[0]) >= grade.tolerance + 35) return false;
      dragging = true;
      return true;
    },
    move: event => {
      if (!dragging) return;
      const pointer = toSvg(event);
      let closest = progress;
      let gap = Infinity;
      for (let i = progress; i <= Math.min(progress + LOOK_AHEAD, PATH_POINTS); i++) {
        const d = distance(pointer, points[i]);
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

  function drawScene() {
    const arena = $('ar');
    arena.innerHTML = decoration(grade.decor);
    svg = createSvg(arena, 'svg', { viewBox: '0 0 600 300' });
    const stroke = {
      fill: 'none',
      'stroke-width': 34,
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
      d: PATHS[grade.paths[round]],
    };
    const guide = createSvg(svg, 'path', { ...stroke, stroke: '#111', 'stroke-opacity': 0.12 });
    line = createSvg(svg, 'path', { ...stroke, stroke: '#D32F2F' });

    const length = guide.getTotalLength();
    points = Array.from({ length: PATH_POINTS + 1 }, (_, i) => {
      const { x, y } = guide.getPointAtLength((length * i) / PATH_POINTS);
      return { x, y };
    });

    const end = points[PATH_POINTS];
    createSvg(svg, 'circle', {
      cx: end.x,
      cy: end.y,
      r: 30,
      fill: '#fff',
      stroke: '#111',
      'stroke-width': 5,
      'stroke-dasharray': '9 7',
    });
    ball = createSvg(svg, 'circle', { r: 24, fill: '#D32F2F', stroke: '#111', 'stroke-width': 5 });
    const handPosition = {
      x: points[0].x - 72,
      y: points[0].y,
      'font-size': 50,
      'dominant-baseline': 'central',
    };
    hand = createSvg(svg, 'text', handPosition, HAND);
    hand.style.filter = 'grayscale(1) contrast(1.6)';
    hand.style.display = grade.cueAfter === 0 ? '' : 'none';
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
    stopMoving();
    startedAt = Date.now();

    drawScene();
    draw();
    startQuestion(pathInstruction(), grade.voice);
    showProgress(round, grade.paths.length);
    controls = { hold };
    createHoldButton();
    if (isDragControl()) bindDrag(svg, dragHandlers);
  }

  stopGame = stopMoving;
  buildArena();
  showPath();
}
