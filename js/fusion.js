/* fusion.js — 合体(2ひきを 合わせて 新しい子の たまごを つくる)。
 * ・ふつうの 合体: 親A の からだ + 親B の 部品(目・口・頭・足・もよう)と 色を うけつぐ「合体エイリアン」。組み合わせは ほぼ無限。
 * ・特別な 合体: 系とうの 組み合わせ(36通り)ごとに、合体でしか 出ない 子が いる(レシピの ヒントつき)。
 * ・親は いなくならない(うら庭に のこる)。1ぴき 1日1回まで。 */
'use strict';

var FUSE_COST = 20;          // 宇宙のかけら
var FUSE_LV = 25;            // 成体(Lv25)から 合体できる
var FUSE_SP_LV = 50;         // 2ひきとも Lv50 以上なら 特別な子が 必ず(まだ 会っていなければ)
var GATTAI = { id: 'gattai', name: '合体', emo: '🧬', col: '#ff7ad8' };

/* [系とうA, 系とうB, なまえ, ひとこと, レア, からだ, いろ1, いろ2, 目, 口, あたま, あし, もよう, おまけ] */
var FUSE_SP_RAW = [
  ['numenume', 'numenume', 'ヌメヌメ大王', 'ぬめりが二倍。歩くと床がスケートリンクになる。', 4, 'shizuku', '#7be04f', '#fff36a', 'two', 'yodare', 'antena', 'numa', 'hikari', 'neba'],
  ['numenume', 'medama', 'ヌメダマ', 'ぬめった目玉。まばたきのたびに、しずくが飛ぶ。', 3, 'buyo', '#9be86a', '#ff4fb8', 'one', 'beroL', 'none', 'numa', 'suke', 'neba'],
  ['numenume', 'shokushu', 'ヌルタコ', 'ぬるぬるの触手で、なんでもつかんで、なんでも落とす。', 3, 'tako', '#6ad8a8', '#b06bff', 'two', 'kuchibiru', 'shoku', 'none', 'suke', 'yodare'],
  ['numenume', 'kinoko', 'ネバキノコ', 'かさから糸を引く。においは納豆に近い。', 3, 'kinoko', '#b8c84a', '#f08a3c', 'three', 'haguki', 'none', 'ashi2', 'butsu', 'neba'],
  ['numenume', 'mecha', 'オイルスライム', 'からだが機械油。ロボットにモテる。', 3, 'buyo', '#5a6a7a', '#c8ff3a', 'visor', 'yodare', 'pera', 'numa', 'hikari', 'neba'],
  ['numenume', 'gas', 'ゲップスライム', 'しゃべるたびにゲップが出る。ほんのりメロンの香り。', 3, 'gas', '#a8e86a', '#e8ffb0', 'two', 'gapa', 'awa', 'uki', 'suke', 'awa'],
  ['numenume', 'kessho', 'ゼリー水晶', 'かたいのに、ぷるぷる。冷やすとおいしそう。', 4, 'kessho', '#8af0d8', '#ffffff', 'two', 'nyu', 'kessho', 'numa', 'suke', 'kira'],
  ['numenume', 'mushi', 'ナメムシ', 'ナメクジの体に虫の足。どっちで歩くか毎回まよう。', 3, 'namekuji', '#a8c84a', '#6a4a2a', 'stalk2', 'deppa', 'none', 'ashi6', 'shima', 'neba'],
  ['medama', 'medama', 'メダマタワー', '目の上に目、その上に目。てっぺんの目は遠くまで見える。', 4, 'nagai', '#ffd0d8', '#ff4fb8', 'tate', 'kuchibiru', 'meantena', 'ashi2', 'none', 'kira'],
  ['medama', 'shokushu', 'メダマクラーケン', '触手の先が全部目玉。すべてを同時に見ている。', 4, 'tako', '#ff8ab8', '#7a4aff', 'many', 'haguki', 'shoku', 'none', 'butsu', 'hoshi'],
  ['medama', 'kinoko', 'メダマタケ', 'かさの裏にびっしり目。胞子と一緒にウインクを飛ばす。', 3, 'kinoko', '#e8a0c8', '#ffd23a', 'four', 'beroL', 'none', 'ashi2', 'hanten', 'kira'],
  ['medama', 'mecha', 'カメラアイ', '目がレンズ。見たものを全部おぼえている…はず。', 3, 'kaku', '#a8b0c0', '#ff4fb8', 'one', 'deppa', 'antena1', 'kyata', 'ami', 'denki'],
  ['medama', 'gas', 'ギョロ霧', '霧の中から目だけがのぞく。夜に会うとびっくりする。', 3, 'gas', '#c8b8e8', '#ff4fb8', 'three', 'o', 'awa', 'uki', 'suke', 'kemuri'],
  ['medama', 'kessho', '水晶の瞳', '見つめた物が、水晶の中にうつりこむ。', 4, 'kessho', '#ffb8e0', '#4fd2ff', 'one', 'kuchibiru', 'kessho', 'none', 'hikari', 'kira'],
  ['medama', 'mushi', 'フクガンムシ', '複眼が1000こ。でも近くはよく見えない。', 3, 'mushi', '#c8a050', '#ff4fb8', 'side', 'haguki', 'antena', 'ashi6', 'ami', 'none'],
  ['shokushu', 'shokushu', 'ウネウネ大王', '触手が数えきれない。からまって動けない日もある。', 4, 'tako', '#9a6aff', '#ff8ad8', 'two', 'kuchibiru', 'shoku', 'shoku', 'uzu', 'none'],
  ['shokushu', 'kinoko', 'キノコダコ', 'かさの下から触手。森で手まねきしている。', 3, 'kinoko', '#c88aff', '#f0a03c', 'two', 'beroL', 'shoku', 'shoku', 'hanten', 'none'],
  ['shokushu', 'mecha', 'メカタコ', '8本の腕がぜんぶ工具。たこ焼きも焼ける。', 4, 'tako', '#8a9ab0', '#ffb02e', 'visor', 'deppa', 'pera', 'shoku', 'ami', 'denki'],
  ['shokushu', 'gas', 'モヤダコ', 'けむりの体に触手。つかもうとすると消える。', 3, 'gas', '#b8a8ff', '#e8d8ff', 'two', 'o', 'shoku', 'shoku', 'suke', 'kemuri'],
  ['shokushu', 'kessho', '結晶イカ', '透きとおった触手が、光でにじ色にかがやく。', 4, 'kurage', '#a8e8ff', '#ff8ad8', 'two', 'nyu', 'kessho', 'none', 'suke', 'kira'],
  ['shokushu', 'mushi', 'クモダコ', '足が8本、腕も8本。数えるのをあきらめた。', 3, 'mushi', '#6a4a8a', '#c8ff3a', 'four', 'haguki', 'shoku', 'ashi6', 'shima', 'none'],
  ['kinoko', 'kinoko', '大胞子王', 'かさが三段がさね。くしゃみで胞子の雪をふらせる。', 4, 'kinoko', '#ff6a4a', '#fff6d8', 'two', 'haguki', 'kinoko', 'ashi2', 'hanten', 'awa'],
  ['kinoko', 'mecha', 'キノコロボ', 'ネジのかわりにキノコが生えた。電池でも胞子でも動く。', 3, 'kaku', '#b08a6a', '#ff5a5a', 'two', 'deppa', 'kinoko', 'kyata', 'butsu', 'denki'],
  ['kinoko', 'gas', '胞子雲', '雲から胞子のあめがふる。かかるとキノコ臭くなる。', 3, 'gas', '#d8b88a', '#9a6a4a', 'three', 'kuchibiru', 'kinoko', 'uki', 'butsu', 'kemuri'],
  ['kinoko', 'kessho', '水晶タケ', 'かさが水晶。月の夜にだけ光る。', 4, 'kinoko', '#a8d8ff', '#ffffff', 'two', 'nyu', 'kessho', 'ashi2', 'hikari', 'kira'],
  ['kinoko', 'mushi', '冬虫夏草くん', '虫からキノコが生えた。本人はわりと気にしていない。', 3, 'mushi', '#c8a060', '#f08a3c', 'two', 'haguki', 'kinoko', 'ashi6', 'butsu', 'none'],
  ['mecha', 'mecha', '合体ロボ・ゼンブ', '合体に合体を重ねた。どこがどこだか本人もわからない。', 5, 'kaku', '#7a8aa8', '#ff3a6a', 'visor', 'deppa', 'pera', 'kyata', 'ami', 'denki'],
  ['mecha', 'gas', 'スチーム機関', 'あたまから蒸気がシュッポッポ。走ると止まらない。', 3, 'kaku', '#a08a6a', '#e8e8e8', 'two', 'o', 'awa', 'kyata', 'hibi', 'kemuri'],
  ['mecha', 'kessho', 'クリスタル回路', '水晶の中を電気が走る。さわるとピリッ。', 4, 'kessho', '#5a8aff', '#c8ff3a', 'visor', 'nyu', 'antena1', 'none', 'ami', 'denki'],
  ['mecha', 'mushi', 'メカバッタ', 'バネの足でジャンプ。着地はいつも失敗。', 3, 'mushi', '#8a9a6a', '#ffd23a', 'two', 'deppa', 'antena', 'ashi6', 'ami', 'denki'],
  ['gas', 'gas', '大入道雲', 'でっかい雲のエイリアン。おこると雷が鳴る。', 4, 'gas', '#e8e8f8', '#8a8aff', 'two', 'gapa', 'awa', 'uki', 'uzu', 'denki'],
  ['gas', 'kessho', 'オーロラ水晶', '水晶の中にオーロラがゆれている。', 4, 'kessho', '#b8ffe8', '#ff8ad8', 'two', 'nyu', 'awa', 'uki', 'hikari', 'kira'],
  ['gas', 'mushi', 'ケムリガ', 'はばたくと、けむりのリンプンがまう。', 3, 'mushi', '#a8a8b8', '#e8d8ff', 'two', 'o', 'hane', 'ashi6', 'suke', 'kemuri'],
  ['kessho', 'kessho', 'ダイヤモンド大帝', 'からだの全部がダイヤ。重すぎてあまり動けない。', 5, 'kessho', '#e8f8ff', '#4fd2ff', 'three', 'kuchibiru', 'kessho', 'none', 'hikari', 'kira'],
  ['kessho', 'mushi', '宝石コガネ', 'せなかが宝石のコガネムシ。光る物が大好き。', 4, 'mushi', '#4fd8a8', '#ffd23a', 'two', 'deppa', 'kessho', 'ashi6', 'hikari', 'kira'],
  ['mushi', 'mushi', '虫の女帝', '虫たちの女王の、さらに上。羽が6まい。', 5, 'mushi', '#6a5a2a', '#ffb02e', 'four', 'haguki', 'hane', 'ashi6', 'shima', 'hoshi']
];
var FUSE_SP = [];
(function () {
  FUSE_SP_RAW.forEach(function (a, i) {
    var o = { id: 201 + i, no: 'G' + (i + 1), name: a[2], desc: a[3], r: a[4], kei: a[0], kei2: a[1], fuseOnly: true,
      body: a[5], c1: a[6], c2: a[7], eye: a[8], mouth: a[9], top: a[10], bot: a[11], pat: a[12], extra: a[13] };
    FUSE_SP.push(o); SP_MAP[o.id] = o; kimoize(o);
  });
})();
function fuseSpecialFor(ka, kb) { for (var i = 0; i < FUSE_SP.length; i++) { var s = FUSE_SP[i]; if ((s.kei === ka && s.kei2 === kb) || (s.kei === kb && s.kei2 === ka)) return s; } return null; }

/* 合体エイリアンの 登録(保存データの S.fsp に { a, b } を のこす。id は 200000〜) */
var FSP = {};
function fuseName(a, b) {
  var A = a.replace(/[・ 　]/g, ''), Bn = b.replace(/[・ 　]/g, ''), ha = Math.max(2, Math.ceil(A.length / 2)), hb = Math.max(2, Math.floor(Bn.length / 2));
  var n = A.slice(0, ha) + Bn.slice(Bn.length - hb);
  if (n === A || n === Bn) n = A.slice(0, ha) + 'ー' + Bn.slice(-2);
  return n.length > 9 ? n.slice(0, 9) : n;
}
var FUSE_DESC = ['合体して生まれた。どっちの親にも、ちょっとずつ似ている。', 'まぜたら、こうなった。本人はとても気に入っている。', '親の好物を両方ほしがる。食費がかかる。', '親ゆずりの部品が、ときどきケンカする。', '合体のときの光を、まだ少しまとっている。', 'どっちの親の口ぐせも話す。たまにまざって意味不明。'];
function colDist(a, b) { var p = parseInt(a.slice(1), 16), q = parseInt(b.slice(1), 16); return Math.abs((p >> 16) - (q >> 16)) + Math.abs((p >> 8 & 255) - (q >> 8 & 255)) + Math.abs((p & 255) - (q & 255)); }
function makeFuse(id, A, B) {
  var o = {}, k, r = srng(id * 7 + A.id * 13 + B.id * 17);
  for (k in A) o[k] = A[k];
  o.id = id; o.no = 'F'; o.fa = A.id; o.fb = B.id; o.fuse = A.id + 'x' + B.id; o.limited = false; o.fuseOnly = false;
  ['eye', 'mouth', 'top', 'bot', 'pat', 'extra'].forEach(function (p, i) { if (r() < [0.62, 0.5, 0.6, 0.45, 0.55, 0.5][i]) o[p] = B[p]; });
  if (o.eye === A.eye && o.top === A.top && o.mouth === A.mouth) o.eye = B.eye;   // かならず どこかは B から
  r(); r();   // (むかしの 色まぜの ぶん。名前の くじを かえないため)
  o.c1 = A.c1; o.c2 = colDist(A.c1, B.c2) > 60 ? B.c2 : colDist(A.c1, B.c1) > 60 ? B.c1 : B.c2; o.c0 = o.c1;   // 色は まぜない: 体は 親A・模様と部品は 親B
  o.kimo = (A.kimo || []).slice(0, 2).concat((B.kimo || []).filter(function (x) { return (A.kimo || []).slice(0, 2).indexOf(x) < 0; }).slice(0, 2));
  o.r = Math.max(A.r, B.r); o.kei2 = B.kei;
  o.name = fuseName(A.name, B.name); o.desc = A.name + 'と' + B.name + 'の合体。' + FUSE_DESC[Math.floor(r() * FUSE_DESC.length)];
  return o;
}
function fuseSpById(id) { var e = FSP[id]; if (!e) return null; var A = spById(e.a), B = spById(e.b); if (!A || !B) return null; var o = makeFuse(+id, A, B); SP_MAP[id] = o; return o; }
function fspLoad(reg) {   // 保存データの 登録を 読みこむ(古い キャッシュは すてる)
  var k; for (k in SP_MAP) if (+k >= 200000) delete SP_MAP[k];
  FSP = reg || {}; if (typeof ART_CACHE === 'object') for (k in ART_CACHE) delete ART_CACHE[k];
  return FSP;
}
function fspFind(a, b) { for (var k in FSP) if (FSP[k].a === a && FSP[k].b === b) return +k; return 0; }
function isFused(sp) { return !!sp && (sp.id >= 200000 || !!sp.fuseOnly); }
