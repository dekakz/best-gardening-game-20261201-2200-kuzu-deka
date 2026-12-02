// Sunpetal Farm — tiny WebAudio bleeps, no sound files, no network.
// Every effect is one oscillator (or a short noise burst) through a gain envelope.
let ctx = null;
let muted = false;

function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

export function isMuted() {
  return muted;
}

function tone(freq, dur, type, vol, when, slideTo) {
  if (muted) return;
  const ac = ensure();
  if (!ac) return;
  const t0 = ac.currentTime + (when || 0);
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type || 'sine';
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(vol || 0.12, t0 + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain);
  gain.connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noiseBurst(dur, vol, filterFreq) {
  if (muted) return;
  const ac = ensure();
  if (!ac) return;
  const len = Math.floor(ac.sampleRate * dur);
  const buf = ac.createBuffer(1, len, ac.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  src.buffer = buf;
  const filter = ac.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = filterFreq || 1200;
  const gain = ac.createGain();
  gain.gain.value = vol || 0.08;
  src.connect(filter);
  filter.connect(gain);
  gain.connect(ac.destination);
  src.start();
}

// One name per game moment; the input layer calls these, never raw tones.
export function playSound(name) {
  switch (name) {
    case 'plant': tone(320, 0.12, 'triangle', 0.14, 0, 180); break;
    case 'water': noiseBurst(0.28, 0.1, 900); tone(520, 0.2, 'sine', 0.05, 0, 300); break;
    case 'harvest': tone(660, 0.1, 'sine', 0.12); tone(880, 0.14, 'sine', 0.12, 0.08); break;
    case 'coin': tone(990, 0.09, 'square', 0.05); tone(1320, 0.14, 'square', 0.05, 0.07); break;
    case 'click': tone(440, 0.05, 'square', 0.05); break;
    case 'deny': tone(160, 0.14, 'sawtooth', 0.06, 0, 110); break;
    case 'shoo': tone(700, 0.1, 'sine', 0.1, 0, 1200); break;
    case 'clear': noiseBurst(0.15, 0.08, 600); break;
    case 'start': tone(523, 0.12, 'triangle', 0.12); tone(659, 0.12, 'triangle', 0.12, 0.1); tone(784, 0.2, 'triangle', 0.12, 0.2); break;
    case 'night': tone(392, 0.25, 'sine', 0.1); tone(330, 0.3, 'sine', 0.1, 0.18); break;
    case 'festival':
      [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.22, 'triangle', 0.12, i * 0.12));
      break;
    default: break;
  }
}
