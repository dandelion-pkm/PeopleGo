/* Game 1 dan 2: pindahkan bola atau benda ke tujuan yang cocok */
const COLORS = {
  merah: { label: 'Merah', fill: 'var(--red)' },
  putih: { label: 'Putih', fill: 'var(--white)' },
  hitam: { label: 'Hitam', fill: 'var(--ink)' },
};
const SHAPES = {
  bola: { label: 'Bola', tag: 'circle', points: { cx: 50, cy: 50, r: 46 } },
  kotak: { label: 'Kotak', tag: 'rect', points: { x: 8, y: 8, width: 84, height: 84, rx: 8 } },
  segitiga: { label: 'Segitiga', tag: 'polygon', points: { points: '50,4 96,90 4,90' } },
};
const PIECE_SIZE = 150;
const IN_TARGET_SIZE = 90;
const DROP_RADIUS = 135;
/* Kecepatan objek dengan analog penuh, satuan viewBox per milidetik (lambat) */
const STICK_SPEED = 0.42;

/* Gambar satu bentuk berukuran `size`, berpusat di (0, 0) */
function drawShape(parent, key, size, attributes) {
  const scale = size / 100;
  const group = createSvg(parent, 'g', { transform: `scale(${scale}) translate(-50 -50)` });
  createSvg(group, SHAPES[key].tag, {
    ...SHAPES[key].points,
    stroke: 'var(--ink)',
    'stroke-width': 6 / scale,
    'stroke-linejoin': 'round',
    ...attributes,
  });
  return group;
}

/* Gambar wadah 180x130, pusat horizontal di x = 0 */
function drawBin(parent, fill) {
  const style = { fill, stroke: 'var(--ink)', 'stroke-width': 6, 'stroke-linejoin': 'round' };
  createSvg(parent, 'path', { d: 'M-74 14H74L58 122H-58Z', ...style });
  createSvg(parent, 'rect', { x: -84, y: 6, width: 168, height: 18, rx: 9, ...style });
}

/* Posisi objek dan tujuan untuk layar melintang atau tegak */
function matchLayout(count, portrait) {
  const width = portrait ? 600 : 1200;
  const height = portrait ? 660 : 450;
  const spread = portrait ? { 1: [300], 2: [165, 435], 3: [102, 300, 498] } : { 1: [600], 2: [425, 775], 3: [250, 600, 950] };
  return {
    width,
    height,
    home: portrait ? { x: 300, y: 140 } : { x: 245, y: 125 },
    binY: portrait ? 420 : 250,
    xs: spread[count],
  };
}

function matchGame(id) {
  const grade = GRADES[session.grade];
  const result = (session.results[id] = newResult());
  const isColor = id === 'warna';
  const items = isColor ? COLORS : SHAPES;
  const thing = isColor ? 'Bola' : 'Benda';
  const questions = grade.rounds * grade.steps;

  let round = 0;
  let step = 0;
  let targetKeys;
  let pieceKeys;
  /* Status soal yang sedang berjalan */
  let layout, svg, piece, targets, position, startedAt;
  let failed, answered, cued, selected, moved, dropDistance, inTarget;

  const wanted = () => pieceKeys[step];
  const wantedIndex = () => targetKeys.indexOf(wanted());

  const instruction = () =>
    isColor
      ? 'Masukkan bola ke wadah yang warnanya sama'
      : 'Letakkan benda di tempat yang bentuknya sama';

  const targetCenter = index => ({ x: layout.xs[index], y: layout.binY + 68 });

  const movePieceTo = (point, scale = 1) => {
    position = point;
    piece.style.transform = `translate(${point.x}px, ${point.y}px) scale(${scale})`;
  };

  const clampToStage = point => ({
    x: clamp(point.x, PIECE_SIZE / 2, layout.width - PIECE_SIZE / 2),
    y: clamp(point.y, PIECE_SIZE / 2, layout.height - PIECE_SIZE / 2),
  });

  const nearestTarget = () => {
    const gaps = targets.map((_, i) => distance(position, targetCenter(i)));
    const index = gaps.indexOf(Math.min(...gaps));
    return { index, gap: gaps[index] };
  };

  /* Pilihan yang sedang disorot (keyboard dan stik) */
  const markSelected = () => {
    const show = session.control === 'keyboard' || session.control === 'gamepad';
    targets.forEach((target, i) => (target.mark.style.display = show && !moved && i === selected ? '' : 'none'));
  };

  function showCue() {
    if (cued) return;
    cued = true;
    const x = layout.xs[wantedIndex()];
    const layer = createSvg(svg, 'g', { class: 'cue' });
    const { home, binY } = layout;
    guideDots(
      layer,
      layout.width < 1000
        ? `M${home.x} ${home.y + 100}Q${(home.x + x) / 2} ${binY - 120} ${x} ${binY - 30}`
        : `M${home.x + 90} ${home.y - 15}C${home.x + 200} ${home.y - 100} ${x} ${home.y - 70} ${x} ${binY - 30}`,
    );
    guideBox(layer, x - 104, binY - 16, 208, 196);
    svg.append(piece);
    drawHand(svg, home.x + 40, home.y + 30).setAttribute('data-cue', 'hand');
  }

  function drawScene() {
    layout = matchLayout(targetKeys.length, isPortrait());
    const stage = $('stage');
    stage.innerHTML = '';
    svg = createSvg(stage, 'svg', { viewBox: `0 0 ${layout.width} ${layout.height}` });

    targets = targetKeys.map((key, i) => {
      const group = createSvg(svg, 'g', {
        class: 'target',
        'data-key': key,
        transform: `translate(${layout.xs[i]} ${layout.binY})`,
      });
      if (isColor) drawBin(group, items[key].fill);
      else drawShape(createSvg(group, 'g', { transform: 'translate(0 66)' }), key, 130, { fill: 'var(--bg)' });
      createSvg(group, 'text', { y: 166, 'font-size': 30 }, items[key].label);
      const mark = createSvg(group, 'rect', {
        x: -94,
        y: -6,
        width: 188,
        height: 186,
        rx: 14,
        fill: 'none',
        stroke: 'var(--ink)',
        'stroke-width': 6,
      });
      return { mark };
    });

    piece = createSvg(svg, 'g', { class: 'piece drag', 'data-key': wanted() });
    if (isColor) drawShape(piece, 'bola', PIECE_SIZE, { fill: items[wanted()].fill });
    else drawShape(piece, wanted(), PIECE_SIZE, { fill: 'var(--red)' });

    if (inTarget !== null) movePieceTo(targetCenter(inTarget), IN_TARGET_SIZE / PIECE_SIZE);
    else movePieceTo(layout.home);
    piece.getBoundingClientRect(); /* posisi awal dipasang dulu tanpa transisi */
    piece.classList.remove('drag');

    moved = false;
    const showAgain = cued;
    cued = false;
    if (showAgain) showCue();
    markSelected();
    if (session.control === 'seret') bindDrag(svg, dragHandlers());
  }

  function dragHandlers() {
    let grip = null;
    return {
      down: event => {
        if (answered) return false;
        const pointer = svgPoint(svg, event);
        if (distance(pointer, position) > PIECE_SIZE * 0.75) return false;
        grip = { x: pointer.x - position.x, y: pointer.y - position.y };
        piece.classList.add('drag');
        return true;
      },
      move: event => {
        if (!grip || answered) return;
        const pointer = svgPoint(svg, event);
        movePieceTo(clampToStage({ x: pointer.x - grip.x, y: pointer.y - grip.y }));
        if (distance(position, layout.home) > 30) moved = true;
      },
      up: () => {
        if (!grip) return;
        grip = null;
        piece.classList.remove('drag');
        drop();
      },
    };
  }

  /* Letakkan objek di posisinya sekarang */
  function drop() {
    if (answered) return;
    const { index, gap } = nearestTarget();
    if (gap < DROP_RADIUS) {
      dropDistance = gap;
      choose(index);
      dropDistance = null;
      return;
    }
    const counts = moved;
    returnHome();
    if (counts) fail('km');
  }

  function returnHome() {
    moved = false;
    piece.classList.remove('drag');
    movePieceTo(layout.home);
    markSelected();
  }

  const select = direction => {
    if (answered) return;
    selected = (selected + direction + targetKeys.length) % targetKeys.length;
    markSelected();
  };

  /* Stik: analog menggerakkan objek, tombol kiri/kanan memindah pilihan,
     tombol atas/bawah memilih. Setelah objek digeser, tombol apa pun meletakkannya. */
  const stickControls = {
    stick: (x, y, elapsed) => {
      if (answered || (!x && !y)) return;
      moved = true;
      piece.classList.add('drag');
      movePieceTo(
        clampToStage({
          x: position.x + x * elapsed * STICK_SPEED * (layout.width / 1200 + 0.3),
          y: position.y + y * elapsed * STICK_SPEED * (layout.width / 1200 + 0.3),
        }),
      );
      markSelected();
    },
    button: name => {
      if (answered) return;
      if (moved) {
        piece.classList.remove('drag');
        drop();
      } else if (name === 'kiri') select(-1);
      else if (name === 'kanan') select(1);
      else choose(selected);
    },
  };

  /* Tombol besar untuk kontrol "ketuk" */
  function createButtons() {
    $('kb').innerHTML = '';
    if (session.control !== 'ketuk') return;
    targetKeys.forEach((key, i) => {
      const button = document.createElement('button');
      button.className = 'kb';
      const swatch = createSvg(button, 'svg', { viewBox: '-24 -24 48 48', 'aria-hidden': 'true' });
      if (isColor) drawShape(swatch, 'bola', 40, { fill: items[key].fill, 'stroke-width': 7 });
      else drawShape(swatch, key, 40, { fill: 'var(--surface)' });
      button.append(items[key].label);
      button.onclick = () => !frozen() && choose(i);
      $('kb').append(button);
    });
  }

  function bindControls() {
    controls = {
      move: select,
      ok: () => choose(selected),
      pick: index => {
        if (index < targetKeys.length) choose(index);
      },
      ...(session.control === 'gamepad' && stickControls),
    };
  }

  function newRound() {
    targetKeys = shuffle(Object.keys(items)).slice(0, grade.targets);
    pieceKeys = shuffle(targetKeys).slice(0, grade.steps);
    step = 0;
    showPiece();
  }

  function nextPiece() {
    step++;
    if (step < pieceKeys.length) showPiece();
    else if (++round < grade.rounds) newRound();
    else nextGame();
  }

  function showPiece() {
    failed = 0;
    answered = false;
    selected = 0;
    cued = false;
    inTarget = null;
    dropDistance = null;
    startedAt = clock();

    $('fr').textContent = `${thing} ${round * grade.steps + step + 1} dari ${questions}`;
    createButtons(); /* sebelum drawScene, karena tombol mengurangi tinggi panggung */
    drawScene();
    if (grade.cueAfter === 0) showCue();
    startQuestion(instruction(), grade.voice);
    bindControls();
  }

  function finishQuestion() {
    answered = true;
    result.t++;
    result.w += elapsedSince(startedAt);
  }

  function moveIntoTarget(index) {
    inTarget = index;
    piece.classList.remove('drag');
    svg.querySelectorAll('.cue, [data-cue]').forEach(node => node.remove());
    targets.forEach(target => (target.mark.style.display = 'none'));
    movePieceTo(targetCenter(index), IN_TARGET_SIZE / PIECE_SIZE);
  }

  function choose(index) {
    if (answered || frozen()) return;
    if (targetKeys[index] !== wanted()) {
      returnHome();
      fail('ks');
      return;
    }
    if (!failed) result.b++;
    finishQuestion();
    if (dropDistance !== null) {
      result.ds += Math.min(1, dropDistance / DROP_RADIUS);
      result.dc++;
    }
    moveIntoTarget(index);
    praise();
    later(nextPiece, PRAISE_MS);
  }

  /* kind: 'ks' salah pilih tujuan (kognitif), 'km' objek diletakkan di luar tujuan (motorik).
     Tidak ada tanda, suara, atau kata gagal: objek hanya kembali pelan ke tempatnya. */
  function fail(kind) {
    failed++;
    result.u++;
    result[kind]++;
    if (failed >= MAX_FAILS) help();
    else if (failed >= grade.cueAfter && !cued) {
      showCue();
      if (grade.voice) say(instruction());
    }
  }

  function help() {
    result.h++;
    finishQuestion();
    showCue();
    const message = 'Ayo kita coba bersama.';
    showMessage(message);
    say(message);
    later(() => moveIntoTarget(wantedIndex()), 900);
    later(nextPiece, 3200);
  }

  buildArena(GAMES[session.gameIndex].name, '');
  stopGame = watchOrientation(drawScene);
  newRound();
}
