/* Panel Pendamping: menu sesi, hasil, saran grade, catatan, riwayat, dan pengaturan suara */
const CONFIRM_RESET_MS = 4000;
const CHART_SESSIONS = SESSION_TARGET;
const BAR_HEIGHT = 72;
let lastFocused = null;
let resetTimer;
let notesOwner = ''; /* sesi pemilik teks di kotak catatan */

/* ---------- Format angka ---------- */
const withDefaults = result => ({ ...newResult(), ...result });
const sumResults = results => {
  const total = newResult();
  for (const result of Object.values(results || {})) {
    const full = withDefaults(result);
    for (const field in total) total[field] += full[field];
  }
  return total;
};
const accuracy = r => (r.dc ? Math.round(100 * (1 - r.ds / r.dc)) + '%' : '-');
const seconds = ms => Math.round(ms / 1000);
const averageTime = r => (r.t ? (r.w / r.t / 1000).toFixed(1) + ' dtk' : '-');
const minutes = ms => `${Math.floor(seconds(ms) / 60)}:${String(seconds(ms) % 60).padStart(2, '0')}`;
const fraction = r => (r.t ? r.b / r.t : 0);
const formatDate = (iso, options) => new Date(iso).toLocaleDateString('id-ID', options);
const modeLabel = id => CONTROL_MODES.find(m => m.id === id)?.label || id || '-';

/* Sesi yang ditampilkan: yang sedang berjalan, atau sesi tersimpan terakhir anak ini */
function shownSession() {
  const history = historyOf(session.name);
  if (session.running) {
    return {
      history,
      number: history.length + 1,
      record: { n: session.name, g: session.grade, c: session.control, r: session.results, ...session.notes },
    };
  }
  return { history, number: history.length, record: history[history.length - 1] || null };
}

const gameRows = record => GAMES.map(game => ({ game, r: withDefaults(record?.r?.[game.id]), played: Boolean(record?.r?.[game.id]) }));

/* ---------- Tampilan ---------- */
function renderChart(history) {
  const sessions = history.slice(-CHART_SESSIONS);
  $('chart').hidden = !sessions.length;
  if (!sessions.length) return;

  const first = history.length - sessions.length + 1;
  const totals = sessions.map(record => sumResults(record.r));
  const sameSize = totals.every(t => t.t && t.t === totals[0].t);
  const many = sessions.length > 8; /* batang sempit di ponsel: label diringkas */
  $('ct').textContent = sameSize ? `Benar pertama dari ${totals[0].t} soal` : 'Benar pertama per sesi';
  $('cv').innerHTML = sessions
    .map((record, i) => {
      const total = totals[i];
      const value = sameSize ? total.b : `${Math.round(100 * fraction(total))}${many ? '' : '%'}`;
      const last = i === sessions.length - 1 ? ' class="last"' : '';
      return `<div${last}><span>${value}</span><i style="height:${Math.round(BAR_HEIGHT * fraction(total))}px"></i><span>${many ? '' : 'S'}${first + i}${record.stop ? '*' : ''}</span></div>`;
    })
    .join('');
  $('cv').setAttribute(
    'aria-label',
    'Grafik benar pertama per sesi: ' + totals.map((t, i) => `sesi ${first + i} ${t.b} dari ${t.t}`).join(', '),
  );
  const notes = [
    many && !sameSize && 'Angka = persen',
    many && 'bawah batang = nomor sesi',
    sessions.some(record => record.stop) && '* sesi tidak selesai',
  ];
  $('cn').textContent = notes.filter(Boolean).join('; ');
}

function renderHistory(history) {
  $('pk').hidden = !history.length;
  $('pb').innerHTML = history
    .map((record, i) => {
      const total = sumResults(record.r);
      const date = formatDate(record.t, { day: 'numeric', month: 'short' });
      const cells = [
        `${i + 1}${record.stop ? '*' : ''}`,
        date,
        record.g,
        `${total.b}/${total.t}`,
        total.h,
        total.t ? minutes(total.w) : '-',
        accuracy(total),
      ];
      return `<tr>${cells.map(cell => `<td>${escapeHtml(cell)}</td>`).join('')}</tr>`;
    })
    .join('');
  $('ps').textContent = history.some(record => record.stop) ? '* sesi tidak selesai' : '';
}

function loadNotes(record) {
  const owner = `${session.name}|${session.running ? 'berjalan' : record?.t || 'kosong'}`;
  if (owner === notesOwner) return;
  notesOwner = owner;
  const source = record || session.notes;
  $('n1').value = source.k1 || '';
  $('n2').value = source.k2 || '';
}

function renderPanel() {
  const { history, number, record } = shownSession();
  $('menu').hidden = !session.running;
  $('jd').textContent = session.paused ? 'Lanjutkan' : 'Jeda';
  $('pt').textContent = session.name ? `Perkembangan ${session.name}` : 'Perkembangan';

  const emptyText = !session.name
    ? 'Belum ada anak yang dipilih. Isi kode anak di layar pengaturan untuk melihat perkembangannya.'
    : !record
      ? `Belum ada sesi untuk ${session.name}. Hasil muncul setelah sesi pertama.`
      : '';
  $('empty').textContent = emptyText;
  $('empty').hidden = !emptyText;
  $('data').hidden = !record;
  loadNotes(record);
  renderHistory(history);
  $('rs').disabled = !history.length;
  if (!record) {
    $('dt').innerHTML = '';
    $('sg').textContent = '';
    return;
  }

  const total = sumResults(record.r);
  $('st1').textContent = total.t ? `${total.b}/${total.t}` : '-';
  $('st2').textContent = `Grade ${record.g}`;
  $('st3').textContent = total.t ? minutes(total.w) : '-';
  renderChart(history);

  const status = session.running ? ' (berjalan)' : record.stop ? ' (tidak selesai)' : '';
  $('sn').textContent = `Sesi ${number}${status}`;
  const rows = gameRows(record);
  $('tb').innerHTML = rows
    .map(({ game, r, played }) => {
      const cells = played ? [`${r.b}/${r.t}`, r.h, r.t ? `${seconds(r.w)} dtk` : '-'] : ['-', '-', '-'];
      return `<tr><th scope="row">${game.short}</th>${cells.map(cell => `<td>${cell}</td>`).join('')}</tr>`;
    })
    .join('');
  $('err').textContent = `Salah pilih ${total.ks} (pemahaman), meleset ${total.km} (kendali gerak)`;
  $('dt').innerHTML = rows
    .map(({ game, r }) => {
      const cells = [game.short, r.u, averageTime(r), accuracy(r), r.ks, r.km];
      return `<tr>${cells.map(cell => `<td>${cell}</td>`).join('')}</tr>`;
    })
    .join('');
  $('sg').textContent = `${sessionLabel(number)}. ${suggestGrade(record.r || {}, record.g)}`;
}

/* ---------- Buka dan tutup ---------- */
function resetDeleteButton() {
  clearTimeout(resetTimer);
  $('rs').textContent = 'Hapus riwayat anak';
  $('rs').classList.remove('cf');
}

/* Selama menu terbuka atau dijeda, permainan beku */
function updateFreeze() {
  const freeze = session.running && (session.paused || !$('pn').hidden);
  document.body.classList.toggle('jeda', freeze);
  if (freeze) {
    controls.hold?.(false);
    stopSpeaking();
  }
  setFrozen(freeze);
}

function openPanel() {
  if (!$('pn').hidden) return;
  lastFocused = document.activeElement;
  $('pn').hidden = false;
  updateFreeze();
  renderPanel();
  $('inf').textContent = '';
  $('more').open = false;
  resetDeleteButton();
  $('pn').scrollTop = 0;
  $('cx').focus({ preventScroll: true });
}

function closePanel() {
  $('pn').hidden = true;
  resetDeleteButton();
  updateFreeze();
  updateSessionNumber();
  lastFocused?.focus?.({ preventScroll: true });
}

function togglePause() {
  session.paused = !session.paused;
  closePanel();
  showPauseVeil();
}

/* Fokus keyboard tetap berada di dalam dialog */
function trapFocus(event) {
  if ($('pn').hidden) return;
  if (event.key === 'Escape') {
    closePanel();
    return;
  }
  if (event.key !== 'Tab') return;
  const items = [...$('pn').querySelectorAll('button,input,textarea,summary')].filter(
    item => !item.disabled && item.getClientRects().length,
  );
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
  $('cm').checked = muted;
  if ($('sp')) $('sp').innerHTML = icon(muted ? 'mute' : 'sound');
  if (muted) stopSpeaking();
}

const typedNotes = () => ({ k1: $('n1').value.trim(), k2: $('n2').value.trim() });

function saveNotes() {
  if (session.running) {
    session.notes = typedNotes();
    $('inf').textContent = 'Catatan disimpan bersama sesi ini.';
    return;
  }
  const history = readHistory();
  const record = history.filter(item => session.name && isSameChild(item, session.name)).pop();
  if (!record) {
    $('inf').textContent = 'Belum ada sesi untuk anak ini. Catatan ikut disimpan pada sesi berikutnya.';
    session.notes = typedNotes();
    return;
  }
  Object.assign(record, typedNotes());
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
  notesOwner = '';
  renderPanel();
  resetDeleteButton();
  $('inf').textContent = 'Riwayat anak ini sudah dihapus.';
}

function gameSummary({ game, r, played }) {
  if (!played) return `${game.name}: belum dimainkan`;
  return `${game.name}: benar pertama ${r.b}/${r.t}, ulang ${r.u}, dibantu ${r.h}, waktu rata-rata ${averageTime(r)}, ketepatan ${accuracy(r)}, salah pilih ${r.ks}, meleset ${r.km}`;
}

function historyLine(record, number) {
  const games = gameRows(record).map(gameSummary).join('; ');
  const notes = record.k1 || record.k2 ? ` | Sebelum: ${record.k1 || '-'}; Sesudah: ${record.k2 || '-'}` : '';
  const stopped = record.stop ? ' (tidak selesai)' : '';
  return `Sesi ${number}${stopped}, ${formatDate(record.t)}, Grade ${record.g}: ${games}${notes}`;
}

function summaryText() {
  const { history, number, record } = shownSession();
  const notes = typedNotes();
  const lines = ['Ringkasan Teman Belajar, SLB Muhammadiyah Licin', `Kode anak: ${session.name || '-'}`];
  if (!record) {
    lines.push('Belum ada sesi.');
  } else {
    const status = session.running ? ' (berjalan)' : record.stop ? ' (tidak selesai)' : '';
    lines.push(
      `${sessionLabel(number)}${status} | Grade ${record.g} (${GRADES[record.g].label}) | Kontrol: ${modeLabel(record.c)}`,
      `Waktu: ${record.t ? new Date(record.t).toLocaleString('id-ID') : new Date().toLocaleString('id-ID')}`,
      ...gameRows(record).map(gameSummary),
      `Saran: ${suggestGrade(record.r || {}, record.g)}`,
    );
  }
  lines.push(`Kondisi sebelum bermain: ${notes.k1 || '-'}`, `Respons setelah bermain: ${notes.k2 || '-'}`);
  const recent = history.slice(-5);
  if (recent.length) {
    const first = history.length - recent.length + 1;
    lines.push('Riwayat terakhir:', ...recent.map((item, i) => historyLine(item, first + i)));
  }
  return lines.join('\n');
}

function copySummary() {
  const text = summaryText();
  const copied = () => ($('inf').textContent = 'Ringkasan sudah disalin.');
  /* Cadangan untuk HTTP lewat Wi-Fi, di mana Clipboard API tidak tersedia */
  const fallback = () => {
    const area = document.createElement('textarea');
    area.value = text;
    $('pn').append(area);
    area.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch (e) {
      /* tidak didukung */
    }
    area.remove();
    if (ok) copied();
    else $('inf').textContent = 'Gagal menyalin.';
  };
  if (navigator.clipboard) navigator.clipboard.writeText(text).then(copied, fallback);
  else fallback();
}

$('plogo').innerHTML = icon('logo');
$('cm').onchange = event => setMuted(event.target.checked);
$('cu').onchange = event => {
  sound.speech = event.target.checked;
  if (!sound.speech) stopSpeaking();
};
$('vl').oninput = event => (sound.volume = event.target.value / 100);
$('cx').onclick = closePanel;
$('jd').onclick = togglePause;
$('ak').onclick = () => {
  closePanel();
  stopSession();
  openPanel(); /* langsung tampil agar pendamping bisa menulis catatan */
};
$('us').onclick = () => {
  if (session.locked) {
    $('inf').textContent = 'Uji stik tersedia setelah sesi selesai atau dihentikan.';
    return;
  }
  closePanel();
  showStickTest();
};
/* Catatan yang diketik saat sesi berjalan tidak boleh hilang meski tombol simpan terlewat */
[$('n1'), $('n2')].forEach(
  area =>
    (area.oninput = () => {
      if (session.running) session.notes = typedNotes();
    }),
);
document.addEventListener('keydown', trapFocus);
$('sv').onclick = saveNotes;
$('rs').onclick = deleteHistory;
$('cp').onclick = copySummary;
