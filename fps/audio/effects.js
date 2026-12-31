// Short synthesized effects. No downloads or looping audio.
let ctx, noise, out;
export function enable() {
  if (!window.AudioContext) return;
  if (!ctx) {
    ctx = new AudioContext();
    out = ctx.createGain();
    out.gain.value = 0.5;
    out.connect(ctx.destination);
    noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const a = noise.getChannelData(0);
    for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1;
  }
  ctx.resume().catch(() => {});
}
export function mute(value) {
  if (ctx) out.gain.setTargetAtTime(value ? 0 : 0.5, ctx.currentTime, 0.012);
}
function burst(freq, duration, volume, delay = 0, attack = 0.004, pan = 0) {
  if (!ctx) return;
  const t = ctx.currentTime + delay,
    src = ctx.createBufferSource(),
    filter = ctx.createBiquadFilter(),
    gain = ctx.createGain();
  src.buffer = noise;
  filter.type = "lowpass";
  filter.frequency.value = freq;
  gain.gain.setValueAtTime(0, t);
  gain.gain.linearRampToValueAtTime(volume, t + attack);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
  src.connect(filter).connect(gain);
  if (pan && ctx.createStereoPanner) {
    const node = ctx.createStereoPanner();
    node.pan.value = Math.min(1, Math.max(-1, pan));
    gain.connect(node).connect(out);
  } else gain.connect(out);
  src.start(t, Math.random() * (1 - duration), duration);
}
export function shot(level = 1, pan = 0, id = 0) {
  if (id === 1) {
    burst(8700, 0.07, 0.95 * level, 0, 0.002, pan);
    burst(780, 0.24, 1.3 * level, 0, 0.006, pan);
    burst(3900, 0.09, 0.3 * level, 0.06, 0.003, pan);
    return;
  }
  if (id === 2) {
    burst(4900, 0.16, 0.9 * level, 0, 0.003, pan);
    burst(310, 0.72, 2.1 * level, 0, 0.007, pan);
    burst(1150, 0.5, 0.4 * level, 0.13, 0.01, pan);
    return;
  }
  burst(6800, 0.11, 0.84 * level, 0, 0.004, pan);
  burst(410, 0.56, 2 * level, 0, 0.004, pan);
  burst(1600, 0.38, 0.32 * level, 0.09, 0.004, pan);
}
export function step(speed, pan = 0) {
  burst(430, 0.21, 0.65 * speed, 0, 0.004, pan);
  burst(3100, 0.13, 0.16 * speed, 0.032, 0.004, pan);
}
export function breathe() {
  burst(1200, 0.81, 0.24, 0, 0.26);
  burst(800, 0.86, 0.27, 0.68, 0.22);
}
export function click() {
  burst(5300, 0.09, 0.38);
  burst(1800, 0.13, 0.35, 0.048);
}

export function radio(pan) {
  burst(2850, 0.14, 0.32, 0, 0.008, pan);
  burst(1650, 0.29, 0.26, 0.12, 0.02, pan);
}
