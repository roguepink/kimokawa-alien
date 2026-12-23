/* games.js — ミニゲーム(おやつキャッチ・あっちむいてぽん・ふうせんぽん・カードめくり) */
'use strict';

var Games = (function () {
  function $(id) { return document.getElementById(id); }
  var cur = null;   // いま あそんでいる ゲーム

  function petArt(expr) {
    var p = P();
    if (!p) return fuwaURL(spById(1), { stage: 0, expr: expr });
    var sp = spById(p.sid);
    if (p.stage < 0) return eggURL(sp, 0);
    return fuwaURL(sp, { stage: p.stage, shiny: p.shiny, pers: p.pers, form: p.form, expr: expr || '' });
  }
  function shell(title) {
    var m = $('mg');
    m.innerHTML = '<div class="mghead"><span id="mgL">' + title + '</span><span id="mgR"></span><button class="sx" type="button" id="mgX" aria-label="やめる">×</button></div><div class="mgarea" id="mgA"></div>';
    m.className = '';
    $('mgX').onclick = function () { SND.play('tap'); stop(); };
  }
  function stop() {
    if (cur && cur.end) cur.end();
    cur = null; $('mg').className = 'hidden'; $('mg').innerHTML = '';
    UI.renderAll(); UI.afterEvents(); setTimeout(UI.growCheck, 600);
  }
  function result(kind, title, line, coin, scoreForBest) {
    var rw = gameReward(kind, scoreForBest, coin), left = gameLeft();
    SND.play('coin');
    var o = document.createElement('div'); o.className = 'mgover';
    o.innerHTML = '<h2>' + title + '</h2><img src="' + petArt('happy') + '" style="width:150px"><p style="font-size:18px;font-weight:800;color:#6b2f7d">' + line + '</p>' +
      '<p style="font-size:26px;font-weight:900;color:#d98a00;margin:4px 0 4px"><i class="cn"></i> +' + rw.coin + '</p>' +
      '<p class="note" style="margin:0 0 14px">' + (rw.full ? 'ふわもちも喜んでいるよ!今日のごほうび あと' + left + '回' : '今日のごほうびはおしまい(コインは少しだけ)。また明日ね!') + '</p>' +
      '<div><button class="btn" type="button" id="mgAgain">もう一度</button> <button class="btn gray" type="button" id="mgEnd">おわる</button></div>';
    $('mgA').appendChild(o);
    $('mgAgain').onclick = function () { SND.play('tap'); start(kind); };
    $('mgEnd').onclick = function () { SND.play('tap'); stop(); };
  }
  function countdown(cb) {
    var o = document.createElement('div'); o.className = 'mgover'; o.style.background = 'rgba(255,240,248,.6)';
    var n = 3; o.innerHTML = '<h2 style="font-size:64px;color:#e0458b">3</h2>';
    $('mgA').appendChild(o); SND.play('tap');
    var iv = setInterval(function () {
      n--;
      if (n <= 0) { clearInterval(iv); if (o.parentNode) o.parentNode.removeChild(o); SND.play('pop'); cb(); return; }
      o.innerHTML = '<h2 style="font-size:64px;color:#e0458b">' + n + '</h2>'; SND.play('tap');
    }, 650);
    return function () { clearInterval(iv); };
  }

  /* ================= おやつ キャッチ ================= */
  var SWEETS = ['🍪', '🍓', '🍬', '🍩', '🧁', '🍮', '🍰'];
  var glyphCache = {};
  function glyph(ch) {   // 絵文字は 1回だけ 小さな canvas に かいて つかいまわす(iPhone で ずれないように 中心を はかりなおす)
    if (glyphCache[ch]) return glyphCache[ch];
    var c = document.createElement('canvas'), S2 = 96; c.width = c.height = S2;
    var x = c.getContext('2d'); x.font = '64px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'; x.textAlign = 'left'; x.textBaseline = 'middle';
    x.fillText(ch, 16, S2 / 2);
    try {
      var d = x.getImageData(0, 0, S2, S2).data, minX = S2, maxX = 0, minY = S2, maxY = 0, i, j;
      for (j = 0; j < S2; j++) for (i = 0; i < S2; i++) if (d[(j * S2 + i) * 4 + 3] > 20) { if (i < minX) minX = i; if (i > maxX) maxX = i; if (j < minY) minY = j; if (j > maxY) maxY = j; }
      if (maxX > minX) { var c2 = document.createElement('canvas'); c2.width = c2.height = S2; var x2 = c2.getContext('2d'); x2.drawImage(c, (S2 - (maxX + minX)) / 2, (S2 - (maxY + minY)) / 2); c = c2; }
    } catch (e) {}
    glyphCache[ch] = c; return c;
  }
  function startCatch() {
    shell('🍪 キャッチ');
    var A = $('mgA'), cv = document.createElement('canvas'); cv.id = 'mgc'; A.appendChild(cv);
    var ctx = cv.getContext('2d'), W = 360, H = 560, scale = 1, ox = 0, oy = 0;
    function fit() {
      var r = A.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 2);
      cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr);
      H = Math.max(420, Math.round(r.height / r.width * W)); scale = Math.min(cv.width / W, cv.height / H); ox = (cv.width - W * scale) / 2; oy = (cv.height - H * scale) / 2;
    }
    fit();
    var img = new Image(); img.src = petArt('happy');
    var g = { x: W / 2, score: 0, life: 3, t: 30, items: [], spawn: 0, run: false, raf: 0, last: 0, flash: 0, pops: [] };
    function toX(ev) { var r = cv.getBoundingClientRect(); return ((ev.clientX - r.left) * (cv.width / r.width) - ox) / scale; }
    cv.addEventListener('pointerdown', function (e) { g.x = toX(e); });
    cv.addEventListener('pointermove', function (e) { g.x = toX(e); });
    function key(e) { if (e.key === 'ArrowLeft') g.x -= 26; if (e.key === 'ArrowRight') g.x += 26; }
    addEventListener('keydown', key);
    function drawSpike(x, y, r) {
      ctx.save(); ctx.translate(x, y); ctx.fillStyle = '#7a5cc8'; ctx.strokeStyle = '#3e2a70'; ctx.lineWidth = 3; ctx.beginPath();
      for (var i = 0; i < 16; i++) { var a = i * Math.PI / 8, rr = i % 2 ? r * 0.62 : r; ctx[i ? 'lineTo' : 'moveTo'](Math.cos(a) * rr, Math.sin(a) * rr); }
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(-5, -3, 3.4, 0, 7); ctx.arc(5, -3, 3.4, 0, 7); ctx.fill();
      ctx.fillStyle = '#222'; ctx.beginPath(); ctx.arc(-4, -3, 1.6, 0, 7); ctx.arc(6, -3, 1.6, 0, 7); ctx.fill(); ctx.restore();
    }
    function frame(now) {
      if (!g.run) return;
      g.raf = requestAnimationFrame(frame);
      if (document.hidden) { g.last = now; return; }
      var dt = Math.min(0.05, (now - g.last) / 1000 || 0); g.last = now;
      g.t -= dt; var prog = 1 - Math.max(0, g.t) / 30;
      g.spawn -= dt;
      if (g.spawn <= 0) {
        g.spawn = 0.62 - prog * 0.3;
        var r = Math.random(), type = r < 0.08 ? 'star' : r < 0.2 + prog * 0.14 ? 'spike' : 'sweet';
        g.items.push({ x: 24 + Math.random() * (W - 48), y: -30, v: 150 + prog * 170 + Math.random() * 60, type: type, ch: type === 'star' ? '⭐' : pick(SWEETS), rot: Math.random() * 6 });
      }
      g.x = Math.max(36, Math.min(W - 36, g.x));
      var py = H - 70;
      for (var i = g.items.length - 1; i >= 0; i--) {
        var it = g.items[i]; it.y += it.v * dt; it.rot += dt * 2;
        if (Math.abs(it.x - g.x) < 48 && it.y > py - 50 && it.y < py + 14) {
          g.items.splice(i, 1);
          if (it.type === 'spike') { g.life--; g.flash = 0.3; SND.play('miss'); if (navigator.vibrate) try { navigator.vibrate(60); } catch (e) {} }
          else { var add = it.type === 'star' ? 3 : 1; g.score += add; SND.play(it.type === 'star' ? 'get' : 'pop'); g.pops.push({ x: it.x, y: py - 50, t: 0.7, s: '+' + add }); }
          continue;
        }
        if (it.y > H + 30) g.items.splice(i, 1);
      }
      for (i = g.pops.length - 1; i >= 0; i--) { g.pops[i].t -= dt; g.pops[i].y -= 40 * dt; if (g.pops[i].t <= 0) g.pops.splice(i, 1); }
      if (g.flash > 0) g.flash -= dt;
      // かく
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height);
      ctx.setTransform(scale, 0, 0, scale, ox, oy);
      var grd = ctx.createLinearGradient(0, 0, 0, H); grd.addColorStop(0, '#d6ecff'); grd.addColorStop(1, '#ffe6f2'); ctx.fillStyle = grd; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#ffd0e4'; ctx.fillRect(0, H - 26, W, 26);
      g.items.forEach(function (it) {
        if (it.type === 'spike') drawSpike(it.x, it.y, 18);
        else { ctx.save(); ctx.translate(it.x, it.y); ctx.rotate(Math.sin(it.rot) * 0.3); ctx.drawImage(glyph(it.ch), -22, -22, 44, 44); ctx.restore(); }
      });
      if (img.complete && img.naturalWidth) ctx.drawImage(img, g.x - 64, py - 84, 128, 128);
      ctx.font = 'bold 20px sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#e0458b';
      g.pops.forEach(function (p) { ctx.globalAlpha = Math.max(0, p.t / 0.7); ctx.fillText(p.s, p.x, p.y); }); ctx.globalAlpha = 1;
      if (g.flash > 0) { ctx.fillStyle = 'rgba(255,80,120,' + g.flash + ')'; ctx.fillRect(0, 0, W, H); }
      $('mgR').textContent = '❤️'.repeat ? ('❤️'.repeat(g.life) + '♡'.repeat(3 - g.life) + ' ⏱' + Math.ceil(Math.max(0, g.t)) + ' 🍪' + g.score) : (g.life + ' ' + Math.ceil(g.t) + ' ' + g.score);
      if (g.t <= 0 || g.life <= 0) {
        g.run = false;
        var coin = g.score;
        result('catch', g.life <= 0 ? 'おしまい!' : 'タイムアップ!', g.score + 'こキャッチ!' + (g.score > S.best.catch ? '<br>🎉 最高記録!' : ''), coin, g.score);
      }
    }
    var cd = countdown(function () { g.run = true; g.last = performance.now(); g.raf = requestAnimationFrame(frame); });
    $('mgR').textContent = '';
    cur = { end: function () { g.run = false; cancelAnimationFrame(g.raf); cd(); removeEventListener('keydown', key); } };
    // 最初の 1枚(カウントダウン中も 絵を 出す)
    img.onload = function () { if (!g.run) { ctx.setTransform(scale, 0, 0, scale, ox, oy); ctx.fillStyle = '#e8f3ff'; ctx.fillRect(0, 0, W, H); ctx.drawImage(img, g.x - 50, H - 136, 100, 100); } };
  }

  /* ================= あっちむいて ぽん ================= */
  var DIRS = { up: ['⬆️', 0, -34, 0], down: ['⬇️', 0, 22, 0], left: ['⬅️', -58, 0, -14], right: ['➡️', 58, 0, 14] };
  var OPP = { up: 'down', down: 'up', left: 'right', right: 'left' };
  function startLook() {
    shell('👉 あっちむいて');
    var A = $('mgA');
    A.innerHTML = '<div class="look"><div class="call" id="lkCall">じゅんび…</div><div class="timer"><i id="lkT" style="width:100%"></i></div><div class="lp" id="lkP"><img src="' + petArt('') + '"></div>' +
      '<div class="pad"><span></span><button type="button" data-d="up">↑</button><span></span><button type="button" data-d="left">←</button><span style="display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:800;color:#a0789f;text-align:center">おなじ<br>向き</span><button type="button" data-d="right">→</button><span></span><button type="button" data-d="down">↓</button><span></span></div></div>';
    var g = { score: 0, life: 3, dir: '', want: '', open: false, limit: 1.7, t0: 0, timer: 0, to: [], dead: false };
    function L() { $('mgR').textContent = '❤️'.repeat(g.life) + '♡'.repeat(3 - g.life) + ' ⭐' + g.score; }
    function later(f, ms) { g.to.push(setTimeout(f, ms)); }
    function setPose(d) { var p = $('lkP'); if (!p) return; var q = d ? DIRS[d] : [0, 0, 0, 0]; p.style.transform = 'translate(' + q[1] + 'px,' + q[2] + 'px) rotate(' + q[3] + 'deg)'; }
    function round() {
      if (g.dead) return;
      setPose(''); g.open = false; $('lkCall').textContent = 'あっちむいて…'; $('lkCall').style.color = '#e0458b';
      later(function () {
        var ks = ['up', 'down', 'left', 'right']; g.dir = pick(ks);
        var rev = g.score >= 6 && Math.random() < 0.28; g.want = rev ? OPP[g.dir] : g.dir;
        $('lkCall').textContent = rev ? 'はんたい!' : 'ぽん!'; $('lkCall').style.color = rev ? '#8f72f0' : '#e0458b';
        setPose(g.dir); SND.play('pop'); g.open = true; g.t0 = performance.now();
        tickT();
      }, 520 + Math.random() * 380);
    }
    function tickT() {
      if (!g.open || g.dead) return;
      var left = 1 - (performance.now() - g.t0) / 1000 / g.limit;
      var t = $('lkT'); if (t) t.style.width = Math.max(0, left * 100) + '%';
      if (left <= 0) { judge(null); return; }
      g.timer = requestAnimationFrame(tickT);
    }
    function judge(d) {
      if (!g.open) return; g.open = false; cancelAnimationFrame(g.timer);
      if (d === g.want) { g.score++; SND.play('get'); $('lkCall').textContent = pick(['あたり!', 'すごい!', 'はやい!']); g.limit = Math.max(0.62, g.limit * 0.94); }
      else { g.life--; SND.play('miss'); $('lkCall').textContent = d ? 'ざんねん!' : 'おそい〜!'; }
      L();
      if (g.life <= 0) { g.dead = true; later(function () { result('look', 'おしまい!', g.score + '回せいかい!' + (g.score > S.best.look ? '<br>🎉 最高記録!' : ''), g.score * 3, g.score); }, 700); return; }
      later(round, 650);
    }
    A.querySelector('.pad').addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; judge(b.getAttribute('data-d')); });
    function key(e) { var m = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right' }[e.key]; if (m) judge(m); }
    addEventListener('keydown', key);
    L();
    var cd = countdown(round);
    cur = { end: function () { g.dead = true; g.open = false; cancelAnimationFrame(g.timer); g.to.forEach(clearTimeout); cd(); removeEventListener('keydown', key); } };
  }

  /* ================= カード めくり ================= */
  function startCard() {
    shell('🃏 カード');
    var owned = Object.keys(S.owned).map(Number), ids = [];   // 図鑑にいる子だけ(まだ会っていない子は出さない)
    while (owned.length && ids.length < 8) ids.push(owned.splice(rnd(owned.length), 1)[0]);
    var FILL = ['🍓', '🍩', '🍙', '🍰', '🍬', '🍮', '🧁', '🍪'], fi = 0;
    while (ids.length < 8) ids.push('f' + (fi++));
    var deck = ids.concat(ids);
    for (var i = deck.length - 1; i > 0; i--) { var j = rnd(i + 1), t = deck[i]; deck[i] = deck[j]; deck[j] = t; }
    var A = $('mgA'), h = '<div class="cgrid">';
    deck.forEach(function (id, n) {
      var face;
      if (typeof id === 'string') face = '<span class="cfood">' + FILL[+id.slice(1)] + '</span>';
      else { var sp = spById(id), o = S.owned[id], st = o.raised[2] ? 2 : o.raised[1] ? 1 : 0, fm = o.forms ? Object.keys(o.forms)[0] : ''; face = '<img src="' + fuwaURL(sp, { stage: st, form: st === 2 ? fm : '' }) + '">'; }
      h += '<div class="cd" data-n="' + n + '"><div class="in"><div class="bk">🥚</div><div class="fr">' + face + '</div></div></div>';
    });
    A.innerHTML = h + '</div>';
    var g = { open: [], done: 0, miss: 0, t: 60, lock: false, iv: 0, over: false, startAt: 0, peek: true };
    function L() { $('mgR').textContent = '⏱' + Math.ceil(g.t) + ' ❌' + g.miss; }
    function finish(win) {
      if (g.over) return; g.over = true; clearInterval(g.iv);
      if (win) { var coin = 20 + Math.ceil(g.t / 4) + Math.max(0, 10 - g.miss); result('card', 'クリア!', 'まちがい ' + g.miss + '回・のこり ' + Math.ceil(g.t) + '秒' + (g.miss < S.best.card ? '<br>🎉 最高記録!' : ''), coin, g.miss); }
      else result('card', 'タイムアップ!', (g.done / 2) + '組見つけたよ', g.done, 99);
    }
    var cards = A.querySelectorAll('.cd');
    // はじめに 1.6びょう だけ ぜんぶ みせる
    for (i = 0; i < cards.length; i++) cards[i].classList.add('fl');
    var peekT = setTimeout(function () { for (var k = 0; k < cards.length; k++) cards[k].classList.remove('fl'); g.peek = false; g.iv = setInterval(function () { g.t -= 0.25; L(); if (g.t <= 0) finish(false); }, 250); }, 1600);
    A.querySelector('.cgrid').addEventListener('click', function (e) {
      var c = e.target.closest('.cd'); if (!c || g.lock || g.peek || g.over || c.classList.contains('fl')) return;
      c.classList.add('fl'); SND.play('tap'); g.open.push(c);
      if (g.open.length === 2) {
        var a = g.open[0], b = g.open[1]; g.lock = true;
        if (deck[+a.getAttribute('data-n')] === deck[+b.getAttribute('data-n')]) {
          setTimeout(function () { a.classList.add('ok'); b.classList.add('ok'); SND.play('get'); g.open = []; g.lock = false; g.done += 2; if (g.done === 16) finish(true); }, 300);
        } else {
          g.miss++; L();
          setTimeout(function () { a.classList.remove('fl'); b.classList.remove('fl'); g.open = []; g.lock = false; }, 750);
        }
      }
    });
    L();
    cur = { end: function () { g.over = true; clearInterval(g.iv); clearTimeout(peekT); } };
  }


  /* ================= ふうせん ぽん ================= */
  var BCOL = [['pink', 'ピンク', '#ff6fa8'], ['blue', '水色', '#3fb4ff'], ['purple', 'むらさき', '#a07cff'], ['green', 'みどり', '#3fc27a']];   // 金のふうせんと まちがえないよう 黄色は使わない
  function startBalloon() {
    shell('🎈 ふうせん');
    var A = $('mgA'), cv = document.createElement('canvas'); cv.id = 'mgc'; A.appendChild(cv);
    var call = document.createElement('div');
    call.style.cssText = 'position:absolute;left:0;right:0;top:8px;text-align:center;font-weight:900;font-size:18px;color:#6b2f7d;pointer-events:none';
    A.appendChild(call);
    var ctx = cv.getContext('2d'), W = 360, H = 560, scale = 1, ox = 0, oy = 0;
    var r0 = A.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = Math.round(r0.width * dpr); cv.height = Math.round(r0.height * dpr);
    H = Math.max(420, Math.round(r0.height / r0.width * W)); scale = Math.min(cv.width / W, cv.height / H); ox = (cv.width - W * scale) / 2; oy = (cv.height - H * scale) / 2;
    var img = new Image(); img.src = petArt('happy');
    var g = { score: 0, life: 3, t: 30, items: [], spawn: 0, run: false, raf: 0, last: 0, target: 0, change: 8, pops: [], flash: 0 };
    function setTarget() { var n = g.target; while (n === g.target) n = rnd(4); g.target = n; call.innerHTML = '<span style="display:inline-block;background:#fff;border-radius:16px;padding:5px 12px;box-shadow:0 2px 6px rgba(120,60,120,.18)"><b style="display:inline-block;background:' + BCOL[n][2] + ';color:#fff;border-radius:10px;padding:1px 10px;margin-right:4px">' + BCOL[n][1] + '</b>のふうせんだけ わってね</span>'; }
    g.target = rnd(4); setTarget();
    function hit(ev) {
      if (!g.run) return;
      var r = cv.getBoundingClientRect(), x = ((ev.clientX - r.left) * (cv.width / r.width) - ox) / scale, y = ((ev.clientY - r.top) * (cv.height / r.height) - oy) / scale;
      for (var i = g.items.length - 1; i >= 0; i--) {
        var b = g.items[i], dx = x - b.x, dy = y - b.y;
        if (dx * dx + dy * dy < (b.r + 10) * (b.r + 10)) {
          g.items.splice(i, 1);
          if (b.gold || b.c === g.target) { var add = b.gold ? 3 : 1; g.score += add; SND.play(b.gold ? 'get' : 'pop'); g.pops.push({ x: b.x, y: b.y, t: 0.6, s: '+' + add, c: '#e0458b' }); }
          else { g.life--; g.flash = 0.3; SND.play('miss'); g.pops.push({ x: b.x, y: b.y, t: 0.6, s: 'ちがう!', c: '#8f72f0' }); }
          return;
        }
      }
    }
    cv.addEventListener('pointerdown', hit);
    function drawB(b) {
      var col = b.gold ? '#ffc81e' : BCOL[b.c][2];
      if (b.gold) { ctx.save(); ctx.fillStyle = 'rgba(255,230,120,.45)'; ctx.beginPath(); ctx.arc(b.x, b.y, b.r * 1.55, 0, 7); ctx.fill(); ctx.restore(); }
      ctx.strokeStyle = 'rgba(120,90,130,.5)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(b.x, b.y + b.r * 1.1);
      ctx.quadraticCurveTo(b.x + Math.sin(b.ph) * 8, b.y + b.r * 1.8, b.x, b.y + b.r * 2.5); ctx.stroke();
      ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(b.x - 5, b.y + b.r * 1.16); ctx.lineTo(b.x + 5, b.y + b.r * 1.16); ctx.lineTo(b.x, b.y + b.r * 0.98); ctx.fill();
      ctx.beginPath(); ctx.ellipse ? ctx.ellipse(b.x, b.y, b.r, b.r * 1.15, 0, 0, 7) : ctx.arc(b.x, b.y, b.r, 0, 7); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.beginPath(); ctx.arc(b.x - b.r * 0.35, b.y - b.r * 0.4, b.r * 0.22, 0, 7); ctx.fill();
      if (b.gold) { ctx.strokeStyle = '#c98a00'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse ? ctx.ellipse(b.x, b.y, b.r, b.r * 1.15, 0, 0, 7) : ctx.arc(b.x, b.y, b.r, 0, 7); ctx.stroke(); ctx.fillStyle = '#fff'; ctx.font = 'bold 24px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('★', b.x, b.y + 8); }
    }
    function frame(now) {
      if (!g.run) return;
      g.raf = requestAnimationFrame(frame);
      var dt = Math.min(0.05, (now - g.last) / 1000 || 0); g.last = now;
      g.t -= dt; g.change -= dt; var prog = 1 - Math.max(0, g.t) / 30;
      if (g.change <= 0) { g.change = 7 + Math.random() * 3; setTarget(); SND.play('tap'); }
      g.spawn -= dt;
      if (g.spawn <= 0) {
        g.spawn = 0.5 - prog * 0.22;
        var want = Math.random() < 0.3 ? g.target : rnd(4);
        g.items.push({ x: 34 + Math.random() * (W - 68), y: H + 40, r: 24 + Math.random() * 8, v: 70 + prog * 90 + Math.random() * 30, c: want, gold: Math.random() < 0.05, ph: Math.random() * 6 });
      }
      for (var i = g.items.length - 1; i >= 0; i--) { var b = g.items[i]; b.y -= b.v * dt; b.ph += dt * 2; b.x += Math.sin(b.ph) * 12 * dt; if (b.y < -60) g.items.splice(i, 1); }
      for (i = g.pops.length - 1; i >= 0; i--) { g.pops[i].t -= dt; g.pops[i].y -= 30 * dt; if (g.pops[i].t <= 0) g.pops.splice(i, 1); }
      if (g.flash > 0) g.flash -= dt;
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height); ctx.setTransform(scale, 0, 0, scale, ox, oy);
      var grd = ctx.createLinearGradient(0, 0, 0, H); grd.addColorStop(0, '#bfe6ff'); grd.addColorStop(1, '#fff0f7'); ctx.fillStyle = grd; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = 'rgba(255,255,255,.85)'; [[60, 120], [270, 200], [150, 330]].forEach(function (c) { ctx.beginPath(); ctx.arc(c[0], c[1], 18, 0, 7); ctx.arc(c[0] + 20, c[1] - 8, 22, 0, 7); ctx.arc(c[0] + 42, c[1], 16, 0, 7); ctx.fill(); });
      if (img.complete && img.naturalWidth) ctx.drawImage(img, W / 2 - 50, H - 104, 100, 100);
      g.items.forEach(drawB);
      ctx.font = 'bold 20px sans-serif'; ctx.textAlign = 'center';
      g.pops.forEach(function (p) { ctx.globalAlpha = Math.max(0, p.t / 0.6); ctx.fillStyle = p.c; ctx.fillText(p.s, p.x, p.y); }); ctx.globalAlpha = 1;
      if (g.flash > 0) { ctx.fillStyle = 'rgba(160,120,255,' + g.flash + ')'; ctx.fillRect(0, 0, W, H); }
      $('mgR').textContent = '❤️'.repeat(g.life) + '♡'.repeat(3 - g.life) + ' ⏱' + Math.ceil(Math.max(0, g.t)) + ' 🎈' + g.score;
      if (g.t <= 0 || g.life <= 0) {
        g.run = false; call.innerHTML = '';
        result('balloon', g.life <= 0 ? 'おしまい!' : 'タイムアップ!', g.score + 'こわったよ!' + (g.score > (S.best.balloon || 0) ? '<br>🎉 最高記録!' : ''), g.score * 2, g.score);
      }
    }
    var cd = countdown(function () { g.run = true; g.last = performance.now(); g.raf = requestAnimationFrame(frame); });
    cur = { end: function () { g.run = false; cancelAnimationFrame(g.raf); cd(); } };
  }

  function start(kind) {
    if (cur && cur.end) cur.end(); cur = null;
    if (kind === 'catch') startCatch(); else if (kind === 'look') startLook(); else if (kind === 'balloon') startBalloon(); else startCard();
  }
  return { start: start, stop: stop };
})();
