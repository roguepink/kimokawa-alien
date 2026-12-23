/* ui.js — 画面(飼育部屋・ガチャ・図鑑・なかま・まど・案内・ほんやく機・黒い服の人) */
'use strict';

var UI = (function () {
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function stars(r) { var s = ''; for (var i = 0; i < r; i++) s += '★'; return '<span class="stars">' + s + '</span>'; }
  var tab = 'home', petKey = '', roomKey = '', exprTemp = null, exprUntil = 0, bubbleTimer = 0, lastSay = 0, sheetKind = '';
  var zf = { kei: 'all', r: 0 }, started = false, gachaBusy = false, sheetQ = [], awayInfo = null, eggFullOk = false;
  var STARTERS = [1, 16, 31];
  var clockMin = -1, honText = '', visitorUid = 0;

  /* ---------- はじまり ---------- */
  function init() {
    var had = load();
    S.set.sound = S.set.sound !== false; SND.setOn(S.set.sound);
    var away = (Date.now() - S.last) / 3600000, p0 = P(), snap = null;
    if (p0 && p0.stage >= 0) snap = { poop: p0.poop, sick: p0.sick, sleep: p0.sleep, stage: p0.stage };
    tick(); newDayCheck(); checkAch();
    if (had && away > 2) {
      var p = P(), grow = EVQ.filter(function (e) { return e.t === 'hoiku' || e.t === 'toNiwa'; });
      awayInfo = { h: away, snap: snap, grow: grow };
      EVQ.length = 0;
      if (!snap && !grow.length) awayInfo = null;
    } else EVQ.length = 0;
    bind();
    renderAll();
    setInterval(loop5, 5000);
    document.addEventListener('visibilitychange', function () { bgPause(document.hidden); if (document.hidden) save(); else { tick(); newDayCheck(); renderAll(); afterEvents(); } });
    addEventListener('pagehide', save);
    addEventListener('resize', function () { showTut(); });
    if (!document.getElementById('igGate')) startFlow();
  }
  function bgPause(on) { var L = document.querySelectorAll('svg.bgsvg'); for (var i = 0; i < L.length; i++) try { if (on) L[i].pauseAnimations(); else L[i].unpauseAnimations(); } catch (e) {} }
  function onGateClose() { SND.unlock(); startFlow(); }
  function startFlow() {
    if (started) return; started = true;
    if (!S.pets.length && !ownedCount()) { starterSheet(); return; }
    if (awayInfo) sheetQ.push(awaySheet);
    if (S.login.pending && featOn('login')) sheetQ.push(loginSheet);
    nextSheet();
    showTut();
  }
  function nextSheet() { if ($('sheet').className.indexOf('hidden') < 0) return; var f = sheetQ.shift(); if (f) f(); }
  function loop5() {
    if (document.hidden) return;
    tick(); newDayCheck();
    var ep = P();
    if (ep && ep.stage < 0 && tab === 'home' && sheetClosed() && S.tut !== 1) {   // たまごは ほうっておいても 2分くらいで かえる
      ep.eggTap += 0.2;
      if (ep.eggTap >= 5) { hatch(ep); hatched(); return; }
    }
    renderTop(); if (tab === 'home') { renderStatus(); renderRoom(); renderPet(); renderActs(); idleTalk(); }
    if (tab === 'nakama') renderNakama();
    renderTabs(); afterEvents(); growCheck(); clockTick();
    if (tab === 'home' && sheetClosed() && mibReady() && !gachaBusy && S.tut >= 99) mibSheet();
    else if (tab === 'home' && sheetClosed() && !gachaBusy && S.tut >= 99 && $('tut').className === 'hidden' && evtReady()) evtSheet();
    else if (tab === 'home' && $('tut').className === 'hidden') hintCheck();
  }
  function clockTick() {   // 壁の 時計の 針を 本物の 時刻に
    var d = new Date(), m = d.getHours() * 60 + d.getMinutes(); if (m === clockMin) return; clockMin = m;
    var c = document.querySelector('#room .clk'); if (!c) return;
    var hh = c.querySelector('.hh'), mh = c.querySelector('.mh');
    if (hh) hh.setAttribute('transform', 'rotate(' + ((d.getHours() % 12) * 30 + d.getMinutes() * 0.5) + ' 50 50)');
    if (mh) mh.setAttribute('transform', 'rotate(' + d.getMinutes() * 6 + ' 50 50)');
  }
  function sheetClosed() { return $('sheet').className.indexOf('hidden') >= 0; }

  /* ---------- まとめて かく ---------- */
  function renderAll() {
    renderTop(); renderTabs();
    if (tab === 'home') { renderStatus(); renderRoom(); renderPet(); renderActs(); }
    if (tab === 'play') renderPlay();
    if (tab === 'gacha') renderGacha();
    if (tab === 'zukan') renderZukan();
    if (tab === 'nakama') renderNakama();
    showTut();
  }
  function renderTop() {
    $('coin').textContent = S.coins; $('kak').textContent = S.kakera; $('tk').textContent = S.tickets; $('kak').parentNode.style.display = featOn('kakera') || S.kakera > 0 ? '' : 'none';
    $('tkW').style.display = S.tickets > 0 ? '' : 'none';
    $('lvNum').textContent = S.level; $('xpBar').style.width = Math.min(100, S.xp / xpNeed(S.level) * 100) + '%';
    $('ttl').textContent = S.title || '称号なし';
  }
  function nakamaTodo() {
    if (!P() && S.pets.length) return '!';
    if (nakamaList().length >= MAX_NAKAMA) return '!';
    if (hoikuList().some(function (p) { return canVisit(p); })) return '👀';
    return '';
  }
  function renderTabs() {
    ['home', 'play', 'gacha', 'zukan', 'nakama'].forEach(function (t) { $('t-' + t).className = tab === t ? 'on' : ''; });
    setDot($('t-gacha'), S.tickets > 0 ? S.tickets : (canClaimLimited() ? '!' : ''));
    setDot($('t-nakama'), nakamaTodo());
    var p = P(); setDot($('t-home'), tab !== 'home' && p && needAny(p) ? '!' : '');
  }
  function setDot(el, v) {
    var d = el.querySelector('.dot');
    if (v === '' || v == null) { if (d) d.parentNode.removeChild(d); return; }
    if (!d) { d = document.createElement('i'); d.className = 'dot'; el.appendChild(d); }
    d.textContent = v;
  }
  function needAny(p) { return p.stage >= 0 && !p.sleep && (p.hunger < 30 || p.happy < 30 || p.poop > 0 || p.sick || p.energy < 20); }
  function nm(p) { return p.nick || spById(p.sid).name; }
  function artOf(p, extra) {
    var o = { stage: p.stage, shiny: p.shiny, pers: p.pers, form: p.form, lv: p.stage >= 0 ? (p.lv || 1) : 0 };
    for (var k in extra) o[k] = extra[k];
    return o;
  }

  /* ---------- おうち ---------- */
  function barCol(v) { return v < 25 ? 'linear-gradient(90deg,#ff7b8a,#ff5f7a)' : v < 55 ? 'linear-gradient(90deg,#ffd36b,#ffb347)' : 'linear-gradient(90deg,#8fe3a8,#4fcf8a)'; }
  function renderStatus() {
    var p = P(), h = '';
    if (!p) { $('status').innerHTML = '<div class="namerow"><div class="pname">飼育部屋にだれもいない</div><button class="btn small" type="button" data-tab="nakama">なかまへ</button></div><div class="note">「なかま」の画面で、育てる子やたまごを選んでね</div>'; return; }
    var sp = spById(p.sid);
    if (p.stage < 0) {
      $('status').innerHTML = '<div class="namerow"><div class="pname">たまご<small>' + keiById(sp.kei).name + 'のたまご</small></div><div class="naka">' + stars(sp.r) + '</div></div><div class="note">つんつんタップすると、かえるよ(あと' + Math.max(1, Math.ceil(5 - p.eggTap)) + '回)</div>';
      return;
    }
    var hearts = Math.round(p.naka / 20), hs = '';
    for (var i = 0; i < 5; i++) hs += i < hearts ? '♥' : '♡';
    h += '<div class="namerow"><div class="pname" data-act="lvinfo">' + esc(nm(p)) + '<small><b class="lvt">Lv' + petLv(p) + '</b> ' + lvName(p) + (p.pers ? '・' + PERS[p.pers].name : '') + (p.shiny ? '・ピカピカ色' : '') + ' ▸</small><i class="lvthin"><b style="width:' + Math.round(lvProg(p) * 100) + '%"></b></i></div><div class="naka" title="なかよし">なかよし ' + hs + '</div></div>';
    h += '<div class="bars">';
    [['hunger', '🧦おなか'], ['happy', '💗ごきげん'], ['energy', '⚡げんき'], ['clean', '🫧さっぱり']].forEach(function (b) {
      var v = Math.round(p[b[0]]);
      h += '<div class="bar' + (v < 25 ? ' low' : '') + '">' + b[1] + '<div class="b"><i style="width:' + v + '%;background:' + barCol(v) + '"></i></div></div>';
    });
    $('status').innerHTML = h + '</div>';
    ayashiPill();
  }
  function ayashiPill() { var e = $('ayV'); if (!e) return; var v = Math.round(S.ayashi || 0); e.style.width = v + '%'; e.parentNode.parentNode.className = 'ayashi' + (v >= 70 ? ' hot' : ''); }
  function skyName(hr) { if (hr >= 5 && hr < 9) return 'morning'; if (hr >= 9 && hr < 16) return 'day'; if (hr >= 16 && hr < 19) return 'evening'; return 'night'; }
  function renderRoom() {
    var now = new Date(), hr = now.getHours(), mon = now.getMonth() + 1, sea = SEASONS[mon], p = P();
    var sky = skyName(hr), dark = p && p.sleep && !p.lights ? 'off' : (sky === 'night' ? 'night' : '');
    var bgId = S.bg.cur || 'oshiire', wx = bgWeather(now);
    var ulti = p && p.lv >= LV_MAX && p.stage >= 2 ? spById(p.sid) : null, ultiK = ulti ? sigKei(ulti) : '';
    var key = bgId + '|' + S.room.wall + '|' + JSON.stringify(S.room.items) + '|' + sky + '|' + mon + '|' + dark + '|' + now.getDate() + '|' + wx + '|' + (ulti ? p.uid : '') + '|' + S.level + '|' + Object.keys(S.fnew || {}).join(',');   // ランクが上がった・NEW を見た ときも かきなおす
    if (key === roomKey && $('pet')) return;
    roomKey = key;
    var h = '<div class="bgl">' + bgSVG(bgId, { sky: sky, wx: wx, mon: mon, wall: WALL_COL[S.room.wall] || '#d9c9a8', anim: !document.hidden }) + '</div>' + (ulti ? '<div class="bgl ulti">' + bgUlti(ultiK, ulti.c1, !document.hidden) + '</div>' : ''), wi = itemById(S.room.items.wall), eyeG = wi && wi.id === 'i_garland';
    if (eyeG) { /* 目玉ガーランドを かざっている ときは 季節の ガーランドは 出さない(上に 2本 ならばない) */ }
    else if (/^[a-z]/.test(sea.wall)) h += '<div class="garland svg"><img src="' + svgURL(seasonSVG(sea.wall)) + '" alt=""></div>';
    else if (sea.wall && !eyeG) h += '<div class="garland">' + new Array(7).join(sea.wall + '　') + '</div>';
    if (wi) h += '<div class="wallitem' + (wi.id === 'i_garland' ? ' wide' : '') + '">' + (wi.id === 'i_clock' ? clockSVG(true) : '<img src="' + svgURL(itemSVG(wi.id)) + '" alt="">') + '</div>';
    clockMin = -1;
    if (sea.floor) h += '<div class="season' + (/^[a-z]/.test(sea.floor) ? ' svg' : '') + '" title="' + sea.name + '">' + (/^[a-z]/.test(sea.floor) ? '<img src="' + svgURL(seasonSVG(sea.floor)) + '" alt="">' : sea.floor) + '</div>';
    var rug = itemById(S.room.items.rug); if (rug) h += '<div class="rug" style="background:' + rug.rug + (rug.star ? ' radial-gradient(circle,#fff 3px,transparent 4px) 0 0/22px 14px' : '') + '"></div>';
    var li = itemById(S.room.items.left); if (li) h += '<div class="fitem l"><img src="' + svgURL(itemSVG(li.id)) + '" alt=""></div>';
    var ri = itemById(S.room.items.right); if (ri) h += '<div class="fitem r"><img src="' + svgURL(itemSVG(ri.id)) + '" alt=""></div>';
    if (sea.fall && sea.fall !== 'rain' && (sea.fall !== 'snow' || wx === 'snow')) h += '<div class="fall" id="roomFall"></div>';
    var vis = niwaVisitor(); visitorUid = 0;
    if (vis && (!p || vis.uid !== p.uid) && !dark) { visitorUid = vis.uid; h += '<div class="visitor" data-act="visitor"><img src="' + fuwaURL(spById(vis.sid), artOf(vis, {})) + '" alt=""></div>'; }
    h += '<div id="poops"></div><div class="pet" id="pet" data-act="petTap"></div><div class="dark ' + dark + '"></div>';
    h += '<button type="button" class="ayashi" data-act="ayashiHelp" aria-label="あやしまれメーター"><b>👀</b><span><i id="ayV"></i></span></button>';
    h += '<button type="button" class="honfix" id="honB" data-act="hon" aria-label="ほんやく機" style="display:none">📟<small>ほんやく</small></button>';
    h += '<div class="roombtns">' + [['mis', 'missions', 'b-mis', 'ミッション', '📋'], ['login', 'login', 'b-login', '母星との通信', '📡'], ['ach', 'ach', 'b-ach', '実績', '🏆'], ['shop', 'shop', 'b-shop', 'もようがえ', '🛋️']].map(function (q) {
      return featOn(q[0]) ? '<button type="button" data-act="' + q[1] + '" id="' + q[2] + '" aria-label="' + q[3] + '">' + q[4] + (featNew(q[0]) ? '<em class="newb">NEW</em>' : '') + '</button>' : ''; }).join('') + (ulti ? '<div class="ultitag">👑 ' + ULTI_ROOM[ultiK] + '</div>' : '') + '</div>';
    $('room').innerHTML = h;
    petKey = '';
    makeFall($('roomFall'), sea.fall, 12);
    roomDots(); ayashiPill();
  }
  function roomDots() { var m = $('b-mis'), l = $('b-login'); if (m) setDot(m, missionBadge() || featOn('week') && weekBadge() ? '!' : ''); if (l) setDot(l, S.login.pending ? '!' : ''); }
  function makeFall(el, kind, n) {
    if (!el || !kind) return;
    var ch = { snow: '❄', sakura: '🌸', momiji: '🍁', heart: '💗', rain: '' }[kind], h = '';
    for (var i = 0; i < n; i++) {
      var st = 'left:' + Math.round(Math.random() * 100) + '%;animation-duration:' + (5 + Math.random() * 6).toFixed(1) + 's;animation-delay:-' + (Math.random() * 10).toFixed(1) + 's;';
      if (kind === 'snow') h += '<i style="' + st + 'color:#fff;font-size:' + (9 + Math.random() * 9).toFixed(0) + 'px;text-shadow:0 0 3px #aac8ff">' + ch + '</i>';
      else if (kind === 'rain') h += '<i style="' + st + 'width:2px;height:12px;background:#d6ecff;border-radius:2px;animation-duration:' + (0.7 + Math.random() * 0.5).toFixed(2) + 's"></i>';
      else h += '<i style="' + st + 'font-size:' + (11 + Math.random() * 8).toFixed(0) + 'px;opacity:.85">' + ch + '</i>';
    }
    el.innerHTML = h;
  }
  function itemById(id) { if (!id) return null; for (var i = 0; i < ITEMS.length; i++) if (ITEMS[i].id === id) return ITEMS[i]; return null; }
  function curExpr(p) {
    if (p.sleep) return 'sleep';
    if (exprTemp && Date.now() < exprUntil) return exprTemp;
    if (p.sick) return 'sick';
    if (p.hunger < 25) return 'hungry';
    if (p.energy < 22) return 'sleepy';
    if (p.happy < 25 || p.clean < 20) return 'sad';
    return 'normal';
  }
  function renderPet() {
    var el = $('pet'); if (!el) return;
    var p = P();
    if (!p) { el.innerHTML = ''; petKey = ''; $('poops').innerHTML = ''; return; }
    var sp = spById(p.sid), expr = p.stage < 0 ? 'egg' : curExpr(p);
    var crack = p.stage < 0 ? Math.min(3, Math.floor(p.eggTap / 1.5)) : 0;
    var key = p.uid + '|' + p.stage + '|' + (p.lv || 1) + '|' + expr + '|' + (p.shiny ? 1 : 0) + '|' + p.pers + '|' + p.form + '|' + crack + '|' + p.lastFood + '|' + p.sleep;
    if (key !== petKey) {
      petKey = key;
      var svg = p.stage < 0 ? '<div class="egg" id="eggEl">' + eggSVG(sp, crack) + '</div>' : fuwaSVG(sp, artOf(p, { expr: expr, anim: true, food: p.lastFood }));
      el.innerHTML = '<div class="pa"><div class="pb" id="petB">' + svg + '</div></div>' + (p.sleep ? '<div class="zzz">Z<small>z</small></div>' : '');
    }
    var hb = $('honB'); if (hb) hb.style.display = p.stage >= 0 && !p.sleep ? '' : 'none';
    el.className = 'pet' + (p.sleep ? ' sleep' : '') + (p.sick && !p.sleep ? ' sick' : '') + (p.stage === 0 ? ' baby' : '');
    var ph = '', pos = [16, 72, 28, 60];
    for (var i = 0; i < (p.stage >= 0 ? p.poop : 0); i++) ph += '<span class="poop" style="left:' + pos[i] + '%"><img src="' + nukeURL(sp) + '" alt="ぬけがら"></span>';
    $('poops').innerHTML = ph;
  }
  function renderActs() {
    var p = P(), alive = p && p.stage >= 0;
    var need = { feed: alive && p.hunger < 35, snack: alive && p.happy < 30 && p.hunger >= 35, ball: alive && p.happy < 30 && p.energy >= 20, bath: alive && p.clean < 30,
      clean: alive && p.poop > 0, lights: alive && ((p.energy < 22 && !p.sleep) || (isNight() && !p.sleep) || (p.sleep && p.lights)), med: alive && p.sick, pet: false };
    ['feed', 'snack', 'ball', 'bath', 'clean', 'lights', 'med', 'pet'].forEach(function (k) {
      var b = $('a-' + k), dim = !alive || (p.sleep && k !== 'lights' && k !== 'pet');
      b.className = 'act' + (dim ? ' dim' : '');
      var n = b.querySelector('.need');
      if (need[k] && (!p.sleep || k === 'lights')) { if (!n) { n = document.createElement('i'); n.className = 'need'; n.textContent = '!'; b.appendChild(n); } } else if (n) n.parentNode.removeChild(n);
    });
    var lb = $('a-lights'), hasNeed = !!lb.querySelector('.need');
    lb.innerHTML = (alive && p.sleep ? (p.lights ? '<span>🌙</span>電気を消す' : '<span>🌞</span>起こす') : '<span>💡</span>寝かす') + (hasNeed ? '<i class="need">!</i>' : '');
  }
  function say(msg, ms) {
    var r = $('room'); if (!r || tab !== 'home') return;
    var old = r.querySelector('.bubble'); if (old) old.parentNode.removeChild(old);
    var b = document.createElement('div'); b.className = 'bubble'; b.textContent = msg; r.appendChild(b);
    clearTimeout(bubbleTimer); bubbleTimer = setTimeout(function () { if (b.parentNode) b.parentNode.removeChild(b); }, ms || 2600);
    lastSay = Date.now();
  }
  function stateKey(p) {
    if (p.sick) return 'sick'; if (p.hunger < 25) return 'hungry'; if (p.energy < 22) return 'sleepy'; if (p.happy < 25) return 'sad'; if (p.poop > 0 || p.clean < 25) return 'dirty'; return 'normal';
  }
  function alienWord() { var n = 2 + Math.floor(Math.random() * 3), w = ''; for (var i = 0; i < n; i++) w += pick(ALIEN_SYL); return w; }
  function idleTalk() {
    var p = P(); if (!p || p.stage < 0 || Date.now() - lastSay < 14000 || !sheetClosed()) return;
    if (Math.random() < 0.45) return;
    if (p.sleep) { say(pick(['グゥ…ゴポポ…', 'ムニャ…ボセイ…', 'ネチョ…'])); return; }
    var k = stateKey(p), L = talkLines(spById(p.sid), p, k);
    if (k === 'normal') {
      if (isNight()) L.push('ヨル。ボセイ ガ ミエル', 'ホシ ノ ナカ ニ イエ ガ アル');
      if (new Date().getMonth() === 11) L.push('サンタ トイウ ウチュウジン ガ クル ラシイ', 'ツリー ニ ショクシュ ヲ マキツケタイ');
    }
    honText = pickNR(L, 'talk', 10);
    say(alienWord() + '…' + alienWord() + '?');
    var b = $('petB'); if (b) anim(b, Math.random() < 0.5 ? 'hop' : 'gunyo');
    var pe = $('pet'); if (pe && !p.sick && Math.random() < 0.6) pe.style.left = (38 + Math.random() * 24).toFixed(0) + '%';
  }
  function honyaku() {   // ほんやく機
    var p = P(); if (!p || p.stage < 0) return;
    if (!honText || Date.now() - lastSay > 9000) honText = pickNR(talkLines(spById(p.sid), p, stateKey(p)), 'talk', 10);
    SND.play('hon'); S.cnt.hon++; missionProg('hon'); save();
    say('📟「' + honText + '」', 3800); honText = '';
    afterEvents();
  }
  function anim(el, cls) { if (!el) return; el.classList.remove('hop', 'eat', 'wiggle', 'grow', 'gunyo', 'gerofx', 'nobiru', 'bunretsu'); void el.offsetWidth; el.classList.add(cls); setTimeout(function () { el.classList.remove(cls); }, 1500); }
  function fx(kind) {
    var r = $('room'), pet = $('pet'); if (!r || !pet || !kind) return;
    var rr = r.getBoundingClientRect(), pr = pet.getBoundingClientRect();
    var cx = pr.left - rr.left + pr.width / 2, cy = pr.top - rr.top + pr.height * 0.35;
    function put(ch, x, y, cls, delay) {
      setTimeout(function () {
        var e = document.createElement('div'); e.className = 'fx ' + (cls || ''); e.textContent = ch;
        e.style.left = (x - 15) + 'px'; e.style.top = (y - 15) + 'px'; r.appendChild(e);
        setTimeout(function () { if (e.parentNode) e.parentNode.removeChild(e); }, 1500);
      }, delay || 0);
    }
    function putImg(src, x, y, cls, delay, w) {
      setTimeout(function () {
        var e = document.createElement('div'); e.className = 'fx ' + (cls || ''); e.innerHTML = '<img src="' + src + '" style="width:' + (w || 40) + 'px" alt="">';
        e.style.left = (x - (w || 40) / 2) + 'px'; e.style.top = (y - 15) + 'px'; r.appendChild(e);
        setTimeout(function () { if (e.parentNode) e.parentNode.removeChild(e); }, 1600);
      }, delay || 0);
    }
    if (kind.indexOf('food:') === 0) { putImg(svgURL(foodSVG(kind.slice(5))), cx, cy + pr.height * 0.1, 'drop', 0, 46); return; }
    if (kind === 'gero') { putImg(svgURL(splatSVG()), cx, cy + pr.height * 0.5, 'splat', 250, 90); return; }
    if (kind === 'onara') { for (var q = 0; q < 4; q++) putImg(svgURL(smokeSVG()), cx + 40 + q * 10, cy + pr.height * 0.4 - q * 14, 'puff', q * 140, 44); return; }
    if (kind === 'gep') { putImg(svgURL(smokeSVG()), cx, cy + 10, 'puff', 0, 40); return; }
    if (kind === 'heart') { put('💗', cx - 30, cy, '', 0); put('💧', cx + 26, cy - 10, '', 150); }
    else if (kind === 'bath') { for (var i = 0; i < 7; i++) put(i % 2 ? '💧' : '✨', cx - 60 + Math.random() * 120, cy + Math.random() * 60, '', i * 110); }
    else if (kind === 'sweep') put('🧹', cx, cy + pr.height * 0.45, 'broom');
    else if (kind === 'med') put('💉', cx - 10, cy + pr.height * 0.15, 'drop');
    else if (kind === 'ball') put('🌍', cx, cy + pr.height * 0.35, 'bounce');
    else if (kind === 'grow') { for (var j = 0; j < 10; j++) put(j % 3 ? '✨' : '⭐', cx - 90 + Math.random() * 180, cy - 30 + Math.random() * 110, '', j * 70); }
    else put(kind, cx - 10, cy + pr.height * 0.15, 'drop');
  }

  /* ---------- お世話の ボタン ---------- */
  function doCare(k, food) {
    var r = act(k, food), b = $('petB');
    if (r.msg) say(r.msg, r.gag || r.fx === 'gero' ? 3200 : 2600);
    if (!r.ok) { SND.play('bad'); anim(b, 'wiggle'); return; }
    SND.play(r.snd || 'tap'); fx(r.fx === 'food' ? 'food:' + r.food : r.fx);
    if (r.gag) setTimeout(function () { SND.play(r.gag.id === 'onara' ? 'onara' : r.gag.id === 'kushami' ? 'kushami' : 'gero'); fx(r.gag.id === 'onara' ? 'onara' : r.gag.id === 'gep' ? 'gep' : r.gag.id === 'gero' ? 'gero' : ''); anim($('petB'), r.gag.id === 'kushami' ? 'bunretsu' : 'nobiru'); }, 500);
    if (r.newLike) setTimeout(function () { toast('📝 好物を発見!' + spById(P().sid).name + 'は「' + foodById(r.food).name + '」が大好き', true); }, 900);
    if (r.newDis) setTimeout(function () { toast('📝 苦手を発見!「' + foodById(r.food).name + '」は吐き出す'); }, 900);
    var ex = r.expr || (k !== 'lights' && k !== 'med' && !(k === 'pet' && P().sleep) ? (k === 'feed' || k === 'snack' ? 'eat' : 'happy') : '');
    if (ex) { exprTemp = ex; exprUntil = Date.now() + (ex === 'gero' ? 2400 : 2000); setTimeout(function () { renderPet(); }, ex === 'gero' ? 2500 : 2100); }
    if (ex === 'eat') setTimeout(function () { exprTemp = 'happy'; exprUntil = Date.now() + 1200; renderPet(); }, 1000);
    renderAll();
    b = $('petB'); anim(b, r.fx === 'gero' ? 'gerofx' : k === 'feed' || k === 'snack' ? 'eat' : k === 'pet' ? 'gunyo' : 'hop');
    if (k === 'feed' && (S.tut === 2 || S.tut === 1.5)) tutNext(3);
    if (k === 'pet' && S.tut === 3) tutNext(4);
    afterEvents(); setTimeout(growCheck, 900);
  }
  function hatched() {
    if (S.tut === 1) S.tut = 1.5;
    hideTut(); SND.play('hatch'); renderAll(); anim($('petB'), 'grow'); fx('grow');
    setTimeout(function () { say('ギュポ…?(📟「チキュウジン…ママ?」)', 2800); }, 600);
    if (S.tut === 1.5) setTimeout(function () { if (S.tut === 1.5) tutNext(2); }, 2600);
    afterEvents();
  }
  function petTap() {
    var p = P(); if (!p) return;
    if (p.stage < 0) {
      var r = eggTap(); SND.play('tap');
      var e = $('eggEl'); if (e) { e.classList.remove('tap'); void e.offsetWidth; e.classList.add('tap'); }
      if (r === 'hatch') hatched(); else { renderStatus(); renderPet(); }
      return;
    }
    doCare('pet');
  }
  function growCheck() {
    var p = P(), g = checkGrow(p); if (!g) return;
    var sp = spById(p.sid);
    renderAll();
    if (g.to) { bigGrowFx(sp, p, g, function () { growSheet(sp, p, g); }); return; }
    if (g.ms >= 50) { bigGrowFx(sp, p, g, function () { msSheet(sp, p, g); }); return; }
    anim($('petB'), 'grow'); fx('grow'); SND.play('level');
    var t = g.texts[g.texts.length - 1] || '';
    toast('⬆️ Lv' + g.lv + '!' + esc(t) + (g.texts.length > 1 ? '(ほか' + (g.texts.length - 1) + 'こ変化)' : ''), true);
  }
  function msSheet(sp, p, g) {
    var h = '<div class="growfx"><div class="glow r4" style="opacity:.55"></div><h3 style="position:relative">🌟 Lv' + g.ms + ' ' + LV_MS_NAME[g.ms] + 'に大変身!</h3>' +
      '<div class="growrow"><div class="gb"><img src="' + fuwaURL(sp, artOf(p, { lv: g.from })) + '"><span>前</span></div><div class="ga">▶</div><div class="gn"><img class="pop3" src="' + fuwaURL(sp, artOf(p, { expr: 'happy' })) + '"><span>今</span></div></div></div>';
    h += '<div class="card" style="text-align:center"><b style="color:#e0458b">称号「' + LV_MS_TITLE[g.ms] + '」</b><p class="note" style="margin:4px 0">' + g.texts.slice(-4).map(esc).join('。<br>') + '。' + (g.texts.length > 4 ? '<br>(ほか' + (g.texts.length - 4) + 'この変化)' : '') + '</p>' + (g.ms === 100 ? '<p style="font-weight:900;color:#d99a00">✨ 究極体!図鑑に記録されたよ ✨</p><p style="font-weight:800;color:#8a3cf0;margin:4px 0 0">👑 部屋が「' + ULTI_ROOM[sigKei(sp)] + '」に変わった!</p>' : '<p class="note" style="margin:0">次の節目は Lv' + nextMs(g.ms) + '。まだまだ変わるよ。</p>') + '</div>';
    openSheet(h + '<button class="btn wide" type="button" data-act="close">すごい!</button>', 'grow');
  }
  function lvSheet() {   // 育て中の子の レベルと 変化の 記録
    var p = P(); if (!p || p.stage < 0) return;
    var sp = spById(p.sid), lv = petLv(p), o = S.owned[p.sid] || {}, h, i;
    h = '<h3>' + esc(nm(p)) + ' <span class="lvt">Lv' + lv + '</span></h3><div class="big"><img src="' + fuwaURL(sp, artOf(p, { expr: 'happy' })) + '"></div>';
    h += '<div class="card"><b>' + lvName(p) + '</b>' + (lv < LV_MAX ? ' <span class="note">次の変化まで ' + Math.round(lvProg(p) * 100) + '%</span><div class="pbar" style="margin:4px 0"><i style="width:' + lvProg(p) * 100 + '%"></i></div><span class="note">レベルが1つ上がるたびに、見た目が1つ変わるよ。次の節目は <b>Lv' + nextMs(lv) + '(' + LV_MS_NAME[nextMs(lv)] + ')</b></span>' : '<p class="note">究極体!これ以上は育たないけど、ずっといっしょだよ。</p>') + '</div>';
    h += '<b class="zsub">節目のすがた</b><div class="msrow">';
    LV_MS.forEach(function (m) { var got = lv >= m; h += '<div><img src="' + fuwaURL(sp, got ? artOf(p, { lv: m, stage: stageOfLv(m) }) : { stage: stageOfLv(m), sil: true }) + '" alt="">Lv' + m + '</div>'; });
    h += '</div><b class="zsub">最近の変化</b><div class="card note" style="line-height:1.8;color:#3a2450">';
    var L = []; for (i = lv; i >= 2 && L.length < 6; i--) L.push('Lv' + i + ':' + esc(lvChangeText(sp, i, p.form, p.pers)));
    h += (L.length ? L.join('<br>') : 'まだ変化していないよ') + '</div>';
    h += '<button class="btn wide sub" type="button" data-act="photo">📸 写真をとる(アルバムに残る)</button>';
    if (o.at) h += '<p class="note" style="text-align:center">初めて会った日 ' + today(new Date(o.at)) + (o.l100 ? ' ・ 究極体 ' + o.l100 : '') + '</p>';
    openSheet(h, 'lv');
  }
  function closeSheetQuiet() { $('sheet').className = 'hidden'; sheetKind = ''; }
  function ufoFx(src, done) {   // 母星へ帰す: UFO が 吸いあげて 飛んでいく
    var d = document.createElement('div'), fin = false;
    d.className = 'ufofx';
    d.innerHTML = '<div class="sky"></div><div class="ufo"><svg viewBox="0 0 120 60"><path d="M36 30Q36 6 60 6Q84 6 84 30Z" fill="#bff0ff" stroke="#3a2450" stroke-width="3"/><ellipse cx="60" cy="34" rx="56" ry="15" fill="#9aa6b8" stroke="#3a2450" stroke-width="3"/><circle cx="28" cy="36" r="4" fill="#c8ff3a"/><circle cx="48" cy="40" r="4" fill="#ff4fd8"/><circle cx="72" cy="40" r="4" fill="#ffd23a"/><circle cx="92" cy="36" r="4" fill="#5ad8ff"/></svg></div><div class="beam"></div><img class="who" src="' + src + '" alt=""><div class="ttl">またね〜!</div>';
    document.body.appendChild(d); SND.play('ufo');
    function end() { if (fin) return; fin = true; if (d.parentNode) d.parentNode.removeChild(d); done(); }
    d.addEventListener('click', end); setTimeout(end, 3400);
  }
  function bigGrowFx(sp, p, g, done) {   // 変態・突然変異の 大きな 演出(タップで とばせる)
    var d = document.createElement('div'), sh = '', i, fin = false;
    for (i = 0; i < 10; i++) sh += '<i style="--a:' + (i * 36 + 10) + 'deg;--d:' + (90 + (i % 3) * 30) + 'px"></i>';
    var before = g.to === 1 ? fuwaURL(sp, { stage: 0 }) : g.to === 2 ? svgURL(cocoonSVG(sp)) : fuwaURL(sp, artOf(p, { lv: g.from }));
    var ttl = g.to === 1 ? '🐛 脱皮!!' : g.to === 2 ? FORMS[g.form].emo + ' ' + FORMS[g.form].name + '!!' : '🌟 ' + LV_MS_NAME[g.ms] + '!!';
    d.className = 'bigfx ' + (g.to === 2 ? 'f-' + g.form : g.to === 1 ? 'f-molt' : 'f-' + (p.form || 'hime')) + (g.shiny || g.ms === 100 ? ' shiny' : '');
    d.innerHTML = '<div class="rays"></div><img class="old" src="' + before + '" alt=""><div class="shards">' + sh + '</div><img class="nw" src="' + fuwaURL(sp, artOf(p, { expr: 'happy' })) + '" alt=""><div class="ttl">' + ttl + (g.shiny ? '<small>✨ピカピカ色✨</small>' : '') + '</div><div class="skip">タップでとばす</div>';
    document.body.appendChild(d); SND.play('mib');
    setTimeout(function () { if (!fin) { SND.play('rare'); if (navigator.vibrate) try { navigator.vibrate(60); } catch (e) {} } }, 1500);
    setTimeout(function () { if (!fin) SND.play(g.shiny ? 'rare' : 'happy'); }, 2100);
    function end() { if (fin) return; fin = true; if (d.parentNode) d.parentNode.removeChild(d); anim($('petB'), 'grow'); fx('grow'); done(); }
    d.addEventListener('click', end); setTimeout(end, 4200);
  }
  function growSheet(sp, p, g) {
    var h = '<div class="growfx"><div class="glow r4" style="opacity:.55"></div><h3 style="position:relative">' + (g.to === 1 ? '🐛 脱皮して変態中に!' : '🦋 さなぎを破って成体に!') + '</h3>' +
      '<div class="growrow"><div class="gb"><img src="' + fuwaURL(sp, { stage: g.to - 1, lv: g.from }) + '"><span>前</span></div><div class="ga">' + (g.to === 2 ? '<img src="' + svgURL(cocoonSVG(spById(p.sid))) + '" style="width:48px" alt="">' : '▶') + '</div><div class="gn"><img class="pop3" src="' + fuwaURL(sp, artOf(p, { expr: 'happy' })) + '"><span>今</span></div></div></div>';
    if (g.to === 2) {
      h += '<div class="card" style="text-align:center"><b style="font-size:18px;color:#e0458b">' + FORMS[g.form].emo + ' ' + FORMS[g.form].name + '</b><p class="note" style="margin:4px 0">' + PERS[g.pers].desc + '「' + PERS[g.pers].name + '」に育って、突然変異したよ。</p>';
      if (g.shiny) h += '<p style="font-size:16px;font-weight:900;color:#d99a00;margin:6px 0">✨ ピカピカ色に突然変異! ✨</p>';
      h += '<p class="note" style="margin:0">育て方を変えると、ちがう変異になるよ。図鑑で集めてみてね。</p></div>';
      h += '<p class="note">成体は「うら庭」に出せるよ(何びきでも)。なかよし' + KIKAN_NAKA + 'で「母星へ帰す」こともできるよ。</p>';
    } else h += '<p class="note" style="text-align:center">ぬけがらが残った…!体の形が変わって、触角やもようが出てきたね。<br>このあと「さなぎ」をへて成体になるよ。</p>';
    openSheet(h + '<button class="btn wide" type="button" data-act="close">キモかわ!</button>', 'grow');
  }

  /* ---------- まど(シート) ---------- */
  function openSheet(html, kind) { $('sheetBody').innerHTML = html; $('sheet').className = ''; sheetKind = kind || ''; $('sheet').querySelector('.sbox').scrollTop = 0; hideTut(); }
  function closeSheet() { $('sheet').className = 'hidden'; sheetKind = ''; renderAll(); afterEvents(); setTimeout(nextSheet, 250); }
  function starterSheet() {
    var h = '<h3>🌠 ある日、庭に隕石が…!</h3><p class="note" style="margin-top:-6px">' + GAME.story + '<br><b>どのたまごを拾う?</b>(あとで全部の子に会えるよ)</p>' + (CAN_SAVE ? '' : '<p class="note" style="color:#e0458b">※ このブラウザでは記録が残りません(閉じると、はじめからになります)。</p>') + '<div class="foods">';
    STARTERS.forEach(function (id) { var sp = spById(id); h += '<button class="food" type="button" data-act="starter" data-k="' + id + '"><img src="' + eggURL(sp, 0) + '" style="width:100%">' + keiById(sp.kei).name + 'のたまご</button>'; });
    openSheet(h + '</div>', 'starter');
    $('sheet').querySelector('.sx').style.display = 'none';
  }
  function awaySheet() {
    var a = awayInfo; awayInfo = null; if (!a) return;
    var p = P(), lines = [], hrs = Math.floor(a.h);
    if (p && p.stage >= 0 && a.snap) {
      var newPoop = Math.max(0, p.poop - a.snap.poop);
      if (newPoop > 0) lines.push('🐚 ぬけがらが' + newPoop + 'こ落ちていたよ');
      if (p.sick && !a.snap.sick) lines.push('🤒 宇宙かぜをひいたみたい。宇宙ぐすりをあげてね');
      else if (p.sick) lines.push('🤒 まだ宇宙かぜが治っていない');
      if (p.hunger < 25) lines.push('🧦 おなかがぺこぺこ。くつしたをかじっていた');
      if (p.happy < 25) lines.push('💗 さみしくて騒いでいたみたい(👀あやしまれ注意)');
      if (p.clean < 25) lines.push('🫧 ぬめりがたまっているよ');
      if (p.sleep) lines.push('💤 今は、ぐっすり寝ているよ');
      if (!lines.length) lines.push('😊 いい子で待っていたよ(たぶん)');
    }
    a.grow.forEach(function (e) { var q = petByUid(e.uid); if (!q) return; if (e.t === 'toNiwa') lines.push('🌳 成体になった' + esc(nm(q)) + 'は、うら庭に引っこしたよ'); else lines.push('🏫 ほいくえんの' + esc(nm(q)) + 'が' + STAGE_NAME[e.to] + 'になったよ'); });
    var face = p && p.stage >= 0 ? fuwaURL(spById(p.sid), artOf(p, { expr: curExpr(p) })) : '';
    var talk = p && p.stage >= 0 ? '📟 ' + pick(TRANS[stateKey(p)].concat(stateKey(p) === 'normal' ? ['オカエリ チキュウジン', 'マッテタ。ヌメヌメ シテ マッテタ'] : [])) : 'おかえりなさい!';
    var h = '<h3>🏠 おかえりなさい</h3><p class="note" style="margin-top:-6px">留守のあいだ:' + (hrs >= 24 ? Math.floor(hrs / 24) + '日と' + (hrs % 24) + '時間' : hrs + '時間') + '</p>';
    if (face) h += '<div class="big"><img src="' + face + '" style="width:140px"></div><p style="text-align:center;font-weight:900;color:#3a2450;margin:0 0 8px">' + talk + '</p>';
    h += '<div class="card" style="line-height:1.9">' + lines.join('<br>') + '</div>';
    openSheet(h + '<button class="btn wide" type="button" data-act="close">お世話する</button>', 'away');
  }
  function foodSheet(kind) {
    var p = P(); if (!p || p.stage < 0) { doCare('feed'); return; }
    if (p.sleep) { say('グゥ…ゴポポ…(寝ている)'); return; }
    var sp = spById(p.sid), lk = likeOf(sp), dl = dislikeOf(sp);
    var h = '<h3>' + (kind === 'gohan' ? '🧦 エサ(地球の物)' : '🍬 おやつ(地球の物)') + '</h3><div class="foods">';
    FOODS[kind].forEach(function (f, i) {
      h += '<button class="food" type="button" data-act="eat" data-k="' + kind + '" data-i="' + i + '"' + (S.coins < f.cost ? ' style="opacity:.45"' : '') + '><img src="' + svgURL(foodSVG(f.id)) + '" alt="">' + f.name + (S.likes[sp.id + 'L'] && f.id === lk ? '<b class="fl">好物</b>' : S.likes[sp.id + 'D'] && f.id === dl ? '<b class="fl ng">苦手</b>' : '') + '<em>' + (f.cost ? '<i class="cn"></i>' + f.cost : 'タダ') + '</em></button>';
    });
    h += '</div><p class="note">' + (kind === 'gohan' ? 'おなかがふえるよ。' : 'ごきげんがふえるよ。おやつが多いと「ぶよぶよ変異」になりやすい。') + '<br>どの子にも<b>好物</b>と<b>苦手</b>があるよ。苦手な物は…吐き出す。' + '</p>';
    openSheet(h, 'food');
    if (S.tut === 2) setTimeout(showTut, 350);
  }
  function missionsSheet() {
    newDayCheck();
    var h = '<h3>📋 今日のミッション</h3>';
    S.mis.list.forEach(function (m, i) {
      h += '<div class="row' + (m.got ? ' done' : '') + '"><div class="ri">' + (m.got ? '✅' : m.done ? '🎉' : '📝') + '</div><div class="rt">' + m.text + '<small>' + m.prog + ' / ' + m.goal + ' ・ 報酬 <i class="cn"></i>' + MISSION_COIN + '</small><div class="pbar" style="margin-top:4px"><i style="width:' + (m.prog / m.goal * 100) + '%"></i></div></div>' +
        (m.done && !m.got ? '<button class="btn small" type="button" data-act="misClaim" data-i="' + i + '">受けとる</button>' : '') + '</div>';
    });
    h += '<div class="card" style="text-align:center"><b>全部クリアでボーナス</b><br><i class="cn"></i>' + MISSION_ALL_COIN + ' と 🧩' + MISSION_ALL_KAKERA + (S.mis.all ? '<br><b style="color:#e0458b">もらったよ!</b>' : '') + '</div><p class="note">ミッションは毎日変わるよ。</p>';
    featSeen('mis');
    if (!featOn('week')) { h += '<p class="note lock">🔒 飼い主ランク' + FEAT_MAP.week.lv + 'で「今週のチャレンジ」が開くよ</p>'; openSheet(h, 'mis'); return; }
    featSeen('week');
    var w = weekCheck();
    h += '<h3 style="margin-top:14px">🗓️ 今週のチャレンジ</h3>';
    w.list.forEach(function (m, i) {
      h += '<div class="row' + (m.got ? ' done' : '') + '"><div class="ri">' + (m.got ? '✅' : m.done ? '🎉' : '🗓️') + '</div><div class="rt">' + m.text + '<small>' + m.prog + ' / ' + m.goal + ' ・ 報酬 <i class="cn"></i>' + WEEK_COIN + ' 🧩' + WEEK_KAKERA + '</small><div class="pbar" style="margin-top:4px"><i style="width:' + (m.prog / m.goal * 100) + '%"></i></div></div>' +
        (m.done && !m.got ? '<button class="btn small" type="button" data-act="weekClaim" data-i="' + i + '">受けとる</button>' : '') + '</div>';
    });
    h += '<p class="note">月曜日に変わるよ。3つ全部で <i class="tk-i"></i>隕石チケット1まい(これまで ' + w.n + '週 達成)</p>';
    openSheet(h, 'mis');
  }
  function loginSheet(tabK) {   // 母星との 通信(毎日の 補給便+侵略日記)
    tabK = tabK || 'sup'; featSeen('login');
    var h = '<h3>📡 母星との通信</h3><div class="chips"><button class="chip' + (tabK === 'sup' ? ' on' : '') + '" type="button" data-act="login" data-k="sup">補給便</button><button class="chip' + (tabK === 'dia' ? ' on' : '') + '" type="button" data-act="login" data-k="dia">📓 侵略日記</button></div>';
    if (tabK === 'sup') {
      h += '<div class="card radio">📡 <b>' + esc(HOME_MSG[(S.login.day || 1) - 1]) + '</b></div><p class="note" style="margin-top:-2px">毎日とどく補給便。7日でひとまわり。7日目はガチャ券!</p><div class="lgrid">';
      LOGIN_BONUS.forEach(function (b, i) {
        var d = i + 1, cls = d < S.login.day || (d === S.login.day && !S.login.pending) ? 'got' : (d === S.login.day ? 'today' : '');
        h += '<div class="lday ' + cls + '">' + d + '日目<b>' + (b.ticket ? '<i class="tk-i"></i>' : b.kakera ? '🧩' : '<i class="cn"></i>') + '</b>' + (b.coin || b.kakera) + '</div>';
      });
      h += '</div>' + (S.login.pending ? '<button class="btn wide" type="button" data-act="loginClaim">受けとる</button>' : '<p class="note" style="text-align:center">今日の分はもらったよ。また明日ね!</p>') + '<p class="note">遊びに来た日:' + S.login.total + '日</p>';
    } else {
      h += '<p class="note" style="margin-top:-2px">エイリアンが毎日こっそり書いている日記。1日の終わりに1ページふえるよ。</p>';
      if (!S.diary.length) h += '<div class="card note">まだ何も書かれていない…(明日になると、1ページ目が書かれるよ)</div>';
      S.diary.slice(0, 30).forEach(function (e) { h += '<div class="card diary"><small>' + e.d.slice(5).replace('-', '月') + '日' + (e.n ? ' ・ ' + esc(e.n) : '') + '</small>' + esc(e.t) + '</div>'; });
    }
    openSheet(h, 'login');
  }
  var mibTimer = null, mibT0 = 0, MIB_TIME = 6500;
  function mibSheet() {   // 黒い服の人が来た!(時間内に かくす ミニゲーム)
    var c = mibStart(), p = P(); SND.play('mib');
    var tr = c.t.filter(function (t) { return MIB_TRAIT[t]; });
    var h = '<div class="mib"><div class="door">🚪🕶️</div><h3>ピンポーン……</h3><p><b>黒い服の人</b>が来た!<br>' + pick(MIB_DOOR) + '</p></div>' +
      '<div class="mibpet"><img src="' + petImg(p) + '" alt=""><div class="mibt"><small>' + esc(nm(p)) + 'のとくちょう</small>' + (tr.length ? tr.map(function (t) { return '<span>' + MIB_TRAIT[t] + '</span>'; }).join('') : '<span>とくになし</span>') + '</div></div>' +
      '<div class="mibbar"><i id="mibBar"></i></div><p class="note" style="text-align:center;margin:4px 0 8px">どこにかくす?<b>とくちょう</b>に合う場所をえらんで!</p><div class="foods">';
    c.spots.forEach(function (id) { var q = mibSpot(id); h += '<button class="food" type="button" data-act="mib" data-k="' + id + '"><span>' + q.emo + '</span>' + q.name + '</button>'; });
    openSheet(h + '</div>', 'mib');
    $('sheet').querySelector('.sx').style.display = 'none';
    mibT0 = Date.now(); clearInterval(mibTimer);
    mibTimer = setInterval(function () {
      var el = $('mibBar'), left = MIB_TIME - (Date.now() - mibT0);
      if (!el || sheetKind !== 'mib') { clearInterval(mibTimer); return; }
      el.style.width = Math.max(0, left / MIB_TIME * 100) + '%'; if (left < 2200) el.className = 'hot';
      if (left <= 0) { clearInterval(mibTimer); mibDone(''); }
    }, 100);
  }
  function mibDone(spot) {
    clearInterval(mibTimer);
    var r = mibResolve(spot, Date.now() - mibT0); SND.play(r.ok ? 'happy' : 'bad');
    var h = r.ok ? '<h3>😎 セーフ!' + (r.fast ? '(すばやい!)' : '') + '</h3><p style="text-align:center">' + esc(r.text) + '</p><p style="text-align:center">' + esc(r.bye) + '</p><p class="note" style="text-align:center">あやしまれメーターが大きく下がった!<i class="cn"></i>+' + r.coin + '</p><button class="btn wide" type="button" data-act="close">ふぅ…</button>'
      : '<h3>😱 あぶない!</h3><p style="text-align:center">' + esc(r.text) + '</p><p style="text-align:center">' + esc(r.excuse) + '</p><p class="note" style="text-align:center">ちょっとおびえちゃった。あやしまれメーターは高いまま。<br>次は「とくちょう」に合う場所をえらんでね</p><button class="btn wide" type="button" data-act="close">セーフ…?</button>';
    openSheet(h, 'mibr'); roomKey = ''; afterEvents();
  }
  function evtSheet() {   // 日常の できごと
    var ev = evtStart(), p = P(), nn = esc(nm(p)); SND.play('pop');
    function f(t) { return esc(t).replace(/\{name\}/g, nn); }
    var h = '<div class="evt"><div class="evemo">' + ev.emo + '</div><h3>' + f(ev.title) + '</h3><img src="' + petImg(p) + '" alt=""><p>' + f(ev.text) + '</p></div>' +
      '<div class="evbtns"><button class="btn" type="button" data-act="evt" data-k="' + ev.id + '" data-x="a">' + f(ev.a[0]) + '</button><button class="btn pink" type="button" data-act="evt" data-k="' + ev.id + '" data-x="b">' + f(ev.b[0]) + '</button></div>';
    openSheet(h, 'evt');
    $('sheet').querySelector('.sx').style.display = 'none';
  }
  var PH_BG = {};
  function phBg(id) { if (!PH_BG[id]) PH_BG[id] = svgURL(bgSVG(id, { sky: 'day', wx: 'sun', mon: new Date().getMonth() + 1, wall: WALL_COL[S.room.wall], anim: false })); return PH_BG[id]; }
  function achSheet(which) {
    which = which || 'ach'; featSeen('ach');
    var n = 0; ACHS.forEach(function (a) { if (S.ach[a.id]) n++; });
    var h = '<h3>🏆 きろく</h3><div class="chips">' + [['ach', '実績 ' + n + '/' + ACHS.length], ['album', '📸 アルバム ' + S.album.length], ['note', '📒 記録帳']].map(function (c) { return '<button class="chip' + (which === c[0] ? ' on' : '') + '" type="button" data-act="ach" data-k="' + c[0] + '">' + c[1] + '</button>'; }).join('') + '</div>';
    if (which === 'album') {
      if (!S.album.length) h += '<p class="note">育て中の子の名前をタップ →「📸 写真をとる」で、ここに残るよ(' + ALBUM_MAX + 'まいまで)。レベルが上がる前後でとると、変化がよくわかるよ。</p>';
      else { h += '<div class="album">'; S.album.forEach(function (ph) { var sp = spById(ph.sid); h += '<div class="ph"><img class="pbg" src="' + phBg(ph.bg || 'oshiire') + '" alt=""><img class="pp" src="' + fuwaURL(sp, { stage: stageOfLv(ph.lv), lv: ph.lv, form: ph.f, pers: ph.p, shiny: !!ph.s, expr: 'happy' }) + '" alt=""><span>' + esc(ph.n) + ' Lv' + ph.lv + '<br>' + ph.d.slice(5).replace('-', '/') + '</span></div>'; }); h += '</div>'; }
      openSheet(h, 'ach'); return;
    }
    if (which === 'note') {
      var ids = Object.keys(S.owned).map(Number).sort(function (a, b) { return (S.owned[a].at || 0) - (S.owned[b].at || 0); });
      h += '<p class="note" style="margin-top:0">出会った子 ' + ids.length + 'しゅるい。初めて会った日・好物・いちばん育ったレベル。</p>';
      ids.forEach(function (id) {
        var sp = spById(id), o = S.owned[id], lk = S.likes[id + 'L'] ? foodById(likeOf(sp)).name : '???';
        h += '<div class="row nrow"><div class="rt">' + esc(sp.name) + (isFused(sp) ? ' 🧬' : '') + '<small>出会い ' + today(new Date(o.at || Date.now())) + ' ・ 好物 ' + lk + ' ・ 最高 Lv' + (o.lvMax || (o.raised[2] ? 25 : o.raised[1] ? 10 : 1)) + (o.l100 ? ' ・ <b style="color:#d99a00">究極体 ' + o.l100 + '</b>' : '') + '</small></div></div>';
      });
      openSheet(h, 'ach'); return;
    }
    h += '<p class="note" style="margin-top:0">とった実績は「称号」にできるよ。</p>';
    ACHS.forEach(function (a) {
      var got = !!S.ach[a.id];
      h += '<div class="row"><div class="ri">' + (got ? '🏆' : '🔒') + '</div><div class="rt">' + a.name + '<small>' + a.desc + ' ・ <i class="cn"></i>' + a.coin + (a.kakera ? ' 🧩' + a.kakera : '') + '<br>称号「' + a.title + '」</small></div>' +
        (got ? (S.title === a.title ? '<span class="chip on">つけてる</span>' : '<button class="btn small sub" type="button" data-act="setTitle" data-k="' + a.id + '">つける</button>') : '') + '</div>';
    });
    openSheet(h, 'ach');
  }
  function shopSheet(which) {
    which = which || 'wall'; featSeen('shop');
    var h = '<h3>🛋️ ひみつの飼育部屋</h3><div class="chips"><button class="chip' + (which === 'bg' ? ' on' : '') + '" type="button" data-act="shop" data-k="bg">場所 ' + S.bg.have.length + '/' + ROOMS.length + '</button><button class="chip' + (which === 'wall' ? ' on' : '') + '" type="button" data-act="shop" data-k="wall">かべの色</button><button class="chip' + (which === 'item' ? ' on' : '') + '" type="button" data-act="shop" data-k="item">家具</button></div><div class="shop">';
    if (which === 'bg') ROOMS.forEach(function (r) {
      var have = S.bg.have.indexOf(r.id) >= 0, on = S.bg.cur === r.id;
      h += '<button class="si bgsi' + (on ? ' on' : '') + (have ? '' : ' lock') + '" type="button" data-act="setBg" data-k="' + r.id + '"><div class="sw"><img src="' + phBg(r.id) + '" alt="">' + (have ? '' : '<b>🔒</b>') + '</div>' + r.emo + ' ' + r.name + '<em>' + (on ? '今ここ' : have ? 'うつる' : '') + '</em>' + (have ? '' : '<small style="color:#b9a0c4">' + r.desc + '</small>') + '</button>';
    });
    else if (which === 'wall') WALLS.forEach(function (w) {
      var have = S.room.have.indexOf(w.id) >= 0, on = S.room.wall === w.id;
      h += '<button class="si' + (on ? ' on' : '') + '" type="button" data-act="buy" data-k="' + w.id + '"><div class="sw" style="background:' + (WALL_COL[w.id] || '#ccc') + '"></div>' + w.name + '<em>' + (on ? '使ってる' : have ? '使う' : '<i class="cn"></i>' + w.cost) + '</em></button>';
    });
    else ITEMS.forEach(function (it) {
      var have = S.room.have.indexOf(it.id) >= 0, on = S.room.items[it.slot] === it.id;
      var sw = it.rug ? '<span style="display:block;width:70%;height:24px;border-radius:50%;background:' + it.rug + ';box-shadow:inset 0 0 0 3px rgba(255,255,255,.6)"></span>' : '<img src="' + svgURL(itemSVG(it.id)) + '" alt="" style="height:44px;width:auto;max-width:90%">';
      h += '<button class="si' + (on ? ' on' : '') + '" type="button" data-act="buy" data-k="' + it.id + '"><div class="sw" style="background:#f2fbe8">' + sw + '</div>' + it.name + '<em>' + (on ? 'はずす' : have ? '置く' : '<i class="cn"></i>' + it.cost) + '</em><small style="color:#b9a0c4">' + SLOTS[it.slot] + '</small></button>';
    });
    h += '</div><p class="note">' + (which === 'bg' ? '部屋は、レベルや図鑑の数で広がるよ。系統を全部集めると、ごほうびの場所も開くよ。時間・天気・季節で景色が変わるよ。' : '押し入れやガレージを、宇宙人の基地に改造しよう。置く場所ごとに1つ。買った物は、いつでもつけかえできる。') + '</p>';
    openSheet(h, 'shop');
  }
  function settingsSheet() {
    var h = '<h3>⚙️ 設定</h3>';
    h += '<div class="row"><div class="ri">🔊</div><div class="rt">音</div><button class="toggle' + (S.set.sound ? ' on' : '') + '" type="button" data-act="sound" aria-label="音"></button></div>';
    h += '<div class="row"><div class="ri">📤</div><div class="rt">データを書き出す<small>別のスマホにうつすときに使う文字</small></div><button class="btn small sub" type="button" data-act="exp">ひらく</button></div>';
    h += '<div class="row"><div class="ri">📥</div><div class="rt">データを読みこむ<small>書き出した文字を貼りつける</small></div><button class="btn small sub" type="button" data-act="imp">ひらく</button></div>';
    h += '<div class="row"><div class="ri">🔁</div><div class="rt">はじめからやり直す</div><button class="btn small gray" type="button" data-act="reset">やり直す</button></div>';
    h += '<div class="row"><div class="ri">📖</div><div class="rt">遊びかた</div><button class="btn small sub" type="button" data-act="help">見る</button></div>';
    if (!CAN_SAVE) h += '<p class="note" style="color:#e0458b">このブラウザでは保存ができません。閉じると、はじめからになります。</p>';
    h += '<p class="note">このゲームは全部無料。お金がかかるところはありません。<br>データはこのスマホの中だけに保存されます。</p>';
    openSheet(h, 'set');
  }
  function helpSheet() {
    openSheet('<h3>📖 飼いかた</h3><div class="card note" style="color:#3a2450;line-height:1.9">' +
      '🌠 庭に落ちた隕石の<b>たまご</b>。つんつんタップすると、かえるよ。<br>🧦 おなか・💗ごきげん・⚡げんき・🫧さっぱり がへったら、お世話してね。<br>' +
      '🍽️ エサは地球の変な物(くつした・電池・ナットウ…)。どの子にも<b>好物</b>と<b>苦手</b>があって、苦手な物は吐き出すよ。<br>' +
      '📟 宇宙語でぶつぶつ言っていたら、<b>ほんやく機</b>をタップ。変な日本語に訳してくれる。<br>' +
      '👀 さわがせすぎると<b>あやしまれメーター</b>がたまって、<b>黒い服の人</b>が来る!うまくかくしてね。<br>' +
      '⏰ アプリを閉じていても、本物の時間で少しずつへるよ。でも、いなくなったりはしないから安心してね。<br>' +
      '🌙 夜(9時〜朝7時)は「寝かす」で電気を消してあげよう。<br>' +
      '🐛 毎日お世話をすると<b>レベル</b>が上がるよ(Lv1〜100)。<b>レベルが1つ上がるたびに見た目が1つ変わる</b>。Lv10で脱皮、Lv25で成体、Lv50覚醒体・Lv75伝説体・Lv100<b>究極体</b>。名前をタップすると、次の変化や写真がとれるよ。<br>' +
      '🧬 成体を2ひき<b>合体</b>させると、部品を受けついだ新しい子が生まれる。系統の組み合わせで<b>合体でしか会えない子</b>も!<br>' +
      '🏅 <b>飼い主ランク</b>は、あなたのランク(上の「ランク」)。お世話やゲームで上がって、ミッション・ほいくえん・もようがえ・合体ラボなどが少しずつ開くよ。育てている子の「Lv」とは別だよ。<br>' +
      '🏠 飼い主ランクや図鑑の数で、部屋が押し入れ→子ども部屋→ガレージ→地下ラボ→宇宙船と広がるよ。<br>' +
      '🧬 お世話のしかたで、成体の<b>突然変異</b>(ぶよぶよ・トゲトゲ・スケスケ)と<b>性格</b>が変わる。病気にさせず、なかよく育てると…ごくまれに<b>ピカピカ色</b>(めったに出ない色ちがい)になることも!<br>' +
      '🎮 ゲームでコインがたまるよ(1日' + GAME_FULL + '回までは、ごほうびがまるまるもらえる)。<br>' +
      '☄️ 隕石ガチャで新しい子に会えるよ。たまごは「なかま」の<b>あずかり所</b>にとどく。<br>' +
      '🏫 <b>宇宙ほいくえん</b>にあずけると、お世話しなくても、ゆっくり育つよ(' + HOIKU_MAX + 'ひきまで)。ほいくえん育ちは「ねぼすけ・ぶよぶよ変異」になりやすく、ピカピカ色にはならない。1日1回<b>ようすを見に行く</b>と、ほかの変異もめざせるよ。<br>' +
      '🌳 成体は<b>うら庭</b>に出せる。何びきでもOKで、なかまの数(' + MAX_NAKAMA + 'ひき)に入らない。ときどき部屋に遊びに来るよ。<br>' +
      '🧩 ダブったら<b>宇宙のかけら</b>になる。かけらで、図鑑の好きな子と交換できるよ。<br>' +
      '🚀 成体で、なかよしが' + KIKAN_NAKA + 'になったら「母星へ帰す」で記念のスタンプがもらえるよ。' +
      '</div><button class="btn wide" type="button" data-act="close">わかった!</button>', 'help');
  }
  function profileSheet() {
    var h = '<h3>👤 飼い主</h3><div class="card"><b style="font-size:20px;color:#3a2450">飼い主ランク ' + S.level + '</b> <span class="note">次のランクまで あと' + (xpNeed(S.level) - S.xp) + '</span><div class="pbar" style="margin:6px 0"><i style="width:' + (S.xp / xpNeed(S.level) * 100) + '%"></i></div>称号:<b>' + esc(S.title || 'なし') + '</b></div>';
    h += '<div class="card note" style="color:#3a2450;line-height:2">📖 図鑑 ' + ownedCount() + ' / ' + SPECIES.length + '<br>🧬 変異 ' + formCount() + ' / ' + SPECIES.length * 3 + '<br>🦋 成体に育てた ' + S.cnt.adult + 'ひき<br>🚀 母星へ帰した ' + S.cnt.tabi + 'ひき<br>🎮 ゲーム ' + S.cnt.games + '回<br>🤮 吐き出された ' + S.cnt.gero + '回<br>🕶️ 黒い服の人をごまかした ' + S.cnt.mib + '回<br>📡 遊びに来た日 ' + S.login.total + '日<br>🤚 なでた数 ' + S.cnt.pet + '</div>';
    h += '<div class="card note" style="color:#3a2450"><b>飼い主ランクで開くもの</b><br>' + FEATS.map(function (f) { return (featOn(f.id) ? '✅ ' : '🔒 ランク' + f.lv + ' ') + f.emo + f.name; }).join('<br>') + '<br><span>※ ランクは お世話・ゲームで上がる(育てている子の「Lv」とは別だよ)</span></div>';
    if (featOn('ach')) h += '<button class="btn wide sub" type="button" data-act="ach">🏆 実績・称号</button>';
    openSheet(h, 'prof');
  }
  function confirmSheet(msg, yes, cbName, k) {
    openSheet('<h3>' + msg + '</h3><div style="display:flex;justify-content:space-between"><button class="btn gray" type="button" data-act="close" style="width:46%">やめる</button><button class="btn" type="button" data-act="' + cbName + '"' + (k != null ? ' data-k="' + k + '"' : '') + ' style="width:46%">' + yes + '</button></div>', 'confirm');
  }

  /* ---------- ゲームの 画面 ---------- */
  function renderPlay() {
    var p = P(), left = gameLeft(), h = '<h2>🎮 ゲーム</h2><p class="note" style="margin-top:-6px">遊ぶとコインがもらえるよ。エイリアンも喜ぶ!(ちょっと騒がしい)</p>';
    h += '<div class="card gleft"><b>今日のごほうび:あと ' + left + ' / ' + GAME_FULL + '回</b><div class="hearts">';
    for (var i = 0; i < GAME_FULL; i++) h += '<i class="' + (i < left ? 'on' : '') + '">♥</i>';
    h += '</div><span class="note">' + (left ? 'コインがまるまるもらえて、エイリアンも育つよ' : '今日のごほうびはおしまい。遊ぶのは自由だよ(コインは少しだけ)。また明日ね!') + '</span></div>';
    var G = [['catch', '🛸', 'UFO牛キャッチ', 'UFOを動かして、落ちてくる牛やくつしたを光線でキャッチ!隕石はよけてね。', '最高 ' + S.best.catch + '点'],
      ['look', '👁️', 'あっちむいてビーム', 'エイリアンがビームを出した向き(目もそっちを見る)を、すばやくタップ!「はんたい」の時は逆の向き。', '最高 ' + S.best.look + '回'],
      ['gero', '🤮', 'ゲロ受け止め', '天井のエイリアンが吐いたゲロを、バケツで受け止めよう!床に5回落としたらおしまい。', '最高 ' + (S.best.gero || 0) + 'こ'],
      ['henso', '🕵️', '人間に変装', 'となりの人が来る前に、エイリアンのとくちょうを道具でかくそう!(アンテナ→ぼうし など)', '最高 ' + (S.best.henso || 0) + '人'],
      ['balloon', '☄️', '隕石つぶし', '言われた色の隕石だけタップしてつぶそう!色はときどき変わるよ。', '最高 ' + (S.best.balloon || 0) + 'こ'],
      ['card', '👀', '目玉めくり', '同じエイリアンのカードを2まい見つけよう。', S.best.card < 99 ? 'まちがい最少 ' + S.best.card + '回' : 'まだクリアなし']];
    G.forEach(function (g) {
      h += '<div class="card gcard"><div class="gi">' + g[1] + '</div><div class="gt"><b>' + g[2] + '</b><p>' + g[3] + '</p><p style="color:#e0458b;font-weight:800">' + g[4] + '</p></div><button class="btn small" type="button" data-act="game" data-k="' + g[0] + '">遊ぶ</button></div>';
    });
    if (p && p.stage >= 0 && p.energy < 15 && !p.sleep) h += '<p class="note" style="color:#d6249f">エイリアンがぐったりしているよ。遊んだあとは寝かせてあげてね。</p>';
    h += '<p class="note"><i class="cn"></i> コインは、ガチャ・特別なエサ・もようがえに使えるよ。</p>';
    $('playBody').innerHTML = h;
  }

  /* ---------- ガチャの 画面 ---------- */
  function capColors() { return ['#9ae23a', '#9ae23a', '#5ad8c8', '#5aa8ff', '#b06bff', '#ff4fd8']; }
  function renderGacha() {
    var h = '<div class="gacha"><h2>☄️ 隕石ガチャ</h2><p class="note" style="margin-top:-6px">宇宙から隕石が落ちてきて、中からたまごが出てくるよ</p>';
    var lim = limitedNow();
    if (lim && canClaimLimited()) h += '<div class="card limcard"><img src="' + eggURL(lim, 0) + '" alt=""><div><b>🎐 季節の隕石(' + lim.month + '月だけ)</b><p class="note" style="margin:2px 0 6px">今月だけ会える子のたまごが、無料で落ちてくる!</p><button class="btn small" type="button" data-act="limited">受けとる</button></div></div>';
    h += '<div class="machine" id="machine"><div class="dome">';
    var cc = capColors(), pos = [[18, 90], [62, 104], [108, 92], [40, 58], [88, 62], [128, 52], [14, 120], [70, 130], [118, 124], [60, 20]];
    pos.forEach(function (q, i) { h += '<i style="left:' + q[0] + 'px;top:' + q[1] + 'px;background:radial-gradient(circle at 35% 30%,#fff 0 12%,' + cc[1 + i % 5] + ' 40%,' + cc[1 + i % 5] + ')"></i>'; });
    h += '</div><div class="mbody"><div class="knob"></div><div class="slot"></div></div></div>';
    h += '<div style="margin:8px 0"><button class="btn" type="button" data-act="pull" id="gCoinBtn"' + (S.coins < GACHA_COST ? ' disabled' : '') + '><i class="cn"></i>' + GACHA_COST + 'で隕石を呼ぶ</button></div>';
    if (S.tickets > 0) h += '<div style="margin:8px 0"><button class="btn sub" type="button" data-act="pullT" id="gTicketBtn"><i class="tk-i"></i> ガチャ券で呼ぶ(' + S.tickets + '枚)</button></div>';
    var eg = eggList().length;
    h += '<p class="note" style="margin:2px 0 8px">たまごのあずかり所 ' + eg + ' / ' + MAX_EGGS + (eg >= MAX_EGGS ? '(いっぱい:新しい子は図鑑にのって、たまごは宇宙のかけらになるよ。「なかま」でまとめてもどせるよ)' : '') + '</p>';
    h += '<div class="card"><b>あと' + tenjoLeft() + '回で、必ず新しい子!</b><div class="tenjo t10">';
    for (var i = 0; i < GACHA_TENJO; i++) h += '<i class="' + (i < S.gacha.since ? 'on' : (i === GACHA_TENJO - 1 ? 'last' : '')) + '"></i>';
    h += '</div><p class="note" style="margin:4px 0 0">' + GACHA_TENJO + '回つづけてダブることはないよ。</p></div>';
    h += '<div class="card" style="text-align:left"><b>🧩 宇宙のかけらで好きな子と交換</b><p class="note" style="margin:4px 0 0">ダブったときは「宇宙のかけら」がもらえるよ(★1は5こ〜★5は30こ)。かけらをためると、図鑑から好きな子と交換できるので、<b>お金を使わなくても、全部そろいます。</b>成体まで育てた子は「ピカピカたまご」とも交換できるよ。' + (featOn('kakera') ? '' : '<br><b>🔒 交換は飼い主ランク' + FEAT_MAP.kakera.lv + 'から使えるよ</b>') + '</p></div>';
    h += '<div class="card"><b>出る割合</b><div class="rates">';
    for (var r = 1; r <= 5; r++) h += '<div>' + stars(r) + '<br>' + RARE_RATE[r - 1] + '%</div>';
    h += '</div><p class="note" style="margin:6px 0 0">図鑑 ' + ownedCount() + ' / ' + SPECIES.length + ' ・ まわした数 ' + S.gacha.pulls + '</p></div></div>';
    $('gachaBody').innerHTML = h;
  }
  function pull(useTicket, skipAsk) {
    if (gachaBusy) return;
    if (!useTicket && S.coins < GACHA_COST) { toast('コインがたりないよ。ゲームやミッションでためよう!'); return; }
    if (!skipAsk && !eggFullOk && eggList().length >= MAX_EGGS) {
      confirmSheet('たまごのあずかり所がいっぱいです<br><small class="note">このまま落とすと、新しい子は図鑑にのり、たまごは「宇宙のかけら」になります。<br>「なかま」でたまごを育てるか、かけらにもどすと、あきができるよ。</small>', '落とす', useTicket ? 'pullTGo' : 'pullGo');
      return;
    }
    var res = gachaPull(useTicket); if (!res) return;
    gachaBusy = true; renderTop(); hideTut();
    var m = $('machine'); m.classList.add('turn', 'shake'); SND.play('roll');
    setTimeout(function () {
      var sp = res.sp, cc = capColors()[sp.r];
      var g = document.createElement('div'); g.id = 'gres';
      g.innerHTML = '<div class="glow' + (sp.r >= 4 ? ' r' + sp.r : '') + '"' + (sp.r < 3 ? ' style="opacity:.4"' : '') + '></div><div class="meteor"><img src="' + svgURL(meteorSVG(sp.r)) + '" alt=""></div><div class="cap wob crater" id="capEl"><img src="' + eggURL(sp, 0) + '" alt=""></div><p style="font-weight:900;font-size:18px;margin-top:20px;color:#fff">' + (sp.r >= 4 ? '…!? 隕石が光ってる!' : 'ゴゴゴ…何が出るかな…') + '</p>';
      $('scr-gacha').appendChild(g);
      var wait = sp.r >= 4 ? 2000 : 1400;
      setTimeout(function () {
        $('capEl').classList.remove('wob'); $('capEl').classList.add('open'); SND.play(sp.r >= 4 ? 'rare' : 'hatch');
        setTimeout(function () {
          var conf = '';
          if (sp.r >= 4) for (var i = 0; i < 26; i++) conf += '<i style="left:' + Math.round(Math.random() * 100) + '%;background:' + ['#d8ff3a', '#ff4fd8', '#5ad8ff', '#9aff6a', '#b06bff'][i % 5] + ';animation-delay:' + (Math.random() * 0.8).toFixed(2) + 's;animation-duration:' + (1.8 + Math.random() * 1.4).toFixed(2) + 's"></i>';
          var c = '<div class="glow' + (sp.r >= 4 ? ' r' + sp.r : '') + '"' + (sp.r < 3 ? ' style="opacity:.35"' : '') + '></div>' + (conf ? '<div class="confetti">' + conf + '</div>' : '') +
            '<div class="newcard' + (sp.r >= 4 ? ' rare' + sp.r : '') + '">' + (res.isNew ? '<div class="newbadge">NEW!</div>' : '') +
            (sp.r >= 4 ? '<div class="rarelabel">' + (sp.r === 5 ? '🌌 伝説の宇宙人 🌌' : '✨ とってもレア ✨') + '</div>' : '') +
            '<div class="gpair"><div><img src="' + fuwaURL(sp, { stage: 0 }) + '"><span>幼体</span></div><div class="gar">▶</div><div class="gad"><img src="' + fuwaURL(sp, { stage: 2 }) + '"><span>成体になると…</span></div></div>' +
            '<div>' + stars(sp.r) + ' <span class="note">' + keiById(sp.kei).emo + keiById(sp.kei).name + '</span></div><div style="font-size:22px;font-weight:900;color:#3a2450">' + esc(sp.name) + '</div>' +
            '<p class="note" style="margin:4px 0 10px">' + esc(sp.desc) + '</p>' +
            (res.isNew ? (res.egg ? '<p style="font-weight:800;color:#d6249f;margin:0 0 10px">図鑑にのったよ!たまごは「なかま」のあずかり所にとどいたよ</p>' : '<p class="note">図鑑にのったよ。あずかり所がいっぱいなので、たまごは🧩宇宙のかけら+' + res.eggKak + 'になったよ</p>') :
              '<p style="font-weight:800;color:#8f72f0;margin:0 0 10px">もう会ったことのある子 → 🧩宇宙のかけら+' + res.kakera + '</p>') +
            '<button class="btn wide" type="button" data-act="gclose">OK</button></div>';
          g.innerHTML = c; gachaBusy = false;
        }, 450);
      }, wait);
      m.classList.remove('turn', 'shake');
    }, 950);
  }
  function gclose() {
    var g = $('gres'); if (g) g.parentNode.removeChild(g);
    renderAll(); afterEvents();
    if (S.tut === 5) tutNext(6);
  }

  /* ---------- 図鑑 ---------- */
  function bestStage(sid) { var o = S.owned[sid]; if (!o) return -1; return o.raised[2] ? 2 : o.raised[1] ? 1 : 0; }
  function zCell(sp) {
    var o = S.owned[sp.id], st = bestStage(sp.id), fm = o && o.forms ? Object.keys(o.forms) : [];
    return '<button class="zc' + (o ? '' : ' un') + '" type="button" data-act="zd" data-k="' + sp.id + '"><span class="zno">' + sp.no + '</span>' + (o && o.shiny ? '<span class="crown">✨</span>' : o && o.raised[2] ? '<span class="crown">🦋</span>' : '') +
      '<img loading="lazy" src="' + (o ? fuwaURL(sp, { stage: st, form: st === 2 ? fm[0] : '' }) : fuwaURL(sp, { stage: 2, sil: true })) + '" alt=""><div class="zn">' + (o ? esc(sp.name) : sp.fuseOnly ? keiById(sp.kei).emo + '×' + keiById(sp.kei2).emo : '？？？') + '</div><div class="r">' + (sp.limited ? '<span style="color:#ff8fb3">' + sp.month + '月</span>' : stars(sp.r)) + (fm.length ? ' <span class="fmn">' + fm.length + '/3</span>' : '') + '</div></button>';
  }
  function renderZukan() {
    var n = ownedCount(), fc = formCount(), h = '<h2>📖 図鑑</h2><div class="card"><b>見つけた子 ' + n + ' / ' + SPECIES.length + '</b>(' + Math.floor(n / SPECIES.length * 100) + '%)<div class="pbar" style="margin:6px 0 2px"><i style="width:' + (n / SPECIES.length * 100) + '%"></i></div>' +
      '<span class="note">🧬 変異 ' + fc + ' / ' + SPECIES.length * 3 + ' ・ 🔮 合体の子 ' + fspCount() + ' / ' + FUSE_SP.length + ' ・ 🧩 ' + S.kakera + 'こ<br>タップすると、くわしく見られるよ</span></div>';
    h += '<div class="chips"><button class="chip' + (zf.kei === 'all' ? ' on' : '') + '" type="button" data-act="zk" data-k="all">全部</button>';
    KEI.forEach(function (k) {
      var c = 0; SPECIES.forEach(function (s) { if (s.kei === k.id && S.owned[s.id]) c++; });
      h += '<button class="chip' + (zf.kei === k.id ? ' on' : '') + (c === 15 ? ' comp' : '') + '" type="button" data-act="zk" data-k="' + k.id + '">' + k.emo + k.name + ' ' + c + '/15</button>';
    });
    h += '<button class="chip' + (zf.kei === 'kisetsu' ? ' on' : '') + '" type="button" data-act="zk" data-k="kisetsu">🎐季節の子</button>';
    h += '<button class="chip' + (zf.kei === 'gattai' ? ' on' : '') + '" type="button" data-act="zk" data-k="gattai">🧬合体 ' + fspCount() + '/' + FUSE_SP.length + '</button>';
    h += '</div><div class="chips"><button class="chip' + (!zf.r ? ' on' : '') + '" type="button" data-act="zr" data-k="0">★全部</button>';
    for (var r = 1; r <= 5; r++) h += '<button class="chip' + (zf.r === r ? ' on' : '') + '" type="button" data-act="zr" data-k="' + r + '">' + stars(r) + '</button>';
    h += '</div>';
    if (zf.kei === 'gattai') {
      h += '<p class="note">合体でしか会えない子が' + FUSE_SP.length + 'ぴき。系統の組み合わせがレシピだよ。なかまの「🧬合体ラボ」で試そう。</p><div class="zgrid">';
      FUSE_SP.forEach(function (sp) { h += zCell(sp); });
      var mine = Object.keys(S.owned).map(Number).filter(function (id) { return id >= 200000; });
      h += '</div><b class="zsub">作った合体エイリアン ' + mine.length + 'しゅるい</b><div class="zgrid">';
      mine.forEach(function (id) { h += zCell(spById(id)); });
      if (!mine.length) h += '<p class="note" style="grid-column:1/-1">まだないよ。組み合わせは無限大!</p>';
    } else if (zf.kei === 'kisetsu') {
      h += '<p class="note">季節の子は、その月だけガチャの画面で無料のたまごがもらえるよ(120種とは別)。</p><div class="zgrid">';
      LIMITED.forEach(function (sp) { h += zCell(sp); });
    } else {
      if (zf.kei !== 'all' && keiDone(zf.kei)) h += '<p class="note" style="color:#d6249f;font-weight:800">🎉 この系統はコンプリート!</p>';
      h += '<div class="zgrid">';
      SPECIES.forEach(function (sp) {
        if (zf.kei !== 'all' && sp.kei !== zf.kei) return; if (zf.r && sp.r !== zf.r) return;
        h += zCell(sp);
      });
    }
    $('zukanBody').innerHTML = h + '</div><p class="note">🦋=成体まで育てた ✨=ピカピカ色を育てた 2/3=集めた変異の数</p>';
  }
  function lockNote(id, what) { return '<p class="note lock" style="text-align:center">🔒 ' + what + 'は、飼い主ランク' + FEAT_MAP[id].lv + 'で使えるよ</p>'; }
  function zukanDetail(sid) {
    var sp = spById(sid), o = S.owned[sid], k = keiById(sp.kei), h;
    if (!o && sp.fuseOnly) {
      h = '<h3>🔮 ' + sp.no + ' ？？？</h3><div class="big"><img src="' + fuwaURL(sp, { stage: 2, sil: true }) + '"></div><p style="text-align:center">' + stars(sp.r) + ' 合体でしか会えない子</p><div class="card" style="text-align:center"><b>レシピのヒント</b><br>' + keiById(sp.kei).emo + keiById(sp.kei).name + ' ＋ ' + keiById(sp.kei2).emo + keiById(sp.kei2).name + '<br><span class="note">2ひきともLv' + FUSE_SP_LV + '以上だと、かならず会えるよ</span></div>';
      openSheet(h, 'zd'); return;
    }
    if (!o) {
      h = '<h3>' + (sp.limited ? '季節の子' : 'No.' + sp.no) + ' ？？？</h3><div class="big"><img src="' + fuwaURL(sp, { stage: 2, sil: true }) + '"></div><p style="text-align:center">' + (sp.limited ? sp.month + '月の子' : stars(sp.r) + ' ' + k.emo + k.name + 'のなかま') + '</p>';
      if (sp.limited) h += '<p class="note" style="text-align:center">' + sp.month + '月になると、ガチャの画面でたまごがもらえるよ。</p>';
      else h += '<p class="note" style="text-align:center">まだ出会っていないよ。隕石ガチャでさがそう!</p>' + (featOn('kakera') ? '<button class="btn wide sub" type="button" data-act="exch" data-k="' + sid + '" data-x="new"' + (S.kakera < KAKERA_COST[sp.r - 1] ? ' disabled' : '') + '>🧩 宇宙のかけら' + KAKERA_COST[sp.r - 1] + 'こで交換</button><p class="note" style="text-align:center">今 🧩' + S.kakera + 'こ</p>' : lockNote('kakera', 'かけらで交換'));
      openSheet(h, 'zd'); return;
    }
    h = '<h3>' + (sp.limited ? '🎐 ' : isFused(sp) ? '🧬 ' : 'No.' + sp.no + ' ') + esc(sp.name) + '</h3><p style="margin:-6px 0 8px">' + (isFused(sp) ? stars(sp.r) + ' <span class="note">' + (o.fz ? esc(spById(o.fz[0]).name) + ' ＋ ' + esc(spById(o.fz[1]).name) + ' の合体' : '合体の子') + '</span>' : sp.limited ? '<span class="note">' + sp.month + '月の季節の子</span>' : stars(sp.r) + ' <span class="note">' + k.emo + k.name + '</span>') + '</p>';
    h += '<div class="card" style="margin-bottom:8px">' + esc(sp.desc) + (o.tabi ? '<br><b style="color:#d6249f">🚀 母星へ帰した ' + o.tabi + '回</b>' : '') + foodLine(sp) + '</div>';
    var lm = o.lvMax || (o.raised[2] ? 25 : o.raised[1] ? 10 : o.raised[0] ? 1 : 0), msd = o.ms || {};
    h += '<b class="zsub">変化 ' + lm + ' / 100</b><div class="pbar" style="margin:2px 0 6px"><i style="width:' + lm + '%"></i></div><div class="msrow">';
    LV_MS.forEach(function (m) { var r = msd[m]; h += '<div><img src="' + fuwaURL(sp, r ? { stage: stageOfLv(m), lv: m, form: r.f, pers: r.p, shiny: !!r.s } : { stage: stageOfLv(m), sil: true }) + '" alt="">Lv' + m + (r ? '<br><small>' + r.d.slice(5).replace('-', '/') + '</small>' : '') + '</div>'; });
    h += '</div><p class="note" style="margin-top:0">1ぴきが100通りに変わるよ。変化の道すじは、変異と性格で分かれる。</p>';
    h += '<b class="zsub">育つすがた</b><div class="stage3">';
    for (var s = 0; s < 2; s++) {
      var raised = o.raised[s] || o.raised[2];
      h += '<div><img src="' + fuwaURL(sp, { stage: s, sil: !raised && s > 0 }) + '">' + STAGE_NAME[s] + (raised ? ' ✅' : '<br><small>育てるとわかる</small>') + '</div>';
    }
    h += '<div><img src="' + fuwaURL(sp, { stage: 2, sil: !o.raised[2] }) + '">成体' + (o.raised[2] ? ' ✅' : '<br><small>育てるとわかる</small>') + '</div></div>';
    h += '<b class="zsub">成体の突然変異(' + Object.keys(o.forms).length + ' / 3)</b><div class="stage3">';
    FORM_IDS.forEach(function (f) {
      var got = o.forms[f];
      h += '<div><img src="' + fuwaURL(sp, { stage: 2, form: f, sil: !got }) + '">' + FORMS[f].name.replace('変異', '') + (got ? ' ✅' : '<br><small>' + FORMS[f].hint + '</small>') + '</div>';
    });
    h += '</div><b class="zsub">性格スタンプ</b><div class="perss">';
    Object.keys(PERS).forEach(function (pk) { h += '<span class="' + (o.pers[pk] ? 'on' : '') + '">' + PERS[pk].name + '</span>'; });
    h += '</div>';
    if (o.shiny) h += '<b class="zsub">✨ ピカピカ色</b><div class="big"><img src="' + fuwaURL(sp, { stage: 2, shiny: true }) + '" style="width:120px"></div>';
    if (!featOn('kakera')) h += lockNote('kakera', 'かけらで交換');
    else h += '<button class="btn wide sub" type="button" data-act="exch" data-k="' + sid + '" data-x="egg"' + (S.kakera < KAKERA_EGG ? ' disabled' : '') + '>🥚 もう1つたまごをもらう(🧩' + KAKERA_EGG + ')</button>';
    if (o.raised[2] && featOn('kakera')) h += '<button class="btn wide" type="button" data-act="exch" data-k="' + sid + '" data-x="shiny" style="margin-top:8px"' + (S.kakera < KAKERA_SHINY ? ' disabled' : '') + '>✨ ピカピカたまごと交換(🧩' + KAKERA_SHINY + ')</button>';
    h += '<p class="note" style="text-align:center">ちがう変異や性格をめざせるよ。今 🧩' + S.kakera + 'こ</p>';
    openSheet(h, 'zd');
  }

  function foodLine(sp) {   // 図鑑: 見つけた 好物・苦手
    var lk = foodById(likeOf(sp)), dl = foodById(dislikeOf(sp));
    return '<div class="likes"><span>😋 好物:' + (S.likes[sp.id + 'L'] ? '<img src="' + svgURL(foodSVG(lk.id)) + '" alt="">' + lk.name : '???') + '</span><span>🤮 苦手:' + (S.likes[sp.id + 'D'] ? '<img src="' + svgURL(foodSVG(dl.id)) + '" alt="">' + dl.name : '???') + '</span></div>';
  }

  /* ---------- なかま ---------- */
  function petImg(p) { var sp = spById(p.sid); return p.stage < 0 ? eggURL(sp, 0) : fuwaURL(sp, artOf(p, { expr: p.sleep && p.place === 'home' ? 'sleep' : '' })); }
  function ncell(p, tag) {
    var sp = spById(p.sid);
    return '<button class="nc' + (p.place === 'home' ? ' now' : '') + '" type="button" data-act="nd" data-k="' + p.uid + '">' + (tag ? '<span class="tag"' + (tag.c ? ' style="background:' + tag.c + '"' : '') + '>' + tag.t + '</span>' : '') +
      '<img src="' + petImg(p) + '"><b>' + (p.stage < 0 ? 'たまご' : esc(nm(p))) + '</b><small>' + (p.stage < 0 ? (p.shinyEgg ? '✨' : '') + keiById(sp.kei).name + 'のたまご' : 'Lv' + petLv(p) + ' ♥' + Math.floor(p.naka)) + '</small></button>';
  }
  function renderNakama() {
    var home = P(), hk = hoikuList(), rest = S.pets.filter(function (p) { return p.place === 'rest'; }), eggs = eggList(), nw = niwaList();
    var h = '<h2>💞 なかま ' + nakamaList().length + ' / ' + MAX_NAKAMA + '</h2>';
    var adults = S.pets.filter(function (q) { return q.stage >= 2 && q.place !== 'egg'; }).length;
    if (featOn('lab')) h += '<button class="btn wide lab" type="button" data-act="lab">🧬 合体ラボ' + (featNew('lab') ? '<em class="newb">NEW</em>' : '') + (adults >= 2 ? '' : '<small>(成体が2ひきになったら使えるよ)</small>') + '</button>';
    else h += '<p class="note lock">🔒 飼い主ランク' + FEAT_MAP.lab.lv + 'で「合体ラボ」が開くよ</p>';
    var hoikuOn = featOn('hoiku') || hk.length > 0; featSeen('hoiku');
    h += '<p class="note" style="margin-top:-6px">育てる子は1ぴき。ほかの子は、ほいくえんでゆっくり育つか、おやすみ中(おなかはへらないよ)。成体は<b>うら庭</b>へ(数に入らない)。</p>';
    h += '<b class="nsub">🏠 飼育部屋で育てている子</b><div class="ngrid">' + (home ? ncell(home, { t: '育て中' }) : '<p class="note" style="grid-column:1/4">今はだれもいないよ。下から選んでね。</p>') + '</div>';
    if (hoikuOn) {
      h += '<b class="nsub">🏫 宇宙ほいくえん ' + hk.length + ' / ' + HOIKU_MAX + '</b><div class="ngrid">';
      hk.forEach(function (p) { h += ncell(p, canVisit(p) ? { t: '👀見に行く', c: '#ff4fd8' } : { t: 'ほいくえん', c: '#5ab88a' }); });
      if (!hk.length) h += '<p class="note" style="grid-column:1/4">幼体・変態中の子やたまごをあずけると、お世話しなくても、ゆっくり育つよ。成体になると、うら庭に引っこすよ。</p>';
      h += '</div>';
    } else h += '<p class="note lock">🔒 飼い主ランク' + FEAT_MAP.hoiku.lv + 'で「宇宙ほいくえん」が開くよ</p>';
    if (rest.length) { h += '<b class="nsub">😴 おやすみ中の子</b><div class="ngrid">'; rest.forEach(function (p) { h += ncell(p, p.stage === 2 ? { t: 'うら庭へ出せる', c: '#5ab83a' } : null); }); h += '</div>'; }
    h += '<b class="nsub">🌳 うら庭 ' + nw.length + 'ひき(何びきでもOK)</b>';
    if (nw.length) { h += '<div class="niwa"><div class="ngrid">'; nw.forEach(function (p) { h += ncell(p, canTabidachi(p) ? { t: '🚀帰れる', c: '#8a5aff' } : null); }); h += '</div></div>'; }
    else h += '<p class="note" style="margin-top:0">成体になった子を出せる、ひみつの庭。なかまの数に入らないし、ときどき部屋に遊びに来るよ。</p>';
    h += '<b class="nsub">🥚 たまごのあずかり所 ' + eggs.length + ' / ' + MAX_EGGS + '</b>';
    if (eggs.length) {
      h += '<p class="note" style="margin-top:0">タップして「育てる」「ほいくえん」「かけらにもどす」を選べるよ。</p>' + (featOn('kakera') ? '<button class="btn wide gray" type="button" data-act="bulkAsk" style="margin:0 0 8px">🧩 えらんで、まとめてかけらにもどす</button>' : '') + '<div class="ngrid">'; eggs.forEach(function (p) { h += ncell(p); }); h += '</div>';
    }
    else h += '<p class="note" style="margin-top:0">隕石ガチャで出会った子のたまごが、ここにとどくよ。</p>';
    h += '<h2 style="margin-top:18px">🏅 記念スタンプ</h2>';
    if (!S.stamps.length) h += '<p class="note">成体で、なかよし' + KIKAN_NAKA + 'の子を「母星へ帰す」と、ここにスタンプがならぶよ。</p>';
    else S.stamps.forEach(function (st) { h += '<span class="stamp"><div><img src="' + fuwaURL(spById(st.sid), { stage: 2, shiny: st.shiny, pers: st.pers, form: st.form }) + '"></div>' + esc(spById(st.sid).name) + '<br>' + st.date.slice(5).replace('-', '/') + '</span>'; });
    $('nakamaBody').innerHTML = h;
  }
  function nakamaDetail(uid) {
    var p = petByUid(uid); if (!p) return;
    tick();
    var sp = spById(p.sid), h = '<h3>' + (p.stage < 0 ? (p.shinyEgg ? '✨ピカピカ' : '') + 'たまご' : esc(nm(p)) + (p.nick ? ' <small class="note">(' + esc(sp.name) + ')</small>' : '')) + '</h3><div class="big"><img src="' + petImg(p) + '"></div>';
    if (p.place === 'egg') {
      h += '<p style="text-align:center;margin:0">' + stars(sp.r) + ' ' + keiById(sp.kei).name + 'のたまご</p><p class="note" style="text-align:center">何が出てくるかは、お楽しみ!' + (p.shinyEgg ? '<br>成体になると、ピカピカ色になるよ。' : '') + '</p>';
      h += '<button class="btn wide" type="button" data-act="raise" data-k="' + uid + '">🏠 このたまごを育てる</button>';
      h += '<button class="btn wide sub" type="button" data-act="eggHoiku" data-k="' + uid + '" style="margin-top:8px">🏫 かえして、ほいくえんにあずける</button>';
      h += '<button class="btn wide gray" type="button" data-act="eggBackAsk" data-k="' + uid + '" style="margin-top:8px">🧩 宇宙のかけらにもどす(+' + KAKERA_BACK[sp.r - 1] + ')</button>';
      h += '<p class="note">育てると、今お部屋にいる子は「おやすみ中」になるよ。</p>';
      openSheet(h, 'nd'); return;
    }
    h += '<p style="text-align:center;margin:0">' + stars(sp.r) + ' <b class="lvt">Lv' + petLv(p) + '</b> ' + lvName(p) + (p.pers ? '・' + PERS[p.pers].name : '') + (p.shiny ? '・✨ピカピカ色' : '') + '</p>';
    if (p.form) h += '<p style="text-align:center;margin:2px 0;color:#d6249f;font-weight:800">' + FORMS[p.form].emo + ' ' + FORMS[p.form].name + '</p>';
    h += '<div class="card"><b>なかよし ' + Math.floor(p.naka) + ' / 100</b><div class="pbar" style="margin-top:4px"><i style="width:' + p.naka + '%;background:linear-gradient(90deg,#ff9ac6,#ff5f9e)"></i></div>';
    if (petLv(p) < LV_MAX) h += '<div style="margin-top:8px"><b>Lv' + petLv(p) + ' → ' + (petLv(p) + 1) + '</b> <span class="note">次の節目 Lv' + nextMs(petLv(p)) + '</span><div class="pbar" style="margin-top:4px"><i style="width:' + Math.round(lvProg(p) * 100) + '%;background:linear-gradient(90deg,#8fe3a8,#4fcf8a)"></i></div><span class="note">' + (p.place === 'hoiku' ? 'ほいくえんで、ゆっくり育っているよ(ねぼすけ・ぶよぶよ変異になりやすい)' : p.place === 'niwa' ? 'うら庭で、のんびり少しずつ育つよ。お部屋で育てるともっと早い' : p.place === 'home' ? 'お世話で育つよ。今日はあと' + Math.floor(expLeftToday(p)) + '(時間でもふえるよ)' : 'おやすみ中は育たないよ') + '</span></div>';
    else h += '<p style="margin:8px 0 0;font-weight:900;color:#d99a00">✨ 究極体(Lv100)</p>';
    h += '</div>';
    h += '<div style="text-align:center;margin:-4px 0 10px"><button class="btn small gray" type="button" data-act="nickAsk" data-k="' + uid + '">✏️ 名前をつける</button></div>';
    if (canVisit(p)) h += '<div class="card visit"><b>👀 ようすを見に行く(今日1回)</b><p class="note" style="margin:2px 0 6px">選んだお世話で、成体の変異が変わるよ。</p><div class="vbtns"><button class="btn small" type="button" data-act="visit" data-k="' + uid + '" data-x="pet">🤚なでる</button><button class="btn small" type="button" data-act="visit" data-k="' + uid + '" data-x="play">🌍遊ぶ</button><button class="btn small" type="button" data-act="visit" data-k="' + uid + '" data-x="snack">🍬おやつ</button><button class="btn small" type="button" data-act="visit" data-k="' + uid + '" data-x="clean">🫧ぬめり取り</button></div></div>';
    else if (p.place === 'hoiku') h += '<p class="note" style="text-align:center">今日はもう、ようすを見に行ったよ。また明日!</p>';
    if (p.place !== 'home') h += '<button class="btn wide" type="button" data-act="raise" data-k="' + uid + '">🏠 お部屋で育てる</button>';
    else h += '<p class="note" style="text-align:center;font-weight:800;color:#d6249f">今お部屋で育てている子だよ</p>';
    if (p.stage === 2 && featOn('lab')) h += '<button class="btn wide sub" type="button" data-act="lab" data-k="' + uid + '" style="margin-top:8px">🧬 合体ラボでこの子を使う' + (p.fuseD === today() ? '(今日はもう合体した)' : '') + '</button>';
    if (p.stage === 2 && p.place !== 'niwa') h += '<button class="btn wide sub" type="button" data-act="niwaIn" data-k="' + uid + '" style="margin-top:8px">🌳 うら庭に出す(なかまの数に入らない)</button>';
    if (p.stage < 2 && p.place !== 'hoiku' && featOn('hoiku')) h += '<button class="btn wide sub" type="button" data-act="hoikuIn" data-k="' + uid + '" style="margin-top:8px">🏫 ほいくえんにあずける</button>';
    if (p.place === 'hoiku') h += '<button class="btn wide gray" type="button" data-act="hoikuOut" data-k="' + uid + '" style="margin-top:8px">ほいくえんからつれて帰る</button>';
    if (p.stage === 2) {
      if (canTabidachi(p)) h += '<div style="margin-top:12px"><button class="btn wide gray" type="button" data-act="tabiAsk" data-k="' + uid + '">🚀 母星へ帰す</button><p class="note">なかよくなった子は、UFOで母星へ帰れるよ。記念スタンプと <i class="cn"></i>300・🧩30・<i class="tk-i"></i>1 がもらえる(帰さなくても大丈夫)。</p></div>';
      else h += '<p class="note">なかよしが' + KIKAN_NAKA + 'になると「母星へ帰す」ができるよ。うら庭にいても、なかよしは少しずつふえるよ。</p>';
    }
    openSheet(h, 'nd');
  }
  var tabiUid = 0, labA = 0, labB = 0, bulkSel = null;
  function labSheet() {
    featSeen('lab');
    var L = S.pets.filter(function (q) { return q.stage >= 2 && q.place !== 'egg'; });
    var h = '<h3>🧬 合体ラボ</h3><p class="note" style="margin-top:-4px">成体(Lv25〜)を2ひきえらぶと、2ひきの部品を受けついだ<b>合体エイリアン</b>のたまごが生まれるよ(体の色は親A、もようと部品の色は親B)。親はいなくならない。1ぴき1日1回・🧩' + FUSE_COST + '。</p>';
    if (L.length < 2) { h += '<div class="card note">成体が2ひき以上いると合体できるよ。今 ' + L.length + 'ひき。</div>'; openSheet(h, 'lab'); return; }
    var a = petByUid(labA), b = petByUid(labB);
    h += '<div class="labpair"><div>' + (a ? '<img src="' + petImg(a) + '" alt=""><b>' + esc(nm(a)) + '</b>' : '<span>親A</span>') + '</div><i>＋</i><div>' + (b ? '<img src="' + petImg(b) + '" alt=""><b>' + esc(nm(b)) + '</b>' : '<span>親B</span>') + '</div></div>';
    if (a && b) {
      var why = fuseWhy(a, b), ch = fuseChance(a, b), spS = fuseSpecialFor(spById(a.sid).kei, spById(b.sid).kei);
      h += '<p class="note" style="text-align:center">' + (spS ? '🔮 この組み合わせには<b>合体でしか会えない子</b>がいるよ(' + ch + '%)' + (ch < 100 && !S.owned[spS.id] ? '<br>2ひきともLv' + FUSE_SP_LV + '以上だと、かならず会えるよ' : '') : '季節の子との合体では、特別な子は生まれないよ') + '</p>';
      h += '<button class="btn wide" type="button" data-act="fuseGo"' + (why ? ' disabled' : '') + '>🧬 合体する(🧩' + FUSE_COST + ')</button>' + (why ? '<p class="note" style="text-align:center;color:#d6249f">' + why + '</p>' : '');
    } else h += '<p class="note" style="text-align:center">下から2ひきえらんでね(もう一度押すと外れる)</p>';
    h += '<div class="ngrid">';
    L.forEach(function (q) { var sel = q.uid === labA ? 'A' : q.uid === labB ? 'B' : ''; h += '<button class="nc' + (sel ? ' now' : '') + (q.fuseD === today() ? ' used' : '') + '" type="button" data-act="labPick" data-k="' + q.uid + '">' + (sel ? '<span class="tag">親' + sel + '</span>' : q.fuseD === today() ? '<span class="tag" style="background:#aaa">今日は済み</span>' : '') + '<img src="' + petImg(q) + '"><b>' + esc(nm(q)) + '</b><small>Lv' + petLv(q) + ' ' + keiById(spById(q.sid).kei).emo + '</small></button>'; });
    h += '</div><p class="note">今 🧩' + S.kakera + 'こ。合体の記録は図鑑の「🧬合体」で見られるよ。</p>';
    openSheet(h, 'lab');
  }
  function bulkSheet() {
    var E = eggList();
    if (!bulkSel) { bulkSel = {}; bulkBackList().forEach(function (q) { bulkSel[q.uid] = 1; }); }
    var n = 0, k = 0; E.forEach(function (q) { if (bulkSel[q.uid]) { n++; k += KAKERA_BACK[spById(q.sid).r - 1]; } });
    var h = '<h3>🧩 たまごをかけらにもどす</h3><p class="note" style="margin-top:-4px">もどすたまごにチェックを入れてね。はじめは「一度かえしたことのある子」(✨ピカピカ・季節の子・合体の子はのぞく)にチェックが入っているよ。図鑑の記録は消えないよ。</p><div class="ngrid">';
    E.forEach(function (q) { var sp = spById(q.sid), on = !!bulkSel[q.uid]; h += '<button class="nc bsel' + (on ? ' now' : '') + '" type="button" data-act="bsel" data-k="' + q.uid + '"><span class="tag" style="background:' + (on ? '#ff4fd8' : '#bbb') + '">' + (on ? '✔ もどす' : 'のこす') + '</span><img src="' + eggURL(sp, 0) + '"><b>' + (q.shinyEgg ? '✨' : '') + keiById(sp.kei).name + '</b><small>' + stars(sp.r) + ' 🧩' + KAKERA_BACK[sp.r - 1] + '</small></button>'; });
    h += '</div><div style="display:flex;gap:8px;margin:8px 0"><button class="btn small gray" type="button" data-act="bselAll" data-k="1" style="flex:1">全部えらぶ</button><button class="btn small gray" type="button" data-act="bselAll" data-k="0" style="flex:1">全部はずす</button></div>';
    h += '<button class="btn wide" type="button" data-act="bulkGo"' + (n ? '' : ' disabled') + '>' + (n ? n + 'こをもどす(🧩+' + k + ')' : 'もどすたまごをえらんでね') + '</button>';
    openSheet(h, 'bulk');
  }
  function fuseResult(r, a, b) {
    var sp = spById(r.sid);
    SND.play(r.special ? 'rare' : 'hatch');
    var h = '<div class="growfx"><div class="glow r4" style="opacity:.55"></div><h3 style="position:relative">' + (r.special ? '🔮 合体でしか会えない子!' : '🧬 合体成功!') + '</h3><div class="growrow"><div class="gb"><img src="' + petImg(a) + '"></div><div class="ga">＋</div><div class="gb"><img src="' + petImg(b) + '"></div></div></div>';
    h += '<div class="big"><img class="pop3" src="' + fuwaURL(sp, { stage: 2 }) + '" alt=""></div><p style="text-align:center;font-weight:900;font-size:18px;margin:0">' + esc(sp.name) + (r.isNew ? ' <span class="chip on">NEW</span>' : '') + '</p><p class="note" style="text-align:center">' + esc(sp.desc) + '<br>たまごが「なかま」のあずかり所にとどいたよ。育てると、この子もLv100まで変化するよ。</p>';
    openSheet(h + '<button class="btn wide" type="button" data-act="close">キモかわ!</button>', 'fuse');
  }

  /* ---------- しらせ(いちどに 2つまで) ---------- */
  function toast(msg, gold) {
    var box = $('toasts');
    box.className = !sheetClosed() || $('gres') || !$('mg').classList.contains('hidden') ? 'top' : '';   // まどを 開いている間は いちばん上(ボタンに かぶらない)
    while (box.children.length >= 2) box.removeChild(box.firstChild);
    var t = document.createElement('div'); t.className = 'toast' + (gold ? ' gold' : ''); t.innerHTML = msg; box.appendChild(t);
    setTimeout(function () { if (t.parentNode) t.parentNode.removeChild(t); }, 2800);
  }
  function afterEvents() {
    if (!EVQ.length || $('gres')) return;   // ガチャの けっかを 見ている間は あとで まとめて
    var ev = EVQ.splice(0, EVQ.length), achs = [], lv = null, mis = false, misall = false, msgs = [];
    ev.forEach(function (e) {
      if (e.t === 'ach') achs.push(e.a);
      else if (e.t === 'level') lv = e;
      else if (e.t === 'feat') msgs.push(['🆕 「' + e.f.emo + ' ' + e.f.name + '」が使えるようになった!', 1]);
      else if (e.t === 'misdone') mis = true;
      else if (e.t === 'misall') misall = true;
      else if (e.t === 'wake') { if (tab === 'home') say('ポコッ!(起きた)'); }
      else if (e.t === 'room') msgs.push(['🏠 新しい場所「' + e.r.name + '」が開いた!🛋️から行けるよ', 1]);
      else if (e.t === 'weekdone') msgs.push('🗓️ 今週のチャレンジ達成!📋から受けとってね');
      else if (e.t === 'hoiku') { var q = petByUid(e.uid); if (q) msgs.push('🏫 ' + esc(nm(q)) + 'が' + (e.to === 2 ? '成体' : '変態中') + 'になったよ'); }
      else if (e.t === 'toNiwa') { var q2 = petByUid(e.uid); if (q2) msgs.push(['🌳 成体になった' + esc(nm(q2)) + 'は、うら庭に引っこしたよ', 1]); }
    });
    if (!featOn('ach')) achs = [];   // 実績が 開くまでは お知らせしない(開いたときに まとめて見られる)
    if (achs.length === 1) msgs.push(['🏆 実績「' + achs[0].name + '」 <i class="cn"></i>+' + achs[0].coin, 1]);
    else if (achs.length > 1) { var c = 0; achs.forEach(function (a) { c += a.coin; }); msgs.push(['🏆 実績を' + achs.length + 'こ達成! <i class="cn"></i>+' + c, 1]); }
    if (lv) msgs.unshift(['⬆️ 飼い主ランク' + lv.lv + 'にアップ! <i class="cn"></i>+' + lv.coin, 1]);
    if (!featOn('mis')) { misall = false; mis = false; }
    if (misall) msgs.push(['🎉 ミッション全部クリア! <i class="cn"></i>+' + MISSION_ALL_COIN + ' 🧩+' + MISSION_ALL_KAKERA, 1]);
    else if (mis) msgs.push('📋 ミッション達成!📋から受けとってね');
    msgs.forEach(function (m, i) {
      setTimeout(function () {
        if (typeof m === 'string') toast(m); else toast(m[0], true);
        SND.play(i === 0 && (achs.length || lv) ? 'level' : 'get');
      }, i * 900);
    });
    renderTop(); roomDots(); renderTabs();
    setTimeout(hintCheck, msgs.length * 900 + 400);
  }

  /* ---------- あんない(はじめの 数手) ---------- */
  var TUT = {
    1: { el: 'pet', msg: '隕石から出てきたたまご…つんつんタップして、かえそう!', tab: 'home' },
    2: { el: 'a-feed', msg: 'おなかがすいているみたい。🧦エサ(地球の物)をあげよう', tab: 'home', sheetEl: '.food' },
    3: { el: 'pet', msg: 'エイリアンをタップすると、なでられるよ(ぬるっ)', tab: 'home' },
    4: { el: 't-gacha', msg: 'ガチャ券を1まいどうぞ!なかまをふやそう', tab: 'home' },
    5: { el: 'gTicketBtn', msg: '隕石を呼んでみよう!', tab: 'gacha' },
    6: { el: 't-nakama', msg: 'ガチャのたまごは「なかま」のあずかり所にとどくよ。育てたい子は、あとで選べるよ', tab: 'gacha', ok: 7 },
    7: { el: 't-play', msg: 'ゲームで遊ぶとコインがたまるよ。コインでガチャがまわせる!', tab: 'home', ok: 99 }
  };
  function tutNext(n) { S.tut = n; save(); setTimeout(showTut, 300); }
  function hideTut() { $('tut').className = 'hidden'; }
  function showTut() {
    var t = TUT[S.tut], box = $('tut');
    if (!t || !started) { hideTut(); return; }
    var sheetOpen = !sheetClosed();
    var el = null;
    if (sheetOpen) { if (t.sheetEl && sheetKind === 'food') el = $('sheet').querySelector(t.sheetEl); if (!el) { hideTut(); return; } }
    else if (t.tab !== '*' && t.tab !== tab) { hideTut(); return; }
    else el = $(t.el);
    if (!el || $('gres')) { hideTut(); return; }
    var r = el.getBoundingClientRect(); if (!r.width) { hideTut(); return; }
    box.className = '';
    var ring = box.querySelector('.tut-ring'), hand = box.querySelector('.tut-hand'), msg = box.querySelector('.tut-msg');
    ring.style.left = (r.left - 5) + 'px'; ring.style.top = (r.top - 5) + 'px'; ring.style.width = (r.width + 10) + 'px'; ring.style.height = (r.height + 10) + 'px';
    var below = r.top < innerHeight * 0.3;
    hand.style.left = (r.left + r.width / 2 - 18) + 'px';
    hand.style.top = below ? (r.bottom - 6) + 'px' : (r.top - 50) + 'px';
    hand.textContent = below ? '👆' : '👇';
    msg.innerHTML = (sheetOpen ? '好きな物を選んでね' : t.msg) + (t.ok ? '<br><button class="btn small" type="button" data-act="tutOk" style="margin-top:6px">わかった!</button>' : '');
    // メッセージは 主役に かぶらないように 上の ほうへ。お部屋の 右上の ボタンは かくさない
    msg.style.bottom = 'auto'; msg.style.right = tab === 'home' && !sheetOpen ? '62px' : '';
    if (below) msg.style.top = Math.min(innerHeight - 140, r.bottom + 50) + 'px';
    else if (sheetOpen) msg.style.top = Math.max(60, r.top - 150) + 'px';
    else msg.style.top = '128px';
  }

  /* 1回だけの 案内(はじめて〇〇したとき) */
  var HINTS = [
    { id: 'adult', el: 't-nakama', msg: '成体になったね!成体は「なかま」から<b>うら庭</b>に出せるよ。何びきでもOKで、なかまの数に入らない', cond: function () { return S.cnt.adult >= 1; } },
    { id: 'egg3', el: 't-nakama', msg: 'たまごが3つたまったよ。「なかま」で、たまごを<b>ほいくえん</b>にあずけると、お世話しなくても育つよ', cond: function () { return featOn('hoiku') && eggList().length >= 3; } },
    { id: 'hoiku', el: 't-nakama', msg: '変態中になったね!これからは<b>宇宙ほいくえん</b>(3びきまで)も使えるよ。1日1回、ようすを見に行ってね', cond: function () { var p = P(); return featOn('hoiku') && p && p.stage >= 1 && !S.cnt.hoiku; } },
    { id: 'ayashi', el: 'ayV', msg: '<b>あやしまれメーター</b>がたまってきた!騒がしいと黒い服の人が来るよ。寝かせると下がる', cond: function () { return S.ayashi >= 60; } },
    { id: 'hon', el: 'honB', msg: '宇宙語でしゃべっている…!左の<b>📟ほんやく機</b>をタップすると訳せるよ', cond: function () { return S.cnt.pet >= 8 && !S.cnt.hon; } }
  ];
  function hintCheck() {
    if (S.tut < 99 || !sheetClosed() || $('gres') || tab !== 'home') return;
    for (var i = 0; i < HINTS.length; i++) {
      var hn = HINTS[i]; if (S.hints[hn.id] || !hn.cond()) continue;
      var el = $(hn.el); if (!el) continue;
      S.hints[hn.id] = 1; save();
      var box = $('tut'), r = el.getBoundingClientRect(); if (!r.width) return;
      box.className = '';
      var ring = box.querySelector('.tut-ring'), hand = box.querySelector('.tut-hand'), msg = box.querySelector('.tut-msg');
      ring.style.left = (r.left - 5) + 'px'; ring.style.top = (r.top - 5) + 'px'; ring.style.width = (r.width + 10) + 'px'; ring.style.height = (r.height + 10) + 'px';
      var below = r.top < innerHeight * 0.3;
      hand.style.left = (r.left + r.width / 2 - 18) + 'px'; hand.style.top = below ? (r.bottom - 6) + 'px' : (r.top - 50) + 'px'; hand.textContent = below ? '👆' : '👇';
      msg.innerHTML = '💡 ' + hn.msg + '<br><button class="btn small" type="button" data-act="hintOk" style="margin-top:6px">わかった!</button>';
      msg.style.bottom = 'auto'; msg.style.right = '62px'; msg.style.top = below ? Math.min(innerHeight - 160, r.bottom + 50) + 'px' : '128px';
      return;
    }
  }

  /* ---------- タブ ---------- */
  function setTab(t) {
    if (t === tab) return;
    tab = t;
    ['home', 'play', 'gacha', 'zukan', 'nakama'].forEach(function (x) { $('scr-' + x).className = 'scr' + (x === t ? ' on' : ''); });
    var g = $('gres'); if (g) g.parentNode.removeChild(g); gachaBusy = false;
    if (t === 'home') { roomKey = ''; petKey = ''; tick(); }
    if (t === 'zukan') { missionProg('zukan'); }
    renderAll(); afterEvents();
    var sc = $('scr-' + t).querySelector('.scroll'); if (sc) sc.scrollTop = 0;
    if (t === 'gacha' && S.tut === 4) tutNext(5);
    if (t === 'nakama' && S.tut === 6) tutNext(7);
    if (t === 'play' && S.tut === 7) { S.tut = 99; save(); hideTut(); }
    showTut();
  }

  /* ---------- タップの うけつけ(まとめて) ---------- */
  function bind() {
    document.addEventListener('click', function (ev) {
      var tb = ev.target.closest ? ev.target.closest('[data-tab]') : null;
      if (tb) { SND.unlock(); SND.play('tap'); if (!sheetClosed()) { $('sheet').className = 'hidden'; sheetKind = ''; } setTab(tb.getAttribute('data-tab')); tb.blur(); return; }
      var a = ev.target.closest ? ev.target.closest('[data-act]') : null;
      if (!a) return;
      SND.unlock();
      var k = a.getAttribute('data-k'), act = a.getAttribute('data-act');
      if (a.blur) a.blur();
      if (a.disabled) return;
      var r, p;
      switch (act) {
        case 'close': SND.play('tap'); closeSheet(); break;
        case 'petTap': petTap(); break;
        case 'food': SND.play('tap'); foodSheet(k); break;
        case 'eat': var f = FOODS[k][+a.getAttribute('data-i')]; $('sheet').className = 'hidden'; sheetKind = ''; doCare(k === 'gohan' ? 'feed' : 'snack', f); break;
        case 'care': doCare(k); break;
        case 'missions': SND.play('tap'); missionsSheet(); break;
        case 'misClaim': if (claimMission(+a.getAttribute('data-i'))) { SND.play('coin'); toast('<i class="cn"></i>+' + MISSION_COIN + ' もらったよ!'); } missionsSheet(); renderTop(); afterEvents(); roomDots(); break;
        case 'login': SND.play('tap'); loginSheet(k); break;
        case 'loginClaim': var b = claimLogin(); if (b) { SND.play('coin'); toast('📡 補給便 ' + (b.coin ? '<i class="cn"></i>+' + b.coin + ' ' : '') + (b.kakera ? '🧩+' + b.kakera + ' ' : '') + (b.ticket ? '<i class="tk-i"></i>+' + b.ticket : ''), true); } loginSheet(); renderTop(); roomDots(); renderTabs(); afterEvents(); break;
        case 'ach': SND.play('tap'); achSheet(k); break;
        case 'lvinfo': SND.play('tap'); lvSheet(); break;
        case 'photo': var ph = takePhoto(); if (ph) { SND.play('coin'); toast(featOn('ach') ? '📸 パシャ!アルバムに残したよ(🏆→アルバム)' : '📸 パシャ!写真をとっておいたよ(アルバムは飼い主ランク' + FEAT_MAP.ach.lv + 'で見られるよ)'); afterEvents(); } break;
        case 'weekClaim': var wr = claimWeek(+a.getAttribute('data-i')); if (wr) { SND.play('coin'); toast('🗓️ <i class="cn"></i>+' + wr.coin + ' 🧩+' + wr.kakera + (wr.ticket ? ' <i class="tk-i"></i>+1 全部達成!' : ''), true); } missionsSheet(); renderTop(); afterEvents(); roomDots(); break;
        case 'setBg': if (setBg(k)) { SND.play('happy'); roomKey = ''; shopSheet('bg'); renderRoom(); renderPet(); } else { SND.play('bad'); toast('まだ開いていないよ'); } break;
        case 'lab': SND.play('tap'); if (k) { labA = +k; labB = 0; } labSheet(); break;
        case 'labPick': var u = +k; if (labA === u) labA = 0; else if (labB === u) labB = 0; else if (!labA) labA = u; else labB = u; SND.play('tap'); labSheet(); break;
        case 'fuseGo': var pa = petByUid(labA), pb = petByUid(labB), fr = fuse(labA, labB); if (!fr.ok) { SND.play('bad'); toast(fr.msg); labSheet(); break; } labA = labB = 0; fuseResult(fr, pa, pb); renderTop(); afterEvents(); break;
        case 'bsel': var bu = +k; if (bulkSel[bu]) delete bulkSel[bu]; else bulkSel[bu] = 1; SND.play('tap'); bulkSheet(); break;
        case 'bselAll': bulkSel = {}; if (k === '1') eggList().forEach(function (q) { bulkSel[q.uid] = 1; }); SND.play('tap'); bulkSheet(); break;
        case 'setTitle': for (var i = 0; i < ACHS.length; i++) if (ACHS[i].id === k) S.title = ACHS[i].title; save(); SND.play('get'); achSheet(); renderTop(); break;
        case 'shop': SND.play('tap'); shopSheet(k || 'wall'); break;
        case 'buy': r = buyRoom(k); if (!r.ok) { SND.play('bad'); toast(r.msg || '買えないよ'); } else { SND.play(r.bought ? 'coin' : 'tap'); if (r.bought) toast('買ったよ!飼育部屋に置いたよ'); }
          roomKey = ''; shopSheet(k.indexOf('w_') === 0 ? 'wall' : 'item'); renderTop(); renderRoom(); renderPet(); afterEvents(); break;
        case 'settings': SND.play('tap'); settingsSheet(); break;
        case 'sound': S.set.sound = !S.set.sound; SND.setOn(S.set.sound); save(); SND.play('tap'); settingsSheet(); break;
        case 'help': helpSheet(); break;
        case 'exp': openSheet('<h3>📤 データを書き出す</h3><p class="note">この文字を全部コピーして、別のスマホの「読みこむ」に貼りつけてね。</p><textarea class="ta" id="expTa" readonly>' + exportText() + '</textarea><button class="btn wide sub" type="button" data-act="copy" style="margin-top:8px">コピーする</button>', 'exp'); break;
        case 'copy': var ta = $('expTa'); ta.focus(); ta.select(); try { ta.setSelectionRange(0, 999999); } catch (e) {}
          var ok = false; try { ok = document.execCommand('copy'); } catch (e) {}
          if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(ta.value).then(function () { toast('コピーしたよ'); }, function () { if (!ok) toast('長おしして、コピーしてね'); });
          else toast(ok ? 'コピーしたよ' : '長おしして、コピーしてね'); break;
        case 'imp': openSheet('<h3>📥 データを読みこむ</h3><p class="note">書き出した文字を貼りつけて「読みこむ」を押してね。今のデータは消えるよ。</p><textarea class="ta" id="impTa" placeholder="ここに貼りつけ"></textarea><button class="btn wide" type="button" data-act="impGo" style="margin-top:8px">読みこむ</button>', 'imp'); break;
        case 'impGo': try { importText($('impTa').value); closeSheet(); roomKey = ''; petKey = ''; renderAll(); toast('読みこんだよ!'); SND.play('happy'); } catch (e) { toast('文字がちがうみたい。もういちどコピーしてね'); SND.play('bad'); } break;
        case 'reset': confirmSheet('本当に、はじめからやり直す?<br><small class="note">図鑑もなかまも、全部消えます</small>', 'やり直す', 'reset2'); break;
        case 'reset2': confirmSheet('最後の確認。本当に消してもいい?', '消す', 'reset3'); break;
        case 'reset3': try { localStorage.removeItem(SAVE_KEY); } catch (e) {} S = newState(); fspLoad(S.fsp); started = false; roomKey = ''; petKey = ''; sheetQ = []; $('sheet').className = 'hidden'; setTab('home'); renderAll(); startFlow(); break;
        case 'profile': SND.play('tap'); profileSheet(); break;
        case 'starter': var sid = +k; discover(sid); var np = addEggToStore(sid); setActive(np.uid); S.tut = 1; newDayCheck(); save(); $('sheet').querySelector('.sx').style.display = ''; $('sheet').className = 'hidden'; SND.play('happy'); renderAll();
          if (S.login.pending) setTimeout(function () { claimLogin(); renderTop(); roomDots(); toast('📡 母星から はじめての補給便 <i class="cn"></i>+' + LOGIN_BONUS[0].coin, true); afterEvents(); }, 600); break;
        case 'game': SND.play('tap'); Games.start(k); break;
        case 'pull': pull(false); break;
        case 'pullT': pull(true); break;
        case 'pullGo': eggFullOk = true; $('sheet').className = 'hidden'; pull(false, true); break;
        case 'pullTGo': eggFullOk = true; $('sheet').className = 'hidden'; pull(true, true); break;
        case 'gclose': SND.play('tap'); gclose(); break;
        case 'limited': r = claimLimited(); if (!r.ok) { toast(r.msg || 'もうもらったよ'); SND.play('bad'); } else { SND.play('rare'); openSheet('<h3>🎐 季節の隕石</h3><div class="big"><img src="' + eggURL(r.sp, 0) + '" style="width:140px"></div><p style="text-align:center;font-weight:800">「' + esc(r.sp.name) + '」のたまごをもらったよ!<br><small class="note">「なかま」のあずかり所にとどいたよ</small></p><button class="btn wide" type="button" data-act="close">OK</button>', 'lim'); renderAll(); afterEvents(); } break;
        case 'zk': zf.kei = k; renderZukan(); break;
        case 'zr': zf.r = +k; renderZukan(); break;
        case 'zd': SND.play('tap'); zukanDetail(+k); break;
        case 'exch': var x = exchange(+k, a.getAttribute('data-x')); if (!x.ok) { toast(x.msg); SND.play('bad'); } else { SND.play('hatch'); toast(x.zukanOnly ? '交換したよ!図鑑にのったよ(あずかり所がいっぱいなので、たまごはなし)' : (x.isNew ? '交換したよ!' : '') + 'たまごが「なかま」のあずかり所にとどいたよ'); closeSheet(); afterEvents(); } break;
        case 'bulkAsk': SND.play('tap'); bulkSel = null; bulkSheet(); break;
        case 'bulkGo': var bb = eggBackSel(Object.keys(bulkSel || {}).map(Number)); bulkSel = null; SND.play('coin'); toast('🧩 たまご' + bb.n + 'こ → 宇宙のかけら+' + bb.k); closeSheet(); break;
        case 'nd': SND.play('tap'); nakamaDetail(+k); break;
        case 'raise': r = setActive(+k); if (!r.ok) { toast(r.msg || 'できないよ'); SND.play('bad'); break; }
          SND.play('happy'); $('sheet').className = 'hidden'; sheetKind = ''; toast('お部屋で育てるよ!'); setTab('home'); roomKey = ''; petKey = ''; renderAll(); break;
        case 'hoikuIn': r = toHoiku(+k); if (!r.ok) { toast(r.msg || 'できないよ'); SND.play('bad'); } else { SND.play('happy'); toast('ほいくえんにあずけたよ'); closeSheet(); afterEvents(); } break;
        case 'hoikuOut': fromHoiku(+k); SND.play('tap'); closeSheet(); break;
        case 'eggHoiku': r = eggToHoiku(+k); if (!r.ok) { toast(r.msg || 'できないよ'); SND.play('bad'); } else { SND.play('hatch'); toast('🏫 かえして、ほいくえんにあずけたよ'); closeSheet(); afterEvents(); } break;
        case 'niwaIn': r = toNiwa(+k); if (!r.ok) { toast(r.msg || 'できないよ'); SND.play('bad'); } else { SND.play('happy'); toast('🌳 うら庭に出したよ。ときどき遊びに来るよ'); closeSheet(); roomKey = ''; petKey = ''; afterEvents(); } break;
        case 'visit': var vr = hoikuVisit(+k, a.getAttribute('data-x')); if (vr) { SND.play('happy'); toast('👀 ' + vr.msg + '(なかよし+2)'); nakamaDetail(+k); renderNakama(); renderTabs(); afterEvents(); } break;
        case 'visitor': var vv = niwaPat(visitorUid); SND.play(vv && vv.ok ? 'pop' : 'tap'); var vq = petByUid(visitorUid);
          if (vq) { say(vv && vv.ok ? '🌳 うら庭の' + nm(vq) + 'が遊びに来た!なかよし+1・コイン+3' : '🌳 ' + nm(vq) + '「ヌメ〜」(今日はたくさん遊んだ)'); var ve = document.querySelector('#room .visitor'); if (ve) anim(ve, 'hop'); } renderTop(); break;
        case 'hon': honyaku(); break;
        case 'ayashiHelp': SND.play('tap'); say('👀 あやしまれ ' + Math.round(S.ayashi) + '/100。騒がしいとたまって、黒い服の人が来る。時間がたつと下がるよ', 3800); break;
        case 'mib': if (sheetKind === 'mib') mibDone(k); break;
        case 'evt': var er = evtChoose(k, a.getAttribute('data-x')), ep2 = P(); if (!er) { closeSheet(); break; } SND.play(er.ay > 5 ? 'onara' : 'happy');
          openSheet('<div class="evt"><img src="' + (ep2 ? fuwaURL(spById(ep2.sid), artOf(ep2, { expr: 'happy' })) : '') + '" alt=""><p>' + esc(er.text).replace(/\{name\}/g, ep2 ? esc(nm(ep2)) : '') + '</p></div><p class="note" style="text-align:center">' +
            (er.ay > 0 ? '👀 あやしまれ+' + er.ay : er.ay < 0 ? '👀 あやしまれ' + er.ay : '') + (er.coin ? ' <i class="cn"></i>' + (er.coin > 0 ? '+' : '') + er.coin : '') + '</p><button class="btn wide" type="button" data-act="close">おもしろい</button>', 'evtr');
          renderTop(); break;
        case 'hintOk': hideTut(); SND.play('tap'); setTimeout(hintCheck, 600); break;
        case 'eggBackAsk': p = petByUid(+k); confirmSheet('このたまごを、宇宙のかけらにもどす?<br><small class="note">🧩+' + KAKERA_BACK[spById(p.sid).r - 1] + '。図鑑の記録はそのままだよ</small>', 'もどす', 'eggBack', k); break;
        case 'eggBack': var kk = eggBack(+k); if (kk) { SND.play('coin'); toast('🧩 宇宙のかけら+' + kk); } closeSheet(); break;
        case 'tabiAsk': tabiUid = +k; confirmSheet('「' + esc(nm(petByUid(tabiUid))) + '」を母星へ帰す?<br><small class="note">なかまからはいなくなるけど、図鑑とスタンプに残るよ</small>', '帰す', 'tabiGo'); break;
        case 'tabiGo': var pT = petByUid(tabiUid); if (!pT) break; var art = artOf(pT, { expr: 'happy' }), sidT = pT.sid, rr = tabidachi(tabiUid);
          if (rr) { closeSheetQuiet(); ufoFx(fuwaURL(spById(sidT), art), function () { SND.play('rare'); openSheet('<h3>🛸 母星へ帰っていった!</h3><div class="big"><img src="' + fuwaURL(spById(sidT), art) + '"></div><p style="text-align:center;font-weight:800">📟「チキュウジン アリガトウ。クツシタ ワスレナイ」<br>🏅 記念スタンプと <i class="cn"></i>+300 🧩+30 <i class="tk-i"></i>+1 をもらったよ</p><button class="btn wide" type="button" data-act="close">ありがとう</button>', 'tabi'); roomKey = ''; petKey = ''; renderAll(); afterEvents(); }); }
          break;
        case 'nickAsk': openSheet('<h3>✏️ 名前をつける</h3><p class="note">8文字まで。からっぽにすると、元の名前にもどるよ。</p><input id="nickIn" class="ta" style="height:52px;font-size:20px;font-family:inherit" maxlength="8" value="' + esc(petByUid(+k).nick || '') + '" placeholder="' + esc(spById(petByUid(+k).sid).name) + '"><button class="btn wide" type="button" data-act="nickGo" data-k="' + k + '" style="margin-top:10px">決める</button>', 'nick'); break;
        case 'nickGo': var pn = petByUid(+k); if (pn) { pn.nick = String($('nickIn').value || '').replace(/[<>&"]/g, '').trim().slice(0, 8); save(); SND.play('happy'); toast(pn.nick ? '「' + esc(pn.nick) + '」になったよ!' : '元の名前にもどしたよ'); nakamaDetail(+k); renderNakama(); } break;
        case 'tutOk': var nx = TUT[S.tut] && TUT[S.tut].ok; S.tut = nx || 99; save(); hideTut(); SND.play('happy'); if (S.tut !== 99) setTimeout(showTut, 300); else setTimeout(hintCheck, 800); break;
      }
    });
  }

  return { init: init, onGateClose: onGateClose, renderAll: renderAll, toast: toast, afterEvents: afterEvents, growCheck: growCheck, say: say, getTab: function () { return tab; } };
})();
window.UI = UI;
addEventListener('load', function () { UI.init(); });
