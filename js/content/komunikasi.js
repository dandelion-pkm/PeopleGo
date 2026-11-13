/* Konten: Komunikasi */
const BD=[['💧','air'],['🍚','makan'],['⚽','bola'],['🛏️','tidur']];
const kom1=()=>Array.from({length:5},()=>({ins:'Sentuh gambar yang kamu mau.',opts:BD.map(([h,l])=>({h,l,ok:1,m:`Aku mau ${l}.`}))}));
const kom2=()=>Array.from({length:5},()=>{const t=pk(BD),o=sh([t,...sh(BD.filter(x=>x!=t)).slice(0,1+(Math.random()*2|0))]);return{ins:`Mana ${t[1]}?`,opts:o.map(x=>({h:x[0],a:x[1],ok:x==t}))}});
const kom3=()=>[['air','💧'],['makan','🍚'],['bola','⚽'],['tidur','🛏️'],['buku','📖']].map(([k,e])=>({ins:'Ikuti ucapan ini.',say:k,stg:`${e}<b class="wd">${k}</b>`,opts:[{h:'🎤',l:'Ucapkan',ok:1,m:'Hebat!'}]}));
