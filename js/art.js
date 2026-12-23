/* art.js — ふわもちの 絵を SVG で つくる(部品の くみあわせ)。外部の 絵は つかわない。 */
'use strict';

var ART_UID = 0;
var EYE_DARK = '#3b2a4f';

/* ---------- いろの 道具 ---------- */
function hx2(c) { c = c.replace('#', ''); if (c.length === 3) c = c[0] + c[0] + c[1] + c[1] + c[2] + c[2]; var n = parseInt(c, 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
function rgb2hx(r, g, b) { function h(v) { v = Math.max(0, Math.min(255, Math.round(v))); return (v < 16 ? '0' : '') + v.toString(16); } return '#' + h(r) + h(g) + h(b); }
function mix(a, b, t) { var A = hx2(a), B = hx2(b); return rgb2hx(A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t); }
function luma(c) { var A = hx2(c); return 0.299 * A[0] + 0.587 * A[1] + 0.114 * A[2]; }
function toHsl(c) {
  var A = hx2(c), r = A[0] / 255, g = A[1] / 255, b = A[2] / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), h = 0, s = 0, l = (mx + mn) / 2;
  if (mx !== mn) { var d = mx - mn; s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
    h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60; }
  return [h, s, l];
}
function fromHsl(h, s, l) {
  h = ((h % 360) + 360) % 360 / 360;
  function f(p, q, t) { if (t < 0) t += 1; if (t > 1) t -= 1; if (t < 1 / 6) return p + (q - p) * 6 * t; if (t < 1 / 2) return q; if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6; return p; }
  if (s === 0) return rgb2hx(l * 255, l * 255, l * 255);
  var q = l < 0.5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q;
  return rgb2hx(f(p, q, h + 1 / 3) * 255, f(p, q, h) * 255, f(p, q, h - 1 / 3) * 255);
}
function shinyColor(c, alt) {
  var h = toHsl(c);
  if (h[1] < 0.18) return alt;                       // しろ・はいいろは きんいろ/ピンクに
  return fromHsl(h[0] + 150, Math.min(1, h[1] * 0.9 + 0.1), Math.min(0.88, Math.max(0.55, h[2])));
}

/* ---------- からだの かたち ---------- */
function starPath(cx, cy, R, r) {
  var d = '', i, a;
  for (i = 0; i < 10; i++) { a = -Math.PI / 2 + i * Math.PI / 5; var rr = i % 2 ? r : R; d += (i ? 'L' : 'M') + (cx + Math.cos(a) * rr).toFixed(1) + ' ' + (cy + Math.sin(a) * rr).toFixed(1); }
  return d + 'Z';
}
var BODY = {
  maru: { s: ['<ellipse cx="100" cy="122" rx="62" ry="57"/>'], top: 65, fy: 118, ear: [64, 82], side: [42, 126], hl: [72, 88], acc: [70, 76], eg: 23 },
  mochi: { s: ['<path d="M36 152C36 100 66 76 100 76S164 100 164 152C164 172 140 180 100 180S36 172 36 152Z"/>'], top: 76, fy: 134, ear: [60, 94], side: [40, 140], hl: [68, 100], acc: [66, 90], eg: 24 },
  shizuku: { s: ['<path d="M100 54C116 80 160 104 160 138C160 166 134 180 100 180S40 166 40 138C40 104 84 80 100 54Z"/>'], top: 54, fy: 138, ear: [70, 100], side: [44, 140], hl: [76, 106], acc: [80, 82], eg: 21 },
  tamago: { s: ['<path d="M100 60C134 60 158 106 158 136C158 164 134 180 100 180S42 164 42 136C42 106 66 60 100 60Z"/>'], top: 60, fy: 130, ear: [76, 80], side: [46, 136], hl: [76, 92], acc: [76, 78], eg: 21 },
  kumo: { s: ['<circle cx="66" cy="128" r="32"/>', '<circle cx="134" cy="128" r="32"/>', '<circle cx="100" cy="102" r="40"/>', '<circle cx="74" cy="104" r="24"/>', '<circle cx="126" cy="104" r="24"/>', '<ellipse cx="100" cy="152" rx="60" ry="28"/>'], top: 62, fy: 130, ear: [70, 84], side: [38, 134], hl: [82, 80], acc: [70, 82], eg: 23 },
  kaku: { s: ['<rect x="42" y="70" width="116" height="110" rx="38"/>'], top: 70, fy: 122, ear: [62, 80], side: [42, 128], hl: [66, 88], acc: [66, 78], eg: 23 },
  onigiri: { s: ['<path d="M100 62C120 62 164 136 162 156C160 176 132 180 100 180S40 176 38 156C36 136 80 62 100 62Z"/>'], top: 62, fy: 140, ear: [84, 78], side: [48, 146], hl: [88, 86], acc: [84, 78], eg: 20 },
  nashi: { s: ['<path d="M100 64C126 64 134 92 142 110C158 130 164 146 160 160C154 178 128 180 100 180S46 178 40 160C36 146 42 130 58 110C66 92 74 64 100 64Z"/>'], top: 64, fy: 136, ear: [80, 76], side: [44, 146], hl: [84, 82], acc: [80, 76], eg: 20 },
  heart: { s: ['<path d="M100 176C58 150 36 126 36 100C36 76 54 62 74 62C88 62 96 70 100 80C104 70 112 62 126 62C146 62 164 76 164 100C164 126 142 150 100 176Z"/>'], top: 64, fy: 110, ear: [62, 72], side: [40, 108], hl: [60, 84], acc: [62, 68], eg: 23 },
  hoshi: { s: ['<path d="' + starPath(100, 126, 70, 44) + '"/>'], top: 58, fy: 128, ear: [74, 88], side: [40, 118], hl: [84, 98], acc: [76, 76], eg: 21, round: 12 },
  obake: { s: ['<path d="M42 112C42 78 68 56 100 56S158 78 158 112L158 166Q143.5 186 129 166Q114.5 186 100 166Q85.5 186 71 166Q56.5 186 42 166Z"/>'], top: 56, fy: 112, ear: [66, 74], side: [42, 122], hl: [70, 80], acc: [70, 68], eg: 23 }
};

/* ---------- 小さな 部品 ---------- */
function heartPath(x, y, s) {
  return 'M' + x + ' ' + (y + 6 * s) + 'C' + (x - 9 * s) + ' ' + (y + 0 * s) + ' ' + (x - 8 * s) + ' ' + (y - 7 * s) + ' ' + (x - 3.5 * s) + ' ' + (y - 6.5 * s) +
    'C' + (x - 1.2 * s) + ' ' + (y - 6.3 * s) + ' ' + x + ' ' + (y - 4.5 * s) + ' ' + x + ' ' + (y - 3.5 * s) +
    'C' + x + ' ' + (y - 4.5 * s) + ' ' + (x + 1.2 * s) + ' ' + (y - 6.3 * s) + ' ' + (x + 3.5 * s) + ' ' + (y - 6.5 * s) +
    'C' + (x + 8 * s) + ' ' + (y - 7 * s) + ' ' + (x + 9 * s) + ' ' + y + ' ' + x + ' ' + (y + 6 * s) + 'Z';
}
function spark(x, y, r, fill) {   // 4つ角の きらきら
  var q = r * 0.28;
  return '<path d="M' + x + ' ' + (y - r) + 'Q' + (x + q) + ' ' + (y - q) + ' ' + (x + r) + ' ' + y + 'Q' + (x + q) + ' ' + (y + q) + ' ' + x + ' ' + (y + r) +
    'Q' + (x - q) + ' ' + (y + q) + ' ' + (x - r) + ' ' + y + 'Q' + (x - q) + ' ' + (y - q) + ' ' + x + ' ' + (y - r) + 'Z" fill="' + fill + '"/>';
}
function flower(x, y, r, pet, mid) {
  var s = '', i;
  for (i = 0; i < 5; i++) { var a = -Math.PI / 2 + i * Math.PI * 2 / 5; s += '<circle cx="' + (x + Math.cos(a) * r).toFixed(1) + '" cy="' + (y + Math.sin(a) * r).toFixed(1) + '" r="' + (r * 0.85).toFixed(1) + '" fill="' + pet + '"/>'; }
  return s + '<circle cx="' + x + '" cy="' + y + '" r="' + (r * 0.7).toFixed(1) + '" fill="' + mid + '"/>';
}
function mirror(inner) { return inner + '<g transform="translate(200 0) scale(-1 1)">' + inner + '</g>'; }

/* ---------- め ---------- */
function eyeOne(type, x, y, k, tint) {
  var s = '';
  switch (type) {
    case 'kira': case 'hoshi': case 'uru':
      s += '<ellipse cx="' + x + '" cy="' + y + '" rx="' + 9.5 * k + '" ry="' + 12 * k + '" fill="' + EYE_DARK + '"/>';
      s += '<ellipse cx="' + x + '" cy="' + (y + 4.5 * k) + '" rx="' + 7 * k + '" ry="' + 5.5 * k + '" fill="' + tint + '" opacity=".75"/>';
      if (type === 'hoshi') s += spark(x - 2.5 * k, y - 4 * k, 5.5 * k, '#fff');
      else s += '<circle cx="' + (x - 3.2 * k) + '" cy="' + (y - 4.6 * k) + '" r="' + 3.9 * k + '" fill="#fff"/>';
      s += '<circle cx="' + (x + 3.6 * k) + '" cy="' + (y + 4 * k) + '" r="' + 1.9 * k + '" fill="#fff"/>';
      if (type === 'uru') s += '<path d="M' + (x + 6 * k) + ' ' + (y + 10 * k) + 'q3 6 0 8q-3-2 0-8Z" fill="#8fd3ff" stroke="#5aa9e6" stroke-width="1"/>';
      break;
    case 'shiro':
      s += '<ellipse cx="' + x + '" cy="' + y + '" rx="' + 10 * k + '" ry="' + 11 * k + '" fill="#fff" stroke="' + EYE_DARK + '" stroke-width="' + 2.4 * k + '"/>';
      s += '<circle cx="' + (x + 1 * k) + '" cy="' + (y + 2 * k) + '" r="' + 6.2 * k + '" fill="' + EYE_DARK + '"/><circle cx="' + (x - 1 * k) + '" cy="' + (y - 0.5 * k) + '" r="' + 2.3 * k + '" fill="#fff"/>';
      break;
    case 'tsubu':
      s += '<ellipse cx="' + x + '" cy="' + y + '" rx="' + 4.6 * k + '" ry="' + 8 * k + '" fill="' + EYE_DARK + '"/><ellipse cx="' + (x - 1.2 * k) + '" cy="' + (y - 3.2 * k) + '" rx="' + 1.6 * k + '" ry="' + 2.2 * k + '" fill="#fff"/>';
      break;
    case 'jito':
      s += '<path d="M' + (x - 9 * k) + ' ' + (y - 1 * k) + 'L' + (x + 9 * k) + ' ' + (y - 1 * k) + 'A' + 9 * k + ' ' + 8 * k + ' 0 0 1 ' + (x - 9 * k) + ' ' + (y - 1 * k) + 'Z" fill="' + EYE_DARK + '"/><circle cx="' + (x - 2.5 * k) + '" cy="' + (y + 2.5 * k) + '" r="' + 2 * k + '" fill="#fff"/>';
      s += '<path d="M' + (x - 11 * k) + ' ' + (y - 1.5 * k) + 'L' + (x + 11 * k) + ' ' + (y - 1.5 * k) + '" stroke="' + EYE_DARK + '" stroke-width="' + 2.8 * k + '" stroke-linecap="round"/>';
      break;
    case 'donut':
      s += '<circle cx="' + x + '" cy="' + y + '" r="' + 8 * k + '" fill="#fff" stroke="' + EYE_DARK + '" stroke-width="' + 3.4 * k + '"/><circle cx="' + x + '" cy="' + (y + 1 * k) + '" r="' + 3.6 * k + '" fill="' + EYE_DARK + '"/>';
      break;
    case 'maru':
      s += '<circle cx="' + x + '" cy="' + y + '" r="' + 6.5 * k + '" fill="' + EYE_DARK + '"/><circle cx="' + (x - 2 * k) + '" cy="' + (y - 2.4 * k) + '" r="' + 2.3 * k + '" fill="#fff"/>';
      break;
    case 'ten':
      s += '<circle cx="' + x + '" cy="' + y + '" r="' + 4 * k + '" fill="' + EYE_DARK + '"/><circle cx="' + (x - 1.2 * k) + '" cy="' + (y - 1.4 * k) + '" r="' + 1.2 * k + '" fill="#fff"/>';
      break;
    case 'nico':
      s += '<path d="M' + (x - 8 * k) + ' ' + (y + 3 * k) + 'Q' + x + ' ' + (y - 8 * k) + ' ' + (x + 8 * k) + ' ' + (y + 3 * k) + '" fill="none" stroke="' + EYE_DARK + '" stroke-width="' + 4 * k + '" stroke-linecap="round"/>';
      break;
    case 'close':
      s += '<path d="M' + (x - 8 * k) + ' ' + y + 'Q' + x + ' ' + (y + 7 * k) + ' ' + (x + 8 * k) + ' ' + y + '" fill="none" stroke="' + EYE_DARK + '" stroke-width="' + 3.6 * k + '" stroke-linecap="round"/>';
      break;
    case 'tare':
      s += '<ellipse cx="' + x + '" cy="' + (y + 1 * k) + '" rx="' + 7.5 * k + '" ry="' + 9 * k + '" fill="' + EYE_DARK + '"/>';
      s += '<ellipse cx="' + x + '" cy="' + (y + 4.5 * k) + '" rx="' + 5.5 * k + '" ry="' + 4 * k + '" fill="' + tint + '" opacity=".7"/>';
      s += '<circle cx="' + (x - 2.4 * k) + '" cy="' + (y - 2.6 * k) + '" r="' + 2.9 * k + '" fill="#fff"/>';
      s += '<path d="M' + (x - 8 * k) + ' ' + (y - 11 * k) + 'L' + (x + 5 * k) + ' ' + (y - 14 * k) + '" stroke="' + EYE_DARK + '" stroke-width="' + 2.4 * k + '" stroke-linecap="round" opacity=".75"/>';
      break;
    case 'tsuri':
      s += '<ellipse cx="' + x + '" cy="' + y + '" rx="' + 9 * k + '" ry="' + 9.5 * k + '" fill="' + EYE_DARK + '" transform="rotate(-14 ' + x + ' ' + y + ')"/>';
      s += '<ellipse cx="' + x + '" cy="' + (y + 3.5 * k) + '" rx="' + 6 * k + '" ry="' + 4.5 * k + '" fill="' + tint + '" opacity=".75"/>';
      s += '<circle cx="' + (x - 2.8 * k) + '" cy="' + (y - 3.4 * k) + '" r="' + 3.2 * k + '" fill="#fff"/>';
      s += '<path d="M' + (x - 9 * k) + ' ' + (y - 5 * k) + 'L' + (x - 13 * k) + ' ' + (y - 9 * k) + '" stroke="' + EYE_DARK + '" stroke-width="' + 2.6 * k + '" stroke-linecap="round"/>';
      break;
    case 'heart':
      s += '<path d="' + heartPath(x, y, 1.45 * k) + '" fill="#e8467c" stroke="' + EYE_DARK + '" stroke-width="' + 1.6 * k + '"/><circle cx="' + (x - 3.5 * k) + '" cy="' + (y - 3.5 * k) + '" r="' + 2.2 * k + '" fill="#fff"/>';
      break;
    case 'nemu':
      s += '<path d="M' + (x - 9 * k) + ' ' + y + 'Q' + x + ' ' + (y + 11 * k) + ' ' + (x + 9 * k) + ' ' + y + 'Z" fill="' + EYE_DARK + '"/>';
      s += '<circle cx="' + (x - 2 * k) + '" cy="' + (y + 3 * k) + '" r="' + 1.8 * k + '" fill="#fff"/>';
      s += '<path d="M' + (x - 10 * k) + ' ' + y + 'L' + (x + 10 * k) + ' ' + y + '" stroke="' + EYE_DARK + '" stroke-width="' + 2.8 * k + '" stroke-linecap="round"/>';
      break;
    case 'guru':
      s += '<path d="M' + x + ' ' + y + 'm-1 0a1 1 0 1 1 2 0a3 3 0 1 1-6 0a5 5 0 1 1 10 0a7 7 0 1 1-14 0" transform="translate(' + (x - x * k) + ' ' + (y - y * k) + ') scale(' + k + ')" fill="none" stroke="' + EYE_DARK + '" stroke-width="2.2" stroke-linecap="round"/>';
      break;
    case 'mecha': case 'mecha_nico': case 'mecha_close':
      s += '<rect x="' + (x - 8 * k) + '" y="' + (y - 9 * k) + '" width="' + 16 * k + '" height="' + 18 * k + '" rx="' + 5 * k + '" fill="#2b3a55"/>';
      if (type === 'mecha') s += '<rect x="' + (x - 5 * k) + '" y="' + (y - 6 * k) + '" width="' + 10 * k + '" height="' + 12 * k + '" rx="' + 3 * k + '" fill="#7ff4ff"/><rect x="' + (x - 3.5 * k) + '" y="' + (y - 4.5 * k) + '" width="' + 3 * k + '" height="' + 4 * k + '" rx="1" fill="#fff"/>';
      else if (type === 'mecha_nico') s += '<path d="M' + (x - 5 * k) + ' ' + (y + 2 * k) + 'L' + x + ' ' + (y - 3 * k) + 'L' + (x + 5 * k) + ' ' + (y + 2 * k) + '" fill="none" stroke="#7ff4ff" stroke-width="' + 2.6 * k + '" stroke-linecap="round" stroke-linejoin="round"/>';
      else s += '<path d="M' + (x - 5 * k) + ' ' + y + 'L' + (x + 5 * k) + ' ' + y + '" stroke="#7ff4ff" stroke-width="' + 2.6 * k + '" stroke-linecap="round"/>';
      break;
  }
  return s;
}
function eyesSvg(type, fy, eg, tint, single, k) {
  if (single) {
    var x = 100, y = fy - 2, K = k * 1.6;
    if (type === 'ichi') {
      return '<ellipse cx="100" cy="' + y + '" rx="' + 15 * k + '" ry="' + 16 * k + '" fill="#fff" stroke="' + EYE_DARK + '" stroke-width="' + 2.6 * k + '"/>' +
        '<circle cx="100" cy="' + (y + 2 * k) + '" r="' + 9 * k + '" fill="' + EYE_DARK + '"/><circle cx="100" cy="' + (y + 5 * k) + '" r="' + 5 * k + '" fill="' + tint + '" opacity=".7"/>' +
        '<circle cx="' + (100 - 3 * k) + '" cy="' + (y - 2 * k) + '" r="' + 3.4 * k + '" fill="#fff"/><circle cx="' + (100 + 3.5 * k) + '" cy="' + (y + 6 * k) + '" r="' + 1.5 * k + '" fill="#fff"/>';
    }
    return eyeOne(type, x, y, K, tint);
  }
  return eyeOne(type, 100 - eg, fy, k, tint) + eyeOne(type, 100 + eg, fy, k, tint);
}

/* ---------- くち ---------- */
function mouthSvg(type, y, k) {
  var st = '" fill="none" stroke="' + EYE_DARK + '" stroke-width="' + 3 * k + '" stroke-linecap="round" stroke-linejoin="round"/>';
  function X(d) { return 100 + d * k; }
  function Y(d) { return y + d * k; }
  switch (type) {
    case 'w': return '<path d="M' + X(-9) + ' ' + Y(0) + 'Q' + X(-4.5) + ' ' + Y(6) + ' ' + X(0) + ' ' + Y(0) + 'Q' + X(4.5) + ' ' + Y(6) + ' ' + X(9) + ' ' + Y(0) + st;
    case 'neko3': return '<ellipse cx="100" cy="' + Y(-4) + '" rx="' + 2.6 * k + '" ry="' + 1.8 * k + '" fill="#ff7c9c"/><path d="M' + X(-7) + ' ' + Y(0) + 'Q' + X(-3.5) + ' ' + Y(5) + ' ' + X(0) + ' ' + Y(0) + 'Q' + X(3.5) + ' ' + Y(5) + ' ' + X(7) + ' ' + Y(0) + st;
    case 'smile': return '<path d="M' + X(-7) + ' ' + Y(0) + 'Q' + X(0) + ' ' + Y(7) + ' ' + X(7) + ' ' + Y(0) + st;
    case 'yaeba': return '<path d="M' + X(4) + ' ' + Y(2.6) + 'L' + X(6.5) + ' ' + Y(7) + 'L' + X(8) + ' ' + Y(1.4) + 'Z" fill="#fff" stroke="' + EYE_DARK + '" stroke-width="' + 1.2 * k + '" stroke-linejoin="round"/><path d="M' + X(-8) + ' ' + Y(0) + 'Q' + X(0) + ' ' + Y(7) + ' ' + X(8) + ' ' + Y(0) + st;
    case 'o': return '<ellipse cx="100" cy="' + Y(2) + '" rx="' + 4.2 * k + '" ry="' + 5 * k + '" fill="#7a2a3a"/><ellipse cx="100" cy="' + Y(4.5) + '" rx="' + 2.6 * k + '" ry="' + 2 * k + '" fill="#ff7a95"/>';
    case 'small': return '<ellipse cx="100" cy="' + Y(2) + '" rx="' + 2.6 * k + '" ry="' + 3 * k + '" fill="#7a2a3a"/>';
    case 'pero': return '<path d="M' + X(1) + ' ' + Y(2) + 'Q' + X(1) + ' ' + Y(10) + ' ' + X(5) + ' ' + Y(10) + 'Q' + X(9) + ' ' + Y(10) + ' ' + X(8) + ' ' + Y(2) + 'Z" fill="#ff7a95" stroke="' + EYE_DARK + '" stroke-width="' + 1.4 * k + '"/><path d="M' + X(-8) + ' ' + Y(0) + 'Q' + X(0) + ' ' + Y(6) + ' ' + X(9) + ' ' + Y(0) + st;
    case 'sankaku': return '<path d="M' + X(-9) + ' ' + Y(-1) + 'Q' + X(0) + ' ' + Y(16) + ' ' + X(9) + ' ' + Y(-1) + 'Z" fill="#7a2a3a" stroke="' + EYE_DARK + '" stroke-width="' + 2 * k + '" stroke-linejoin="round"/><ellipse cx="100" cy="' + Y(7.5) + '" rx="' + 4.5 * k + '" ry="' + 2.6 * k + '" fill="#ff7a95"/>';
    case 'e': return '<path d="M' + X(3) + ' ' + Y(-4) + 'Q' + X(-4) + ' ' + Y(-3) + ' ' + X(0) + ' ' + Y(0) + 'Q' + X(-4) + ' ' + Y(3) + ' ' + X(3) + ' ' + Y(4) + st;
    case 'tiny': return '<path d="M' + X(-5) + ' ' + Y(-2) + 'L' + X(5) + ' ' + Y(-2) + 'L' + X(0) + ' ' + Y(5) + 'Z" fill="#ffa94d" stroke="#d9770f" stroke-width="' + 1.6 * k + '" stroke-linejoin="round"/>';
    case 'grin': return '<path d="M' + X(-10) + ' ' + Y(-1) + 'Q' + X(0) + ' ' + Y(15) + ' ' + X(10) + ' ' + Y(-1) + 'Z" fill="#7a2a3a" stroke="' + EYE_DARK + '" stroke-width="' + 2 * k + '" stroke-linejoin="round"/><path d="M' + X(-8) + ' ' + Y(0) + 'L' + X(8) + ' ' + Y(0) + 'L' + X(7) + ' ' + Y(3) + 'L' + X(-7) + ' ' + Y(3) + 'Z" fill="#fff"/><ellipse cx="100" cy="' + Y(8) + '" rx="' + 4.5 * k + '" ry="' + 2.6 * k + '" fill="#ff7a95"/>';
    case 'line': return '<path d="M' + X(-5) + ' ' + Y(1) + 'L' + X(5) + ' ' + Y(1) + st;
    case 'kiba2': return '<path d="M' + X(-6) + ' ' + Y(2.4) + 'L' + X(-4) + ' ' + Y(7) + 'L' + X(-2) + ' ' + Y(3) + 'ZM' + X(6) + ' ' + Y(2.4) + 'L' + X(4) + ' ' + Y(7) + 'L' + X(2) + ' ' + Y(3) + 'Z" fill="#fff" stroke="' + EYE_DARK + '" stroke-width="' + 1.2 * k + '" stroke-linejoin="round"/><path d="M' + X(-9) + ' ' + Y(0) + 'Q' + X(0) + ' ' + Y(6) + ' ' + X(9) + ' ' + Y(0) + st;
    case 'heartm': return '<path d="' + heartPath(100, y + 3 * k, 0.95 * k) + '" fill="#ff6f91" stroke="' + EYE_DARK + '" stroke-width="' + 1.8 * k + '" stroke-linejoin="round"/>';
    case 'omega': return '<path d="M' + X(-11) + ' ' + Y(-2) + 'Q' + X(-11) + ' ' + Y(6) + ' ' + X(-5.5) + ' ' + Y(6) + 'Q' + X(0) + ' ' + Y(6) + ' ' + X(0) + ' ' + Y(0) + 'Q' + X(0) + ' ' + Y(6) + ' ' + X(5.5) + ' ' + Y(6) + 'Q' + X(11) + ' ' + Y(6) + ' ' + X(11) + ' ' + Y(-2) + st;
    case 'wavy': return '<path d="M' + X(-9) + ' ' + Y(2) + 'Q' + X(-4.5) + ' ' + Y(-2) + ' ' + X(0) + ' ' + Y(2) + 'Q' + X(4.5) + ' ' + Y(6) + ' ' + X(9) + ' ' + Y(2) + st;
  }
  return '';
}

/* ---------- ほっぺ ---------- */
function cheekSvg(type, fy, eg, k) {
  var y = fy + 10 * k, dx = eg + 13 * k, s = '';
  function one(x) {
    switch (type) {
      case 'maru': return '<ellipse cx="' + x + '" cy="' + y + '" rx="' + 8 * k + '" ry="' + 5 * k + '" fill="#ff7fa6" opacity=".5"/>';
      case 'heart': return '<path d="' + heartPath(x, y, 0.9 * k) + '" fill="#ff7fa6" opacity=".7"/>';
      case 'line': return '<path d="M' + (x - 5 * k) + ' ' + (y + 3 * k) + 'l3-6M' + x + ' ' + (y + 3 * k) + 'l3-6M' + (x + 5 * k) + ' ' + (y + 3 * k) + 'l3-6" stroke="#ff6f99" stroke-width="' + 2 * k + '" stroke-linecap="round" opacity=".8"/>';
      case 'kira': return '<ellipse cx="' + x + '" cy="' + y + '" rx="' + 8 * k + '" ry="' + 5 * k + '" fill="#ff9fc0" opacity=".45"/>' + spark(x + 3 * k, y - 1 * k, 3.6 * k, '#fff6a8');
    }
    return '';
  }
  if (type === 'none') return '';
  return one(100 - dx) + one(100 + dx);
}

/* ---------- みみ・つの(からだの うしろ / まえ) ---------- */
function earSvg(sp, B, C, stage, front) {
  var e = sp.ear, s = '', ex = B.ear[0], ey = B.ear[1], o = C.out, k = stage === 0 ? 0.7 : 1;
  var sw = ' stroke="' + o + '" stroke-width="4.5" stroke-linejoin="round"';
  function at(x, y, a, inner) { return '<g transform="translate(' + x + ' ' + y + ') rotate(' + a + ') scale(' + k + ')">' + inner + '</g>'; }
  var isFront = (e === 'kinoko' || e === 'donguri' || e === 'tsuki');
  if (front !== isFront) return '';
  switch (e) {
    case 'neko':
      return mirror(at(ex + 2, ey + 4, -22, '<path d="M-15 8L-5-30Q0-36 6-29L17 6Z" fill="' + C.c1 + '"' + sw + '/><path d="M-7 2L-2-19L8 2Z" fill="' + C.pink + '"/>'));
    case 'usagi':
      return mirror(at(ex + 6, ey + 6, -14, '<ellipse cx="0" cy="-30" rx="11" ry="32" fill="' + C.c1 + '"' + sw + '/><ellipse cx="0" cy="-28" rx="5" ry="22" fill="' + C.pink + '"/>'));
    case 'tare':
      return mirror(at(ex + 2, ey + 8, -118, '<ellipse cx="0" cy="-26" rx="10" ry="28" fill="' + C.c1 + '"' + sw + '/><ellipse cx="0" cy="-25" rx="4.5" ry="19" fill="' + C.c2 + '"/>'));
    case 'kuma':
      return mirror(at(ex + 2, ey + 4, -20, '<circle cx="0" cy="-6" r="14" fill="' + C.c1 + '"' + sw + '/><circle cx="0" cy="-6" r="7" fill="' + C.pink + '"/>'));
    case 'tsuno':
      return at(100, B.top + 6, 0, '<path d="M-9 6L0-36L9 6Z" fill="' + C.horn + '"' + sw + '/><path d="M-6-4L5-8M-4-16L4-19M-2-27L2-28" stroke="' + o + '" stroke-width="2" opacity=".5"/>');
    case 'tsuno2':
      return mirror(at(ex + 10, ey + 2, -12, '<path d="M-8 6Q-6-14 3-24Q4-8 9 6Z" fill="' + C.horn + '"' + sw + '/>'));
    case 'akuma':
      return mirror(at(ex + 8, ey + 2, -18, '<path d="M-8 6Q-8-10 3-22Q2-8 9 6Z" fill="#4a3360"' + sw + '/>'));
    case 'shika':
      var ant = 'M0 6L-3-20M-2-10L-13-18M-3-20L-1-31M-3-20L7-28';
      return mirror(at(ex + 6, ey + 2, -16, '<path d="' + ant + '" fill="none" stroke="' + o + '" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/><path d="' + ant + '" fill="none" stroke="' + C.antler + '" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>'));
    case 'hane':
      return mirror(at(B.side[0] + 8, B.side[1] - 18, -8, '<path d="M0 0C-12-24-38-24-42-8C-34-8-36 2-27 4C-22 13-10 12 0 7Z" fill="' + C.wing + '"' + sw + '/><path d="M-10 0C-18-6-26-8-32-6" stroke="' + o + '" stroke-width="2" fill="none" opacity=".35"/>'));
    case 'koumori':
      return mirror(at(B.side[0] + 8, B.side[1] - 16, -6, '<path d="M0-4L-14-22L-20-11L-32-20L-31-3L-42 0L-27 8L-6 8Z" fill="' + C.dark + '"' + sw + '/>'));
    case 'hire':
      return mirror(at(B.side[0] + 6, B.side[1] + 4, 8, '<path d="M0 0C-12-8-28-4-32 8C-22 14-8 13 0 8Z" fill="' + C.c2 + '"' + sw + '/><path d="M-6 3L-22 4M-6 6L-20 10" stroke="' + o + '" stroke-width="1.8" opacity=".4"/>'));
    case 'happa':
      return at(100, B.top + 4, 0, '<path d="M0 6Q-2-6 0-14" stroke="#4f9a45" stroke-width="4" stroke-linecap="round" fill="none"/>' +
        '<ellipse cx="-10" cy="-16" rx="11" ry="5.5" transform="rotate(-28 -10 -16)" fill="#86d872" stroke="#4f9a45" stroke-width="3"/>' +
        '<ellipse cx="10" cy="-19" rx="11" ry="5.5" transform="rotate(28 10 -19)" fill="#86d872" stroke="#4f9a45" stroke-width="3"/>');
    case 'ichigo':
      var lv = '', i;
      for (i = 0; i < 5; i++) lv += '<ellipse cx="0" cy="-9" rx="5" ry="10" transform="rotate(' + (-80 + i * 40) + ')" fill="#6fcf62" stroke="#3f8f3a" stroke-width="2.4"/>';
      return at(100, B.top + 8, 0, lv + '<path d="M0-6L0-18" stroke="#3f8f3a" stroke-width="4" stroke-linecap="round"/>');
    case 'antena':
      return at(100, B.top + 4, 0, '<path d="M0 4L0-22" stroke="' + o + '" stroke-width="4" stroke-linecap="round"/><circle cx="0" cy="-26" r="7" fill="' + C.c2 + '"' + sw + '/><circle cx="-2" cy="-28" r="2" fill="#fff"/>');
    case 'antena2':
      return mirror(at(ex + 12, ey, -14, '<path d="M0 4Q-2-12-8-22" stroke="' + o + '" stroke-width="3.6" fill="none" stroke-linecap="round"/><circle cx="-9" cy="-25" r="6" fill="' + C.c2 + '"' + sw + '/>'));
    case 'tori':
      return at(100, B.top + 6, 0, '<path d="M0 4C-10-6-14-18-8-26C-4-16 0-10 0 4Z" fill="' + C.c2 + '"' + sw + '/><path d="M0 4C0-10 2-22 8-30C12-18 8-6 0 4Z" fill="' + C.c2 + '"' + sw + '/>');
    case 'hitsuji':
      return mirror(at(ex - 2, ey + 18, 0, '<circle cx="0" cy="0" r="14" fill="' + C.c2 + '"' + sw + '/><path d="M0 0m-2 0a2 2 0 1 1 4 0a5 5 0 1 1-10 0a8 8 0 1 1 16 0" fill="none" stroke="' + o + '" stroke-width="2.2" opacity=".6"/>'));
    case 'hana':
      var cx = 100, cy = (B.top + 180) / 2 - 4, R = (180 - B.top) / 2 + 2, p = '', j;
      for (j = 0; j < 7; j++) {
        var a = (-170 + j * (160 / 6)) * Math.PI / 180, px = cx + Math.cos(a) * R, py = cy + Math.sin(a) * R, deg = a * 180 / Math.PI + 90;
        p += '<ellipse cx="' + px.toFixed(1) + '" cy="' + py.toFixed(1) + '" rx="13" ry="20" transform="rotate(' + deg.toFixed(1) + ' ' + px.toFixed(1) + ' ' + py.toFixed(1) + ')" fill="' + C.c2 + '"' + sw + '/>';
      }
      return p;
    case 'hoshi':
      return mirror(at(ex + 4, ey + 2, -16, '<path d="' + starPath(0, -10, 15, 7) + '" fill="' + C.c2 + '"' + sw + '/>'));
    case 'neji':
      return at(100, B.top + 4, 0, '<rect x="-4" y="-16" width="8" height="20" fill="#c3ccd8" stroke="' + o + '" stroke-width="3"/><ellipse cx="0" cy="-18" rx="13" ry="6" fill="#dfe5ee" stroke="' + o + '" stroke-width="3"/><path d="M-6-18L6-18" stroke="' + o + '" stroke-width="2.4"/>');
    case 'kinoko':
      return at(100, B.top + 20, 0, '<path d="M-52 10C-52-34 52-34 52 10Q0 20-52 10Z" fill="' + C.c2 + '"' + sw + '/><circle cx="-26" cy="-6" r="7" fill="#fff"/><circle cx="6" cy="-15" r="8" fill="#fff"/><circle cx="30" cy="0" r="6" fill="#fff"/><circle cx="-6" cy="4" r="4" fill="#fff"/>');
    case 'donguri':
      return at(100, B.top + 16, 0, '<path d="M-44 8C-44-24 44-24 44 8Q0 16-44 8Z" fill="' + C.c2 + '"' + sw + '/><path d="M-30-6L-18 6M-14-12L0 6M2-14L16 6M18-10L30 4M-30 4L-16-12M-12 6L4-14M6 6L22-12" stroke="' + o + '" stroke-width="1.6" opacity=".35"/><path d="M0-17L2-28" stroke="' + o + '" stroke-width="5" stroke-linecap="round"/>');
    case 'tsuki':
      return at(B.acc[0] - 2, B.acc[1] - 2, -20, '<path d="M4-18A16 16 0 1 0 4 14A12 12 0 1 1 4-18Z" fill="#ffe066" stroke="#c99a1e" stroke-width="3" stroke-linejoin="round"/>');
  }
  return '';
}

/* ---------- あたまの かざり(おとな) ---------- */
function accSvg(sp, B, C) {
  var a = sp.acc, x = B.acc[0], y = B.acc[1], t = B.top, o = C.out, s = '';
  var sw = ' stroke="' + o + '" stroke-width="3" stroke-linejoin="round"';
  switch (a) {
    case 'ribbon':
      return '<g transform="translate(' + x + ' ' + y + ') rotate(-18)"><path d="M0 0L-18-11Q-22 0-18 11Z" fill="' + C.ribbon + '"' + sw + '/><path d="M0 0L18-11Q22 0 18 11Z" fill="' + C.ribbon + '"' + sw + '/><circle cx="0" cy="0" r="5.5" fill="' + C.ribbon + '"' + sw + '/></g>';
    case 'sakura':
      return '<g transform="translate(' + x + ' ' + y + ')">' + flower(0, 0, 7, '#ffb8cf', '#ff7fa6') + '</g>';
    case 'hana':
      return '<g transform="translate(' + x + ' ' + y + ')">' + flower(0, 0, 7.5, '#fff', '#ffd23f') + '</g>';
    case 'star':
      return '<path d="' + starPath(x, y, 12, 5.5) + '" fill="#ffe066" stroke="#d6a419" stroke-width="2.6" stroke-linejoin="round"/>';
    case 'moon':
      return '<g transform="translate(' + x + ' ' + y + ') rotate(-20)"><path d="M3-13A12 12 0 1 0 3 11A9 9 0 1 1 3-13Z" fill="#ffe680" stroke="#c99a1e" stroke-width="2.6"/></g>';
    case 'leaf':
      return '<g transform="translate(' + x + ' ' + y + ') rotate(-35)"><path d="M0 12C-12 0-8-14 0-20C8-14 12 0 0 12Z" fill="#7fd36a" stroke="#3f8f3a" stroke-width="2.6"/><path d="M0 10L0-14" stroke="#3f8f3a" stroke-width="1.8"/></g>';
    case 'shell':
      return '<g transform="translate(' + x + ' ' + y + ') rotate(-15)"><path d="M0 10L-14-4Q0-22 14-4Z" fill="#ffc7d9" stroke="#e57a9d" stroke-width="2.6" stroke-linejoin="round"/><path d="M0 10L-7-10M0 10L0-12M0 10L7-10" stroke="#e57a9d" stroke-width="1.6"/></g>';
    case 'cherry':
      return '<path d="M94 ' + (t - 2) + 'Q100 ' + (t - 22) + ' 112 ' + (t - 24) + 'M106 ' + (t - 2) + 'Q108 ' + (t - 16) + ' 112 ' + (t - 24) + '" stroke="#5a8f3a" stroke-width="2.6" fill="none"/>' +
        '<circle cx="93" cy="' + t + '" r="8" fill="#ff4f6d" stroke="#b8213d" stroke-width="2.4"/><circle cx="107" cy="' + (t + 1) + '" r="8" fill="#ff4f6d" stroke="#b8213d" stroke-width="2.4"/><circle cx="90" cy="' + (t - 3) + '" r="2.2" fill="#fff"/>';
    case 'cream':
      return '<path d="M78 ' + (t + 6) + 'Q76 ' + (t - 6) + ' 88 ' + (t - 6) + 'Q88 ' + (t - 18) + ' 100 ' + (t - 18) + 'Q112 ' + (t - 18) + ' 112 ' + (t - 6) + 'Q124 ' + (t - 6) + ' 122 ' + (t + 6) + 'Z" fill="#fffdf8" stroke="#d9c2b0" stroke-width="3" stroke-linejoin="round"/>' +
        '<circle cx="100" cy="' + (t - 24) + '" r="7" fill="#ff4f6d" stroke="#b8213d" stroke-width="2.2"/><circle cx="98" cy="' + (t - 26) + '" r="2" fill="#fff"/>';
    case 'ichigo':
      return '<path d="M88 ' + (t - 4) + 'Q88 ' + (t + 14) + ' 100 ' + (t + 14) + 'Q112 ' + (t + 14) + ' 112 ' + (t - 4) + 'Q100 ' + (t - 12) + ' 88 ' + (t - 4) + 'Z" transform="translate(0 -14)" fill="#ff5a78" stroke="#c22a4a" stroke-width="2.6"/>' +
        '<path d="M92 ' + (t - 18) + 'L100 ' + (t - 24) + 'L108 ' + (t - 18) + '" stroke="#3f8f3a" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="96" cy="' + (t - 10) + '" r="1.4" fill="#fff6a8"/><circle cx="104" cy="' + (t - 6) + '" r="1.4" fill="#fff6a8"/><circle cx="101" cy="' + (t - 13) + '" r="1.4" fill="#fff6a8"/>';
    case 'crown':
      return '<path d="M80 ' + (t + 4) + 'L78 ' + (t - 18) + 'L90 ' + (t - 8) + 'L100 ' + (t - 24) + 'L110 ' + (t - 8) + 'L122 ' + (t - 18) + 'L120 ' + (t + 4) + 'Z" fill="#ffd43b" stroke="#c48a0e" stroke-width="3" stroke-linejoin="round"/>' +
        '<circle cx="100" cy="' + (t - 4) + '" r="3.6" fill="#ff5c8a"/><circle cx="88" cy="' + (t - 2) + '" r="2.6" fill="#5cc8ff"/><circle cx="112" cy="' + (t - 2) + '" r="2.6" fill="#5cc8ff"/>';
    case 'tiara':
      return '<path d="M82 ' + (t + 6) + 'Q100 ' + (t - 4) + ' 118 ' + (t + 6) + '" stroke="#e8e8f6" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M92 ' + (t + 2) + 'L100 ' + (t - 14) + 'L108 ' + (t + 2) + '" fill="#f4f0ff" stroke="#a89cd6" stroke-width="2.4" stroke-linejoin="round"/><circle cx="100" cy="' + (t - 4) + '" r="3.4" fill="#ff8fc4"/>';
    case 'halo':
      return '<ellipse cx="100" cy="' + (t - 16) + '" rx="22" ry="6.5" fill="none" stroke="#ffd43b" stroke-width="5"/><ellipse cx="100" cy="' + (t - 16) + '" rx="22" ry="6.5" fill="none" stroke="#fff6bf" stroke-width="2"/>';
    case 'propeller':
      return '<path d="M100 ' + (t + 2) + 'L100 ' + (t - 14) + '" stroke="' + o + '" stroke-width="4"/><ellipse cx="86" cy="' + (t - 16) + '" rx="14" ry="4.5" fill="#ff8787"' + sw + '/><ellipse cx="114" cy="' + (t - 16) + '" rx="14" ry="4.5" fill="#74c0fc"' + sw + '/><circle cx="100" cy="' + (t - 16) + '" r="4" fill="#ffd43b"' + sw + '/>';
    case 'cloud':
      return '<g transform="translate(100 ' + (t - 16) + ')"><path d="M-18 6Q-24 6-24 0Q-24-7-16-7Q-14-15-4-14Q4-20 12-12Q22-12 22-3Q26 6 16 6Z" fill="#fff" stroke="#b9cfe8" stroke-width="2.6"/></g>';
    case 'witch':
      return '<path d="M70 ' + (t + 10) + 'Q100 ' + (t + 2) + ' 130 ' + (t + 10) + 'Q120 ' + (t + 2) + ' 112 ' + (t) + 'L108 ' + (t - 30) + 'Q104 ' + (t - 40) + ' 116 ' + (t - 42) + 'Q98 ' + (t - 46) + ' 92 ' + (t - 28) + 'L88 ' + t + 'Q80 ' + (t + 2) + ' 70 ' + (t + 10) + 'Z" fill="' + C.c2 + '"' + sw + '/><path d="M89 ' + (t - 4) + 'Q100 ' + (t - 8) + ' 111 ' + (t - 4) + '" stroke="#ffd43b" stroke-width="4" fill="none"/>';
    case 'hanakan':
      var f = '', cols = ['#ffb8cf', '#fff3a0', '#c9b6ff', '#b5f0ff', '#ffc9a8'], i;
      for (i = 0; i < 5; i++) { var ang = (-150 + i * 30) * Math.PI / 180; f += '<g transform="translate(' + (100 + Math.cos(ang) * 30).toFixed(1) + ' ' + (t + 22 + Math.sin(ang) * 26).toFixed(1) + ')">' + flower(0, 0, 4.6, cols[i], '#ffd23f') + '</g>'; }
      return f;
    case 'sango':
      return '<path d="M100 ' + (t + 4) + 'L100 ' + (t - 18) + 'M100 ' + (t - 6) + 'L90 ' + (t - 16) + 'L88 ' + (t - 24) + 'M100 ' + (t - 10) + 'L110 ' + (t - 20) + 'M90 ' + (t - 16) + 'L82 ' + (t - 18) + 'M110 ' + (t - 20) + 'L114 ' + (t - 28) + '" stroke="#e85a7d" stroke-width="7" stroke-linecap="round" fill="none"/><path d="M100 ' + (t + 4) + 'L100 ' + (t - 18) + 'M100 ' + (t - 6) + 'L90 ' + (t - 16) + 'L88 ' + (t - 24) + 'M100 ' + (t - 10) + 'L110 ' + (t - 20) + 'M90 ' + (t - 16) + 'L82 ' + (t - 18) + 'M110 ' + (t - 20) + 'L114 ' + (t - 28) + '" stroke="#ff9fb5" stroke-width="3.6" stroke-linecap="round" fill="none"/>';
    case 'pearl':
      var p = '', j;
      for (j = 0; j < 7; j++) { var aa = (200 - j * 20) * Math.PI / 180; p += '<circle cx="' + (100 + Math.cos(aa) * 34).toFixed(1) + '" cy="' + (B.fy + 14 - Math.sin(aa) * 24).toFixed(1) + '" r="4.6" fill="#fffaf5" stroke="#d6c3e8" stroke-width="1.6"/>'; }
      return p;
    case 'bell':
      var by = B.fy + 34;
      return '<path d="M78 ' + (by - 6) + 'Q100 ' + (by + 2) + ' 122 ' + (by - 6) + '" stroke="#ff6f91" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="100" cy="' + (by + 3) + '" r="7.5" fill="#ffd43b" stroke="#c48a0e" stroke-width="2.4"/><path d="M95 ' + (by + 3) + 'L105 ' + (by + 3) + '" stroke="#c48a0e" stroke-width="1.8"/>';
    case 'headphone':
      return '<path d="M' + (B.ear[0] - 8) + ' ' + (B.fy - 4) + 'Q' + (B.ear[0] - 6) + ' ' + (t - 14) + ' 100 ' + (t - 14) + 'Q' + (206 - B.ear[0]) + ' ' + (t - 14) + ' ' + (208 - B.ear[0]) + ' ' + (B.fy - 4) + '" stroke="#495057" stroke-width="6" fill="none" stroke-linecap="round"/>' +
        '<rect x="' + (B.side[0] - 6) + '" y="' + (B.fy - 18) + '" width="16" height="24" rx="7" fill="#ff8fc4"' + sw + '/><rect x="' + (210 - B.side[0] - 16) + '" y="' + (B.fy - 18) + '" width="16" height="24" rx="7" fill="#ff8fc4"' + sw + '/>';
    case 'gear':
      var g = '', q;
      for (q = 0; q < 8; q++) g += '<rect x="-3.5" y="-17" width="7" height="8" rx="1.5" transform="rotate(' + q * 45 + ')" fill="#ced4da"' + sw + '/>';
      return '<g transform="translate(100 ' + (t - 8) + ')">' + g + '<circle r="11" fill="#ced4da"' + sw + '/><circle r="4" fill="#868e96"/></g>';
    case 'glasses':
      return '';   // め の うえに かく(faceSvg の あと)
  }
  return '';
}
function glassesSvg(B, eg, k) {
  var y = B.fy, r = 12 * k;
  return '<circle cx="' + (100 - eg) + '" cy="' + y + '" r="' + r + '" fill="#e6f6ff" fill-opacity=".25" stroke="#7a5230" stroke-width="2.8"/><circle cx="' + (100 + eg) + '" cy="' + y + '" r="' + r + '" fill="#e6f6ff" fill-opacity=".25" stroke="#7a5230" stroke-width="2.8"/><path d="M' + (100 - eg + r) + ' ' + y + 'Q100 ' + (y - 5) + ' ' + (100 + eg - r) + ' ' + y + '" stroke="#7a5230" stroke-width="2.6" fill="none"/>';
}

/* ---------- しっぽ(こども〜) ---------- */
function tailSvg(sp, C) {
  var o = C.out, sw = ' stroke="' + o + '" stroke-width="4.5" stroke-linejoin="round"';
  switch (sp.tail) {
    case 'maru': return '<circle cx="160" cy="160" r="13" fill="' + C.light + '"' + sw + '/>';
    case 'neko': return '<path d="M146 162Q180 156 174 126Q172 114 180 108" fill="none" stroke="' + o + '" stroke-width="14" stroke-linecap="round"/><path d="M146 162Q180 156 174 126Q172 114 180 108" fill="none" stroke="' + C.c1 + '" stroke-width="7" stroke-linecap="round"/>';
    case 'kumo': return '<g' + sw + ' fill="' + C.light + '"><circle cx="164" cy="160" r="11"/><circle cx="176" cy="150" r="9"/><circle cx="160" cy="148" r="8"/></g>';
    case 'hoshi': return '<path d="M146 160Q170 160 172 138" fill="none" stroke="' + o + '" stroke-width="4" stroke-linecap="round"/><path d="' + starPath(174, 132, 13, 6) + '" fill="#ffe066" stroke="#c99a1e" stroke-width="3" stroke-linejoin="round"/>';
    case 'happa': return '<g transform="translate(160 156) rotate(40)"><path d="M0 12C-12 0-8-14 0-20C8-14 12 0 0 12Z" fill="#86d872" stroke="#3f8f3a" stroke-width="3"/><path d="M0 10L0-14" stroke="#3f8f3a" stroke-width="2"/></g>';
    case 'kitsune': return '<path d="M144 168C170 172 190 150 184 120C180 104 166 96 158 104C170 120 164 142 144 152Z" fill="' + C.c1 + '"' + sw + '/><path d="M172 104C178 106 184 114 185 122C180 120 172 114 166 108C167 105 169 103 172 104Z" fill="' + C.light + '"/>';
    case 'sakana': return '<path d="M148 158L180 140Q173 160 180 180Z" fill="' + C.c2 + '"' + sw + '/>';
    case 'kaminari': return '<path d="M146 158L166 150L160 140L182 126L172 144L180 148L156 166Z" fill="#ffd43b" stroke="#d49b0c" stroke-width="3" stroke-linejoin="round"/>';
    case 'akuma': return '<path d="M146 162Q176 166 172 134" fill="none" stroke="#4a3360" stroke-width="4" stroke-linecap="round"/><path d="M172 122L180 136L164 136Z" fill="#4a3360" stroke="#4a3360" stroke-width="2" stroke-linejoin="round"/>';
    case 'bane': return '<path d="M146 160L156 150L150 144L162 136L156 130L168 122" fill="none" stroke="#868e96" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/><circle cx="170" cy="120" r="6" fill="' + C.c2 + '"' + sw + '/>';
  }
  return '';
}

/* ---------- もよう(こども〜・からだの 中だけ) ---------- */
function patSvg(sp, B, C, gid) {
  var p = sp.pat, c = C.c2, fy = B.fy, t = B.top, s = '', i;
  switch (p) {
    case 'hara': return '<ellipse cx="100" cy="' + (fy + 40) + '" rx="36" ry="27" fill="' + C.belly + '"/>';
    case 'heart': return '<path d="' + heartPath(100, fy + 38, 2.2) + '" fill="' + c + '" opacity=".9"/>';
    case 'dots':
      [[58, 104, 7], [142, 100, 8], [50, 142, 6], [150, 146, 7], [78, 168, 6], [124, 170, 7], [104, t + 14, 6]].forEach(function (d) { s += '<circle cx="' + d[0] + '" cy="' + d[1] + '" r="' + d[2] + '" fill="' + c + '" opacity=".9"/>'; });
      return s;
    case 'ten':
      return '<path d="M46 120q10-12 20 0q4 14-10 14q-12-2-10-14Z" fill="' + c + '"/><path d="M138 96q14-6 18 8q-2 12-14 8q-8-6-4-16Z" fill="' + c + '"/><path d="M120 160q12-6 18 4q-2 10-14 8q-8-4-4-12Z" fill="' + c + '"/><circle cx="76" cy="166" r="5" fill="' + c + '"/>';
    case 'ichigo':
      [[66, 100], [92, 92], [118, 94], [140, 112], [58, 132], [146, 140], [74, 160], [100, 168], [126, 162]].forEach(function (d) { s += '<ellipse cx="' + d[0] + '" cy="' + d[1] + '" rx="2.4" ry="3.6" fill="' + c + '"/>'; });
      return s;
    case 'shima':
      return '<rect x="0" y="' + (fy + 26) + '" width="200" height="10" fill="' + c + '" opacity=".95"/><rect x="0" y="' + (fy + 46) + '" width="200" height="10" fill="' + c + '" opacity=".95"/>';
    case 'tate':
      return '<path d="M100 ' + t + 'L100 182M70 ' + (t + 8) + 'Q56 130 72 182M130 ' + (t + 8) + 'Q144 130 128 182" stroke="' + C.dark + '" stroke-width="3.4" fill="none" opacity=".45"/>';
    case 'obi':
      return '<rect x="0" y="' + (fy + 24) + '" width="200" height="17" fill="' + c + '"/><rect x="0" y="' + (fy + 24) + '" width="200" height="3" fill="#fff" opacity=".45"/>';
    case 'kasa':
      return '<rect x="0" y="0" width="200" height="' + (t + 18) + '" fill="' + c + '"/>';
    case 'choco': case 'sprinkle':
      var y0 = t + 26, d = 'M0 0H200V' + y0;
      d += 'Q186 ' + (y0 + 2) + ' 178 ' + (y0 + 4) + 'Q172 ' + (y0 + 20) + ' 166 ' + (y0 + 4) + 'Q150 ' + (y0 - 2) + ' 136 ' + (y0 + 2) + 'Q130 ' + (y0 + 26) + ' 122 ' + (y0 + 3) + 'Q104 ' + (y0 - 4) + ' 86 ' + (y0 + 2) + 'Q80 ' + (y0 + 16) + ' 74 ' + (y0 + 2) + 'Q56 ' + (y0 - 2) + ' 40 ' + (y0 + 4) + 'Q34 ' + (y0 + 22) + ' 28 ' + (y0 + 4) + 'Q14 ' + y0 + ' 0 ' + y0 + 'Z';
      s = '<path d="' + d + '" fill="' + c + '"/><path d="M60 ' + (t + 12) + 'Q74 ' + (t + 6) + ' 86 ' + (t + 9) + '" stroke="#fff" stroke-width="3.6" stroke-linecap="round" opacity=".55" fill="none"/>';
      if (p === 'sprinkle') {
        var sc = ['#fff', '#7fd8ff', '#ffe066', '#b2f2bb', '#d0bfff'];
        [[70, 6, 30], [92, -2, -20], [116, 10, 60], [134, 2, 10], [82, 16, -50], [104, 18, 20], [126, 20, -30], [146, 14, 45], [58, 18, 70]].forEach(function (q, n) {
          s += '<rect x="' + (q[0] - 4) + '" y="' + (t + q[1] + 4) + '" width="8" height="3" rx="1.5" fill="' + sc[n % 5] + '" transform="rotate(' + q[2] + ' ' + q[0] + ' ' + (t + q[1] + 5) + ')"/>';
        });
      }
      return s;
    case 'uzu':
      return '<path d="M100 ' + (fy + 38) + 'm-2 0a2 2 0 1 1 4 0a6 6 0 1 1-12 0a10 10 0 1 1 20 0a14 14 0 1 1-28 0a18 18 0 1 1 36 0" fill="none" stroke="' + c + '" stroke-width="5" stroke-linecap="round" opacity=".9"/>';
    case 'grad':
      return '<rect x="0" y="' + (fy + 4) + '" width="200" height="' + (190 - fy) + '" fill="url(#' + gid + 'b)"/>';
    case 'kira':
      return spark(58, 104, 7, '#fff') + spark(146, 112, 6, '#fff') + spark(66, 158, 5, '#fff') + spark(138, 160, 7, '#fff') + spark(104, t + 16, 5, C.c2);
    case 'hoshi':
      [[58, 106, 7], [146, 100, 6], [54, 148, 5], [146, 150, 7], [82, 170, 5], [122, 172, 6]].forEach(function (d) { s += '<path d="' + starPath(d[0], d[1], d[2], d[2] * 0.45) + '" fill="' + c + '"/>'; });
      return s;
    case 'uroko':
      for (i = 0; i < 7; i++) { s += '<path d="M' + (40 + i * 20) + ' ' + (fy + 38) + 'q10 10 20 0" fill="none" stroke="' + c + '" stroke-width="3"/><path d="M' + (30 + i * 20) + ' ' + (fy + 50) + 'q10 10 20 0" fill="none" stroke="' + c + '" stroke-width="3"/>'; }
      return s;
    case 'niji':
      var nc = ['#ffadad', '#ffd6a5', '#fdffb6', '#caffbf', '#9bf6ff', '#bdb2ff'];
      for (i = 0; i < 6; i++) s += '<path d="M' + (38 + i * 7) + ' 186A' + (62 - i * 7) + ' ' + (50 - i * 6) + ' 0 0 1 ' + (162 - i * 7) + ' 186" fill="none" stroke="' + nc[i] + '" stroke-width="7"/>';
      return s;
    case 'panel':
      return '<rect x="76" y="' + (fy + 24) + '" width="48" height="26" rx="7" fill="#fff" fill-opacity=".7" stroke="' + C.out + '" stroke-width="2.4"/><circle cx="88" cy="' + (fy + 37) + '" r="4.2" fill="#ff8787"/><circle cx="100" cy="' + (fy + 37) + '" r="4.2" fill="#ffd43b"/><circle cx="112" cy="' + (fy + 37) + '" r="4.2" fill="#4dabf7"/>';
    case 'hana':
      [[58, 108], [144, 104], [62, 158], [140, 158], [102, 174]].forEach(function (d) { s += flower(d[0], d[1], 4.2, c, '#fff6a8'); });
      return s;
  }
  return '';
}

/* ---------- ぜんぶ くみあわせる ---------- */
/* opt: { stage:0|1|2, expr:'normal'|'happy'|'sleepy'|'hungry'|'sick'|'sleep'|'sad', shiny, pers, form, sil, anim }
 * あかちゃん=ちいさな まる い体+系とうの しるし / こども=その子の 体・しっぽ・もよう / おとな=かざり+育て方の すがた+レアの 光 */
var BABY = { s: ['<path d="M42 152C42 114 68 92 100 92S158 114 158 152C158 172 134 181 100 181S42 172 42 152Z"/>'], top: 92, fy: 140, ear: [64, 108], side: [44, 148], hl: [70, 112], acc: [68, 104], eg: 20 };
var TOP_EARS = ['tsuno', 'happa', 'ichigo', 'antena', 'tori', 'neji', 'kinoko', 'donguri', 'hana'];
var WING_EARS = ['hane', 'koumori', 'hire'];
function keiMark(kei, t, C) {
  var y = t - 2, o = C.out;
  switch (kei) {
    case 'okashi': return '<path d="M100 ' + (y + 2) + 'Q102 ' + (y - 10) + ' 110 ' + (y - 14) + '" stroke="#5a8f3a" stroke-width="2.6" fill="none"/><circle cx="100" cy="' + (y + 2) + '" r="7" fill="#ff4f6d" stroke="#b8213d" stroke-width="2.2"/><circle cx="98" cy="' + y + '" r="2" fill="#fff"/>';
    case 'ohana': return '<path d="M100 ' + (y + 4) + 'L100 ' + (y - 8) + '" stroke="#4f9a45" stroke-width="3" stroke-linecap="round"/><g transform="translate(100 ' + (y - 12) + ')">' + flower(0, 0, 5, '#ffb8cf', '#ffd23f') + '</g>';
    case 'umi': return '<path d="M100 ' + (y - 16) + 'C106 ' + (y - 6) + ' 110 ' + (y - 2) + ' 110 ' + (y + 2) + 'C110 ' + (y + 8) + ' 90 ' + (y + 8) + ' 90 ' + (y + 2) + 'C90 ' + (y - 2) + ' 94 ' + (y - 6) + ' 100 ' + (y - 16) + 'Z" fill="#8fd8ff" stroke="#4aa8dd" stroke-width="2.4"/><circle cx="97" cy="' + (y - 1) + '" r="2" fill="#fff"/>';
    case 'sora': return '<g transform="translate(100 ' + (y - 4) + ')"><path d="M-14 5Q-19 5-19 0Q-19-6-12-6Q-10-12-2-11Q4-16 10-9Q18-9 17-2Q20 5 12 5Z" fill="#fff" stroke="#9fc4ea" stroke-width="2.4"/></g>';
    case 'mori': return '<path d="M100 ' + (y + 4) + 'Q99 ' + (y - 4) + ' 100 ' + (y - 9) + '" stroke="#4f9a45" stroke-width="3" fill="none" stroke-linecap="round"/><ellipse cx="93" cy="' + (y - 11) + '" rx="8" ry="4.2" transform="rotate(-25 93 ' + (y - 11) + ')" fill="#86d872" stroke="#4f9a45" stroke-width="2.2"/><ellipse cx="107" cy="' + (y - 13) + '" rx="8" ry="4.2" transform="rotate(25 107 ' + (y - 13) + ')" fill="#86d872" stroke="#4f9a45" stroke-width="2.2"/>';
    case 'hoshi': return '<path d="' + starPath(100, y - 6, 10, 4.6) + '" fill="#ffe066" stroke="#c99a1e" stroke-width="2.4" stroke-linejoin="round"/>';
    case 'obake': return '<path d="M100 ' + (y + 4) + 'C90 ' + (y - 2) + ' 96 ' + (y - 10) + ' 102 ' + (y - 12) + 'C98 ' + (y - 6) + ' 108 ' + (y - 6) + ' 104 ' + (y - 18) + 'C114 ' + (y - 10) + ' 112 ' + y + ' 100 ' + (y + 4) + 'Z" fill="#c9b6ff" stroke="#8a72d6" stroke-width="2.2"/>';
    case 'kikai': return '<path d="M100 ' + (y + 4) + 'L100 ' + (y - 10) + '" stroke="' + o + '" stroke-width="3" stroke-linecap="round"/><circle cx="100" cy="' + (y - 13) + '" r="5" fill="#ff8787" stroke="' + o + '" stroke-width="2.2"/>';
    case 'kisetsu': return spark(100, y - 8, 9, '#fff6a8') + spark(110, y - 16, 4, '#ffb8cf');
  }
  return '';
}
/* おとなの すがた の 部品(からだの うしろ / まえ) */
function formBack(sp, B, C, form) {
  if (form === 'hime' && WING_EARS.indexOf(sp.ear) < 0) {
    var w = '<path d="M0 0C-14-26-44-26-48-8C-38-8-40 3-30 5C-24 15-10 13 0 7Z" fill="#fff" stroke="' + mix(C.c2, '#c58fd6', 0.5) + '" stroke-width="3.6" stroke-linejoin="round"/><path d="M-12 0C-20-6-30-9-38-7" stroke="#e6c8f0" stroke-width="2.4" fill="none"/>';
    return mirror('<g transform="translate(' + (B.side[0] + 10) + ' ' + (B.side[1] - 22) + ') rotate(-10)">' + w + '</g>');
  }
  return '';
}
function formFront(sp, B, C, form) {
  var o = C.out, s = '';
  if (form === 'puni') {   // まんまるの おてて と ぷっくり ほっぺ
    s += '<ellipse cx="' + (B.side[0] + 4) + '" cy="' + (B.side[1] + 20) + '" rx="13" ry="11" fill="' + C.c1 + '" stroke="' + o + '" stroke-width="4"/>';
    s += '<ellipse cx="' + (196 - B.side[0]) + '" cy="' + (B.side[1] + 20) + '" rx="13" ry="11" fill="' + C.c1 + '" stroke="' + o + '" stroke-width="4"/>';
    s += '<g transform="translate(' + (198 - B.side[0]) + ' ' + (B.side[1] + 10) + ') rotate(18)"><path d="M0-12L-9 4Q0 10 9 4Z" fill="#fff" stroke="#6b5a50" stroke-width="2.2" stroke-linejoin="round"/><rect x="-6" y="0" width="12" height="6" rx="1.5" fill="#3a4a3a"/></g>';
  }
  if (form === 'hero') {   // マフラー と バッジ と 足
    var y = B.fy + 30, col = luma(C.c1) > 150 ? '#ff5a6e' : '#ffd43b';
    s += '<path d="M' + (B.side[0] + 2) + ' ' + y + 'Q100 ' + (y + 12) + ' ' + (198 - B.side[0]) + ' ' + y + 'L' + (198 - B.side[0]) + ' ' + (y + 12) + 'Q100 ' + (y + 24) + ' ' + (B.side[0] + 2) + ' ' + (y + 12) + 'Z" fill="' + col + '" stroke="' + o + '" stroke-width="3.4" stroke-linejoin="round"/>';
    s += '<path d="M' + (192 - B.side[0]) + ' ' + (y + 6) + 'Q' + (214 - B.side[0]) + ' ' + (y + 2) + ' ' + (226 - B.side[0]) + ' ' + (y - 10) + 'L' + (222 - B.side[0]) + ' ' + (y + 12) + 'Q' + (212 - B.side[0]) + ' ' + (y + 20) + ' ' + (194 - B.side[0]) + ' ' + (y + 18) + 'Z" fill="' + col + '" stroke="' + o + '" stroke-width="3.4" stroke-linejoin="round"/>';
    s += '<path d="' + starPath(100, y + 12, 8, 3.6) + '" fill="#fff" stroke="' + o + '" stroke-width="2"/>';
  }
  if (form === 'hime') {   // 大きな リボン
    var rx = 206 - B.ear[0], ry = B.ear[1] + 4, rc = luma(C.c2) > 215 ? '#ff7fb0' : mix(C.c2, '#ff5fa0', 0.45);
    s += '<g transform="translate(' + rx + ' ' + ry + ') rotate(20)"><path d="M0 0L-20-13Q-25 0-20 13Z" fill="' + rc + '" stroke="' + o + '" stroke-width="3"/><path d="M0 0L20-13Q25 0 20 13Z" fill="' + rc + '" stroke="' + o + '" stroke-width="3"/><circle r="6" fill="' + rc + '" stroke="' + o + '" stroke-width="3"/><path d="M-3 4L-8 20M3 4L8 20" stroke="' + rc + '" stroke-width="5" stroke-linecap="round"/></g>';
  }
  return s;
}
function rarityBack(sp, stage, uid) {
  if (sp.r < 4 || stage < 1 || sp.limited) return '';
  var s = '<defs><radialGradient id="' + uid + 'a"><stop offset="0" stop-color="' + (sp.r === 5 ? '#fff3b0' : mix(sp.c2, '#ffffff', 0.4)) + '" stop-opacity=".95"/><stop offset="1" stop-color="' + (sp.r === 5 ? '#ffd43b' : sp.c2) + '" stop-opacity="0"/></radialGradient></defs>';
  if (sp.r === 5 && stage === 2) {
    var rays = '', i;
    for (i = 0; i < 12; i++) rays += '<path d="M100 118L' + (100 + Math.cos((i * 30 - 4) * Math.PI / 180) * 98).toFixed(1) + ' ' + (118 + Math.sin((i * 30 - 4) * Math.PI / 180) * 98).toFixed(1) + 'L' + (100 + Math.cos((i * 30 + 4) * Math.PI / 180) * 98).toFixed(1) + ' ' + (118 + Math.sin((i * 30 + 4) * Math.PI / 180) * 98).toFixed(1) + 'Z" fill="#ffd43b" opacity=".28"/>';
    s += rays;
  }
  s += '<circle cx="100" cy="122" r="' + (stage === 2 ? 92 : 70) + '" fill="url(#' + uid + 'a)" opacity="' + (stage === 2 ? 0.75 : 0.45) + '"/>';
  return s;
}
function fuwaSVG(sp, opt) {
  opt = opt || {};
  var stage = opt.stage == null ? 2 : opt.stage, uid = 'f' + (++ART_UID);
  var B = stage === 0 ? BABY : (BODY[sp.body] || BODY.maru);
  var c1 = sp.c1, c2 = sp.c2;
  if (opt.shiny) { c1 = shinyColor(c1, '#fff0a0'); c2 = shinyColor(c2, '#ffc4e1'); }
  var dark = luma(c1) < 95;
  var C = {
    c1: c1, c2: c2,
    out: dark ? mix(c1, '#0e0a1c', 0.6) : mix(c1, '#5a3a5e', 0.6),
    light: mix(c2, '#ffffff', 0.35), dark: mix(c1, '#2a1a3a', 0.35),
    pink: mix(c2, '#ff9fbf', 0.45), belly: mix(c2, '#ffffff', 0.25),
    horn: luma(c2) > 200 ? '#ffe9a8' : c2, antler: mix(c2, '#8a5a32', 0.3),
    wing: luma(c2) > 225 ? '#ffffff' : mix(c2, '#ffffff', 0.5),
    ribbon: luma(c2) > 225 ? '#ff6f9f' : mix(c2, '#ff4f8f', 0.35)
  };
  if (opt.sil) { var SC = '#3a3156'; C = { c1: SC, c2: SC, out: '#241d3a', light: SC, dark: SC, pink: SC, belly: SC, horn: SC, antler: SC, wing: SC, ribbon: SC }; }
  var tint = mix(c2, '#7a5cff', 0.5);
  var form = stage === 2 ? (opt.form || '') : '';
  var sc = stage === 0 ? 0.92 : stage === 1 ? 0.86 : 1;
  var sx = sc, sy = sc;
  if (form === 'puni') { sx *= 1.12; sy *= 0.93; }
  if (form === 'hero') { sx *= 0.95; sy *= 1.05; }
  var expr = opt.expr || 'normal';
  var o = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">';
  o += '<defs><radialGradient id="' + uid + 'g" cx=".38" cy=".3" r=".8"><stop offset="0" stop-color="' + mix(C.c1, '#ffffff', 0.55) + '"/><stop offset=".55" stop-color="' + C.c1 + '"/><stop offset="1" stop-color="' + mix(C.c1, '#4a2a5a', 0.14) + '"/></radialGradient>' +
    '<linearGradient id="' + uid + 'b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + C.c2 + '" stop-opacity="0"/><stop offset=".7" stop-color="' + C.c2 + '" stop-opacity=".9"/></linearGradient>' +
    '<clipPath id="' + uid + 'c">' + B.s.join('') + '</clipPath></defs>';
  if (!opt.sil) o += rarityBack(sp, stage, uid);
  o += '<ellipse cx="100" cy="186" rx="' + 52 * sx + '" ry="' + 8 * sc + '" fill="#3a2050" opacity=".16"/>';
  o += '<g transform="translate(100 182) scale(' + sx.toFixed(3) + ' ' + sy.toFixed(3) + ') translate(-100 -182)">';
  if (stage === 2) o += silFix(formBack(sp, B, C, form), opt.sil);
  if (stage === 2 && sp.r === 5 && !opt.sil && form !== 'hime' && WING_EARS.indexOf(sp.ear) < 0 && !sp.limited)   // ★5は 金の はね
    o += mirror('<g transform="translate(' + (B.side[0] + 10) + ' ' + (B.side[1] - 24) + ') rotate(-12)"><path d="M0 0C-12-28-46-30-50-10C-40-8-42 4-30 6C-24 16-10 13 0 7Z" fill="#ffe680" stroke="#c99a1e" stroke-width="3.6" stroke-linejoin="round"/><path d="M-12 0C-22-8-32-10-40-8M-10 4C-18 2-26 2-32 4" stroke="#fff6bf" stroke-width="2.4" fill="none"/></g>');
  if (stage >= 1) o += silFix(tailSvg(sp, C), opt.sil);
  o += silFix(earSvg(sp, B, C, stage, false), opt.sil);
  var rnd = stage === 0 ? 0 : (B.round || 0);
  o += '<g fill="' + C.out + '" stroke="' + C.out + '" stroke-width="' + (9 + rnd) + '" stroke-linejoin="round">' + B.s.join('') + '</g>';
  o += '<g fill="' + (opt.sil ? C.c1 : 'url(#' + uid + 'g)') + '"' + (rnd ? ' stroke="' + C.c1 + '" stroke-width="' + rnd + '" stroke-linejoin="round"' : '') + '>' + B.s.join('') + '</g>';
  if (!opt.sil) {
    if (stage >= 1 && sp.pat !== 'wakka') o += '<g clip-path="url(#' + uid + 'c)">' + patSvg(sp, B, C, uid) + '</g>';
    if (stage >= 1 && sp.pat === 'wakka') o += '<ellipse cx="100" cy="' + (B.fy + 26) + '" rx="80" ry="15" fill="none" stroke="' + C.out + '" stroke-width="11"/><ellipse cx="100" cy="' + (B.fy + 26) + '" rx="80" ry="15" fill="none" stroke="' + C.c2 + '" stroke-width="6"/>';
    if (stage === 0) o += '<ellipse cx="100" cy="' + (B.fy + 30) + '" rx="30" ry="14" fill="' + C.belly + '" opacity=".55"/>';
    o += '<ellipse cx="' + B.hl[0] + '" cy="' + B.hl[1] + '" rx="13" ry="8" transform="rotate(-28 ' + B.hl[0] + ' ' + B.hl[1] + ')" fill="#fff" opacity=".7"/><circle cx="' + (B.hl[0] + 14) + '" cy="' + (B.hl[1] - 6) + '" r="3.2" fill="#fff" opacity=".7"/>';
  }
  o += silFix(earSvg(sp, B, C, stage, true), opt.sil);
  if (stage === 0 && !opt.sil && TOP_EARS.indexOf(sp.ear) < 0) o += keiMark(sp.kei, B.top, C);
  if (!opt.sil) o += faceSvg(sp, B, C, stage, expr, opt, tint, form);
  if (stage === 2 && !opt.sil) {
    o += accSvg(sp, B, C);

    if (opt.pers === 'genki') o += spark(150, B.top + 6, 9, '#ffd43b') + spark(162, B.top + 24, 5, '#ff9f43');
    if (opt.pers === 'amaenbo') o += '<path d="' + heartPath(150, B.top + 4, 1.6) + '" fill="#ff7fa6" stroke="#e0507e" stroke-width="1.4"/>';
    if (opt.pers === 'kireizuki') o += '<circle cx="152" cy="' + (B.top + 8) + '" r="7" fill="#d6f3ff" stroke="#8fd3ff" stroke-width="2"/><circle cx="150" cy="' + (B.top + 6) + '" r="2" fill="#fff"/><circle cx="164" cy="' + (B.top + 22) + '" r="4" fill="#d6f3ff" stroke="#8fd3ff" stroke-width="1.6"/>';
    if (opt.pers === 'nonbiri') o += '<text x="146" y="' + (B.top + 10) + '" font-size="14" font-weight="700" fill="#8f7fd6" font-family="sans-serif">z</text><text x="156" y="' + (B.top) + '" font-size="10" font-weight="700" fill="#8f7fd6" font-family="sans-serif">z</text>';
    if (opt.shiny) o += spark(44, B.top + 10, 8, '#fff6a8') + spark(160, B.fy + 20, 6, '#fff6a8') + spark(52, 170, 5, '#fff') + spark(150, 66, 5, '#fff');
    if (sp.r >= 4 && !sp.limited) o += spark(34, 96, 6, '#fff') + spark(168, 140, 5, sp.r === 5 ? '#fff3b0' : '#fff');
  }
  if (stage === 2) o += silFix(formFront(sp, B, C, form), opt.sil);
  o += '</g></svg>';
  return o;
}
function silFix(s, sil) { return sil ? s.replace(/fill="[^"]*"/g, 'fill="#3a3156"').replace(/stroke="[^"]*"/g, 'stroke="#241d3a"') : s; }

function faceSvg(sp, B, C, stage, expr, opt, tint, form) {
  var v = sp.id % 5, w = (sp.id * 3) % 5;
  var egF = stage === 0 ? 1 : [0.86, 0.94, 1, 1.08, 1.16][v], fyO = stage === 0 ? 0 : [-5, -2, 0, 3, 5][w];
  var k = stage === 0 ? 1.3 : 1.12, eg = B.eg * (stage === 0 ? 1.12 : 1.05) * egF, fy = B.fy + fyO + (stage === 0 ? 2 : 0), single = (sp.eye === 'ichi');
  var mecha = sp.eye === 'mecha';
  var eye = sp.eye, mouth = sp.mouth, cheek = sp.cheek;
  if (stage === 0 && ['tsuri', 'jito', 'tare', 'tsubu'].indexOf(eye) >= 0) eye = 'kira';   // あかちゃんは みんな まるい 目
  if (stage === 0 && ['yaeba', 'kiba2', 'line', 'e'].indexOf(mouth) >= 0) mouth = 'smile';
  if (stage === 2 && opt.pers === 'amaenbo') cheek = 'heart';
  if (stage === 2 && opt.pers === 'genki') cheek = 'kira';
  if (stage === 2 && opt.pers === 'kuishinbo' && expr === 'normal') mouth = 'pero';
  if (stage === 2 && opt.pers === 'nonbiri' && expr === 'normal' && ['kira', 'maru', 'hoshi', 'tsuri', 'ten', 'shiro'].indexOf(eye) >= 0) eye = 'tare';
  if (stage === 2 && form === 'hime' && expr === 'normal' && ['maru', 'ten', 'tsubu'].indexOf(eye) >= 0) eye = 'kira';
  switch (expr) {
    case 'happy': eye = mecha ? 'mecha_nico' : 'nico'; mouth = 'sankaku'; if (cheek === 'none') cheek = 'maru'; break;
    case 'sleepy': eye = mecha ? 'mecha_close' : 'nemu'; mouth = 'small'; break;
    case 'sleep': eye = mecha ? 'mecha_close' : 'close'; mouth = 'small'; break;
    case 'hungry': if (!mecha && !single) eye = 'tare'; mouth = 'o'; break;
    case 'sick': eye = mecha ? 'mecha_close' : 'guru'; mouth = 'wavy'; cheek = 'none'; break;
    case 'sad': eye = mecha ? 'mecha' : (single ? 'ichi' : 'uru'); mouth = 'e'; break;
  }
  var s = '';
  if (form === 'puni') s += '<ellipse cx="' + (100 - eg - 14) + '" cy="' + (fy + 13) + '" rx="12" ry="8" fill="#ff7fa6" opacity=".45"/><ellipse cx="' + (100 + eg + 14) + '" cy="' + (fy + 13) + '" rx="12" ry="8" fill="#ff7fa6" opacity=".45"/>';
  s += cheekSvg(cheek, fy, eg, k);
  var eyes = eyesSvg(eye, fy, eg, tint, single && (eye === 'ichi' || expr !== 'normal'), k);
  if (single && eye === 'ichi') eyes = eyesSvg('ichi', fy, eg, tint, true, k);
  if (opt.anim && expr === 'normal' && !mecha) {
    // まばたき(SMIL の opacity だけ。古い iPhone でも うごく)
    var closed = single ? eyeOne('close', 100, fy - 2, k * 1.6, tint) : eyeOne('close', 100 - eg, fy, k, tint) + eyeOne('close', 100 + eg, fy, k, tint);
    var dur = (3.4 + (sp.id % 5) * 0.5).toFixed(1) + 's';
    s += '<g>' + eyes + '<animate attributeName="opacity" values="1;1;0;1" keyTimes="0;.93;.95;1" dur="' + dur + '" repeatCount="indefinite"/></g>';
    s += '<g opacity="0">' + closed + '<animate attributeName="opacity" values="0;0;1;0" keyTimes="0;.93;.95;1" dur="' + dur + '" repeatCount="indefinite"/></g>';
  } else s += eyes;
  if (!single && expr === 'normal' && stage > 0) {
    if (form === 'hero' || (sp.id % 7 === 0 && !mecha)) {   // まゆげ
      var by = fy - 17 * k, bw = 7 * k;
      s += '<path d="M' + (100 - eg - bw) + ' ' + (by - 2) + 'L' + (100 - eg + bw) + ' ' + (by + (form === 'hero' ? 3 : -1)) + 'M' + (100 + eg + bw) + ' ' + (by - 2) + 'L' + (100 + eg - bw) + ' ' + (by + (form === 'hero' ? 3 : -1)) + '" stroke="' + EYE_DARK + '" stroke-width="' + 3 * k + '" stroke-linecap="round" opacity=".8"/>';
    }
    if (form === 'hime' && !mecha) {   // まつげ
      [-1, 1].forEach(function (d) { var x = 100 + d * (eg + 8 * k), y = fy - 6 * k; s += '<path d="M' + x + ' ' + y + 'l' + (d * 5) + ' -4M' + (x - d * 1) + ' ' + (y + 4) + 'l' + (d * 6) + ' -1" stroke="' + EYE_DARK + '" stroke-width="2.4" stroke-linecap="round"/>'; });
    }
  }
  if (stage === 2 && sp.acc === 'glasses') s += glassesSvg(B, eg, k);
  var my = fy + (single ? 22 : 16 + (sp.id % 3) * 1.5) * k;
  s += mouthSvg(mouth, my, k);
  if (expr === 'hungry') s += '<path d="M104 ' + (my + 6) + 'q3 6 0 9q-3-3 0-9Z" fill="#bfe8ff" stroke="#7cc3ef" stroke-width="1"/>';
  if (expr === 'sick') s += '<path d="M78 ' + (B.top + 12) + 'L78 ' + (B.top + 26) + 'M86 ' + (B.top + 10) + 'L86 ' + (B.top + 28) + 'M94 ' + (B.top + 12) + 'L94 ' + (B.top + 26) + '" stroke="#7a8fd6" stroke-width="2.6" stroke-linecap="round" opacity=".7"/><path d="M146 ' + (fy - 18) + 'q5 8 0 11q-5-3 0-11Z" fill="#bfe8ff" stroke="#7cc3ef" stroke-width="1.2"/>';
  if (expr === 'sad') s += '<path d="M148 ' + (fy - 16) + 'q5 8 0 11q-5-3 0-11Z" fill="#bfe8ff" stroke="#7cc3ef" stroke-width="1.2"/>';
  return s;
}

/* たまご(なかまの たまご・はじめの えらぶ たまご) */
function eggSVG(sp, crack, sil) {
  var uid = 'e' + (++ART_UID), k = keiById(sp ? sp.kei : 'okashi');
  var c1 = sp ? mix(sp.c1, '#ffffff', 0.35) : '#fff6ea', c2 = sp ? sp.c2 : k.col;
  if (sil) { c1 = '#3a3156'; c2 = '#3a3156'; }
  var out = mix(c1, '#5a3a5e', 0.55);
  var d = 'M100 34C138 34 160 96 160 128C160 162 134 182 100 182S40 162 40 128C40 96 62 34 100 34Z';
  var o = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><defs><radialGradient id="' + uid + 'g" cx=".38" cy=".3" r=".8"><stop offset="0" stop-color="#fff"/><stop offset=".6" stop-color="' + c1 + '"/><stop offset="1" stop-color="' + mix(c1, '#4a2a5a', 0.15) + '"/></radialGradient>' +
    '<clipPath id="' + uid + 'c"><path d="' + d + '"/></clipPath></defs>';
  o += '<ellipse cx="100" cy="188" rx="48" ry="7" fill="#3a2050" opacity=".16"/>';
  o += '<path d="' + d + '" fill="' + out + '" stroke="' + out + '" stroke-width="9" stroke-linejoin="round"/><path d="' + d + '" fill="url(#' + uid + 'g)"/>';
  if (!sil) {
    o += '<g clip-path="url(#' + uid + 'c)"><path d="M30 120Q50 104 70 120T110 120T150 120T190 120L190 140Q170 156 150 140T110 140T70 140T30 140Z" fill="' + c2 + '" opacity=".85"/>' +
      '<circle cx="76" cy="78" r="8" fill="' + c2 + '" opacity=".8"/><circle cx="126" cy="70" r="6" fill="' + c2 + '" opacity=".8"/><circle cx="132" cy="166" r="7" fill="' + c2 + '" opacity=".8"/><circle cx="70" cy="164" r="5" fill="' + c2 + '" opacity=".8"/></g>';
    o += '<ellipse cx="76" cy="66" rx="12" ry="7" transform="rotate(-30 76 66)" fill="#fff" opacity=".8"/>';
  }
  if (crack >= 1) o += '<path d="M70 92L82 102L76 112L90 118" fill="none" stroke="' + out + '" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>';
  if (crack >= 2) o += '<path d="M132 96L122 106L130 114L116 124" fill="none" stroke="' + out + '" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>';
  if (crack >= 3) o += '<path d="M90 118L100 110L108 120L116 124" fill="none" stroke="' + out + '" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>';
  return o + '</svg>';
}

/* <img> で つかう 絵のアドレス(図鑑など たくさん ならべる ところ用・軽い) */
var ART_CACHE = {};
function fuwaURL(sp, opt) {
  opt = opt || {};
  var key = sp.id + '|' + (opt.stage == null ? 2 : opt.stage) + '|' + (opt.expr || '') + '|' + (opt.shiny ? 1 : 0) + '|' + (opt.pers || '') + '|' + (opt.form || '') + '|' + (opt.sil ? 1 : 0);
  if (!ART_CACHE[key]) ART_CACHE[key] = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(fuwaSVG(sp, opt));
  return ART_CACHE[key];
}
function eggURL(sp, crack, sil) {
  var key = 'egg|' + (sp ? sp.id : 0) + '|' + (crack || 0) + '|' + (sil ? 1 : 0);
  if (!ART_CACHE[key]) ART_CACHE[key] = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(eggSVG(sp, crack || 0, sil));
  return ART_CACHE[key];
}

/* ---------- おへやの 絵(家具・まど・たな) ---------- */
function svgWrap(vb, inner) { return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + vb + '">' + inner + '</svg>'; }
var OUTL = ' stroke="#6b4a5e" stroke-width="2.6" stroke-linejoin="round"';
function itemSVG(id) {
  switch (id) {
    case 'i_plant': return svgWrap('0 0 100 100', '<path d="M50 62Q38 40 26 36M50 62Q50 34 50 24M50 62Q62 40 74 34" stroke="#4f9a45" stroke-width="4" fill="none" stroke-linecap="round"/>' +
      '<ellipse cx="34" cy="48" rx="10" ry="5" transform="rotate(-30 34 48)" fill="#86d872"' + OUTL + '/><ellipse cx="66" cy="46" rx="10" ry="5" transform="rotate(30 66 46)" fill="#86d872"' + OUTL + '/>' +
      '<g transform="translate(26 34)">' + flower(0, 0, 6, '#ffb8cf', '#ffd23f') + '</g><g transform="translate(50 22)">' + flower(0, 0, 6.5, '#fff3a0', '#ff9f43') + '</g><g transform="translate(74 32)">' + flower(0, 0, 6, '#c9b6ff', '#ffd23f') + '</g>' +
      '<path d="M30 62H70L64 94H36Z" fill="#e9906a"' + OUTL + '/><rect x="27" y="58" width="46" height="9" rx="3" fill="#f5a77f"' + OUTL + '/>');
    case 'i_bear': return svgWrap('0 0 100 100', '<circle cx="30" cy="22" r="10" fill="#c98b5a"' + OUTL + '/><circle cx="70" cy="22" r="10" fill="#c98b5a"' + OUTL + '/><ellipse cx="50" cy="74" rx="28" ry="22" fill="#d9a06a"' + OUTL + '/>' +
      '<circle cx="50" cy="40" r="24" fill="#d9a06a"' + OUTL + '/><ellipse cx="50" cy="48" rx="10" ry="8" fill="#f6dcc0"/><circle cx="41" cy="37" r="3" fill="#3b2a4f"/><circle cx="59" cy="37" r="3" fill="#3b2a4f"/><ellipse cx="50" cy="45" rx="3.4" ry="2.4" fill="#3b2a4f"/>' +
      '<ellipse cx="28" cy="86" rx="10" ry="8" fill="#c98b5a"' + OUTL + '/><ellipse cx="72" cy="86" rx="10" ry="8" fill="#c98b5a"' + OUTL + '/><path d="M42 62L50 68L58 62L54 72H46Z" fill="#ff7fb0"' + OUTL + '/>');
    case 'i_lamp': return svgWrap('0 0 100 100', '<ellipse cx="50" cy="40" rx="34" ry="26" fill="#fff6bf" opacity=".55"/><path d="M30 14H70L80 44H20Z" fill="#ffc2dc"' + OUTL + '/><path d="M30 14H70" stroke="#fff" stroke-width="2" opacity=".6"/>' +
      '<rect x="47" y="44" width="6" height="38" fill="#c9a37a"' + OUTL + '/><ellipse cx="50" cy="88" rx="20" ry="6" fill="#c9a37a"' + OUTL + '/>');
    case 'i_cactus': return svgWrap('0 0 100 100', '<path d="M42 64V28Q42 18 50 18Q58 18 58 28V64Z" fill="#7fd36a"' + OUTL + '/><path d="M42 46H32Q26 46 26 40V32Q26 28 30 28Q34 28 34 32V38H42" fill="#7fd36a"' + OUTL + '/><path d="M58 40H66V30Q66 26 70 26Q74 26 74 30V40Q74 48 66 48H58" fill="#7fd36a"' + OUTL + '/>' +
      '<g transform="translate(50 16)">' + flower(0, 0, 4.4, '#ff8fb3', '#ffd23f') + '</g><path d="M32 64H68L62 94H38Z" fill="#8fb8ff"' + OUTL + '/><rect x="29" y="60" width="42" height="8" rx="3" fill="#b3cfff"' + OUTL + '/>');
    case 'i_books': return svgWrap('0 0 100 100', '<rect x="14" y="20" width="72" height="74" rx="5" fill="#d9a06a"' + OUTL + '/><rect x="20" y="26" width="60" height="28" fill="#b97f4f"/><rect x="20" y="60" width="60" height="28" fill="#b97f4f"/>' +
      '<rect x="22" y="30" width="9" height="24" fill="#ff8fa6"/><rect x="32" y="28" width="8" height="26" fill="#8fd3ff"/><rect x="41" y="32" width="10" height="22" fill="#ffd166"/><rect x="52" y="29" width="8" height="25" fill="#b2f2bb"/><path d="M62 54L70 32L77 34L69 54Z" fill="#c9b6ff"/>' +
      '<rect x="22" y="64" width="10" height="24" fill="#c9b6ff"/><rect x="33" y="66" width="8" height="22" fill="#ff9f80"/><rect x="42" y="63" width="9" height="25" fill="#8fd3ff"/><circle cx="66" cy="78" r="9" fill="#ffe066"' + OUTL + '/>');
    case 'i_gift': return svgWrap('0 0 100 100', '<rect x="18" y="44" width="64" height="48" rx="5" fill="#ff8fb3"' + OUTL + '/><rect x="14" y="34" width="72" height="16" rx="4" fill="#ffb3cf"' + OUTL + '/><rect x="44" y="34" width="12" height="58" fill="#ffe066"/>' +
      '<path d="M50 34Q36 14 28 24Q24 34 50 34Q76 34 72 24Q64 14 50 34Z" fill="#ffe066"' + OUTL + '/><circle cx="34" cy="68" r="4" fill="#fff" opacity=".7"/><circle cx="68" cy="78" r="3" fill="#fff" opacity=".7"/>');
    case 'i_fish': return svgWrap('0 0 100 100', '<rect x="26" y="84" width="48" height="10" rx="3" fill="#c98b5a"' + OUTL + '/><path d="M28 30Q14 46 18 64Q24 86 50 86Q76 86 82 64Q86 46 72 30Z" fill="#d6f3ff" fill-opacity=".85"' + OUTL + '/>' +
      '<path d="M21 46Q50 40 79 46Q84 60 80 68Q70 84 50 84Q30 84 20 68Q16 58 21 46Z" fill="#8fd3ff" opacity=".7"/><path d="M24 78Q50 72 76 78Q70 84 50 84Q30 84 24 78Z" fill="#f3d9a0"/>' +
      '<path d="M36 72Q34 64 40 58M62 74Q64 66 58 62" stroke="#4f9a45" stroke-width="3" fill="none" stroke-linecap="round"/>' +
      '<g transform="translate(52 60)"><ellipse rx="10" ry="6.5" fill="#ff8a3d" stroke="#b85a1e" stroke-width="2"/><path d="M9 0L18-7L17 7Z" fill="#ff8a3d" stroke="#b85a1e" stroke-width="2" stroke-linejoin="round"/><circle cx="-5" cy="-1.5" r="1.6" fill="#3b2a4f"/></g>' +
      '<circle cx="40" cy="50" r="2.6" fill="#fff"/><circle cx="44" cy="42" r="2" fill="#fff"/><path d="M28 30H72" stroke="#6b4a5e" stroke-width="2.6"/><path d="M30 38Q26 50 28 60" stroke="#fff" stroke-width="3" fill="none" opacity=".7" stroke-linecap="round"/>');
    case 'i_radio': return svgWrap('0 0 100 100', '<path d="M30 34L58 14" stroke="#6b4a5e" stroke-width="3" stroke-linecap="round"/><rect x="12" y="34" width="76" height="54" rx="12" fill="#ff9f80"' + OUTL + '/><circle cx="36" cy="61" r="15" fill="#ffe8d6"' + OUTL + '/>' +
      '<circle cx="36" cy="61" r="8" fill="none" stroke="#c97a5a" stroke-width="2"/><rect x="58" y="46" width="22" height="12" rx="3" fill="#fff6bf"' + OUTL + '/><circle cx="62" cy="72" r="4.5" fill="#ffd166"' + OUTL + '/><circle cx="76" cy="72" r="4.5" fill="#8fd3ff"' + OUTL + '/>');
    case 'i_clock': return svgWrap('0 0 100 100', '<circle cx="50" cy="50" r="38" fill="#ffd3e5"' + OUTL + '/><circle cx="50" cy="50" r="30" fill="#fffaf5"' + OUTL + '/>' +
      '<path d="M50 50L50 30M50 50L64 56" stroke="#6b4a5e" stroke-width="4" stroke-linecap="round"/><circle cx="50" cy="50" r="3.6" fill="#ff6f9f"/><circle cx="50" cy="24" r="2.4" fill="#e0a8c4"/><circle cx="76" cy="50" r="2.4" fill="#e0a8c4"/><circle cx="50" cy="76" r="2.4" fill="#e0a8c4"/><circle cx="24" cy="50" r="2.4" fill="#e0a8c4"/>');
    case 'i_pic': return svgWrap('0 0 100 80', '<rect x="8" y="8" width="84" height="64" rx="5" fill="#d9a06a"' + OUTL + '/><rect x="16" y="16" width="68" height="48" fill="#bfe7ff"/>' +
      '<path d="M16 52Q34 34 50 50Q64 38 84 50V64H16Z" fill="#86d872"/><circle cx="68" cy="28" r="6" fill="#ffe066"/><path d="M26 30Q30 26 36 30Q40 26 44 30" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>');
    case 'i_garland': var g = '', cols = ['#ff8fb3', '#ffd166', '#8fd3ff', '#b2f2bb', '#c9b6ff', '#ff9f80'], i;
      for (i = 0; i < 7; i++) g += '<path d="M' + (8 + i * 27) + ' ' + (10 + (i === 0 || i === 6 ? 0 : i === 3 ? 6 : 4)) + 'L' + (30 + i * 27) + ' ' + (10 + (i === 2 || i === 4 ? 6 : 4)) + 'L' + (19 + i * 27) + ' 36Z" fill="' + cols[i % 6] + '"' + OUTL + '/>';
      return svgWrap('0 0 200 44', '<path d="M4 8Q100 22 196 8" stroke="#6b4a5e" stroke-width="2.4" fill="none"/>' + g);
    case 'i_rainbow': var r = '', nc = ['#ff8fa6', '#ffc078', '#ffe066', '#9be37b', '#74c0fc', '#b197fc'], j;
      for (j = 0; j < 6; j++) r += '<path d="M' + (14 + j * 6) + ' 62A' + (36 - j * 6) + ' ' + (36 - j * 6) + ' 0 0 1 ' + (86 - j * 6) + ' 62" fill="none" stroke="' + nc[j] + '" stroke-width="6"/>';
      return svgWrap('0 0 100 76', r + '<path d="M6 64Q6 54 16 56Q20 48 28 54Q34 54 32 64Z" fill="#fff"' + OUTL + '/><path d="M68 64Q66 54 76 56Q80 48 88 54Q96 54 94 64Z" fill="#fff"' + OUTL + '/>');
  }
  return '';
}
function windowSVG(sky) {
  var g = { morning: ['#ffd6c4', '#bfe7ff'], day: ['#6ec1ff', '#c9ecff'], evening: ['#ff9e7a', '#ffd59e'], night: ['#1d1b4a', '#3d3380'] }[sky];
  var s = '<defs><linearGradient id="wsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + g[0] + '"/><stop offset="1" stop-color="' + g[1] + '"/></linearGradient></defs>';
  s += '<rect x="14" y="10" width="92" height="92" rx="10" fill="url(#wsky)"/>';
  if (sky === 'night') {
    s += '<path d="M84 26A12 12 0 1 0 84 50A9 9 0 1 1 84 26Z" fill="#fff3a0"/>';
    [[28, 24], [46, 40], [60, 20], [36, 62], [70, 58], [92, 70], [24, 84], [56, 80]].forEach(function (q, i) { s += '<circle cx="' + q[0] + '" cy="' + q[1] + '" r="' + (i % 3 ? 1.4 : 2) + '" fill="#fff"/>'; });
  } else {
    s += '<circle cx="84" cy="32" r="' + (sky === 'evening' ? 12 : 10) + '" fill="' + (sky === 'evening' ? '#ff7b54' : '#ffd43b') + '"/>' + (sky === 'day' ? '<circle cx="84" cy="32" r="15" fill="#ffd43b" opacity=".25"/>' : '');
    s += '<path d="M24 50Q24 42 32 43Q35 36 43 40Q50 38 50 46Q56 46 55 52H24Z" fill="#fff" opacity=".92"/><path d="M62 78Q62 72 68 72Q71 67 77 70Q84 69 84 75Q89 75 88 80H62Z" fill="#fff" opacity=".85"/>';
    s += '<path d="M14 92Q40 80 60 90Q80 80 106 90V102H14Z" fill="' + (sky === 'evening' ? '#c97a8a' : '#9fdc8a') + '" opacity=".8"/>';
  }
  s += '<rect x="14" y="10" width="92" height="92" rx="10" fill="none" stroke="#fff" stroke-width="7"/><path d="M60 10V102M14 56H106" stroke="#fff" stroke-width="5"/>';
  s += '<path d="M4 4Q10 50 6 108L26 108Q20 70 30 40Q30 20 30 4Z" fill="#ffb3cf" stroke="#e07aa6" stroke-width="2"/><path d="M116 4Q110 50 114 108L94 108Q100 70 90 40Q90 20 90 4Z" fill="#ffb3cf" stroke="#e07aa6" stroke-width="2"/>';
  s += '<path d="M10 62Q20 60 28 66M110 62Q100 60 92 66" stroke="#ff7fb0" stroke-width="4" stroke-linecap="round"/><rect x="0" y="0" width="120" height="7" rx="3.5" fill="#d9a06a"/><rect x="8" y="104" width="104" height="9" rx="3" fill="#fff" stroke="#e8cfe0" stroke-width="1.5"/>';
  return svgWrap('0 0 120 116', s);
}
function shelfSVG() {
  return svgWrap('0 0 200 30', '<rect x="4" y="4" width="192" height="12" rx="4" fill="#d9a06a" stroke="#a96d40" stroke-width="2"/><path d="M30 16L30 28L44 16M170 16L170 28L156 16" fill="none" stroke="#a96d40" stroke-width="3.4" stroke-linejoin="round"/>');
}
function calendarSVG(d) {
  var m = d.getMonth() + 1, day = d.getDate();
  return svgWrap('0 0 60 66', '<rect x="4" y="8" width="52" height="54" rx="6" fill="#fff" stroke="#e0a8c4" stroke-width="2.4"/><rect x="4" y="8" width="52" height="16" rx="6" fill="#ff8fb3"/><rect x="4" y="18" width="52" height="6" fill="#ff8fb3"/>' +
    '<circle cx="18" cy="8" r="3" fill="#a96d40"/><circle cx="42" cy="8" r="3" fill="#a96d40"/><text x="30" y="21" font-size="11" font-weight="700" fill="#fff" text-anchor="middle" font-family="sans-serif">' + m + '月</text>' +
    '<text x="30" y="52" font-size="26" font-weight="900" fill="#6b2f7d" text-anchor="middle" font-family="sans-serif">' + day + '</text>');
}
function svgURL(svg) { return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); }
