/* Daftar bidang dan permainan (tambah modul baru di sini) */
const MODS=[
 {id:'kom',n:'Komunikasi',e:'🗣️',h:'#6FA8C7',a:[['Aku Mau','👆',()=>quiz('kom',kom1)],['Dengar dan Pilih','👂',()=>quiz('kom',kom2)],['Ikuti Ucapan','🎤',()=>quiz('kom',kom3)]]},
 {id:'sos',n:'Sosial',e:'🤝',h:'#8DBFA0',a:[['Sapa Teman','😊',()=>quiz('sos',sapa)],['Giliran','🏀',()=>quiz('sos',gil)]]},
 {id:'emo',n:'Emosi',e:'😊',h:'#E2B94F',a:[['Wajah Perasaan','🙂',()=>quiz('emo',emo(0))],['Kenapa?','🤔',()=>quiz('emo',emo(1))]]},
 {id:'kog',n:'Kognitif',e:'🧩',h:'#A596D0',a:[['Cocokkan','🔷',()=>quiz('kog',kog)],['Kelompokkan','🧺',()=>quiz('kog',kel,1)]]},
 {id:'mnd',n:'Kemandirian',e:'👕',h:'#E39F86',a:[['Pilih sesuai situasi','🌧️',()=>quiz('mnd',mnd(0))],['Pakaian Budi dan Sari','👦',()=>quiz('mnd',mnd(1))]]},
 {id:'rut',n:'Rutinitas',e:'⏰',h:'#7DB3B0',a:[['Urutan Kegiatan','🔢',urut]]},
 {id:'mot',n:'Motorik',e:'✋',h:'#8FB0DE',a:[['Seret dan Sentuh','👉',mot]]},
 {id:'sen',n:'Sensorik',e:'🌿',h:'#8CBF9C',a:[['Ruang Tenang','🫧',sen]]}];
