/* Navigasi hub, daftar permainan, tombol kembali, dan riwayat peramban (tombol Back HP) */
function nav(s,t){if(cl){cl();cl=null}stopTM();if(window.speechSynthesis)speechSynthesis.cancel();scr=s;$('ttl').textContent=t;
  document.title=s=='hub'?'Teman Belajar':t+' · Teman Belajar';$('back').classList.toggle('h',s=='hub');scrollTo(0,0)}
/* m: 'push' = tambah riwayat, 'rep' = ganti entri sekarang, kosong = tanpa ubah (dari popstate) */
function setH(h,m){try{if(m=='push'){history.pushState({d:dep+1},'','#'+h);dep++}else if(m=='rep')history.replaceState(history.state,'','#'+h)}catch(e){}}
function hub(m){nav('hub','Teman Belajar');cur=null;setH('',m);
  M.innerHTML=`<h1>Ayo belajar</h1><p class="sub">Pilih bidang belajar.</p><div class="hub">${MODS.map(x=>`<button class="card" style="--h:${x.h}" data-m="${x.id}"><span>${x.e}</span>${x.n}</button>`).join('')}</div>`;
  M.querySelectorAll('.card').forEach(b=>b.onclick=()=>mod(b.dataset.m,'push'));M.focus({preventScroll:true})}
function mod(id,m){const x=MODS.find(k=>k.id==id);if(!x)return hub(m);nav('mod',x.n);cur=id;setH(id,m);
  M.innerHTML=`<p class="sub">Pilih permainan.</p><div class="acts">${x.a.map((a,n)=>`<button class="card" style="--h:${x.h}" data-n="${n}"><span>${a[1]}</span>${a[0]}</button>`).join('')}</div>`;
  M.querySelectorAll('.card').forEach(b=>b.onclick=()=>play(x,b.dataset.n,'push'));M.focus({preventScroll:true})}
function play(x,n,m){nav('game',x.n);cur=x.id;setH(x.id+'/'+n,m);x.a[n][2]();M.focus({preventScroll:true})}
/* Alamat: '' = hub, 'kom' = daftar permainan, 'kom/0' = permainan pertama */
function route(h,m){const[id,n]=h.split('/'),x=MODS.find(k=>k.id==id);if(x&&x.a[n])play(x,n,m);else if(x)mod(id,m);else hub(m)}
/* Kembali satu langkah: pakai riwayat peramban bila ada, agar tombol Back HP sejalan */
function goUp(){if(dep>0)history.back();else scr=='game'?mod(cur,'rep'):hub('rep')}
$('back').onclick=goUp;
window.addEventListener('popstate',e=>{dep=(e.state&&e.state.d)||0;route(location.hash.slice(1))});
