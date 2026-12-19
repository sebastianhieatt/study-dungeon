(function () {
  const KEY = 'study-dungeon-v1';
  const { sprite } = Sprites;
  const app = document.getElementById('app');

  let state = load();
  function load() {
    try {
      const s = Object.assign(Game.newState(), JSON.parse(localStorage.getItem(KEY)));
      // A content update may have removed the question a saved run was on.
      if (s.run && (s.run.over || !Game.QUESTIONS[s.run.current] || !Game.floorById(s.run.floor))) s.run = null;
      return s;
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
    n.append(...kids.filter((x) => x != null));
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
        el('div', { class: 'row' }, sprite('hero', 5),
          el('div', { class: 'grow' },
            el('div', { class: 'label' }, 'Level ' + lvl),
            el('div', { class: 'dim' }, `${to - state.xp} XP to level ${lvl + 1} · ${Game.maxHearts(state.xp)} hearts`),
            el('div', { class: 'bar' }, bar((state.xp - from) / (to - from))))),
        el('button', { on: () => shop(home) }, 'Visit the shop')),
      run && el('button', { class: 'primary', on: () => fight() }, 'Resume: ' + Game.floorById(run.floor).name),
      el('ul', { class: 'list' }, ...Game.WINGS.map((w) => {
        const done = w.floors.filter((f) => state.clears[f.id]).length;
        return el('li', null, el('button', { class: 'door', on: () => wingMap(w) },
          el('span', { class: 'icon' }, sprite(w.id, 4)),
          el('span', { class: 'grow' }, el('h2', null, w.name), el('p', { class: 'dim' }, w.blurb)),
          el('span', { class: 'label', 'aria-label': `${done} of ${w.floors.length} floors cleared` }, `${done}/${w.floors.length}`)));
      })));
  }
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
        const missed = f.questions.filter((q) => state.seen[q.id]?.missed).length;
        const note = open
          ? `${f.topics.length} topics` + (missed ? ` · ${missed} to review` : '')
          : 'Clear ' + (f.needs.length ? f.needs.map((id) => Game.floorById(id).name).join(' and ') : w.floors[i - 1].name) + ' first';
        return el('li', null, el('button', { class: 'door', disabled: !open, on: () => enter(f) },
          el('span', { class: 'icon' }, open ? sprite(w.id, 4, { boss: true }) : sprite('lock', 4)),
          el('span', { class: 'grow' }, el('h3', null, `${i + 1}. ${f.name}`), el('p', { class: 'dim' }, note)),
          open && stars(state.clears[f.id] || 0)));
      })));
  }

  function enter(f) {
    const w = Game.WINGS.find((x) => x.id === f.wing);
    const other = state.run && state.run.floor !== f.id;
    show(
      el('div', { class: 'row between' }, back(w.name, () => wingMap(w)), purse()),
      el('h1', null, f.name),
      el('p', null, `${Game.MONSTERS} monsters, then a boss that takes ${Game.BOSS_HITS} hits.`),
      el('div', { class: 'panel' }, el('h2', null, 'On this floor'),
        el('ul', { style: 'margin:0;padding-left:1.25rem' }, ...f.topics.map((t) => el('li', null, t.name)))),
      other && el('p', { class: 'dim' }, `This ends your run in ${Game.floorById(state.run.floor).name}. You keep its XP and gold.`),
      el('div', { class: 'foot' },
        el('button', { class: 'primary', on: () => { begin(f.id); } },
          state.run && !other ? 'Start this floor again' : 'Enter the floor'),
        state.run && !other ? el('button', { on: () => fight() }, 'Resume where you left off') : null));
  }
  function begin(id) {
    Game.startRun(state, id);
    save();
    fight();
  }

  function shop(leave) {
    show(
      el('div', { class: 'row between' }, back('Back', leave), purse()),
      el('h1', null, 'Shop'),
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

  // ---- Fight ----
  function fight() {
    const run = state.run;
    const f = Game.floorById(run.floor);
    const q = Game.QUESTIONS[run.current];
    const boss = Game.inBoss(run);
    const total = Game.MONSTERS + Game.BOSS_HITS;

    const hearts = el('span', { class: 'row', style: 'gap:3px' });
    const hero = sprite('hero', 6);
    hero.classList.add('hero');
    const foe = sprite(f.wing, boss ? 6 : 5, { boss });
    foe.classList.add('foe');
    const torch = sprite('torch', 3);
    torch.classList.add('torch');
    const stage = el('div', { class: 'stage' }, torch, hero, foe);
    const pips = el('div', { class: 'pips', role: 'img' });
    const body = el('div', { class: 'opts' });
    const verdict = el('div', { 'aria-live': 'polite' });
    const satchel = el('div', { class: 'satchel' });
    const go = el('button', { class: 'primary', disabled: true }, 'Attack');
    const ask = VIEWS[q.type](q, body, (ready) => { go.disabled = !ready; });
    let answered = false;

    function refresh() {
      const max = Math.max(Game.maxHearts(state.xp), run.hearts);
      hearts.replaceChildren(...Array.from({ length: max }, (_, i) => sprite(i < run.hearts ? 'heart' : 'heartEmpty', 3)));
      hearts.setAttribute('role', 'img');
      hearts.setAttribute('aria-label', `${run.hearts} of ${max} hearts`);
      pips.setAttribute('aria-label', `${run.hits} of ${total} hits landed`);
      pips.replaceChildren(...Array.from({ length: total }, (_, i) =>
        el('i', { class: (i < run.hits ? 'on' : '') + (i >= Game.MONSTERS ? ' boss' : '') })));
      const items = [
        ['potion', () => Game.usePotion(state), run.hearts >= Game.maxHearts(state.xp)],
        ['scroll', () => { const gone = Game.useScroll(state); if (gone) ask.burn(gone); return gone; }, !ask.burn || ask.burnt],
        ['shield', () => Game.useShield(state), run.shield],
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
        res.right ? (res.crit ? 'Critical! ' : '') + `+${res.gold} gold` : res.blocked ? 'Blocked' : '−1 heart');
      stage.append(pop);
      if (res.right) {
        hero.classList.add('attack');
        foe.classList.add(!boss || res.over ? 'dead' : 'hit');
      } else {
        foe.classList.add('attack');
        hero.classList.add('hit');
      }
      const head = el('h2', { tabIndex: -1 }, res.right ? (res.crit ? 'Critical hit' : 'Hit') : res.blocked ? 'Missed, but your shield held' : 'Missed');
      verdict.replaceChildren(el('div', { class: 'verdict ' + (res.right ? 'good' : 'bad') }, head, el('p', null, ...rich(q.why))));
      satchel.remove();
      go.textContent = res.over === 'won' ? 'Claim your reward' : res.over === 'lost' ? 'Continue' : 'Next';
      head.focus({ preventScroll: true });
      verdict.firstChild.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    });

    refresh();
    show(
      el('div', { class: 'row between' }, back('Leave', () => wingMap(Game.WINGS.find((w) => w.id === f.wing))), hearts, purse()),
      pips, stage,
      el('div', null,
        el('p', { class: 'dim' }, (boss ? 'Boss · ' : `Monster ${run.hits + 1} of ${Game.MONSTERS} · `) + HINT[q.type]),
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
    const f = Game.floorById(run.floor);
    const w = Game.WINGS.find((x) => x.id === f.wing);
    const won = run.over === 'won';
    const lvl = Game.level(state.xp);
    const missed = f.questions.filter((q) => state.seen[q.id]?.missed).length;
    const next = w.floors[w.floors.indexOf(f) + 1];
    state.run = null;
    save();
    show(
      el('div', { class: 'panel center', style: 'margin-top:2rem' },
        won ? stars(run.stars) : sprite(f.wing, 8, { boss: true }),
        el('h1', null, won ? 'Floor cleared' : 'You were defeated'),
        el('p', null, won
          ? (run.misses ? `${f.name} is clear, with ${run.misses} missed.` : `${f.name} is clear without a miss.`)
          : 'You keep your XP and gold. The questions you missed come first next time.'),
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

  home();
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
  navigator.storage?.persist?.();
})();
