// Practice-only generators for the Workshop: fresh numbers each time.
(() => {
  const n = (x, d = 3) => String(+(+x).toFixed(d)).replace('-', '−');
  const f = (x) => x.toLocaleString('en-GB');

  at('b-particles', 'Code: a circle every frame, with fps');
  gen('strips', (r) => {
    const rows = r.pick([16, 20, 24, 30, 32, 40, 48, 50, 60, 64]);
    const full = Math.floor(466 / rows), last = 466 - full * rows;
    const count = Math.ceil(466 / rows);
    return r.mc(`A 466-row screen is sent in strips of ${rows} rows. How many strips are there, and how tall is the last?`,
      last ? `${count}, the last ${last} rows` : `${count}, all full`, [`${full}, all full`, `${count}, all full`, `${count + 1}, the last ${last || 1} rows`, `${n(466 / rows, 2)}, all full`, `${count - 1}, all full`],
      `${466} = ${full} × ${rows}${last ? ` + ${last}` : ''}. Clamp the last strip so it does not run off the screen.`);
  });
  gen('fps-us', (r) => {
    const fps = r.pick([10, 12, 16, 20, 25, 40, 50]);
    const us = 1e6 / fps;
    return r.mc(`\`esp_timer_get_time()\` rises by ${f(us)} between frames. What is the frame rate?`, `${fps} fps`,
      [`${n(us / 1000, 1)} fps`, `${n(1e3 / fps, 1) === String(fps) ? fps + 1 : n(1e3 / fps, 1)} fps`, `${fps * 10} fps`, `${n(fps / 10, 1)} fps`, `${fps * 2} fps`, `${fps / 2} fps`],
      `It counts microseconds: ${f(us)} µs is ${n(us / 1e6)} s, and 1 / ${n(us / 1e6)} = ${fps}.`);
  });

  at('b-particles', 'Code: particles under gravity');
  gen('fall-steps', (r) => {
    const g = r.pick([10, 5, 2]), dt = r.pick([0.1, 0.5]), k = r.int(2, 4);
    let v = 0, y = 0;
    for (let i = 0; i < k; i++) {
      v += g * dt;
      y += v * dt;
    }
    let v2 = 0, y2 = 0;
    for (let i = 0; i < k; i++) {
      y2 += v2 * dt;
      v2 += g * dt;
    }
    const fx = (x) => x.toFixed(2);
    return r.out('Velocity is updated first, then position. What does this print?', `float y = 0, v = 0, dt = ${dt}f;
for (int i = 0; i < ${k}; i++) {
  v += ${g} * dt;
  y += v * dt;
}
printf("%.2f %.2f", v, y);`, `${fx(v)} ${fx(y)}`, [`${fx(v)} ${fx(y2)}`, `${fx(v)} ${fx(0.5 * g * (k * dt) ** 2)}` === `${fx(v)} ${fx(y)}` ? `${fx(v)} ${fx(y + 1)}` : `${fx(v)} ${fx(0.5 * g * (k * dt) ** 2)}`, `${fx(g * dt)} ${fx(y)}`, `${fx(v)} ${fx(y * 2)}`],
      `v gains ${n(g * dt)} each step. Moving with the new v (semi-implicit Euler) runs slightly ahead of the exact ½gt² = ${n(0.5 * g * (k * dt) ** 2)}.`);
  });
  gen('gravity-angle', (r) => {
    const deg = r.pick([0, 30, 60, 90, 180]), g = 9.81;
    const t = (deg * Math.PI) / 180, gx = g * Math.sin(t), gy = g * Math.cos(t);
    const v = (a, b) => `(${n(a, 2)}, ${n(b, 2)})`;
    return r.mc(`Gravity comes from angle θ as g_x = g sin θ and g_y = g cos θ, with g = 9.81. What is (g_x, g_y) for θ = ${deg}°?`, v(gx, gy),
      [v(gy, gx) === v(gx, gy) ? v(gx, -gy) : v(gy, gx), v(g * Math.sin(deg), g * Math.cos(deg)), v(-gx, -gy) === v(gx, gy) ? v(gx + 1, gy) : v(-gx, -gy), v(gx, gy + 9.81)],
      `${deg}° is ${n(t, 3)} radians; \`sinf\` and \`cosf\` take radians, so convert first.`);
  });

  at('b-particles', 'Code: the round tank wall');
  gen('wall-velocity', (r) => {
    const vx = r.int(-4, 4), vy = r.int(-4, 4), axis = r.int(0, 1), sign = r.pick([1, -1]);
    const nrm = axis ? [0, sign] : [sign, 0];
    const s = vx * nrm[0] + vy * nrm[1];
    const out = s > 0 ? [vx - s * nrm[0], vy - s * nrm[1]] : [vx, vy];
    const v = (p) => `(${n(p[0])}, ${n(p[1])})`;
    return r.mc(`At the wall, v = ${v([vx, vy])} and the outward normal is ${v(nrm)}. What is v after the wall step?`, v(out),
      [v(s > 0 ? [vx, vy] : [vx - s * nrm[0], vy - s * nrm[1]]), v([0, 0]), v([vx - 2 * s * nrm[0], vy - 2 * s * nrm[1]]), v(axis ? [0, vy] : [vx, 0]), v([-vx, -vy]), v([vx + 1, vy]), v([vx, vy - 1]), v([vx - 1, vy + 1])],
      s > 0 ? `s = v·n = ${s} > 0, so subtract s·n. The part along the wall stays.` : `s = v·n = ${n(s)}, so it already moves inward or along the wall, and is left alone.`);
  });

  at('b-particles', 'Code: divergence and its tests');
  gen('div-test', (r) => {
    const N = r.pick([8, 16, 32, 64]), i = r.int(1, 8);
    const x = (i - 0.5) / N;
    return r.mc(`A test fills u = x², v = 0 at cell centres x = (i − 0.5)h with N = ${N}. What divergence should cell i = ${i} show?`, `${2 * i - 1}/${N}`,
      [`${2 * i}/${N}`, `${(2 * i - 1) ** 2}/${4 * N * N}`, `${2 * i}`, `${2 * i - 1}/${2 * N}`, '0'],
      `The divergence of (x², 0) is 2x, and the centre of cell ${i} is at x = ${2 * i - 1}/${2 * N}. Central differences are exact for a parabola.`);
  });

  at('b-particles', 'Code: choosing dt with CFL');
  gen('substeps', (r) => {
    const frame = r.pick([1 / 30, 1 / 60, 1 / 20]), h = r.pick([1 / 32, 1 / 64]), vmax = r.pick([0.5, 1, 2, 3]);
    const dt = Math.min(h / vmax, 1 / 60), steps = Math.ceil(frame / dt - 1e-9);
    const fr = Math.round(1 / frame), hh = Math.round(1 / h);
    return r.mc(`Frame time 1/${fr} s, h = 1/${hh}, vmax = ${vmax}, C = 1 and dt_max = 1/60. How many equal substeps does the frame need?`, steps,
      [Math.max(1, Math.floor(frame / dt)) === steps ? steps + 1 : Math.max(1, Math.floor(frame / dt)), Math.ceil(frame / (h * vmax)), steps + 2, Math.max(1, steps - 1) === steps ? steps + 3 : Math.max(1, steps - 1), steps + 3, steps * 3],
      `dt = min(C·h/vmax, dt_max) = ${n(dt, 5)} s, and ceil(${n(frame, 5)} / ${n(dt, 5)}) = ${steps}.`);
  });

  at('b-stam', 'Code: advect()');
  gen('dt0', (r) => {
    const N = r.pick([32, 64, 128]), dt = r.pick([1 / 64, 1 / 32, 0.01, 0.02]), u = r.pick([0.5, 1, 2]), i = r.int(5, 20);
    const x = i - dt * N * u;
    return r.mc(`advect() uses dt0 = dt · N. With N = ${N}, dt = ${n(dt, 5)} and u = ${u} at cell i = ${i}, where does it trace back to?`, n(x),
      [n(i - dt * u), n(i + dt * N * u), n(i - N * u), n(x - 1), n(x + 0.5)],
      `dt0 = ${n(dt * N)}, so x = ${i} − ${n(dt * N)} × ${u}. Clamp to [0.5, N + 0.5] before indexing.`);
  });

  at('b-stam', 'Code: set_bnd(), lin_solve() and diffuse()');
  gen('diffuse-a', (r) => {
    const dt = r.pick([0.1, 0.05, 0.02]), diff = r.pick([0.0001, 0.001, 0.01]), N = r.pick([16, 32, 64]);
    const a = dt * diff * N * N;
    return r.mc(`diffuse() sets a = dt · diff · N². With dt = ${dt}, diff = ${diff} and N = ${N}, what are a and the divisor c = 1 + 4a?`,
      `a = ${n(a, 4)}, c = ${n(1 + 4 * a, 4)}`, [`a = ${n(a, 4)}, c = ${n(1 + a, 4)}`, `a = ${n(dt * diff * N, 4)}, c = ${n(1 + 4 * dt * diff * N, 4)}`, `a = ${n(a, 4)}, c = ${n(4 * a, 4)}`, `a = ${n(a * 4, 4)}, c = ${n(1 + 16 * a, 4)}`],
      `${dt} × ${diff} × ${N * N} = ${n(a, 4)}. Each cell becomes (x0 + a·neighbours) / (1 + 4a).`);
  });

  at('b-stam', 'Code: project() and the divergence test');
  gen('stam-div', (r) => {
    const N = r.pick([4, 8, 10, 16]), u1 = r.int(-3, 6), u0 = r.int(-3, 6), v1 = r.int(-3, 6), v0 = r.int(-3, 6);
    const h = 1 / N, div = -0.5 * h * (u1 - u0 + v1 - v0);
    return r.mc(`Stam’s project() sets div = −0.5 · h · (u(i+1) − u(i−1) + v(j+1) − v(j−1)), with h = 1/N. N = ${N}, u(i+1) = ${u1}, u(i−1) = ${u0}, v(j+1) = ${v1}, v(j−1) = ${v0}. What is div?`,
      n(div, 4), [n(-div, 4) === n(div, 4) ? '1' : n(-div, 4), n(u1 - u0 + v1 - v0, 4), n(-0.5 * N * (u1 - u0 + v1 - v0), 4), n(-0.5 * h * (u1 + u0 + v1 + v0), 4), n(div + 0.125, 4), n(div - 0.125, 4), n(div * 2, 4)],
      `The bracket is ${u1 - u0 + v1 - v0}; times −0.5 × 1/${N}.`);
  });

  at('b-flip', 'Code: the staggered grid and cell labels');
  gen('face-arrays', (r) => {
    const g = r.pick([16, 32, 48, 64, 100]);
    return r.mc(`A staggered grid has ${g} × ${g} cells. How many u and v values are there?`, `u: ${f((g + 1) * g)}, v: ${f(g * (g + 1))}`,
      [`u: ${f(g * g)}, v: ${f(g * g)}`, `u: ${f((g + 1) ** 2)}, v: ${f((g + 1) ** 2)}`, `u: ${f((g + 2) ** 2)}, v: ${f((g + 2) ** 2)}`, `u: ${f(2 * g * g)}, v: ${f(2 * g * g)}`],
      `u sits on vertical faces: ${g + 1} columns of ${g}. v sits on horizontal faces: ${g} columns of ${g + 1}.`);
  });

  at('b-flip', 'Code: particles to grid and back (FLIP/PIC)');
  gen('bilinear-w', (r) => {
    const tx = r.pick([0.1, 0.25, 0.4, 0.5, 0.75, 0.8]), ty = r.pick([0.2, 0.25, 0.5, 0.6, 0.75]);
    const corner = r.pick(['w00', 'w10', 'w01', 'w11']);
    const w = { w00: (1 - tx) * (1 - ty), w10: tx * (1 - ty), w01: (1 - tx) * ty, w11: tx * ty };
    const others = Object.keys(w).filter((k) => k !== corner).map((k) => n(w[k], 4));
    return r.mc(`tx = ${tx} and ty = ${ty}. What is the bilinear weight ${corner}?`, n(w[corner], 4),
      [...others, n(1 - w[corner], 4), n((tx + ty) / 2, 4), n(w[corner] + 0.05, 4)],
      'w00 = (1 − tx)(1 − ty), w10 = tx(1 − ty), w01 = (1 − tx)ty, w11 = tx·ty. The four always add up to 1.');
  });

  at('b-flip', 'Code: the pressure solve on fluid cells');
  gen('pressure-pr', (r) => {
    const div = r.int(-8, 8) / 10 || 0.4, st = r.int(2, 4), o = r.pick([1, 1.9]);
    const pr = (-div / st) * o;
    return r.mc(`A cell has outflow div = ${n(div)}, ${st} open faces and over_relax = ${o}. What is pr = −div / st × over_relax?`, n(pr, 4),
      [n((div / st) * o, 4), n((-div / 4) * o, 4) === n(pr, 4) ? n(pr / 2, 4) : n((-div / 4) * o, 4), n(-div * o, 4), n(-div / st, 4) === n(pr, 4) ? n(pr * 2, 4) : n(-div / st, 4), n(pr + 0.1, 4)],
      `Each open face then moves by ±s·pr, which cancels the outflow (and over-relaxation speeds it up).`);
  });

  at('b-flip', 'Code: keeping the water’s volume');
  gen('push-apart', (r) => {
    const rad = r.pick([0.01, 0.02, 0.005]), d = +(rad * r.pick([1.2, 1.5, 1.6, 1.8])).toFixed(4);
    const each = (2 * rad - d) / 2;
    return r.mc(`Two particles of radius ${rad} are ${d} apart. How far does each move to stop overlapping?`, n(each, 5),
      [n(2 * rad - d, 5), n(rad - d / 4, 5) === n(each, 5) ? n(each * 3, 5) : n(rad - d / 4, 5), n(d / 2, 5), n(rad / 2, 5) === n(each, 5) ? n(each * 4, 5) : n(rad / 2, 5)],
      `They should be 2r = ${2 * rad} apart, so the overlap is ${n(2 * rad - d, 5)}, split half each.`);
  });

  at('b-board', 'Code: the QMI8658 driver');
  gen('gyro-scale', (r) => {
    const raw = r.pick([64, 320, 640, 1280, 1920, 3200]);
    const deg = raw / 64, rad = (deg * Math.PI) / 180;
    return r.mc(`At ±512 °/s the gyro gives 64 counts per °/s. A reading is ${raw}. What is ω in rad/s?`, n(rad),
      [n(deg), n(raw * Math.PI / 180), n((deg * 180) / Math.PI, 1), n(rad * 2)],
      `${raw} / 64 = ${deg} °/s, times π/180.`);
  });

  at('b-board', 'Code: tilt and spin forces in the sim');
  gen('alpha', (r) => {
    const w0 = r.int(0, 20) / 10, dw = r.pick([0.1, 0.2, 0.5, -0.2, -0.5]), dt = r.pick([0.02, 0.04, 0.05, 0.1]);
    const a = dw / dt;
    return r.mc(`Filtered ω goes from ${w0} to ${n(w0 + dw)} rad/s in ${dt} s. What is α?`, `${n(a)} rad/s²`,
      [`${n(dw)} rad/s²`, `${n(dw * dt, 4)} rad/s²`, `${n(-a)} rad/s²`, `${n((w0 + dw) / dt)} rad/s²`],
      `α = (ω − ω_prev) / Δt = ${n(dw)} / ${dt}.`);
  });

  at('b-board', 'Code: the FLIP sim on the board');
  gen('snapshot', (r) => {
    const p = r.pick([500, 1000, 2000, 4000]), k = r.pick([2, 4]);
    return r.mc(`${f(p)} particles have px, py, vx and vy as floats. How many bytes does a snapshot of ${k === 2 ? 'only the positions' : 'all four arrays'} take?`,
      f(p * k * 4), [f(p * (6 - k) * 4), f(p * k), f(p * k * 8), f(p * 4)],
      `${f(p)} × ${k} floats × 4 bytes. Copying only what drawing needs keeps the lock short.`);
  });

  at('b-board', 'Code: simulate on one core, render on the other');
  gen('triple', (r) => {
    const g = r.pick([24, 32, 40, 48]);
    const b = g ** 3 * 4 * 3;
    return r.mc(`A ${g}³ density grid of floats is kept three times for triple buffering. About how many KB is that (1 KB = 1024 B)?`, `${n(b / 1024, 1)} KB`,
      [`${n(b / 3 / 1024, 1)} KB`, `${n((g * g * 4 * 3) / 1024, 1)} KB`, `${n(b / 1000, 1)} KB`, `${n((b * 2) / 1024, 1)} KB`],
      `${g}³ × 4 bytes × 3 = ${f(b)} bytes. That belongs in PSRAM.`);
  });

  at('b-3d', 'Code: 3D grid and trilinear transfers');
  gen('trilinear', (r) => {
    const tx = r.pick([0.25, 0.5, 0.75]), ty = r.pick([0.25, 0.5, 0.75]), tz = r.pick([0.25, 0.5, 0.75]);
    const w = (1 - tx) * (1 - ty) * (1 - tz), w111 = tx * ty * tz;
    return r.mc(`tx = ${tx}, ty = ${ty} and tz = ${tz}. What is w000 = (1 − tx)(1 − ty)(1 − tz)?`, n(w, 5),
      [n(w111, 5) === n(w, 5) ? n(w * 2, 5) : n(w111, 5), n(1 - tx - ty - tz, 5), n(w + 0.125, 5), n((1 - tx) * (1 - ty), 5), n(1 / 8, 5) === n(w, 5) ? n(w * 3, 5) : n(1 / 8, 5)],
      'Each axis gives a factor, and the 8 corner weights add up to 1.');
  });
  gen('faces3', (r) => {
    const g = r.pick([16, 24, 32, 40]);
    return r.mc(`G = ${g}. How many velocities sit on the x-faces, (G + 1) · G · G?`, f((g + 1) * g * g),
      [f(g ** 3), f((g + 1) ** 3), f(3 * (g + 1) * g * g), f((g + 2) ** 3)],
      `${g + 1} × ${g} × ${g}: one more layer of faces than cells along x.`);
  });

  at('b-3d', 'Code: one ray per pixel');
  gen('pixel-sx', (r) => {
    const W = r.pick([100, 116, 155, 200]), px = r.int(0, W - 1);
    const sx = (2 * (px + 0.5)) / W - 1;
    return r.mc(`W = ${W}. What is s_x = 2(px + 0.5)/W − 1 for pixel px = ${px}?`, n(sx, 4),
      [n((2 * px) / W - 1, 4), n(-sx, 4) === n(sx, 4) ? n(sx + 0.01, 4) : n(-sx, 4), n((px + 0.5) / W, 4), n(sx + 2 / W, 4)],
      'The 0.5 aims at the pixel’s centre, and the result runs from about −1 on the left to about 1 on the right.');
  });

  at('b-3d', 'Code: finding the surface and its normal');
  gen('bisect', (r) => {
    const step = r.pick([0.02, 0.04, 0.05, 0.08]), k = r.int(3, 6);
    return r.mc(`A march step of ${step} is refined with ${k} bisections. How wide is the final bracket?`, n(step / 2 ** k, 6),
      [n(step / (2 * k), 6), n(step / 2 ** (k - 1), 6), n(step / 2 ** (k + 1), 6), n(step / k, 6)],
      `Each bisection halves the bracket: ${step} / 2^${k}.`);
  });

  at('b-light', 'Code: gamma, dithering, RGB565 and shadows');
  gen('levels', (r) => {
    const ch = r.pick(['red', 'green', 'blue', 'green']), top = r.int(0, 1);
    const b = ch === 'green' ? 6 : 5;
    const q = top ? `In RGB565, what is the largest value ${ch} can hold?` : `How many levels can RGB565 show for ${ch}?`;
    return r.mc(q, top ? 2 ** b - 1 : 2 ** b, top ? [2 ** b, 255, 2 ** (11 - b) - 1, 15] : [2 ** (11 - b), 256, 2 ** b - 1, 16],
      `${ch} gets ${b} bits, so 2^${b} levels. Green gets the extra bit because eyes are most sensitive to it.`);
  });

  at('b-light', 'Code: water colour by depth (and foam)');
  gen('absorb', (r) => {
    const sig = [4.5, 0.9, 0.6], d = r.pick([0.1, 0.2, 0.25, 0.5]);
    const pc = (x) => `${Math.round(100 * Math.exp(-x * d))}%`;
    const show = (s) => s.map(pc).join(', ');
    return r.mc(`σ = (4.5, 0.9, 0.6) per tank width and the path is ${d} tank widths. About how much red, green and blue is left?`, show(sig),
      [show(sig.slice().reverse()), sig.map((s) => `${Math.max(0, Math.round(100 * (1 - s * d)))}%`).join(', '), show(sig.map((s) => s / 2)), show(sig.map((s) => s * 2))],
      `Each channel keeps e^(−σd). Red fades fastest, which tints the water blue-green.`);
  });

  at('b-light', 'Code: reflect, refract and Fresnel');
  gen('tir', (r) => {
    const c = r.pick([0.1, 0.3, 0.5, 0.66, 0.7, 0.8, 0.9]), eta = r.pick([1.33, 1 / 1.33]);
    const k = 1 - eta * eta * (1 - c * c);
    const into = eta < 1;
    return r.tf(`A ray goes from ${into ? 'air into water (η = 1/1.33)' : 'water into air (η = 1.33)'} with c = −d·n = ${c}. \`refract3\` finds total internal reflection.`, k < 0,
      `k = 1 − η²(1 − c²) = ${n(k)}. ${k < 0 ? 'Negative k means no refracted ray.' : 'k is not negative, so a refracted ray exists.'}${into ? ' Going into denser water, it never happens.' : ''}`);
  });
})();
