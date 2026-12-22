// Practice-only generators for Fluid Simulation: fresh numbers each time.
(() => {
  const n = (x, d = 2) => String(+(+x).toFixed(d)).replace('-', '−');
  const near = (x, d = 2) => [n(x + 10 ** -d * 3, d), n(x - 10 ** -d * 3, d), n(x * 2, d), n(x / 2, d), n(-x, d), n(x + 1, d)];
  const T = {
    d1: 'Derivatives in code: limits become finite differences',
    d2: 'Second derivatives, concavity, and neighbours',
    int: 'Integrals as accumulation: adding up every frame',
    ode: 'Differential equations, slope fields, stepping time',
  };

  at('calc', T.d1);
  gen('diff-quotient', (r) => {
    const x = r.int(1, 5), h = r.pick([0.1, 0.2, 0.5]), cube = r.int(0, 1), kind = r.pick(['forward', 'central']);
    const f = (t) => (cube ? t ** 3 : t ** 2);
    const fwd = (f(x + h) - f(x)) / h, cen = (f(x + h) - f(x - h)) / (2 * h), exact = cube ? 3 * x * x : 2 * x;
    const right = kind === 'forward' ? fwd : cen;
    return r.mc(`For f(x) = x${cube ? '³' : '²'} at x = ${x} with h = ${h}, what does the ${kind} difference give?`, n(right, 3),
      [n(kind === 'forward' ? cen : fwd, 3), n(exact, 3) === n(right, 3) ? n(exact + h, 3) : n(exact, 3), n((f(x + h) - f(x)) / (2 * h), 3), n(right + h, 3), n(right - h, 3)],
      `${kind === 'forward' ? `(f(${x + h}) − f(${x})) / ${h}` : `(f(${n(x + h)}) − f(${n(x - h)})) / ${2 * h}`} = ${n(right, 3)}. The exact slope is ${exact}; the central difference is much closer.`);
  });

  at('calc', T.d2);
  gen('second-diff', (r) => {
    const h = r.pick([1, 0.5]), a = r.int(0, 9), b = r.int(0, 9), c = r.int(0, 9);
    const right = (a - 2 * b + c) / (h * h);
    return r.mc(`Grid values with spacing h = ${h} are ${a}, ${b}, ${c}. What is the second-difference estimate of f″ at the middle?`, n(right),
      [n(a - 2 * b + c), n((c - a) / (2 * h)), n((a + c) / 2 - b), n(right + 1), n(-right), n(right + 2), n(right + 3), n(right - 2)],
      `(f(x − h) − 2f(x) + f(x + h)) / h² = (${a} − ${2 * b} + ${c}) / ${h * h} = ${n(right)}.`);
  });

  at('calc', T.int);
  gen('left-sum', (r) => {
    const a = r.int(1, 4), dt = r.pick([0.5, 0.25]), T1 = r.pick([1, 2]);
    const steps = T1 / dt;
    let left = 0;
    for (let i = 0; i < steps; i++) left += a * i * dt * dt;
    const exact = (a * T1 * T1) / 2;
    return r.mc(`Velocity is v(t) = ${a}t. What is the left Riemann sum of the distance from 0 to ${T1} s with Δt = ${dt}?`, n(left, 3),
      [n(exact, 3), n(left + a * T1 * dt, 3), n(a * T1, 3), n(left * 2, 3), n(left - a * dt * dt, 3)],
      `Samples at t = 0, ${dt}, … up to ${T1 - dt}, each times ${dt}. The exact answer is ${n(exact, 3)}; the left sum falls short on a rising v.`);
  });

  at('calc', T.ode);
  gen('euler-decay', (r) => {
    const k = r.pick([0.1, 0.2, 0.5]), y0 = r.pick([4, 8, 10, 20]), dt = r.pick([0.5, 1]), steps = r.int(1, 3);
    let y = y0;
    for (let i = 0; i < steps; i++) y += -k * y * dt;
    const exact = y0 * Math.exp(-k * dt * steps);
    return r.mc(`dy/dt = −${k}y and y(0) = ${y0}. What do ${steps} Euler step${steps > 1 ? 's' : ''} of Δt = ${dt} give?`, n(y, 3),
      [n(exact, 3), n(y0 - k * y0 * dt * steps, 3) === n(y, 3) ? n(y0 * (1 + k * dt) ** steps, 3) : n(y0 - k * y0 * dt * steps, 3), n(y0 * (1 - k) ** steps, 3) === n(y, 3) ? n(y - 1, 3) : n(y0 * (1 - k) ** steps, 3), n(y + k, 3), n(y - k, 3)],
      `Each step multiplies by 1 − ${k} × ${dt} = ${n(1 - k * dt, 3)}. The exact value is ${n(exact, 3)}.`);
  });
  gen('fade-fps', (r) => {
    const f = r.pick([0.99, 0.995, 0.998]), base = r.pick([60, 120]), fps = r.pick([30, 20, 15].filter((x) => base % x === 0));
    const times = base / fps;
    return r.mc(`Dye is multiplied by ${f} each frame at ${base} fps. Which factor per frame keeps the same fade at ${fps} fps?`, `${f}^${times}`,
      [`${f} × ${times}`, `${f}`, `${f} ÷ ${times}`, `${f}^${1 / times}` === `${f}^${times}` ? `${f}^2` : `${f}^(1/${times})`],
      `One ${fps} fps frame covers ${times} frames at ${base} fps, so the factor is applied ${times} times.`);
  });

  at('fields', 'Vectors, partial derivatives, gradient');
  gen('grad', (r) => {
    const a = r.int(1, 4), b = r.int(1, 4), x = r.int(-2, 3), y = r.int(-2, 3);
    const gx = 2 * a * x, gy = 2 * b * y;
    const v = (p, q) => `(${n(p)}, ${n(q)})`;
    return r.mc(`f(x, y) = ${a > 1 ? a : ''}x² + ${b > 1 ? b : ''}y². What is ∇f at (${n(x)}, ${n(y)})?`, v(gx, gy),
      [v(a * x, b * y), v(gy, gx) === v(gx, gy) ? v(gx + 1, gy) : v(gy, gx), v(-gx, -gy) === v(gx, gy) ? v(gx, gy + 2) : v(-gx, -gy), v(2 * x, 2 * y) === v(gx, gy) ? v(gx + 2, gy + 2) : v(2 * x, 2 * y), v(gx + 1, gy - 1)],
      `∂f/∂x = ${2 * a}x and ∂f/∂y = ${2 * b}y. The gradient points uphill.`);
  });
  gen('dot2', (r) => {
    const [a, b, c, d] = [r.int(-4, 5), r.int(-4, 5), r.int(-4, 5), r.int(-4, 5)];
    return r.mc(`What is (${n(a)}, ${n(b)}) · (${n(c)}, ${n(d)})?`, n(a * c + b * d),
      [n(a * d + b * c), n(a * c - b * d), n(a + b + c + d), n(a * c + b * d + 1), n(a * c + b * d - 1), n(a * c + b * d + 2), n(a * c + b * d - 2)],
      `Multiply matching parts and add: ${n(a * c)} + ${n(b * d)}.`);
  });

  at('fields', 'Divergence, curl, Laplacian');
  gen('div-curl', (r) => {
    const a = r.int(1, 4), b = r.int(-3, 3), c = r.int(1, 4), d = r.int(-3, 3);
    const ask = r.pick(['divergence', 'curl']);
    const div = a + d, curl = c - b;
    const right = ask === 'divergence' ? div : curl;
    return r.mc(`u = (${a}x ${b < 0 ? '−' : '+'} ${Math.abs(b)}y, ${c}x ${d < 0 ? '−' : '+'} ${Math.abs(d)}y). What is its ${ask}?`, n(right),
      [n(ask === 'divergence' ? curl : div), n(ask === 'divergence' ? a - d : b - c), n(a + b + c + d), n(right + 1), n(right - 1), n(right + 2), n(right - 2)],
      `Divergence is ∂u/∂x + ∂v/∂y = ${a} + ${n(d)}; curl is ∂v/∂x − ∂u/∂y = ${c} − ${n(b)}.`);
  });
  gen('laplacian', (r) => {
    const a = r.int(1, 5), b = r.int(1, 5);
    return r.mc(`What is ∇²f for f = ${a > 1 ? a : ''}x² + ${b > 1 ? b : ''}y²?`, n(2 * a + 2 * b),
      [n(a + b), n(2 * a * b), n(4 * a + 4 * b), n(2 * a + 2 * b + 2), '0'],
      `∂²f/∂x² = ${2 * a} and ∂²f/∂y² = ${2 * b}. Positive means each point sits below its neighbours’ average.`);
  });

  at('fields', 'PDEs and the heat equation (3Blue1Brown)');
  gen('heat-step', (r) => {
    const t = r.int(4, 20), l = r.int(0, 20), rr = r.int(0, 20), k = r.pick([0.1, 0.2, 0.25]);
    const right = t + k * (l + rr - 2 * t);
    return r.mc(`One explicit heat step: T = ${t}, neighbours ${l} and ${rr}, k = αΔt/h² = ${k}. What is the new T?`, n(right),
      [n((l + rr) / 2), n(t + k * (l + rr - t)), n(t - k * (l + rr - 2 * t)), n(right + 1), n(t), n(right - 1), n(right + 2)],
      `T + k(left + right − 2T) = ${t} + ${k} × ${n(l + rr - 2 * t)}. Each point moves toward its neighbours’ average.`);
  });

  at('fields', 'Differential equations & stepping time (3Blue1Brown)');
  gen('pendulum-step', (r) => {
    const th = r.pick([0.2, 0.5, 1]), w = r.int(1, 3), dt = r.pick([0.1, 0.05]), gl = r.pick([5, 10]);
    const th2 = th + w * dt, w2 = w - gl * Math.sin(th) * dt;
    const v = (p, q) => `(${n(p)}, ${n(q)})`;
    return r.mc(`A pendulum has θ = ${th}, ω = ${w} and θ̈ = −${gl} sin θ. After one Euler step of ${dt}, what is (θ, ω)?`, v(th2, w2),
      [v(th2, w), v(th, w2), v(th2, w - gl * th * dt) === v(th2, w2) ? v(th2 + dt, w2) : v(th2, w - gl * th * dt), v(th + w2 * dt, w2), v(th2, w2 + 0.1)],
      `θ += ${dt} × ${w}; ω += ${dt} × (−${gl} sin ${th}). Both parts of the state step together.`);
  });

  at('physics', 'Pressure, density, viscosity');
  gen('continuity', (r) => {
    const v = r.int(1, 4), a1 = r.pick([0.1, 0.2, 0.4]), k = r.pick([2, 4, 5]);
    const a2 = +(a1 / k).toFixed(3);
    return r.mc(`Water at ${v} m/s flows from a pipe of ${a1} m² into one of ${a2} m². How fast does it go?`, `${n(v * k)} m/s`,
      [`${n(v / k)} m/s`, `${n(v)} m/s`, `${n(v * k * k)} m/s`, `${n(v + k)} m/s`],
      `Continuity: A₁v₁ = A₂v₂, so v₂ = ${v} × ${a1} / ${a2}.`);
  });

  at('physics', 'Timesteps and stability (CFL)');
  gen('cfl', (r) => {
    const h = r.pick([0.01, 0.02, 0.05]), u = r.pick([1, 2, 4, 5]), c = r.pick([1, 0.5]);
    const dt = (c * h) / u;
    return r.mc(`Cell size h = ${h}, top speed ${u} and C = ${c}. What is the largest stable Δt by CFL?`, `${n(dt, 4)} s`,
      [`${n(h * u, 4)} s`, `${n(h / u, 4)} s` === `${n(dt, 4)} s` ? `${n(2 * h / u, 4)} s` : `${n(h / u, 4)} s`, `${n(u / h, 4)} s`, `${n(dt * 10, 4)} s`, `${n(h * h / u, 4)} s`],
      `Δt ≤ C·h / u = ${c} × ${h} / ${u}. Faster flow or finer grids need smaller steps.`);
  });
  gen('visc-limit', (r) => {
    const h = r.pick([0.01, 0.02, 0.1]), nu = r.pick([0.001, 0.01, 0.1]);
    const lim = (h * h) / (4 * nu);
    const f = (x) => `${+(x * 1000).toPrecision(3)} ms`;
    return r.mc(`Explicit viscosity needs Δt ≤ h²/(4ν). With h = ${h} and ν = ${nu}, what is the limit?`, f(lim),
      [f(h / (4 * nu)), f(lim * 4), f((h * h) / nu / 2), f(lim / 4), f(lim * 2)],
      `${h}² = ${+(h * h).toPrecision(3)}, divided by ${4 * nu}. It scales with h², which is why Stam solves diffusion implicitly.`);
  });

  at('physics', 'Grids and finite differences');
  gen('ix', (r) => {
    const N = r.pick([8, 10, 16, 32, 64]), i = r.int(1, N), j = r.int(1, N);
    return r.mc(`With IX(i, j) = i + (N + 2) · j and N = ${N}, what is IX(${i}, ${j})?`, i + (N + 2) * j,
      [i + N * j, j + (N + 2) * i, i * j, i + (N + 1) * j, i + (N + 2) * j + 1],
      `${i} + ${N + 2} × ${j}. Each row has N + 2 cells, including the border.`);
  });
  gen('stencil', (r) => {
    const c = r.int(0, 5), nb = [r.int(0, 9), r.int(0, 9), r.int(0, 9), r.int(0, 9)], h = r.pick([1, 0.5]);
    const s = nb.reduce((a, b) => a + b, 0);
    const right = (s - 4 * c) / (h * h);
    return r.mc(`5-point Laplacian with h = ${h}: centre ${c}, neighbours ${nb.join(', ')}. What is its value?`, n(right),
      [n(s - 4 * c) === n(right) ? n(right + 4) : n(s - 4 * c), n(s / 4 - c), n((s - 2 * c) / (h * h)), n(right + 1), n(-right) === n(right) ? '1' : n(-right)],
      `(sum of neighbours − 4 × centre) / h² = (${s} − ${4 * c}) / ${h * h}.`);
  });

  at('stam', 'Semi-Lagrangian advection');
  gen('back-trace', (r) => {
    const x = r.int(5, 20), u = r.int(1, 4), dt = r.pick([0.25, 0.5]), a = r.int(0, 9), b = r.int(0, 9);
    const back = x - u * dt;
    const i0 = Math.floor(back), s1 = back - i0;
    const right = (1 - s1) * a + s1 * b;
    return r.mc(`A cell at x = ${x} has u = ${u} cells/s and Δt = ${dt}. d0[${i0}] = ${a} and d0[${i0 + 1}] = ${b}. What does advection give?`, n(right),
      [n(s1 * a + (1 - s1) * b), n((a + b) / 2) === n(right) ? n(right + 1) : n((a + b) / 2), n(a), n(b) === n(right) ? n(right + 2) : n(b), n(right + 0.5), n(right - 1), n(right + 2)],
      `Trace back to ${x} − ${u} × ${dt} = ${back}, then blend: ${n(1 - s1)} × ${a} + ${n(s1)} × ${b}.`);
  });

  at('stam', 'Diffusion, projection, linear solvers');
  gen('jacobi', (r) => {
    const a = r.pick([0.25, 0.5, 1, 2]), x0 = r.int(1, 10), nb = [r.int(0, 5), r.int(0, 5), r.int(0, 5), r.int(0, 5)];
    const s = nb.reduce((p, q) => p + q, 0);
    const right = (x0 + a * s) / (1 + 4 * a);
    return r.mc(`One Jacobi diffusion update with a = ${a}, x0 = ${x0} and neighbours ${nb.join(', ')}. What is the new x, (x0 + a·sum) / (1 + 4a)?`, n(right, 3),
      [n((x0 + a * s) / (4 * a), 3), n(x0 + a * s, 3), n((x0 + s) / (1 + 4 * a), 3), n(right + 0.5, 3), n(s / 4, 3) === n(right, 3) ? n(right - 0.5, 3) : n(s / 4, 3)],
      `(${x0} + ${a} × ${s}) / ${1 + 4 * a}. Dividing by 1 + 4a is what keeps the implicit step stable.`);
  });

  at('water', 'FLIP water: one frame, step by step');
  gen('flip-blend', (r) => {
    const v = r.int(5, 20) / 10, before = r.int(5, 20) / 10, after = r.int(5, 20) / 10, ratio = r.pick([0.9, 0.95, 0.8]);
    const flip = v + (after - before), right = ratio * flip + (1 - ratio) * after;
    return r.mc(`A particle had velocity ${v}. The grid had ${before} before the solve and ${after} after. What does a ${ratio} FLIP blend give?`, n(right, 3),
      [n(flip, 3), n(after, 3), n(ratio * after + (1 - ratio) * flip, 3), n(v, 3), n(right + 0.1, 3), n(right - 0.1, 3), n(right + 0.2, 3), n(right - 0.2, 3)],
      `FLIP adds the change: ${v} + ${n(after - before)} = ${n(flip)}. PIC copies ${after}. Blend: ${ratio} × FLIP + ${n(1 - ratio)} × PIC.`);
  });

  at('water', 'Water and air: free surfaces');
  gen('cell-label', (r) => {
    const h = r.pick([0.1, 0.05, 0.125]), x = (r.int(1, 19) * 5 + 1) / 100;
    const i = Math.floor(x / h);
    return r.mc(`Cells are h = ${h} wide. A particle sits at x = ${x}. Which column becomes FLUID?`, `Column ${i}`,
      [`Column ${i + 1}`, `Column ${Math.round(x / h)}` === `Column ${i}` ? `Column ${i - 1 < 0 ? i + 2 : i - 1}` : `Column ${Math.round(x / h)}`, `Column ${Math.floor(x * h * 100)}`, `Column ${i + 2}`, `Column ${i + 3}`, `Column ${i + 4}`],
      `(int)(${x} / ${h}) = ${i}. Any air cell holding a particle becomes fluid this frame.`);
  });

  at('water', 'SPH: Smoothed Particle Hydrodynamics');
  gen('sph-pressure', (r) => {
    const k = r.int(1, 5), rho0 = 1000, rho = rho0 + r.int(-8, 15) * 10;
    const p = k * (rho - rho0);
    return r.mc(`SPH uses p = k(ρ − ρ₀) with k = ${k} and ρ₀ = 1000. A particle has ρ = ${rho}. What is p?`, n(p),
      [n(k * rho), n(rho - rho0), n(-p) === n(p) ? '1' : n(-p), n(k * (rho + rho0)), n(p + k * 10)],
      `${k} × (${rho} − 1000). Positive pushes neighbours apart; negative pulls them in.`);
  });
  gen('pairs', (r) => {
    const m = r.pick([100, 500, 1000, 2000, 5000]);
    const f = (x) => x.toLocaleString('en-GB');
    return r.mc(`An all-pairs neighbour search over ${f(m)} particles checks how many distinct pairs?`, f(m * (m - 1) / 2),
      [f(m * m), f(m * (m - 1)), f(m), f(9 * m)],
      `n(n − 1)/2. A spatial grid checks only nearby cells instead.`);
  });

  at('board', 'Memory: SRAM, PSRAM, budgets');
  gen('grid-bytes', (r) => {
    const N = r.pick([32, 64, 96, 128]), k = r.int(3, 8);
    const b = (N + 2) ** 2 * 4 * k;
    return r.mc(`${k} float fields, each (N + 2)² with N = ${N}. About how many KB is that (1 KB = 1024 B)?`, `${n(b / 1024, 1)} KB`,
      [`${n((N * N * 4 * k) / 1024, 1)} KB`, `${n(b / 1000, 1)} KB`, `${n(b / 1024 / 4, 1)} KB`, `${n((b * 2) / 1024, 1)} KB`],
      `${N + 2}² × 4 bytes × ${k} = ${b.toLocaleString('en-GB')} bytes.`);
  });

  at('board', 'Drawing water on the round AMOLED');
  gen('strip-bytes', (r) => {
    const rows = r.pick([10, 20, 30, 40, 60]);
    const b = 466 * rows * 2;
    return r.mc(`A strip is 466 pixels wide and ${rows} rows high, in RGB565. How many bytes is it?`, b.toLocaleString('en-GB'),
      [(466 * rows).toLocaleString('en-GB'), (466 * rows * 3).toLocaleString('en-GB'), (466 * rows * 4).toLocaleString('en-GB'), (466 * 466 * 2).toLocaleString('en-GB')],
      'RGB565 packs a pixel into 16 bits, 2 bytes.');
  });
  gen('rgb565', (r) => {
    const R = r.int(0, 255), G = r.int(0, 255), B = r.int(0, 255);
    const c = ((R & 0xf8) << 8) | ((G & 0xfc) << 3) | (B >> 3);
    const hex = (x) => (x & 0xffff).toString(16).toUpperCase().padStart(4, '0');
    return r.out('What does this print?', `int r = ${R}, g = ${G}, b = ${B};
uint16_t c = ((r & 0xF8) << 8)
           | ((g & 0xFC) << 3) | (b >> 3);
printf("%04X", c);`, hex(c), [hex(((B & 0xf8) << 8) | ((G & 0xfc) << 3) | (R >> 3)), hex(((R & 0xf8) << 8) | ((G & 0xf8) << 2) | (B >> 3)), hex(c ^ 0x0020), hex(c ^ 0x0800), hex(c ^ 0x0001)],
      'Red keeps its top 5 bits in bits 11–15, green its top 6 in bits 5–10, blue its top 5 in bits 0–4.');
  });

  at('board', 'Compute: cores, floats, fixed-point, SIMD');
  gen('q16-mul', (r) => {
    const a = r.int(1, 12) / 4, b = r.int(1, 12) / 4;
    const A = a * 65536, B = b * 65536, C = (A * B) / 65536;
    return r.out('Two Q16.16 numbers are multiplied. What does this print?', `int32_t a = ${A}, b = ${B};
int32_t c = (int32_t)(((int64_t)a * b) >> 16);
printf("%d", c);`, C, [C / 65536, A * B > 2 ** 40 ? C * 2 : A * B, C * 2, (C / 2) | 0, C + 65536],
      `a is ${a} and b is ${b}. The product has 32 fraction bits; shifting by 16 leaves ${a * b} in Q16.16, which is ${C}.`);
  });

  at('board', 'Tilt and spin: forces in the device’s frame');
  gen('tilt-forces', (r) => {
    const kind = r.pick(['centrifugal', 'coriolis', 'gravity']);
    if (kind === 'gravity') {
      const deg = r.pick([0, 30, 45, 60, 90]);
      const g = 9.81 * Math.sin((deg * Math.PI) / 180);
      return r.mc(`The screen makes ${deg}° with the table. What is the in-plane gravity, 9.81 · sin θ, in m/s²?`, n(g),
        [n(9.81 * Math.cos((deg * Math.PI) / 180)) === n(g) ? n(g + 1) : n(9.81 * Math.cos((deg * Math.PI) / 180)), n(9.81), n(g / 2) === n(g) ? n(4.91) : n(g / 2), n((9.81 * deg) / 90) === n(g) ? n(g + 2) : n((9.81 * deg) / 90)].filter((x) => x !== n(g)).concat(['1', '3']),
        'Lying flat gives 0 in the screen plane; standing upright gives the full 9.81.');
    }
    const w = r.int(1, 5), x = kind === 'centrifugal' ? r.pick([0.01, 0.02, 0.05]) : r.pick([0.1, 0.2]);
    const right = kind === 'centrifugal' ? w * w * x : 2 * w * x;
    return r.mc(kind === 'centrifugal' ? `Spin ω = ${w} rad/s, water ${x} m from the centre. What is the centrifugal acceleration ω²r, in m/s²?` : `Spin ω = ${w} rad/s, water moving at ${x} m/s. What is the Coriolis size 2ωv, in m/s²?`,
      n(right, 3), [n(kind === 'centrifugal' ? w * x : w * x, 3), n(right * 2, 3), n(kind === 'centrifugal' ? 2 * w * x : w * w * x, 3), n(right / 2, 3), n(right + 0.1, 3)],
      kind === 'centrifugal' ? 'It points outward and grows with the square of the spin.' : 'It pushes sideways to the motion, so it only acts on moving water.');
  });

  at('view3d', '3D grids, cost, rendering');
  gen('grid3-mb', (r) => {
    const N = r.pick([16, 32, 48, 64, 96]), k = r.int(4, 8);
    const b = N ** 3 * 4 * k;
    return r.mc(`${k} float fields at N = ${N} in 3D (ignore the border). About how many MB is that (1 MB = 1,048,576 B)?`, `${n(b / 1048576, 2)} MB`,
      [`${n((N * N * 4 * k) / 1048576, 2)} MB`, `${n(b / 1e6, 2)} MB` === `${n(b / 1048576, 2)} MB` ? `${n(b / 1048576 + 1, 2)} MB` : `${n(b / 1e6, 2)} MB`, `${n((b * 8) / 1048576, 2)} MB`, `${n(b / 1048576 / 8, 2)} MB`],
      `${N}³ × 4 bytes × ${k} = ${b.toLocaleString('en-GB')} bytes. Doubling N multiplies it by 8.`);
  });

  at('view3d', 'Vectors, dot and cross products for light');
  gen('cross', (r) => {
    const a = [r.int(-3, 3), r.int(-3, 3), r.int(-3, 3)], b = [r.int(-3, 3), r.int(-3, 3), r.int(-3, 3)];
    const c = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    const v = (p) => `(${p.map((x) => n(x)).join(', ')})`;
    return r.mc(`What is ${v(a)} × ${v(b)}?`, v(c),
      [v(c.map((x) => -x)) === v(c) ? v([c[0] + 1, c[1], c[2]]) : v(c.map((x) => -x)), v([a[0] * b[0], a[1] * b[1], a[2] * b[2]]), v([c[1], c[0], c[2]]) === v(c) ? v([c[0], c[1] + 1, c[2]]) : v([c[1], c[0], c[2]]), v([c[0], c[1], c[2] + 1])],
      '(a_y b_z − a_z b_y, a_z b_x − a_x b_z, a_x b_y − a_y b_x). The result is perpendicular to both.');
  });
  gen('length3', (r) => {
    const [x, y, z, l] = r.pick([[3, 4, 12, 13], [2, 3, 6, 7], [1, 4, 8, 9], [2, 6, 9, 11], [4, 4, 7, 9], [6, 6, 7, 11], [2, 10, 11, 15]]);
    return r.mc(`What is the length of (${x}, ${y}, ${z})?`, l, [x + y + z, l + 1, Math.max(x, y, z), l * l],
      `√(${x}² + ${y}² + ${z}²) = √${l * l} = ${l}.`);
  });

  at('view3d', 'Cameras, rays and perspective');
  gen('project', (r) => {
    const x = r.int(-6, 6), y = r.int(-6, 6), z = r.pick([2, 4, 5, 8]), f = r.pick([1, 2]);
    const v = (p, q) => `(${n(p, 3)}, ${n(q, 3)})`;
    return r.mc(`Focal length ${f}. Where does the point (${n(x)}, ${n(y)}, ${z}) land on the screen?`, v((f * x) / z, (f * y) / z),
      [v(x, y), v((x * z) / f, (y * z) / f), v(x / z, y / z) === v((f * x) / z, (f * y) / z) ? v(x / z + 1, y / z) : v(x / z, y / z), v((f * y) / z, (f * x) / z) === v((f * x) / z, (f * y) / z) ? v((f * x) / z, (f * y) / z + 1) : v((f * y) / z, (f * x) / z), v((f * x) / z + 1, (f * y) / z), v((f * x) / z, (f * y) / z - 1)],
      `Multiply by the focal length and divide by depth: ${f} × ${n(x)} / ${z} and ${f} × ${n(y)} / ${z}.`);
  });

  at('light', 'Water colour, depth and foam');
  gen('beer', (r) => {
    const s = r.pick([0.05, 0.1, 0.2, 0.45, 0.9]), d = r.pick([1, 2, 4, 5]);
    const left = Math.exp(-s * d);
    const p = (x) => `${n(100 * x, 1)}%`;
    return r.mc(`Light crosses ${d} cm of water with σ = ${s} per cm. What fraction is left, e^(−σd)?`, p(left),
      [p(1 - s * d > 0 ? 1 - s * d : left / 2), p(Math.exp(-s)), p(Math.exp(-d)), p(s * d > 1 ? left * 1.5 : s * d), p(left + 0.1)],
      `e^(−${n(s * d)}) ≈ ${n(left, 3)}. Red has the biggest σ, so deep water looks blue-green.`);
  });

  at('light', 'Shading: diffuse light, highlights, gamma');
  gen('diffuse', (r) => {
    const kd = r.pick([0.5, 0.6, 0.8, 1]), ka = r.pick([0, 0.05, 0.1]), dot = r.pick([-0.5, -0.2, 0.25, 0.5, 0.8, 1]);
    const lin = ka + kd * Math.max(0, dot);
    return r.mc(`ka = ${ka}, kd = ${kd} and n·l = ${n(dot)}. What is ambient + diffuse, clamping n·l at 0?`, n(lin, 3),
      [n(ka + kd * dot, 3) === n(lin, 3) ? n(lin + 0.1, 3) : n(ka + kd * dot, 3), n(kd * Math.abs(dot), 3) === n(lin, 3) ? n(lin + 0.2, 3) : n(kd * Math.abs(dot), 3), n(ka + kd, 3), n(lin ** (1 / 2.2), 3) === n(lin, 3) ? n(lin + 0.3, 3) : n(lin ** (1 / 2.2), 3)],
      'Surfaces facing away get no diffuse light, not negative light; ambient keeps them from going pure black.');
  });
  gen('gamma', (r) => {
    const x = r.pick([0.1, 0.18, 0.25, 0.5, 0.75]);
    return r.mc(`A pixel is ${x} in linear light. About what value goes to the screen after gamma 2.2, x^(1/2.2)?`, n(x ** (1 / 2.2), 2),
      [n(x, 2), n(x ** 2.2, 2), n(x * 2.2, 2) === n(x ** (1 / 2.2), 2) ? n(x * 2, 2) : n(x * 2.2, 2), n(Math.sqrt(x) + 0.1, 2)],
      'Screens expect gamma-encoded values, so lighting is done in linear light and encoded once at the end.');
  });

  at('light', 'Reflection, refraction and Fresnel');
  gen('schlick', (r) => {
    const c = r.pick([0, 0.1, 0.2, 0.3, 0.5, 0.7, 0.9, 1]), f0 = 0.02;
    const F = f0 + (1 - f0) * (1 - c) ** 5;
    return r.mc(`Schlick’s F = F₀ + (1 − F₀)(1 − cos θ)⁵ with F₀ = 0.02. What is F when cos θ = ${c}?`, n(F, 3),
      [n(f0 + (1 - f0) * c ** 5, 3), n((1 - c) ** 5, 3) === n(F, 3) ? n(F + 0.1, 3) : n((1 - c) ** 5, 3), n(1 - F, 3), n(f0 + (1 - f0) * (1 - c), 3) === n(F, 3) ? n(F + 0.2, 3) : n(f0 + (1 - f0) * (1 - c), 3)],
      'Head-on (cos θ = 1) water reflects 2%; at grazing angles it reflects almost everything.');
  });
  gen('critical', (r) => {
    const [name, idx] = r.pick([['water', 1.33], ['glass', 1.5], ['diamond', 2.42], ['ice', 1.31]]);
    const deg = (Math.asin(1 / idx) * 180) / Math.PI;
    return r.mc(`Light goes from ${name} (n = ${idx}) into air. About what is the critical angle, arcsin(1/n)?`, `${n(deg, 1)}°`,
      [`${n(90 - deg, 1)}°`, `${n((Math.acos(1 / idx) * 180) / Math.PI + 3, 1)}°`, `${n(deg / 2, 1)}°`, `${n((Math.atan(1 / idx) * 180) / Math.PI, 1)}°`],
      'Beyond this angle no light leaves: total internal reflection.');
  });

  at('light', 'Fitting a renderer on the ESP32-S3');
  gen('pipeline-fps', (r) => {
    const a = r.pick([15, 20, 25, 30, 40]), b = r.pick([10, 15, 20, 25, 35]);
    const fps = (x) => n(1000 / x, 1);
    return r.mc(`Simulating takes ${a} ms and rendering ${b} ms. With one core doing the sim and the other the render, side by side, about what frame rate is that?`,
      `${fps(Math.max(a, b))} fps`, [`${fps(a + b)} fps`, `${fps(Math.min(a, b))} fps`, `${fps((a + b) / 2)} fps` === `${fps(Math.max(a, b))} fps` ? `${fps(Math.max(a, b) + 10)} fps` : `${fps((a + b) / 2)} fps`, `${n(1000 / a + 1000 / b, 1)} fps`],
      'The slower stage sets the pace. On one core the times would add up.');
  });

  at('clang', 'Headers, macros and finding C bugs');
  gen('int-div', (r) => {
    const a = r.int(1, 5), b = a + r.int(1, 4), x = r.int(2, 9);
    const fl = (v) => v.toFixed(1);
    return r.out('What does this print?', `float x = ${x};
printf("%.1f %.1f", ${a} / ${b} * x, ${a}.0f / ${b} * x);`, `${fl(0)} ${fl(Math.fround(Math.fround(a / b) * x))}`,
      [`${fl((a / b) * x)} ${fl((a / b) * x)}`, `${fl(0)} ${fl(0)}`, `${fl(a / b)} ${fl((a / b) * x)}`, `${fl(x)} ${fl((a / b) * x)}`],
      `\`${a} / ${b}\` is integer division, which is 0. With \`${a}.0f\` the division happens in float.`);
  });
  gen('macro', (r) => {
    const a = r.int(1, 5), b = r.int(1, 5), kind = r.int(0, 1);
    const text = kind ? `SQ(${a} + ${b})` : `${a * 10} / SQ(${b + 1})`;
    const right = kind ? a + b * a + b : Math.trunc(Math.trunc((a * 10) / (b + 1)) * (b + 1));
    const proper = kind ? (a + b) ** 2 : Math.trunc((a * 10) / (b + 1) ** 2);
    return r.out('What does this print?', `#define SQ(x) x * x
printf("%d", ${text});`, right, [proper === right ? right + 1 : proper, right + a, right * 2, right - 1],
      kind ? `The macro pastes text: ${a} + ${b} * ${a} + ${b} = ${right}.` : `The macro pastes text: ${a * 10} / ${b + 1} * ${b + 1}, worked left to right.`);
  });

  at('clang', 'Pointers, arrays and out-parameters');
  gen('ptr-arith', (r) => {
    const len = r.int(4, 6), off = r.int(1, 2), k = r.int(0, len - off - 1);
    const a = Array.from({ length: len }, (_, i) => (i + 1) * r.pick([2, 3]));
    return r.out('What does this print?', `float a[${len}] = {${a.join(', ')}};
float *p = a + ${off};
printf("%zu ", sizeof a / sizeof *a);
printf("%.0f", p[${k}]);`, `${len} ${a[off + k]}`,
      [`${len * 4} ${a[off + k]}`, `${len} ${a[k]}`, `${len} ${a[off + k - 1] ?? a[off + k + 1]}`, `8 ${a[off + k]}`, `${len} ${a[off + k] + 1}`, `${len - off} ${a[off + k]}`],
      `sizeof the array is ${len * 4} bytes, or ${len} floats. p starts at a[${off}], so p[${k}] is a[${off + k}].`);
  });

  at('tools', 'Reading the QMI8658 motion sensor');
  gen('int16-le', (r) => {
    const v = r.int(-32000, 32000);
    const u = v & 0xffff, lo = u & 0xff, hi = u >> 8;
    const h = (x) => '0x' + x.toString(16).toUpperCase().padStart(2, '0');
    const swapped = (lo << 8) | hi, sv = swapped >= 32768 ? swapped - 65536 : swapped;
    return r.out('Two bytes arrive low byte first. What does this print?', `uint8_t lo = ${h(lo)}, hi = ${h(hi)};
int16_t v = (int16_t)(lo | (hi << 8));
printf("%d", v);`, v, [u === v ? v - 65536 : u, sv === v ? v + 1 : sv, -v === v ? 1 : -v, lo + hi],
      `Little endian puts the low byte first: 0x${u.toString(16).toUpperCase().padStart(4, '0')}${v < 0 ? `, which as a signed 16-bit value is ${u} − 65536` : ''}.`);
  });
  gen('acc-scale', (r) => {
    const [g, lsb] = r.pick([[2, 16384], [4, 8192], [8, 4096], [16, 2048]]);
    const raw = r.pick([lsb / 2, lsb, lsb * 1.5, -lsb, 2 * lsb].filter((x) => Math.abs(x) <= 32767));
    const ms = (raw * 9.81) / lsb;
    return r.mc(`At ±${g} g, 1 g is ${lsb} counts. The accelerometer reads ${raw}. What is that in m/s²?`, n(ms),
      [n((raw * 9.81) / 32768), n(raw / lsb), n((raw * 9.81 * g) / lsb), n(-ms)],
      `${raw} / ${lsb} = ${n(raw / lsb)} g, times 9.81.`);
  });
})();
