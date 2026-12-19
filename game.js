// Rules and content helpers. No DOM here, so Node can test it.
(function (root) {
  const WINGS = [];
  const FLOORS = [];
  const QUESTIONS = {};

  // ---- Content helpers, used by content/*.js ----

  // FNV-1a over the question text: ids survive reordering, so saved progress does too.
  function hash(s) {
    let h = 0x811c9dc5;
    for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 0x01000193);
    return (h >>> 0).toString(36);
  }
  function wing(id, name, blurb) {
    WINGS.push({ id, name, blurb, floors: [] });
  }
  function floor(id, name, needs) {
    const w = WINGS[WINGS.length - 1];
    const f = { id, name, wing: w.id, needs: needs || [], topics: [], questions: [] };
    w.floors.push(f);
    FLOORS.push(f);
  }
  // why: the vetting reason. rework: what had to change from the notes, if anything.
  function topic(name, why, rework) {
    FLOORS[FLOORS.length - 1].topics.push({ name, why, rework: rework || '' });
  }
  function add(q) {
    const f = FLOORS[FLOORS.length - 1];
    q.topic = f.topics.length - 1;
    q.id = f.id + '/' + hash([q.type, q.q, q.code || '', q.right || '', (q.steps || []).join()].join('|'));
    if (QUESTIONS[q.id]) throw new Error('Duplicate question: ' + q.q);
    QUESTIONS[q.id] = q;
    f.questions.push(q);
  }
  const mc = (q, right, wrong, why) => add({ type: 'mc', q, options: [right, ...wrong], right, why });
  const tf = (q, truth, why) =>
    add({ type: 'tf', q, options: ['True', 'False'], right: truth ? 'True' : 'False', why });
  const out = (q, code, right, wrong, why) =>
    add({ type: 'out', q, code, options: [right, ...wrong], right, why });
  // line is 1-based.
  const bug = (q, code, line, why) => add({ type: 'bug', q, code, line, why });
  const order = (q, steps, why) => add({ type: 'order', q, steps, why });
  const match = (q, pairs, why) => add({ type: 'match', q, pairs, why });

  // ---- Grading ----
  // mc/tf/out: the chosen option text. bug: the 1-based line.
  // order: step texts in the chosen order. match: right-hand texts, one per left-hand item.
  function grade(q, answer) {
    if (q.type === 'bug') return answer === q.line;
    if (q.type === 'order') return same(answer, q.steps);
    if (q.type === 'match') return same(answer, q.pairs.map((p) => p[1]));
    return answer === q.right;
  }
  const same = (a, b) => Array.isArray(a) && a.length === b.length && a.every((x, i) => x === b[i]);

  // ---- Progress ----
  const MONSTERS = 7;
  const BOSS_HITS = 3;
  const SHOP = {
    potion: { name: 'Potion', price: 30, text: 'Restores one heart during a fight.' },
    scroll: { name: '50/50 scroll', price: 25, text: 'Burns away two wrong options. Works on multiple choice and code output.' },
    shield: { name: 'Shield', price: 40, text: 'Raise it before you answer. It blocks one miss.' },
  };
  const MAX_ITEMS = 9;

  const newState = () => ({
    xp: 0, gold: 0, items: { potion: 1, scroll: 1, shield: 0 }, seen: {}, clears: {}, tick: 0, run: null,
  });
  // Level L starts at 25·L·(L−1) XP: 0, 50, 150, 300, 500…
  const xpFor = (lvl) => 25 * lvl * (lvl - 1);
  const level = (xp) => Math.floor((1 + Math.sqrt(1 + (4 * xp) / 25)) / 2);
  const maxHearts = (xp) => Math.min(6, 3 + Math.floor(level(xp) / 5));

  const floorById = (id) => FLOORS.find((f) => f.id === id);
  function unlocked(state, f) {
    if (f.needs.length) return f.needs.every((id) => state.clears[id]);
    const list = WINGS.find((w) => w.id === f.wing).floors;
    const i = list.indexOf(f);
    return i === 0 || !!state.clears[list[i - 1].id];
  }

  function buy(state, item) {
    const s = SHOP[item];
    if (state.gold < s.price || state.items[item] >= MAX_ITEMS) return false;
    state.gold -= s.price;
    state.items[item]++;
    return true;
  }

  // ---- A run through one floor ----
  function startRun(state, floorId, rng) {
    state.run = {
      floor: floorId, hearts: maxHearts(state.xp), hits: 0, misses: 0, streak: 0,
      shield: false, used: [], current: null, gold: 0, xp: 0, startLevel: level(state.xp), over: null,
    };
    nextQuestion(state, rng);
    return state.run;
  }

  // Missed first, then unseen, then least recently seen. Avoids the same topic twice in a row.
  function nextQuestion(state, rng) {
    const run = state.run;
    const all = floorById(run.floor).questions;
    let pool = all.filter((q) => !run.used.includes(q.id));
    if (!pool.length) pool = all.filter((q) => q.id !== run.current);
    const last = QUESTIONS[run.current];
    const fresh = last ? pool.filter((q) => q.topic !== last.topic) : pool;
    if (fresh.length) pool = fresh;
    const rank = (q) => {
      const s = state.seen[q.id];
      return !s ? 0 : s.missed ? -1 : s.last;
    };
    const best = Math.min(...pool.map(rank));
    const top = pool.filter((q) => rank(q) === best);
    const q = top[Math.floor((rng || Math.random)() * top.length)];
    run.current = q.id;
    run.used.push(q.id);
    return q;
  }

  const inBoss = (run) => run.hits >= MONSTERS;

  // Applies an answer and returns what happened. The caller then calls nextQuestion unless run.over.
  function answer(state, given) {
    const run = state.run;
    const right = grade(QUESTIONS[run.current], given);
    const res = { right, crit: false, gold: 0, xp: 0, blocked: false, over: null };
    state.seen[run.current] = { last: ++state.tick, missed: !right };
    if (right) {
      run.hits++;
      run.streak++;
      res.crit = run.streak % 3 === 0;
      res.gold = res.crit ? 15 : 5;
      res.xp = 10;
      if (run.hits >= MONSTERS + BOSS_HITS) {
        const first = !state.clears[run.floor];
        res.gold += first ? 30 : 10;
        res.xp += first ? 50 : 10;
        const stars = run.misses === 0 ? 3 : run.misses === 1 ? 2 : 1;
        state.clears[run.floor] = Math.max(stars, state.clears[run.floor] || 0);
        run.stars = stars;
        res.over = run.over = 'won';
      }
    } else {
      run.misses++;
      run.streak = 0;
      if (run.shield) {
        run.shield = false;
        res.blocked = true;
      } else if (--run.hearts <= 0) {
        res.over = run.over = 'lost';
      }
    }
    state.gold += res.gold;
    state.xp += res.xp;
    run.gold += res.gold;
    run.xp += res.xp;
    return res;
  }

  function usePotion(state) {
    if (!state.items.potion || state.run.hearts >= maxHearts(state.xp)) return false;
    state.items.potion--;
    state.run.hearts++;
    return true;
  }
  function useShield(state) {
    if (!state.items.shield || state.run.shield) return false;
    state.items.shield--;
    return (state.run.shield = true);
  }
  // Returns the two wrong options to remove, or null if the scroll does not apply.
  function useScroll(state, rng) {
    const q = QUESTIONS[state.run.current];
    if (!state.items.scroll || !['mc', 'out'].includes(q.type)) return null;
    state.items.scroll--;
    return shuffle(q.options.filter((o) => o !== q.right), rng).slice(0, 2);
  }

  function shuffle(list, rng) {
    const a = list.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor((rng || Math.random)() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  Object.assign(root, { wing, floor, topic, mc, tf, out, bug, order, match });
  root.Game = {
    WINGS, FLOORS, QUESTIONS, MONSTERS, BOSS_HITS, SHOP, MAX_ITEMS, grade, newState, xpFor, level, maxHearts,
    floorById, unlocked, buy, startRun, nextQuestion, inBoss, answer, usePotion, useShield, useScroll, shuffle,
  };
  if (typeof module !== 'undefined') module.exports = root.Game;
})(globalThis);
