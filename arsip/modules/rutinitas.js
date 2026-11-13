/* Modul Rutinitas: susun urutan kegiatan */
const RT=[['Pagi',['🛏️','Bangun tidur'],['🪥','Sikat gigi'],['🍚','Sarapan'],['🎒','Berangkat sekolah']],['Sekolah',['👋','Beri salam'],['🎒','Taruh tas'],['📖','Belajar'],['🏠','Pulang']],['Tidur',['🛁','Mandi'],['👕','Pakai piyama'],['🪥','Sikat gigi'],['😴','Tidur']]];
function urut(){const S=st('rut');let q=0,k=0,bad=0,lk=0,f=0,r;
  M.innerHTML=`<div class="ins"><p id="ip"></p><button id="sp" aria-label="Dengarkan instruksi">🔈</button></div><div class="fb"><span id="sm" aria-live="polite"></span><span id="sx"></span></div><div class="tl" id="tl"></div><div class="ch" id="ch"></div><div class="dt" id="dt"></div>`;
  const txt=()=>$('ip').textContent=`${r[0]}: sentuh kegiatan nomor ${k+1}.`;
  $('sp').onclick=()=>say($('ip').textContent);
  const clr=()=>{$('sm').textContent='';$('sx').textContent=''};
  function soal(){r=RT[q%3];k=0;bad=0;lk=0;clr();
    $('tl').innerHTML=[1,2,3,4].map(n=>`<div class="sl"><b>${n}</b><span></span></div>`).join('');
    let o;do{o=sh([0,1,2,3])}while(o.every((v,n)=>v==n));
    $('ch').innerHTML='';o.forEach(n=>{const b=document.createElement('button');b.className='op';b.innerHTML=`<span class="e">${r[n+1][0]}</span><span>${r[n+1][1]}</span>`;b.onclick=()=>tap(n,b);$('ch').append(b)});
    dots(q);snd('i');txt();later(()=>say($('ip').textContent),600)}
  function tap(n,b){if(lk)return;lk=1;
    if(n==k){if(!bad){S.b++;f++}bad=0;b.classList.add('hd');const sl=$('tl').children[k];sl.classList.add('f');sl.lastChild.textContent=r[n+1][0];
      $('sm').textContent='Benar! Hebat!';$('sx').textContent='⭐';snd('b');say('Benar! Hebat!');k++;
      if(k<4)later(()=>{clr();txt();say($('ip').textContent);lk=0},1000);
      else later(()=>{q++;q>=5?end('rut',S,f,urut):soal()},1800)}
    else{bad=1;S.u++;$('sm').textContent='Coba lagi';$('sx').textContent='';snd('c');say('Coba lagi');later(()=>lk=0,500)}}
  soal()}
