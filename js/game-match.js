/* Game 1 dan 2: pindahkan bola atau benda ke tujuan yang cocok */
const COLORS = {
  merah: { label: 'Merah', fill: '#D32F2F', text: '#fff' },
  putih: { label: 'Putih', fill: '#fff', text: '#111' },
  hitam: { label: 'Hitam', fill: '#111', text: '#fff' },
};
const SHAPES = {
  bola: { label: 'Bola', tag: '<circle cx="50" cy="50" r="40"' },
  kotak: { label: 'Kotak', tag: '<rect x="12" y="12" width="76" height="76" rx="8"' },
  segitiga: { label: 'Segitiga', tag: '<polygon points="50,10 92,86 8,86"' },
};
const PIECE_SIZE = 100;
const PIECE_MARGIN = 50;

const shapeSvg = (key, fill, dashed) =>
  `<svg viewBox="0 0 100 100" aria-hidden="true">${SHAPES[key].tag} fill="${fill}" stroke="#111" stroke-width="5" stroke-linejoin="round"${dashed ? ' stroke-dasharray="9 7"' : ''}/></svg>`;

const place = (element, center, size) =>
  Object.assign(element.style, {
    width: size + 'px',
    height: size + 'px',
    left: center.x - size / 2 + 'px',
    top: center.y - size / 2 + 'px',
  });

function matchGame(id) {
  const grade = GRADES[session.grade];
  const result = (session.results[id] = newResult());
  const isColor = id === 'warna';
  const items = isColor ? COLORS : SHAPES;

  let round = 0;
  let step = 0;
  let targetKeys;
  let pieceKeys;
  /* Status soal yang sedang berjalan */
  let arena, targets, piece, hand, home, position, targetSize, startedAt;
  let failed, answered, selected, dropDistance;

  const wanted = () => pieceKeys[step];
  const wantedIndex = () => targetKeys.indexOf(wanted());

  const instruction = () => {
    const name = items[wanted()].label.toLowerCase();
    const prefix = grade.steps > 1 ? `Langkah ${step + 1}. ` : '';
    return (
      prefix + (isColor ? `Masukkan bola ${name} ke wadah ${name}.` : `Letakkan ${name} ke tempat yang sama.`)
    );
  };

  const add = (className, html = '') => {
    const element = document.createElement('div');
    element.className = 'a ' + className;
    element.innerHTML = html;
    arena.append(element);
    return element;
  };

  const markSelected = () => {
    if (session.control !== 'keyboard' && session.control !== 'gamepad') return;
    targets.forEach((t, i) => t.element.classList.toggle('sel', i === selected));
  };

  const showHand = () => {
    if (hand) hand.remove();
    const { center } = targets[wantedIndex()];
    hand = add('hn', HAND);
    Object.assign(hand.style, { left: center.x - targetSize / 2 - 72 + 'px', top: center.y - 32 + 'px' });
  };

  const movePieceTo = (point, size = PIECE_SIZE) => {
    position = point;
    place(piece, point, size);
  };

  const moveIntoTarget = index => {
    movePieceTo(targets[index].center, targetSize - 20);
    targets[index].element.classList.add('f');
  };

  function nextPiece() {
    step++;
    if (step < pieceKeys.length) showPiece();
    else if (++round < grade.rounds) newRound();
    else nextGame();
  }

  function newRound() {
    targetKeys = shuffle(Object.keys(items)).slice(0, grade.targets);
    pieceKeys = shuffle(targetKeys).slice(0, grade.steps);
    step = 0;
    showPiece();
  }

  function createTargets() {
    const count = targetKeys.length;
    const width = arena.clientWidth;
    const height = arena.clientHeight;
    return targetKeys.map((key, i) => {
      const element = add('tj', isColor ? items[key].label : shapeSvg(key, '#fff', true));
      if (isColor) {
        Object.assign(element.style, {
          background: items[key].fill,
          color: items[key].text,
          border: '5px solid #111',
        });
      }
      const center = { x: width * 0.76, y: (height * (i + 1)) / (count + 1) };
      place(element, center, targetSize);
      return { element, center };
    });
  }

  /* Tombol besar untuk kontrol "ketuk" */
  function createButtons() {
    $('kb').innerHTML = '';
    if (session.control !== 'ketuk') return;
    targetKeys.forEach((key, i) => {
      const button = document.createElement('button');
      button.className = 'kb';
      button.setAttribute('aria-label', items[key].label);
      if (isColor) {
        button.textContent = items[key].label;
        Object.assign(button.style, { background: items[key].fill, color: items[key].text });
      } else {
        button.innerHTML = shapeSvg(key, '#fff');
      }
      button.onclick = () => choose(i);
      $('kb').append(button);
    });
  }

  const toArena = event => {
    const box = arena.getBoundingClientRect();
    return { x: event.clientX - box.left, y: event.clientY - box.top };
  };

  function createDragHandlers() {
    let grip = null;
    let moved = false;

    const down = event => {
      if (answered) return false;
      const pointer = toArena(event);
      grip = { x: pointer.x - position.x, y: pointer.y - position.y };
      moved = false;
      piece.classList.add('g');
      return true;
    };

    const move = event => {
      if (!grip) return;
      const pointer = toArena(event);
      movePieceTo({
        x: clamp(pointer.x - grip.x, PIECE_MARGIN, arena.clientWidth - PIECE_MARGIN),
        y: clamp(pointer.y - grip.y, PIECE_MARGIN, arena.clientHeight - PIECE_MARGIN),
      });
      if (distance(position, home) > 25) moved = true;
    };

    const up = () => {
      if (!grip) return;
      grip = null;
      piece.classList.remove('g');
      const gaps = targets.map(t => distance(position, t.center));
      const nearest = gaps.indexOf(Math.min(...gaps));
      if (gaps[nearest] < targetSize * 0.8) {
        dropDistance = gaps[nearest];
        choose(nearest);
        dropDistance = null;
      } else {
        movePieceTo(home);
        if (moved) fail('km');
      }
    };

    return { down, move, up };
  }

  function bindControls() {
    const count = targetKeys.length;
    controls = {
      move: direction => {
        if (answered) return;
        selected = (selected + direction + count) % count;
        markSelected();
      },
      ok: () => choose(selected),
      pick: index => {
        if (index < count) choose(index);
      },
    };
    createButtons();
    if (!isDragControl()) return;

    const drag = createDragHandlers();
    if (session.control === 'gamepad') {
      /* Kursor gamepad hanya bisa mengambil bola bila berada di dekatnya */
      bindDrag(piece, {
        ...drag,
        down: event => distance(toArena(event), position) < 70 && drag.down(event),
      });
    } else {
      bindDrag(piece, drag);
    }
  }

  function showPiece() {
    const key = wanted();
    failed = 0;
    answered = false;
    selected = 0;
    hand = null;
    dropDistance = null;
    startedAt = Date.now();

    arena = $('ar');
    arena.innerHTML = decoration(grade.decor);
    targetSize = { 1: 140, 2: 120, 3: 100 }[targetKeys.length];
    targets = createTargets();
    home = { x: arena.clientWidth * 0.22, y: arena.clientHeight / 2 };
    piece = add('bd', isColor ? shapeSvg('bola', COLORS[key].fill) : shapeSvg(key, '#D32F2F'));
    movePieceTo(home);

    startQuestion(instruction(), grade.voice);
    showProgress(round * grade.steps + step, grade.rounds * grade.steps);
    if (grade.cueAfter === 0) showHand();
    markSelected();
    bindControls();
  }

  function finishQuestion() {
    answered = true;
    result.t++;
    result.w += elapsedSince(startedAt);
  }

  function choose(index) {
    if (answered) return;
    if (targetKeys[index] !== wanted()) {
      fail('ks');
      return;
    }
    if (!failed) result.b++;
    finishQuestion();
    if (dropDistance !== null) {
      result.ds += Math.min(1, dropDistance / (targetSize * 0.8));
      result.dc++;
    }
    moveIntoTarget(index);
    praise();
    later(nextPiece, 1600);
  }

  /* kind: 'ks' salah pilih tujuan (kognitif), 'km' bola dilepas di luar tujuan (motorik) */
  function fail(kind) {
    failed++;
    result.u++;
    result[kind]++;
    encourage();
    piece.classList.add('sk');
    const shaken = piece;
    later(() => shaken.classList.remove('sk'), 450);
    movePieceTo(home);
    if (failed >= MAX_FAILS) help();
    else if (failed >= grade.cueAfter) showHand();
  }

  function help() {
    result.h++;
    finishQuestion();
    showHand();
    const message = 'Ayo kita coba bersama.';
    showFeedback(message);
    say(message);
    later(() => moveIntoTarget(wantedIndex()), 900);
    later(nextPiece, 2800);
  }

  buildArena();
  newRound();
}
