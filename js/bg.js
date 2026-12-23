/* bg.js — 飼育部屋の 背景(SVG の イラスト)。
 * 押し入れ → 子ども部屋 → ガレージの秘密基地 → 庭の地下ラボ → 宇宙船の中、と 広がる。系とうコンプの ごほうびの 場所も 8つ。
 * 時間(朝・昼・夕・夜)・天気(晴れ・くもり・雨・雪)・季節で かわる。小さな 動きは SMIL(画面が かくれたら ui.js が 止める)。
 * viewBox 400x400。床は y=300 から下。preserveAspectRatio="xMidYMax slice" で どんな 画面でも 下を そろえる。 */
'use strict';

var ROOMS = [
  { id: 'oshiire', name: '押し入れ', emo: '🛏️', need: '', desc: 'ふとんのすきまの、さいしょのかくれが' },
  { id: 'kodomo', name: '子ども部屋', emo: '🧸', need: 'lv3', desc: 'プレイヤーLv3 で開放' },
  { id: 'garage', name: 'ガレージの秘密基地', emo: '🔧', need: 'lv6|own20', desc: 'プレイヤーLv6 か、図鑑20種で開放' },
  { id: 'lab', name: '庭の地下ラボ', emo: '🧪', need: 'lv10|own40', desc: 'プレイヤーLv10 か、図鑑40種で開放' },
  { id: 'ship', name: '宇宙船の中', emo: '🛸', need: 'lv15|own60', desc: 'プレイヤーLv15 か、図鑑60種で開放' },
  { id: 'k_numenume', name: 'ぬめぬめ洞くつ', emo: '🟢', need: 'kei:numenume', desc: 'ぬめぬめ系を全部集めると開放' },
  { id: 'k_medama', name: '目玉の塔', emo: '👁️', need: 'kei:medama', desc: '目玉系を全部集めると開放' },
  { id: 'k_shokushu', name: '触手の海の底', emo: '🐙', need: 'kei:shokushu', desc: '触手系を全部集めると開放' },
  { id: 'k_kinoko', name: 'キノコの森', emo: '🍄', need: 'kei:kinoko', desc: 'きのこ系を全部集めると開放' },
  { id: 'k_mecha', name: 'メカ工場', emo: '⚙️', need: 'kei:mecha', desc: 'メカ寄生系を全部集めると開放' },
  { id: 'k_gas', name: '雲の上', emo: '☁️', need: 'kei:gas', desc: 'ガス雲系を全部集めると開放' },
  { id: 'k_kessho', name: '結晶の洞くつ', emo: '💎', need: 'kei:kessho', desc: '結晶系を全部集めると開放' },
  { id: 'k_mushi', name: '虫の巣', emo: '🐝', need: 'kei:mushi', desc: '虫っぽい系を全部集めると開放' }
];
var WALL_COL = { w_pink: '#d9c9a8', w_mint: '#aeb8bd', w_sky: '#a9c4d8', w_lav: '#c8b8e0', w_cream: '#a8c88a', w_mori: '#8fb07a', w_umi: '#8ac0d0', w_okashi: '#c8ccd4', w_night: '#3a2a6a', w_niji: '#d88ad8' };
var BO = ' stroke="#3a2450" stroke-width="3" stroke-linejoin="round"', BO2 = ' stroke="#3a2450" stroke-width="2" stroke-linejoin="round"';

function bgSeason(mon) { return mon >= 3 && mon <= 5 ? 'haru' : mon >= 6 && mon <= 8 ? 'natsu' : mon >= 9 && mon <= 11 ? 'aki' : 'fuyu'; }
/* 天気は 日づけと 3時間ごとに 決まる(季節で 雨・雪の 出やすさが かわる) */
function bgWeather(d) {
  d = d || new Date(); var mon = d.getMonth() + 1, k = d.getFullYear() * 10000 + mon * 100 + d.getDate(), slot = Math.floor(d.getHours() / 3);
  var r = ((Math.imul(k * 8 + slot, 2654435761) >>> 0) % 100) / 100, se = bgSeason(mon);
  if (se === 'fuyu' && r < 0.22) return 'snow';
  if (r < (mon === 6 ? 0.45 : 0.14)) return 'rain';
  if (r < 0.4) return 'cloud';
  return 'sun';
}
function bgSkyCol(sky) { return { morning: ['#ffcfb8', '#bfe4ff'], day: ['#5eb6ff', '#c9ecff'], evening: ['#ff8f6a', '#ffd49a'], night: ['#141040', '#3a2f80'] }[sky] || ['#5eb6ff', '#c9ecff']; }
function bgAnimOn(o) { return o.anim; }

/* 窓の 外(空・太陽/月・雲・地面・雨や雪・ときどき UFO) */
function bgOutside(x, y, w, h, o, id) {
  var c = bgSkyCol(o.sky), s = '', se = bgSeason(o.mon), A = o.anim, night = o.sky === 'night';
  if (o.wx === 'rain' || o.wx === 'cloud') c = night ? ['#16142e', '#2a2850'] : [mix(c[0], '#8a90a0', 0.55), mix(c[1], '#a0a8b4', 0.5)];
  s += '<defs><linearGradient id="' + id + 'sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + c[0] + '"/><stop offset="1" stop-color="' + c[1] + '"/></linearGradient><clipPath id="' + id + 'oc"><rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '"/></clipPath></defs>';
  s += '<g clip-path="url(#' + id + 'oc)"><rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="url(#' + id + 'sk)"/>';
  var cx = x + w * 0.74, cy = y + h * 0.24;
  if (night) {
    for (var i = 0; i < 10; i++) s += '<circle cx="' + f1(x + ((i * 37) % 97) / 97 * w) + '" cy="' + f1(y + ((i * 53) % 61) / 61 * h * 0.6) + '" r="' + (i % 3 ? 0.9 : 1.5) + '" fill="#fff"' + (A && i % 4 === 0 ? '><animate attributeName="opacity" values="1;.2;1" dur="' + (2 + i % 3) + 's" repeatCount="indefinite"/></circle>' : '/>');
    if (o.wx !== 'rain') s += '<path d="M' + cx + ' ' + (cy - 11) + 'A11 11 0 1 0 ' + cx + ' ' + (cy + 11) + 'A8 8 0 1 1 ' + cx + ' ' + (cy - 11) + 'Z" fill="#fff3a0"/>';
  } else if (o.wx === 'sun' || o.wx === 'cloud') s += '<circle cx="' + cx + '" cy="' + cy + '" r="' + (o.sky === 'evening' ? 13 : 10) + '" fill="' + (o.sky === 'evening' ? '#ff7b54' : '#ffd43b') + '"/>' + (o.sky === 'day' && o.wx === 'sun' ? '<circle cx="' + cx + '" cy="' + cy + '" r="17" fill="#ffd43b" opacity=".25"/>' : '');
  var cloudC = night ? '#4a4880' : o.wx === 'rain' ? '#9aa0ae' : '#ffffff', ncl = o.wx === 'sun' ? 2 : 4;
  for (var k = 0; k < ncl; k++) {
    var qx = x + (k * 0.31 % 1) * w, qy = y + 8 + (k % 2) * h * 0.18, sc = 0.6 + (k % 3) * 0.25;
    var cl = '<g transform="translate(' + f1(qx) + ' ' + f1(qy) + ') scale(' + sc + ')"><path d="M0 18Q0 8 10 9Q14 0 24 4Q33 2 34 12Q42 12 41 20H0Z" fill="' + cloudC + '" opacity=".92"/></g>';
    s += A ? '<g>' + cl + '<animateTransform attributeName="transform" type="translate" values="' + (-w * 0.4) + ' 0;' + (w * 0.9) + ' 0" dur="' + (40 + k * 17) + 's" begin="-' + (k * 13) + 's" repeatCount="indefinite"/></g>' : cl;
  }
  // 地面(季節)
  var gy = y + h * 0.72, gc = { haru: '#9fdc8a', natsu: '#6cc45a', aki: '#c9a45a', fuyu: '#f2f6ff' }[se];
  if (night) gc = mix(gc, '#1a1840', 0.6); else if (o.sky === 'evening') gc = mix(gc, '#c97a6a', 0.3);
  s += '<path d="M' + x + ' ' + f1(gy + 6) + 'Q' + f1(x + w * 0.3) + ' ' + f1(gy - 6) + ' ' + f1(x + w * 0.55) + ' ' + f1(gy + 2) + 'T' + (x + w) + ' ' + f1(gy) + 'V' + (y + h) + 'H' + x + 'Z" fill="' + gc + '"/>';
  var tc = { haru: '#ffb8d8', natsu: '#3aa84a', aki: '#ff8a3a', fuyu: '#e8f0ff' }[se];
  if (night) tc = mix(tc, '#1a1840', 0.55);
  s += '<rect x="' + f1(x + w * 0.18) + '" y="' + f1(gy - 14) + '" width="4" height="16" fill="#7a5a3a"/><circle cx="' + f1(x + w * 0.18 + 2) + '" cy="' + f1(gy - 20) + '" r="11" fill="' + tc + '"/>';
  s += '<rect x="' + f1(x + w * 0.55) + '" y="' + f1(gy - 18) + '" width="26" height="20" fill="' + (night ? '#3a3460' : '#f6e6d0') + '"/><path d="M' + f1(x + w * 0.55 - 4) + ' ' + f1(gy - 18) + 'L' + f1(x + w * 0.55 + 13) + ' ' + f1(gy - 30) + 'L' + f1(x + w * 0.55 + 30) + ' ' + f1(gy - 18) + 'Z" fill="' + (night ? '#5a3a5a' : '#d86a5a') + '"/>' + (night ? '<rect x="' + f1(x + w * 0.55 + 9) + '" y="' + f1(gy - 12) + '" width="7" height="7" fill="#ffe680"/>' : '');
  // 雨・雪
  if (o.wx === 'rain' || o.wx === 'snow') {
    var drops = '';
    for (var j = 0; j < 14; j++) { var dx = x + ((j * 29) % 101) / 101 * w, dy = y + ((j * 47) % 89) / 89 * h;
      drops += o.wx === 'rain' ? '<path d="M' + f1(dx) + ' ' + f1(dy) + 'l-3 9" stroke="#d6ecff" stroke-width="1.6" stroke-linecap="round"/>' : '<circle cx="' + f1(dx) + '" cy="' + f1(dy) + '" r="' + (j % 3 ? 1.6 : 2.4) + '" fill="#fff"/>'; }
    s += A ? '<g>' + drops + '<animateTransform attributeName="transform" type="translate" values="0 ' + (-h) + ';' + (o.wx === 'rain' ? -10 : 6) + ' 0" dur="' + (o.wx === 'rain' ? 0.9 : 6) + 's" repeatCount="indefinite"/></g><g>' + drops + '<animateTransform attributeName="transform" type="translate" values="0 0;' + (o.wx === 'rain' ? -10 : 6) + ' ' + h + '" dur="' + (o.wx === 'rain' ? 0.9 : 6) + 's" repeatCount="indefinite"/></g>' : drops;
    if (o.wx === 'snow') s += '<path d="M' + x + ' ' + f1(gy + 4) + 'Q' + f1(x + w / 2) + ' ' + f1(gy - 4) + ' ' + (x + w) + ' ' + f1(gy + 4) + 'V' + (y + h) + 'H' + x + 'Z" fill="#fff" opacity=".8"/>';
  }
  // ときどき 横切る UFO(40秒に 1回)
  if (A) s += '<g opacity="0"><animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes="0;.62;.64;.74;.76;1" dur="40s" repeatCount="indefinite"/><animateTransform attributeName="transform" type="translate" values="' + (x - 30) + ' ' + f1(y + h * 0.3) + ';' + (x - 30) + ' ' + f1(y + h * 0.3) + ';' + (x + w + 30) + ' ' + f1(y + h * 0.18) + ';' + (x + w + 30) + ' ' + f1(y + h * 0.18) + '" keyTimes="0;.63;.75;1" dur="40s" repeatCount="indefinite"/><ellipse rx="12" ry="3.4" fill="#a8b0c0" stroke="#3a2450" stroke-width="1.4"/><path d="M-6 -1Q0 -9 6 -1" fill="#9affd8" stroke="#3a2450" stroke-width="1.4"/><circle cx="-6" cy="1" r="1.2" fill="#ff4fd8"/><circle cx="6" cy="1" r="1.2" fill="#c8ff3a"/></g>';
  return s + '</g>';
}
function bgFloorBoards(y, c1, c2) {
  var s = '<rect x="0" y="' + y + '" width="400" height="' + (400 - y) + '" fill="' + c1 + '"/>';
  for (var i = 0; i < 9; i++) s += '<path d="M' + (i * 50 - 10) + ' ' + y + 'L' + (i * 60 - 60) + ' 400" stroke="' + c2 + '" stroke-width="2" opacity=".5"/>';
  return s + '<path d="M0 ' + (y + 34) + 'H400M0 ' + (y + 74) + 'H400" stroke="' + c2 + '" stroke-width="1.6" opacity=".35"/><rect x="0" y="' + (y - 6) + '" width="400" height="8" fill="' + mix(c2, '#3a2450', 0.2) + '"/>';
}
function bgBlink(x, y, r, c, dur, A) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + c + '">' + (A ? '<animate attributeName="opacity" values="1;.15;1" dur="' + dur + 's" repeatCount="indefinite"/>' : '') + '</circle>'; }
function bgLamp(x, y, r, c, night) { return night ? '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + c + '" opacity=".28"/>' : ''; }

function bgSVG(id, o) {
  var uid = 'bg' + (++ART_UID), A = o.anim, N = o.sky === 'night', W = o.wall || '#d9c9a8', s = '';
  switch (id) {
    case 'kodomo': {
      s += '<rect width="400" height="400" fill="' + W + '"/><path d="M0 0H400V12H0Z" fill="' + mix(W, '#ffffff', 0.4) + '"/>';
      for (var i = 0; i < 12; i++) s += '<circle cx="' + (18 + i * 34) + '" cy="' + (40 + (i % 2) * 30) + '" r="3" fill="' + mix(W, '#ffffff', 0.35) + '"/>';
      s += '<rect x="0" y="236" width="400" height="64" fill="' + mix(W, '#8a6a4a', 0.25) + '"/><rect x="0" y="232" width="400" height="6" fill="' + mix(W, '#5a3a2a', 0.35) + '"/>';
      s += bgOutside(40, 70, 110, 120, o, uid) + '<rect x="40" y="70" width="110" height="120" fill="none" stroke="#fff" stroke-width="8"/><path d="M95 70V190M40 130H150" stroke="#fff" stroke-width="5"/>';
      s += '<path d="M26 58Q34 120 28 200H54Q44 140 56 90Q58 70 58 58Z" fill="#ff9ac0"' + BO2 + '/><path d="M164 58Q156 120 162 200H136Q146 140 134 90Q132 70 132 58Z" fill="#ff9ac0"' + BO2 + '/><rect x="20" y="52" width="150" height="8" rx="4" fill="#c88a5a"/>';
      s += '<rect x="250" y="70" width="70" height="90" rx="4" fill="#1a1440"' + BO + '/><ellipse cx="285" cy="104" rx="22" ry="7" fill="#a8b0c0"/><path d="M274 102Q285 88 296 102" fill="#9affd8"/><path d="M278 110L270 150H300L292 110Z" fill="#fff6a0" opacity=".5"/><text x="285" y="152" font-size="12" font-weight="900" fill="#fff" text-anchor="middle" font-family="sans-serif">UFOはいる!</text>';
      s += '<rect x="330" y="150" width="70" height="150" fill="#b8865a"' + BO + '/><rect x="336" y="160" width="58" height="34" fill="#8a5a3a"/><rect x="336" y="204" width="58" height="34" fill="#8a5a3a"/><rect x="340" y="164" width="9" height="28" fill="#ff6a6a"/><rect x="351" y="168" width="8" height="24" fill="#5ab8ff"/><rect x="361" y="166" width="10" height="26" fill="#ffd23a"/><rect x="342" y="208" width="30" height="26" rx="4" fill="#9ae84a"/>';
      s += '<path d="M200 300V250H330V300" fill="#7a8aff"' + BO + '/><rect x="196" y="236" width="140" height="22" rx="10" fill="#fff"' + BO + '/><path d="M210 262Q260 280 320 262" stroke="#5a6ad8" stroke-width="3" fill="none"/>';
      s += '<rect x="176" y="200" width="18" height="34" fill="#ffd8a8"' + BO2 + '/><path d="M166 200L185 182L204 200Z" fill="#ffd23a"' + BO2 + '/>' + bgLamp(185, 196, 40, '#fff3a0', N);
      s += bgFloorBoards(300, '#d9b48a', '#a8805a') + '<ellipse cx="200" cy="356" rx="150" ry="28" fill="#9ad8ff" opacity=".55"/><ellipse cx="200" cy="356" rx="120" ry="20" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="6 6" opacity=".7"/>';
      s += '<rect x="20" y="318" width="44" height="34" rx="4" fill="#ff8a5a"' + BO2 + '/><circle cx="352" cy="330" r="12" fill="#ffd23a"' + BO2 + '/><path d="M346 326l12 8M358 324l-10 10" stroke="#ff5a5a" stroke-width="2"/>';
      break;
    }
    case 'garage': {
      var G = mix(W, '#8a9098', 0.55);
      s += '<rect width="400" height="400" fill="' + G + '"/>';
      for (var r = 0; r < 8; r++) s += '<path d="M0 ' + (r * 38) + 'H400" stroke="' + mix(G, '#3a3a4a', 0.25) + '" stroke-width="1.6" opacity=".6"/>';
      s += '<rect x="30" y="80" width="170" height="220" fill="#7a8088"' + BO + '/>' + bgOutside(34, 200, 162, 100, o, uid);
      for (var q = 0; q < 7; q++) s += '<rect x="30" y="' + (80 + q * 17) + '" width="170" height="15" fill="#9aa0a8" stroke="#5a6068" stroke-width="1.4"/>';
      s += '<rect x="30" y="196" width="170" height="8" fill="#5a6068"/><path d="M110 200v-6h10v6" fill="#3a3a4a"/>';
      s += '<rect x="226" y="70" width="140" height="90" fill="#c8a070"' + BO + '/>' + [0, 1, 2, 3, 4, 5, 6].map(function (k) { return '<circle cx="' + (238 + k * 20) + '" cy="82" r="2" fill="#7a5a3a"/><circle cx="' + (238 + k * 20) + '" cy="148" r="2" fill="#7a5a3a"/>'; }).join('');
      s += '<path d="M244 96l18 40M240 100l10-6" stroke="#5a5a6a" stroke-width="5" stroke-linecap="round"/><path d="M286 94v44M278 94h16" stroke="#c83a3a" stroke-width="5" stroke-linecap="round"/><circle cx="326" cy="110" r="14" fill="none" stroke="#5a5a6a" stroke-width="5"/><path d="M346 96v40" stroke="#ffb02e" stroke-width="6" stroke-linecap="round"/>';
      s += '<rect x="240" y="40" width="120" height="22" rx="3" fill="#fff6d8"' + BO2 + '/><text x="300" y="56" font-size="13" font-weight="900" fill="#5a2a8a" text-anchor="middle" font-family="sans-serif">ひみつ基地</text>';
      s += '<rect x="226" y="220" width="160" height="14" fill="#a8784a"' + BO + '/><path d="M236 234V300M376 234V300" stroke="#7a5a3a" stroke-width="7"/>';
      s += '<rect x="290" y="168" width="64" height="50" rx="5" fill="#2a2a3a"' + BO + '/><rect x="296" y="174" width="52" height="36" fill="#0a3a1a"/><path d="M300 196l8-8l6 10l8-14l6 8l8-4l6 6" stroke="#5aff8a" stroke-width="2" fill="none"/>' + bgBlink(344, 178, 2.2, '#ff4a6a', 1.4, A);
      s += '<rect x="240" y="196" width="26" height="24" fill="#ff6a3a"' + BO2 + '/><path d="M200 40V60" stroke="#3a2450" stroke-width="2"/><path d="M192 60H208L204 72H196Z" fill="#5a5a6a"/><circle cx="200" cy="76" r="6" fill="' + (N ? '#fff3a0' : '#e8e0c0') + '"/>' + (N ? '<path d="M196 80L150 300H250L204 80Z" fill="#fff3a0" opacity=".15"/>' : '');
      s += '<rect x="0" y="300" width="400" height="100" fill="#a8a8b0"/><path d="M0 300H400" stroke="#6a6a74" stroke-width="5"/><ellipse cx="120" cy="360" rx="40" ry="10" fill="#5a5a6a" opacity=".35"/><path d="M0 340H400M0 380H400M130 300L110 400M270 300L290 400" stroke="#8a8a94" stroke-width="1.6"/>';
      s += '<g><ellipse cx="40" cy="300" rx="28" ry="10" fill="#2a2a2a"/><rect x="12" y="270" width="56" height="30" fill="#3a3a3a"' + BO2 + '/><ellipse cx="40" cy="270" rx="28" ry="10" fill="#4a4a4a"' + BO2 + '/><ellipse cx="40" cy="270" rx="12" ry="4" fill="#2a2a2a"/></g>';
      s += '<rect x="340" y="254" width="44" height="50" fill="#3a7aff"' + BO2 + '/><path d="M340 270h44M340 288h44" stroke="#2a4aaa" stroke-width="2"/>';
      break;
    }
    case 'lab': {
      s += '<rect width="400" height="400" fill="' + mix(W, '#3a4a5a', 0.6) + '"/><path d="M0 0H400V54Q300 66 200 56T0 60Z" fill="#7a5a3a"/>';
      for (var t = 0; t < 7; t++) s += '<path d="M' + (20 + t * 60) + ' 50q' + (t % 2 ? 10 : -10) + ' 20 0 34q-6 10 4 18" stroke="#5a3a1a" stroke-width="3" fill="none"/>';
      s += '<circle cx="200" cy="30" r="26" fill="#5a6068"' + BO + '/>' + bgOutside(180, 10, 40, 40, o, uid) + '<circle cx="200" cy="30" r="20" fill="none" stroke="#5a6068" stroke-width="5"/><path d="M180 30H220M200 10V50" stroke="#5a6068" stroke-width="3"/>';
      for (var pnl = 0; pnl < 5; pnl++) s += '<rect x="' + (pnl * 80 + 4) + '" y="70" width="72" height="200" rx="6" fill="' + mix(W, '#5a6a7a', 0.5) + '" stroke="#2a3040" stroke-width="2"/><circle cx="' + (pnl * 80 + 12) + '" cy="78" r="2" fill="#2a3040"/><circle cx="' + (pnl * 80 + 68) + '" cy="78" r="2" fill="#2a3040"/>';
      s += '<path d="M0 96H400M330 96V300" stroke="#8a6a4a" stroke-width="9"/><path d="M0 96H400M330 96V300" stroke="#c89a6a" stroke-width="4"/>';
      function tank(x, w, c, k) {
        var o2 = '<rect x="' + x + '" y="120" width="' + w + '" height="160" rx="20" fill="' + c + '" fill-opacity=".55"' + BO + '/><rect x="' + (x - 4) + '" y="112" width="' + (w + 8) + '" height="14" rx="4" fill="#7a8088"' + BO2 + '/><rect x="' + (x - 4) + '" y="276" width="' + (w + 8) + '" height="18" rx="4" fill="#7a8088"' + BO2 + '/>';
        o2 += '<path d="M' + (x + w / 2 - 14) + ' 220Q' + (x + w / 2) + ' 176 ' + (x + w / 2 + 14) + ' 220Q' + (x + w / 2 + 18) + ' 250 ' + (x + w / 2) + ' 256Q' + (x + w / 2 - 18) + ' 250 ' + (x + w / 2 - 14) + ' 220Z" fill="' + mix(c, '#1a1030', 0.55) + '" opacity=".55"/><circle cx="' + (x + w / 2 - 5) + '" cy="212" r="3" fill="#fff" opacity=".7"/><circle cx="' + (x + w / 2 + 6) + '" cy="212" r="3" fill="#fff" opacity=".7"/>';
        for (var b = 0; b < 4; b++) { var bx = x + 10 + ((b * 13 + k * 7) % (w - 20)), by = 260 - b * 12;
          o2 += '<circle cx="' + bx + '" cy="' + by + '" r="' + (2.5 + b % 2 * 1.5) + '" fill="#fff" opacity=".7">' + (A ? '<animate attributeName="cy" values="270;130" dur="' + (2.2 + b * 0.7 + k * 0.3) + 's" begin="-' + (b * 0.6) + 's" repeatCount="indefinite"/><animate attributeName="opacity" values=".8;.8;0" dur="' + (2.2 + b * 0.7 + k * 0.3) + 's" begin="-' + (b * 0.6) + 's" repeatCount="indefinite"/>' : '') + '</circle>'; }
        return o2 + '<rect x="' + (x + 6) + '" y="130" width="8" height="120" rx="4" fill="#fff" opacity=".35"/>';
      }
      s += tank(26, 70, '#7aff6a', 0) + tank(112, 56, '#ff7ad8', 1);
      s += '<rect x="196" y="150" width="120" height="70" rx="6" fill="#2a2a3a"' + BO + '/><rect x="204" y="158" width="104" height="44" fill="#0a2a3a"/><path d="M208 182q10-14 20 0t20 0t20 0t20 0t16-6" stroke="#5ad8ff" stroke-width="2.4" fill="none"/>';
      [[214, 212, '#ff4a6a', 1.2], [232, 212, '#c8ff3a', 0.9], [250, 212, '#ffd23a', 1.7], [268, 212, '#5ad8ff', 1.1]].forEach(function (q) { s += bgBlink(q[0], q[1], 3.4, q[2], q[3], A); });
      [[350, 140], [372, 186]].forEach(function (q, k) { s += '<circle cx="' + q[0] + '" cy="' + q[1] + '" r="16" fill="#fff6e8"' + BO2 + '/><g><path d="M' + q[0] + ' ' + q[1] + 'l-9 -7" stroke="#c83a3a" stroke-width="2.6" stroke-linecap="round"/>' + (A ? '<animateTransform attributeName="transform" type="rotate" values="-20 ' + q[0] + ' ' + q[1] + ';50 ' + q[0] + ' ' + q[1] + ';-20 ' + q[0] + ' ' + q[1] + '" dur="' + (3 + k) + 's" repeatCount="indefinite"/>' : '') + '</g>'; });
      s += '<rect x="0" y="300" width="400" height="100" fill="#4a5260"/>';
      for (var gr = 0; gr < 20; gr++) s += '<path d="M' + (gr * 22) + ' 300L' + (gr * 26 - 30) + ' 400" stroke="#2a303a" stroke-width="2"/>';
      s += '<path d="M0 300H400" stroke="#7aff6a" stroke-width="3" opacity=".6"/><path d="M0 340H400M0 376H400" stroke="#2a303a" stroke-width="2"/>';
      break;
    }
    case 'ship': {
      var MW = mix(W, '#9aa8c0', 0.6);
      s += '<rect width="400" height="400" fill="' + MW + '"/><path d="M0 0H400V30Q200 60 0 30Z" fill="' + mix(MW, '#3a4060', 0.35) + '"/>';
      for (var L = 0; L < 6; L++) s += bgBlink(30 + L * 68, 22, 4, '#c8ff3a', 2 + L * 0.3, A);
      s += '<path d="M0 60Q40 180 0 300M400 60Q360 180 400 300" stroke="' + mix(MW, '#3a4060', 0.4) + '" stroke-width="10" fill="none"/>';
      var px = 140, py = 150, pr = 92;
      s += '<defs><clipPath id="' + uid + 'po"><circle cx="' + px + '" cy="' + py + '" r="' + pr + '"/></clipPath><radialGradient id="' + uid + 'er" cx=".35" cy=".35"><stop offset="0" stop-color="#9ad8ff"/><stop offset="1" stop-color="#2a5ad8"/></radialGradient></defs>';
      s += '<g clip-path="url(#' + uid + 'po)"><rect x="' + (px - pr) + '" y="' + (py - pr) + '" width="' + pr * 2 + '" height="' + pr * 2 + '" fill="#06041a"/>';
      for (var st = 0; st < 30; st++) s += '<circle cx="' + (px - pr + ((st * 41) % 183)) + '" cy="' + (py - pr + ((st * 67) % 181)) + '" r="' + (st % 4 ? 0.9 : 1.6) + '" fill="#fff"' + (A && st % 6 === 0 ? '><animate attributeName="opacity" values="1;.2;1" dur="' + (1.5 + st % 3) + 's" repeatCount="indefinite"/></circle>' : '/>');
      var eN = N || o.sky === 'evening';
      s += '<circle cx="' + (px + 30) + '" cy="' + (py + 62) + '" r="64" fill="url(#' + uid + 'er)"/><path d="M' + (px - 10) + ' ' + (py + 30) + 'q20-10 34 4q10 18-10 26q-20 0-24-30z M' + (px + 50) + ' ' + (py + 50) + 'q16-4 22 10q-6 18-22 4z" fill="#5ad86a"/>';
      if (eN) { s += '<circle cx="' + (px + 30) + '" cy="' + (py + 62) + '" r="64" fill="#0a0830" opacity=".6"/>'; for (var ct = 0; ct < 9; ct++) s += '<circle cx="' + (px + 4 + ((ct * 23) % 60)) + '" cy="' + (py + 32 + ((ct * 17) % 40)) + '" r="1.3" fill="#ffe680"/>'; }
      if (o.wx === 'cloud' || o.wx === 'rain') s += '<path d="M' + (px - 20) + ' ' + (py + 20) + 'q30-12 60 0t50 6" stroke="#fff" stroke-width="7" fill="none" opacity=".6" stroke-linecap="round"/>';
      s += '<circle cx="' + (px - 52) + '" cy="' + (py - 40) + '" r="14" fill="#e8e0c8"/><circle cx="' + (px - 56) + '" cy="' + (py - 44) + '" r="3" fill="#c8c0a8"/>';
      if (A) s += '<g><path d="' + starPath(0, 0, 3, 1) + '" fill="#fff"/><animateTransform attributeName="transform" type="translate" values="' + (px + 90) + ' ' + (py - 70) + ';' + (px - 90) + ' ' + (py + 10) + '" dur="7s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;1;0;0" keyTimes="0;.1;.3;1" dur="7s" repeatCount="indefinite"/></g>';
      s += '</g><circle cx="' + px + '" cy="' + py + '" r="' + pr + '" fill="none" stroke="#7a8098" stroke-width="16"/><circle cx="' + px + '" cy="' + py + '" r="' + pr + '" fill="none" stroke="#3a2450" stroke-width="3"/>';
      for (var bo = 0; bo < 8; bo++) { var ba = bo * Math.PI / 4; s += '<circle cx="' + f1(px + Math.cos(ba) * (pr + 1)) + '" cy="' + f1(py + Math.sin(ba) * (pr + 1)) + '" r="3" fill="#c8d0e0"/>'; }
      s += '<path d="M260 300L278 196H392V300Z" fill="#5a6080"' + BO + '/><rect x="290" y="206" width="90" height="34" rx="4" fill="#0a1a3a"/><path d="M296 228l10-10l10 6l10-12l10 8l10-6l10 10" stroke="#5ad8ff" stroke-width="2" fill="none"/>';
      [[290, 256, '#ff4a6a'], [308, 256, '#ffd23a'], [326, 256, '#c8ff3a'], [344, 256, '#5ad8ff'], [362, 256, '#ff4fd8'], [299, 276, '#c8ff3a'], [335, 276, '#ff4a6a'], [371, 276, '#ffd23a']].forEach(function (q, k) { s += bgBlink(q[0], q[1], 5, q[2], 0.8 + (k % 4) * 0.45, A); });
      s += '<rect x="0" y="300" width="400" height="100" fill="#6a7090"/><path d="M0 300H400" stroke="#c8ff3a" stroke-width="3"/><path d="M0 330H400M0 370H400" stroke="#4a5070" stroke-width="2"/><path d="M60 300L40 400M200 300V400M340 300L360 400" stroke="#4a5070" stroke-width="2"/>';
      s += '<path d="M150 360H250" stroke="#c8ff3a" stroke-width="4" stroke-linecap="round" opacity=".6"' + (A ? '><animate attributeName="opacity" values=".2;.8;.2" dur="2.4s" repeatCount="indefinite"/></path>' : '/>');
      break;
    }
    case 'oshiire': default: {
      if (id.indexOf('k_') === 0) return bgSecret(id.slice(2), o, uid);
      s += '<rect width="400" height="400" fill="' + W + '"/>';
      for (var pl = 0; pl < 9; pl++) s += '<path d="M' + (pl * 50) + ' 0V300" stroke="' + mix(W, '#6a4a2a', 0.3) + '" stroke-width="2"/>';
      s += '<rect x="0" y="0" width="400" height="18" fill="' + mix(W, '#4a3020', 0.35) + '"/><g transform="translate(-44 0)">';
      [[60, 50], [150, 34], [250, 60], [330, 40], [110, 90]].forEach(function (q, k) { s += '<path d="' + starPath(q[0], q[1], 8, 3.4) + '" fill="#e8ffb0" opacity="' + (N ? 0.95 : 0.55) + '"' + (A && k % 2 ? '><animate attributeName="opacity" values=".9;.4;.9" dur="' + (3 + k) + 's" repeatCount="indefinite"/></path>' : '/>'); });
      s += '<rect x="0" y="140" width="400" height="16" fill="' + mix(W, '#6a4a2a', 0.45) + '"' + BO2 + '/>';
      s += '<rect x="14" y="96" width="120" height="16" rx="8" fill="#ff9ac0"' + BO2 + '/><rect x="18" y="112" width="114" height="16" rx="8" fill="#9ad8ff"' + BO2 + '/><rect x="10" y="128" width="126" height="14" rx="7" fill="#fff6d8"' + BO2 + '/><path d="M30 104h20M60 120h30" stroke="#fff" stroke-width="2" opacity=".6"/>';
      s += '<rect x="150" y="106" width="46" height="36" fill="#d8a86a"' + BO2 + '/><path d="M150 118H196" stroke="#a8784a" stroke-width="2"/><rect x="206" y="114" width="30" height="28" rx="4" fill="#5ab8ff"' + BO2 + '/>';
      s += '<rect x="268" y="40" width="190" height="260" fill="#f6efe0"' + BO + '/>' + bgOutside(296, 70, 80, 70, o, uid) + '<rect x="296" y="70" width="80" height="70" fill="none" stroke="#fff" stroke-width="5"/><path d="M336 70V140" stroke="#fff" stroke-width="3"/>';
      s += '<rect x="286" y="160" width="100" height="10" fill="#c8a070"/><rect x="300" y="176" width="70" height="40" rx="6" fill="#ff8a5a"' + BO2 + '/>';
      s += '<rect x="236" y="30" width="44" height="280" fill="#e8d8b8"' + BO + '/><path d="M246 40v260M270 40v260" stroke="#c8b898" stroke-width="2"/><circle cx="242" cy="180" r="4" fill="#8a6a4a"/><rect x="236" y="30" width="44" height="280" fill="#b8c8e8" opacity=".25"/>';
      s += '<path d="M150 18V40" stroke="#3a2450" stroke-width="2"/><rect x="140" y="40" width="20" height="30" rx="6" fill="#ffd23a"' + BO2 + '/><circle cx="150" cy="72" r="6" fill="' + (N ? '#fff6a8' : '#e8e0c0') + '"/>' + (N ? '<path d="M144 76L70 300H230L156 76Z" fill="#fff6a8" opacity=".2"/>' : '');
      s += '<path d="M10 160Q60 176 110 160T210 162" stroke="#3a2450" stroke-width="1.6" fill="none"/>' + [20, 50, 80, 110, 140, 170, 200].map(function (x, k) { return bgBlink(x, 164 + (k % 2) * 4, 3.4, ['#ff6a9a', '#ffd23a', '#9aff6a', '#5ad8ff'][k % 4], 1.2 + k % 3 * 0.4, A && N); }).join('') + '</g>';
      s += bgFloorBoards(300, '#c8b07a', '#9a8050') + '<rect x="40" y="316" width="320" height="70" rx="14" fill="#e8f0c8" opacity=".55"/><path d="M60 330H340M60 350H340M60 370H340" stroke="#b8c098" stroke-width="2" opacity=".6"/>';
    }
  }
  // 時間で 部屋の 明るさも かわる(夜は 暗く、夕方は 赤っぽく、朝は うすく 黄色)
  s += N ? '<rect width="400" height="400" fill="#120c40" opacity=".34"/>' : o.sky === 'evening' ? '<rect width="400" height="400" fill="#ff7a3a" opacity=".12"/>' : o.sky === 'morning' ? '<rect width="400" height="400" fill="#fff2b0" opacity=".1"/>' : '';
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" preserveAspectRatio="xMidYMax slice" class="bgsvg">' + s + '</svg>';
}

/* ごほうびの 場所(系とうごとに 色と 形が ちがう) */
function bgSecret(kei, o, uid) {
  var A = o.anim, N = o.sky === 'night', s = '', i;
  var P = {
    numenume: ['#2a5a2a', '#7be04f', '#3a7a2a'], medama: ['#3a1a4a', '#ff6fb5', '#5a2a6a'], shokushu: ['#0a2a5a', '#b06bff', '#1a4a7a'], kinoko: ['#3a2a1a', '#f08a3c', '#5a4a2a'],
    mecha: ['#2a2a3a', '#6fa8c8', '#4a4a5a'], gas: ['#8ac8ff', '#ffffff', '#c8e8ff'], kessho: ['#1a1a4a', '#4fd2ff', '#2a2a6a'], mushi: ['#5a3a0a', '#ffc83a', '#7a5a1a']
  }[kei] || ['#333', '#fff', '#555'];
  if (N && kei === 'gas') P = ['#1a1a4a', '#c8c8ff', '#2a2a6a'];
  s += '<defs><linearGradient id="' + uid + 'sg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + P[0] + '"/><stop offset="1" stop-color="' + P[2] + '"/></linearGradient></defs><rect width="400" height="400" fill="url(#' + uid + 'sg)"/>';
  switch (kei) {
    case 'numenume':
      s += '<path d="M0 0H400V70Q360 120 320 70Q290 130 250 70Q200 140 160 70Q120 120 80 70Q40 130 0 70Z" fill="#1a3a1a"/>';
      for (i = 0; i < 6; i++) { var dx = 40 + i * 64; s += '<path d="M' + dx + ' 80q-6 30 0 40a6 6 0 1 0 6-2q-2-20-6-38z" fill="' + P[1] + '" opacity=".8"/>' + (A ? '<circle cx="' + (dx + 3) + '" cy="120" r="4" fill="' + P[1] + '"><animate attributeName="cy" values="120;300" dur="' + (2.5 + i * 0.6) + 's" repeatCount="indefinite"/></circle>' : ''); }
      s += '<ellipse cx="80" cy="260" rx="60" ry="40" fill="#3a6a2a"/><ellipse cx="330" cy="240" rx="80" ry="54" fill="#3a6a2a"/>';
      break;
    case 'medama':
      for (i = 0; i < 4; i++) s += '<rect x="' + (i * 100 + 20) + '" y="40" width="60" height="260" rx="30" fill="' + P[2] + '"' + BO2 + '/>';
      [[50, 90, 18], [150, 140, 14], [250, 80, 20], [350, 160, 15], [90, 220, 12], [300, 240, 16]].forEach(function (q, k) {
        s += '<circle cx="' + q[0] + '" cy="' + q[1] + '" r="' + q[2] + '" fill="#fff"' + BO2 + '/><g><circle cx="' + q[0] + '" cy="' + q[1] + '" r="' + q[2] * 0.55 + '" fill="' + P[1] + '"/><circle cx="' + q[0] + '" cy="' + q[1] + '" r="' + q[2] * 0.25 + '" fill="#1a0a2a"/>' + (A ? '<animateTransform attributeName="transform" type="translate" values="0 0;' + (k % 2 ? 4 : -4) + ' 2;0 0" dur="' + (3 + k) + 's" repeatCount="indefinite"/>' : '') + '</g>'; });
      break;
    case 'shokushu':
      for (i = 0; i < 7; i++) { var bx = 20 + i * 60; s += '<g>' + (A ? '<animateTransform attributeName="transform" type="rotate" values="-4 ' + bx + ' 300;4 ' + bx + ' 300;-4 ' + bx + ' 300" dur="' + (3 + i % 3) + 's" repeatCount="indefinite"/>' : '') + '<path d="M' + bx + ' 300C' + (bx - 20) + ' 220 ' + (bx + 30) + ' 180 ' + (bx + 4) + ' ' + (110 + i % 3 * 30) + '" stroke="' + mix(P[1], '#1a0a3a', 0.3) + '" stroke-width="16" fill="none" stroke-linecap="round"/><path d="M' + bx + ' 300C' + (bx - 20) + ' 220 ' + (bx + 30) + ' 180 ' + (bx + 4) + ' ' + (110 + i % 3 * 30) + '" stroke="' + P[1] + '" stroke-width="9" fill="none" stroke-linecap="round"/></g>'; }
      for (i = 0; i < 8; i++) s += '<circle cx="' + (30 + i * 50) + '" cy="' + (40 + (i % 3) * 30) + '" r="' + (3 + i % 3) + '" fill="#bfe8ff" opacity=".5"' + (A ? '><animate attributeName="cy" values="300;20" dur="' + (5 + i) + 's" repeatCount="indefinite"/></circle>' : '/>');
      break;
    case 'kinoko':
      [[60, 200, 70, '#ff6a4a'], [200, 150, 100, '#f0a03c'], [340, 210, 64, '#c86aff']].forEach(function (q) { s += '<rect x="' + (q[0] - q[2] * 0.2) + '" y="' + q[1] + '" width="' + q[2] * 0.4 + '" height="' + (300 - q[1]) + '" fill="#fff6e0"' + BO + '/><path d="M' + (q[0] - q[2]) + ' ' + q[1] + 'C' + (q[0] - q[2]) + ' ' + (q[1] - q[2]) + ' ' + (q[0] + q[2]) + ' ' + (q[1] - q[2]) + ' ' + (q[0] + q[2]) + ' ' + q[1] + 'Z" fill="' + q[3] + '"' + BO + '/><circle cx="' + (q[0] - q[2] * 0.4) + '" cy="' + (q[1] - q[2] * 0.4) + '" r="' + q[2] * 0.14 + '" fill="#fff"/><circle cx="' + (q[0] + q[2] * 0.3) + '" cy="' + (q[1] - q[2] * 0.55) + '" r="' + q[2] * 0.1 + '" fill="#fff"/>'; });
      for (i = 0; i < 10; i++) s += '<circle cx="' + (20 + i * 40) + '" cy="' + (60 + (i % 4) * 40) + '" r="2.4" fill="#fff6a8"' + (A ? '><animate attributeName="opacity" values="1;.2;1" dur="' + (2 + i % 3) + 's" repeatCount="indefinite"/></circle>' : '/>');
      break;
    case 'mecha':
      [[80, 110, 50], [210, 70, 34], [320, 150, 60]].forEach(function (q, k) { var g = '<circle cx="' + q[0] + '" cy="' + q[1] + '" r="' + q[2] + '" fill="none" stroke="' + P[1] + '" stroke-width="14" stroke-dasharray="10 8"/><circle cx="' + q[0] + '" cy="' + q[1] + '" r="' + q[2] * 0.6 + '" fill="' + P[2] + '"' + BO2 + '/>'; s += '<g>' + g + (A ? '<animateTransform attributeName="transform" type="rotate" values="0 ' + q[0] + ' ' + q[1] + ';' + (k % 2 ? -360 : 360) + ' ' + q[0] + ' ' + q[1] + '" dur="' + (12 + k * 4) + 's" repeatCount="indefinite"/>' : '') + '</g>'; });
      s += '<rect x="0" y="250" width="400" height="30" fill="#3a3a4a"' + BO2 + '/>' + [0, 1, 2, 3, 4, 5, 6, 7].map(function (k) { return '<circle cx="' + (25 + k * 50) + '" cy="265" r="9" fill="#6a6a7a"/>'; }).join('');
      for (i = 0; i < 5; i++) s += bgBlink(40 + i * 80, 30, 5, ['#ff4a6a', '#c8ff3a', '#ffd23a'][i % 3], 1 + i * 0.3, A);
      break;
    case 'gas':
      for (i = 0; i < 6; i++) { var cx = 30 + i * 70, cy = 220 + (i % 2) * 30; s += '<g' + (A ? '><animateTransform attributeName="transform" type="translate" values="0 0;' + (i % 2 ? 12 : -12) + ' 0;0 0" dur="' + (6 + i) + 's" repeatCount="indefinite"/>' : '>') + '<circle cx="' + cx + '" cy="' + cy + '" r="44" fill="#fff" opacity=".9"/><circle cx="' + (cx + 34) + '" cy="' + (cy + 10) + '" r="34" fill="#fff" opacity=".9"/></g>'; }
      s += N ? '<path d="M320 60A20 20 0 1 0 320 100A15 15 0 1 1 320 60Z" fill="#fff3a0"/>' : '<circle cx="320" cy="80" r="26" fill="#ffd43b"/><circle cx="320" cy="80" r="40" fill="#ffd43b" opacity=".25"/>';
      s += '<path d="M40 120q30-30 60 0" stroke="#fff" stroke-width="5" fill="none" opacity=".6"/>';
      break;
    case 'kessho':
      [[40, 300, 40, 150], [110, 300, 26, 110], [300, 300, 50, 180], [370, 300, 30, 120], [200, 0, 34, 90], [80, 0, 24, 70], [320, 0, 28, 80]].forEach(function (q) { var up = q[1] === 300, tip = up ? q[1] - q[3] : q[3];
        s += '<path d="M' + (q[0] - q[2]) + ' ' + q[1] + 'L' + (q[0] - q[2] * 0.4) + ' ' + tip + 'L' + (q[0] + q[2] * 0.4) + ' ' + tip + 'L' + (q[0] + q[2]) + ' ' + q[1] + 'Z" fill="' + P[1] + '" fill-opacity=".55"' + BO2 + '/><path d="M' + q[0] + ' ' + q[1] + 'L' + q[0] + ' ' + tip + '" stroke="#fff" stroke-width="2" opacity=".6"/>'; });
      for (i = 0; i < 8; i++) s += spark(30 + i * 48, 80 + (i % 3) * 50, 4, '#fff');
      break;
    case 'mushi':
      for (var hy = 0; hy < 7; hy++) for (var hx = 0; hx < 9; hx++) { var x0 = hx * 48 + (hy % 2) * 24, y0 = hy * 42; s += '<path d="M' + x0 + ' ' + (y0 + 14) + 'l24-14l24 14v28l-24 14l-24-14z" fill="' + ((hx * 3 + hy) % 5 === 0 ? P[1] : P[2]) + '" stroke="' + P[0] + '" stroke-width="3"/>'; }
      if (A) s += '<g><circle r="4" fill="#ffd23a" stroke="#3a2450" stroke-width="1.4"/><animateTransform attributeName="transform" type="translate" values="20 60;380 120;200 200;20 60" dur="14s" repeatCount="indefinite"/></g>';
      break;
  }
  var fl = { numenume: '#3a6a2a', medama: '#4a2a5a', shokushu: '#c8b88a', kinoko: '#5a7a3a', mecha: '#5a5a6a', gas: '#ffffff', kessho: '#2a2a5a', mushi: '#8a6a2a' }[kei];
  s += '<rect x="0" y="300" width="400" height="100" fill="' + fl + '"/><path d="M0 300Q100 290 200 300T400 300" stroke="' + mix(fl, '#000000', 0.25) + '" stroke-width="4" fill="none"/>';
  if (kei === 'gas') s += '<rect x="0" y="300" width="400" height="100" fill="#e8f4ff"/>';
  if (N && kei !== 'gas') s += '<rect width="400" height="400" fill="#0a0830" opacity=".25"/>';
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" preserveAspectRatio="xMidYMax slice" class="bgsvg">' + s + '</svg>';
}
function roomOpen(r) {
  if (!r.need) return true;
  return r.need.split('|').some(function (c) {
    if (c.indexOf('lv') === 0) return S.level >= +c.slice(2);
    if (c.indexOf('own') === 0) return ownedCount() >= +c.slice(3);
    if (c.indexOf('kei:') === 0) return keiDone(c.slice(4));
    return false;
  });
}
function roomById(id) { for (var i = 0; i < ROOMS.length; i++) if (ROOMS[i].id === id) return ROOMS[i]; return ROOMS[0]; }
