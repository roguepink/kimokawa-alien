/* core.js — ゲームの なかみ(じょうたい・時間・お世話・ガチャ・あずかり所・ほいくえん・うら庭・あやしまれ・日記・ミッション・実績・ほぞん) */
'use strict';

var SAVE_KEY = 'kimokawa-alien-save-v1';   // ふわもち時代の データとは べつ
var CAN_SAVE = (function () { try { localStorage.setItem('ka-t', '1'); localStorage.removeItem('ka-t'); return true; } catch (e) { return false; } })();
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
    cnt: { feed: 0, snack: 0, pet: 0, bath: 0, clean: 0, ball: 0, games: 0, gacha: 0, adult: 0, tabi: 0, shiny: 0, buy: 0, coinsGame: 0, hoiku: 0, back: 0, gero: 0, mib: 0, niwa: 0, hon: 0, lvup: 0, fuse: 0, photo: 0, evt: 0 },
    persSeen: {}, stamps: [], best: { catch: 0, look: 0, card: 99, balloon: 0, gero: 0, henso: 0 },
    set: { sound: true }, tut: 0, petDay: { date: '', n: 0 }, gameDay: { date: '', n: 0 }, limitedGot: {},
    ayashi: 0, diary: [], hints: {}, fnew: {}, niwaDay: { date: '', n: 0 }, mib: { d: '', plan: 0, n: 0, next: 0, up: 0 }, evt: { d: '', n: 0, next: 0, last: '' }, dayCnt: { d: '', feed: 0, pet: 0, food: '' }, likes: {},
    bg: { cur: 'oshiire', have: ['oshiire'] }, fuse: { next: 1, log: [] }, fsp: {}, album: [], week: { k: '', list: [], all: false, n: 0 }, mibQuiet: 0, evtSeen: {}
  };
}
function newPet(sid) {
  return { uid: S.nextUid++, sid: sid, stage: -1, place: 'egg', exp: 0, hunger: 60, happy: 70, energy: 85, clean: 90, naka: 0,
    poop: 0, poopT: 0, sick: false, sleep: false, lights: true, nightSleep: false, bad: 0, neglect: 0, sickN: 0,
    care: { snack: 0, play: 0, pet: 0, clean: 0, sleep: 0 }, pers: '', form: '', shiny: false, shinyEgg: false, born: 0, eggTap: 0, got: Date.now(),
    day: { d: '', exp: 0, naka: 0 }, nick: '', lastFood: '', visit: '', nakaT: 0, lv: 1, fuseD: '', photo: 0 };
}
function P() { for (var i = 0; i < S.pets.length; i++) if (S.pets[i].uid === S.active && S.pets[i].place === 'home') return S.pets[i]; return null; }
function petByUid(u) { for (var i = 0; i < S.pets.length; i++) if (S.pets[i].uid === u) return S.pets[i]; return null; }
function ownedCount() { var n = 0; SPECIES.forEach(function (s) { if (S.owned[s.id]) n++; }); return n; }
function eggList() { return S.pets.filter(function (p) { return p.place === 'egg'; }); }
function nakamaList() { return S.pets.filter(function (p) { return p.place !== 'egg' && p.place !== 'niwa'; }); }   // うら庭の子は 数に 入らない
function niwaList() { return S.pets.filter(function (p) { return p.place === 'niwa'; }); }
function hoikuList() { return S.pets.filter(function (p) { return p.place === 'hoiku'; }); }
function formCount() { var n = 0, k; for (k in S.owned) if (S.owned[k].forms) n += Object.keys(S.owned[k].forms).length; return n; }

/* ---------- ほぞん ---------- */
function save() { if (!S || !CAN_SAVE) return; try { localStorage.setItem(SAVE_KEY, JSON.stringify(S)); } catch (e) {} }
function load() {
  var raw = null;
  if (CAN_SAVE) try { raw = localStorage.getItem(SAVE_KEY); } catch (e) {}
  if (raw) { try { S = fixState(JSON.parse(raw)); return true; } catch (e) {} }
  S = newState(); fspLoad(S.fsp); return false;
}
function fixState(o) {   // 古い データや かけた データでも うごくように 足りない ところを うめる
  var base = newState(), k;
  if (!o || typeof o !== 'object' || !o.pets) throw new Error('bad');
  for (k in base) if (o[k] === undefined) o[k] = base[k];
  ['gacha', 'login', 'mis', 'room', 'cnt', 'best', 'set', 'petDay', 'gameDay', 'niwaDay', 'dayCnt', 'mib', 'evt', 'bg', 'fuse', 'week'].forEach(function (n) { for (var j in base[n]) if (o[n][j] === undefined) o[n][j] = base[n][j]; });
  fspLoad(o.fsp);   // 合体の子の 登録を 先に 読む(spById で 使う)
  for (k in o.owned) {
    var w = o.owned[k]; if (!w.forms) w.forms = {}; if (!w.pers) w.pers = {}; if (!w.raised) w.raised = [0, 0, 0];
    if (!w.ms) w.ms = {};   // 前の版の 記録から 節目の すがたを うめる
    var wd = today(new Date(w.at || Date.now()));
    if (w.raised[1] && !w.ms[10]) w.ms[10] = { f: '', p: '', s: 0, d: wd };
    if (w.raised[2] && !w.ms[25]) w.ms[25] = { f: Object.keys(w.forms)[0] || '', p: Object.keys(w.pers)[0] || '', s: w.shiny ? 1 : 0, d: wd };
    w.lvMax = Math.max(w.lvMax || 1, w.raised[2] ? 25 : w.raised[1] ? 10 : 1);
  }
  var eggs = 0;
  o.pets.forEach(function (p) {
    if (!p.care) p.care = { snack: 0, play: 0, pet: 0, clean: 0, sleep: 0 };
    if (!p.day) p.day = { d: '', exp: 0, naka: 0 };
    if (!p.place) p.place = p.uid === o.active ? 'home' : (p.stage < 0 ? 'egg' : 'rest');
    if (p.stage === 2 && !p.form && p.pers) p.form = PERS[p.pers].form;
    if (p.place === 'egg') eggs++;
    // 前の版(育ちレベルの ない データ)からの 引きつぎ: 経験から レベルを 決める(段階の 下限は まもる)
    if (!p.lv || p.lv < 1) p.lv = Math.max(1, Math.min(LV_MAX, lvFromExp(p.exp || 0)));
    if (p.stage >= 1 && p.lv < 10) p.lv = 10;
    if (p.stage >= 2 && p.lv < 25) p.lv = 25;
    if (p.stage >= 2 && p.exp < lvExp(p.lv)) p.exp = lvExp(p.lv);
    if (p.stage === 1 && p.lv >= 25) p.lv = 24;
    if (p.fuseD === undefined) p.fuseD = '';
    var ow = o.owned[p.sid];
    if (ow && p.stage >= 0) { ow.lvMax = Math.max(ow.lvMax || 1, p.lv); if (!ow.ms) ow.ms = {}; LV_MS.forEach(function (m) { if (p.lv >= m && !ow.ms[m]) ow.ms[m] = { f: m >= 25 ? p.form : '', p: m >= 25 ? p.pers : '', s: p.shiny && m >= 25 ? 1 : 0, d: today() }; }); }
    if (!o.owned[p.sid] && spExists(p.sid)) o.owned[p.sid] = { at: Date.now(), raised: [0, 0, 0], shiny: 0, tabi: 0, forms: {}, pers: {} };
  });
  o.pets = o.pets.filter(function (p) { return spExists(p.sid); });
  if (o.bg.have.indexOf('oshiire') < 0) o.bg.have.unshift('oshiire');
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
  if (dt >= 180) S.mibQuiet = now + 10 * 60000;   // 3時間 以上 るすに したら、帰ってきて 10分は 黒い服の人も できごとも 来ない
  dt = Math.min(dt, 60 * 24 * 7);              // 7日より ながく るすでも 計算は 7日ぶんまで(しなない・いえでしない)
  hoikuList().forEach(function (q) { hoikuStep(q, dt); });
  S.pets.forEach(function (q) { if (q.place === 'rest' && q.stage >= 0) nakaTime(q, dt * 1.5 / 1440); if (q.place === 'niwa') { nakaTime(q, dt * 2 / 1440); q.exp += dt * NIWA_EXP_DAY / 1440; growTo(q); } });
  S.ayashi = clamp((S.ayashi || 0) - dt / 6, 0, 100);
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
    if (p.happy < 25) S.ayashi = clamp(S.ayashi + 0.5 * f, 0, 100);   // さみしくて さわぐと 近所に あやしまれる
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
/* 時間で ふえる なかよし(1日の 上限とは べつ。はしたは nakaT に ためる) */
function nakaTime(p, n) { p.nakaT = (p.nakaT || 0) + n; var w = Math.floor(p.nakaT); if (w > 0) { p.nakaT -= w; p.naka = clamp(p.naka + w, 0, 100); } }
/* ほいくえん: おなかは へらない。ゆっくり 育つ(のんびり 育つので ねぼすけ・ぶよぶよ変異に なりやすい。ピカピカ色には ならない) */
function hoikuStep(p, minutes) {
  if (p.stage < 0) return;
  nakaTime(p, minutes * 3 / 1440);
  if (p.stage >= 2) return;
  p.exp += minutes / 5 * 0.12;
  p.care.sleep += minutes / 600;
  var g = growTo(p);
  if (g && g.to) {
    EVQ.push({ t: 'hoiku', uid: p.uid, to: g.to });
    if (g.to === 2) { p.place = 'niwa'; S.cnt.niwa++; EVQ.push({ t: 'toNiwa', uid: p.uid }); }   // 成体は うら庭へ(ほいくえんの 枠を あける)
  }
}
/* ようすを 見に行く(ほいくえんの子 1日1回)。えらんだ お世話で 変異が かわる */
var VISIT = { pet: { care: 'pet', n: 25, msg: 'なでなで…ぬるっ' }, play: { care: 'play', n: 12, msg: 'いっしょに遊んだ!' }, snack: { care: 'snack', n: 9, msg: 'おやつをあげた!' }, clean: { care: 'clean', n: 9, msg: 'ぬめりを取った!' } };
function canVisit(p) { return p && p.place === 'hoiku' && p.visit !== today(); }
function hoikuVisit(uid, kind) {
  var p = petByUid(uid), v = VISIT[kind]; if (!canVisit(p) || !v) return null;
  tick(); p.visit = today(); p.care[v.care] += v.n; p.naka = clamp(p.naka + 2, 0, 100); addXP(3); checkAch(); save();
  return { msg: v.msg };
}

/* ---------- けいけん・レベル ---------- */
function xpNeed(lv) { return 40 + lv * 25; }
/* 飼い主ランクで 少しずつ 開く しかけ(さいしょは お世話・ゲーム・ガチャだけ) */
var FEATS = [
  { id: 'mis', lv: 2, name: 'ミッション', emo: '📋' },
  { id: 'login', lv: 2, name: '母星との通信(毎日のおくりもの)', emo: '📡' },
  { id: 'hoiku', lv: 3, name: '宇宙ほいくえん', emo: '🏫' },
  { id: 'shop', lv: 4, name: 'もようがえ', emo: '🛋️' },
  { id: 'kakera', lv: 4, name: '宇宙のかけら(図鑑の子と交換)', emo: '🧩' },
  { id: 'ach', lv: 5, name: '実績・アルバム', emo: '🏆' },
  { id: 'week', lv: 7, name: '今週のチャレンジ', emo: '🗓️' },
  { id: 'lab', lv: 8, name: '合体ラボ', emo: '🧬' }
];
var FEAT_MAP = {}; FEATS.forEach(function (f) { FEAT_MAP[f.id] = f; });
function featOn(id) { var f = FEAT_MAP[id]; return !f || S.level >= f.lv; }
function featNew(id) { return featOn(id) && !!(S.fnew && S.fnew[id]); }
function featSeen(id) { if (S.fnew && S.fnew[id]) { delete S.fnew[id]; save(); } }
function addXP(n) {
  S.xp += n;
  while (S.xp >= xpNeed(S.level)) {
    S.xp -= xpNeed(S.level); S.level++;
    var c = 40 + S.level * 5; S.coins += c;
    EVQ.push({ t: 'level', lv: S.level, coin: c });
    FEATS.forEach(function (f) { if (f.lv === S.level) { S.fnew[f.id] = 1; EVQ.push({ t: 'feat', f: f }); } });
  }
}
function missionProg(id, n) {
  newDayCheck();
  weekProg(id, n);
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
    if (S.login.last) writeDayDiary(S.dayCnt);
    S.login.last = d; S.login.day = (S.login.day % 7) + 1; S.login.total++; S.login.pending = true;
  }
}
function claimLogin() {
  if (!S.login.pending) return null;
  var b = LOGIN_BONUS[S.login.day - 1];
  if (b.coin) S.coins += b.coin; if (b.kakera) S.kakera += b.kakera; if (b.ticket) S.tickets += b.ticket;
  S.login.pending = false; addXP(10); checkAch(); save();
  return { coin: b.coin, kakera: b.kakera, ticket: b.ticket, msg: HOME_MSG[S.login.day - 1] };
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

/* ---------- あやしまれメーター・日記・笑える反応 ---------- */
function addAyashi(n) { S.ayashi = clamp((S.ayashi || 0) + n, 0, 100); }
/* 黒い服の人: 毎日 0〜2回 ランダムに 来る(あやしまれメーターが 高いほど 来やすい)。100 になったら すぐ 来る */
function mibDay(now) {
  var d = today(), m = S.mib, a = S.ayashi || 0, r = Math.random();
  if (m.d !== d) { m.d = d; m.n = 0; m.up = 0; m.plan = a < 20 ? (r < 0.4 ? 0 : r < 0.88 ? 1 : 2) : a < 60 ? (r < 0.15 ? 0 : r < 0.7 ? 1 : 2) : (r < 0.3 ? 1 : 2); m.next = now + (2 + Math.random() * 8) * 60000; }
  if (!m.up && a >= 70 && m.plan < 2) { m.up = 1; m.plan++; m.next = Math.min(m.next, now + (1 + Math.random() * 3) * 60000); }
  return m;
}
function mibReady(now) {
  now = now || Date.now(); var p = P(); if (!p || p.stage < 0 || p.place !== 'home') return false;
  if (now < (S.mibQuiet || 0)) return false;
  var m = mibDay(now);
  if (S.ayashi >= 100 && m.n < 4) return true;
  return m.n < m.plan && now >= m.next;
}
function mibTraits(p) {   // かくしにくさ(種の とくちょう)
  var sp = spById(p.sid), t = [];
  if (['futago', 'kinoko', 'ufo', 'hitode', 'tako', 'kobu'].indexOf(sp.body) >= 0 || p.form === 'puni' || sp.r === 5) t.push('big');
  if (sp.kei === 'gas' || sp.extra === 'kemuri') t.push('gas');
  if (sp.pat === 'hikari' || sp.kei === 'kessho' || p.form === 'hime' || sp.extra === 'kira' || p.shiny) t.push('hikaru');
  if (sp.kei === 'mecha' || sp.extra === 'denki') t.push('oto');
  if (sp.kei === 'numenume' || sp.extra === 'neba' || sp.bot === 'numa') t.push('nume');
  if (sp.kei === 'shokushu' || sp.bot === 'shoku' || sp.body === 'tako' || sp.body === 'kurage') t.push('shoku');
  if (sp.kei === 'mushi' || sp.bot === 'ashi6') t.push('mozo');
  if (sp.kei === 'kinoko' || sp.top === 'kinoko') t.push('kinoko');
  if (sp.kei === 'medama' || sp.eye === 'many' || sp.eye === 'ten') t.push('me');
  return t;
}
function mibStart() {
  var p = P(), t = mibTraits(p), ids = MIB_SPOTS.map(function (x) { return x.id; }), pickd = [], good = [];
  ids.forEach(function (id) { if (!mibWhy(id, t)) good.push(id); });
  var lucky = '';
  if (good.length) pickd.push(pick(good)); else { lucky = pick(ids); pickd.push(lucky); }   // どこも ダメな子は 1か所だけ ギリギリ セーフ
  while (pickd.length < 3) { var c = pick(ids); if (pickd.indexOf(c) < 0) pickd.push(c); }
  pickd.sort(function () { return Math.random() - 0.5; });
  var m = mibDay(Date.now()); m.n++; m.next = Date.now() + (25 + Math.random() * 60) * 60000;
  S.mibCur = { spots: pickd, t: t, uid: p.uid, at: Date.now(), lucky: lucky }; save();
  return S.mibCur;
}
function mibSpot(id) { for (var i = 0; i < MIB_SPOTS.length; i++) if (MIB_SPOTS[i].id === id) return MIB_SPOTS[i]; return MIB_SPOTS[0]; }
function mibWhy(id, t) { var ng = mibSpot(id).ng, i; for (i = 0; i < ng.length; i++) if (t.indexOf(ng[i]) >= 0) return ng[i]; return ''; }
function mibResolve(spot, ms) {   // spot = 場所の id('' は 時間切れ)
  var c = S.mibCur || { t: [], spots: [] }, p = petByUid(c.uid) || P(), why = spot ? (spot === c.lucky ? '' : mibWhy(spot, c.t)) : 'time', ok = !why, sp = p ? spById(p.sid) : null, sd = spot ? mibSpot(spot) : null, res = { ok: ok, spot: spot };
  if (ok) {
    var fast = ms != null && ms < 2500;
    S.ayashi = Math.max(0, (S.ayashi || 0) - 55); S.coins += fast ? 40 : 30; S.cnt.mib++; weekProg('mib'); res.coin = fast ? 40 : 30; res.fast = fast;
    var good = sd.good && c.t.indexOf(sd.good[0]) >= 0;
    res.text = good ? sd.good[1] : pick(sd.ok); res.bye = pick(MIB_BYE);
    addDiary(pick(MIB_DIARY_OK).replace('{spot}', sd.name));
  } else {
    S.ayashi = Math.max(S.ayashi || 0, 60); if (p) gain(p, 'happy', -8);
    res.text = why === 'time' ? pick(MIB_TIMEUP) : MIB_WHY[why].replace('{spot}', sd.name); res.excuse = pick(MIB_EXCUSE);
    addDiary(pick(MIB_DIARY_NG));
  }
  S.mibCur = null; checkAch(); save(); return res;
}
function addDiary(t) { S.diary.unshift({ d: today(), t: t }); if (S.diary.length > 60) S.diary.length = 60; }
function dayCnt() { var d = today(); if (S.dayCnt.d !== d) S.dayCnt = { d: d, feed: 0, pet: 0, food: '' }; return S.dayCnt; }
function writeDayDiary(old) {   // 1日の おわりに エイリアンが 日記を 書く
  var p = P(); if (!p || p.stage < 0 || !old || !old.d) return;
  var L = DIARY_T.concat(DIARY_MORE, DIARY_K[spById(p.sid).kei] || []), t = L[(S.login.total * 7 + p.uid) % L.length], f = foodById(old.food);
  t = t.replace('{feed}', old.feed || 0).replace('{pet}', old.pet || 0).replace('{food}', f ? f.name : 'くつした');
  S.diary.unshift({ d: old.d, t: t, n: spById(p.sid).name }); if (S.diary.length > 60) S.diary.length = 60;
}
function seeFood(sp, kind) { var k = sp.id + kind; if (!S.likes[k]) { S.likes[k] = 1; return true; } return false; }
/* 同じ文を すぐ くり返さない えらび方 */
var RECENT = {};
function pickNR(arr, key, n) {
  var R = RECENT[key] || (RECENT[key] = []), c = arr.filter(function (x) { return R.indexOf(x) < 0; }), v = pick(c.length ? c : arr);
  R.push(v); while (R.length > Math.min(n || 8, arr.length - 1)) R.shift(); return v;
}
function petLines(sp, p) { return PET_ALL.concat(PET_K[sp.kei] || [], PET_P[p.pers] || []); }
function gagPool(sp, p) { return GAG_ALL.concat(GAG_K[sp.kei] || [], GAG_K[sp.kei] || [], GAG_P[p.pers] || []); }
function talkLines(sp, p, k) { var L = TRANS[k].slice(); if (k === 'normal') L = L.concat(TRANS_K[sp.kei] || [], TRANS_P[p.pers] || []); return L; }
/* 日常の できごと(1日 2回まで。家に いる 子が 起きている とき) */
function evtReady(now) {
  now = now || Date.now(); var p = P(); if (!p || p.stage < 0 || p.place !== 'home' || p.sleep) return false;
  if (now < (S.mibQuiet || 0)) return false;
  var e = S.evt, d = today();
  if (e.d !== d) { e.d = d; e.n = 0; e.next = now + (3 + Math.random() * 9) * 60000; }
  return e.n < 2 && now >= e.next;
}
function evtPool() {   // 季節の できごとは その月だけ。まだ 見ていない できごとが 出やすい
  var m = new Date().getMonth() + 1;
  return EVENTS.filter(function (x) { return !x.mon || x.mon.indexOf(m) >= 0; });
}
function evtStart() {
  var e = S.evt, L = evtPool().filter(function (x) { return x.id !== e.last; }), un = L.filter(function (x) { return !S.evtSeen[x.id]; });
  var ev = un.length && Math.random() < 0.6 ? pick(un) : pick(L);
  e.n++; e.last = ev.id; e.next = Date.now() + (30 + Math.random() * 80) * 60000; save(); return ev;
}
function evtChoose(id, k) {
  var ev = null, i; for (i = 0; i < EVENTS.length; i++) if (EVENTS[i].id === id) ev = EVENTS[i]; if (!ev) return null;
  var c = ev[k === 'b' ? 'b' : 'a'], p = P();
  addAyashi(c[2]); if (c[3]) S.coins = Math.max(0, S.coins + c[3]); if (p && c[4]) gain(p, 'happy', c[4]); if (p && c[4] > 0) addNaka(p, 1);
  S.evtSeen[id] = 1; S.cnt.evt++; missionProg('evt'); checkAch();
  save(); return { text: c[1], ay: c[2], coin: c[3] };
}
function act(type, arg) {
  var p = P();
  if (!p) return { ok: false, msg: 'なかまの画面から、育てる子を選んでね' };
  if (p.stage < 0) return { ok: false, msg: 'まだたまごだよ。たまごをタップしてね' };
  if (p.sleep && type !== 'lights' && type !== 'pet') return { ok: false, msg: 'グゥ…ゴポポ…(寝ている)' };
  var r = { ok: true }, f, b, sp = spById(p.sid), dc = dayCnt();
  switch (type) {
    case 'feed': case 'snack':
      f = arg; if (p.hunger >= (type === 'feed' ? 96 : 99)) return { ok: false, msg: 'おなかパンパン!もう入らない' };
      if (S.coins < f.cost) return { ok: false, msg: 'コインが足りないよ' };
      S.coins -= f.cost; r.food = f.id; dc.feed++; dc.food = f.id;
      if (f.id === dislikeOf(sp)) {   // 苦手な物は 吐き出す
        gain(p, 'hunger', 5); gain(p, 'happy', -4); addAyashi(4); S.cnt.gero++;
        r.newDis = seeFood(sp, 'D'); r.fx = 'gero'; r.snd = 'gero'; r.expr = 'gero'; r.msg = pick(['オエェ〜ッ!!(' + f.name + 'は苦手みたい)', 'ゲロロロ…' + f.name + 'をピカピカにして返された', 'ペッ!!' + f.name + 'は口に合わないらしい']);
        if (type === 'feed') { S.cnt.feed++; missionProg('feed'); } else { S.cnt.snack++; missionProg('snack'); }
        p.lastFood = ''; break;
      }
      var like = f.id === likeOf(sp);
      if (type === 'feed') { b = gain(p, 'hunger', f.hunger); gain(p, 'happy', (f.happy || 0) * (like ? 2 : 1)); if (f.energy) gain(p, 'energy', f.energy); S.cnt.feed++; missionProg('feed'); }
      else { gain(p, 'hunger', f.hunger); b = gain(p, 'happy', f.happy * (like ? 1.5 : 1)); p.care.snack++; S.cnt.snack++; missionProg('snack'); }
      if (f.naka) addNaka(p, f.naka);
      if (like) { addNaka(p, 1); r.newLike = seeFood(sp, 'L'); r.msg = pick(['ウマァァ!!大好物の' + f.name + 'だ!', f.name + '!!' + f.name + '!!(目が全部かがやいた)']); }
      else r.msg = pick(['ムシャ…ゴリ…ボリ…', 'ズゾゾ…(丸のみした)', 'クチャ…クチャ…うまいらしい']);
      careExp(p, b < 60 || like); p.lastFood = f.id; r.fx = 'food'; r.snd = 'eat';
      if (Math.random() < 0.15) { r.gag = GAG_ALL[0]; addAyashi(1); }
      break;
    case 'ball':
      if (p.energy < 10) return { ok: false, msg: 'ぐったり…寝かせてあげよう' };
      b = gain(p, 'happy', 16); gain(p, 'energy', -8); gain(p, 'hunger', -4); addAyashi(3);
      p.care.play++; careExp(p, b < 60); S.cnt.ball++; missionProg('ball'); r.fx = 'ball'; r.snd = 'pop'; r.msg = pick(['ギュルルン!(はねまわった)', 'キャッキャッ!(触手でキャッチ)', 'ボヨヨン!もっと!']); break;
    case 'bath':
      if (p.clean >= 95 && p.poop === 0) return { ok: false, msg: 'もうぬめりは取れてるよ' };
      b = gain(p, 'clean', 100); gain(p, 'happy', 4); p.poop = 0;
      p.care.clean++; careExp(p, b < 60); S.cnt.bath++; missionProg('bath'); r.fx = 'bath'; r.snd = 'bubble'; r.msg = pick(['ぬめりがドロ〜ッと取れた!', 'ツルツルになった!(すぐまたぬめる)', 'あわあわ…ゴポポ']); break;
    case 'clean':
      if (p.poop <= 0) return { ok: false, msg: 'ぬけがらはないよ。きれい!' };
      var n = p.poop; p.poop = 0; b = gain(p, 'clean', 10 * n); gain(p, 'happy', 3);
      p.care.clean++; careExp(p, true); S.cnt.clean += n; missionProg('clean', n); r.fx = 'sweep'; r.snd = 'sweep'; r.msg = 'ぬけがらをそうじした!(ちょっとさみしそう)'; break;
    case 'lights':
      if (p.sleep && p.lights) { p.lights = false; p.care.sleep++; careExp(p, true); r.snd = 'sleep'; r.msg = '電気を消したよ。目が順番に閉じていく…'; break; }
      if (p.sleep) {
        p.sleep = false; p.lights = true; p.wokeAt = Date.now();
        if (isNight() || p.energy < 50) { gain(p, 'happy', -6); r.msg = 'ギュ…まだ眠い…'; } else r.msg = 'ポコッ!(起きた)';
        r.snd = 'tap'; break;
      }
      if (p.energy >= 85 && !isNight()) return { ok: false, msg: 'まだ眠くないって!' };
      p.sleep = true; p.lights = false; p.nightSleep = isNight(); p.care.sleep++; careExp(p, p.energy < 50);
      r.snd = 'sleep'; r.msg = 'おやすみ…(母星の夢を見るらしい)'; break;
    case 'med':
      if (!p.sick) return { ok: false, msg: '元気だよ!宇宙ぐすりはいらない' };
      p.sick = false; p.bad = 0; gain(p, 'happy', -5); careExp(p, true); r.fx = 'med'; r.snd = 'happy'; r.msg = 'ニガッ!…でも宇宙かぜが治った!'; break;
    case 'pet':
      if (p.sleep) return { ok: true, msg: 'ネチョ…(寝ながらぬるっとした)', fx: 'heart', snd: 'tap' };
      gain(p, 'happy', 3); p.care.pet++; S.cnt.pet++; dc.pet++;
      if (S.petDay.date !== today()) S.petDay = { date: today(), n: 0 };
      if (S.petDay.n < 20) { S.petDay.n++; if (S.petDay.n % 3 === 0) addNaka(p, 1); if (S.petDay.n % 2 === 0) addExp(p, 1); }
      missionProg('pet'); r.fx = 'heart'; r.snd = 'pop'; r.msg = pickNR(petLines(sp, p), 'pet');
      if (Math.random() < 0.16) { r.gag = pickNR(gagPool(sp, p), 'gag', 6); addAyashi(r.gag.ay); r.msg = r.gag.msg; }
      break;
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
  // ピカピカ色は めずらしい: ふつうは 3%。家で 病気0・ほったらかし ほぼなし・なかよし60以上なら 20%
  var good = p.place === 'home' && p.sickN === 0 && p.neglect < 60 && p.naka >= 60;
  p.shiny = p.shinyEgg || Math.random() < (good ? 0.2 : p.place === 'home' ? 0.03 : 0);
}
function growTo(p) {   // 育ちレベルが 上がったら 見た目を 1つ かえる(ほいくえん・うら庭 でも つかう)
  if (!p || p.stage < 0) return null;
  discover(p.sid);   // 念のため(図鑑の記録が なくても こわれないように)
  var nl = Math.min(LV_MAX, lvFromExp(p.exp)), from = p.lv || 1;
  if (nl <= from) return null;
  var o = S.owned[p.sid], g = { from: from, lv: nl, to: null, ms: 0, texts: [] };
  p.lv = nl;
  for (var l = from + 1; l <= nl; l++) {
    if (l === 10 && p.stage < 1) { p.stage = 1; o.raised[1] = 1; addXP(20); g.to = 1; }
    if (l === 25 && p.stage < 2) {
      p.stage = 2; o.raised[1] = 1; o.raised[2] = 1;
      decideAdult(p);
      o.forms[p.form] = 1; o.pers[p.pers] = 1;
      if (p.shiny) { o.shiny = 1; S.cnt.shiny++; }
      S.cnt.adult++; addXP(30); g.to = 2; g.pers = p.pers; g.form = p.form; g.shiny = p.shiny;
    }
    if (LV_MS.indexOf(l) >= 0) {
      g.ms = l; if (!o.ms) o.ms = {};
      if (!o.ms[l]) o.ms[l] = { f: p.form, p: p.pers, s: p.shiny ? 1 : 0, d: today() };
      if (l >= 50) { addXP(l); S.cnt['lv' + l] = (S.cnt['lv' + l] || 0) + 1; }
      if (l === 100) { o.l100 = o.l100 || today(); }
    }
    g.texts.push(lvChangeText(spById(p.sid), l, p.form, p.pers));
    S.cnt.lvup = (S.cnt.lvup || 0) + 1;
  }
  missionProg('lvup', nl - from);
  o.lvMax = Math.max(o.lvMax || 1, nl);
  checkAch();
  return g;
}
function checkGrow(p) {
  if (!p || p.stage < 0 || p.sleep) return null;
  var g = growTo(p); if (g) save(); return g;
}
function canTabidachi(p) { return p && p.stage === 2 && p.naka >= KIKAN_NAKA; }
function petLv(p) { return p.stage < 0 ? 0 : (p.lv || 1); }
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
  if ((p.place === 'egg' || p.place === 'niwa') && !canRaise()) return { ok: false, msg: 'なかまがいっぱい(' + MAX_NAKAMA + 'ひき)。成体をうら庭に出すと、あきができるよ' };
  tick();
  var cur = P(); if (cur && cur.uid !== uid) cur.place = 'rest';
  p.place = 'home'; S.active = uid; S.last = Date.now(); save();
  return { ok: true };
}
function toHoiku(uid) {
  var p = petByUid(uid); if (!p || p.stage < 0) return { ok: false };
  if (p.stage >= 2) return { ok: false, msg: '成体は、ほいくえんには入れないよ。うら庭に出してね' };
  if (hoikuList().length >= HOIKU_MAX) return { ok: false, msg: 'ほいくえんはいっぱい(' + HOIKU_MAX + 'ひきまで)' };
  tick();
  if (p.place === 'home') S.active = 0;
  p.place = 'hoiku'; p.sleep = false; p.poop = 0; p.sick = false;
  S.cnt.hoiku++; checkAch(); save(); return { ok: true };
}
function eggToHoiku(uid) {   // あずかり所の たまごを かえして そのまま ほいくえんへ
  var p = petByUid(uid); if (!p || p.place !== 'egg') return { ok: false };
  if (!canRaise()) return { ok: false, msg: 'なかまがいっぱい(' + MAX_NAKAMA + 'ひき)。成体をうら庭に出してね' };
  if (hoikuList().length >= HOIKU_MAX) return { ok: false, msg: 'ほいくえんはいっぱい(' + HOIKU_MAX + 'ひきまで)' };
  tick(); hatch(p); p.place = 'hoiku'; S.cnt.hoiku++; checkAch(); save(); return { ok: true };
}
function toNiwa(uid) {
  var p = petByUid(uid); if (!p || p.stage < 2) return { ok: false, msg: '成体だけ、うら庭に出せるよ' };
  tick(); if (p.place === 'home') S.active = 0;
  p.place = 'niwa'; p.sleep = false; p.poop = 0; p.sick = false; S.cnt.niwa++; checkAch(); save(); return { ok: true };
}
/* うら庭の子が ときどき 遊びに来る(1時間ごとに 1ぴき) */
function niwaVisitor() { var L = niwaList(); if (!L.length) return null; return L[Math.floor(Date.now() / 3600000) % L.length]; }
function niwaPat(uid) {
  var p = petByUid(uid); if (!p || p.place !== 'niwa') return null;
  if (S.niwaDay.date !== today()) S.niwaDay = { date: today(), n: 0 };
  if (S.niwaDay.n >= NIWA_VISIT_CAP) return { ok: false };
  S.niwaDay.n++; p.naka = clamp(p.naka + 1, 0, 100); S.coins += 3; missionProg('niwa'); save(); return { ok: true, naka: p.naka };
}
function fromHoiku(uid) { var p = petByUid(uid); if (!p) return; tick(); p.place = 'rest'; save(); }
function eggBack(uid) {   // たまごを かけらに もどす
  var p = petByUid(uid); if (!p || p.place !== 'egg') return 0;
  var k = KAKERA_BACK[spById(p.sid).r - 1];
  S.pets = S.pets.filter(function (x) { return x.uid !== uid; });
  S.kakera += k; S.cnt.back++; save(); return k;
}
function bulkBackList() {   // まとめて もどせる たまご(もう かえしたことの ある子・ピカピカと季節の子は のこす)
  return eggList().filter(function (p) { var o = S.owned[p.sid], sp = spById(p.sid); return o && o.raised[0] && !p.shinyEgg && !sp.limited; });
}
function eggBackSel(uids) {   // えらんだ たまごを まとめて かけらに もどす
  var k = 0, ids = {}, n = 0;
  eggList().forEach(function (p) { if (uids.indexOf(p.uid) >= 0) { ids[p.uid] = 1; k += KAKERA_BACK[spById(p.sid).r - 1]; n++; } });
  S.pets = S.pets.filter(function (p) { return !ids[p.uid]; });
  S.kakera += k; S.cnt.back += n; save(); return { n: n, k: k };
}
function eggBackAll() {
  var L = bulkBackList(), k = 0, ids = {};
  L.forEach(function (p) { ids[p.uid] = 1; k += KAKERA_BACK[spById(p.sid).r - 1]; });
  S.pets = S.pets.filter(function (p) { return !ids[p.uid]; });
  S.kakera += k; S.cnt.back += L.length; save(); return { n: L.length, k: k };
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
function exchange(sid, kind) {   // かけらで 交換: new=まだ会っていない子 / egg=会った子を もう1つ / shiny=ピカピカたまご
  var sp = spById(sid), cost = kind === 'shiny' ? KAKERA_SHINY : kind === 'egg' ? KAKERA_EGG : KAKERA_COST[sp.r - 1];
  if (kind === 'shiny' && !(S.owned[sid] && S.owned[sid].raised[2])) return { ok: false, msg: '成体まで育てた子だけ交換できるよ' };
  if (S.kakera < cost) return { ok: false, msg: 'かけらがたりないよ(あと' + (cost - S.kakera) + 'こ)' };
  var wasNew = !S.owned[sid];
  if (eggList().length >= MAX_EGGS) {   // いっぱいでも、まだ会っていない子は 図鑑に のせられる
    if (wasNew) { S.kakera -= cost; discover(sid); checkAch(); save(); return { ok: true, isNew: true, zukanOnly: true }; }
    return { ok: false, msg: 'あずかり所がいっぱい(' + MAX_EGGS + 'こ)。「なかま」の「まとめてかけらにもどす」で空けてね' };
  }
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
    case 'niwa1': return S.cnt.niwa >= 1;
    case 'gero10': return S.cnt.gero >= 10;
    case 'mib3': return S.cnt.mib >= 3;
    case 'like8': var lk = 0, kk; for (kk in S.likes) if (kk.slice(-1) === 'L') lk++; return lk >= 8;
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
    case 'gero30': return (S.best.gero || 0) >= 30;
    case 'henso10': return (S.best.henso || 0) >= 10;
    case 'login7': return S.login.total >= 7; case 'login30': return S.login.total >= 30; case 'login60': return S.login.total >= 60;
    case 'room5': return S.cnt.buy >= 5;
    case 'pet100': return S.cnt.pet >= 100;
    case 'pet500': return S.cnt.pet >= 500;
    case 'lv10': return S.level >= 10; case 'lv20': return S.level >= 20; case 'lv30': return S.level >= 30;
    case 'plv50': return lvTopCount(50) >= 1; case 'plv75': return lvTopCount(75) >= 1; case 'plv100': return lvTopCount(100) >= 1; case 'plv100x3': return lvTopCount(100) >= 3;
    case 'lvup100': return S.cnt.lvup >= 100; case 'lvup500': return S.cnt.lvup >= 500;
    case 'fuse1': return S.cnt.fuse >= 1; case 'fuse10': return S.cnt.fuse >= 10; case 'fuse30': return S.cnt.fuse >= 30;
    case 'fsp1': return fspCount() >= 1; case 'fsp10': return fspCount() >= 10; case 'fsp36': return fspCount() >= FUSE_SP.length;
    case 'photo1': return S.cnt.photo >= 1; case 'photo30': return S.cnt.photo >= 30;
    case 'room3': return S.bg.have.filter(function (r) { return r.indexOf('k_') < 0; }).length >= 3;
    case 'room5b': return S.bg.have.indexOf('ship') >= 0;
    case 'roomall': return S.bg.have.length >= ROOMS.length;
    case 'week1': return S.week.n >= 1; case 'week10': return S.week.n >= 10;
    case 'evt20': return S.cnt.evt >= 20; case 'evtall': return EVENTS.every(function (e) { return S.evtSeen[e.id]; });
    case 'niwa10': return S.cnt.niwa >= 10;
  }
  return false;
}
function lvTopCount(l) { var n = 0, k; for (k in S.owned) if ((S.owned[k].lvMax || 0) >= l) n++; return n; }
function fspCount() { return FUSE_SP.filter(function (s) { return S.owned[s.id]; }).length; }
function checkAch() {
  roomCheck();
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
  if (kind === 'gero' && score > (S.best.gero || 0)) S.best.gero = score;
  if (kind === 'henso' && score > (S.best.henso || 0)) S.best.henso = score;
  S.coins += coin; S.cnt.coinsGame += coin; missionProg('game'); missionProg('score', coin); addAyashi(2);
  var p = P();
  if (full) {
    addXP(5);
    if (p && p.stage >= 0 && !p.sleep) { gain(p, 'happy', 10); gain(p, 'energy', -6); gain(p, 'hunger', -3); addExp(p, 3); addNaka(p, 1); p.care.play++; }
  }
  checkAch(); save();
  return { coin: coin, full: full };
}

/* ---------- 背景(部屋が 広がる) ---------- */
function roomCheck() {
  ROOMS.forEach(function (r) { if (S.bg.have.indexOf(r.id) < 0 && roomOpen(r)) { S.bg.have.push(r.id); EVQ.push({ t: 'room', r: r }); } });
}
function setBg(id) { if (S.bg.have.indexOf(id) < 0) return false; S.bg.cur = id; save(); return true; }

/* ---------- 毎週の チャレンジ ---------- */
function weekKey(d) { d = d ? new Date(d) : new Date(); var w = (d.getDay() + 6) % 7; d.setDate(d.getDate() - w); return today(d); }   // その週の 月曜
function weekCheck() {
  var k = weekKey();
  if (S.week.k !== k) {
    var pool = WEEKLY.slice(), list = [];
    while (list.length < 3) { var m = pool.splice(rnd(pool.length), 1)[0]; list.push({ id: m.id, text: m.text, goal: m.goal, prog: 0, done: false, got: false }); }
    S.week = { k: k, list: list, all: false, n: S.week.n || 0 };
  }
  return S.week;
}
function weekProg(id, n) {
  if (!S || !S.week) return; weekCheck();
  S.week.list.forEach(function (m) { if (m.id === id && !m.done) { m.prog = Math.min(m.goal, m.prog + (n || 1)); if (m.prog >= m.goal) { m.done = true; EVQ.push({ t: 'weekdone', text: m.text }); } } });
}
function claimWeek(i) {
  weekCheck(); var m = S.week.list[i]; if (!m || !m.done || m.got) return null;
  m.got = true; S.coins += WEEK_COIN; S.kakera += WEEK_KAKERA; addXP(40); var r = { coin: WEEK_COIN, kakera: WEEK_KAKERA, ticket: 0 };
  if (!S.week.all && S.week.list.every(function (x) { return x.got; })) { S.week.all = true; S.week.n++; S.tickets++; r.ticket = 1; }
  checkAch(); save(); return r;
}
function weekBadge() { weekCheck(); return S.week.list.some(function (m) { return m.done && !m.got; }); }

/* ---------- 合体 ---------- */
function canFuse(p) { return !!p && p.stage >= 2 && p.place !== 'egg' && p.fuseD !== today(); }
function fuseWhy(a, b) {
  if (!a || !b || a.uid === b.uid) return '2ひきえらんでね';
  if (a.stage < 2 || b.stage < 2) return 'Lv25(成体)から合体できるよ';
  if (a.fuseD === today() || b.fuseD === today()) return '合体は1ぴき1日1回まで。あしたまた来てね';
  if (S.kakera < FUSE_COST) return '宇宙のかけらが' + FUSE_COST + 'こいるよ';
  if (eggList().length >= MAX_EGGS) return 'あずかり所のたまごがいっぱい';
  return '';
}
function fuseChance(a, b) {   // 特別な子が 生まれる 見こみ(%)
  var sa = spById(a.sid), sb = spById(b.sid), sp = fuseSpecialFor(sa.kei, sb.kei); if (!sp) return 0;
  var la = petLv(a), lb = petLv(b);
  if (la >= FUSE_SP_LV && lb >= FUSE_SP_LV) return S.owned[sp.id] ? 50 : 100;
  return 20;
}
function fuse(ua, ub) {
  var a = petByUid(ua), b = petByUid(ub), why = fuseWhy(a, b); if (why) return { ok: false, msg: why };
  tick();
  var sa = spById(a.sid), sb = spById(b.sid), sp = fuseSpecialFor(sa.kei, sb.kei), sid, special = false;
  if (sp && Math.random() * 100 < fuseChance(a, b)) { sid = sp.id; special = true; }
  else {
    sid = fspFind(sa.id, sb.id);
    if (!sid) { sid = 200000 + (S.fuse.next++); FSP[sid] = { a: sa.id, b: sb.id }; S.fsp = FSP; }
  }
  var isNew = !S.owned[sid], egg = addEggToStore(sid, a.shiny && b.shiny);
  if (!egg) return { ok: false, msg: 'あずかり所のたまごがいっぱい' };
  egg.fuseP = [a.sid, b.sid];
  discover(sid); S.owned[sid].fz = [sa.id, sb.id];
  S.kakera -= FUSE_COST; a.fuseD = b.fuseD = today(); S.cnt.fuse++;
  S.fuse.log.unshift({ a: sa.id, b: sb.id, sid: sid, d: today() }); if (S.fuse.log.length > 80) S.fuse.log.length = 80;
  addXP(20); weekProg('fuse'); checkAch(); save();
  return { ok: true, sid: sid, special: special, isNew: isNew, egg: egg };
}

/* ---------- 写真アルバム ---------- */
function takePhoto() {
  var p = P(); if (!p || p.stage < 0) return null;
  var ph = { sid: p.sid, lv: petLv(p), f: p.form, p: p.pers, s: p.shiny ? 1 : 0, d: today(), bg: S.bg.cur, n: p.nick || spById(p.sid).name, sky: '' };
  S.album.unshift(ph); if (S.album.length > ALBUM_MAX) S.album.length = ALBUM_MAX;
  p.photo = (p.photo || 0) + 1; S.cnt.photo++; missionProg('photo'); addXP(3); checkAch(); save();
  return ph;
}
