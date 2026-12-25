// Run: node arcade.test.js   Checks the arcade cards and run logic, then plays the built page in a stand-in DOM (no layout).
'use strict';
const assert = require('assert'), fs = require('fs'), path = require('path'), vm = require('vm');
const A = require('./arcade.js'), {CARDS, TRICKS, KNOWN} = A;
const LIMIT = 0.65, pct = n => (n * 100).toFixed(1) + '%';

// Cards
assert(CARDS.length >= 45);
for (const c of CARDS) {
  const at = c.from + ': ' + c.text.slice(0, 30);
  assert(c.from && c.why && c.tell && c.text.includes(c.tell), at);
  assert(['text', 'call', 'email'].includes(c.channel) && [1, 2, 3].includes(c.level) && KNOWN[c.theme], at);
  assert(c.scam ? TRICKS[c.tactic] : c.tactic === 'alarm', at);
  assert(c.text.length <= 130 && c.why.length <= 80, at + ' too long');
  for (const d of (c.from + ' ' + c.text).match(/[\w-]+\.(?:com|net|org|example)\b/g) || []) assert(d.endsWith('.example'), at);
}
const real = CARDS.filter(c => !c.scam).length / CARDS.length;
assert(real >= .35 && real <= .46, 'real share ' + real);
for (const t of Object.keys(TRICKS)) assert(CARDS.filter(c => c.tactic === t).length >= 2, t);

// No habit beats reading: one word, a list of scary words, a link, length, context, channel.
const words = c => new Set((c.ctx + ' ' + c.text).toLowerCase().match(/[a-z’]+/g));
const score = f => { const n = CARDS.filter(c => !!f(c) === c.scam).length / CARDS.length; return Math.max(n, 1 - n); };
const habits = {'one answer': score(() => true), link: score(c => /: \S+\.example/.test(c.text)), money: score(c => /\$/.test(c.text)), context: score(c => c.ctx),
  'scary words': score(c => /urgent|now|today|pay|password|code|account|police/i.test(c.text)), '!': score(c => /!/.test(c.text)), '?': score(c => /\?/.test(c.text))};
for (const ch of ['text', 'call', 'email']) habits[ch] = score(c => c.channel === ch);
habits.length = Math.max(...Array.from({length: 140}, (_, n) => score(c => c.text.length > n)));
habits.word = 0;
for (const w of new Set(CARDS.flatMap(c => [...words(c)]))) { const n = score(c => words(c).has(w)); if (n > habits.word) { habits.word = n; habits.which = w; } }
console.log('Habits:', Object.entries(habits).map(([k, v]) => k + ' ' + (typeof v === 'number' ? pct(v) : v)).join(', '));
for (const [k, v] of Object.entries(habits)) if (typeof v === 'number') assert(v < LIMIT, k + ' wins ' + pct(v));

// Runs
function play(seed, pick, opts = {}) {
  const run = A.startRun({seed, ...opts}), log = [];
  while (!run.over) {
    assert(log.length < 5000, 'run never ended');
    assert(A.secondsFor(run) > 8 && A.secondsFor(run) < 25);
    const c = A.cardOf(run); log.push(c.id);
    assert(A.judge(run, pick(c, run), .5));
    assert(run.hearts >= 0 && run.hearts <= 3);
    if (run.boss) A.bossDone(run, run.bosses % 2 ? null : 100);
  }
  return {run, log};
}
const truth = c => c.scam ? 'scam' : 'real';
for (const [name, pick] of [['always Scam', () => 'scam'], ['always Real', () => 'real'], ['scary words', c => /urgent|now|today|pay|\$/i.test(c.text) ? 'scam' : 'real']]) {
  let y = 0, n = 0;
  for (let s = 0; s < 400; s++) { const {run} = play(s, pick); y += run.marks.filter(m => m === 'y').length; n += run.marks.length; }
  console.log(name, 'in runs:', pct(y / n), 'over', (n / 400).toFixed(1), 'cards a run');
  assert(y / n < LIMIT, name);
}
for (let s = 0; s < 100; s++) { const r = A.random('x' + s); play(s, c => r() < .9 ? truth(c) : 'timeout'); }
const d1 = play('2026-01-05', truth, {daily: true}), d2 = play('2026-01-05', truth, {daily: true, seen: {1: 3}}), d3 = play('2026-01-06', truth, {daily: true});
assert.deepStrictEqual(d1.log, d2.log); assert.notDeepStrictEqual(d1.log, d3.log);
assert.strictEqual(d1.log.length, A.DAILY_CARDS); assert.strictEqual(new Set(d1.log).size, A.DAILY_CARDS);
assert(A.shareDaily('2026-01-05', d1.run).split('\n').length === 4);
const w = A.startRun({seed: 1, warm: 2}); assert(A.cardOf(w).scam);
A.judge(w, 'real'); assert(w.hearts === 3 && !A.cardOf(w).scam && w.count === 0); A.judge(w, 'real');
A.judge(w, 'check'); A.judge(w, 'check'); A.judge(w, 'check'); assert(w.hearts === 3 && w.checks === 0 && A.judge(w, 'check') === null);

// The built page
const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
assert(html.includes(fs.readFileSync(path.join(__dirname, 'arcade.js'), 'utf8')) && html.includes(fs.readFileSync(path.join(__dirname, 'arcade.css'), 'utf8')), 'run build.py first');
const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
assert.strictEqual(scripts.length, 4);
let now = 1e6, seq = 0; const timers = new Map(), saved = {}, on = {};
const later = every => (fn, ms = 0) => { timers.set(++seq, {fn, at: now + ms, every: every && ms}); return seq; };
const tick = ms => { for (const end = now + ms; ;) { const d = [...timers].filter(([, t]) => t.at <= end).sort((a, b) => a[1].at - b[1].at)[0]; if (!d) { now = end; return; } now = d[1].at; if (d[1].every) d[1].at += d[1].every; else timers.delete(d[0]); d[1].fn(); } };
class Node {
  constructor(tag) { Object.assign(this, {tag, kids: [], attrs: {}, on: {}, className: '', hidden: false, disabled: false, parent: null, scrollTop: 0, scrollHeight: 9, style: {setProperty() {}}}); }
  get classList() { const n = this, l = () => n.className.split(' ').filter(Boolean), set = (c, v) => { n.className = [...l().filter(x => x !== c), ...(v ? [c] : [])].join(' '); }; return {add: (...c) => c.forEach(x => set(x, true)), remove: c => set(c, false), toggle: (c, v = !l().includes(c)) => set(c, v)}; }
  get children() { return this.kids.filter(k => k instanceof Node); }
  get textContent() { return this.kids.map(k => k instanceof Node ? k.textContent : k).join(''); }
  set textContent(t) { this.kids = [String(t)]; }
  get content() { return {cloneNode: () => new Node('svg')}; }
  setAttribute(k, v) { if (k === 'class') this.className = v; else if (k === 'hidden') this.hidden = true; else this.attrs[k] = String(v); }
  append(...ks) { for (const k of ks) { if (k instanceof Node) k.parent = this; this.kids.push(k instanceof Node ? k : String(k)); } }
  replaceChildren(...ks) { this.kids = []; this.append(...ks); }
  remove() { if (this.parent) this.parent.kids = this.parent.kids.filter(k => k !== this); }
  all() { return this.children.flatMap(k => [k, ...k.all()]); }
  querySelectorAll(q) { return this.all().filter(n => q === '[data-key]' ? 'data-key' in n.attrs : n.tag === q); }
  querySelector(q) { return this.querySelectorAll(q)[0] || null; }
  contains(n) { return this === n || this.all().includes(n); }
  closest() { return null; }
  addEventListener(t, f) { (this.on[t] ||= []).push(f); }
  fire(t, e = {}) { (this.on[t] || []).forEach(f => f({type: t, target: this, ...e})); }
  click() { if (!this.disabled) this.fire('click'); }
  focus() {} setPointerCapture() {}
  showModal() { this.open = true; } close() { this.open = false; if (this.onclose) this.onclose(); this.fire('close'); }
}
const ids = Object.fromEntries([...html.matchAll(/<(\w+)[^>]*\bid="([\w-]+)"/g)].map(m => [m[2], new Node(m[1])]));
const body = new Node('body');
const doc = {hidden: false, body, getElementById: i => ids[i], createElement: t => new Node(t), createElementNS: (_, t) => new Node(t), addEventListener: (t, f) => (on[t] ||= []).push(f)};
class FakeDate extends Date { constructor(...a) { super(...(a.length ? a : [now])); } static now() { return now; } }
const ctx = vm.createContext({document: doc, scrollTo() {}, addEventListener() {}, navigator: {}, localStorage: {getItem: k => k in saved ? saved[k] : null, setItem: (k, v) => { saved[k] = v; }},
  matchMedia: () => ({matches: false}), setTimeout: later(false), setInterval: later(true), clearTimeout: i => timers.delete(i), clearInterval: i => timers.delete(i), Date: FakeDate});
ctx.window = ctx; scripts.forEach(s => vm.runInContext(s, ctx));
const main = ids.main, find = t => [...main.querySelectorAll('button'), ...body.querySelectorAll('button')].find(b => b.textContent.includes(t));
const press = t => { const b = find(t); assert(b, `no "${t}" on: ${main.textContent.slice(0, 90)}`); b.click(); };
const key = k => on.keydown.forEach(f => f({key: k, preventDefault() {}}));
const card = () => CARDS.find(c => main.textContent.includes(c.text) && main.textContent.includes(c.from));

press('Play'); assert(find('Check it first') && /Swipe left/.test(main.textContent), 'first card is one tap away');
tick(60000); assert(find('Check it first'), 'warm-up has no timer');
key('ArrowLeft'); assert(/Caught it/.test(main.textContent)); tick(400); press('Next'); tick(500);
const art = main.querySelector('article'); art.fire('pointerdown', {clientX: 0}); art.fire('pointermove', {clientX: 120}); art.fire('pointerup', {clientX: 120});
assert(/Yes, it’s real/.test(main.textContent), 'swipe right'); tick(400); press('Next'); tick(500);
doc.hidden = true; on.visibilitychange.forEach(f => f()); tick(60000); assert(find('Check it first'), 'hidden tab pauses'); doc.hidden = false; press('Keep playing');
press('Check it first'); assert(/Is this real/.test(main.textContent)); tick(400); press('Next'); tick(500);
let bossSeen = 0;
for (let i = 0; i < 40 && !bossSeen; i++) {
  if (find('Take it on')) { bossSeen++; break; }
  press(card().scam ? 'Scam' : 'Real'); tick(8000 - 1); while (find('Next')) { press('Next'); tick(500); } tick(300);
  if (find('Take it on')) bossSeen++;
}
assert(bossSeen, 'no boss'); press('Take it on');
assert(ids.progress.textContent === ''); press(find('Answer') ? 'Answer' : 'Open the text');
const S = vm.runInContext('SCENARIOS.concat(CALLS)', ctx), checks = S.flatMap(s => Object.values(s.turns).flatMap(t => t.choices)).filter(c => c.kind === 'verify');
for (let i = 0; i < 60 && !find('Back to the run'); i++) {
  const b = main.querySelectorAll('[data-key]').find(x => checks.some(c => x.textContent.endsWith(c.text)));
  if (b) { tick(700); b.click(); } else if (find('Continue')) { tick(700); press('Continue'); } else tick(2000);
}
assert(/Nailed it/.test(main.textContent)); press('Back to the run'); assert(find('Check it first'));
for (let i = 0; i < 60 && !find('One more run'); i++) { if (find('Let it ring')) press('Let it ring'); tick(20000); const b = find('Next') || find('See how you did'); if (b) b.click(); tick(500); }
assert(find('One more run') && /What fooled you/.test(main.textContent) && /Longest streak/.test(main.textContent));
press('One more run'); assert(!/Swipe left/.test(main.textContent), 'coaching only once');
ids.home.click(); press('End this run'); ids.home.click(); press('Collection'); assert(/Scam Collection/.test(main.textContent)); ids.home.click();
press('Daily run'); ids.home.click(); press('End this run'); assert(find('Share today')); ids.home.click();
press('Story calls'); press('Pick up the phone'); assert(/1 of 5/.test(ids.progress.textContent)); ids.home.click(); ids.quit.click(); assert(find('Daily run'));
assert.deepStrictEqual(Object.keys(saved), ['arcade-save']);
console.log('PASS ', CARDS.length, 'cards,', pct(real), 'real. Page played: warm-up, swipe, keys, pause, check, boss, results, daily, collection, story.');

// Short calls: every path ends, ids resolve, full marks are possible, every check has a chat.
const CALLS = require('./calls.js');
assert(CALLS.length >= 12 && new Set(CALLS.map(c => c.id)).size === CALLS.length);
for (const c of CALLS) {
  const points = [], seen = new Set();
  (function walk(id, depth) {
    assert(c.turns[id] && depth < 4, c.id + ' ' + id);
    for (const x of c.turns[id].choices) {
      if (x.next) walk(x.next, depth + 1); else { assert(c.ends[x.end], c.id + ' missing ' + x.end); seen.add(x.end); points.push(c.ends[x.end].points); }
      if (x.kind === 'verify') assert(x.check.name && x.check.via && x.check.lines.some(l => l.me), c.id + ' chat');
    }
  })('t1', 1);
  assert(Math.max(...points) === 100 && (c.legit || Math.min(...points) < 60) && seen.size === Object.keys(c.ends).length, c.id);
}
console.log('PASS ', CALLS.length, 'short calls,', CALLS.filter(c => c.legit).length, 'real');
