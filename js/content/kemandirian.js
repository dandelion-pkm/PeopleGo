/* Konten: Kemandirian */
const CL={jas:['🧥','Jas hujan'],ren:['🩱','Baju renang'],piy:['🛌','Piyama'],ser:['👔','Seragam'],top:['👒','Topi']};
const SIT=[['🌧️','Hari hujan','jas'],['🏫','Mau ke sekolah','ser'],['🌙','Mau tidur','piy'],['🏊','Mau berenang','ren'],['☀️','Hari panas','top']];
const mnd=kar=>()=>SIT.map(([g,a,k],n)=>{const nm=['Budi','Sari'][n%2],tk=['👦','👧'][n%2];
  return{ins:kar?`${a}, ${nm} pakai apa?`:`${a}, pakai apa?`,stg:kar?`${tk}${g}<small>${nm}</small>`:`${g}<small>${a}</small>`,
  opts:sh([k,...sh(Object.keys(CL).filter(x=>x!=k)).slice(0,2)]).map(x=>({h:CL[x][0],l:CL[x][1],ok:x==k})),
  jl:`${a}, jadi ${kar?nm+' ':''}pakai ${CL[k][1].toLowerCase()}.`}});
