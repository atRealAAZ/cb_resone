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
let nextBed = 0;
export function pulseSound(t, fast, distance = 99) {
  if (!ctx || ctx.state !== 'running') return;
  if (ctx.currentTime > nextBed && active <= 6) {
    nextBed = ctx.currentTime + 0.081;
    const gain = [0.064, 0.079, 0.159, 0.124, 0.159, 0.081, 0.12][active];
    const presence = 1 / (1 + distance * distance * 0.044);
    bed.gain.setTargetAtTime(gain * (0.368 + presence * 1.432), ctx.currentTime, 0.094);
    if (active === 3 || active === 4)
      air.frequency.setTargetAtTime((active === 3 ? 400 : 690) + Math.sin(t * 1.52) * 173, ctx.currentTime, 0.12);
  }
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
// Contact noises, defined by the frequency sweep, decay, level and resonance of the material.
// Layer dry impacts and delayed scuffs with slightly different cutoffs on each footfall.
const contacts = {
  grass: [1670, 325, 0.086, 0.117, 0.86],
  woodstep: [587, 213, 0.078, 0.297, 2.4],
  stone: [760, 94, 0.097, 0.241, 1.3],
  metal: [3071, 883, 0.136, 0.235, 5.3],
  splash: [2692, 389, 0.161, 0.219, 0.92],
  slide: [4412, 224, 0.448, 0.437, 1.2],
  slam: [257, 44, 0.53, 1.41, 0.7],
  plunge: [4040, 411, 0.17, 0.452, 1.8],
  leap: [117, 1182, 0.296, 0.695, 1.56],
  gust: [382, 2221, 0.73, 0.441, 0.86],
  kick: [2511, 182, 0.18, 0.84, 1.23],
  warning: [411, 3390, 0.248, 0.667, 5.13],
  secret: [8424, 1261, 0.734, 0.517, 5.33],
};
const debris = {
  wood: [752, 241, 0.224, 1.42],
  cache: [1584, 409, 0.316, 2.7],
  iron: [3290, 781, 0.397, 7.92],
  spring: [220, 3125, 0.322, 8.32],
  switch: [3168, 481, 0.178, 4.7],
  veil: [683, 6594, 0.51, 3.98],
  fuse: [6211, 2438, 0.18, 2.7],
  crown: [8045, 1370, 0.536, 8.1],
};
const creatures = {
  crab: 1533,
  monkey: 2332,
  bloom: 413,
  beetle: 3670,
  walker: 284,
  furnace: 611,
  pirate: 739,
  bat: 6342,
  ghost: 1272,
  goat: 953,
  hawk: 4340,
  sentry: 2971,
  bellows: 193,
  lion: 334,
  oracle: 1926,
  shade: 888,
};
const fatalities = {
  pit: [4418, 126, 1.081],
  plunge: [2516, 94, 0.464],
  sea: [4887, 271, 0.731],
  fire: [3337, 1516, 0.586],
  lava: [637, 2273, 0.916],
  electric: [6443, 4094, 0.341],
  crush: [231, 55, 0.483],
  spike: [1711, 5371, 0.288],
  wind: [664, 3697, 0.991],
  magic: [1482, 166, 0.711],
  enemy: [962, 192, 0.593],
  plant: [671, 112, 0.297],
  saw: [6317, 803, 0.758],
  wheel: [3860, 321, 0.443],
  aurax: [361, 82, 0.922],
  explosion: [288, 55, 1.073],
};
function foley(name) {
  if (contacts[name]) {
    const [a, b, t, v, q] = contacts[name],
      r = 0.89 + Math.random() * 0.22;
    rustle(a * r, b, t, v, q);
    rustle(t < 0.17 ? 228 : 891, 103, t * 0.68, v * 0.55, 1, 0.022);
    if (name === 'slam' || name === 'slide')
      for (let j = 0; j < 5; j++) rustle(2488, 419, 0.089, 0.224, 2, 0.044 * j);
  } else if (debris[name]) {
    const [a, b, t, q] = debris[name];
    rustle(a, b, t, 0.74, q);
    if (name !== 'fuse') rustle(351, 76, 0.223, 0.88);
    for (let i = 0; i < (name === 'cache' ? 7 : 3); i++)
      rustle(2301 + Math.random() * 3741, 454, 0.135, 0.35, q, 0.035 * i + Math.random() * 0.041);
  } else if (name.startsWith('foe-')) {
    const f = creatures[name.slice(4)] || 463;
    rustle(f, f * 0.217, 0.283, 0.91, 4);
    rustle(f * 0.41, 231, 0.354, 0.64, 1, 0.097);
    rustle(4605, 1277, 0.105, 0.385);
  } else if (name.startsWith('death-')) {
    const kind = name.slice(6),
      [a, b, t] = fatalities[kind] || fatalities.enemy;
    rustle(a, b, t, 0.97, 2);
    rustle(336, 61, 0.38, 1.14, 1, 0.059);
    const count = ['electric', 'saw'].includes(kind) ? 8 : ['wheel', 'plant', 'lava'].includes(kind) ? 3 : 1;
    for (let i = 0; i < count; i++) rustle(b * 1.35, a * 0.79, t * 0.51, 0.47, 1.45, 0.107 * i + 0.125);
    if (kind === 'sea') rustle(357, 2730, 0.536, 0.782, 1, 0.209);
    if (kind === 'explosion' || kind === 'aurax') rustle(3251, 91, 1.22, 1.04, 0.73);
  } else return false;
  return true;
}

export function effect(name) {
  if (!ctx || ctx.state !== 'running' || !options.effects) return;
  if (foley(name)) return;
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
