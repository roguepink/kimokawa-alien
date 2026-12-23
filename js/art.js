/* art.js — キモかわエイリアンの 絵を SVG で つくる(部品の くみあわせ)。外部の 絵は つかわない。 */
'use strict';

var ART_UID = 0;
var EYE_DARK = '#2a1638';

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
  if (h[1] < 0.15) return alt;
  return fromHsl(h[0] + 150, Math.min(1, h[1] * 0.9 + 0.15), Math.min(0.8, Math.max(0.5, h[2])));
}
function starPath(cx, cy, R, r) {
  var d = '', i, a;
  for (i = 0; i < 10; i++) { a = -Math.PI / 2 + i * Math.PI / 5; var rr = i % 2 ? r : R; d += (i ? 'L' : 'M') + (cx + Math.cos(a) * rr).toFixed(1) + ' ' + (cy + Math.sin(a) * rr).toFixed(1); }
  return d + 'Z';
}
function heartPath(x, y, s) {
  return 'M' + x + ' ' + (y + 6 * s) + 'C' + (x - 9 * s) + ' ' + y + ' ' + (x - 8 * s) + ' ' + (y - 7 * s) + ' ' + (x - 3.5 * s) + ' ' + (y - 6.5 * s) +
    'C' + (x - 1.2 * s) + ' ' + (y - 6.3 * s) + ' ' + x + ' ' + (y - 4.5 * s) + ' ' + x + ' ' + (y - 3.5 * s) +
    'C' + x + ' ' + (y - 4.5 * s) + ' ' + (x + 1.2 * s) + ' ' + (y - 6.3 * s) + ' ' + (x + 3.5 * s) + ' ' + (y - 6.5 * s) +
    'C' + (x + 8 * s) + ' ' + (y - 7 * s) + ' ' + (x + 9 * s) + ' ' + y + ' ' + x + ' ' + (y + 6 * s) + 'Z';
}
function spark(x, y, r, fill) {
  var q = r * 0.28;
  return '<path d="M' + x + ' ' + (y - r) + 'Q' + (x + q) + ' ' + (y - q) + ' ' + (x + r) + ' ' + y + 'Q' + (x + q) + ' ' + (y + q) + ' ' + x + ' ' + (y + r) +
    'Q' + (x - q) + ' ' + (y + q) + ' ' + (x - r) + ' ' + y + 'Q' + (x - q) + ' ' + (y - q) + ' ' + x + ' ' + (y - r) + 'Z" fill="' + fill + '"/>';
}
function mirror(inner) { return inner + '<g transform="translate(200 0) scale(-1 1)">' + inner + '</g>'; }
function f1(v) { return Math.round(v * 10) / 10; }
function wob(x, y, a, dur, anim) {   // ゆらゆら(家の子だけ うごく)
  return anim ? '<animateTransform attributeName="transform" type="rotate" values="' + (-a) + ' ' + x + ' ' + y + ';' + a + ' ' + x + ' ' + y + ';' + (-a) + ' ' + x + ' ' + y + '" dur="' + dur + 's" repeatCount="indefinite"/>' : '';
}

/* ---------- からだの かたち ----------
 * s: [形, 色] (色 g=からだの色 / st=2色め)。fy=目の高さ ew=目のはば my=口 top=頭のてっぺん bot=下 side=横はし */
var BODY = {
  buyo: { s: [['<path d="M100 52C128 50 150 66 156 92C170 104 166 126 160 140C166 160 152 182 120 182L80 182C48 182 34 160 40 142C32 124 34 104 46 92C52 66 72 54 100 52Z"/>', 'g']], fy: 104, ew: 24, my: 138, top: 52, bot: 182, side: 40 },
  nagai: { s: [['<path d="M100 34C126 34 136 56 134 84C132 106 140 126 138 150C136 172 122 182 100 182C78 182 64 172 62 150C60 126 68 106 66 84C64 56 74 34 100 34Z"/>', 'g']], fy: 76, ew: 17, my: 104, top: 34, bot: 182, side: 64 },
  kurage: { s: [['<path d="M36 118C36 70 64 44 100 44C136 44 164 70 164 118C152 126 140 120 128 126C116 120 102 128 90 122C78 128 64 120 52 126C44 124 38 122 36 118Z"/>', 'g']], fy: 90, ew: 24, my: 108, top: 44, bot: 124, side: 36, jelly: 1 },
  tako: { s: [['<path d="M100 38C138 38 158 64 158 98C158 122 142 136 100 136C58 136 42 122 42 98C42 64 62 38 100 38Z"/>', 'g']], fy: 90, ew: 24, my: 118, top: 38, bot: 184, side: 42, octo: 1 },
  namekuji: { s: [['<path d="M26 182C22 162 38 152 58 152C68 128 76 92 106 88C136 84 152 104 152 130C152 146 162 152 176 160C184 166 180 182 166 182Z"/>', 'g']], fy: 112, cx: 110, ew: 17, my: 136, top: 88, bot: 182, side: 58 },
  futago: { s: [['<ellipse cx="100" cy="152" rx="66" ry="32"/>', 'g'], ['<circle cx="68" cy="110" r="38"/>', 'g'], ['<circle cx="134" cy="102" r="40"/>', 'g']], fy: 106, ew: 13, my: 130, top: 62, bot: 184, side: 34,
    heads: [{ cx: 68, fy: 110, ew: 13, my: 132, top: 72 }, { cx: 134, fy: 100, ew: 14, my: 124, top: 62 }] },
  nou: { s: [['<path d="M44 118C40 74 66 44 100 44C134 44 160 74 156 118C162 150 146 182 100 182C54 182 38 150 44 118Z"/>', 'g']], fy: 126, ew: 22, my: 154, top: 44, bot: 182, side: 42, brain: 1 },
  gas: { s: [['<circle cx="100" cy="96" r="38"/>', 'g'], ['<circle cx="64" cy="124" r="30"/>', 'g'], ['<circle cx="136" cy="124" r="30"/>', 'g'], ['<circle cx="82" cy="150" r="28"/>', 'g'], ['<circle cx="120" cy="150" r="28"/>', 'g']], fy: 112, ew: 22, my: 140, top: 58, bot: 178, side: 34, soft: 1 },
  kessho: { s: [['<path d="M100 30L142 72L148 140L118 182L82 182L52 140L58 72Z"/>', 'g']], fy: 106, ew: 20, my: 138, top: 30, bot: 182, side: 52, facet: 1 },
  kinoko: { s: [['<path d="M72 104C66 140 64 170 70 182L130 182C136 170 134 140 128 104Z"/>', 'st'], ['<path d="M26 100C26 56 60 32 100 32C140 32 174 56 174 100C174 112 160 114 100 114C40 114 26 112 26 100Z"/>', 'g']], fy: 138, ew: 15, my: 162, top: 32, bot: 182, side: 66, cap: 1 },
  mushi: { s: [['<ellipse cx="100" cy="160" rx="44" ry="24"/>', 'g'], ['<ellipse cx="100" cy="128" rx="40" ry="22"/>', 'g'], ['<circle cx="100" cy="86" r="36"/>', 'g']], fy: 84, ew: 15, my: 104, top: 50, bot: 184, side: 56, seg: 1 },
  shizuku: { s: [['<path d="M100 32C112 62 156 98 156 136C156 164 132 184 100 184C68 184 44 164 44 136C44 98 88 62 100 32Z"/>', 'g']], fy: 126, ew: 22, my: 154, top: 52, bot: 184, side: 44 },
  hitode: { s: [['<path d="' + starPath(100, 118, 80, 40) + '"/>', 'g']], fy: 110, ew: 15, my: 134, top: 44, bot: 182, side: 30, round: 14 },
  kaku: { s: [['<rect x="44" y="58" width="112" height="122" rx="18"/>', 'g']], fy: 104, ew: 24, my: 142, top: 58, bot: 180, side: 44, mech: 1 },
  ufo: { s: [['<ellipse cx="100" cy="128" rx="80" ry="26"/>', 'st'], ['<path d="M58 124C58 72 142 72 142 124Z"/>', 'g']], fy: 102, ew: 16, my: 118, top: 82, bot: 150, side: 20, saucer: 1, float: 1 }
};
var LARVA = { s: [['<path d="M100 104C130 104 152 122 152 148C152 170 130 182 100 182C70 182 48 170 48 148C48 122 70 104 100 104Z"/>', 'g']], fy: 138, ew: 17, my: 160, top: 104, bot: 182, side: 48 };
function headsOf(B) { return B.heads || [{ cx: B.cx || 100, fy: B.fy, ew: B.ew, my: B.my, top: B.top }]; }

/* ---------- 系とうの しるし ---------- */
function keiMark(kei, x, y, s, fill) {
  var t = 'transform="translate(' + x + ' ' + y + ') scale(' + s + ')"', f = ' fill="' + fill + '"';
  switch (kei) {
    case 'numenume': return '<path ' + t + f + ' d="M0-9C4-3 7 0 7 4A7 7 0 0 1-7 4C-7 0-4-3 0-9Z"/>';
    case 'medama': return '<g ' + t + '><ellipse rx="9" ry="6"' + f + '/><circle r="3.4" fill="#fff"/></g>';
    case 'shokushu': return '<path ' + t + ' d="M-6 8C-8-2-2-8 4-6C9-4 7 3 2 2C-1 1 0-2 2-2" fill="none" stroke="' + fill + '" stroke-width="3.4" stroke-linecap="round"/>';
    case 'kinoko': return '<g ' + t + '><path d="M-9 0C-9-7-4-9 0-9C4-9 9-7 9 0Z"' + f + '/><rect x="-3" y="0" width="6" height="7" rx="2"' + f + '/></g>';
    case 'mecha': return '<g ' + t + '><circle r="7"' + f + '/><circle r="2.6" fill="#fff"/><path d="M0-10V-6M0 6V10M-10 0H-6M6 0H10" stroke="' + fill + '" stroke-width="3"/></g>';
    case 'gas': return '<path ' + t + f + ' d="M-9 5C-12 5-12-1-8-1C-8-6-2-8 1-4C4-8 10-6 9 0C12 0 12 5 9 5Z"/>';
    case 'kessho': return '<path ' + t + f + ' d="M0-9L7-2L0 9L-7-2Z"/>';
    case 'mushi': return '<g ' + t + '><ellipse rx="7" ry="9"' + f + '/><path d="M0-8V9M-4-9L-7-12M4-9L7-12" stroke="#fff" stroke-width="1.6" fill="none"/></g>';
  }
  return '<path ' + t + f + ' d="' + starPath(0, 0, 9, 4) + '"/>';
}

/* ---------- め ---------- */
function eyeList(type, H, stage) {
  var x = H.cx, y = H.fy, w = H.ew, L = [];
  if (stage === 0) {
    if (type === 'one') type = 'one';
    else if (['many', 'ten', 'five', 'four', 'three', 'tate'].indexOf(type) >= 0) type = 'three';
    else type = 'two';
  }
  switch (type) {
    case 'one': L.push([x, y, w * 0.95 + 2]); break;
    case 'three': L.push([x - w, y + 5, 10], [x + w, y + 5, 10], [x, y - 13, 9]); break;
    case 'four': L.push([x - w, y - 8, 9.5], [x + w, y - 8, 9.5], [x - w * 0.5, y + 10, 7], [x + w * 0.5, y + 10, 7]); break;
    case 'five': for (var i = -2; i <= 2; i++) L.push([x + i * w * 0.62, y + Math.abs(i) * 4 - 3, i === 0 ? 9 : 7]); break;
    case 'many': [[0, -1, 12], [-26, -10, 8], [27, -12, 9], [-22, 14, 6.5], [24, 13, 6], [-6, -25, 6], [13, -27, 5]].forEach(function (q) { L.push([x + q[0] * w / 24, y + q[1], q[2]]); }); break;
    case 'ten': L.push([x, y, 13]); for (var j = 0; j < 9; j++) { var a = -Math.PI * 0.95 + j * Math.PI * 1.9 / 8; L.push([x + Math.cos(a) * (w + 12), y + Math.sin(a) * 22 + 6, j % 2 ? 6 : 7.5]); } break;
    case 'tate': L.push([x, y - 20, 8.5], [x, y, 10], [x, y + 20, 8.5]); break;
    case 'side': L.push([x - w - 13, y, 12], [x + w + 13, y, 12]); break;
    case 'tiny': L.push([x - w * 1.15, y, 5.5], [x + w * 1.15, y, 5.5]); break;
    case 'stalk2': case 'stalk3': case 'visor': break;
    default: L.push([x - w, y, 12], [x + w, y, 12]);
  }
  return L;
}
function eyeOne(x, y, r, i, E) {
  var o = '', sw = Math.max(2.2, r * 0.22), ex = E.expr;
  if (ex === 'happy') return '<path d="M' + f1(x - r * 0.8) + ' ' + f1(y + r * 0.25) + 'Q' + x + ' ' + f1(y - r) + ' ' + f1(x + r * 0.8) + ' ' + f1(y + r * 0.25) + '" stroke="' + EYE_DARK + '" stroke-width="' + f1(sw + 1) + '" fill="none" stroke-linecap="round"/>';
  if (ex === 'sleep') return '<path d="M' + f1(x - r * 0.8) + ' ' + y + 'Q' + x + ' ' + f1(y + r * 0.7) + ' ' + f1(x + r * 0.8) + ' ' + y + '" stroke="' + EYE_DARK + '" stroke-width="' + f1(sw + 1) + '" fill="none" stroke-linecap="round"/>';
  if (ex === 'gero') { var q = r * 0.6; return '<path d="M' + f1(x - q) + ' ' + f1(y - q) + 'L' + f1(x + q) + ' ' + y + 'L' + f1(x - q) + ' ' + f1(y + q) + '" stroke="' + EYE_DARK + '" stroke-width="' + f1(sw + 0.6) + '" fill="none" stroke-linecap="round" stroke-linejoin="round" transform="' + (i % 2 ? 'rotate(180 ' + x + ' ' + y + ')' : '') + '"/>'; }
  o += '<circle cx="' + f1(x) + '" cy="' + f1(y) + '" r="' + f1(r) + '" fill="' + E.scl + '" stroke="' + E.out + '" stroke-width="' + f1(sw) + '"/>';
  var dx = ((E.seed + i * 5) % 5 - 2) * r * 0.09, dy = ((E.seed + i * 3) % 3 - 1) * r * 0.08;
  if (ex === 'hungry') dy = -r * 0.25; if (ex === 'sad' || ex === 'sleepy') dy = r * 0.22;
  var ir = r * 0.62, pu = '', st = E.pupil;
  if (ex === 'sick') pu = '<path d="M' + f1(-ir * 0.6) + ' 0A' + f1(ir * 0.6) + ' ' + f1(ir * 0.6) + ' 0 1 1 0 ' + f1(ir * 0.6) + 'A' + f1(ir * 0.3) + ' ' + f1(ir * 0.3) + ' 0 1 1 0 0" stroke="' + EYE_DARK + '" stroke-width="' + f1(r * 0.16) + '" fill="none"/>';
  else if (st === 1) pu = '<ellipse rx="' + f1(r * 0.14) + '" ry="' + f1(r * 0.48) + '" fill="' + EYE_DARK + '"/>';
  else if (st === 2) pu = '<rect x="' + f1(-r * 0.42) + '" y="' + f1(-r * 0.12) + '" width="' + f1(r * 0.84) + '" height="' + f1(r * 0.24) + '" rx="' + f1(r * 0.1) + '" fill="' + EYE_DARK + '"/>';
  else if (st === 3) pu = '<circle r="' + f1(r * 0.3) + '" fill="none" stroke="' + EYE_DARK + '" stroke-width="' + f1(r * 0.13) + '"/>';
  else pu = '<circle r="' + f1(r * 0.34) + '" fill="' + EYE_DARK + '"/>';
  var mv = '';
  if (E.anim && ex !== 'sick') {
    var a1 = ((i * 7 + E.seed) % 5 - 2) * r * 0.12, b1 = ((i * 3 + E.seed) % 3 - 1) * r * 0.12, a2 = -a1 * 0.7 + r * 0.1, b2 = ((i + E.seed) % 2 ? 1 : -1) * r * 0.1;
    mv = '<animateTransform attributeName="transform" type="translate" additive="sum" values="0 0;' + f1(a1) + ' ' + f1(b1) + ';' + f1(a1) + ' ' + f1(b1) + ';' + f1(a2) + ' ' + f1(b2) + ';0 0" dur="' + f1(2.4 + ((i * 1.3 + E.seed * 0.7) % 2.6)) + 's" repeatCount="indefinite"/>';
  }
  o += '<g transform="translate(' + f1(x + dx) + ' ' + f1(y + dy) + ')"><g>' + mv + '<circle r="' + f1(ir) + '" fill="' + E.iris + '"/>' + pu + '<circle cx="' + f1(-r * 0.22) + '" cy="' + f1(-r * 0.26) + '" r="' + f1(r * 0.17) + '" fill="#fff"/></g></g>';
  if (ex === 'sleepy') o += '<path d="M' + f1(x - r) + ' ' + y + 'A' + f1(r) + ' ' + f1(r) + ' 0 0 1 ' + f1(x + r) + ' ' + y + 'Z" fill="' + E.lid + '" stroke="' + E.out + '" stroke-width="' + f1(sw) + '"/>';
  if (E.anim && ex === 'normal') o += '<circle cx="' + f1(x) + '" cy="' + f1(y) + '" r="' + f1(r + sw * 0.4) + '" fill="' + E.lid + '" opacity="0"><animate attributeName="opacity" values="0;0;1;0" keyTimes="0;.9;.95;1" dur="5.2s" begin="' + f1(i * 0.16) + 's" repeatCount="indefinite"/></circle>';
  return o;
}
function eyesSvg(sp, H, C, E, stage, B) {
  var o = '', type = sp.eye, i;
  if (stage === 0 && (type === 'stalk2' || type === 'stalk3' || type === 'visor')) type = 'two';
  if (type === 'stalk2' || type === 'stalk3') {
    var n = type === 'stalk2' ? 2 : 3, ln = stage === 1 ? 22 : 30;
    for (i = 0; i < n; i++) {
      var d = n === 2 ? (i ? 1 : -1) : i - 1, bx = H.cx + d * 10, by = H.top + 10, tx = H.cx + d * (n === 2 ? 22 : 26), ty = H.top - ln + (n === 3 && d === 0 ? -6 : 0);
      var stem = '<path d="M' + bx + ' ' + by + 'Q' + f1((bx + tx) / 2 - d * 6) + ' ' + f1((by + ty) / 2) + ' ' + tx + ' ' + ty + '" stroke="' + C.out + '" stroke-width="10" fill="none" stroke-linecap="round"/><path d="M' + bx + ' ' + by + 'Q' + f1((bx + tx) / 2 - d * 6) + ' ' + f1((by + ty) / 2) + ' ' + tx + ' ' + ty + '" stroke="' + C.c1 + '" stroke-width="5" fill="none" stroke-linecap="round"/>';
      o += '<g>' + wob(bx, by, 7, 2.2 + i * 0.5, E.anim) + stem + eyeOne(tx, ty, 10.5, i, E) + '</g>';
    }
    return o;
  }
  if (type === 'visor') {
    var vw = H.ew + 20;
    o += '<rect x="' + (H.cx - vw) + '" y="' + (H.fy - 11) + '" width="' + vw * 2 + '" height="22" rx="11" fill="#1a1030" stroke="' + C.out + '" stroke-width="3"/>';
    if (E.expr === 'sleep' || E.expr === 'happy') return o + '<path d="M' + (H.cx - vw + 10) + ' ' + H.fy + 'H' + (H.cx + vw - 10) + '" stroke="' + C.glow + '" stroke-width="3" stroke-linecap="round"/>';
    [-1, 1].forEach(function (d, k) { o += '<g><circle cx="' + (H.cx + d * H.ew * 0.7) + '" cy="' + H.fy + '" r="5.5" fill="' + C.glow + '"/><circle cx="' + (H.cx + d * H.ew * 0.7) + '" cy="' + H.fy + '" r="9" fill="' + C.glow + '" opacity=".3"/>' +
      (E.anim ? '<animateTransform attributeName="transform" type="translate" values="0 0;' + (8 - k * 4) + ' 0;-8 0;0 0" dur="' + (3 + k) + 's" repeatCount="indefinite"/>' : '') + '</g>'; });
    return o;
  }
  var L = eyeList(type, H, stage);
  for (i = 0; i < L.length; i++) o += eyeOne(L[i][0], L[i][1], L[i][2] * (stage === 0 ? 0.9 : 1), i, E);
  return o;
}

/* ---------- くち ---------- */
function mouthSvg(type, H, C, expr, stage, uid) {
  var x = H.cx, y = H.my, w = H.ew * 0.8 + 6, D = '#5a1a3a', T = '#ff6f9f', o = '';
  if (stage === 0 && type !== 'none') type = type === 'o' || type === 'chu' ? 'o' : 'nyu';
  if (expr === 'happy') return '<path d="M' + (x - w) + ' ' + (y - 3) + 'Q' + x + ' ' + (y + w * 1.1) + ' ' + (x + w) + ' ' + (y - 3) + 'Z" fill="' + D + '" stroke="' + C.out + '" stroke-width="3" stroke-linejoin="round"/><ellipse cx="' + x + '" cy="' + (y + w * 0.42) + '" rx="' + w * 0.45 + '" ry="' + w * 0.22 + '" fill="' + T + '"/>';
  if (expr === 'sad') return '<path d="M' + (x - w * 0.7) + ' ' + (y + 5) + 'Q' + x + ' ' + (y - 7) + ' ' + (x + w * 0.7) + ' ' + (y + 5) + '" stroke="' + EYE_DARK + '" stroke-width="3.4" fill="none" stroke-linecap="round"/>';
  if (expr === 'eat') return '<ellipse cx="' + x + '" cy="' + (y + 2) + '" rx="' + w * 0.55 + '" ry="' + w * 0.48 + '" fill="' + D + '" stroke="' + C.out + '" stroke-width="3"/><path d="M' + (x - w * 0.35) + ' ' + (y - 3) + 'l4 4l4-4l4 4l4-4" stroke="#fff" stroke-width="2.4" fill="none"/>';
  if (expr === 'sleep') return '<ellipse cx="' + x + '" cy="' + (y + 2) + '" rx="4" ry="3" fill="' + D + '"/>';
  if (expr === 'gero') return '<ellipse cx="' + x + '" cy="' + (y + 4) + '" rx="' + w * 0.7 + '" ry="' + w * 0.55 + '" fill="' + D + '" stroke="' + C.out + '" stroke-width="3"/>' +
    '<path d="M' + (x - w * 0.45) + ' ' + (y + 6) + 'C' + (x - w * 0.6) + ' ' + (y + 30) + ' ' + (x - w * 1.3) + ' ' + (y + 40) + ' ' + (x - w * 0.2) + ' ' + (y + 46) + 'C' + (x + w * 1.2) + ' ' + (y + 46) + ' ' + (x + w * 0.9) + ' ' + (y + 28) + ' ' + (x + w * 0.45) + ' ' + (y + 6) + 'Z" fill="#9be84a" stroke="#4f9a2a" stroke-width="2.6"/><circle cx="' + (x - 4) + '" cy="' + (y + 30) + '" r="3" fill="#d8ff9a"/><circle cx="' + (x + 6) + '" cy="' + (y + 38) + '" r="2.2" fill="#d8ff9a"/>';
  switch (type) {
    case 'none': return '';
    case 'gapa': o = '<path d="M' + (x - w) + ' ' + (y - 4) + 'Q' + x + ' ' + (y + w * 1.2) + ' ' + (x + w) + ' ' + (y - 4) + 'Q' + x + ' ' + (y + 2) + ' ' + (x - w) + ' ' + (y - 4) + 'Z" fill="' + D + '" stroke="' + C.out + '" stroke-width="3" stroke-linejoin="round"/><path d="M' + (x - w * 0.6) + ' ' + (y - 1) + 'l3 5l3-5M' + (x + w * 0.6 - 6) + ' ' + (y - 1) + 'l3 5l3-5" fill="#fff"/><ellipse cx="' + x + '" cy="' + (y + w * 0.5) + '" rx="' + w * 0.4 + '" ry="' + w * 0.2 + '" fill="' + T + '"/>'; break;
    case 'giza': o = '<path d="M' + (x - w) + ' ' + y + 'Q' + x + ' ' + (y + w * 0.9) + ' ' + (x + w) + ' ' + y + 'Z" fill="' + D + '" stroke="' + C.out + '" stroke-width="3" stroke-linejoin="round"/>';
      var g = 'M' + (x - w + 3) + ' ' + (y + 1); for (var k = 1; k <= 6; k++) g += 'L' + f1(x - w + 3 + k * (w * 2 - 6) / 6 - (w - 1) / 6) + ' ' + (y + 7) + 'L' + f1(x - w + 3 + k * (w * 2 - 6) / 6) + ' ' + (y + 1);
      o += '<path d="' + g + 'Z" fill="#fff"/>'; break;
    case 'bero': o = '<path d="M' + (x - w * 0.8) + ' ' + (y - 2) + 'Q' + x + ' ' + (y + 9) + ' ' + (x + w * 0.8) + ' ' + (y - 2) + '" stroke="' + EYE_DARK + '" stroke-width="3.2" fill="none" stroke-linecap="round"/><path d="M' + (x - 1) + ' ' + (y + 3) + 'Q' + (x - 2) + ' ' + (y + 22) + ' ' + (x + 6) + ' ' + (y + 22) + 'Q' + (x + 13) + ' ' + (y + 20) + ' ' + (x + 10) + ' ' + (y + 3) + 'Z" fill="' + T + '" stroke="' + C.out + '" stroke-width="2.4"/>'; break;
    case 'yodare': o = '<path d="M' + (x - w * 0.8) + ' ' + (y - 2) + 'Q' + x + ' ' + (y + 10) + ' ' + (x + w * 0.8) + ' ' + (y - 2) + '" stroke="' + EYE_DARK + '" stroke-width="3.2" fill="none" stroke-linecap="round"/>'; break;
    case 'o': o = '<ellipse cx="' + x + '" cy="' + (y + 1) + '" rx="7" ry="6" fill="' + D + '" stroke="' + C.out + '" stroke-width="3"/><ellipse cx="' + x + '" cy="' + (y + 3) + '" rx="3.4" ry="2.2" fill="' + T + '"/>'; break;
    case 'kiba': o = '<path d="M' + (x - w * 0.7) + ' ' + (y - 2) + 'Q' + x + ' ' + (y + 8) + ' ' + (x + w * 0.7) + ' ' + (y - 2) + '" stroke="' + EYE_DARK + '" stroke-width="3.2" fill="none" stroke-linecap="round"/><path d="M' + (x - 8) + ' ' + (y + 1) + 'l3 8l3-7M' + (x + 2) + ' ' + (y + 2) + 'l3 7l3-8" fill="#fff" stroke="' + C.out + '" stroke-width="1.4" stroke-linejoin="round"/>'; break;
    case 'nikori': o = '<path d="M' + (x - w) + ' ' + (y - 3) + 'Q' + x + ' ' + (y + w) + ' ' + (x + w) + ' ' + (y - 3) + 'Z" fill="#fff" stroke="' + C.out + '" stroke-width="3" stroke-linejoin="round"/>';
      for (var t = 1; t < 6; t++) { var tx = x - w + t * w / 3; o += '<path d="M' + f1(tx) + ' ' + (y - 2) + 'V' + f1(y + 2 + (1 - Math.abs(t - 3) / 3) * w * 0.4) + '" stroke="' + C.out + '" stroke-width="1.4"/>'; }
      o += '<path d="M' + (x - w + 2) + ' ' + (y + 2) + 'Q' + x + ' ' + (y + 8) + ' ' + (x + w - 2) + ' ' + (y + 2) + '" stroke="' + C.out + '" stroke-width="1.4" fill="none"/>'; break;
    case 'ago': o = '<path d="M' + (x - 4) + ' ' + y + 'Q' + (x - 14) + ' ' + (y + 4) + ' ' + (x - 10) + ' ' + (y + 16) + 'Q' + (x - 7) + ' ' + (y + 8) + ' ' + (x - 2) + ' ' + (y + 6) + 'ZM' + (x + 4) + ' ' + y + 'Q' + (x + 14) + ' ' + (y + 4) + ' ' + (x + 10) + ' ' + (y + 16) + 'Q' + (x + 7) + ' ' + (y + 8) + ' ' + (x + 2) + ' ' + (y + 6) + 'Z" fill="' + C.dark + '" stroke="' + C.out + '" stroke-width="2.4" stroke-linejoin="round"/><ellipse cx="' + x + '" cy="' + (y + 3) + '" rx="3" ry="2.4" fill="' + D + '"/>'; break;
    case 'hige': o = '<path d="M' + (x - 7) + ' ' + y + 'Q' + x + ' ' + (y + 5) + ' ' + (x + 7) + ' ' + y + '" stroke="' + EYE_DARK + '" stroke-width="3" fill="none" stroke-linecap="round"/>';
      [-14, -6, 6, 14].forEach(function (d) { o += '<path d="M' + (x + d * 0.6) + ' ' + (y + 4) + 'q' + (d * 0.3) + ' 10 ' + (d * 0.1) + ' 18q-' + (d * 0.25) + ' 4 ' + (d * 0.15) + ' 6" stroke="' + C.out + '" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M' + (x + d * 0.6) + ' ' + (y + 4) + 'q' + (d * 0.3) + ' 10 ' + (d * 0.1) + ' 18q-' + (d * 0.25) + ' 4 ' + (d * 0.15) + ' 6" stroke="' + C.c2l + '" stroke-width="3" fill="none" stroke-linecap="round"/>'; }); break;
    case 'chu': o = '<path d="M' + (x - 4) + ' ' + (y - 2) + 'L' + (x - 3) + ' ' + (y + 16) + 'Q' + x + ' ' + (y + 20) + ' ' + (x + 3) + ' ' + (y + 16) + 'L' + (x + 4) + ' ' + (y - 2) + 'Z" fill="' + C.c2l + '" stroke="' + C.out + '" stroke-width="2.6"/><ellipse cx="' + x + '" cy="' + (y + 17) + '" rx="2" ry="1.4" fill="' + D + '"/>'; break;
    default: o = '<path d="M' + (x - 8) + ' ' + y + 'q4-4 8 0t8 0" stroke="' + EYE_DARK + '" stroke-width="3" fill="none" stroke-linecap="round"/>';
  }
  return o;
}

/* ---------- 頭の 部品 ---------- */
function topSvg(sp, H, C, stage, E) {
  var t = sp.top, x = H.cx, y = H.top, o = '', A = E.anim;
  if (stage === 0) return '';
  var k = stage === 1 ? 0.75 : 1;
  function stem(x1, y1, x2, y2, cx, cy, w) { var d = 'M' + x1 + ' ' + y1 + 'Q' + cx + ' ' + cy + ' ' + x2 + ' ' + y2; return '<path d="' + d + '" stroke="' + C.out + '" stroke-width="' + (w + 4) + '" fill="none" stroke-linecap="round"/><path d="' + d + '" stroke="' + C.c1 + '" stroke-width="' + w + '" fill="none" stroke-linecap="round"/>'; }
  switch (t) {
    case 'antena': [-1, 1].forEach(function (d, i) { var tx = x + d * 24 * k, ty = y - 30 * k; o += '<g>' + wob(x + d * 10, y + 8, 9, 2 + i * 0.6, A) + stem(x + d * 10, y + 8, tx, ty, x + d * 8, y - 14 * k, 4) + '<circle cx="' + tx + '" cy="' + ty + '" r="10" fill="' + C.glow + '" opacity=".3"/><circle cx="' + tx + '" cy="' + ty + '" r="6" fill="' + C.glow + '" stroke="' + C.out + '" stroke-width="2.6"/><circle cx="' + (tx - 2) + '" cy="' + (ty - 2) + '" r="1.8" fill="#fff"/></g>'; }); break;
    case 'antena1': o += '<g>' + wob(x, y + 8, 10, 2.3, A) + stem(x, y + 8, x + 8, y - 34 * k, x - 8, y - 12, 4) + '<circle cx="' + (x + 8) + '" cy="' + (y - 34 * k) + '" r="11" fill="' + C.glow + '" opacity=".3"/><circle cx="' + (x + 8) + '" cy="' + (y - 34 * k) + '" r="7" fill="' + C.glow + '" stroke="' + C.out + '" stroke-width="2.6"/></g>'; break;
    case 'shoku': [-1, 0, 1].forEach(function (d, i) { var bx = x + d * 14, by = y + 8, ex = x + d * 30, ey = y - (d ? 22 : 34) * k; o += '<g>' + wob(bx, by, 12, 1.8 + i * 0.5, A) + stem(bx, by, ex, ey, bx + d * 2 + (i % 2 ? 14 : -14), (by + ey) / 2, 7) + '<circle cx="' + ex + '" cy="' + ey + '" r="2.4" fill="' + C.c2l + '"/></g>'; }); break;
    case 'tsuno': o += mirror('<path d="M' + (x - 14 + (100 - x) * 0) + ' ' + (y + 10) + 'Q' + (x - 24) + ' ' + (y - 10 * k) + ' ' + (x - 30) + ' ' + (y - 22 * k) + 'Q' + (x - 14) + ' ' + (y - 12 * k) + ' ' + (x - 4) + ' ' + (y + 8) + 'Z" fill="' + C.horn + '" stroke="' + C.out + '" stroke-width="3.4" stroke-linejoin="round"/>'); if (x !== 100) o = o.replace('translate(200 0)', 'translate(' + 2 * x + ' 0)'); break;
    case 'kinoko': [[-16, 4, 9], [12, 0, 12], [28, 10, 7]].forEach(function (q) { var mx = x + q[0], my = y + q[1] + 4, r = q[2] * k; o += '<rect x="' + (mx - r * 0.3) + '" y="' + (my - r * 0.6) + '" width="' + r * 0.6 + '" height="' + r * 1.2 + '" fill="#fff6e8" stroke="' + C.out + '" stroke-width="2.4"/><path d="M' + (mx - r) + ' ' + (my - r * 0.5) + 'Q' + mx + ' ' + (my - r * 2) + ' ' + (mx + r) + ' ' + (my - r * 0.5) + 'Z" fill="' + C.c2 + '" stroke="' + C.out + '" stroke-width="2.6" stroke-linejoin="round"/><circle cx="' + (mx - r * 0.3) + '" cy="' + (my - r * 1.05) + '" r="' + r * 0.18 + '" fill="#fff"/>'; }); break;
    case 'kessho': [[-14, 6, 10, 30, -18], [4, 0, 12, 40, 0], [20, 8, 9, 26, 20]].forEach(function (q) { var bx = x + q[0], by = y + q[1] + 6, w = q[2] * k, h = q[3] * k; o += '<path d="M' + (bx - w) + ' ' + by + 'L' + (bx - w * 0.7) + ' ' + (by - h * 0.7) + 'L' + bx + ' ' + (by - h) + 'L' + (bx + w * 0.7) + ' ' + (by - h * 0.7) + 'L' + (bx + w) + ' ' + by + 'Z" transform="rotate(' + q[4] + ' ' + bx + ' ' + by + ')" fill="' + C.c2l + '" fill-opacity=".9" stroke="' + C.out + '" stroke-width="2.8" stroke-linejoin="round"/><path d="M' + bx + ' ' + (by - h) + 'V' + by + '" transform="rotate(' + q[4] + ' ' + bx + ' ' + by + ')" stroke="#fff" stroke-width="1.6" opacity=".7"/>'; }); break;
    case 'hire': o += '<path d="M' + (x - 26) + ' ' + (y + 12) + 'Q' + (x - 20) + ' ' + (y - 26 * k) + ' ' + x + ' ' + (y - 30 * k) + 'Q' + (x + 6) + ' ' + (y - 10) + ' ' + (x + 26) + ' ' + (y + 12) + 'Z" fill="' + C.c2 + '" stroke="' + C.out + '" stroke-width="3.2" stroke-linejoin="round"/><path d="M' + (x - 14) + ' ' + (y + 4) + 'L' + (x - 6) + ' ' + (y - 20 * k) + 'M' + (x + 2) + ' ' + y + 'L' + (x + 2) + ' ' + (y - 22 * k) + 'M' + (x + 14) + ' ' + (y + 4) + 'L' + (x + 10) + ' ' + (y - 14 * k) + '" stroke="' + C.out + '" stroke-width="1.8" opacity=".5"/>'; break;
    case 'toge': for (var i = -2; i <= 2; i++) { var bx2 = x + i * 15, by2 = y + 4 + Math.abs(i) * 6; o += '<path d="M' + (bx2 - 8) + ' ' + (by2 + 6) + 'L' + (bx2 + i * 3) + ' ' + (by2 - 18 * k) + 'L' + (bx2 + 8) + ' ' + (by2 + 6) + 'Z" fill="' + C.c2 + '" stroke="' + C.out + '" stroke-width="3" stroke-linejoin="round"/>'; } break;
    case 'awa': [[-8, -14, 6], [8, -30, 4.5], [-2, -44, 3]].forEach(function (q, i) { o += '<circle cx="' + (x + q[0]) + '" cy="' + (y + q[1]) + '" r="' + q[2] + '" fill="' + C.c2l + '" fill-opacity=".5" stroke="' + C.out + '" stroke-width="2">' + (A ? '<animate attributeName="cy" values="' + (y + q[1]) + ';' + (y + q[1] - 10) + ';' + (y + q[1]) + '" dur="' + (2 + i * 0.6) + 's" repeatCount="indefinite"/>' : '') + '</circle>'; }); break;
    case 'pera': o += '<rect x="' + (x - 3) + '" y="' + (y - 16) + '" width="6" height="22" fill="#a8b0c0" stroke="' + C.out + '" stroke-width="2.4"/><g transform="translate(' + x + ' ' + (y - 18) + ')"><g><ellipse rx="26" ry="5" fill="' + C.c2 + '" stroke="' + C.out + '" stroke-width="2.6"/>' + (A ? '<animateTransform attributeName="transform" type="scale" values="1 1;.15 1;1 1" dur=".5s" repeatCount="indefinite"/>' : '') + '</g><circle r="4" fill="' + C.c2l + '" stroke="' + C.out + '" stroke-width="2"/></g>'; break;
    case 'hane': break;   // はねは からだの うしろ(backSvg)
  }
  return o;
}

/* ---------- あし・下の 部品 ---------- */
function botBack(sp, B, C, stage, E) {
  var o = '', b = sp.bot, A = E.anim;
  if (stage === 0) {   // 幼体は しっぽを ふる
    return '<g>' + wob(140, 168, 10, 1.4, A) + '<path d="M140 160Q170 150 174 128Q178 150 150 176Z" fill="' + C.c1 + '" stroke="' + C.out + '" stroke-width="4" stroke-linejoin="round"/></g>';
  }
  if (B.octo) {   // たこ: 太い 触手
    [[-46, 8], [-24, 4], [0, 0], [24, 4], [46, 8]].forEach(function (q, i) {
      var x = 100 + q[0], d = q[0] < 0 ? -1 : q[0] > 0 ? 1 : (i % 2 ? 1 : -1), p = 'M' + (x - 8) + ' 120C' + (x - 10) + ' 150 ' + (x + d * 6) + ' 174 ' + (x + d * 22) + ' 178C' + (x + d * 30) + ' 176 ' + (x + d * 28) + ' 166 ' + (x + d * 20) + ' 168C' + (x + d * 10) + ' 166 ' + (x + 8) + ' 150 ' + (x + 8) + ' 120Z';
      o += '<g>' + wob(x, 122, 5, 1.6 + i * 0.37, A) + '<path d="' + p + '" fill="' + C.c1 + '" stroke="' + C.out + '" stroke-width="4" stroke-linejoin="round"/><circle cx="' + (x + d * 2) + '" cy="150" r="2.6" fill="' + C.c2l + '"/><circle cx="' + (x + d * 8) + '" cy="164" r="2.2" fill="' + C.c2l + '"/></g>';
    });
    return o;
  }
  if (B.jelly) {   // くらげ: ほそい 触手
    for (var j = 0; j < 6; j++) { var x = 54 + j * 18.5, wv = j % 2 ? 8 : -8; o += '<g>' + wob(x, 122, 8, 2 + j * 0.3, A) + '<path d="M' + x + ' 120Q' + (x + wv) + ' 140 ' + x + ' 156T' + x + ' 186" stroke="' + C.out + '" stroke-width="6.5" fill="none" stroke-linecap="round"/><path d="M' + x + ' 120Q' + (x + wv) + ' 140 ' + x + ' 156T' + x + ' 186" stroke="' + C.c2l + '" stroke-width="3" fill="none" stroke-linecap="round"/></g>'; }
    return o;
  }
  if (b === 'shoku') {
    [-34, -12, 12, 34].forEach(function (d, i) { var x = 100 + d, s = d < 0 ? -1 : 1, p = 'M' + x + ' ' + (B.bot - 18) + 'Q' + (x + s * 4) + ' ' + (B.bot + 4) + ' ' + (x + s * 18) + ' ' + (B.bot + 6) + 'Q' + (x + s * 26) + ' ' + (B.bot + 4) + ' ' + (x + s * 22) + ' ' + (B.bot - 2);
      o += '<g>' + wob(x, B.bot - 18, 8, 1.5 + i * 0.4, A) + '<path d="' + p + '" stroke="' + C.out + '" stroke-width="12" fill="none" stroke-linecap="round"/><path d="' + p + '" stroke="' + C.c1 + '" stroke-width="7" fill="none" stroke-linecap="round"/></g>'; });
  }
  if (b === 'ashi6') {
    [0, 1, 2].forEach(function (i) { var y = B.bot - 46 + i * 15, sx = B.side + 8 + i * 2;
      o += mirror('<path d="M' + sx + ' ' + y + 'L' + (sx - 20) + ' ' + (y - 6 + i * 4) + 'L' + (sx - 26 + i * 3) + ' ' + Math.min(188, y + 22) + '" stroke="' + C.out + '" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M' + sx + ' ' + y + 'L' + (sx - 20) + ' ' + (y - 6 + i * 4) + 'L' + (sx - 26 + i * 3) + ' ' + Math.min(188, y + 22) + '" stroke="' + C.dark + '" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'); });
  }
  if (b === 'kyata') o += '<rect x="50" y="' + (B.bot - 8) + '" width="100" height="18" rx="9" fill="#4a4a5a" stroke="' + C.out + '" stroke-width="3"/>' + [64, 84, 104, 124, 136].map(function (x) { return '<circle cx="' + x + '" cy="' + (B.bot + 1) + '" r="5" fill="#9aa0b0" stroke="#2a2a3a" stroke-width="2"/>'; }).join('');
  if (sp.top === 'hane') o += mirror('<g>' + (A ? '<animateTransform attributeName="transform" type="rotate" values="0 ' + (B.side + 18) + ' ' + (B.fy + 10) + ';-14 ' + (B.side + 18) + ' ' + (B.fy + 10) + ';0 ' + (B.side + 18) + ' ' + (B.fy + 10) + '" dur=".35s" repeatCount="indefinite"/>' : '') + '<ellipse cx="' + (B.side - 4) + '" cy="' + (B.fy - 6) + '" rx="30" ry="17" transform="rotate(-30 ' + (B.side - 4) + ' ' + (B.fy - 6) + ')" fill="' + C.c2l + '" fill-opacity=".55" stroke="' + C.out + '" stroke-width="2.6"/><path d="M' + (B.side + 14) + ' ' + (B.fy + 6) + 'Q' + (B.side - 10) + ' ' + (B.fy - 6) + ' ' + (B.side - 26) + ' ' + (B.fy - 20) + '" stroke="' + C.out + '" stroke-width="1.6" fill="none" opacity=".5"/></g>');
  return o;
}
function botFront(sp, B, C, stage) {
  var b = sp.bot, o = '';
  if (stage === 0 || B.octo || B.jelly) return '';
  if (b === 'ashi2') [-1, 1].forEach(function (d) { o += '<ellipse cx="' + (100 + d * 24) + '" cy="' + (B.bot + 2) + '" rx="15" ry="8" fill="' + C.dark + '" stroke="' + C.out + '" stroke-width="3.6"/><path d="M' + (100 + d * 24 - 8) + ' ' + (B.bot + 5) + 'v3M' + (100 + d * 24) + ' ' + (B.bot + 6) + 'v3M' + (100 + d * 24 + 8) + ' ' + (B.bot + 5) + 'v3" stroke="' + C.out + '" stroke-width="2" stroke-linecap="round"/>'; });
  if (b === 'numa') o += '<path d="M' + (B.side - 18) + ' ' + (B.bot + 2) + 'Q' + (B.side - 22) + ' ' + (B.bot - 8) + ' ' + (B.side + 6) + ' ' + (B.bot - 6) + 'L' + (194 - B.side) + ' ' + (B.bot - 6) + 'Q' + (222 - B.side) + ' ' + (B.bot - 8) + ' ' + (218 - B.side) + ' ' + (B.bot + 2) + 'Q' + (200 - B.side) + ' ' + (B.bot + 10) + ' 100 ' + (B.bot + 8) + 'Q' + B.side + ' ' + (B.bot + 10) + ' ' + (B.side - 18) + ' ' + (B.bot + 2) + 'Z" fill="' + C.c1 + '" fill-opacity=".75" stroke="' + C.out + '" stroke-width="3"/><ellipse cx="' + (B.side + 4) + '" cy="' + (B.bot - 1) + '" rx="7" ry="2.4" fill="#fff" opacity=".6"/>';
  return o;
}

/* ---------- もよう(からだの 中に はみ出さず) ---------- */
function patSvg(sp, B, C, stage, E, uid) {
  var p = sp.pat, o = '', i, sd = sp.id, H0 = headsOf(B)[0];
  function nearFace(x, y, r) { return Math.abs(x - H0.cx) < H0.ew + 22 + r && y > H0.fy - 22 - r && y < H0.my + 14 + r; }
  if (B.brain) { o += '<path d="M56 96C64 80 76 86 82 74C88 64 100 70 100 58M100 58C104 70 116 64 120 74C126 86 138 80 146 96M70 106C78 98 90 104 100 92C110 104 122 98 130 106M62 84C70 76 66 66 76 62M138 84C130 76 134 66 124 62" stroke="' + C.dark + '" stroke-width="3.4" fill="none" stroke-linecap="round" opacity=".55"/>'; }
  if (B.seg) o += '<path d="M64 112Q100 120 136 112M60 144Q100 154 140 144" stroke="' + C.out + '" stroke-width="3" fill="none" opacity=".6"/>';
  if (B.facet) o += '<path d="M100 30L92 100L58 72M92 100L52 140M92 100L118 182M92 100L148 140M100 30L142 72" stroke="#fff" stroke-width="2" fill="none" opacity=".45"/>';
  if (B.mech) o += '<rect x="56" y="70" width="88" height="68" rx="8" fill="none" stroke="' + C.out + '" stroke-width="2" opacity=".35"/>' + [[52, 66], [148, 66], [52, 172], [148, 172]].map(function (q) { return '<circle cx="' + q[0] + '" cy="' + q[1] + '" r="3.4" fill="' + C.light + '" stroke="' + C.out + '" stroke-width="1.6"/>'; }).join('');
  if (B.saucer) o += [40, 70, 100, 130, 160].map(function (x, k) { return '<circle cx="' + x + '" cy="' + (134 + (k % 4 ? 2 : -2)) + '" r="5" fill="' + C.glow + '" stroke="' + C.out + '" stroke-width="1.6"/>'; }).join('');
  if (B.cap) o += '<path d="M40 104Q100 120 160 104" stroke="' + C.out + '" stroke-width="2.4" fill="none" opacity=".4"/>';
  if (stage === 0) return o;
  switch (p) {
    case 'butsu': [[60, 140, 6], [138, 126, 7], [124, 160, 5], [74, 166, 6], [150, 152, 4], [52, 112, 4], [108, 172, 4], [150, 100, 5], [46, 86, 4]].forEach(function (q) { if (!nearFace(q[0], q[1], 0)) o += '<circle cx="' + q[0] + '" cy="' + q[1] + '" r="' + q[2] + '" fill="' + C.light + '" stroke="' + C.dark + '" stroke-width="1.6" opacity=".9"/><circle cx="' + (q[0] - q[2] * 0.3) + '" cy="' + (q[1] - q[2] * 0.3) + '" r="' + q[2] * 0.3 + '" fill="#fff" opacity=".7"/>'; }); break;
    case 'hanten': [[52, 92, 13], [150, 84, 10], [138, 150, 15], [64, 160, 11], [100, 62, 9], [168, 124, 8], [30, 132, 9]].forEach(function (q, k) { if ((sd + k) % 5 !== 4 && !nearFace(q[0], q[1], q[2])) o += '<circle cx="' + q[0] + '" cy="' + q[1] + '" r="' + q[2] + '" fill="' + C.c2 + '" opacity=".85"/>'; }); break;
    case 'shima': for (i = 0; i < 5; i++) o += '<path d="M20 ' + (60 + i * 26) + 'Q100 ' + (72 + i * 26) + ' 180 ' + (60 + i * 26) + '" stroke="' + C.c2 + '" stroke-width="9" fill="none" opacity=".8"/>'; break;
    case 'hikari': [[56, 140, 5], [146, 132, 6], [120, 166, 4.5], [72, 172, 4], [154, 160, 3.5], [44, 116, 4], [160, 100, 3.5], [96, 64, 4]].forEach(function (q, k) { o += '<circle cx="' + q[0] + '" cy="' + q[1] + '" r="' + q[2] * 2.2 + '" fill="' + C.glow + '" opacity=".3"' + '>' + (E.anim ? '<animate attributeName="opacity" values=".1;.5;.1" dur="' + (1.6 + k * 0.3) + 's" repeatCount="indefinite"/>' : '') + '</circle><circle cx="' + q[0] + '" cy="' + q[1] + '" r="' + q[2] + '" fill="' + C.glow + '"/>'; }); break;
    case 'uzu': o += '<path d="M100 150m-30 0a30 22 0 1 1 30 22a22 15 0 1 1 -22-15a12 9 0 1 1 12 9" stroke="' + C.c2 + '" stroke-width="6" fill="none" opacity=".7"/>'; break;
    case 'ami': for (i = 0; i < 8; i++) o += '<path d="M' + (10 + i * 26) + ' 30L' + (i * 26 - 70) + ' 200M' + (i * 26 - 60) + ' 30L' + (i * 26 + 20) + ' 200" stroke="' + C.c2 + '" stroke-width="2.4" opacity=".6"/>'; break;
    case 'hibi': o += '<path d="M58 70L76 96L66 116L84 140M140 80L124 104L134 126L118 150L126 172M96 160L108 178" stroke="' + C.glow + '" stroke-width="4" fill="none" stroke-linejoin="round"/><path d="M58 70L76 96L66 116L84 140M140 80L124 104L134 126L118 150L126 172" stroke="#fff" stroke-width="1.4" fill="none" opacity=".8"/>'; break;
    case 'suke': break;
  }
  return o;
}
/* 半透明の 子は おなかの 中が 見える(飲みこんだ物・あわ・光る しん) */
function insideSvg(sp, B, C, E) {
  var cy = Math.min(B.bot - 34, B.fy + 44), o = '';
  o += '<circle cx="100" cy="' + cy + '" r="18" fill="' + C.glow + '" opacity=".35">' + (E.anim ? '<animate attributeName="r" values="14;20;14" dur="1.2s" repeatCount="indefinite"/>' : '') + '</circle>';
  o += '<g transform="translate(' + (sp.id % 2 ? 108 : 92) + ' ' + cy + ') rotate(' + (sp.id * 37 % 60 - 30) + ') scale(.42) translate(-30 -30)" opacity=".8">' + foodInner(E.food || likeOf(sp)) + '</g>';
  [[72, cy - 16, 4], [126, cy + 8, 3], [84, cy + 18, 2.6], [118, cy - 24, 2.2]].forEach(function (q) { o += '<circle cx="' + q[0] + '" cy="' + q[1] + '" r="' + q[2] + '" fill="none" stroke="#fff" stroke-width="1.6" opacity=".8"/>'; });
  return o;
}

/* ---------- おまけ(よだれ・ねばねば・けむり など) ---------- */
function extraSvg(sp, B, C, stage, E, H) {
  var x = sp.extra, o = '', A = E.anim;
  if (stage === 0) return '';
  if (x === 'yodare' || sp.mouth === 'yodare') o += '<path d="M' + (H.cx + 8) + ' ' + (H.my + 2) + 'Q' + (H.cx + 9) + ' ' + (H.my + 14) + ' ' + (H.cx + 12) + ' ' + (H.my + 18) + 'A4 4 0 1 1 ' + (H.cx + 6) + ' ' + (H.my + 16) + 'Q' + (H.cx + 7) + ' ' + (H.my + 10) + ' ' + (H.cx + 6) + ' ' + (H.my + 2) + 'Z" fill="#c8f4ff" stroke="' + C.out + '" stroke-width="1.6">' + (A ? '<animateTransform attributeName="transform" type="scale" values="1 1;1 1.25;1 1" dur="2.2s" repeatCount="indefinite" additive="sum"/>' : '') + '</path>';
  if (x === 'neba') [[B.side + 10, B.bot - 30], [190 - B.side, B.bot - 44]].forEach(function (q, i) { o += '<path d="M' + (q[0] - 5) + ' ' + q[1] + 'Q' + q[0] + ' ' + (q[1] + 18) + ' ' + q[0] + ' ' + (q[1] + 20) + 'A4.5 4.5 0 1 0 ' + (q[0] + 1) + ' ' + (q[1] + 20) + 'Q' + (q[0] + 1) + ' ' + (q[1] + 10) + ' ' + (q[0] + 5) + ' ' + q[1] + 'Z" fill="' + C.c1 + '" stroke="' + C.out + '" stroke-width="2"' + (A ? '><animateTransform attributeName="transform" type="translate" values="0 0;0 6;0 0" dur="' + (2.4 + i) + 's" repeatCount="indefinite"/></path>' : '/>'); });
  if (x === 'awa') [[40, 96, 7], [160, 76, 5], [166, 150, 6], [30, 150, 4]].forEach(function (q, i) { o += '<circle cx="' + q[0] + '" cy="' + q[1] + '" r="' + q[2] + '" fill="#e8fbff" fill-opacity=".4" stroke="#8fd3ff" stroke-width="2">' + (A ? '<animate attributeName="cy" values="' + q[1] + ';' + (q[1] - 14) + ';' + q[1] + '" dur="' + (2.6 + i * 0.4) + 's" repeatCount="indefinite"/>' : '') + '</circle>'; });
  if (x === 'kemuri') [[36, 120], [164, 104], [150, 60]].forEach(function (q, i) { o += '<path d="M' + q[0] + ' ' + q[1] + 'q-8-8 0-14q8-6 2-14" stroke="' + mix(C.c2, '#c8e8b0', 0.4) + '" stroke-width="5" fill="none" stroke-linecap="round" opacity=".6">' + (A ? '<animate attributeName="opacity" values=".2;.7;.2" dur="' + (2 + i * 0.5) + 's" repeatCount="indefinite"/>' : '') + '</path>'; });
  if (x === 'denki') [[34, 84], [166, 120], [150, 48]].forEach(function (q, i) { o += '<path d="M' + q[0] + ' ' + q[1] + 'l6-10l-2 8l8-4l-8 14l2-8z" fill="#fff36a" stroke="#c8a000" stroke-width="1.4"' + (A ? '><animate attributeName="opacity" values="1;0;1;1" dur="' + (0.9 + i * 0.3) + 's" repeatCount="indefinite"/></path>' : '/>'); });
  if (x === 'hoshi') o += '<path d="' + starPath(36, 70, 8, 3.4) + '" fill="#fff36a"/><path d="' + starPath(166, 96, 6, 2.6) + '" fill="#ffffff"/><path d="' + starPath(156, 168, 5, 2.2) + '" fill="#fff36a"/>';
  if (x === 'kira') o += spark(38, 80, 7, '#ffffff') + spark(162, 70, 6, '#fff6a8') + spark(164, 150, 5, '#ffffff');
  return o;
}

/* ---------- 成体の 突然変異の 部品(系とう × 種 で かわる) ---------- */
function formVar(sp, form) { return (sp.id * 7 + FORM_IDS.indexOf(form) * 3) % 3; }
function keiCrown(kei, x, y, C) {
  var o = '', so = ' stroke="' + C.out + '" stroke-width="2.6" stroke-linejoin="round"';
  switch (kei) {
    case 'numenume': o = '<path d="M' + (x - 22) + ' ' + (y + 4) + 'L' + (x - 18) + ' ' + (y - 12) + 'L' + (x - 8) + ' ' + (y - 2) + 'L' + x + ' ' + (y - 18) + 'L' + (x + 8) + ' ' + (y - 2) + 'L' + (x + 18) + ' ' + (y - 12) + 'L' + (x + 22) + ' ' + (y + 4) + 'Q' + (x + 12) + ' ' + (y + 12) + ' ' + x + ' ' + (y + 6) + 'Q' + (x - 12) + ' ' + (y + 14) + ' ' + (x - 22) + ' ' + (y + 4) + 'Z" fill="#b8ff6a" fill-opacity=".85"' + so + '/>'; break;
    case 'medama': [-14, 0, 14].forEach(function (d) { o += '<path d="M' + (x + d * 0.6) + ' ' + (y + 4) + 'L' + (x + d) + ' ' + (y - 12 - (d ? 0 : 6)) + '" stroke="' + C.out + '" stroke-width="3"/><circle cx="' + (x + d) + '" cy="' + (y - 14 - (d ? 0 : 6)) + '" r="6" fill="#fff"' + so + '/><circle cx="' + (x + d) + '" cy="' + (y - 14 - (d ? 0 : 6)) + '" r="2.6" fill="#ff4fd8"/>'; }); break;
    case 'shokushu': o = mirror('<path d="M' + (x - 4) + ' ' + (y + 4) + 'C' + (x - 20) + ' ' + y + ' ' + (x - 26) + ' ' + (y - 16) + ' ' + (x - 16) + ' ' + (y - 20) + 'C' + (x - 8) + ' ' + (y - 22) + ' ' + (x - 8) + ' ' + (y - 12) + ' ' + (x - 14) + ' ' + (y - 12) + '" stroke="#ff8ad8" stroke-width="5" fill="none" stroke-linecap="round"/>').replace('translate(200 0)', 'translate(' + 2 * x + ' 0)') + '<circle cx="' + x + '" cy="' + (y - 4) + '" r="5" fill="#fff36a"' + so + '/>'; break;
    case 'kinoko': [[-16, 0, 7], [0, -6, 9], [16, 0, 7]].forEach(function (q) { o += '<path d="M' + (x + q[0] - q[2]) + ' ' + (y + q[1]) + 'Q' + (x + q[0]) + ' ' + (y + q[1] - q[2] * 2) + ' ' + (x + q[0] + q[2]) + ' ' + (y + q[1]) + 'Z" fill="#ff5a8a"' + so + '/><circle cx="' + (x + q[0]) + '" cy="' + (y + q[1] - q[2] * 0.8) + '" r="1.8" fill="#fff"/>'; }); break;
    case 'mecha': o = '<g transform="translate(' + x + ' ' + (y - 8) + ')"><circle r="10" fill="#ffd23a"' + so + '/><circle r="4" fill="#fff"/>' + [0, 60, 120, 180, 240, 300].map(function (a) { return '<rect x="-3" y="-15" width="6" height="6" fill="#ffd23a" stroke="' + C.out + '" stroke-width="1.6" transform="rotate(' + a + ')"/>'; }).join('') + '</g>'; break;
    case 'gas': o = '<ellipse cx="' + x + '" cy="' + (y - 8) + '" rx="24" ry="7" fill="none" stroke="#fff" stroke-width="6" opacity=".8"/><ellipse cx="' + x + '" cy="' + (y - 8) + '" rx="24" ry="7" fill="none" stroke="#9affd8" stroke-width="2"/>'; break;
    case 'kessho': o = '<path d="M' + (x - 20) + ' ' + (y + 2) + 'L' + (x - 14) + ' ' + (y - 12) + 'L' + (x - 6) + ' ' + y + 'L' + x + ' ' + (y - 20) + 'L' + (x + 6) + ' ' + y + 'L' + (x + 14) + ' ' + (y - 12) + 'L' + (x + 20) + ' ' + (y + 2) + 'Z" fill="#c8f6ff"' + so + '/><path d="M' + x + ' ' + (y - 20) + 'V' + y + '" stroke="#fff" stroke-width="1.6"/>'; break;
    case 'mushi': o = mirror('<path d="M' + (x - 4) + ' ' + (y + 2) + 'Q' + (x - 12) + ' ' + (y - 14) + ' ' + (x - 22) + ' ' + (y - 18) + '" stroke="' + C.out + '" stroke-width="2.6" fill="none"/><circle cx="' + (x - 22) + '" cy="' + (y - 18) + '" r="5" fill="#fff36a"' + so + '/>').replace('translate(200 0)', 'translate(' + 2 * x + ' 0)'); break;
    default: o = '<path d="M' + (x - 14) + ' ' + (y + 2) + 'L' + (x - 10) + ' ' + (y - 10) + 'L' + x + ' ' + (y - 2) + 'L' + (x + 10) + ' ' + (y - 10) + 'L' + (x + 14) + ' ' + (y + 2) + 'Z" fill="#ffe066"' + so + '/>';
  }
  return o;
}
function formBack(sp, B, C, form, E) {
  var o = '', v = formVar(sp, form), H = headsOf(B)[0];
  if (form === 'hero') {   // 背中の トゲ(数は 種で かわる)
    var n = 5 + sp.id % 3;
    for (var i = 0; i < n; i++) { var a = -Math.PI * 0.92 + i * Math.PI * 0.84 / (n - 1), cx = 100 + Math.cos(a) * (100 - B.side + 6), cy = (B.fy + 18) + Math.sin(a) * (B.fy + 18 - B.top + 6), ox = Math.cos(a) * 22, oy = Math.sin(a) * 22;
      o += '<path d="M' + f1(cx - oy * 0.4) + ' ' + f1(cy + ox * 0.4) + 'L' + f1(cx + ox) + ' ' + f1(cy + oy) + 'L' + f1(cx + oy * 0.4) + ' ' + f1(cy - ox * 0.4) + 'Z" fill="' + C.hero + '" stroke="' + C.out + '" stroke-width="3.2" stroke-linejoin="round"/>'; }
    if (v === 1) o += mirror('<path d="M' + (B.side + 6) + ' ' + (B.fy + 30) + 'L' + (B.side - 22) + ' ' + (B.fy + 18) + 'L' + (B.side - 10) + ' ' + (B.fy + 38) + 'L' + (B.side - 26) + ' ' + (B.fy + 46) + 'L' + (B.side + 8) + ' ' + (B.fy + 50) + 'Z" fill="' + C.hero + '" stroke="' + C.out + '" stroke-width="3" stroke-linejoin="round"/>');
  }
  if (form === 'hime') {
    o += '<ellipse cx="' + H.cx + '" cy="' + (H.top - 20) + '" rx="26" ry="7" fill="none" stroke="' + C.glow + '" stroke-width="8" opacity=".35"/><ellipse cx="' + H.cx + '" cy="' + (H.top - 20) + '" rx="26" ry="7" fill="none" stroke="#fffbd0" stroke-width="2.6"/>';
    if (v === 1) o += mirror('<path d="M' + (B.side + 8) + ' ' + (B.fy + 20) + 'Q' + (B.side - 34) + ' ' + (B.fy - 10) + ' ' + (B.side - 30) + ' ' + (B.fy + 40) + 'Q' + (B.side - 14) + ' ' + (B.fy + 36) + ' ' + (B.side + 8) + ' ' + (B.fy + 44) + 'Z" fill="' + C.glow + '" fill-opacity=".55" stroke="' + C.out + '" stroke-width="2.6"/>');
  }
  return o;
}
function formFront(sp, B, C, form, E) {
  var o = '', v = formVar(sp, form), H = headsOf(B)[0], by = Math.min(B.bot - 30, B.fy + 50);
  if (form === 'puni') {   // ぶよぶよ: ふくらんだ おなかの窓に 好物が 見える
    o += '<ellipse cx="100" cy="' + by + '" rx="' + (B.ew + 16) + '" ry="22" fill="' + C.belly + '" fill-opacity=".8" stroke="' + C.out + '" stroke-width="2.6"/>';
    o += '<g transform="translate(100 ' + by + ') scale(.5) translate(-30 -30)" opacity=".85">' + foodInner(likeOf(sp)) + '</g>';
    o += '<path d="M' + (H.cx - 16) + ' ' + (H.my + 14) + 'Q' + H.cx + ' ' + (H.my + 22) + ' ' + (H.cx + 16) + ' ' + (H.my + 14) + '" stroke="' + C.out + '" stroke-width="2.4" fill="none" opacity=".5"/>';
    if (v === 0) o += '<path d="M' + (H.cx - 10) + ' ' + (H.my + 4) + 'q-2 14 2 20a4 4 0 1 1-7 0q2-8 1-20Z" fill="#c8f4ff" stroke="' + C.out + '" stroke-width="1.6"/>';
    if (v === 1) o += mirror('<circle cx="' + (B.side + 4) + '" cy="' + (B.bot - 26) + '" r="14" fill="' + C.c1 + '" stroke="' + C.out + '" stroke-width="3.4"/><path d="M' + (B.side - 4) + ' ' + (B.bot - 30) + 'q6-4 12 0" stroke="' + C.out + '" stroke-width="2" fill="none" opacity=".5"/>');
    if (v === 2) [[-20, -18, 6], [0, -30, 8], [18, -20, 5]].forEach(function (q) { o += '<circle cx="' + (H.cx + q[0]) + '" cy="' + (H.top + q[1]) + '" r="' + q[2] + '" fill="' + C.c2l + '" fill-opacity=".55" stroke="' + C.out + '" stroke-width="2"/><circle cx="' + (H.cx + q[0] - 2) + '" cy="' + (H.top + q[1] - 2) + '" r="1.6" fill="#fff"/>'; });
  }
  if (form === 'hero') {   // トゲトゲ: 胸に 光る 系とうの しるし
    o += '<circle cx="100" cy="' + by + '" r="13" fill="' + C.hero + '" opacity=".35"/><circle cx="100" cy="' + by + '" r="9" fill="#1a1030" stroke="' + C.out + '" stroke-width="2.6"/>' + keiMark(sp.kei === 'kisetsu' ? '' : sp.kei, 100, by, 0.7, C.hero);
    if (v === 2) [[34, 100], [166, 110], [52, 60], [150, 52]].forEach(function (q, i) { o += '<path d="M' + q[0] + ' ' + q[1] + 'l7-11l-2 8l9-4l-9 15l2-8z" fill="' + C.hero + '" stroke="' + C.out + '" stroke-width="1.6"' + (E.anim ? '><animate attributeName="opacity" values="1;.2;1" dur="' + (0.7 + i * 0.2) + 's" repeatCount="indefinite"/></path>' : '/>'); });
    if (v === 0) o += '<path d="M' + (H.cx - 30) + ' ' + (H.fy - 20) + 'l8 6M' + (H.cx + 30) + ' ' + (H.fy - 20) + 'l-8 6" stroke="' + C.hero + '" stroke-width="4" stroke-linecap="round"/>';
  }
  if (form === 'hime') {   // ピカピカ: 体が 光る・系とうの かんむり
    [[62, by - 6, 4], [138, by - 12, 5], [80, by + 16, 3.4], [124, by + 14, 3.6], [100, H.fy + 26, 3]].forEach(function (q, k) { o += '<circle cx="' + q[0] + '" cy="' + q[1] + '" r="' + q[2] * 2.4 + '" fill="' + C.glow + '" opacity=".35">' + (E.anim ? '<animate attributeName="opacity" values=".15;.6;.15" dur="' + (1.4 + k * 0.3) + 's" repeatCount="indefinite"/>' : '') + '</circle><circle cx="' + q[0] + '" cy="' + q[1] + '" r="' + q[2] + '" fill="#fffbe0"/>'; });
    o += keiCrown(sp.kei, H.cx, H.top + 2, C);
    if (v === 0) [[30, 90], [170, 120], [40, 160]].forEach(function (q, i) { o += '<circle cx="' + q[0] + '" cy="' + q[1] + '" r="6" fill="' + C.glow + '" stroke="#fff" stroke-width="2">' + (E.anim ? '<animate attributeName="cy" values="' + q[1] + ';' + (q[1] - 8) + ';' + q[1] + '" dur="' + (2 + i * 0.5) + 's" repeatCount="indefinite"/>' : '') + '</circle>'; });
    if (v === 2) { var nk = ''; for (var i = -3; i <= 3; i++) nk += '<circle cx="' + (H.cx + i * 8) + '" cy="' + (H.my + 16 - Math.abs(i) * 1.6) + '" r="3.4" fill="' + C.glow + '" stroke="#fff" stroke-width="1.2"/>'; o += nk; }
  }
  return o;
}

/* ---------- ★4 ★5 の 背景 ---------- */
function rarityBack(sp, stage, uid) {
  if (sp.r < 4 || stage === 0 || sp.limited) return '';
  if (sp.r === 4) return '<circle cx="100" cy="112" r="88" fill="url(#' + uid + 'a)"/><circle cx="100" cy="112" r="80" fill="none" stroke="' + sp.c2 + '" stroke-width="2" stroke-dasharray="4 8" opacity=".6"/>';
  var o = '<circle cx="100" cy="108" r="92" fill="url(#' + uid + 's)"/>';
  [[40, 50, 1.6], [160, 40, 2], [176, 110, 1.4], [28, 120, 2], [60, 30, 1.2], [140, 20, 1.4], [170, 160, 1.6], [24, 168, 1.2], [110, 22, 1.8]].forEach(function (q) { o += '<circle cx="' + q[0] + '" cy="' + q[1] + '" r="' + q[2] + '" fill="#fff"/>'; });
  o += '<circle cx="158" cy="56" r="12" fill="#ff9a5a"/><ellipse cx="158" cy="56" rx="22" ry="5" fill="none" stroke="#ffe08a" stroke-width="2.4" transform="rotate(-20 158 56)"/>';
  o += '<path d="M30 80Q70 60 100 90T170 80" stroke="' + sp.c2 + '" stroke-width="10" fill="none" opacity=".25"/>';
  return o;
}

/* ---------- 色の まとめ ---------- */
function palette(sp, form, shiny, sil) {
  var c1 = sp.c1, c2 = sp.c2;
  if (form === 'puni') c1 = mix(c1, '#ffd0a0', 0.12);
  if (form === 'hime') { c1 = mix(c1, '#ffffff', 0.15); c2 = mix(c2, '#fff6a0', 0.25); }
  if (shiny) { c1 = shinyColor(c1, '#ffe680'); c2 = shinyColor(c2, '#ff9ae0'); }
  var dark = luma(c1) < 80;
  var C = { c1: c1, c2: c2, out: dark ? mix(c1, '#000000', 0.55) : mix(c1, '#1a0a2a', 0.66), light: mix(c1, '#ffffff', 0.45), dark: mix(c1, '#1a0a2a', 0.38),
    c2l: mix(c2, '#ffffff', 0.35), glow: luma(c2) < 60 ? mix(c2, '#ffffff', 0.5) : c2, belly: mix(c1, '#ffffff', 0.5), horn: mix(c2, '#fff6d8', 0.4),
    hero: ['#ff3a6a', '#ffb02e', '#3ad8ff', '#7aff5a', '#c85aff', '#ff5ad8'][(sp.id + 2) % 6] };
  if (sil) { var S = '#3a3156'; for (var k in C) C[k] = S; C.out = '#241d3a'; }
  return C;
}
function silFix(s) { return s.replace(/fill="(?!none)[^"]*"/g, 'fill="#3a3156"').replace(/stroke="(?!none)[^"]*"/g, 'stroke="#241d3a"').replace(/<animate[^>]*\/>/g, ''); }

/* ---------- 本体 ---------- */
function fuwaSVG(sp, opt) {
  opt = opt || {};
  var stage = opt.stage == null ? 2 : opt.stage, uid = 'a' + (++ART_UID), sil = !!opt.sil;
  var form = stage === 2 ? (opt.form || '') : '';
  var B = stage === 0 ? LARVA : (BODY[sp.body] || BODY.buyo);
  var C = palette(sp, form, opt.shiny, sil);
  var E = { anim: !!opt.anim && !sil, expr: opt.expr || 'normal', seed: sp.id % 7, pupil: sp.id % 4, out: C.out, lid: C.c1, food: opt.food,
    scl: sp.id % 5 === 0 ? '#fff6c0' : sp.id % 6 === 1 ? '#e8ffd8' : '#ffffff', iris: luma(sp.c2) > 225 ? mix(sp.c1, '#2a1638', 0.3) : sp.c2 };
  if (E.expr === 'sick') E.scl = '#e8ffc8';
  var trans = !sil && stage > 0 && (sp.pat === 'suke' || B.soft || B.jelly);
  var sc = stage === 0 ? 1 : stage === 1 ? 0.86 : 1, sx = sc, sy = sc;
  if (form === 'puni') { sx *= 1.12; sy *= 0.95; }
  if (form === 'hero') { sx *= 0.97; sy *= 1.04; }
  var lift = stage > 0 && (sp.bot === 'uki' || B.float) ? 14 : 0;
  var H = headsOf(B);
  var o = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><defs>' +
    '<radialGradient id="' + uid + 'g" cx=".36" cy=".28" r=".85"><stop offset="0" stop-color="' + mix(C.c1, '#ffffff', 0.5) + '"/><stop offset=".55" stop-color="' + C.c1 + '"/><stop offset="1" stop-color="' + mix(C.c1, '#1a0a2a', 0.25) + '"/></radialGradient>' +
    '<radialGradient id="' + uid + 'a"><stop offset=".3" stop-color="' + sp.c2 + '" stop-opacity=".45"/><stop offset="1" stop-color="' + sp.c2 + '" stop-opacity="0"/></radialGradient>' +
    '<radialGradient id="' + uid + 's"><stop offset="0" stop-color="#4a2a9a"/><stop offset=".7" stop-color="#1a1040"/><stop offset="1" stop-color="#1a1040" stop-opacity="0"/></radialGradient>' +
    '<clipPath id="' + uid + 'c">' + B.s.map(function (q) { return q[0]; }).join('') + '</clipPath></defs>';
  if (!sil) o += rarityBack(sp, stage, uid);
  o += '<ellipse cx="100" cy="188" rx="' + f1((lift ? 34 : 54) * sx) + '" ry="' + (lift ? 5 : 8) + '" fill="#1a0a2a" opacity=".18"/>';
  if (lift && !sil) o += '<ellipse cx="100" cy="186" rx="30" ry="5" fill="none" stroke="' + C.glow + '" stroke-width="3" opacity=".5"/>';
  o += '<g transform="translate(100 182) scale(' + f1(sx * 1000) / 1000 + ' ' + f1(sy * 1000) / 1000 + ') translate(-100 ' + (-182 - lift) + ')"><g>';
  if (lift && E.anim) o += '<animateTransform attributeName="transform" type="translate" values="0 0;0 -6;0 0" dur="2.6s" repeatCount="indefinite"/>';
  var back = '', body = '', front = '';
  if (stage === 2) back += formBack(sp, B, C, form, E);
  back += botBack(sp, B, C, stage, E);
  H.forEach(function (h) { back += topSvg(sp, h, C, stage, E); });
  var rnd = B.round || 0;
  body += '<g fill="' + C.out + '" stroke="' + C.out + '" stroke-width="' + ((B.soft ? 7 : 9) + rnd) + '" stroke-linejoin="round">' + B.s.map(function (q) { return q[0]; }).join('') + '</g>';
  B.s.forEach(function (q) { body += '<g fill="' + (q[1] === 'st' ? C.c2l : 'url(#' + uid + 'g)') + '"' + (trans ? ' fill-opacity=".78"' : '') + (rnd ? ' stroke="' + C.c1 + '" stroke-width="' + rnd + '" stroke-linejoin="round"' : '') + '>' + q[0] + '</g>'; });
  if (!sil) {
    body += '<g clip-path="url(#' + uid + 'c)">' + patSvg(sp, B, C, stage, E, uid) + (trans && (sp.pat === 'suke' || B.jelly) ? insideSvg(sp, B, C, E) : '') + '</g>';
    var hx = H[0].cx - H[0].ew - 14, hy = B.top + 22;   // ぬめっと 光る
    body += '<ellipse cx="' + hx + '" cy="' + hy + '" rx="12" ry="7" transform="rotate(-30 ' + hx + ' ' + hy + ')" fill="#fff" opacity=".75"/><circle cx="' + (hx + 13) + '" cy="' + (hy - 6) + '" r="3" fill="#fff" opacity=".75"/><circle cx="' + (200 - hx) + '" cy="' + (B.bot - 26) + '" r="3.6" fill="#fff" opacity=".45"/>';
    if (stage === 0) body += keiMark(sp.kei, H[0].cx, B.top + 12, 0.8, mix(C.c2, '#ffffff', 0.2));
  }
  front += botFront(sp, B, C, stage);
  if (!sil) {
    H.forEach(function (h, hi) {
      var E2 = E; if (hi) { E2 = {}; for (var k in E) E2[k] = E[k]; E2.seed = (E.seed + 3) % 7; }
      front += eyesSvg(sp, h, C, E2, stage, B) + mouthSvg(sp.mouth, h, C, E.expr, stage, uid);
      if (E.expr === 'sad') front += '<path d="M' + (h.cx - h.ew - 4) + ' ' + (h.fy + 12) + 'q-4 8 0 11a3.6 3.6 0 0 0 4-5z" fill="#8fd3ff"/>';
      if (E.expr === 'hungry') front += '<path d="M' + (h.cx + 6) + ' ' + (h.my + 4) + 'q-1 10 2 14a3.6 3.6 0 1 1-6 0q2-6 1-14z" fill="#c8f4ff" stroke="' + C.out + '" stroke-width="1.4"/>';
      if (E.expr === 'sick') front += '<ellipse cx="' + h.cx + '" cy="' + (h.fy + 6) + '" rx="' + (h.ew + 16) + '" ry="16" fill="#7ae84a" opacity=".25"/><path d="M' + (h.cx + h.ew + 12) + ' ' + (h.fy - 14) + 'q5 8 0 12q-5-4 0-12z" fill="#8fd3ff"/>';
    });
    if (E.expr === 'sleep') front += '<text x="146" y="' + (B.top + 4) + '" font-size="18" font-weight="900" fill="#8f7fd6" font-family="sans-serif">Z</text><text x="162" y="' + (B.top - 12) + '" font-size="12" font-weight="900" fill="#8f7fd6" font-family="sans-serif">z</text>';
    front += extraSvg(sp, B, C, stage, E, H[0]);
  }
  if (stage === 2) {
    front += formFront(sp, B, C, form, E);
    if (!sil) {
      if (opt.pers === 'genki') front += '<path d="M150 ' + (B.top - 2) + 'l8-12l-2 9l9-4l-10 16l2-9z" fill="#ffd43b" stroke="#c88a00" stroke-width="1.4"/>';
      if (opt.pers === 'amaenbo') front += '<path d="' + heartPath(152, B.top + 2, 1.5) + '" fill="#ff7fa6" stroke="#e0507e" stroke-width="1.4"/>';
      if (opt.pers === 'kireizuki') front += '<circle cx="152" cy="' + (B.top + 6) + '" r="7" fill="#d6f3ff" stroke="#8fd3ff" stroke-width="2"/><circle cx="150" cy="' + (B.top + 4) + '" r="2" fill="#fff"/>';
      if (opt.pers === 'kuishinbo') front += '<g transform="translate(140 ' + (B.top - 14) + ') scale(.36)">' + foodInner('kutsushita') + '</g>';
      if (opt.pers === 'nonbiri' && E.expr !== 'sleep') front += '<text x="148" y="' + (B.top + 6) + '" font-size="13" font-weight="900" fill="#8f7fd6" font-family="sans-serif">z</text>';
      if (opt.shiny) front += spark(40, B.top + 8, 8, '#fff6a8') + spark(162, B.fy + 18, 6, '#fff6a8') + spark(48, 172, 5, '#fff') + spark(152, 60, 5, '#fff');
    }
  }
  var inner = back + body + front;
  if (sil) inner = silFix(inner);
  return o + inner + '</g></g></svg>';
}

/* ---------- たまご(隕石の 中から 出てきた ぬめっと たまご) ---------- */
function eggSVG(sp, crack, sil) {
  var uid = 'e' + (++ART_UID), k = keiById(sp ? sp.kei : 'numenume');
  var c1 = sp ? mix(sp.c1, '#ffffff', 0.15) : '#c8f07a', c2 = sp ? sp.c2 : k.col;
  if (sil) { c1 = '#3a3156'; c2 = '#3a3156'; }
  var out = mix(c1, '#1a0a2a', 0.62);
  var d = 'M100 32C140 32 162 96 162 128C162 162 136 182 100 182S38 162 38 128C38 96 60 32 100 32Z';
  var o = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><defs><radialGradient id="' + uid + 'g" cx=".38" cy=".3" r=".8"><stop offset="0" stop-color="' + mix(c1, '#ffffff', 0.6) + '"/><stop offset=".6" stop-color="' + c1 + '"/><stop offset="1" stop-color="' + mix(c1, '#1a0a2a', 0.3) + '"/></radialGradient>' +
    '<clipPath id="' + uid + 'c"><path d="' + d + '"/></clipPath></defs>';
  o += '<ellipse cx="100" cy="188" rx="50" ry="7" fill="#1a0a2a" opacity=".18"/>';
  o += '<path d="' + d + '" fill="' + out + '" stroke="' + out + '" stroke-width="9" stroke-linejoin="round"/><path d="' + d + '" fill="url(#' + uid + 'g)"/>';
  if (!sil) {
    o += '<g clip-path="url(#' + uid + 'c)">' +
      '<ellipse cx="100" cy="124" rx="34" ry="38" fill="' + mix(c1, '#1a0a2a', 0.35) + '" opacity=".35"/>' +       // 中の かげ
      '<circle cx="88" cy="114" r="5" fill="' + c2 + '" opacity=".9"/><circle cx="112" cy="114" r="5" fill="' + c2 + '" opacity=".9"/>' +   // 中から 見ている 目
      '<path d="M50 70Q70 90 62 120M150 80Q134 104 146 140M80 164Q100 150 122 166" stroke="' + c2 + '" stroke-width="3" fill="none" opacity=".55"/>' +
      [[66, 60, 9], [134, 56, 6], [140, 150, 8], [58, 150, 6], [118, 92, 4]].map(function (q) { return '<circle cx="' + q[0] + '" cy="' + q[1] + '" r="' + q[2] + '" fill="' + mix(c2, '#1a0a2a', 0.2) + '" opacity=".55"/>'; }).join('') + '</g>';
    o += '<ellipse cx="74" cy="64" rx="12" ry="7" transform="rotate(-30 74 64)" fill="#fff" opacity=".8"/><circle cx="88" cy="54" r="3" fill="#fff" opacity=".8"/>';
    o += '<path d="M132 168Q134 182 138 186A5 5 0 1 1 130 184Q130 176 126 170Z" fill="' + c1 + '" stroke="' + out + '" stroke-width="2.4"/>';   // ぬめっと たれる
  }
  var cl = ' fill="none" stroke="' + out + '" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"';
  if (crack >= 1) o += '<path d="M66 92L80 102L72 112L88 118"' + cl + '/>';
  if (crack >= 2) o += '<path d="M134 96L122 106L132 114L116 124"' + cl + '/>';
  if (crack >= 3) o += '<path d="M88 118L100 108L108 120L116 124"' + cl + '/><circle cx="100" cy="114" r="4" fill="' + c2 + '"/>';
  return o + '</svg>';
}

/* <img> で つかう 絵のアドレス(図鑑など たくさん ならべる ところ用・軽い) */
var ART_CACHE = {};
function fuwaURL(sp, opt) {
  opt = opt || {};
  var key = sp.id + '|' + (opt.stage == null ? 2 : opt.stage) + '|' + (opt.expr || '') + '|' + (opt.shiny ? 1 : 0) + '|' + (opt.pers || '') + '|' + (opt.form || '') + '|' + (opt.sil ? 1 : 0) + '|' + (opt.food || '');
  if (!ART_CACHE[key]) ART_CACHE[key] = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(fuwaSVG(sp, opt));
  return ART_CACHE[key];
}
function eggURL(sp, crack, sil) {
  var key = 'egg|' + (sp ? sp.id : 0) + '|' + (crack || 0) + '|' + (sil ? 1 : 0);
  if (!ART_CACHE[key]) ART_CACHE[key] = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(eggSVG(sp, crack || 0, sil));
  return ART_CACHE[key];
}

/* ---------- エサの 絵(地球の 変な物) ---------- */
var FO = ' stroke="#3a2450" stroke-width="2.6" stroke-linejoin="round"';
function foodInner(id) {
  switch (id) {
    case 'kutsushita': return '<path d="M20 6H38V32L50 40Q56 46 50 52Q44 58 36 52L22 42Q18 38 20 32Z" fill="#fff"' + FO + '/><path d="M20 12H38M20 18H38" stroke="#ff5a8a" stroke-width="3.4"/><path d="M40 46Q46 50 48 46" stroke="#c8c8d8" stroke-width="2.4" fill="none"/>';
    case 'denchi': return '<rect x="16" y="12" width="28" height="42" rx="5" fill="#3a3a4a"' + FO + '/><rect x="16" y="12" width="28" height="16" rx="5" fill="#ffc83a"/><rect x="24" y="6" width="12" height="7" rx="2" fill="#c8c8d8"' + FO + '/><path d="M26 38h8M30 34v8" stroke="#fff" stroke-width="2.6"/>';
    case 'keshigomu': return '<g transform="rotate(-18 30 30)"><rect x="10" y="20" width="40" height="22" rx="4" fill="#fff"' + FO + '/><rect x="24" y="19" width="22" height="24" fill="#4a8aff"' + FO + '/><path d="M28 28h14M28 34h10" stroke="#fff" stroke-width="2"/></g>';
    case 'natto': return '<rect x="8" y="22" width="44" height="28" rx="3" fill="#fff6e0"' + FO + '/><ellipse cx="30" cy="30" rx="18" ry="6" fill="#b87a2a"/>' + [[20, 28], [28, 32], [36, 28], [42, 32], [24, 34]].map(function (q) { return '<ellipse cx="' + q[0] + '" cy="' + q[1] + '" rx="4" ry="3" fill="#d89a4a" stroke="#8a5a1a" stroke-width="1.2"/>'; }).join('') + '<path d="M26 26Q30 8 40 10M34 28Q40 14 48 18" stroke="#fff" stroke-width="1.6" fill="none"/>';
    case 'shukudai': return '<g transform="rotate(8 30 30)"><rect x="12" y="6" width="36" height="48" rx="2" fill="#fff"' + FO + '/><path d="M18 18h24M18 26h24M18 34h18" stroke="#9ab0d0" stroke-width="2"/><text x="30" y="50" font-size="13" font-weight="900" fill="#ff3a4a" text-anchor="middle" font-family="sans-serif">100</text></g>';
    case 'wagomu': return '<ellipse cx="30" cy="32" rx="20" ry="14" fill="none" stroke="#3a2450" stroke-width="8"/><ellipse cx="30" cy="32" rx="20" ry="14" fill="none" stroke="#ffb03a" stroke-width="4.4"/>';
    case 'biidama': return '<circle cx="30" cy="30" r="20" fill="#bff0ff" fill-opacity=".85"' + FO + '/><path d="M18 34Q26 20 30 30T42 26" stroke="#ff5ab8" stroke-width="4" fill="none"/><circle cx="23" cy="22" r="4" fill="#fff"/>';
    case 'hamigaki': return '<g transform="rotate(-25 30 30)"><path d="M8 22H44L50 26V34L44 38H8Q4 30 8 22Z" fill="#fff"' + FO + '/><rect x="48" y="26" width="8" height="8" rx="2" fill="#4a8aff"' + FO + '/><path d="M12 30h26" stroke="#3ad8ff" stroke-width="4"/><path d="M12 30h26" stroke="#ff5a8a" stroke-width="1.6"/></g>';
    case 'rimokon': return '<g transform="rotate(15 30 30)"><rect x="18" y="4" width="24" height="52" rx="7" fill="#4a4a5a"' + FO + '/><circle cx="30" cy="14" r="4" fill="#ff4a5a"/>' + [0, 1, 2].map(function (r) { return '<circle cx="24" cy="' + (26 + r * 9) + '" r="2.6" fill="#c8c8d8"/><circle cx="36" cy="' + (26 + r * 9) + '" r="2.6" fill="#c8c8d8"/>'; }).join('') + '</g>';
    case 'nagare': return '<path d="M8 50L26 30" stroke="#fff" stroke-width="3"/><path d="M4 46Q14 34 24 32" stroke="#9affe8" stroke-width="4" fill="none" opacity=".6"/><path d="' + starPath(36, 24, 18, 8) + '" fill="#fff36a"' + FO + '/><circle cx="32" cy="22" r="2" fill="#3a2450"/><circle cx="40" cy="22" r="2" fill="#3a2450"/>';
  }
  return '<circle cx="30" cy="30" r="18" fill="#ccc"' + FO + '/>';
}
function foodSVG(id) { return svgWrap('0 0 60 60', foodInner(id)); }

/* ---------- おへやの 絵(家具・まど・たな・季節) ---------- */
function svgWrap(vb, inner) { return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + vb + '">' + inner + '</svg>'; }
var OUTL = ' stroke="#3a2450" stroke-width="2.6" stroke-linejoin="round"';
function miniEye(x, y, r, iris) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="#fff"' + OUTL + '/><circle cx="' + (x + r * 0.15) + '" cy="' + (y + r * 0.1) + '" r="' + (r * 0.5) + '" fill="' + (iris || '#ff4fd8') + '"/><circle cx="' + (x + r * 0.15) + '" cy="' + (y + r * 0.1) + '" r="' + (r * 0.22) + '" fill="#2a1638"/>'; }
function itemSVG(id) {
  switch (id) {
    case 'i_plant': return svgWrap('0 0 100 100', '<path d="M50 64Q40 44 30 34M50 64Q50 36 52 22M50 64Q62 44 72 36" stroke="#3a8a3a" stroke-width="4" fill="none"/>' +
      '<g transform="translate(28 30) rotate(-30)"><path d="M-12 0Q0-14 12 0Q0 14-12 0Z" fill="#9ae84a"' + OUTL + '/><path d="M-10 0H10" stroke="#ff4a6a" stroke-width="2"/><path d="M-8-4l-2-4M-2-6v-4M4-6l2-4" stroke="#3a2450" stroke-width="1.6"/></g>' +
      '<g transform="translate(52 18)"><path d="M-12 0Q0-14 12 0Q0 14-12 0Z" fill="#9ae84a"' + OUTL + '/><path d="M-10 0H10" stroke="#ff4a6a" stroke-width="2"/></g><g transform="translate(74 32) rotate(30)"><path d="M-10 0Q0-12 10 0Q0 12-10 0Z" fill="#c8ff6a"' + OUTL + '/></g>' +
      '<path d="M30 62H70L64 94H36Z" fill="#8a5aff"' + OUTL + '/><rect x="27" y="58" width="46" height="9" rx="3" fill="#a87aff"' + OUTL + '/>');
    case 'i_bear': return svgWrap('0 0 100 100', [-30, -14, 2, 18, 32].map(function (d, i) { return '<path d="M' + (50 + d * 0.5) + ' 60Q' + (50 + d) + ' 84 ' + (50 + d * 1.3) + ' 90Q' + (50 + d * 1.5 + (d < 0 ? -8 : 8)) + ' 92 ' + (50 + d * 1.4 + (d < 0 ? -6 : 6)) + ' 84" stroke="#3a2450" stroke-width="11" fill="none" stroke-linecap="round"/><path d="M' + (50 + d * 0.5) + ' 60Q' + (50 + d) + ' 84 ' + (50 + d * 1.3) + ' 90Q' + (50 + d * 1.5 + (d < 0 ? -8 : 8)) + ' 92 ' + (50 + d * 1.4 + (d < 0 ? -6 : 6)) + ' 84" stroke="#ff8ab8" stroke-width="6" fill="none" stroke-linecap="round"/>'; }).join('') +
      '<path d="M50 14C74 14 84 32 84 50C84 64 72 70 50 70C28 70 16 64 16 50C16 32 26 14 50 14Z" fill="#ff8ab8"' + OUTL + '/>' + miniEye(40, 42, 7, '#5ad8ff') + miniEye(60, 42, 7, '#5ad8ff') + '<path d="M44 56q6 4 12 0" stroke="#3a2450" stroke-width="2.4" fill="none"/>');
    case 'i_lamp': return svgWrap('0 0 100 100', '<ellipse cx="50" cy="46" rx="34" ry="34" fill="#9aff6a" opacity=".25"/><path d="M38 14Q50 8 62 14L66 70H34Z" fill="#c8ffe0" fill-opacity=".7"' + OUTL + '/>' +
      '<ellipse cx="50" cy="30" rx="7" ry="9" fill="#5aff8a"/><ellipse cx="46" cy="52" rx="8" ry="10" fill="#5aff8a"/><circle cx="56" cy="62" r="4" fill="#5aff8a"/><path d="M30 70H70L64 92H36Z" fill="#6a6a8a"' + OUTL + '/>');
    case 'i_cactus': return svgWrap('0 0 100 100', '<path d="M42 64V28Q42 18 50 18Q58 18 58 28V64Z" fill="#7a5aff"' + OUTL + '/><path d="M42 46H32Q26 46 26 40V32Q26 28 30 28Q34 28 34 32V38H42" fill="#7a5aff"' + OUTL + '/><path d="M58 40H66V30Q66 26 70 26Q74 26 74 30V38Q74 46 66 46H58" fill="#7a5aff"' + OUTL + '/>' +
      miniEye(50, 30, 5.4, '#9aff6a') + miniEye(30, 30, 3.4, '#9aff6a') + miniEye(70, 28, 3.4, '#9aff6a') + '<path d="M32 64H68L62 94H38Z" fill="#c87a4a"' + OUTL + '/><rect x="29" y="60" width="42" height="8" rx="3" fill="#e09a6a"' + OUTL + '/>');
    case 'i_books': return svgWrap('0 0 100 100', '<path d="M10 40L50 24L90 40V92H10Z" fill="#d8a86a"' + OUTL + '/><path d="M10 40L50 54L90 40M50 54V92" stroke="#3a2450" stroke-width="2.4" fill="none"/><path d="M58 64H82V86H58Z" fill="#2a1638"' + OUTL + '/>' + miniEye(66, 74, 3.6, '#9aff6a') + miniEye(75, 74, 3.6, '#9aff6a') +
      '<path d="M30 34L28 14M28 14l-4 4" stroke="#3a2450" stroke-width="2.4" fill="none"/><text x="30" y="80" font-size="10" font-weight="900" fill="#8a4a2a" text-anchor="middle" font-family="sans-serif">きけん</text>');
    case 'i_gift': return svgWrap('0 0 100 100', '<rect x="14" y="36" width="72" height="56" rx="4" fill="#c88a4a"' + OUTL + '/><path d="M14 54H86M14 74H86M32 36V92M68 36V92" stroke="#8a5a2a" stroke-width="2.6"/><rect x="26" y="48" width="48" height="14" fill="#fff6d8"' + OUTL + '/><text x="50" y="59" font-size="9" font-weight="900" fill="#ff3a4a" text-anchor="middle" font-family="sans-serif">あけるな</text>' +
      '<path d="M40 36Q36 22 44 20Q50 28 46 36M58 36Q62 24 70 24" stroke="#5ad85a" stroke-width="6" fill="none" stroke-linecap="round"/>' + miniEye(30, 90, 0.1));
    case 'i_fish': return svgWrap('0 0 100 100', '<rect x="22" y="84" width="56" height="10" rx="3" fill="#6a6a8a"' + OUTL + '/><rect x="20" y="22" width="60" height="64" rx="8" fill="#c8fff0" fill-opacity=".7"' + OUTL + '/><rect x="22" y="36" width="56" height="48" rx="6" fill="#5affc8" opacity=".45"/>' +
      '<path d="M50 72C64 72 66 54 56 50C66 44 58 34 50 40C42 34 34 44 44 50C34 54 36 72 50 72Z" fill="#ff8ad8"' + OUTL + '/>' + miniEye(46, 52, 3.4, '#5a2aa8') + miniEye(54, 52, 3.4, '#5a2aa8') + miniEye(50, 44, 2.8, '#5a2aa8') +
      '<circle cx="34" cy="44" r="3" fill="#fff"/><circle cx="66" cy="62" r="2.4" fill="#fff"/><rect x="40" y="16" width="20" height="8" rx="2" fill="#fff6d8"' + OUTL + '/>');
    case 'i_radio': return svgWrap('0 0 100 100', '<path d="M50 40L50 18" stroke="#3a2450" stroke-width="3"/><path d="M38 12Q50 2 62 12M32 6Q50 -8 68 6" stroke="#5aff8a" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="50" cy="18" r="5" fill="#ff4fd8"' + OUTL + '/>' +
      '<rect x="12" y="40" width="76" height="50" rx="10" fill="#5a6a8a"' + OUTL + '/><rect x="20" y="48" width="38" height="26" rx="4" fill="#1a2a1a"' + OUTL + '/><path d="M24 62q4-8 8 0t8 0t8 0t6 0" stroke="#5aff8a" stroke-width="2.4" fill="none"/><circle cx="72" cy="56" r="6" fill="#ffd23a"' + OUTL + '/><circle cx="72" cy="76" r="4" fill="#ff5a6a"' + OUTL + '/>');
    case 'i_clock': return clockSVG(false);
    case 'i_pic': return svgWrap('0 0 100 80', '<rect x="8" y="8" width="84" height="64" rx="5" fill="#8a6a4a"' + OUTL + '/><rect x="16" y="16" width="68" height="48" fill="#cfd6c8"/><path d="M16 56Q34 50 50 54Q66 50 84 56V64H16Z" fill="#7a8a6a"/>' +
      '<ellipse cx="54" cy="30" rx="18" ry="5" fill="#6a6a7a"/><path d="M44 28Q54 18 64 28" fill="#9aa0a8"/><path d="M46 34L38 56H70L62 34Z" fill="#fff6a0" opacity=".5"/><text x="26" y="28" font-size="8" fill="#5a5a6a" font-family="sans-serif">?</text>');
    case 'i_garland': var g = '', i;
      for (i = 0; i < 7; i++) { var gx = 16 + i * 28, gy = 14 + Math.sin(i / 6 * Math.PI) * 8; g += '<path d="M' + gx + ' ' + gy + 'V' + (gy + 6) + '" stroke="#3a2450" stroke-width="2"/>' + miniEye(gx, gy + 14, 9, ['#ff4fd8', '#5ad8ff', '#9aff6a', '#ffd23a'][i % 4]); }
      return svgWrap('0 0 200 44', '<path d="M4 10Q100 30 196 10" stroke="#3a2450" stroke-width="2.4" fill="none"/>' + g);
    case 'i_rainbow': return svgWrap('0 0 100 76', '<rect x="6" y="6" width="88" height="64" rx="4" fill="#1a1040"' + OUTL + '/><circle cx="34" cy="38" r="16" fill="#7a5aff"/><path d="M22 30Q34 26 46 34M20 42Q34 46 48 42" stroke="#c8a8ff" stroke-width="2.4" fill="none"/><circle cx="70" cy="24" r="7" fill="#ff9a5a"/><circle cx="76" cy="52" r="4" fill="#5affc8"/>' +
      '<path d="M50 38Q60 30 70 24M50 38Q64 46 76 52" stroke="#fff" stroke-width="1.4" stroke-dasharray="3 3" fill="none"/><path d="' + starPath(34, 38, 5, 2.2) + '" fill="#ff4fd8"/><text x="50" y="66" font-size="7" font-weight="900" fill="#fff" text-anchor="middle" font-family="sans-serif">ふるさと</text>');
  }
  return '';
}
/* 壁の 時計(本物の 時刻で 針が うごく。ui.js が 1分ごとに 針を まわす) */
function clockSVG(live) {
  var d = new Date(), hA = (d.getHours() % 12) * 30 + d.getMinutes() * 0.5, mA = d.getMinutes() * 6, t = '';
  for (var i = 0; i < 12; i++) { var a = i * Math.PI / 6; t += '<circle cx="' + f1(50 + Math.sin(a) * 25) + '" cy="' + f1(50 - Math.cos(a) * 25) + '" r="' + (i % 3 ? 1.4 : 2.4) + '" fill="#6a4a8a"/>'; }
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"' + (live ? ' class="clk"' : '') + '><circle cx="50" cy="50" r="38" fill="#9ae84a"' + OUTL + '/><circle cx="50" cy="50" r="30" fill="#fbfff2"' + OUTL + '/>' + t +
    '<g class="hh" transform="rotate(' + f1(hA) + ' 50 50)"><path d="M50 50V33" stroke="#3a2450" stroke-width="4.4" stroke-linecap="round"/></g><g class="mh" transform="rotate(' + f1(mA) + ' 50 50)"><path d="M50 50V25" stroke="#3a2450" stroke-width="3" stroke-linecap="round"/></g>' +
    miniEye(50, 50, 5, '#ff4fd8') + '<path d="M34 14L28 6M66 14L72 6" stroke="#3a2450" stroke-width="3" stroke-linecap="round"/><circle cx="28" cy="6" r="3.4" fill="#ff4fd8"/><circle cx="72" cy="6" r="3.4" fill="#ff4fd8"/></svg>';
}
/* 季節の かざり(エイリアン流) */
function seasonSVG(key) {
  switch (key) {
    case 'tree': return svgWrap('0 0 100 120', '<rect x="44" y="96" width="12" height="16" fill="#8a5a3a"' + OUTL + '/><path d="M50 10L82 56H66L90 96H10L34 56H18Z" fill="#3aa85a"' + OUTL + '/>' +
      '<path d="M26 84C40 76 56 92 74 80C80 76 84 72 82 66M30 60C42 54 54 66 68 56" stroke="#3a2450" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M26 84C40 76 56 92 74 80C80 76 84 72 82 66M30 60C42 54 54 66 68 56" stroke="#c86aff" stroke-width="4.4" fill="none" stroke-linecap="round"/>' +
      '<circle cx="80" cy="64" r="3" fill="#ffd8ff"/>' + miniEye(36, 72, 5.4, '#ff3a6a') + miniEye(62, 66, 5, '#3ad8ff') + miniEye(50, 46, 4.4, '#ffd23a') + miniEye(70, 88, 4.4, '#9aff6a') + miniEye(28, 92, 4, '#ff4fd8') +
      '<path d="' + starPath(50, 12, 11, 5) + '" fill="#fff36a"' + OUTL + '/>');
    case 'cake': return svgWrap('0 0 100 90', '<path d="M14 50H86V80Q50 90 14 80Z" fill="#c8ff9a"' + OUTL + '/><path d="M14 50Q20 62 28 52Q36 64 44 52Q52 64 60 52Q68 64 76 52Q82 60 86 50" fill="#fff" stroke="#3a2450" stroke-width="2.4"/>' +
      '<ellipse cx="50" cy="50" rx="36" ry="9" fill="#fff"' + OUTL + '/>' + [30, 50, 70].map(function (x, i) { return '<path d="M' + x + ' 48Q' + (x + (i - 1) * 6) + ' 32 ' + (x + 4) + ' 24" stroke="#3a2450" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M' + x + ' 48Q' + (x + (i - 1) * 6) + ' 32 ' + (x + 4) + ' 24" stroke="#ff8ad8" stroke-width="3.4" fill="none" stroke-linecap="round"/><path d="M' + (x + 4) + ' 22q-4-6 0-12q4 6 0 12z" fill="#ffb03a"/>'; }).join('') +
      miniEye(36, 68, 5, '#5a2aa8') + miniEye(52, 70, 6, '#5a2aa8') + miniEye(68, 68, 5, '#5a2aa8'));
    case 'xmas': var s = '<path d="M0 8Q60 26 120 10T240 8" stroke="#3a2450" stroke-width="2.2" fill="none"/>', i;
      for (i = 0; i < 9; i++) { var x = 14 + i * 26, y = 12 + Math.sin(i * 0.8) * 4 + 6; s += i % 3 === 1 ? '<path d="' + starPath(x, y + 6, 8, 3.6) + '" fill="#fff36a"' + OUTL + '/>' : i % 3 === 2 ? '<path d="M' + (x - 7) + ' ' + (y + 12) + 'Q' + (x - 7) + ' ' + y + ' ' + x + ' ' + y + 'Q' + (x + 7) + ' ' + y + ' ' + (x + 7) + ' ' + (y + 12) + 'Z" fill="#ffc83a"' + OUTL + '/><circle cx="' + x + '" cy="' + (y + 13) + '" r="2.4" fill="#c88a00"/>' : miniEye(x, y + 6, 7, '#ff3a6a'); }
      return svgWrap('0 0 240 40', s);
    case 'kadomatsu': return svgWrap('0 0 100 120', '<path d="M30 30L36 92H48L42 18Z" fill="#6ad86a"' + OUTL + '/><path d="M48 16L50 92H62L62 8Z" fill="#5ac85a"' + OUTL + '/><path d="M62 26L60 92H72L76 34Z" fill="#6ad86a"' + OUTL + '/>' +
      '<path d="M62 8L70 0M42 18L34 10" stroke="#3a2450" stroke-width="2"/><circle cx="70" cy="0" r="4" fill="#ff4fd8"/><circle cx="34" cy="10" r="4" fill="#ff4fd8"/><path d="M24 80H78L72 116H30Z" fill="#c8a86a"' + OUTL + '/><path d="M26 92H76M27 104H75" stroke="#8a6a3a" stroke-width="2.6"/>');
    case 'kagami': return svgWrap('0 0 40 36', '<rect x="6" y="28" width="28" height="7" rx="2" fill="#ffb03a"' + OUTL + '/><ellipse cx="20" cy="23" rx="15" ry="7" fill="#fff"' + OUTL + '/><ellipse cx="20" cy="15" rx="11" ry="6" fill="#fff"' + OUTL + '/>' + miniEye(20, 15, 3.4, '#ff4fd8') + '<path d="M20 9V3" stroke="#3a2450" stroke-width="2"/><circle cx="20" cy="3" r="2.6" fill="#ff8a2a"/>');
    case 'kohaku': var k = '<path d="M0 6Q120 24 240 6" stroke="#3a2450" stroke-width="2" fill="none"/>', j;
      for (j = 0; j < 10; j++) k += '<path d="M' + (8 + j * 23) + ' ' + (10 + Math.sin(j * 0.6) * 3) + 'h14l-7 16z" fill="' + (j % 2 ? '#fff' : '#ff4a5a') + '"' + OUTL + '/>';
      return svgWrap('0 0 240 34', k);
  }
  return '';
}

function windowSVG(sky) {
  var g = { morning: ['#ffd6c4', '#bfe7ff'], day: ['#6ec1ff', '#c9ecff'], evening: ['#ff9e7a', '#ffd59e'], night: ['#1d1b4a', '#3d3380'] }[sky];
  var s = '<defs><linearGradient id="wsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + g[0] + '"/><stop offset="1" stop-color="' + g[1] + '"/></linearGradient></defs>';
  s += '<rect x="14" y="10" width="92" height="92" rx="10" fill="url(#wsky)"/>';
  if (sky === 'night') {
    s += '<path d="M84 26A12 12 0 1 0 84 50A9 9 0 1 1 84 26Z" fill="#fff3a0"/><g transform="translate(46 50)"><path d="M-6 6L-14 40H14L6 6Z" fill="#c8ff9a" opacity=".35"/><ellipse rx="16" ry="5" fill="#a8b0c0" stroke="#3a2450" stroke-width="2"/><path d="M-8-1Q0-12 8-1" fill="#9affd8" stroke="#3a2450" stroke-width="2"/><circle cx="-8" cy="2" r="1.6" fill="#ff4fd8"/><circle cx="0" cy="3" r="1.6" fill="#ffd23a"/><circle cx="8" cy="2" r="1.6" fill="#5ad8ff"/></g>';
    [[28, 24], [46, 40], [60, 20], [36, 62], [70, 58], [92, 70], [24, 84], [56, 80]].forEach(function (q, i) { s += '<circle cx="' + q[0] + '" cy="' + q[1] + '" r="' + (i % 3 ? 1.4 : 2) + '" fill="#fff"/>'; });
  } else {
    s += '<circle cx="84" cy="32" r="' + (sky === 'evening' ? 12 : 10) + '" fill="' + (sky === 'evening' ? '#ff7b54' : '#ffd43b') + '"/>' + (sky === 'day' ? '<circle cx="84" cy="32" r="15" fill="#ffd43b" opacity=".25"/>' : '');
    s += '<path d="M24 50Q24 42 32 43Q35 36 43 40Q50 38 50 46Q56 46 55 52H24Z" fill="#fff" opacity=".92"/><path d="M62 78Q62 72 68 72Q71 67 77 70Q84 69 84 75Q89 75 88 80H62Z" fill="#fff" opacity=".85"/>';
    s += '<path d="M14 92Q40 80 60 90Q80 80 106 90V102H14Z" fill="' + (sky === 'evening' ? '#c97a8a' : '#9fdc8a') + '" opacity=".8"/>';
  }
  s += '<rect x="14" y="10" width="92" height="92" rx="10" fill="none" stroke="#fff" stroke-width="7"/><path d="M60 10V102M14 56H106" stroke="#fff" stroke-width="5"/>';
  s += '<path d="M4 4Q10 50 6 108L26 108Q20 70 30 40Q30 20 30 4Z" fill="#7a5aa8" stroke="#4a2a6a" stroke-width="2"/><path d="M116 4Q110 50 114 108L94 108Q100 70 90 40Q90 20 90 4Z" fill="#7a5aa8" stroke="#4a2a6a" stroke-width="2"/>';
  s += '<path d="M10 62Q20 60 28 66M110 62Q100 60 92 66" stroke="#9aff6a" stroke-width="4" stroke-linecap="round"/><rect x="0" y="0" width="120" height="7" rx="3.5" fill="#d9a06a"/><rect x="8" y="104" width="104" height="9" rx="3" fill="#fff" stroke="#e8cfe0" stroke-width="1.5"/>';
  return svgWrap('0 0 120 116', s);
}
function shelfSVG() {
  return svgWrap('0 0 200 30', '<rect x="4" y="4" width="192" height="12" rx="4" fill="#d9a06a" stroke="#a96d40" stroke-width="2"/><path d="M30 16L30 28L44 16M170 16L170 28L156 16" fill="none" stroke="#a96d40" stroke-width="3.4" stroke-linejoin="round"/>');
}
function calendarSVG(d) {
  var m = d.getMonth() + 1, day = d.getDate();
  return svgWrap('0 0 60 66', '<rect x="4" y="8" width="52" height="54" rx="6" fill="#fff" stroke="#9ad86a" stroke-width="2.4"/><rect x="4" y="8" width="52" height="16" rx="6" fill="#5ab83a"/><rect x="4" y="18" width="52" height="6" fill="#5ab83a"/>' +
    '<circle cx="18" cy="8" r="3" fill="#a96d40"/><circle cx="42" cy="8" r="3" fill="#a96d40"/><text x="30" y="21" font-size="11" font-weight="700" fill="#fff" text-anchor="middle" font-family="sans-serif">' + m + '月</text>' +
    '<text x="30" y="52" font-size="26" font-weight="900" fill="#3a2450" text-anchor="middle" font-family="sans-serif">' + day + '</text>');
}
function svgURL(svg) { return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); }

/* ---------- 小物(ぬけがら・さなぎ・ゲロ・けむり・隕石) ---------- */
function nukeSVG(sp) {   // 脱皮の ぬけがら(半透明の 皮)
  var c = mix(sp.c1, '#ffffff', 0.55);
  return svgWrap('0 0 60 46', '<path d="M8 40C6 24 16 8 30 8C44 8 54 22 52 40C44 36 40 42 34 37C28 43 22 36 16 41C13 38 10 41 8 40Z" fill="' + c + '" fill-opacity=".7" stroke="' + mix(sp.c1, '#3a2450', 0.4) + '" stroke-width="2.2" stroke-linejoin="round"/>' +
    '<path d="M20 18C24 15 28 16 30 19M36 22C38 26 37 30 34 32" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".8"/><path d="M30 8L27 16L33 21L29 28" fill="none" stroke="' + mix(sp.c1, '#3a2450', 0.5) + '" stroke-width="1.8" stroke-linecap="round"/>');
}
var NUKE_CACHE = {};
function nukeURL(sp) { return NUKE_CACHE[sp.id] || (NUKE_CACHE[sp.id] = svgURL(nukeSVG(sp))); }
function cocoonSVG(sp) {   // さなぎ
  var c = mix(sp.c2 || sp.c1, '#6b4a7a', 0.25);
  return svgWrap('0 0 60 80', '<path d="M30 4L30 12" stroke="#7a6a52" stroke-width="3" stroke-linecap="round"/><path d="M30 12C46 14 52 34 48 54C45 68 38 76 30 76C22 76 15 68 12 54C8 34 14 14 30 12Z" fill="' + c + '"' + OUTL + '/>' +
    '<path d="M14 30C24 34 36 34 46 30M12 46C24 51 36 51 48 46M15 62C24 66 36 66 45 62" fill="none" stroke="' + mix(c, '#3a2450', 0.35) + '" stroke-width="2.2" stroke-linecap="round"/><ellipse cx="22" cy="24" rx="4" ry="8" fill="#fff" opacity=".35"/>');
}
function splatSVG() {   // 緑の ゲロ(コミカル)
  return svgWrap('0 0 100 50', '<path d="M8 36C6 28 18 24 24 28C26 18 40 16 46 24C52 14 68 16 70 26C80 22 94 28 90 38C88 46 70 46 60 44C50 48 34 48 24 44C16 46 8 44 8 36Z" fill="#9ae23a" stroke="#4e8a14" stroke-width="2.4" stroke-linejoin="round"/>' +
    '<circle cx="30" cy="34" r="4" fill="#c8ff6a"/><circle cx="58" cy="32" r="5" fill="#c8ff6a"/><circle cx="76" cy="36" r="3" fill="#c8ff6a"/><circle cx="14" cy="22" r="3" fill="#9ae23a"/><circle cx="88" cy="18" r="2.6" fill="#9ae23a"/>');
}
function smokeSVG() {   // ぷすー(おなら・ゲップ)
  return svgWrap('0 0 50 40', '<path d="M10 30C2 30 2 18 10 18C10 8 24 6 28 14C34 6 48 12 44 22C50 28 42 36 34 32C28 38 16 38 10 30Z" fill="#d8f0a0" fill-opacity=".85" stroke="#a6c46a" stroke-width="2"/>');
}
function meteorSVG(r) {   // ガチャの 隕石(レアほど 派手)
  var hot = r >= 5 ? '#ff4fd8' : r >= 4 ? '#ffd23a' : r >= 3 ? '#5ad8ff' : '#ff8a3a';
  return svgWrap('0 0 160 120', '<defs><linearGradient id="mt" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + hot + '" stop-opacity="0"/><stop offset="1" stop-color="' + hot + '"/></linearGradient></defs>' +
    '<path d="M150 6L78 70L92 82Z" fill="url(#mt)"/><path d="M140 4L70 62L80 72Z" fill="url(#mt)" opacity=".6"/>' +
    '<circle cx="62" cy="86" r="28" fill="' + hot + '" opacity=".35"/><path d="M40 78C42 62 60 56 74 62C88 68 90 88 80 100C70 110 50 108 42 98C36 92 38 84 40 78Z" fill="#6a5a6e"' + OUTL + '/>' +
    '<circle cx="56" cy="78" r="6" fill="#4e4252"/><circle cx="72" cy="92" r="4.5" fill="#4e4252"/><circle cx="52" cy="98" r="3.5" fill="#4e4252"/>');
}
