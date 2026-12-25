/* Ikon SVG garis yang seragam (menggantikan emoji) */
const ICON_PATHS = {
  logo: '<circle cx="7" cy="7" r="4"/><rect x="13" y="3" width="8" height="8" rx="1"/><path d="M12 13l5 8H7z"/>',
  check: '<path d="M5 12l5 5 9-10"/>',
  hand: '<path d="M9 12V5a2 2 0 0 1 4 0v6l5 1.5a2 2 0 0 1 1.5 2.3L18.5 21H11l-5-6c-1-1.5 1-3 3-1"/>',
  stick: '<rect x="2" y="7" width="20" height="11" rx="4"/><path d="M7 10v5M4.5 12.5h5M16 12.5h.1"/>',
  button: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/>',
  keyboard:
    '<rect x="2" y="6" width="20" height="12" rx="2"/><path d="M6 10h.1M10 10h.1M14 10h.1M18 10h.1M7 14h10"/>',
  lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  sound: '<path d="M4 9h4l5-4v14l-5-4H4zM17 9a4 4 0 0 1 0 6"/>',
  mute: '<path d="M4 9h4l5-4v14l-5-4H4zM17 9.5l5 5M22 9.5l-5 5"/>',
};

const icon = (name, className = 'ico') =>
  `<svg class="${className}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON_PATHS[name]}</svg>`;

/* Gambar stik: 4 tombol biru tersusun silang di kiri, 1 analog di kanan.
   Tiap bagian diberi data-part agar layar uji stik bisa menyorotnya. */
const stickPicture = (className, width) =>
  `<svg class="${className}" viewBox="0 0 92 46" width="${width}" role="img" aria-label="Stik modifikasi: empat tombol di kiri, satu analog di kanan">
    <rect x="1" y="3" width="90" height="40" rx="10" style="fill:var(--stick-body)"/>
    <g style="fill:var(--stick-blue)">
      <circle data-part="kiri" cx="12" cy="23" r="5"/><circle data-part="atas" cx="22" cy="13" r="5"/>
      <circle data-part="kanan" cx="32" cy="23" r="5"/><circle data-part="bawah" cx="22" cy="33" r="5"/>
      <circle data-part="analog" cx="68" cy="23" r="12"/>
    </g></svg>`;
