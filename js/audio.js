/* Suara sintetis lembut dan ucapan bahasa Indonesia */
/* Tiap nada: [frekuensi Hz, mulai (detik), lama (detik)] */
const SOUNDS = {
  instruction: [[523, 0, 0.5]],
  correct: [
    [523, 0, 0.5],
    [659, 0.3, 0.5],
    [784, 0.6, 0.8],
  ],
  retry: [[392, 0, 0.6]],
  finish: [
    [523, 0, 0.5],
    [659, 0.4, 0.5],
    [784, 0.8, 0.5],
    [1047, 1.2, 0.7],
  ],
};
let audioContext = null;
let indonesianVoice = null;

function startAudio() {
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!audioContext && AudioContextClass) audioContext = new AudioContextClass();
  if (audioContext) audioContext.resume();
  return audioContext;
}

function playSound(name) {
  if (sound.muted || !sound.volume || !startAudio()) return;
  SOUNDS[name].forEach(([frequency, delay, duration]) => {
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    const start = audioContext.currentTime + delay;
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(0.14 * sound.volume, start + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    oscillator.connect(gain);
    gain.connect(audioContext.destination);
    oscillator.start(start);
    oscillator.stop(start + duration + 0.05);
  });
}

/* Daftar suara baru terisi setelah peramban siap */
function pickVoice() {
  if (!window.speechSynthesis) return;
  indonesianVoice = speechSynthesis.getVoices().find(v => /^id([-_]|$)/i.test(v.lang)) || null;
}

function stopSpeaking() {
  if (window.speechSynthesis) speechSynthesis.cancel();
}

function say(text) {
  if (sound.muted || !sound.speech || !window.speechSynthesis) return;
  stopSpeaking();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'id-ID';
  if (indonesianVoice) utterance.voice = indonesianVoice;
  utterance.rate = 0.85;
  utterance.volume = sound.volume;
  speechSynthesis.speak(utterance);
}

if (window.speechSynthesis) {
  pickVoice();
  speechSynthesis.onvoiceschanged = pickVoice;
}

/* Diam saat tab disembunyikan atau layar mati */
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    stopSpeaking();
    if (audioContext) audioContext.suspend();
  } else if (audioContext) {
    audioContext.resume();
  }
});
