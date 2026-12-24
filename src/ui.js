import { completion } from './treasure.js';
export const $ = (s) => document.querySelector(s);
export function logo() {
  const c = $('#logo').getContext('2d');
  c.font = '284px Lilita';
  c.textAlign = 'center';
  c.lineJoin = 'round';
  const text = 'ROCCO',
    a = [-10, -4, 1, 7, 10],
    x = [161, 338, 504, 664, 839];
  const grad = c.createLinearGradient(0, -201, 0, 8);
  for (const [t, col] of [
    [0, '#fff78a'],
    [0.46, '#ffde39'],
    [0.5, '#ffc01b'],
    [1, '#ff8018'],
  ])
    grad.addColorStop(t, col);
  for (const [color, width, offset] of [
    ['#2a1632', 46, 21],
    ['#2a1632', 43, 0],
    ['#be3920', 22, 14],
    ['#7d2325', 23, 4],
    ['#fff2a1', 9, 0],
    [grad, 0, 2],
  ]) {
    [...text].forEach((char, i) => {
      c.save();
      c.translate(x[i], 239 + (i - 2) ** 2 * 7 + offset);
      c.rotate((a[i] * Math.PI) / 180);
      c.scale(1, i === 0 ? 1.09 : 1);
      if (width) {
        c.strokeStyle = color;
        c.lineWidth = width;
        c.strokeText(char, 0, 0);
      } else {
        c.fillStyle = color;
        c.fillText(char, 0, 0);
      }
      c.restore();
    });
  }
  c.lineWidth = 18;
  c.strokeStyle = '#281635';
  c.beginPath();
  c.moveTo(109, 297);
  c.quadraticCurveTo(500, 243, 891, 297);
  c.lineTo(846, 334);
  c.lineTo(874, 383);
  c.quadraticCurveTo(500, 331, 126, 383);
  c.lineTo(154, 334);
  c.closePath();
  c.stroke();
  c.fillStyle = '#096772';
  c.fill();
  c.strokeStyle = '#1da19a';
  c.lineWidth = 6;
  c.stroke();
  c.font = '54px Lilita';
  c.fillStyle = '#fff4c4';
  c.shadowColor = '#17203c';
  c.shadowOffsetY = 6;
  const title = 'DE ZONNESLEUTELS';
  let u = 500 - c.measureText(title).width / 2 - 2 * (title.length - 1);
  for (const ch of title) {
    const w = c.measureText(ch).width;
    c.save();
    c.translate(u + w / 2, 331 + (u - 480) ** 2 * 0.000179);
    c.rotate(0.00036 * (u - 480));
    c.fillText(ch, 0, 0);
    c.restore();
    u += w + 4;
  }
  for (const n of [201, 799]) {
    c.save();
    c.translate(n, 328);
    c.rotate(Math.PI / 4);
    c.fillStyle = '#ffcb24';
    c.fillRect(-12, -12, 24, 24);
    c.restore();
  }
}
const icon = (name, cls = '') => '<svg class="' + cls + '"><use href="#' + name + '"/></svg>';
export const relicCount = (mask) => [1, 2, 4].filter((i) => mask & i).length;
export function stats(w, p, records) {
  const lives = '<div class="pill deaths" title="Doodgegaan">' + icon('skull') + p.deaths + '</div>';
  $('#stats').innerHTML = !w.id
    ? '<div class="pill">' +
      icon('key') +
      [1, 2, 3, 4, 5].filter((n) => records[n]?.won).length +
      '<small>/ 5</small></div><div class="pill charm">' +
      completion(records) +
      '%</div>'
    : w.boss
      ? lives
      : lives +
        '<div class="pill">' +
        icon('coin') +
        p.coins +
        '<small>/ ' +
        w.total +
        '</small></div><div class="pill charm">◆ ' +
        relicCount(p.relics) +
        '<small>/ 3</small></div><div class="pill boxes"><i></i>' +
        p.boxes +
        '<small>/ ' +
        w.boxTotal +
        '</small></div>';
}
