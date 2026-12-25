// Run: node test.js
// Loads the script straight out of index.html, walks every choice path, then plays
// whole games through a tiny stand-in for the page (no layout, so no visual checks).
'use strict';
const fs = require('fs'), path = require('path'), assert = require('assert');
const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
const code = html.match(/<script>([\s\S]*?)<\/script>/)[1];
const mod = {exports: {}};
new Function('module', code)(mod);
const {SCENARIOS, TACTICS, MAX_POINTS, BONUS, ROUND_MAX, newRun, step, rankFor, lineText, recallFor, shareText} = mod.exports;

const KINDS = ['ask', 'comply', 'exit', 'trap', 'verify'];
let paths = 0, trapPaths = 0, trapTurns = 0;
const range = [], lengths = {}, longest = {}, shortest = {}, turns = [];
const mean = a => a.reduce((x, y) => x + y, 0) / a.length;

assert.strictEqual(ROUND_MAX, MAX_POINTS + BONUS);
assert(SCENARIOS.length >= 5, 'need five scenarios');
assert(SCENARIOS.some(s => s.legit) && SCENARIOS.some(s => !s.legit), 'need real and scam scenarios');
assert(new Set(SCENARIOS.map(s => s.kind)).size === 2, 'need calls and texts');
assert.strictEqual(new Set(SCENARIOS.map(s => s.id)).size, SCENARIOS.length, 'duplicate scenario id');

for (const s of SCENARIOS) {
  const at = m => `${s.id}: ${m}`;
  const said = [], usedTurns = new Set(), usedEnds = new Set();
  assert(s.kind === 'text' || s.voice, at('call has no voice settings'));
  for (const [id, t] of Object.entries(s.turns)) {
    turns.push(t);
    said.push(...t.lines.map(lineText));
    assert(t.pressure >= 0 && t.pressure <= 100, at(`pressure in ${id}`));
    const kinds = t.choices.map(c => c.kind);
    assert(kinds.length >= 4 && kinds.length <= 5 && new Set(kinds).size >= kinds.length - 1 && ['verify', 'exit'].every(k => kinds.filter(x => x === k).length === 1), at(`choices in ${id}`));
    assert(kinds.includes('verify') && kinds.includes('exit') && kinds.every(k => KINDS.includes(k)), at(`choice kinds in ${id}`));
    if (kinds.includes('trap')) trapTurns++;
    for (const c of t.choices) {
      said.push(...(c.reply || []).map(lineText));
      assert(!!c.next !== !!c.end, at(`"${c.text}" needs exactly one of next/end`));
      assert(c.next ? s.turns[c.next] : s.ends[c.end], at(`"${c.text}" points to a missing id`));
      assert(!c.tactic || TACTICS[c.tactic], at(`unknown tactic ${c.tactic}`));
      assert(!['comply', 'trap'].includes(c.kind) || c.tactic, at(`"${c.text}" should name a tactic`));
      if (c.kind === 'verify') {
        const lines = c.check && (c.check.lines || (c.check.found && s.friend.lines));
        assert(lines && lines.some(l => l.me) && (c.check.name || s.friend.name), at(`"${c.text}" needs a blue chat`));
      }
      if (c.kind === 'trap') assert(c.why && (c.cost > 0 || s.ends[c.end].points === 0), at(`trap "${c.text}" must cost points and be explained`));
      (lengths[c.kind] ||= []).push(c.text.length);
    }
    const sorted = [...t.choices].sort((a, b) => a.text.length - b.text.length);
    for (const [tally, c] of [[shortest, sorted[0]], [longest, sorted.at(-1)]]) tally[c.kind] = (tally[c.kind] || 0) + 1;
  }
  for (const f of s.flags) {
    assert(said.some(t => t.includes(f.quote)), at(`flag not in dialogue: ${f.quote}`));
    assert(f.label || TACTICS[f.tactic], at(`flag has no name: ${f.quote}`));
  }
  for (const p of s.plain) {
    const line = said.find(t => t.includes(p));
    assert(line, at(`plain line not in dialogue: ${p}`));
    assert(!s.flags.some(f => line.includes(f.quote)), at(`plain line is also a flag: ${p}`));
  }
  assert(s.real.length, at('no real-life advice'));

  const points = [];
  (function walk(run, trail, heard, costly) {
    assert(!trail.includes(run.turn), at(`loop at ${run.turn}`));
    usedTurns.add(run.turn);
    const here = [...trail, run.turn], now = [...heard, ...s.turns[run.turn].lines.map(lineText)];
    for (const c of s.turns[run.turn].choices) {
      const after = step(s, run, c), trapped = costly || c.kind === 'trap';
      if (!after.done) { walk(after, here, [...now, ...(c.reply || []).map(lineText)], trapped); continue; }
      const end = s.ends[after.end];
      assert(end.title && end.text, at(`empty debrief ${after.end}`));
      assert(Number.isInteger(after.points) && after.points >= 0 && after.points <= MAX_POINTS, at('score out of range'));
      assert(here.length <= 3, at('longer than three turns'));
      if (trapped) { assert(after.points < MAX_POINTS && after.traps.length, at('trap was free or unexplained')); trapPaths++; }
      for (let i = 0; i < 20; i++) {
        const r = recallFor(s, now);
        assert(r, at('no recall question on some path'));
        assert(r.options.length >= 2 && r.options.length <= 4 && r.options.filter(o => o.right).length === 1, at('recall options'));
        assert(r.options.every(o => now.includes(o.text)), at('recall shows a line the player never heard'));
      }
      usedEnds.add(after.end); points.push(after.points); paths++;
    }
  })(newRun(s), [], [], false);
  assert.strictEqual(usedTurns.size, Object.keys(s.turns).length, at('unreachable turn'));
  assert.strictEqual(usedEnds.size, Object.keys(s.ends).length, at('unreachable ending'));
  assert.strictEqual(Math.max(...points), MAX_POINTS, at('full marks must be possible'));
  range.push([Math.min(...points), Math.max(...points)]);
}
assert.strictEqual(trapTurns, turns.length, 'every turn needs a fake check');

// Fixed habits. `pick` returns the choices a habit can't tell apart; the score is the average over them.
const max = SCENARIOS.length * MAX_POINTS, fullMax = SCENARIOS.length * ROUND_MAX;
const habit = pick => SCENARIOS.reduce((sum, s) => sum + (function go(run) {
  if (run.done) return run.points;
  const all = s.turns[run.turn].choices, some = pick(all);
  return mean((some.length ? some : all).map(c => go(step(s, run, c))));
})(newRun(s)), 0);
const kind = (...ks) => cs => { for (const k of ks) { const f = cs.filter(c => c.kind === k); if (f.length) return f; } return cs; };
const byLength = way => cs => [cs.reduce((a, b) => (b.text.length - a.text.length) * way > 0 ? b : a)];
const words = c => new Set(c.text.toLowerCase().match(/[a-z’]+/g));
const habits = {
  'verify-sounding': cs => cs.filter(c => c.kind === 'verify' || c.kind === 'trap'),
  'trap': kind('trap', 'ask'), 'ask': kind('ask', 'trap'), 'comply': kind('comply', 'trap'), 'exit': kind('exit'),
  'longest': byLength(1), 'shortest': byLength(-1),
  'spoken': cs => cs.filter(c => /“/.test(c.text)), 'unspoken': cs => cs.filter(c => !/“/.test(c.text))
};
const CHECKY = ['check', 'look', 'call', 'find', 'ring', 'ask'];
const checky = c => CHECKY.some(w => words(c).has(w));
habits['checking words'] = cs => cs.filter(checky);
habits['no checking words'] = cs => cs.filter(c => !checky(c));
const top = rankFor(fullMax, fullMax), scores = {};
const notTop = (name, n) => {
  assert(n < max, `always "${name}" scores 100%`);
  assert(rankFor(n + SCENARIOS.length * BONUS, fullMax) !== top, `always "${name}" gets the top rank (${n})`);
};
for (const [name, pick] of Object.entries(habits)) notTop(name, scores[name] = habit(pick));
let bestWord = ['', 0];
for (const w of new Set(turns.flatMap(t => t.choices.flatMap(c => [...words(c)])))) {
  const n = habit(cs => cs.filter(c => words(c).has(w)));
  notTop(`the one that says ${w}`, n);
  if (n > bestWord[1]) bestWord = [w, n];
}
// Out of 500, before recall.
assert(scores['verify-sounding'] <= 330, `picking whatever sounds like checking scores ${scores['verify-sounding']}`);
assert(scores['checking words'] <= 330, `picking checking words scores ${scores['checking words']}`);
assert(bestWord[1] <= 350, `the word "${bestWord[0]}" scores ${bestWord[1]}`);
const wordUse = CHECKY.map(w => {
  const n = ks => turns.flatMap(t => t.choices).filter(c => ks.includes(c.kind) && words(c).has(w)).length;
  const bad = n(['trap', 'comply', 'ask']), good = n(['verify', 'exit']);
  assert(bad >= good, `"${w}" is in ${good} good options but only ${bad} bad ones`);
  return `${w} ${bad}/${good}`;
});
for (const tally of [longest, shortest]) for (const k of ['verify', 'trap']) assert((tally[k] || 0) <= turns.length * 0.4, `length gives away the ${k} option`);
const real = habit(kind('verify'));
assert.strictEqual(real, max, 'really checking must win every round');
assert(rankFor(real, fullMax) === top, 'really checking earns the top rank even if recall is skipped');
for (let n = 0; n <= fullMax; n++) assert(rankFor(n, fullMax).name);

// Numbers, links and network use.
for (const n of html.match(/\b\d{3}-\d{4}\b/g)) assert(/^555-01\d\d$/.test(n) || n === '372-8311' /* real Elder Fraud Hotline */, `bad phone number ${n}`);
for (const u of html.match(/https?:\/\/[^\s'"]+/g) || []) assert(u.startsWith('http://www.w3.org/'), `external URL ${u}`);
assert(!/innerHTML|outerHTML|insertAdjacentHTML|document\.write|fetch\(|XMLHttpRequest|sendBeacon|WebSocket|sessionStorage|indexedDB|document\.cookie|<input|<textarea|contenteditable/i.test(html), 'forbidden API or input');
assert(html.includes(`content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; img-src 'self' data:; manifest-src 'self'; worker-src 'self'"`), 'CSP changed');
assert.deepStrictEqual([...new Set(html.match(/'sca\.\w+'/g))].sort(), ["'sca.best'", "'sca.sound'"], 'unexpected saved data');

// Whole games in a stand-in page.
function page({calm, broken}) {
  let now = 1e6, seq = 0;
  const timers = new Map(), doc = {hidden: false, activeElement: null, on: {}}, saved = {}, log = {shared: [], audio: 0};
  const later = every => (fn, ms) => { timers.set(++seq, {fn, at: now + ms, every: every && ms}); return seq; };
  const tick = ms => {
    for (const stop = now + ms; ;) {
      const due = [...timers].filter(([, t]) => t.at <= stop).sort((a, b) => a[1].at - b[1].at)[0];
      if (!due) { now = stop; return; }
      now = due[1].at;
      if (due[1].every) due[1].at += due[1].every; else timers.delete(due[0]);
      due[1].fn();
    }
  };
  class Node {
    constructor(tag) { Object.assign(this, {tag, kids: [], attrs: {}, on: {}, style: {}, className: '', hidden: false, disabled: false, parent: null, scrollTop: 0, scrollHeight: 99}); }
    get classList() { const n = this, l = () => n.className.split(' ').filter(Boolean); return {add: c => { n.className = [...new Set([...l(), c])].join(' '); }, toggle: (c, on) => { n.className = [...l().filter(x => x !== c), ...(on ? [c] : [])].join(' '); }}; }
    get children() { return this.kids.filter(k => k instanceof Node); }
    get textContent() { return this.kids.map(k => k instanceof Node ? k.textContent : k).join(''); }
    set textContent(t) { this.kids = [String(t)]; }
    get content() { return {cloneNode: () => new Node('svg')}; }
    setAttribute(k, v) { if (k === 'class') this.className = v; else if (k === 'hidden') this.hidden = true; else this.attrs[k] = String(v); }
    append(...ks) { for (const k of ks) { if (k instanceof Node) k.parent = this; this.kids.push(k instanceof Node ? k : String(k)); } }
    replaceChildren(...ks) { this.kids = []; this.append(...ks); }
    remove() { this.parent.kids = this.parent.kids.filter(k => k !== this); }
    all() { return this.children.flatMap(k => [k, ...k.all()]); }
    querySelectorAll(q) { return this.all().filter(n => q === '[data-key]' ? 'data-key' in n.attrs : n.tag === q); }
    querySelector(q) { return this.querySelectorAll(q)[0] || null; }
    contains(n) { return n === this || this.all().includes(n); }
    closest(q) { return this.tag === q ? this : this.parent && this.parent.closest(q); }
    addEventListener(t, f) { (this.on[t] ||= []).push(f); }
    focus() { doc.activeElement = this; }
    click() { if (this.disabled) return; (doc.on.click || []).forEach(f => f({target: this})); (this.on.click || []).forEach(f => f({target: this})); }
    showModal() { this.open = true; }
    close() { this.open = false; if (this.onclose) this.onclose(); }
  }
  const ids = Object.fromEntries([...html.matchAll(/<(\w+)[^>]*\bid="([\w-]+)"/g)].map(m => [m[2], new Node(m[1])]));
  Object.assign(doc, {getElementById: i => ids[i], createElement: t => new Node(t), createElementNS: (_, t) => new Node(t), addEventListener: (t, f) => (doc.on[t] ||= []).push(f)});
  const param = () => ({value: 0, setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {}});
  const part = () => ({frequency: param(), gain: param(), connect() {}, disconnect() {}, start() {}, stop() {}});
  const win = {scrollTo() {}, addEventListener() {}, getSelection: () => ({isCollapsed: true, selectAllChildren() {}}),
    AudioContext: class { constructor() { log.audio++; if (broken) throw Error('no audio'); this.state = 'running'; this.currentTime = 0; this.createOscillator = this.createGain = part; } }};
  const fail = () => { throw Error('blocked'); };
  const storage = broken ? {getItem: fail, setItem: fail} : {getItem: k => k in saved ? saved[k] : null, setItem: (k, v) => { saved[k] = v; }};
  const nav = broken ? {} : {share: async d => { log.shared.push(d); }};
  const FakeDate = class extends Date { static now() { return now; } };
  const m = {exports: {}};
  new Function('module', 'document', 'window', 'navigator', 'localStorage', 'matchMedia', 'setTimeout', 'clearTimeout', 'setInterval', 'clearInterval', 'Date', code)(
    m, doc, win, nav, storage, () => ({matches: calm}), later(false), i => timers.delete(i), later(true), i => timers.delete(i), FakeDate);
  const main = ids.main, text = () => main.textContent;
  const find = t => main.querySelectorAll('button').find(b => b.textContent.includes(t));
  const press = t => { const b = find(t); assert(b, `no "${t}" button on: ${text().slice(0, 80)}`); b.click(); };
  const key = k => doc.on.keydown.forEach(f => f({key: k, preventDefault() {}}));
  return {ids, main, text, find, press, key, tick, saved, log, S: m.exports.SCENARIOS};
}
function playGame(p, want, {bonus = true, rounds = 5} = {}) {
  for (let i = 0; i < rounds; i++) {
    p.press(p.find('Answer') ? 'Answer' : 'Open the text');
    for (let n = 0; !p.find('Skip this question'); n++) {
      assert(n < 4, 'conversation never ended');
      if (p.find('Skip ahead')) p.press('Skip ahead');
      else if (p.find('Continue')) p.press('Continue');
      const opts = p.main.querySelectorAll('[data-key]'), before = p.text();
      const all = p.S.flatMap(s => Object.values(s.turns).flatMap(t => t.choices));
      const at = opts.findIndex(b => all.some(c => c.kind === want(opts, all) && b.textContent.endsWith(c.text)));
      p.key(String(at + 1));
      assert.strictEqual(p.text(), before, 'accidental tap got through');
      p.tick(700); p.key(String(at + 1));
    }
    p.tick(700);
    if (bonus) {
      const s = p.S.find(x => p.main.querySelectorAll('[data-key]').every(b => Object.values(x.turns).some(t => [...t.lines, ...t.choices.flatMap(c => c.reply || [])].some(l => b.textContent.endsWith(lineText(l))))));
      const b = p.main.querySelectorAll('[data-key]').find(b => s.flags.some(f => !f.soft && b.textContent.includes(f.quote)));
      b.click(); assert(/Right, \+10/.test(p.text()));
      assert(p.main.querySelectorAll('[data-key]').every(x => x.hidden !== /right|wrong/.test(x.className)), 'the pick and the right answer should be the only cards left'); p.press('See how you did');
    } else p.press('Skip this question');
    p.tick(700);
    p.press(i === rounds - 1 ? 'See your score' : 'Next one');
  }
}
const present = k => (opts, all) => opts.some(b => all.some(c => c.kind === k && b.textContent.endsWith(c.text))) ? k : 'verify';

(async () => {
  for (const opts of [{calm: false}, {calm: true}, {calm: false, broken: true}]) {
    const p = page(opts);
    assert(p.ids.voice.hidden && p.ids.home.hidden, 'dead controls on the title');
    assert.strictEqual(p.log.audio, 0, 'audio created before a tap');
    p.press('Pick up the phone');
    playGame(p, present('trap'), {bonus: false});
    assert(p.find('Replay the ones I missed (5)'), 'replay not offered');
    if (!opts.broken) assert.deepStrictEqual(Object.keys(p.saved), ['sca.best']);
    p.press('Replay the ones I missed');
    playGame(p, () => 'verify');
    assert(p.text().includes(`${fullMax} of ${fullMax} points`) && !p.find('Replay the ones') && /practice/.test(p.text()), 'replay ending');
    p.press('Play again');
    playGame(p, () => 'verify');
    assert(/New best!/.test(p.text()), 'best score not updated');
    p.press('Share my score');
    await new Promise(r => setImmediate(r));
    if (opts.broken) assert(p.text().includes(shareText(fullMax, fullMax)), 'no text to copy');
    else assert.deepStrictEqual(p.log.shared, [{text: shareText(fullMax, fullMax)}]);
    p.ids.home.click();
    assert(p.text().includes(`Your best: ${fullMax} of ${fullMax}`), 'best score missing on the title');

    // Tap to advance, then hold while the quit question is open.
    p.press('Pick up the phone');
    p.press(p.find('Answer') ? 'Answer' : 'Open the text');
    if (!opts.calm) {
      const log = p.main.all().find(n => n.attrs.role === 'log'), lines = () => log.children.filter(n => n.className.startsWith('line')).length;
      assert.strictEqual(lines(), 1); log.click(); assert.strictEqual(lines(), 2, 'tap did not advance');
      p.ids.home.click(); p.tick(20000); assert.strictEqual(lines(), 2, 'kept talking behind the dialog');
      p.ids.stay.click(); assert.strictEqual(lines(), 3, 'did not resume');
      p.tick(20000); assert.strictEqual(p.main.querySelectorAll('[data-key]').length, 4, 'choices never came');
    }
    p.ids.home.click(); p.ids.restart.click(); assert(/1 of 5/.test(p.ids.progress.textContent));
    p.ids.home.click(); p.ids.quit.click(); assert(p.find('Pick up the phone'), 'quit did not go home');
    p.ids.sound.click(); assert(/off/.test(p.ids.sound.textContent));
    if (!opts.broken) assert.strictEqual(p.saved['sca.sound'], '0');
  }
  console.log(`PASS  ${SCENARIOS.length} scenarios, ${paths} paths (${trapPaths} through a trap), traps in ${trapTurns} of ${turns.length} turns`);
  console.log(`Points per scenario: ${range.map(r => r.join('-')).join(', ')}, plus ${BONUS} for recall`);
  console.log(`Really checking: ${real}/${max}. With recall: ${fullMax}/${fullMax}`);
  console.log('Fixed habits:', Object.entries(scores).map(([k, v]) => `${k} ${Math.round(v)}`).join(', ') + `, best single word "${bestWord[0]}" ${Math.round(bestWord[1])}`);
  console.log('Checking words, bad/good options:', wordUse.join(', '));
  console.log('Average length:', Object.entries(lengths).map(([k, v]) => `${k} ${Math.round(mean(v))}`).join(', '));
  console.log('Longest:', JSON.stringify(longest), 'Shortest:', JSON.stringify(shortest));
  console.log('Full games played in the stand-in page: normal, reduced motion, storage and audio blocked');
})().catch(e => { console.error(e); process.exit(1); });
