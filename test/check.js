// Checks the content and the rules. Run: node test/check.js
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const Game = require('../game.js');
for (const f of ['cs1', 'cs2', 'webdev', 'design', 'fluid', 'build']) {
  require(`../content/${f}.js`);
  require(`../content/${f}-more.js`);
  require(`../content/${f}-combo.js`);
  require(`../content/${f}-gen.js`);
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
  assert(f.combos.length >= 4, `${f.id}: only ${f.combos.length} combined questions`);
}
for (const w of Game.WINGS) assert(w.combos.length >= 6, `${w.id}: only ${w.combos.length} questions across floors`);
{
  for (const q of Object.values(Game.QUESTIONS)) {
    const at = `${q.floor}: ${q.q}`;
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
assert(Object.values(Game.QUESTIONS).filter((q) => !q.combo).length >= 1450, 'too few questions for endless mode');
const combos = Object.values(Game.QUESTIONS).filter((q) => q.combo);
for (const q of combos) {
  assert(q.keys.length >= 2 && q.keys.every((k) => Game.TOPICS[k] && Game.TOPICS[k].combos.includes(q)), q.q);
  assert(!Game.FLOORS.some((f) => f.questions.includes(q)), 'combined questions stay out of the normal pools');
}

// ---- Rules ----
const right = (q) => q.type === 'bug' ? q.line : q.type === 'order' ? q.steps : q.type === 'match' ? q.pairs.map((p) => p[1]) : q.right;
const play = (state, ok) => {
  const res = Game.answer(state, ok ? right(Game.ask(state.run.current)) : null);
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
  assert.strictEqual(!!Game.QUESTIONS[s.run.current].combo, i >= 7, 'combined questions are for the boss');
  res = play(s, true);
  assert.strictEqual(res.crit, i % 3 === 2);
}
assert.strictEqual(res.over, 'won');
assert.strictEqual(new Set(s.run.used).size, 10);
assert.strictEqual(s.clears[first.id], 3);
assert(Game.unlocked(s, second));
assert.deepStrictEqual([s.xp, s.gold], [165, 7 * 5 + 3 * 15 + 30]);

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
assert(s.run.boss.wing === 'webdev' && Game.QUESTIONS[s.run.current].combo);
assert(!play(s, true).bossDown && !play(s, true).bossDown && s.run.depth === 9);
res = play(s, true);
assert(res.bossDown && res.healed && s.run.hearts === 2 && s.run.depth === 10 && s.best === 10 && !Game.inBoss(s.run));
assert(s.run.used.every((id) => Game.QUESTIONS[id].wing === 'webdev'));
play(s, false);
assert.strictEqual(play(s, false).over, 'lost');
assert(s.best === 10 && Object.keys(s.run.trouble).length);

// Boss moves. boss() puts a fresh final boss of a wing in front of a player with three hearts.
const boss = (wing, edit) => {
  const t = Game.newState();
  t.gold = 20;
  t.items = { potion: 1, scroll: 1, shield: 1 };
  Game.startFinal(t, wing);
  Object.assign(t.run.boss, edit);
  return t;
};
assert.deepStrictEqual(Object.keys(Game.BOSSES), Game.WINGS.map((w) => w.id));
for (const w of Game.WINGS) {
  s = boss(w.id);
  const b = s.run.boss;
  assert(b.hp === 6 && b.max === 6 && !s.run.shield && s.run.hearts === 3);
  assert(Game.WINGS.find((x) => x.id === w.id).combos.includes(Game.QUESTIONS[s.run.current]), 'the final boss opens with questions across floors');
}
s = boss('cs1'); // Regrow
play(s, true);
assert(s.run.boss.hp === 5 && play(s, false).regrown && s.run.boss.hp === 6 && s.run.hearts === 2);
assert(!play(s, false).regrown && s.run.boss.hp === 6 && s.run.hearts === 1);
s = boss('cs1', { hp: 4 });
Game.useShield(s);
res = play(s, false);
assert(res.blocked && !res.regrown && s.run.boss.hp === 4 && s.run.hearts === 3);
s = boss('cs2'); // Scramble
s.run.current = combos.find((q) => q.type === 'mc' && q.wing === 'cs2').id;
assert(!Game.useScroll(s) && s.items.scroll === 1 && !s.run.burnt);
s = boss('webdev'); // Steal
assert(play(s, false).stolen === 15 && play(s, false).stolen === 5 && s.gold === 0);
s = boss('webdev');
Game.useShield(s);
assert(!play(s, false).stolen && s.gold === 20);
s = boss('design'); // Armour
assert(play(s, true).armourBroken && s.run.boss.hp === 6 && play(s, true).damage === 1 && s.run.boss.hp === 5);
s = boss('fluid'); // Momentum
assert.deepStrictEqual([true, true, false, true, true].map((ok) => play(s, ok).damage), [1, 2, 0, 1, 2]);
assert(!Game.useShield(s) && s.items.shield === 1, 'no shield can be raised against it');
s = boss('fluid');
s.run.shield = true; // raised on the way to the boss
assert(!play(s, false).blocked && !s.run.shield && s.run.hearts === 2);
s = boss('build', { hp: 3 }); // Overheat: only below half
assert(play(s, false).hurt === 1 && s.run.hearts === 2);
s.run.boss.hp = 2;
res = play(s, false);
assert(res.hurt === 2 && res.over === 'lost' && s.run.hearts === 0);
s = boss('build', { hp: 1 });
Game.useShield(s);
assert(play(s, false).blocked && s.run.hearts === 3);

// Final boss: opens after every floor, first win pays more, long fights never run dry.
s = Game.newState();
assert(!Game.finalOpen(s, 'design'));
Game.WINGS.find((w) => w.id === 'design').floors.forEach((f) => { s.clears[f.id] = 1; });
assert(Game.finalOpen(s, 'design') && !Game.finalOpen(s, 'cs1'));
for (const bonus of [100, 20]) {
  Game.startFinal(s, 'design');
  const before = [s.xp, s.gold];
  let hits = 0;
  do { res = play(s, true); hits++; } while (!res.over);
  assert(res.over === 'won' && hits === 7);
  assert.deepStrictEqual([s.xp - before[0], s.gold - before[1]], [7 * 15 + bonus, 5 * 5 + 2 * 15 + bonus]);
  Game.endRun(s);
}
assert.strictEqual(s.crowns.design, 2);
Game.startFinal(s, 'design');
for (let i = 0; i < 100; i++) { s.run.hearts = 3; const prev = s.run.current; assert(Game.QUESTIONS[prev].wing === 'design'); play(s, false); assert(s.run.current !== prev); }

// A missed combined question counts for all its topics, but for less.
s = boss('webdev');
const joined = Game.QUESTIONS[s.run.current];
Game.answer(s, null);
assert(joined.keys.every((k) => s.topics[k].log === 'W' && s.topics[k].heat === 2));
assert(Game.struggled(s, Game.TOPICS[joined.keys[1]].combos).includes(joined));

// Closing the app in the middle of a boss, now and in saves from before bosses had health.
s = boss('cs1', { hp: 4 });
assert.deepStrictEqual(Game.restore(JSON.parse(JSON.stringify(s))).run.boss, s.run.boss);
{
  const old = { mode: 'floor', floor: first.id, hearts: 2, hits: 8, misses: 0, streak: 0, shield: false, used: [], current: first.questions[0].id,
    burnt: null, gold: 0, xp: 0, startLevel: 1, over: null, trouble: {}, sinceReview: 2 };
  s = Game.restore({ run: { ...old } });
  assert(s.run.boss.hp === 2 && play(s, true).damage === 1 && play(s, true).over === 'won');
  s = Game.restore({ run: { ...old, mode: 'endless', floor: undefined, wings: ['cs1'], depth: 9, bossHits: 1, hits: 11, oldBest: 0 } });
  assert(s.run.boss.hp === 2 && !play(s, true).bossDown && play(s, true).bossDown && s.run.depth === 10);
  s = Game.restore({ run: { ...old, mode: 'endless', floor: undefined, wings: ['cs1'], depth: 4, bossHits: 0, hits: 4, oldBest: 0 } });
  assert(s.run.boss === null);
}

// Combined questions in normal endless rooms: none before room 11, then more after each boss.
{
  const share = (depth) => {
    let n = 0;
    for (let i = 0; i < 1500; i++) {
      const t = Game.newState();
      Game.startEndless(t, ['cs1', 'webdev']);
      t.run.depth = depth;
      Game.nextQuestion(t);
      if (Game.QUESTIONS[t.run.current].combo) n++;
    }
    return n / 1500;
  };
  assert.strictEqual(share(8), 0);
  for (const [depth, want] of [[10, 0.1], [25, 0.2], [60, 0.4]]) {
    const got = share(depth);
    assert(Math.abs(got - want) < 0.05, `room ${depth + 1}: ${got} combined, wanted ${want}`);
  }
}

// Looks: pay once, wear what you own, and nothing about a fight changes.
globalThis.window = globalThis;
require('../sprites.js');
for (const [kind, art] of [['skin', Sprites.SKINS], ['weapon', Sprites.WEAPONS]]) {
  assert.deepStrictEqual(Object.keys(Game.LOOKS[kind]), Object.keys(art), `${kind}: every look needs art`);
  for (const [id, a] of Object.entries(art)) {
    for (const g of [a.art, a.fx, a.shot].filter(Boolean)) {
      const r = g.trim().split('\n');
      assert(r.every((x) => x.length === r[0].length), `${id}: uneven rows`);
    }
    if (kind === 'skin') {
      const r = a.art.trim().split('\n');
      assert(r[0].length === 12 && r[r.length - 5][10] !== '.', `${id}: the weapon hand is missing`);
    }
  }
}
s = Game.restore({ xp: 50, gold: 400 }); // a save from before looks
assert.deepStrictEqual(s.look, { skin: 'knight', weapon: 'sword' });
assert(!Game.wear(s, 'skin', 'ninja') && !Game.buyLook(s, 'weapon', 'hammer') && s.gold === 400);
assert(Game.buyLook(s, 'skin', 'ninja') && s.gold === 100 && s.look.skin === 'ninja');
assert(!Game.buyLook(s, 'skin', 'ninja') && s.gold === 100, 'never pay twice');
assert(Game.buyLook(s, 'weapon', 'dagger') && s.gold === 0 && Game.wear(s, 'skin', 'knight'));
s = Game.restore(JSON.parse(JSON.stringify(s)));
assert.deepStrictEqual([s.look, s.owned], [{ skin: 'knight', weapon: 'dagger' }, { skin: ['knight', 'ninja'], weapon: ['sword', 'dagger'] }]);
assert.deepStrictEqual(Game.newState().owned, { skin: ['knight'], weapon: ['sword'] });

// Practice: no hearts or gold, and the saved run comes back.
s = Game.newState();
Game.startEndless(s, wings);
play(s, true);
const saved = JSON.stringify(s.run);
const topicKey = Object.keys(Game.TOPICS)[0];
Game.startPractice(s, topicKey);
const goldBefore = s.gold;
for (let i = 0; i < Game.PRACTICE; i++) {
  assert(Game.ask(s.run.current).key === topicKey && !Game.ask(s.run.current).combo);
  res = play(s, i > 0);
}
assert(res.over === 'done' && s.gold === goldBefore && s.run.hearts === 3);
assert(!Object.keys(s.seen).some((id) => /^gen\/.+\/\d+$/.test(id)), 'the save records a generator once, not every seed');
assert.strictEqual(JSON.stringify(Game.restore(JSON.parse(JSON.stringify(s))).run), saved, 'closing the app mid-practice keeps the dungeon run');
Game.endRun(s);
assert(JSON.stringify(s.run) === saved && !s.parked);

// Generators: valid questions over many seeds, only in camp practice.
const gens = Object.values(Game.GENS);
assert(gens.length >= 150, 'generators: ' + gens.length);
for (const g of gens) {
  for (let seed = 1; seed <= 40; seed++) {
    const q = Game.make(g.id, seed * 7919);
    const text = [q.q, q.why, ...(q.type === 'out' ? [] : q.options || [])].join(' '); // code output may truly print NaN
    assert(!/undefined|NaN|Infinity/.test(text), q.id);
    if (q.type !== 'tf') assert(q.options.length === 4 && new Set(q.options).size === 4 && q.options.includes(q.right), q.id);
    assert((q.code || '').split('\n').every((l) => l.length <= 48), 'code wider than 48: ' + q.id);
    assert(Game.TOPICS[q.key].gens.includes(g) && JSON.stringify(Game.ask(q.id)) === JSON.stringify(q), q.id);
  }
}
const genTopic = Object.keys(Game.TOPICS).find((k) => Game.TOPICS[k].gens.length);
const plainTopic = Object.keys(Game.TOPICS).find((k) => !Game.TOPICS[k].gens.length);
for (let round = 0; round < 30; round++) {
  s = Game.newState();
  Game.startPractice(s, genTopic);
  for (let i = 0; i < Game.PRACTICE; i++) play(s, i % 2 === 0);
  const made = s.run.used.filter((id) => id.startsWith('gen/')).length;
  assert(made >= 2 && made <= 3, 'practice mixes in 2 or 3 fresh versions, got ' + made);
  s = Game.newState();
  Game.startPractice(s, plainTopic);
  for (let i = 0; i < Game.PRACTICE; i++) res = play(s, true);
  assert(res.over === 'done' && !s.run.used.some((id) => id.startsWith('gen/')));
  for (const start of [() => Game.startRun(s, first.id), () => Game.startEndless(s, wings)]) {
    s = Game.newState();
    start();
    for (let i = 0; i < 12 && !s.run.over; i++) {
      assert(!s.run.current.startsWith('gen/'), 'generated questions stay in camp practice');
      play(s, true);
    }
  }
}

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
  const all = Object.keys(Game.QUESTIONS).length - combos.length;
  const weak = new Set([3, 90, 180].map((i) => Object.keys(Game.TOPICS)[i]));
  const count = {};
  const lastAt = {};
  const waits = [];
  const missedAt = {};
  let reviews = [];
  let prevKey = null;
  for (let i = 0; i < 4000; i++) {
    s.run.depth = 0; // ordinary rooms only: the combined questions have their own rules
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
  while (!fresh.has(s.run.current)) { fresh.add(s.run.current); s.run.hearts = 3; s.run.depth = 0; play(s, true); }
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
console.log(`OK: ${Object.keys(Game.QUESTIONS).length} questions (${combos.length} combined), ${Game.FLOORS.length} floors`, types, `right option longest: ${longest}/${choices}`);
