// Rules and content helpers. No DOM here, so Node can test it.
(function (root) {
  const WINGS = [];
  const FLOORS = [];
  const QUESTIONS = {};
  const TOPICS = {}; // 'floor/Topic name' -> { key, floor, name, questions }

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
    const f = FLOORS[FLOORS.length - 1];
    f.topics.push({ name, why, rework: rework || '' });
    const key = f.id + '/' + name;
    cursor = TOPICS[key] = { key, floor: f.id, name, questions: [] };
  }
  let cursor = null;
  // Adds the next questions to a topic that already exists.
  function at(floorId, name) {
    cursor = TOPICS[floorId + '/' + name];
    if (!cursor) throw new Error(`No topic "${name}" on floor ${floorId}`);
  }
  function add(q) {
    const f = floorById(cursor.floor);
    q.floor = f.id;
    q.key = cursor.key;
    q.topic = f.topics.findIndex((t) => t.name === cursor.name);
    q.id = f.id + '/' + hash([q.type, q.q, q.code || '', q.right || '', (q.steps || []).join()].join('|'));
    if (QUESTIONS[q.id]) throw new Error('Duplicate question: ' + q.q);
    QUESTIONS[q.id] = q;
    f.questions.push(q);
    cursor.questions.push(q);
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
  const ROOMS_PER_BOSS = 10;
  const PRACTICE = 5;
  const HOLD = 15; // a question you just met stays away for this many questions
  const LOG = 10;

  // seen: per question. topics: per topic, { log, heat, due, last }.
  // log holds the latest results, oldest first: C clean, H helped by a scroll, W wrong.
  // parked: the dungeon run set aside while practising.
  const newState = () => ({
    xp: 0, gold: 0, items: { potion: 1, scroll: 1, shield: 0 }, seen: {}, topics: {}, clears: {}, tick: 0,
    run: null, parked: null, best: 0, wings: null,
  });

  // Turns saved data into a usable state, including saves from before topics were tracked.
  function restore(saved) {
    const state = Object.assign(newState(), saved);
    if (saved && !saved.topics) {
      const old = Object.entries(state.seen).filter(([id]) => QUESTIONS[id]).sort((a, b) => a[1].last - b[1].last);
      for (const [id, s] of old) {
        const rec = topicRecord(state, QUESTIONS[id].key);
        rec.log = (rec.log + (s.missed ? 'W' : 'C')).slice(-LOG);
        rec.last = s.last;
        if (s.missed) {
          rec.heat = Math.min(6, rec.heat + 3);
          rec.due = state.tick + HEAT_WAIT;
        }
      }
    }
    if (state.run && state.run.mode === 'practice') endRun(state);
    const run = state.run;
    if (run) {
      run.mode = run.mode || 'floor';
      run.trouble = run.trouble || {};
      // A content update may have removed the question a saved run was on.
      if (run.over || !QUESTIONS[run.current] || (run.mode === 'floor' && !floorById(run.floor))) state.run = null;
    }
    return state;
  }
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

  // ---- Runs: 'floor', 'endless' or 'practice' ----
  function begin(state, fields, rng) {
    state.run = Object.assign({
      hearts: maxHearts(state.xp), hits: 0, misses: 0, streak: 0, shield: false, burnt: null,
      used: [], current: null, gold: 0, xp: 0, startLevel: level(state.xp), over: null, trouble: {}, sinceReview: 2,
    }, fields);
    nextQuestion(state, rng);
    return state.run;
  }
  const startRun = (state, floorId, rng) => begin(state, { mode: 'floor', floor: floorId }, rng);
  function startEndless(state, wings, rng) {
    state.wings = wings;
    return begin(state, { mode: 'endless', wings, depth: 0, bossHits: 0, oldBest: state.best }, rng);
  }
  function startPractice(state, key, rng) {
    const parked = state.run;
    begin(state, { mode: 'practice', key }, rng);
    state.parked = parked;
    return state.run;
  }
  // Clears the current run. After practice, the dungeon run that was set aside comes back.
  function endRun(state) {
    state.run = state.parked;
    state.parked = null;
  }

  function poolOf(run) {
    if (run.mode === 'practice') return TOPICS[run.key].questions;
    if (run.mode === 'endless') return FLOORS.filter((f) => run.wings.includes(f.wing)).flatMap((f) => f.questions);
    return floorById(run.floor).questions;
  }

  // ---- Choosing the next question ----
  // A topic you struggle with gets "hot". It is left alone for a few questions, then becomes
  // likely (not certain) to come up, and at most one question in three is such a review.
  const HEAT_WAIT = 3;
  function topicRecord(state, key) {
    return state.topics[key] = state.topics[key] || { log: '', heat: 0, due: 0, last: 0 };
  }
  // Keeps the items that pass, unless that would leave nothing.
  const prefer = (list, test) => {
    const kept = list.filter(test);
    return kept.length ? kept : list;
  };

  function nextQuestion(state, rng) {
    rng = rng || Math.random;
    const pick = (list) => list[Math.floor(rng() * list.length)];
    const run = state.run;
    const all = poolOf(run);
    const now = state.tick + 1;
    // Held back: anything met in the last few questions, in this run or an earlier one.
    const held = new Set(run.used.slice(-HOLD));
    const rested = prefer(prefer(all, (q) => q.id !== run.current),
      (q) => !held.has(q.id) && (!state.seen[q.id] || now - state.seen[q.id].last > HOLD));
    // Apart from reviews, nothing repeats until half the pool has been used.
    const recent = new Set(run.used.slice(-Math.max(HOLD, Math.ceil(all.length / 2))));
    let pool = prefer(rested, (q) => !recent.has(q.id));

    const rec = (key) => state.topics[key] || { heat: 0, due: 0, last: 0 };
    const last = QUESTIONS[run.current];
    const topicsIn = (list) => prefer([...new Set(list.map((q) => q.key))], (key) => !last || key !== last.key);
    const due = run.sinceReview < 2 ? [] : topicsIn(rested).filter((key) => rec(key).heat > 0 && rec(key).due <= now);
    const heat = due.reduce((sum, key) => sum + rec(key).heat, 0);
    let key;
    if (rng() < heat / (heat + 6)) {
      let r = rng() * heat;
      pool = rested;
      key = due.find((k) => (r -= rec(k).heat) < 0) || due[due.length - 1];
    } else {
      // Otherwise any topic that is not hot, from the half asked about longest ago.
      const calm = shuffle(prefer(topicsIn(pool), (k) => !rec(k).heat), rng).sort((a, b) => rec(a).last - rec(b).last);
      key = pick(calm.slice(0, Math.ceil(calm.length / 2)));
    }
    run.sinceReview = rec(key).heat > 0 ? 0 : run.sinceReview + 1;

    // Inside the topic: unseen first, then least recently seen.
    const list = pool.filter((q) => q.key === key);
    const age = (q) => (state.seen[q.id] ? state.seen[q.id].last : 0);
    const oldest = Math.min(...list.map(age));
    const q = pick(list.filter((x) => age(x) === oldest));
    run.current = q.id;
    run.burnt = null;
    run.used = [...run.used, q.id].slice(-Math.max(HOLD, all.length));
    return q;
  }

  const inBoss = (run) => run.mode === 'endless' ? (run.depth + 1) % ROOMS_PER_BOSS === 0
    : run.mode === 'floor' && run.hits >= MONSTERS;

  // Files a result under its question and topic. result: C clean, H helped, W wrong.
  function record(state, q, result, rng) {
    const now = ++state.tick;
    state.seen[q.id] = { last: now, missed: result === 'W' };
    if (result === 'H') state.seen[q.id].helped = true;
    const t = topicRecord(state, q.key);
    t.log = (t.log + result).slice(-LOG);
    t.last = now;
    t.heat = result === 'C' ? Math.max(0, t.heat - 1) : Math.min(6, t.heat + (result === 'W' ? 3 : 2));
    t.due = now + HEAT_WAIT + Math.floor((rng || Math.random)() * 4);
    if (result !== 'C') state.run.trouble[q.key] = (state.run.trouble[q.key] || 0) + 1;
  }

  // Applies an answer and returns what happened. The caller then calls nextQuestion unless run.over.
  function answer(state, given, rng) {
    const run = state.run;
    const q = QUESTIONS[run.current];
    const right = grade(q, given);
    const helped = right && !!run.burnt;
    const res = { right, helped, crit: false, gold: 0, xp: 0, blocked: false, healed: false, bossDown: false, over: null };
    record(state, q, !right ? 'W' : helped ? 'H' : 'C', rng);
    if (right) {
      run.hits++;
      run.streak++;
    } else {
      run.misses++;
      run.streak = 0;
    }
    if (run.mode === 'practice') {
      if (right) res.xp = 5;
      if (run.hits + run.misses >= PRACTICE) res.over = run.over = 'done';
    } else if (right) {
      res.crit = run.streak % 3 === 0;
      res.gold = res.crit ? 15 : 5;
      res.xp = 10;
      if (run.mode === 'endless') clearRoom(state, res);
      else if (run.hits >= MONSTERS + BOSS_HITS) clearFloor(state, res);
    } else if (run.shield) {
      run.shield = false;
      res.blocked = true;
    } else if (--run.hearts <= 0) {
      res.over = run.over = 'lost';
    }
    state.gold += res.gold;
    state.xp += res.xp;
    run.gold += res.gold;
    run.xp += res.xp;
    return res;
  }
  function clearRoom(state, res) {
    const run = state.run;
    if (inBoss(run)) {
      if (++run.bossHits < BOSS_HITS) return;
      run.bossHits = 0;
      res.bossDown = true;
      res.gold += 30;
      if (run.hearts < maxHearts(state.xp)) {
        run.hearts++;
        res.healed = true;
      }
    }
    run.depth++;
    state.best = Math.max(state.best, run.depth);
  }
  function clearFloor(state, res) {
    const run = state.run;
    const first = !state.clears[run.floor];
    res.gold += first ? 30 : 10;
    res.xp += first ? 50 : 10;
    run.stars = run.misses === 0 ? 3 : run.misses === 1 ? 2 : 1;
    state.clears[run.floor] = Math.max(run.stars, state.clears[run.floor] || 0);
    res.over = run.over = 'won';
  }

  // ---- Camp: what to revisit ----
  // Questions whose latest answer was wrong or needed a scroll.
  const struggled = (state, questions) =>
    questions.filter((q) => state.seen[q.id] && (state.seen[q.id].missed || state.seen[q.id].helped));
  // Newer answers weigh more. The +5 keeps one miss from outranking a repeated problem.
  function need(logs) {
    let bad = 0;
    let all = 0;
    for (const log of logs) {
      [...log].reverse().forEach((r, i) => {
        const w = 0.85 ** i;
        all += w;
        if (r !== 'C') bad += w;
      });
    }
    return bad / (all + 5);
  }
  function campReport(state) {
    const entry = (item, keys) => {
      const logs = keys.map((k) => state.topics[k]?.log || '');
      const all = logs.join('');
      return { ...item, answers: all.length, bad: all.replace(/C/g, '').length, need: need(logs) };
    };
    const rank = (list) => list.filter((x) => x.bad).sort((a, b) => b.need - a.need || b.bad - a.bad);
    const topics = Object.values(TOPICS).map((t) => entry({ key: t.key, floor: t.floor, name: t.name }, [t.key]));
    const units = FLOORS.map((f) => entry({ floor: f.id, name: f.name }, f.topics.map((t) => f.id + '/' + t.name)));
    return { topics: rank(topics), units: rank(units), untried: topics.filter((t) => !t.answers).length };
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
    const run = state.run;
    const q = QUESTIONS[run.current];
    if (!state.items.scroll || run.burnt || !['mc', 'out'].includes(q.type)) return null;
    state.items.scroll--;
    return (run.burnt = shuffle(q.options.filter((o) => o !== q.right), rng).slice(0, 2));
  }

  function shuffle(list, rng) {
    const a = list.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor((rng || Math.random)() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  Object.assign(root, { wing, floor, topic, at, mc, tf, out, bug, order, match });
  root.Game = {
    WINGS, FLOORS, QUESTIONS, TOPICS, MONSTERS, BOSS_HITS, ROOMS_PER_BOSS, PRACTICE, SHOP, MAX_ITEMS,
    grade, newState, restore, xpFor, level, maxHearts, floorById, unlocked, buy,
    startRun, startEndless, startPractice, endRun, nextQuestion, inBoss, answer, struggled, campReport,
    usePotion, useShield, useScroll, shuffle,
  };
  if (typeof module !== 'undefined') module.exports = root.Game;
})(globalThis);
