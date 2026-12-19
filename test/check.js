// Checks the content and the rules. Run: node test/check.js
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const Game = require('../game.js');
for (const f of ['cs1', 'cs2', 'webdev', 'design', 'fluid', 'build']) {
  require(`../content/${f}.js`);
  require(`../content/${f}-more.js`);
}

// ---- Content ----
let longest = 0;
let choices = 0;
let truths = 0;
let statements = 0;
for (const f of Game.FLOORS) {
  assert(f.questions.length >= 14, `${f.id}: only ${f.questions.length} questions`);
  for (const id of f.needs) assert(Game.floorById(id), `${f.id}: unknown floor ${id}`);
  f.topics.forEach((t, i) => {
    const n = f.questions.filter((q) => q.topic === i).length;
    assert(n >= 5, `${f.id} / ${t.name}: only ${n} questions`);
    assert(t.why, `${f.id} / ${t.name}: no vetting reason`);
  });
  for (const q of f.questions) {
    const at = `${f.id}: ${q.q}`;
    assert(q.q && q.why, at + ': needs a question and an explanation');
    const texts = [q.q, q.why, ...(q.options || []), ...(q.steps || []), ...(q.pairs || []).flat()];
    for (const s of texts) assert(typeof s === 'string' && s && s.split('`').length % 2, `${at}: bad text or unpaired backtick in "${s}"`);
    const distinct = (list) => assert.strictEqual(new Set(list).size, list.length, at + ': repeated option');
    if (q.code) for (const line of q.code.split('\n')) assert(line.length <= 48, `${at}: code line too wide: ${line}`);
    if (q.type === 'bug') {
      const lines = q.code.split('\n');
      assert(lines[q.line - 1]?.trim() && lines.length >= 3, at + ': bad line');
      assert(Game.grade(q, q.line) && !Game.grade(q, q.line + 1));
    } else if (q.type === 'order') {
      assert(q.steps.length >= 3, at);
      distinct(q.steps);
      assert(Game.grade(q, q.steps.slice()) && !Game.grade(q, q.steps.slice().reverse()));
    } else if (q.type === 'match') {
      assert(q.pairs.length >= 3, at);
      distinct(q.pairs.map((p) => p[0]));
      distinct(q.pairs.map((p) => p[1]));
      assert(Game.grade(q, q.pairs.map((p) => p[1])) && !Game.grade(q, q.pairs.map((p) => p[1]).reverse()));
    } else {
      distinct(q.options);
      if (q.type === 'tf') {
        statements++;
        if (q.right === 'True') truths++;
      } else {
        assert.strictEqual(q.options.length, 4, at + ': needs four options');
        choices++;
        if (q.options.slice(1).every((o) => o.length < q.right.length)) longest++;
      }
      assert(Game.grade(q, q.right) && q.options.filter((o) => Game.grade(q, o)).length === 1, at);
    }
  }
}
assert(longest / choices < 0.3, `The right option is the longest in ${longest} of ${choices}: guessable`);
assert(Math.abs(truths / statements - 0.5) < 0.1, `${truths} of ${statements} statements are true: guessable`);
assert(Object.keys(Game.QUESTIONS).length >= 1450, 'too few questions for endless mode');

// ---- Rules ----
const right = (q) => q.type === 'bug' ? q.line : q.type === 'order' ? q.steps : q.type === 'match' ? q.pairs.map((p) => p[1]) : q.right;
const play = (state, ok) => {
  const res = Game.answer(state, ok ? right(Game.QUESTIONS[state.run.current]) : null);
  if (!res.over) Game.nextQuestion(state);
  return res;
};
const [first, second] = Game.WINGS[0].floors;

assert.deepStrictEqual([0, 49, 50, 149, 150, 500].map(Game.level), [1, 1, 2, 2, 3, 5]);
for (let l = 1; l < 60; l++) assert(Game.level(Game.xpFor(l)) === l && Game.level(Game.xpFor(l + 1) - 1) === l);
assert.deepStrictEqual([1, 5, 10, 15, 40].map((l) => Game.maxHearts(Game.xpFor(l))), [3, 4, 5, 6, 6]);

// A perfect run: ten hits, no repeats, unlocks the next floor.
let s = Game.newState();
assert(Game.unlocked(s, first) && !Game.unlocked(s, second));
Game.startRun(s, first.id);
let res;
for (let i = 0; i < 10; i++) {
  assert.strictEqual(Game.inBoss(s.run), i >= 7);
  res = play(s, true);
  assert.strictEqual(res.crit, i % 3 === 2);
}
assert.strictEqual(res.over, 'won');
assert.strictEqual(new Set(s.run.used).size, 10);
assert.strictEqual(s.clears[first.id], 3);
assert(Game.unlocked(s, second));
assert.deepStrictEqual([s.xp, s.gold], [150, 7 * 5 + 3 * 15 + 30]);

// Losing keeps XP and gold. A retry does not open with everything you missed.
s = Game.newState();
Game.startRun(s, first.id);
play(s, true);
const missed = new Set();
for (let i = 0; i < 3; i++) { missed.add(s.run.current); res = play(s, false); }
assert(res.over === 'lost' && s.xp === 10 && s.gold === 5 && !s.clears[first.id]);
assert.strictEqual(Game.struggled(s, first.questions).length, 3);
Game.startRun(s, first.id);
assert(!missed.has(s.run.current), 'a retry does not start with a question you just missed');

// A long run never gets stuck, even past the size of the pool.
for (let i = 0; i < 200; i++) { const prev = s.run.current; play(s, false); assert(s.run.current !== prev); s.run.hearts = 2; }

// How each answer is filed: wrong, blocked by a shield, helped by a scroll, clean.
s = Game.newState();
s.items = { potion: 0, scroll: 1, shield: 1 };
Game.startRun(s, first.id);
const log = () => Game.QUESTIONS[s.run.current].key;
let key = log();
Game.answer(s, null);
assert(s.topics[key].log === 'W' && s.topics[key].heat === 3 && s.topics[key].due > s.tick + 2);
Game.nextQuestion(s);
key = log();
Game.useShield(s);
assert(Game.answer(s, null).blocked && s.topics[key].log.endsWith('W'));
s.topics = {};
s.run.current = first.questions.find((q) => q.type === 'mc').id;
key = log();
assert(Game.useScroll(s).length === 2 && !Game.useScroll(s));
assert(Game.answer(s, right(Game.QUESTIONS[s.run.current])).helped);
assert(s.topics[key].log === 'H' && s.topics[key].heat === 2);
assert(Game.struggled(s, first.questions).some((q) => q.id === s.run.current));
Game.nextQuestion(s);
key = log();
const heatBefore = s.topics[key]?.heat || 0;
Game.answer(s, right(Game.QUESTIONS[s.run.current]));
assert(s.topics[key].log.endsWith('C') && s.topics[key].heat === Math.max(0, heatBefore - 1));

// Endless: rooms, bosses, healing, record, defeat.
const wings = Game.WINGS.map((w) => w.id);
s = Game.newState();
Game.startEndless(s, ['webdev']);
s.run.hearts = 1;
for (let i = 0; i < 9; i++) { play(s, true); assert.strictEqual(s.run.depth, i + 1); }
assert(Game.inBoss(s.run));
assert(!play(s, true).bossDown && !play(s, true).bossDown && s.run.depth === 9);
res = play(s, true);
assert(res.bossDown && res.healed && s.run.hearts === 2 && s.run.depth === 10 && s.best === 10 && !Game.inBoss(s.run));
assert(s.run.used.every((id) => Game.floorById(Game.QUESTIONS[id].floor).wing === 'webdev'));
play(s, false);
assert.strictEqual(play(s, false).over, 'lost');
assert(s.best === 10 && Object.keys(s.run.trouble).length);

// Practice: no hearts or gold, and the saved run comes back.
s = Game.newState();
Game.startEndless(s, wings);
play(s, true);
const saved = JSON.stringify(s.run);
const topicKey = Object.keys(Game.TOPICS)[0];
Game.startPractice(s, topicKey);
const goldBefore = s.gold;
for (let i = 0; i < Game.PRACTICE; i++) {
  assert.strictEqual(Game.QUESTIONS[s.run.current].key, topicKey);
  res = play(s, i > 0);
}
assert(res.over === 'done' && s.gold === goldBefore && s.run.hearts === 3);
assert.strictEqual(JSON.stringify(Game.restore(JSON.parse(JSON.stringify(s))).run), saved, 'closing the app mid-practice keeps the dungeon run');
Game.endRun(s);
assert(JSON.stringify(s.run) === saved && !s.parked);

// Saves from before topics were tracked, and empty storage.
const [qa, qb] = first.questions;
s = Game.restore({ xp: 70, gold: 9, seen: { [qa.id]: { last: 1, missed: true }, gone: { last: 2, missed: true } }, clears: { x: 2 }, tick: 2,
  run: { floor: first.id, hearts: 2, hits: 1, misses: 1, streak: 0, shield: false, used: [qa.id], current: qb.id, gold: 5, xp: 10, startLevel: 1, over: null } });
assert(s.xp === 70 && s.clears.x === 2 && s.topics[qa.key].log === 'W' && s.run.mode === 'floor');
play(s, true);
assert.strictEqual(s.run.hits, 2);
assert.deepStrictEqual(Game.restore(null), Game.newState());

// Camp ranks a repeated problem above one miss, and leaves out clean topics.
s = Game.newState();
const [ka, kb, kc] = Object.keys(Game.TOPICS);
s.topics = { [ka]: { log: 'W' }, [kb]: { log: 'CWCWCW' }, [kc]: { log: 'CCC' } };
const camp = Game.campReport(s);
assert.deepStrictEqual(camp.topics.map((t) => t.key), [kb, ka]);
assert(camp.units[0].floor === first.id && camp.units[0].bad === 4 && camp.units[0].answers === 10);
assert.strictEqual(camp.untried, Object.keys(Game.TOPICS).length - 3);

// The picker over a long endless run, weak in three topics.
{
  let seed = 7;
  const rng = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 2 ** 32; };
  s = Game.newState();
  Game.startEndless(s, wings, rng);
  const all = Object.keys(Game.QUESTIONS).length;
  const weak = new Set([3, 90, 180].map((i) => Object.keys(Game.TOPICS)[i]));
  const count = {};
  const lastAt = {};
  const waits = [];
  const missedAt = {};
  let reviews = [];
  let prevKey = null;
  for (let i = 0; i < 4000; i++) {
    const q = Game.QUESTIONS[s.run.current];
    assert(q.key !== prevKey, 'the same topic never comes twice in a row');
    prevKey = q.key;
    if (q.id in lastAt) assert(i - lastAt[q.id] > 15, 'a question came back too soon');
    lastAt[q.id] = i;
    if (q.key in missedAt) { waits.push(i - missedAt[q.key]); delete missedAt[q.key]; }
    const hot = (s.topics[q.key]?.heat || 0) > 0;
    reviews = [...reviews, hot].slice(-3);
    assert(reviews.filter(Boolean).length <= 1, 'at most one review in three');
    count[q.key] = (count[q.key] || 0) + 1;
    const bad = weak.has(q.key) && count[q.key] % 2 === 1;
    if (bad) missedAt[q.key] = i;
    Game.answer(s, bad ? null : right(q), rng);
    s.run.hearts = 3;
    s.run.over = null;
    Game.nextQuestion(s, rng);
  }
  const avg = (keys) => keys.reduce((n, k) => n + (count[k] || 0), 0) / keys.length;
  const weakAvg = avg([...weak]);
  const restAvg = avg(Object.keys(Game.TOPICS).filter((k) => !weak.has(k)));
  waits.sort((a, b) => a - b);
  assert(weakAvg > 3 * restAvg, `weak topics ${weakAvg} vs ${restAvg}`);
  assert(waits[0] >= 3 && waits[waits.length >> 1] <= 20, 'reviews come soon, but not at once');
  console.log(`Picker: weak topics came up ${(weakAvg / restAvg).toFixed(1)}x as often; typical wait ${waits[waits.length >> 1]} questions (${waits[0]} to ${waits[waits.length - 1]})`);
  // Without struggles, nothing repeats until half the pool is used.
  s = Game.newState();
  Game.startEndless(s, wings, rng);
  const fresh = new Set();
  while (!fresh.has(s.run.current)) { fresh.add(s.run.current); s.run.hearts = 3; play(s, true); }
  assert(fresh.size >= all / 2, `repeated after ${fresh.size} of ${all}`);
}

// Items and shop.
s = Game.newState();
Game.startRun(s, first.id);
assert(!Game.usePotion(s), 'no potion at full hearts');
assert(!Game.buy(s, 'shield'), 'no gold, no sale');
s.gold = 40;
assert(Game.buy(s, 'shield') && s.gold === 0 && Game.useShield(s) && !Game.useShield(s));
assert(play(s, false).blocked && s.run.hearts === 3);
assert(!play(s, false).blocked && s.run.hearts === 2);
assert(Game.usePotion(s) && s.run.hearts === 3 && s.items.potion === 0);
s.run.current = first.questions.find((q) => q.type === 'mc').id;
s.run.burnt = null;
const gone = Game.useScroll(s);
assert(gone.length === 2 && !gone.includes(Game.QUESTIONS[s.run.current].right) && s.items.scroll === 0);

// Bonus floors wait for their theory.
for (const f of Game.FLOORS.filter((x) => x.needs.length)) {
  const t = Game.newState();
  assert(!Game.unlocked(t, f));
  f.needs.forEach((id) => { t.clears[id] = 1; });
  assert(Game.unlocked(t, f));
}

// ---- Files ----
const sw = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');
for (const [, f] of sw.matchAll(/'([\w/.-]+\.(?:html|css|js|png|webmanifest))'/g)) {
  if (f !== 'study-dungeon') assert(fs.existsSync(path.join(root, f)), 'sw.js lists a missing file: ' + f);
}
for (const [, f] of fs.readFileSync(path.join(root, 'index.html'), 'utf8').matchAll(/(?:src|href)="([^"]+)"/g)) {
  assert(sw.includes(`'${f}'`), 'sw.js does not cache ' + f);
}
const { render, counts } = require('./vetting.js');
assert.strictEqual(fs.readFileSync(path.join(root, 'VETTING.md'), 'utf8'), render(), 'VETTING.md is stale: run node test/vetting.js');
assert.deepStrictEqual(counts(), { standalone: 219, merged: 10, dropped: 9 });

const types = {};
for (const q of Object.values(Game.QUESTIONS)) types[q.type] = (types[q.type] || 0) + 1;
console.log(`OK: ${Object.keys(Game.QUESTIONS).length} questions, ${Game.FLOORS.length} floors`, types, `right option longest: ${longest}/${choices}`);
