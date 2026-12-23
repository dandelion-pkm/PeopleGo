/* ALUR PENGGUNAAN: pendamping isi nama -> pilih grade -> layar dikunci -> 3 game berurutan -> hasil. */
const SS={nama:'',gr:4,ctl:'seret',gi:0,res:{},lk:0};
const CTL=[['seret','👆','Sentuh / mouse (seret)'],['ketuk','🔘','Tombol besar'],['keyboard','⌨️','Keyboard'],['gamepad','🎮','Gamepad']];
const GAMES=[{id:'benda',n:'Cocokkan Bentuk',e:'▲●■',say:'Kita cocokkan bentuk. Pindahkan benda ke tempat yang sama.',run:()=>matchGame('benda')},
 {id:'warna',n:'Cocokkan Warna',e:'●',say:'Kita cocokkan warna. Masukkan bola ke wadah yang warnanya sama.',run:()=>matchGame('warna')},
 {id:'pola',n:'Ikuti Pola',e:'〰',say:'Kita ikuti jalur. Gerakkan bola mengikuti garis sampai ujung.',run:polaGame}];
const RW=()=>{try{return JSON.parse(localStorage.getItem('tb_riwayat')||'[]')}catch(e){return[]}},wr=a=>{try{localStorage.setItem('tb_riwayat',JSON.stringify(a))}catch(e){}};
function stopAll(){if(cl){cl();cl=null}stopTM();HK={};if(window.speechSynthesis)speechSynthesis.cancel()}
/* Pengunci layar: layar penuh, tombol Back dan menu salin dimatikan, hanya tombol gembok (tahan 2 detik) atau Ctrl+Shift+L membuka menu pendamping */
function lock(){if(SS.lk)return;SS.lk=1;document.body.classList.add('lk');try{history.pushState({lk:1},'','#main')}catch(e){}
  try{const f=document.documentElement;f.requestFullscreen&&f.requestFullscreen().catch(()=>{})}catch(e){}try{navigator.wakeLock&&navigator.wakeLock.request('screen').then(w=>SS.wl=w).catch(()=>{})}catch(e){}}
function unlock(){SS.lk=0;document.body.classList.remove('lk');try{if(document.fullscreenElement)document.exitFullscreen()}catch(e){}try{SS.wl&&SS.wl.release()}catch(e){}}
window.addEventListener('popstate',()=>{if(SS.lk)try{history.pushState({lk:1},'','#main')}catch(e){}});
window.addEventListener('beforeunload',e=>{if(SS.lk){e.preventDefault();e.returnValue=''}});
document.addEventListener('contextmenu',e=>{if(SS.lk)e.preventDefault()});
let kt;const kb=$('kunci'),kst=()=>{clearTimeout(kt);kb.classList.remove('hd')};
kb.onpointerdown=e=>{e.preventDefault();kb.classList.add('hd');kt=setTimeout(()=>{kst();openP()},1800)};['pointerup','pointerleave','pointercancel'].forEach(v=>kb.addEventListener(v,kst));
/* Kontrol keyboard dan gamepad diteruskan ke penangan HK milik game yang sedang jalan */
document.addEventListener('keydown',e=>{if(e.ctrlKey&&e.shiftKey&&e.key.toLowerCase()=='l'){e.preventDefault();return openP()}
  if(!SS.lk||!$('pn').hidden||SS.ctl!='keyboard')return;const k=e.key;if(k==' '||k.startsWith('Arrow'))e.preventDefault();if(e.repeat)return;
  if(k=='ArrowRight'||k=='ArrowDown')HK.mv&&HK.mv(1);if(k=='ArrowLeft'||k=='ArrowUp')HK.mv&&HK.mv(-1);
  if(k=='Enter'||k==' '||k=='ArrowRight'){HK.ok&&HK.ok();HK.hold&&HK.hold(1)}if(/^[1-3]$/.test(k))HK.pick&&HK.pick(+k-1)});
document.addEventListener('keyup',e=>{if(HK.hold&&['Enter',' ','ArrowRight'].includes(e.key))HK.hold(0)});
/* Gamepad: analog = kursor, L1/L2/R1/R2 = tombol aksi (klik, tahan untuk menyeret), D-pad = pindah pilihan.
   Peramban tidak bisa menggerakkan mouse komputer, jadi kursornya digambar di dalam aplikasi. */
const AKSI=[4,5,6,7],kr=document.createElement('div');
kr.style.cssText='position:fixed;width:56px;height:56px;margin:-28px 0 0 -28px;border:7px solid #111;border-radius:50%;background:rgba(211,47,47,.6);box-shadow:0 0 0 4px #fff;pointer-events:none;z-index:50;display:none';
document.body.append(kr);
let gp0={},kx=innerWidth/2,ky=innerHeight/2,tl=0,drag=null;
(function poll(now=0){const dt=Math.min(50,now-tl);tl=now;const g=navigator.getGamepads?[...navigator.getGamepads()].find(Boolean):null;
  if(g&&SS.lk&&SS.ctl=='gamepad'&&$('pn').hidden){const b=i=>!!(g.buttons[i]&&g.buttons[i].pressed),dz=v=>Math.abs(v||0)>.2?v:0,x=dz(g.axes[0]),y=dz(g.axes[1]),
    l=b(14)||b(12),r=b(15)||b(13),a=AKSI.some(b),ev=()=>({clientX:kx,clientY:ky});
    if(x||y){kx=Math.min(innerWidth,Math.max(0,kx+x*dt*.5));ky=Math.min(innerHeight,Math.max(0,ky+y*dt*.5));kr.style.display='block';if(drag)drag.move(ev())}
    if((r&&!gp0.r)||(l&&!gp0.l)){kr.style.display='none';HK.mv&&HK.mv(r?1:-1)}
    kr.style.left=kx+'px';kr.style.top=ky+'px';
    if(a!=!!gp0.a){const kursor=kr.style.display!='none';
      if(a&&kursor){const t=document.elementFromPoint(kx,ky),btn=t&&t.closest('button');if(btn&&btn.id!='kunci')btn.click();else if(HK.cur&&HK.cur.down(ev()))drag=HK.cur}
      else if(a){HK.ok&&HK.ok();HK.hold&&HK.hold(1)}
      else{if(drag)drag.up();drag=null;HK.hold&&HK.hold(0)}}
    gp0={l,r,a}}
  else{kr.style.display='none';gp0={};drag=null}
  requestAnimationFrame(poll)})();

function setup(){unlock();stopAll();$('ttl').textContent='Teman Belajar';
  M.innerHTML=`<h1>Teman Belajar</h1><p class="sub">Pendamping: isi nama, pilih grade, lalu tekan Mulai. Layar akan dikunci.</p>
  <label class="fld">Nama atau kode anak (pakai kode agar privasi terjaga)<input id="nm" maxlength="30" autocomplete="off" value="${esc(SS.nama)}"></label>
  <p class="sub"><b>Grade anak</b></p><div class="gr" id="gg">${[4,3,2,1].map(g=>`<button data-v="${g}" aria-pressed="${g==SS.gr}"><b>Grade ${g}</b><small>${GR[g].d}</small></button>`).join('')}</div>
  <p class="sub"><b>Cara bermain</b></p><div class="gr" id="cc">${CTL.map(c=>`<button data-v="${c[0]}" aria-pressed="${c[0]==SS.ctl}"><span aria-hidden="true">${c[1]}</span>${c[2]}</button>`).join('')}</div>
  <p id="er" role="alert"></p><button class="pr" id="go">Mulai</button>`;
  const grp=(id,fn)=>$(id).querySelectorAll('button').forEach(b=>b.onclick=()=>{fn(b.dataset.v);$(id).querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x==b))});
  grp('gg',v=>SS.gr=+v);grp('cc',v=>SS.ctl=v);
  $('go').onclick=()=>{const n=$('nm').value.trim();if(!n){$('er').textContent='Isi nama atau kode anak dulu.';$('nm').focus();return}SS.nama=n;start()}}
function start(){SS.gi=0;SS.res={};ac();lock();next()}
function nextGame(){SS.gi++;next()}
function next(){stopAll();const g=GAMES[SS.gi];if(!g)return finish();$('ttl').textContent=g.n;
  if(GR[SS.gr].intro!='tiap'&&SS.gi>0)return g.run();
  const go=()=>{stopAll();g.run()};
  M.innerHTML=`<div class="end"><div class="b5" aria-hidden="true">${g.e}</div><h1>${g.n}</h1><div class="ins" style="justify-content:center"><p style="text-align:center">${g.say}</p></div><button class="pr" id="mu">Mulai</button></div>`;
  $('mu').onclick=go;HK.ok=go;later(()=>say(g.say),500);$('mu').focus({preventScroll:true})}
function finish(){stopAll();$('ttl').textContent='Selesai';const a=RW();a.push({t:new Date().toISOString(),n:SS.nama,g:SS.gr,c:SS.ctl,r:SS.res});wr(a.slice(-200));kirim({sesi:a[a.length-1]});
  snd('e');later(()=>say(`Selesai! Hebat, ${SS.nama}!`),900);
  M.innerHTML=`<div class="end"><div class="b5" style="color:var(--ac)" aria-hidden="true">★★★</div><h1>Selesai! ${esc(SS.nama)} hebat!</h1><div class="row"><button class="pr" id="ag">Main lagi</button><button id="sl">Selesai</button></div><p class="sub">Pendamping: tekan Selesai untuk membuka layar dan melihat hasil di Panel Pendamping.</p></div>`;
  $('sl').onclick=setup;$('ag').onclick=start;HK.ok=start;$('ag').focus({preventScroll:true})}