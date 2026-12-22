// Practice-only generators for CS Concepts: fresh numbers and letters each time.
(() => {
  const range = (n) => [...Array(n).keys()];
  const letters = (r, n) => {
    const pool = 'ABCDEFGHJKMNPQRSTUVWXYZ'.split('');
    const out = [];
    while (out.length < n) {
      const c = r.pick(pool);
      if (!out.includes(c)) out.push(c);
    }
    return out;
  };

  at('coroutines', 'Generators');
  gen('yield-list', (r) => {
    const a = r.int(1, 5), n = r.int(3, 5), k = r.int(2, 5);
    const list = (from, to) => range(to - from).map((i) => a + (i + from) * k).join(' ');
    return r.out('What does this log?', `function* g() {
  for (let i = 0; i < ${n}; i++)
    yield ${a} + i * ${k};
}
console.log([...g()].join(' '));`, list(0, n), [list(1, n + 1), list(0, n + 1), list(0, n - 1), range(n).map((i) => i * k).join(' ')],
      `i runs from 0 to ${n - 1}, so the generator yields ${n} values, starting at ${a}.`);
  });

  at('coroutines', 'What a coroutine is');
  gen('next-value', (r) => {
    const a = r.int(2, 9), m = r.int(2, 9), k = r.int(2, 5);
    return r.out('What does this log?', `function* g() {
  const x = yield ${a};
  yield x * ${k};
}
const it = g();
const p = it.next().value;
const q = it.next(${m}).value;
console.log(p, q);`, `${a} ${m * k}`, [`${a} ${a * k}`, `${a} NaN`, `${m} ${m * k}`, `undefined ${m * k}`, `${a} ${m + k}`, `${a} ${m}`],
      `The first next() runs up to the first yield, giving ${a}. The second passes ${m} in as x, so it yields ${m} × ${k}.`);
  });

  at('coroutines', 'async/await is coroutines');
  gen('await-order', (r) => {
    const [a, b, c] = letters(r, 3);
    return r.out('What does this log?', `const log = [];
async function f() {
  log.push('${a}');
  await null;
  log.push('${b}');
}
f();
log.push('${c}');
setTimeout(() => console.log(log.join('')));`, a + c + b, [a + b + c, c + a + b, b + a + c],
      `f runs until its first await, then the caller carries on with '${c}'. The rest of f runs later, as a microtask.`);
  });

  at('coroutines', 'Stackful vs stackless');
  gen('stack-cost', (r) => {
    const s = r.pick([2, 4, 8, 16, 32]), n = r.pick([256, 512, 1024]);
    const kb = s * n;
    return r.mc(`${n} stackful coroutines each reserve a ${s} KB stack. How much memory is that?`, `${kb} KB`,
      [`${s} KB`, `${kb * 1024} KB`, `${kb / 2} KB`, `${s + n} KB`],
      `Each one keeps its own stack: ${n} × ${s} KB. A stackless coroutine keeps only the locals that live across a suspension.`);
  });

  at('ownership', 'shared_ptr and its control block');
  gen('use-count', (r) => {
    const k = r.int(2, 6), p = r.int(0, k - 1);
    const right = k + 1 - p;
    return r.out('What does this print?', `auto a = std::make_shared<int>(7);
std::vector<std::shared_ptr<int>> v(${k}, a);
for (int i = 0; i < ${p}; i++) v.pop_back();
std::cout << a.use_count();`, right, [right - 1, right + 1, 1, k + 1, k - p + 2, 2 * k],
      `a and ${k} copies make ${k + 1} owners. Each pop_back destroys one copy: ${k + 1} − ${p} = ${right}.`);
  });

  at('ownership', 'weak_ptr and cycles');
  gen('weak-state', (r) => {
    const copy = r.int(0, 1), reset = r.int(0, 1);
    const n = 1 - reset + copy;
    const say = (e, c) => `${e} ${c}`;
    const all = [say(1, 0), say(0, 1), say(0, 2), say(1, 1), say(0, 0), say(1, 2)];
    return r.out('What does this print?', `auto s = std::make_shared<int>(5);
std::weak_ptr<int> w = s;
${copy ? 'auto t = s;' : 'int t = 0;'}
${reset ? 's.reset();' : 's = s;'}
std::cout << w.expired() << ' ';
std::cout << w.use_count();`, say(n === 0 ? 1 : 0, n), all,
      `A weak_ptr does not count as an owner. ${n} shared_ptr${n === 1 ? '' : 's'} still own the int, so expired() is ${n === 0 ? 'true' : 'false'}.`);
  });

  at('ownership', 'RAII');
  gen('destroy-order', (r) => {
    const x = r.int(1, 3), y = r.int(4, 6), z = r.int(7, 9);
    return r.out('What does this print?', `struct T {
  int n;
  ~T() { std::cout << n; }
};

T a{${x}}, b{${y}}, c{${z}};`, `${z}${y}${x}`, [`${x}${y}${z}`, `${y}${z}${x}`, `${z}${x}${y}`],
      'Locals are destroyed in reverse order of construction, so the last one built goes first.');
  });

  at('memory', 'Cache lines and locality');
  gen('lines-loaded', (r) => {
    const n = 1024 * r.int(1, 4), s = r.pick([1, 2, 4, 8, 16, 32, 64]);
    const right = s < 16 ? n / 16 : n / s;
    return r.mc(`An array holds ${n} ints of 4 bytes, and cache lines are 64 bytes. A loop reads every ${s === 1 ? '' : s + '-th '}int${s === 1 ? '' : ' only'}. About how many lines are loaded?`,
      right, [s < 16 ? n / s : n / 16, n, n / 64, right * 2, right / 2],
      `A line holds 16 ints. ${s < 16 ? 'With a step under 16, every line is still touched' : 'With a step of 16 or more, each read lands on its own line'}: ${right} lines.`);
  });

  at('memory', 'Array of structs vs struct of arrays');
  gen('aos-used', (r) => {
    const f = r.pick([2, 4, 8, 16]);
    const pct = (x) => `${+(x).toFixed(2)}%`;
    return r.mc(`A struct holds ${f} floats, and a loop over an array of them reads only one field. What share of each loaded cache line is used?`,
      pct(100 / f), ['100%', pct(200 / f), pct(50 / f), pct(100 - 100 / f), pct(25 / f), '75%'],
      `Each struct is ${4 * f} bytes and the loop uses 4 of them, so 1/${f} of every line. A struct of arrays would use all of it.`);
  });

  at('memory', 'Arena allocators');
  gen('bump-offset', (r) => {
    const al = r.pick([4, 8, 16]);
    const sizes = [r.int(1, 20), r.int(1, 20), r.int(1, 20)];
    const up = (x, a) => Math.ceil(x / a) * a;
    const right = sizes.reduce((s, x) => s + up(x, al), 0);
    const plain = sizes.reduce((s, x) => s + x, 0);
    return r.mc(`An arena bumps a pointer from 0 and rounds each request up to ${al} bytes. After requests of ${sizes.join(', ')} bytes, what is the offset?`,
      right, [plain, up(plain, al), right + al, right - al, sizes.reduce((s, x) => s + up(x, al * 2), 0), right + 2 * al, plain + 1],
      `Each request is rounded up first: ${sizes.map((x) => up(x, al)).join(' + ')} = ${right}.`);
  });

  at('memory', 'Pool allocators and free lists');
  gen('free-list', (r) => {
    const k = r.int(3, 6), j = r.int(0, k - 2);
    return r.mc(`A pool hands out blocks 0, 1, 2… from a free list. Blocks 0 to ${k - 1} are taken, then block ${j} is freed onto the front of the list. Which block does the next request get?`,
      `Block ${j}`, [`Block ${k}`, `Block ${j + 1}`, 'Block 0', `Block ${k - 1}`, `Block ${k + 1}`],
      'A free list works like a stack: the most recently freed block is reused first.');
  });

  at('memory', 'Small-buffer optimization');
  gen('sso-fits', (r) => {
    const cap = r.pick([15, 22]), len = r.int(cap - 4, cap + 4);
    return r.tf(`A string type keeps up to ${cap} characters inside the object. A string of ${len} characters needs no heap allocation.`, len <= cap,
      `${len} is ${len <= cap ? 'at most' : 'more than'} ${cap}, so it ${len <= cap ? 'fits in the small buffer' : 'goes to the heap'}.`);
  });

  at('concurrency', 'Atomics and compare-and-swap');
  gen('cas-result', (r) => {
    const x = r.int(2, 9), e = r.pick([x, x, r.int(2, 9)]), d = r.int(10, 19);
    const ok = x === e ? 1 : 0;
    const say = (o, v, w) => `${o} ${v} ${w}`;
    return r.out('What does this print?', `std::atomic<int> x{${x}};
int e = ${e};
bool ok = x.compare_exchange_strong(e, ${d});
std::cout << ok << ' ' << x << ' ' << e;`, ok ? say(1, d, e) : say(0, x, x),
      [say(1, d, e), say(0, x, x), say(0, x, e), say(1, d, d), say(1, x, e)],
      ok ? `x equals the expected ${e}, so it becomes ${d}; e is unchanged.` : `x is ${x}, not ${e}, so nothing is stored, and e is given the current value, ${x}.`);
  });

  at('concurrency', 'Single-producer single-consumer ring buffer');
  gen('ring-slot', (r) => {
    const n = r.pick([8, 16]), t = r.int(5, 40), h = t + r.int(1, n - 1);
    return r.mc(`A ring buffer of ${n} slots counts pushes in head = ${h} and pops in tail = ${t}. How many items are inside, and which slot does the next push use?`,
      `${h - t} items, slot ${h % n}`, [`${h - t} items, slot ${t % n}`, `${n - (h - t)} items, slot ${h % n}`, `${h - t} items, slot ${h}`, `${h - t + 1} items, slot ${(h + 1) % n}`],
      `head − tail = ${h - t}. The slot is head % ${n} = ${h % n}; with ${n} a power of two that is head & ${n - 1}.`);
  });

  at('concurrency', 'Deadlock and priority inversion');
  gen('lock-order', (r) => {
    const [a, b] = letters(r, 2);
    const flip = r.int(0, 1);
    return r.tf(`Thread 1 locks ${a} then ${b}. Thread 2 locks ${flip ? b + ' then ' + a : a + ' then ' + b}. These two threads can deadlock.`, !!flip,
      flip ? 'Each can hold one lock and wait for the other’s. One fixed lock order removes the cycle.' : 'Both take the locks in the same order, so neither can hold the second while waiting for the first.');
  });

  at('structures', 'Bloom filters');
  gen('bloom-rate', (r) => {
    const n = r.pick([100, 200, 500, 1000]), per = r.pick([5, 8, 10, 16]), k = r.int(2, 7), m = n * per;
    const pct = (x) => `${(100 * x).toFixed(1)}%`;
    const fill = 1 - Math.exp(-k * n / m);
    return r.mc(`A Bloom filter has m = ${m} bits, k = ${k} hashes and n = ${n} items. About what is the false-positive rate, (1 − e^(−kn/m))^k?`,
      pct(fill ** k), [pct(fill), pct((1 - Math.exp(-n / m)) ** k), pct(fill ** (k + 1)), pct(fill ** (k - 1)), pct(k * n / m)],
      `kn/m = ${(k * n / m).toFixed(3)}, so a bit is set with chance ${fill.toFixed(3)}, and all ${k} must be set: ${fill.toFixed(3)}^${k}.`);
  });
  gen('bloom-k', (r) => {
    const per = r.pick([6, 8, 10, 12, 16, 20]);
    const k = Math.round(per * Math.LN2);
    return r.mc(`A Bloom filter has ${per} bits per item. Which number of hashes, (m/n) · ln 2 rounded, gives the fewest false positives?`,
      k, [per, k + 2, k - 2, Math.round(per / 2) === k ? k + 1 : Math.round(per / 2), 1],
      `${per} × 0.693 ≈ ${(per * Math.LN2).toFixed(2)}, so ${k}. More hashes fill the bits too fast; fewer check too little.`);
  });

  at('structures', 'Fenwick trees');
  gen('fenwick-path', (r) => {
    const i = r.int(1, 12), top = 16;
    const up = [], down = [];
    for (let x = i; x <= top; x += x & -x) up.push(x);
    for (let x = i; x > 0; x -= x & -x) down.push(x);
    const plus1 = [];
    for (let x = i; x <= top && plus1.length < up.length; x++) plus1.push(x);
    return r.out('Which indices does this Fenwick update touch?', `const seen = [];
for (let i = ${i}; i <= ${top}; i += i & -i)
  seen.push(i);
console.log(seen.join(' '));`, up.join(' '), [down.join(' '), plus1.join(' '), up.slice(0, -1).join(' ') || '0', [...up, top * 2].join(' ')],
      '`i & -i` is the lowest set bit. Adding it climbs to the next node that covers i; subtracting it is the query path.');
  });

  at('structures', 'Union-find with both tricks');
  gen('find-root', (r) => {
    const root = r.int(0, 2), mid = r.int(3, 5), a = r.int(6, 8);
    const p = range(9);
    p[mid] = root;
    p[a] = mid;
    return r.out('What does this log?', `const p = [${p.join(', ')}];
const find = (x) =>
  p[x] === x ? x : (p[x] = find(p[x]));
console.log(find(${a}), p[${a}]);`, `${root} ${root}`, [`${root} ${mid}`, `${a} ${a}`, `${mid} ${mid}`, `${mid} ${root}`],
      `${a} points to ${mid}, which points to the root ${root}. Path compression then points ${a} straight at ${root}.`);
  });

  at('structures', 'Bitboards and bit tricks');
  gen('popcount', (r) => {
    const x = r.int(5, 250);
    const c = x.toString(2).split('1').length - 1;
    const len = x.toString(2).length;
    return r.out('What does this log?', `let x = ${x}, c = 0;
while (x) {
  x &= x - 1;
  c++;
}
console.log(c);`, c, [len, c + 1, c - 1, len - c, 8],
      `${x} is ${x.toString(2)} in binary. Each \`x &= x - 1\` clears the lowest 1, so the loop counts the ${c} ones.`);
  });
  gen('lowest-bit', (r) => {
    const x = 2 * r.int(3, 60);
    const low = x & -x;
    const high = 2 ** (x.toString(2).length - 1);
    return r.out('What does this log?', `const x = ${x};
console.log(x & -x, x & (x - 1));`, `${low} ${x & (x - 1)}`, [`${high} ${x - high}`, `${low} ${x - 1}`, `${x - 1} ${low}`, `1 ${x - 1}`, `${low} ${x}`, `${low * 2} ${x - low}`],
      `${x} is ${x.toString(2)}. \`x & -x\` keeps only the lowest 1; \`x & (x - 1)\` clears it.`);
  });

  at('structures', 'Skip lists');
  gen('skip-levels', (r) => {
    const k = r.int(8, 20), n = 2 ** k;
    return r.mc(`A skip list promotes each node with chance 1/2 and holds ${n.toLocaleString('en-GB')} items. About how many levels does it have?`,
      k, [n / 2, Math.round(Math.sqrt(n)), k * k, 2 * k],
      `Each level keeps about half the nodes above it, so the number of levels is about log₂ ${n} = ${k}.`);
  });

  at('compiletime', 'Templates are a programming language');
  gen('template-sum', (r) => {
    const n = r.int(3, 9);
    return r.out('What does this print?', `template <int N> struct S {
  static constexpr int v = N + S<N - 1>::v;
};
template <> struct S<0> {
  static constexpr int v = 0;
};

std::cout << S<${n}>::v;`, n * (n + 1) / 2, [n * (n - 1) / 2, n, (n + 1) * (n + 2) / 2, n * n],
      `S<${n}> adds ${n}, then ${n - 1}, down to the S<0> stop: ${n}·${n + 1}/2 = ${n * (n + 1) / 2}.`);
  });

  at('compiletime', 'constexpr and consteval');
  gen('constexpr-size', (r) => {
    const a = r.int(2, 6), b = r.int(1, 5);
    return r.out('What does this print?', `constexpr int f(int x) { return x * x + ${b}; }

int arr[f(${a})];
std::cout << sizeof arr / sizeof arr[0];`, a * a + b, [a * a, (a + b) * (a + b), 2 * a + b, a * a + b + 1],
      `f runs at compile time, so the array has ${a}² + ${b} = ${a * a + b} elements.`);
  });

  at('functional', 'Closures');
  gen('counters', (r) => {
    const s = r.int(0, 5), k = r.int(2, 5), ca = r.int(1, 3), cb = r.int(0, 2);
    const call = (x, n) => Array(n).fill(`${x}();`).join(' ');
    const ra = s + (ca + 1) * k, rb = s + (cb + 1) * k;
    const shared = s + (ca + cb + 2) * k;
    return r.out('What does this log?', `const make = () => {
  let n = ${s};
  return () => (n += ${k});
};
const a = make(), b = make();
${[call('a', ca), call('b', cb)].filter(Boolean).join(' ')}
console.log(a(), b());`, `${ra} ${rb}`, [`${shared - k} ${shared}`, `${ra} ${ra + k}`, `${s + k} ${s + k}`, `${rb} ${ra}`, `${ra - k} ${rb - k}`],
      `Each make() call gets its own n. a is called ${ca + 1} times and b ${cb + 1} times in all.`);
  });

  at('functional', 'Continuations and CPS');
  gen('cps-chain', (r) => {
    const x = r.int(1, 6), y = r.int(1, 6), z = r.int(2, 5);
    return r.out('What does this log?', `const add = (a, b, k) => k(a + b);
const mul = (a, b, k) => k(a * b);
add(${x}, ${y}, (r) =>
  mul(r, ${z}, (s) => console.log(s)));`, (x + y) * z, [x + y * z, x * z + y, x + y + z, x * y * z, (x + y) * z + 1, (x + y) * (z + 1), (x + y) * z - 1],
      `Each step hands its result to the next function: ${x} + ${y} = ${x + y}, then × ${z}.`);
  });

  at('functional', 'Lazy evaluation');
  gen('lazy-runs', (r) => {
    const n = r.int(2, 12);
    return r.out('What does this log?', `let runs = 0;
function* squares() {
  for (let i = 1; ; i++) {
    runs++;
    yield i * i;
  }
}
const it = squares();
for (let k = 0; k < ${n}; k++) it.next();
console.log(runs);`, n, [n + 1, n - 1, n * n, 'It never finishes'],
      'The infinite loop only runs as far as each next() asks, so the body runs once per call.');
  });

  at('functional', 'Memoization and the Y combinator');
  gen('fib-calls', (r) => {
    const n = r.int(4, 10);
    let calls = 0;
    const fib = (k) => (calls++, k < 2 ? k : fib(k - 1) + fib(k - 2));
    const value = fib(n);
    return r.out('What does this log?', `let calls = 0;
const fib = (n) => {
  calls++;
  return n < 2 ? n : fib(n - 1) + fib(n - 2);
};
fib(${n});
console.log(calls);`, calls, [n + 1, value, 2 ** n, calls - 1, 2 * n],
      `Without a cache, the same values are worked out again and again: ${calls} calls for fib(${n}). With memoization it would be ${n + 1}.`);
  });

  at('underhood', 'Fixed-point arithmetic');
  gen('q-format', (r) => {
    const [i, f] = r.pick([[8, 8], [16, 16], [4, 12], [24, 8]]);
    const x = r.int(1, 15) / 4;
    const v = x * 2 ** f;
    return r.mc(`In Q${i}.${f} fixed point, which integer stores ${x}?`, v,
      [x * 2 ** (f - 1), x * 2 ** i === v ? v * 2 : x * 2 ** i, Math.round(x * 10 ** Math.min(f, 6)), v + 1],
      `Q${i}.${f} has ${f} fraction bits, so the value is multiplied by 2^${f}: ${x} × ${2 ** f} = ${v}.`);
  });

  at('underhood', 'Floating-point surprises');
  gen('float-equal', (r) => {
    const [a, b] = r.pick([[0.1, 0.2], [0.5, 0.25], [0.1, 0.7], [1.5, 2.25], [0.3, 0.6], [0.125, 0.375], [0.2, 0.4], [0.75, 0.5]]);
    const c = +(a + b).toFixed(4);
    return r.tf(`In JavaScript, ${a} + ${b} === ${c} is true.`, a + b === c,
      a + b === c ? 'Both numbers are sums of powers of 2, so binary stores them exactly.' : `Neither is exact in binary, and the sum comes out as ${a + b}.`);
  });

  at('underhood', 'Virtual tables');
  gen('vptr-size', (r) => {
    const n = r.int(1, 5), virt = r.int(0, 1);
    const size = virt ? Math.ceil((8 + 4 * n) / 8) * 8 : 4 * n;
    return r.mc(`On a 64-bit machine, a class has ${n} int field${n > 1 ? 's' : ''} and ${virt ? 'some virtual functions' : 'no virtual functions'}. What is its size?`,
      `${size} bytes`, [`${4 * n} bytes`, `${8 + 4 * n} bytes`, `${size + 8} bytes`, `${8 * n} bytes`, `${size * 2} bytes`, `${size + 4} bytes`, `${size + 12} bytes`],
      virt ? `The object gains an 8-byte pointer to its vtable, and the size is rounded up to a multiple of 8: ${size}.` : `Without virtual functions there is no vtable pointer: just ${n} × 4 bytes.`);
  });
})();
