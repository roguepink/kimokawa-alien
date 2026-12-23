/* data.js — キモかわエイリアン 飼育日記 のデータ(エイリアン120種+季節の子・エサ・家具・ミッション・実績・宇宙語)
 * 古い iPhone でも動くように var と function だけで書く。 */
'use strict';

/* 名前は ここ 1か所で かえられる */
var GAME = {
  title: 'キモかわエイリアン 飼育日記',
  short: 'キモかわ飼育',
  hero: '地球人のあなた',
  story: 'ある日、家の庭に隕石が落ちた。中から出てきたのは、ぬめっとしたたまご…。こっそり宇宙人を飼うことになった!'
};

var KEI = [
  { id: 'numenume', name: 'ぬめぬめ', emo: '🟢', col: '#7be04f' },
  { id: 'medama', name: '目玉', emo: '👁️', col: '#ff6fb5' },
  { id: 'shokushu', name: '触手', emo: '🐙', col: '#b06bff' },
  { id: 'kinoko', name: 'きのこ', emo: '🍄', col: '#f08a3c' },
  { id: 'mecha', name: 'メカ寄生', emo: '🔩', col: '#6fa8c8' },
  { id: 'gas', name: 'ガス雲', emo: '💨', col: '#7fd6a8' },
  { id: 'kessho', name: '結晶', emo: '💎', col: '#4fd2ff' },
  { id: 'mushi', name: '虫っぽい', emo: '🪲', col: '#c9b020' }
];

/* 1種ずつ手書き:
 * [なまえ, ひとこと, レア度, からだ, いろ1, いろ2, 目, 口, あたま, あし, もよう, おまけ]
 * からだ: buyo nagai kurage tako namekuji futago nou gas kessho kinoko mushi shizuku hitode kaku ufo
 * 目: one two three four many tate stalk2 stalk3 side visor tiny ten
 * 口: gapa giza bero yodare o none kiba nikori ago hige chu nyu
 * あたま: none antena antena1 shoku tsuno kinoko kessho hire meantena nou toge awa pera hane
 * あし: none shoku ashi2 ashi6 numa uki kyata
 * もよう: none butsu hanten shima suke hikari uzu ami hibi
 * おまけ: none yodare neba awa kemuri denki hoshi kira */
var SP_RAW = {
  numenume: [
    ['ヌメ太郎', 'いつも少しぬれている。座ったところに、ぬめっと跡が残る。', 1, 'buyo', '#8ee86a', '#d8ff7a', 'two', 'yodare', 'antena', 'numa', 'none', 'neba'],
    ['ベチョリン', '地球のくつしたが大好物。においで仲間を呼ぶ。', 1, 'shizuku', '#5fd8a0', '#c6ff9e', 'two', 'bero', 'none', 'numa', 'butsu', 'none'],
    ['ドロッピ', '歩いたあとが光る。夜の廊下で見つけると、ちょっとこわい。', 1, 'namekuji', '#b6ef4a', '#5aa83a', 'stalk2', 'nyu', 'none', 'none', 'hanten', 'neba'],
    ['ネバ子', '指でつつくと、糸を引いてのびる。本人はうれしいらしい。', 1, 'buyo', '#ff8fd0', '#ffe0f2', 'two', 'o', 'antena1', 'numa', 'butsu', 'neba'],
    ['ぷるゲロ', 'よくゲップをする。ゲップは、ほんのりミントの香り。', 1, 'shizuku', '#9be8ff', '#e2fff2', 'three', 'gapa', 'none', 'numa', 'suke', 'awa'],
    ['ゼリーおやじ', '体の中にサクランボみたいな物が浮いている。何かは本人も知らない。', 2, 'buyo', '#c8ff6a', '#ff5a7a', 'two', 'hige', 'none', 'numa', 'suke', 'none'],
    ['ナメクジ大佐', 'えらそうに触角をピンと立てる。塩を見ると気絶する。', 2, 'namekuji', '#e8d24a', '#8a6a2a', 'stalk2', 'kiba', 'none', 'none', 'shima', 'neba'],
    ['ヌルヌル兄弟', '二つの頭で、いつもケンカしている。でも離れられない。', 2, 'futago', '#7bd45a', '#e8ff9a', 'two', 'giza', 'none', 'numa', 'butsu', 'yodare'],
    ['スライムン', 'すきまに入るのが得意。朝、冷蔵庫の中にいたことがある。', 2, 'buyo', '#5ab8ff', '#bff0ff', 'tiny', 'nikori', 'awa', 'numa', 'suke', 'awa'],
    ['ゲロロン', '気に入らない物はすぐ吐き出す。吐いた物は、なぜかピカピカになっている。', 3, 'shizuku', '#a6e83a', '#ffde3a', 'four', 'gapa', 'none', 'numa', 'butsu', 'yodare'],
    ['ドロドロ姫', 'とけかけているのが、おしゃれだと思っている。', 3, 'buyo', '#d88aff', '#ffb8f0', 'two', 'nikori', 'antena1', 'numa', 'hanten', 'neba'],
    ['アメーバ将軍', '体を分けて分身を作れる。分身はすぐ迷子になる。', 3, 'futago', '#ff9a3c', '#ffe08a', 'three', 'kiba', 'toge', 'numa', 'suke', 'none'],
    ['ヌメヌメキング', '王冠までぬめっている。歩いた道が虹色に光る。', 4, 'buyo', '#3ee08a', '#fff36a', 'three', 'nikori', 'tsuno', 'numa', 'hikari', 'kira'],
    ['ジェルドラ', '透明な体の中で、星がゆっくり回っている。', 4, 'namekuji', '#7af0ff', '#ff7ae0', 'stalk3', 'kiba', 'hire', 'none', 'suke', 'hoshi'],
    ['ギャラクシースライム', '体の中に小さな宇宙が入っている。ときどき流れ星が出てくる。', 5, 'buyo', '#3a2a8a', '#7affd8', 'many', 'nikori', 'antena', 'numa', 'hikari', 'hoshi']
  ],
  medama: [
    ['メダマン', '大きな目がひとつ。まばたきすると、風がおこる。', 1, 'buyo', '#ff8fb8', '#ffe2ee', 'one', 'nyu', 'none', 'ashi2', 'none', 'none'],
    ['キョロ助', '目があちこち動いて落ち着かない。テレビは3台同時に見る。', 1, 'shizuku', '#ffd23a', '#fff6b0', 'many', 'o', 'none', 'ashi2', 'none', 'none'],
    ['メダマ三兄弟', '目が縦に3つ。上の目だけ、いつも眠い。', 1, 'nagai', '#9b7aff', '#e4dcff', 'tate', 'nikori', 'none', 'ashi2', 'shima', 'none'],
    ['ジロリン', 'じーっと見てくる。見られると、なぜか宿題をやりたくなる。', 1, 'buyo', '#6fe0c8', '#e0fff6', 'one', 'kiba', 'antena1', 'shoku', 'none', 'none'],
    ['パチクリ', 'まばたきが1日3万回。目はいつもうるうる。', 1, 'nagai', '#ffb26a', '#fff0d8', 'two', 'bero', 'none', 'ashi2', 'butsu', 'none'],
    ['メダマ・デ・ポン', '目が飛び出して、角を曲がった先まで見える。', 2, 'buyo', '#ff6a8a', '#ffd0dc', 'stalk3', 'gapa', 'none', 'ashi2', 'hanten', 'none'],
    ['ヨコメちゃん', '横についた目で、うしろまで見える。かくれんぼは負けなし。', 2, 'namekuji', '#8ad8ff', '#e8f8ff', 'side', 'nyu', 'none', 'none', 'shima', 'none'],
    ['ギョロ丸', '目が4つ。2つは起きて、2つは寝ている。', 2, 'buyo', '#c6ef4a', '#f6ffd0', 'four', 'giza', 'tsuno', 'ashi2', 'butsu', 'none'],
    ['ミハリ番', 'ドアの前で一日中見はりをする。ただし、すぐ寝る。', 2, 'nagai', '#e86aff', '#ffd8ff', 'stalk2', 'o', 'none', 'shoku', 'none', 'none'],
    ['メダマ雲', 'もやもやの中に、目玉がぷかぷか浮いている。', 3, 'gas', '#c8b8ff', '#ffffff', 'many', 'none', 'none', 'uki', 'none', 'kemuri'],
    ['目玉ぶどう', 'ぶどうみたいに目がなっている。食べないでね。', 3, 'buyo', '#8a4ad8', '#d8b8ff', 'many', 'nyu', 'kinoko', 'ashi2', 'none', 'none'],
    ['ウインクス', '二つの頭が、交代でウインクする。', 3, 'futago', '#ff8a5a', '#ffe0c8', 'one', 'nikori', 'antena1', 'ashi2', 'hanten', 'none'],
    ['百目くらげ', '目がいっぱいのくらげ。全部の目で同時に泣く。', 4, 'kurage', '#ff9ae0', '#c8f6ff', 'many', 'o', 'none', 'none', 'suke', 'kira'],
    ['ミトオシ', '心の中を見通す。でも、だいたい「おなかすいた」しか読めない。', 4, 'nou', '#ff7ab8', '#ffd0e6', 'three', 'nyu', 'none', 'uki', 'hikari', 'kira'],
    ['テンメダマ大王', '目が10個。それぞれ違う星を見ている。', 5, 'buyo', '#2a1a5a', '#ff4fd8', 'ten', 'nikori', 'tsuno', 'uki', 'hikari', 'hoshi']
  ],
  shokushu: [
    ['ニョロ', '触手でなんでもさわる。リモコンのボタンを全部押す。', 1, 'tako', '#c88aff', '#f0e0ff', 'two', 'o', 'none', 'none', 'none', 'none'],
    ['タコッペ', '地球のタコと親せきだと言いはっている。', 1, 'tako', '#ff7a6a', '#ffd8c8', 'two', 'chu', 'none', 'none', 'hanten', 'none'],
    ['クネクネ', 'ずっとクネクネしている。止まっているところを見た人はいない。', 1, 'nagai', '#6ae8b8', '#d8fff0', 'two', 'nyu', 'shoku', 'shoku', 'shima', 'none'],
    ['ヒゲモジャ', '口のまわりの触手で、においをかぐ。', 1, 'buyo', '#e0a86a', '#fff0d8', 'tiny', 'hige', 'none', 'shoku', 'none', 'none'],
    ['からまりん', '自分の触手で、よくからまる。ほどくのを手伝ってあげて。', 1, 'tako', '#ffd23a', '#ff8a3a', 'three', 'nikori', 'shoku', 'none', 'none', 'none'],
    ['イカサマ', 'イカに似ているが、本人は強く否定している。', 2, 'nagai', '#f0f0ff', '#ff8ab8', 'two', 'o', 'hire', 'shoku', 'hanten', 'none'],
    ['にぎにぎ', 'あくしゅが大好き。ただし手がぬるぬる。', 2, 'tako', '#7ac8ff', '#e0f4ff', 'four', 'nikori', 'none', 'none', 'butsu', 'neba'],
    ['ウネウネ姉さん', 'ゆらゆら踊るのが得意。触手の先がピンク色。', 2, 'kurage', '#d8a8ff', '#ff8ad8', 'two', 'nyu', 'none', 'none', 'suke', 'none'],
    ['ツタ虫', '頭の触手で、カーテンをのぼる。', 2, 'namekuji', '#8ad84a', '#e8ff9a', 'stalk2', 'kiba', 'shoku', 'none', 'shima', 'none'],
    ['タコ博士', '頭がよすぎて、脳がはみ出している。', 3, 'nou', '#ff9ac8', '#ffe0ee', 'two', 'hige', 'none', 'shoku', 'none', 'none'],
    ['クラーケンJr.', '大きくなったら船を持ち上げたい。今はコップが限界。', 3, 'tako', '#4a7aff', '#a8d0ff', 'one', 'giza', 'tsuno', 'none', 'hanten', 'none'],
    ['フワクラゲ', 'ふわふわ浮かぶ。さわると少しピリッとする。', 3, 'kurage', '#8af0ff', '#ffffff', 'tiny', 'nyu', 'none', 'none', 'suke', 'denki'],
    ['千本ニョロ', '触手が数えきれない。毎朝ぜんぶ数えて遅刻する。', 4, 'tako', '#ff5ab8', '#ffd84a', 'many', 'nikori', 'shoku', 'none', 'hanten', 'kira'],
    ['ヒカリダコ', '触手の先が光る。停電のときに大活躍。', 4, 'tako', '#1e2a6a', '#5affe0', 'two', 'o', 'antena', 'none', 'hikari', 'kira'],
    ['宇宙大ダコ・オクトス', '宇宙を背負っている。触手で星をつかんで遊ぶ。', 5, 'tako', '#5a2aa8', '#ffcf3a', 'three', 'kiba', 'tsuno', 'none', 'hikari', 'hoshi']
  ],
  kinoko: [
    ['ポコタケ', '頭のかさから、ときどき胞子のくしゃみが出る。', 1, 'kinoko', '#ff7a4a', '#fff2d8', 'two', 'nyu', 'none', 'ashi2', 'hanten', 'kemuri'],
    ['カビ丸', 'しめった所が大好き。おふろ場によくいる。', 1, 'buyo', '#9ad88a', '#e8f6c8', 'two', 'o', 'kinoko', 'ashi2', 'hanten', 'none'],
    ['シイタケモン', 'いいだしが出そうな顔をしている。', 1, 'kinoko', '#a8784a', '#f6e8d0', 'tiny', 'nikori', 'none', 'ashi2', 'ami', 'none'],
    ['ホコリ玉', 'たたくと、ぽふっと粉が出る。', 1, 'buyo', '#c8b89a', '#f0e8d8', 'tiny', 'nyu', 'none', 'none', 'butsu', 'kemuri'],
    ['ぬるきの', 'かさがぬるぬる。雨の日はうれしくて踊る。', 1, 'kinoko', '#e8a83a', '#fff0c0', 'two', 'yodare', 'none', 'ashi2', 'none', 'neba'],
    ['ツブツブ茸', 'かさにツブツブがいっぱい。数えると眠くなる。', 2, 'kinoko', '#d86aff', '#ffe0ff', 'three', 'o', 'none', 'ashi2', 'butsu', 'none'],
    ['マイタケ・ダンサー', '見つけた人は、うれしくてみんな踊りだす。', 2, 'kinoko', '#c8a06a', '#ffe8b8', 'two', 'nikori', 'kinoko', 'ashi2', 'shima', 'none'],
    ['キノコ三つ子', '頭から小さなキノコが生えている。毎日1本ふえる。', 2, 'buyo', '#ffb8a0', '#fff0e8', 'four', 'nyu', 'kinoko', 'ashi2', 'none', 'none'],
    ['ヌメリスギ', 'ナメコのぬめりを、さらにぬめらせた。', 2, 'nagai', '#e8903a', '#ffd88a', 'two', 'bero', 'none', 'numa', 'none', 'neba'],
    ['胞子ばくだん', 'おこると胞子が爆発する。においは焼きたてのパン。', 3, 'buyo', '#ff5a3a', '#ffd23a', 'three', 'gapa', 'kinoko', 'ashi2', 'hanten', 'kemuri'],
    ['ベニテン', '赤いかさに白いもよう。見た目ほど毒はない。たぶん。', 3, 'kinoko', '#ff3a4a', '#ffffff', 'two', 'kiba', 'none', 'ashi2', 'hanten', 'none'],
    ['コケ男爵', '体がコケでおおわれている。じっとしていると植木にまちがえられる。', 3, 'buyo', '#5ab83a', '#b8f06a', 'tiny', 'hige', 'kinoko', 'ashi2', 'ami', 'none'],
    ['ヒカリタケ', '夜になると、かさがぼんやり光る。', 4, 'kinoko', '#3a2a6a', '#8affb8', 'three', 'nyu', 'none', 'ashi2', 'hikari', 'kira'],
    ['キノコの森の主', '背中に小さな森がある。リスが住んでいる。', 4, 'buyo', '#7a5a3a', '#9ae86a', 'four', 'hige', 'kinoko', 'ashi2', 'butsu', 'kemuri'],
    ['宇宙菌王ミセリオン', '宇宙じゅうに根をはっている。地球の土の味が好き。', 5, 'kinoko', '#8a2aff', '#ffef4a', 'many', 'nikori', 'kinoko', 'shoku', 'hikari', 'hoshi']
  ],
  mecha: [
    ['ネジまき', '頭のネジを巻くと、3分だけ元気になる。', 1, 'kaku', '#a8b8c8', '#ffd23a', 'two', 'giza', 'pera', 'ashi2', 'none', 'none'],
    ['ピコピコ', '電子音でしゃべる。電池を見ると目が光る。', 1, 'kaku', '#7ae0ff', '#e0f8ff', 'visor', 'nyu', 'antena', 'kyata', 'none', 'denki'],
    ['寄生テレビ', '古いテレビに住みついた。チャンネルは1つしか映らない。', 1, 'kaku', '#c8a87a', '#8ae8ff', 'one', 'o', 'antena', 'ashi2', 'shima', 'none'],
    ['カンカン', '空き缶の中で育った。けると、いい音がする。', 1, 'nagai', '#ff6a6a', '#e8e8f0', 'two', 'nikori', 'none', 'ashi2', 'shima', 'none'],
    ['ガチャ虫', '動くたびにガチャガチャ鳴る。夜中は、こまる。', 1, 'mushi', '#8a9ab8', '#ffb83a', 'tiny', 'ago', 'antena', 'ashi6', 'none', 'none'],
    ['リモコン寄生虫', 'リモコンに住んでいる。勝手にチャンネルを変える。', 2, 'kaku', '#4a4a6a', '#ff5a8a', 'three', 'nyu', 'antena1', 'ashi2', 'none', 'denki'],
    ['ドリル丸', '頭のドリルで、床に穴をあけたがる。', 2, 'shizuku', '#ffc83a', '#a8a8b8', 'two', 'giza', 'tsuno', 'kyata', 'shima', 'none'],
    ['タコ足配線', 'コンセントにつながると、うれしくて光る。', 2, 'tako', '#e8e8e8', '#3ac8ff', 'two', 'o', 'none', 'none', 'none', 'denki'],
    ['ロボゲロ', 'ネジを食べて、ボルトを吐き出す。', 2, 'kaku', '#9ae86a', '#5a6a7a', 'visor', 'gapa', 'pera', 'kyata', 'none', 'none'],
    ['サイボーグナメ', '半分メカのナメクジ。ぬめりは機械の油。', 3, 'namekuji', '#b8c8d8', '#ff8a3a', 'stalk2', 'kiba', 'none', 'none', 'ami', 'neba'],
    ['ジャンク将軍', 'こわれた家電を集めて、よろいにしている。', 3, 'kaku', '#a87a4a', '#d8e0e8', 'four', 'giza', 'antena', 'kyata', 'ami', 'none'],
    ['UFOもどき', '自分をUFOだと思っている。でも浮けない。', 3, 'ufo', '#c8d8e8', '#7aff8a', 'three', 'nyu', 'antena1', 'none', 'hikari', 'none'],
    ['量子ヤドカリ', '入れものを次々にのりかえる。今はトースター。', 4, 'kaku', '#e8e0d0', '#ff6a3a', 'stalk2', 'ago', 'none', 'ashi6', 'shima', 'denki'],
    ['マザーコア', '光る脳のコンピューター。計算は速いが、たし算だけ苦手。', 4, 'nou', '#3ae8ff', '#e0ffff', 'visor', 'none', 'antena', 'uki', 'hikari', 'denki'],
    ['機神メカノイド', '母星の最新型。体の中で小さな工場が動いている。', 5, 'kaku', '#2a2a4a', '#ffd23a', 'ten', 'giza', 'pera', 'kyata', 'hikari', 'denki']
  ],
  gas: [
    ['モクモク', 'けむりのような体。そうじ機に吸われそうになる。', 1, 'gas', '#c8d8d0', '#ffffff', 'two', 'o', 'none', 'uki', 'none', 'kemuri'],
    ['プスー', 'おならみたいな音で鳴く。においはしない。…たぶん。', 1, 'gas', '#b8e86a', '#f0ffd0', 'tiny', 'chu', 'none', 'uki', 'none', 'kemuri'],
    ['ケムリン', 'くしゃみをすると、体が半分飛んでいく。', 1, 'gas', '#e0c8ff', '#ffffff', 'two', 'nyu', 'awa', 'uki', 'none', 'none'],
    ['ガスッピ', '緑色のガスでできている。風の強い日は外に出られない。', 1, 'gas', '#7ae8a8', '#d8fff0', 'three', 'nikori', 'none', 'uki', 'none', 'kemuri'],
    ['ムワッ子', 'いつもあったかい。冬は湯たんぽのかわりになる。', 1, 'shizuku', '#ffb88a', '#fff0e0', 'two', 'o', 'awa', 'uki', 'none', 'kemuri'],
    ['オナラ雲', 'おならの雲に心が生まれた。本人はとても上品にふるまう。', 2, 'gas', '#c8e84a', '#a8a83a', 'two', 'hige', 'none', 'uki', 'uzu', 'kemuri'],
    ['スモッグ紳士', 'シルクハットが自まん。ちょっとすすけている。', 2, 'gas', '#9aa0a8', '#d8dce0', 'one', 'hige', 'none', 'uki', 'none', 'kemuri'],
    ['ゆげぼうず', 'ラーメンの湯気から生まれた。', 2, 'shizuku', '#f0f0f0', '#ffd88a', 'tiny', 'nyu', 'awa', 'uki', 'suke', 'kemuri'],
    ['カミナリ雲', 'おこると小さなカミナリを落とす。痛くない。', 2, 'gas', '#6a6aa8', '#ffef3a', 'three', 'giza', 'none', 'uki', 'none', 'denki'],
    ['ドクドク霧', '紫の霧の体。毒っぽいが、ラベンダーの香り。', 3, 'gas', '#a85aff', '#ff8ae0', 'many', 'nikori', 'none', 'uki', 'uzu', 'kemuri'],
    ['ガス袋', 'ふくらむと大きくなる。針がきらい。', 3, 'buyo', '#ff9ad0', '#ffe8f6', 'two', 'o', 'antena1', 'uki', 'suke', 'none'],
    ['オーロラゆらら', '体の色がゆっくり変わる。北の空から来た。', 3, 'gas', '#5affc8', '#ff7ae8', 'two', 'nyu', 'hire', 'uki', 'uzu', 'kira'],
    ['星雲ぼうや', '体の中で星が生まれている。', 4, 'gas', '#4a3aa8', '#ff9ae8', 'three', 'o', 'none', 'uki', 'hikari', 'hoshi'],
    ['ブラックもや', '何でも吸いこむ。くつしたがよく消える原因。', 4, 'gas', '#2a2238', '#a85aff', 'many', 'gapa', 'none', 'uki', 'uzu', 'kemuri'],
    ['銀河ガス・ネビュラ', '宇宙をまとっている。中をのぞくと銀河が見える。', 5, 'gas', '#1a1a5a', '#5affe8', 'four', 'nikori', 'antena', 'uki', 'hikari', 'hoshi']
  ],
  kessho: [
    ['カクカク', 'さわるとひんやり。夏は人気者。', 1, 'kessho', '#8ae0ff', '#e8fbff', 'two', 'nyu', 'none', 'ashi2', 'none', 'kira'],
    ['ガラスっ子', '体が透けている。昨日食べた消しゴムが見える。', 1, 'kessho', '#d8f8ff', '#a8e8ff', 'two', 'o', 'none', 'ashi2', 'suke', 'none'],
    ['キラリン', '光を当てると、虹を出す。', 1, 'hitode', '#ffd8f0', '#d8f0ff', 'two', 'nikori', 'none', 'none', 'none', 'kira'],
    ['イシコロ', '石だと思われて、よく道に置かれる。', 1, 'buyo', '#a8a0a0', '#d8d0c8', 'tiny', 'nyu', 'kessho', 'none', 'butsu', 'none'],
    ['シオ吉', '塩の結晶でできている。ナメクジ大佐とは仲が悪い。', 1, 'kessho', '#ffffff', '#c8e0ff', 'tiny', 'giza', 'none', 'ashi2', 'none', 'kira'],
    ['トゲ水晶', '頭から水晶が生えてくる。毎月、美容院で切ってもらう。', 2, 'buyo', '#c8a8ff', '#f0e8ff', 'two', 'kiba', 'kessho', 'ashi2', 'none', 'kira'],
    ['アメジストン', '紫色の宝石の体。自分がいちばんきれいだと思っている。', 2, 'kessho', '#a85aff', '#e8c8ff', 'two', 'nikori', 'kessho', 'ashi2', 'none', 'kira'],
    ['こおり鬼', '口から冷たい息を出す。アイスを作るのが得意。', 2, 'kessho', '#a8f0ff', '#ffffff', 'three', 'kiba', 'tsuno', 'ashi2', 'none', 'kemuri'],
    ['ヒビ割れ', 'ヒビから光がもれている。痛くはないらしい。', 2, 'buyo', '#6a6a7a', '#ffd23a', 'two', 'giza', 'none', 'ashi2', 'hibi', 'none'],
    ['クリスタル目玉', '体中のクリスタルが、ぜんぶ目。', 3, 'kessho', '#5ad8ff', '#ffffff', 'many', 'o', 'kessho', 'none', 'none', 'kira'],
    ['ジオード', '外はふつうの石。中はキラキラ。', 3, 'buyo', '#b8a890', '#c85aff', 'two', 'nyu', 'kessho', 'ashi2', 'hibi', 'kira'],
    ['プリズム', '体で光を七色に分ける。', 3, 'hitode', '#ffffff', '#ff8ae0', 'three', 'nikori', 'none', 'uki', 'suke', 'kira'],
    ['ダイヤ大臣', '世界でいちばんかたい。でも心はやわらかい。', 4, 'kessho', '#e8ffff', '#8af0ff', 'three', 'hige', 'kessho', 'ashi2', 'hikari', 'kira'],
    ['オパール姫', '見る角度で色が変わる。', 4, 'kessho', '#ffe0f8', '#8affe0', 'two', 'nikori', 'kessho', 'uki', 'uzu', 'kira'],
    ['星結晶アストラ', '星のかけらが集まってできた。夜空とおしゃべりできる。', 5, 'hitode', '#2a2a7a', '#fff36a', 'five', 'nikori', 'kessho', 'uki', 'hikari', 'hoshi']
  ],
  mushi: [
    ['モゾモゾ', 'ふとんの中でモゾモゾする。くすぐったい。', 1, 'mushi', '#a8e86a', '#f0ffc8', 'two', 'ago', 'antena', 'ashi6', 'shima', 'none'],
    ['ダンゴロ', 'おどろくと丸くなる。ボールにしないでね。', 1, 'mushi', '#8a8aa8', '#d8d8e8', 'tiny', 'nyu', 'antena', 'ashi6', 'shima', 'none'],
    ['ブーン', '羽の音がうるさい。本人は歌っているつもり。', 1, 'buyo', '#ffd23a', '#3a3a4a', 'four', 'chu', 'hane', 'ashi2', 'shima', 'none'],
    ['イモムシくん', 'いつか変身すると信じている。', 1, 'namekuji', '#8ae84a', '#ffef6a', 'stalk2', 'nikori', 'none', 'ashi6', 'shima', 'none'],
    ['アシタクサン', '足が多い。くつを買うとお金がかかる。', 1, 'mushi', '#ff8a5a', '#ffe0c8', 'two', 'ago', 'antena1', 'ashi6', 'none', 'none'],
    ['カブトン', '角で、なんでも持ち上げる。', 2, 'mushi', '#7a4a2a', '#d8a86a', 'two', 'ago', 'tsuno', 'ashi6', 'none', 'none'],
    ['クモノスケ', 'あみを作るのが得意。洗たく物ほしに使える。', 2, 'buyo', '#5a4a7a', '#ff6ab8', 'many', 'ago', 'none', 'ashi6', 'ami', 'none'],
    ['テントウ星人', '背中のもようの数が、毎日変わる。', 2, 'buyo', '#ff3a3a', '#2a2a3a', 'two', 'nyu', 'antena', 'ashi6', 'hanten', 'none'],
    ['カマキリ紳士', 'おじぎがていねい。でもカマは、しまってね。', 2, 'nagai', '#7ae86a', '#e8ffd0', 'two', 'ago', 'antena', 'ashi2', 'none', 'none'],
    ['ホタルン', 'おしりが光る。暗い所では、いちばん目立つ。', 3, 'mushi', '#3a3a5a', '#e8ff5a', 'two', 'nyu', 'antena', 'ashi6', 'hikari', 'kira'],
    ['ミツバチ星人', 'はちみつのかわりに、電池をためる。', 3, 'buyo', '#ffc83a', '#4a3a2a', 'four', 'chu', 'hane', 'ashi2', 'shima', 'none'],
    ['ゲジ丸', '足がいっぱいでおどろくが、とてもやさしい。', 3, 'nagai', '#c8a87a', '#8a6a4a', 'two', 'nikori', 'antena', 'ashi6', 'shima', 'none'],
    ['女王アリーナ', '何千びきも家来がいる、と言っている。見たことはない。', 4, 'mushi', '#c83a5a', '#ffd23a', 'three', 'ago', 'tsuno', 'ashi6', 'hikari', 'kira'],
    ['ちょうちょ星人', 'はねに宇宙のもよう。りんぷんは星くず。', 4, 'nagai', '#ff8ad8', '#5ad8ff', 'two', 'chu', 'hane', 'none', 'none', 'hoshi'],
    ['宇宙甲虫ギガビートル', '背中のこうらに、ひとつの星系が描かれている。', 5, 'mushi', '#1a2a4a', '#5affc8', 'four', 'ago', 'tsuno', 'ashi6', 'hikari', 'hoshi']
  ]
};

/* 季節の子(その月だけ もらえる)。[月, なまえ, ひとこと, からだ, いろ1, いろ2, 目, 口, あたま, あし, もよう, おまけ] */
var LIMITED_RAW = [
  [1, 'カドマツ星人', 'お正月にだけ来る。頭の竹から、ときどき電波が出る。', 'nagai', '#6ad86a', '#ff5a5a', 'two', 'nikori', 'antena', 'ashi2', 'shima', 'kira'],
  [2, 'チョコドロリ', 'バレンタインに生まれた。体がとけかけのチョコ。', 'buyo', '#8a4a2a', '#ff8ab8', 'two', 'yodare', 'none', 'numa', 'none', 'neba'],
  [3, 'ヒナメダマ', 'ひなまつりの二人組。目が合うと照れる。', 'futago', '#ffb8d0', '#9ae86a', 'one', 'nyu', 'none', 'ashi2', 'none', 'kira'],
  [4, 'サクラ胞子', 'お花見の季節に、桜色の胞子をまく。', 'kinoko', '#ffb8d8', '#ffffff', 'two', 'nikori', 'none', 'ashi2', 'hanten', 'kira'],
  [5, 'コイノボリ星人', 'こどもの日に空を泳ぐ。目がやたら大きい。', 'namekuji', '#5a9aff', '#ff6a6a', 'side', 'o', 'hire', 'none', 'shima', 'none'],
  [6, 'カタツム星人', 'つゆの季節にのそのそ歩く。からの中は宇宙。', 'namekuji', '#b8a8ff', '#ffd8a8', 'stalk2', 'nyu', 'none', 'none', 'uzu', 'neba'],
  [7, 'タナバタ触手', '七夕の夜、触手で願いごとの紙をつるす。', 'tako', '#5a5aff', '#fff36a', 'three', 'nikori', 'none', 'none', 'hikari', 'hoshi'],
  [8, 'スイカゲロ', '夏休みのおやつはスイカ。種をとばすのが得意。', 'buyo', '#5ad85a', '#ff5a6a', 'two', 'gapa', 'none', 'ashi2', 'shima', 'none'],
  [9, 'ツキミ目玉', 'お月見の夜、まんまるの目で月を見る。', 'buyo', '#fff6d0', '#ffd23a', 'one', 'nyu', 'antena1', 'uki', 'none', 'kira'],
  [10, 'カボチャエイリアン', 'ハロウィンの夜、おかしを配って回る。', 'buyo', '#ff8a2a', '#3a2a4a', 'three', 'giza', 'tsuno', 'ashi2', 'shima', 'kemuri'],
  [11, 'モミジゴケ', '秋になると、体が真っ赤にそまる。', 'gas', '#ff6a3a', '#ffd23a', 'two', 'nikori', 'none', 'uki', 'uzu', 'none'],
  [12, 'サンタクラゲ', '冬にだけ会える。触手でプレゼントを配る。', 'kurage', '#ff5a6a', '#ffffff', 'two', 'nikori', 'none', 'none', 'suke', 'hoshi']
];

var SPECIES = [], LIMITED = [], SP_MAP = {};
(function () {
  var n = 0;
  function mk(a, o) { o.body = a[0]; o.c1 = a[1]; o.c2 = a[2]; o.eye = a[3]; o.mouth = a[4]; o.top = a[5]; o.bot = a[6]; o.pat = a[7]; o.extra = a[8]; return o; }
  KEI.forEach(function (k) {
    SP_RAW[k.id].forEach(function (a) {
      n++;
      SPECIES.push(mk(a.slice(3), { id: n, no: n, name: a[0], desc: a[1], r: a[2], kei: k.id }));
    });
  });
  LIMITED_RAW.forEach(function (a, i) {
    LIMITED.push(mk(a.slice(3), { id: 121 + i, no: 'き' + a[0], month: a[0], name: a[1], desc: a[2], r: 3, kei: 'kisetsu', limited: true }));
  });
  SPECIES.concat(LIMITED).forEach(function (s) { SP_MAP[s.id] = s; });
})();
function spById(id) { return SP_MAP[id] || (id >= 200000 && typeof fuseSpById === 'function' ? fuseSpById(id) : null) || SPECIES[0]; }
function spExists(id) { return !!SP_MAP[id] || (id >= 200000 && typeof FSP === 'object' && !!FSP[id]); }
var KISETSU = { id: 'kisetsu', name: '季節', emo: '🎐', col: '#ffb3d1' };
function keiById(id) { if (id === 'kisetsu') return KISETSU; for (var i = 0; i < KEI.length; i++) if (KEI[i].id === id) return KEI[i]; return KEI[0]; }

var STAGE_NAME = ['幼体', '変態中', '成体'];
var GROW_EXP = [40, 200];          // 幼体→変態中 / 変態中→成体 に いる 経験(だいたい 1日 と 3〜4日)
var EXP_DAY_CAP = 30;              // お世話・ゲームで 1日に ふえる 経験の 上限(時間で ふえる ぶんは べつ)
var NAKA_DAY_CAP = 12;             // なかよしが 1日に ふえる 上限(お部屋の子)
var RARE_RATE = [45, 28, 16, 8, 3]; // ガチャの 出る 割合(%)
var KAKERA_GET = [5, 8, 12, 20, 30];      // ダブったときの 宇宙のかけら
var KAKERA_COST = [40, 60, 100, 150, 220]; // かけらで 交換(まだ 会っていない子)
var KAKERA_EGG = 15;                      // 会ったことのある子の たまごを もう1つ
var KAKERA_SHINY = 80;                    // ピカピカ色の たまご(成体まで 育てた子だけ)
var KAKERA_BACK = [2, 3, 5, 8, 12];       // たまごを かけらに もどす
var GACHA_COST = 100;
var GACHA_TENJO = 10;              // 10回目は 必ず 新しい子(9回つづけて ダブったら)
var GAME_FULL = 5;                 // ゲームの ごほうびが まるまる もらえる 1日の 回数
var GAME_MAX_COIN = 40;            // 1回の ゲームで もらえる コインの 上限
var MAX_EGGS = 20, MAX_NAKAMA = 12, HOIKU_MAX = 3;
var KIKAN_NAKA = 70;               // 母星に 帰れる なかよし(成体のとき)
var NIWA_VISIT_CAP = 6;
var NIWA_EXP_DAY = 12;              // うら庭の子も 1日 これだけ ゆっくり 育つ(Lv100 まで 目ざせる)
var ALBUM_MAX = 60;                // 写真アルバムの 枚数            // うら庭の子と 1日に なかよくなれる 回数

var PERS = {
  genki: { name: 'あばれんぼ', desc: '遊ぶのが大好きな', form: 'hero' },
  kuishinbo: { name: 'くいしんぼ', desc: '何でも食べる', form: 'puni' },
  amaenbo: { name: 'あまえんぼ', desc: 'ぬるっとくっつく', form: 'hime' },
  kireizuki: { name: 'きれい好き', desc: 'ぬめりを気にする', form: 'hime' },
  nonbiri: { name: 'ねぼすけ', desc: '寝るのがとくいな', form: 'puni' }
};
/* 成体の 突然変異(育て方で 体と 部品が かわる) */
var FORMS = {
  puni: { name: 'ぶよぶよ変異', hint: 'エサ・おやつ・お昼ねが多いと…', emo: '🫧' },
  hero: { name: 'トゲトゲ変異', hint: '遊ぶ・ゲームが多いと…', emo: '⚡' },
  hime: { name: 'スケスケ変異', hint: 'なでる・ぬめり取りが多いと…', emo: '🔮' }
};
var FORM_IDS = ['puni', 'hero', 'hime'];

/* エサは 地球の 変な物(絵は art.js の foodSVG) */
var FOODS = {
  gohan: [
    { id: 'kutsushita', name: 'くつした', cost: 0, hunger: 30, happy: 3 },
    { id: 'denchi', name: '電池', cost: 10, hunger: 25, happy: 5, energy: 12 },
    { id: 'keshigomu', name: '消しゴム', cost: 15, hunger: 35, happy: 10 },
    { id: 'natto', name: 'ナットウ', cost: 20, hunger: 50, happy: 8 },
    { id: 'shukudai', name: '宿題プリント', cost: 30, hunger: 40, happy: 14, naka: 2 }
  ],
  oyatsu: [
    { id: 'wagomu', name: '輪ゴム', cost: 0, hunger: 6, happy: 12 },
    { id: 'biidama', name: 'ビー玉', cost: 8, hunger: 6, happy: 15 },
    { id: 'hamigaki', name: '歯みがき粉', cost: 12, hunger: 10, happy: 20 },
    { id: 'rimokon', name: 'リモコン', cost: 15, hunger: 8, happy: 24 },
    { id: 'nagare', name: '流れ星キャンディ', cost: 25, hunger: 4, happy: 22, naka: 3 }
  ]
};
var FOOD_IDS = ['kutsushita', 'denchi', 'keshigomu', 'natto', 'shukudai', 'wagomu', 'biidama', 'hamigaki', 'rimokon'];
var KEI_LIKE = { numenume: ['kutsushita', 'natto'], medama: ['biidama', 'shukudai'], shokushu: ['rimokon', 'wagomu'], kinoko: ['natto', 'kutsushita'],
  mecha: ['denchi', 'rimokon'], gas: ['natto', 'hamigaki'], kessho: ['biidama', 'keshigomu'], mushi: ['wagomu', 'shukudai'], kisetsu: ['nagare', 'hamigaki'] };
function foodById(id) { var a = FOODS.gohan.concat(FOODS.oyatsu); for (var i = 0; i < a.length; i++) if (a[i].id === id) return a[i]; return null; }
function likeOf(sp) { return KEI_LIKE[sp.kei][sp.id % 2]; }
function dislikeOf(sp) { var lk = likeOf(sp), i = (sp.id * 5 + 3) % FOOD_IDS.length; if (FOOD_IDS[i] === lk || FOOD_IDS[i] === 'kutsushita' || FOOD_IDS[i] === 'wagomu') i = (i + 2) % FOOD_IDS.length; if (FOOD_IDS[i] === lk || FOOD_IDS[i] === 'kutsushita' || FOOD_IDS[i] === 'wagomu') i = (i + 3) % FOOD_IDS.length; return FOOD_IDS[i]; }

/* ひみつの 飼育部屋の かべ(css の class で えがく) */
var WALLS = [
  { id: 'w_pink', name: '押し入れの中', cost: 0 },
  { id: 'w_mint', name: 'ガレージ', cost: 150 },
  { id: 'w_sky', name: '宇宙船の中', cost: 200 },
  { id: 'w_lav', name: 'ひみつ研究所', cost: 200 },
  { id: 'w_cream', name: 'ぬめぬめ洞くつ', cost: 250 },
  { id: 'w_mori', name: 'キノコの森', cost: 300 },
  { id: 'w_umi', name: '水そうの部屋', cost: 300 },
  { id: 'w_okashi', name: 'アルミホイル張り', cost: 400 },
  { id: 'w_night', name: '宇宙のながめ', cost: 450 },
  { id: 'w_niji', name: 'ネオンの部屋', cost: 600 }
];
/* 家具(置く場所ごとに 1つ。絵は art.js の itemSVG) */
var SLOTS = { left: '床の左', right: '床の右', wall: '壁', rug: 'しきもの' };
var ITEMS = [
  { id: 'i_plant', name: '食虫植物', slot: 'left', cost: 120 },
  { id: 'i_bear', name: 'タコのぬいぐるみ', slot: 'left', cost: 200 },
  { id: 'i_lamp', name: 'ぬるぬるランプ', slot: 'left', cost: 220 },
  { id: 'i_cactus', name: '宇宙サボテン', slot: 'left', cost: 150 },
  { id: 'i_books', name: 'ダンボール基地', slot: 'right', cost: 150 },
  { id: 'i_gift', name: 'あやしい木箱', slot: 'right', cost: 180 },
  { id: 'i_fish', name: '標本の水そう', slot: 'right', cost: 260 },
  { id: 'i_radio', name: '母星との通信機', slot: 'right', cost: 240 },
  { id: 'i_clock', name: '丸い時計', slot: 'wall', cost: 160 },
  { id: 'i_pic', name: 'UFO写真の額', slot: 'wall', cost: 200 },
  { id: 'i_garland', name: '目玉ガーランド', slot: 'wall', cost: 220 },
  { id: 'i_rainbow', name: '母星の地図', slot: 'wall', cost: 300 },
  { id: 'r_pink', name: 'ぬめぬめマット', rug: '#b8f07a', slot: 'rug', cost: 100 },
  { id: 'r_mint', name: '銀色マット', rug: '#d0d8e4', slot: 'rug', cost: 100 },
  { id: 'r_star', name: 'UFO着陸マーク', rug: '#fff0a6', slot: 'rug', cost: 180, star: 1 },
  { id: 'r_lav', name: 'ミステリーサークル', rug: '#d9ccff', slot: 'rug', cost: 160 }
];

/* 毎日の ミッション(夜でも できるものだけ) */
var MISSIONS = [
  { id: 'feed', text: 'エサを3回あげる', goal: 3 },
  { id: 'snack', text: 'おやつを2回あげる', goal: 2 },
  { id: 'pet', text: '5回なでる(ぬるっ)', goal: 5 },
  { id: 'bath', text: 'ぬめり取りを1回する', goal: 1 },
  { id: 'clean', text: 'ぬけがらを1こそうじする', goal: 1 },
  { id: 'game', text: 'ゲームで2回遊ぶ', goal: 2 },
  { id: 'ball', text: 'いっしょに3回遊ぶ', goal: 3 },
  { id: 'gacha', text: '隕石ガチャを1回まわす', goal: 1 },
  { id: 'score', text: 'ゲームでコインを30枚ためる', goal: 30 },
  { id: 'zukan', text: '図鑑を見る', goal: 1 },
  { id: 'hon', text: 'ほんやく機を2回使う', goal: 2 },
  { id: 'photo', text: '写真を1まいとる', goal: 1 },
  { id: 'niwa', text: 'うら庭の子と1回遊ぶ', goal: 1 },
  { id: 'lvup', text: 'だれかのレベルを1つ上げる', goal: 1 },
  { id: 'evt', text: 'できごとを1つ乗りこえる', goal: 1 }
];
/* 毎週の チャレンジ(月曜に 3つ えらばれる。1つ 150コイン+かけら10、3つ全部で 隕石チケット) */
var WEEKLY = [
  { id: 'feed', text: 'エサを20回あげる', goal: 20 },
  { id: 'pet', text: '40回なでる', goal: 40 },
  { id: 'game', text: 'ゲームで15回遊ぶ', goal: 15 },
  { id: 'score', text: 'ゲームでコインを250枚ためる', goal: 250 },
  { id: 'lvup', text: 'レベルを合計15上げる', goal: 15 },
  { id: 'bath', text: 'ぬめり取りを8回する', goal: 8 },
  { id: 'clean', text: 'ぬけがらを10こそうじする', goal: 10 },
  { id: 'gacha', text: '隕石ガチャを4回まわす', goal: 4 },
  { id: 'fuse', text: '合体を2回する', goal: 2 },
  { id: 'photo', text: '写真を5まいとる', goal: 5 },
  { id: 'niwa', text: 'うら庭の子と10回遊ぶ', goal: 10 },
  { id: 'hon', text: 'ほんやく機を10回使う', goal: 10 },
  { id: 'evt', text: 'できごとを5つ乗りこえる', goal: 5 },
  { id: 'mib', text: '黒い服の人を2回ごまかす', goal: 2 }
];
var WEEK_COIN = 150, WEEK_KAKERA = 10;
var MISSION_COIN = 40, MISSION_ALL_COIN = 50, MISSION_ALL_KAKERA = 5;

/* 母星からの 補給便(7日で ひとまわり) */
var LOGIN_BONUS = [
  { coin: 50 }, { coin: 60 }, { kakera: 8 }, { coin: 80 }, { coin: 100 }, { kakera: 12 }, { coin: 120, ticket: 1 }
];
var HOME_MSG = [
  'こちら母星。地球の くつした の 調査を つづけよ。',
  'こちら母星。そちらの 地球人は やさしいか? よろしく つたえて。',
  'こちら母星。シンリャクは いそがなくて よい。まずは よく 食べ、よく 寝よ。',
  'こちら母星。地球の「ナットウ」という物の ひみつを さぐれ。',
  'こちら母星。黒い服の 人間には 気をつけよ。',
  'こちら母星。今日も 補給品を 送る。ぬめりを 大切に。',
  'こちら母星。1週間 よく がんばった。とくべつな 補給品を 送る。'
];

/* 宇宙語と ほんやく機 */
var ALIEN_SYL = ['ギュ', 'ポ', 'ネチョ', 'ズル', 'ピョ', 'ゲ', 'ムニ', 'ヌ', 'ボョ', 'プシュ', 'クチュ', 'ベロ', 'ヌメ', 'ジュル', 'ポコ', 'ギョ', 'ペチャ', 'モ', 'ゴポ'];
var TRANS = {
  hungry: ['チキュウジン ゴハン マダ?', 'クツシタ… クツシタ ヲ ヨコセ', 'ハラヘッタ。…ハラ ハ ドコ ダッケ?', 'ナットウ ノ ユメ ヲ ミタ'],
  sad: ['サビシイ。ヌメヌメ シテ', 'ボクヲ ミテ。メ ゼンブデ ミテ', 'ボセイ ニ カエリタク ナッテ キタ…'],
  sleepy: ['ネム… ボセイノ ユメ ミル', 'メ ガ ジュンバンニ トジテ イク…'],
  dirty: ['ヌメリ ガ タマッテ キタ。キモチ イイ。デモ トッテ', 'ヌケガラ ハ ワスレモノ デハ ナイ'],
  sick: ['ウチュウカゼ… クシャミ デ ブンレツ シソウ'],
  normal: ['チキュウ ナカナカ イイ トコロ', 'キョウモ シンリャク ジュンビ ハ… マタ アシタ', 'テレビ ノ ナカ ニ ヒト ガ イル。タスケル?', 'オマエ スキ。タベナイ', 'チキュウ ノ クウキ ハ ウマイ', 'ボセイ ニ ホウコク:「エサ ガ オイシイ」', 'ヤサシイ チキュウジン ハッケン', 'ワタシハ ワルイ ウチュウジン デハ ナイ。タブン', 'カーテン ノ ウラ ハ ウチュウ ヨリ セマイ', 'ジュウリョク オモスギ。キョウハ ゴロゴロ スル']
};

/* 侵略日記(エイリアンが 書く) */
var DIARY_T = [
  'チキュウジンに {feed}回 エサを もらった。{food}は うまかった。シンリャクは あしたから。',
  'きょうは {pet}回 なでられた。ぬるっと して きもちよかった。チキュウ わるくない。',
  'チキュウの テレビを 見た。人間が 箱の 中に いる。たすけるべきか なやんだ。',
  'まどの 外に 黒い服の 人が いた気が する。ふとんに かくれて やりすごした。',
  'ゲップを したら チキュウジンが わらった。ゲップは 友好の あいさつ らしい。',
  'ぬけがらを そうじして もらった。あれは わたしの むかしの 姿。ちょっと さみしい。',
  '母星に 通信。「チキュウは くつしたの 宝庫」と ほうこく した。',
  'きょうの 目標:チキュウを シンリャク する。きょうの 結果:よく 寝た。',
  'チキュウジンの 足の においを かいだ。なつかしい 母星の においが した。',
  '重力に まけて 一日中 ゴロゴロ した。これも 作戦の うち。',
  'くしゃみで 体が 2つに 分かれ そうに なった。チキュウジンが あわてて おさえて くれた。',
  'チキュウジンは わたしを「キモい」と 言う。でも 目が やさしい。わたしも チキュウジン が すき。'
];

/* 実績(称号) */
var ACHS = [
  { id: 'hatch1', name: 'はじめまして', title: '宇宙人の飼い主', desc: 'たまごを初めてかえした', coin: 50 },
  { id: 'child1', name: '脱皮した!', title: 'ぬけがら係', desc: '変態中まで育てた', coin: 100 },
  { id: 'adult1', name: '成体になった', title: '飼育の名人', desc: '成体まで育てた', coin: 200 },
  { id: 'adult5', name: '成体5ひき', title: 'ベテラン飼育員', desc: '5ひき成体に育てた', coin: 300 },
  { id: 'adult20', name: '成体20ぴき', title: 'エイリアン博士', desc: '20ぴき成体に育てた', coin: 600 },
  { id: 'form3', name: '3つの変異', title: '変異の研究者', desc: '1種類の子の、変異を3つともそろえた', coin: 400 },
  { id: 'form10', name: '変異10こ', title: '変異コレクター', desc: '変異を10こ集めた', coin: 300 },
  { id: 'form40', name: '変異40こ', title: '突然変異の達人', desc: '変異を40こ集めた', coin: 800 },
  { id: 'shiny1', name: 'ピカピカ色', title: 'ピカピカの手', desc: 'ピカピカ色の子を育てた', coin: 300 },
  { id: 'shiny5', name: 'ピカピカ5ひき', title: '光る宇宙の友', desc: 'ピカピカ色の子を5ひき育てた', coin: 600 },
  { id: 'pers5', name: 'いろんな性格', title: '宇宙心理学者', desc: '5つの性格全部に育てた', coin: 500 },
  { id: 'tabi1', name: '母星へ', title: '見おくり人', desc: '1ぴき母星へ帰した', coin: 300 },
  { id: 'tabi5', name: '母星へ5回', title: '宇宙の里親', desc: '5ひき母星へ帰した', coin: 600 },
  { id: 'hoiku1', name: 'ほいくえん', title: 'ほいくえんの先生', desc: '宇宙ほいくえんに子をあずけた', coin: 100 },
  { id: 'niwa1', name: 'うら庭デビュー', title: 'うら庭の管理人', desc: '成体をうら庭に出した', coin: 100 },
  { id: 'col10', name: '10種集めた', title: '図鑑の見習い', desc: '図鑑を10種うめた', coin: 100 },
  { id: 'col30', name: '30種集めた', title: '図鑑係', desc: '図鑑を30種うめた', coin: 200 },
  { id: 'col60', name: '60種集めた', title: '図鑑博士', desc: '図鑑を60種うめた', coin: 400 },
  { id: 'col90', name: '90種集めた', title: '図鑑名人', desc: '図鑑を90種うめた', coin: 600 },
  { id: 'col120', name: '図鑑コンプリート', title: '宇宙人マスター', desc: '120種全部集めた', coin: 1500 },
  { id: 'kei_numenume', name: 'ぬめぬめ系コンプ', title: 'ぬめりの王', desc: 'ぬめぬめ系を15種全部集めた', coin: 300, kakera: 20 },
  { id: 'kei_medama', name: '目玉系コンプ', title: '千里眼', desc: '目玉系を15種全部集めた', coin: 300, kakera: 20 },
  { id: 'kei_shokushu', name: '触手系コンプ', title: 'ニョロニョロ使い', desc: '触手系を15種全部集めた', coin: 300, kakera: 20 },
  { id: 'kei_kinoko', name: 'きのこ系コンプ', title: '胞子まみれ', desc: 'きのこ系を15種全部集めた', coin: 300, kakera: 20 },
  { id: 'kei_mecha', name: 'メカ寄生系コンプ', title: 'ジャンク博士', desc: 'メカ寄生系を15種全部集めた', coin: 300, kakera: 20 },
  { id: 'kei_gas', name: 'ガス雲系コンプ', title: 'もくもく仙人', desc: 'ガス雲系を15種全部集めた', coin: 300, kakera: 20 },
  { id: 'kei_kessho', name: '結晶系コンプ', title: '宝石商', desc: '結晶系を15種全部集めた', coin: 300, kakera: 20 },
  { id: 'kei_mushi', name: '虫っぽい系コンプ', title: 'ムシムシ大臣', desc: '虫っぽい系を15種全部集めた', coin: 300, kakera: 20 },
  { id: 'keiall', name: '8つの系統', title: '宇宙探検家', desc: '8つの系統全部に出会った', coin: 200 },
  { id: 'star5', name: '伝説の宇宙人', title: 'ラッキースター', desc: '★5の子に出会った', coin: 300 },
  { id: 'limited1', name: '季節の子', title: '季節の飼い主', desc: '季節の子に出会った', coin: 200 },
  { id: 'limited4', name: '季節の子4ひき', title: '四季の宇宙人', desc: '季節の子に4ひき出会った', coin: 500 },
  { id: 'game30', name: 'ゲーム大好き', title: '遊びの達人', desc: 'ゲームで30回遊んだ', coin: 200 },
  { id: 'game100', name: 'ゲーム100回', title: 'ゲームの王さま', desc: 'ゲームで100回遊んだ', coin: 400 },
  { id: 'catch40', name: '牛キャッチ名人', title: 'キャトルの名手', desc: 'UFO牛キャッチで40点', coin: 200 },
  { id: 'look15', name: 'はんしゃしんけい', title: 'すばやい地球人', desc: 'あっちむいてビームで15点', coin: 200 },
  { id: 'balloon25', name: '隕石つぶし名人', title: '地球の守り神', desc: '隕石つぶしで25点', coin: 200 },
  { id: 'gero30', name: 'バケツ名人', title: 'ゲロの守り神', desc: 'ゲロ受け止めで30こ', coin: 200 },
  { id: 'henso10', name: '変装の名人', title: '町の人気者', desc: '人間に変装で10人ごまかした', coin: 200 },
  { id: 'card1', name: '記憶の天才', title: '目玉の記憶', desc: '目玉めくりを、まちがい6回以内でクリア', coin: 200 },
  { id: 'gero10', name: 'ゲロ10回', title: 'ゲロ受け止め係', desc: '苦手な物を10回吐き出された', coin: 150 },
  { id: 'like8', name: '好物はかせ', title: 'グルメ調査員', desc: '好物を8種類見つけた', coin: 300 },
  { id: 'mib3', name: 'ごまかし上手', title: 'ポーカーフェイス', desc: '黒い服の人を3回ごまかした', coin: 300 },
  { id: 'login7', name: '1週間', title: '毎日えらい', desc: '7日遊びに来た', coin: 200 },
  { id: 'login30', name: '1か月', title: 'なかよし常連', desc: '30日遊びに来た', coin: 800 },
  { id: 'login60', name: '2か月', title: '宇宙人の家族', desc: '60日遊びに来た', coin: 1200 },
  { id: 'room5', name: 'もようがえ', title: 'ひみつ基地の主', desc: '家具や壁を5こ買った', coin: 200 },
  { id: 'pet100', name: 'ぬるっ100', title: 'ぬるぬるの手', desc: '100回なでた', coin: 200 },
  { id: 'pet500', name: 'ぬるっ500', title: 'ゴッドハンド', desc: '500回なでた', coin: 500 },
  { id: 'lv10', name: '飼い主ランク10', title: '一人前', desc: '飼い主ランク10になる', coin: 300 },
  { id: 'lv20', name: '飼い主ランク20', title: '宇宙人の長老', desc: '飼い主ランク20になる', coin: 600 },
  { id: 'lv30', name: '飼い主ランク30', title: '銀河の長老', desc: '飼い主ランク30になる', coin: 1000 },
  { id: 'plv50', name: '覚醒体', title: '覚醒の導き手', desc: '1ぴきをLv50まで育てた', coin: 400 },
  { id: 'plv75', name: '伝説体', title: '伝説の飼い主', desc: '1ぴきをLv75まで育てた', coin: 700 },
  { id: 'plv100', name: '究極体', title: '究極の飼い主', desc: '1ぴきをLv100まで育てた', coin: 1500, kakera: 50 },
  { id: 'plv100x3', name: '究極体3ひき', title: '宇宙の頂点', desc: '3しゅるいをLv100まで育てた', coin: 2500, kakera: 80 },
  { id: 'lvup100', name: '変化100回', title: '変化を見守る人', desc: 'レベルアップを合計100回見た', coin: 300 },
  { id: 'lvup500', name: '変化500回', title: '変化の目撃者', desc: 'レベルアップを合計500回見た', coin: 800 },
  { id: 'fuse1', name: 'はじめての合体', title: '合体の見習い', desc: '合体をはじめてした', coin: 200 },
  { id: 'fuse10', name: '合体10回', title: '合体の研究者', desc: '合体を10回した', coin: 500 },
  { id: 'fuse30', name: '合体30回', title: 'マッドサイエンティスト', desc: '合体を30回した', coin: 1000 },
  { id: 'fsp1', name: '合体でしか会えない子', title: 'レシピ発見者', desc: '合体だけの特別な子に出会った', coin: 300 },
  { id: 'fsp10', name: '特別な子10ぴき', title: 'レシピ博士', desc: '合体だけの特別な子に10ぴき出会った', coin: 800 },
  { id: 'fsp36', name: '合体図鑑コンプ', title: '合体の神さま', desc: '合体だけの特別な子36ぴき全部に出会った', coin: 3000, kakera: 100 },
  { id: 'photo1', name: 'はじめての写真', title: 'カメラマン', desc: '写真をとった', coin: 50 },
  { id: 'photo30', name: '写真30まい', title: '宇宙人写真家', desc: '写真を30まいとった', coin: 400 },
  { id: 'room3', name: '部屋が広がった', title: '基地の拡張係', desc: '3つの部屋を開放した', coin: 200 },
  { id: 'room5b', name: '宇宙船に到着', title: '船長', desc: '宇宙船の中まで開放した', coin: 600 },
  { id: 'roomall', name: '背景コンプ', title: '宇宙の建築家', desc: 'ごほうびの場所もふくめて全部開放した', coin: 2000 },
  { id: 'week1', name: '毎週チャレンジ', title: 'がんばり屋', desc: '毎週のチャレンジを3つ全部やりとげた', coin: 200 },
  { id: 'week10', name: '10週', title: '継続は力', desc: '毎週のチャレンジ全部を10回やりとげた', coin: 1000 },
  { id: 'evt20', name: 'できごと20こ', title: '事件の多い家', desc: 'できごとを20こ乗りこえた', coin: 300 },
  { id: 'evtall', name: 'できごと全部', title: 'なんでも慣れた', desc: '日常のできごとを全種類見た', coin: 800 },
  { id: 'niwa10', name: 'うら庭10ぴき', title: 'うら庭の大家さん', desc: 'うら庭に10ぴき出した', coin: 400 }
];

/* 季節の かざり(本物の 日づけで かわる)。floor/table が 英字なら art.js の seasonSVG で えがく */
var SEASONS = {
  1: { name: 'お正月', floor: 'kadomatsu', table: 'kagami', fall: '', wall: 'kohaku' },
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
  12: { name: 'クリスマス', floor: 'tree', table: 'cake', fall: 'snow', wall: 'xmas' }
};
