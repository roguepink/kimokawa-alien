/* core.js — ゲームの なかみ(じょうたい・時間・お世話・ガチャ・あずかり所・ほいくえん・ミッション・実績・ほぞん) */
'use strict';

var SAVE_KEY = 'fuwamochi-save-v1';
var CAN_SAVE = (function () { try { localStorage.setItem('fm-t', '1'); localStorage.removeItem('fm-t'); return true; } catch (e) { return false; } })();
var S = null;          // ぜんぶの じょうたい
var EVQ = [];          // 画面に しらせる できごと(UI が とりだす)

function pad2(n) { return (n < 10 ? '0' : '') + n; }
function today(d) { d = d || new Date(); return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()); }
function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
function rnd(n) { return Math.floor(Math.random() * n); }
function pick(arr) { return arr[rnd(arr.length)]; }
function isNight(d) { var h = (d || new Date()).getHours(); return h >= 21 || h < 7; }

function newState() {
  return {
    v: 2, created: Date.now(), last: Date.now(), coins: 150, kakera: 0, tickets: 1, xp: 0, level: 1, title: '',
    owned: {}, pets: [], active: 0, nextUid: 1,
    gacha: { pulls: 0, since: 0 },
    login: { last: '', day: 0, total: 0, pending: false },
    mis: { date: '', list: [], all: false },
    ach: {}, room: { wall: 'w_pink', items: { rug: 'r_pink', wall: 'i_clock' }, have: ['w_pink', 'r_pink', 'i_clock'] },
    cnt: { feed: 0, snack: 0, pet: 0, bath: 0, clean: 0, ball: 0, games: 0, gacha: 0, adult: 0, tabi: 0, shiny: 0, buy: 0, coinsGame: 0, hoiku: 0, back: 0 },
    persSeen: {}, stamps: [], best: { catch: 0, look: 0, card: 99, balloon: 0 },
    set: { sound: true }, tut: 0, petDay: { date: '', n: 0 }, gameDay: { date: '', n: 0 }, limitedGot: {}
  };
}
function newPet(sid) {
  return { uid: S.nextUid++, sid: sid, stage: -1, place: 'egg', exp: 0, hunger: 60, happy: 70, energy: 85, clean: 90, naka: 0,
    poop: 0, poopT: 0, sick: false, sleep: false, lights: true, nightSleep: false, bad: 0, neglect: 0, sickN: 0,
    care: { snack: 0, play: 0, pet: 0, clean: 0, sleep: 0 }, pers: '', form: '', shiny: false, shinyEgg: false, born: 0, eggTap: 0, got: Date.now(),
    day: { d: '', exp: 0, naka: 0 }, nick: '' };
}
function P() { for (var i = 0; i < S.pets.length; i++) if (S.pets[i].uid === S.active && S.pets[i].place === 'home') return S.pets[i]; return null; }
function petByUid(u) { for (var i = 0; i < S.pets.length; i++) if (S.pets[i].uid === u) return S.pets[i]; return null; }
function ownedCount() { var n = 0; SPECIES.forEach(function (s) { if (S.owned[s.id]) n++; }); return n; }
function eggList() { return S.pets.filter(function (p) { return p.place === 'egg'; }); }
function nakamaList() { return S.pets.filter(function (p) { return p.place !== 'egg'; }); }
function hoikuList() { return S.pets.filter(function (p) { return p.place === 'hoiku'; }); }
function formCount() { var n = 0, k; for (k in S.owned) if (S.owned[k].forms) n += Object.keys(S.owned[k].forms).length; return n; }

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
  ['gacha', 'login', 'mis', 'room', 'cnt', 'best', 'set', 'petDay', 'gameDay'].forEach(function (n) { for (var j in base[n]) if (o[n][j] === undefined) o[n][j] = base[n][j]; });
  for (k in o.owned) { var w = o.owned[k]; if (!w.forms) w.forms = {}; if (!w.pers) w.pers = {}; if (!w.raised) w.raised = [0, 0, 0]; }
  var eggs = 0;
  o.pets.forEach(function (p) {
    if (!p.care) p.care = { snack: 0, play: 0, pet: 0, clean: 0, sleep: 0 };
    if (!p.day) p.day = { d: '', exp: 0, naka: 0 };
    if (!p.place) p.place = p.uid === o.active ? 'home' : (p.stage < 0 ? 'egg' : 'rest');
    if (p.stage === 2 && !p.form && p.pers) p.form = PERS[p.pers].form;
    if (p.place === 'egg') eggs++;
    if (!o.owned[p.sid] && spById(p.sid)) o.owned[p.sid] = { at: Date.now(), raised: [0, 0, 0], shiny: 0, tabi: 0, forms: {}, pers: {} };
  });
  o.pets = o.pets.filter(function (p) { return !!spById(p.sid); });
  if (eggs > MAX_EGGS) {   // むかしの データで たまごが 多すぎるときは かけらに もどす
    var over = eggs - MAX_EGGS;
    o.pets = o.pets.filter(function (p) { if (over > 0 && p.place === 'egg') { over--; o.kakera += KAKERA_BACK[spById(p.sid).r - 1]; return false; } return true; });
  }
  return o;
}
function exportText() { return btoa(unescape(encodeURIComponent(JSON.stringify(S)))); }
function importText(t) {
  var o = JSON.parse(decodeURIComponent(escape(atob(String(t).replace(/\s+/g, '')))));
  S = fixState(o); S.last = Date.now(); save();
}

/* ---------- 1日の 上限つきで ふやす ---------- */
function dayRec(p) { var d = today(); if (!p.day || p.day.d !== d) p.day = { d: d, exp: 0, naka: 0 }; return p.day; }
function addExp(p, n) { var r = dayRec(p), ok = Math.max(0, Math.min(n, EXP_DAY_CAP - r.exp)); r.exp += ok; p.exp += ok; return ok; }
function addNaka(p, n) { var r = dayRec(p), ok = Math.max(0, Math.min(n, NAKA_DAY_CAP - r.naka)); r.naka += ok; p.naka = clamp(p.naka + ok, 0, 100); return ok; }
function expLeftToday(p) { return Math.max(0, EXP_DAY_CAP - dayRec(p).exp); }
function nakaLeftToday(p) { return Math.max(0, NAKA_DAY_CAP - dayRec(p).naka); }

/* ---------- 時間で かわる ---------- */
function tick(now) {
  now = now || Date.now();
  var dt = (now - S.last) / 60000;
  if (dt < 0) { S.last = now; return; }
  if (dt < 0.2) return;
  S.last = now;
  dt = Math.min(dt, 60 * 24 * 7);              // 7日より ながく るすでも 計算は 7日ぶんまで(しなない・いえでしない)
  hoikuList().forEach(function (q) { hoikuStep(q, dt); });
  var p = P();
  if (!p || p.stage < 0) return;
  var steps = Math.floor(dt / 5), rest = dt - steps * 5, t = now - dt * 60000, i;
  for (i = 0; i < steps; i++) { t += 300000; step(p, 5, new Date(t)); }
  if (rest > 0) step(p, rest, new Date(now));
}
function step(p, m, d) {
  var f = m / 5, night = isNight(d), hr = d.getHours();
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
    // 夜おそくは 自分で 寝る(起こされて 1時間は 起きている)
    if (!p.sleep && (hr >= 23 || hr < 6 || (hr >= 22 && p.energy < 70)) && d.getTime() - (p.wokeAt || 0) > 3600000) { p.sleep = true; p.nightSleep = true; }
    var avg = (p.hunger + p.happy + p.energy + p.clean) / 4;
    if (avg >= 50) p.exp += 0.2 * f;
  }
  p.hunger = clamp(p.hunger, 0, 100); p.happy = clamp(p.happy, 0, 100); p.energy = clamp(p.energy, 0, 100); p.clean = clamp(p.clean, 0, 100);
  if (p.poop >= 3 || p.hunger <= 0 || p.clean <= 8) p.bad += m; else p.bad = Math.max(0, p.bad - m);
  if (p.bad >= 180 && !p.sick) { p.sick = true; p.sickN++; p.bad = 0; }
  if (p.hunger < 15 || p.happy < 15 || p.clean < 15) p.neglect += m;
}
/* ほいくえん: おなかは へらない。ゆっくり 育つ(のんびり 育つので のんびりやに なりやすい) */
function hoikuStep(p, minutes) {
  if (p.stage < 0 || p.stage >= 2) return;
  p.exp += minutes / 5 * 0.12;
  p.care.sleep += minutes / 600;
  var g = growTo(p);
  if (g) EVQ.push({ t: 'hoiku', uid: p.uid, to: g.to });
}

/* ---------- けいけん・レベル ---------- */
function xpNeed(lv) { return 40 + lv * 25; }
function addXP(n) {
  S.xp += n;
  while (S.xp >= xpNeed(S.level)) {
    S.xp -= xpNeed(S.level); S.level++;
    var c = 40 + S.level * 5; S.coins += c;
    EVQ.push({ t: 'level', lv: S.level, coin: c });
  }
}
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

/* ---------- お世話 ---------- */
function gain(p, stat, v) { var before = p[stat]; p[stat] = clamp(p[stat] + v, 0, 100); return before; }
function careExp(p, wasLow) {
  var got = addExp(p, wasLow ? 4 : 1);
  if (wasLow) addNaka(p, 1);
  if (got > 0) addXP(2);
}

function act(type, arg) {
  var p = P();
  if (!p) return { ok: false, msg: 'なかまの画面から、育てる子をえらんでね' };
  if (p.stage < 0) return { ok: false, msg: 'まだたまごだよ。たまごをタップしてね' };
  if (p.sleep && type !== 'lights' && type !== 'pet') return { ok: false, msg: 'すやすや寝ているよ…💤' };
  var r = { ok: true }, f, b;
  switch (type) {
    case 'feed':
      f = arg; if (p.hunger >= 96) return { ok: false, msg: 'おなかいっぱい!' };
      if (S.coins < f.cost) return { ok: false, msg: 'コインがたりないよ' };
      S.coins -= f.cost; b = gain(p, 'hunger', f.hunger); gain(p, 'happy', f.happy || 0); if (f.energy) gain(p, 'energy', f.energy);
      if (f.naka) addNaka(p, f.naka);
      careExp(p, b < 60); S.cnt.feed++; missionProg('feed'); r.fx = f.emo; r.snd = 'eat'; r.msg = pick(['もぐもぐ…おいしい!', 'ぱくっ!', 'おいしいね〜']); break;
    case 'snack':
      f = arg; if (p.hunger >= 99) return { ok: false, msg: 'もう入らないよ〜' };
      if (S.coins < f.cost) return { ok: false, msg: 'コインがたりないよ' };
      S.coins -= f.cost; gain(p, 'hunger', f.hunger); b = gain(p, 'happy', f.happy);
      if (f.naka) addNaka(p, f.naka);
      p.care.snack++; careExp(p, b < 60); S.cnt.snack++; missionProg('snack'); r.fx = f.emo; r.snd = 'eat'; r.msg = pick(['あま〜い!', 'しあわせ〜', 'もう1こほしいな']); break;
    case 'ball':
      if (p.energy < 10) return { ok: false, msg: 'つかれちゃった…寝かせてあげよう' };
      b = gain(p, 'happy', 16); gain(p, 'energy', -8); gain(p, 'hunger', -4);
      p.care.play++; careExp(p, b < 60); S.cnt.ball++; missionProg('ball'); r.fx = 'ball'; r.snd = 'pop'; r.msg = pick(['えいっ!', 'たのしい〜!', 'もっと遊ぼ!']); break;
    case 'bath':
      if (p.clean >= 95 && p.poop === 0) return { ok: false, msg: 'もうぴかぴかだよ✨' };
      b = gain(p, 'clean', 100); gain(p, 'happy', 4); p.poop = 0;
      p.care.clean++; careExp(p, b < 60); S.cnt.bath++; missionProg('bath'); r.fx = 'bath'; r.snd = 'bubble'; r.msg = pick(['あわあわ〜', 'さっぱり!', 'いい気もち〜']); break;
    case 'clean':
      if (p.poop <= 0) return { ok: false, msg: 'うんちはないよ。きれいきれい!' };
      var n = p.poop; p.poop = 0; b = gain(p, 'clean', 10 * n); gain(p, 'happy', 3);
      p.care.clean++; careExp(p, true); S.cnt.clean += n; missionProg('clean', n); r.fx = 'sweep'; r.snd = 'sweep'; r.msg = 'すっきり!ありがとう'; break;
    case 'lights':
      if (p.sleep && p.lights) {   // 自分で 寝た子の 電気を けす
        p.lights = false; p.care.sleep++; careExp(p, true); r.snd = 'sleep'; r.msg = 'でんきを消したよ。おやすみ…'; break;
      }
      if (p.sleep) {
        p.sleep = false; p.lights = true; p.wokeAt = Date.now();
        if (isNight() || p.energy < 50) { gain(p, 'happy', -6); r.msg = 'ふぁ…まだ眠いよ…'; } else r.msg = 'おはよう!';
        r.snd = 'tap'; break;
      }
      if (p.energy >= 85 && !isNight()) return { ok: false, msg: 'まだ眠くないよ!' };
      p.sleep = true; p.lights = false; p.nightSleep = isNight(); p.care.sleep++; careExp(p, p.energy < 50);
      r.snd = 'sleep'; r.msg = 'おやすみなさい…'; break;
    case 'med':
      if (!p.sick) return { ok: false, msg: '元気だよ!くすりはいらないよ' };
      p.sick = false; p.bad = 0; gain(p, 'happy', -5); careExp(p, true); r.fx = '💊'; r.snd = 'happy'; r.msg = 'にがい…でも元気になった!'; break;
    case 'pet':
      if (p.sleep) return { ok: true, msg: 'すやすや…(なでなで)', fx: 'heart', snd: 'tap' };
      gain(p, 'happy', 3); p.care.pet++; S.cnt.pet++;
      if (S.petDay.date !== today()) S.petDay = { date: today(), n: 0 };
      if (S.petDay.n < 20) { S.petDay.n++; if (S.petDay.n % 3 === 0) addNaka(p, 1); if (S.petDay.n % 2 === 0) addExp(p, 1); }
      missionProg('pet'); r.fx = 'heart'; r.snd = 'pop'; r.msg = pick(['えへへ', 'くすぐったい!', 'だいすき!', 'もっと〜']); break;
  }
  checkAch(); save();
  return r;
}

/* ---------- たまご・成長 ---------- */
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
function decideAdult(p) {
  var c = p.care, sc = { genki: c.play * 1.0, kuishinbo: c.snack * 1.4, amaenbo: c.pet * 0.45, kireizuki: c.clean * 1.3, nonbiri: c.sleep * 2.5 }, best = 'nonbiri', k;
  for (k in sc) if (sc[k] > sc[best]) best = k;
  p.pers = best; p.form = PERS[best].form; S.persSeen[best] = 1;
  p.shiny = p.shinyEgg || (p.place === 'home' && p.sickN === 0 && p.neglect < 180 && p.naka >= 45);
}
function growTo(p) {   // 成長できたら 段階を 上げる(ほいくえん でも つかう)
  discover(p.sid);   // 念のため(図鑑の記録が なくても こわれないように)
  if (p.stage === 0 && p.exp >= GROW_EXP[0]) { p.stage = 1; S.owned[p.sid].raised[1] = 1; addXP(20); return { to: 1 }; }
  if (p.stage === 1 && p.exp >= GROW_EXP[1]) {
    p.stage = 2; var o = S.owned[p.sid]; o.raised[2] = 1;
    decideAdult(p);
    o.forms[p.form] = 1; o.pers[p.pers] = 1;
    if (p.shiny) { o.shiny = 1; S.cnt.shiny++; }
    S.cnt.adult++; addXP(30); checkAch();
    return { to: 2, pers: p.pers, form: p.form, shiny: p.shiny };
  }
  return null;
}
function checkGrow(p) {
  if (!p || p.stage < 0 || p.sleep) return null;
  var g = growTo(p); if (g) save(); return g;
}
function canTabidachi(p) { return p && p.stage === 2 && p.naka >= 100; }
function tabidachi(uid) {
  var p = petByUid(uid); if (!canTabidachi(p)) return null;
  S.stamps.push({ sid: p.sid, pers: p.pers, form: p.form, shiny: p.shiny, date: today() });
  S.owned[p.sid].tabi = (S.owned[p.sid].tabi || 0) + 1;
  S.cnt.tabi++; S.coins += 300; S.kakera += 30; S.tickets += 1; addXP(100);
  S.pets = S.pets.filter(function (x) { return x.uid !== uid; });
  if (S.active === uid) S.active = 0;
  checkAch(); save();
  return { coin: 300, kakera: 30, ticket: 1 };
}

/* ---------- なかま・ほいくえん・あずかり所 ---------- */
function canRaise() { return nakamaList().length < MAX_NAKAMA; }
function setActive(uid) {   // 育てる子を えらぶ(いまの子は「なかま」で おやすみ)
  var p = petByUid(uid); if (!p) return { ok: false };
  if (p.place === 'egg' && !canRaise()) return { ok: false, msg: 'なかまがいっぱい(' + MAX_NAKAMA + 'ひき)。たびだちさせると、あきができるよ' };
  tick();
  var cur = P(); if (cur && cur.uid !== uid) cur.place = 'rest';
  p.place = 'home'; S.active = uid; S.last = Date.now(); save();
  return { ok: true };
}
function toHoiku(uid) {
  var p = petByUid(uid); if (!p || p.stage < 0) return { ok: false };
  if (p.stage >= 2) return { ok: false, msg: 'おとなは、ほいくえんには入れないよ' };
  if (hoikuList().length >= HOIKU_MAX) return { ok: false, msg: 'ほいくえんはいっぱい(' + HOIKU_MAX + 'ひきまで)' };
  tick();
  if (p.place === 'home') S.active = 0;
  p.place = 'hoiku'; p.sleep = false; p.poop = 0; p.sick = false;
  S.cnt.hoiku++; checkAch(); save(); return { ok: true };
}
function fromHoiku(uid) { var p = petByUid(uid); if (!p) return; tick(); p.place = 'rest'; save(); }
function eggBack(uid) {   // たまごを かけらに もどす
  var p = petByUid(uid); if (!p || p.place !== 'egg') return 0;
  var k = KAKERA_BACK[spById(p.sid).r - 1];
  S.pets = S.pets.filter(function (x) { return x.uid !== uid; });
  S.kakera += k; S.cnt.back++; save(); return k;
}
function addEggToStore(sid, shiny) {
  if (eggList().length >= MAX_EGGS) return null;
  var p = newPet(sid); p.shinyEgg = !!shiny; S.pets.push(p); return p;
}

/* ---------- ガチャ ---------- */
function rollRarity() { var r = Math.random() * 100, a = 0; for (var i = 0; i < 5; i++) { a += RARE_RATE[i]; if (r < a) return i + 1; } return 1; }
function discover(sid) { if (!S.owned[sid]) S.owned[sid] = { at: Date.now(), raised: [0, 0, 0], shiny: 0, tabi: 0, forms: {}, pers: {} }; }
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
  var isNew = !S.owned[sp.id], res = { sp: sp, isNew: isNew, forced: forced, kakera: 0, egg: false, eggKak: 0 };
  if (isNew) {
    discover(sp.id); S.gacha.since = 0;
    res.egg = !!addEggToStore(sp.id);
    if (!res.egg) { res.eggKak = KAKERA_BACK[sp.r - 1]; S.kakera += res.eggKak; }
  } else { res.kakera = KAKERA_GET[sp.r - 1]; S.kakera += res.kakera; S.gacha.since++; }
  S.gacha.pulls++; S.cnt.gacha++; missionProg('gacha'); addXP(5); checkAch(); save();
  return res;
}
function tenjoLeft() { return GACHA_TENJO - S.gacha.since; }
function exchange(sid, kind) {   // かけらで 交換: new=まだ会っていない子 / egg=会った子を もう1つ / shiny=きらきらたまご
  var sp = spById(sid), cost = kind === 'shiny' ? KAKERA_SHINY : kind === 'egg' ? KAKERA_EGG : KAKERA_COST[sp.r - 1];
  if (kind === 'shiny' && !(S.owned[sid] && S.owned[sid].raised[2])) return { ok: false, msg: 'おとなまで育てた子だけ交換できるよ' };
  if (S.kakera < cost) return { ok: false, msg: 'かけらがたりないよ(あと' + (cost - S.kakera) + 'こ)' };
  if (eggList().length >= MAX_EGGS) return { ok: false, msg: 'たまごのあずかり所がいっぱい(' + MAX_EGGS + 'こ)だよ' };
  var wasNew = !S.owned[sid];
  S.kakera -= cost; discover(sid); addEggToStore(sid, kind === 'shiny'); checkAch(); save();
  return { ok: true, isNew: wasNew };
}
function limitedNow() { var m = new Date().getMonth() + 1; for (var i = 0; i < LIMITED.length; i++) if (LIMITED[i].month === m) return LIMITED[i]; return null; }
function limitedKey() { var d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1); }
function canClaimLimited() { return !!limitedNow() && !S.limitedGot[limitedKey()]; }
function claimLimited() {
  var sp = limitedNow(); if (!sp || S.limitedGot[limitedKey()]) return { ok: false };
  if (eggList().length >= MAX_EGGS) return { ok: false, msg: 'たまごのあずかり所がいっぱいだよ。たまごを育てるか、かけらにもどしてね' };
  S.limitedGot[limitedKey()] = 1; discover(sp.id); addEggToStore(sp.id); checkAch(); save();
  return { ok: true, sp: sp };
}

/* ---------- へや ---------- */
function buyRoom(id) {
  var it = null, i;
  for (i = 0; i < WALLS.length; i++) if (WALLS[i].id === id) it = WALLS[i];
  for (i = 0; i < ITEMS.length; i++) if (ITEMS[i].id === id) it = ITEMS[i];
  if (!it) return { ok: false };
  if (S.room.have.indexOf(id) >= 0) { equipRoom(id); return { ok: true, equip: true }; }
  if (S.coins < it.cost) return { ok: false, msg: 'コインがたりないよ' };
  S.coins -= it.cost; S.room.have.push(id); S.cnt.buy++; equipRoom(id); addXP(5); checkAch(); save();
  return { ok: true, bought: true };
}
function equipRoom(id) {
  if (id.indexOf('w_') === 0) { S.room.wall = id; save(); return; }
  for (var i = 0; i < ITEMS.length; i++) if (ITEMS[i].id === id) {
    var sl = ITEMS[i].slot; S.room.items[sl] = S.room.items[sl] === id ? '' : id; save(); return;
  }
}

/* ---------- 実績 ---------- */
function keiDone(kid) { return SPECIES.every(function (s) { return s.kei !== kid || S.owned[s.id]; }); }
function achCond(id) {
  var n = ownedCount();
  if (id.indexOf('kei_') === 0) return keiDone(id.slice(4));
  switch (id) {
    case 'hatch1': return S.pets.some(function (p) { return p.stage >= 0; }) || S.cnt.adult > 0 || S.cnt.tabi > 0;
    case 'child1': return S.pets.some(function (p) { return p.stage >= 1; }) || S.cnt.adult > 0;
    case 'adult1': return S.cnt.adult >= 1;
    case 'adult5': return S.cnt.adult >= 5;
    case 'adult20': return S.cnt.adult >= 20;
    case 'form3': for (var k in S.owned) if (S.owned[k].forms && Object.keys(S.owned[k].forms).length >= 3) return true; return false;
    case 'form10': return formCount() >= 10;
    case 'form40': return formCount() >= 40;
    case 'shiny1': return S.cnt.shiny >= 1;
    case 'shiny5': return S.cnt.shiny >= 5;
    case 'pers5': return Object.keys(S.persSeen).length >= 5;
    case 'tabi1': return S.cnt.tabi >= 1;
    case 'tabi5': return S.cnt.tabi >= 5;
    case 'hoiku1': return S.cnt.hoiku >= 1;
    case 'col10': return n >= 10; case 'col30': return n >= 30; case 'col60': return n >= 60; case 'col90': return n >= 90; case 'col120': return n >= SPECIES.length;
    case 'keiall': return KEI.every(function (k) { return SPECIES.some(function (s) { return s.kei === k.id && S.owned[s.id]; }); });
    case 'star5': return SPECIES.some(function (s) { return s.r === 5 && S.owned[s.id]; });
    case 'limited1': return LIMITED.some(function (s) { return S.owned[s.id]; });
    case 'limited4': return LIMITED.filter(function (s) { return S.owned[s.id]; }).length >= 4;
    case 'game30': return S.cnt.games >= 30;
    case 'game100': return S.cnt.games >= 100;
    case 'catch40': return S.best.catch >= 40;
    case 'look15': return S.best.look >= 15;
    case 'card1': return S.best.card <= 6;
    case 'balloon25': return S.best.balloon >= 25;
    case 'login7': return S.login.total >= 7; case 'login30': return S.login.total >= 30; case 'login60': return S.login.total >= 60;
    case 'room5': return S.cnt.buy >= 5;
    case 'pet100': return S.cnt.pet >= 100;
    case 'pet500': return S.cnt.pet >= 500;
    case 'lv10': return S.level >= 10; case 'lv20': return S.level >= 20;
  }
  return false;
}
function checkAch() {
  ACHS.forEach(function (a) {
    if (!S.ach[a.id] && achCond(a.id)) { S.ach[a.id] = Date.now(); S.coins += a.coin; if (a.kakera) S.kakera += a.kakera; EVQ.push({ t: 'ach', a: a }); }
  });
}

/* ---------- ミニゲームの ごほうび(1日 GAME_FULL 回までは まるまる、そのあとは すこし) ---------- */
function gameLeft() { if (S.gameDay.date !== today()) S.gameDay = { date: today(), n: 0 }; return Math.max(0, GAME_FULL - S.gameDay.n); }
function gameReward(kind, score, coin) {
  var full = gameLeft() > 0;
  coin = Math.min(GAME_MAX_COIN, Math.max(0, Math.round(coin)));
  if (!full) coin = Math.max(1, Math.round(coin / 5));
  S.gameDay.n++;
  S.cnt.games++;
  if (kind === 'catch' && score > S.best.catch) S.best.catch = score;
  if (kind === 'look' && score > S.best.look) S.best.look = score;
  if (kind === 'card' && score < S.best.card) S.best.card = score;
  if (kind === 'balloon' && score > S.best.balloon) S.best.balloon = score;
  S.coins += coin; S.cnt.coinsGame += coin; missionProg('game'); missionProg('score', coin);
  var p = P();
  if (full) {
    addXP(5);
    if (p && p.stage >= 0 && !p.sleep) { gain(p, 'happy', 10); gain(p, 'energy', -6); gain(p, 'hunger', -3); addExp(p, 3); addNaka(p, 1); p.care.play++; }
  }
  checkAch(); save();
  return { coin: coin, full: full };
}
