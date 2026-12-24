import { performancePlayer } from './playback.js';
import { $ } from './ui.js';

// All effects are short, non-musical Foley sounds made from a shared noise buffer.
let ctx,
  noise,
  fx,
  bed,
  air,
  active = 0,
  player;
const options = { music: 0.63, effects: 0.74, on: true };
try {
  const o = JSON.parse(localStorage.getItem('rocco-mix'));
  for (const k of ['music', 'effects']) if (Number.isFinite(o?.[k])) options[k] = Math.max(0, Math.min(1, o[k]));
  options.on = o?.on !== false;
} catch {}
function apply() {
  const b = $('#music');
  b.setAttribute('aria-pressed', String(options.on));
  b.title = b.ariaLabel = (options.on ? 'Muziek uit' : 'Muziek aan') + ' (M)';
  $('#musicVol').value = 100 * options.music;
  $('#effectsVol').value = 100 * options.effects;
  if (ctx) {
    fx.gain.setTargetAtTime(options.effects, ctx.currentTime, 0.018);
    player?.volume(options.on ? options.music : 0);
  }
  try {
    localStorage.setItem('rocco-mix', JSON.stringify(options));
  } catch {}
}
export function toggle() {
  options.on = !options.on;
  if (options.on && !options.music) options.music = 0.63;
  apply();
}
export function initSound() {
  $('#music').onclick = toggle;
  for (const k of ['music', 'effects'])
    $('#' + k + 'Vol').oninput = (e) => {
      options[k] = Number(e.target.value) / 100;
      if (k === 'music') options.on = options.music > 0;
      apply();
    };
  apply();
  window.addEventListener('keydown', unlock, true);
  window.addEventListener('pointerdown', unlock, true);
  document.addEventListener('visibilitychange', () => {
    if (!ctx) return;
    if (document.hidden) ctx.suspend();
    else ctx.resume().catch(() => {});
  });
}
function unlock() {
  if (ctx) {
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    return;
  }
  if (!window.AudioContext) return;
  ctx = new AudioContext();
  ctx.resume().catch(() => {});
  fx = ctx.createGain();
  fx.connect(ctx.destination);
  noise = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate);
  const wave = noise.getChannelData(0);
  for (let i = 0; i < wave.length; i++) wave[i] = Math.random() * 2 - 1;
  const src = ctx.createBufferSource();
  src.buffer = noise;
  src.loop = true;
  bed = ctx.createGain();
  bed.gain.value = 0;
  air = ctx.createBiquadFilter();
  air.type = 'bandpass';
  air.Q.value = 0.72;
  src.connect(air).connect(bed).connect(fx);
  src.start();
  player = performancePlayer(ctx);
  apply();
  soundscape(active);
}
export function soundscape(id) {
  active = id;
  if (!ctx) return;
  air.frequency.setTargetAtTime([700, 1620, 132, 410, 590, 203, 100][id] || 220, ctx.currentTime, 0.51);
  bed.gain.setTargetAtTime([0.031, 0.066, 0.136, 0.109, 0.131, 0.071, 0.11][id] || 0.018, ctx.currentTime, 0.72);
  player?.change(id);
}
export function pulseSound(t, fast) {
  if (!ctx || ctx.state !== 'running') return;
  if (active === 3 || active === 4)
    air.frequency.setTargetAtTime((active === 3 ? 400 : 690) + Math.sin(t * 1.52) * 173, ctx.currentTime, 0.12);
  player?.pulse(fast);
}
function rustle(start, end, duration, volume, q = 0.87, delay = 0) {
  const src = ctx.createBufferSource(),
    filter = ctx.createBiquadFilter(),
    env = ctx.createGain(),
    now = ctx.currentTime + delay;
  src.buffer = noise;
  filter.type = 'bandpass';
  filter.Q.value = q;
  filter.frequency.setValueAtTime(start, now);
  filter.frequency.exponentialRampToValueAtTime(end, now + duration);
  env.gain.setValueAtTime(0, now);
  env.gain.linearRampToValueAtTime(volume, now + 0.009);
  env.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  src.connect(filter).connect(env).connect(fx);
  src.start(now, Math.random());
  src.stop(now + duration + 0.01);
}
export function effect(name) {
  if (!ctx || ctx.state !== 'running' || !options.effects) return;
  switch (name) {
    case 'jump':
      rustle(790, 4050, 0.32, 0.39, 3);
      break;
    case 'spin':
      rustle(4800, 423, 0.37, 0.45);
      rustle(2110, 440, 0.29, 0.26, 2, 0.16);
      break;
    case 'land':
      rustle(344, 73, 0.21, 0.9);
      rustle(2300, 640, 0.118, 0.24);
      break;
    case 'coin':
      rustle(7940, 6340, 0.166, 0.68, 22);
      rustle(5170, 4820, 0.063, 0.56, 13);
      break;
    case 'flag':
      rustle(910, 5130, 0.6, 0.54, 4);
      rustle(3440, 6770, 0.617, 0.38, 7, 0.082);
      break;
    case 'gear':
      rustle(1280, 235, 0.169, 0.79, 4);
      rustle(381, 73, 0.29, 0.92, 1, 0.086);
      break;
    case 'thunder':
      rustle(2290, 83, 0.92, 0.79);
      rustle(232, 63, 1.42, 1.81, 1, 0.079);
      break;
    case 'fall':
      rustle(2330, 118, 1.24, 0.81, 6);
      break;
    case 'water':
      rustle(1910, 540, 0.713, 0.66);
      rustle(230, 2730, 0.637, 0.59, 1, 0.116);
      break;
    case 'burn':
      rustle(5375, 1700, 0.72, 0.56);
      rustle(380, 108, 0.56, 0.67);
      break;
    default:
      rustle(645, 71, 0.34, 1.36);
      rustle(3824, 768, 0.2, 0.39);
  }
}
