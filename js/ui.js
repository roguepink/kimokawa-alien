/* ui.js — 画面(おうち・ガチャ・図鑑・なかま・まど・あんない) */
'use strict';

var UI = (function () {
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function stars(r) { var s = ''; for (var i = 0; i < r; i++) s += '★'; return '<span class="stars">' + s + '</span>'; }
  var tab = 'home', petKey = '', roomKey = '', exprTemp = null, exprUntil = 0, bubbleTimer = 0, lastSay = 0, sheetKind = '';
  var zf = { kei: 'all', r: 0 }, started = false, gachaBusy = false, sheetQ = [], awayInfo = null, eggFullOk = false;
  var STARTERS = [1, 31, 76];

  /* ---------- はじまり ---------- */
  function init() {
    var had = load();
    S.set.sound = S.set.sound !== false; SND.setOn(S.set.sound);
    var away = (Date.now() - S.last) / 3600000, p0 = P(), snap = null;
    if (p0 && p0.stage >= 0) snap = { poop: p0.poop, sick: p0.sick, sleep: p0.sleep, stage: p0.stage };
    tick(); newDayCheck(); checkAch();
    if (had && away > 2) {
      var p = P(), grow = EVQ.filter(function (e) { return e.t === 'hoiku'; });
      awayInfo = { h: away, snap: snap, grow: grow };
      EVQ.length = 0;
      if (!snap && !grow.length) awayInfo = null;
    } else EVQ.length = 0;
    bind();
    renderAll();
    setInterval(loop5, 5000);
    document.addEventListener('visibilitychange', function () { if (document.hidden) save(); else { tick(); newDayCheck(); renderAll(); afterEvents(); } });
    addEventListener('pagehide', save);
    addEventListener('resize', function () { showTut(); });
    if (!document.getElementById('igGate')) startFlow();
  }
  function onGateClose() { SND.unlock(); startFlow(); }
  function startFlow() {
    if (started) return; started = true;
    if (!S.pets.length && !ownedCount()) { starterSheet(); return; }
    if (awayInfo) sheetQ.push(awaySheet);
    if (S.login.pending) sheetQ.push(loginSheet);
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
    renderTabs(); afterEvents(); growCheck();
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
    $('coin').textContent = S.coins; $('kak').textContent = S.kakera; $('tk').textContent = S.tickets;
    $('tkW').style.display = S.tickets > 0 ? '' : 'none';
    $('lvNum').textContent = S.level; $('xpBar').style.width = Math.min(100, S.xp / xpNeed(S.level) * 100) + '%';
    $('ttl').textContent = S.title || 'しょうごう なし';
  }
  function nakamaTodo() {
    if (S.pets.some(function (p) { return canTabidachi(p); })) return '!';
    if (!P() && S.pets.length) return '!';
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
    var sp = spById(p.sid), o = { stage: p.stage, shiny: p.shiny, pers: p.pers, form: p.form };
    for (var k in extra) o[k] = extra[k];
    return o;
  }

  /* ---------- おうち ---------- */
  function barCol(v) { return v < 25 ? 'linear-gradient(90deg,#ff7b8a,#ff5f7a)' : v < 55 ? 'linear-gradient(90deg,#ffd36b,#ffb347)' : 'linear-gradient(90deg,#8fe3a8,#4fcf8a)'; }
  function renderStatus() {
    var p = P(), h = '';
    if (!p) { $('status').innerHTML = '<div class="namerow"><div class="pname">お部屋にだれもいないよ</div><button class="btn small" type="button" data-tab="nakama">なかまへ</button></div><div class="note">「なかま」の画面で、育てる子やたまごをえらんでね</div>'; return; }
    var sp = spById(p.sid);
    if (p.stage < 0) {
      $('status').innerHTML = '<div class="namerow"><div class="pname">たまご<small>' + keiById(sp.kei).name + 'のたまご</small></div><div class="naka">' + stars(sp.r) + '</div></div><div class="note">トントンとタップすると生まれるよ(あと' + Math.max(1, Math.ceil(5 - p.eggTap)) + '回)</div>';
      return;
    }
    var hearts = Math.round(p.naka / 20), hs = '';
    for (var i = 0; i < 5; i++) hs += i < hearts ? '♥' : '♡';
    h += '<div class="namerow"><div class="pname">' + esc(nm(p)) + '<small>' + STAGE_NAME[p.stage] + (p.pers ? '・' + PERS[p.pers].name : '') + (p.shiny ? '・きらきら' : '') + '</small></div><div class="naka" title="なかよし">なかよし ' + hs + '</div></div>';
    h += '<div class="bars">';
    [['hunger', '🍙おなか'], ['happy', '💗ごきげん'], ['energy', '⚡げんき'], ['clean', '✨きれい']].forEach(function (b) {
      var v = Math.round(p[b[0]]);
      h += '<div class="bar' + (v < 25 ? ' low' : '') + '">' + b[1] + '<div class="b"><i style="width:' + v + '%;background:' + barCol(v) + '"></i></div></div>';
    });
    $('status').innerHTML = h + '</div>';
  }
  function skyName(hr) { if (hr >= 5 && hr < 9) return 'morning'; if (hr >= 9 && hr < 16) return 'day'; if (hr >= 16 && hr < 19) return 'evening'; return 'night'; }
  function renderRoom() {
    var now = new Date(), hr = now.getHours(), mon = now.getMonth() + 1, sea = SEASONS[mon], p = P();
    var sky = skyName(hr), dark = p && p.sleep && !p.lights ? 'off' : (sky === 'night' ? 'night' : '');
    var key = S.room.wall + '|' + JSON.stringify(S.room.items) + '|' + sky + '|' + mon + '|' + dark + '|' + now.getDate();
    if (key === roomKey && $('pet')) return;
    roomKey = key;
    var h = '<div class="wall ' + S.room.wall + '"></div>';
    if (mon === 12) h += '<div class="garland">⭐ 🔔 ⭐ 🔔 ⭐ 🔔 ⭐ 🔔 ⭐ 🔔 ⭐</div>';
    else if (sea.wall) h += '<div class="garland">' + new Array(7).join(sea.wall + '　') + '</div>';
    h += '<div class="win"><img src="' + svgURL(windowSVG(sky)) + '" alt="">' + (sea.fall === 'snow' ? '<div class="fall" id="winSnow"></div>' : '') + (sea.fall === 'rain' ? '<div class="fall" id="winRain"></div>' : '') + '</div>';
    var wi = itemById(S.room.items.wall); if (wi) h += '<div class="wallitem' + (wi.id === 'i_garland' ? ' wide' : '') + '"><img src="' + svgURL(itemSVG(wi.id)) + '" alt=""></div>';
    h += '<div class="shelf"><div class="on">' + (sea.table ? '<span class="st">' + (sea.table === 'kagami' ? kagamiSvg() : sea.table) + '</span>' : '<span class="st">🌱</span>') + '<img class="cal" src="' + svgURL(calendarSVG(now)) + '" alt=""></div><img src="' + svgURL(shelfSVG()) + '" alt=""></div>';
    h += '<div class="floor"></div>';
    if (sea.floor) h += '<div class="season" title="' + sea.name + '">' + sea.floor + '</div>';
    var rug = itemById(S.room.items.rug); if (rug) h += '<div class="rug" style="background:' + rug.rug + (rug.star ? ' radial-gradient(circle,#fff 3px,transparent 4px) 0 0/22px 14px' : '') + '"></div>';
    var li = itemById(S.room.items.left); if (li) h += '<div class="fitem l"><img src="' + svgURL(itemSVG(li.id)) + '" alt=""></div>';
    var ri = itemById(S.room.items.right); if (ri) h += '<div class="fitem r"><img src="' + svgURL(itemSVG(ri.id)) + '" alt=""></div>';
    if (sea.fall && sea.fall !== 'rain') h += '<div class="fall" id="roomFall"></div>';
    h += '<div id="poops"></div><div class="pet" id="pet" data-act="petTap"></div><div class="dark ' + dark + '"></div>';
    h += '<div class="roombtns"><button type="button" data-act="missions" id="b-mis" aria-label="ミッション">📋</button><button type="button" data-act="login" id="b-login" aria-label="毎日のプレゼント">🎁</button><button type="button" data-act="ach" aria-label="実績">🏆</button><button type="button" data-act="shop" id="b-shop" aria-label="もようがえ">🛋️</button></div>';
    $('room').innerHTML = h;
    petKey = '';
    makeFall($('roomFall'), sea.fall, 12); makeFall($('winSnow'), 'snow', 7); makeFall($('winRain'), 'rain', 9);
    roomDots();
  }
  function roomDots() { var m = $('b-mis'), l = $('b-login'); if (m) setDot(m, missionBadge() ? '!' : ''); if (l) setDot(l, S.login.pending ? '!' : ''); }
  function kagamiSvg() { return '<svg width="34" height="31" viewBox="0 0 40 36"><rect x="6" y="28" width="28" height="7" rx="2" fill="#e8504a"/><ellipse cx="20" cy="24" rx="15" ry="7" fill="#fffdf6" stroke="#d9cfc0" stroke-width="1.5"/><ellipse cx="20" cy="16" rx="11" ry="6" fill="#fffdf6" stroke="#d9cfc0" stroke-width="1.5"/><circle cx="20" cy="8" r="5" fill="#ffa51f"/><path d="M20 3l3-2" stroke="#4a9a3a" stroke-width="2"/></svg>'; }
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
    var key = p.uid + '|' + p.stage + '|' + expr + '|' + (p.shiny ? 1 : 0) + '|' + p.pers + '|' + p.form + '|' + crack;
    if (key !== petKey) {
      petKey = key;
      var svg = p.stage < 0 ? '<div class="egg" id="eggEl">' + eggSVG(sp, crack) + '</div>' : fuwaSVG(sp, artOf(p, { expr: expr, anim: true }));
      el.innerHTML = '<div class="pa"><div class="pb" id="petB">' + svg + '</div></div>' + (p.sleep ? '<div class="zzz">Z<small>z</small></div>' : '');
    }
    el.className = 'pet' + (p.sleep ? ' sleep' : '') + (p.sick && !p.sleep ? ' sick' : '') + (p.stage === 0 ? ' baby' : '');
    var ph = '', pos = [16, 72, 28, 60];
    for (var i = 0; i < (p.stage >= 0 ? p.poop : 0); i++) ph += '<span class="poop" style="left:' + pos[i] + '%">💩</span>';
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
    lb.innerHTML = (alive && p.sleep ? (p.lights ? '<span>🌙</span>電気を消す' : '<span>🌞</span>おこす') : '<span>💡</span>ねかす') + (hasNeed ? '<i class="need">!</i>' : '');
  }
  function say(msg, ms) {
    var r = $('room'); if (!r || tab !== 'home') return;
    var old = r.querySelector('.bubble'); if (old) old.parentNode.removeChild(old);
    var b = document.createElement('div'); b.className = 'bubble'; b.textContent = msg; r.appendChild(b);
    clearTimeout(bubbleTimer); bubbleTimer = setTimeout(function () { if (b.parentNode) b.parentNode.removeChild(b); }, ms || 2600);
    lastSay = Date.now();
  }
  function stateLine(p) {
    if (p.sleep) return pick(['すやすや…💤', 'むにゃむにゃ…']);
    if (p.sick) return pick(['なんだか、ふらふら…', 'くすり、ほしいな…']);
    if (p.hunger < 25) return pick(['おなかすいた〜', 'ごはん、まだかな…', 'ぐう〜']);
    if (p.poop > 0) return pick(['うんち、出ちゃった…', 'おそうじしてほしいな']);
    if (p.energy < 22) return pick(['ねむい…', 'ふぁ〜あ']);
    if (p.happy < 25) return pick(['さみしかったよ…', '遊んでほしいな']);
    if (p.clean < 25) return 'おふろに入りたい';
    return '';
  }
  function idleTalk() {
    var p = P(); if (!p || p.stage < 0 || Date.now() - lastSay < 14000 || !sheetClosed()) return;
    if (Math.random() < 0.45) return;
    var hr = new Date().getHours(), line = stateLine(p), L;
    if (line) L = [line];
    else if (isNight()) L = ['もう夜だね', '星がきれい', 'そろそろ眠くなってきた'];
    else {
      L = ['今日もいい日!', 'なにして遊ぶ?', 'ふわふわ〜', 'だいすき!', 'るんるん♪', 'ぷにぷに', 'ねえねえ', 'えへへ'];
      if (hr < 10) L.push('おはよう!'); if (new Date().getMonth() === 11) L.push('サンタさん、来るかな?', '雪だね!'); if (new Date().getMonth() === 0) L.push('あけましておめでとう!');
      if (p.pers === 'kuishinbo') L.push('おやつの時間?'); if (p.pers === 'genki') L.push('ボールで遊ぼ!'); if (p.pers === 'amaenbo') L.push('なでなでして〜'); if (p.pers === 'nonbiri') L.push('のんびりしよ〜'); if (p.pers === 'kireizuki') L.push('ぴかぴかが好き');
    }
    say(pick(L));
    var b = $('petB'); if (b && !p.sleep) anim(b, 'hop');
    var pe = $('pet'); if (pe && !p.sleep && !p.sick && Math.random() < 0.6) pe.style.left = (38 + Math.random() * 24).toFixed(0) + '%';
  }
  function anim(el, cls) { if (!el) return; el.classList.remove('hop', 'eat', 'wiggle', 'grow'); void el.offsetWidth; el.classList.add(cls); setTimeout(function () { el.classList.remove(cls); }, 1500); }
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
    if (kind === 'heart') { put('💗', cx - 30, cy, '', 0); put('💕', cx + 26, cy - 10, '', 150); }
    else if (kind === 'ball') put('⚽', cx, cy + pr.height * 0.35, 'bounce');
    else if (kind === 'bath') { for (var i = 0; i < 7; i++) put(i % 2 ? '💧' : '✨', cx - 60 + Math.random() * 120, cy + Math.random() * 60, '', i * 110); }
    else if (kind === 'sweep') put('🧹', cx, cy + pr.height * 0.45, 'broom');
    else if (kind === 'grow') { for (var j = 0; j < 10; j++) put(j % 3 ? '✨' : '⭐', cx - 90 + Math.random() * 180, cy - 30 + Math.random() * 110, '', j * 70); }
    else put(kind, cx - 10, cy + pr.height * 0.15, 'drop');
  }

  /* ---------- お世話の ボタン ---------- */
  function doCare(k, food) {
    var r = act(k, food), b = $('petB');
    if (r.msg) say(r.msg);
    if (!r.ok) { SND.play('bad'); anim(b, 'wiggle'); return; }
    SND.play(r.snd || 'tap'); fx(r.fx);
    if (k !== 'lights' && k !== 'med' && !(k === 'pet' && P().sleep)) { exprTemp = 'happy'; exprUntil = Date.now() + 2200; setTimeout(function () { renderPet(); }, 2300); }
    renderAll();
    b = $('petB'); anim(b, k === 'feed' || k === 'snack' ? 'eat' : 'hop');
    if (k === 'feed' && (S.tut === 2 || S.tut === 1.5)) tutNext(3);
    if (k === 'pet' && S.tut === 3) tutNext(4);
    afterEvents(); setTimeout(growCheck, 900);
  }
  function hatched() {
    if (S.tut === 1) S.tut = 1.5;
    hideTut(); SND.play('hatch'); renderAll(); anim($('petB'), 'grow'); fx('grow');
    setTimeout(function () { say('はじめまして!よろしくね!', 2400); }, 600);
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
    renderAll(); anim($('petB'), 'grow'); fx('grow'); SND.play('rare');
    var h = '<div class="growfx"><div class="glow r4" style="opacity:.55"></div><h3 style="position:relative">' + (g.to === 1 ? '🌱 こどもになったよ!' : '🌟 おとなになったよ!') + '</h3>' +
      '<div class="growrow"><div class="gb"><img src="' + fuwaURL(sp, { stage: g.to - 1 }) + '"><span>まえ</span></div><div class="ga">▶</div><div class="gn"><img class="pop3" src="' + fuwaURL(sp, artOf(p, { expr: 'happy' })) + '"><span>いま</span></div></div></div>';
    if (g.to === 2) {
      h += '<div class="card" style="text-align:center"><b style="font-size:18px;color:#e0458b">' + FORMS[g.form].emo + ' ' + FORMS[g.form].name + '</b><p class="note" style="margin:4px 0">' + PERS[g.pers].desc + '「' + PERS[g.pers].name + '」に育ったよ。</p>';
      if (g.shiny) h += '<p style="font-size:16px;font-weight:900;color:#d99a00;margin:6px 0">✨ きらきら色になった! ✨</p>';
      h += '<p class="note" style="margin:0">育て方を変えると、ちがうすがたになるよ。図鑑で集めてみてね。</p></div>';
      h += '<p class="note">なかよしを100にすると「たびだち」ができるよ。</p>';
    } else h += '<p class="note" style="text-align:center">体の形が変わって、しっぽやもようが出てきたね。<br>おとなまで、あと少し!</p>';
    openSheet(h + '<button class="btn wide" type="button" data-act="close">やったね!</button>', 'grow');
  }

  /* ---------- まど(シート) ---------- */
  function openSheet(html, kind) { $('sheetBody').innerHTML = html; $('sheet').className = ''; sheetKind = kind || ''; $('sheet').querySelector('.sbox').scrollTop = 0; hideTut(); }
  function closeSheet() { $('sheet').className = 'hidden'; sheetKind = ''; renderAll(); afterEvents(); setTimeout(nextSheet, 250); }
  function starterSheet() {
    var h = '<h3>ようこそ!</h3><p class="note" style="margin-top:-6px">ふわもちのたまごを1つえらんでね。<br>どれをえらんでも、あとでぜんぶの子に会えるよ。</p>' + (CAN_SAVE ? '' : '<p class="note" style="color:#e0458b">※ このブラウザでは記録がのこりません(とじると、はじめからになります)。</p>') + '<div class="foods">';
    STARTERS.forEach(function (id) { var sp = spById(id); h += '<button class="food" type="button" data-act="starter" data-k="' + id + '"><img src="' + eggURL(sp, 0) + '" style="width:100%">' + keiById(sp.kei).name + 'のたまご</button>'; });
    openSheet(h + '</div>', 'starter');
    $('sheet').querySelector('.sx').style.display = 'none';
  }
  function awaySheet() {
    var a = awayInfo; awayInfo = null; if (!a) return;
    var p = P(), lines = [], hrs = Math.floor(a.h);
    if (p && p.stage >= 0 && a.snap) {
      var newPoop = Math.max(0, p.poop - a.snap.poop);
      if (newPoop > 0) lines.push('💩 うんちが' + newPoop + 'こ出ていたよ');
      if (p.sick && !a.snap.sick) lines.push('🤒 ぐあいが悪くなっちゃった。くすりをあげてね');
      else if (p.sick) lines.push('🤒 まだぐあいが悪いみたい');
      if (p.hunger < 25) lines.push('🍙 おなかがぺこぺこ');
      if (p.happy < 25) lines.push('💗 さみしかったみたい。なでてあげよう');
      if (p.clean < 25) lines.push('✨ 体がよごれているよ');
      if (p.sleep) lines.push('💤 いまは、ぐっすり寝ているよ');
      if (!lines.length) lines.push('😊 いい子でまっていたよ');
    }
    a.grow.forEach(function (e) { var q = petByUid(e.uid); if (q) lines.push('🏫 ほいくえんの' + esc(nm(q)) + 'が' + STAGE_NAME[e.to] + 'になったよ'); });
    var face = p && p.stage >= 0 ? fuwaURL(spById(p.sid), artOf(p, { expr: curExpr(p) })) : '';
    var talk = p && p.stage >= 0 ? (stateLine(p) || 'おかえり!まってたよ!') : 'おかえりなさい!';
    var h = '<h3>🏠 おかえりなさい</h3><p class="note" style="margin-top:-6px">るすのあいだ:' + (hrs >= 24 ? Math.floor(hrs / 24) + '日と' + (hrs % 24) + '時間' : hrs + '時間') + '</p>';
    if (face) h += '<div class="big"><img src="' + face + '" style="width:140px"></div><p style="text-align:center;font-weight:900;color:#6b2f7d;margin:0 0 8px">「' + talk + '」</p>';
    h += '<div class="card" style="line-height:1.9">' + lines.join('<br>') + '</div>';
    openSheet(h + '<button class="btn wide" type="button" data-act="close">お世話する</button>', 'away');
  }
  function foodSheet(kind) {
    var p = P(); if (!p || p.stage < 0) { doCare('feed'); return; }
    if (p.sleep) { say('すやすや寝ているよ…💤'); return; }
    var h = '<h3>' + (kind === 'gohan' ? '🍙 ごはん' : '🍰 おやつ') + '</h3><div class="foods">';
    FOODS[kind].forEach(function (f, i) {
      h += '<button class="food" type="button" data-act="eat" data-k="' + kind + '" data-i="' + i + '"' + (S.coins < f.cost ? ' style="opacity:.45"' : '') + '><span>' + f.emo + '</span>' + f.name + '<em>' + (f.cost ? '<i class="cn"></i>' + f.cost : 'ただ') + '</em></button>';
    });
    h += '</div><p class="note">' + (kind === 'gohan' ? 'おなかがふえるよ。とくべつなごはんは、なかよしもふえる。' : 'ごきげんがふえるよ。おやつが多いと「くいしんぼ」に育つかも?') + '</p>';
    openSheet(h, 'food');
    if (S.tut === 2) setTimeout(showTut, 350);
  }
  function missionsSheet() {
    newDayCheck();
    var h = '<h3>📋 今日のミッション</h3>';
    S.mis.list.forEach(function (m, i) {
      h += '<div class="row' + (m.got ? ' done' : '') + '"><div class="ri">' + (m.got ? '✅' : m.done ? '🎉' : '📝') + '</div><div class="rt">' + m.text + '<small>' + m.prog + ' / ' + m.goal + ' ・ ほうしゅう <i class="cn"></i>' + MISSION_COIN + '</small><div class="pbar" style="margin-top:4px"><i style="width:' + (m.prog / m.goal * 100) + '%"></i></div></div>' +
        (m.done && !m.got ? '<button class="btn small" type="button" data-act="misClaim" data-i="' + i + '">受けとる</button>' : '') + '</div>';
    });
    h += '<div class="card" style="text-align:center"><b>ぜんぶクリアでボーナス</b><br><i class="cn"></i>' + MISSION_ALL_COIN + ' と 🧩' + MISSION_ALL_KAKERA + (S.mis.all ? '<br><b style="color:#e0458b">もらったよ!</b>' : '') + '</div><p class="note">ミッションは毎日かわるよ。</p>';
    openSheet(h, 'mis');
  }
  function loginSheet() {
    var h = '<h3>🎁 毎日のプレゼント</h3><p class="note" style="margin-top:-6px">7日でひとまわり。7日目はガチャけん!</p><div class="lgrid">';
    LOGIN_BONUS.forEach(function (b, i) {
      var d = i + 1, cls = d < S.login.day || (d === S.login.day && !S.login.pending) ? 'got' : (d === S.login.day ? 'today' : '');
      h += '<div class="lday ' + cls + '">' + d + '日目<b>' + (b.ticket ? '🎫' : b.kakera ? '🧩' : '<i class="cn"></i>') + '</b>' + (b.coin || b.kakera) + '</div>';
    });
    h += '</div>' + (S.login.pending ? '<button class="btn wide" type="button" data-act="loginClaim">受けとる</button>' : '<p class="note" style="text-align:center">今日の分はもらったよ。また明日ね!</p>') + '<p class="note">遊びに来た日:' + S.login.total + '日</p>';
    openSheet(h, 'login');
  }
  function achSheet() {
    var n = 0; ACHS.forEach(function (a) { if (S.ach[a.id]) n++; });
    var h = '<h3>🏆 実績 ' + n + ' / ' + ACHS.length + '</h3><p class="note" style="margin-top:-6px">とった実績は「しょうごう」にできるよ。</p>';
    ACHS.forEach(function (a) {
      var got = !!S.ach[a.id];
      h += '<div class="row"><div class="ri">' + (got ? '🏆' : '🔒') + '</div><div class="rt">' + a.name + '<small>' + a.desc + ' ・ <i class="cn"></i>' + a.coin + (a.kakera ? ' 🧩' + a.kakera : '') + '<br>しょうごう「' + a.title + '」</small></div>' +
        (got ? (S.title === a.title ? '<span class="chip on">つけてる</span>' : '<button class="btn small sub" type="button" data-act="setTitle" data-k="' + a.id + '">つける</button>') : '') + '</div>';
    });
    openSheet(h, 'ach');
  }
  function shopSheet(which) {
    which = which || 'wall';
    var h = '<h3>🛋️ もようがえ</h3><div class="chips"><button class="chip' + (which === 'wall' ? ' on' : '') + '" type="button" data-act="shop" data-k="wall">かべがみ</button><button class="chip' + (which === 'item' ? ' on' : '') + '" type="button" data-act="shop" data-k="item">家具</button></div><div class="shop">';
    if (which === 'wall') WALLS.forEach(function (w) {
      var have = S.room.have.indexOf(w.id) >= 0, on = S.room.wall === w.id;
      h += '<button class="si' + (on ? ' on' : '') + '" type="button" data-act="buy" data-k="' + w.id + '"><div class="sw ' + w.id + '"></div>' + w.name + '<em>' + (on ? 'つかってる' : have ? 'つかう' : '<i class="cn"></i>' + w.cost) + '</em></button>';
    });
    else ITEMS.forEach(function (it) {
      var have = S.room.have.indexOf(it.id) >= 0, on = S.room.items[it.slot] === it.id;
      var sw = it.rug ? '<span style="display:block;width:70%;height:24px;border-radius:50%;background:' + it.rug + ';box-shadow:inset 0 0 0 3px rgba(255,255,255,.6)"></span>' : '<img src="' + svgURL(itemSVG(it.id)) + '" alt="" style="height:44px;width:auto;max-width:90%">';
      h += '<button class="si' + (on ? ' on' : '') + '" type="button" data-act="buy" data-k="' + it.id + '"><div class="sw" style="background:#fff4f9">' + sw + '</div>' + it.name + '<em>' + (on ? 'はずす' : have ? '置く' : '<i class="cn"></i>' + it.cost) + '</em><small style="color:#b9a0c4">' + SLOTS[it.slot] + '</small></button>';
    });
    h += '</div><p class="note">置く場所ごとに1つかざれるよ。買ったものは、いつでもつけかえできる。</p>';
    openSheet(h, 'shop');
  }
  function settingsSheet() {
    var h = '<h3>⚙️ せってい</h3>';
    h += '<div class="row"><div class="ri">🔊</div><div class="rt">音</div><button class="toggle' + (S.set.sound ? ' on' : '') + '" type="button" data-act="sound" aria-label="音"></button></div>';
    h += '<div class="row"><div class="ri">📤</div><div class="rt">データを書き出す<small>べつのスマホにうつすときにつかう文字</small></div><button class="btn small sub" type="button" data-act="exp">ひらく</button></div>';
    h += '<div class="row"><div class="ri">📥</div><div class="rt">データを読みこむ<small>書き出した文字をはりつける</small></div><button class="btn small sub" type="button" data-act="imp">ひらく</button></div>';
    h += '<div class="row"><div class="ri">🔁</div><div class="rt">はじめからやりなおす</div><button class="btn small gray" type="button" data-act="reset">やりなおす</button></div>';
    h += '<div class="row"><div class="ri">📖</div><div class="rt">遊びかた</div><button class="btn small sub" type="button" data-act="help">見る</button></div>';
    if (!CAN_SAVE) h += '<p class="note" style="color:#e0458b">このブラウザでは保存ができません。とじると、はじめからになります。</p>';
    h += '<p class="note">このゲームはぜんぶ無料。お金がかかるところはありません。<br>データはこのスマホの中だけに保存されます。</p>';
    openSheet(h, 'set');
  }
  function helpSheet() {
    openSheet('<h3>📖 遊びかた</h3><div class="card note" style="color:#6b2f7d;line-height:1.9">' +
      '🥚 <b>たまご</b>をタップすると生まれるよ。<br>🍙 おなか・💗ごきげん・⚡げんき・✨きれい がへったら、お世話してね。<br>' +
      '⏰ アプリをとじていても、本物の時間で少しずつへるよ。でも、いなくなったりはしないから安心してね。<br>' +
      '🌙 夜(9時〜朝7時)は「ねかす」で電気を消してあげよう。自分で寝た子も、電気を消してあげると、よく眠れるよ。<br>' +
      '🌱 毎日お世話をすると、あかちゃん→こども→おとなに育つよ(1日に育つ量には上限があるので、毎日少しずつ)。<br>' +
      '🎀 お世話のしかたで、おとなの<b>すがた</b>と<b>性格</b>が変わる。1しゅるいに3つのすがたがあるよ。病気にさせず、なかよく育てると…<b>きらきら色</b>になることも!<br>' +
      '🎮 ゲームでコインがたまるよ(1日' + GAME_FULL + '回までは、ごほうびがまるまるもらえる)。<br>' +
      '🥚 ガチャで新しい子に会えるよ。たまごは「なかま」の<b>あずかり所</b>にとどく。育てたい子をえらんでね。<br>' +
      '🏫 <b>ほいくえん</b>にあずけると、お世話しなくても、ゆっくり育つよ(' + HOIKU_MAX + 'ひきまで)。<br>' +
      '🧩 ダブったら<b>かけら</b>になる。かけらで、図鑑の好きな子と交換できるよ。<br>' +
      '💞 おとなで、なかよしが100になったら「たびだち」で記念のスタンプがもらえるよ。' +
      '</div><button class="btn wide" type="button" data-act="close">わかった!</button>', 'help');
  }
  function profileSheet() {
    var h = '<h3>👤 プレイヤー</h3><div class="card"><b style="font-size:20px;color:#6b2f7d">Lv.' + S.level + '</b> <span class="note">次のレベルまで あと' + (xpNeed(S.level) - S.xp) + '</span><div class="pbar" style="margin:6px 0"><i style="width:' + (S.xp / xpNeed(S.level) * 100) + '%"></i></div>しょうごう:<b>' + esc(S.title || 'なし') + '</b></div>';
    h += '<div class="card note" style="color:#6b2f7d;line-height:2">📖 図鑑 ' + ownedCount() + ' / ' + SPECIES.length + '<br>🎀 おとなのすがた ' + formCount() + ' / ' + SPECIES.length * 3 + '<br>🌱 おとなに育てた ' + S.cnt.adult + 'ひき<br>✈️ たびだち ' + S.cnt.tabi + '回<br>🎮 ゲーム ' + S.cnt.games + '回<br>🎁 遊びに来た日 ' + S.login.total + '日<br>🤚 なでた数 ' + S.cnt.pet + '</div>';
    h += '<button class="btn wide sub" type="button" data-act="ach">🏆 実績・しょうごう</button>';
    openSheet(h, 'prof');
  }
  function confirmSheet(msg, yes, cbName, k) {
    openSheet('<h3>' + msg + '</h3><div style="display:flex;justify-content:space-between"><button class="btn gray" type="button" data-act="close" style="width:46%">やめる</button><button class="btn" type="button" data-act="' + cbName + '"' + (k != null ? ' data-k="' + k + '"' : '') + ' style="width:46%">' + yes + '</button></div>', 'confirm');
  }

  /* ---------- ゲームの 画面 ---------- */
  function renderPlay() {
    var p = P(), left = gameLeft(), h = '<h2>🎮 ゲーム</h2><p class="note" style="margin-top:-6px">遊ぶとコインがもらえるよ。ふわもちも喜ぶ!</p>';
    h += '<div class="card gleft"><b>今日のごほうび:あと ' + left + ' / ' + GAME_FULL + '回</b><div class="hearts">';
    for (var i = 0; i < GAME_FULL; i++) h += '<i class="' + (i < left ? 'on' : '') + '">♥</i>';
    h += '</div><span class="note">' + (left ? 'コインがまるまるもらえて、ふわもちも育つよ' : '今日のごほうびはおしまい。遊ぶのは自由だよ(コインは少しだけ)。また明日ね!') + '</span></div>';
    var G = [['catch', '🍪', 'おやつキャッチ', '落ちてくるおやつを、ふわもちでキャッチ!トゲトゲはよけてね。', '最高 ' + S.best.catch + 'こ'],
      ['look', '👉', 'あっちむいてぽん', 'ふわもちが向いた方を、すばやくタップ!「はんたい」に注意。', '最高 ' + S.best.look + '回'],
      ['balloon', '🎈', 'ふうせんぽん', '言われた色のふうせんだけタップしてわろう!色はときどき変わるよ。', '最高 ' + (S.best.balloon || 0) + 'こ'],
      ['card', '🃏', 'カードめくり', '同じふわもちのカードを2まい見つけよう。', S.best.card < 99 ? 'まちがい最少 ' + S.best.card + '回' : 'まだクリアなし']];
    G.forEach(function (g) {
      h += '<div class="card gcard"><div class="gi">' + g[1] + '</div><div class="gt"><b>' + g[2] + '</b><p>' + g[3] + '</p><p style="color:#e0458b;font-weight:800">' + g[4] + '</p></div><button class="btn small" type="button" data-act="game" data-k="' + g[0] + '">遊ぶ</button></div>';
    });
    if (p && p.stage >= 0 && p.energy < 15 && !p.sleep) h += '<p class="note" style="color:#e0458b">ふわもちがつかれているよ。遊んだあとは寝かせてあげてね。</p>';
    h += '<p class="note"><i class="cn"></i> コインは、ガチャ・とくべつなごはん・もようがえにつかえるよ。</p>';
    $('playBody').innerHTML = h;
  }

  /* ---------- ガチャの 画面 ---------- */
  function capColors() { return ['#ffb3d1', '#ffb3d1', '#a8ecd6', '#9fd3ff', '#c9a8ff', '#ffd54f']; }
  function renderGacha() {
    var h = '<div class="gacha"><h2>🥚 たまごガチャ</h2>';
    var lim = limitedNow();
    if (lim && canClaimLimited()) h += '<div class="card limcard"><img src="' + eggURL(lim, 0) + '" alt=""><div><b>🎐 季節のたまご(' + lim.month + '月だけ)</b><p class="note" style="margin:2px 0 6px">今月だけ会える子のたまごを、無料でどうぞ!</p><button class="btn small" type="button" data-act="limited">受けとる</button></div></div>';
    h += '<div class="machine" id="machine"><div class="dome">';
    var cc = capColors(), pos = [[18, 90], [62, 104], [108, 92], [40, 58], [88, 62], [128, 52], [14, 120], [70, 130], [118, 124], [60, 20]];
    pos.forEach(function (q, i) { h += '<i style="left:' + q[0] + 'px;top:' + q[1] + 'px;background:linear-gradient(' + cc[1 + i % 5] + ' 50%,#fff 50%)"></i>'; });
    h += '</div><div class="mbody"><div class="knob"></div><div class="slot"></div></div></div>';
    h += '<div style="margin:8px 0"><button class="btn" type="button" data-act="pull" id="gCoinBtn"' + (S.coins < GACHA_COST ? ' disabled' : '') + '><i class="cn"></i>' + GACHA_COST + 'でまわす</button></div>';
    if (S.tickets > 0) h += '<div style="margin:8px 0"><button class="btn sub" type="button" data-act="pullT" id="gTicketBtn">🎫 ガチャけんでまわす(' + S.tickets + 'まい)</button></div>';
    var eg = eggList().length;
    h += '<p class="note" style="margin:2px 0 8px">たまごのあずかり所 ' + eg + ' / ' + MAX_EGGS + (eg >= MAX_EGGS ? '(いっぱい:新しい子は図鑑にのって、たまごはかけらになるよ)' : '') + '</p>';
    h += '<div class="card"><b>あと' + tenjoLeft() + '回で、かならず新しい子!</b><div class="tenjo t10">';
    for (var i = 0; i < GACHA_TENJO; i++) h += '<i class="' + (i < S.gacha.since ? 'on' : (i === GACHA_TENJO - 1 ? 'last' : '')) + '"></i>';
    h += '</div><p class="note" style="margin:4px 0 0">' + GACHA_TENJO + '回つづけてダブることはないよ。</p></div>';
    h += '<div class="card" style="text-align:left"><b>🧩 かけらで好きな子と交換</b><p class="note" style="margin:4px 0 0">ダブったときは「かけら」がもらえるよ(★1は5こ〜★5は30こ)。かけらをためると、図鑑から好きな子と交換できるので、<b>お金をつかわなくても、ぜんぶそろいます。</b>おとなまで育てた子は「きらきらたまご」とも交換できるよ。</p></div>';
    h += '<div class="card"><b>出るわりあい</b><div class="rates">';
    for (var r = 1; r <= 5; r++) h += '<div>' + stars(r) + '<br>' + RARE_RATE[r - 1] + '%</div>';
    h += '</div><p class="note" style="margin:6px 0 0">図鑑 ' + ownedCount() + ' / ' + SPECIES.length + ' ・ まわした数 ' + S.gacha.pulls + '</p></div></div>';
    $('gachaBody').innerHTML = h;
  }
  function pull(useTicket, skipAsk) {
    if (gachaBusy) return;
    if (!useTicket && S.coins < GACHA_COST) { toast('コインがたりないよ。ゲームやミッションでためよう!'); return; }
    if (!skipAsk && !eggFullOk && eggList().length >= MAX_EGGS) {
      confirmSheet('たまごのあずかり所がいっぱいです<br><small class="note">このまままわすと、新しい子は図鑑にのり、たまごは「かけら」になります。<br>「なかま」でたまごを育てるか、かけらにもどすと、あきができるよ。</small>', 'まわす', useTicket ? 'pullTGo' : 'pullGo');
      return;
    }
    var res = gachaPull(useTicket); if (!res) return;
    gachaBusy = true; renderTop(); hideTut();
    var m = $('machine'); m.classList.add('turn', 'shake'); SND.play('roll');
    setTimeout(function () {
      var sp = res.sp, cc = capColors()[sp.r];
      var g = document.createElement('div'); g.id = 'gres';
      g.innerHTML = '<div class="glow' + (sp.r >= 4 ? ' r' + sp.r : '') + '"' + (sp.r < 3 ? ' style="opacity:.4"' : '') + '></div><div class="cap wob" id="capEl"><div class="t" style="background:' + cc + '"></div><div class="bt"></div></div><p style="font-weight:900;font-size:18px;margin-top:20px">' + (sp.r >= 4 ? '…!? 光ってる!' : 'なにが出るかな…') + '</p>';
      $('scr-gacha').appendChild(g);
      var wait = sp.r >= 4 ? 1700 : 1000;
      setTimeout(function () {
        $('capEl').classList.remove('wob'); $('capEl').classList.add('open'); SND.play(sp.r >= 4 ? 'rare' : 'hatch');
        setTimeout(function () {
          var conf = '';
          if (sp.r >= 4) for (var i = 0; i < 26; i++) conf += '<i style="left:' + Math.round(Math.random() * 100) + '%;background:' + ['#ffd43b', '#ff8fb3', '#8fd3ff', '#b2f2bb', '#c9b6ff'][i % 5] + ';animation-delay:' + (Math.random() * 0.8).toFixed(2) + 's;animation-duration:' + (1.8 + Math.random() * 1.4).toFixed(2) + 's"></i>';
          var c = '<div class="glow' + (sp.r >= 4 ? ' r' + sp.r : '') + '"' + (sp.r < 3 ? ' style="opacity:.35"' : '') + '></div>' + (conf ? '<div class="confetti">' + conf + '</div>' : '') +
            '<div class="newcard' + (sp.r >= 4 ? ' rare' + sp.r : '') + '">' + (res.isNew ? '<div class="newbadge">NEW!</div>' : '') +
            (sp.r >= 4 ? '<div class="rarelabel">' + (sp.r === 5 ? '🌟 伝説の子 🌟' : '✨ とってもレア ✨') + '</div>' : '') +
            '<div class="gpair"><div><img src="' + fuwaURL(sp, { stage: 0 }) + '"><span>あかちゃん</span></div><div class="gar">▶</div><div class="gad"><img src="' + fuwaURL(sp, { stage: 2 }) + '"><span>おとなになると…</span></div></div>' +
            '<div>' + stars(sp.r) + ' <span class="note">' + keiById(sp.kei).emo + keiById(sp.kei).name + '</span></div><div style="font-size:22px;font-weight:900;color:#6b2f7d">' + esc(sp.name) + '</div>' +
            '<p class="note" style="margin:4px 0 10px">' + esc(sp.desc) + '</p>' +
            (res.isNew ? (res.egg ? '<p style="font-weight:800;color:#e0458b;margin:0 0 10px">図鑑にのったよ!たまごは「なかま」のあずかり所にとどいたよ</p>' : '<p class="note">図鑑にのったよ。あずかり所がいっぱいなので、たまごは🧩かけら+' + res.eggKak + 'になったよ</p>') :
              '<p style="font-weight:800;color:#8f72f0;margin:0 0 10px">もう会ったことのある子 → 🧩かけら+' + res.kakera + '</p>') +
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
    return '<button class="zc' + (o ? '' : ' un') + '" type="button" data-act="zd" data-k="' + sp.id + '"><span class="zno">' + sp.no + '</span>' + (o && o.shiny ? '<span class="crown">✨</span>' : o && o.raised[2] ? '<span class="crown">👑</span>' : '') +
      '<img loading="lazy" src="' + (o ? fuwaURL(sp, { stage: st, form: st === 2 ? fm[0] : '' }) : fuwaURL(sp, { stage: 2, sil: true })) + '" alt=""><div class="zn">' + (o ? esc(sp.name) : '？？？') + '</div><div class="r">' + (sp.limited ? '<span style="color:#ff8fb3">' + sp.month + '月</span>' : stars(sp.r)) + (fm.length ? ' <span class="fmn">' + fm.length + '/3</span>' : '') + '</div></button>';
  }
  function renderZukan() {
    var n = ownedCount(), fc = formCount(), h = '<h2>📖 図鑑</h2><div class="card"><b>見つけた子 ' + n + ' / ' + SPECIES.length + '</b>(' + Math.floor(n / SPECIES.length * 100) + '%)<div class="pbar" style="margin:6px 0 2px"><i style="width:' + (n / SPECIES.length * 100) + '%"></i></div>' +
      '<span class="note">🎀 おとなのすがた ' + fc + ' / ' + SPECIES.length * 3 + ' ・ 🧩 かけら ' + S.kakera + 'こ<br>タップすると、くわしく見られるよ</span></div>';
    h += '<div class="chips"><button class="chip' + (zf.kei === 'all' ? ' on' : '') + '" type="button" data-act="zk" data-k="all">ぜんぶ</button>';
    KEI.forEach(function (k) {
      var c = 0; SPECIES.forEach(function (s) { if (s.kei === k.id && S.owned[s.id]) c++; });
      h += '<button class="chip' + (zf.kei === k.id ? ' on' : '') + (c === 15 ? ' comp' : '') + '" type="button" data-act="zk" data-k="' + k.id + '">' + k.emo + k.name + ' ' + c + '/15</button>';
    });
    h += '<button class="chip' + (zf.kei === 'kisetsu' ? ' on' : '') + '" type="button" data-act="zk" data-k="kisetsu">🎐季節の子</button>';
    h += '</div><div class="chips"><button class="chip' + (!zf.r ? ' on' : '') + '" type="button" data-act="zr" data-k="0">★ぜんぶ</button>';
    for (var r = 1; r <= 5; r++) h += '<button class="chip' + (zf.r === r ? ' on' : '') + '" type="button" data-act="zr" data-k="' + r + '">' + stars(r) + '</button>';
    h += '</div>';
    if (zf.kei === 'kisetsu') {
      h += '<p class="note">季節の子は、その月だけガチャの画面で無料のたまごがもらえるよ(120しゅとはべつ)。</p><div class="zgrid">';
      LIMITED.forEach(function (sp) { h += zCell(sp); });
    } else {
      if (zf.kei !== 'all' && keiDone(zf.kei)) h += '<p class="note" style="color:#e0458b;font-weight:800">🎉 この系とうはコンプリート!</p>';
      h += '<div class="zgrid">';
      SPECIES.forEach(function (sp) {
        if (zf.kei !== 'all' && sp.kei !== zf.kei) return; if (zf.r && sp.r !== zf.r) return;
        h += zCell(sp);
      });
    }
    $('zukanBody').innerHTML = h + '</div><p class="note">👑=おとなまで育てた ✨=きらきら色を育てた 2/3=集めたすがたの数</p>';
  }
  function zukanDetail(sid) {
    var sp = spById(sid), o = S.owned[sid], k = keiById(sp.kei), h;
    if (!o) {
      h = '<h3>' + (sp.limited ? '季節の子' : 'No.' + sp.no) + ' ？？？</h3><div class="big"><img src="' + fuwaURL(sp, { stage: 2, sil: true }) + '"></div><p style="text-align:center">' + (sp.limited ? sp.month + '月の子' : stars(sp.r) + ' ' + k.emo + k.name + 'のなかま') + '</p>';
      if (sp.limited) h += '<p class="note" style="text-align:center">' + sp.month + '月になると、ガチャの画面でたまごがもらえるよ。</p>';
      else h += '<p class="note" style="text-align:center">まだ出会っていないよ。ガチャでさがそう!</p><button class="btn wide sub" type="button" data-act="exch" data-k="' + sid + '" data-x="new"' + (S.kakera < KAKERA_COST[sp.r - 1] ? ' disabled' : '') + '>🧩 かけら' + KAKERA_COST[sp.r - 1] + 'こで交換</button><p class="note" style="text-align:center">いま 🧩' + S.kakera + 'こ</p>';
      openSheet(h, 'zd'); return;
    }
    h = '<h3>' + (sp.limited ? '🎐 ' : 'No.' + sp.no + ' ') + esc(sp.name) + '</h3><p style="margin:-6px 0 8px">' + (sp.limited ? '<span class="note">' + sp.month + '月の季節の子</span>' : stars(sp.r) + ' <span class="note">' + k.emo + k.name + '</span>') + '</p>';
    h += '<div class="card" style="margin-bottom:8px">' + esc(sp.desc) + (o.tabi ? '<br><b style="color:#e0458b">✈️ たびだち ' + o.tabi + '回</b>' : '') + '</div>';
    h += '<b class="zsub">育つすがた</b><div class="stage3">';
    for (var s = 0; s < 2; s++) {
      var raised = o.raised[s];
      h += '<div><img src="' + fuwaURL(sp, { stage: s, sil: !raised && s > 0 }) + '">' + STAGE_NAME[s] + (raised ? ' ✅' : '<br><small>育てるとわかる</small>') + '</div>';
    }
    h += '<div><img src="' + fuwaURL(sp, { stage: 2, sil: !o.raised[2] }) + '">おとな' + (o.raised[2] ? ' ✅' : '<br><small>育てるとわかる</small>') + '</div></div>';
    h += '<b class="zsub">おとなのすがた(' + Object.keys(o.forms).length + ' / 3)</b><div class="stage3">';
    FORM_IDS.forEach(function (f) {
      var got = o.forms[f];
      h += '<div><img src="' + fuwaURL(sp, { stage: 2, form: f, sil: !got }) + '">' + FORMS[f].name.replace('のすがた', '') + (got ? ' ✅' : '<br><small>' + FORMS[f].hint + '</small>') + '</div>';
    });
    h += '</div><b class="zsub">性格スタンプ</b><div class="perss">';
    Object.keys(PERS).forEach(function (pk) { h += '<span class="' + (o.pers[pk] ? 'on' : '') + '">' + PERS[pk].name + '</span>'; });
    h += '</div>';
    if (o.shiny) h += '<b class="zsub">✨ きらきら色</b><div class="big"><img src="' + fuwaURL(sp, { stage: 2, shiny: true }) + '" style="width:120px"></div>';
    h += '<button class="btn wide sub" type="button" data-act="exch" data-k="' + sid + '" data-x="egg"' + (S.kakera < KAKERA_EGG ? ' disabled' : '') + '>🥚 もう1つたまごをもらう(🧩' + KAKERA_EGG + ')</button>';
    if (o.raised[2]) h += '<button class="btn wide" type="button" data-act="exch" data-k="' + sid + '" data-x="shiny" style="margin-top:8px"' + (S.kakera < KAKERA_SHINY ? ' disabled' : '') + '>✨ きらきらたまごと交換(🧩' + KAKERA_SHINY + ')</button>';
    h += '<p class="note" style="text-align:center">ちがうすがたや性格をめざせるよ。いま 🧩' + S.kakera + 'こ</p>';
    openSheet(h, 'zd');
  }

  /* ---------- なかま ---------- */
  function petImg(p) { var sp = spById(p.sid); return p.stage < 0 ? eggURL(sp, 0) : fuwaURL(sp, artOf(p, { expr: p.sleep && p.place === 'home' ? 'sleep' : '' })); }
  function ncell(p, tag) {
    var sp = spById(p.sid);
    return '<button class="nc' + (p.place === 'home' ? ' now' : '') + '" type="button" data-act="nd" data-k="' + p.uid + '">' + (tag ? '<span class="tag"' + (tag.c ? ' style="background:' + tag.c + '"' : '') + '>' + tag.t + '</span>' : '') +
      '<img src="' + petImg(p) + '"><b>' + (p.stage < 0 ? 'たまご' : esc(nm(p))) + '</b><small>' + (p.stage < 0 ? (p.shinyEgg ? '✨' : '') + keiById(sp.kei).name + 'のたまご' : STAGE_NAME[p.stage] + ' ♥' + p.naka) + '</small></button>';
  }
  function renderNakama() {
    var home = P(), hk = hoikuList(), rest = S.pets.filter(function (p) { return p.place === 'rest'; }), eggs = eggList();
    var h = '<h2>💞 なかま ' + nakamaList().length + ' / ' + MAX_NAKAMA + '</h2>';
    h += '<p class="note" style="margin-top:-6px">育てる子は1ぴき。ほかの子は、ほいくえんでゆっくり育つか、おやすみ中(おなかはへらないよ)。</p>';
    h += '<b class="nsub">🏠 お部屋で育てている子</b><div class="ngrid">' + (home ? ncell(home, { t: '育て中' }) : '<p class="note" style="grid-column:1/4">いまはだれもいないよ。下からえらんでね。</p>') + '</div>';
    h += '<b class="nsub">🏫 ほいくえん ' + hk.length + ' / ' + HOIKU_MAX + '</b><div class="ngrid">';
    hk.forEach(function (p) { h += ncell(p, { t: 'ほいくえん', c: '#7fc8a9' }); });
    if (!hk.length) h += '<p class="note" style="grid-column:1/4">あかちゃん・こどもをあずけると、お世話しなくても、ゆっくり育つよ。</p>';
    h += '</div>';
    if (rest.length) { h += '<b class="nsub">😴 おやすみ中の子</b><div class="ngrid">'; rest.forEach(function (p) { h += ncell(p, canTabidachi(p) ? { t: 'たびだちOK', c: '#ffb800' } : null); }); h += '</div>'; }
    h += '<b class="nsub">🥚 たまごのあずかり所 ' + eggs.length + ' / ' + MAX_EGGS + '</b>';
    if (eggs.length) { h += '<p class="note" style="margin-top:0">タップして「育てる」か「かけらにもどす」をえらべるよ。</p><div class="ngrid">'; eggs.forEach(function (p) { h += ncell(p); }); h += '</div>'; }
    else h += '<p class="note" style="margin-top:0">ガチャで出会った子のたまごが、ここにとどくよ。</p>';
    h += '<h2 style="margin-top:18px">🏅 記念スタンプ</h2>';
    if (!S.stamps.length) h += '<p class="note">おとなで、なかよし100の子が「たびだち」すると、ここにスタンプがならぶよ。</p>';
    else S.stamps.forEach(function (st) { h += '<span class="stamp"><div><img src="' + fuwaURL(spById(st.sid), { stage: 2, shiny: st.shiny, pers: st.pers, form: st.form }) + '"></div>' + esc(spById(st.sid).name) + '<br>' + st.date.slice(5).replace('-', '/') + '</span>'; });
    $('nakamaBody').innerHTML = h;
  }
  function nakamaDetail(uid) {
    var p = petByUid(uid); if (!p) return;
    tick();
    var sp = spById(p.sid), h = '<h3>' + (p.stage < 0 ? (p.shinyEgg ? '✨きらきら' : '') + 'たまご' : esc(nm(p)) + (p.nick ? ' <small class="note">(' + esc(sp.name) + ')</small>' : '')) + '</h3><div class="big"><img src="' + petImg(p) + '"></div>';
    if (p.place === 'egg') {
      h += '<p style="text-align:center;margin:0">' + stars(sp.r) + ' ' + keiById(sp.kei).name + 'のたまご</p><p class="note" style="text-align:center">なにが生まれるかは、お楽しみ!' + (p.shinyEgg ? '<br>おとなになると、きらきら色になるよ。' : '') + '</p>';
      h += '<button class="btn wide" type="button" data-act="raise" data-k="' + uid + '">🏠 このたまごを育てる</button>';
      h += '<button class="btn wide gray" type="button" data-act="eggBackAsk" data-k="' + uid + '" style="margin-top:8px">🧩 かけらにもどす(+' + KAKERA_BACK[sp.r - 1] + ')</button>';
      h += '<p class="note">育てると、いまお部屋にいる子は「おやすみ中」になるよ。</p>';
      openSheet(h, 'nd'); return;
    }
    h += '<p style="text-align:center;margin:0">' + stars(sp.r) + ' ' + STAGE_NAME[p.stage] + (p.pers ? '・' + PERS[p.pers].name : '') + (p.shiny ? '・✨きらきら' : '') + '</p>';
    if (p.form) h += '<p style="text-align:center;margin:2px 0;color:#e0458b;font-weight:800">' + FORMS[p.form].emo + ' ' + FORMS[p.form].name + '</p>';
    h += '<div class="card"><b>なかよし ' + Math.floor(p.naka) + ' / 100</b><div class="pbar" style="margin-top:4px"><i style="width:' + p.naka + '%;background:linear-gradient(90deg,#ff9ac6,#ff5f9e)"></i></div>';
    if (p.stage < 2) h += '<div style="margin-top:8px"><b>成長</b><div class="pbar" style="margin-top:4px"><i style="width:' + Math.min(100, p.exp / GROW_EXP[p.stage] * 100) + '%;background:linear-gradient(90deg,#8fe3a8,#4fcf8a)"></i></div><span class="note">' + (p.place === 'hoiku' ? 'ほいくえんで、ゆっくり育っているよ' : 'お世話で育つよ。今日はあと' + Math.floor(expLeftToday(p)) + '(時間でもふえるよ)') + '</span></div>';
    h += '</div>';
    h += '<div style="text-align:center;margin:-4px 0 10px"><button class="btn small gray" type="button" data-act="nickAsk" data-k="' + uid + '">✏️ 名前をつける</button></div>';
    if (p.place !== 'home') h += '<button class="btn wide" type="button" data-act="raise" data-k="' + uid + '">🏠 お部屋で育てる</button>';
    else h += '<p class="note" style="text-align:center;font-weight:800;color:#e0458b">いまお部屋で育てている子だよ</p>';
    if (p.stage < 2 && p.place !== 'hoiku') h += '<button class="btn wide sub" type="button" data-act="hoikuIn" data-k="' + uid + '" style="margin-top:8px">🏫 ほいくえんにあずける</button>';
    if (p.place === 'hoiku') h += '<button class="btn wide gray" type="button" data-act="hoikuOut" data-k="' + uid + '" style="margin-top:8px">ほいくえんからつれて帰る</button>';
    if (p.stage === 2) {
      if (canTabidachi(p)) h += '<div style="margin-top:12px"><button class="btn wide sub" type="button" data-act="tabiAsk" data-k="' + uid + '">✈️ たびだちさせる</button><p class="note">りっぱになった子は、世界を旅することができるよ。記念スタンプと <i class="cn"></i>300・🧩30・🎫1 がもらえる。</p></div>';
      else h += '<p class="note">なかよしが100になると「たびだち」ができるよ(1日にふえるなかよしには上限があるよ)。</p>';
    }
    openSheet(h, 'nd');
  }
  var tabiUid = 0;

  /* ---------- しらせ(いちどに 2つまで) ---------- */
  function toast(msg, gold) {
    var box = $('toasts');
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
      else if (e.t === 'misdone') mis = true;
      else if (e.t === 'misall') misall = true;
      else if (e.t === 'wake') { if (tab === 'home') say('おはよう!'); }
      else if (e.t === 'hoiku') { var q = petByUid(e.uid); if (q) msgs.push('🏫 ' + esc(nm(q)) + 'が' + STAGE_NAME[e.to] + 'になったよ'); }
    });
    if (achs.length === 1) msgs.push(['🏆 実績「' + achs[0].name + '」 <i class="cn"></i>+' + achs[0].coin, 1]);
    else if (achs.length > 1) { var c = 0; achs.forEach(function (a) { c += a.coin; }); msgs.push(['🏆 実績を' + achs.length + 'こ達成! <i class="cn"></i>+' + c, 1]); }
    if (lv) msgs.push(['⬆️ レベル' + lv.lv + 'にアップ! <i class="cn"></i>+' + lv.coin, 1]);
    if (misall) msgs.push(['🎉 ミッションぜんぶクリア! <i class="cn"></i>+' + MISSION_ALL_COIN + ' 🧩+' + MISSION_ALL_KAKERA, 1]);
    else if (mis) msgs.push('📋 ミッション達成!📋から受けとってね');
    msgs.forEach(function (m, i) {
      setTimeout(function () {
        if (typeof m === 'string') toast(m); else toast(m[0], true);
        SND.play(i === 0 && (achs.length || lv) ? 'level' : 'get');
      }, i * 900);
    });
    renderTop(); roomDots(); renderTabs();
  }

  /* ---------- あんない(はじめの 数手) ---------- */
  var TUT = {
    1: { el: 'pet', msg: 'たまごをトントンとタップして、かえそう!', tab: 'home' },
    2: { el: 'a-feed', msg: 'おなかがすいているみたい。🍙ごはんをあげよう', tab: 'home', sheetEl: '.food' },
    3: { el: 'pet', msg: 'ふわもちをタップすると、なでなでできるよ', tab: 'home' },
    4: { el: 't-gacha', msg: 'ガチャけんを1まいどうぞ!なかまをふやそう', tab: '*' },
    5: { el: 'gTicketBtn', msg: 'まわしてみよう!', tab: 'gacha' },
    6: { el: 't-nakama', msg: 'ガチャのたまごは「なかま」のあずかり所にとどくよ。育てたい子は、あとでえらべるよ', tab: '*', ok: 7 },
    7: { el: 't-play', msg: 'ゲームで遊ぶとコインがたまるよ。コインでガチャがまわせる!', tab: '*', ok: 99 }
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
    msg.innerHTML = (sheetOpen ? '好きなごはんをえらんでね' : t.msg) + (t.ok ? '<br><button class="btn small" type="button" data-act="tutOk" style="margin-top:6px">わかった!</button>' : '');
    // メッセージは 主役(ふわもち)に かぶらないように 上の ほうへ
    msg.style.bottom = 'auto';
    if (below) msg.style.top = Math.min(innerHeight - 140, r.bottom + 50) + 'px';
    else if (sheetOpen) msg.style.top = Math.max(60, r.top - 150) + 'px';
    else msg.style.top = '128px';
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
        case 'login': SND.play('tap'); loginSheet(); break;
        case 'loginClaim': var b = claimLogin(); if (b) { SND.play('coin'); toast('🎁 ' + (b.coin ? '<i class="cn"></i>+' + b.coin + ' ' : '') + (b.kakera ? '🧩+' + b.kakera + ' ' : '') + (b.ticket ? '🎫+' + b.ticket : ''), true); } loginSheet(); renderTop(); roomDots(); renderTabs(); afterEvents(); break;
        case 'ach': SND.play('tap'); achSheet(); break;
        case 'setTitle': for (var i = 0; i < ACHS.length; i++) if (ACHS[i].id === k) S.title = ACHS[i].title; save(); SND.play('get'); achSheet(); renderTop(); break;
        case 'shop': SND.play('tap'); shopSheet(k || 'wall'); break;
        case 'buy': r = buyRoom(k); if (!r.ok) { SND.play('bad'); toast(r.msg || '買えないよ'); } else { SND.play(r.bought ? 'coin' : 'tap'); if (r.bought) toast('買ったよ!お部屋にかざったよ'); }
          roomKey = ''; shopSheet(k.indexOf('w_') === 0 ? 'wall' : 'item'); renderTop(); renderRoom(); renderPet(); afterEvents(); break;
        case 'settings': SND.play('tap'); settingsSheet(); break;
        case 'sound': S.set.sound = !S.set.sound; SND.setOn(S.set.sound); save(); SND.play('tap'); settingsSheet(); break;
        case 'help': helpSheet(); break;
        case 'exp': openSheet('<h3>📤 データを書き出す</h3><p class="note">この文字をぜんぶコピーして、べつのスマホの「読みこむ」にはりつけてね。</p><textarea class="ta" id="expTa" readonly>' + exportText() + '</textarea><button class="btn wide sub" type="button" data-act="copy" style="margin-top:8px">コピーする</button>', 'exp'); break;
        case 'copy': var ta = $('expTa'); ta.focus(); ta.select(); try { ta.setSelectionRange(0, 999999); } catch (e) {}
          var ok = false; try { ok = document.execCommand('copy'); } catch (e) {}
          if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(ta.value).then(function () { toast('コピーしたよ'); }, function () { if (!ok) toast('長おしして、コピーしてね'); });
          else toast(ok ? 'コピーしたよ' : '長おしして、コピーしてね'); break;
        case 'imp': openSheet('<h3>📥 データを読みこむ</h3><p class="note">書き出した文字をはりつけて「読みこむ」をおしてね。いまのデータは消えるよ。</p><textarea class="ta" id="impTa" placeholder="ここにはりつけ"></textarea><button class="btn wide" type="button" data-act="impGo" style="margin-top:8px">読みこむ</button>', 'imp'); break;
        case 'impGo': try { importText($('impTa').value); closeSheet(); roomKey = ''; petKey = ''; renderAll(); toast('読みこんだよ!'); SND.play('happy'); } catch (e) { toast('文字がちがうみたい。もういちどコピーしてね'); SND.play('bad'); } break;
        case 'reset': confirmSheet('本当に、はじめからやりなおす?<br><small class="note">図鑑もなかまも、ぜんぶ消えます</small>', 'やりなおす', 'reset2'); break;
        case 'reset2': confirmSheet('さいごの確認。本当に消してもいい?', '消す', 'reset3'); break;
        case 'reset3': try { localStorage.removeItem(SAVE_KEY); } catch (e) {} S = newState(); started = false; roomKey = ''; petKey = ''; sheetQ = []; $('sheet').className = 'hidden'; setTab('home'); renderAll(); startFlow(); break;
        case 'profile': SND.play('tap'); profileSheet(); break;
        case 'starter': var sid = +k; discover(sid); var np = addEggToStore(sid); setActive(np.uid); S.tut = 1; newDayCheck(); save(); $('sheet').querySelector('.sx').style.display = ''; $('sheet').className = 'hidden'; SND.play('happy'); renderAll();
          if (S.login.pending) setTimeout(function () { claimLogin(); renderTop(); roomDots(); toast('🎁 はじめてのプレゼント <i class="cn"></i>+' + LOGIN_BONUS[0].coin, true); afterEvents(); }, 600); break;
        case 'game': SND.play('tap'); Games.start(k); break;
        case 'pull': pull(false); break;
        case 'pullT': pull(true); break;
        case 'pullGo': eggFullOk = true; $('sheet').className = 'hidden'; pull(false, true); break;
        case 'pullTGo': eggFullOk = true; $('sheet').className = 'hidden'; pull(true, true); break;
        case 'gclose': SND.play('tap'); gclose(); break;
        case 'limited': r = claimLimited(); if (!r.ok) { toast(r.msg || 'もうもらったよ'); SND.play('bad'); } else { SND.play('rare'); openSheet('<h3>🎐 季節のたまご</h3><div class="big"><img src="' + eggURL(r.sp, 0) + '" style="width:140px"></div><p style="text-align:center;font-weight:800">「' + esc(r.sp.name) + '」のたまごをもらったよ!<br><small class="note">「なかま」のあずかり所にとどいたよ</small></p><button class="btn wide" type="button" data-act="close">OK</button>', 'lim'); renderAll(); afterEvents(); } break;
        case 'zk': zf.kei = k; renderZukan(); break;
        case 'zr': zf.r = +k; renderZukan(); break;
        case 'zd': SND.play('tap'); zukanDetail(+k); break;
        case 'exch': var x = exchange(+k, a.getAttribute('data-x')); if (!x.ok) { toast(x.msg); SND.play('bad'); } else { SND.play('hatch'); toast((x.isNew ? '交換したよ!' : '') + 'たまごが「なかま」のあずかり所にとどいたよ'); closeSheet(); afterEvents(); } break;
        case 'nd': SND.play('tap'); nakamaDetail(+k); break;
        case 'raise': r = setActive(+k); if (!r.ok) { toast(r.msg || 'できないよ'); SND.play('bad'); break; }
          SND.play('happy'); $('sheet').className = 'hidden'; sheetKind = ''; toast('お部屋で育てるよ!'); setTab('home'); roomKey = ''; petKey = ''; renderAll(); break;
        case 'hoikuIn': r = toHoiku(+k); if (!r.ok) { toast(r.msg || 'できないよ'); SND.play('bad'); } else { SND.play('happy'); toast('ほいくえんにあずけたよ'); closeSheet(); afterEvents(); } break;
        case 'hoikuOut': fromHoiku(+k); SND.play('tap'); closeSheet(); break;
        case 'eggBackAsk': p = petByUid(+k); confirmSheet('このたまごを、かけらにもどす?<br><small class="note">🧩+' + KAKERA_BACK[spById(p.sid).r - 1] + '。図鑑の記録はそのままだよ</small>', 'もどす', 'eggBack', k); break;
        case 'eggBack': var kk = eggBack(+k); if (kk) { SND.play('coin'); toast('🧩 かけら+' + kk); } closeSheet(); break;
        case 'tabiAsk': tabiUid = +k; confirmSheet('「' + esc(nm(petByUid(tabiUid))) + '」を旅に送りだす?<br><small class="note">なかまからはいなくなるけど、図鑑とスタンプにのこるよ</small>', 'いってらっしゃい', 'tabiGo'); break;
        case 'tabiGo': var pT = petByUid(tabiUid); if (!pT) break; var art = artOf(pT, { expr: 'happy' }), sidT = pT.sid, rr = tabidachi(tabiUid);
          if (rr) { SND.play('rare'); openSheet('<h3>✈️ いってらっしゃい!</h3><div class="big"><img src="' + fuwaURL(spById(sidT), art) + '"></div><p style="text-align:center;font-weight:800">「また会おうね!」<br>🏅 記念スタンプと <i class="cn"></i>+300 🧩+30 🎫+1 をもらったよ</p><button class="btn wide" type="button" data-act="close">ありがとう</button>', 'tabi'); roomKey = ''; petKey = ''; renderAll(); afterEvents(); }
          break;
        case 'nickAsk': openSheet('<h3>✏️ 名前をつける</h3><p class="note">8文字まで。からっぽにすると、もとの名前にもどるよ。</p><input id="nickIn" class="ta" style="height:52px;font-size:20px;font-family:inherit" maxlength="8" value="' + esc(petByUid(+k).nick || '') + '" placeholder="' + esc(spById(petByUid(+k).sid).name) + '"><button class="btn wide" type="button" data-act="nickGo" data-k="' + k + '" style="margin-top:10px">きめる</button>', 'nick'); break;
        case 'nickGo': var pn = petByUid(+k); if (pn) { pn.nick = String($('nickIn').value || '').replace(/[<>&"]/g, '').trim().slice(0, 8); save(); SND.play('happy'); toast(pn.nick ? '「' + esc(pn.nick) + '」になったよ!' : 'もとの名前にもどしたよ'); nakamaDetail(+k); renderNakama(); } break;
        case 'tutOk': var nx = TUT[S.tut] && TUT[S.tut].ok; S.tut = nx || 99; save(); hideTut(); SND.play('happy'); if (S.tut !== 99) setTimeout(showTut, 300); break;
      }
    });
  }

  return { init: init, onGateClose: onGateClose, renderAll: renderAll, toast: toast, afterEvents: afterEvents, growCheck: growCheck, say: say, getTab: function () { return tab; } };
})();
window.UI = UI;
addEventListener('load', function () { UI.init(); });
