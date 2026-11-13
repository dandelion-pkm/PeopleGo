/* Modul Sensorik: Ruang Tenang */
function sen(){const S=st('sen');let on=0,big=0,sd=1,tmr;
  const CO=[['Biru','#9FC0CF'],['Hijau','#A3C7B0'],['Ungu','#B8ADD0']],SP=[['Lambat',6],['Sedang',4]];
  M.innerHTML=`<div class="ins"><p id="ip" aria-live="polite">Tekan Mulai kalau kamu siap.</p><button id="sp" aria-label="Dengarkan instruksi">🔈</button></div><div id="sw"><div id="ci"></div></div><div class="row" id="cc" role="group" aria-label="Warna latar"></div><div class="row" id="ss" role="group" aria-label="Kecepatan"></div><label class="br">Kecerahan <input type="range" id="br" min="60" max="100" value="100"></label><div class="row"><button class="pr" id="go">Mulai</button><button id="stp">Aku mau berhenti</button></div>`;
  const root=$('sw'),opt=(box,arr,fn)=>arr.forEach((a,n)=>{const b=document.createElement('button');b.textContent=a[0];b.setAttribute('aria-pressed',n==(box=='cc'?0:sd));
    if(box=='cc'){b.className='sw';b.style.background=a[1]}b.onclick=()=>{fn(n);[...$(box).children].forEach((x,k)=>x.setAttribute('aria-pressed',k==n))};$(box).append(b)});
  opt('cc',CO,n=>root.style.setProperty('--tn',CO[n][1]));opt('ss',SP,n=>{sd=n;root.style.setProperty('--d',SP[n][1]+'s')});root.style.setProperty('--d','4s');
  $('br').oninput=e=>root.style.setProperty('--br',e.target.value/100);
  $('sp').onclick=()=>say($('ip').textContent);
  const ph=()=>{big=!big;$('ci').classList.toggle('bg',big);$('ip').textContent=big?'Tarik napas pelan.':'Hembuskan pelan.';tmr=setTimeout(ph,SP[sd][1]*1000)};
  const stop=()=>{if(on)S.s++;on=0;clearTimeout(tmr);$('ci')&&$('ci').classList.remove('bg');big=0;pdOn=0;setPad()};
  cl=stop;
  $('go').onclick=()=>{if(on)return;on=1;pdOn=1;
    if(ac()&&!padG){padG=ax.createGain();padG.gain.value=0;const lp=ax.createBiquadFilter();lp.frequency.value=600;padG.connect(lp);lp.connect(ax.destination);
      [130.81,196,261.63].forEach((f,n)=>{const o=ax.createOscillator(),g=ax.createGain();o.frequency.value=f;o.detune.value=(n-1)*4;g.gain.value=.3;o.connect(g);g.connect(padG);o.start()})}
    setPad();tmr=setTimeout(ph,50)};
  $('stp').onclick=()=>{stop();if(window.speechSynthesis)speechSynthesis.cancel();$('ip').textContent='Sudah selesai. Kamu boleh istirahat.'}}
