(function () {
  const KEY = 'study-dungeon-v1';
  const { sprite, player } = Sprites;
  const app = document.getElementById('app');

  let state = load();
  function load() {
    try {
      return Game.restore(JSON.parse(localStorage.getItem(KEY)));
    } catch { return Game.newState(); }
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* storage blocked: play on without saving */ }
  }

  // ---- DOM helpers. Text only ever goes in as text nodes. ----
  function el(tag, props, ...kids) {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(props || {})) {
      if (k === 'class') n.className = v;
      else if (k === 'on') n.addEventListener('click', v);
      else if (k in n) n[k] = v;
      else n.setAttribute(k, v);
    }
    n.append(...kids.filter((x) => x != null && x !== false));
    return n;
  }
  // `backticks` become <code>.
  const rich = (s) => s.split('`').map((part, i) => (i % 2 ? el('code', null, part) : part));
  function show(...kids) {
    app.replaceChildren(...kids.filter(Boolean));
    window.scrollTo(0, 0);
    const h = app.querySelector('h1, h2');
    if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); }
  }
  const purse = () => el('span', { class: 'purse', role: 'img', 'aria-label': state.gold + ' gold' }, sprite('coin', 2), String(state.gold));
  const back = (label, fn) => el('button', { class: 'small', on: fn }, '‹ ' + label);
  function stars(n) {
    return el('span', { class: 'stars', role: 'img', 'aria-label': n + ' of 3 stars' },
      ...[1, 2, 3].map((i) => sprite(i <= n ? 'star' : 'starEmpty', 2)));
  }

  // ---- Map ----
  function home() {
    const lvl = Game.level(state.xp);
    const from = Game.xpFor(lvl);
    const to = Game.xpFor(lvl + 1);
    const run = state.run;
    show(
      el('div', { class: 'row between' }, el('h1', null, 'Study Dungeon'), purse()),
      el('div', { class: 'panel' },
        el('div', { class: 'row' }, player(state.look, 5),
          el('div', { class: 'grow' },
            el('div', { class: 'label' }, 'Level ' + lvl),
            el('div', { class: 'dim' }, `${to - state.xp} XP to level ${lvl + 1} · ${Game.maxHearts(state.xp)} hearts`),
            el('div', { class: 'bar' }, bar((state.xp - from) / (to - from))))),
        el('button', { on: () => shop(home) }, 'Visit the shop')),
      run && el('button', { class: 'primary', on: () => fight() }, 'Resume: ' + runName(run)),
      el('ul', { class: 'list' },
        door('portal', 'Endless dungeon', state.best ? `Your record is ${rooms(state.best)}` : 'One life. How deep can you go?', endless),
        door('campfire', 'Camp', 'See what to revisit, and practise it', camp)),
      el('ul', { class: 'list' }, ...Game.WINGS.map((w) => {
        const done = w.floors.filter((f) => state.clears[f.id]).length;
        return el('li', null, el('button', { class: 'door', on: () => wingMap(w) },
          el('span', { class: 'icon' }, sprite(w.id, 4, { crown: !!state.crowns[w.id] })),
          el('span', { class: 'grow' }, el('h2', null, w.name), el('p', { class: 'dim' }, w.blurb)),
          el('span', { class: 'label', 'aria-label': `${done} of ${w.floors.length} floors cleared${state.crowns[w.id] ? ', final boss beaten' : ''}` }, `${done}/${w.floors.length}`)));
      })));
  }
  const rooms = (n) => `${n} room${n === 1 ? '' : 's'}`;
  const runName = (run) => run.mode === 'endless' ? `Endless, room ${run.depth + 1}`
    : run.mode === 'final' ? Game.BOSSES[run.wing].name : Game.floorById(run.floor).name;
  const door = (icon, title, note, on) => el('li', null, el('button', { class: 'door', on },
    el('span', { class: 'icon' }, sprite(icon, 4)),
    el('span', { class: 'grow' }, el('h2', null, title), el('p', { class: 'dim' }, note))));
  function bar(p) {
    const i = el('i');
    i.style.width = Math.round(p * 100) + '%';
    return i;
  }

  function wingMap(w) {
    show(
      el('div', { class: 'row between' }, back('Map', home), purse()),
      el('h1', null, w.name),
      el('ol', { class: 'list' }, ...w.floors.map((f, i) => {
        const open = Game.unlocked(state, f);
        const missed = Game.struggled(state, [...f.questions, ...f.combos]).length;
        const note = open
          ? `${f.topics.length} topics` + (missed ? ` · ${missed} to review` : '')
          : 'Clear ' + (f.needs.length ? f.needs.map((id) => Game.floorById(id).name).join(' and ') : w.floors[i - 1].name) + ' first';
        return el('li', null, el('button', { class: 'door', disabled: !open, on: () => enter(f) },
          el('span', { class: 'icon' }, open ? sprite(w.id + 'Boss', 2) : sprite('lock', 4)),
          el('span', { class: 'grow' }, el('h3', null, `${i + 1}. ${f.name}`), el('p', { class: 'dim' }, note)),
          open && stars(state.clears[f.id] || 0)));
      })),
      finalDoor(w));
  }
  function finalDoor(w) {
    const open = Game.finalOpen(state, w.id);
    const wins = state.crowns[w.id];
    return el('button', { class: 'door final', disabled: !open, on: () => finalPage(w) },
      el('span', { class: 'icon' }, open ? sprite(w.id + 'Boss', 2) : sprite('lock', 4)),
      el('span', { class: 'grow' }, el('h2', null, Game.BOSSES[w.id].name),
        el('p', { class: 'dim' }, !open ? 'Final boss. Clear every floor here to open this door.'
          : wins ? `Final boss. Beaten ${wins === 1 ? 'once' : wins + ' times'}.` : 'Final boss. It mixes every floor of this wing.')));
  }
  function finalPage(w) {
    const run = state.run;
    const mine = run && run.mode === 'final' && run.wing === w.id;
    show(
      el('div', { class: 'row between' }, back(w.name, () => wingMap(w)), purse()),
      bossCard(w.id, Game.FINAL_HP, true),
      el('p', null, `Combined questions from all of ${w.name}. You start with full hearts and may use items.`),
      el('p', { class: 'dim' }, state.crowns[w.id] ? 'Beating it again pays 20 gold and 20 XP on top.' : 'The first win pays 100 gold and 100 XP, and crowns this wing.'),
      run && !mine ? el('p', { class: 'dim' }, endsRun()) : null,
      el('div', { class: 'foot' },
        el('button', { class: 'primary', on: () => { Game.startFinal(state, w.id); state.run.boss.met = true; save(); fight(); } },
          mine ? 'Start the fight again' : 'Fight'),
        mine ? el('button', { on: () => fight() }, 'Resume where you left off') : null));
  }
  const bossCard = (wingId, hp, final) => el('div', { class: 'panel center arrive' },
    sprite(wingId + 'Boss', final ? 8 : 6),
    el('h1', null, Game.BOSSES[wingId].name),
    el('p', { class: 'label' }, `${hp} health`),
    el('p', null, Game.BOSSES[wingId].text));
  // Shown once, when a floor boss or an endless boss appears.
  function bossIntro(leave) {
    const run = state.run;
    show(
      el('div', { class: 'row between' }, back('Leave', leave), purse()),
      bossCard(run.boss.wing, run.boss.max, false),
      el('p', null, 'Boss questions are harder. Each one combines several topics.'),
      el('div', { class: 'foot' },
        el('button', { class: 'primary', on: () => { run.boss.met = true; save(); fight(); } }, 'Fight')));
  }

  function enter(f) {
    const w = Game.WINGS.find((x) => x.id === f.wing);
    const other = state.run && state.run.floor !== f.id; // an endless run has no floor
    show(
      el('div', { class: 'row between' }, back(w.name, () => wingMap(w)), purse()),
      el('h1', null, f.name),
      el('p', null, `${Game.MONSTERS} monsters, then ${Game.BOSSES[w.id].name}. Its questions combine several topics.`),
      el('div', { class: 'panel' }, el('h2', null, 'On this floor'),
        el('ul', { style: 'margin:0;padding-left:1.25rem' }, ...f.topics.map((t) => el('li', null, t.name)))),
      other && el('p', { class: 'dim' }, endsRun()),
      el('div', { class: 'foot' },
        el('button', { class: 'primary', on: () => { begin(f.id); } },
          state.run && !other ? 'Start this floor again' : 'Enter the floor'),
        state.run && !other ? el('button', { on: () => fight() }, 'Resume where you left off') : null));
  }
  const endsRun = () => `This ends your saved run (${runName(state.run)}). You keep its XP and gold.`;
  function begin(id) {
    Game.startRun(state, id);
    save();
    fight();
  }

  // ---- Endless ----
  function endless() {
    const ids = Game.WINGS.map((w) => w.id);
    const chosen = new Set((state.wings || ids).filter((id) => ids.includes(id)));
    const run = state.run;
    const mine = run && run.mode === 'endless';
    const count = el('p', { class: 'dim', 'aria-live': 'polite' });
    const start = el('button', {
      class: 'primary',
      on: () => { Game.startEndless(state, ids.filter((id) => chosen.has(id))); save(); fight(); },
    }, mine ? 'Start a new run' : 'Descend');
    function update() {
      const n = Game.FLOORS.filter((f) => chosen.has(f.wing)).reduce((sum, f) => sum + f.questions.length, 0);
      count.textContent = chosen.size ? `${n} questions in this dungeon` : 'Tick at least one wing to start.';
      start.disabled = !chosen.size;
    }
    update();
    show(
      el('div', { class: 'row between' }, back('Map', home), purse()),
      el('h1', null, 'Endless dungeon'),
      el('p', null, `One life. Every ${Game.ROOMS_PER_BOSS}th room holds a boss with harder questions, and beating it restores a heart.`),
      state.best ? el('p', { class: 'label' }, `Your record: ${rooms(state.best)}`) : null,
      el('fieldset', { class: 'panel' }, el('legend', { class: 'label' }, 'Wings to include'),
        ...Game.WINGS.map((w) => {
          const box = el('input', { type: 'checkbox', checked: chosen.has(w.id) });
          box.addEventListener('change', () => { if (box.checked) chosen.add(w.id); else chosen.delete(w.id); update(); });
          return el('label', { class: 'tick' }, box, sprite(w.id, 2), el('span', { class: 'grow' }, w.name));
        }), count),
      el('p', { class: 'dim' }, 'Floors you have not unlocked yet are included too.'),
      run ? el('p', { class: 'dim' }, endsRun()) : null,
      el('div', { class: 'foot' }, start,
        mine ? el('button', { on: () => fight() }, `Resume at room ${run.depth + 1}`) : null));
  }

  // ---- Camp ----
  const tally = (x) => `${x.bad} of ${x.answers} recent answer${x.answers === 1 ? '' : 's'} ${x.bad === 1 ? 'was' : 'were'} wrong or needed help`;
  const wingOf = (floorId) => Game.floorById(floorId).wing;
  // One row per unit or topic, with a bar for the share of recent answers that went badly.
  function weakRow(x, note, on) {
    return el('li', null, el('button', { class: 'door', on },
      el('span', { class: 'icon' }, sprite(wingOf(x.floor), 3)),
      el('span', { class: 'grow' }, el('h3', null, x.name), note && el('p', { class: 'dim' }, note),
        el('p', { class: 'dim' }, tally(x)),
        el('span', { class: 'bar weak', 'aria-hidden': 'true' }, bar(x.bad / x.answers)))));
  }
  function camp() {
    const { topics, units, untried } = Game.campReport(state);
    const floorName = (x) => Game.floorById(x.floor).name;
    show(
      el('div', { class: 'row between' }, back('Map', home), purse()),
      el('div', { class: 'row' }, sprite('campfire', 5), el('h1', null, 'Camp')),
      topics.length
        ? el('p', null, 'These need another visit, weakest first. Wrong answers count, and so do right ones that needed a scroll.')
        : el('p', null, state.tick
          ? 'Nothing to revisit. Your recent answers were all right without help.'
          : 'Nothing to show yet. Play a floor or an endless run, and your weak spots will be listed here.'),
      topics.length ? el('h2', null, 'Topics to revisit') : null,
      topics.length ? el('ol', { class: 'list' }, ...topics.slice(0, 10).map((t) => weakRow(t, floorName(t), () => topicPage(t.key, camp)))) : null,
      units.length ? el('h2', null, 'Units to revisit') : null,
      units.length ? el('ol', { class: 'list' }, ...units.map((u) => weakRow(u, null, () => unitPage(u.floor)))) : null,
      el('p', { class: 'dim' }, untried ? `${untried} of ${Object.keys(Game.TOPICS).length} topics not tried yet.` : 'You have tried every topic.'));
  }
  function unitPage(floorId) {
    const f = Game.floorById(floorId);
    const weak = Game.campReport(state).topics.filter((t) => t.floor === floorId);
    const others = f.topics.filter((t) => !weak.some((x) => x.name === t.name));
    const here = () => unitPage(floorId);
    show(
      el('div', { class: 'row between' }, back('Camp', camp), purse()),
      el('h1', null, f.name),
      weak.length ? el('ol', { class: 'list' }, ...weak.map((t) => weakRow(t, null, () => topicPage(t.key, here)))) : null,
      others.length ? el('h2', null, 'Other topics in this unit') : null,
      others.length ? el('ul', { class: 'list' }, ...others.map((t) => {
        const key = floorId + '/' + t.name;
        return el('li', null, el('button', { class: 'door', on: () => topicPage(key, here) },
          el('span', { class: 'grow' }, el('h3', null, t.name),
            el('p', { class: 'dim' }, state.topics[key]?.log ? 'Recent answers all right' : 'Not tried yet'))));
      })) : null);
  }
  function topicPage(key, leave) {
    const t = Game.TOPICS[key];
    const list = Game.struggled(state, [...t.questions, ...t.combos]);
    show(
      el('div', { class: 'row between' }, back('Back', leave), purse()),
      el('p', { class: 'dim' }, Game.floorById(t.floor).name),
      el('h1', null, t.name),
      el('h2', null, list.length ? 'Questions you struggled with' : 'No open questions'),
      list.length ? null : el('p', null, 'Your latest answer to each question you have met here was right without help.'),
      ...list.map((q) => el('div', { class: 'panel' },
        el('p', { class: 'dim' }, (state.seen[q.id].missed ? 'You missed this' : 'You needed a scroll') + (q.combo ? ' · ' + joins(q) : '')),
        el('h3', { class: 'q', style: 'font-family:var(--body)' }, ...rich(q.q)),
        q.code ? el('pre', { tabIndex: 0 }, q.code) : null,
        solution(q),
        el('p', null, ...rich(q.why)))),
      el('div', { class: 'foot' },
        el('button', { class: 'primary', on: () => { Game.startPractice(state, key); save(); practiceFrom = leave; fight(); } },
          `Practise ${Game.PRACTICE} questions`),
        el('p', { class: 'dim center' }, 'No hearts at risk')));
  }
  const joins = (q) => 'Combines ' + q.keys.map((k) => Game.TOPICS[k].name).join(' + ');
  let practiceFrom = camp;
  const answerBox = (...kids) => el('div', { class: 'opt shown right' }, ...kids);
  function solution(q) {
    if (q.type === 'order') return el('ol', { class: 'opt shown right steps' }, ...q.steps.map((s) => el('li', null, ...rich(s))));
    if (q.type === 'match') return answerBox(...q.pairs.map(([a, b]) => el('div', null, el('b', null, ...rich(a)), ': ', ...rich(b))));
    if (q.type === 'bug') return answerBox(`Line ${q.line}: `, el('code', null, q.code.split('\n')[q.line - 1].trim()));
    return answerBox(...rich(q.right));
  }

  function shop(leave) {
    show(
      el('div', { class: 'row between' }, back('Back', leave), purse()),
      el('h1', null, 'Shop'),
      tabs('Items', leave),
      el('ul', { class: 'list' }, ...Object.entries(Game.SHOP).map(([id, s]) => {
        const full = state.items[id] >= Game.MAX_ITEMS;
        return el('li', { class: 'panel' },
          el('div', { class: 'row' }, sprite(id, 5),
            el('div', { class: 'grow' }, el('h2', null, s.name), el('p', { class: 'dim' }, `${s.text} You have ${state.items[id]}.`))),
          el('button', {
            class: 'primary', disabled: full || state.gold < s.price,
            on: () => { if (Game.buy(state, id)) { save(); shop(leave); } },
          }, full ? 'Bag is full' : state.gold < s.price ? `Costs ${s.price} gold, you need ${s.price - state.gold} more` : `Buy for ${s.price} gold`));
      })));
  }

  function tabs(now, leave) {
    const to = { Items: () => shop(leave), Skins: () => looks('skin', leave), Weapons: () => looks('weapon', leave) };
    return el('nav', { class: 'tabs', 'aria-label': 'Shop' }, ...Object.entries(to).map(([name, on]) =>
      el('button', { 'aria-current': name === now ? 'page' : 'false', on }, name)));
  }

  // Tap a look to see it move, then buy it or put it on.
  function looks(kind, leave) {
    const all = Game.LOOKS[kind];
    let picked = state.look[kind];
    const stage = el('div', { class: 'stage', 'aria-hidden': 'true' });
    const gold = el('span');
    const go = el('button', { class: 'primary', on: () => {
      if (Game.wear(state, kind, picked) || Game.buyLook(state, kind, picked)) { save(); refresh(); }
    } });
    const rows = Object.entries(all).map(([id, l]) => {
      const tag = el('span', { class: 'label' });
      const row = el('button', { class: 'door', on: () => { picked = id; refresh(); preview(); } },
        el('span', { class: 'icon' }, sprite(`${kind}-${id}`, kind === 'skin' ? 3 : 4)),
        el('span', { class: 'grow' }, el('h2', null, l.name), el('p', { class: 'dim' }, l.text)), tag);
      return { id, row, tag, price: l.price };
    });
    function refresh() {
      gold.replaceChildren(purse());
      for (const r of rows) {
        r.row.setAttribute('aria-pressed', r.id === picked);
        r.tag.textContent = state.look[kind] === r.id ? 'On' : state.owned[kind].includes(r.id) ? 'Owned' : r.price;
      }
      const { name, price } = all[picked];
      const owned = state.owned[kind].includes(picked);
      go.disabled = state.look[kind] === picked || (!owned && state.gold < price);
      go.textContent = state.look[kind] === picked ? `${name} equipped` : owned ? `Equip ${name}`
        : state.gold < price ? `Costs ${price} gold, you need ${price - state.gold} more` : `Buy for ${price} gold`;
    }
    function preview() {
      const look = { ...state.look, [kind]: picked };
      const hero = player(look, 6);
      const foe = sprite('cs1', 5);
      foe.classList.add('foe');
      stage.className = 'stage';
      stage.replaceChildren(hero, foe);
      if (kind === 'weapon') strike(stage, hero, foe, picked, false, false);
    }
    refresh();
    show(
      el('div', { class: 'row between' }, back('Back', leave), gold),
      el('h1', null, 'Shop'),
      tabs(kind === 'skin' ? 'Skins' : 'Weapons', leave),
      stage,
      el('p', { class: 'dim' }, 'Tap one to see it move. Looks do not change how hard you hit.'),
      el('ul', { class: 'list' }, ...rows.map((r) => el('li', null, r.row))),
      el('div', { class: 'foot' }, go));
    preview();
  }

  // ---- Attack animations: the moves are in style.css, the timing in sprites.js ----
  const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Plays one attack on a stage that is on the page. Returns how long it takes, in milliseconds.
  function strike(stage, hero, foe, weapon, crit, down) {
    const { hit, length, shot } = Sprites.WEAPONS[weapon];
    const from = hero.offsetLeft + hero.offsetWidth;
    const target = foe.offsetLeft + foe.offsetWidth / 2;
    stage.style.setProperty('--wait', hit + 'ms');
    stage.style.setProperty('--big', crit ? 1.6 : 1);
    stage.style.setProperty('--fly', target - from - 12 + 'px');
    if (shot) {
      const s = sprite('shot-' + weapon, weapon === 'hammer' ? 9 : 4);
      s.classList.add('shot');
      s.style.left = (weapon === 'hammer' ? target - 22 : from) + 'px';
      stage.append(s);
    }
    stage.classList.add('with-' + weapon);
    hero.classList.add('attack');
    foe.classList.add(down ? 'dead' : 'hit');
    return length;
  }

  // ---- Fight ----
  function fight() {
    const run = state.run;
    const q = Game.QUESTIONS[run.current];
    const wing = wingOf(q.floor);
    const boss = run.boss; // stays readable after it falls, when the run has moved on
    const move = Game.moveOf(run);
    const practice = run.mode === 'practice';
    const deep = run.mode === 'endless';
    // Progress pips count the steps before the boss. A boss shows its health in their place.
    const total = practice ? Game.PRACTICE : deep ? Game.ROOMS_PER_BOSS - 1 : Game.MONSTERS;
    const room = deep ? run.depth : 0;
    const done = () => practice ? run.hits + run.misses : deep ? run.depth - room + room % Game.ROOMS_PER_BOSS : run.hits;
    const title = practice ? `Practice ${done() + 1} of ${total}`
      : deep ? `Room ${run.depth + 1}`
      : boss ? (run.mode === 'final' ? 'Final boss' : 'Boss') : `Monster ${run.hits + 1} of ${Game.MONSTERS}`;
    const leave = () => {
      if (practice) { const key = run.key; Game.endRun(state); save(); topicPage(key, practiceFrom); }
      else if (deep) home();
      else wingMap(Game.WINGS.find((w) => w.id === wing));
    };
    if (boss && !boss.met) return bossIntro(leave);

    const hearts = el('span', { class: 'row', style: 'gap:3px' });
    const hero = player(state.look, 6);
    const foe = boss ? sprite(boss.wing + 'Boss', run.mode === 'final' ? 5 : 4) : sprite(wing, 5);
    foe.classList.add('foe');
    const torch = sprite('torch', 3);
    torch.classList.add('torch');
    const stage = el('div', { class: 'stage' }, torch, hero, foe);
    const pips = el('div', { class: boss ? 'pips health' : 'pips', role: 'img' });
    const body = el('div', { class: 'opts' });
    const verdict = el('div', { 'aria-live': 'polite' });
    const satchel = el('div', { class: 'satchel' });
    const go = el('button', { class: 'primary', disabled: true }, 'Attack');
    const ask = VIEWS[q.type](q, body, (ready) => { go.disabled = !ready; });
    let answered = false;

    function refresh() {
      const max = Math.max(Game.maxHearts(state.xp), run.hearts);
      if (!practice) {
        hearts.replaceChildren(...Array.from({ length: max }, (_, i) => sprite(i < run.hearts ? 'heart' : 'heartEmpty', 3)));
        hearts.setAttribute('role', 'img');
        hearts.setAttribute('aria-label', `${run.hearts} of ${max} hearts`);
      }
      const now = boss ? boss.hp : done();
      const of = boss ? boss.max : total;
      pips.setAttribute('aria-label', practice ? `${now} of ${of} answered`
        : boss ? `${now} of ${of} boss health left${boss.armour ? ', armour up' : ''}` : `${now} of ${of} hits landed`);
      pips.classList.toggle('armoured', !!boss && boss.armour);
      pips.replaceChildren(...Array.from({ length: of }, (_, i) => el('i', { class: i < now ? 'on' : '' })));
      if (practice) return;
      const items = [
        ['potion', () => Game.usePotion(state), run.hearts >= Game.maxHearts(state.xp)],
        ['scroll', () => { const gone = Game.useScroll(state); if (gone) ask.burn(gone); return gone; }, !ask.burn || ask.burnt || move === 'scramble'],
        ['shield', () => Game.useShield(state), run.shield || move === 'momentum'],
      ];
      satchel.replaceChildren(...items.map(([id, use, off]) => {
        const armed = id === 'shield' && run.shield;
        return el('button', {
          class: armed ? 'armed' : '', disabled: answered || off || !state.items[id],
          'aria-label': armed ? 'Shield raised' : `Use ${Game.SHOP[id].name}, ${state.items[id]} left`,
          on: () => { if (use()) { save(); refresh(); } },
        }, sprite(id, 3), armed ? 'Up' : '×' + state.items[id]);
      }));
    }

    go.addEventListener('click', () => {
      if (answered) return run.over ? result() : fight();
      answered = true;
      const res = Game.answer(state, ask.value());
      if (!run.over) Game.nextQuestion(state);
      save();
      ask.reveal();
      refresh();
      const pop = el('span', { class: 'pop' + (res.right ? '' : ' hurt') },
        practice ? (res.right ? `+${res.xp} XP` : 'Missed')
          : res.right ? (res.crit ? 'Critical! ' : '') + `+${res.gold} gold` : res.blocked ? 'Blocked' : `−${res.hurt} heart${res.hurt > 1 ? 's' : ''}`);
      stage.append(pop);
      let wait = 0;
      if (res.right) {
        wait = strike(stage, hero, foe, state.look.weapon, res.crit, !boss || res.over || res.bossDown);
      } else {
        foe.classList.add('attack');
        hero.classList.add('hit');
      }
      const extra = [
        res.armourBroken && 'Its armour breaks. Now you can hurt it.',
        res.damage > 1 && 'Two in a row: 2 damage.',
        res.healed && 'You get one heart back.',
        res.regrown && 'The boss heals 1.',
        res.stolen && `The boss steals ${res.stolen} gold.`,
        res.hurt > 1 && 'It is overheating, so that cost 2 hearts.',
      ].filter(Boolean).join(' ');
      const head = el('h2', { tabIndex: -1 }, res.right ? (res.bossDown ? 'Boss defeated' : res.crit ? 'Critical hit' : 'Hit')
        : res.blocked ? 'Missed, but your shield held' : 'Missed');
      verdict.replaceChildren(el('div', { class: 'verdict ' + (res.right ? 'good' : 'bad') }, head,
        extra ? el('p', { class: 'label' }, extra) : null, el('p', null, ...rich(q.why)),
        q.combo ? el('p', { class: 'dim' }, joins(q)) : null));
      satchel.remove();
      go.textContent = res.over === 'won' ? 'Claim your reward' : res.over ? 'Continue' : 'Next';
      head.focus({ preventScroll: true });
      // The attack plays out before the page moves down to the explanation.
      const shown = verdict.firstChild;
      setTimeout(() => shown.scrollIntoView({ block: 'nearest', behavior: calm() ? 'auto' : 'smooth' }), calm() ? 0 : wait);
    });

    refresh();
    if (run.burnt && ask.burn) { ask.burn(run.burnt); refresh(); } // a scroll used before leaving still counts
    show(
      el('div', { class: 'row between' }, back('Leave', leave), hearts, purse()),
      boss ? el('div', { class: 'boss' }, el('div', { class: 'label' }, Game.BOSSES[boss.wing].name), pips,
        el('p', { class: 'dim' }, Game.BOSSES[boss.wing].text)) : pips,
      stage,
      el('div', null,
        el('p', { class: 'dim' }, title + (q.combo ? ' · Combined' : '') + ' · ' + HINT[q.type]),
        el('h2', { class: 'q', style: 'font-family:var(--body)' }, ...rich(q.q))),
      q.code && q.type === 'out' ? el('pre', { tabIndex: 0 }, q.code) : null,
      body, verdict,
      el('div', { class: 'foot' }, satchel, go));
  }

  const HINT = {
    mc: 'Pick one', tf: 'True or false', out: 'Read the code', bug: 'Tap the faulty line',
    order: 'Tap the steps in order', match: 'Tap one on the left, then its partner',
  };

  // Each view fills `body`, calls ready(bool), and returns { value, reveal, burn? }.
  function choice(q, body, ready) {
    let picked = null;
    const opts = q.type === 'tf' ? q.options : Game.shuffle(q.options);
    const btns = opts.map((o) => el('button', {
      class: 'opt', 'aria-pressed': 'false',
      on: () => {
        picked = o;
        btns.forEach((b, i) => { b.classList.toggle('sel', opts[i] === o); b.setAttribute('aria-pressed', opts[i] === o); });
        ready(true);
      },
    }, ...rich(o)));
    body.append(...btns);
    const view = {
      value: () => picked,
      reveal: () => btns.forEach((b, i) => {
        b.disabled = true;
        b.classList.remove('sel');
        if (opts[i] === q.right) mark(b, true);
        else if (opts[i] === picked) mark(b, false);
      }),
    };
    if (q.type !== 'tf') view.burn = (gone) => {
      view.burnt = true;
      btns.forEach((b, i) => { if (gone.includes(opts[i])) { b.disabled = true; b.classList.remove('sel'); b.classList.add('burnt'); } });
      if (gone.includes(picked)) { picked = null; ready(false); }
    };
    return view;
  }
  // Right and wrong are shown with a symbol too, not only colour.
  function mark(b, ok) {
    b.classList.add(ok ? 'right' : 'wrong');
    b.prepend(el('span', { class: 'mark', 'aria-label': ok ? 'Correct: ' : 'Wrong: ', role: 'img' }, ok ? '✓ ' : '✗ '));
  }

  const VIEWS = {
    mc: choice, tf: choice, out: choice,

    bug(q, body, ready) {
      let picked = null;
      const btns = q.code.split('\n').map((line, i) => el('button', {
        class: 'codeline', 'aria-pressed': 'false', disabled: !line.trim(),
        on: () => {
          picked = i + 1;
          btns.forEach((b, j) => { b.classList.toggle('sel', j === i); b.classList.toggle('opt', j === i); b.setAttribute('aria-pressed', j === i); });
          ready(true);
        },
      }, el('span', { class: 'n' }, String(i + 1)), el('span', { class: 'grow' }, line)));
      body.classList.add('codelines');
      body.append(...btns);
      return {
        value: () => picked,
        reveal: () => btns.forEach((b, i) => {
          b.disabled = true;
          b.classList.add('opt');
          b.classList.remove('sel');
          if (i + 1 === q.line) mark(b, true);
          else if (i + 1 === picked) mark(b, false);
        }),
      };
    },

    order(q, body, ready) {
      const items = Game.shuffle(q.steps);
      const chosen = [];
      const btns = items.map((s) => el('button', {
        class: 'opt row', 'aria-pressed': 'false',
        on: () => {
          const at = chosen.indexOf(s);
          if (at >= 0) chosen.splice(at, 1); else chosen.push(s);
          draw();
          ready(chosen.length === items.length);
        },
      }));
      function draw() {
        btns.forEach((b, i) => {
          const n = chosen.indexOf(items[i]) + 1;
          b.replaceChildren(el('span', { class: 'mark' }, n ? String(n) : '·'), el('span', { class: 'grow' }, ...rich(items[i])));
          b.classList.toggle('sel', !!n);
          b.setAttribute('aria-pressed', !!n);
        });
      }
      draw();
      body.append(...btns);
      return {
        value: () => chosen,
        reveal: () => body.replaceChildren(...q.steps.map((s, i) => {
          const yours = chosen.indexOf(s) + 1;
          const ok = yours === i + 1;
          return el('div', { class: 'opt shown row ' + (ok ? 'right' : 'wrong') },
            el('span', { class: 'mark' }, `${i + 1} ${ok ? '✓' : '✗'}`),
            el('span', { class: 'grow' }, ...rich(s), ok ? null : el('span', { class: 'dim' }, ` (you put ${yours})`)));
        })),
      };
    },

    match(q, body, ready) {
      const left = Game.shuffle(q.pairs.map((p) => p[0]));
      const right = Game.shuffle(q.pairs.map((p) => p[1]));
      const link = new Map();
      let held = null;
      const L = left.map((t) => el('button', { class: 'opt', on: () => { held = held === t ? null : t; draw(); } }));
      const R = right.map((t) => el('button', {
        class: 'opt',
        on: () => {
          if (held == null) {
            for (const [k, v] of link) if (v === t) link.delete(k);
          } else {
            for (const [k, v] of link) if (v === t) link.delete(k);
            link.set(held, t);
            held = left.find((x) => !link.has(x)) ?? null;
          }
          draw();
          ready(link.size === left.length);
        },
      }));
      function draw() {
        L.forEach((b, i) => {
          b.replaceChildren(el('span', { class: 'mark' }, `${i + 1} `), ...rich(left[i]));
          b.classList.toggle('sel', held === left[i]);
          b.setAttribute('aria-pressed', held === left[i]);
        });
        R.forEach((b, i) => {
          const n = left.findIndex((x) => link.get(x) === right[i]) + 1;
          b.replaceChildren(el('span', { class: 'mark' }, n ? `${n} ` : '· '), ...rich(right[i]));
        });
      }
      held = left[0];
      draw();
      body.append(el('div', { class: 'pairs' }, el('div', { class: 'col' }, ...L), el('div', { class: 'col' }, ...R)));
      return {
        value: () => q.pairs.map((p) => link.get(p[0])),
        reveal: () => body.replaceChildren(...q.pairs.map(([a, b]) => {
          const ok = link.get(a) === b;
          return el('div', { class: 'opt shown row ' + (ok ? 'right' : 'wrong') },
            el('span', { class: 'mark' }, ok ? '✓' : '✗'),
            el('span', { class: 'grow' }, el('b', null, ...rich(a)), ': ', ...rich(b)));
        })),
      };
    },
  };

  function result() {
    const run = state.run;
    if (run.mode !== 'floor') return { endless: endlessResult, final: finalResult, practice: practiceResult }[run.mode](run);
    const f = Game.floorById(run.floor);
    const w = Game.WINGS.find((x) => x.id === f.wing);
    const won = run.over === 'won';
    const lvl = Game.level(state.xp);
    const missed = Game.struggled(state, [...f.questions, ...f.combos]).length;
    const next = w.floors[w.floors.indexOf(f) + 1];
    Game.endRun(state);
    save();
    show(
      el('div', { class: 'panel center', style: 'margin-top:2rem' },
        won ? stars(run.stars) : sprite(f.wing + 'Boss', 6),
        el('h1', null, won ? 'Floor cleared' : 'You were defeated'),
        el('p', null, won
          ? (run.misses ? `${f.name} is clear, with ${run.misses} missed.` : `${f.name} is clear without a miss.`)
          : 'You keep your XP and gold. Topics you struggled with will come up more often.'),
        el('dl', null,
          el('dt', null, 'XP earned'), el('dd', null, '+' + run.xp),
          el('dt', null, 'Gold earned'), el('dd', null, '+' + run.gold),
          lvl > run.startLevel ? el('dt', null, 'Level up') : null, lvl > run.startLevel ? el('dd', null, String(lvl)) : null,
          el('dt', null, 'Left to review here'), el('dd', null, String(missed)))),
      el('div', { class: 'foot' },
        won && next && Game.unlocked(state, next)
          ? el('button', { class: 'primary', on: () => enter(next) }, 'Next: ' + next.name)
          : el('button', { class: 'primary', on: () => (won ? wingMap(w) : begin(f.id)) }, won ? 'Back to ' + w.name : 'Try the floor again'),
        el('button', { on: () => shop(() => wingMap(w)) }, 'Visit the shop'),
        el('button', { on: () => wingMap(w) }, 'All floors')));
  }

  const levelUp = (run) => Game.level(state.xp) > run.startLevel
    ? [el('dt', null, 'Level up'), el('dd', null, String(Game.level(state.xp)))] : [];
  function endlessResult(run) {
    const record = run.depth > run.oldBest;
    const worst = Object.entries(run.trouble).filter(([key]) => Game.TOPICS[key]).sort((a, b) => b[1] - a[1]).slice(0, 3);
    Game.endRun(state);
    save();
    show(
      el('div', { class: 'panel center', style: 'margin-top:2rem' },
        sprite('portal', 8),
        el('h1', null, record ? 'New record' : 'The run ends'),
        el('p', null, `You cleared ${rooms(run.depth)}.` + (record ? '' : ` Your record is ${rooms(state.best)}.`)),
        el('dl', null,
          el('dt', null, 'Right answers'), el('dd', null, `${run.hits} of ${run.hits + run.misses}`),
          el('dt', null, 'XP earned'), el('dd', null, '+' + run.xp),
          el('dt', null, 'Gold earned'), el('dd', null, '+' + run.gold), ...levelUp(run))),
      worst.length ? el('h2', null, 'What gave you trouble') : null,
      worst.length ? el('ul', { class: 'list' }, ...worst.map(([key]) => {
        const t = Game.TOPICS[key];
        return el('li', null, el('button', { class: 'door', on: () => topicPage(key, camp) },
          el('span', { class: 'icon' }, sprite(wingOf(t.floor), 3)),
          el('span', { class: 'grow' }, el('h3', null, t.name), el('p', { class: 'dim' }, Game.floorById(t.floor).name))));
      })) : null,
      el('div', { class: 'foot' },
        el('button', { class: 'primary', on: endless }, 'Descend again'),
        el('button', { on: camp }, 'Rest at camp'),
        el('button', { on: home }, 'Back to the map')));
  }
  function finalResult(run) {
    const w = Game.WINGS.find((x) => x.id === run.wing);
    const won = run.over === 'won';
    Game.endRun(state);
    save();
    show(
      el('div', { class: 'panel center', style: 'margin-top:2rem' },
        won ? sprite(w.id, 8, { crown: true }) : sprite(w.id + 'Boss', 8),
        el('h1', null, won ? `${w.name} is yours` : 'You were defeated'),
        el('p', null, won ? `You beat ${Game.BOSSES[w.id].name}.`
          : `${Game.BOSSES[w.id].name} had ${run.boss.hp} of ${run.boss.max} health left. You keep your XP and gold.`),
        el('dl', null,
          el('dt', null, 'Right answers'), el('dd', null, `${run.hits} of ${run.hits + run.misses}`),
          el('dt', null, 'XP earned'), el('dd', null, '+' + run.xp),
          el('dt', null, 'Gold earned'), el('dd', null, '+' + run.gold), ...levelUp(run))),
      el('div', { class: 'foot' },
        el('button', { class: 'primary', on: () => (won ? home() : finalPage(w)) }, won ? 'Back to the map' : 'Try again'),
        el('button', { on: camp }, 'Rest at camp'),
        el('button', { on: () => shop(() => finalPage(w)) }, 'Visit the shop')));
  }
  function practiceResult(run) {
    const t = Game.TOPICS[run.key];
    const open = Game.struggled(state, [...t.questions, ...t.combos]).length;
    Game.endRun(state);
    save();
    show(
      el('div', { class: 'panel center', style: 'margin-top:2rem' },
        sprite('campfire', 8),
        el('h1', null, `${run.hits} of ${Game.PRACTICE} right`),
        el('p', null, t.name),
        el('dl', null, el('dt', null, 'XP earned'), el('dd', null, '+' + run.xp), ...levelUp(run),
          el('dt', null, 'Left to review here'), el('dd', null, String(open)))),
      el('div', { class: 'foot' },
        el('button', { class: 'primary', on: camp }, 'Back to camp'),
        el('button', { on: () => topicPage(run.key, practiceFrom) }, 'Review this topic')));
  }

  home();
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
  navigator.storage?.persist?.();
})();
