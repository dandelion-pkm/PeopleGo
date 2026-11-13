/* Modul Motorik: seret, sentuh, telusur */
const MS=[['seret','Seret apel ke keranjang.','🍎','🧺'],['sentuh','Sentuh bulatan biru.','#B7D3EC',[[.25,.5],[.5,.45],[.75,.5]]],['seret','Seret bola ke kotak.','⚽','📦'],['sentuh','Sentuh bulatan kuning.','#F6E6B8',[[.7,.4],[.5,.55],[.3,.4]]],['telusur','Ikuti garis dengan jarimu.','M70 220C170 40 270 40 320 150S470 270 530 90']];
function mot(){if(cl){cl();cl=null}const S=st('mot');let i=0,bad=0,lk=0,f=0,lt=0;
  M.innerHTML=`<div class="ins"><p id="ip"></p><button id="sp" aria-label="Dengarkan instruksi">🔈</button></div><div class="fb"><span id="sm" aria-live="polite"></span><span id="sx"></span></div><div id="ar"></div><button class="pr" id="nx" style="visibility:hidden"></button><div class="dt" id="dt"></div>`;
  const A=$('ar'),d=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),rel=e=>{const r=A.getBoundingClientRect();return{x:e.clientX-r.left,y:e.clientY-r.top}};
  const put=(e,c,u)=>Object.assign(e.style,{width:u+'px',height:u+'px',left:c.x-u/2+'px',top:c.y-u/2+'px'});
  const mk=(c,t)=>{const e=document.createElement('div');e.className='a '+c;e.textContent=t||'';A.append(e);return e};
  const ok=()=>{lk=1;if(!bad){S.b++;f++}$('sm').textContent='Benar! Hebat!';$('sx').textContent='⭐';snd('b');dots(i+1);$('nx').textContent=i==4?'Selesai':'Lanjut';$('nx').style.visibility='visible'};
  const no=()=>{if(Date.now()-lt<1500)return;lt=Date.now();bad=1;S.u++;$('sm').textContent='Coba lagi';$('sx').textContent='';snd('c')};
  $('sp').onclick=()=>say($('ip').textContent);
  $('nx').onclick=()=>{i++;i<5?soal():end('mot',S,f,mot)};
  function soal(re){const s=MS[i];lk=0;bad=0;A.innerHTML='';A.onpointerdown=null;$('sm').textContent='';$('sx').textContent='';$('nx').style.visibility='hidden';
    $('ip').textContent=s[1];dots(i);if(!re){snd('i');later(()=>say(s[1]),600)}
    const W=A.clientWidth,H=A.clientHeight;
    if(s[0]=='seret'){const tc={x:W*.76,y:H/2},aw={x:W*.24,y:H/2};let c=aw,off=null,mv=0;
      const tj=mk('tj',s[3]);put(tj,tc,170);const it=mk('bd',s[2]);put(it,aw,110);
      it.onpointerdown=e=>{if(lk)return;it.setPointerCapture(e.pointerId);const p=rel(e);off={x:p.x-c.x,y:p.y-c.y};mv=0;it.className='a bd g'};
      it.onpointermove=e=>{if(!off)return;const q=rel(e);let p={x:Math.min(Math.max(q.x-off.x,55),W-55),y:Math.min(Math.max(q.y-off.y,55),H-55)};
        if(d(p,aw)>25)mv=1;const D=d(p,tc);if(D<170){const k=(1-D/170)*.5;p.x+=(tc.x-p.x)*k;p.y+=(tc.y-p.y)*k}c=p;put(it,p,110)};
      const up=()=>{if(!off)return;off=null;it.className='a bd';if(d(c,tc)<130){c=tc;put(it,tc,110);ok()}else{c=aw;put(it,aw,110);if(mv)no()}};
      it.onpointerup=up;it.onpointercancel=up}
    else if(s[0]=='sentuh'){const ps=s[3],pp=p=>({x:Math.min(Math.max(p[0]*W,90),W-90),y:Math.min(Math.max(p[1]*H,90),H-90)});let n=0,bz=0,ctr=pp(ps[0]);
      const z=mk('','');put(z,ctr,120);Object.assign(z.style,{background:s[2],border:'4px solid rgba(31,49,64,.25)',fontSize:'2.6rem',transition:'left 1.4s,top 1.4s'});
      A.onpointerdown=e=>{if(lk||bz)return;if(d(rel(e),ctr)>90){no();return}
        n++;z.textContent='⭐';if(n>=3){ok();return}bz=1;$('sm').textContent='Benar! Hebat!';snd('b');
        later(()=>{z.textContent='';$('sm').textContent='';ctr=pp(ps[n]);put(z,ctr,120)},1000);later(()=>bz=0,2400)}}
    else{const NS='http://www.w3.org/2000/svg',sg=document.createElementNS(NS,'svg');sg.setAttribute('viewBox','0 0 600 300');A.append(sg);
      const e=(t,a,x)=>{const n=document.createElementNS(NS,t);for(const k in a)n.setAttribute(k,a[k]);if(x)n.textContent=x;sg.append(n);return n};
      const bs={fill:'none','stroke-width':34,'stroke-linecap':'round',d:s[2]},g=e('path',{...bs,stroke:'#C9D6DB'}),j=e('path',{...bs,stroke:'#86C3A3'}),TX={'font-size':56,'text-anchor':'middle','dominant-baseline':'central'};
      const N=120,L=g.getTotalLength(),pt=[...Array(N+1)].map((_,n)=>{const q=g.getPointAtLength(L*n/N);return{x:q.x,y:q.y}});
      e('text',{...TX,x:pt[N].x,y:pt[N].y},'🏠');const cr=e('text',TX,'🚗');let p=0,on=0;
      const dr=()=>{j.style.strokeDasharray=L*p/N+' '+(L+10);cr.setAttribute('x',pt[p].x);cr.setAttribute('y',pt[p].y)};dr();
      const co=ev=>{const q=sg.createSVGPoint();q.x=ev.clientX;q.y=ev.clientY;const r=q.matrixTransform(sg.getScreenCTM().inverse());return{x:r.x,y:r.y}};
      sg.onpointerdown=ev=>{if(!lk&&d(co(ev),pt[0])<77){on=1;sg.setPointerCapture(ev.pointerId)}};
      sg.onpointermove=ev=>{if(!on)return;const q=co(ev);let b=p,m=1e9;for(let n=p;n<=Math.min(p+14,N);n++){const D=d(q,pt[n]);if(D<m){m=D;b=n}}
        if(m<55&&b>p){p=b;dr()}if(p>=N-3){p=N;dr();on=0;ok()}};
      const up=()=>{if(!on)return;on=0;const m=p>5;p=0;dr();if(m)no()};sg.onpointerup=up;sg.onpointercancel=up}}
  soal();
  /* Susun ulang soal bila lebar area berubah (HP diputar), tanpa mengulang suara */
  let w0=A.clientWidth;const ro=new ResizeObserver(()=>{const w=A.clientWidth;if(Math.abs(w-w0)>40&&!lk){w0=w;soal(1)}});ro.observe(A);cl=()=>ro.disconnect()}
