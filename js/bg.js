/* bg.js — 飼育部屋の 背景(SVG の イラスト)。
 * 押し入れ → 子ども部屋 → ガレージの秘密基地 → 庭の地下ラボ → 宇宙船の中、と 広がる。系とうコンプの ごほうびの 場所も 8つ。
 * 時間(朝・昼・夕・夜)・天気(晴れ・くもり・雨・雪)・季節で かわる。小さな 動きは SMIL(画面が かくれたら ui.js が 止める)。
 * viewBox 400x400。床は y=300 から下。preserveAspectRatio="xMidYMax slice" で どんな 画面でも 下を そろえる。 */
'use strict';

var ROOMS = [
  { id: 'oshiire', name: '押し入れ', emo: '🛏️', need: '', desc: 'ふとんのすきまの、さいしょのかくれが' },
  { id: 'kodomo', name: '子ども部屋', emo: '🧸', need: 'lv4', desc: '飼い主ランク4 で開放' },
  { id: 'garage', name: 'ガレージの秘密基地', emo: '🔧', need: 'lv6|own20', desc: '飼い主ランク6 か、図鑑20種で開放' },
  { id: 'lab', name: '庭の地下ラボ', emo: '🧪', need: 'lv10|own40', desc: '飼い主ランク10 か、図鑑40種で開放' },
  { id: 'ship', name: '宇宙船の中', emo: '🛸', need: 'lv15|own60', desc: '飼い主ランク15 か、図鑑60種で開放' },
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

/* 奥行きの 道具: かべの 上と 床の 奥を 暗く・すみを 暗く */
function bgShade(uid, fy) {
  return '<defs><linearGradient id="' + uid + 'wv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1a0a2a" stop-opacity=".26"/><stop offset=".5" stop-color="#1a0a2a" stop-opacity="0"/></linearGradient>' +
    '<linearGradient id="' + uid + 'fv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1a0a2a" stop-opacity=".3"/><stop offset=".45" stop-color="#1a0a2a" stop-opacity=".04"/><stop offset="1" stop-color="#ffffff" stop-opacity=".1"/></linearGradient>' +
    '<radialGradient id="' + uid + 'vg" cx=".5" cy=".55" r=".62"><stop offset=".55" stop-color="#1a0a2a" stop-opacity="0"/><stop offset="1" stop-color="#1a0a2a" stop-opacity=".32"/></radialGradient></defs>' +
    '<rect width="400" height="' + fy + '" fill="url(#' + uid + 'wv)"/><rect y="' + fy + '" width="400" height="' + (400 - fy) + '" fill="url(#' + uid + 'fv)"/><rect y="' + fy + '" width="400" height="9" fill="#1a0a2a" opacity=".16"/><rect width="400" height="400" fill="url(#' + uid + 'vg)"/>';
}
function bgSh(cx, cy, rx, ry) { return '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + rx + '" ry="' + (ry || 6) + '" fill="#1a0a2a" opacity=".22"/>'; }
function bgCritter(x, y, s, c, A, k) {   // 小さな 生き物(目は 2つ)
  var g = '<path d="M-10 0C-10-13 10-13 10 0Z" fill="' + c + '" stroke="#3a2450" stroke-width="2"/><circle cx="-3.6" cy="-5" r="2.8" fill="#fff"/><circle cx="3.6" cy="-5" r="2.8" fill="#fff"/><circle cx="-3" cy="-4.6" r="1.4" fill="#2a1638"/><circle cx="4.2" cy="-4.6" r="1.4" fill="#2a1638"/>';
  return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')"><g>' + (A ? '<animateTransform attributeName="transform" type="translate" values="0 0;0 -3;0 0" dur="' + (1.4 + k * 0.45) + 's" repeatCount="indefinite"/>' : '') + g + '</g></g>';
}
function bgRay(x1, x2, x3, x4, y2, c, op) { return '<path d="M' + x1 + ' 0L' + x2 + ' 0L' + x4 + ' ' + y2 + 'L' + x3 + ' ' + y2 + 'Z" fill="' + c + '" opacity="' + op + '"/>'; }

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
      s += bgSh(266, 302, 76) + bgSh(365, 302, 40);
      s += '<path d="M226 0V30" stroke="#3a2450" stroke-width="1.6"/><path d="M206 30H246" stroke="#3a2450" stroke-width="2"/>' + [[206, 44, 7, '#ff9a5a'], [226, 52, 9, '#5ab8ff'], [246, 42, 6, '#c8ff3a']].map(function (q, k) { return '<path d="M' + q[0] + ' 30V' + (q[1] - q[2]) + '" stroke="#3a2450" stroke-width="1.2"/><g>' + (A ? '<animateTransform attributeName="transform" type="translate" values="0 0;' + (k % 2 ? 2 : -2) + ' 0;0 0" dur="' + (3 + k) + 's" repeatCount="indefinite"/>' : '') + '<circle cx="' + q[0] + '" cy="' + q[1] + '" r="' + q[2] + '" fill="' + q[3] + '"' + BO2 + '/>' + (k === 1 ? '<ellipse cx="226" cy="52" rx="15" ry="3.4" fill="none" stroke="#ffe08a" stroke-width="2"/>' : '') + '</g>'; }).join('');
      s += '<rect x="170" y="138" width="64" height="7" rx="2" fill="#c88a5a"' + BO2 + '/><path d="M186 138V118l6-10l6 10V138Z" fill="#fff"' + BO2 + '/><path d="M186 132l-5 6M198 132l5 6" stroke="#ff5a5a" stroke-width="3"/><rect x="210" y="122" width="16" height="16" rx="3" fill="#c87a4a"' + BO2 + '/><path d="M218 122V108M218 114l-6-4M218 112l6-5" stroke="#5aa83a" stroke-width="3" stroke-linecap="round"/>';
      s += '<g transform="rotate(-18 92 330)"><rect x="70" y="322" width="42" height="16" rx="8" fill="#fff"' + BO2 + '/><path d="M70 330l-10-6v12Z" fill="#ff5a5a"' + BO2 + '/><circle cx="96" cy="330" r="4" fill="#5ab8ff"/></g>' + bgSh(92, 340, 26, 4);
      s += '<g>' + bgSh(84, 396, 34, 5) + '<rect x="56" y="362" width="30" height="30" rx="3" fill="#ff6a6a"' + BO + '/><rect x="86" y="368" width="26" height="26" rx="3" fill="#5ab8ff"' + BO + '/><rect x="66" y="336" width="28" height="28" rx="3" fill="#ffd23a"' + BO + '/><text x="80" y="356" font-size="16" font-weight="900" fill="#fff" text-anchor="middle" font-family="sans-serif">あ</text><text x="71" y="384" font-size="14" font-weight="900" fill="#fff" text-anchor="middle" font-family="sans-serif">い</text></g>';
      s += '<g>' + bgSh(320, 396, 30, 5) + '<path d="M296 394C290 360 300 340 320 340C340 340 350 360 344 394Z" fill="#9ae84a"' + BO + '/><circle cx="312" cy="362" r="5" fill="#fff"' + BO2 + '/><circle cx="328" cy="362" r="5" fill="#fff"' + BO2 + '/><circle cx="313" cy="363" r="2" fill="#2a1638"/><circle cx="329" cy="363" r="2" fill="#2a1638"/><path d="M314 376q6 5 12 0" stroke="#3a2450" stroke-width="2" fill="none"/><path d="M320 340l-4-12M320 340l6-11" stroke="#3a2450" stroke-width="2"/><circle cx="316" cy="327" r="3" fill="#ff9ac0"/><circle cx="326" cy="328" r="3" fill="#ff9ac0"/><path d="M332 388l6-8" stroke="#3a2450" stroke-width="1.6" stroke-dasharray="2 3"/></g>';
      s += bgShade(uid, 300);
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
      s += bgSh(40, 303, 34) + bgSh(306, 303, 80) + bgSh(362, 305, 26);
      s += [[254, '#c83a3a'], [276, '#ffd23a'], [298, '#5ab8ff']].map(function (q) { return '<rect x="' + (q[0] - 9) + '' + '" y="278" width="18" height="22" rx="2" fill="' + q[1] + '"' + BO2 + '/><ellipse cx="' + q[0] + '" cy="278" rx="9" ry="3" fill="#e8e8f0"' + BO2 + '/>'; }).join('');
      s += '<path d="M226 168q-14 10-6 24q10 12 0 26" stroke="#3a3a4a" stroke-width="3" fill="none"/>';
      s += '<ellipse cx="190" cy="350" rx="30" ry="6" fill="#3a3a4a" opacity=".25"/><circle cx="214" cy="352" r="3" fill="#3a3a4a" opacity=".2"/>';
      s += '<g>' + bgSh(88, 397, 40, 5) + '<rect x="54" y="352" width="70" height="40" rx="5" fill="#d83a3a"' + BO + '/><rect x="54" y="352" width="70" height="12" fill="#b82a2a"' + BO + '/><path d="M76 352v-10h26v10" fill="none" stroke="#3a2450" stroke-width="4"/><rect x="84" y="366" width="10" height="6" rx="1" fill="#e8e8f0"/><path d="M62 384h54" stroke="#b82a2a" stroke-width="2"/></g>';
      s += '<g>' + bgSh(326, 398, 30, 5) + '<path d="M306 396L320 340H332L346 396Z" fill="#ff7a2a"' + BO + '/><path d="M314 368H338M310 382H342" stroke="#fff" stroke-width="6"/><rect x="298" y="392" width="56" height="8" rx="2" fill="#ff7a2a"' + BO2 + '/></g>';
      s += bgShade(uid, 300);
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
      s += '<ellipse cx="61" cy="330" rx="60" ry="12" fill="#7aff6a" opacity=".14"/><ellipse cx="140" cy="330" rx="46" ry="10" fill="#ff7ad8" opacity=".14"/>' + bgSh(61, 300, 44) + bgSh(140, 300, 36) + bgSh(256, 304, 70);
      s += '<rect x="196" y="236" width="120" height="6" fill="#8a6a4a"' + BO2 + '/>' + [[208, '#7aff6a'], [232, '#ffd23a'], [258, '#5ad8ff'], [286, '#ff7ad8']].map(function (q, k) { return '<rect x="' + (q[0] - 7) + '" y="' + (218 - k % 2 * 4) + '" width="14" height="' + (18 + k % 2 * 4) + '" rx="3" fill="' + q[1] + '" fill-opacity=".6"' + BO2 + '/><rect x="' + (q[0] - 8) + '" y="' + (214 - k % 2 * 4) + '" width="16" height="5" rx="1" fill="#7a8088"/>'; }).join('') + bgCritter(232, 232, 0.55, '#ffd23a', A, 1);
      s += '<path d="M372 300l-6-40h22l-6 40" fill="#3a4a5a"' + BO2 + '/><path d="M364 262q12-28 26-6" stroke="#5aa83a" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="390" cy="254" r="5" fill="#ff7ad8"/>';
      s += '<g transform="rotate(8 210 330)"><rect x="190" y="324" width="34" height="24" fill="#fff6e8" opacity=".9"/><path d="M194 332h24M194 338h18M194 344h22" stroke="#8a8aa0" stroke-width="1.4"/></g>';
      s += '<g>' + bgSh(94, 398, 44, 5) + '<rect x="54" y="350" width="80" height="8" rx="2" fill="#a8b0c0"' + BO2 + '/><path d="M60 358V392M128 358V392" stroke="#7a8088" stroke-width="5"/><circle cx="60" cy="394" r="4" fill="#3a3a4a"/><circle cx="128" cy="394" r="4" fill="#3a3a4a"/>' +
        '<path d="M66 350V326h10V350Z" fill="#7aff6a" fill-opacity=".55"' + BO2 + '/><path d="M88 350l6-18h4l6 18Z" fill="#5ad8ff" fill-opacity=".55"' + BO2 + '/><circle cx="118" cy="338" r="10" fill="#ff7ad8" fill-opacity=".55"' + BO2 + '/><rect x="114" y="320" width="8" height="10" fill="#c8d0e0"' + BO2 + '/>' + (A ? '<circle cx="118" cy="336" r="2" fill="#fff"><animate attributeName="cy" values="344;326" dur="1.6s" repeatCount="indefinite"/></circle>' : '') + '</g>';
      s += bgShade(uid, 300);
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
      s += bgSh(326, 302, 70) + '<path d="M246 40H400M246 52H400" stroke="#5a6080" stroke-width="8"/><path d="M246 40H400M246 52H400" stroke="#9aa8c0" stroke-width="3"/><circle cx="300" cy="46" r="9" fill="#ff6a3a"' + BO2 + '/>';
      s += '<rect x="250" y="84" width="54" height="96" rx="10" fill="' + mix(MW, '#3a4060', 0.25) + '"' + BO2 + '/><rect x="258" y="94" width="38" height="20" rx="4" fill="#0a1a3a"/><text x="277" y="109" font-size="10" font-weight="900" fill="#c8ff3a" text-anchor="middle" font-family="sans-serif">B-2</text><path d="M258 150h38M258 160h38" stroke="#3a4060" stroke-width="2"/>';
      s += '<g>' + bgSh(92, 398, 40, 5) + '<rect x="62" y="372" width="60" height="22" rx="4" fill="#5a6080"' + BO + '/><path d="M66 372C66 330 118 330 118 372Z" fill="#bfe8ff" fill-opacity=".45"' + BO + '/><path d="M92 372V350" stroke="#5aa83a" stroke-width="4"/><path d="M92 352q-14-6-16-18q12 2 16 14M92 358q14-6 18-16q-12 0-18 12" fill="#7ae84a"' + BO2 + '/><circle cx="92" cy="346" r="5" fill="#ff7ad8"' + BO2 + '/><path d="M74 350q2-10 10-12" stroke="#fff" stroke-width="3" fill="none" opacity=".7"/></g>';
      s += '<g>' + '<path d="M290 400V360Q290 346 304 346H400M310 400V368Q310 362 316 362H400" stroke="#3a4060" stroke-width="14" fill="none"/><path d="M290 400V360Q290 346 304 346H400M310 400V368Q310 362 316 362H400" stroke="#8a98b8" stroke-width="8" fill="none"/><circle cx="336" cy="346" r="9" fill="#c83a3a"' + BO2 + '/><path d="M330 346h12M336 340v12" stroke="#fff" stroke-width="2"/></g>';
      s += bgShade(uid, 300);
      break;
    }
    case 'oshiire': default: {
      if (id.indexOf('k_') === 0) return bgSecret(id.slice(2), o, uid);
      // 押し入れの 中: 奥の 板かべ・中段の 棚・上に ふとん・すき間から 部屋の 光・手前に ふすま
      var IW = mix(W, '#6a4a30', 0.38), RW = '#f6efe0';
      s += '<rect width="400" height="400" fill="' + IW + '"/>';
      for (var pl = 0; pl < 9; pl++) s += '<path d="M' + (pl * 46 + 8) + ' 0V300" stroke="' + mix(IW, '#2a1a0a', 0.3) + '" stroke-width="2"/>';
      s += '<rect x="0" y="0" width="400" height="16" fill="' + mix(IW, '#2a1a0a', 0.4) + '"/>';
      // すき間の 向こうの 部屋(窓が 見える)
      s += '<rect x="282" y="0" width="118" height="300" fill="' + RW + '"/>' + bgOutside(298, 70, 74, 66, o, uid) + '<rect x="298" y="70" width="74" height="66" fill="none" stroke="#fff" stroke-width="5"/><path d="M335 70V136" stroke="#fff" stroke-width="3"/><rect x="282" y="250" width="118" height="50" fill="#c8b07a"/><path d="M282 250H400" stroke="#9a8050" stroke-width="3"/><rect x="330" y="200" width="40" height="50" rx="3" fill="#b8865a"' + BO2 + '/><path d="M340 200v-14h20v14" fill="#9ae84a"' + BO2 + '/>';
      // 中段の 棚と 上の段
      s += '<rect x="0" y="146" width="290" height="14" fill="' + mix(IW, '#c8a070', 0.5) + '"' + BO2 + '/><rect x="0" y="160" width="290" height="10" fill="#1a0a2a" opacity=".22"/>';
      [[60, 50], [150, 34], [230, 60], [110, 96]].forEach(function (q, k) { s += '<path d="' + starPath(q[0], q[1], 7, 3) + '" fill="#e8ffb0" opacity="' + (N ? 0.95 : 0.5) + '"' + (A && k % 2 ? '><animate attributeName="opacity" values=".9;.4;.9" dur="' + (3 + k) + 's" repeatCount="indefinite"/></path>' : '/>'); });
      // ふとん(たたんで 重ねてある)
      [[54, 128, 150, 18, '#ff9ac0', '#ffd0e0'], [58, 110, 144, 18, '#9ad8ff', '#d8f0ff'], [50, 92, 152, 18, '#fff6d8', '#ffe0a8'], [62, 76, 136, 16, '#b8e88a', '#e0ffc8']].forEach(function (q) {
        s += '<rect x="' + q[0] + '" y="' + q[1] + '" width="' + q[2] + '" height="' + q[3] + '" rx="9" fill="' + q[4] + '"' + BO2 + '/>';
        for (var d = 0; d < 6; d++) s += '<circle cx="' + (q[0] + 16 + d * (q[2] - 30) / 5) + '" cy="' + (q[1] + q[3] / 2) + '" r="2.4" fill="' + q[5] + '"/>'; });
      s += '<rect x="206" y="96" width="62" height="50" fill="#d8a86a"' + BO2 + '/><path d="M206 108H268" stroke="#a8784a" stroke-width="2"/><rect x="220" y="116" width="34" height="14" rx="2" fill="#fff6e8"/><text x="237" y="127" font-size="9" font-weight="900" fill="#8a5a3a" text-anchor="middle" font-family="sans-serif">冬もの</text>';
      s += '<path d="M10 160Q60 176 110 160T210 162T290 160" stroke="#3a2450" stroke-width="1.6" fill="none"/>' + [20, 50, 80, 110, 140, 170, 200, 230, 260].map(function (x, k) { return bgBlink(x, 164 + (k % 2) * 4, 3.4, ['#ff6a9a', '#ffd23a', '#9aff6a', '#5ad8ff'][k % 4], 1.2 + k % 3 * 0.4, A && N); }).join('');
      // 下の段: 衣装ケースと 懐中電灯
      s += '<rect x="64" y="226" width="96" height="74" rx="4" fill="#e8f4ff" fill-opacity=".7"' + BO2 + '/><path d="M64 262H160" stroke="#3a2450" stroke-width="2"/><rect x="72" y="234" width="80" height="22" rx="3" fill="#ff8a5a" opacity=".55"/><rect x="72" y="268" width="80" height="24" rx="3" fill="#7a8aff" opacity=".55"/><rect x="102" y="244" width="20" height="5" rx="2" fill="#fff"/><rect x="102" y="278" width="20" height="5" rx="2" fill="#fff"/>';
      s += '<g transform="rotate(-8 222 288)"><rect x="200" y="280" width="34" height="16" rx="4" fill="#ffd23a"' + BO2 + '/><path d="M234 278h10v20h-10Z" fill="#c8c8d8"' + BO2 + '/><rect x="210" y="284" width="8" height="8" rx="2" fill="#ff5a5a"/></g>' + (N ? '<path d="M248 280L330 262V316L248 298Z" fill="#fff6a8" opacity=".25"/>' : '');
      // すき間から 差しこむ 光
      s += '<path d="M282 0L290 0L250 400L150 400Z" fill="#fffbe0" opacity="' + (N ? 0.18 : 0.3) + '"/>';
      // 床(押し入れの 板)と しいた ふとん
      s += '<rect x="0" y="300" width="400" height="100" fill="#b89a6a"/><path d="M0 300H400" stroke="#7a5a3a" stroke-width="5"/><path d="M0 336H400M0 372H400" stroke="#9a7a4a" stroke-width="1.6" opacity=".5"/>';
      s += bgSh(200, 352, 150, 30) + '<rect x="56" y="318" width="288" height="70" rx="16" fill="#fff6f0"' + BO + '/><path d="M70 330H330" stroke="#ffd0e0" stroke-width="3"/>' + [0, 1, 2, 3, 4, 5].map(function (k) { return '<path d="' + heartPath(96 + k * 42, 360, 0.8) + '" fill="#ffc0d8" opacity=".7"/>'; }).join('') + '<rect x="64" y="324" width="66" height="26" rx="12" fill="#c8e8ff"' + BO2 + '/>';
      // 手前の ふすま(左は しまっていて、右は 開いている)
      s += '<rect x="0" y="0" width="70" height="400" fill="#f2e8d0"' + BO + '/><rect x="6" y="20" width="58" height="380" fill="none" stroke="#c8b898" stroke-width="2"/><path d="M8 120q20-20 40 0t40 0M8 200q20-20 40 0" stroke="#9ab8a0" stroke-width="3" fill="none" opacity=".6"/><ellipse cx="58" cy="200" rx="5" ry="9" fill="#8a6a4a"' + BO2 + '/>';
      s += '<rect x="282" y="0" width="16" height="400" fill="#c8a070"' + BO2 + '/><rect x="384" y="0" width="16" height="400" fill="#c8a070"' + BO2 + '/>';
      s += bgShade(uid, 300);
    }
  }
  // 時間で 部屋の 明るさも かわる(夜は 暗く、夕方は 赤っぽく、朝は うすく 黄色)
  s += N ? '<rect width="400" height="400" fill="#120c40" opacity=".34"/>' : o.sky === 'evening' ? '<rect width="400" height="400" fill="#ff7a3a" opacity=".12"/>' : o.sky === 'morning' ? '<rect width="400" height="400" fill="#fff2b0" opacity=".1"/>' : '';
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" preserveAspectRatio="xMidYMax slice" class="bgsvg">' + s + '</svg>';
}

/* 究極体(Lv100)の子が いる 部屋は、その子の 系とうの 色と 形に そまる(いちばんの ごほうび)。
   部屋の 絵の 上・子の うしろに かさねる。真ん中(子の いる 所)は あけておく。 */
var ULTI_ROOM = { numenume: 'ぬめぬめの王国', medama: '目玉の部屋', shokushu: '触手の森', kinoko: 'キノコの森', mecha: 'メカの基地', gas: '雲の上の部屋', kessho: '水晶のどうくつ', mushi: '羽の楽園' };
function bgUlti(kei, c, A) {
  var s = '', i, x, y, L = mix(c, '#ffffff', 0.45), D = mix(c, '#1a0a2a', 0.45), O2 = ' stroke="#3a2450" stroke-width="2" stroke-linejoin="round"';
  function an(attr, vals, dur, extra) { return A ? '<animate attributeName="' + attr + '" values="' + vals + '" dur="' + dur + 's" repeatCount="indefinite"' + (extra || '') + '/>' : ''; }
  function tw(x, y, r, k) { return '<path d="M' + x + ' ' + (y - r) + 'L' + (x + r * 0.3) + ' ' + (y - r * 0.3) + 'L' + (x + r) + ' ' + y + 'L' + (x + r * 0.3) + ' ' + (y + r * 0.3) + 'L' + x + ' ' + (y + r) + 'L' + (x - r * 0.3) + ' ' + (y + r * 0.3) + 'L' + (x - r) + ' ' + y + 'L' + (x - r * 0.3) + ' ' + (y - r * 0.3) + 'Z" fill="#fff">' + an('opacity', '1;.2;1', 1.6 + k * 0.4) + '</path>'; }
  switch (kei) {
    case 'numenume':
      s += '<rect width="400" height="400" fill="' + c + '" opacity=".3"/>';
      // 天井から たれる ぬめり
      s += '<path d="M0 0H400V14' + [0, 1, 2, 3, 4, 5, 6, 7].map(function (k) { var x0 = 400 - k * 50, d = 26 + (k * 37) % 50; return 'Q' + (x0 - 8) + ' 14 ' + (x0 - 14) + ' ' + d + 'Q' + (x0 - 25) + ' ' + (d + 12) + ' ' + (x0 - 36) + ' ' + d + 'Q' + (x0 - 42) + ' 14 ' + (x0 - 50) + ' 14'; }).join('') + 'Z" fill="' + c + '" opacity=".85"' + O2 + '/>';
      for (i = 0; i < 4; i++) { x = 40 + i * 104; s += '<ellipse cx="' + x + '" cy="40" rx="5" ry="7" fill="' + L + '"' + O2 + '>' + (A ? '<animate attributeName="cy" values="34;290;290" keyTimes="0;.8;1" dur="' + (2.6 + i * 0.7) + 's" repeatCount="indefinite"/><animate attributeName="opacity" values="1;1;0" keyTimes="0;.8;1" dur="' + (2.6 + i * 0.7) + 's" repeatCount="indefinite"/>' : '') + '</ellipse>'; }
      // かべを つたう ぬめり
      s += '<path d="M0 60Q20 120 10 200Q4 250 18 300H0Z" fill="' + c + '" opacity=".7"/><path d="M400 80Q378 140 392 220Q398 260 384 300H400Z" fill="' + c + '" opacity=".7"/>';
      // 床 いちめんの ぬめりの 池
      s += '<path d="M0 316Q60 296 120 312Q200 292 280 312Q340 298 400 314V400H0Z" fill="' + c + '" opacity=".78"' + O2 + '/><path d="M20 330Q90 318 150 328M250 326Q320 316 380 330" stroke="' + L + '" stroke-width="5" stroke-linecap="round" fill="none" opacity=".8"/>';
      for (i = 0; i < 7; i++) { x = 22 + i * 60; y = 350 + (i % 3) * 14; s += '<circle cx="' + x + '" cy="' + y + '" r="' + (4 + (i % 3) * 2) + '" fill="none" stroke="' + L + '" stroke-width="2.4">' + an('r', (3 + i % 3) + ';' + (9 + i % 3) + ';' + (3 + i % 3), 2 + i * 0.3) + '</circle>'; }
      s += bgCritter(54, 330, 1.2, L, A, 0) + bgCritter(352, 334, 1, L, A, 2);
      break;
    case 'medama':
      s += '<rect width="400" height="300" fill="' + D + '" opacity=".32"/>';
      // かべじゅうに 大きな 目玉(まばたきする)
      [[34, 40, 22], [120, 26, 14], [370, 44, 20], [300, 22, 12], [22, 170, 16], [382, 160, 18], [64, 250, 12], [342, 248, 14], [200, 18, 10]].forEach(function (e, k) {
        var r = e[2];
        s += '<g transform="translate(' + e[0] + ' ' + e[1] + ')"><ellipse rx="' + (r * 1.25) + '" ry="' + r + '" fill="#fff"' + O2 + '/><circle r="' + (r * 0.62) + '" fill="' + c + '"/><circle r="' + (r * 0.32) + '" fill="#2a1638"/><circle cx="' + (-r * 0.22) + '" cy="' + (-r * 0.25) + '" r="' + (r * 0.16) + '" fill="#fff"/>' +
          '<ellipse rx="' + (r * 1.3) + '" ry="0" fill="' + D + '">' + an('ry', '0;0;' + (r * 1.05) + ';0', 3 + k * 0.6, ' keyTimes="0;.86;.93;1"') + '</ellipse></g>';
      });
      // 床の 目玉もようの じゅうたん
      s += '<ellipse cx="200" cy="362" rx="190" ry="36" fill="' + c + '" opacity=".55"' + O2 + '/><ellipse cx="200" cy="362" rx="160" ry="27" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="2 10" stroke-linecap="round"/>';
      for (i = 0; i < 6; i++) { x = 40 + i * 64; s += '<ellipse cx="' + x + '" cy="386" rx="9" ry="6" fill="#fff"' + O2 + '/><circle cx="' + x + '" cy="386" r="3.4" fill="#2a1638"/>'; }
      break;
    case 'shokushu':
      s += '<rect width="400" height="400" fill="' + D + '" opacity=".3"/>';
      // すみから 生える 触手(ゆれる)。吸盤つき
      [[0, 300, 1], [400, 300, -1], [0, 140, 1], [400, 120, -1]].forEach(function (t, k) {
        var sx = t[2], len = k < 2 ? 210 : 130, w = k < 2 ? 26 : 16;
        var d = 'M' + t[0] + ' ' + (t[1] + w) + 'Q' + (t[0] + sx * len * 0.5) + ' ' + (t[1] + 10) + ' ' + (t[0] + sx * len * 0.55) + ' ' + (t[1] - len * 0.5) + 'Q' + (t[0] + sx * len * 0.6) + ' ' + (t[1] - len * 0.85) + ' ' + (t[0] + sx * len * 0.3) + ' ' + (t[1] - len * 0.8) + 'Q' + (t[0] + sx * len * 0.45) + ' ' + (t[1] - len * 0.62) + ' ' + (t[0] + sx * len * 0.38) + ' ' + (t[1] - len * 0.45) + 'Q' + (t[0] + sx * len * 0.3) + ' ' + (t[1] - 8) + ' ' + t[0] + ' ' + (t[1] - w) + 'Z';
        s += '<g><path d="' + d + '" fill="' + (k % 2 ? c : mix(c, '#ffffff', 0.2)) + '"' + O2 + '/>';
        for (var j = 0; j < 4; j++) s += '<circle cx="' + (t[0] + sx * len * (0.16 + j * 0.1)) + '" cy="' + (t[1] - len * (0.04 + j * 0.13)) + '" r="' + (w * 0.22) + '" fill="' + L + '" stroke="#3a2450" stroke-width="1.4"/>';
        s += (A ? '<animateTransform attributeName="transform" type="rotate" values="0 ' + t[0] + ' ' + t[1] + ';' + (sx * 5) + ' ' + t[0] + ' ' + t[1] + ';0 ' + t[0] + ' ' + t[1] + '" dur="' + (3 + k * 0.7) + 's" repeatCount="indefinite"/>' : '') + '</g>';
      });
      s += '<path d="M0 340Q100 322 200 336T400 334V400H0Z" fill="' + c + '" opacity=".45"/>';
      for (i = 0; i < 5; i++) s += '<circle cx="' + (70 + i * 65) + '" cy="' + (360 + (i % 2) * 18) + '" r="6" fill="' + L + '" opacity=".8"' + O2 + '/>';
      break;
    case 'kinoko':
      s += '<rect width="400" height="300" fill="#2a5a2a" opacity=".34"/>';
      // かべを はう ツタと コケ
      s += '<path d="M0 0Q40 60 10 120T30 240T0 300" stroke="#5a9a3a" stroke-width="7" fill="none"/><path d="M400 0Q360 70 392 140T370 260T400 300" stroke="#5a9a3a" stroke-width="7" fill="none"/>';
      for (i = 0; i < 8; i++) { var lx = i < 4 ? 18 + (i % 2) * 14 : 382 - (i % 2) * 14, ly = 40 + (i % 4) * 66; s += '<ellipse cx="' + lx + '" cy="' + ly + '" rx="10" ry="6" fill="#7ac84a"' + O2 + ' transform="rotate(' + (i % 2 ? 30 : -30) + ' ' + lx + ' ' + ly + ')"/>'; }
      // 床は コケ。左右に 大小の キノコの 森
      s += '<path d="M0 306Q100 292 200 304T400 302V400H0Z" fill="#6aa84a" opacity=".85"' + O2 + '/>';
      [[30, 320, 1.6], [86, 300, 1.1], [130, 340, 0.7], [370, 322, 1.7], [318, 302, 1.0], [272, 344, 0.7], [56, 372, 0.8], [348, 376, 0.9]].forEach(function (m, k) {
        var sc = m[2], cc = k % 3 === 0 ? c : k % 3 === 1 ? '#ff6a5a' : '#f0d8a8';
        s += '<g transform="translate(' + m[0] + ' ' + m[1] + ') scale(' + sc + ')"><path d="M-7 0V-24H7V0Z" fill="#fff6e0"' + O2 + '/><path d="M-26-22Q-26-50 0-52Q26-50 26-22Z" fill="' + cc + '"' + O2 + '/><circle cx="-10" cy="-36" r="4" fill="#fff"/><circle cx="8" cy="-40" r="5" fill="#fff"/><circle cx="14" cy="-28" r="3" fill="#fff"/></g>';
      });
      for (i = 0; i < 9; i++) { x = 30 + (i * 47) % 340; y = 60 + (i * 71) % 220; s += '<circle cx="' + x + '" cy="' + y + '" r="3.2" fill="#eaff8a">' + an('opacity', '1;.1;1', 1.8 + i * 0.3) + (A ? '<animateTransform attributeName="transform" type="translate" values="0 0;' + (i % 2 ? 8 : -8) + ' -10;0 0" dur="' + (4 + i * 0.5) + 's" repeatCount="indefinite"/>' : '') + '</circle>'; }
      break;
    case 'mecha':
      s += '<rect width="400" height="400" fill="#1a2a3a" opacity=".38"/>';
      // かべの 回路(光が 流れる)
      var cp = 'M0 60H60V20H140M400 50H330V110H260M0 200H40V150H90M400 210H360V250H300M150 0V36H210M250 0V30';
      s += '<path d="' + cp + '" stroke="' + D + '" stroke-width="6" fill="none" stroke-linecap="round"/><path d="' + cp + '" stroke="' + L + '" stroke-width="2.6" fill="none" stroke-dasharray="14 26" stroke-linecap="round">' + an('stroke-dashoffset', '0;-80', 2) + '</path>';
      [[60, 20], [140, 20], [330, 110], [260, 110], [90, 150], [300, 250], [210, 36]].forEach(function (q, k) { s += '<circle cx="' + q[0] + '" cy="' + q[1] + '" r="6" fill="' + L + '"' + O2 + '>' + an('opacity', '1;.35;1', 1.2 + k * 0.3) + '</circle>'; });
      // かべの パネルと モニター
      s += '<rect x="8" y="230" width="50" height="60" rx="5" fill="#8a9aa8"' + O2 + '/><rect x="16" y="240" width="34" height="22" rx="3" fill="#1a2a3a"/><path d="M19 256L26 248L32 254L40 244L47 250" stroke="' + L + '" stroke-width="2" fill="none"/><circle cx="24" cy="276" r="4" fill="#ff5a5a"/><circle cx="38" cy="276" r="4" fill="#7aff5a"/>';
      s += '<rect x="342" y="226" width="50" height="64" rx="5" fill="#8a9aa8"' + O2 + '/><path d="M350 236H384M350 248H384M350 260H384M350 272H384" stroke="#5a6a7a" stroke-width="4"/>';
      // 光る 格子の 床
      s += '<path d="M0 304H400V400H0Z" fill="#2a3a4a" opacity=".8"' + O2 + '/>';
      for (i = 0; i < 5; i++) s += '<path d="M0 ' + (314 + i * 20) + 'H400" stroke="' + L + '" stroke-width="1.6" opacity=".6"/>';
      for (i = -4; i <= 4; i++) s += '<path d="M' + (200 + i * 30) + ' 304L' + (200 + i * 70) + ' 400" stroke="' + L + '" stroke-width="1.6" opacity=".6"/>';
      s += '<rect x="0" y="304" width="400" height="96" fill="' + c + '" opacity=".2">' + an('opacity', '.1;.32;.1', 2.4) + '</rect>';
      break;
    case 'gas':
      s += '<rect width="400" height="400" fill="' + L + '" opacity=".4"/>';
      // ゆっくり 流れる 雲(天井と 床)
      var cloud = function (cx, cy, k, col, op) { return '<g opacity="' + op + '">' + (A ? '<animateTransform attributeName="transform" type="translate" values="0 0;' + (k % 2 ? 14 : -14) + ' 0;0 0" dur="' + (6 + k) + 's" repeatCount="indefinite"/>' : '') + '<path d="M' + (cx - 50) + ' ' + cy + 'Q' + (cx - 54) + ' ' + (cy - 24) + ' ' + (cx - 28) + ' ' + (cy - 22) + 'Q' + (cx - 20) + ' ' + (cy - 44) + ' ' + cx + ' ' + (cy - 38) + 'Q' + (cx + 24) + ' ' + (cy - 48) + ' ' + (cx + 32) + ' ' + (cy - 22) + 'Q' + (cx + 56) + ' ' + (cy - 22) + ' ' + (cx + 50) + ' ' + cy + 'Z" fill="' + col + '"' + O2 + '/></g>'; };
      s += cloud(60, 60, 0, '#fff', 0.85) + cloud(330, 50, 1, L, 0.9) + cloud(200, 36, 2, '#fff', 0.6) + cloud(20, 200, 3, L, 0.7) + cloud(388, 190, 4, '#fff', 0.7);
      s += '<path d="M0 290Q30 262 70 280Q110 256 150 282Q200 262 250 282Q290 258 330 280Q370 262 400 284V400H0Z" fill="#fff" opacity=".8"' + O2 + '/><path d="M0 330Q60 312 120 330T240 330T400 326V400H0Z" fill="' + L + '" opacity=".7"/>';
      // ちいさな いなずま
      s += '<path d="M118 70L108 96H118L110 120L132 88H120L128 70Z" fill="#ffe84a"' + O2 + '>' + an('opacity', '0;0;1;0;1;0', 4) + '</path><path d="M300 74L292 96H300L294 114L312 88H302L308 74Z" fill="#ffe84a"' + O2 + '>' + an('opacity', '0;1;0;0;0;0', 5) + '</path>';
      break;
    case 'kessho':
      s += '<rect width="400" height="400" fill="#1a2a5a" opacity=".38"/>';
      // かべと 床から 生える 結晶
      var cry = function (x, y, h, w, rot, col) { return '<g transform="translate(' + x + ' ' + y + ') rotate(' + rot + ')"><path d="M' + (-w) + ' 0L' + (-w) + ' ' + (-h * 0.7) + 'L0 ' + (-h) + 'L' + w + ' ' + (-h * 0.7) + 'L' + w + ' 0Z" fill="' + col + '" opacity=".9"' + O2 + '/><path d="M0 0V' + (-h) + 'M' + (-w) + ' ' + (-h * 0.7) + 'L' + w + ' ' + (-h * 0.7) + '" stroke="#fff" stroke-width="1.6" opacity=".6"/><path d="M' + (-w * 0.6) + ' ' + (-h * 0.2) + 'L' + (-w * 0.6) + ' ' + (-h * 0.62) + '" stroke="#fff" stroke-width="3" opacity=".7"/></g>'; };
      s += cry(20, 310, 120, 16, 8, L) + cry(50, 316, 80, 12, 18, c) + cry(4, 200, 60, 10, 70, c) + cry(380, 310, 130, 17, -8, L) + cry(350, 318, 84, 12, -20, c) + cry(396, 180, 66, 10, -70, L);
      s += cry(110, 352, 50, 10, -10, c) + cry(300, 356, 54, 10, 12, L) + cry(200, 8, 50, 12, 180, L) + cry(150, 4, 34, 8, 175, c) + cry(260, 4, 38, 8, 185, c);
      s += '<path d="M0 306H400V400H0Z" fill="' + mix(c, '#1a2a5a', 0.4) + '" opacity=".55"/><path d="M0 306L60 400M90 306L120 400M200 306V400M310 306L280 400M400 306L340 400" stroke="#fff" stroke-width="1.4" opacity=".35"/>';
      for (i = 0; i < 8; i++) s += tw(40 + (i * 53) % 330, 60 + (i * 67) % 260, 5 + (i % 3) * 2, i);
      break;
    case 'mushi':
      s += '<rect width="400" height="300" fill="#ffe08a" opacity=".3"/>';
      // かべの ハチの巣もよう
      for (i = 0; i < 12; i++) { var hx0 = (i % 2 ? 28 : 8) + (i < 6 ? 0 : 352), hy0 = 30 + Math.floor(i % 6) * 40; s += '<path d="M' + hx0 + ' ' + hy0 + 'l12-7l12 7v14l-12 7l-12-7Z" fill="' + (i % 3 ? '#ffd23a' : c) + '" opacity=".8"' + O2 + '/>'; }
      // 大きな 葉っぱと 花
      s += '<path d="M0 300Q40 220 110 236Q70 270 60 300Z" fill="#5aa83a"' + O2 + '/><path d="M400 300Q360 214 290 232Q330 266 340 300Z" fill="#5aa83a"' + O2 + '/>';
      s += '<path d="M0 306Q100 292 200 304T400 302V400H0Z" fill="#8ac85a" opacity=".85"' + O2 + '/>';
      [[44, 346, '#ff8ac0'], [356, 350, '#fff'], [110, 378, c], [292, 380, '#ffd23a']].forEach(function (f) { s += '<g transform="translate(' + f[0] + ' ' + f[1] + ')">' + [0, 1, 2, 3, 4].map(function (k) { return '<ellipse rx="6" ry="11" cy="-9" fill="' + f[2] + '"' + O2 + ' transform="rotate(' + k * 72 + ')"/>'; }).join('') + '<circle r="5" fill="#ffb02a"' + O2 + '/></g>'; });
      // 部屋を 飛びまわる ちょうちょ(その子の 色)
      [[70, 120, 0], [330, 100, 1], [200, 60, 2], [300, 200, 3]].forEach(function (b) {
        s += '<g transform="translate(' + b[0] + ' ' + b[1] + ')"><g>' + (A ? '<animateTransform attributeName="transform" type="translate" values="0 0;' + (b[2] % 2 ? -18 : 18) + ' -12;0 0" dur="' + (3 + b[2]) + 's" repeatCount="indefinite"/>' : '') +
          '<path d="M0 0Q-16-16-14 2Q-12 10 0 2Z" fill="' + (b[2] % 2 ? c : L) + '"' + O2 + '/><path d="M0 0Q16-16 14 2Q12 10 0 2Z" fill="' + (b[2] % 2 ? c : L) + '"' + O2 + '/><path d="M0-4V6" stroke="#3a2450" stroke-width="2.4" stroke-linecap="round"/></g></g>';
      });
      break;
  }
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
  // 奥の 層(うすく 小さく)・光
  var FAR = {
    numenume: bgRay(90, 130, 60, 200, 300, '#e8ffb0', 0.12) + bgRay(250, 280, 230, 330, 300, '#e8ffb0', 0.1) + '<ellipse cx="200" cy="300" rx="220" ry="60" fill="#5a9a3a" opacity=".35"/>' + [40, 120, 210, 290, 370].map(function (x, k) { return '<circle cx="' + x + '" cy="' + (150 + k % 2 * 40) + '" r="3" fill="#c8ff7a"' + (A ? '><animate attributeName="opacity" values="1;.2;1" dur="' + (2 + k * 0.4) + 's" repeatCount="indefinite"/></circle>' : '/>'); }).join(''),
    medama: [70, 170, 270, 360].map(function (x) { return '<rect x="' + (x - 16) + '" y="90" width="32" height="210" rx="16" fill="' + mix(P[2], P[0], 0.5) + '" opacity=".7"/>'; }).join('') + '<ellipse cx="200" cy="300" rx="240" ry="40" fill="' + P[1] + '" opacity=".14"/>',
    shokushu: bgRay(60, 110, 10, 170, 300, '#bfe8ff', 0.14) + bgRay(220, 250, 200, 300, 300, '#bfe8ff', 0.1) + [30, 130, 250, 350].map(function (x) { return '<path d="M' + x + ' 300C' + (x - 10) + ' 250 ' + (x + 16) + ' 220 ' + x + ' 180" stroke="' + mix(P[1], P[0], 0.6) + '" stroke-width="9" fill="none" stroke-linecap="round"/>'; }).join(''),
    kinoko: [[130, 250, 36], [270, 240, 44], [20, 240, 30], [380, 250, 30]].map(function (q) { return '<rect x="' + (q[0] - 6) + '" y="' + q[1] + '" width="12" height="' + (300 - q[1]) + '" fill="' + mix(P[2], '#fff6e0', 0.3) + '"/><path d="M' + (q[0] - q[2]) + ' ' + q[1] + 'C' + (q[0] - q[2]) + ' ' + (q[1] - q[2]) + ' ' + (q[0] + q[2]) + ' ' + (q[1] - q[2]) + ' ' + (q[0] + q[2]) + ' ' + q[1] + 'Z" fill="' + mix(P[2], '#c86a4a', 0.4) + '" opacity=".8"/>'; }).join('') + bgRay(180, 220, 150, 260, 300, '#fff6a8', 0.1),
    mecha: '<path d="M0 200H400M0 220H400" stroke="#3a3a4a" stroke-width="10"/><path d="M60 0V250M340 0V250" stroke="#3a3a4a" stroke-width="12"/><circle cx="60" cy="200" r="10" fill="#5a5a6a"/><circle cx="340" cy="200" r="10" fill="#5a5a6a"/>' + '<circle cx="150" cy="200" r="70" fill="none" stroke="' + mix(P[1], P[0], 0.6) + '" stroke-width="10" stroke-dasharray="8 10"/>',
    gas: '<ellipse cx="80" cy="150" rx="70" ry="20" fill="#fff" opacity=".35"/><ellipse cx="300" cy="120" rx="90" ry="22" fill="#fff" opacity=".3"/>' + '<g><path d="M150 170q30-14 60 0l-10 18h-40Z" fill="#8ac86a"' + BO2 + '/><path d="M160 188l20 22l20-22Z" fill="#a8885a"' + BO2 + '/><path d="M180 170V150" stroke="#5a8a3a" stroke-width="3"/><circle cx="180" cy="146" r="8" fill="#7ae84a"' + BO2 + '/>' + (A ? '<animateTransform attributeName="transform" type="translate" values="0 0;0 -6;0 0" dur="5s" repeatCount="indefinite"/>' : '') + '</g>',
    kessho: [[60, 300, 18, 70], [180, 300, 14, 60], [240, 300, 16, 80], [350, 300, 20, 90]].map(function (q) { return '<path d="M' + (q[0] - q[2]) + ' ' + q[1] + 'L' + q[0] + ' ' + (q[1] - q[3]) + 'L' + (q[0] + q[2]) + ' ' + q[1] + 'Z" fill="' + mix(P[1], P[0], 0.55) + '" opacity=".8"/>'; }).join('') + '<circle cx="300" cy="230" r="60" fill="' + P[1] + '" opacity=".12"/><circle cx="90" cy="200" r="50" fill="' + P[1] + '" opacity=".1"/>',
    mushi: bgRay(100, 140, 60, 220, 300, '#fff6a0', 0.18) + bgRay(260, 290, 240, 340, 300, '#fff6a0', 0.14) + [[60, 40], [180, 20], [320, 50]].map(function (q) { return '<path d="M' + q[0] + ' 0V' + q[1] + 'q-6 12 0 18q6-6 0-18" fill="#ffb02e" stroke="#a8781a" stroke-width="2"/>'; }).join('')
  };
  if (kei !== 'mushi') s += FAR[kei] || '';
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
  // 手前の 層(床の 小物・小さな 生き物)
  var CC = { numenume: '#9ae84a', medama: '#ff9ad0', shokushu: '#c89aff', kinoko: '#ffb07a', mecha: '#a8c8e0', gas: '#ffffff', kessho: '#9ae8ff', mushi: '#ffd23a' }[kei], NEAR = '';
  if (kei === 'numenume') NEAR = '<ellipse cx="110" cy="346" rx="50" ry="9" fill="#7be04f" opacity=".6"/><ellipse cx="96" cy="343" rx="12" ry="2.4" fill="#fff" opacity=".6"/><ellipse cx="300" cy="368" rx="40" ry="7" fill="#7be04f" opacity=".5"/><path d="M40 400C40 350 70 330 90 350C100 330 120 360 110 400Z" fill="#2a6a2a"' + BO2 + '/><path d="M360 400C350 356 330 340 310 360C300 346 290 380 300 400Z" fill="#2a6a2a"' + BO2 + '/>';
  else if (kei === 'medama') NEAR = [[70, 360, 30], [330, 350, 40], [290, 386, 22]].map(function (q, k) { return '<path d="M' + q[0] + ' 400Q' + (q[0] - 6) + ' ' + (q[1] + 10) + ' ' + q[0] + ' ' + (q[1] - q[2] + 20) + '" stroke="#5a2a6a" stroke-width="5" fill="none"/><circle cx="' + q[0] + '" cy="' + (q[1] - q[2] + 14) + '" r="9" fill="#fff"' + BO2 + '/><circle cx="' + (q[0] + 1) + '" cy="' + (q[1] - q[2] + 15) + '" r="4.4" fill="' + P[1] + '"/><circle cx="' + (q[0] + 1) + '" cy="' + (q[1] - q[2] + 15) + '" r="2" fill="#1a0a2a"/>'; }).join('');
  else if (kei === 'shokushu') NEAR = '<path d="M50 400C50 370 30 350 44 330M50 400C56 368 80 356 72 336M50 400C60 380 90 384 96 366" stroke="#ff7a8a" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M310 394q10-20 24 0Z" fill="#fff0d8"' + BO2 + '/><path d="M316 392l4-10M324 392l0-12M332 392l-3-10" stroke="#e0b088" stroke-width="2"/><path d="' + starPath(250, 380, 12, 5) + '" fill="#ffb02e"' + BO2 + '/>';
  else if (kei === 'kinoko') NEAR = [40, 70, 300, 330, 356].map(function (x, k) { return '<path d="M' + x + ' 400l-6-' + (18 + k % 2 * 8) + 'M' + x + ' 400l4-' + (22 + k % 3 * 6) + 'M' + x + ' 400l10-' + (14 + k % 2 * 6) + '" stroke="#4a8a2a" stroke-width="3" stroke-linecap="round"/>'; }).join('') + '<rect x="78" y="368" width="10" height="30" fill="#fff6e0"' + BO2 + '/><path d="M64 370C64 350 102 350 102 370Z" fill="#ff6a4a"' + BO2 + '/><circle cx="76" cy="360" r="3" fill="#fff"/><rect x="318" y="374" width="8" height="24" fill="#fff6e0"' + BO2 + '/><path d="M306 376C306 360 338 360 338 376Z" fill="#c86aff"' + BO2 + '/>';
  else if (kei === 'mecha') NEAR = '<rect x="0" y="330" width="400" height="16" fill="#3a3a4a"/>' + [0, 1, 2].map(function (k) { return '<rect x="' + (60 + k * 120) + '" y="314" width="26" height="18" rx="2" fill="#c8a070"' + BO2 + '>' + (A ? '<animate attributeName="x" values="' + (60 + k * 120) + ';' + (180 + k * 120) + '" dur="6s" repeatCount="indefinite"/>' : '') + '</rect>'; }).join('') + '<path d="M40 400q20-30 50-20t40-10" stroke="#ffb02e" stroke-width="6" fill="none"/><circle cx="330" cy="384" r="10" fill="#8a8a9a"' + BO2 + '/><path d="M324 384h12M330 378v12" stroke="#5a5a6a" stroke-width="3"/>';
  else if (kei === 'gas') NEAR = '<circle cx="60" cy="400" r="40" fill="#fff"' + BO2 + '/><circle cx="100" cy="410" r="34" fill="#fff"' + BO2 + '/><circle cx="340" cy="404" r="40" fill="#fff"' + BO2 + '/>' + [[80, 80], [160, 50], [260, 100], [360, 160]].map(function (q) { return spark(q[0], q[1], 4, '#fffbe0'); }).join('');
  else if (kei === 'kessho') NEAR = '<path d="M40 400L52 340L66 330L72 400ZM68 400L84 356L96 360L94 400Z" fill="' + P[1] + '" fill-opacity=".75"' + BO2 + '/><path d="M310 400L326 350L338 352L340 400ZM336 400L352 330L366 336L362 400Z" fill="' + P[1] + '" fill-opacity=".75"' + BO2 + '/><ellipse cx="200" cy="360" rx="120" ry="10" fill="' + P[1] + '" opacity=".15"/>' + [[100, 200], [300, 160], [200, 120]].map(function (q, k) { return '<circle cx="' + q[0] + '" cy="' + q[1] + '" r="2.4" fill="#fff"' + (A ? '><animate attributeName="opacity" values="1;.2;1" dur="' + (1.6 + k * 0.5) + 's" repeatCount="indefinite"/></circle>' : '/>'); }).join('');
  else if (kei === 'mushi') NEAR = [[60, 370, '#ff9ac0'], [96, 386, '#fff'], [320, 376, '#ffd23a'], [350, 392, '#c89aff']].map(function (q) { return '<path d="M' + q[0] + ' 400V' + (q[1] + 8) + '" stroke="#4a8a2a" stroke-width="3"/>' + [0, 72, 144, 216, 288].map(function (r) { return '<ellipse cx="' + q[0] + '" cy="' + (q[1] - 6) + '" rx="4" ry="7" transform="rotate(' + r + ' ' + q[0] + ' ' + q[1] + ')" fill="' + q[2] + '"' + BO2 + '/>'; }).join('') + '<circle cx="' + q[0] + '" cy="' + q[1] + '" r="3.4" fill="#ffb02e"/>'; }).join('');
  if (kei === 'mushi') NEAR = FAR.mushi + NEAR;   // 蜂の巣の 前に 光と はちみつ
  s += NEAR + bgCritter(kei === 'gas' ? 110 : 120, 334, 1.9, CC, A, 0) + bgCritter(292, 322, 1.4, CC, A, 2) + (kei === 'gas' || kei === 'mushi' ? bgCritter(250, 130, 1.2, CC, A, 1) : '');
  s += bgShade(uid, 300);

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
