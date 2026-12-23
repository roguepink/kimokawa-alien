/* grow.js — 育ちレベル(Lv1〜100)。レベルが 上がるたびに 見た目が 1つ かわる。
 * 変化の じゅんばんは 種の ID・系とう・変異・性格 から 決まる(同じ種でも 育て方で 道すじが 分かれる)。
 * 幼体 Lv1〜9 → 変態中 Lv10〜24 → 成体 Lv25〜(変異が 決まる)→ 覚醒体 Lv50 → 伝説体 Lv75 → 究極体 Lv100 */
'use strict';

var LV_MAX = 100;
var LV_MS = [10, 25, 50, 75, 100];   // 節目(大きな 変身)
var LV_MS_NAME = { 10: '変態', 25: '成体', 50: '覚醒体', 75: '伝説体', 100: '究極体' };
var LV_MS_TITLE = { 10: 'さなぎ見習い', 25: '一人前エイリアン', 50: '目ざめし者', 75: '伝説の宇宙生物', 100: '究極の宇宙生物' };

/* そのレベルに なるまでの 経験(合計)。Lv10=40 Lv25=200 は むかしの 成長と 同じ。Lv100 は 数か月 */
function lvExp(lv) {
  if (lv <= 1) return 0;
  if (lv <= 10) return (lv - 1) * 40 / 9;
  if (lv <= 25) return 40 + (lv - 10) * 160 / 15;
  return 200 + 5200 * Math.pow((lv - 25) / 75, 1.5);
}
function lvFromExp(e) { for (var l = LV_MAX; l > 1; l--) if (e >= lvExp(l) - 1e-6) return l; return 1; }
function stageOfLv(lv) { return lv >= 25 ? 2 : lv >= 10 ? 1 : 0; }
function lvName(p) {
  if (p.stage < 0) return 'たまご';
  var l = p.lv || 1;
  return l >= 100 ? '究極体' : l >= 75 ? '伝説体' : l >= 50 ? '覚醒体' : l >= 25 ? '成体' : l >= 10 ? '変態中' : '幼体';
}
function lvProg(p) {   // 次の レベルまでの 進み(0〜1)
  var l = p.lv || 1; if (l >= LV_MAX) return 1;
  var a = lvExp(l), b = lvExp(l + 1); return Math.max(0, Math.min(1, (p.exp - a) / (b - a)));
}
function nextMs(lv) { for (var i = 0; i < LV_MS.length; i++) if (LV_MS[i] > lv) return LV_MS[i]; return 0; }

/* 変化の 種類: [id, 最大, 幼いうちに 出せる数, ことば(段ごと)] */
var LV_TYPES = [
  ['kira', 2, 2, ['目がキラキラになった', '目のキラキラがふえた']],
  ['cheek', 2, 1, ['ほっぺがぽっと赤くなった', 'ほっぺがもっと赤くなった']],
  ['lash', 1, 1, ['まつげが生えた']],
  ['freck', 2, 2, ['そばかすが出てきた', 'そばかすがふえた']],
  ['hair', 3, 2, ['頭に毛がちょろっと生えた', '毛がのびた', '毛がボサボサになった']],
  ['drool', 3, 2, ['よだれが出るようになった', 'よだれがのびた', 'よだれが止まらなくなった']],
  ['tongue', 2, 1, ['舌が出しっぱなしになった', '舌が長く、先がわかれた']],
  ['spot', 7, 3, ['もようが出てきた', 'もようがふえた', 'もようが大きくなった', 'もようがまたふえた', 'もようが全身に広がった', 'もようがこくなった', 'もようが育ちきった']],
  ['deep', 9, 3, ['色が少し深くなった', '色がこくなった', '色がさらにこくなった', '色にツヤが出た', '色があざやかになった', '色がすごみを帯びた', '色がさらに深まった', '色に深みが出た', 'その子だけの色になった']],
  ['sig', 30, 2, []],   // 系とうの しるし(ことばは SIG_TEXT)
  ['size', 3, 2, ['からだが少し大きくなった', 'またひと回り大きくなった', 'ずっしり大きくなった', '部屋がせまく感じる大きさに']],
  ['eyeX', 5, 1, ['からだに目が1つ生えた', '目がもう1つふえた', '目がまたふえた', '目が4つめ…', '目が5つめ!']],
  ['ant', 3, 1, ['アンテナが生えた', 'アンテナの先が光りだした', 'アンテナが2本になった']],
  ['tent', 5, 1, ['小さな触手が生えた', '触手がのびた', '触手がふえた', '触手が太くなった', '触手がうねうね4本に']],
  ['iboG', 4, 1, ['イボが光りだした', '光るイボがふえた', 'イボがまぶしくなった', '光るイボがあちこちに']],
  ['horn', 4, 0, ['小さな角が生えた', '角がのびた', '角が立派になった', '角がりっぱにねじれた']],
  ['spike', 4, 0, ['背中にトゲが出た', 'トゲがふえた', 'トゲがとがった', 'トゲがずらりとならんだ']],
  ['tail', 4, 0, ['しっぽが生えた', 'しっぽがのびた', 'しっぽの先がかわった', 'しっぽがくるんと長くなった']],
  ['wing', 4, 0, ['小さな羽が生えた', '羽が大きくなった', '羽がすけてきれいになった', '羽が立派になった']],
  ['aura', 4, 0, ['まわりがぼんやり光りだした', 'オーラが強くなった', 'オーラが広がった', 'オーラがうずをまいた']],
  ['suke', 3, 0, ['からだが少し透けてきた', 'もっと透けてきた', '中まで見えるほど透けた']],
  ['glowL', 3, 0, ['りんかくが光りだした', 'りんかくの光が強くなった', 'りんかくがまぶしく光る']],
  ['orbit', 4, 0, ['まわりを小さな星が回りだした', '回る星がふえた', '小さな月も回りだした', '小さな惑星まで回りだした']],
  ['emit', 4, 0, ['頭からあわが出るようになった', 'あわがふえた', 'あわが光りだした', 'あわがたくさん出る']],
  ['gem', 3, 0, ['おでこに宝石が出てきた', '宝石が光りだした', '宝石が大きくなった']],
  ['ring', 2, 0, ['からだに輪っかができた', '輪っかが2本になった']],
  ['sprout', 4, 0, ['頭から何か生えてきた', '頭の物が大きくなった', '頭の物がふえた', '頭の物が花ひらいた']],
  ['vein', 3, 0, ['血管がうき出た', '血管がドクドクしてきた', '血管が光りだした']],
  ['mouthX', 1, 0, ['おなかに口がもう1つできた']],
  ['heartB', 1, 0, ['胸の中のハートが見えるようになった']],
  ['band', 1, 0, ['ばんそうこうを貼るようになった(どこかでぶつけた)'], 'genki'],
  /* 変異だけの 変化 */
  ['belly', 3, 0, ['おなかがぽっこりしてきた', 'おなかがもっと出てきた', 'おなかがたぷんたぷんに'], 'puni'],
  ['armor', 3, 0, ['からだに殻のよろいができた', 'よろいが厚くなった', 'よろいにトゲがついた'], 'hero'],
  ['petal', 3, 0, ['光の花びらがまいだした', '花びらがふえた', '花びらが虹色になった'], 'hime'],
  /* 性格だけの 変化 */
  ['bolt', 2, 0, ['いなずまのもようが出た', 'いなずまが光りだした'], 'genki'],
  ['crumb', 2, 0, ['口のまわりに食べかすがついている', '食べかすがふえた'], 'kuishinbo'],
  ['hearts', 2, 0, ['からだにハートのもようが出た', 'ハートがふえた'], 'amaenbo'],
  ['shine', 2, 0, ['からだがつやつやになった', 'つやつやがまぶしい'], 'kireizuki'],
  ['cap', 2, 0, ['ナイトキャップをかぶるようになった', 'ナイトキャップに星がついた'], 'nonbiri']
];
var LV_T = {}; LV_TYPES.forEach(function (t) { LV_T[t[0]] = t; });
/* 大きな 飾り(目立つもの)。1ぴきに 3種類まで。系とう・変異・性格に 合うものと、種ごとの 1つだけ。 */
var LV_BIG = { wing: 1, aura: 1, orbit: 1, ring: 1, horn: 1, spike: 1, tail: 1, tent: 1, sprout: 1, gem: 1, cap: 1, band: 1, petal: 1, emit: 1, ant: 1, armor: 1 };
var LV_EXTRA = ['horn', 'spike', 'tail', 'ant', 'emit', 'sprout', 'tent'];
/* 系とうの しるしの ことば(n 回め)と 節目 50/75/100 の ことば */
var SIG_TEXT = {
  numenume: { t: ['からだのぬめりが増えた', '足もとに小さな水たまりができた', '水たまりが広がった', 'しずくがたれるようになった', 'ぬめりのあわが出てきた', '水たまりがもっと広がった', 'からだのすそがとろけてきた', 'ぬめりがつやつや光る', 'とろけた所が床に広がった', 'あわがたくさん出る'],
    ms: ['覚醒した!ぬめりが床に広がりだした', '伝説体になった!すそがとろけて大きな水たまりに', '究極体になった!床ごとぬめぬめの王国に'] },
  medama: { t: ['からだに小さな目がひらいた', '目がもう1つふえた', 'からだの目が大きくなった', '背中から目のついた茎がのびた', '目がまたふえた', '茎の目がふえた', '目がたくさん、こっちを見ている', '茎がのびて目が高くなった', 'からだの目がまたひらいた', '目と目が見つめあう'],
    ms: ['覚醒した!からだじゅうで目がひらきはじめた', '伝説体になった!背中に目の茎が広がった', '究極体になった!全身が目になった'] },
  shokushu: { t: ['頭のうしろから触手が1本のびた', '触手が2本になった', '触手の先がくるんと丸まった', '触手がふえた', '触手に吸ばんがならんだ', '触手が太く長くなった', '触手の先が光りだした', '触手がまたふえた', '触手がうねうね動く', '触手がぴんと立った'],
    ms: ['覚醒した!頭のうしろの触手がうごめきだした', '伝説体になった!触手が冠のように立ち上がった', '究極体になった!触手の王冠が完成した'] },
  kinoko: { t: ['背中に小さなキノコが生えた', 'キノコがもう1本', 'キノコが大きくなった', '足もとにもキノコが生えた', '背中にコケが生えた', 'キノコがまたふえた', '背中に小さな草が出た', 'キノコのかさが広がった', 'ホタルがよってきた', '背中に小さな木が生えた'],
    ms: ['覚醒した!背中のキノコがぐんぐん育ちだした', '伝説体になった!背中が小さな森になった', '究極体になった!森をまるごと背負った'] },
  mecha: { t: ['からだに金属の板がついた', '板にネジがふえた', '肩にアーマーがついた', '板がふえた', '背中から排気管が出た', '光る回路が走りだした', 'アーマーがぶ厚くなった', '背中にメカの羽がついた', '胸のコアが光りだした', 'ジェットの火が強くなった'],
    ms: ['覚醒した!からだのメカがうなりだした', '伝説体になった!背中にジェットを積んで宙にうく', '究極体になった!全身が装甲になった'] },
  gas: { t: ['まわりにもやが出てきた', 'もやが雲になった', '雲が大きくなった', '雲の上にのれるようになった', '小さな雲がうかびだした', '雲の中がピカッと光る', '雲がふくらんだ', '雲がもくもく広がった', '小さな雲がふえた', '雲がからだをつつんだ'],
    ms: ['覚醒した!まわりの雲がふくらみだした', '伝説体になった!大きな雲にのって宙にうく', '究極体になった!空をおおう大きな雲になった'] },
  kessho: { t: ['背中に小さな結晶が出た', '結晶がふえた', 'からだに結晶の面が出てきた', '結晶がのびた', '足もとにも結晶が生えた', 'からだが透きとおってきた', '結晶がまたふえた', '結晶がキラッと光る', '結晶が大きく育った', 'からだの中がきらめく'],
    ms: ['覚醒した!結晶がぐんぐんのびだした', '伝説体になった!からだが水晶のように透きとおった', '究極体になった!水晶の体になった'] },
  mushi: { t: ['からだにしま模様が出た', 'しま模様がこくなった', '背中に羽の芽が出た', '羽の芽がふくらんだ', '羽がひらいた', '羽に模様が出た', '羽が大きくなった', 'ふさふさの触角が生えた', '羽の模様が光りだした', '羽がすきとおった'],
    ms: ['覚醒した!さなぎのからが割れはじめた', '伝説体になった!羽化して大きな羽をひろげた', '究極体になった!羽が光る模様の完全体になった'] }
};
function sigKei(sp) { return SIG_TEXT[sp.kei] ? sp.kei : KEI[sp.id % KEI.length].id; }   // 季節の子は 体の ID から 1つ えらぶ
var LV_BIAS = {
  puni: { size: 3, drool: 2, cheek: 2, freck: 2, tongue: 2, ring: 2, emit: 2, belly: 3 },
  hero: { horn: 3, spike: 3, tent: 2, tail: 2, vein: 2, eyeX: 2, ant: 2, armor: 3 },
  hime: { aura: 3, suke: 3, glowL: 3, orbit: 2, gem: 2, kira: 2, wing: 2, petal: 3 },
  genki: { tail: 2, wing: 2, ant: 2, bolt: 3 }, kuishinbo: { size: 2, drool: 2, tongue: 2, mouthX: 3, crumb: 3 },
  amaenbo: { cheek: 3, lash: 3, heartB: 3, kira: 2, hearts: 3 }, kireizuki: { gem: 2, ring: 2, glowL: 2, kira: 2, shine: 3 },
  nonbiri: { sprout: 2, orbit: 2, emit: 2, hair: 2, cap: 3 },
  numenume: { drool: 2, suke: 2, emit: 2 }, medama: { eyeX: 3, kira: 2 }, shokushu: { tent: 3 }, kinoko: { sprout: 2, spot: 2 },
  mecha: { ant: 3, glowL: 2, iboG: 2 }, gas: { emit: 3, suke: 2, orbit: 2 }, kessho: { glowL: 2, suke: 2, iboG: 1 }, mushi: { tail: 2, spot: 2, ant: 1 }
};
function srng(seed) { var s = seed >>> 0; return function () { s = (s + 0x6D2B79F5) >>> 0; var t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

/* 変化の 道すじ(plan[lv] = { k, n })。
 * 大きな飾りは 3種類まで・その子に 合うものだけ。残りの レベルは「系とうの しるし」と 色・もようが 濃くなる 方へ(その子らしさが 育つ)。 */
var LV_PLAN = {};
function lvPlan(sp, form, pers) {
  var key = sp.id + '|' + (form || '') + '|' + (pers || '');
  if (LV_PLAN[key]) return LV_PLAN[key];
  var plan = [], cnt = {}, lv, r1 = srng(sp.id * 977 + 31), kb = LV_BIAS[sp.kei] || {}, fb = LV_BIAS[form] || {}, pb = LV_BIAS[pers] || {};
  var extra = LV_EXTRA[Math.floor(hsh(sp.id, 4242) * LV_EXTRA.length)];
  function bigOk(k, t) {
    if (!LV_BIG[k]) return true;
    if (!(kb[k] || fb[k] || pb[k] || k === extra || t[4])) return false;
    if (cnt[k]) return true;
    var d = 0; for (var q in cnt) if (LV_BIG[q]) d++;
    return d < 3;
  }
  function pickFrom(rng, early, wfn) {
    var tot = 0, L = [];
    LV_TYPES.forEach(function (t) {
      var k = t[0], c = cnt[k] || 0, cap = early ? t[2] : t[1];
      if (c >= cap) return;
      if (t[4] && t[4] !== form && t[4] !== pers) return;
      if (!bigOk(k, t)) return;
      var w = wfn(k, t); if (w > 0) { L.push([k, w]); tot += w; }
    });
    if (!L.length) return null;
    var x = rng() * tot; for (var i = 0; i < L.length; i++) { x -= L[i][1]; if (x <= 0) return L[i][0]; } return L[L.length - 1][0];
  }
  for (lv = 2; lv <= 24; lv++) {
    if (lv === 10) continue;
    var k = pickFrom(r1, true, function (k) { return k === 'sig' ? 2 : 1 + (kb[k] || 0); });
    if (k) { cnt[k] = (cnt[k] || 0) + 1; plan[lv] = { k: k, n: cnt[k] }; }
  }
  if (form) {
    var r2 = srng(sp.id * 131 + FORM_IDS.indexOf(form) * 7717 + (pers ? pers.charCodeAt(0) * 313 + pers.length * 17 : 0));
    for (lv = 26; lv <= 99; lv++) {
      if (lv === 50 || lv === 75) continue;
      var k2 = pickFrom(r2, false, function (k, t) { return k === 'sig' ? 6 : 1 + (fb[k] || 0) + (pb[k] || 0) + (kb[k] || 0) * 0.6 + (t[4] ? 1 : 0); });
      if (k2) { cnt[k2] = (cnt[k2] || 0) + 1; plan[lv] = { k: k2, n: cnt[k2] }; }
    }
  }
  LV_PLAN[key] = plan;
  return plan;
}
/* その レベルまでの 変化を まとめる(数) */
function lvMods(sp, lv, form, pers) {
  var M = {}, plan = lvPlan(sp, lv > 25 ? form : '', lv > 25 ? pers : ''), l;
  for (l = 2; l <= Math.min(lv, 99); l++) if (plan[l]) M[plan[l].k] = plan[l].n;
  if (lv >= 50) M.m50 = 1; if (lv >= 75) M.m75 = 1; if (lv >= 100) M.m100 = 1;
  M.g = Math.round((M.sig || 0) * 0.66) + (M.m50 ? 6 : 0) + (M.m75 ? 3 : 0) + (M.m100 ? 1 : 0);   // 系とうの しるしの 強さ
  if (sigKei(sp) === 'kessho' && M.g >= 14) M.suke = Math.max(M.suke || 0, M.g >= 22 ? 3 : 2);   // 水晶の 体
  return M;
}
function lvChangeText(sp, lv, form, pers) {
  var ST = SIG_TEXT[sigKei(sp)];
  if (LV_MS_NAME[lv]) return lv === 10 ? 'さなぎ・脱皮の時期に入った!' : lv === 25 ? '成体になった!' : ST.ms[lv === 50 ? 0 : lv === 75 ? 1 : 2];
  var q = lvPlan(sp, lv > 25 ? form : '', lv > 25 ? pers : '')[lv];
  if (!q) return '少し顔つきがかわった';
  if (q.k === 'sig') return ST.t[(q.n - 1) % ST.t.length];
  var t = LV_T[q.k]; return t[3][Math.min(q.n, t[3].length) - 1];
}

/* ---------- 絵に 足す(fuwaSVG から よぶ) ---------- */
function lvTint(sp, n, m100) {   // 色が 深くなる(その子の 色の まま 濃く。金色には しない)
  var o = {}, k; for (k in sp) o[k] = sp[k];
  if (m100) n += 2;
  var h = toHsl(sp.c1), h2 = toHsl(sp.c2);
  o.c1 = fromHsl(h[0] + n * 1.5, Math.min(1, h[1] + n * 0.035), Math.max(0.2, h[2] - n * 0.018));
  o.c2 = fromHsl(h2[0] - n * 1.5, Math.min(1, h2[1] + n * 0.045), Math.min(0.75, Math.max(0.35, h2[2])));
  return o;
}
function lvSpots(sp, B, n, salt) { return bodySpots(sp, B, n, salt, true); }
function lvLayers(sp, B, C, E, H, M, form, uid) {
  var kei = sigKei(sp), G = sigLayers(sp, B, C, E, H, M), g = M.g || 0;
  var R = { back: G.far, clip: '', front: '', s: 1 + 0.045 * Math.min(3, M.size || 0), lift: M.m75 && (kei === 'gas' || kei === 'mushi' || kei === 'mecha') ? 10 : 0 }, A = E.anim, out = C.out, so = ' stroke="' + out + '" stroke-width="3" stroke-linejoin="round"';
  var cy = (B.top + B.bot) / 2, rx = 200 - B.side, n, i;
  /* --- うしろ --- */
  var au = M.aura || 0;
  if (au) R.back += '<ellipse cx="100" cy="' + f1(cy) + '" rx="' + (56 + au * 10) + '" ry="' + (52 + au * 10) + '" fill="url(#' + uid + 'a)" opacity="' + Math.min(1, 0.45 + au * 0.14) + '"/>' +
    (au >= 3 ? '<circle cx="100" cy="' + f1(cy) + '" r="' + (64 + au * 6) + '" fill="none" stroke="' + C.glow + '" stroke-width="2" stroke-dasharray="3 9" opacity=".7">' + (A ? '<animateTransform attributeName="transform" type="rotate" values="0 100 ' + f1(cy) + ';360 100 ' + f1(cy) + '" dur="18s" repeatCount="indefinite"/>' : '') + '</circle>' : '');
  if (M.glowL) R.back += '<g fill="none" stroke="' + C.glow + '" stroke-width="' + (12 + M.glowL * 7) + '" stroke-linejoin="round" opacity="' + (0.16 + M.glowL * 0.1) + '">' + B.s.map(function (q) { return q[0]; }).join('') + '</g>';
  var wg = kei === 'mushi' && g >= 6 ? 0 : M.wing || 0;   // 虫は 羽化の 羽が あるので 出さない
  if (wg) {
    var ws = 0.36 + wg * 0.07, wx = B.side + 14, wy = B.top + 34, st = sp.id % 3, wing;
    if (st === 0) wing = '<path d="M' + wx + ' ' + wy + 'C' + f1(wx - 60 * ws) + ' ' + f1(wy - 70 * ws) + ' ' + f1(wx - 90 * ws) + ' ' + f1(wy - 10 * ws) + ' ' + f1(wx - 40 * ws) + ' ' + f1(wy + 20 * ws) + 'Z" fill="' + mix(C.glow, '#ffffff', 0.5) + '" fill-opacity=".55"' + so + '/><path d="M' + wx + ' ' + (wy + 6) + 'C' + f1(wx - 50 * ws) + ' ' + f1(wy + 10 * ws) + ' ' + f1(wx - 60 * ws) + ' ' + f1(wy + 44 * ws) + ' ' + f1(wx - 20 * ws) + ' ' + f1(wy + 40 * ws) + 'Z" fill="' + mix(C.glow, '#ffffff', 0.6) + '" fill-opacity=".45"' + so + '/>';
    else if (st === 1) wing = '<path d="M' + wx + ' ' + wy + 'L' + f1(wx - 30 * ws) + ' ' + f1(wy - 50 * ws) + 'L' + f1(wx - 80 * ws) + ' ' + f1(wy - 40 * ws) + 'Q' + f1(wx - 70 * ws) + ' ' + f1(wy - 14 * ws) + ' ' + f1(wx - 84 * ws) + ' ' + f1(wy + 4 * ws) + 'Q' + f1(wx - 56 * ws) + ' ' + f1(wy) + ' ' + f1(wx - 50 * ws) + ' ' + f1(wy + 22 * ws) + 'Q' + f1(wx - 30 * ws) + ' ' + f1(wy + 10 * ws) + ' ' + wx + ' ' + (wy + 20) + 'Z" fill="' + C.dark + '"' + so + '/>';
    else wing = [0, 1, 2].map(function (k) { return '<ellipse cx="' + f1(wx - (24 + k * 12) * ws) + '" cy="' + f1(wy - (16 - k * 14) * ws) + '" rx="' + f1(34 * ws) + '" ry="' + f1(11 * ws) + '" transform="rotate(' + (-30 + k * 25) + ' ' + f1(wx - (24 + k * 12) * ws) + ' ' + f1(wy - (16 - k * 14) * ws) + ')" fill="' + mix(C.c2, '#ffffff', 0.3 + k * 0.1) + '"' + so + '/>'; }).join('');
    R.back += '<g>' + wob(wx, wy, 8, 0.9, A) + mirror(wing) + '</g>';
  }
  if (M.tail) {
    n = M.tail; var tx = rx - 8, ty = B.bot - 22, L = 16 + n * 9, ex = tx + L * 0.9, ey = ty - L * 0.7, d = 'M' + tx + ' ' + ty + 'C' + f1(tx + L * 0.7) + ' ' + f1(ty + 10) + ' ' + f1(ex + 6) + ' ' + f1(ty - L * 0.2) + ' ' + f1(ex) + ' ' + f1(ey);
    var tip = n >= 3 ? (sp.kei === 'mecha' ? '<path d="M' + f1(ex - 7) + ' ' + f1(ey + 4) + 'L' + f1(ex) + ' ' + f1(ey - 10) + 'L' + f1(ex + 7) + ' ' + f1(ey + 4) + 'Z" fill="' + C.c2 + '"' + so + '/>' : '<circle cx="' + f1(ex) + '" cy="' + f1(ey) + '" r="' + (4 + n) + '" fill="' + C.c2 + '"' + so + '/>') : '';
    R.back += '<g>' + wob(tx, ty, 10, 1.6, A) + '<path d="' + d + '" stroke="' + out + '" stroke-width="12" fill="none" stroke-linecap="round"/><path d="' + d + '" stroke="' + C.c1 + '" stroke-width="7" fill="none" stroke-linecap="round"/>' + tip + '</g>';
  }
  if (M.spike && !(kei === 'kessho' && g >= 4)) {
    n = M.spike * 2 + 1; var sr = (B.bot - B.top) * 0.5, scy = B.top + sr;
    for (i = 0; i < n; i++) { var a = (-160 + i * 140 / (n - 1)) * Math.PI / 180, bx = 100 + Math.cos(a) * (sr - 4) * 0.95, by = scy + Math.sin(a) * (sr - 4), tl = 10 + M.spike * 3;
      R.back += '<path d="M' + f1(bx + Math.sin(a) * 7) + ' ' + f1(by - Math.cos(a) * 7) + 'L' + f1(bx + Math.cos(a) * tl) + ' ' + f1(by + Math.sin(a) * tl) + 'L' + f1(bx - Math.sin(a) * 7) + ' ' + f1(by + Math.cos(a) * 7) + 'Z" fill="' + C.c2 + '"' + so + '/>'; }
  }
  if (M.tent) {
    n = Math.min(4, Math.ceil(M.tent * 0.8)); var tw = M.tent >= 4 ? 15 : 12;
    for (i = 0; i < n; i++) { var sd = i % 2 ? 1 : -1, row = Math.floor(i / 2), bx2 = sd > 0 ? rx - 14 - row * 12 : B.side + 14 + row * 12, by2 = B.bot - 18 - row * 14, l2 = 26 + M.tent * 6 + row * 4,
      d2 = 'M' + bx2 + ' ' + by2 + 'C' + f1(bx2 + sd * l2 * 0.6) + ' ' + f1(by2 - 10) + ' ' + f1(bx2 + sd * l2 * 0.4) + ' ' + f1(by2 + 20) + ' ' + f1(bx2 + sd * l2) + ' ' + f1(by2 + 8);
      R.back += '<g>' + wob(bx2, by2, 9, 1.8 + i * 0.4, A) + '<path d="' + d2 + '" stroke="' + out + '" stroke-width="' + (tw + 4) + '" fill="none" stroke-linecap="round"/><path d="' + d2 + '" stroke="' + C.c1 + '" stroke-width="' + tw + '" fill="none" stroke-linecap="round"/><circle cx="' + f1(bx2 + sd * l2 * 0.55) + '" cy="' + f1(by2 + 6) + '" r="2.4" fill="' + C.c2l + '"/><circle cx="' + f1(bx2 + sd * l2 * 0.8) + '" cy="' + f1(by2 + 8) + '" r="2" fill="' + C.c2l + '"/></g>';
    }
  }
  if (M.ring) R.back += '<path d="M' + (B.side - 12) + ' ' + f1(cy + 6) + 'A' + (100 - B.side + 12) + ' 16 0 0 1 ' + (rx + 12) + ' ' + f1(cy + 6) + '" stroke="' + C.c2 + '" stroke-width="5" fill="none" opacity=".8"/>' + (M.ring > 1 ? '<path d="M' + (B.side - 22) + ' ' + f1(cy + 16) + 'A' + (100 - B.side + 22) + ' 20 0 0 1 ' + (rx + 22) + ' ' + f1(cy + 16) + '" stroke="' + C.glow + '" stroke-width="3" fill="none" opacity=".7"/>' : '');
  /* --- からだの 中 --- */
  if (M.spot) lvSpots(sp, B, 1 + M.spot, 700).forEach(function (q, k) { var r = 5 + (k % 3) * 2 + M.spot * 0.6; R.clip += '<circle cx="' + f1(q[0]) + '" cy="' + f1(q[1]) + '" r="' + f1(r) + '" fill="' + mix(C.c2, C.out, 0.15) + '" opacity=".5"/><circle cx="' + f1(q[0]) + '" cy="' + f1(q[1]) + '" r="' + f1(r * 0.45) + '" fill="' + C.c2l + '" opacity=".5"/>'; });
  if (M.vein) lvSpots(sp, B, 2 + M.vein, 1300).forEach(function (q, k) { R.clip += '<path d="M' + f1(q[0] - 12) + ' ' + f1(q[1] + 6) + 'q6-10 12-2t12-4M' + f1(q[0]) + ' ' + f1(q[1] + 2) + 'l3 9" stroke="' + (M.vein >= 3 ? C.glow : '#c8365a') + '" stroke-width="2" fill="none" opacity=".55" stroke-linecap="round"/>'; });
  if (M.belly) R.clip += '<ellipse cx="' + H.cx + '" cy="' + (B.bot - 18) + '" rx="' + (22 + M.belly * 7) + '" ry="' + (14 + M.belly * 5) + '" fill="' + C.belly + '" opacity=".7"/><path d="M' + (H.cx - 6) + ' ' + (B.bot - 20) + 'q6 5 12 0" stroke="' + out + '" stroke-width="2" fill="none" opacity=".5"/>';
  if (M.armor) for (i = 0; i < M.armor + 1; i++) R.clip += '<path d="M' + (B.side - 4) + ' ' + (B.top + 30 + i * 18) + 'Q100 ' + (B.top + 12 + i * 18) + ' ' + (rx + 4) + ' ' + (B.top + 30 + i * 18) + '" stroke="' + C.horn + '" stroke-width="6" fill="none" opacity=".75"/>';
  if (M.bolt) R.clip += '<path d="M' + (B.side + 10) + ' ' + (cy - 6) + 'l14 8l8-12l12 14l10-10l12 12" stroke="' + (M.bolt > 1 ? '#fff36a' : C.c2) + '" stroke-width="5" fill="none" stroke-linejoin="round" opacity=".7"/>';
  if (M.hearts) lvSpots(sp, B, M.hearts * 2, 1700).forEach(function (q) { R.clip += '<path d="' + heartPath(q[0], q[1], 0.9) + '" fill="#ff7fa6" opacity=".7"/>'; });
  if (M.shine) R.clip += '<ellipse cx="' + (B.side + 24) + '" cy="' + (B.top + 40) + '" rx="' + (8 + M.shine * 4) + '" ry="' + (16 + M.shine * 6) + '" transform="rotate(25 ' + (B.side + 24) + ' ' + (B.top + 40) + ')" fill="#fff" opacity=".5"/>';
  if (M.heartB) R.clip += '<g><path d="' + heartPath(H.cx + 14, Math.min(B.bot - 20, H.my + 28), 1.4) + '" fill="#ff4f7a" opacity=".6"/>' + (A ? '<animateTransform attributeName="transform" type="scale" additive="sum" values="1;1.04;1" dur=".9s" repeatCount="indefinite"/>' : '') + '</g>';
  R.clip += G.clip;
  /* --- まえ --- */
  var nE = (M.eyeX || 0) + (kei === 'medama' ? Math.min(9, Math.floor(g / 2.5)) : 0), eR = kei === 'medama' ? Math.min(1, g / 28) * 2 : 0;   // 目玉は 全身が 目に
  if (nE) lvSpots(sp, B, nE, 900).forEach(function (q, k) { R.front += eyeOne(q[0], q[1], 6 + (k % 3) * 1.4 + eR, 10 + k, E); });
  if (M.iboG) lvSpots(sp, B, M.iboG + 1, 1100).forEach(function (q, k) { R.front += '<circle cx="' + f1(q[0]) + '" cy="' + f1(q[1]) + '" r="9" fill="' + C.glow + '" opacity=".3"/><circle cx="' + f1(q[0]) + '" cy="' + f1(q[1]) + '" r="4.2" fill="' + mix(C.glow, '#ffffff', 0.3) + '" stroke="' + out + '" stroke-width="1.6">' + (A && !k ? '<animate attributeName="opacity" values="1;.4;1" dur="2s" repeatCount="indefinite"/>' : '') + '</circle>'; });
  if (M.horn) { var hh = 8 + M.horn * 7, hx = form === 'hero' ? 30 : 17;
    R.front += mirror('<path d="M' + (H.cx - hx - 6) + ' ' + (H.top + 10) + 'Q' + (H.cx - hx - 10) + ' ' + (H.top - hh * 0.6) + ' ' + (H.cx - hx - 4 - M.horn * 2) + ' ' + (H.top - hh) + 'Q' + (H.cx - hx + 2) + ' ' + (H.top - hh * 0.4) + ' ' + (H.cx - hx + 6) + ' ' + (H.top + 10) + 'Z" fill="' + C.horn + '"' + so + '/>').replace('translate(200 0)', 'translate(' + 2 * H.cx + ' 0)'); }
  if (M.ant && !(kei === 'mushi' && g >= 16)) { var an = function (dd) { var x1 = H.cx + dd * 6, y1 = H.top + 6, x2 = H.cx + dd * 18, y2 = H.top - 24; return '<g>' + wob(x1, y1, 10, 1.9, A) + '<path d="M' + x1 + ' ' + y1 + 'Q' + (x1 + dd * 2) + ' ' + (y1 - 18) + ' ' + x2 + ' ' + y2 + '" stroke="' + out + '" stroke-width="3" fill="none"/>' + (M.ant >= 2 ? '<circle cx="' + x2 + '" cy="' + y2 + '" r="8" fill="' + C.glow + '" opacity=".35"/>' : '') + '<circle cx="' + x2 + '" cy="' + y2 + '" r="4.4" fill="' + (M.ant >= 2 ? C.glow : C.c2) + '" stroke="' + out + '" stroke-width="2"/></g>'; };
    R.front += an(-1) + (M.ant >= 3 ? an(1) : ''); }
  if (M.sprout) { var sx = H.cx + 16, sy = H.top + 4, ss = 0.5 + M.sprout * 0.18, sk = sp.id % 6, g = '';
    if (sk === 0) g = '<rect x="-3" y="-14" width="6" height="14" fill="#fff6e8"' + so + '/><path d="M-16-12C-16-26 16-26 16-12Z" fill="' + C.c2 + '"' + so + '/><circle cx="-6" cy="-18" r="2.6" fill="#fff"/>' + (M.sprout >= 3 ? '<g transform="translate(-14 -4) scale(.6)"><rect x="-3" y="-14" width="6" height="14" fill="#fff6e8"' + so + '/><path d="M-16-12C-16-26 16-26 16-12Z" fill="' + C.glow + '"' + so + '/></g>' : '');
    else if (sk === 1) g = '<path d="M0 0V-16" stroke="#5aa83a" stroke-width="3"/>' + [0, 72, 144, 216, 288].map(function (r) { return '<ellipse cx="0" cy="-24" rx="5" ry="8" transform="rotate(' + r + ' 0 -18)" fill="' + (M.sprout >= 4 ? '#ff9ad8' : C.c2l) + '"' + so + '/>'; }).join('') + '<circle cx="0" cy="-18" r="4" fill="#ffd23a"/>';
    else if (sk === 2) g = '<path d="M-8 0L-4-22L2-6L6-26L10 0Z" fill="' + mix(C.glow, '#ffffff', 0.4) + '"' + so + '/>';
    else if (sk === 3) g = '<path d="M0 0Q-2-12 0-18" stroke="#5aa83a" stroke-width="3" fill="none"/><path d="M0-14Q-16-22-12-10Q-6-10 0-14Z" fill="#7ad84a"' + so + '/><path d="M0-18Q14-28 14-14Q6-12 0-18Z" fill="#9be84a"' + so + '/>';
    else if (sk === 4) g = '<path d="M-8-6Q-8-18 0-18Q8-18 8-6Z" fill="#bff0ff"' + so + '/><ellipse cx="0" cy="-5" rx="16" ry="5" fill="#a8b0c0"' + so + '/><circle cx="-8" cy="-5" r="1.6" fill="#ff4fd8"/><circle cx="8" cy="-5" r="1.6" fill="#c8ff3a"/>';
    else g = [-8, 0, 8].map(function (x, k) { return '<path d="M' + x * 0.4 + ' 0L' + x + ' ' + (-14 - k % 2 * 6) + '" stroke="' + out + '" stroke-width="2.4"/><circle cx="' + x + '" cy="' + (-14 - k % 2 * 6) + '" r="3.6" fill="' + C.glow + '" stroke="' + out + '" stroke-width="1.6"/>'; }).join('');
    R.front += '<g transform="translate(' + sx + ' ' + sy + ') scale(' + f1(ss * 100) / 100 + ')"><g>' + wob(0, 0, 6, 2.4, A) + g + '</g></g>'; }
  if (M.hair) { for (i = 0; i < M.hair * 2 + 1; i++) { var hx2 = H.cx - M.hair * 5 + i * 5; R.front += '<path d="M' + hx2 + ' ' + (H.top + 4) + 'q' + ((i % 2) * 6 - 3) + ' -' + (8 + M.hair * 3) + ' ' + ((i % 3) - 1) * 5 + ' -' + (12 + M.hair * 4) + '" stroke="' + out + '" stroke-width="2" fill="none" stroke-linecap="round"/>'; } }
  if (M.gem) { var gy = Math.min(B.bot - 22, H.my + 30), gw = 5 + M.gem * 1.6, gc = keiById(sp.kei).col; R.front += (M.gem >= 2 ? '<circle cx="' + H.cx + '" cy="' + gy + '" r="' + f1(gw * 2) + '" fill="' + gc + '" opacity=".3"/>' : '') + '<path d="M' + H.cx + ' ' + f1(gy - gw) + 'L' + f1(H.cx + gw * 0.8) + ' ' + gy + 'L' + H.cx + ' ' + f1(gy + gw) + 'L' + f1(H.cx - gw * 0.8) + ' ' + gy + 'Z" fill="' + gc + '"' + so + '/><path d="M' + f1(H.cx - gw * 0.3) + ' ' + f1(gy - gw * 0.3) + 'l2-2" stroke="#fff" stroke-width="1.6"/>'; }
  if (M.cheek) [-1, 1].forEach(function (dd) { R.front += '<ellipse cx="' + f1(H.cx + dd * (H.ew + 11)) + '" cy="' + f1(H.fy + 13) + '" rx="7" ry="4.2" fill="#ff6f9f" opacity="' + (M.cheek > 1 ? 0.6 : 0.38) + '"/>'; });
  if (M.freck) [-1, 1].forEach(function (dd) { for (var q = 0; q < M.freck * 2 + 1; q++) R.front += '<circle cx="' + f1(H.cx + dd * (H.ew + 4 + q * 3)) + '" cy="' + f1(H.fy + 10 + (q % 2) * 3) + '" r="1.3" fill="' + mix(C.c1, '#5a2a1a', 0.6) + '"/>'; });
  if (M.tongue) R.front += '<path d="M' + (H.cx - 5) + ' ' + (H.my + 2) + 'Q' + (H.cx - 6) + ' ' + (H.my + 12 + M.tongue * 6) + ' ' + H.cx + ' ' + (H.my + 13 + M.tongue * 6) + (M.tongue > 1 ? 'L' + (H.cx + 2) + ' ' + (H.my + 9 + M.tongue * 6) + 'L' + (H.cx + 4) + ' ' + (H.my + 14 + M.tongue * 6) : '') + 'Q' + (H.cx + 7) + ' ' + (H.my + 10 + M.tongue * 6) + ' ' + (H.cx + 5) + ' ' + (H.my + 2) + 'Z" fill="#ff6f9f" stroke="' + out + '" stroke-width="2.2"/>';
  if (M.drool) R.front += '<path d="M' + (H.cx - 12) + ' ' + (H.my + 2) + 'q-1 ' + (6 + M.drool * 7) + ' 1 ' + (8 + M.drool * 9) + '" stroke="#bff4ff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".9"/><circle cx="' + (H.cx - 11) + '" cy="' + (H.my + 12 + M.drool * 9) + '" r="3" fill="#d8f8ff" stroke="' + out + '" stroke-width="1.2"/>';
  if (M.crumb) [[-14, 6], [12, 8], [-6, 12], [16, 2]].slice(0, M.crumb * 2).forEach(function (q) { R.front += '<rect x="' + (H.cx + q[0]) + '" y="' + (H.my + q[1]) + '" width="3.4" height="3" rx="1" fill="#c88a4a"/>'; });
  if (M.mouthX) { var mx = H.cx + 16, my = Math.min(B.bot - 24, H.my + 34); R.front += '<path d="M' + (mx - 10) + ' ' + my + 'Q' + mx + ' ' + (my + 12) + ' ' + (mx + 10) + ' ' + my + 'Z" fill="#5a1a3a" stroke="' + out + '" stroke-width="2.4"/><path d="M' + (mx - 6) + ' ' + my + 'l2 3l2-3l2 3l2-3" stroke="#fff" stroke-width="1.6" fill="none"/>'; }
  if (M.band) R.front += '<g transform="rotate(-30 ' + (B.side + 24) + ' ' + (B.top + 44) + ')"><rect x="' + (B.side + 12) + '" y="' + (B.top + 40) + '" width="24" height="9" rx="4" fill="#ffd8b0"' + so + '/><rect x="' + (B.side + 20) + '" y="' + (B.top + 41) + '" width="8" height="7" fill="#f0b890"/></g>';
  if (M.ring) R.front += '<path d="M' + (B.side - 12) + ' ' + f1(cy + 6) + 'A' + (100 - B.side + 12) + ' 16 0 0 0 ' + (rx + 12) + ' ' + f1(cy + 6) + '" stroke="' + C.c2 + '" stroke-width="5" fill="none"/>' + (M.ring > 1 ? '<path d="M' + (B.side - 22) + ' ' + f1(cy + 16) + 'A' + (100 - B.side + 22) + ' 20 0 0 0 ' + (rx + 22) + ' ' + f1(cy + 16) + '" stroke="' + C.glow + '" stroke-width="3" fill="none"/>' : '');
  if (M.cap) R.front += '<path d="M' + (H.cx - 24) + ' ' + (H.top + 10) + 'Q' + (H.cx - 18) + ' ' + (H.top - 16) + ' ' + (H.cx + 26) + ' ' + (H.top - 10) + 'Q' + (H.cx + 14) + ' ' + (H.top) + ' ' + (H.cx + 24) + ' ' + (H.top + 10) + 'Z" fill="#7a8aff"' + so + '/><circle cx="' + (H.cx + 28) + '" cy="' + (H.top - 10) + '" r="5" fill="#fff"' + so + '/>' + (M.cap > 1 ? '<path d="' + starPath(H.cx - 4, H.top - 2, 5, 2.2) + '" fill="#fff36a"/>' : '');
  if (M.orbit) { var oo = ''; for (i = 0; i < M.orbit; i++) { var oa = i * Math.PI * 2 / M.orbit, ox = 100 + Math.cos(oa) * 82, oy = B.top + 20 + Math.sin(oa) * 18;
      oo += i < 2 ? '<path d="' + starPath(f1(ox), f1(oy), 6, 2.6) + '" fill="#fff36a" stroke="' + out + '" stroke-width="1.2"/>' : i === 2 ? '<circle cx="' + f1(ox) + '" cy="' + f1(oy) + '" r="5" fill="#fff6d0" stroke="' + out + '" stroke-width="1.4"/>' : '<circle cx="' + f1(ox) + '" cy="' + f1(oy) + '" r="6" fill="#ff9a5a" stroke="' + out + '" stroke-width="1.4"/><ellipse cx="' + f1(ox) + '" cy="' + f1(oy) + '" rx="10" ry="2.6" fill="none" stroke="#ffe08a" stroke-width="1.6"/>'; }
    R.front += '<g>' + (A ? '<animateTransform attributeName="transform" type="translate" values="0 0;-10 3;0 0;10 -3;0 0" dur="6s" repeatCount="indefinite"/>' : '') + oo + '</g>'; }
  if (M.emit) for (i = 0; i < M.emit + 1; i++) { var ex2 = H.cx - 14 + i * 11, ey2 = H.top - 10 - (i % 2) * 14, er = 3 + (i % 3);
    R.front += '<circle cx="' + ex2 + '" cy="' + ey2 + '" r="' + er + '" fill="' + (M.emit >= 3 ? C.glow : '#e8fbff') + '" fill-opacity=".55" stroke="' + out + '" stroke-width="1.2">' + (A ? '<animate attributeName="cy" values="' + ey2 + ';' + (ey2 - 16) + ';' + ey2 + '" dur="' + (2 + i * 0.5) + 's" repeatCount="indefinite"/>' : '') + '</circle>'; }
  if (M.petal) for (i = 0; i < M.petal * 2; i++) { var px = 30 + hsh(sp.id, 2000 + i) * 140, py = 30 + hsh(sp.id, 2100 + i) * 120; R.front += '<ellipse cx="' + f1(px) + '" cy="' + f1(py) + '" rx="4" ry="7" transform="rotate(' + (i * 47) + ' ' + f1(px) + ' ' + f1(py) + ')" fill="' + (M.petal >= 3 ? ['#ff9ad8', '#9ad8ff', '#fff36a'][i % 3] : '#ffe0f4') + '" opacity=".8"/>'; }
  R.back += G.back; R.front += G.front;
  return R;
}

/* ---------- 系とうの しるし(レベルが 上がるほど その系とうらしさが 濃くなる。50/75/100 で 大変身) ----------
 * ぬめぬめ=床に広がる / 目玉=全身が目 / 触手=触手の王冠 / きのこ=森を背負う / メカ=装甲 / ガス=大きな雲 / 結晶=水晶の体 / 虫=羽化
 * どれも 顔の上には かさねない(顔が 主役)。 */
function sigLayers(sp, B, C, E, H, M) {
  var g = M.g || 0, R = { far: '', back: '', clip: '', front: '' };
  if (g < 1) return R;
  var A = E.anim, out = C.out, so = ' stroke="' + out + '" stroke-width="3" stroke-linejoin="round"', so2 = ' stroke="' + out + '" stroke-width="2" stroke-linejoin="round"', t = Math.min(1, g / 28);
  var cy = (B.top + B.bot) / 2, hw = 100 - B.side, hh = (B.bot - B.top) / 2, v = sp.id % 3, i, n, k, q;
  var faceY = H.my + 16;   // これより 下なら 顔に かからない
  function edge(deg, s) { var a = deg * Math.PI / 180; return [100 + Math.cos(a) * hw * (s || 1), cy + Math.sin(a) * hh * (s || 1)]; }
  function puff(x, y, r, fill, st) { return '<circle cx="' + f1(x) + '" cy="' + f1(y) + '" r="' + f1(r) + '" fill="' + fill + '"' + (st || '') + '/>'; }
  switch (sigKei(sp)) {
    case 'numenume': {   // 床に 広がる
      var prx = 42 + t * 50, pry = 6 + t * 7, pc = mix(C.c1, '#ffffff', 0.18);
      R.far += '<ellipse cx="100" cy="187" rx="' + f1(prx) + '" ry="' + f1(pry) + '" fill="' + pc + '"' + so2 + '/>' +
        '<ellipse cx="' + f1(100 - prx * 0.55) + '" cy="185" rx="' + f1(prx * 0.16) + '" ry="2" fill="#fff" opacity=".75"/><ellipse cx="' + f1(100 + prx * 0.62) + '" cy="188" rx="' + f1(prx * 0.08) + '" ry="1.4" fill="#fff" opacity=".6"/>' +
        (M.m75 ? '<ellipse cx="100" cy="187" rx="' + f1(prx + 4) + '" ry="' + f1(pry + 2.4) + '" fill="none" stroke="' + C.glow + '" stroke-width="2.4" opacity=".55"/>' : '');
      if (g >= 9 && B.bot >= 160) {   // すそが とろける
        var sk = 8 + t * 24, y0 = B.bot - 36, L0 = B.side + 6, R0 = 200 - B.side - 6;
        R.far += '<path d="M' + L0 + ' ' + y0 + 'C' + f1(L0 - sk * 0.5) + ' ' + f1(y0 + 16) + ' ' + f1(L0 - sk) + ' 178 ' + f1(L0 - sk - 8) + ' 187L' + f1(R0 + sk + 8) + ' 187C' + f1(R0 + sk) + ' 178 ' + f1(R0 + sk * 0.5) + ' ' + f1(y0 + 16) + ' ' + R0 + ' ' + y0 + 'Z" fill="' + C.c1 + '"' + so + '/>' +
          '<path d="M' + f1(L0 - sk * 0.6) + ' 176q6 4 4 10M' + f1(R0 + sk * 0.7) + ' 174q-5 5-2 12" stroke="#fff" stroke-width="2.4" fill="none" opacity=".55" stroke-linecap="round"/>';
      }
      n = g >= 16 ? 5 : g >= 10 ? 3 : g >= 4 ? 2 : 0;
      [150, 30, 165, 15, 128].slice(0, n).forEach(function (d, k) { var p = edge(d, 0.97), L = 8 + t * 12 + (k % 2) * 3;
        R.front += '<g>' + (A ? '<animateTransform attributeName="transform" type="scale" additive="sum" values="1 1;1 1.12;1 1" dur="' + (2 + k * 0.4) + 's" repeatCount="indefinite"/>' : '') + '<path d="M' + f1(p[0] - 3) + ' ' + f1(p[1]) + 'C' + f1(p[0] - 3) + ' ' + f1(p[1] + L * 0.6) + ' ' + f1(p[0] - 5) + ' ' + f1(p[1] + L) + ' ' + f1(p[0]) + ' ' + f1(p[1] + L + 3) + 'C' + f1(p[0] + 5) + ' ' + f1(p[1] + L) + ' ' + f1(p[0] + 3) + ' ' + f1(p[1] + L * 0.6) + ' ' + f1(p[0] + 3) + ' ' + f1(p[1]) + 'Z" fill="' + pc + '"' + so2 + '/><circle cx="' + f1(p[0] - 1) + '" cy="' + f1(p[1] + L) + '" r="1.2" fill="#fff"/></g>'; });
      n = g >= 20 ? 5 : g >= 12 ? 3 : g >= 6 ? 2 : 0;
      for (i = 0; i < n; i++) { var bx = 100 + (i % 2 ? 1 : -1) * (prx - 10 - i * 6), by = 180 - i * 6, br = 3 + (i % 2) * 1.6;
        R.front += '<circle cx="' + f1(bx) + '" cy="' + f1(by) + '" r="' + f1(br) + '" fill="' + mix(pc, '#ffffff', 0.4) + '" fill-opacity=".7" stroke="' + out + '" stroke-width="1.4">' + (A ? '<animate attributeName="cy" values="' + f1(by) + ';' + f1(by - 14) + ';' + f1(by) + '" dur="' + (2.4 + i * 0.6) + 's" repeatCount="indefinite"/>' : '') + '</circle>'; }
      if (g >= 14) R.clip += '<path d="M' + (B.side + 14) + ' ' + f1(cy + 6) + 'q4 26 22 40" stroke="#fff" stroke-width="5" fill="none" opacity=".35" stroke-linecap="round"/><path d="M' + (200 - B.side - 12) + ' ' + f1(cy + 16) + 'q-2 18-12 28" stroke="#fff" stroke-width="3.4" fill="none" opacity=".3" stroke-linecap="round"/>';
      break;
    }
    case 'medama': {   // 全身が 目(からだの 目は eyeX と いっしょに 描く)。背中から 目の茎
      n = g >= 24 ? 6 : g >= 17 ? 4 : g >= 10 ? 2 : 0;
      var DS = n === 6 ? [-165, -140, -114, -66, -40, -15] : n === 4 ? [-160, -128, -52, -20] : [-150, -30];
      for (k = 0; k < n; k++) { var a = DS[k] * Math.PI / 180, b0 = edge(DS[k], 0.82), L = 26 + t * 22 - (k % 2) * 5, tx = b0[0] + Math.cos(a) * L, ty = Math.max(8, b0[1] + Math.sin(a) * L), r = 7.5 + t * 3 - (k % 2) * 1.4;
        var ds = 'M' + f1(b0[0]) + ' ' + f1(b0[1]) + 'Q' + f1((b0[0] + tx) / 2 + Math.sin(a) * 6) + ' ' + f1((b0[1] + ty) / 2 - Math.cos(a) * 6) + ' ' + f1(tx) + ' ' + f1(ty);
        R.back += '<g>' + wob(b0[0], b0[1], 6, 2.2 + k * 0.3, A) + '<path d="' + ds + '" stroke="' + out + '" stroke-width="8" fill="none" stroke-linecap="round"/><path d="' + ds + '" stroke="' + C.c1 + '" stroke-width="4.6" fill="none" stroke-linecap="round"/>' + eyeOne(tx, ty, r, 30 + k, E) + '</g>'; }
      if (g >= 20) R.clip += '<g opacity=".28">' + [0, 1, 2].map(function (k) { return '<circle cx="100" cy="' + f1(B.bot - 6) + '" r="' + (18 + k * 12) + '" fill="none" stroke="' + C.c2 + '" stroke-width="3"/>'; }).join('') + '</g>';
      break;
    }
    case 'shokushu': {   // 頭の うしろの 触手が 王冠に
      n = g >= 24 ? 7 : g >= 18 ? 5 : g >= 12 ? 4 : g >= 6 ? 3 : g >= 2 ? 2 : 1;
      for (k = 0; k < n; k++) {
        var dd = n > 1 ? -90 + (k - (n - 1) / 2) * (124 / (n - 1)) : -60, a2 = dd * Math.PI / 180, b1 = edge(dd, 0.78), mid = Math.abs(k - (n - 1) / 2) / Math.max(1, (n - 1) / 2);
        var L2 = (18 + t * 32) * (0.78 + mid * 0.3), ex = b1[0] + Math.cos(a2) * L2, ey = b1[1] + Math.sin(a2) * L2, sd = dd < -90 ? -1 : 1, rc = 3.5 + t * 3;
        var px = -Math.sin(a2) * sd, py = Math.cos(a2) * sd, ex2 = ex + px * rc * 2, ey2 = ey + py * rc * 2, tw = 6 + t * 4;
        var d3 = 'M' + f1(b1[0]) + ' ' + f1(b1[1]) + 'Q' + f1((b1[0] + ex) / 2 - px * 8) + ' ' + f1((b1[1] + ey) / 2 - py * 8) + ' ' + f1(ex) + ' ' + f1(ey) + 'A' + f1(rc) + ' ' + f1(rc) + ' 0 1 ' + (sd > 0 ? 1 : 0) + ' ' + f1(ex2) + ' ' + f1(ey2);
        R.back += '<g>' + wob(b1[0], b1[1], 5, 2.4 + k * 0.35, A) + '<path d="' + d3 + '" stroke="' + out + '" stroke-width="' + f1(tw + 4) + '" fill="none" stroke-linecap="round"/><path d="' + d3 + '" stroke="' + C.c1 + '" stroke-width="' + f1(tw) + '" fill="none" stroke-linecap="round"/>' +
          (g >= 8 ? '<circle cx="' + f1(b1[0] + (ex - b1[0]) * 0.45) + '" cy="' + f1(b1[1] + (ey - b1[1]) * 0.45) + '" r="2.2" fill="' + C.c2l + '"/><circle cx="' + f1(b1[0] + (ex - b1[0]) * 0.72) + '" cy="' + f1(b1[1] + (ey - b1[1]) * 0.72) + '" r="1.8" fill="' + C.c2l + '"/>' : '') +
          (g >= 14 ? '<circle cx="' + f1(ex2) + '" cy="' + f1(ey2) + '" r="' + f1(2.6 + t * 1.6) + '" fill="' + (M.m75 ? C.glow : C.c2) + '" stroke="' + out + '" stroke-width="1.4"/>' : '') + '</g>';
      }
      break;
    }
    case 'kinoko': {   // 背中が 森に
      n = g >= 24 ? 7 : g >= 19 ? 6 : g >= 14 ? 5 : g >= 9 ? 4 : g >= 5 ? 3 : g >= 2 ? 2 : 1;
      var SL = [-148, -32, -122, -58, -166, -14, -136], capC = [C.c2, mix(C.c2, '#8a5a3a', 0.45), mix(C.c2, '#ffffff', 0.15)][v];
      if (g >= 12) for (q = -158; q <= -22; q += 17) { var mp = edge(q, 0.99); R.back += puff(mp[0], mp[1], 5.4, '#7ac84a', so2); }
      if (g >= 22) { var tp = edge(-150, 0.72); R.back += '<path d="M' + f1(tp[0]) + ' ' + f1(tp[1]) + 'l-6-34" stroke="#8a5a3a" stroke-width="5" stroke-linecap="round"/>' + puff(tp[0] - 10, tp[1] - 40, 12, '#5ab84a', so2) + puff(tp[0] + 2, tp[1] - 48, 13, '#6ac85a', so2) + puff(tp[0] - 2, tp[1] - 34, 10, '#4aa83a', so2); }
      if (g >= 16) [-128, -52].forEach(function (d) { var fp = edge(d, 0.94), s2 = d < -90 ? -1 : 1; R.back += '<path d="M' + f1(fp[0]) + ' ' + f1(fp[1]) + 'q' + (s2 * 4) + '-14 ' + (s2 * 14) + '-22" stroke="#4a9a3a" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M' + f1(fp[0] + s2 * 6) + ' ' + f1(fp[1] - 10) + 'q' + (s2 * 8) + '-2 ' + (s2 * 10) + '-8M' + f1(fp[0] + s2 * 10) + ' ' + f1(fp[1] - 17) + 'q' + (s2 * 7) + ' 0 ' + (s2 * 8) + ' -6" stroke="#6ac84a" stroke-width="4" fill="none" stroke-linecap="round"/>'; });
      for (k = n - 1; k >= 0; k--) {
        var mb = edge(SL[k], 0.97), s3 = (0.66 + t * 0.62) * (k % 2 ? 0.86 : 1) * (k >= 4 ? 0.78 : 1), hg = 20 * s3, rot = (SL[k] + 90) * 0.45, cap;
        if (v === 0) cap = '<path d="M' + f1(-16 * s3) + ' ' + f1(-hg) + 'C' + f1(-16 * s3) + ' ' + f1(-hg - 16 * s3) + ' ' + f1(16 * s3) + ' ' + f1(-hg - 16 * s3) + ' ' + f1(16 * s3) + ' ' + f1(-hg) + 'Z" fill="' + capC + '"' + so2 + '/>' + puff(-6 * s3, -hg - 8 * s3, 2.6 * s3, '#fff') + puff(6 * s3, -hg - 6 * s3, 2 * s3, '#fff');
        else if (v === 1) cap = '<path d="M' + f1(-19 * s3) + ' ' + f1(-hg + 1) + 'Q0 ' + f1(-hg - 14 * s3) + ' ' + f1(19 * s3) + ' ' + f1(-hg + 1) + 'Z" fill="' + capC + '"' + so2 + '/><path d="M' + f1(-9 * s3) + ' ' + f1(-hg - 3 * s3) + 'l3 3M' + f1(4 * s3) + ' ' + f1(-hg - 5 * s3) + 'l2 4" stroke="#fff4e0" stroke-width="1.6" opacity=".8"/>';
        else cap = '<path d="M' + f1(-10 * s3) + ' ' + f1(-hg) + 'Q' + f1(-11 * s3) + ' ' + f1(-hg - 24 * s3) + ' 0 ' + f1(-hg - 28 * s3) + 'Q' + f1(11 * s3) + ' ' + f1(-hg - 24 * s3) + ' ' + f1(10 * s3) + ' ' + f1(-hg) + 'Z" fill="' + capC + '"' + so2 + '/><path d="M' + f1(-5 * s3) + ' ' + f1(-hg - 8 * s3) + 'h10M' + f1(-6 * s3) + ' ' + f1(-hg - 15 * s3) + 'h11" stroke="' + mix(capC, '#3a1a0a', 0.35) + '" stroke-width="1.6"/>';
        R.front += '<g transform="translate(' + f1(mb[0]) + ' ' + f1(mb[1]) + ') rotate(' + f1(rot) + ')"><g>' + wob(0, 0, 3, 3 + k * 0.4, A) + '<rect x="' + f1(-4 * s3) + '" y="' + f1(-hg) + '" width="' + f1(8 * s3) + '" height="' + f1(hg + 4) + '" rx="' + f1(3 * s3) + '" fill="#fff4e0"' + so2 + '/>' + cap + '</g></g>';
      }
      if (g >= 8) [[B.side - 8, 1], [200 - B.side + 10, 0.8]].forEach(function (p) { var s4 = p[1] * (0.6 + t * 0.4); R.front += '<g transform="translate(' + p[0] + ' 189) scale(' + f1(s4 * 100) / 100 + ')"><rect x="-3" y="-12" width="6" height="12" fill="#fff4e0"' + so2 + '/><path d="M-11-11C-11-22 11-22 11-11Z" fill="' + capC + '"' + so2 + '/>' + puff(-3, -16, 1.8, '#fff') + '</g>'; });
      if (g >= 18) [[B.side - 10, cy - 18], [200 - B.side + 12, cy - 34], [B.side + 2, B.top - 8], [200 - B.side - 4, B.top - 16]].forEach(function (p, k) { R.front += '<circle cx="' + f1(p[0]) + '" cy="' + f1(p[1]) + '" r="6" fill="#fff36a" opacity=".3"/><circle cx="' + f1(p[0]) + '" cy="' + f1(p[1]) + '" r="2.4" fill="#fffbc0">' + (A ? '<animate attributeName="opacity" values="1;.2;1" dur="' + (1.6 + k * 0.5) + 's" repeatCount="indefinite"/>' : '') + '</circle>'; });
      break;
    }
    case 'mecha': {   // 装甲
      var mc = mix('#b8c4d0', C.c2, 0.25), md = mix(mc, out, 0.3), plate = function (x1, y1, w, h) { return '<path d="M' + f1(x1) + ' ' + f1(y1) + 'l' + w + ' 4v' + (h - 8) + 'l-' + w + ' 4Z" fill="' + mc + '"' + so2 + '/>' + puff(x1 + w * 0.55, y1 + 7, 1.8, '#eef4fa', ' stroke="' + out + '" stroke-width="1"') + puff(x1 + w * 0.55, y1 + h - 7, 1.8, '#eef4fa', ' stroke="' + out + '" stroke-width="1"'); };
      if (g >= 10) R.far += mirror('<g transform="rotate(-24 ' + f1(B.side + 8) + ' ' + f1(B.bot - 26) + ')"><rect x="' + f1(B.side - 6) + '" y="' + f1(B.bot - 34) + '" width="14" height="26" rx="3" fill="' + md + '"' + so2 + '/><rect x="' + f1(B.side - 8) + '" y="' + f1(B.bot - 12) + '" width="18" height="7" rx="2" fill="' + mc + '"' + so2 + '/>' +
        (M.m75 ? '<path d="M' + f1(B.side - 4) + ' ' + f1(B.bot - 5) + 'q5 ' + (14 + t * 6) + ' 10 0Z" fill="#ffb02e" stroke="#ff5a3a" stroke-width="1.6">' + (A ? '<animateTransform attributeName="transform" type="scale" additive="sum" values="1 1;1 1.25;1 1" dur=".3s" repeatCount="indefinite"/>' : '') + '</path>' : '') + '</g>');
      if (g >= 17) R.back += mirror('<path d="M' + f1(B.side + 10) + ' ' + f1(B.top + 30) + 'L' + f1(B.side - 20 - t * 12) + ' ' + f1(B.top + 2 - t * 10) + 'L' + f1(B.side - 12 - t * 8) + ' ' + f1(B.top + 26) + 'L' + f1(B.side - 22 - t * 10) + ' ' + f1(B.top + 34) + 'L' + f1(B.side + 6) + ' ' + f1(B.top + 52) + 'Z" fill="' + mc + '"' + so + '/><path d="M' + f1(B.side + 4) + ' ' + f1(B.top + 32) + 'L' + f1(B.side - 14 - t * 10) + ' ' + f1(B.top + 10 - t * 8) + '" stroke="' + C.glow + '" stroke-width="2.4" opacity=".9"/>');
      R.clip += mirror(plate(B.side - 6, cy - 2, 22, 32) + (g >= 7 ? plate(B.side - 6, cy + 34, 18, 24) : ''));
      if (g >= 13) { var cy2 = Math.max(faceY + 6, cy + 20); R.clip += '<path d="M' + (B.side + 20) + ' ' + f1(cy2) + 'h18l8 10h22l8-10h18M' + (100) + ' ' + f1(cy2 + 10) + 'v' + f1(Math.max(6, B.bot - cy2 - 20)) + '" stroke="' + C.glow + '" stroke-width="2.6" fill="none" opacity=".85" stroke-linejoin="round"/>' + puff(B.side + 20, cy2, 2.6, C.glow) + puff(180 - B.side, cy2, 2.6, C.glow); }
      if (g >= 5) { var sp0 = edge(-162, 1.0); R.front += mirror('<path d="M' + f1(sp0[0] - 10) + ' ' + f1(sp0[1] + 14) + 'Q' + f1(sp0[0] - 14) + ' ' + f1(sp0[1] - 10) + ' ' + f1(sp0[0] + 6) + ' ' + f1(sp0[1] - 12) + 'L' + f1(sp0[0] + 14) + ' ' + f1(sp0[1] - 4) + 'Q' + f1(sp0[0] + 8) + ' ' + f1(sp0[1] + 6) + ' ' + f1(sp0[0] + 4) + ' ' + f1(sp0[1] + 16) + 'Z" fill="' + mc + '"' + so + '/><path d="M' + f1(sp0[0] - 8) + ' ' + f1(sp0[1] + 2) + 'Q' + f1(sp0[0] - 6) + ' ' + f1(sp0[1] - 8) + ' ' + f1(sp0[0] + 6) + ' ' + f1(sp0[1] - 8) + '" stroke="' + C.c2 + '" stroke-width="3" fill="none"/>'); }
      if (g >= 22) { var ccy = Math.min(B.bot - 22, H.my + 30); R.front += '<circle cx="' + H.cx + '" cy="' + f1(ccy) + '" r="10" fill="' + mc + '"' + so2 + '/><circle cx="' + H.cx + '" cy="' + f1(ccy) + '" r="6" fill="' + C.glow + '">' + (A ? '<animate attributeName="r" values="5;6.6;5" dur="1.2s" repeatCount="indefinite"/>' : '') + '</circle><circle cx="' + (H.cx - 2) + '" cy="' + f1(ccy - 2) + '" r="1.8" fill="#fff"/>'; }
      break;
    }
    case 'gas': {   // 大きな 雲
      var cc = mix(C.c1, '#ffffff', 0.62), cst = ' stroke="' + mix(out, '#ffffff', 0.35) + '" stroke-width="2.4"', pr = 12 + t * 12, ecy = cy + 4;
      var crx = Math.min(hw + 4 + t * 16, 94 - pr), cry = Math.min(hh * 0.82 + t * 10, ecy - pr - 4);
      if (g >= 3) { var cl = ''; for (k = 0; k < 12; k++) { var ca = k * Math.PI / 6 + 0.2; cl += puff(100 + Math.cos(ca) * crx, ecy + Math.sin(ca) * cry, pr * (k % 2 ? 0.82 : 1), cc, cst); }
        for (k = 0; k < 12; k++) { var cb = k * Math.PI / 6 + 0.2; cl += puff(100 + Math.cos(cb) * crx, ecy + Math.sin(cb) * cry, pr * (k % 2 ? 0.82 : 1) - 2.4, cc); }
        R.far += '<g opacity="' + f1(0.55 + t * 0.4) + '">' + cl + (M.m100 ? '<ellipse cx="100" cy="' + f1(ecy) + '" rx="' + f1(crx) + '" ry="' + f1(cry) + '" fill="' + C.c2 + '" opacity=".22"/>' : '') + '</g>'; }
      if (g >= 16) R.far += '<path d="M' + f1(100 - crx - 4) + ' ' + f1(ecy - 10) + 'l8 10h-5l6 12" stroke="#ffd23a" stroke-width="3" fill="none" stroke-linejoin="round" stroke-linecap="round"/>';
      var fr = Math.min(12 + t * 9, (B.bot - 2) - faceY);
      if (g >= 5 && fr >= 6) { var fc = '', np = 6, w2 = hw + 8; for (k = 0; k < np; k++) fc += puff(100 - w2 + k * (2 * w2 / (np - 1)), B.bot - 2 + (k % 2) * 3, fr * (k % 2 ? 0.86 : 1), cc, cst); for (k = 0; k < np; k++) fc += puff(100 - w2 + k * (2 * w2 / (np - 1)), B.bot - 2 + (k % 2) * 3, fr * (k % 2 ? 0.86 : 1) - 2.4, cc); R.front += fc; }
      if (g >= 10) [[B.side - 6, B.top + 4, 1], [200 - B.side + 8, B.top - 8, 0.8]].forEach(function (p, k) { var s5 = p[2] * (0.6 + t * 0.4); R.back += '<g transform="translate(' + f1(p[0]) + ' ' + f1(p[1]) + ') scale(' + f1(s5 * 100) / 100 + ')"><g>' + (A ? '<animateTransform attributeName="transform" type="translate" values="0 0;' + (k ? -6 : 6) + ' -2;0 0" dur="' + (5 + k) + 's" repeatCount="indefinite"/>' : '') + puff(-8, 0, 8, cc, cst) + puff(4, -4, 10, cc, cst) + puff(14, 2, 7, cc, cst) + puff(-8, 0, 6, cc) + puff(4, -4, 8, cc) + puff(14, 2, 5, cc) + '</g></g>'; });
      break;
    }
    case 'kessho': {   // 水晶の 体
      n = Math.min(8, 1 + Math.floor(g / 3.2));
      var SD = [-150, -30, -124, -56, -170, -10, -140, -40], xc = mix(C.c2, '#ffffff', 0.35);
      for (k = n - 1; k >= 0; k--) { var a3 = SD[k] * Math.PI / 180, b2 = edge(SD[k], 0.84), L3 = (14 + t * 28) * (k < 2 ? 1 : k < 4 ? 0.85 : 0.68), w3 = 6 + t * 4, ux = Math.cos(a3), uy = Math.sin(a3), nx = -uy, ny = ux;
        var P = [[b2[0] + nx * w3, b2[1] + ny * w3], [b2[0] + nx * w3 + ux * L3 * 0.72, b2[1] + ny * w3 + uy * L3 * 0.72], [b2[0] + ux * L3, b2[1] + uy * L3], [b2[0] - nx * w3 + ux * L3 * 0.72, b2[1] - ny * w3 + uy * L3 * 0.72], [b2[0] - nx * w3, b2[1] - ny * w3]];
        R.back += '<path d="M' + P.map(function (p) { return f1(p[0]) + ' ' + f1(p[1]); }).join('L') + 'Z" fill="' + xc + '" fill-opacity=".92"' + so2 + '/><path d="M' + f1(b2[0] + nx * w3 * 0.3) + ' ' + f1(b2[1] + ny * w3 * 0.3) + 'L' + f1(P[2][0]) + ' ' + f1(P[2][1]) + '" stroke="#fff" stroke-width="1.8" opacity=".75"/>'; }
      if (g >= 6) { var fl = ''; for (k = 0; k < Math.min(5, Math.floor(g / 5)); k++) { var fx = B.side + 14 + hsh(sp.id, 3300 + k) * (172 - 2 * B.side), fy = Math.max(faceY, B.top + 30 + hsh(sp.id, 3400 + k) * (B.bot - B.top - 40)); fl += 'M' + f1(fx) + ' ' + f1(fy) + 'l' + (12 + k * 3) + ' ' + (-8 + k * 4) + 'l' + (-4 + k) + ' ' + (14 - k * 2); } R.clip += '<path d="' + fl + '" stroke="#fff" stroke-width="2" fill="none" opacity=".4" stroke-linejoin="round"/>'; }
      if (g >= 12) [[B.side - 4, 1], [200 - B.side + 6, 0.8]].forEach(function (p) { var s6 = p[1] * (0.6 + t * 0.5); R.front += '<g transform="translate(' + f1(p[0]) + ' 190) scale(' + f1(s6 * 100) / 100 + ')"><path d="M-10 0L-8-14L-4-18L-2 0ZM-3 0L0-26L5-20L4 0ZM3 0L8-12L12-10L9 0Z" fill="' + xc + '"' + so2 + '/></g>'; });
      if (g >= 20) [[B.side + 22, B.bot - 22], [200 - B.side - 24, B.bot - 30], [100, B.bot - 14]].forEach(function (p, k) { if (p[1] > faceY) R.clip += spark(f1(p[0]), f1(p[1]), 5 - k, '#ffffff'); });
      break;
    }
    case 'mushi': {   // 羽化
      n = Math.min(4, 1 + Math.floor(g / 4));
      for (k = 0; k < n; k++) { var sy2 = faceY + 4 + k * 12; if (sy2 < B.bot - 8) R.clip += '<path d="M' + (B.side - 4) + ' ' + sy2 + 'Q100 ' + (sy2 + 10) + ' ' + (204 - B.side) + ' ' + sy2 + '" stroke="' + C.c2 + '" stroke-width="5" fill="none" opacity=".45"/>'; }
      var wx = B.side + 16, wy = B.top + 30, wc = mix(C.c2, '#ffffff', 0.25), wing;
      if (g >= 6 && g < 12) wing = '<path d="M' + wx + ' ' + wy + 'q-14-12-20-4q-6 8 4 14q8 4 16-2Z" fill="' + wc + '"' + so2 + '/>';
      else if (g >= 12) {
        var ws = Math.min(0.55 + (g - 12) / 16 * 0.45, (wx + 4) / 62);
        if (v === 0) wing = '<path d="M' + wx + ' ' + wy + 'C' + f1(wx - 20 * ws) + ' ' + f1(wy - 58 * ws) + ' ' + f1(wx - 66 * ws) + ' ' + f1(wy - 52 * ws) + ' ' + f1(wx - 62 * ws) + ' ' + f1(wy - 18 * ws) + 'C' + f1(wx - 60 * ws) + ' ' + f1(wy - 2 * ws) + ' ' + f1(wx - 30 * ws) + ' ' + f1(wy + 4 * ws) + ' ' + wx + ' ' + (wy + 4) + 'Z" fill="' + wc + '"' + so + '/>' +
          '<path d="M' + wx + ' ' + (wy + 6) + 'C' + f1(wx - 34 * ws) + ' ' + f1(wy + 8 * ws) + ' ' + f1(wx - 44 * ws) + ' ' + f1(wy + 38 * ws) + ' ' + f1(wx - 22 * ws) + ' ' + f1(wy + 42 * ws) + 'C' + f1(wx - 10 * ws) + ' ' + f1(wy + 42 * ws) + ' ' + f1(wx - 4 * ws) + ' ' + f1(wy + 24 * ws) + ' ' + wx + ' ' + (wy + 10) + 'Z" fill="' + mix(wc, C.c1, 0.3) + '"' + so + '/>' +
          (g >= 17 ? '<circle cx="' + f1(wx - 40 * ws) + '" cy="' + f1(wy - 26 * ws) + '" r="' + f1(9 * ws) + '" fill="' + C.c1 + '"/><circle cx="' + f1(wx - 40 * ws) + '" cy="' + f1(wy - 26 * ws) + '" r="' + f1(4.4 * ws) + '" fill="' + (M.m100 ? C.glow : '#fff6d8') + '"/><circle cx="' + f1(wx - 22 * ws) + '" cy="' + f1(wy + 28 * ws) + '" r="' + f1(5 * ws) + '" fill="' + C.c1 + '" opacity=".8"/>' : '');
        else if (v === 1) wing = [0, 1].map(function (k) { var ang = -22 + k * 30, cx2 = wx - 34 * ws, cy3 = wy - 6 * ws + k * 16 * ws; return '<ellipse cx="' + f1(cx2) + '" cy="' + f1(cy3) + '" rx="' + f1(36 * ws) + '" ry="' + f1(9 * ws) + '" transform="rotate(' + ang + ' ' + f1(wx) + ' ' + f1(wy + k * 8) + ')" fill="' + mix(wc, '#ffffff', 0.4) + '" fill-opacity=".6"' + so2 + '/><path d="M' + f1(wx) + ' ' + f1(wy + k * 8) + 'L' + f1(wx - 66 * ws) + ' ' + f1(wy + k * 8) + '" transform="rotate(' + ang + ' ' + f1(wx) + ' ' + f1(wy + k * 8) + ')" stroke="' + mix(out, '#ffffff', 0.3) + '" stroke-width="1.4" opacity=".7"/>'; }).join('') + (g >= 17 ? spark(f1(wx - 58 * ws), f1(wy - 18 * ws), 4, M.m100 ? C.glow : '#ffffff') : '');
        else wing = '<path d="M' + wx + ' ' + (wy + 4) + 'C' + f1(wx - 50 * ws) + ' ' + f1(wy - 30 * ws) + ' ' + f1(wx - 70 * ws) + ' ' + f1(wy + 10 * ws) + ' ' + f1(wx - 54 * ws) + ' ' + f1(wy + 34 * ws) + 'C' + f1(wx - 34 * ws) + ' ' + f1(wy + 20 * ws) + ' ' + f1(wx - 14 * ws) + ' ' + f1(wy + 18 * ws) + ' ' + wx + ' ' + (wy + 14) + 'Z" fill="' + mix(wc, '#ffffff', 0.45) + '" fill-opacity=".6"' + so2 + '/>' +
          '<path d="M' + wx + ' ' + wy + 'C' + f1(wx - 24 * ws) + ' ' + f1(wy - 22 * ws) + ' ' + f1(wx - 44 * ws) + ' ' + f1(wy - 4 * ws) + ' ' + f1(wx - 40 * ws) + ' ' + f1(wy + 22 * ws) + 'C' + f1(wx - 26 * ws) + ' ' + f1(wy + 16 * ws) + ' ' + f1(wx - 12 * ws) + ' ' + f1(wy + 12 * ws) + ' ' + wx + ' ' + (wy + 10) + 'Z" fill="' + mix(C.c1, out, 0.2) + '"' + so + '/><path d="M' + f1(wx - 12 * ws) + ' ' + f1(wy - 6 * ws) + 'q-12 4-18 18" stroke="#fff" stroke-width="2.4" fill="none" opacity=".6"/>' + (g >= 17 ? puff(wx - 28 * ws, wy + 4 * ws, 3.4 * ws, C.c2) + puff(wx - 18 * ws, wy + 12 * ws, 2.6 * ws, C.c2) : '');
      }
      if (wing) R.back += '<g>' + wob(wx, wy, 7, 0.8, A) + mirror(wing) + '</g>';
      if (g >= 16) { var an2 = function (s7) { var x1 = H.cx + s7 * 7, y1 = H.top + 6, x2 = H.cx + s7 * 26, y2 = H.top - 24, o = '<path d="M' + x1 + ' ' + y1 + 'Q' + (x1 + s7 * 4) + ' ' + (y1 - 20) + ' ' + x2 + ' ' + y2 + '" stroke="' + out + '" stroke-width="3" fill="none" stroke-linecap="round"/>';
          for (var j = 1; j <= 4; j++) { var bx2 = x1 + (x2 - x1) * j / 5 + s7 * 2, by2 = y1 + (y2 - y1) * j / 5; o += '<path d="M' + f1(bx2) + ' ' + f1(by2) + 'l' + (s7 * 6) + ' 2M' + f1(bx2) + ' ' + f1(by2) + 'l' + (s7 * 2) + ' -6" stroke="' + out + '" stroke-width="1.8" stroke-linecap="round"/>'; }
          return '<g>' + wob(x1, y1, 6, 2 + (s7 > 0 ? 0.3 : 0), A) + o + '</g>'; };
        R.front += an2(-1) + an2(1); }
      break;
    }
  }
  return R;
}
