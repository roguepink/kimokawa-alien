/* data.js — ふわもち育て のデータ(キャラ120種・たべもの・家具・ミッション・じっせき)
 * 古い iPhone でも動くように var と function だけで書く。 */
'use strict';

var KEI = [
  { id: 'okashi', name: 'おかし', emo: '🍰', col: '#ff9cbb' },
  { id: 'ohana', name: 'おはな', emo: '🌸', col: '#ff8fc8' },
  { id: 'umi', name: 'うみ', emo: '🌊', col: '#5cc8ff' },
  { id: 'sora', name: 'そら', emo: '☁️', col: '#7fb8ff' },
  { id: 'mori', name: 'もり', emo: '🌳', col: '#6cc46a' },
  { id: 'hoshi', name: 'ほし', emo: '⭐', col: '#f6c945' },
  { id: 'obake', name: 'おばけ', emo: '👻', col: '#b197fc' },
  { id: 'kikai', name: 'きかい', emo: '⚙️', col: '#8fa3bf' }
];

/* 1種ずつ手書き:
 * [なまえ, ひとこと, レア度, からだ, いろ1, いろ2, みみ/つの, もよう, め, くち, ほっぺ, あたまの かざり(おとな), しっぽ(こども〜)] */
var SP_RAW = {
  okashi: [
    ['もちぷに', 'しろくて やわらかい。ゆびで おすと ぷにっと へこむ。', 1, 'mochi', '#fff3ec', '#ffc4d4', 'none', 'none', 'kira', 'w', 'maru', 'sakura', 'none'],
    ['ちょこまる', 'いつも あまい チョコの においが する。', 1, 'maru', '#b07d62', '#f6dcc8', 'kuma', 'hara', 'maru', 'smile', 'maru', 'none', 'maru'],
    ['いちごっこ', 'あたまの はっぱが チャームポイント。', 1, 'tamago', '#ff8fa6', '#fff2a8', 'ichigo', 'ichigo', 'kira', 'o', 'maru', 'none', 'none'],
    ['まかろにゃ', 'ふたいろの ころんとした からだ。', 1, 'mochi', '#bdeadb', '#ffc9dc', 'neko', 'obi', 'ten', 'neko3', 'maru', 'ribbon', 'neko'],
    ['くっきぃ', 'かじると さくっと いい音が する。', 1, 'maru', '#e6b47e', '#7a4c34', 'kuma', 'ten', 'maru', 'yaeba', 'maru', 'none', 'maru'],
    ['ぷりんる', 'カラメルの ぼうしで ぷるるん。', 2, 'mochi', '#ffe38f', '#b8733f', 'none', 'choco', 'nico', 'pero', 'maru', 'cherry', 'none'],
    ['どーなっつん', 'ピンクの アイシングと カラフルな つぶが じまん。', 2, 'maru', '#f2c48c', '#ff9cc5', 'none', 'sprinkle', 'kira', 'smile', 'maru', 'none', 'none'],
    ['わたあめこ', 'ふわふわすぎて、かぜで とんでいく。', 2, 'kumo', '#ffd3ec', '#cfe2ff', 'none', 'grad', 'ten', 'smile', 'maru', 'none', 'kumo'],
    ['まっちゃもち', 'ちょっぴり にがくて、とても やさしい。', 2, 'mochi', '#b5d98c', '#fdf6e3', 'usagi', 'hara', 'tare', 'w', 'maru', 'none', 'maru'],
    ['あいすくりん', '3だんアイスに あこがれている。', 3, 'shizuku', '#c8f1e3', '#ffb3c6', 'neko', 'choco', 'kira', 'pero', 'heart', 'cherry', 'none'],
    ['ぱふぇりん', 'グラスから はみだす げんきもの。', 3, 'tamago', '#fff0f5', '#ff7fa0', 'usagi', 'obi', 'hoshi', 'sankaku', 'maru', 'cream', 'none'],
    ['かすてらん', 'はちみつ色の ふかふか ボディ。', 3, 'kaku', '#ffd66e', '#8b5a2b', 'kuma', 'kasa', 'maru', 'w', 'maru', 'bell', 'none'],
    ['しょーとけいき', 'いちごの かざりが たからもの。', 4, 'kaku', '#fffaf3', '#ff8ca2', 'neko', 'obi', 'kira', 'sankaku', 'heart', 'ichigo', 'neko'],
    ['きゃんでぃあ', 'ぐるぐる あめの まほうつかい。', 4, 'maru', '#ffb5d4', '#ffffff', 'tsuno', 'uzu', 'heart', 'pero', 'maru', 'ribbon', 'hoshi'],
    ['ろいやるぱんけ', 'メープルの かおりの おうさま。', 5, 'mochi', '#f3c27c', '#ffe28a', 'kuma', 'choco', 'kira', 'sankaku', 'kira', 'crown', 'maru']
  ],
  ohana: [
    ['さくらもち', 'はるが くると ほっぺが もっと ピンクになる。', 1, 'maru', '#ffdde7', '#ff9fbc', 'hana', 'none', 'kira', 'smile', 'maru', 'none', 'none'],
    ['たんぽぽん', 'わたげを ふーっと とばすのが しゅみ。', 1, 'kumo', '#fff07a', '#ffb627', 'none', 'none', 'ten', 'smile', 'maru', 'hana', 'none'],
    ['ちゅーりー', 'チューリップの つぼみから うまれた。', 1, 'tamago', '#ff8f8f', '#9be37b', 'happa', 'grad', 'maru', 'o', 'maru', 'none', 'none'],
    ['すずらんこ', 'ちりん、と ちいさな こえで なく。', 1, 'onigiri', '#f7fff0', '#a8d98a', 'tare', 'none', 'nemu', 'smile', 'maru', 'bell', 'none'],
    ['あじさいむ', 'あめの日が だいすき。', 1, 'maru', '#b9b6ff', '#ffb3e6', 'neko', 'dots', 'kira', 'w', 'maru', 'none', 'maru'],
    ['ひまわりん', 'いつも おひさまの ほうを むいている。', 2, 'maru', '#ffe066', '#ffa41b', 'hana', 'none', 'kira', 'sankaku', 'maru', 'none', 'happa'],
    ['らべんだ', 'いいにおいで みんなを ねむくする。', 2, 'nashi', '#cdb8ff', '#8f6fe0', 'usagi', 'hana', 'tare', 'smile', 'maru', 'none', 'none'],
    ['くろーばー', 'よつばを みつけると しあわせな きもち。', 2, 'heart', '#a6e3a1', '#5fb35a', 'happa', 'none', 'maru', 'w', 'heart', 'leaf', 'none'],
    ['ばらりん', 'とげは ないけど ちょっぴり つんでれ。', 2, 'tamago', '#ff6f91', '#ffc2d1', 'neko', 'uzu', 'tsuri', 'e', 'line', 'none', 'happa'],
    ['はなかんむ', 'はなの かんむりを あむのが とくい。', 3, 'mochi', '#fff3f7', '#ffa6c9', 'usagi', 'hana', 'kira', 'sankaku', 'heart', 'hanakan', 'maru'],
    ['はすのは', 'いけの まんなかで めいそう中。', 3, 'onigiri', '#ffd1e0', '#7cc28a', 'none', 'grad', 'nemu', 'smile', 'maru', 'hana', 'none'],
    ['みつばちぃ', 'はなの みつを あつめる はたらきもの。', 3, 'maru', '#ffd84d', '#5a4636', 'antena2', 'shima', 'kira', 'smile', 'maru', 'none', 'none'],
    ['ようせいリリ', 'はなびらの はねで そっと とぶ。', 4, 'shizuku', '#ece4ff', '#ffb8e6', 'hane', 'kira', 'kira', 'smile', 'maru', 'tiara', 'none'],
    ['さくらひめ', 'さくらの木の いちばん高い えだに すんでいる。', 4, 'maru', '#ffe0ea', '#ff8fb3', 'neko', 'hana', 'kira', 'sankaku', 'heart', 'sakura', 'kitsune'],
    ['にじばなの せい', '7色の はなを さかせる ふしぎな こ。', 5, 'kumo', '#fff0fb', '#b5f0ff', 'hana', 'niji', 'hoshi', 'sankaku', 'kira', 'hanakan', 'kitsune']
  ],
  umi: [
    ['しずくん', 'うみの しずくから うまれた。', 1, 'shizuku', '#9fe3ff', '#e6fbff', 'none', 'none', 'kira', 'smile', 'maru', 'none', 'none'],
    ['あわぷく', 'うれしいと ぷくぷく あわを ふく。', 1, 'maru', '#c7f0ff', '#ffffff', 'none', 'dots', 'ten', 'o', 'maru', 'none', 'none'],
    ['くらげっち', 'ゆらゆら ただよう のんびりや。', 1, 'obake', '#e5d4ff', '#ffc3e6', 'none', 'none', 'nemu', 'w', 'maru', 'none', 'none'],
    ['かにぴょ', 'よこあるきが とっても とくい。', 1, 'mochi', '#ff9a8a', '#ffe0d6', 'antena2', 'hara', 'maru', 'yaeba', 'maru', 'none', 'none'],
    ['たこぽん', '8本の あしは ひみつ。みえない。', 1, 'tamago', '#ffb0b0', '#ffe3e3', 'none', 'dots', 'maru', 'o', 'maru', 'none', 'none'],
    ['いるかる', 'ジャンプして にじを つくる。', 2, 'shizuku', '#8fc9ff', '#e8f4ff', 'hire', 'hara', 'kira', 'smile', 'maru', 'none', 'sakana'],
    ['ぺんぎゅ', 'おなかで すべるのが だいすき。', 2, 'tamago', '#5c6b8a', '#ffffff', 'none', 'hara', 'kira', 'tiny', 'maru', 'none', 'none'],
    ['ほたてん', 'からの中で おひるねするのが にっか。', 2, 'mochi', '#ffe0c2', '#ffb48a', 'none', 'tate', 'tare', 'w', 'maru', 'shell', 'none'],
    ['うみうさ', 'ふわふわの みみで うみの こえを きく。', 2, 'mochi', '#b28cff', '#ffe066', 'usagi', 'dots', 'maru', 'smile', 'maru', 'none', 'none'],
    ['さんごりん', 'あたまの サンゴが じまんの おしゃれさん。', 3, 'maru', '#ffb3c1', '#ff7a9a', 'none', 'dots', 'kira', 'smile', 'heart', 'sango', 'none'],
    ['まんぼう', 'ゆったり およぐ うみの のんびりや。', 3, 'kaku', '#b9cfe8', '#e9f2fb', 'hire', 'grad', 'maru', 'o', 'maru', 'ribbon', 'none'],
    ['ちんあなご', 'すなから ちょこっと かおを だす。', 3, 'nashi', '#fff6e0', '#ffad60', 'none', 'ten', 'ten', 'smile', 'maru', 'none', 'none'],
    ['にんぎょモア', 'うたうと なみが しずかになる。', 4, 'shizuku', '#a5f2e8', '#ffb8d9', 'hire', 'uroko', 'kira', 'smile', 'maru', 'pearl', 'sakana'],
    ['しゃちまる', 'うみの やさしい ボディーガード。', 4, 'maru', '#3d4a6b', '#ffffff', 'hire', 'hara', 'kira', 'yaeba', 'maru', 'none', 'sakana'],
    ['りゅうぐうの ひめ', 'うみの おしろから きた おひめさま。', 5, 'tamago', '#c8fff4', '#ff9ec7', 'hire', 'uroko', 'hoshi', 'sankaku', 'kira', 'tiara', 'sakana']
  ],
  sora: [
    ['くもっぴ', 'そらに うかぶ ふわふわ。', 1, 'kumo', '#ffffff', '#cfe6ff', 'none', 'none', 'ten', 'smile', 'maru', 'none', 'none'],
    ['ことりん', 'あさ いちばんに うたいだす。', 1, 'maru', '#ffe08a', '#ffb36b', 'tori', 'hara', 'kira', 'tiny', 'maru', 'none', 'none'],
    ['かみなりん', 'おこると ちょっと ぴりっと する。', 1, 'maru', '#fff27a', '#ff9f1c', 'tsuno', 'none', 'tsuri', 'yaeba', 'maru', 'none', 'kaminari'],
    ['にじぷー', 'あめの あとに あらわれる。', 1, 'mochi', '#eaf5ff', '#ffc6e0', 'none', 'niji', 'kira', 'w', 'maru', 'none', 'none'],
    ['ゆうやけ', 'ほっぺが いつも オレンジ色。', 1, 'tamago', '#ffc49b', '#ff8aa1', 'none', 'grad', 'nemu', 'smile', 'maru', 'none', 'maru'],
    ['ふうせんぬ', 'ぷかぷか うかぶ。ひもは ない。', 2, 'maru', '#ff9ccf', '#ffffff', 'none', 'kira', 'kira', 'o', 'maru', 'none', 'none'],
    ['つばさる', 'ちいさな はねで いっしょうけんめい とぶ。', 2, 'tamago', '#d8f0ff', '#ffffff', 'hane', 'none', 'kira', 'smile', 'maru', 'none', 'none'],
    ['ひつじぐも', 'もこもこの ツノを みると ねむくなる。', 2, 'kumo', '#f5f0ff', '#d8c8a8', 'hitsuji', 'none', 'nemu', 'w', 'maru', 'none', 'maru'],
    ['かざみどり', 'かぜの むきが すぐに わかる。', 2, 'onigiri', '#b8e986', '#5fb3ff', 'tori', 'obi', 'maru', 'tiny', 'maru', 'none', 'happa'],
    ['おひさまる', 'いるだけで まわりが ぽかぽか あったかい。', 3, 'hoshi', '#ffd84a', '#ff9f43', 'none', 'none', 'kira', 'sankaku', 'kira', 'none', 'none'],
    ['てんしっぽ', 'あたまの わっかが おきにいり。', 3, 'maru', '#fffaf0', '#ffe9a8', 'hane', 'none', 'kira', 'smile', 'maru', 'halo', 'maru'],
    ['プロペラん', 'あたまの プロペラで そらを おさんぽ。', 3, 'kaku', '#9ad7ff', '#ffd166', 'kuma', 'panel', 'maru', 'smile', 'maru', 'propeller', 'none'],
    ['オーロラ', 'よぞらに ひかりの カーテンを かける。', 4, 'shizuku', '#c3f5e9', '#c9b6ff', 'hane', 'grad', 'kira', 'smile', 'kira', 'star', 'kitsune'],
    ['そらくじら', 'くもの うみを およぐ おおきな こ。', 4, 'mochi', '#a9d3ff', '#ffffff', 'hire', 'hara', 'tare', 'smile', 'maru', 'cloud', 'sakana'],
    ['てんくうの りゅう', 'かみなりと にじを あやつる。', 5, 'tamago', '#bff0ff', '#ffd96a', 'tsuno2', 'uroko', 'tsuri', 'yaeba', 'kira', 'cloud', 'kaminari']
  ],
  mori: [
    ['どんぐりん', 'ぼうしは ぜったいに ぬがない。', 1, 'tamago', '#d99a63', '#8a5a32', 'donguri', 'none', 'maru', 'smile', 'maru', 'leaf', 'none'],
    ['きのこっぴ', 'かさの もようは ひとりずつ ちがう。', 1, 'onigiri', '#fff3e0', '#ff6b6b', 'kinoko', 'none', 'kira', 'smile', 'maru', 'none', 'none'],
    ['こけもも', 'しめった ところが すき。', 1, 'maru', '#9ed08a', '#ff8fa3', 'none', 'dots', 'ten', 'w', 'maru', 'none', 'none'],
    ['りすっこ', 'ほっぺに たねを かくしている。', 1, 'nashi', '#e8a26a', '#fff0dc', 'neko', 'hara', 'kira', 'w', 'maru', 'none', 'kitsune'],
    ['はっぱまる', 'はっぱで おふとんを つくる。', 1, 'maru', '#c4ea9a', '#6fbf4a', 'happa', 'none', 'maru', 'smile', 'maru', 'none', 'happa'],
    ['くまもふ', 'もりで いちばん だっこが うまい。', 2, 'maru', '#d9a77b', '#fff1e0', 'kuma', 'hara', 'maru', 'w', 'maru', 'none', 'maru'],
    ['こじかん', 'せなかの まだらもようが まぶしい。', 2, 'tamago', '#e8b48a', '#fff6ea', 'shika', 'dots', 'kira', 'tiny', 'maru', 'none', 'maru'],
    ['ふくろん', 'よるに おきて ほうほう なく もりの はかせ。', 2, 'mochi', '#b8a08a', '#fff4e0', 'neko', 'hara', 'kira', 'tiny', 'none', 'glasses', 'none'],
    ['かえるん', 'あめが ふると うたいだす。', 2, 'mochi', '#9be37b', '#fffbe0', 'kuma', 'hara', 'maru', 'sankaku', 'maru', 'none', 'none'],
    ['もりの こびと', 'とんがりぼうしの もりの まもりがみ。', 3, 'onigiri', '#ffe5cc', '#4caf7a', 'none', 'none', 'ten', 'smile', 'maru', 'witch', 'none'],
    ['きつねび', 'しっぽの ほのおは さわっても あったかいだけ。', 3, 'onigiri', '#ffb36b', '#fff3e0', 'neko', 'hara', 'tsuri', 'w', 'line', 'none', 'kitsune'],
    ['ほたるん', 'よるの もりを てらす ちいさな あかり。', 3, 'maru', '#d8ff9a', '#fff27a', 'antena2', 'kira', 'kira', 'smile', 'maru', 'none', 'maru'],
    ['もりの せいれい', 'この こが いると 木が よく そだつ。', 4, 'shizuku', '#c9f5b8', '#7fd67a', 'happa', 'hana', 'kira', 'smile', 'heart', 'hanakan', 'happa'],
    ['こはくう', 'こはく色の めで すべてを みとおす。', 4, 'maru', '#ffcf70', '#c97a2b', 'shika', 'uzu', 'hoshi', 'w', 'maru', 'leaf', 'kitsune'],
    ['せかいじゅの こ', 'いちばん ふるい 木から うまれた。', 5, 'kumo', '#bff2b0', '#ffd6e8', 'shika', 'hana', 'kira', 'sankaku', 'kira', 'hanakan', 'happa']
  ],
  hoshi: [
    ['ほしっこ', 'ながれぼしに のって やってきた。', 1, 'hoshi', '#fff08a', '#ffd23f', 'none', 'none', 'kira', 'smile', 'maru', 'none', 'none'],
    ['つきみん', 'まんげつの よるは げんき いっぱい。', 1, 'maru', '#fff6c8', '#c9c3ff', 'tsuki', 'none', 'nemu', 'w', 'maru', 'none', 'none'],
    ['よぞらん', 'からだの ほしが ちかちか ひかる。', 1, 'mochi', '#4a4f8f', '#ffe680', 'none', 'hoshi', 'kira', 'smile', 'maru', 'none', 'none'],
    ['すいせい', 'しっぽを ひいて びゅーんと はしる。', 1, 'shizuku', '#a9e6ff', '#ffffff', 'none', 'grad', 'tsuri', 'smile', 'maru', 'none', 'hoshi'],
    ['うちゅうねこ', 'ヘルメットは ひつようない。', 1, 'maru', '#b8a8ff', '#ffe9ff', 'neko', 'dots', 'kira', 'neko3', 'maru', 'none', 'neko'],
    ['どせいちゃん', 'わっかを くるくる まわして あそぶ。', 2, 'maru', '#ffcf9c', '#c9a3ff', 'none', 'wakka', 'maru', 'smile', 'maru', 'none', 'none'],
    ['ほしうさ', 'つきの うさぎの いとこ。', 2, 'tamago', '#fff9ff', '#ffd1f0', 'usagi', 'hoshi', 'kira', 'w', 'maru', 'none', 'maru'],
    ['みかづき', 'ほそい つきの ゆりかごで ねむる。', 2, 'onigiri', '#d9d4ff', '#fff3a0', 'tsuki', 'none', 'nemu', 'smile', 'maru', 'none', 'none'],
    ['こめっと', 'きらきらの こなを まいて あるく。', 2, 'heart', '#ffd1f2', '#fff28a', 'hoshi', 'kira', 'kira', 'smile', 'kira', 'none', 'hoshi'],
    ['せいざのこ', 'からだに せいざが うかびあがる。', 3, 'maru', '#3b3f7a', '#bfe3ff', 'hoshi', 'hoshi', 'kira', 'smile', 'maru', 'star', 'hoshi'],
    ['うちゅうじん', 'ちきゅうの おかしが だいすき。', 3, 'tamago', '#a8ffcf', '#c3a8ff', 'antena', 'none', 'ichi', 'o', 'maru', 'none', 'none'],
    ['ほしのかけら', 'おちてきた ほしの ひとかけら。', 3, 'hoshi', '#cfe8ff', '#ffffff', 'none', 'kira', 'ten', 'smile', 'kira', 'none', 'none'],
    ['ぎんがひめ', 'ぎんがの まんなかで うたう。', 4, 'shizuku', '#2f2e6e', '#ffb8f0', 'hoshi', 'hoshi', 'hoshi', 'sankaku', 'kira', 'tiara', 'kitsune'],
    ['ながれぼし', 'ねがいごとを かなえて くれる…かも。', 4, 'hoshi', '#fff3b0', '#ff9fd0', 'none', 'grad', 'kira', 'sankaku', 'heart', 'star', 'hoshi'],
    ['ほしぞらの おう', 'よぞら ぜんぶが この こ。', 5, 'maru', '#26285c', '#ffe066', 'tsuki', 'hoshi', 'hoshi', 'smile', 'kira', 'crown', 'hoshi']
  ],
  obake: [
    ['おばけっち', 'おどかすのが にがて。', 1, 'obake', '#ffffff', '#e0e6ff', 'none', 'none', 'maru', 'o', 'maru', 'none', 'none'],
    ['もやもや', 'きりの 中から ふわっと あらわれる。', 1, 'kumo', '#e6e0f5', '#c3b8e6', 'none', 'none', 'nemu', 'e', 'maru', 'none', 'none'],
    ['ひとつめん', 'おおきな めで じっと みつめる。', 1, 'maru', '#d8c8ff', '#ffffff', 'none', 'none', 'ichi', 'smile', 'maru', 'none', 'none'],
    ['かぼちゃん', 'ハロウィンが いちねんじゅう つづいてほしい。', 1, 'mochi', '#ffa94d', '#5c8a3a', 'happa', 'tate', 'tsuri', 'yaeba', 'maru', 'none', 'none'],
    ['こうもりん', 'さかさまに ぶらさがって ねる。', 1, 'maru', '#8a7ab0', '#ffd1e8', 'koumori', 'hara', 'kira', 'yaeba', 'maru', 'none', 'none'],
    ['ちょうちん', 'ぶらさがって あかりを ともす。', 2, 'tamago', '#ff8a7a', '#ffe08a', 'none', 'shima', 'ichi', 'pero', 'maru', 'none', 'none'],
    ['ゆうれいねこ', 'ときどき かべを すりぬける。', 2, 'obake', '#eef6ff', '#bfe1ff', 'neko', 'none', 'tare', 'neko3', 'maru', 'none', 'none'],
    ['ちびあくま', 'いたずらが だいすき。でも すぐ あやまる。', 2, 'maru', '#ff8fb0', '#3d2a4a', 'akuma', 'none', 'tsuri', 'yaeba', 'maru', 'none', 'akuma'],
    ['ミイラん', 'ほうたいを まきすぎた。', 2, 'kaku', '#fff8e8', '#e0d6c0', 'none', 'shima', 'ten', 'smile', 'maru', 'none', 'none'],
    ['まじょっこ', 'ほうきに のる れんしゅう中。', 3, 'onigiri', '#c9a8ff', '#3d2a5a', 'none', 'none', 'kira', 'pero', 'maru', 'witch', 'none'],
    ['ひのたまん', 'あおい ほのおで ゆらゆら ゆれる。', 3, 'shizuku', '#9fd8ff', '#e0f4ff', 'none', 'grad', 'kira', 'o', 'maru', 'none', 'none'],
    ['がいこっち', 'ほねほね だけど こころは あったかい。', 3, 'maru', '#fafafa', '#5a5a6a', 'none', 'heart', 'ten', 'w', 'maru', 'ribbon', 'none'],
    ['ゆめくい', 'こわい ゆめを たべて くれる。', 4, 'kumo', '#d6c2ff', '#ffb8e0', 'tsuki', 'hoshi', 'nemu', 'w', 'heart', 'moon', 'kitsune'],
    ['きゅうけつひめ', 'トマトジュースが だいすき。', 4, 'maru', '#f5f0ff', '#d6336c', 'akuma', 'none', 'kira', 'yaeba', 'heart', 'ribbon', 'akuma'],
    ['おばけの おう', 'やさしい おばけたちの おうさま。', 5, 'obake', '#ffffff', '#b197fc', 'tsuno2', 'kira', 'hoshi', 'sankaku', 'kira', 'crown', 'none']
  ],
  kikai: [
    ['ろぼっこ', 'ネジを まくと うごきだす。', 1, 'kaku', '#c8d6e5', '#ffd166', 'neji', 'panel', 'mecha', 'smile', 'maru', 'none', 'none'],
    ['でんちゅう', 'でんきを ためるのが とくい。', 1, 'kaku', '#ffe066', '#4dabf7', 'antena', 'obi', 'maru', 'smile', 'maru', 'none', 'kaminari'],
    ['ぜんまい', 'ゆっくり すすむ。でも とまらない。', 1, 'maru', '#ffc9a8', '#a0aec0', 'neji', 'none', 'ten', 'w', 'maru', 'none', 'bane'],
    ['ぴこぴこ', 'あたまの ランプで きもちを つたえる。', 1, 'kaku', '#b2f2bb', '#ff8787', 'antena', 'panel', 'ten', 'tiny', 'maru', 'none', 'none'],
    ['ぽっとん', 'おゆが わくと ぽっと あかくなる。', 1, 'tamago', '#ffb3c6', '#ffffff', 'none', 'obi', 'kira', 'o', 'maru', 'none', 'none'],
    ['ねじまき', 'せなかの ネジは わすれずに まいてね。', 2, 'tamago', '#a5d8ff', '#ffe066', 'neji', 'panel', 'kira', 'smile', 'line', 'none', 'bane'],
    ['ラジオん', 'すきな きょくを ながして くれる。', 2, 'kaku', '#ff9f80', '#ffe8a3', 'antena', 'dots', 'maru', 'sankaku', 'maru', 'headphone', 'none'],
    ['どろーん', 'まいにち そらから みまもっている。', 2, 'mochi', '#d0ebff', '#495057', 'none', 'panel', 'ichi', 'smile', 'maru', 'propeller', 'none'],
    ['ゲームん', 'ボタンを おすと よろこぶ。', 2, 'kaku', '#d0bfff', '#ff6b9d', 'none', 'panel', 'ten', 'w', 'maru', 'none', 'none'],
    ['メカねこ', 'ねこの きもちが わかる ハイテク きかい。', 3, 'maru', '#c3fae8', '#868e96', 'neko', 'panel', 'mecha', 'neko3', 'maru', 'headphone', 'neko'],
    ['うちゅうロボ', 'つきまで ひとっとび。', 3, 'tamago', '#e9ecef', '#ff6b6b', 'antena', 'panel', 'mecha', 'sankaku', 'maru', 'star', 'none'],
    ['はぐるまん', 'あたまの はぐるまが くるくる まわる。', 3, 'kaku', '#ffd8a8', '#adb5bd', 'none', 'uzu', 'maru', 'smile', 'maru', 'gear', 'bane'],
    ['アイドロイド', 'うたって おどれる ロボット。', 4, 'maru', '#ffe3f1', '#74c0fc', 'antena2', 'panel', 'kira', 'sankaku', 'heart', 'headphone', 'none'],
    ['ゆめマシン', 'すきな ゆめを みせて くれる。', 4, 'kaku', '#b197fc', '#ffe066', 'tsuki', 'panel', 'mecha', 'smile', 'kira', 'star', 'bane'],
    ['ちょうごうきん', 'ひかる ボディの でんせつの ロボ。', 5, 'kaku', '#ffe066', '#ff8787', 'tsuno', 'panel', 'mecha', 'sankaku', 'kira', 'crown', 'kaminari']
  ]
};

var SPECIES = [];
(function () {
  var n = 0;
  KEI.forEach(function (k) {
    SP_RAW[k.id].forEach(function (a) {
      n++;
      SPECIES.push({ id: n, no: n, name: a[0], desc: a[1], r: a[2], kei: k.id, body: a[3], c1: a[4], c2: a[5],
        ear: a[6], pat: a[7], eye: a[8], mouth: a[9], cheek: a[10], acc: a[11], tail: a[12] });
    });
  });
})();
function spById(id) { return SPECIES[id - 1]; }
function keiById(id) { for (var i = 0; i < KEI.length; i++) if (KEI[i].id === id) return KEI[i]; return KEI[0]; }

var STAGE_NAME = ['あかちゃん', 'こども', 'おとな'];
var GROW_EXP = [40, 160];          // あかちゃん→こども / こども→おとな に いる けいけん
var RARE_RATE = [45, 28, 16, 8, 3]; // ガチャの でる わりあい(%)
var KAKERA_GET = [5, 8, 12, 20, 30];      // ダブったときの かけら
var KAKERA_COST = [30, 50, 80, 120, 180]; // かけらで こうかん
var KAKERA_EGG = 10;                      // 見つけた こを もういちど たまごで もらう
var GACHA_COST = 100;
var GACHA_TENJO = 5;               // 5回目は かならず 新しいこ(4回つづけて ダブったら)

var PERS = {
  genki: { name: 'げんきっこ', desc: 'あそぶのが だいすき' },
  kuishinbo: { name: 'くいしんぼ', desc: 'おやつに めがない' },
  amaenbo: { name: 'あまえんぼ', desc: 'なでなでが だいすき' },
  kireizuki: { name: 'きれいずき', desc: 'いつも ぴかぴか' },
  nonbiri: { name: 'のんびりや', desc: 'ねるのが とくい' }
};

var FOODS = {
  gohan: [
    { id: 'onigiri', name: 'おにぎり', emo: '🍙', cost: 0, hunger: 30, happy: 3 },
    { id: 'soup', name: 'やさいスープ', emo: '🥣', cost: 10, hunger: 25, happy: 5, energy: 12 },
    { id: 'pancake', name: 'パンケーキ', emo: '🥞', cost: 15, hunger: 35, happy: 10 },
    { id: 'curry', name: 'カレー', emo: '🍛', cost: 20, hunger: 50, happy: 8 },
    { id: 'sushi', name: 'おすし', emo: '🍣', cost: 30, hunger: 40, happy: 14, naka: 2 }
  ],
  oyatsu: [
    { id: 'cookie', name: 'クッキー', emo: '🍪', cost: 0, hunger: 6, happy: 12 },
    { id: 'ichigo', name: 'いちご', emo: '🍓', cost: 8, hunger: 6, happy: 15 },
    { id: 'pudding', name: 'プリン', emo: '🍮', cost: 12, hunger: 10, happy: 20 },
    { id: 'ice', name: 'アイス', emo: '🍨', cost: 15, hunger: 8, happy: 24 },
    { id: 'candy', name: 'ほしのキャンディ', emo: '🍭', cost: 25, hunger: 4, happy: 22, naka: 3 }
  ]
};

/* かべがみ(css の class で えがく) */
var WALLS = [
  { id: 'w_pink', name: 'いちごミルク', cost: 0 },
  { id: 'w_mint', name: 'ミントストライプ', cost: 150 },
  { id: 'w_sky', name: 'そらいろ くも', cost: 200 },
  { id: 'w_lav', name: 'ラベンダー チェック', cost: 200 },
  { id: 'w_cream', name: 'クリーム ハート', cost: 250 },
  { id: 'w_mori', name: 'もりの はっぱ', cost: 300 },
  { id: 'w_umi', name: 'うみの あわ', cost: 300 },
  { id: 'w_okashi', name: 'おかしの いえ', cost: 400 },
  { id: 'w_night', name: 'ほしぞら', cost: 450 },
  { id: 'w_niji', name: 'ゆめかわ にじ', cost: 600 }
];
/* かぐ(おく ばしょ ごとに 1つ) */
var SLOTS = { left: 'ゆかの ひだり', right: 'ゆかの みぎ', wall: 'かべ', rug: 'ラグ' };
var ITEMS = [
  { id: 'i_plant', name: 'はなたば', emo: '💐', slot: 'left', cost: 120 },
  { id: 'i_bear', name: 'くまの ぬいぐるみ', emo: '🧸', slot: 'left', cost: 200 },
  { id: 'i_lamp', name: 'あかりスタンド', emo: '🏮', slot: 'left', cost: 220 },
  { id: 'i_cactus', name: 'さぼてん', emo: '🌵', slot: 'left', cost: 150 },
  { id: 'i_books', name: 'えほんの やま', emo: '📚', slot: 'right', cost: 150 },
  { id: 'i_gift', name: 'プレゼントばこ', emo: '🎁', slot: 'right', cost: 180 },
  { id: 'i_fish', name: 'きんぎょばち', emo: '🐠', slot: 'right', cost: 260 },
  { id: 'i_radio', name: 'ラジオ', emo: '📻', slot: 'right', cost: 240 },
  { id: 'i_clock', name: 'まるい とけい', emo: '🕰️', slot: 'wall', cost: 160 },
  { id: 'i_pic', name: 'えの がくぶち', emo: '🖼️', slot: 'wall', cost: 200 },
  { id: 'i_garland', name: 'ガーランド', emo: '🎏', slot: 'wall', cost: 220 },
  { id: 'i_rainbow', name: 'にじの かざり', emo: '🌈', slot: 'wall', cost: 300 },
  { id: 'r_pink', name: 'ピンクの まるラグ', rug: '#ffc9dc', slot: 'rug', cost: 100 },
  { id: 'r_mint', name: 'ミントの まるラグ', rug: '#bdeedd', slot: 'rug', cost: 100 },
  { id: 'r_star', name: 'ほしの ラグ', rug: '#fff0a6', slot: 'rug', cost: 180, star: 1 },
  { id: 'r_lav', name: 'ふわふわ ラグ', rug: '#d9ccff', slot: 'rug', cost: 160 }
];

/* まいにちの ミッション */
var MISSIONS = [
  { id: 'feed', text: 'ごはんを 3かい あげる', goal: 3 },
  { id: 'snack', text: 'おやつを 2かい あげる', goal: 2 },
  { id: 'pet', text: 'なでなで 5かい', goal: 5 },
  { id: 'bath', text: 'おふろに 1かい いれる', goal: 1 },
  { id: 'clean', text: 'うんちを 2こ そうじする', goal: 2 },
  { id: 'game', text: 'ゲームで 2かい あそぶ', goal: 2 },
  { id: 'ball', text: 'ボールで 3かい あそぶ', goal: 3 },
  { id: 'gacha', text: 'ガチャを 1かい まわす', goal: 1 },
  { id: 'score', text: 'ゲームで コインを 60まい かせぐ', goal: 60 },
  { id: 'sleep', text: 'でんきを けして ねかせる', goal: 1 }
];
var MISSION_COIN = 60, MISSION_ALL_COIN = 120, MISSION_ALL_KAKERA = 5;

/* ログインボーナス(7日で ひとまわり) */
var LOGIN_BONUS = [
  { coin: 60 }, { coin: 80 }, { kakera: 10 }, { coin: 120 }, { coin: 150 }, { kakera: 15 }, { coin: 200, ticket: 1 }
];

/* じっせき(しょうごう) */
var ACHS = [
  { id: 'hatch1', name: 'はじめまして', title: 'おせわ がかり', desc: 'たまごを はじめて かえした', coin: 50 },
  { id: 'child1', name: 'すくすく', title: 'すくすく そだて', desc: 'こどもに そだてた', coin: 100 },
  { id: 'adult1', name: 'りっぱに なったね', title: 'そだての めいじん', desc: 'おとなに そだてた', coin: 200 },
  { id: 'adult5', name: 'おとな 5ひき', title: 'ベテラン そだて', desc: '5ひき おとなに そだてた', coin: 400 },
  { id: 'shiny1', name: 'きらきら', title: 'きらきら マスター', desc: 'きらきら色の こを そだてた', coin: 300 },
  { id: 'pers5', name: 'いろんな せいかく', title: 'こころの はかせ', desc: '5つの せいかく ぜんぶに そだてた', coin: 500 },
  { id: 'tabi1', name: 'いってらっしゃい', title: 'みおくり びと', desc: 'たびだちを 1かい みおくった', coin: 300 },
  { id: 'tabi5', name: 'たびだち 5かい', title: 'あったかい いえ', desc: 'たびだちを 5かい みおくった', coin: 600 },
  { id: 'col10', name: '10しゅ あつめた', title: 'ずかん みならい', desc: 'ずかんを 10しゅ うめた', coin: 100 },
  { id: 'col30', name: '30しゅ あつめた', title: 'ずかん がかり', desc: 'ずかんを 30しゅ うめた', coin: 200 },
  { id: 'col60', name: '60しゅ あつめた', title: 'ずかん はかせ', desc: 'ずかんを 60しゅ うめた', coin: 400 },
  { id: 'col90', name: '90しゅ あつめた', title: 'ずかん めいじん', desc: 'ずかんを 90しゅ うめた', coin: 600 },
  { id: 'col120', name: 'ずかん コンプリート', title: 'ふわもち マスター', desc: '120しゅ ぜんぶ あつめた', coin: 1500 },
  { id: 'keiall', name: '8けいとう', title: 'たびの たんけんか', desc: '8つの けいとう ぜんぶに であった', coin: 200 },
  { id: 'star5', name: 'でんせつの こ', title: 'ラッキー スター', desc: '★5の こに であった', coin: 300 },
  { id: 'game30', name: 'ゲーム だいすき', title: 'あそびの たつじん', desc: 'ゲームで 30かい あそんだ', coin: 200 },
  { id: 'catch40', name: 'キャッチ めいじん', title: 'おやつハンター', desc: 'おやつキャッチで 40てん', coin: 200 },
  { id: 'look15', name: 'はんしゃしんけい', title: 'すばやい ひと', desc: 'あっちむいてぽんで 15てん', coin: 200 },
  { id: 'balloon25', name: 'ふうせん めいじん', title: 'ふうせん マスター', desc: 'ふうせんぽんで 25てん', coin: 200 },
  { id: 'card1', name: 'きおくの てんさい', title: 'カード めいじん', desc: 'カードめくりを 6かい いないの まちがいで クリア', coin: 200 },
  { id: 'login7', name: '1しゅうかん', title: 'まいにち えらい', desc: 'ログイン 7日', coin: 200 },
  { id: 'login30', name: '1かげつ', title: 'なかよし じょうれん', desc: 'ログイン 30日', coin: 800 },
  { id: 'room5', name: 'もようがえ', title: 'インテリア すき', desc: 'かぐや かべがみを 5こ かった', coin: 200 },
  { id: 'pet100', name: 'なでなで 100', title: 'なでなで の て', desc: '100かい なでた', coin: 200 },
  { id: 'lv10', name: 'レベル 10', title: 'いちにんまえ', desc: 'プレイヤーレベル 10', coin: 300 },
  { id: 'lv20', name: 'レベル 20', title: 'ふわもち ちょうろう', desc: 'プレイヤーレベル 20', coin: 600 }
];

/* きせつの かざり(本物の 日づけで かわる) */
var SEASONS = {
  1: { name: 'おしょうがつ', floor: '🎍', table: 'kagami', fall: '', wall: '🧧' },
  2: { name: 'バレンタイン', floor: '💝', table: '🍫', fall: 'heart', wall: '' },
  3: { name: 'ひなまつり', floor: '🎎', table: '🍡', fall: 'sakura', wall: '' },
  4: { name: 'おはなみ', floor: '🌷', table: '🍡', fall: 'sakura', wall: '' },
  5: { name: 'こどもの日', floor: '🌿', table: '', fall: '', wall: '🎏' },
  6: { name: 'つゆ', floor: '☂️', table: '🐸', fall: 'rain', wall: '' },
  7: { name: 'たなばた', floor: '🎋', table: '🍧', fall: '', wall: '' },
  8: { name: 'なつやすみ', floor: '🌻', table: '🍉', fall: '', wall: '🎐' },
  9: { name: 'おつきみ', floor: '🎑', table: '🍡', fall: '', wall: '' },
  10: { name: 'ハロウィン', floor: '🎃', table: '🍬', fall: '', wall: '🦇' },
  11: { name: 'あき', floor: '🍁', table: '🍠', fall: 'momiji', wall: '' },
  12: { name: 'クリスマス', floor: '🎄', table: '🎂', fall: 'snow', wall: '' }
};
