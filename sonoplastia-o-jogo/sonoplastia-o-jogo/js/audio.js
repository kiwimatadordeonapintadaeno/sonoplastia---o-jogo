// ================= Sons (gerados na hora, sem arquivos) =================
let ctxAudio = null, master = null;
function iniciaAudio() {
  if (ctxAudio) return;
  try {
    ctxAudio = new (window.AudioContext || window.webkitAudioContext)();
    master = ctxAudio.createGain(); master.gain.value = 0.6;
    master.connect(ctxAudio.destination);
  } catch (e) { ctxAudio = null; }
}

function bip(freq = 880, dur = 0.08, vol = 0.25, tipo = 'square') {
  if (!ctxAudio) return;
  const t = ctxAudio.currentTime;
  const o = ctxAudio.createOscillator(), g = ctxAudio.createGain();
  o.type = tipo; o.frequency.value = freq;
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(g); g.connect(master);
  o.start(t); o.stop(t + dur + 0.02);
}

function nota(freq, dur, vol) {
  if (!ctxAudio) return;
  const t = ctxAudio.currentTime;
  const o = ctxAudio.createOscillator(), g = ctxAudio.createGain();
  o.type = 'triangle'; o.frequency.value = freq;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(vol, t + 0.03);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(g); g.connect(master);
  o.start(t); o.stop(t + dur + 0.05);
}

function ruido(dur, vol, freqFiltro) {
  if (!ctxAudio) return;
  const t = ctxAudio.currentTime;
  const buf = ctxAudio.createBuffer(1, ctxAudio.sampleRate * dur, ctxAudio.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
  const src = ctxAudio.createBufferSource(); src.buffer = buf;
  const f = ctxAudio.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = freqFiltro;
  const g = ctxAudio.createGain(); g.gain.value = vol;
  src.connect(f); f.connect(g); g.connect(master);
  src.start(t);
}

const psiuSom = () => { ruido(0.22, 0.35, 5000); setTimeout(() => ruido(0.12, 0.25, 5000), 260); };
const explosaoSom = () => { ruido(1.2, 1.0, 700); bip(55, 0.8, 0.5, 'sawtooth'); };
const okSom = () => { bip(660, 0.08, 0.12, 'sine'); setTimeout(() => bip(990, 0.12, 0.12, 'sine'), 90); };
const erroSom = () => { bip(180, 0.25, 0.2, 'sawtooth'); };

// microfonia: apito agudo contínuo
let micOsc = null, micGain = null;
function microfoniaSom(ligar) {
  if (!ctxAudio) return;
  const t = ctxAudio.currentTime;
  if (ligar && !micOsc) {
    micOsc = ctxAudio.createOscillator(); micOsc.type = 'sine';
    micOsc.frequency.value = 2400 + Math.random() * 900;
    micGain = ctxAudio.createGain(); micGain.gain.value = 0;
    micGain.gain.linearRampToValueAtTime(0.12, t + 0.8);
    micOsc.connect(micGain); micGain.connect(master); micOsc.start();
  } else if (!ligar && micOsc) {
    micGain.gain.linearRampToValueAtTime(0, t + 0.1);
    micOsc.stop(t + 0.15); micOsc = null;
  }
}

// playback dos hinos: acompanhamento simples de órgão (não é a melodia real)
let tocando = null, _tocTimer = null, _passo = 0;
function tocaPlayback(id) {
  paraPlayback();
  const h = HINOS.find(x => x.id === id);
  tocando = id; _passo = 0;
  const prog = [0, 5, 7, 0, 9, 5, 7, 0];
  const arpejo = [0, 4, 7, 12, 7, 4, 7, 4];
  const intervalo = 60000 / h.bpm / 2;
  _tocTimer = setInterval(() => {
    const vol = 0.13 * (niveis.pc / 100);
    if (vol > 0.003) {
      const acorde = prog[Math.floor(_passo / 8) % prog.length];
      nota(h.base * Math.pow(2, (acorde + arpejo[_passo % 8]) / 12), intervalo / 1000 * 1.6, vol);
      if (_passo % 8 === 0) nota(h.base / 2 * Math.pow(2, acorde / 12), intervalo / 1000 * 7, vol * 0.9);
    }
    _passo++;
  }, intervalo);
  aoMudarPC();
}
function paraPlayback() {
  clearInterval(_tocTimer); _tocTimer = null;
  if (tocando) { tocando = null; aoMudarPC(); }
}
