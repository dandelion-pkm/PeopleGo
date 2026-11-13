/* Konten: Kognitif (cocokkan dan kelompokkan) */
const SH={circle:'<circle cx="50" cy="50" r="38"',square:'<rect x="14" y="14" width="72" height="72" rx="10"',triangle:'<polygon points="50,12 90,84 10,84"',star:'<polygon points="50,5 61,38 96,38 68,59 79,92 50,72 21,92 32,59 4,38 39,38"'};
const SHN={circle:'lingkaran',square:'persegi',triangle:'segitiga',star:'bintang'},WN={'#7FB2D6':'biru','#8CC5A0':'hijau','#EBCB7A':'kuning','#B7A4D6':'ungu'};
const sv=(b,w)=>({k:b+w,a:SHN[b]+' '+WN[w],h:`<svg viewBox="0 0 100 100" aria-hidden="true">${SH[b]} fill="${w}" stroke="#3D4F57" stroke-width="3" stroke-linejoin="round"/></svg>`});
const OB=[['🍎','apel'],['🚗','mobil'],['🌙','bulan'],['🐟','ikan'],['🏠','rumah'],['⭐','bintang']],BT=Object.keys(SH),WR=['#7FB2D6','#8CC5A0','#EBCB7A','#B7A4D6'];
const kog=lv=>Array.from({length:5},()=>{let t,o;
  if(lv==0){o=sh(OB).slice(0,2).map(([h,a])=>({k:h,h,a}));t=pk(o)}
  else if(lv==1){const b=sh(BT),w=sh(WR);o=[0,1,2].map(i=>sv(b[i],w[i]));t=pk(o)}
  else{const b=pk(BT),w=pk(WR),ms=[];t=sv(b,w);BT.forEach(x=>WR.forEach(y=>{if((x==b)!=(y==w))ms.push(sv(x,y))}));o=sh([t,...sh(ms).slice(0,3)])}
  return{ins:'Pilih gambar yang sama.',stg:t.h,opts:o.map(x=>({h:x.h,a:x.a,ok:x.k==t.k}))}});
const KL=[['apel','🍎','buah'],['pisang','🍌','buah'],['anggur','🍇','buah'],['jeruk','🍊','buah'],['stroberi','🍓','buah'],['kucing','🐱','hewan'],['anjing','🐶','hewan'],['ikan','🐟','hewan'],['burung','🐦','hewan'],['kelinci','🐰','hewan']];
const kel=()=>sh([...sh(KL.filter(x=>x[2]=='buah')).slice(0,3),...sh(KL.filter(x=>x[2]=='hewan')).slice(0,2)]).map(([n,e,k])=>({ins:`Taruh ${n} di tempat yang tepat.`,stg:e,opts:[{h:'🧺',l:'Buah',ok:k=='buah'},{h:'🐾',l:'Hewan',ok:k=='hewan'}]}));
