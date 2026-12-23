/* games.js — ミニゲーム(UFO牛キャッチ・あっちむいてビーム・隕石つぶし・目玉めくり・ゲロ受け止め・人間に変装) */
'use strict';

var Games = (function () {
  function $(id) { return document.getElementById(id); }
  var cur = null;   // いま あそんでいる ゲーム

  function petArt(expr, look) {
    var p = P();
    if (!p) return fuwaURL(spById(1), { stage: 0, expr: expr, look: look });
    var sp = spById(p.sid);
    if (p.stage < 0) return eggURL(sp, 0);
    return fuwaURL(sp, { stage: p.stage, shiny: p.shiny, pers: p.pers, form: p.form, lv: p.lv || 1, expr: expr || '', look: look || '' });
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
    o.innerHTML = '<h2>' + title + '</h2><img src="' + petArt('happy') + '" style="width:150px"><p style="font-size:18px;font-weight:800;color:#3a2450">' + line + '</p>' +
      '<p style="font-size:26px;font-weight:900;color:#d98a00;margin:4px 0 4px"><i class="cn"></i> +' + rw.coin + '</p>' +
      '<p class="note" style="margin:0 0 14px">' + (rw.full ? 'エイリアンも大よろこび(ちょっと騒がしい)!今日のごほうび あと' + left + '回' : '今日のごほうびはおしまい(コインは少しだけ)。また明日ね!') + '</p>' +
      '<div><button class="btn" type="button" id="mgAgain">もう一度</button> <button class="btn gray" type="button" id="mgEnd">おわる</button></div>';
    $('mgA').appendChild(o);
    $('mgAgain').onclick = function () { SND.play('tap'); start(kind); };
    $('mgEnd').onclick = function () { SND.play('tap'); stop(); };
  }
  function countdown(cb) {
    var o = document.createElement('div'); o.className = 'mgover'; o.style.background = 'rgba(20,10,40,.45)';
    var n = 3; o.innerHTML = '<h2 style="font-size:64px;color:#c8ff3a">3</h2>';
    $('mgA').appendChild(o); SND.play('tap');
    var iv = setInterval(function () {
      n--;
      if (n <= 0) { clearInterval(iv); if (o.parentNode) o.parentNode.removeChild(o); SND.play('pop'); cb(); return; }
      o.innerHTML = '<h2 style="font-size:64px;color:#c8ff3a">' + n + '</h2>'; SND.play('tap');
    }, 650);
    return function () { clearInterval(iv); };
  }

  /* ================= UFO 牛キャッチ ================= */
  var SWEETS = ['🐄', '🧦', '🐄', '🔋', '🐔', '🥫', '🐄'];
  var STARS = []; for (var si = 0; si < 40; si++) STARS.push([Math.random() * 360, Math.random() * 700, Math.random() * 1.6 + 0.4]);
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
    shell('🛸 牛キャッチ');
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
    function drawSpike(x, y, r) {   // 隕石(よける)
      ctx.save(); ctx.translate(x, y);
      var fl = ctx.createLinearGradient(0, -r * 3, 0, 0); fl.addColorStop(0, 'rgba(255,120,40,0)'); fl.addColorStop(1, 'rgba(255,150,40,.9)');
      ctx.fillStyle = fl; ctx.beginPath(); ctx.moveTo(-r * 0.8, -r * 0.2); ctx.lineTo(0, -r * 3.2); ctx.lineTo(r * 0.8, -r * 0.2); ctx.fill();
      ctx.fillStyle = '#7a6a70'; ctx.strokeStyle = '#3a2a3a'; ctx.lineWidth = 3; ctx.beginPath();
      for (var i = 0; i < 9; i++) { var a = i * Math.PI * 2 / 9, rr = r * (i % 2 ? 0.86 : 1); ctx[i ? 'lineTo' : 'moveTo'](Math.cos(a) * rr, Math.sin(a) * rr); }
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#5a4a52'; ctx.beginPath(); ctx.arc(-5, -3, 4, 0, 7); ctx.arc(6, 5, 3, 0, 7); ctx.fill(); ctx.restore();
    }
    function drawUfo(x, y) {   // 光線を 上に 出す UFO(中に エイリアン)
      var bm = ctx.createLinearGradient(0, y - 120, 0, y - 10); bm.addColorStop(0, 'rgba(200,255,90,0)'); bm.addColorStop(1, 'rgba(200,255,90,.45)');
      ctx.fillStyle = bm; ctx.beginPath(); ctx.moveTo(x - 22, y - 14); ctx.lineTo(x - 56, y - 130); ctx.lineTo(x + 56, y - 130); ctx.lineTo(x + 22, y - 14); ctx.fill();
      ctx.save(); ctx.beginPath(); ctx.arc(x, y - 6, 34, Math.PI, 0); ctx.closePath(); ctx.fillStyle = 'rgba(190,240,255,.55)'; ctx.fill(); ctx.clip();
      if (img.complete && img.naturalWidth) ctx.drawImage(img, x - 34, y - 48, 68, 68);
      ctx.restore();
      ctx.strokeStyle = '#3a2450'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y - 6, 34, Math.PI, 0); ctx.stroke();
      ctx.fillStyle = '#9aa6b8'; ctx.beginPath(); ctx.ellipse ? ctx.ellipse(x, y + 4, 66, 17, 0, 0, 7) : ctx.arc(x, y + 4, 40, 0, 7); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#c8ff3a'; for (var k = -2; k <= 2; k++) { ctx.beginPath(); ctx.arc(x + k * 24, y + 8, 4.2, 0, 7); ctx.fill(); }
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
        var r = Math.random(), type = r < 0.08 ? 'star' : r < 0.2 + prog * 0.14 ? 'spike' : 'sweet';   // ⭐=+3、隕石=よける
        g.items.push({ x: 24 + Math.random() * (W - 48), y: -30, v: 150 + prog * 170 + Math.random() * 60, type: type, ch: type === 'star' ? '⭐' : pick(SWEETS), rot: Math.random() * 6 });
      }
      g.x = Math.max(60, Math.min(W - 60, g.x));
      var py = H - 56;
      for (var i = g.items.length - 1; i >= 0; i--) {
        var it = g.items[i]; it.y += it.v * dt; it.rot += dt * 2;
        if (Math.abs(it.x - g.x) < (it.type === 'spike' ? 46 : 58) && it.y > py - 46 && it.y < py + 12) {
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
      var grd = ctx.createLinearGradient(0, 0, 0, H); grd.addColorStop(0, '#0e0a2a'); grd.addColorStop(1, '#3a1d5c'); ctx.fillStyle = grd; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#fff'; STARS.forEach(function (st) { if (st[1] < H) { ctx.globalAlpha = 0.5 + Math.sin(now / 400 + st[0]) * 0.4; ctx.fillRect(st[0], st[1], st[2], st[2]); } }); ctx.globalAlpha = 1;
      ctx.fillStyle = '#2f6a2a'; ctx.fillRect(0, H - 18, W, 18);
      g.items.forEach(function (it) {
        if (it.type === 'spike') drawSpike(it.x, it.y, 18);
        else { ctx.save(); ctx.translate(it.x, it.y); ctx.rotate(Math.sin(it.rot) * 0.3); ctx.drawImage(glyph(it.ch), -22, -22, 44, 44); ctx.restore(); }
      });
      drawUfo(g.x, py);
      ctx.font = 'bold 20px sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#c8ff3a';
      g.pops.forEach(function (p) { ctx.globalAlpha = Math.max(0, p.t / 0.7); ctx.fillText(p.s, p.x, p.y); }); ctx.globalAlpha = 1;
      if (g.flash > 0) { ctx.fillStyle = 'rgba(255,80,120,' + g.flash + ')'; ctx.fillRect(0, 0, W, H); }
      $('mgR').textContent = '❤️'.repeat ? ('❤️'.repeat(g.life) + '♡'.repeat(3 - g.life) + ' ⏱' + Math.ceil(Math.max(0, g.t)) + ' 🐄' + g.score) : (g.life + ' ' + Math.ceil(g.t) + ' ' + g.score);
      if (g.t <= 0 || g.life <= 0) {
        g.run = false;
        var coin = g.score;
        result('catch', g.life <= 0 ? 'おしまい!' : 'タイムアップ!', g.score + '点 キャッチ!' + (g.score > S.best.catch ? '<br>🎉 最高記録!' : ''), coin, g.score);
      }
    }
    var cd = countdown(function () { g.run = true; g.last = performance.now(); g.raf = requestAnimationFrame(frame); });
    $('mgR').textContent = '';
    cur = { end: function () { g.run = false; cancelAnimationFrame(g.raf); cd(); removeEventListener('keydown', key); } };
    // 最初の 1枚(カウントダウン中も 絵を 出す)
    img.onload = function () { if (!g.run) { ctx.setTransform(scale, 0, 0, scale, ox, oy); ctx.fillStyle = '#1a1040'; ctx.fillRect(0, 0, W, H); drawUfo(g.x, H - 56); } };
  }

  /* ================= あっちむいて ビーム ================= */
  var DIRS = { up: ['⬆️', 0, -34, 0], down: ['⬇️', 0, 22, 0], left: ['⬅️', -58, 0, -14], right: ['➡️', 58, 0, 14] };
  var OPP = { up: 'down', down: 'up', left: 'right', right: 'left' };
  function startLook() {
    shell('👁️ あっちむいて');
    var A = $('mgA');
    A.innerHTML = '<div class="look"><div class="call" id="lkCall">準備…</div><div class="timer"><i id="lkT" style="width:100%"></i></div><div class="lp" id="lkP"><img src="' + petArt('') + '"></div>' +
      '<div class="pad"><span></span><button type="button" data-d="up">↑</button><span></span><button type="button" data-d="left">←</button><span style="display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:800;color:#7a6a9a;text-align:center">ビームと<br>同じ向き</span><button type="button" data-d="right">→</button><span></span><button type="button" data-d="down">↓</button><span></span></div></div>';
    var g = { score: 0, life: 3, dir: '', want: '', open: false, limit: 1.7, t0: 0, timer: 0, to: [], dead: false };
    var LOOKS = { '': petArt('') }; ['up', 'down', 'left', 'right'].forEach(function (d) { LOOKS[d] = petArt('', d); var pre = new Image(); pre.src = LOOKS[d]; });   // 目が ビームの 向きを 見る
    function L() { $('mgR').textContent = '❤️'.repeat(g.life) + '♡'.repeat(3 - g.life) + ' ⭐' + g.score; }
    function later(f, ms) { g.to.push(setTimeout(f, ms)); }
    function setPose(d) {   // 横に うごく はばは 画面の はばに 合わせる(320 でも はみ出さない)
      var p = $('lkP'); if (!p) return; var q = d ? DIRS[d] : [0, 0, 0, 0], im = p.querySelector('img');
      var room = Math.max(0, ((A.clientWidth || 360) - (im ? im.offsetWidth : 150)) / 2 - 8), dx = Math.max(-room, Math.min(room, q[1]));
      p.style.transform = 'translate(' + dx + 'px,' + q[2] + 'px) rotate(' + q[3] + 'deg)';
      p.className = 'lp' + (d ? ' beam-' + d : '');
      if (im) im.src = LOOKS[d || ''];
    }
    function round() {
      if (g.dead) return;
      setPose(''); g.open = false; $('lkCall').textContent = 'あっちむいて…'; $('lkCall').style.color = '#d6249f';
      later(function () {
        var ks = ['up', 'down', 'left', 'right']; g.dir = pick(ks);
        var rev = g.score >= 6 && Math.random() < 0.28; g.want = rev ? OPP[g.dir] : g.dir;
        $('lkCall').textContent = rev ? 'はんたい!' : 'ビーム!'; $('lkCall').style.color = rev ? '#8f72f0' : '#d6249f';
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
      if (d === g.want) { g.score++; SND.play('get'); $('lkCall').textContent = pick(['あたり!', 'すごい!', 'はやい!', 'ピピッ!']); g.limit = Math.max(0.62, g.limit * 0.94); }
      else { g.life--; SND.play('miss'); $('lkCall').textContent = d ? 'ざんねん!' : 'おそい〜!'; }
      L();
      if (g.life <= 0) { g.dead = true; later(function () { result('look', 'おしまい!', g.score + '回正解!' + (g.score > S.best.look ? '<br>🎉 最高記録!' : ''), g.score * 3, g.score); }, 700); return; }
      later(round, 650);
    }
    A.querySelector('.pad').addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; judge(b.getAttribute('data-d')); });
    function key(e) { var m = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right' }[e.key]; if (m) judge(m); }
    addEventListener('keydown', key);
    L();
    var cd = countdown(round);
    cur = { end: function () { g.dead = true; g.open = false; cancelAnimationFrame(g.timer); g.to.forEach(clearTimeout); cd(); removeEventListener('keydown', key); } };
  }

  /* ================= 目玉 めくり ================= */
  function startCard() {
    shell('👀 目玉めくり');
    var owned = Object.keys(S.owned).map(Number), ids = [];   // 図鑑にいる子だけ(まだ会っていない子は出さない)
    while (owned.length && ids.length < 8) ids.push(owned.splice(rnd(owned.length), 1)[0]);
    var fi = 0;   // 足りない ぶんは エイリアンの 部品(目玉の 色ちがい など)
    while (ids.length < 8) ids.push('f' + (fi++));
    var deck = ids.concat(ids);
    for (var i = deck.length - 1; i > 0; i--) { var j = rnd(i + 1), t = deck[i]; deck[i] = deck[j]; deck[j] = t; }
    var A = $('mgA'), h = '<div class="cgrid">';
    deck.forEach(function (id, n) {
      var face;
      if (typeof id === 'string') face = '<img class="cfood" src="' + svgURL(partSVG(+id.slice(1))) + '" alt="">';
      else { var sp = spById(id), o = S.owned[id], st = o.raised[2] ? 2 : o.raised[1] ? 1 : 0, fm = o.forms ? Object.keys(o.forms)[0] : ''; face = '<img src="' + fuwaURL(sp, { stage: st, form: st === 2 ? fm : '' }) + '">'; }
      h += '<div class="cd" data-n="' + n + '"><div class="in"><div class="bk"><svg viewBox="0 0 40 40" width="70%"><ellipse cx="20" cy="20" rx="17" ry="13" fill="#fff" stroke="#3a2450" stroke-width="2.4"/><circle cx="20" cy="20" r="8" fill="#9ae23a"/><circle cx="20" cy="20" r="4" fill="#2a1638"/><circle cx="17" cy="17" r="2" fill="#fff"/></svg></div><div class="fr">' + face + '</div></div></div>';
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


  /* ================= 隕石 つぶし ================= */
  var BCOL = [['pink', 'ピンク', '#ff4fb8'], ['blue', '水色', '#2fb8ff'], ['purple', 'むらさき', '#9a6bff'], ['green', 'みどり', '#3fd06a']];   // 金の隕石と まちがえないよう 黄色は使わない
  function startBalloon() {
    shell('☄️ 隕石つぶし');
    var A = $('mgA'), cv = document.createElement('canvas'); cv.id = 'mgc'; A.appendChild(cv);
    var call = document.createElement('div');
    call.style.cssText = 'position:absolute;left:0;right:0;top:8px;text-align:center;font-weight:900;font-size:18px;color:#3a2450;pointer-events:none';
    A.appendChild(call);
    var ctx = cv.getContext('2d'), W = 360, H = 560, scale = 1, ox = 0, oy = 0;
    var r0 = A.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = Math.round(r0.width * dpr); cv.height = Math.round(r0.height * dpr);
    H = Math.max(420, Math.round(r0.height / r0.width * W)); scale = Math.min(cv.width / W, cv.height / H); ox = (cv.width - W * scale) / 2; oy = (cv.height - H * scale) / 2;
    var img = new Image(); img.src = petArt('happy');
    var g = { score: 0, life: 3, t: 30, items: [], spawn: 0, run: false, raf: 0, last: 0, target: 0, change: 8, pops: [], flash: 0 };
    function setTarget() { var n = g.target; while (n === g.target) n = rnd(4); g.target = n; call.innerHTML = '<span style="display:inline-block;background:#fff;border-radius:16px;padding:5px 12px;box-shadow:0 2px 6px rgba(120,60,120,.18)"><b style="display:inline-block;background:' + BCOL[n][2] + ';color:#fff;border-radius:10px;padding:1px 10px;margin-right:4px">' + BCOL[n][1] + '</b>の隕石だけ つぶしてね</span>'; }
    g.target = rnd(4); setTarget();
    function hit(ev) {
      if (!g.run) return;
      var r = cv.getBoundingClientRect(), x = ((ev.clientX - r.left) * (cv.width / r.width) - ox) / scale, y = ((ev.clientY - r.top) * (cv.height / r.height) - oy) / scale;
      for (var i = g.items.length - 1; i >= 0; i--) {
        var b = g.items[i], dx = x - b.x, dy = y - b.y;
        if (dx * dx + dy * dy < (b.r + 10) * (b.r + 10)) {
          g.items.splice(i, 1);
          if (b.gold || b.c === g.target) { var add = b.gold ? 3 : 1; g.score += add; SND.play(b.gold ? 'get' : 'pop'); g.pops.push({ x: b.x, y: b.y, t: 0.6, s: '+' + add, c: '#c8ff3a' }); }
          else { g.life--; g.flash = 0.3; SND.play('miss'); g.pops.push({ x: b.x, y: b.y, t: 0.6, s: 'ちがう!', c: '#ff8aa8' }); }
          return;
        }
      }
    }
    cv.addEventListener('pointerdown', hit);
    function drawB(b) {   // 色つきの 隕石(上に しっぽ)
      var col = b.gold ? '#ffc81e' : BCOL[b.c][2], r = b.r;
      var tl = ctx.createLinearGradient(0, b.y - r * 3, 0, b.y); tl.addColorStop(0, 'rgba(255,255,255,0)'); tl.addColorStop(1, col);
      ctx.globalAlpha = 0.75; ctx.fillStyle = tl; ctx.beginPath(); ctx.moveTo(b.x - r * 0.75, b.y - r * 0.2); ctx.lineTo(b.x + Math.sin(b.ph) * 6, b.y - r * 3.1); ctx.lineTo(b.x + r * 0.75, b.y - r * 0.2); ctx.fill(); ctx.globalAlpha = 1;
      ctx.fillStyle = col; ctx.strokeStyle = 'rgba(40,20,60,.8)'; ctx.lineWidth = 3; ctx.beginPath();
      for (var i = 0; i < 10; i++) { var a = i * Math.PI / 5 + b.ph * 0.2, rr = r * (i % 2 ? 0.88 : 1); ctx[i ? 'lineTo' : 'moveTo'](b.x + Math.cos(a) * rr, b.y + Math.sin(a) * rr); }
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(0,0,0,.22)'; ctx.beginPath(); ctx.arc(b.x - r * 0.3, b.y + r * 0.1, r * 0.22, 0, 7); ctx.arc(b.x + r * 0.35, b.y - r * 0.25, r * 0.16, 0, 7); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.beginPath(); ctx.arc(b.x - r * 0.35, b.y - r * 0.4, r * 0.18, 0, 7); ctx.fill();
      if (b.gold) { ctx.fillStyle = '#fff'; ctx.font = 'bold 24px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('★', b.x, b.y + 8); }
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
        g.items.push({ x: 34 + Math.random() * (W - 68), y: -40, r: 24 + Math.random() * 8, v: 70 + prog * 90 + Math.random() * 30, c: want, gold: Math.random() < 0.05, ph: Math.random() * 6 });
      }
      for (var i = g.items.length - 1; i >= 0; i--) { var b = g.items[i]; b.y += b.v * dt; b.ph += dt * 2; b.x += Math.sin(b.ph) * 12 * dt; if (b.y > H - 90) g.items.splice(i, 1); }
      for (i = g.pops.length - 1; i >= 0; i--) { g.pops[i].t -= dt; g.pops[i].y -= 30 * dt; if (g.pops[i].t <= 0) g.pops.splice(i, 1); }
      if (g.flash > 0) g.flash -= dt;
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height); ctx.setTransform(scale, 0, 0, scale, ox, oy);
      var grd = ctx.createLinearGradient(0, 0, 0, H); grd.addColorStop(0, '#1a1048'); grd.addColorStop(1, '#5a2a7a'); ctx.fillStyle = grd; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#fff'; STARS.forEach(function (st) { if (st[1] < H) ctx.fillRect(st[0], st[1], st[2], st[2]); });
      ctx.fillStyle = '#2f6a2a'; ctx.beginPath(); ctx.ellipse ? ctx.ellipse(W / 2, H + 40, W * 0.8, 90, 0, 0, 7) : ctx.rect(0, H - 50, W, 50); ctx.fill();
      if (img.complete && img.naturalWidth) ctx.drawImage(img, W / 2 - 50, H - 104, 100, 100);
      g.items.forEach(drawB);
      ctx.font = 'bold 20px sans-serif'; ctx.textAlign = 'center';
      g.pops.forEach(function (p) { ctx.globalAlpha = Math.max(0, p.t / 0.6); ctx.fillStyle = p.c; ctx.fillText(p.s, p.x, p.y); }); ctx.globalAlpha = 1;
      if (g.flash > 0) { ctx.fillStyle = 'rgba(160,120,255,' + g.flash + ')'; ctx.fillRect(0, 0, W, H); }
      $('mgR').textContent = '❤️'.repeat(g.life) + '♡'.repeat(3 - g.life) + ' ⏱' + Math.ceil(Math.max(0, g.t)) + ' ☄️' + g.score;
      if (g.t <= 0 || g.life <= 0) {
        g.run = false; call.innerHTML = '';
        result('balloon', g.life <= 0 ? 'おしまい!' : 'タイムアップ!', g.score + 'こ つぶしたよ!' + (g.score > (S.best.balloon || 0) ? '<br>🎉 最高記録!' : ''), g.score * 2, g.score);
      }
    }
    var cd = countdown(function () { g.run = true; g.last = performance.now(); g.raf = requestAnimationFrame(frame); });
    cur = { end: function () { g.run = false; cancelAnimationFrame(g.raf); cd(); } };
  }

  /* ================= ゲロ 受け止め ================= */
  function startGero() {
    shell('🤮 ゲロ受け止め');
    var A = $('mgA'), cv = document.createElement('canvas'); cv.id = 'mgc'; A.appendChild(cv);
    var ctx = cv.getContext('2d'), W = 360, H = 560, scale = 1, ox = 0, oy = 0;
    var r0 = A.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = Math.round(r0.width * dpr); cv.height = Math.round(r0.height * dpr);
    H = Math.max(420, Math.round(r0.height / r0.width * W)); scale = Math.min(cv.width / W, cv.height / H); ox = (cv.width - W * scale) / 2; oy = (cv.height - H * scale) / 2;
    var img = new Image(), img2 = new Image(); img.src = petArt('gero'); img2.src = petArt('');
    var g = { x: W / 2, ax: W / 2, av: 70, score: 0, miss: 0, t: 30, items: [], spawn: 1, run: false, raf: 0, last: 0, stains: [], pops: [], open: 0 };
    function toX(ev) { var r = cv.getBoundingClientRect(); return ((ev.clientX - r.left) * (cv.width / r.width) - ox) / scale; }
    cv.addEventListener('pointerdown', function (e) { g.x = toX(e); });
    cv.addEventListener('pointermove', function (e) { g.x = toX(e); });
    function key(e) { if (e.key === 'ArrowLeft') g.x -= 26; if (e.key === 'ArrowRight') g.x += 26; }
    addEventListener('keydown', key);
    function blob(x, y, r, gold, rot) {
      ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
      ctx.fillStyle = gold ? '#ffd23a' : '#9be84a'; ctx.strokeStyle = gold ? '#a87a00' : '#4f9a2a'; ctx.lineWidth = 3; ctx.beginPath();
      ctx.moveTo(0, -r * 1.3); ctx.bezierCurveTo(r, -r * 0.4, r * 1.1, r, 0, r); ctx.bezierCurveTo(-r * 1.1, r, -r, -r * 0.4, 0, -r * 1.3); ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.beginPath(); ctx.arc(-r * 0.3, -r * 0.1, r * 0.22, 0, 7); ctx.fill();
      if (gold) { ctx.fillStyle = '#fff'; ctx.font = 'bold 16px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('★', 0, r * 0.45); }
      ctx.restore();
    }
    function bucket(x, y) {
      ctx.fillStyle = '#5ab8ff'; ctx.strokeStyle = '#2a3a6a'; ctx.lineWidth = 4; ctx.beginPath();
      ctx.moveTo(x - 46, y - 30); ctx.lineTo(x + 46, y - 30); ctx.lineTo(x + 36, y + 22); ctx.lineTo(x - 36, y + 22); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#9be84a'; ctx.globalAlpha = Math.min(1, g.score / 30); ctx.fillRect(x - 40, y - 22, 80, 8); ctx.globalAlpha = 1;
      ctx.strokeStyle = '#2a3a6a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y - 30, 46, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
    }
    function frame(now) {
      if (!g.run) return;
      g.raf = requestAnimationFrame(frame);
      if (document.hidden) { g.last = now; return; }
      var dt = Math.min(0.05, (now - g.last) / 1000 || 0); g.last = now;
      g.t -= dt; var prog = 1 - Math.max(0, g.t) / 30;
      g.ax += g.av * dt * (1 + prog); if (g.ax < 70 || g.ax > W - 70) { g.av = -g.av; g.ax = Math.max(70, Math.min(W - 70, g.ax)); }
      if (Math.random() < dt * 0.8) g.av = -g.av;
      g.spawn -= dt; if (g.open > 0) g.open -= dt;
      if (g.spawn <= 0) {
        g.spawn = 1.0 - prog * 0.5 + Math.random() * 0.3; g.open = 0.35; SND.play('gero');
        var n = prog > 0.5 && Math.random() < 0.35 ? 2 : 1;
        for (var k = 0; k < n; k++) g.items.push({ x: g.ax + (k ? 26 : 0) * (Math.random() < 0.5 ? -1 : 1), y: 112, vx: (Math.random() - 0.5) * (60 + prog * 90), vy: 40, r: 12 + Math.random() * 4, gold: Math.random() < 0.08, rot: 0 });
      }
      g.x = Math.max(50, Math.min(W - 50, g.x));
      var by = H - 60;
      for (var i = g.items.length - 1; i >= 0; i--) {
        var it = g.items[i]; it.vy += 260 * dt; it.y += it.vy * dt; it.x += it.vx * dt; it.rot += dt * 3;
        if (it.x < 14 || it.x > W - 14) it.vx = -it.vx;
        if (Math.abs(it.x - g.x) < 46 && it.y > by - 34 && it.y < by - 6) { g.items.splice(i, 1); var add = it.gold ? 3 : 1; g.score += add; SND.play(it.gold ? 'get' : 'pop'); g.pops.push({ x: it.x, y: by - 50, t: 0.7, s: '+' + add }); continue; }
        if (it.y > H - 20) { g.items.splice(i, 1); g.miss++; g.stains.push([it.x, H - 14 - Math.random() * 6, 14 + Math.random() * 10]); SND.play('miss'); if (navigator.vibrate) try { navigator.vibrate(40); } catch (e) {} }
      }
      for (i = g.pops.length - 1; i >= 0; i--) { g.pops[i].t -= dt; g.pops[i].y -= 40 * dt; if (g.pops[i].t <= 0) g.pops.splice(i, 1); }
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height); ctx.setTransform(scale, 0, 0, scale, ox, oy);
      ctx.fillStyle = '#f2e6d0'; ctx.fillRect(0, 0, W, H); ctx.fillStyle = '#e4d2b4'; for (var y = 0; y < H; y += 40) ctx.fillRect(0, y, W, 2);
      ctx.fillStyle = '#c8a880'; ctx.fillRect(0, H - 26, W, 26);
      g.stains.forEach(function (st) { ctx.fillStyle = 'rgba(130,200,60,.8)'; ctx.beginPath(); ctx.ellipse ? ctx.ellipse(st[0], st[1], st[2], st[2] * 0.4, 0, 0, 7) : ctx.arc(st[0], st[1], st[2] * 0.5, 0, 7); ctx.fill(); });
      ctx.fillStyle = '#7a5a8a'; ctx.fillRect(0, 96, W, 10);
      var im = g.open > 0 ? img : img2; if (im.complete && im.naturalWidth) ctx.drawImage(im, g.ax - 52, 10, 104, 104);
      g.items.forEach(function (it) { blob(it.x, it.y, it.r, it.gold, Math.sin(it.rot) * 0.4); });
      bucket(g.x, by);
      ctx.font = 'bold 20px sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#3a8a1a';
      g.pops.forEach(function (p) { ctx.globalAlpha = Math.max(0, p.t / 0.7); ctx.fillText(p.s, p.x, p.y); }); ctx.globalAlpha = 1;
      $('mgR').textContent = '💩'.repeat ? ('🟢'.repeat(Math.max(0, 5 - g.miss)) + ' ⏱' + Math.ceil(Math.max(0, g.t)) + ' 🪣' + g.score) : (g.score + '');
      if (g.t <= 0 || g.miss >= 5) {
        g.run = false;
        result('gero', g.miss >= 5 ? '床がゲロだらけ!' : 'タイムアップ!', g.score + 'こ 受け止めた!' + (g.score > (S.best.gero || 0) ? '<br>🎉 最高記録!' : ''), g.score * 1.5, g.score);
      }
    }
    var cd = countdown(function () { g.run = true; g.last = performance.now(); g.raf = requestAnimationFrame(frame); });
    $('mgR').textContent = '';
    cur = { end: function () { g.run = false; cancelAnimationFrame(g.raf); cd(); removeEventListener('keydown', key); } };
  }

  /* ================= 人間に 変装 ================= */
  /* お題は その子の 絵の 部品から 作る([とくちょう, 絵, かくす 道具の id]) */
  function hueName(c) {
    var r = parseInt(c.slice(1, 3), 16), g = parseInt(c.slice(3, 5), 16), b = parseInt(c.slice(5, 7), 16), mx = Math.max(r, g, b), mn = Math.min(r, g, b);
    if (mx - mn < 30) return mx > 200 ? '白っぽい' : mx < 90 ? '黒っぽい' : '灰色の';
    if (r === mx) return g > 170 ? '黄色い' : b > 150 ? 'ピンクの' : g > 110 ? 'オレンジの' : '赤い';
    if (g === mx) return b > 170 ? '水色の' : '緑の';
    return r > 140 ? 'むらさきの' : '青い';
  }
  function hensoFeats() {
    var p = P(), sp = p ? spById(p.sid) : spById(1), M = p && p.stage >= 0 ? lvMods(sp, p.lv || 1, p.form, p.pers) : {}, F = [];
    function add(t, e, k) { for (var i = 0; i < F.length; i++) if (F[i][2] === k) return; F.push([t, e, k]); }
    if (['antena', 'antena1', 'meantena'].indexOf(sp.top) >= 0 || M.ant) add('アンテナ', '📡', 'hat');
    else if (sp.top === 'tsuno' || M.horn) add('角', '🦄', 'hat');
    else if (sp.top === 'kinoko' || sp.kei === 'kinoko' || M.sprout) add('頭のキノコ', '🍄', 'hat');
    else if (sp.top === 'hane' || M.wing) add('はね', '🪽', 'hat');
    if (['many', 'ten', 'five', 'four', 'three', 'tate', 'side', 'stalk2'].indexOf(sp.eye) >= 0 || M.eyeX) add('目がいっぱい', '👁️', 'glass');
    else if (sp.eye === 'one') add('大きな一つ目', '👁️', 'glass');
    else if (sp.eye === 'visor') add('光るバイザー', '🔦', 'glass');
    if (sp.bot === 'shoku' || sp.top === 'shoku' || sp.body === 'tako' || sp.body === 'kurage' || M.tent) add('触手', '🐙', 'glove');
    else if (sp.bot === 'ashi6') add('足が6本', '🦗', 'glove');
    if (['giza', 'haguki', 'deppa', 'ago', 'gapa', 'kuchibiru'].indexOf(sp.mouth) >= 0) add({ giza: 'ギザギザの歯', haguki: 'むき出しの歯ぐき', deppa: '出っ歯', ago: '大きなあご', gapa: '大きな口', kuchibiru: 'ぶあつい唇' }[sp.mouth], '🦷', 'mask');
    if (sp.mouth === 'yodare' || sp.extra === 'neba' || sp.kei === 'numenume' || M.drool) add('よだれ・ぬめり', '💧', 'hanka');
    if (M.tail) add('しっぽ', '〰️', 'pants');
    else if (sp.bot === 'numa' || sp.bot === 'kyata' || sp.bot === 'uki') add({ numa: 'ぬるぬるの足', kyata: 'キャタピラ', uki: 'ういている' }[sp.bot], '🫧', 'pants');
    if (sp.pat === 'hikari' || sp.extra === 'kira' || M.glowL || M.aura || p && p.shiny) add('光る体', '✨', 'make');
    add(hueName(sp.c1) + '肌', '🎨', 'make');
    if (F.length < 4) add('宇宙語しかしゃべれない', '👽', 'mask');
    if (F.length < 4) add('ぬけがらのにおい', '🐚', 'hanka');
    return F;
  }
  var HITEM = { hat: ['🎩', 'ぼうし'], glass: ['🕶️', 'サングラス'], glove: ['🧤', '手ぶくろ'], make: ['💄', 'おけしょう'], mask: ['😷', 'マスク'], hanka: ['🧻', 'ハンカチ'], pants: ['👖', 'ズボン'] };
  function startHenso() {
    shell('🕵️ 人間に変装');
    var A = $('mgA');
    A.innerHTML = '<div class="henso"><div class="hcall" id="hsCall">準備…</div><div class="timer"><i id="hsT" style="width:100%"></i></div><div class="hstage"><img id="hsImg" src="' + petArt('') + '" alt=""><div class="hwear" id="hsWear"></div></div><div class="hfeat" id="hsFeat"></div><div class="hitems" id="hsItems"></div></div>';
    var keys = Object.keys(HITEM), ih = '';
    keys.forEach(function (k) { ih += '<button type="button" data-h="' + k + '"><span>' + HITEM[k][0] + '</span>' + HITEM[k][1] + '</button>'; });
    $('hsItems').innerHTML = ih;
    var g = { score: 0, life: 3, need: [], open: false, limit: 6, t0: 0, timer: 0, to: [], dead: false };
    function L() { $('mgR').textContent = '❤️'.repeat(g.life) + '♡'.repeat(3 - g.life) + ' 🕵️' + g.score; }
    function later(f, ms) { g.to.push(setTimeout(f, ms)); }
    function drawFeat() { $('hsFeat').innerHTML = g.need.map(function (q) { return '<span>' + q[1] + ' ' + q[0] + '</span>'; }).join('') || '<span class="ok">かんぺき!</span>'; }
    function round() {
      if (g.dead) return;
      var pool = hensoFeats(), n = Math.min(4, pool.length, 2 + Math.floor(g.score / 3)); g.need = [];
      while (g.need.length < n) g.need.push(pool.splice(rnd(pool.length), 1)[0]);
      $('hsWear').innerHTML = ''; drawFeat();
      $('hsCall').textContent = 'ピンポーン!となりの人が来る!'; $('hsCall').style.color = '#d6249f';
      g.open = true; g.t0 = performance.now(); SND.play('mib'); tickT();
    }
    function tickT() {
      if (!g.open || g.dead) return;
      var left = 1 - (performance.now() - g.t0) / 1000 / g.limit, t = $('hsT'); if (t) t.style.width = Math.max(0, left * 100) + '%';
      if (left <= 0) { fail('時間切れ!「…どなた?」'); return; }
      g.timer = requestAnimationFrame(tickT);
    }
    function fail(msg) {
      g.open = false; cancelAnimationFrame(g.timer); g.life--; SND.play('miss'); $('hsCall').textContent = msg; $('hsCall').style.color = '#8f3a3a'; L();
      if (g.life <= 0) { g.dead = true; later(function () { result('henso', 'バレた!', g.score + '人 ごまかした!' + (g.score > (S.best.henso || 0) ? '<br>🎉 最高記録!' : ''), g.score * 3, g.score); }, 900); return; }
      later(round, 1100);
    }
    function wear(k) {
      if (!g.open) return;
      var idx = -1; g.need.forEach(function (q, i) { if (q[2] === k) idx = i; });
      if (idx < 0) { fail(pick(['それじゃない!', 'あやしい…', '「…その帽子、意味あります?」'])); return; }
      g.need.splice(idx, 1); SND.play('pop'); drawFeat();
      var w = document.createElement('span'); w.textContent = HITEM[k][0]; w.className = 'w-' + k; $('hsWear').appendChild(w);
      if (!g.need.length) {
        g.open = false; cancelAnimationFrame(g.timer); g.score++; SND.play('get'); L();
        $('hsCall').textContent = pick(['「あら、こんにちは〜」セーフ!', '「いいお天気ですね」セーフ!', '「回覧板です〜」セーフ!', '「…ずいぶん背が低いですね」セーフ…!']); $('hsCall').style.color = '#3a8a1a';
        g.limit = Math.max(2.6, g.limit * 0.92); later(round, 1000);
      }
    }
    $('hsItems').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) wear(b.getAttribute('data-h')); });
    L();
    var cd = countdown(round);
    cur = { end: function () { g.dead = true; g.open = false; cancelAnimationFrame(g.timer); g.to.forEach(clearTimeout); cd(); } };
  }

  function start(kind) {
    if (cur && cur.end) cur.end(); cur = null;
    if (kind === 'catch') startCatch(); else if (kind === 'look') startLook(); else if (kind === 'balloon') startBalloon(); else if (kind === 'gero') startGero(); else if (kind === 'henso') startHenso(); else startCard();
  }
  return { start: start, stop: stop };
})();
