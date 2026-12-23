/* data.js — ふわもち育て のデータ(キャラ120種+季節の子・食べもの・家具・ミッション・実績)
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
    ['もちぷに', '白くてやわらかい。指でおすと、ぷにっとへこむ。', 1, 'mochi', '#fff3ec', '#ffc4d4', 'none', 'none', 'kira', 'w', 'maru', 'sakura', 'none'],
    ['ちょこまる', 'いつも甘いチョコのにおいがする。', 1, 'maru', '#b07d62', '#f6dcc8', 'kuma', 'hara', 'maru', 'smile', 'maru', 'none', 'maru'],
    ['いちごっこ', '頭の葉っぱがチャームポイント。', 1, 'tamago', '#ff8fa6', '#fff2a8', 'ichigo', 'ichigo', 'shiro', 'o', 'maru', 'none', 'none'],
    ['まかろにゃ', '二色のころんとした体。', 1, 'mochi', '#bdeadb', '#ffc9dc', 'neko', 'obi', 'ten', 'neko3', 'maru', 'ribbon', 'neko'],
    ['くっきぃ', 'かじると、さくっといい音がする。', 1, 'maru', '#e6b47e', '#7a4c34', 'kuma', 'ten', 'maru', 'yaeba', 'maru', 'none', 'maru'],
    ['ぷりんる', 'カラメルの帽子でぷるるん。', 2, 'mochi', '#ffe38f', '#b8733f', 'none', 'choco', 'nico', 'pero', 'maru', 'cherry', 'none'],
    ['どーなっつん', 'ピンクのアイシングとカラフルなつぶが自まん。', 2, 'maru', '#f2c48c', '#ff9cc5', 'none', 'sprinkle', 'donut', 'grin', 'maru', 'none', 'none'],
    ['わたあめこ', 'ふわふわすぎて、風でとんでいく。', 2, 'kumo', '#ffd3ec', '#cfe2ff', 'none', 'grad', 'ten', 'heartm', 'maru', 'none', 'kumo'],
    ['まっちゃもち', 'ちょっぴり苦くて、とてもやさしい。', 2, 'mochi', '#b5d98c', '#fdf6e3', 'usagi', 'hara', 'tare', 'omega', 'maru', 'none', 'maru'],
    ['あいすくりん', '3段アイスにあこがれている。', 3, 'shizuku', '#c8f1e3', '#ffb3c6', 'neko', 'choco', 'kira', 'pero', 'heart', 'cherry', 'none'],
    ['ぱふぇりん', 'グラスからはみ出す元気もの。', 3, 'tamago', '#fff0f5', '#ff7fa0', 'usagi', 'obi', 'hoshi', 'sankaku', 'maru', 'cream', 'none'],
    ['かすてらん', 'はちみつ色のふかふかボディ。', 3, 'kaku', '#ffd66e', '#8b5a2b', 'kuma', 'kasa', 'maru', 'w', 'maru', 'bell', 'none'],
    ['しょーとけいき', 'いちごのかざりが宝もの。', 4, 'kaku', '#fffaf3', '#ff8ca2', 'neko', 'obi', 'shiro', 'sankaku', 'heart', 'ichigo', 'neko'],
    ['きゃんでぃあ', 'ぐるぐるあめの魔法つかい。', 4, 'maru', '#ffb5d4', '#ffffff', 'tsuno', 'uzu', 'heart', 'pero', 'maru', 'ribbon', 'hoshi'],
    ['ろいやるぱんけ', 'メープルの香りの王さま。', 5, 'mochi', '#f3c27c', '#ffe28a', 'kuma', 'choco', 'kira', 'sankaku', 'kira', 'crown', 'maru']
  ],
  ohana: [
    ['さくらもち', '春が来ると、ほっぺがもっとピンクになる。', 1, 'maru', '#ffdde7', '#ff9fbc', 'hana', 'none', 'kira', 'heartm', 'maru', 'none', 'none'],
    ['たんぽぽん', 'わた毛をふーっととばすのがしゅみ。', 1, 'kumo', '#fff07a', '#ffb627', 'none', 'none', 'tsubu', 'grin', 'maru', 'hana', 'none'],
    ['ちゅーりー', 'チューリップのつぼみから生まれた。', 1, 'nashi', '#ffd84d', '#ff8fa6', 'happa', 'grad', 'shiro', 'o', 'maru', 'none', 'none'],
    ['すずらんこ', 'ちりん、と小さな声で鳴く。', 1, 'onigiri', '#f7fff0', '#a8d98a', 'tare', 'none', 'nemu', 'line', 'maru', 'bell', 'none'],
    ['あじさいむ', '雨の日が大好き。', 1, 'maru', '#b9b6ff', '#ffb3e6', 'neko', 'dots', 'kira', 'w', 'maru', 'none', 'maru'],
    ['ひまわりん', 'いつもお日さまの方を向いている。', 2, 'maru', '#ffe066', '#ffa41b', 'hana', 'none', 'kira', 'grin', 'maru', 'none', 'happa'],
    ['らべんだ', 'いいにおいで、みんなを眠くする。', 2, 'nashi', '#cdb8ff', '#8f6fe0', 'usagi', 'hana', 'jito', 'smile', 'maru', 'none', 'none'],
    ['くろーばー', '四つ葉を見つけると、しあわせな気もち。', 2, 'heart', '#a6e3a1', '#5fb35a', 'happa', 'none', 'maru', 'w', 'heart', 'leaf', 'none'],
    ['ばらりん', 'とげはないけど、ちょっぴりツンデレ。', 2, 'tamago', '#ff6f91', '#ffc2d1', 'neko', 'uzu', 'tsuri', 'e', 'line', 'none', 'happa'],
    ['はなかんむ', '花のかんむりを編むのがとくい。', 3, 'mochi', '#fff3f7', '#ffa6c9', 'usagi', 'hana', 'shiro', 'sankaku', 'heart', 'hanakan', 'maru'],
    ['はすのは', '池のまん中でめいそう中。', 3, 'onigiri', '#ffd1e0', '#7cc28a', 'none', 'grad', 'jito', 'smile', 'maru', 'hana', 'none'],
    ['みつばちぃ', '花のみつを集めるはたらきもの。', 3, 'maru', '#ffd84d', '#5a4636', 'antena2', 'shima', 'kira', 'smile', 'maru', 'none', 'none'],
    ['ようせいリリ', '花びらの羽で、そっと飛ぶ。', 4, 'shizuku', '#ece4ff', '#ffb8e6', 'hane', 'kira', 'hoshi', 'smile', 'maru', 'tiara', 'none'],
    ['さくらひめ', '桜の木のいちばん高い枝に住んでいる。', 4, 'maru', '#ffe0ea', '#ff8fb3', 'neko', 'hana', 'kira', 'sankaku', 'heart', 'sakura', 'kitsune'],
    ['にじばなの せい', '7色の花をさかせる、ふしぎな子。', 5, 'kumo', '#fff0fb', '#b5f0ff', 'hana', 'niji', 'hoshi', 'sankaku', 'kira', 'hanakan', 'kitsune']
  ],
  umi: [
    ['しずくん', '海のしずくから生まれた。', 1, 'shizuku', '#9fe3ff', '#e6fbff', 'none', 'none', 'kira', 'smile', 'maru', 'none', 'none'],
    ['あわぷく', 'うれしいと、ぷくぷく泡をふく。', 1, 'maru', '#c7f0ff', '#ffffff', 'none', 'dots', 'donut', 'o', 'maru', 'none', 'none'],
    ['くらげっち', 'ゆらゆらただよう、のんびりや。', 1, 'obake', '#e5d4ff', '#ffc3e6', 'none', 'none', 'nemu', 'w', 'maru', 'none', 'none'],
    ['かにぴょ', '横歩きがとってもとくい。', 1, 'mochi', '#ff9a8a', '#ffe0d6', 'antena2', 'hara', 'maru', 'kiba2', 'maru', 'none', 'none'],
    ['たこぽん', '8本の足はひみつ。見えない。', 1, 'tamago', '#ffb0b0', '#ffe3e3', 'none', 'dots', 'maru', 'o', 'maru', 'none', 'none'],
    ['いるかる', 'ジャンプして虹をつくる。', 2, 'shizuku', '#8fc9ff', '#e8f4ff', 'hire', 'hara', 'shiro', 'grin', 'maru', 'none', 'sakana'],
    ['ぺんぎゅ', 'おなかですべるのが大好き。', 2, 'tamago', '#5c6b8a', '#ffffff', 'none', 'hara', 'kira', 'tiny', 'maru', 'none', 'none'],
    ['ほたてん', '貝がらの中でお昼ねするのが日課。', 2, 'mochi', '#ffe0c2', '#ffb48a', 'none', 'tate', 'tare', 'w', 'maru', 'shell', 'none'],
    ['うみうさ', 'ふわふわの耳で、海の声を聞く。', 2, 'mochi', '#b28cff', '#ffe066', 'usagi', 'dots', 'tsubu', 'smile', 'maru', 'none', 'none'],
    ['さんごりん', '頭のサンゴが自まんのおしゃれさん。', 3, 'maru', '#ffb3c1', '#ff7a9a', 'none', 'dots', 'shiro', 'smile', 'heart', 'sango', 'none'],
    ['まんぼう', 'ゆったり泳ぐ、海ののんびりや。', 3, 'kaku', '#b9cfe8', '#e9f2fb', 'hire', 'grad', 'maru', 'o', 'maru', 'ribbon', 'none'],
    ['ちんあなご', '砂からちょこっと顔を出す。', 3, 'nashi', '#fff6e0', '#ffad60', 'none', 'ten', 'ten', 'line', 'maru', 'none', 'none'],
    ['にんぎょモア', '歌うと、波がしずかになる。', 4, 'shizuku', '#a5f2e8', '#ffb8d9', 'hire', 'uroko', 'hoshi', 'smile', 'maru', 'pearl', 'sakana'],
    ['しゃちまる', '海のやさしいボディーガード。', 4, 'maru', '#3d4a6b', '#ffffff', 'hire', 'hara', 'kira', 'yaeba', 'maru', 'none', 'sakana'],
    ['りゅうぐうの ひめ', '海のお城から来たおひめさま。', 5, 'tamago', '#c8fff4', '#ff9ec7', 'hire', 'uroko', 'hoshi', 'heartm', 'kira', 'tiara', 'sakana']
  ],
  sora: [
    ['くもっぴ', '空にうかぶ、ふわふわ。', 1, 'kumo', '#ffffff', '#cfe6ff', 'none', 'none', 'tsubu', 'smile', 'maru', 'none', 'none'],
    ['ことりん', '朝いちばんに歌いだす。', 1, 'maru', '#ffe08a', '#ffb36b', 'tori', 'hara', 'shiro', 'tiny', 'maru', 'none', 'none'],
    ['かみなりん', 'おこると、ちょっとぴりっとする。', 1, 'maru', '#fff27a', '#ff9f1c', 'tsuno', 'none', 'tsuri', 'yaeba', 'maru', 'none', 'kaminari'],
    ['にじぷー', '雨のあとにあらわれる。', 1, 'mochi', '#eaf5ff', '#ffc6e0', 'none', 'niji', 'donut', 'w', 'maru', 'none', 'none'],
    ['ゆうやけ', 'ほっぺがいつもオレンジ色。', 1, 'tamago', '#ffc49b', '#ff8aa1', 'none', 'grad', 'nemu', 'smile', 'maru', 'none', 'maru'],
    ['ふうせんぬ', 'ぷかぷかうかぶ。ひもはない。', 2, 'maru', '#ff9ccf', '#ffffff', 'none', 'kira', 'shiro', 'o', 'maru', 'none', 'none'],
    ['つばさる', '小さな羽で、いっしょうけんめい飛ぶ。', 2, 'tamago', '#d8f0ff', '#ffffff', 'hane', 'none', 'tsubu', 'grin', 'maru', 'none', 'none'],
    ['ひつじぐも', 'もこもこのツノを見ると眠くなる。', 2, 'kumo', '#f5f0ff', '#d8c8a8', 'hitsuji', 'none', 'nemu', 'omega', 'maru', 'none', 'maru'],
    ['かざみどり', '風の向きがすぐにわかる。', 2, 'onigiri', '#b8e986', '#5fb3ff', 'tori', 'obi', 'maru', 'tiny', 'maru', 'none', 'happa'],
    ['おひさまる', 'いるだけで、まわりがぽかぽか温かい。', 3, 'hoshi', '#ffd84a', '#ff9f43', 'none', 'none', 'kira', 'grin', 'kira', 'none', 'none'],
    ['てんしっぽ', '頭のわっかがお気に入り。', 3, 'maru', '#fffaf0', '#ffe9a8', 'hane', 'none', 'kira', 'smile', 'maru', 'halo', 'maru'],
    ['プロペラん', '頭のプロペラで、空をおさんぽ。', 3, 'kaku', '#9ad7ff', '#ffd166', 'kuma', 'panel', 'shiro', 'smile', 'maru', 'propeller', 'none'],
    ['オーロラ', '夜空に光のカーテンをかける。', 4, 'shizuku', '#c3f5e9', '#c9b6ff', 'hane', 'grad', 'jito', 'smile', 'kira', 'star', 'kitsune'],
    ['そらくじら', '雲の海を泳ぐ、大きな子。', 4, 'mochi', '#a9d3ff', '#ffffff', 'hire', 'hara', 'tare', 'smile', 'maru', 'cloud', 'sakana'],
    ['てんくうの りゅう', 'かみなりと虹をあやつる。', 5, 'tamago', '#bff0ff', '#ffd96a', 'tsuno2', 'uroko', 'tsuri', 'yaeba', 'kira', 'cloud', 'kaminari']
  ],
  mori: [
    ['どんぐりん', '帽子はぜったいにぬがない。', 1, 'tamago', '#d99a63', '#8a5a32', 'donguri', 'none', 'maru', 'smile', 'maru', 'leaf', 'none'],
    ['きのこっぴ', 'かさのもようは、一人ずつちがう。', 1, 'onigiri', '#fff3e0', '#ff6b6b', 'kinoko', 'none', 'tsubu', 'smile', 'maru', 'none', 'none'],
    ['こけもも', 'しめったところが好き。', 1, 'maru', '#9ed08a', '#ff8fa3', 'none', 'dots', 'ten', 'w', 'maru', 'none', 'none'],
    ['りすっこ', 'ほっぺに種をかくしている。', 1, 'nashi', '#e8a26a', '#fff0dc', 'neko', 'hara', 'kira', 'kiba2', 'maru', 'none', 'kitsune'],
    ['はっぱまる', '葉っぱでおふとんをつくる。', 1, 'maru', '#c4ea9a', '#6fbf4a', 'happa', 'none', 'maru', 'smile', 'maru', 'none', 'happa'],
    ['くまもふ', '森でいちばん、だっこがうまい。', 2, 'maru', '#d9a77b', '#fff1e0', 'kuma', 'hara', 'maru', 'omega', 'maru', 'none', 'maru'],
    ['こじかん', '背中のまだらもようがまぶしい。', 2, 'tamago', '#e8b48a', '#fff6ea', 'shika', 'dots', 'shiro', 'tiny', 'maru', 'none', 'maru'],
    ['ふくろん', '夜に起きて「ほうほう」と鳴く、森の博士。', 2, 'mochi', '#b8a08a', '#fff4e0', 'neko', 'hara', 'kira', 'tiny', 'none', 'glasses', 'none'],
    ['かえるん', '雨がふると歌いだす。', 2, 'mochi', '#9be37b', '#fffbe0', 'kuma', 'hara', 'shiro', 'grin', 'maru', 'none', 'none'],
    ['もりの こびと', 'とんがり帽子の、森の守り神。', 3, 'onigiri', '#ffe5cc', '#4caf7a', 'none', 'none', 'ten', 'smile', 'maru', 'witch', 'none'],
    ['きつねび', 'しっぽの炎は、さわっても温かいだけ。', 3, 'onigiri', '#ffb36b', '#fff3e0', 'neko', 'hara', 'tsuri', 'w', 'line', 'none', 'kitsune'],
    ['ほたるん', '夜の森をてらす小さな明かり。', 3, 'maru', '#d8ff9a', '#fff27a', 'antena2', 'kira', 'donut', 'smile', 'maru', 'none', 'maru'],
    ['もりの せいれい', 'この子がいると、木がよく育つ。', 4, 'shizuku', '#c9f5b8', '#7fd67a', 'happa', 'hana', 'hoshi', 'smile', 'heart', 'hanakan', 'happa'],
    ['こはくう', 'こはく色の目で、すべてを見とおす。', 4, 'maru', '#ffcf70', '#c97a2b', 'shika', 'uzu', 'hoshi', 'w', 'maru', 'leaf', 'kitsune'],
    ['せかいじゅの こ', 'いちばん古い木から生まれた。', 5, 'kumo', '#bff2b0', '#ffd6e8', 'shika', 'hana', 'hoshi', 'sankaku', 'kira', 'hanakan', 'happa']
  ],
  hoshi: [
    ['ほしっこ', '流れ星に乗ってやってきた。', 1, 'hoshi', '#fff08a', '#ffd23f', 'none', 'none', 'kira', 'grin', 'maru', 'none', 'none'],
    ['つきみん', '満月の夜は元気いっぱい。', 1, 'maru', '#fff6c8', '#c9c3ff', 'tsuki', 'none', 'nemu', 'w', 'maru', 'none', 'none'],
    ['よぞらん', '体の星が、ちかちか光る。', 1, 'mochi', '#4a4f8f', '#ffe680', 'none', 'hoshi', 'tsubu', 'smile', 'maru', 'none', 'none'],
    ['すいせい', 'しっぽを引いて、びゅーんと走る。', 1, 'tamago', '#fff3c4', '#8fd3ff', 'none', 'grad', 'tsuri', 'grin', 'maru', 'none', 'hoshi'],
    ['うちゅうねこ', 'ヘルメットは必要ない。', 1, 'maru', '#b8a8ff', '#ffe9ff', 'neko', 'dots', 'donut', 'neko3', 'maru', 'none', 'neko'],
    ['どせいちゃん', 'わっかをくるくる回して遊ぶ。', 2, 'maru', '#ffcf9c', '#c9a3ff', 'none', 'wakka', 'maru', 'smile', 'maru', 'none', 'none'],
    ['ほしうさ', '月のうさぎのいとこ。', 2, 'tamago', '#fff9ff', '#ffd1f0', 'usagi', 'hoshi', 'shiro', 'w', 'maru', 'none', 'maru'],
    ['みかづき', '細い月のゆりかごで眠る。', 2, 'onigiri', '#d9d4ff', '#fff3a0', 'tsuki', 'none', 'nemu', 'smile', 'maru', 'none', 'none'],
    ['こめっと', 'きらきらの粉をまいて歩く。', 2, 'heart', '#ffd1f2', '#fff28a', 'hoshi', 'kira', 'kira', 'heartm', 'kira', 'none', 'hoshi'],
    ['せいざのこ', '体に星座がうかび上がる。', 3, 'maru', '#3b3f7a', '#bfe3ff', 'hoshi', 'hoshi', 'kira', 'smile', 'maru', 'star', 'hoshi'],
    ['うちゅうじん', '地球のおかしが大好き。', 3, 'tamago', '#a8ffcf', '#c3a8ff', 'antena', 'none', 'ichi', 'o', 'maru', 'none', 'none'],
    ['ほしのかけら', '落ちてきた星のひとかけら。', 3, 'hoshi', '#cfe8ff', '#ffffff', 'none', 'kira', 'ten', 'smile', 'kira', 'none', 'none'],
    ['ぎんがひめ', '銀河のまん中で歌う。', 4, 'shizuku', '#2f2e6e', '#ffb8f0', 'hoshi', 'hoshi', 'hoshi', 'sankaku', 'kira', 'tiara', 'kitsune'],
    ['ながれぼし', '願いごとをかなえてくれる…かも。', 4, 'hoshi', '#fff3b0', '#ff9fd0', 'none', 'grad', 'hoshi', 'sankaku', 'heart', 'star', 'hoshi'],
    ['ほしぞらの おう', '夜空ぜんぶが、この子。', 5, 'maru', '#26285c', '#ffe066', 'tsuki', 'hoshi', 'hoshi', 'smile', 'kira', 'crown', 'hoshi']
  ],
  obake: [
    ['おばけっち', 'おどかすのが苦手。', 1, 'obake', '#ffffff', '#e0e6ff', 'none', 'none', 'shiro', 'o', 'maru', 'none', 'none'],
    ['もやもや', '霧の中から、ふわっとあらわれる。', 1, 'obake', '#d9d2ee', '#a99fd0', 'none', 'none', 'jito', 'wavy', 'maru', 'none', 'none'],
    ['ひとつめん', '大きな目で、じっと見つめる。', 1, 'maru', '#d8c8ff', '#ffffff', 'none', 'none', 'ichi', 'smile', 'maru', 'none', 'none'],
    ['かぼちゃん', 'ハロウィンが一年中つづいてほしい。', 1, 'mochi', '#ffa94d', '#5c8a3a', 'happa', 'tate', 'tsuri', 'yaeba', 'maru', 'none', 'none'],
    ['こうもりん', 'さかさまにぶら下がって眠る。', 1, 'maru', '#8a7ab0', '#ffd1e8', 'koumori', 'hara', 'kira', 'yaeba', 'maru', 'none', 'none'],
    ['ちょうちん', 'ぶら下がって明かりをともす。', 2, 'tamago', '#ff8a7a', '#ffe08a', 'none', 'shima', 'ichi', 'pero', 'maru', 'none', 'none'],
    ['ゆうれいねこ', 'ときどき壁をすりぬける。', 2, 'obake', '#eef6ff', '#bfe1ff', 'neko', 'none', 'tare', 'omega', 'maru', 'none', 'none'],
    ['ちびあくま', 'いたずらが大好き。でも、すぐあやまる。', 2, 'maru', '#ff8fb0', '#3d2a4a', 'akuma', 'none', 'tsuri', 'yaeba', 'maru', 'none', 'akuma'],
    ['ミイラん', '包帯を巻きすぎた。', 2, 'kaku', '#fff8e8', '#e0d6c0', 'none', 'shima', 'ten', 'line', 'maru', 'none', 'none'],
    ['まじょっこ', 'ほうきに乗る練習中。', 3, 'onigiri', '#c9a8ff', '#3d2a5a', 'none', 'none', 'kira', 'pero', 'maru', 'witch', 'none'],
    ['ひのたまん', 'むらさきと水色の炎で、ゆらゆらゆれる。', 3, 'shizuku', '#a07cff', '#7ef0ff', 'none', 'grad', 'tsubu', 'omega', 'maru', 'none', 'none'],
    ['がいこっち', 'ほねほねだけど、心は温かい。', 3, 'maru', '#fafafa', '#5a5a6a', 'none', 'heart', 'donut', 'w', 'maru', 'ribbon', 'none'],
    ['ゆめくい', 'こわい夢を食べてくれる。', 4, 'kumo', '#d6c2ff', '#ffb8e0', 'tsuki', 'hoshi', 'nemu', 'w', 'heart', 'moon', 'kitsune'],
    ['きゅうけつひめ', 'トマトジュースが大好き。', 4, 'maru', '#f5f0ff', '#d6336c', 'akuma', 'none', 'kira', 'yaeba', 'heart', 'ribbon', 'akuma'],
    ['おばけの おう', 'やさしいおばけたちの王さま。', 5, 'obake', '#ffffff', '#b197fc', 'tsuno2', 'kira', 'hoshi', 'sankaku', 'kira', 'crown', 'none']
  ],
  kikai: [
    ['ろぼっこ', 'ネジを巻くと動きだす。', 1, 'kaku', '#c8d6e5', '#ffd166', 'neji', 'panel', 'mecha', 'line', 'maru', 'none', 'none'],
    ['でんちゅう', '電気をためるのがとくい。', 1, 'kaku', '#ffe066', '#4dabf7', 'antena', 'obi', 'maru', 'grin', 'maru', 'none', 'kaminari'],
    ['ぜんまい', 'ゆっくり進む。でも止まらない。', 1, 'maru', '#ffc9a8', '#a0aec0', 'neji', 'none', 'jito', 'w', 'maru', 'none', 'bane'],
    ['ぴこぴこ', '頭のランプで気もちを伝える。', 1, 'kaku', '#b2f2bb', '#ff8787', 'antena', 'panel', 'ten', 'tiny', 'maru', 'none', 'none'],
    ['ぽっとん', 'お湯がわくと、ぽっと赤くなる。', 1, 'tamago', '#ffcf9f', '#ffffff', 'antena', 'obi', 'tsubu', 'o', 'maru', 'none', 'none'],
    ['ねじまき', '背中のネジは、わすれずに巻いてね。', 2, 'tamago', '#a5d8ff', '#ffe066', 'neji', 'panel', 'shiro', 'smile', 'line', 'none', 'bane'],
    ['ラジオん', '好きな曲を流してくれる。', 2, 'kaku', '#ff9f80', '#ffe8a3', 'antena', 'dots', 'maru', 'sankaku', 'maru', 'headphone', 'none'],
    ['どろーん', '毎日、空から見守っている。', 2, 'mochi', '#d0ebff', '#495057', 'none', 'panel', 'ichi', 'smile', 'maru', 'propeller', 'none'],
    ['ゲームん', 'ボタンをおすと喜ぶ。', 2, 'kaku', '#d0bfff', '#ff6b9d', 'none', 'panel', 'ten', 'grin', 'maru', 'none', 'none'],
    ['メカねこ', 'ねこの気もちがわかるハイテク機械。', 3, 'maru', '#c3fae8', '#868e96', 'neko', 'panel', 'mecha', 'neko3', 'maru', 'headphone', 'neko'],
    ['うちゅうロボ', '月までひとっとび。', 3, 'tamago', '#e9ecef', '#ff6b6b', 'antena', 'panel', 'mecha', 'sankaku', 'maru', 'star', 'none'],
    ['はぐるまん', '頭の歯車がくるくる回る。', 3, 'kaku', '#ffd8a8', '#adb5bd', 'none', 'uzu', 'maru', 'smile', 'maru', 'gear', 'bane'],
    ['アイドロイド', '歌っておどれるロボット。', 4, 'maru', '#ffe3f1', '#74c0fc', 'antena2', 'panel', 'hoshi', 'sankaku', 'heart', 'headphone', 'none'],
    ['ゆめマシン', '好きな夢を見せてくれる。', 4, 'kaku', '#b197fc', '#ffe066', 'tsuki', 'panel', 'mecha', 'smile', 'kira', 'star', 'bane'],
    ['ちょうごうきん', '光るボディの伝説のロボ。', 5, 'kaku', '#ffe066', '#ff8787', 'tsuno', 'panel', 'mecha', 'sankaku', 'kira', 'crown', 'kaminari']
  ]
};

/* 季節の子(120種とは べつ。その月だけ 無料で たまごが もらえる) */
var LIMITED_RAW = [
  [1, 'かどまつもち', 'お正月にだけ会える、えんぎのいい子。', 'mochi', '#fff6ea', '#e8504a', 'happa', 'obi', 'shiro', 'omega', 'maru', 'hana', 'none'],
  [2, 'ちょこはーと', 'バレンタインに生まれた、甘い子。', 'heart', '#9a5a3c', '#ff8fb3', 'none', 'choco', 'kira', 'heartm', 'heart', 'ribbon', 'none'],
  [3, 'ひなもち', 'ひなまつりの三色もち。', 'kaku', '#ffc2d6', '#a8e6a3', 'none', 'obi', 'tsubu', 'smile', 'maru', 'sakura', 'none'],
  [4, 'はなみだんご', 'お花見が大好き。三つ子のだんご。', 'maru', '#fff0f5', '#9be37b', 'hana', 'dots', 'nico', 'grin', 'maru', 'sakura', 'maru'],
  [5, 'こいのぼりん', 'こどもの日に空を泳ぐ。', 'shizuku', '#7fb8ff', '#ff8f8f', 'hire', 'uroko', 'shiro', 'o', 'maru', 'none', 'sakana'],
  [6, 'あじさいかたつむ', 'つゆの季節にゆっくり歩く。', 'maru', '#b9b6ff', '#ffd1e8', 'antena2', 'uzu', 'tsubu', 'smile', 'maru', 'hana', 'none'],
  [7, 'おりひめぷに', '七夕の夜に、星の川をわたる。', 'tamago', '#ffe0f0', '#bfa8ff', 'none', 'hoshi', 'hoshi', 'smile', 'kira', 'tiara', 'hoshi'],
  [8, 'すいかっぱ', '夏休みのおやつは、いつもすいか。', 'maru', '#7fd36a', '#ff6b7a', 'happa', 'shima', 'shiro', 'grin', 'maru', 'none', 'none'],
  [9, 'つきみうさ', 'お月見だんごを ならべるのが好き。', 'tamago', '#fffaf0', '#ffe066', 'usagi', 'none', 'tsubu', 'omega', 'maru', 'moon', 'maru'],
  [10, 'ジャックぷに', 'ハロウィンの夜に、おかしを配る。', 'mochi', '#ff9f43', '#3d2a4a', 'akuma', 'tate', 'tsuri', 'kiba2', 'maru', 'witch', 'akuma'],
  [11, 'もみじまる', '秋の山を、まっ赤にそめる。', 'heart', '#ff8a5c', '#ffd166', 'happa', 'grad', 'kira', 'smile', 'maru', 'leaf', 'happa'],
  [12, 'ゆきんこもち', '冬にだけ会える、雪の子。さわるとひんやり。', 'mochi', '#f4faff', '#8fd3ff', 'none', 'dots', 'shiro', 'omega', 'maru', 'star', 'kumo']
];

var SPECIES = [], LIMITED = [], SP_MAP = {};
(function () {
  var n = 0;
  KEI.forEach(function (k) {
    SP_RAW[k.id].forEach(function (a) {
      n++;
      SPECIES.push({ id: n, no: n, name: a[0], desc: a[1], r: a[2], kei: k.id, body: a[3], c1: a[4], c2: a[5],
        ear: a[6], pat: a[7], eye: a[8], mouth: a[9], cheek: a[10], acc: a[11], tail: a[12] });
    });
  });
  LIMITED_RAW.forEach(function (a, i) {
    LIMITED.push({ id: 121 + i, no: 'き' + a[0], month: a[0], name: a[1], desc: a[2], r: 3, kei: 'kisetsu', limited: true, body: a[3], c1: a[4], c2: a[5],
      ear: a[6], pat: a[7], eye: a[8], mouth: a[9], cheek: a[10], acc: a[11], tail: a[12] });
  });
  SPECIES.concat(LIMITED).forEach(function (s) { SP_MAP[s.id] = s; });
})();
function spById(id) { return SP_MAP[id] || SPECIES[0]; }
var KISETSU = { id: 'kisetsu', name: '季節', emo: '🎐', col: '#ffb3d1' };
function keiById(id) { if (id === 'kisetsu') return KISETSU; for (var i = 0; i < KEI.length; i++) if (KEI[i].id === id) return KEI[i]; return KEI[0]; }

var STAGE_NAME = ['あかちゃん', 'こども', 'おとな'];
var GROW_EXP = [40, 200];          // あかちゃん→こども / こども→おとな に いる けいけん(だいたい 1日 と 3〜4日)
var EXP_DAY_CAP = 30;              // おせわ・ゲームで 1日に ふえる けいけんの 上限(時間で ふえる ぶんは べつ)
var NAKA_DAY_CAP = 12;             // なかよしが 1日に ふえる 上限
var RARE_RATE = [45, 28, 16, 8, 3]; // ガチャの でる わりあい(%)
var KAKERA_GET = [5, 8, 12, 20, 30];      // ダブったときの かけら
var KAKERA_COST = [40, 60, 100, 150, 220]; // かけらで 交換(まだ 会っていない子)
var KAKERA_EGG = 15;                      // 会ったことのある子の たまごを もう1つ
var KAKERA_SHINY = 80;                    // きらきら たまご(おとなまで 育てた子だけ)
var KAKERA_BACK = [2, 3, 5, 8, 12];       // たまごを かけらに もどす
var GACHA_COST = 100;
var GACHA_TENJO = 10;              // 10回目は かならず 新しい子(9回つづけて ダブったら)
var GAME_FULL = 5;                 // ゲームの ごほうびが まるまる もらえる 1日の 回数
var GAME_MAX_COIN = 40;            // 1回の ゲームで もらえる コインの 上限
var MAX_EGGS = 20, MAX_NAKAMA = 12, HOIKU_MAX = 3;

var PERS = {
  genki: { name: '元気っこ', desc: '遊ぶのが大好きな', form: 'hero' },
  kuishinbo: { name: 'くいしんぼ', desc: 'おやつに目がない', form: 'puni' },
  amaenbo: { name: 'あまえんぼ', desc: 'なでなでが大好きな', form: 'hime' },
  kireizuki: { name: 'きれい好き', desc: 'いつもぴかぴかの', form: 'hime' },
  nonbiri: { name: 'のんびりや', desc: '寝るのがとくいな', form: 'puni' }
};
/* おとなの すがた(育て方で 体の形と 部品が かわる) */
var FORMS = {
  puni: { name: 'もちもちのすがた', hint: 'おやつやお昼ねが多いと…', emo: '🍡' },
  hero: { name: 'げんきのすがた', hint: 'ボールやゲームでよく遊ぶと…', emo: '🔥' },
  hime: { name: 'きらりのすがた', hint: 'なでなでやおふろが多いと…', emo: '🎀' }
};
var FORM_IDS = ['puni', 'hero', 'hime'];

var FOODS = {
  gohan: [
    { id: 'onigiri', name: 'おにぎり', emo: '🍙', cost: 0, hunger: 30, happy: 3 },
    { id: 'soup', name: '野菜スープ', emo: '🥣', cost: 10, hunger: 25, happy: 5, energy: 12 },
    { id: 'pancake', name: 'パンケーキ', emo: '🥞', cost: 15, hunger: 35, happy: 10 },
    { id: 'curry', name: 'カレー', emo: '🍛', cost: 20, hunger: 50, happy: 8 },
    { id: 'sushi', name: 'おすし', emo: '🍣', cost: 30, hunger: 40, happy: 14, naka: 2 }
  ],
  oyatsu: [
    { id: 'cookie', name: 'クッキー', emo: '🍪', cost: 0, hunger: 6, happy: 12 },
    { id: 'ichigo', name: 'いちご', emo: '🍓', cost: 8, hunger: 6, happy: 15 },
    { id: 'pudding', name: 'プリン', emo: '🍮', cost: 12, hunger: 10, happy: 20 },
    { id: 'ice', name: 'アイス', emo: '🍨', cost: 15, hunger: 8, happy: 24 },
    { id: 'candy', name: '星のキャンディ', emo: '🍭', cost: 25, hunger: 4, happy: 22, naka: 3 }
  ]
};

/* かべがみ(css の class で えがく) */
var WALLS = [
  { id: 'w_pink', name: 'いちごミルク', cost: 0 },
  { id: 'w_mint', name: 'ミントストライプ', cost: 150 },
  { id: 'w_sky', name: '空色の雲', cost: 200 },
  { id: 'w_lav', name: 'ラベンダーチェック', cost: 200 },
  { id: 'w_cream', name: 'クリームハート', cost: 250 },
  { id: 'w_mori', name: '森の葉っぱ', cost: 300 },
  { id: 'w_umi', name: '海の泡', cost: 300 },
  { id: 'w_okashi', name: 'おかしの家', cost: 400 },
  { id: 'w_night', name: '星空', cost: 450 },
  { id: 'w_niji', name: 'ゆめかわ虹', cost: 600 }
];
/* 家具(置く場所ごとに 1つ。絵は art.js の itemSVG) */
var SLOTS = { left: '床の左', right: '床の右', wall: '壁', rug: 'ラグ' };
var ITEMS = [
  { id: 'i_plant', name: '花の鉢うえ', slot: 'left', cost: 120 },
  { id: 'i_bear', name: 'くまのぬいぐるみ', slot: 'left', cost: 200 },
  { id: 'i_lamp', name: '明かりスタンド', slot: 'left', cost: 220 },
  { id: 'i_cactus', name: 'サボテン', slot: 'left', cost: 150 },
  { id: 'i_books', name: '絵本のたな', slot: 'right', cost: 150 },
  { id: 'i_gift', name: 'プレゼント箱', slot: 'right', cost: 180 },
  { id: 'i_fish', name: '金魚ばち', slot: 'right', cost: 260 },
  { id: 'i_radio', name: 'ラジオ', slot: 'right', cost: 240 },
  { id: 'i_clock', name: '丸い時計', slot: 'wall', cost: 160 },
  { id: 'i_pic', name: '絵のがくぶち', slot: 'wall', cost: 200 },
  { id: 'i_garland', name: 'ガーランド', slot: 'wall', cost: 220 },
  { id: 'i_rainbow', name: '虹のかざり', slot: 'wall', cost: 300 },
  { id: 'r_pink', name: 'ピンクの丸ラグ', rug: '#ffc9dc', slot: 'rug', cost: 100 },
  { id: 'r_mint', name: 'ミントの丸ラグ', rug: '#bdeedd', slot: 'rug', cost: 100 },
  { id: 'r_star', name: '星のラグ', rug: '#fff0a6', slot: 'rug', cost: 180, star: 1 },
  { id: 'r_lav', name: 'ふわふわラグ', rug: '#d9ccff', slot: 'rug', cost: 160 }
];

/* 毎日の ミッション(夜でも できるものだけ) */
var MISSIONS = [
  { id: 'feed', text: 'ごはんを3回あげる', goal: 3 },
  { id: 'snack', text: 'おやつを2回あげる', goal: 2 },
  { id: 'pet', text: 'なでなでを5回する', goal: 5 },
  { id: 'bath', text: 'おふろに1回入れる', goal: 1 },
  { id: 'clean', text: 'うんちを1こそうじする', goal: 1 },
  { id: 'game', text: 'ゲームで2回遊ぶ', goal: 2 },
  { id: 'ball', text: 'ボールで3回遊ぶ', goal: 3 },
  { id: 'gacha', text: 'ガチャを1回まわす', goal: 1 },
  { id: 'score', text: 'ゲームでコインを30枚ためる', goal: 30 },
  { id: 'zukan', text: '図鑑を見る', goal: 1 }
];
var MISSION_COIN = 40, MISSION_ALL_COIN = 50, MISSION_ALL_KAKERA = 5;

/* ログインボーナス(7日で ひとまわり) */
var LOGIN_BONUS = [
  { coin: 50 }, { coin: 60 }, { kakera: 8 }, { coin: 80 }, { coin: 100 }, { kakera: 12 }, { coin: 120, ticket: 1 }
];

/* 実績(しょうごう) */
var ACHS = [
  { id: 'hatch1', name: 'はじめまして', title: 'お世話がかり', desc: 'たまごをはじめてかえした', coin: 50 },
  { id: 'child1', name: 'すくすく', title: 'すくすく育て', desc: 'こどもに育てた', coin: 100 },
  { id: 'adult1', name: 'りっぱになったね', title: '育ての名人', desc: 'おとなに育てた', coin: 200 },
  { id: 'adult5', name: 'おとな5ひき', title: 'ベテラン育て', desc: '5ひきおとなに育てた', coin: 300 },
  { id: 'adult20', name: 'おとな20ぴき', title: 'ふわもち先生', desc: '20ぴきおとなに育てた', coin: 600 },
  { id: 'form3', name: '3つのすがた', title: 'すがた博士', desc: '1しゅるいの子の、おとなのすがたを3つともそろえた', coin: 400 },
  { id: 'form10', name: 'すがた10こ', title: 'すがた集め', desc: 'おとなのすがたを10こ集めた', coin: 300 },
  { id: 'form40', name: 'すがた40こ', title: 'すがたの達人', desc: 'おとなのすがたを40こ集めた', coin: 800 },
  { id: 'shiny1', name: 'きらきら', title: 'きらきらマスター', desc: 'きらきら色の子を育てた', coin: 300 },
  { id: 'shiny5', name: 'きらきら5ひき', title: 'ひかりの手', desc: 'きらきら色の子を5ひき育てた', coin: 600 },
  { id: 'pers5', name: 'いろんな性格', title: 'こころの博士', desc: '5つの性格ぜんぶに育てた', coin: 500 },
  { id: 'tabi1', name: 'いってらっしゃい', title: '見おくり人', desc: 'たびだちを1回見おくった', coin: 300 },
  { id: 'tabi5', name: 'たびだち5回', title: 'あったかい家', desc: 'たびだちを5回見おくった', coin: 600 },
  { id: 'hoiku1', name: 'ほいくえん', title: 'ほいくえんの先生', desc: 'ほいくえんに子をあずけた', coin: 100 },
  { id: 'col10', name: '10しゅ集めた', title: '図鑑みならい', desc: '図鑑を10しゅうめた', coin: 100 },
  { id: 'col30', name: '30しゅ集めた', title: '図鑑がかり', desc: '図鑑を30しゅうめた', coin: 200 },
  { id: 'col60', name: '60しゅ集めた', title: '図鑑博士', desc: '図鑑を60しゅうめた', coin: 400 },
  { id: 'col90', name: '90しゅ集めた', title: '図鑑名人', desc: '図鑑を90しゅうめた', coin: 600 },
  { id: 'col120', name: '図鑑コンプリート', title: 'ふわもちマスター', desc: '120しゅぜんぶ集めた', coin: 1500 },
  { id: 'kei_okashi', name: 'おかし系コンプ', title: 'おかしの国の人', desc: 'おかし系を15しゅぜんぶ集めた', coin: 300, kakera: 20 },
  { id: 'kei_ohana', name: 'おはな系コンプ', title: 'お花畑の人', desc: 'おはな系を15しゅぜんぶ集めた', coin: 300, kakera: 20 },
  { id: 'kei_umi', name: 'うみ系コンプ', title: '海の友だち', desc: 'うみ系を15しゅぜんぶ集めた', coin: 300, kakera: 20 },
  { id: 'kei_sora', name: 'そら系コンプ', title: '空の旅人', desc: 'そら系を15しゅぜんぶ集めた', coin: 300, kakera: 20 },
  { id: 'kei_mori', name: 'もり系コンプ', title: '森の番人', desc: 'もり系を15しゅぜんぶ集めた', coin: 300, kakera: 20 },
  { id: 'kei_hoshi', name: 'ほし系コンプ', title: '星をつかむ人', desc: 'ほし系を15しゅぜんぶ集めた', coin: 300, kakera: 20 },
  { id: 'kei_obake', name: 'おばけ系コンプ', title: 'おばけの友だち', desc: 'おばけ系を15しゅぜんぶ集めた', coin: 300, kakera: 20 },
  { id: 'kei_kikai', name: 'きかい系コンプ', title: 'はかせ', desc: 'きかい系を15しゅぜんぶ集めた', coin: 300, kakera: 20 },
  { id: 'keiall', name: '8つの系とう', title: 'たんけん家', desc: '8つの系とうぜんぶに出会った', coin: 200 },
  { id: 'star5', name: '伝説の子', title: 'ラッキースター', desc: '★5の子に出会った', coin: 300 },
  { id: 'limited1', name: '季節の子', title: '季節を感じる人', desc: '季節の子に出会った', coin: 200 },
  { id: 'limited4', name: '季節の子4ひき', title: '四季の人', desc: '季節の子に4ひき出会った', coin: 500 },
  { id: 'game30', name: 'ゲーム大好き', title: '遊びの達人', desc: 'ゲームで30回遊んだ', coin: 200 },
  { id: 'game100', name: 'ゲーム100回', title: 'ゲームの王さま', desc: 'ゲームで100回遊んだ', coin: 400 },
  { id: 'catch40', name: 'キャッチ名人', title: 'おやつハンター', desc: 'おやつキャッチで40点', coin: 200 },
  { id: 'look15', name: 'はんしゃしんけい', title: 'すばやい人', desc: 'あっちむいてぽんで15点', coin: 200 },
  { id: 'balloon25', name: 'ふうせん名人', title: 'ふうせんマスター', desc: 'ふうせんぽんで25点', coin: 200 },
  { id: 'card1', name: '記おくの天才', title: 'カード名人', desc: 'カードめくりを、まちがい6回以内でクリア', coin: 200 },
  { id: 'login7', name: '1週間', title: '毎日えらい', desc: '7日あそびに来た', coin: 200 },
  { id: 'login30', name: '1か月', title: 'なかよし常連', desc: '30日あそびに来た', coin: 800 },
  { id: 'login60', name: '2か月', title: 'ふわもちの家族', desc: '60日あそびに来た', coin: 1200 },
  { id: 'room5', name: 'もようがえ', title: 'インテリア好き', desc: '家具やかべがみを5こ買った', coin: 200 },
  { id: 'pet100', name: 'なでなで100', title: 'なでなでの手', desc: '100回なでた', coin: 200 },
  { id: 'pet500', name: 'なでなで500', title: 'ゴッドハンド', desc: '500回なでた', coin: 500 },
  { id: 'lv10', name: 'レベル10', title: '一人前', desc: 'プレイヤーレベル10', coin: 300 },
  { id: 'lv20', name: 'レベル20', title: 'ふわもち長老', desc: 'プレイヤーレベル20', coin: 600 }
];

/* 季節の かざり(本物の 日づけで かわる) */
var SEASONS = {
  1: { name: 'お正月', floor: '🎍', table: 'kagami', fall: '', wall: '🧧' },
  2: { name: 'バレンタイン', floor: '💝', table: '🍫', fall: 'heart', wall: '' },
  3: { name: 'ひなまつり', floor: '🎎', table: '🍡', fall: 'sakura', wall: '' },
  4: { name: 'お花見', floor: '🌷', table: '🍡', fall: 'sakura', wall: '' },
  5: { name: 'こどもの日', floor: '🌿', table: '', fall: '', wall: '🎏' },
  6: { name: 'つゆ', floor: '☂️', table: '🐸', fall: 'rain', wall: '' },
  7: { name: '七夕', floor: '🎋', table: '🍧', fall: '', wall: '' },
  8: { name: '夏休み', floor: '🌻', table: '🍉', fall: '', wall: '🎐' },
  9: { name: 'お月見', floor: '🎑', table: '🍡', fall: '', wall: '' },
  10: { name: 'ハロウィン', floor: '🎃', table: '🍬', fall: '', wall: '🦇' },
  11: { name: '秋', floor: '🍁', table: '🍠', fall: 'momiji', wall: '' },
  12: { name: 'クリスマス', floor: '🎄', table: '🎂', fall: 'snow', wall: '' }
};
