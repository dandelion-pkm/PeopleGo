/* ALUR GAME: 3 jenis game (Cocokkan Bentuk, Cocokkan Warna, Ikuti Pola). Isinya mengikuti GR[grade]. */
const COL={merah:['Merah','#D32F2F','#fff'],putih:['Putih','#fff','#111'],hitam:['Hitam','#111','#fff']};
const SHP={bola:['Bola','<circle cx="50" cy="50" r="40"'],kotak:['Kotak','<rect x="12" y="12" width="76" height="76" rx="8"'],segitiga:['Segitiga','<polygon points="50,10 92,86 8,86"']};
const shp=(k,f,d)=>`<svg viewBox="0 0 100 100" aria-hidden="true">${SHP[k][1]} fill="${f}" stroke="#111" stroke-width="5" stroke-linejoin="round"${d?' stroke-dasharray="9 7"':''}/></svg>`;
const PATHS=['M60 150L540 150','M70 220C170 40 270 40 320 150S470 270 530 90','M40 150C90 40 140 40 190 150S290 260 340 150S440 40 490 150','M40 250L170 50L300 250L430 50L560 250'];
const good=()=>{const t='Benar! Hebat!';$('sm').textContent=t;$('sx').textContent='★';snd('b');later(()=>say(t),500)};
const oops=()=>{$('sm').textContent='Coba lagi';$('sx').textContent='';snd('c');say('Coba lagi')};
const decor=l=>{let s='';
 if(l>=2)s+='<g fill="none" stroke="#111" stroke-width="2" stroke-opacity=".3"><rect x="1%" y="2%" width="98%" height="96%" rx="12"/><line x1="50%" y1="2%" x2="50%" y2="98%"/><circle cx="50%" cy="50%" r="14%"/></g>';
 if(l>=1)s+='<svg x="2%" y="55%" width="64" height="100" viewBox="0 0 64 100"><circle cx="32" cy="14" r="12" fill="#fff" stroke="#111" stroke-width="4"/><rect x="14" y="30" width="36" height="38" rx="10" fill="#D32F2F" stroke="#111" stroke-width="4"/><path d="M22 70V96M42 70V96" stroke="#111" stroke-width="6" stroke-linecap="round"/></svg>';
 if(l>=3)s+='<svg x="87%" y="10%" width="12%" height="80%" viewBox="0 0 60 200" preserveAspectRatio="none"><path d="M6 6H54V194H6Z" fill="none" stroke="#111" stroke-width="6"/><path d="M6 50H54M6 100H54M6 150H54M30 6V194" stroke="#111" stroke-width="1.5" stroke-opacity=".4"/></svg>';
 return`<svg class="dc" aria-hidden="true">${s}</svg>`};
function arena(){M.innerHTML=`<div class="ins"><p id="ip"></p><button id="sp" aria-label="Dengarkan instruksi">🔈</button></div><div class="fb"><span id="sm" aria-live="polite"></span><span id="sx"></span></div><div id="ar"></div><div class="row" id="kb"></div><div class="dt" id="dt"></div>`;$('sp').onclick=()=>say($('ip').textContent)}

/* Game 1 dan 2: pindahkan bola/benda ke tujuan yang cocok. Kontrol: seret, tombol besar, keyboard, gamepad. */
function matchGame(id){const G=GR[SS.gr],R=SS.res[id]={b:0,u:0,h:0,t:0,w:0,ds:0,dc:0,ks:0,km:0},TB=id=='warna'?COL:SHP,ks=Object.keys(TB);
  let r=0,k=0,T,P,tc,els,it,hd,bad,lk,sel,ar,sz,a0,c,W,H,t0,lastD;
  const tm=()=>Math.min(60000,Date.now()-t0);
  const d=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),cp=(v,a,b)=>Math.min(Math.max(v,a),b);
  const put=(e,p,u)=>Object.assign(e.style,{width:u+'px',height:u+'px',left:p.x-u/2+'px',top:p.y-u/2+'px'});
  const mk=(cls,h)=>{const e=document.createElement('div');e.className='a '+cls;e.innerHTML=h||'';ar.append(e);return e};
  const nm=x=>TB[x][0].toLowerCase(),txt=()=>(G.steps>1?`Langkah ${k+1}. `:'')+(id=='warna'?`Masukkan bola ${nm(P[k])} ke wadah ${nm(P[k])}.`:`Letakkan ${nm(P[k])} ke tempat yang sama.`);
  const mark=()=>{if(SS.ctl=='keyboard'||SS.ctl=='gamepad')els.forEach((e,i)=>e.classList.toggle('sel',i==sel))};
  const hand=()=>{if(hd)hd.remove();const i=T.indexOf(P[k]);hd=mk('hn','👉');Object.assign(hd.style,{left:tc[i].x-sz/2-72+'px',top:tc[i].y-32+'px'})};
  const adv=()=>{k++;if(k<P.length)piece();else if(++r<G.rounds)round();else nextGame()};
  function round(){T=sh(ks).slice(0,G.tg);P=sh(T).slice(0,G.steps);k=0;piece()}
  function piece(){const key=P[k],n=T.length;bad=0;lk=0;sel=0;hd=null;t0=Date.now();lastD=null;ar=$('ar');ar.innerHTML=decor(G.dc);W=ar.clientWidth;H=ar.clientHeight;sz=n>2?100:n==2?120:140;
    tc=T.map((_,i)=>({x:W*.76,y:H*(i+1)/(n+1)}));a0=c={x:W*.22,y:H/2};
    els=T.map(x=>{const e=mk('tj',id=='warna'?TB[x][0]:shp(x,'#fff',1));if(id=='warna')Object.assign(e.style,{background:TB[x][1],color:TB[x][2],border:'5px solid #111'});return e});els.forEach((e,i)=>put(e,tc[i],sz));
    it=mk('bd',id=='warna'?shp('bola',COL[key][1]):shp(key,'#D32F2F'));put(it,a0,100);
    $('ip').textContent=txt();$('sm').textContent='';$('sx').textContent='';dots(r*G.steps+k,G.rounds*G.steps);snd('i');if(G.v)later(()=>say(txt()),600);
    if(G.cue==0)hand();mark();
    HK={mv:v=>{if(!lk){sel=(sel+v+n)%n;mark()}},ok:()=>pick(sel),pick:i=>{if(i<n)pick(i)}};
    $('kb').innerHTML='';if(SS.ctl=='ketuk')T.forEach((x,i)=>{const b=document.createElement('button');b.className='kb';b.setAttribute('aria-label',TB[x][0]);
      if(id=='warna'){b.textContent=TB[x][0];Object.assign(b.style,{background:TB[x][1],color:TB[x][2]})}else b.innerHTML=shp(x,'#fff');b.onclick=()=>pick(i);$('kb').append(b)});
    if(SS.ctl=='seret'||SS.ctl=='gamepad'){let off=null,mv=0;
      const down=e=>{if(lk)return false;const q=rel(e);off={x:q.x-c.x,y:q.y-c.y};mv=0;it.classList.add('g');return true};
      const move=e=>{if(!off)return;const q=rel(e);c={x:cp(q.x-off.x,50,W-50),y:cp(q.y-off.y,50,H-50)};if(d(c,a0)>25)mv=1;put(it,c,100)};
      const up=()=>{if(!off)return;off=null;it.classList.remove('g');let b=-1,m=sz*.8;tc.forEach((p,i)=>{if(d(c,p)<m){m=d(c,p);b=i}});if(b>=0){lastD=m;pick(b);lastD=null}else{back();if(mv)miss(1)}};
      if(SS.ctl=='seret'){it.onpointerdown=e=>{if(down(e))it.setPointerCapture(e.pointerId)};it.onpointermove=move;it.onpointerup=up;it.onpointercancel=up}
      else HK.cur={down:e=>d(rel(e),c)<70&&down(e),move,up}}}
  const rel=e=>{const q=ar.getBoundingClientRect();return{x:e.clientX-q.left,y:e.clientY-q.top}};
  const back=()=>{c=a0;put(it,a0,100)};
  function pick(i){if(lk)return;if(T[i]==P[k]){lk=1;if(!bad)R.b++;R.t++;R.w+=tm();if(lastD!=null){R.ds+=Math.min(1,lastD/(sz*.8));R.dc++}c=tc[i];put(it,c,sz-20);els[i].classList.add('f');good();later(adv,1600)}else{miss(0)}}
  /* m=0: salah pilih tujuan (kognitif); m=1: bola dilepas di luar semua tujuan (meleset, motorik) */
  function miss(m){bad++;R.u++;m?R.km++:R.ks++;oops();it.classList.add('sk');later(()=>it.classList.remove('sk'),450);back();if(bad>=MAXGAGAL)return help();if(bad>=G.cue)hand()}
  function help(){lk=1;R.h++;R.t++;R.w+=tm();const i=T.indexOf(P[k]),t='Ayo kita coba bersama.';hand();$('sm').textContent=t;$('sx').textContent='';say(t);
    later(()=>{c=tc[i];put(it,c,sz-20);els[i].classList.add('f')},900);later(adv,2800)}
  arena();round()}

/* Game 3: ikuti jalur dengan bola. Seret mengikuti garis; kontrol lain: tahan tombol agar bola berjalan. */
function polaGame(){const G=GR[SS.gr],R=SS.res.pola={b:0,u:0,h:0,t:0,w:0,ds:0,dc:0,ks:0,km:0},N=120;let r=0,bad,lk,p,on,pt,j,cr,dr,hd,iv=0,t0;const tm=()=>Math.min(60000,Date.now()-t0);
  const dd=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),stp=()=>{clearInterval(iv);iv=0};
  const nxt=()=>{if(++r<G.pt.length)path();else nextGame()};
  function win(){lk=1;stp();if(!bad)R.b++;R.t++;R.w+=tm();good();later(nxt,1600)}
  function help(){lk=1;stp();R.h++;R.t++;R.w+=tm();p=0;dr();const t='Ayo kita coba bersama.';$('sm').textContent=t;say(t);
    iv=setInterval(()=>{p=Math.min(N,p+2);dr();if(p>=N){stp();later(nxt,1800)}},50)}
  function miss(){bad++;R.u++;R.km++;oops();if(bad>=MAXGAGAL)help();else if(bad>=G.cue&&hd)hd.style.display=''}
  function path(){bad=0;lk=0;p=0;on=0;stp();t0=Date.now();const ar=$('ar'),NS='http://www.w3.org/2000/svg',sg=document.createElementNS(NS,'svg');ar.innerHTML=decor(G.dc);ar.append(sg);sg.setAttribute('viewBox','0 0 600 300');
    const e=(t,a,x)=>{const n=document.createElementNS(NS,t);for(const q in a)n.setAttribute(q,a[q]);if(x)n.textContent=x;sg.append(n);return n};
    const bs={fill:'none','stroke-width':34,'stroke-linecap':'round','stroke-linejoin':'round',d:PATHS[G.pt[r]]},g=e('path',{...bs,stroke:'#111','stroke-opacity':.12});j=e('path',{...bs,stroke:'#D32F2F'});
    const L=g.getTotalLength();pt=[...Array(N+1)].map((_,n)=>{const q=g.getPointAtLength(L*n/N);return{x:q.x,y:q.y}});
    e('circle',{cx:pt[N].x,cy:pt[N].y,r:30,fill:'#fff',stroke:'#111','stroke-width':5,'stroke-dasharray':'9 7'});
    cr=e('circle',{r:24,fill:'#D32F2F',stroke:'#111','stroke-width':5});hd=e('text',{x:pt[0].x-72,y:pt[0].y,'font-size':50,'dominant-baseline':'central'},'👉');hd.style.filter='grayscale(1) contrast(1.6)';hd.style.display=G.cue==0?'':'none';
    dr=()=>{j.style.strokeDasharray=L*p/N+' '+(L+10);cr.setAttribute('cx',pt[p].x);cr.setAttribute('cy',pt[p].y)};dr();
    const t=SS.ctl=='seret'?'Geser bola mengikuti garis sampai ujung.':SS.ctl=='gamepad'?'Arahkan ke bola, tahan tombol, lalu ikuti garis.':'Tahan tombol agar bola berjalan sampai ujung.';
    $('ip').textContent=t;$('sm').textContent='';$('sx').textContent='';dots(r,G.pt.length);snd('i');if(G.v)later(()=>say(t),600);
    const hold=v=>{if(lk)return;if(v&&!iv)iv=setInterval(()=>{p=Math.min(N,p+1);dr();if(p>=N)win()},70);else if(!v)stp()};HK={hold};
    $('kb').innerHTML='';if(SS.ctl=='ketuk'){const b=document.createElement('button');b.className='kb';b.textContent='Tahan di sini';b.onpointerdown=()=>hold(1);['pointerup','pointerleave','pointercancel'].forEach(v=>b.addEventListener(v,()=>hold(0)));$('kb').append(b)}
    if(SS.ctl=='seret'||SS.ctl=='gamepad'){const co=ev=>{const q=sg.createSVGPoint();q.x=ev.clientX;q.y=ev.clientY;const z=q.matrixTransform(sg.getScreenCTM().inverse());return{x:z.x,y:z.y}};
      const down=ev=>{if(lk||dd(co(ev),pt[0])>=G.tol+35)return false;on=1;return true};
      const move=ev=>{if(!on)return;const q=co(ev);let b=p,m=1e9;for(let n=p;n<=Math.min(p+14,N);n++){const D=dd(q,pt[n]);if(D<m){m=D;b=n}}
        R.ds+=Math.min(1,m/G.tol);R.dc++;if(m<G.tol&&b>p){p=b;dr()}if(p>=N-3){p=N;dr();on=0;win()}};
      const up=()=>{if(!on)return;on=0;const m=p>5;p=0;dr();if(m)miss()};
      if(SS.ctl=='seret'){sg.onpointerdown=ev=>{if(down(ev))sg.setPointerCapture(ev.pointerId)};sg.onpointermove=move;sg.onpointerup=up;sg.onpointercancel=up}
      else HK.cur={down,move,up}}}
  cl=stp;arena();path()}