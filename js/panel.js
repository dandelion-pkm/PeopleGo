/* Panel Pendamping: hasil sesi, saran grade, catatan, riwayat, dan pengaturan suara */
const CONFIRM_RESET_MS = 4000;
const CHART_SESSIONS = 10;
let lastFocused = null;
let resetTimer;

/* ---------- Format angka ---------- */
const withDefaults = result => ({ ...newResult(), ...result });
const sumResults = results => {
  const total = newResult();
  for (const result of Object.values(results)) {
    const full = withDefaults(result);
    for (const field in total) total[field] += full[field];
  }
  return total;
};
const accuracy = r => (r.dc ? Math.round(100 * (1 - r.ds / r.dc)) + '%' : '-');
const averageTime = r => (r.t ? (r.w / r.t / 1000).toFixed(1) + ' dtk' : '-');
const firstTryPercent = r => (r.t ? Math.round((100 * r.b) / r.t) : 0);
const formatDate = (iso, options) => new Date(iso).toLocaleDateString('id-ID', options);

const childHistory = () => readHistory().filter(record => isSameChild(record, session.name));
const currentResults = () => GAMES.map(game => ({ game, r: withDefaults(session.results[game.id]) }));

/* ---------- Tampilan ---------- */
function renderResultTable() {
  $('tb').innerHTML = currentResults()
    .map(({ game, r }) => {
      const cells = [game.name, `${r.b}/${r.t}`, r.u, r.h, averageTime(r), accuracy(r), `${r.ks} / ${r.km}`];
      return `<tr>${cells.map(cell => `<td>${cell}</td>`).join('')}</tr>`;
    })
    .join('');
}

function chartSvg(totals) {
  const bars = totals
    .map((total, i) => {
      const percent = firstTryPercent(total);
      const height = Math.round(percent * 0.96);
      return `<rect x="${i * 32}" y="${112 - height}" width="24" height="${height}" fill="#D32F2F" stroke="#111" stroke-width="2"/>
        <text x="${i * 32 + 12}" y="128" font-size="12" text-anchor="middle" fill="#111">${percent}</text>`;
    })
    .join('');
  const width = totals.length * 32;
  return `<svg viewBox="0 0 ${width} 136" role="img" aria-label="Grafik persen benar pertama per sesi">
    <line x1="0" y1="112" x2="${width}" y2="112" stroke="#111" stroke-width="2"/>${bars}</svg>`;
}

function renderProgress() {
  const sessions = childHistory().slice(-CHART_SESSIONS);
  $('pk').hidden = !sessions.length;
  if (!sessions.length) return;

  const totals = sessions.map(record => sumResults(record.r));
  const count = sessions.length;
  $('pb').innerHTML = sessions
    .map((record, i) => {
      const total = totals[i];
      const date = formatDate(record.t, { day: 'numeric', month: 'short' });
      return `<tr><td>${date}</td><td>${record.g}</td><td>${firstTryPercent(total)}%</td><td>${total.h}</td><td>${averageTime(total)}</td><td>${accuracy(total)}</td></tr>`;
    })
    .join('');
  $('tr').textContent =
    count > 1
      ? `Benar pertama: ${firstTryPercent(totals[0])}% pada sesi pertama, ${firstTryPercent(totals[count - 1])}% pada sesi terakhir (${count} sesi).`
      : 'Baru 1 sesi tersimpan. Grafik muncul setelah 2 sesi.';
  $('cv').innerHTML = count > 1 ? chartSvg(totals) : '';
}

function renderPanel() {
  $('who').textContent = session.name ? `${session.name} · Grade ${session.grade}` : 'Belum ada sesi';
  renderResultTable();
  $('sg').textContent = suggestGrade(session.results, session.grade);
  const count = childHistory().length;
  $('rw').textContent = count ? `Riwayat ${session.name}: ${count} sesi tersimpan.` : '';
  renderProgress();
}

/* ---------- Buka dan tutup ---------- */
function resetDeleteButton() {
  clearTimeout(resetTimer);
  $('rs').textContent = 'Hapus riwayat anak';
  $('rs').classList.remove('cf');
}

function openPanel() {
  lastFocused = document.activeElement;
  renderPanel();
  $('inf').textContent = '';
  resetDeleteButton();
  $('pn').hidden = false;
  $('cx').focus();
}

function closePanel() {
  $('pn').hidden = true;
  resetDeleteButton();
  lastFocused?.focus?.();
}

/* Fokus keyboard tetap berada di dalam dialog */
function trapFocus(event) {
  if ($('pn').hidden) return;
  if (event.key === 'Escape') {
    closePanel();
    return;
  }
  if (event.key !== 'Tab') return;
  const items = [...$('pn').querySelectorAll('button,input,textarea')];
  const first = items[0];
  const last = items[items.length - 1];
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
}

/* ---------- Aksi ---------- */
function setMuted(muted) {
  sound.muted = muted;
  $('mute').textContent = muted ? '🔇' : '🔊';
  $('mute').setAttribute('aria-pressed', muted);
  $('mute').setAttribute('aria-label', muted ? 'Aktifkan suara' : 'Bisukan suara');
  $('cm').checked = muted;
  if (muted) stopSpeaking();
}

function saveNotes() {
  const history = readHistory();
  const record = history.filter(item => isSameChild(item, session.name)).pop();
  if (!record) {
    $('inf').textContent = 'Belum ada sesi selesai untuk anak ini.';
    return;
  }
  record.k1 = $('n1').value.trim();
  record.k2 = $('n2').value.trim();
  writeHistory(history);
  enqueue({ sesi: record });
  $('inf').textContent = 'Catatan disimpan pada sesi terakhir.';
}

/* Ketuk dua kali agar riwayat tidak terhapus tanpa sengaja */
function deleteHistory() {
  const button = $('rs');
  if (!button.classList.contains('cf')) {
    button.textContent = 'Yakin? Ketuk lagi';
    button.classList.add('cf');
    resetTimer = setTimeout(resetDeleteButton, CONFIRM_RESET_MS);
    return;
  }
  writeHistory(readHistory().filter(record => !isSameChild(record, session.name)));
  if (session.name) enqueue({ del: session.name });
  renderPanel();
  resetDeleteButton();
  $('inf').textContent = 'Riwayat anak ini sudah dihapus.';
}

function historyLine(record) {
  const games = GAMES.map(game => {
    const r = withDefaults(record.r[game.id]);
    return `${game.name} ${r.b}/${r.t} (dibantu ${r.h}, ${averageTime(r)}, tepat ${accuracy(r)}, salah pilih ${r.ks}, meleset ${r.km})`;
  }).join(', ');
  const notes = record.k1 || record.k2 ? ` | Sebelum: ${record.k1 || '-'}; Sesudah: ${record.k2 || '-'}` : '';
  return `${formatDate(record.t)} Grade ${record.g}: ${games}${notes}`;
}

function summaryText() {
  const mode = CONTROL_MODES.find(m => m.id === session.control);
  const lines = [
    'Ringkasan Teman Belajar',
    `Anak: ${session.name || '-'} | Grade ${session.grade} | Kontrol: ${mode.label}`,
    `Waktu: ${new Date().toLocaleString('id-ID')}`,
    ...currentResults().map(
      ({ game, r }) =>
        `${game.name}: benar pertama ${r.b}/${r.t}, ulang ${r.u}, dibantu ${r.h}, waktu rata-rata ${averageTime(r)}, ketepatan ${accuracy(r)}, salah pilih ${r.ks}, meleset ${r.km}`,
    ),
    `Saran: ${suggestGrade(session.results, session.grade)}`,
    `Kondisi sebelum bermain: ${$('n1').value.trim() || '-'}`,
    `Respons setelah bermain: ${$('n2').value.trim() || '-'}`,
  ];
  const recent = childHistory().slice(-5);
  if (recent.length) lines.push('Riwayat terakhir:', ...recent.map(historyLine));
  return lines.join('\n');
}

function copySummary() {
  const text = summaryText();
  const copied = () => ($('inf').textContent = 'Ringkasan sudah disalin.');
  /* Cadangan untuk HTTP lewat Wi-Fi, di mana Clipboard API tidak tersedia */
  const fallback = () => {
    const area = document.createElement('textarea');
    area.value = text;
    document.body.append(area);
    area.select();
    try {
      document.execCommand('copy');
      copied();
    } catch (e) {
      $('inf').textContent = 'Gagal menyalin.';
    }
    area.remove();
  };
  if (navigator.clipboard) navigator.clipboard.writeText(text).then(copied, fallback);
  else fallback();
}

$('mute').onclick = () => setMuted(!sound.muted);
$('cm').onchange = event => setMuted(event.target.checked);
$('cu').onchange = event => {
  sound.speech = event.target.checked;
  if (!sound.speech) stopSpeaking();
};
$('vl').oninput = event => (sound.volume = event.target.value / 100);
$('pend').onclick = openPanel;
$('cx').onclick = closePanel;
$('pn').onclick = event => {
  if (event.target.id === 'pn') closePanel();
};
document.addEventListener('keydown', trapFocus);
$('sv').onclick = saveNotes;
$('ak').onclick = () => {
  closePanel();
  showSetup();
};
$('rs').onclick = deleteHistory;
$('cp').onclick = copySummary;
