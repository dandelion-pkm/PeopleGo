/* Panel Pendamping: hasil sesi, saran grade, catatan sebelum/sesudah, riwayat, suara */
function setMute(v){P.mute=v;$('mute').textContent=v?'🔇':'🔊';$('mute').setAttribute('aria-pressed',v);$('mute').setAttribute('aria-label',v?'Aktifkan suara':'Bisukan suara');$('cm').checked=v;if(v&&window.speechSynthesis)speechSynthesis.cancel();setPad()}
$('mute').onclick=()=>setMute(!P.mute);$('cm').onchange=e=>setMute(e.target.checked);
$('cu').onchange=e=>{P.ucap=e.target.checked;if(!P.ucap&&window.speechSynthesis)speechSynthesis.cancel()};
$('vl').oninput=e=>{P.vol=e.target.value/100;setPad()};
const z=s=>({b:0,u:0,h:0,t:0,w:0,ds:0,dc:0,ks:0,km:0,...s});
const tot=res=>{const a=z();for(const k in res){const s=z(res[k]);for(const f in a)a[f]+=s[f]}return a};
const tep=s=>s.dc?Math.round(100*(1-s.ds/s.dc))+'%':'-',wk=s=>s.t?(s.w/s.t/1000).toFixed(1)+' dtk':'-',pc=s=>s.t?Math.round(100*s.b/s.t):0;
const rows=()=>GAMES.map(g=>{const s=z(SS.res[g.id]);return[g.n,s.b+'/'+s.t,s.u,s.h,wk(s),tep(s),s.ks+' / '+s.km]});
const mine=()=>RW().filter(x=>x.n.toLowerCase()==SS.nama.toLowerCase());
const hist=x=>`${new Date(x.t).toLocaleDateString('id-ID')} Grade ${x.g}: `+GAMES.map(g=>{const s=z(x.r[g.id]);return`${g.n} ${s.b}/${s.t} (dibantu ${s.h}, ${wk(s)}, tepat ${tep(s)}, salah pilih ${s.ks}, meleset ${s.km})`}).join(', ')+(x.k1||x.k2?` | Sebelum: ${x.k1||'-'}; Sesudah: ${x.k2||'-'}`:'');
function prog(){const m=mine().slice(-10);$('pk').hidden=!m.length;if(!m.length)return;const A=m.map(x=>tot(x.r)),n=m.length,W=n*32;
  $('pb').innerHTML=m.map((x,i)=>`<tr><td>${new Date(x.t).toLocaleDateString('id-ID',{day:'numeric',month:'short'})}</td><td>${x.g}</td><td>${pc(A[i])}%</td><td>${A[i].h}</td><td>${wk(A[i])}</td><td>${tep(A[i])}</td></tr>`).join('');
  $('tr').textContent=n>1?`Benar pertama: ${pc(A[0])}% pada sesi pertama, ${pc(A[n-1])}% pada sesi terakhir (${n} sesi).`:'Baru 1 sesi tersimpan. Grafik muncul setelah 2 sesi.';
  $('cv').innerHTML=n>1?`<svg viewBox="0 0 ${W} 136" role="img" aria-label="Grafik persen benar pertama per sesi"><line x1="0" y1="112" x2="${W}" y2="112" stroke="#111" stroke-width="2"/>`+A.map((a,i)=>{const h=Math.round(pc(a)*.96);return`<rect x="${i*32}" y="${112-h}" width="24" height="${h}" fill="#D32F2F" stroke="#111" stroke-width="2"/><text x="${i*32+12}" y="128" font-size="12" text-anchor="middle" fill="#111">${pc(a)}</text>`}).join('')+'</svg>':''}
const fill=()=>{$('who').textContent=SS.nama?`${SS.nama} · Grade ${SS.gr}`:'Belum ada sesi';
  $('tb').innerHTML=rows().map(r=>`<tr>${r.map(c=>`<td>${c}</td>`).join('')}</tr>`).join('');$('sg').textContent=saran();
  const m=mine();$('rw').textContent=m.length?`Riwayat ${SS.nama}: ${m.length} sesi tersimpan.`:'';prog()};
let lastF=null,rsT;
const rsReset=()=>{clearTimeout(rsT);$('rs').textContent='Hapus riwayat anak';$('rs').classList.remove('cf')};
function openP(){lastF=document.activeElement;fill();$('inf').textContent='';rsReset();$('pn').hidden=false;$('cx').focus()}
function closeP(){$('pn').hidden=true;rsReset();if(lastF&&lastF.focus)lastF.focus()}
$('pend').onclick=openP;$('cx').onclick=closeP;$('pn').onclick=e=>{if(e.target.id=='pn')closeP()};
document.addEventListener('keydown',e=>{if($('pn').hidden)return;if(e.key=='Escape')return closeP();if(e.key!='Tab')return;
  const f=[...$('pn').querySelectorAll('button,input,textarea')],a=f[0],z=f[f.length-1];
  if(e.shiftKey&&document.activeElement==a){e.preventDefault();z.focus()}else if(!e.shiftKey&&document.activeElement==z){e.preventDefault();a.focus()}});
$('sv').onclick=()=>{const a=RW();let i=-1;a.forEach((x,j)=>{if(x.n.toLowerCase()==SS.nama.toLowerCase())i=j});
  if(i<0){$('inf').textContent='Belum ada sesi selesai untuk anak ini.';return}a[i].k1=$('n1').value.trim();a[i].k2=$('n2').value.trim();wr(a);kirim({sesi:a[i]});$('inf').textContent='Catatan disimpan pada sesi terakhir.'};
$('ak').onclick=()=>{closeP();setup()};
$('rs').onclick=()=>{if(!$('rs').classList.contains('cf')){$('rs').textContent='Yakin? Ketuk lagi';$('rs').classList.add('cf');rsT=setTimeout(rsReset,4000);return}
  wr(RW().filter(x=>x.n.toLowerCase()!=SS.nama.toLowerCase()));if(SS.nama)kirim({del:SS.nama});fill();rsReset();$('inf').textContent='Riwayat anak ini sudah dihapus.'};
$('cp').onclick=()=>{const m=mine().slice(-5),t=`Ringkasan Teman Belajar\nAnak: ${SS.nama||'-'} | Grade ${SS.gr} | Kontrol: ${CTL.find(c=>c[0]==SS.ctl)[2]}\nWaktu: ${new Date().toLocaleString('id-ID')}\n`+
  rows().map(r=>`${r[0]}: benar pertama ${r[1]}, ulang ${r[2]}, dibantu ${r[3]}, waktu rata-rata ${r[4]}, ketepatan ${r[5]}, salah pilih ${r[6].split(' / ')[0]}, meleset ${r[6].split(' / ')[1]}`).join('\n')+`\nSaran: ${saran()}\nKondisi sebelum bermain: ${$('n1').value.trim()||'-'}\nRespons setelah bermain: ${$('n2').value.trim()||'-'}`+(m.length?'\nRiwayat terakhir:\n'+m.map(hist).join('\n'):'');
  const ok=()=>$('inf').textContent='Ringkasan sudah disalin.',fb=()=>{const a=document.createElement('textarea');a.value=t;document.body.append(a);a.select();try{document.execCommand('copy');ok()}catch(e){$('inf').textContent='Gagal menyalin.'}a.remove()};
  navigator.clipboard?navigator.clipboard.writeText(t).then(ok,fb):fb()};
