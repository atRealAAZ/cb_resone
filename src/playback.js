// Fixed event data, rendered exclusively from the historical editions documented in README.
// Each record is delta ticks, key, sustained ticks, velocity. No external sound bank.
import scores from './editions.json';
export function performancePlayer(ctx) {
  const master = ctx.createGain(),
    echo = ctx.createDelay(),
    wet = ctx.createGain();
  master.gain.value = 0;
  echo.delayTime.value = 0.084;
  wet.gain.value = 0.14;
  master.connect(ctx.destination);
  master.connect(echo).connect(wet).connect(ctx.destination);
  let id = -1,
    track,
    fast = false,
    channel,
    interrupted;
  const banks = new Map();
  function instrument(key, bass) {
    const tone = bass ? 0 : [1, 2, 3, 4, 5, 6, 7, 5, 6][id];
    const k = tone * 128 + key;
    if (banks.has(k)) return banks.get(k);
    // Wood, reeds, struck bars, harp and brass. Only the recorded keys are sounded.
    const [a, b, c, h, decay] = [
      [0.51, 0.27, 0.11, 4, 4],
      [0.26, 0.15, 0.25, 4, 4.4],
      [0.045, 0.11, 0.63, 4.04, 5.9],
      [0.39, 0.26, 0.33, 5.22, 5],
      [0.09, 0.04, 0.32, 3.015, 2.4],
      [0.45, 0.31, 0.16, 4, 4.8],
      [0.37, 0.19, 0.075, 6, 2.9],
      [0.53, 0.39, 0.24, 5, 2.48],
    ][tone];
    const hz = 440 * 2 ** ((key - 69) / 12),
      rate = 24000;
    const buf = ctx.createBuffer(1, rate * 1.6, rate),
      data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      const t = i / rate,
        x = t * 2 * Math.PI * hz;
      data[i] =
        Math.min(1, t * 280) *
        Math.exp(-t * decay) *
        (0.64 * Math.sin(x) +
          0.4 * (a * Math.sin(2 * x) + b * Math.sin(3 * x)) +
          c * Math.sin(h * x) * Math.exp(-17 * t));
    }
    banks.set(k, buf);
    return buf;
  }
  function run() {
    if (!track || ctx.state !== 'running') return;
    const [, bpm, length] = scores[id],
      s = track;
    // Do not bunch up notes if the tab or a slow graphics driver stalled.
    s.next = Math.max(s.next, ctx.currentTime);
    while (s.next < ctx.currentTime + 0.19) {
      const beat = 60 / (bpm * 96 * (fast && id < 7 ? 1.115 : 1)),
        pos = s.index;
      const key = s.bytes[pos + 2],
        duration = s.bytes[pos + 3] + 256 * s.bytes[pos + 4];
      const note = ctx.createBufferSource(),
        gain = ctx.createGain(),
        start = Math.max(s.next, ctx.currentTime);
      note.buffer = instrument(key, key < 52);
      const finish = start + Math.min(1.48, duration * beat + 0.026);
      gain.gain.setValueAtTime(((key < 52 ? 0.26 : 0.189) * s.bytes[pos + 5]) / 88, start);
      gain.gain.setTargetAtTime(0, finish, 0.016);
      note.connect(gain).connect(channel);
      note.start(start);
      note.stop(finish + 0.1);
      s.index += 6;
      if (s.index === s.bytes.length) {
        if (id >= 7) {
          track = null;
          return;
        }
        s.index = 0;
        s.next += (length - s.tick) * beat;
        s.tick = 0;
      }
      const delta = s.bytes[s.index] + 256 * s.bytes[s.index + 1];
      s.tick += delta;
      s.next += beat * delta;
    }
  }
  setInterval(run, 48);
  return {
    volume(n) {
      master.gain.setTargetAtTime(n, ctx.currentTime, 0.015);
    },
    change(n) {
      if (n === id && track) return;
      const old = channel;
      if (old) {
        old.gain.setTargetAtTime(0, ctx.currentTime, 0.081);
        setTimeout(() => old.disconnect(), 800);
      }
      // Resume the course at the next unscheduled note after the short death cue.
      if (n === 8 && id >= 1 && id <= 6) interrupted = { id, track };
      id = n;
      fast = false;
      channel = ctx.createGain();
      channel.connect(master);
      channel.gain.value = 0.32;
      channel.gain.setTargetAtTime(1, ctx.currentTime, 0.19);
      if (interrupted?.id === n) {
        track = interrupted.track;
        interrupted = null;
        track.next = ctx.currentTime + 0.045;
        run();
        return;
      }
      if (n !== 8) interrupted = null;
      const bytes = Uint8Array.from(atob(scores[n][3]), (x) => x.charCodeAt(0));
      const tick = bytes[0] + 256 * bytes[1];
      track = { bytes, index: 0, tick, next: ctx.currentTime + 0.045 };
      run();
    },
    pulse(speed) {
      fast = speed;
    },
  };
}
