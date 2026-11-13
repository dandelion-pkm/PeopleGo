/* Mesin kuis pilih gambar yang dipakai banyak modul.
   nl=true: permainan tanpa tingkat, jadi hasilnya tidak mengubah level bidang. */
function quiz(m,mk,nl){
  const S=st(m);let it=mk(nl?0:S.lv),i=0,bad=0,lk=0,f=0,ts;
  M.innerHTML=`<div class="ins"><p id="ip"></p><button id="sp" aria-label="Dengarkan instruksi">🔈</button></div><div id="stg"></div><div class="ch" id="ch"></div><div class="fb"><span id="sm" aria-live="polite"></span><span id="sx"></span></div><button class="pr" id="nx" style="visibility:hidden"></button><div class="dt" id="dt"></div>`;
  $('sp').onclick=()=>say(it[i].say||it[i].ins);
  $('nx').onclick=()=>{i++;i<it.length?show():end(m,S,f,()=>quiz(m,mk,nl),nl)};
  function show(){const s=it[i];lk=0;bad=0;$('ip').textContent=s.ins;$('stg').innerHTML=s.stg||'';$('ch').innerHTML='';
    s.opts.forEach((o,n)=>{const b=document.createElement('button');b.className='op';b.innerHTML=`<span class="e">${o.h}</span>${o.l?`<span>${o.l}</span>`:''}`;if(!o.l)b.setAttribute('aria-label',o.a||'Pilihan '+(n+1));b.onclick=()=>ans(o,b);$('ch').append(b)});
    $('sm').textContent='';$('sx').textContent='';$('nx').style.visibility='hidden';dots(i);snd('i');ts=later(()=>say(s.say||s.ins),600)}
  function ans(o,b){if(lk)return;const s=it[i];clearTimeout(ts);
    if(o.ok){lk=1;if(!bad){S.b++;f++}b.classList.add('ok');const t=(o.m||'Benar! Hebat!')+(s.jl?' '+s.jl:'');
      $('sm').textContent=t;$('sx').textContent='⭐';snd('b');later(()=>say(t),700);dots(i+1);
      $('nx').textContent=i==it.length-1?'Selesai':'Lanjut';$('nx').style.visibility='visible';$('nx').focus({preventScroll:true})}
    else{bad=1;S.u++;b.classList.add('no');b.disabled=true;$('sm').textContent='Coba lagi';$('sx').textContent='';snd('c');say('Coba lagi')}}
  show()}
function end(m,S,f,again,nl){S.s++;const L=nl?0:LV[m];if(L){if(f>=4&&S.lv<L-1)S.lv++;else if(f<=2&&S.lv>0)S.lv--}
  snd('e');later(()=>say('Selesai! Hebat!'),900);
  M.innerHTML=`<div class="end"><div class="b5">⭐⭐⭐</div><h1>Selesai! Hebat!</h1><button class="pr" id="ag">Main lagi</button><button id="mn">Pilih permainan</button></div>`;
  $('ag').onclick=again;$('mn').onclick=goUp;$('ag').focus({preventScroll:true})}
