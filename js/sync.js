/* Sinkronisasi riwayat ke server Node. localStorage tetap dipakai; perubahan diantre kalau server tidak terjangkau. */
const ANTRE='tb_antre';
const Q=()=>{try{return JSON.parse(localStorage.getItem(ANTRE)||'[]')}catch(e){return[]}},wq=a=>{try{localStorage.setItem(ANTRE,JSON.stringify(a))}catch(e){}};
let sibuk=false;
async function sinkron(){
  if(sibuk||!location.protocol.startsWith('http'))return;sibuk=true;
  try{
    let o;
    while((o=Q()[0])){
      const r=o.del!==undefined?await fetch('api/sesi?n='+encodeURIComponent(o.del),{method:'DELETE'})
        :await fetch('api/sesi',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(o.sesi)});
      if(!r.ok&&r.status!==400&&r.status!==413)return;
      wq(Q().slice(1));
    }
    const r=await fetch('api/sesi');
    if(r.ok){const d=await r.json();if(!Q().length)wr(d.slice(-200))}
  }catch(e){/* server mati: coba lagi nanti */}
  finally{sibuk=false}
}
const kirim=o=>{wq([...Q(),o]);sinkron()};
/* Sekali saja: riwayat yang sudah ada di perangkat ini ikut dikirim ke server */
try{if(location.protocol.startsWith('http')&&!localStorage.getItem('tb_migrasi')){wq([...Q(),...RW().map(sesi=>({sesi}))]);localStorage.setItem('tb_migrasi','1')}}catch(e){}
sinkron();setInterval(sinkron,15000);window.addEventListener('online',sinkron);
