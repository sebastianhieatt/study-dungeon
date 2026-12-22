// Practice-only generators for CS Concepts 2: fresh numbers and letters each time.
(() => {
  const range = (n) => [...Array(n).keys()];
  const word = (r, n, from = 'abcdefghkmnprstuw') => range(n).map(() => r.pick(from.split(''))).join('');
  const minus = (x) => String(x).replace('-', '−');
  const pow = (a, e, m) => {
    let x = 1;
    for (let i = 0; i < e; i++) x = (x * a) % m;
    return x;
  };
  const gcd = (a, b) => (b ? gcd(b, a % b) : a);
  const inverse = (a, m) => range(m).find((d) => (a * d) % m === 1);
  const bits = (x, n) => x.toString(2).padStart(n, '0');

  at('hashing', 'Rolling hashes and Rabin-Karp');
  gen('poly-hash', (r) => {
    const s = word(r, 3), b = r.pick([31, 128, 256]), m = r.pick([97, 101, 113]);
    const h = (t) => [...t].reduce((a, c) => (a * b + c.charCodeAt(0)) % m, 0);
    const sum = [...s].reduce((a, c) => a + c.charCodeAt(0), 0);
    const rev = h([...s].reverse().join(''));
    return r.out('What does this log?', `const B = ${b}, M = ${m};
const h = (s) => [...s].reduce(
  (a, c) => (a * B + c.charCodeAt(0)) % M, 0);
console.log(h('${s}'));`, h(s), [rev, sum % m, sum, (h(s) + 1) % m, (h(s) + b) % m],
      'Each step multiplies by B and adds the next code, so earlier letters get larger powers of B. Order matters.');
  });

  at('hashing', 'Open addressing and Robin Hood hashing');
  gen('linear-probe', (r) => {
    const m = r.pick([7, 11, 13]);
    const keys = [];
    const home = r.int(0, m - 1);
    const n = r.int(2, 4);
    for (let i = 0; i < n; i++) keys.push(home + m * r.int(1, 6) + (i === 0 ? 0 : r.int(0, 1)));
    const table = Array(m).fill(null);
    let last;
    for (const k of keys) {
      let i = k % m;
      while (table[i] !== null) i = (i + 1) % m;
      table[i] = k;
      last = i;
    }
    const lk = keys[keys.length - 1];
    return r.mc(`A table of ${m} slots uses slot = key % ${m} with linear probing. Keys ${keys.join(', ')} go in, in that order. Where does ${lk} end up?`,
      `Slot ${last}`, [`Slot ${lk % m}`, `Slot ${(last + 1) % m}`, `Slot ${(last + m - 1) % m}`, `Slot ${(lk % m + 2) % m}`, `Slot ${(last + 2) % m}`],
      `${lk} % ${m} = ${lk % m}. Taken slots are skipped one at a time until a free one turns up: slot ${last}.`);
  });

  at('hashing', 'Consistent hashing');
  gen('ring-owner', (r) => {
    const names = ['A', 'B', 'C'];
    const pos = [r.int(5, 30), r.int(35, 60), r.int(65, 95)];
    const key = r.int(0, 99);
    const i = pos.findIndex((p) => p >= key);
    const owner = names[i === -1 ? 0 : i];
    return r.mc(`On a ring from 0 to 99, servers sit at A = ${pos[0]}, B = ${pos[1]} and C = ${pos[2]}. A key hashes to ${key}. Which server owns it, taking the first one at or after it?`,
      `Server ${owner}`, [...names.filter((x) => x !== owner).map((x) => `Server ${x}`), 'No server: it is past the end'],
      i === -1 ? `Nothing sits after ${key}, so the search wraps round to the start: A.` : `The first server at or after ${key} is at ${pos[i]}.`);
  });

  at('hashing', 'What makes a good hash');
  gen('probe-cost', (r) => {
    const a = r.pick([0.5, 0.75, 0.8, 0.9]);
    const miss = (1 + 1 / (1 - a) ** 2) / 2;
    const f = (x) => String(+x.toFixed(1));
    return r.mc(`With linear probing at load factor ${a}, a failed search takes about ½(1 + 1/(1 − α)²) probes. How many is that?`,
      f(miss), [f(1 / (1 - a)), f(1 + 1 / (1 - a) ** 2), f(a * 10), f((1 + 1 / (1 - a)) / 2)],
      `1 − α = ${f(1 - a)}, squared ${+((1 - a) ** 2).toFixed(4)}. The cost rises steeply as the table fills.`);
  });

  at('random', 'Fisher-Yates shuffle');
  gen('fy-trace', (r) => {
    const a = word(r, 4, 'ABCDEFGHKMNPRSTW').split('');
    while (new Set(a).size < 4) a[r.int(0, 3)] = r.pick('ABCDEFGHKMNPRSTW'.split(''));
    const js = [r.int(0, 3), r.int(0, 2), r.int(0, 1)];
    const run = (dir) => {
      const x = a.slice();
      const order = dir ? [3, 2, 1] : [1, 2, 3];
      order.forEach((i, n) => {
        const j = js[n];
        [x[i], x[j]] = [x[j], x[i]];
      });
      return x.join('');
    };
    const right = run(true);
    return r.out('What does this log?', `const a = [${a.map((c) => `'${c}'`).join(', ')}];
const js = [${js.join(', ')}];
for (let i = 3; i > 0; i--) {
  const j = js[3 - i];
  [a[i], a[j]] = [a[j], a[i]];
}
console.log(a.join(''));`, right, [run(false), a.join(''), [...right].reverse().join(''), right.slice(1) + right[0], right[3] + right.slice(0, 3)],
      'Each step swaps a[i] with a[j] for i = 3, 2, 1, using the next j from the list.');
  });

  at('random', 'Reservoir sampling');
  gen('keep-chance', (r) => {
    const k = r.int(1, 5), n = r.pick([10, 20, 25, 40, 50, 100]);
    const p = (x) => `${+(100 * x).toFixed(1)}%`;
    return r.mc(`Reservoir sampling keeps ${k} item${k > 1 ? 's' : ''} from a stream of ${n}. What is the chance a given item is kept at the end?`,
      p(k / n), [p(1 / n), p(1 / k), p(k / (n - k)), p(k / n / 2), p(2 * k / n)],
      `Every item ends up with the same chance, k/n = ${k}/${n}. That is what makes the sample fair.`);
  });

  at('random', 'Miller-Rabin primality');
  gen('mr-split', (r) => {
    const s = r.int(1, 5), d = 2 * r.int(1, 15) + 1, n = d * 2 ** s + 1;
    return r.mc(`Miller-Rabin writes n − 1 as 2^s · d with d odd. For n = ${n}, what are s and d?`, `s = ${s}, d = ${d}`,
      [`s = ${s - 1}, d = ${d * 2}`, `s = ${d}, d = ${s}`, `s = ${s + 1}, d = ${(d - 1) / 2 || 1}`, `s = 1, d = ${n - 1}`, `s = ${s}, d = ${d + 2}`],
      `${n} − 1 = ${n - 1} = 2^${s} × ${d}. Halve until the number is odd.`);
  });

  at('random', 'Las Vegas vs Monte Carlo');
  gen('lv-or-mc', (r) => {
    const [what, lv, why] = r.pick([
      ['Quicksort with random pivots', true, 'The answer is always sorted; only the time varies.'],
      ['Miller-Rabin with random bases', false, 'It runs a fixed number of rounds and may wrongly call a composite prime.'],
      ['Estimating π by throwing random points', false, 'It stops after a fixed number of points and gives an approximate answer.'],
      ['Treap insertion with random priorities', true, 'The tree is always correct; only its shape, and so the time, is random.'],
      ['Quickselect with random pivots', true, 'It always finds the right element; only the time varies.'],
      ['Karger’s random min-cut, run once', false, 'One run takes fixed time and may return a cut that is not the smallest.'],
    ]);
    return r.tf(`${what} is a Las Vegas algorithm.`, lv, why);
  });

  at('random', 'Quickselect');
  gen('kth', (r) => {
    const a = [];
    while (a.length < 6) {
      const x = r.int(1, 40);
      if (!a.includes(x)) a.push(x);
    }
    const k = r.int(2, 5);
    const s = a.slice().sort((x, y) => x - y);
    return r.mc(`Quickselect looks for the ${['', '1st', '2nd', '3rd', '4th', '5th'][k]} smallest of [${a.join(', ')}]. What does it return?`,
      s[k - 1], [s[k], s[k - 2], a[k - 1], s[5 - k + 1], s[(k + 2) % 6], s[(k + 3) % 6], s[(k + 4) % 6]],
      `Sorted, the list is ${s.join(', ')}. Quickselect finds it without sorting everything.`);
  });

  at('random', 'Treaps');
  gen('treap-root', (r) => {
    const keys = ['B', 'D', 'F', 'K'];
    const pri = [];
    while (pri.length < 4) {
      const p = r.int(1, 99);
      if (!pri.includes(p)) pri.push(p);
    }
    const top = keys[pri.indexOf(Math.max(...pri))];
    return r.mc(`A treap keeps the highest priority at the root. Keys B, D, F and K have priorities ${pri.join(', ')}. Which key is the root?`,
      top, keys.filter((k) => k !== top),
      'The root is set by priority alone. Keys then decide left and right, as in any search tree.');
  });

  at('parsers', 'Tokenizing');
  gen('token-count', (r) => {
    const parts = [r.pick(['x', 'total', 'n1', 'count']), r.pick(['>=', '==', '!=', '<=']), r.pick(['42', '7', 'y']),
      r.pick(['+', '*', '-']), r.pick(['(', '']), r.pick(['a', '10', 'b2'])];
    const toks = parts.filter(Boolean);
    const close = parts[4] ? ' )' : '';
    const text = toks.join(' ') + close;
    const n = toks.length + (close ? 1 : 0);
    return r.mc(`With maximal munch, how many tokens are in \`${text}\`?`, n,
      [n + 1, n - 1, text.replace(/ /g, '').length, n + 2],
      `Two-character operators such as \`${parts[1]}\` are one token, and names and numbers are one token each: ${n}.`);
  });

  at('parsers', 'Grammars');
  gen('precedence', (r) => {
    const [a, b, c] = [r.int(2, 9), r.int(2, 9), r.int(2, 9)];
    const [o1, o2] = r.pick([['+', '*'], ['-', '*'], ['*', '+'], ['*', '-'], ['-', '-'], ['+', '-']]);
    const ev = (x, o, y) => (o === '+' ? x + y : o === '-' ? x - y : x * y);
    const right = eval(`${a} ${o1} ${b} ${o2} ${c}`);
    const ltr = ev(ev(a, o1, b), o2, c), rtl = ev(a, o1, ev(b, o2, c));
    return r.out('What does this log?', `console.log(${a} ${o1} ${b} ${o2} ${c});`, right,
      [right === ltr ? rtl : ltr, right + 1, right - 1, a + b + c, right * 2],
      '`*` binds tighter than `+` and `-`, and operators of the same level group from the left.');
  });

  at('parsers', 'Bytecode virtual machines');
  gen('stack-vm', (r) => {
    const [a, b, c] = [r.int(2, 9), r.int(2, 9), r.int(2, 5)];
    const [op1, op2] = r.pick([['SUB', 'MUL'], ['ADD', 'MUL'], ['SUB', 'ADD'], ['MUL', 'SUB']]);
    const f = { ADD: (x, y) => x + y, SUB: (x, y) => x - y, MUL: (x, y) => x * y };
    const right = f[op2](f[op1](a, b), c);
    const swapped = f[op2](f[op1](b, a), c);
    return r.out('This stack VM pops y, then x, and pushes x op y. What is left on the stack?', `PUSH ${a}
PUSH ${b}
${op1}
PUSH ${c}
${op2}`, minus(right), [minus(swapped === right ? right + c : swapped), minus(f[op1](a, f[op2](b, c))), minus(right + 1), minus(f[op2](a, c)), minus(right - 1)],
      `${op1} works on ${a} and ${b}, giving ${minus(f[op1](a, b))}. Then ${op2} with ${c} gives ${minus(right)}.`);
  });

  at('parsers', 'Recursive descent');
  gen('assoc', (r) => {
    const [a, b, c] = [r.int(10, 30), r.int(2, 9), r.int(2, 9)];
    return r.mc(`A grammar makes \`-\` group from the left. What does \`${a} - ${b} - ${c}\` give?`, minus(a - b - c),
      [minus(a - (b - c)), minus(a - b + c + 1), minus(a + b - c), minus(a - b - c - 1)],
      `Left grouping means (${a} − ${b}) − ${c}. Right grouping would give ${a} − (${b} − ${c}) = ${minus(a - (b - c))}.`);
  });

  at('errors', 'Parity');
  gen('even-parity', (r) => {
    const x = r.int(1, 127), ones = bits(x, 7).split('1').length - 1, p = r.int(0, 1);
    return r.tf(`With even parity, the parity bit for ${bits(x, 7)} is ${p}.`, ones % 2 === p,
      `It has ${ones} ones, so the bit is ${ones % 2}, making the total even.`);
  });

  at('errors', 'Checksums');
  gen('byte-sum', (r) => {
    const bs = range(4).map(() => r.int(20, 250));
    const sum = bs.reduce((a, b) => a + b, 0);
    const x = bs.reduce((a, b) => a ^ b, 0);
    return r.mc(`A checksum adds bytes ${bs.join(', ')} and keeps the result mod 256. What is it?`, sum % 256,
      [sum, sum % 255, x, (sum + 1) % 256, 256 - (sum % 256)],
      `${bs.join(' + ')} = ${sum}, and ${sum} mod 256 = ${sum % 256}.`);
  });

  at('errors', 'Hamming codes');
  gen('syndrome', (r) => {
    const d = [r.int(0, 1), r.int(0, 1), r.int(0, 1), r.int(0, 1)];
    const c = Array(8).fill(0);
    [3, 5, 6, 7].forEach((p, i) => (c[p] = d[i]));
    c[1] = c[3] ^ c[5] ^ c[7];
    c[2] = c[3] ^ c[6] ^ c[7];
    c[4] = c[5] ^ c[6] ^ c[7];
    const flip = r.int(0, 7);
    if (flip) c[flip] ^= 1;
    return r.out('Bits 1 to 7 of a Hamming(7,4) word are below. What does this log?', `const code = [0, ${c.slice(1).join(', ')}];
let s = 0;
for (let i = 1; i <= 7; i++)
  if (code[i]) s ^= i;
console.log(s);`, flip, [flip ^ 1, flip ^ 2, 7 - flip === flip ? flip ^ 4 : 7 - flip, flip ^ 4, (flip + 1) % 8],
      flip ? `XOR of the positions holding 1 gives ${flip}, so bit ${flip} flipped.` : 'The positions holding 1 XOR to 0, so no single bit flipped.');
  });

  at('errors', 'Gray code');
  gen('gray', (r) => {
    const n = r.int(1, 15), g = n ^ (n >> 1);
    return r.mc(`What is the 4-bit Gray code of ${n}, using n ^ (n >> 1)?`, bits(g, 4),
      [bits(n, 4), bits((n ^ (n << 1)) & 15, 4), bits(g, 4).split('').reverse().join(''), bits(g ^ 1, 4), bits(g ^ 8, 4)],
      `${n} is ${bits(n, 4)}, shifted right it is ${bits(n >> 1, 4)}, and XOR gives ${bits(g, 4)}. Neighbours differ in one bit.`);
  });

  at('errors', 'Reed-Solomon in one page');
  gen('rs-fix', (r) => {
    const n = 2 * r.int(1, 16);
    return r.mc(`A Reed-Solomon code adds ${n} parity symbols. How many symbols in unknown places can it fix?`, n / 2,
      [n, n - 1, 2 * n, n / 2 + 1, n / 2 + 2, n + 1],
      `Each unknown error costs two parity symbols, one to find it and one to fix it. Known gaps (erasures) cost one each, so ${n} of those.`);
  });

  at('crypto', 'Modular arithmetic toolkit');
  gen('mod-pow', (r) => {
    const m = r.pick([7, 11, 13, 17, 19, 23]), a = r.int(2, 9), e = r.int(3, 9);
    const right = pow(a, e, m);
    return r.mc(`What is ${a}^${e} mod ${m}?`, right,
      [(a * e) % m, pow(a, e - 1, m), pow(a, e + 1, m), (right + 1) % m, (a ** e) % (m + 1), (right + 2) % m, (right + 3) % m],
      `Reduce after each multiply to keep the numbers small: ${a}^${e} mod ${m} = ${right}.`);
  });
  gen('mod-inv', (r) => {
    const m = r.pick([7, 11, 13, 17]), a = r.int(2, m - 1), d = inverse(a, m);
    return r.mc(`What is the inverse of ${a} mod ${m}, the d with ${a}·d ≡ 1?`, d,
      [m - d, d + 1 < m ? d + 1 : 2, a, (d + 2) % m || 3, (d + 3) % m || 4, (d + m - 1) % m || 5],
      `${a} × ${d} = ${a * d}, which is 1 more than a multiple of ${m}.`);
  });

  at('crypto', 'Diffie-Hellman key exchange');
  gen('dh-secret', (r) => {
    const p = r.pick([11, 13, 17, 19, 23]), g = r.pick([2, 3, 5]), a = r.int(2, 6), b = r.int(2, 6);
    const A = pow(g, a, p), B = pow(g, b, p), s = pow(B, a, p);
    return r.mc(`p = ${p}, g = ${g}. Alice’s secret is ${a} and Bob’s is ${b}. What shared secret do they get?`, s,
      [(A * B) % p, pow(g, a + b, p), A, B, (s + 1) % p, (s + 2) % p, (s + p - 1) % p, (s + 3) % p],
      `Alice sends ${g}^${a} mod ${p} = ${A}, Bob sends ${B}. Then ${B}^${a} and ${A}^${b} are both ${s} mod ${p}.`);
  });

  at('crypto', 'RSA with tiny numbers');
  gen('rsa-enc', (r) => {
    const [p, q] = r.pick([[3, 11], [5, 11], [3, 17], [5, 7], [7, 11]]);
    const n = p * q, phi = (p - 1) * (q - 1);
    const e = [3, 7, 11, 13, 17].find((x) => gcd(x, phi) === 1 && x < phi);
    const d = inverse(e, phi), m = r.int(2, n - 2), c = pow(m, e, n);
    return r.mc(`RSA with n = ${n} and e = ${e}. What is the ciphertext of m = ${m}, that is m^e mod n?`, c,
      [(m * e) % n, pow(m, d, n) === c ? (c + 1) % n : pow(m, d, n), pow(m, e, phi), (c + 2) % n, m],
      `${m}^${e} mod ${n} = ${c}. Raising ${c} to d = ${d} gives ${m} back.`);
  });

  at('crypto', 'XOR and the one-time pad');
  gen('xor-byte', (r) => {
    const m = r.int(1, 255), k = r.int(1, 255);
    return r.mc(`Message byte ${bits(m, 8)} is XORed with key byte ${bits(k, 8)}. What is the result?`, bits(m ^ k, 8),
      [bits(m | k, 8), bits(m & k, 8), bits((m + k) & 255, 8), bits(~(m ^ k) & 255, 8), bits((m ^ k) ^ 1, 8), bits((m ^ k) ^ 128, 8), bits((m ^ k) ^ 16, 8)],
      'XOR gives 1 where the bits differ. XOR with the same key again brings the message back.');
  });

  at('crypto', 'Merkle trees');
  gen('merkle-proof', (r) => {
    const k = r.int(2, 20), n = 2 ** k;
    return r.mc(`A Merkle tree has ${n.toLocaleString('en-GB')} leaves. How many sibling hashes does a proof for one leaf need?`, k,
      [n - 1, n / 2, 2 * k, k + 1, k - 1, k * k],
      `One sibling per level, from the leaf up to the root: log₂ ${n.toLocaleString('en-GB')} = ${k}.`);
  });

  at('distributed', 'Logical clocks');
  gen('lamport', (r) => {
    const mine = r.int(1, 20), msg = r.int(1, 20);
    return r.mc(`A Lamport clock reads ${mine}, and a message arrives stamped ${msg}. What does the clock read after the receive?`,
      Math.max(mine, msg) + 1, [mine + 1, msg + 1, Math.max(mine, msg), mine + msg, Math.max(mine, msg) + 2, Math.min(mine, msg)],
      'Take the larger of the two, then add 1 for the receive itself.');
  });
  gen('vector-order', (r) => {
    let a = [r.int(1, 4), r.int(1, 4), r.int(1, 4)];
    const kind = r.int(0, 3);
    let b = a.slice();
    if (kind <= 1) {
      b = a.map((x) => x + r.int(0, 2));
      b[r.int(0, 2)] += 1;
    }
    if (kind === 2) {
      const i = r.int(0, 2), j = (i + r.int(1, 2)) % 3;
      b[i] += r.int(1, 2);
      b[j] -= 1;
    }
    if (kind === 1) [a, b] = [b, a];
    const le = (x, y) => x.every((v, i) => v <= y[i]);
    const same = a.every((v, i) => v === b[i]);
    const right = same ? 'They are the same event' : le(a, b) ? 'A happened before B' : le(b, a) ? 'B happened before A' : 'They are concurrent';
    return r.mc(`Event A has vector clock [${a.join(', ')}] and event B has [${b.join(', ')}]. How are they related?`, right,
      ['A happened before B', 'B happened before A', 'They are concurrent', 'They are the same event'],
      'One event is before another when every entry is less than or equal, and at least one is smaller. Otherwise they are concurrent.');
  });

  at('distributed', 'Consensus and Raft');
  gen('raft-fail', (r) => {
    const n = r.int(3, 9);
    const f = Math.floor((n - 1) / 2);
    return r.mc(`A Raft cluster has ${n} nodes. How many can fail while it still commits new entries?`, f,
      [Math.floor(n / 2) + 1, n - 1, Math.ceil(n / 2) === f ? f + 1 : Math.ceil(n / 2), f - 1 < 0 ? n : f - 1, n, f + 2, 0],
      `Committing needs a majority, ${Math.floor(n / 2) + 1} of ${n}, so up to ${f} can be down.`);
  });

  at('distributed', 'Idempotency and retries');
  gen('backoff', (r) => {
    const b = r.pick([50, 100, 200, 250]), k = r.int(3, 7);
    return r.mc(`Retries wait ${b} ms, then ${2 * b}, ${4 * b} and so on, doubling. How long has a client waited in total after ${k} retries?`,
      `${b * (2 ** k - 1)} ms`, [`${b * 2 ** k} ms`, `${b * k} ms`, `${b * 2 ** (k - 1)} ms`, `${b * k * k} ms`],
      `${b} × (1 + 2 + … + 2^${k - 1}) = ${b} × ${2 ** k - 1}.`);
  });

  at('distributed', 'CRDTs');
  gen('g-counter', (r) => {
    const a = [r.int(0, 9), r.int(0, 9), r.int(0, 9)], b = [r.int(0, 9), r.int(0, 9), r.int(0, 9)];
    const merged = a.map((x, i) => Math.max(x, b[i]));
    const sum = (v) => v.reduce((s, x) => s + x, 0);
    return r.mc(`A G-counter keeps one entry per replica. Copy 1 has [${a.join(', ')}] and copy 2 has [${b.join(', ')}]. What count does the merged counter show?`,
      sum(merged), [sum(a) + sum(b), Math.max(sum(a), sum(b)), sum(a.map((x, i) => Math.min(x, b[i]))), sum(merged) + 1, sum(merged) - 1, sum(merged) + 2],
      `Merging takes the larger entry for each replica, [${merged.join(', ')}], and the count is their sum.`);
  });

  at('computability', 'Amortized analysis');
  gen('doubling', (r) => {
    const j = r.int(3, 10), n = 2 ** j + 1;
    return r.mc(`An array starts with room for 1 and doubles when full, copying every item. How many copies do ${n} pushes cause in total?`,
      2 ** (j + 1) - 1, [n * n, n - 1, n * j, 2 ** j],
      `Copies of 1, 2, 4 … ${2 ** j} items add up to ${2 ** (j + 1) - 1}, which is under 2n. So each push costs O(1) on average.`);
  });

  at('computability', 'Approximation and pseudo-polynomial time');
  gen('knapsack-steps', (r) => {
    const n = r.pick([20, 50, 100, 200]), w = r.pick([1000, 5000, 10000, 50000]);
    const f = (x) => x.toLocaleString('en-GB');
    return r.mc(`Knapsack with n = ${n} items and capacity W = ${f(w)}. About how many steps does the O(n·W) table take?`,
      f(n * w), [f(n + w), f(n * n), f(w * w), `2^${n}`],
      `${n} × ${f(w)}. Fast while W is small, which is why it is called pseudo-polynomial.`);
  });

  at('compression', 'Run-length and delta encoding');
  gen('rle', (r) => {
    let s = '';
    const used = [];
    while (used.length < 4) {
      const c = r.pick('ABCDEFGHKMNPRSTW'.split(''));
      if (used.includes(c)) continue;
      used.push(c);
      s += c.repeat(r.int(1, 5));
    }
    let out = '';
    for (let i = 0, j; i < s.length; i = j) {
      for (j = i; s[j] === s[i]; j++);
      out += j - i + s[i];
    }
    const flip = out.replace(/(\d)([A-Z])/g, '$2$1');
    return r.out('What does this log?', `const s = '${s}';
let out = '';
for (let i = 0, j; i < s.length; i = j) {
  for (j = i; s[j] === s[i]; j++);
  out += (j - i) + s[i];
}
console.log(out, out.length);`, `${out} ${out.length}`, [`${out} ${s.length}`, `${flip} ${out.length}`, `${out.slice(0, -2)} ${out.length - 2}`, `${out} ${out.length + 1}`],
      `Each run becomes its length and its letter: ${s.length} letters turn into ${out.length} characters.`);
  });
  gen('delta', (r) => {
    let x = r.int(100, 200);
    const xs = [x];
    for (let i = 0; i < 4; i++) xs.push((x += r.int(-5, 9)));
    const d = xs.map((v, i) => (i ? v - xs[i - 1] : v));
    const show = (v) => v.map(minus).join(', ');
    return r.mc(`Delta encoding keeps the first value, then each difference. What is ${xs.join(', ')} encoded?`, show(d),
      [show(xs.map((v, i) => (i ? v - xs[0] : v))), show(d.map((v, i) => (i ? -v : v))), show([0, ...d.slice(1)]), show(d.map((v, i) => (i ? v + 1 : v)))],
      'Neighbouring values are close, so the differences are small numbers that pack into fewer bits.');
  });

  at('compression', 'Entropy');
  gen('entropy', (r) => {
    const [ps, h] = r.pick([[['1/2', '1/4', '1/4'], 1.5], [['1/2', '1/4', '1/8', '1/8'], 1.75], [['1/4', '1/4', '1/4', '1/4'], 2],
      [['1/2', '1/2'], 1], [['1/2', '1/8', '1/8', '1/8', '1/8'], 2], [['1/4', '1/4', '1/4', '1/8', '1/8'], 2.25], [['1/2', '1/4', '1/8', '1/16', '1/16'], 1.875]]);
    const flat = +Math.log2(ps.length).toFixed(3);
    return r.mc(`Symbols have probabilities ${ps.join(', ')}. What is the entropy in bits per symbol?`, h,
      [flat === h ? h + 0.5 : flat, h + 0.25, h - 0.25, ps.length, 1],
      'Sum p · log₂(1/p): a symbol with chance 1/2^k costs k bits.');
  });

  at('compression', 'Huffman coding');
  gen('huffman-avg', (r) => {
    const w = [r.int(1, 9), r.int(1, 9), r.int(1, 9), r.int(1, 9), r.int(1, 9)];
    const total = w.reduce((s, x) => s + x, 0);
    let q = w.slice(), cost = 0;
    while (q.length > 1) {
      q.sort((a, b) => a - b);
      const m = q.shift() + q.shift();
      cost += m;
      q.push(m);
    }
    const f = (x) => String(+x.toFixed(2));
    return r.mc(`Five symbols appear ${w.join(', ')} times. What is the average Huffman code length in bits per symbol, to 2 decimals?`,
      f(cost / total), ['3', f(cost / total + 0.25), f(cost / total - 0.2), f(cost / 5), '2'],
      `Merging the two smallest each time adds ${cost} bits in total over ${total} symbols. A fixed code would need 3 bits each.`);
  });

  at('compression', 'LZ77 and dictionaries');
  gen('lz-copy', (r) => {
    const start = word(r, 3, 'abcdefgh');
    const b1 = r.int(1, 3), l1 = r.int(2, 5), b2 = r.int(1, 3), l2 = r.int(1, 3);
    const out = start.split('');
    const copy = (b, l) => {
      for (let i = 0; i < l; i++) out.push(out[out.length - b]);
    };
    copy(b1, l1);
    const mid = out.join('');
    copy(b2, l2);
    const right = out.join('');
    return r.out('This decodes two LZ77 back-references. What does it log?', `const out = [...'${start}'];
const copy = (back, len) => {
  for (let i = 0; i < len; i++)
    out.push(out[out.length - back]);
};
copy(${b1}, ${l1});
copy(${b2}, ${l2});
console.log(out.join(''));`, right, [mid, right + right.slice(-1), right.slice(0, -1), start + start.slice(0, l1) + start.slice(0, l2), right.slice(1) + right[0], right + 'x', 'x' + right.slice(1)],
      'A copy may run past the text it started from: it reads letters it has only just written.');
  });
})();
