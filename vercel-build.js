/* Menyiapkan berkas statis untuk Vercel: disalin ke public/ agar disajikan lewat CDN,
   sementara server.js tetap menangani /api/sesi. */
const fs = require('node:fs');
const path = require('node:path');

const root = __dirname;
const out = path.join(root, 'public');
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });

const copy = (src, dest) => {
  const stat = fs.statSync(src);
  if (stat.isDirectory()) {
    fs.mkdirSync(dest, { recursive: true });
    for (const name of fs.readdirSync(src)) copy(path.join(src, name), path.join(dest, name));
  } else {
    fs.copyFileSync(src, dest);
  }
};

for (const name of ['index.html', 'css', 'js']) copy(path.join(root, name), path.join(out, name));
