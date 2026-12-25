/* Riwayat sesi: disimpan di localStorage dan disinkronkan ke server Node.
   Perubahan diantre agar tidak hilang saat server tidak terjangkau.
   Nama field riwayat sengaja pendek dan tidak boleh diganti (dipakai data lama):
   t waktu, n nama, g grade, c kontrol, r hasil, k1 catatan sebelum, k2 catatan sesudah,
   stop true bila sesi dihentikan sebelum selesai (data lama tidak punya field ini) */
const HISTORY_KEY = 'tb_riwayat';
const QUEUE_KEY = 'tb_antre';
const MIGRATED_KEY = 'tb_migrasi';
const HISTORY_LIMIT = 200;
const SYNC_INTERVAL_MS = 15000;
/* Vercel tidak menyimpan riwayat di server, jadi pakai localStorage saja */
const ONLINE = location.protocol.startsWith('http') && !location.hostname.endsWith('.vercel.app');
let syncing = false;

const readList = key => {
  try {
    return JSON.parse(localStorage.getItem(key) || '[]');
  } catch (e) {
    return [];
  }
};
const writeList = (key, list) => {
  try {
    localStorage.setItem(key, JSON.stringify(list));
  } catch (e) {
    /* penyimpanan penuh atau dimatikan */
  }
};

const readHistory = () => readList(HISTORY_KEY);
const writeHistory = history => writeList(HISTORY_KEY, history.slice(-HISTORY_LIMIT));
const isSameChild = (record, name) => record.n.toLowerCase() === name.toLowerCase();
const historyOf = code => (code ? readHistory().filter(record => isSameChild(record, code)) : []);
const SESSION_TARGET = 12; /* proposal: 6 minggu x 2 sesi */
const sessionLabel = number =>
  number > SESSION_TARGET ? `Sesi ${number} (target ${SESSION_TARGET})` : `Sesi ${number} dari ${SESSION_TARGET}`;

function sendChange(change) {
  if (change.del !== undefined) {
    return fetch('api/sesi?n=' + encodeURIComponent(change.del), { method: 'DELETE' });
  }
  return fetch('api/sesi', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(change.sesi),
  });
}

async function sync() {
  if (syncing || !ONLINE) return;
  syncing = true;
  try {
    let change;
    while ((change = readList(QUEUE_KEY)[0])) {
      const response = await sendChange(change);
      /* 400 dan 413 tidak akan pernah berhasil, jadi dibuang dari antrean */
      if (!response.ok && response.status !== 400 && response.status !== 413) return;
      writeList(QUEUE_KEY, readList(QUEUE_KEY).slice(1));
    }
    const response = await fetch('api/sesi');
    if (response.ok) {
      const history = await response.json();
      if (!readList(QUEUE_KEY).length) writeHistory(history);
    }
  } catch (e) {
    /* server mati: dicoba lagi nanti */
  } finally {
    syncing = false;
  }
}

const enqueue = change => {
  writeList(QUEUE_KEY, [...readList(QUEUE_KEY), change]);
  sync();
};

/* Sekali saja: riwayat lama di perangkat ini ikut dikirim ke server */
function migrateLocalHistory() {
  try {
    if (!ONLINE || localStorage.getItem(MIGRATED_KEY)) return;
    writeList(QUEUE_KEY, [...readList(QUEUE_KEY), ...readHistory().map(sesi => ({ sesi }))]);
    localStorage.setItem(MIGRATED_KEY, '1');
  } catch (e) {
    /* localStorage tidak tersedia */
  }
}

migrateLocalHistory();
sync();
setInterval(sync, SYNC_INTERVAL_MS);
window.addEventListener('online', sync);
