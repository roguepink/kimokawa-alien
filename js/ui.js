/* ui.js — 画面(おうち・ガチャ・ずかん・なかま・まど・あんない) */
'use strict';

var UI = (function () {
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function stars(r) { var s = ''; for (var i = 0; i < r; i++) s += '★'; return '<span class="stars">' + s + '</span>'; }
  var tab = 'home', petKey = '', roomKey = '', exprTemp = null, exprUntil = 0, bubbleTimer = 0, lastSay = 0, sheetKind = '';
  var zf = { kei: 'all', r: 0 }, started = false, gachaBusy = false, eggCrackShown = 0;
  var STARTERS = [1, 31, 76];

  /* ---------- はじまり ---------- */
  function init() {
    var had = load();
    S.set.sound = S.set.sound !== false; SND.setOn(S.set.sound);
    var away = (Date.now() - S.last) / 3600000;
    tick(); newDayCheck(); checkAch();
    EVQ.length = 0;   // るすの 間の できごとは まとめて 1回だけ しらせる
    bind();
    renderAll();
    if (had && away > 3 && P() && P().stage >= 0) setTimeout(function () { say(P().sleep ? 'すやすや…💤' : 'おかえり!まってたよ!'); }, 600);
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
    if (S.login.pending) loginSheet();
    showTut();
  }
  function loop5() {
    if (document.hidden) return;
    tick(); newDayCheck();
    var ep = P();
    if (ep && ep.stage < 0 && tab === 'home' && $('sheet').className.indexOf('hidden') >= 0 && S.tut !== 1) {   // たまごは ほうっておいても 2ふんくらいで かえる
      ep.eggTap += 0.2;
      if (ep.eggTap >= 5) { hatch(ep); SND.play('hatch'); renderAll(); anim($('petB'), 'grow'); setTimeout(function () { say('はじめまして!よろしくね!', 3200); }, 700); afterEvents(); return; }
    }
    renderTop(); if (tab === 'home') { renderStatus(); renderRoom(); renderPet(); renderActs(); idleTalk(); }
    renderTabs(); afterEvents(); growCheck();
  }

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
  function renderTabs() {
    ['home', 'play', 'gacha', 'zukan', 'nakama'].forEach(function (t) { $('t-' + t).className = tab === t ? 'on' : ''; });
    setDot($('t-gacha'), S.tickets > 0 ? S.tickets : (S.coins >= GACHA_COST ? '!' : ''));
    var eggs = S.pets.filter(function (p) { return p.stage < 0 && p.uid !== S.active; }).length;
    setDot($('t-nakama'), eggs ? eggs : '');
    var p = P(); setDot($('t-home'), tab !== 'home' && p && needAny(p) ? '!' : '');
  }
  function setDot(el, v) {
    var d = el.querySelector('.dot');
    if (v === '' || v == null) { if (d) d.parentNode.removeChild(d); return; }
    if (!d) { d = document.createElement('i'); d.className = 'dot'; el.appendChild(d); }
    d.textContent = v;
  }
  function needAny(p) { return p.stage >= 0 && !p.sleep && (p.hunger < 30 || p.happy < 30 || p.poop > 0 || p.sick || p.energy < 20); }

  /* ---------- おうち ---------- */
  function barCol(v) { return v < 25 ? 'linear-gradient(90deg,#ff7b8a,#ff5f7a)' : v < 55 ? 'linear-gradient(90deg,#ffd36b,#ffb347)' : 'linear-gradient(90deg,#8fe3a8,#4fcf8a)'; }
  function renderStatus() {
    var p = P(), h = '';
    if (!p) { $('status').innerHTML = '<div class="namerow"><div class="pname">なかまが いないよ</div><button class="btn small" type="button" data-tab="' + (S.pets.length ? 'nakama' : 'gacha') + '">' + (S.pets.length ? 'なかまへ' : 'ガチャへ') + '</button></div><div class="note">ガチャや なかまの 画面から こを えらんでね</div>'; return; }
    var sp = spById(p.sid);
    if (p.stage < 0) {
      $('status').innerHTML = '<div class="namerow"><div class="pname">たまご<small>' + keiById(sp.kei).name + 'の たまご</small></div><div class="naka">' + stars(sp.r) + '</div></div><div class="note">トントン タップすると うまれるよ(あと ' + Math.max(1, Math.ceil(5 - p.eggTap)) + 'かい)</div>';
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
    var key = S.room.wall + '|' + JSON.stringify(S.room.items) + '|' + sky + '|' + mon + '|' + dark;
    if (key === roomKey && $('pet')) return;
    roomKey = key;
    var h = '<div class="wall ' + S.room.wall + '"></div>';
    var cel = sky === 'night' ? '🌙' : sky === 'evening' ? '🌇' : '☀️';
    if (mon === 9 && sky === 'night') cel = '🌕';
    h += '<div class="win sky-' + sky + '">' + (sky === 'night' ? '<div class="stars"></div>' : '') + '<span class="cel">' + cel + '</span>' + (sea.fall === 'snow' ? '<div class="fall" id="winSnow"></div>' : '') + (sea.fall === 'rain' ? '<div class="fall" id="winRain"></div>' : '') + '</div>';
    if (mon === 12) h += '<div class="garland">⭐ 🔔 ⭐ 🔔 ⭐ 🔔 ⭐ 🔔 ⭐ 🔔 ⭐</div>';
    else if (sea.wall) h += '<div class="garland">' + new Array(7).join(sea.wall + '　') + '</div>';
    var wi = itemById(S.room.items.wall); if (wi) h += '<div class="wallitem" style="left:50%;right:auto;margin-left:-6px">' + wi.emo + '</div>';
    h += '<div class="floor"></div>';
    var rug = itemById(S.room.items.rug); if (rug) h += '<div class="rug" style="background:' + rug.rug + (rug.star ? ' radial-gradient(circle,#fff 3px,transparent 4px) 0 0/22px 14px' : '') + '"></div>';
    if (sea.floor) h += '<div class="season" title="' + sea.name + '">' + sea.floor + '</div>';
    if (sea.table) h += '<div class="table"><div class="top">' + (sea.table === 'kagami' ? kagamiSvg() : sea.table) + '</div><div class="leg"></div></div>';
    var li = itemById(S.room.items.left); if (li) h += '<div class="fitem l">' + li.emo + '</div>';
    var ri = itemById(S.room.items.right); if (ri) h += '<div class="fitem r">' + ri.emo + '</div>';
    if (sea.fall && sea.fall !== 'rain') h += '<div class="fall" id="roomFall"></div>';
    h += '<div id="poops"></div><div class="pet" id="pet" data-act="petTap"></div><div class="dark ' + dark + '"></div>';
    h += '<div class="roombtns"><button type="button" data-act="missions" id="b-mis">📋</button><button type="button" data-act="login" id="b-login">🎁</button><button type="button" data-act="ach">🏆</button><button type="button" data-act="shop" id="b-shop">🛋️</button></div>';
    $('room').innerHTML = h;
    petKey = '';
    makeFall($('roomFall'), sea.fall, 12); makeFall($('winSnow'), 'snow', 7); makeFall($('winRain'), 'rain', 9);
    roomDots();
  }
  function roomDots() { var m = $('b-mis'), l = $('b-login'); if (m) setDot(m, missionBadge() ? '!' : ''); if (l) setDot(l, S.login.pending ? '!' : ''); }
  function kagamiSvg() { return '<svg width="40" height="36" viewBox="0 0 40 36"><rect x="6" y="28" width="28" height="7" rx="2" fill="#e8504a"/><ellipse cx="20" cy="24" rx="15" ry="7" fill="#fffdf6" stroke="#d9cfc0" stroke-width="1.5"/><ellipse cx="20" cy="16" rx="11" ry="6" fill="#fffdf6" stroke="#d9cfc0" stroke-width="1.5"/><circle cx="20" cy="8" r="5" fill="#ffa51f"/><path d="M20 3l3-2" stroke="#4a9a3a" stroke-width="2"/></svg>'; }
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
    var key = p.uid + '|' + p.stage + '|' + expr + '|' + (p.shiny ? 1 : 0) + '|' + p.pers + '|' + crack;
    if (key !== petKey) {
      petKey = key;
      var svg = p.stage < 0 ? '<div class="egg" id="eggEl">' + eggSVG(sp, crack) + '</div>' : fuwaSVG(sp, { stage: p.stage, expr: expr, shiny: p.shiny, pers: p.pers, anim: true });
      el.innerHTML = '<div class="pa"><div class="pb" id="petB">' + svg + '</div></div>' + (p.sleep ? '<div class="zzz">Z<small>z</small></div>' : '');
    }
    el.className = 'pet' + (p.sleep ? ' sleep' : '') + (p.sick && !p.sleep ? ' sick' : '');
    var ph = '', pos = [16, 72, 28, 60];
    for (var i = 0; i < (p.stage >= 0 ? p.poop : 0); i++) ph += '<span class="poop" style="left:' + pos[i] + '%">💩</span>';
    $('poops').innerHTML = ph;
  }
  function renderActs() {
    var p = P(), alive = p && p.stage >= 0;
    var need = { feed: alive && p.hunger < 35, snack: alive && p.happy < 30 && p.hunger >= 35, ball: alive && p.happy < 30 && p.energy >= 20, bath: alive && p.clean < 30,
      clean: alive && p.poop > 0, lights: alive && (p.energy < 22 || (isNight() && !p.sleep)), med: alive && p.sick, pet: false };
    ['feed', 'snack', 'ball', 'bath', 'clean', 'lights', 'med', 'pet'].forEach(function (k) {
      var b = $('a-' + k), dim = !alive || (p.sleep && k !== 'lights' && k !== 'pet');
      b.className = 'act' + (dim ? ' dim' : '');
      var n = b.querySelector('.need');
      if (need[k] && !p.sleep) { if (!n) { n = document.createElement('i'); n.className = 'need'; n.textContent = '!'; b.appendChild(n); } } else if (n) n.parentNode.removeChild(n);
    });
    var lb = $('a-lights'); lb.innerHTML = (alive && p.sleep ? '<span>🌞</span>おこす' : '<span>💡</span>ねかす') + (lb.querySelector('.need') ? '<i class="need">!</i>' : '');
    if (alive && !p.sleep && need.lights) { if (!lb.querySelector('.need')) lb.insertAdjacentHTML('beforeend', '<i class="need">!</i>'); }
  }
  function say(msg, ms) {
    var r = $('room'); if (!r || tab !== 'home') return;
    var old = r.querySelector('.bubble'); if (old) old.parentNode.removeChild(old);
    var b = document.createElement('div'); b.className = 'bubble'; b.textContent = msg; r.appendChild(b);
    clearTimeout(bubbleTimer); bubbleTimer = setTimeout(function () { if (b.parentNode) b.parentNode.removeChild(b); }, ms || 2600);
    lastSay = Date.now();
  }
  function idleTalk() {
    var p = P(); if (!p || p.stage < 0 || Date.now() - lastSay < 14000 || $('sheet').className.indexOf('hidden') < 0) return;
    if (Math.random() < 0.45) return;
    var hr = new Date().getHours(), L;
    if (p.sleep) L = ['すやすや…💤', 'むにゃむにゃ…', 'Zzz…'];
    else if (p.sick) L = ['なんだか ふらふら…', 'くすり ほしいな…'];
    else if (p.hunger < 25) L = ['おなか すいた〜', 'ごはん まだかな…', 'ぐう〜'];
    else if (p.poop > 0) L = ['うんち でちゃった…', 'おそうじ してほしいな'];
    else if (p.energy < 22) L = ['ねむい…', 'ふぁ〜あ'];
    else if (p.happy < 25) L = ['さみしいな…', 'あそんで ほしいな'];
    else if (p.clean < 25) L = ['おふろ はいりたい'];
    else if (isNight()) L = ['もう よるだね', 'ほしが きれい', 'そろそろ ねむく なってきた'];
    else {
      L = ['きょうも いい日!', 'なにして あそぶ?', 'ふわふわ〜', 'だいすき!', 'るんるん♪', 'ぷにぷに', 'ねえねえ', 'えへへ'];
      if (hr < 10) L.push('おはよう!'); if (new Date().getMonth() === 11) L.push('サンタさん くるかな?', 'ゆき だね!'); if (new Date().getMonth() === 0) L.push('あけまして おめでとう!');
      if (p.pers === 'kuishinbo') L.push('おやつの じかん?'); if (p.pers === 'genki') L.push('ボールで あそぼ!'); if (p.pers === 'amaenbo') L.push('なでなで して〜'); if (p.pers === 'nonbiri') L.push('のんびり しよ〜'); if (p.pers === 'kireizuki') L.push('ぴかぴかが すき');
    }
    say(pick(L));
    var b = $('petB'); if (b && !p.sleep) anim(b, 'hop');
    var pe = $('pet'); if (pe && !p.sleep && !p.sick && Math.random() < 0.6) pe.style.left = (36 + Math.random() * 28).toFixed(0) + '%';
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
    else put(kind, cx - 10, cy + pr.height * 0.15, 'drop');
  }

  /* ---------- おせわの ボタン ---------- */
  function doCare(k, food) {
    var r = act(k, food), b = $('petB');
    if (r.msg) say(r.msg);
    if (!r.ok) { SND.play('bad'); anim(b, 'wiggle'); return; }
    SND.play(r.snd || 'tap'); fx(r.fx);
    if (k !== 'lights' && k !== 'med' && !(k === 'pet' && P().sleep)) { exprTemp = 'happy'; exprUntil = Date.now() + 2200; setTimeout(function () { renderPet(); }, 2300); }
    renderAll();
    b = $('petB'); anim(b, k === 'feed' || k === 'snack' ? 'eat' : 'hop');
    if (k === 'feed' && S.tut === 2) tutNext(3);
    if (k === 'pet' && S.tut === 3) tutNext(4);
    afterEvents(); setTimeout(growCheck, 900);
  }
  function petTap() {
    var p = P(); if (!p) return;
    if (p.stage < 0) {
      var r = eggTap(); SND.play('tap');
      var e = $('eggEl'); if (e) { e.classList.remove('tap'); void e.offsetWidth; e.classList.add('tap'); }
      if (r === 'hatch') {
        SND.play('hatch'); renderAll(); var b = $('petB'); anim(b, 'grow');
        setTimeout(function () { say('はじめまして!よろしくね!', 3200); }, 700);
        if (S.tut === 1) tutNext(2);
        afterEvents();
      } else { renderStatus(); renderPet(); }
      return;
    }
    doCare('pet');
  }
  function growCheck() {
    var p = P(), g = checkGrow(p); if (!g) return;
    var sp = spById(p.sid);
    renderAll(); anim($('petB'), 'grow'); SND.play('rare');
    var h = '<h3>' + (g.to === 1 ? 'こどもに なったよ!' : 'おとなに なったよ!') + '</h3><div class="big"><div style="display:flex;align-items:flex-end;justify-content:center">' +
      '<div style="width:80px;font-size:12px;font-weight:800;color:#a0789f"><img src="' + fuwaURL(sp, { stage: g.to - 1 }) + '" style="width:80px">まえ</div><div style="font-size:26px;margin:0 6px 40px">➡️</div><div style="width:190px;font-size:13px;font-weight:800;color:#e0458b"><img src="' + fuwaURL(sp, { stage: g.to, shiny: p.shiny, pers: p.pers }) + '" style="width:190px;max-width:none">いま</div></div>';
    if (g.to === 2) {
      h += '<p style="font-size:17px;font-weight:900;color:#e0458b;margin:10px 0 4px">せいかく:' + PERS[g.pers].name + '</p><p class="note" style="margin:0">' + PERS[g.pers].desc + ' こに そだったね。</p>';
      if (g.shiny) h += '<p style="font-size:16px;font-weight:900;color:#d99a00">✨ きらきら色に なった! ✨</p><p class="note">びょうきに させず、たいせつに そだてた しるし。</p>';
      h += '<p class="note">なかよしを 100に すると「たびだち」が できるよ。</p>';
    } else h += '<p class="note">しっぽや もようが ふえたね。おとなまで あと すこし!</p>';
    openSheet(h + '<button class="btn wide" type="button" data-act="close">やったね!</button></div>', 'grow');
  }

  /* ---------- まど(シート) ---------- */
  function openSheet(html, kind) { $('sheetBody').innerHTML = html; $('sheet').className = ''; sheetKind = kind || ''; $('sheet').querySelector('.sbox').scrollTop = 0; hideTut(); }
  function closeSheet() { $('sheet').className = 'hidden'; var k = sheetKind; sheetKind = ''; if (k === 'gres' && S.tut === 5) tutNext(6); renderAll(); afterEvents(); }
  function starterSheet() {
    var h = '<h3>ようこそ!</h3><p class="note" style="margin-top:-6px">ふわもちの たまごを 1つ えらんでね。<br>どれを えらんでも、あとで ぜんぶの こに あえるよ。</p>' + (CAN_SAVE ? '' : '<p class="note" style="color:#e0458b">※ この ブラウザでは きろくが のこりません(とじると はじめからに なります)。</p>') + '<div class="foods">';
    STARTERS.forEach(function (id) { var sp = spById(id); h += '<button class="food" type="button" data-act="starter" data-k="' + id + '"><img src="' + eggURL(sp, 0) + '" style="width:100%">' + keiById(sp.kei).name + 'の たまご</button>'; });
    openSheet(h + '</div>', 'starter');
    $('sheet').querySelector('.sx').style.display = 'none';
  }
  function foodSheet(kind) {
    var p = P(); if (!p || p.stage < 0) { doCare('feed'); return; }
    if (p.sleep) { say('すやすや ねているよ…💤'); return; }
    var h = '<h3>' + (kind === 'gohan' ? '🍙 ごはん' : '🍰 おやつ') + '</h3><div class="foods">';
    FOODS[kind].forEach(function (f, i) {
      h += '<button class="food" type="button" data-act="eat" data-k="' + kind + '" data-i="' + i + '"' + (S.coins < f.cost ? ' style="opacity:.45"' : '') + '><span>' + f.emo + '</span>' + f.name + '<em>' + (f.cost ? '<i class="cn"></i>' + f.cost : 'ただ') + '</em></button>';
    });
    h += '</div><p class="note">' + (kind === 'gohan' ? 'おなかが ふえるよ。とくべつな ごはんは なかよしも ふえる。' : 'ごきげんが ふえるよ。おやつが おおいと「くいしんぼ」に そだつかも?') + '</p>';
    openSheet(h, 'food');
    if (S.tut === 2) setTimeout(showTut, 350);
  }
  function missionsSheet() {
    newDayCheck();
    var h = '<h3>📋 きょうの ミッション</h3>';
    S.mis.list.forEach(function (m, i) {
      h += '<div class="row' + (m.got ? ' done' : '') + '"><div class="ri">' + (m.got ? '✅' : m.done ? '🎉' : '📝') + '</div><div class="rt">' + m.text + '<small>' + m.prog + ' / ' + m.goal + ' ・ ほうしゅう <i class="cn"></i>' + MISSION_COIN + '</small><div class="pbar" style="margin-top:4px"><i style="width:' + (m.prog / m.goal * 100) + '%"></i></div></div>' +
        (m.done && !m.got ? '<button class="btn small" type="button" data-act="misClaim" data-i="' + i + '">うけとる</button>' : '') + '</div>';
    });
    h += '<div class="card" style="text-align:center"><b>ぜんぶ クリアで ボーナス</b><br><i class="cn"></i>' + MISSION_ALL_COIN + ' と 🧩' + MISSION_ALL_KAKERA + (S.mis.all ? '<br><b style="color:#e0458b">もらったよ!</b>' : '') + '</div><p class="note">ミッションは まいにち かわるよ。</p>';
    openSheet(h, 'mis');
  }
  function loginSheet() {
    var h = '<h3>🎁 まいにちの プレゼント</h3><p class="note" style="margin-top:-6px">7日で ひとまわり。7日目は ガチャけん!</p><div class="lgrid">';
    LOGIN_BONUS.forEach(function (b, i) {
      var d = i + 1, cls = d < S.login.day || (d === S.login.day && !S.login.pending) ? 'got' : (d === S.login.day ? 'today' : '');
      h += '<div class="lday ' + cls + '">' + d + 'にちめ<b>' + (b.ticket ? '🎫' : b.kakera ? '🧩' : '<i class="cn"></i>') + '</b>' + (b.coin || b.kakera) + '</div>';
    });
    h += '</div>' + (S.login.pending ? '<button class="btn wide" type="button" data-act="loginClaim">うけとる</button>' : '<p class="note" style="text-align:center">きょうの ぶんは もらったよ。また あしたね!</p>') + '<p class="note">あつめた 日:' + S.login.total + '日</p>';
    openSheet(h, 'login');
  }
  function achSheet() {
    var n = 0; ACHS.forEach(function (a) { if (S.ach[a.id]) n++; });
    var h = '<h3>🏆 じっせき ' + n + ' / ' + ACHS.length + '</h3><p class="note" style="margin-top:-6px">とった じっせきは「しょうごう」に できるよ。</p>';
    ACHS.forEach(function (a) {
      var got = !!S.ach[a.id];
      h += '<div class="row"><div class="ri">' + (got ? '🏆' : '🔒') + '</div><div class="rt">' + a.name + '<small>' + a.desc + ' ・ <i class="cn"></i>' + a.coin + '<br>しょうごう「' + a.title + '」</small></div>' +
        (got ? (S.title === a.title ? '<span class="chip on">つけてる</span>' : '<button class="btn small sub" type="button" data-act="setTitle" data-k="' + a.id + '">つける</button>') : '') + '</div>';
    });
    openSheet(h, 'ach');
  }
  function shopSheet(which) {
    which = which || 'wall';
    var h = '<h3>🛋️ もようがえ</h3><div class="chips"><button class="chip' + (which === 'wall' ? ' on' : '') + '" type="button" data-act="shop" data-k="wall">かべがみ</button><button class="chip' + (which === 'item' ? ' on' : '') + '" type="button" data-act="shop" data-k="item">かぐ</button></div><div class="shop">';
    if (which === 'wall') WALLS.forEach(function (w) {
      var have = S.room.have.indexOf(w.id) >= 0, on = S.room.wall === w.id;
      h += '<button class="si' + (on ? ' on' : '') + '" type="button" data-act="buy" data-k="' + w.id + '"><div class="sw ' + w.id + '"></div>' + w.name + '<em>' + (on ? 'つかってる' : have ? 'つかう' : '<i class="cn"></i>' + w.cost) + '</em></button>';
    });
    else ITEMS.forEach(function (it) {
      var have = S.room.have.indexOf(it.id) >= 0, on = S.room.items[it.slot] === it.id;
      var sw = it.rug ? '<span style="display:block;width:70%;height:24px;border-radius:50%;background:' + it.rug + ';box-shadow:inset 0 0 0 3px rgba(255,255,255,.6)"></span>' : it.emo;
      h += '<button class="si' + (on ? ' on' : '') + '" type="button" data-act="buy" data-k="' + it.id + '"><div class="sw" style="background:#fff4f9">' + sw + '</div>' + it.name + '<em>' + (on ? 'はずす' : have ? 'おく' : '<i class="cn"></i>' + it.cost) + '</em><small style="color:#b9a0c4">' + SLOTS[it.slot] + '</small></button>';
    });
    h += '</div><p class="note">おく ばしょ ごとに 1つ かざれるよ。かった ものは いつでも つけかえ できる。</p>';
    openSheet(h, 'shop');
  }
  function settingsSheet() {
    var h = '<h3>⚙️ せってい</h3>';
    h += '<div class="row"><div class="ri">🔊</div><div class="rt">おと</div><button class="toggle' + (S.set.sound ? ' on' : '') + '" type="button" data-act="sound" aria-label="おと"></button></div>';
    h += '<div class="row"><div class="ri">📤</div><div class="rt">データを かきだす<small>べつの スマホに うつすときに つかう もじ</small></div><button class="btn small sub" type="button" data-act="exp">ひらく</button></div>';
    h += '<div class="row"><div class="ri">📥</div><div class="rt">データを よみこむ<small>かきだした もじを はりつける</small></div><button class="btn small sub" type="button" data-act="imp">ひらく</button></div>';
    h += '<div class="row"><div class="ri">🔁</div><div class="rt">はじめから やりなおす</div><button class="btn small gray" type="button" data-act="reset">やりなおす</button></div>';
    h += '<div class="row"><div class="ri">📖</div><div class="rt">あそびかた</div><button class="btn small sub" type="button" data-act="help">みる</button></div>';
    if (!CAN_SAVE) h += '<p class="note" style="color:#e0458b">この ブラウザでは ほぞんが できません。とじると はじめからに なります。</p>';
    h += '<p class="note">このゲームは ぜんぶ むりょう。お金が かかる ところは ありません。<br>データは この スマホの 中だけに ほぞん されます。</p>';
    openSheet(h, 'set');
  }
  function helpSheet() {
    openSheet('<h3>📖 あそびかた</h3><div class="card note" style="color:#6b2f7d">' +
      '🥚 <b>たまご</b>を タップすると うまれるよ。<br>🍙 おなか・💗ごきげん・⚡げんき・✨きれい が へったら おせわしてね。<br>' +
      '⏰ アプリを とじていても 本物の 時間で すこしずつ へるよ。でも ほうっておいても いなくなったりは しないから あんしんしてね。<br>' +
      '🌙 よる(9じ〜あさ7じ)は「ねかす」で でんきを けしてあげよう。<br>' +
      '🌱 おせわを すると あかちゃん→こども→おとな に そだつよ。おせわの しかたで おとなの<b>せいかく</b>が かわる。びょうきに させずに なかよく そだてると…<b>きらきら色</b>に なることも!<br>' +
      '🎮 ゲームで コインが たまるよ。🥚 ガチャで なかまを ふやそう。<br>' +
      '🧩 ガチャで ダブったら<b>かけら</b>に なる。かけらで ずかんの すきな こと こうかんできるよ。<br>' +
      '💞 おとなで なかよしが 100に なったら「たびだち」で きねんの スタンプが もらえるよ。' +
      '</div><button class="btn wide" type="button" data-act="close">わかった!</button>', 'help');
  }
  function profileSheet() {
    var h = '<h3>👤 プレイヤー</h3><div class="card"><b style="font-size:20px;color:#6b2f7d">Lv.' + S.level + '</b> <span class="note">つぎの レベルまで あと ' + (xpNeed(S.level) - S.xp) + '</span><div class="pbar" style="margin:6px 0"><i style="width:' + (S.xp / xpNeed(S.level) * 100) + '%"></i></div>しょうごう:<b>' + esc(S.title || 'なし') + '</b></div>';
    h += '<div class="card note" style="color:#6b2f7d;line-height:2">📖 ずかん ' + ownedCount() + ' / ' + SPECIES.length + '<br>🌱 おとなに そだてた ' + S.cnt.adult + 'ひき<br>✈️ たびだち ' + S.cnt.tabi + 'かい<br>🎮 ゲーム ' + S.cnt.games + 'かい<br>🎁 あつめた 日 ' + S.login.total + '日<br>🤚 なでた かず ' + S.cnt.pet + '</div>';
    h += '<button class="btn wide sub" type="button" data-act="ach">🏆 じっせき・しょうごう</button>';
    openSheet(h, 'prof');
  }
  function confirmSheet(msg, yes, cbName) {
    openSheet('<h3>' + msg + '</h3><div style="display:flex;justify-content:space-between"><button class="btn gray" type="button" data-act="close" style="width:46%">やめる</button><button class="btn" type="button" data-act="' + cbName + '" style="width:46%">' + yes + '</button></div>', 'confirm');
  }

  /* ---------- ゲームの 画面 ---------- */
  function renderPlay() {
    var p = P(), h = '<h2>🎮 ゲーム</h2><p class="note" style="margin-top:-6px">あそぶと コインが もらえるよ。ふわもちも よろこぶ!</p>';
    var G = [['catch', '🍪', 'おやつ キャッチ', 'おちてくる おやつを ふわもちで キャッチ!トゲトゲは よけてね。', 'さいこう ' + S.best.catch + 'こ'],
      ['look', '👉', 'あっちむいて ぽん', 'ふわもちが むいた ほうを すばやく タップ!「はんたい」に ちゅうい。', 'さいこう ' + S.best.look + 'かい'],
      ['balloon', '🎈', 'ふうせん ぽん', 'いわれた 色の ふうせんだけ タップして わろう!色は ときどき かわるよ。', 'さいこう ' + (S.best.balloon || 0) + 'こ'],
      ['card', '🃏', 'カード めくり', 'おなじ ふわもちの カードを 2まい みつけよう。', S.best.card < 99 ? 'まちがい さいしょう ' + S.best.card + 'かい' : 'まだ クリアなし']];
    G.forEach(function (g) {
      h += '<div class="card gcard"><div class="gi">' + g[1] + '</div><div class="gt"><b>' + g[2] + '</b><p>' + g[3] + '</p><p style="color:#e0458b;font-weight:800">' + g[4] + '</p></div><button class="btn small" type="button" data-act="game" data-k="' + g[0] + '">あそぶ</button></div>';
    });
    if (p && p.stage >= 0 && p.energy < 15 && !p.sleep) h += '<p class="note" style="color:#e0458b">ふわもちが つかれているよ。あそんだあとは ねかせて あげてね。</p>';
    h += '<p class="note"><i class="cn"></i> コインは ガチャ・とくべつな ごはん・もようがえに つかえるよ。</p>';
    $('playBody').innerHTML = h;
  }

  /* ---------- ガチャの 画面 ---------- */
  function capColors() { return ['#ffb3d1', '#ffb3d1', '#a8ecd6', '#9fd3ff', '#c9a8ff', '#ffd54f']; }
  function renderGacha() {
    var h = '<div class="gacha"><h2>🥚 たまごガチャ</h2><div class="machine" id="machine"><div class="dome">';
    var cc = capColors(), pos = [[18, 90], [62, 104], [108, 92], [40, 58], [88, 62], [128, 52], [14, 120], [70, 130], [118, 124], [60, 20]];
    pos.forEach(function (q, i) { h += '<i style="left:' + q[0] + 'px;top:' + q[1] + 'px;background:linear-gradient(' + cc[1 + i % 5] + ' 50%,#fff 50%)"></i>'; });
    h += '</div><div class="mbody"><div class="knob"></div><div class="slot"></div></div></div>';
    h += '<div style="margin:8px 0"><button class="btn" type="button" data-act="pull" id="gCoinBtn"' + (S.coins < GACHA_COST ? ' disabled' : '') + '><i class="cn"></i>' + GACHA_COST + 'で まわす</button></div>';
    if (S.tickets > 0) h += '<div style="margin:8px 0"><button class="btn sub" type="button" data-act="pullT" id="gTicketBtn">🎫 ガチャけんで まわす(' + S.tickets + 'まい)</button></div>';
    h += '<div class="card"><b>あと ' + tenjoLeft() + 'かいで かならず 新しい こ!</b><div class="tenjo">';
    for (var i = 0; i < GACHA_TENJO; i++) h += '<i class="' + (i < S.gacha.since ? 'on' : (i === GACHA_TENJO - 1 ? 'last' : '')) + '"></i>';
    h += '</div><p class="note" style="margin:4px 0 0">' + GACHA_TENJO + 'かい つづけて ダブらないように なっているよ。</p></div>';
    h += '<div class="card" style="text-align:left"><b>🧩 かけらで すきな こと こうかん</b><p class="note" style="margin:4px 0 0">ダブった ときは「かけら」が もらえるよ(★1は 5こ 〜 ★5は 30こ)。かけらを ためると ずかんから すきな こと こうかん できるので、<b>お金を つかわなくても ぜんぶ そろいます。</b></p></div>';
    h += '<div class="card"><b>でる わりあい</b><div class="rates">';
    for (var r = 1; r <= 5; r++) h += '<div>' + stars(r) + '<br>' + RARE_RATE[r - 1] + '%</div>';
    h += '</div><p class="note" style="margin:6px 0 0">ずかん ' + ownedCount() + ' / ' + SPECIES.length + ' ・ まわした かず ' + S.gacha.pulls + '</p></div></div>';
    $('gachaBody').innerHTML = h;
  }
  function pull(useTicket) {
    if (gachaBusy) return;
    if (!useTicket && S.coins < GACHA_COST) { toast('コインが たりないよ。ゲームで ためよう!'); return; }
    if (S.pets.length >= MAX_PETS) { toast('なかまが いっぱい。たびだちさせると あきが できるよ'); }
    var res = gachaPull(useTicket); if (!res) return;
    gachaBusy = true; renderTop(); hideTut();
    var m = $('machine'); m.classList.add('turn', 'shake'); SND.play('roll');
    setTimeout(function () {
      var sp = res.sp, cc = capColors()[sp.r];
      var g = document.createElement('div'); g.id = 'gres';
      g.innerHTML = '<div class="glow' + (sp.r >= 4 ? ' r' + sp.r : '') + '"' + (sp.r < 3 ? ' style="opacity:.4"' : '') + '></div><div class="cap wob" id="capEl"><div class="t" style="background:' + cc + '"></div><div class="bt"></div></div><p style="font-weight:900;font-size:18px;margin-top:20px">' + (sp.r >= 4 ? '…!? ひかってる!' : 'なにが でるかな…') + '</p>';
      $('scr-gacha').appendChild(g);
      var wait = sp.r >= 4 ? 1700 : 1000;
      setTimeout(function () {
        $('capEl').classList.remove('wob'); $('capEl').classList.add('open'); SND.play(sp.r >= 4 ? 'rare' : 'hatch');
        setTimeout(function () {
          var c = '<div class="glow' + (sp.r >= 4 ? ' r' + sp.r : '') + '"' + (sp.r < 3 ? ' style="opacity:.35"' : '') + '></div><div class="newcard">' + (res.isNew ? '<div class="newbadge">NEW!</div>' : '') +
            '<img src="' + fuwaURL(sp, { stage: 0 }) + '"><div>' + stars(sp.r) + ' <span class="note">' + keiById(sp.kei).emo + keiById(sp.kei).name + '</span></div><div style="font-size:22px;font-weight:900;color:#6b2f7d">' + esc(sp.name) + '</div>' +
            '<p class="note" style="margin:4px 0 10px">' + esc(sp.desc) + '</p>' +
            (res.isNew ? (res.egg ? '<p style="font-weight:800;color:#e0458b;margin:0 0 10px">たまごが「なかま」に とどいたよ!</p>' : '<p class="note">なかまが いっぱいなので、ずかんに だけ のったよ。</p>') :
              '<p style="font-weight:800;color:#8f72f0;margin:0 0 10px">もう もっている こ → 🧩かけら +' + res.kakera + '</p>') +
            '<button class="btn wide" type="button" data-act="gclose">OK</button></div>';
          g.innerHTML = c; gachaBusy = false;
          if (res.isNew && ownedCount() > 1 && S.tut >= 99) setTimeout(function () { toast('ずかんに のったよ! ' + ownedCount() + ' / ' + SPECIES.length); }, 400);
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

  /* ---------- ずかん ---------- */
  function bestStage(sid) { var o = S.owned[sid]; if (!o) return -1; return o.raised[2] ? 2 : o.raised[1] ? 1 : 0; }
  function renderZukan() {
    var n = ownedCount(), h = '<h2>📖 ずかん</h2><div class="card"><b>みつけた こ ' + n + ' / ' + SPECIES.length + '</b>(' + Math.floor(n / SPECIES.length * 100) + '%)<div class="pbar" style="margin:6px 0 2px"><i style="width:' + (n / SPECIES.length * 100) + '%"></i></div><span class="note">🧩 かけら ' + S.kakera + 'こ ・ タップすると くわしく 見られるよ</span></div>';
    h += '<div class="chips"><button class="chip' + (zf.kei === 'all' ? ' on' : '') + '" type="button" data-act="zk" data-k="all">ぜんぶ</button>';
    KEI.forEach(function (k) {
      var c = 0; SPECIES.forEach(function (s) { if (s.kei === k.id && S.owned[s.id]) c++; });
      h += '<button class="chip' + (zf.kei === k.id ? ' on' : '') + '" type="button" data-act="zk" data-k="' + k.id + '">' + k.emo + k.name + ' ' + c + '/15</button>';
    });
    h += '</div><div class="chips"><button class="chip' + (!zf.r ? ' on' : '') + '" type="button" data-act="zr" data-k="0">★ぜんぶ</button>';
    for (var r = 1; r <= 5; r++) h += '<button class="chip' + (zf.r === r ? ' on' : '') + '" type="button" data-act="zr" data-k="' + r + '">' + stars(r) + '</button>';
    h += '</div><div class="zgrid">';
    SPECIES.forEach(function (sp) {
      if (zf.kei !== 'all' && sp.kei !== zf.kei) return; if (zf.r && sp.r !== zf.r) return;
      var o = S.owned[sp.id], st = bestStage(sp.id);
      h += '<button class="zc' + (o ? '' : ' un') + '" type="button" data-act="zd" data-k="' + sp.id + '"><span class="zno">' + sp.no + '</span>' + (o && o.shiny ? '<span class="crown">✨</span>' : o && o.raised[2] ? '<span class="crown">👑</span>' : '') +
        '<img loading="lazy" src="' + (o ? fuwaURL(sp, { stage: st }) : fuwaURL(sp, { stage: 2, sil: true })) + '" alt=""><div class="zn">' + (o ? esc(sp.name) : '？？？') + '</div><div class="r">' + stars(sp.r) + '</div></button>';
    });
    $('zukanBody').innerHTML = h + '</div><p class="note">👑=おとなまで そだてた ✨=きらきら色を そだてた</p>';
  }
  function zukanDetail(sid) {
    var sp = spById(sid), o = S.owned[sid], k = keiById(sp.kei), h;
    if (!o) {
      h = '<h3>No.' + sp.no + ' ？？？</h3><div class="big"><img src="' + fuwaURL(sp, { stage: 2, sil: true }) + '"></div><p style="text-align:center">' + stars(sp.r) + ' ' + k.emo + k.name + 'の なかま</p><p class="note" style="text-align:center">まだ であって いないよ。ガチャで さがそう!</p>';
      h += '<button class="btn wide sub" type="button" data-act="exch" data-k="' + sid + '"' + (S.kakera < KAKERA_COST[sp.r - 1] ? ' disabled' : '') + '>🧩 かけら ' + KAKERA_COST[sp.r - 1] + 'こで こうかん</button><p class="note" style="text-align:center">いま 🧩' + S.kakera + 'こ</p>';
    } else {
      h = '<h3>No.' + sp.no + ' ' + esc(sp.name) + '</h3><p style="margin:-6px 0 8px">' + stars(sp.r) + ' <span class="note">' + k.emo + k.name + '</span></p><div class="stage3">';
      for (var s = 0; s < 3; s++) {
        var raised = o.raised[s];
        h += '<div><img src="' + fuwaURL(sp, { stage: s, sil: !raised && s > 0 }) + '">' + STAGE_NAME[s] + (raised ? ' ✅' : '<br><small>そだてると わかる</small>') + '</div>';
      }
      h += '</div><div class="card" style="margin-top:8px">' + esc(sp.desc) + (o.shiny ? '<br><b style="color:#d99a00">✨ きらきら色も そだてたよ</b>' : '') + (o.tabi ? '<br><b style="color:#e0458b">✈️ たびだち ' + o.tabi + 'かい</b>' : '') + '</div>';
      if (o.shiny) h += '<div class="big"><img src="' + fuwaURL(sp, { stage: 2, shiny: true }) + '" style="width:120px"></div>';
      h += '<button class="btn wide sub" type="button" data-act="exch" data-k="' + sid + '"' + (S.kakera < KAKERA_EGG ? ' disabled' : '') + '>🥚 もういちど そだてる(🧩' + KAKERA_EGG + ')</button><p class="note" style="text-align:center">べつの せいかくや きらきら色を めざせるよ。いま 🧩' + S.kakera + 'こ</p>';
    }
    openSheet(h, 'zd');
  }

  /* ---------- なかま ---------- */
  function petImg(p) { var sp = spById(p.sid); return p.stage < 0 ? eggURL(sp, 0) : fuwaURL(sp, { stage: p.stage, shiny: p.shiny, pers: p.pers, expr: p.sleep ? 'sleep' : '' }); }
  function renderNakama() {
    var h = '<h2>💞 なかま ' + S.pets.length + ' / ' + MAX_PETS + '</h2><p class="note" style="margin-top:-6px">そだてる こを えらべるよ。ほかの こは おやすみ中(おなかは へらないよ)。</p><div class="ngrid">';
    S.pets.forEach(function (p) {
      var sp = spById(p.sid), now = p.uid === S.active;
      h += '<button class="nc' + (now ? ' now' : '') + '" type="button" data-act="nd" data-k="' + p.uid + '">' + (now ? '<span class="tag">そだて中</span>' : canTabidachi(p) ? '<span class="tag" style="background:#ffb800">たびだちOK</span>' : '') +
        '<img src="' + petImg(p) + '"><b>' + (p.stage < 0 ? 'たまご' : esc(nm(p))) + '</b><small>' + (p.stage < 0 ? keiById(sp.kei).name + 'の たまご' : STAGE_NAME[p.stage] + ' ♥' + p.naka) + '</small></button>';
    });
    h += '</div>';
    if (!S.pets.length) h += '<p class="note">なかまが いないよ。ガチャを まわそう!</p>';
    h += '<h2 style="margin-top:18px">🏅 きねんスタンプ</h2>';
    if (!S.stamps.length) h += '<p class="note">おとなで なかよし 100の こが「たびだち」すると、ここに スタンプが ならぶよ。</p>';
    else S.stamps.forEach(function (st) { h += '<span class="stamp"><div><img src="' + fuwaURL(spById(st.sid), { stage: 2, shiny: st.shiny, pers: st.pers }) + '"></div>' + esc(spById(st.sid).name) + '<br>' + st.date.slice(5).replace('-', '/') + '</span>'; });
    $('nakamaBody').innerHTML = h;
  }
  function nakamaDetail(uid) {
    var p = petByUid(uid); if (!p) return;
    tick();
    var sp = spById(p.sid), now = uid === S.active, h = '<h3>' + (p.stage < 0 ? 'たまご' : esc(nm(p)) + (p.nick ? ' <small class="note">(' + esc(sp.name) + ')</small>' : '')) + '</h3><div class="big"><img src="' + petImg(p) + '"></div>';
    if (p.stage >= 0) {
      h += '<p style="text-align:center;margin:0">' + stars(sp.r) + ' ' + STAGE_NAME[p.stage] + (p.pers ? '・' + PERS[p.pers].name : '') + (p.shiny ? '・✨きらきら' : '') + '</p>';
      h += '<div class="card"><b>なかよし ' + p.naka + ' / 100</b><div class="pbar" style="margin-top:4px"><i style="width:' + p.naka + '%;background:linear-gradient(90deg,#ff9ac6,#ff5f9e)"></i></div>';
      if (p.stage < 2) h += '<div style="margin-top:8px"><b>せいちょう</b><div class="pbar" style="margin-top:4px"><i style="width:' + Math.min(100, p.exp / GROW_EXP[p.stage] * 100) + '%;background:linear-gradient(90deg,#8fe3a8,#4fcf8a)"></i></div><span class="note">おせわや ゲームで そだつよ</span></div>';
      h += '</div>';
    } else h += '<p class="note" style="text-align:center">' + keiById(sp.kei).name + 'の たまご。そだてると うまれるよ。</p>';
    if (p.stage >= 0) h += '<div style="text-align:center;margin:-4px 0 10px"><button class="btn small gray" type="button" data-act="nickAsk" data-k="' + uid + '">✏️ なまえを つける</button></div>';
    if (!now) h += '<button class="btn wide" type="button" data-act="setActive" data-k="' + uid + '">このこを そだてる</button>';
    else h += '<p class="note" style="text-align:center;font-weight:800;color:#e0458b">いま そだてている こ だよ</p>';
    if (p.stage === 2) {
      if (canTabidachi(p)) h += '<div style="margin-top:12px"><button class="btn wide sub" type="button" data-act="tabiAsk" data-k="' + uid + '">✈️ たびだち させる</button><p class="note">りっぱに なった こは、せかいを たびする ことが できるよ。きねんスタンプと <i class="cn"></i>500・🧩30・🎫1 が もらえる。</p></div>';
      else h += '<p class="note">なかよしが 100に なると「たびだち」が できるよ。</p>';
    }
    openSheet(h, 'nd');
  }
  var tabiUid = 0;
  function nm(p) { return p.nick || spById(p.sid).name; }

  /* ---------- しらせ ---------- */
  function toast(msg, gold) {
    var t = document.createElement('div'); t.className = 'toast' + (gold ? ' gold' : ''); t.innerHTML = msg; $('toasts').appendChild(t);
    setTimeout(function () { if (t.parentNode) t.parentNode.removeChild(t); }, 2800);
  }
  function afterEvents() {
    var n = 0;
    while (EVQ.length) {
      var e = EVQ.shift(), d = (n++) * 500;
      (function (e) {
        setTimeout(function () {
          if (e.t === 'level') { toast('⬆️ レベル ' + e.lv + ' に アップ! <i class="cn"></i>+' + e.coin, true); SND.play('level'); }
          else if (e.t === 'ach') { toast('🏆 じっせき「' + e.a.name + '」 <i class="cn"></i>+' + e.a.coin, true); SND.play('coin'); }
          else if (e.t === 'misdone') { toast('📋 ミッション たっせい!うけとってね'); SND.play('get'); }
          else if (e.t === 'misall') toast('🎉 ミッション ぜんぶ クリア! <i class="cn"></i>+' + MISSION_ALL_COIN + ' 🧩+' + MISSION_ALL_KAKERA, true);
          else if (e.t === 'wake') { if (tab === 'home') say('おはよう!'); }
          renderTop(); roomDots();
        }, d);
      })(e);
    }
  }

  /* ---------- あんない(はじめの 数手) ---------- */
  var TUT = {
    1: { el: 'pet', msg: 'たまごを トントン タップして かえそう!', tab: 'home' },
    2: { el: 'a-feed', msg: 'おなかが すいてるみたい。🍙ごはんを あげよう', tab: 'home', sheetEl: '.food' },
    3: { el: 'pet', msg: 'ふわもちを タップすると なでなで できるよ', tab: 'home' },
    4: { el: 't-gacha', msg: 'ガチャけんを 1まい どうぞ!なかまを ふやそう', tab: '*' },
    5: { el: 'gTicketBtn', msg: 'まわしてみよう!', tab: 'gacha' },
    6: { el: 't-play', msg: 'ゲームで あそぶと コインが たまるよ。コインで ガチャが まわせる!', tab: '*', ok: true }
  };
  function tutNext(n) { S.tut = n; save(); setTimeout(showTut, 300); }
  function hideTut() { $('tut').className = 'hidden'; }
  function showTut() {
    var t = TUT[S.tut], box = $('tut');
    if (!t || !started) { hideTut(); return; }
    var sheetOpen = $('sheet').className.indexOf('hidden') < 0;
    var el = null;
    if (sheetOpen) { if (t.sheetEl && sheetKind === 'food') el = $('sheet').querySelector(t.sheetEl); if (!el) { hideTut(); return; } }
    else if (t.tab !== '*' && t.tab !== tab) { hideTut(); return; }
    else el = $(t.el);
    if (!el || $('gres')) { hideTut(); return; }
    var r = el.getBoundingClientRect(); if (!r.width) { hideTut(); return; }
    box.className = '';
    var ring = box.querySelector('.tut-ring'), hand = box.querySelector('.tut-hand'), msg = box.querySelector('.tut-msg');
    ring.style.left = (r.left - 5) + 'px'; ring.style.top = (r.top - 5) + 'px'; ring.style.width = (r.width + 10) + 'px'; ring.style.height = (r.height + 10) + 'px';
    var below = r.top < innerHeight * 0.45;
    hand.style.left = (r.left + r.width / 2 - 18) + 'px';
    hand.style.top = below ? (r.bottom - 6) + 'px' : (r.top - 50) + 'px';
    hand.textContent = below ? '👆' : '👇';
    msg.innerHTML = (sheetOpen ? 'すきな ごはんを えらんでね' : t.msg) + (t.ok ? '<br><button class="btn small" type="button" data-act="tutOk" style="margin-top:6px">わかった!</button>' : '');
    if (below) { msg.style.top = Math.min(innerHeight - 140, r.bottom + 50) + 'px'; msg.style.bottom = 'auto'; }
    else { msg.style.top = 'auto'; msg.style.bottom = Math.min(innerHeight - 120, innerHeight - r.top + 56) + 'px'; }
  }

  /* ---------- タブ ---------- */
  function setTab(t) {
    if (t === tab) return;
    tab = t;
    ['home', 'play', 'gacha', 'zukan', 'nakama'].forEach(function (x) { $('scr-' + x).className = 'scr' + (x === t ? ' on' : ''); });
    var g = $('gres'); if (g) g.parentNode.removeChild(g); gachaBusy = false;
    if (t === 'home') { roomKey = ''; petKey = ''; tick(); }
    renderAll();
    var sc = $('scr-' + t).querySelector('.scroll'); if (sc) sc.scrollTop = 0;
    if (t === 'gacha' && S.tut === 4) tutNext(5);
  }

  /* ---------- タップの うけつけ(まとめて) ---------- */
  function bind() {
    document.addEventListener('click', function (ev) {
      var tb = ev.target.closest ? ev.target.closest('[data-tab]') : null;
      if (tb) { SND.unlock(); SND.play('tap'); setTab(tb.getAttribute('data-tab')); tb.blur(); return; }
      var a = ev.target.closest ? ev.target.closest('[data-act]') : null;
      if (!a) return;
      SND.unlock();
      var k = a.getAttribute('data-k'), act = a.getAttribute('data-act');
      if (a.blur) a.blur();
      if (a.disabled) return;
      switch (act) {
        case 'close': SND.play('tap'); closeSheet(); break;
        case 'petTap': petTap(); break;
        case 'food': SND.play('tap'); foodSheet(k); break;
        case 'eat': var f = FOODS[k][+a.getAttribute('data-i')]; closeSheet(); doCare(k === 'gohan' ? 'feed' : 'snack', f); break;
        case 'care': doCare(k); break;
        case 'missions': SND.play('tap'); missionsSheet(); break;
        case 'misClaim': if (claimMission(+a.getAttribute('data-i'))) { SND.play('coin'); toast('<i class="cn"></i>+' + MISSION_COIN + ' もらったよ!'); } missionsSheet(); renderTop(); afterEvents(); roomDots(); break;
        case 'login': SND.play('tap'); loginSheet(); break;
        case 'loginClaim': var b = claimLogin(); if (b) { SND.play('coin'); toast('🎁 ' + (b.coin ? '<i class="cn"></i>+' + b.coin + ' ' : '') + (b.kakera ? '🧩+' + b.kakera + ' ' : '') + (b.ticket ? '🎫+' + b.ticket : ''), true); } loginSheet(); renderTop(); roomDots(); renderTabs(); afterEvents(); break;
        case 'ach': SND.play('tap'); achSheet(); break;
        case 'setTitle': for (var i = 0; i < ACHS.length; i++) if (ACHS[i].id === k) S.title = ACHS[i].title; save(); SND.play('get'); achSheet(); renderTop(); break;
        case 'shop': SND.play('tap'); shopSheet(k || 'wall'); break;
        case 'buy': var r = buyRoom(k); if (!r.ok) { SND.play('bad'); toast(r.msg || 'かえないよ'); } else { SND.play(r.bought ? 'coin' : 'tap'); if (r.bought) toast('かったよ!おへやに かざったよ'); }
          roomKey = ''; shopSheet(k.indexOf('w_') === 0 ? 'wall' : 'item'); renderTop(); renderRoom(); renderPet(); afterEvents(); break;
        case 'settings': SND.play('tap'); settingsSheet(); break;
        case 'sound': S.set.sound = !S.set.sound; SND.setOn(S.set.sound); save(); SND.play('tap'); settingsSheet(); break;
        case 'help': helpSheet(); break;
        case 'exp': openSheet('<h3>📤 データを かきだす</h3><p class="note">この もじを ぜんぶ コピーして、べつの スマホの「よみこむ」に はりつけてね。</p><textarea class="ta" id="expTa" readonly>' + exportText() + '</textarea><button class="btn wide sub" type="button" data-act="copy" style="margin-top:8px">コピーする</button>', 'exp'); break;
        case 'copy': var ta = $('expTa'); ta.focus(); ta.select(); try { ta.setSelectionRange(0, 999999); } catch (e) {}
          var ok = false; try { ok = document.execCommand('copy'); } catch (e) {}
          if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(ta.value).then(function () { toast('コピーしたよ'); }, function () { if (!ok) toast('ながおし して コピーしてね'); });
          else toast(ok ? 'コピーしたよ' : 'ながおし して コピーしてね'); break;
        case 'imp': openSheet('<h3>📥 データを よみこむ</h3><p class="note">かきだした もじを はりつけて「よみこむ」を おしてね。いまの データは きえるよ。</p><textarea class="ta" id="impTa" placeholder="ここに はりつけ"></textarea><button class="btn wide" type="button" data-act="impGo" style="margin-top:8px">よみこむ</button>', 'imp'); break;
        case 'impGo': try { importText($('impTa').value); closeSheet(); roomKey = ''; petKey = ''; renderAll(); toast('よみこんだよ!'); SND.play('happy'); } catch (e) { toast('もじが ちがうみたい。もういちど コピーしてね'); SND.play('bad'); } break;
        case 'reset': confirmSheet('ほんとうに はじめから やりなおす?<br><small class="note">ずかんも なかまも ぜんぶ きえます</small>', 'やりなおす', 'reset2'); break;
        case 'reset2': confirmSheet('さいごの かくにん。ほんとうに けしても いい?', 'けす', 'reset3'); break;
        case 'reset3': try { localStorage.removeItem(SAVE_KEY); } catch (e) {} S = newState(); started = false; roomKey = ''; petKey = ''; closeSheet(); setTab('home'); renderAll(); startFlow(); break;
        case 'profile': SND.play('tap'); profileSheet(); break;
        case 'starter': var sid = +k; discover(sid); addEgg(sid); S.tut = 1; newDayCheck(); save(); $('sheet').querySelector('.sx').style.display = ''; closeSheet(); SND.play('happy'); renderAll(); if (S.login.pending) setTimeout(function () { claimLogin(); renderTop(); roomDots(); toast('🎁 はじめての プレゼント <i class="cn"></i>+' + LOGIN_BONUS[0].coin, true); afterEvents(); }, 600); break;
        case 'game': SND.play('tap'); Games.start(k); break;
        case 'pull': pull(false); break;
        case 'pullT': pull(true); break;
        case 'gclose': SND.play('tap'); gclose(); break;
        case 'zk': zf.kei = k; renderZukan(); break;
        case 'zr': zf.r = +k; renderZukan(); break;
        case 'zd': SND.play('tap'); zukanDetail(+k); break;
        case 'exch': var x = exchange(+k); if (!x.ok) { toast(x.msg); SND.play('bad'); } else { SND.play('hatch'); toast(x.isNew ? 'こうかん したよ!たまごが なかまに とどいた' : 'たまごが なかまに とどいたよ'); closeSheet(); afterEvents(); } break;
        case 'nd': SND.play('tap'); nakamaDetail(+k); break;
        case 'setActive': setActive(+k); SND.play('happy'); closeSheet(); toast('この こを そだてるよ!'); setTab('home'); roomKey = ''; petKey = ''; renderAll(); break;
        case 'tabiAsk': tabiUid = +k; confirmSheet('「' + esc(nm(petByUid(tabiUid))) + '」を たびに おくりだす?<br><small class="note">なかまから いなくなるけど、ずかんと スタンプに のこるよ</small>', 'いってらっしゃい', 'tabiGo'); break;
        case 'tabiGo': var pT = petByUid(tabiUid), sidT = pT.sid, shT = pT.shiny, peT = pT.pers, rr = tabidachi(tabiUid);
          if (rr) { SND.play('rare'); openSheet('<h3>✈️ いってらっしゃい!</h3><div class="big"><img src="' + fuwaURL(spById(sidT), { stage: 2, expr: 'happy', shiny: shT, pers: peT }) + '"></div><p style="text-align:center;font-weight:800">「また あおうね!」<br>🏅 きねんスタンプ と <i class="cn"></i>+500 🧩+30 🎫+1 を もらったよ</p><button class="btn wide" type="button" data-act="close">ありがとう</button>', 'tabi'); roomKey = ''; petKey = ''; renderAll(); afterEvents(); }
          break;
        case 'nickAsk': openSheet('<h3>✏️ なまえを つける</h3><p class="note">8もじ まで。からっぽに すると もとの なまえに もどるよ。</p><input id="nickIn" class="ta" style="height:52px;font-size:20px;font-family:inherit" maxlength="8" value="' + esc(petByUid(+k).nick || '') + '" placeholder="' + esc(spById(petByUid(+k).sid).name) + '"><button class="btn wide" type="button" data-act="nickGo" data-k="' + k + '" style="margin-top:10px">きめる</button>', 'nick'); break;
        case 'nickGo': var pn = petByUid(+k); if (pn) { pn.nick = String($('nickIn').value || '').replace(/[<>&"]/g, '').trim().slice(0, 8); save(); SND.play('happy'); toast(pn.nick ? '「' + esc(pn.nick) + '」に なったよ!' : 'もとの なまえに もどしたよ'); nakamaDetail(+k); renderNakama(); } break;
        case 'tutOk': S.tut = 99; save(); hideTut(); SND.play('happy'); break;
      }
    });
  }

  return { init: init, onGateClose: onGateClose, renderAll: renderAll, toast: toast, afterEvents: afterEvents, growCheck: growCheck, say: say, getTab: function () { return tab; } };
})();
window.UI = UI;
addEventListener('load', function () { UI.init(); });
