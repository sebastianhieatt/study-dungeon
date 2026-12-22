// Rules and content helpers. No DOM here, so Node can test it.
(function (root) {
  const WINGS = [];
  const FLOORS = [];
  const QUESTIONS = {};
  const TOPICS = {}; // 'floor/Topic name' -> { key, floor, name, questions, combos, gens }
  const GENS = {}; // 'floor/name' -> { name, key, make }: practice-only question generators
  const MADE = {}; // generated questions met this session, by id

  // ---- Content helpers, used by content/*.js ----

  // FNV-1a over the question text: ids survive reordering, so saved progress does too.
  function hash(s) {
    let h = 0x811c9dc5;
    for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 0x01000193);
    return (h >>> 0).toString(36);
  }
  function wing(id, name, blurb) {
    WINGS.push({ id, name, blurb, floors: [], combos: [] });
  }
  function floor(id, name, needs) {
    const w = WINGS[WINGS.length - 1];
    const f = { id, name, wing: w.id, needs: needs || [], topics: [], questions: [], combos: [] };
    w.floors.push(f);
    FLOORS.push(f);
  }
  // why: the vetting reason. rework: what had to change from the notes, if anything.
  function topic(name, why, rework) {
    const f = FLOORS[FLOORS.length - 1];
    f.topics.push({ name, why, rework: rework || '' });
    const key = f.id + '/' + name;
    cursor = TOPICS[key] = { key, floor: f.id, name, questions: [], combos: [], gens: [] };
  }
  let cursor = null;
  // Adds the next questions to a topic that already exists.
  function at(floorId, name) {
    cursor = TOPICS[floorId + '/' + name];
    if (!cursor) throw new Error(`No topic "${name}" on floor ${floorId}`);
  }
  // The next question joins several topics, given as 'floor/Start of the topic name'.
  // Such questions are for bosses and deep endless rooms, so they stay out of f.questions.
  function combo(names) {
    const keys = names.map((n) => {
      const found = Object.keys(TOPICS).filter((k) => k.startsWith(n));
      const exact = found.length === 1 ? found : found.filter((k) => k === n);
      if (exact.length !== 1) throw new Error(`"${n}" matches ${found.length} topics`);
      return exact[0];
    });
    cursor = { keys };
  }
  function addCombo(q) {
    const topics = cursor.keys.map((k) => TOPICS[k]);
    const floors = [...new Set(topics.map((t) => t.floor))].map(floorById);
    q.combo = true;
    q.keys = cursor.keys;
    q.key = q.keys[0];
    q.floor = floors[0].id;
    q.wing = floors[0].wing;
    if (new Set(q.keys).size < 2 || floors.some((f) => f.wing !== q.wing)) throw new Error('Bad combination: ' + q.q);
    q.id = 'combo/' + fingerprint(q);
    if (QUESTIONS[q.id]) throw new Error('Duplicate question: ' + q.q);
    QUESTIONS[q.id] = q;
    // Questions across floors belong to the wing and open its final boss.
    (floors.length > 1 ? WINGS.find((w) => w.id === q.wing) : floors[0]).combos.push(q);
    topics.forEach((t) => t.combos.push(q));
    cursor = null;
  }
  const fingerprint = (q) => hash([q.type, q.q, q.code || '', q.right || '', (q.steps || []).join()].join('|'));
  function add(q) {
    if (cursor.keys) return addCombo(q);
    const f = floorById(cursor.floor);
    q.floor = f.id;
    q.key = cursor.key;
    q.topic = f.topics.findIndex((t) => t.name === cursor.name);
    q.keys = [q.key];
    q.wing = f.wing;
    q.id = f.id + '/' + fingerprint(q);
    if (QUESTIONS[q.id]) throw new Error('Duplicate question: ' + q.q);
    QUESTIONS[q.id] = q;
    f.questions.push(q);
    cursor.questions.push(q);
  }
  // A generator makes fresh versions of a question for camp practice only.
  // make(r) uses r.int, r.pick, r.mc, r.out and r.tf, and must give 3 distinct wrong options.
  function gen(name, make) {
    const id = cursor.floor + '/' + name;
    if (GENS[id] || !cursor.gens) throw new Error('Bad generator: ' + id);
    cursor.gens.push(GENS[id] = { id, name, key: cursor.key, make });
  }
  // Seeded, so an id like 'gen/fluid/euler/123' always rebuilds the same question.
  function seeded(seed) {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const choices = (right, wrong) => {
    const opts = [String(right)];
    for (const w of wrong) if (opts.length < 4 && !opts.includes(String(w))) opts.push(String(w));
    if (opts.length < 4) throw new Error('Generator gave too few options: ' + opts);
    return opts;
  };
  function make(genId, seed) {
    const g = GENS[genId];
    const id = 'gen/' + genId + '/' + seed;
    if (!g) return null;
    if (MADE[id]) return MADE[id];
    const rnd = seeded(seed ^ parseInt(hash(genId), 36));
    const r = {
      int: (lo, hi) => lo + Math.floor(rnd() * (hi - lo + 1)),
      pick: (list) => list[Math.floor(rnd() * list.length)],
      mc: (q, right, wrong, why) => ({ type: 'mc', q, options: choices(right, wrong), right: String(right), why }),
      out: (q, code, right, wrong, why) => ({ type: 'out', q, code, options: choices(right, wrong), right: String(right), why }),
      tf: (q, truth, why) => ({ type: 'tf', q, options: ['True', 'False'], right: truth ? 'True' : 'False', why }),
    };
    const t = TOPICS[g.key];
    const f = floorById(t.floor);
    const q = Object.assign(g.make(r), { id, src: 'gen/' + genId, gen: true, key: t.key, keys: [t.key], floor: f.id, wing: f.wing,
      topic: f.topics.findIndex((x) => x.name === t.name) });
    return (MADE[id] = q);
  }
  // Any question by id: written ones, or generated ones rebuilt from their seed.
  function ask(id) {
    if (QUESTIONS[id]) return QUESTIONS[id];
    const m = /^gen\/(.+)\/(\d+)$/.exec(id || '');
    return m ? make(m[1], +m[2]) : undefined;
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
  const BOSS_HP = 3;
  const FINAL_HP = 6;
  // One boss per wing. Its small form guards the floors, its full form is the final boss.
  const BOSSES = {
    cs1: { name: 'The Dangling Pointer', move: 'regrow', text: 'Regrow: a miss heals it by 1.' },
    cs2: { name: 'The Collider', move: 'scramble', text: 'Scramble: scrolls do not work here.' },
    webdev: { name: 'The Injector', move: 'steal', text: 'Steal: a miss also costs you 15 gold.' },
    design: { name: 'The Overrider', move: 'armour', text: 'Armour: your first hit only breaks its armour.' },
    fluid: { name: 'The Vortex', move: 'momentum', text: 'Momentum: every second right answer in a row hits for 2. Shields are washed away.' },
    build: { name: 'The Overheater', move: 'overheat', text: 'Overheat: below half health, a miss costs 2 hearts.' },
  };
  const SHOP = {
    potion: { name: 'Potion', price: 30, text: 'Restores one heart during a fight.' },
    scroll: { name: '50/50 scroll', price: 25, text: 'Burns away two wrong options. Works on multiple choice and code output.' },
    shield: { name: 'Shield', price: 40, text: 'Raise it before you answer. It blocks one miss.' },
  };
  const MAX_ITEMS = 9;
  // Looks only: nothing here may change a fight. The first of each kind is free.
  const LOOKS = {
    skin: {
      knight: { name: 'Knight', price: 0, text: 'Breathes calmly.' },
      ranger: { name: 'Ranger', price: 150, text: 'A cloak that sways.' },
      ninja: { name: 'Ninja', price: 300, text: 'Crouches, with a flicking scarf.' },
      wizard: { name: 'Wizard', price: 450, text: 'Floats under a glowing hat.' },
      skeleton: { name: 'Skeleton', price: 600, text: 'Its bones rattle.' },
      king: { name: 'Golden king', price: 1000, text: 'A crown that sparkles.' },
    },
    weapon: {
      sword: { name: 'Sword', price: 0, text: 'One quick lunge.' },
      dagger: { name: 'Dagger', price: 100, text: 'Two fast stabs.' },
      axe: { name: 'Axe', price: 250, text: 'A chop that shakes the room.' },
      bow: { name: 'Bow', price: 400, text: 'Shoots an arrow from afar.' },
      staff: { name: 'Magic staff', price: 600, text: 'Throws a fireball that bursts.' },
      hammer: { name: 'Lightning hammer', price: 900, text: 'Flies out, calls a bolt and returns.' },
    },
  };
  const ROOMS_PER_BOSS = 10;
  const PRACTICE = 5;
  const HOLD = 15; // a question you just met stays away for this many questions
  const LOG = 10;

  // seen: per question. topics: per topic, { log, heat, due, last }.
  // log holds the latest results, oldest first: C clean, H helped by a scroll, W wrong.
  // parked: the dungeon run set aside while practising.
  const newState = () => ({
    xp: 0, gold: 0, items: { potion: 1, scroll: 1, shield: 0 }, seen: {}, topics: {}, clears: {}, tick: 0,
    run: null, parked: null, best: 0, wings: null, crowns: {},
    look: { skin: 'knight', weapon: 'sword' }, owned: { skin: ['knight'], weapon: ['sword'] },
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
      if (run.over || !ask(run.current) || (run.mode === 'floor' && !floorById(run.floor))) state.run = null;
      // Saves from before bosses had health counted hits instead.
      else if (run.boss === undefined) {
        const hits = run.mode === 'floor' ? run.hits - MONSTERS : run.bossHits;
        const fighting = run.mode === 'floor' ? hits >= 0 : atBossRoom(run);
        run.boss = fighting ? { ...newBoss(QUESTIONS[run.current].wing, BOSS_HP), hp: BOSS_HP - hits, met: true } : null;
        delete run.bossHits;
      }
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

  const finalOpen = (state, wingId) => WINGS.find((w) => w.id === wingId).floors.every((f) => state.clears[f.id]);

  function buy(state, item) {
    const s = SHOP[item];
    if (state.gold < s.price || state.items[item] >= MAX_ITEMS) return false;
    state.gold -= s.price;
    state.items[item]++;
    return true;
  }

  function wear(state, kind, id) {
    if (!state.owned[kind].includes(id)) return false;
    state.look[kind] = id;
    return true;
  }
  // A new look is put on straight away.
  function buyLook(state, kind, id) {
    const { price } = LOOKS[kind][id];
    if (state.gold < price || state.owned[kind].includes(id)) return false;
    state.gold -= price;
    state.owned[kind].push(id);
    return wear(state, kind, id);
  }

  // ---- Runs: 'floor', 'endless', 'final' or 'practice' ----
  function begin(state, fields, rng) {
    state.run = Object.assign({
      hearts: maxHearts(state.xp), hits: 0, misses: 0, streak: 0, shield: false, burnt: null,
      used: [], current: null, gold: 0, xp: 0, startLevel: level(state.xp), over: null, trouble: {}, sinceReview: 2, boss: null,
    }, fields);
    nextQuestion(state, rng);
    return state.run;
  }
  const startRun = (state, floorId, rng) => begin(state, { mode: 'floor', floor: floorId }, rng);
  function startEndless(state, wings, rng) {
    state.wings = wings;
    return begin(state, { mode: 'endless', wings, depth: 0, oldBest: state.best }, rng);
  }
  const startFinal = (state, wingId, rng) =>
    begin(state, { mode: 'final', wing: wingId, boss: newBoss(wingId, FINAL_HP) }, rng);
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
    if (run.mode === 'floor') return floorById(run.floor).questions;
    const wings = run.boss ? [run.boss.wing] : run.wings;
    return FLOORS.filter((f) => wings.includes(f.wing)).flatMap((f) => f.questions);
  }

  // ---- Bosses ----
  // chain counts right answers in a row against this boss. met: its intro has been shown.
  const newBoss = (wingId, hp) =>
    ({ wing: wingId, hp, max: hp, armour: BOSSES[wingId].move === 'armour', chain: 0, met: false });
  const atBossRoom = (run) => run.mode === 'endless' && (run.depth + 1) % ROOMS_PER_BOSS === 0;
  function enterBoss(run, rng) {
    if (run.boss) return;
    if (run.mode === 'floor' && run.hits >= MONSTERS) run.boss = newBoss(floorById(run.floor).wing, BOSS_HP);
    if (atBossRoom(run)) run.boss = newBoss(run.wings[Math.floor(rng() * run.wings.length)], BOSS_HP);
  }
  const moveOf = (run) => (run.boss ? BOSSES[run.boss.wing].move : null);
  // Combined questions this room can ask: always for a boss, sometimes in deep endless rooms.
  function comboPool(run, rng) {
    const unused = (list) => list.filter((q) => !run.used.includes(q.id));
    const ofWing = (id) => {
      const w = WINGS.find((x) => x.id === id);
      return [...w.combos, ...w.floors.flatMap((f) => f.combos)];
    };
    if (run.boss) {
      if (run.mode === 'floor') return unused(floorById(run.floor).combos);
      if (run.mode === 'endless') return unused(ofWing(run.boss.wing));
      const wide = unused(WINGS.find((w) => w.id === run.wing).combos);
      return wide.length ? wide : unused(ofWing(run.wing));
    }
    if (run.mode !== 'endless' || run.depth < ROOMS_PER_BOSS) return [];
    const chance = Math.min(0.4, 0.1 * Math.floor(run.depth / ROOMS_PER_BOSS));
    return rng() < chance ? unused(run.wings.flatMap(ofWing)) : [];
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
    const last = ask(run.current);
    const age = (q) => (state.seen[q.id] ? state.seen[q.id].last : 0);
    const use = (q) => {
      run.current = q.id;
      run.burnt = null;
      run.used = [...run.used, q.id].slice(-Object.keys(QUESTIONS).length);
      return q;
    };
    // Practice mixes in generated versions: about half the round, and at least 2 when a topic has generators.
    const gens = run.mode === 'practice' ? TOPICS[run.key].gens : [];
    if (gens.length) {
      const made = run.used.filter((id) => id.startsWith('gen/')).length;
      const left = PRACTICE - (run.hits + run.misses);
      if (made < 3 && (rng() < 0.5 || left <= 2 - made)) {
        const g = pick(prefer(gens, (x) => !last || last.src !== 'gen/' + x.id));
        return use(make(g.id, Math.floor(rng() * 1e9)));
      }
    }
    enterBoss(run, rng);
    const combos = comboPool(run, rng);
    if (combos.length) {
      const list = prefer(combos, (q) => !last || !q.keys.some((k) => last.keys.includes(k)));
      const oldest = Math.min(...list.map(age));
      run.sinceReview++;
      return use(pick(list.filter((q) => age(q) === oldest)));
    }
    const all = poolOf(run);
    const now = state.tick + 1;
    // Held back: anything met in the last few questions, in this run or an earlier one.
    const held = new Set(run.used.slice(-HOLD));
    const rested = prefer(prefer(all, (q) => q.id !== run.current),
      (q) => !held.has(q.id) && (!state.seen[q.id] || now - state.seen[q.id].last > HOLD));
    // Apart from reviews, nothing repeats until half the pool has been used.
    const recent = new Set(run.used.filter((id) => QUESTIONS[id] && !QUESTIONS[id].combo).slice(-Math.max(HOLD, Math.ceil(all.length / 2))));
    let pool = prefer(rested, (q) => !recent.has(q.id));

    const rec = (key) => state.topics[key] || { heat: 0, due: 0, last: 0 };
    const topicsIn = (list) => prefer([...new Set(list.map((q) => q.key))], (key) => !last || !last.keys.includes(key));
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
    const oldest = Math.min(...list.map(age));
    return use(pick(list.filter((q) => age(q) === oldest)));
  }

  const inBoss = (run) => !!run.boss;

  // Files a result under its question and topic. result: C clean, H helped, W wrong.
  function record(state, q, result, rng) {
    const now = ++state.tick;
    // Generated versions are filed under their generator, so the save does not grow with every seed.
    const seenId = q.src || q.id;
    state.seen[seenId] = { last: now, missed: result === 'W' };
    if (result === 'H') state.seen[seenId].helped = true;
    // A miss on a combined question counts for each topic, but less, since only one may be the problem.
    const rise = (result === 'W' ? 3 : 2) - (q.combo ? 1 : 0);
    for (const key of q.keys) {
      const t = topicRecord(state, key);
      t.log = (t.log + result).slice(-LOG);
      t.last = now;
      t.heat = result === 'C' ? Math.max(0, t.heat - 1) : Math.min(6, t.heat + rise);
      t.due = now + HEAT_WAIT + Math.floor((rng || Math.random)() * 4);
      if (result !== 'C') state.run.trouble[key] = (state.run.trouble[key] || 0) + 1;
    }
  }

  // Applies an answer and returns what happened. The caller then calls nextQuestion unless run.over.
  function answer(state, given, rng) {
    const run = state.run;
    const q = ask(run.current);
    const right = grade(q, given);
    const helped = right && !!run.burnt;
    const res = { right, helped, crit: false, gold: 0, xp: 0, blocked: false, healed: false, bossDown: false, over: null,
      damage: 0, armourBroken: false, stolen: 0, regrown: false, hurt: 0 };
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
      res.xp = q.combo ? 15 : 10;
      if (run.boss) hitBoss(state, res);
      else if (run.mode === 'endless') clearRoom(state);
    } else {
      miss(state, res);
    }
    state.gold += res.gold;
    state.xp += res.xp;
    run.gold += res.gold;
    run.xp += res.xp;
    return res;
  }
  function hitBoss(state, res) {
    const run = state.run;
    const b = run.boss;
    b.chain++;
    if (b.armour) {
      b.armour = false;
      res.armourBroken = true;
      return;
    }
    res.damage = Math.min(b.hp, moveOf(run) === 'momentum' && b.chain % 2 === 0 ? 2 : 1);
    b.hp -= res.damage;
    if (b.hp > 0) return;
    res.bossDown = true;
    if (run.mode === 'floor') return clearFloor(state, res);
    if (run.mode === 'final') return clearFinal(state, res);
    run.boss = null;
    res.gold += 30;
    if (run.hearts < maxHearts(state.xp)) {
      run.hearts++;
      res.healed = true;
    }
    clearRoom(state);
  }
  function miss(state, res) {
    const run = state.run;
    const b = run.boss;
    const move = moveOf(run);
    if (b) b.chain = 0;
    const shield = run.shield;
    run.shield = false;
    if (shield && move !== 'momentum') {
      res.blocked = true;
      return;
    }
    res.hurt = move === 'overheat' && b.hp < b.max / 2 ? 2 : 1;
    run.hearts = Math.max(0, run.hearts - res.hurt);
    if (move === 'steal') {
      res.stolen = Math.min(15, state.gold);
      state.gold -= res.stolen;
    }
    if (move === 'regrow' && b.hp < b.max) {
      b.hp++;
      res.regrown = true;
    }
    if (!run.hearts) res.over = run.over = 'lost';
  }
  function clearRoom(state) {
    state.run.depth++;
    state.best = Math.max(state.best, state.run.depth);
  }
  function clearFinal(state, res) {
    const run = state.run;
    const first = !state.crowns[run.wing];
    res.gold += first ? 100 : 20;
    res.xp += first ? 100 : 20;
    state.crowns[run.wing] = (state.crowns[run.wing] || 0) + 1;
    res.over = run.over = 'won';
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
    if (!state.items.shield || state.run.shield || moveOf(state.run) === 'momentum') return false;
    state.items.shield--;
    return (state.run.shield = true);
  }
  // Returns the two wrong options to remove, or null if the scroll does not apply.
  function useScroll(state, rng) {
    const run = state.run;
    const q = ask(run.current);
    if (!state.items.scroll || run.burnt || moveOf(run) === 'scramble' || !['mc', 'out'].includes(q.type)) return null;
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

  Object.assign(root, { wing, floor, topic, at, combo, gen, mc, tf, out, bug, order, match });
  root.Game = {
    WINGS, FLOORS, QUESTIONS, TOPICS, GENS, ask, make, MONSTERS, BOSS_HP, FINAL_HP, BOSSES, ROOMS_PER_BOSS, PRACTICE, SHOP, MAX_ITEMS, LOOKS,
    grade, newState, restore, xpFor, level, maxHearts, floorById, unlocked, finalOpen, moveOf, buy, buyLook, wear,
    startRun, startEndless, startFinal, startPractice, endRun, nextQuestion, inBoss, answer, struggled, campReport,
    usePotion, useShield, useScroll, shuffle,
  };
  if (typeof module !== 'undefined') module.exports = root.Game;
})(globalThis);
