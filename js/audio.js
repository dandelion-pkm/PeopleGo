/* Suara sintetis lembut dan ucapan id-ID */
const SND={i:[[523,0,.5]],b:[[523,0,.5],[659,.3,.5],[784,.6,.8]],c:[[392,0,.6]],e:[[523,0,.5],[659,.4,.5],[784,.8,.5],[1047,1.2,.7]]};
function ac(){const A=window.AudioContext||window.webkitAudioContext;if(!ax&&A)ax=new A();if(ax)ax.resume();return ax}
function snd(k){if(P.mute||!P.vol||!ac())return;SND[k].forEach(([f,m,d])=>{const o=ax.createOscillator(),g=ax.createGain(),t=ax.currentTime+m;o.frequency.value=f;g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(.14*P.vol,t+.08);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(ax.destination);o.start(t);o.stop(t+d+.05)})}
/* Pilih suara Indonesia bila ada; daftar suara baru terisi setelah peramban siap */
let vc=null;
function pickVoice(){const v=window.speechSynthesis?speechSynthesis.getVoices():[];vc=v.find(x=>/^id([-_]|$)/i.test(x.lang))||null}
if(window.speechSynthesis){pickVoice();speechSynthesis.onvoiceschanged=pickVoice}
function say(t){if(P.mute||!P.ucap||!window.speechSynthesis)return;speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang='id-ID';if(vc)u.voice=vc;u.rate=.85;u.volume=P.vol;speechSynthesis.speak(u)}
function setPad(){if(padG&&ax)padG.gain.setTargetAtTime(pdOn&&!P.mute?P.vol*.12:0,ax.currentTime,.4)}
/* Diam saat tab disembunyikan atau layar dikunci */
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(window.speechSynthesis)speechSynthesis.cancel();if(ax)ax.suspend()}else if(ax)ax.resume()});
