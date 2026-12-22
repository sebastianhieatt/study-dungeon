// Practice-only generators for Web Dev: fresh numbers and names each time.
(() => {
  const range = (n) => [...Array(n).keys()];
  const f = (x) => x.toLocaleString('en-GB');

  at('http', 'Methods and status codes');
  gen('status-fit', (r) => {
    const table = [
      ['A form arrives with a required field missing.', '400'],
      ['An API is called with no session at all.', '401'],
      ['A logged-in user opens a page they may not use.', '403'],
      ['Someone asks for a tool path that does not exist.', '404'],
      ['Someone signs up with a name that is taken.', '409'],
      ['The database is down while a page loads.', '500'],
      ['A login succeeded and the user is sent on with a GET.', '303'],
      ['A page renders normally.', '200'],
    ];
    const [what, code] = r.pick(table);
    const others = table.map((t) => t[1]).filter((c) => c !== code);
    return r.mc(`${what} Which status code fits best?`, code, [r.pick(others), r.pick(others), r.pick(others), ...others],
      `2xx is success, 3xx a redirect, 4xx the client’s fault and 5xx the server’s fault. ${code} is the one for this case.`);
  });

  at('http', 'Requests and responses');
  gen('post-field', (r) => {
    const names = ['username', 'email', 'nickname', 'city'];
    const vals = ['sam', 'ana', 'lee', 'kit', 'joe', 'mia', 'raj', 'zoe'];
    const a = r.pick(names), b = r.pick(names.filter((n) => n !== a));
    const va = r.pick(vals), vb = r.pick(vals.filter((v) => v !== va));
    const ask = r.int(0, 1) ? a : b;
    const right = ask === a ? va : vb;
    return r.mc(`A form posts the body \`${a}=${va}&${b}=${vb}\`. What does \`$_POST['${ask}']\` hold?`, `\`${right}\``,
      [`\`${right === va ? vb : va}\``, `\`${ask}=${right}\``, '`null`, as POST data goes in the URL', `\`${a}=${va}&${b}=${vb}\``],
      'The body is split at `&`, then each pair at `=`. PHP puts the pairs in `$_POST` by name.');
  });

  at('http', 'Cookies and sessions under the hood');
  gen('max-age', (r) => {
    const d = r.pick([1, 7, 14, 30, 90]);
    return r.mc(`A cookie is set with \`Max-Age=${d * 86400}\`. How long does it last?`, `${d} day${d > 1 ? 's' : ''}`,
      [`${d * 24} days`, `${d * 86400} minutes`, `${d} hour${d > 1 ? 's' : ''}`, 'Until the tab closes', `${d * 7} days`],
      `Max-Age counts seconds, and a day has 86,400 of them.`);
  });

  at('auth', 'XSS and output escaping');
  gen('escape', (r) => {
    const tag = r.pick(['b', 'i', 'img', 'script', 'u']);
    const word = r.pick(['Tom', 'Ana', 'Sam', 'Kit']);
    const mark = r.pick(['"', '\'', '&']);
    const raw = `<${tag}>${word}${mark}`;
    const esc = (s, all) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, all ? '&#039;' : '\'');
    const right = esc(raw, true);
    return r.mc(`What does \`htmlspecialchars($s, ENT_QUOTES)\` turn \`${raw}\` into?`, `\`${right}\``,
      [`\`${raw}\``, `\`${right.replace('&lt;', '<').replace('&gt;', '>')}\``, `\`${word}\``, `\`${esc(raw, false).replace(/&amp;/g, '&')}\``, `\`${right.replace(/&/g, '&amp;')}\``],
      'Each of `<`, `>`, `&`, `"` and, with ENT_QUOTES, `\'` becomes an entity, so the text shows on screen and never runs.');
  });

  at('auth', 'Brute force and account enumeration');
  gen('limit-day', (r) => {
    const n = r.pick([3, 5, 10]), mins = r.pick([10, 15, 30, 60]);
    const per = (24 * 60) / mins;
    return r.mc(`A login allows ${n} failures per username every ${mins} minutes. At most how many guesses can one attacker make on one account in a day?`,
      f(n * per), [f(n * 24), f(per), f(n * per * 2), f(n), f(n * 60)],
      `A day holds ${per} windows of ${mins} minutes, each with ${n} tries.`);
  });

  at('databases', 'Transactions and atomic updates');
  gen('lost-update', (r) => {
    const h = r.int(30, 90), a = r.int(5, 12), b = a + r.int(1, 6);
    return r.mc(`Health is ${h}. Two requests each read it, subtract (${a}, then ${b}) in PHP and write it back. The second write lands last. What is stored?`,
      h - b, [h - a - b, h - a, h, h - a + b === h - b ? h + b : h - a + b],
      `Both read ${h}. The first writes ${h - a}, then the second writes ${h} − ${b} = ${h - b} over it, losing ${a} damage. \`hp = hp - ?\` in SQL avoids this.`);
  });

  at('databases', 'Relationships and joins');
  gen('join-rows', (r) => {
    const t = r.int(4, 12), fav = r.int(1, t - 1);
    const left = r.int(0, 1);
    return r.mc(`There are ${t} tools, and a user has ${fav} favourites. How many rows does \`tools ${left ? 'LEFT JOIN' : 'JOIN'} favorite\` (on that user) return?`,
      left ? t : fav, [left ? fav : t, t * fav, t - fav, t + fav],
      left ? 'A LEFT JOIN keeps every tool, filling NULL where there is no favourite.' : 'An inner join keeps only tools with a matching favourite row.');
  });

  at('databases', 'Query count and N+1');
  gen('n-plus-one', (r) => {
    const n = r.pick([10, 20, 30, 50, 100]), ms = r.pick([1, 2, 3, 5]);
    return r.mc(`A page loads ${n} enemies, then runs one query per enemy for its items. Each query takes ${ms} ms. How long do the queries take?`,
      `${(n + 1) * ms} ms`, [`${n * ms} ms`, `${2 * ms} ms`, `${ms} ms`, `${n * n * ms} ms`, `${(n + 2) * ms} ms`],
      `${n} + 1 = ${n + 1} queries, one after another. A JOIN or one \`IN (...)\` query makes it 1 or 2.`);
  });

  at('databases', 'Configuring PDO properly');
  gen('fetch-both', (r) => {
    const c = r.int(2, 6), rows = r.pick([10, 50, 100]);
    return r.mc(`A query returns ${rows} rows of ${c} columns with PDO’s default fetch mode. How many array keys does each row have?`,
      2 * c, [c, c + 1, rows * c, c * c === 2 * c ? 3 * c : c * c],
      'The default, FETCH_BOTH, stores each value under its name and under its number. FETCH_ASSOC keeps names only.');
  });

  at('databases', 'Migrations: changing a live schema');
  gen('next-migrations', (r) => {
    const done = r.int(1, 4), total = done + r.int(1, 3);
    const name = (i) => String(i).padStart(3, '0');
    const todo = range(total - done).map((i) => name(done + i + 1));
    return r.mc(`Migrations 001 to ${name(total)} exist, and the table of applied ones lists 001 to ${name(done)}. Which run next?`,
      todo.join(', '), [range(total).map((i) => name(i + 1)).join(', '), name(total), todo.slice().reverse().join(', '), name(done), name(done + 1) + ' only, then stop'],
      'Each file runs once, in order, and only the ones not yet recorded run.');
  });

  at('browser', 'Variables, scope and modules');
  gen('loop-closures', (r) => {
    const n = r.int(2, 5), kw = r.pick(['let', 'var']);
    const list = kw === 'let' ? range(n).join(' ') : Array(n).fill(n).join(' ');
    return r.out('What does this log?', `const fs = [];
for (${kw} i = 0; i < ${n}; i++)
  fs.push(() => i);
console.log(fs.map((f) => f()).join(' '));`, list,
      [kw === 'let' ? Array(n).fill(n).join(' ') : range(n).join(' '), range(n).map((i) => i + 1).join(' '), Array(n).fill(n - 1).join(' '), Array(n).fill(0).join(' ')],
      kw === 'let' ? '`let` makes a new i for each pass, so each function keeps its own.' : '`var` makes one shared i, which is ' + n + ' once the loop ends.');
  });

  at('browser', 'Fetch and JSON APIs');
  gen('res-ok', (r) => {
    const code = r.pick([200, 201, 204, 301, 400, 401, 403, 404, 409, 500, 503]);
    return r.tf(`A \`fetch\` call gets status ${code}. \`res.ok\` is true.`, code >= 200 && code < 300,
      '`res.ok` is true only for 2xx. Either way `fetch` resolves; it rejects only when the network fails.');
  });

  at('deploy', 'HTTPS and production settings');
  gen('hsts-age', (r) => {
    const d = r.pick([1, 30, 180, 365, 730]);
    return r.mc(`A site sends \`Strict-Transport-Security: max-age=${d * 86400}\`. How long will a browser insist on HTTPS after one visit?`,
      `${d} day${d > 1 ? 's' : ''}`, [`${d} hour${d > 1 ? 's' : ''}`, `${d * 24} days`, 'Only for that visit', `${d * 86400} days`],
      'max-age counts seconds. Start with a short one, and raise it once HTTPS works everywhere.');
  });
})();
