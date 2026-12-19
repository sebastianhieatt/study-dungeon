// Checks the content and the rules. Run: node test/check.js
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const Game = require('../game.js');
for (const f of ['cs1', 'cs2', 'webdev', 'design', 'fluid', 'build']) require(`../content/${f}.js`);

// ---- Content ----
let longest = 0;
let choices = 0;
for (const f of Game.FLOORS) {
  assert(f.questions.length >= 14, `${f.id}: only ${f.questions.length} questions`);
  for (const id of f.needs) assert(Game.floorById(id), `${f.id}: unknown floor ${id}`);
  f.topics.forEach((t, i) => {
    const n = f.questions.filter((q) => q.topic === i).length;
    assert(n >= 2, `${f.id} / ${t.name}: only ${n} questions`);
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
      if (q.type !== 'tf') {
        assert.strictEqual(q.options.length, 4, at + ': needs four options');
        choices++;
        if (q.options.slice(1).every((o) => o.length < q.right.length)) longest++;
      }
      assert(Game.grade(q, q.right) && q.options.filter((o) => Game.grade(q, o)).length === 1, at);
    }
  }
}
assert(longest / choices < 0.3, `The right option is the longest in ${longest} of ${choices}: guessable`);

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

// Losing keeps XP and gold, and the missed questions open the retry.
s = Game.newState();
Game.startRun(s, first.id);
play(s, true);
const missed = new Set();
for (let i = 0; i < 3; i++) { missed.add(s.run.current); res = play(s, false); }
assert(res.over === 'lost' && s.xp === 10 && s.gold === 5 && !s.clears[first.id]);
Game.startRun(s, first.id);
assert(missed.has(s.run.current), 'a retry starts with a missed question');
for (let i = 0; i < 3; i++) play(s, true);
assert([...missed].every((id) => !s.seen[id].missed), 'missed questions come back first');

// A long run never gets stuck, even past the size of the pool.
s.items.potion = 99;
for (let i = 0; i < 60; i++) { const prev = s.run.current; play(s, false); assert(s.run.current !== prev); s.run.hearts = 2; }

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
