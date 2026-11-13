/* Status bersama, utilitas, dan penanda ringkas */
const $=i=>document.getElementById(i),M=$('main'),pk=a=>a[Math.random()*a.length|0];
/* Acak Fisher-Yates (menghasilkan salinan baru) */
const sh=a=>{const r=[...a];for(let i=r.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[r[i],r[j]]=[r[j],r[i]]}return r};
const P={vol:.6,mute:false,ucap:true},ST={},LV={emo:4,kog:3};
let cur=null,scr='hub',cl=null,ax,padG,pdOn=0,dep=0;
/* Pewaktu terlacak: semua dibatalkan saat pindah layar agar tidak ada suara "nyasar" */
const TM=new Set();
const later=(f,ms)=>{const t=setTimeout(()=>{TM.delete(t);f()},ms);TM.add(t);return t};
const stopTM=()=>{TM.forEach(clearTimeout);TM.clear()};
const st=m=>ST[m]=ST[m]||{b:0,u:0,s:0,lv:0};
const dots=(n,t)=>$('dt').innerHTML=Array.from({length:t||5},(_,k)=>`<i class="${k<n?'on':''}"></i>`).join('');
/* Penangan kontrol aktif (diisi game), dan pengaman teks untuk HTML */
let HK={};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
