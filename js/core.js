/* core.js — ゲームの なかみ(じょうたい・時間・おせわ・ガチャ・ミッション・じっせき・ほぞん) */
'use strict';

var SAVE_KEY = 'fuwamochi-save-v1';
var CAN_SAVE = (function () { try { localStorage.setItem('fm-t', '1'); localStorage.removeItem('fm-t'); return true; } catch (e) { return false; } })();
var S = null;          // ぜんぶの じょうたい
var EVQ = [];          // 画面に しらせる できごと(UI が とりだす)
var MAX_PETS = 30;

function pad2(n) { return (n < 10 ? '0' : '') + n; }
function today(d) { d = d || new Date(); return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()); }
function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
function rnd(n) { return Math.floor(Math.random() * n); }
function pick(arr) { return arr[rnd(arr.length)]; }
function isNight(d) { var h = (d || new Date()).getHours(); return h >= 21 || h < 7; }

function newState() {
  return {
    v: 1, created: Date.now(), last: Date.now(), coins: 150, kakera: 0, tickets: 1, xp: 0, level: 1, title: '',
    owned: {}, pets: [], active: 0, nextUid: 1,
    gacha: { pulls: 0, since: 0 },
    login: { last: '', day: 0, total: 0, pending: false },
    mis: { date: '', list: [], all: false },
    ach: {}, room: { wall: 'w_pink', items: { rug: 'r_pink' }, have: ['w_pink', 'r_pink'] },
    cnt: { feed: 0, snack: 0, pet: 0, bath: 0, clean: 0, ball: 0, games: 0, gacha: 0, adult: 0, tabi: 0, shiny: 0, buy: 0, coinsGame: 0 },
    persSeen: {}, stamps: [], best: { catch: 0, look: 0, card: 99, balloon: 0 },
    set: { sound: true }, tut: 0, petDay: { date: '', n: 0 }
  };
}
function newPet(sid) {
  return { uid: S.nextUid++, sid: sid, stage: -1, exp: 0, hunger: 60, happy: 70, energy: 85, clean: 90, naka: 0,
    poop: 0, poopT: 0, sick: false, sleep: false, lights: true, nightSleep: false, bad: 0, neglect: 0, sickN: 0,
    care: { snack: 0, play: 0, pet: 0, clean: 0, sleep: 0 }, pers: '', shiny: false, born: 0, eggTap: 0, got: Date.now() };
}
function P() { for (var i = 0; i < S.pets.length; i++) if (S.pets[i].uid === S.active) return S.pets[i]; return null; }
function petByUid(u) { for (var i = 0; i < S.pets.length; i++) if (S.pets[i].uid === u) return S.pets[i]; return null; }
function ownedCount() { return Object.keys(S.owned).length; }

/* ---------- ほぞん ---------- */
function save() { if (!S || !CAN_SAVE) return; try { localStorage.setItem(SAVE_KEY, JSON.stringify(S)); } catch (e) {} }
function load() {
  var raw = null;
  if (CAN_SAVE) try { raw = localStorage.getItem(SAVE_KEY); } catch (e) {}
  if (raw) { try { S = fixState(JSON.parse(raw)); return true; } catch (e) {} }
  S = newState(); return false;
}
function fixState(o) {   // 古い データや かけた データでも うごくように 足りない ところを うめる
  var base = newState(), k;
  if (!o || typeof o !== 'object' || !o.pets) throw new Error('bad');
  for (k in base) if (o[k] === undefined) o[k] = base[k];
  ['gacha', 'login', 'mis', 'room', 'cnt', 'best', 'set', 'petDay'].forEach(function (n) { for (var j in base[n]) if (o[n][j] === undefined) o[n][j] = base[n][j]; });
  o.pets.forEach(function (p) { var b = { care: { snack: 0, play: 0, pet: 0, clean: 0, sleep: 0 } }; if (!p.care) p.care = b.care; });
  return o;
}
function exportText() { return btoa(unescape(encodeURIComponent(JSON.stringify(S)))); }
function importText(t) {
  var o = JSON.parse(decodeURIComponent(escape(atob(String(t).replace(/\s+/g, '')))));
  S = fixState(o); S.last = Date.now(); save();
}

/* ---------- 時間で かわる ---------- */
function tick(now) {
  now = now || Date.now();
  var p = P(), dt = (now - S.last) / 60000;
  if (dt < 0) { S.last = now; return; }
  if (!p || p.stage < 0) { S.last = now; return; }
  if (dt < 0.2) return;
  S.last = now;
  dt = Math.min(dt, 60 * 24 * 7);              // 7日より ながく るすでも 計算は 7日ぶんまで(しなない・いえでしない)
  var steps = Math.floor(dt / 5), rest = dt - steps * 5, t = now - dt * 60000, i;
  for (i = 0; i < steps; i++) { t += 300000; step(p, 5, new Date(t)); }
  if (rest > 0) step(p, rest, new Date(now));
}
function step(p, m, d) {
  var f = m / 5, night = isNight(d);
  if (p.sleep) {
    p.hunger -= 0.22 * f; p.energy += (p.lights ? 1.3 : 2.4) * f; p.clean -= 0.08 * f;
    if (!night && (p.energy >= 99 || (p.nightSleep && p.energy >= 60))) { p.sleep = false; p.lights = true; p.nightSleep = false; EVQ.push({ t: 'wake' }); }
  } else {
    p.hunger -= 0.45 * f; p.happy -= 0.36 * f; p.energy -= (night ? 0.5 : 0.3) * f; p.clean -= 0.18 * f;
    if (p.hunger < 20 || p.poop >= 2 || p.sick) p.happy -= 0.2 * f;
    if (p.sick) p.energy -= 0.15 * f;
    p.poopT += m;
    if (p.poopT >= 150) { p.poopT = 0; if (p.poop < 4) { p.poop++; p.clean -= 12; } }
    if (p.energy <= 3) { p.sleep = true; p.lights = true; p.nightSleep = night; }
    // よるおそくは じぶんで ねる(おこされて 1時間は おきている)
    var hr = d.getHours();
    if (!p.sleep && (hr >= 23 || hr < 6 || (hr >= 22 && p.energy < 70)) && d.getTime() - (p.wokeAt || 0) > 3600000) { p.sleep = true; p.nightSleep = true; }
    var avg = (p.hunger + p.happy + p.energy + p.clean) / 4;
    if (avg >= 50) p.exp += 0.25 * f;
  }
  p.hunger = clamp(p.hunger, 0, 100); p.happy = clamp(p.happy, 0, 100); p.energy = clamp(p.energy, 0, 100); p.clean = clamp(p.clean, 0, 100);
  if (p.poop >= 3 || p.hunger <= 0 || p.clean <= 8) p.bad += m; else p.bad = Math.max(0, p.bad - m);
  if (p.bad >= 180 && !p.sick) { p.sick = true; p.sickN++; p.bad = 0; }
  if (p.hunger < 15 || p.happy < 15 || p.clean < 15) p.neglect += m;
}

/* ---------- けいけん・レベル ---------- */
function xpNeed(lv) { return 40 + lv * 25; }
function addXP(n) {
  S.xp += n;
  while (S.xp >= xpNeed(S.level)) {
    S.xp -= xpNeed(S.level); S.level++;
    var c = 50 + S.level * 10; S.coins += c;
    EVQ.push({ t: 'level', lv: S.level, coin: c });
  }
}
function addCoins(n) { S.coins += n; }
function missionProg(id, n) {
  newDayCheck();
  S.mis.list.forEach(function (m) { if (m.id === id && !m.done) { m.prog = Math.min(m.goal, m.prog + (n || 1)); if (m.prog >= m.goal) { m.done = true; EVQ.push({ t: 'misdone', text: m.text }); } } });
}

/* ---------- 1日の はじまり(ログイン・ミッション) ---------- */
function newDayCheck() {
  var d = today();
  if (S.mis.date !== d) {
    var pool = MISSIONS.slice(), list = [];
    while (list.length < 3) { var m = pool.splice(rnd(pool.length), 1)[0]; list.push({ id: m.id, text: m.text, goal: m.goal, prog: 0, done: false, got: false }); }
    S.mis = { date: d, list: list, all: false };
  }
  if (S.login.last !== d) {
    S.login.last = d; S.login.day = (S.login.day % 7) + 1; S.login.total++; S.login.pending = true;
  }
}
function claimLogin() {
  if (!S.login.pending) return null;
  var b = LOGIN_BONUS[S.login.day - 1];
  if (b.coin) S.coins += b.coin; if (b.kakera) S.kakera += b.kakera; if (b.ticket) S.tickets += b.ticket;
  S.login.pending = false; addXP(10); checkAch(); save();
  return b;
}
function claimMission(i) {
  var m = S.mis.list[i]; if (!m || !m.done || m.got) return false;
  m.got = true; S.coins += MISSION_COIN; addXP(20);
  if (!S.mis.all && S.mis.list.every(function (x) { return x.got; })) { S.mis.all = true; S.coins += MISSION_ALL_COIN; S.kakera += MISSION_ALL_KAKERA; EVQ.push({ t: 'misall' }); }
  save(); return true;
}
function missionBadge() { return S.mis.list.some(function (m) { return m.done && !m.got; }); }

/* ---------- おせわ ---------- */
function petName(p) { return spById(p.sid).name; }
function gain(p, stat, v) { var before = p[stat]; p[stat] = clamp(p[stat] + v, 0, 100); return before; }
function careExp(p, wasLow) { p.exp += wasLow ? 4 : 1; if (wasLow) p.naka = clamp(p.naka + 1, 0, 100); addXP(2); }

function act(type, arg) {
  var p = P();
  if (!p) return { ok: false, msg: 'ガチャか なかまから こを えらんでね' };
  if (p.stage < 0) return { ok: false, msg: 'まだ たまごだよ。たまごを タップしてね' };
  if (p.sleep && type !== 'lights' && type !== 'pet') return { ok: false, msg: 'すやすや ねているよ…💤' };
  var r = { ok: true }, f, b;
  switch (type) {
    case 'feed':
      f = arg; if (p.hunger >= 96) return { ok: false, msg: 'おなか いっぱい!', face: 'normal' };
      if (S.coins < f.cost) return { ok: false, msg: 'コインが たりないよ' };
      S.coins -= f.cost; b = gain(p, 'hunger', f.hunger); gain(p, 'happy', f.happy || 0); if (f.energy) gain(p, 'energy', f.energy);
      if (f.naka) p.naka = clamp(p.naka + f.naka, 0, 100);
      careExp(p, b < 60); S.cnt.feed++; missionProg('feed'); r.fx = f.emo; r.snd = 'eat'; r.msg = pick(['もぐもぐ…おいしい!', 'ぱくっ!', 'おいしいね〜']); break;
    case 'snack':
      f = arg; if (p.hunger >= 99) return { ok: false, msg: 'もう はいらないよ〜' };
      if (S.coins < f.cost) return { ok: false, msg: 'コインが たりないよ' };
      S.coins -= f.cost; gain(p, 'hunger', f.hunger); b = gain(p, 'happy', f.happy);
      if (f.naka) p.naka = clamp(p.naka + f.naka, 0, 100);
      p.care.snack++; careExp(p, b < 60); S.cnt.snack++; missionProg('snack'); r.fx = f.emo; r.snd = 'eat'; r.msg = pick(['あま〜い!', 'しあわせ〜', 'もういっこ ほしいな']); break;
    case 'ball':
      if (p.energy < 10) return { ok: false, msg: 'つかれちゃった…ねかせて あげよう' };
      b = gain(p, 'happy', 16); gain(p, 'energy', -8); gain(p, 'hunger', -4);
      p.care.play++; careExp(p, b < 60); S.cnt.ball++; missionProg('ball'); r.fx = 'ball'; r.snd = 'pop'; r.msg = pick(['えいっ!', 'たのしい〜!', 'もっと あそぼ!']); break;
    case 'bath':
      if (p.clean >= 95 && p.poop === 0) return { ok: false, msg: 'もう ぴかぴかだよ✨' };
      b = gain(p, 'clean', 100); gain(p, 'happy', 4); p.poop = 0;
      p.care.clean++; careExp(p, b < 60); S.cnt.bath++; missionProg('bath'); r.fx = 'bath'; r.snd = 'bubble'; r.msg = pick(['あわあわ〜', 'さっぱり!', 'いいきもち〜']); break;
    case 'clean':
      if (p.poop <= 0) return { ok: false, msg: 'うんちは ないよ。きれい きれい!' };
      var n = p.poop; p.poop = 0; b = gain(p, 'clean', 10 * n); gain(p, 'happy', 3);
      p.care.clean++; careExp(p, true); S.cnt.clean += n; missionProg('clean', n); r.fx = 'sweep'; r.snd = 'sweep'; r.msg = 'すっきり!ありがとう'; break;
    case 'lights':
      if (p.sleep) {
        p.sleep = false; p.lights = true; p.wokeAt = Date.now();
        if (isNight() || p.energy < 50) { gain(p, 'happy', -6); r.msg = 'ふぁ…まだ ねむいよ…'; } else r.msg = 'おはよう!';
        r.snd = 'tap'; break;
      }
      if (p.energy >= 85 && !isNight()) return { ok: false, msg: 'まだ ねむくないよ!' };
      p.sleep = true; p.lights = false; p.nightSleep = isNight(); p.care.sleep++; careExp(p, p.energy < 50); missionProg('sleep');
      r.snd = 'sleep'; r.msg = 'おやすみなさい…'; break;
    case 'med':
      if (!p.sick) return { ok: false, msg: 'げんきだよ!くすりは いらないよ' };
      p.sick = false; p.bad = 0; gain(p, 'happy', -5); careExp(p, true); r.fx = '💊'; r.snd = 'happy'; r.msg = 'にがい…でも げんきに なった!'; break;
    case 'pet':
      if (p.sleep) return { ok: true, msg: 'すやすや…(なでなで)', fx: 'heart', snd: 'tap' };
      gain(p, 'happy', 3); p.care.pet++; S.cnt.pet++;
      if (S.petDay.date !== today()) S.petDay = { date: today(), n: 0 };
      if (S.petDay.n < 20) { S.petDay.n++; if (S.petDay.n % 2 === 0) p.naka = clamp(p.naka + 1, 0, 100); p.exp += 0.5; }
      missionProg('pet'); r.fx = 'heart'; r.snd = 'pop'; r.msg = pick(['えへへ', 'くすぐったい!', 'だいすき!', 'もっと〜']); break;
  }
  checkAch(); save();
  return r;
}

/* ---------- たまご・せいちょう ---------- */
function eggTap() {
  var p = P(); if (!p || p.stage >= 0) return null;
  p.eggTap++;
  if (p.eggTap >= 5) { hatch(p); return 'hatch'; }
  save(); return p.eggTap;
}
function hatch(p) {
  p.stage = 0; p.born = Date.now(); p.exp = 0; p.hunger = 45; p.happy = 70; p.energy = 85; p.clean = 90; S.last = Date.now();
  var o = S.owned[p.sid]; if (o) o.raised[0] = 1;
  addXP(10); checkAch(); save();
}
function checkGrow(p) {
  if (!p || p.stage < 0 || p.sleep) return null;
  if (p.stage === 0 && p.exp >= GROW_EXP[0]) { p.stage = 1; S.owned[p.sid].raised[1] = 1; addXP(20); save(); return { to: 1 }; }
  if (p.stage === 1 && p.exp >= GROW_EXP[1]) {
    p.stage = 2; var o = S.owned[p.sid]; o.raised[2] = 1;
    var c = p.care, sc = { genki: c.play * 1.0, kuishinbo: c.snack * 1.4, amaenbo: c.pet * 0.45, kireizuki: c.clean * 1.3, nonbiri: c.sleep * 2.5 }, best = 'genki', k;
    for (k in sc) if (sc[k] > sc[best]) best = k;
    p.pers = best; S.persSeen[best] = 1;
    p.shiny = p.sickN === 0 && p.neglect < 180 && p.naka >= 45;
    if (p.shiny) { o.shiny = 1; S.cnt.shiny++; }
    S.cnt.adult++; addXP(30); checkAch(); save();
    return { to: 2, pers: best, shiny: p.shiny };
  }
  return null;
}
function canTabidachi(p) { return p && p.stage === 2 && p.naka >= 100; }
function tabidachi(uid) {
  var p = petByUid(uid); if (!canTabidachi(p)) return null;
  S.stamps.push({ sid: p.sid, pers: p.pers, shiny: p.shiny, date: today() });
  S.owned[p.sid].tabi = (S.owned[p.sid].tabi || 0) + 1;
  S.cnt.tabi++; S.coins += 500; S.kakera += 30; S.tickets += 1; addXP(100);
  S.pets = S.pets.filter(function (x) { return x.uid !== uid; });
  if (S.active === uid) S.active = S.pets.length ? S.pets[0].uid : 0;
  checkAch(); save();
  return { coin: 500, kakera: 30, ticket: 1 };
}
function setActive(uid) { var p = petByUid(uid); if (!p) return; tick(); S.active = uid; S.last = Date.now(); save(); }

/* ---------- ガチャ ---------- */
function rollRarity() { var r = Math.random() * 100, a = 0; for (var i = 0; i < 5; i++) { a += RARE_RATE[i]; if (r < a) return i + 1; } return 1; }
function addEgg(sid) { if (S.pets.length >= MAX_PETS) return null; var p = newPet(sid); S.pets.push(p); if (!S.active) S.active = p.uid; return p; }
function discover(sid) { if (!S.owned[sid]) S.owned[sid] = { at: Date.now(), raised: [0, 0, 0], shiny: 0, tabi: 0 }; }
function gachaPull(useTicket) {
  if (useTicket) { if (S.tickets <= 0) return null; S.tickets--; }
  else { if (S.coins < GACHA_COST) return null; S.coins -= GACHA_COST; }
  var unowned = SPECIES.filter(function (s) { return !S.owned[s.id]; });
  var forced = S.gacha.since >= GACHA_TENJO - 1 && unowned.length > 0, sp;
  if (forced) {
    var w = unowned.map(function (s) { return RARE_RATE[s.r - 1]; }), tot = w.reduce(function (a, b) { return a + b; }, 0), x = Math.random() * tot, i = 0;
    while (x > w[i] && i < w.length - 1) { x -= w[i]; i++; }
    sp = unowned[i];
  } else { var r = rollRarity(); sp = pick(SPECIES.filter(function (s) { return s.r === r; })); }
  var isNew = !S.owned[sp.id], res = { sp: sp, isNew: isNew, forced: forced, kakera: 0, egg: false };
  if (isNew) { discover(sp.id); S.gacha.since = 0; res.egg = !!addEgg(sp.id); }
  else { res.kakera = KAKERA_GET[sp.r - 1]; S.kakera += res.kakera; S.gacha.since++; }
  S.gacha.pulls++; S.cnt.gacha++; missionProg('gacha'); addXP(5); checkAch(); save();
  return res;
}
function tenjoLeft() { return GACHA_TENJO - S.gacha.since; }
function exchange(sid) {   // かけらで こうかん(見つけていない こ)/ もういちど たまご(見つけた こ)
  var sp = spById(sid), cost = S.owned[sid] ? KAKERA_EGG : KAKERA_COST[sp.r - 1];
  if (S.kakera < cost) return { ok: false, msg: 'かけらが たりないよ(あと ' + (cost - S.kakera) + 'こ)' };
  if (S.pets.length >= MAX_PETS) return { ok: false, msg: 'なかまが いっぱい(' + MAX_PETS + 'ひき)だよ' };
  var wasNew = !S.owned[sid];
  S.kakera -= cost; discover(sid); addEgg(sid); checkAch(); save();
  return { ok: true, isNew: wasNew };
}

/* ---------- へや ---------- */
function buyRoom(id) {
  var it = null, i;
  for (i = 0; i < WALLS.length; i++) if (WALLS[i].id === id) it = WALLS[i];
  for (i = 0; i < ITEMS.length; i++) if (ITEMS[i].id === id) it = ITEMS[i];
  if (!it) return { ok: false };
  if (S.room.have.indexOf(id) >= 0) { equipRoom(id); return { ok: true, equip: true }; }
  if (S.coins < it.cost) return { ok: false, msg: 'コインが たりないよ' };
  S.coins -= it.cost; S.room.have.push(id); S.cnt.buy++; equipRoom(id); addXP(5); checkAch(); save();
  return { ok: true, bought: true };
}
function equipRoom(id) {
  if (id.indexOf('w_') === 0) { S.room.wall = id; save(); return; }
  for (var i = 0; i < ITEMS.length; i++) if (ITEMS[i].id === id) {
    var sl = ITEMS[i].slot; S.room.items[sl] = S.room.items[sl] === id ? '' : id; save(); return;
  }
}

/* ---------- じっせき ---------- */
function achCond(id) {
  var n = ownedCount();
  switch (id) {
    case 'hatch1': return S.pets.some(function (p) { return p.stage >= 0; }) || S.cnt.adult > 0 || S.cnt.tabi > 0;
    case 'child1': return S.pets.some(function (p) { return p.stage >= 1; }) || S.cnt.adult > 0;
    case 'adult1': return S.cnt.adult >= 1;
    case 'adult5': return S.cnt.adult >= 5;
    case 'shiny1': return S.cnt.shiny >= 1;
    case 'pers5': return Object.keys(S.persSeen).length >= 5;
    case 'tabi1': return S.cnt.tabi >= 1;
    case 'tabi5': return S.cnt.tabi >= 5;
    case 'col10': return n >= 10; case 'col30': return n >= 30; case 'col60': return n >= 60; case 'col90': return n >= 90; case 'col120': return n >= SPECIES.length;
    case 'keiall': return KEI.every(function (k) { return SPECIES.some(function (s) { return s.kei === k.id && S.owned[s.id]; }); });
    case 'star5': return SPECIES.some(function (s) { return s.r === 5 && S.owned[s.id]; });
    case 'game30': return S.cnt.games >= 30;
    case 'catch40': return S.best.catch >= 40;
    case 'look15': return S.best.look >= 15;
    case 'card1': return S.best.card <= 6;
    case 'balloon25': return S.best.balloon >= 25;
    case 'login7': return S.login.total >= 7; case 'login30': return S.login.total >= 30;
    case 'room5': return S.cnt.buy >= 5;
    case 'pet100': return S.cnt.pet >= 100;
    case 'lv10': return S.level >= 10; case 'lv20': return S.level >= 20;
  }
  return false;
}
function checkAch() {
  ACHS.forEach(function (a) {
    if (!S.ach[a.id] && achCond(a.id)) { S.ach[a.id] = Date.now(); S.coins += a.coin; EVQ.push({ t: 'ach', a: a }); }
  });
}

/* ---------- ミニゲームの ごほうび ---------- */
function gameReward(kind, score, coin) {
  S.cnt.games++;
  if (kind === 'catch' && score > S.best.catch) S.best.catch = score;
  if (kind === 'look' && score > S.best.look) S.best.look = score;
  if (kind === 'card' && score < S.best.card) S.best.card = score;
  if (kind === 'balloon' && score > S.best.balloon) S.best.balloon = score;
  S.coins += coin; S.cnt.coinsGame += coin; missionProg('game'); missionProg('score', coin); addXP(5);
  var p = P();
  if (p && p.stage >= 0 && !p.sleep) { gain(p, 'happy', 12); gain(p, 'energy', -7); gain(p, 'hunger', -3); p.exp += 5; p.care.play++; p.naka = clamp(p.naka + 2, 0, 100); }
  checkAch(); save();
}
