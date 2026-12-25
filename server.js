/* Server Teman Belajar: menyajikan aplikasi dan menyimpan riwayat sesi. Tanpa paket tambahan. */
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const PORT = Number(process.env.PORT) || 3000;
const HOST = process.env.HOST || '127.0.0.1';
const PIN = process.env.PIN || '';
const ON_VERCEL = Boolean(process.env.VERCEL);
const FILE = path.resolve(process.env.DATA_FILE || path.join(__dirname, 'data', 'riwayat.json'));
const TYPES = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript' };

if (!PIN && !['127.0.0.1', 'localhost', '::1'].includes(HOST)) {
  console.error('Untuk dibuka dari perangkat lain, PIN wajib diisi (data anak bersifat pribadi).');
  process.exit(1);
}

/* Berkas rusak sengaja membuat server berhenti, supaya riwayat lama tidak tertimpa */
let data = !ON_VERCEL && fs.existsSync(FILE) ? JSON.parse(fs.readFileSync(FILE, 'utf8')) : [];
const save = next => {
  fs.mkdirSync(path.dirname(FILE), { recursive: true });
  fs.writeFileSync(FILE + '.tmp', JSON.stringify(next, null, 1));
  fs.renameSync(FILE + '.tmp', FILE);
  data = next;
};

const send = (res, code, body = '', type = 'text/plain', extra = {}) => {
  res.writeHead(code, {
    'Content-Type': `${type}; charset=utf-8`,
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
    ...extra,
  });
  res.end(body);
};

const hash = s => crypto.createHash('sha256').update(s).digest();
const allowed = req => {
  if (!PIN) return true;
  const [, b64 = ''] = (req.headers.authorization || '').split(' ');
  const pass = Buffer.from(b64, 'base64').toString().split(':').slice(1).join(':');
  return crypto.timingSafeEqual(hash(pass), hash(PIN));
};

/* Hanya angka dan teks pendek yang diterima, karena nilainya ditampilkan di Panel Pendamping */
const FIELDS = ['b', 'u', 'h', 't', 'w', 'ds', 'dc', 'ks', 'km'];
const text = (v, max) => (typeof v === 'string' ? v.slice(0, max) : '');
const clean = x => {
  if (!x || typeof x.t !== 'string' || Number.isNaN(Date.parse(x.t))) return null;
  if (!text(x.n, 30) || ![1, 2, 3, 4].includes(x.g) || !x.r || typeof x.r !== 'object') return null;
  const r = {};
  for (const game of ['benda', 'warna', 'pola']) {
    if (!x.r[game]) continue;
    r[game] = {};
    for (const f of FIELDS) if (Number.isFinite(x.r[game][f])) r[game][f] = x.r[game][f];
  }
  return {
    t: x.t,
    n: text(x.n, 30),
    g: x.g,
    c: text(x.c, 10),
    r,
    k1: text(x.k1, 2000),
    k2: text(x.k2, 2000),
    ...(x.stop === true && { stop: true }),
  };
};

function api(req, res, url) {
  if (url.pathname === '/api/sesi' && req.method === 'GET') {
    return send(res, 200, JSON.stringify(data), 'application/json');
  }
  if (url.pathname === '/api/sesi' && req.method === 'DELETE') {
    const nama = (url.searchParams.get('n') || '').toLowerCase();
    if (!nama) return send(res, 400);
    save(data.filter(x => x.n.toLowerCase() !== nama));
    return send(res, 204);
  }
  if (url.pathname === '/api/sesi' && req.method === 'POST') {
    if (!(req.headers['content-type'] || '').startsWith('application/json')) return send(res, 415);
    let body = '';
    req.on('data', c => {
      body += c;
      if (body.length > 20000) {
        send(res, 413);
        req.destroy();
      }
    });
    req.on('end', () => {
      if (res.writableEnded) return;
      let x;
      try {
        x = clean(JSON.parse(body));
      } catch {
        x = null;
      }
      if (!x) return send(res, 400);
      try {
        const rest = data.filter(y => y.t !== x.t || y.n !== x.n);
        save([...rest, x].sort((a, b) => a.t.localeCompare(b.t)));
        send(res, 204);
      } catch (e) {
        console.error(e);
        send(res, 500);
      }
    });
    return;
  }
  send(res, 404);
}

function handle(req, res) {
  if (!allowed(req)) {
    return send(res, 401, 'Masukkan PIN', 'text/plain', {
      'WWW-Authenticate': 'Basic realm="Teman Belajar"',
    });
  }
  const url = new URL(req.url, 'http://localhost');
  /* Di Vercel tidak ada penyimpanan berkas persisten: riwayat tetap di peramban masing-masing */
  if (url.pathname.startsWith('/api/')) return ON_VERCEL ? send(res, 501) : api(req, res, url);
  if (req.method !== 'GET' && req.method !== 'HEAD') return send(res, 405);

  /* Hanya index.html, css/, dan js/ yang boleh diambil; .git, data, dan arsip tertutup */
  const p = url.pathname === '/' ? 'index.html' : url.pathname.slice(1);
  if (!/^(index\.html|(css|js)(\/[\w-]+)+\.(css|js))$/.test(p)) return send(res, 404, 'Tidak ditemukan');
  fs.readFile(path.join(__dirname, p), (err, buf) =>
    err ? send(res, 404, 'Tidak ditemukan') : send(res, 200, buf, TYPES[path.extname(p)]),
  );
}

http
  .createServer((req, res) => {
    try {
      handle(req, res);
    } catch (e) {
      console.error(e);
      if (!res.headersSent) send(res, 500);
    }
  })
  .listen(PORT, HOST, () =>
    console.log(`Teman Belajar: http://${HOST === '0.0.0.0' ? 'IP-komputer-ini' : HOST}:${PORT}`),
  );
