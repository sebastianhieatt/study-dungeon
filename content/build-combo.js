// Combined questions for the Workshop: each joins two or three build steps.

// ---- Particles ----
combo(['b-particles/Code: the round', 'b-particles/Code: particles']);
mc('A particle on the wall has velocity (0, 1) and n = (0.6, 0.8). Gravity (0, 10) acts for 0.1 s, then `parts_collide` runs. What is its velocity?', '(−0.96, 0.72)',
  ['(0, 0)', '(−0.48, 0.36)', '(−1.92, −0.56)'], 'Gravity first: (0, 2). The outward part is s = 2 × 0.8 = 1.6. Subtract s·n = (0.96, 1.28) to get (−0.96, 0.72), which slides along the wall. Subtracting twice would be a bounce.');
combo(['b-particles/Code: choosing', 'b-particles/Code: particles']);
bug('The water’s speed changes with how fast it moves, though each frame should show the same amount of time. Tap the line to change.', `float dt = cfl_dt(&p, h, 1.0f, dt_max);
int n = (int)ceilf(frame / dt);
for (int s = 0; s < n; s++) {
  parts_integrate(&p, angle, g, dt);
  parts_collide(&p, R);
}`, 4, 'n was rounded up, so n steps of `dt` add up to more than one frame. Use equal steps of `frame / n`. They are never longer than `dt`, so CFL still holds.');
combo(['b-particles/Code: divergence', 'b-particles/Code: particles']);
mc('One test runs gravity at angle 0, and one checks that a swirl has divergence 0. Both pass. Yet `sinf` gets degrees, and the divergence lacks its `/ h`. What do the tests have in common?', 'The right answer is 0 where the bug is, so it cannot show',
  ['Their tolerance is too small for `float`, so they pass by luck', 'They run too few steps for the mistakes to add up to much', 'They test the Mac build, and both bugs are only on the board'],
  'sin 0 is 0 in degrees and in radians, and 0 divided by anything is 0. Add cases with another answer: 30° of tilt, and the field (x, y) with divergence 2.');
combo(['b-particles/Code: a circle', 'b-particles/Code: choosing']);
mc('`esp_timer_get_time()` rises by 40,000 over a frame. With h = 1/64, a top speed of 2, C = 1 and `dt_max` = 1/60 s, how many substeps cover the frame?', '6',
  ['5', '3', '8'], 'The timer counts microseconds, so the frame is 0.04 s. CFL gives dt = 1/128 = 0.0078 s, below `dt_max`. 0.04 / 0.0078 = 5.12, which rounds up to 6. `dt_max` alone would give 3.');

// ---- Stam code ----
combo(['b-stam/Code: project', 'b-stam/Code: set_bnd']);
bug('The end of `project()`: the divergence falls nicely, but water leaks through the left and right walls. Tap the line to change.', `u[IX(i,j)] -= 0.5f * (p[IX(i+1,j)]
              - p[IX(i-1,j)]) / h;
v[IX(i,j)] -= 0.5f * (p[IX(i,j+1)]
              - p[IX(i,j-1)]) / h;
// after the loops:
set_bnd(0, u);
set_bnd(2, v);`, 6, '`b = 0` copies the neighbour, which suits pressure. `u` is normal to the left and right walls and has to be negated there, so it needs `set_bnd(1, u)`.');
combo(['b-stam/Code: set_bnd', 'b-stam/Code: project', 'b-stam/Code: advect']);
match('Match each call to its job.', [['`lin_solve(0, p, div, 1, 4, 20)`', 'Find the pressure'], ['`lin_solve(b, x, x0, a, 1 + 4*a, 20)`', 'Spread a field out'], ['`set_bnd(2, v)`', 'Stop the flow through floor and ceiling'], ['`advect(0, dens, dens0, u, v, dt)`', 'Carry dye with the flow']],
  'One solver does two jobs, and only a and c differ. The first argument says how the walls treat the field: 0 copies, 1 and 2 mirror u and v.');
combo(['b-stam/Code: set_bnd', 'b-stam/Code: advect']);
mc('One cell holds 100 and the rest 0. `diffuse` has a = 0.025 and makes a single sweep, starting from zeros. Then `advect` moves everything one cell to the right. Where is the peak, and how high?', 'One cell right, 90.9',
  ['One cell right, 97.6', 'One cell left, 90.9', 'The same cell, 100'], 'The neighbours are still 0, so the cell becomes 100 / (1 + 4 × 0.025) = 90.9. The mistake c = 1 + a gives 97.6. Advection by a whole cell moves the value without blur.');
combo(['b-stam/Code: project', 'b-stam/Code: set_bnd']);
mc('At N = 64, 20 iterations cut the divergence 12 times. At N = 128 with the same code, they cut it only 3 times. What is going on?', 'The pressure has more cells to cross, so it needs more sweeps',
  ['`h` is now wrong, as `project()` should always use h = 1/64', 'The walls leak, as `set_bnd` covers only the first 64 cells', '`float` is too small for a grid that has so many more cells'],
  'Each sweep passes information mainly to the next cells. On a finer grid the same distance is twice as many cells, so a fixed count leaves more error behind.');

// ---- FLIP code ----
combo(['b-flip/Code: the staggered', 'b-flip/Code: the pressure']);
mc('A fluid cell has a SOLID cell on its left, and three open sides. Its faces are u left 0, u right 0.5, v(i,j) 0.1 and v(i,j+1) 0.2. With `over_relax` = 1, what is the right face after the update?', '0.3',
  ['0.35', '0.7', '0.5'], 'Outflow: 0.5 − 0 + 0.2 − 0.1 = 0.6. Only three sides are open, so pr = −0.6 / 3 = −0.2, and 0.5 − 0.2 = 0.3. Dividing by 4 would give 0.35.');
combo(['b-flip/Code: keeping', 'b-flip/Code: the pressure']);
mc('A fluid cell has outflow 0.1. Its density is 1.5, the rest density is 1.0 and the drift factor k is 1. All four sides are open and `over_relax` is 1. What does the solver do?', 'pr = 0.1: the faces push water out',
  ['pr = −0.15: the faces pull water in', 'pr = −0.025: the outflow goes to 0', 'pr = 0: too dense a cell is skipped'],
  'The drift term changes the outflow to 0.1 − 0.5 = −0.4, so pr = 0.4 / 4 = 0.1. The solver "fixes" an inflow that is not there, and that empties the over-full cell.');
combo(['b-flip/Code: particles', 'b-flip/Code: the pressure']);
bug('The FLIP part of each particle behaves as if there were no pressure at all. Tap the line that is in the wrong place.', `p2g(&g, &p);
solve_pressure(&g, 40, 1.9f, rest);
save_prev(&g);
g2p(&g, &p, 0.9f);`, 3, 'FLIP adds new minus prev. If prev is saved after the solve, the difference is 0 and the pressure never reaches the particles. Save it straight after `p2g`.');
combo(['b-flip/Code: particles', 'b-flip/Code: the staggered']);
mc('`g2p` skips faces that lie between two AIR cells. What happens if it samples them as well?', 'Particles near the surface are slowed by faces with no water',
  ['Particles near the wall pass through it, as `s` is ignored', 'Nothing: such faces always hold the same value as the water', 'Air cells turn into FLUID, as the particles now touch them'],
  'No particle gave those faces a velocity, so they hold 0 or old values. Blending them in drags surface water down. The labels tell the transfer which faces to trust.');

// ---- Board code ----
combo(['b-board/Code: the QMI8658', 'b-board/Code: tilt']);
bug('With the board upright, the water goes to the correct side when you lean it, but it sits at the top of the screen. Tap the line to change.', `imu_read(acc, gyro);
f.gx = -acc[0] * SCALE;
f.gy = acc[1] * SCALE;
f.w = gyro[2];
f.alpha = (f.w - w_prev) / dt;`, 3, 'A still accelerometer reads +9.81 on the axis that points up. Gravity is the opposite on every axis. x has its minus sign and y does not.');
combo(['b-board/Code: the QMI8658', 'b-board/Code: tilt']);
mc('You run `imu_calibrate` while the board spins at 0.5 rad/s. Then you hold it still. What does the sim think, and which force acts on water at rest?', 'It spins at −0.5 rad/s: a steady outward push',
  ['It is still: no force, as the bias has been removed', 'It spins at +0.5 rad/s: a steady push to the centre', 'It spins faster and faster: a growing Euler force'],
  'The average, 0.5, is taken as the zero point, so a still board reads 0 − 0.5. The spin is constant, so α = 0 and there is no Euler force. ω²r points outward for either sign.');
combo(['b-board/Code: the FLIP', 'b-board/Code: simulate']);
bug('Nothing tears, but the sim stands still while the picture is drawn. Tap the line that should come after the unlock.', `xSemaphoreTake(snap_lock, portMAX_DELAY);
memcpy(local, draw_px, sizeof local);
draw_strips(local);
xSemaphoreGive(snap_lock);
vTaskDelay(1);`, 3, 'The lock has to guard only the copy. Drawing uses `local`, which nobody else touches, so it can run after the unlock while the sim goes on.');
combo(['b-board/Code: simulate', 'b-board/Code: the FLIP']);
mc('You want three 32³ `float` density buffers and 2,000 particles with 6 floats each. About how much is that, and where does it go?', '431 KB: buffers in PSRAM, particles inside',
  ['176 KB: all of it fits in the internal SRAM', '431 KB: all of it fits in the internal SRAM', '47 KB: only the particles take any memory'],
  'One buffer is 32,768 × 4 = 128 KB, so three are 384 KB. The particles add 47 KB. The chip has 512 KB inside, but stacks, strips and the FLIP grid need that too.');

// ---- 3D code ----
combo(['b-3d/Code: 3D grid', 'b-3d/Code: finding']);
mc('A ray sample has `tx` = 0.25. The four corners at i0 have density 0 and the four at i0 + 1 have density 1. The surface is at 0.5. Where is the sample?', 'Density 0.25: still outside the water',
  ['Density 0.75: already inside the water', 'Density 0.5: exactly on the surface', 'Density 0.125: still outside the water'],
  'The four far weights all contain `tx`, and their ty and tz parts add up to 1. So the result is 0.25 × 1, whatever ty and tz are. Keep marching.');
combo(['b-3d/Code: 7-point', 'b-3d/Code: 3D grid']);
mc('A fluid cell lies on the solid floor of a 3D tank. Its other five neighbours are open. The outflow is 0.5 and `over_relax` is 1. How much does each face change?', 'The floor face by 0, the others by 0.1',
  ['All six faces by about 0.083', 'The floor face by 0, the others by 0.125', 'The floor face by 0.5, the others by 0'],
  'st counts the open neighbours: 5. So pr = −0.5 / 5 = −0.1. The floor face is scaled by s = 0 and stays still. Using the 2D count of 4 gives 0.125.');
combo(['b-3d/Code: finding', 'b-3d/Code: one ray']);
bug('The picture freezes at the first pixel that looks past the water. Tap the line to change.', `float t = t_enter;
while (sample_density(g, at(o, d, t)) < 0.5f)
  t += step;
*hit = at(o, d, t);
return 1;`, 2, 'Outside the grid the density is 0, so a ray that misses never reaches 0.5. The loop also has to stop at `tmax`, and the function then has to report a miss.');
combo(['b-3d/Code: one ray', 'b-3d/Code: finding']);
mc('You colour hits by `0.5 + 0.5 * n` as a test. The camera looks along (0, 0, 1). What colour should a surface that faces straight at the camera have?', '(0.5, 0.5, 0)',
  ['(0.5, 0.5, 1)', '(0, 0, −1)', '(0.5, 0.5, 0.5)'], 'Facing the camera means that n points back at it: (0, 0, −1). Then 0.5 − 0.5 = 0 in the third channel. Seeing (0.5, 0.5, 1) means that the gradient was not negated.');

// ---- Light code ----
combo(['b-light/Code: water', 'b-light/Code: reflect', 'b-light/Code: gamma']);
order('Make the final colour of a water pixel. Put the steps in order.', ['Darken the floor colour over the path in the water', 'Blend it with the reflection by Fresnel', 'Add the highlight', 'Apply the gamma table', 'Add the dither threshold', 'Cut to 5/6/5 bits and pack'],
  'Light is added and absorbed in linear values. Gamma is for the screen, so it comes after all the light. Dither has to come just before the bits are cut.');
combo(['b-light/Code: gamma', 'b-light/Code: reflect']);
bug('`to_rgb565` applies gamma. Only the reflections look washed out. Tap the line to change.', `vec3 w = absorb(floor_col, d, sigma);
vec3 c = mix(w, gamma3(sky), F);
c = vadd(c, spec);
return to_rgb565(c, x, y);`, 2, 'The sky colour gets gamma here and again at the end, which makes it too bright. Blend linear colours and encode once, as the last step.');
combo(['b-light/Code: water', 'b-light/Code: reflect']);
mc('The water is 0.3 deep. The refracted ray has cos θ = 0.75 from straight down, and σ = 2.5 for red. What fraction of red is left when the ray reaches the floor?', '0.37',
  ['0.47', '0.63', '0.24'], 'The slanted path is longer: 0.3 / 0.75 = 0.4. Then e^(−2.5 × 0.4) = e^(−1) = 0.37. Using the depth itself gives e^(−0.75) = 0.47, which is too bright.');
combo(['b-light/Code: reflect', 'b-light/Code: water']);
mc('A ray inside the water hits the surface from below at a low angle, and `refract3` returns 0. How should the pixel be coloured?', 'Reflection only, absorbed along its path',
  ['Black, as no light can get out of the water', 'Refraction only, with the last known direction', 'Half reflection and half refraction, with F = 0.5'],
  'A return of 0 means total internal reflection, so F is 1 and there is no refracted ray. The reflected ray stays in the water, so Beer–Lambert goes on along its path.');

// ---- Across floors ----
combo(['b-particles/Code: the round', 'b-flip/Code: the staggered']);
mc('The wall keeps particles within 0.49 of the centre. A cell counts as solid if its centre is over 0.5 away. A particle at the rim sits in a SOLID cell. What does `grid_label` do?', 'The cell stays SOLID, as only AIR turns into FLUID',
  ['The cell becomes FLUID, so water leaks into the corner', 'The particle is deleted, as it is outside of the tank', 'The cell becomes AIR, so its pressure is fixed at 0'],
  'A round wall cuts through square cells, so this happens at every rim. The particle is still inside the circle. It just does not open its cell, and the wall stays closed.');
combo(['b-particles/Code: choosing', 'b-board/Code: tilt', 'b-board/Code: the FLIP']);
mc('The board shows 30 fps at rest and 12 fps while you shake it hard. The particle count and the grid do not change. What explains it?', 'Faster water needs more CFL substeps per frame',
  ['The filter needs more sensor readings per frame', 'The panel takes longer to send bright moving pixels', 'The lock is held longer, as more particles move'],
  'Shaking adds force, the top speed rises, and dt = C·h / vmax falls. Each frame then runs the whole sim several times. Clamping the top speed sets a limit to the cost.');
combo(['b-stam/Code: set_bnd', 'b-stam/Code: project', 'b-flip/Code: the pressure', 'b-3d/Code: 7-point']);
match('Match each solver to the number it divides by.', [['Stam’s `project()`', '4'], ['Stam’s `diffuse()`', '1 + 4a'], ['2D FLIP cell in a corner with two solid sides', '2'], ['3D FLIP cell with open neighbours all round', '6']],
  'Each divides by how many neighbours share the work. FLIP counts only the open ones. Diffusion adds 1 for the cell’s own old value.');
combo(['b-board/Code: simulate', 'b-3d/Code: finding', 'b-light/Code: gamma']);
order('Follow one tilt through the 3D program, over both cores. Put the steps in order.', ['The sim task reads the motion sensor', 'It steps the FLIP water', 'It writes the density into a free buffer', 'It marks that buffer as ready', 'The render task marches rays through it', 'It shades the hits and packs RGB565', 'The strips go to the panel by DMA'],
  'The ready mark is the hand-over: before it, only the sim touches the buffer, and after it, only the renderer. So both cores can work at the same time.');
combo(['b-particles/Code: divergence', 'b-flip/Code: particles', 'b-flip/Code: keeping', 'b-flip/Code: the staggered']);
match('Match each test to the bug that it catches.', [['The field (x, y) has divergence 2', 'Forgot to divide by `h`'], ['One shared velocity survives p2g and g2p', 'Weights that do not add up to 1'], ['The FLUID cell count stays within 5%', 'Water slowly packs together'], ['No FLUID cell lies outside the circle', 'Corner cells are labelled AIR']],
  'Each test states something that must be true whatever the water looks like. That finds bugs that a nice picture hides.');
combo(['b-flip/Code: particles', 'b-particles/Code: particles']);
mc('A particle has velocity 1.0. At its place the grid went from 0.8 to 0.2 in the pressure solve. The FLIP ratio is 0.9. It then moves for 0.1 s with no gravity. How far does it go?', '0.038',
  ['0.040', '0.020', '0.100'], 'FLIP: 1.0 + (0.2 − 0.8) = 0.4. PIC: 0.2. Blend: 0.9 × 0.4 + 0.1 × 0.2 = 0.38. Times 0.1 s is 0.038. Pure FLIP would give 0.040 and pure PIC 0.020.');

// ---- Third batch: 10 per floor ----
combo(['b-particles/Code: particles', 'b-particles/Code: choosing']);
out('Particles fall from rest with g = 10. Velocity is updated first. What does this print?', `float y = 0, v = 0, dt = 0.1f;
for (int i = 0; i < 3; i++) {
  v += 10 * dt;
  y += v * dt;
}
printf("%.1f %.1f", v, y);`, '3.0 0.6', ['3.0 0.3', '3.0 0.45', '1.0 0.6'],
  'v goes 1, 2, 3, and y adds 0.1, 0.2, 0.3 = 0.6. The exact fall is ½ × 10 × 0.3² = 0.45, so this method runs slightly ahead.');
combo(['b-particles/Code: the round', 'b-particles/Code: particles']);
mc('A particle just outside the wall is moved back. Its v = (−2, 1), and the outward normal is (1, 0). What is v after the wall step?', '(−2, 1)',
  ['(0, 1)', '(2, 1)', '(0, 0)'], 's = v·n = −2, so it already moves inward and is left alone. Only an outward part is removed.');
combo(['b-particles/Code: choosing', 'b-particles/Code: the round']);
mc('Particles sometimes jump past the wall in one step. Which change fixes the cause?', 'Choose dt by CFL so nothing moves more than a cell',
  ['Make the wall thicker in the drawing', 'Push particles back twice', 'Lower the frame rate'], 'The wall step can only catch what it sees. Smaller steps keep each move short.');
combo(['b-particles/Code: divergence', 'b-particles/Code: choosing']);
mc('A test passes with N = 32 but fails with N = 64. The field is u = x, v = y. What is the likely bug?', 'The difference is divided by 2, not 2h',
  ['N = 64 is too large', 'The border cells are wrong', 'The time step is too big'], 'Dividing by 2 gives 2h × the right answer, which changes with N. The true divergence is 2 at every size.');
combo(['b-particles/Code: a circle', 'b-particles/Code: the round']);
mc('The drawing uses (x − 233)² + (y − 233)² < r², and the sim keeps particles inside R = 0.49 of a unit tank. How do they line up?', 'Multiply sim positions by 466 to get pixels',
  ['Use the same numbers in both', 'Divide pixels by 233', 'Add 233 to each sim position'], 'Sim units span 0 to 1, and the screen spans 0 to 466. Scale once, then both circles match.');
combo(['b-particles/Code: a circle', 'b-particles/Code: particles']);
mc('The sim takes 10 ms and drawing takes 23 ms per frame on one core. What fps do you expect?', 'About 30 fps',
  ['About 100 fps', 'About 43 fps', 'About 60 fps'], '10 + 23 = 33 ms per frame, so 1000 / 33 ≈ 30. Time both parts to see which one to speed up.');

combo(['b-stam/Code: advect', 'b-stam/Code: set_bnd']);
mc('advect() reads `d` while it writes `d`. What goes wrong?', 'Cells read values that are already moved',
  ['Nothing, it is only faster', 'set_bnd stops working', 'The grid wraps around'], 'Advection must read the old field d0 and write the new one. SWAP them afterwards.');
combo(['b-stam/Code: set_bnd', 'b-stam/Code: project']);
mc('After project(), velocity still leaks through the left wall. Which line is most likely wrong?', '`set_bnd(1, u)` was written as `set_bnd(0, u)`',
  ['`lin_solve` has too many iterations', 'The divergence was scaled by −h/2', 'p was set to 0 first'], 'b = 1 negates u at the left and right walls. With b = 0 it is copied, so flow leaks out.');
combo(['b-stam/Code: project', 'b-stam/Code: advect']);
mc('A test measures the largest divergence before and after project() with 20 iterations. Which result looks healthy?', '0.8 before, 0.004 after',
  ['0.8 before, 0.8 after', '0.8 before, 1.6 after', '0 before, 0.8 after'], 'Projection should cut divergence sharply. More iterations should lower it further.');
combo(['b-stam/Code: set_bnd', 'b-stam/Code: advect']);
out('The diffuse constants for N = 32. What does this print?', `float dt = 0.1f, diff = 0.001f;
int N = 32;
float a = dt * diff * N * N;
printf("%.4f %.4f", a, 1 + 4 * a);`, '0.1024 1.4096', ['0.1024 1.1024', '0.0032 1.0128', '0.1024 0.4096'],
  'a = 0.1 × 0.001 × 1024 = 0.1024. lin_solve divides by c = 1 + 4a.');
combo(['b-stam/Code: advect', 'b-stam/Code: project']);
mc('A bright cell should move exactly one cell right in one step with N = 64. What u and dt work?', 'u = 1, dt = 1/64',
  ['u = 1, dt = 1', 'u = 64, dt = 1', 'u = 0.5, dt = 1/32'], 'dt0 = dt × N = 1, so the back-trace is i − 1. A whole-cell move needs no blending, so the test is exact.');
combo(['b-stam/Code: project', 'b-stam/Code: set_bnd', 'b-stam/Code: advect']);
order('Order the code inside project().', ['Compute div and set p to 0', 'set_bnd on div and p', 'lin_solve for p', 'Subtract the gradient of p', 'set_bnd on u and v'],
  'The solve needs the borders set first, and the new velocities need their walls fixed at the end.');

combo(['b-flip/Code: the pressure', 'b-flip/Code: keeping']);
mc('div = 0.6 in a cell with density 1.2, rest density 1.0 and k = 1. Four faces are open, over_relax = 1. What is pr?', '−0.1',
  ['−0.15', '−0.2', '0.1'], 'The drift lowers div to 0.6 − 1 × 0.2 = 0.4. Then pr = −0.4 / 4 = −0.1.');
combo(['b-flip/Code: the staggered', 'b-flip/Code: particles']);
mc('A grid has 64 × 64 cells. How large are the u and v arrays?', 'u: 65 × 64, v: 64 × 65',
  ['Both 64 × 64', 'Both 65 × 65', 'u: 64 × 65, v: 65 × 64'], 'u sits on vertical faces, so there is one more column. v sits on horizontal faces, so one more row.');
combo(['b-flip/Code: particles', 'b-flip/Code: keeping']);
mc('Density is splatted from particles with the same weights as the velocity transfer. Why reuse them?', 'They already share each particle between 4 nearby points',
  ['They are faster than any other', 'Density needs no weights', 'The hash grid needs them'], 'Weights that sum to 1 conserve the particle’s share, so the total density matches the particle count.');
combo(['b-flip/Code: the staggered', 'b-flip/Code: the pressure']);
mc('One cell’s right neighbour is solid. Which face does not move in the solve?', 'The right face, as s = 0 there',
  ['The left face', 'All four faces', 'None of them'], 'Each face moves by s × pr, so a solid neighbour gives 0 and that face stays still.');
combo(['b-flip/Code: keeping', 'b-flip/Code: the staggered']);
mc('Rest density is measured on the very first frame, while the water is still falling. What goes wrong?', 'The target is wrong, so the volume drifts',
  ['Nothing, as the first frame is best', 'Particles leave the tank', 'Labels stop updating'], 'Measure it when the water has settled; then the drift term keeps that volume.');
combo(['b-flip/Code: particles', 'b-flip/Code: the pressure']);
out('Particle v = 2.0, grid before solve 2.0, after 1.5. What does a 0.95 FLIP blend give?', `float v = 2.0f, before = 2.0f, after = 1.5f;
float flip = v + (after - before);
printf("%.3f", 0.95f * flip + 0.05f * after);`, '1.500', ['1.475', '2.000', '1.525'],
  'FLIP adds −0.5 to get 1.5. PIC is also 1.5. When the particle already matched the grid, both agree.');

combo(['b-board/Code: the QMI8658', 'b-board/Code: tilt']);
mc('At ±512 °/s, the raw gyro z reads 640. What is ω in rad/s?', 'About 0.17',
  ['10', 'About 0.56', '640'], '640 / 64 = 10 °/s, and 10 × π/180 ≈ 0.175 rad/s.');
combo(['b-board/Code: tilt', 'b-board/Code: the FLIP']);
mc('ω changes from 1.0 to 1.2 rad/s between two frames 0.04 s apart. A particle sits at r = (0.1, 0). What Euler push (α r_y, −α r_x) does it get?', '(0, −0.5)',
  ['(0.5, 0)', '(0, 0.5)', '(0, −5)'], 'α = 0.2 / 0.04 = 5. Then (5 × 0, −5 × 0.1) = (0, −0.5).');
combo(['b-board/Code: the FLIP', 'b-board/Code: simulate']);
mc('2000 particles each have px, py, vx and vy as floats. How big is a snapshot of only positions?', '16,000 bytes',
  ['32,000 bytes', '8,000 bytes', '2,000 bytes'], '2000 × 2 floats × 4 bytes. Copying only what the renderer needs keeps the locked time short.');
combo(['b-board/Code: simulate', 'b-board/Code: the QMI8658']);
mc('The sensor is read inside the render task, which runs at 12 fps. The sim runs at 30. What does the water feel?', 'Tilt updates arrive late and in jumps',
  ['Nothing, as tilt changes slowly', 'Faster motion', 'No gravity at all'], 'Read the sensor in the sim task, once per sim step.');
combo(['b-board/Code: tilt', 'b-board/Code: the QMI8658']);
mc('Held upright, the water climbs to the top of the screen. Which line is most likely wrong?', 'g_eff = +f instead of −f',
  ['The gyro bias', 'The filter beta', 'The I2C address'], 'The accelerometer reads the push holding it up, so gravity is its negative.');
combo(['b-board/Code: the FLIP', 'b-board/Code: tilt']);
mc('With constant spin and no gravity on the desktop, where should the water settle?', 'In a ring against the wall',
  ['In the middle', 'At the bottom', 'Nowhere: it keeps spinning'], 'Centrifugal force pushes outward everywhere, so the water lines the rim.');

combo(['b-3d/Code: 3D grid', 'b-3d/Code: 7-point']);
mc('G = 32. How many floats are in the u array on the x-faces?', '33,792',
  ['32,768', '35,937', '33,824'], '(G + 1) × G × G = 33 × 32 × 32 = 33,792.');
combo(['b-3d/Code: one ray', 'b-3d/Code: finding']);
mc('W = 100. Pixel (0, 0) gives s_x = 2(0.5)/100 − 1 and s_y = 1 − 2(0.5)/100. Does it get a ray?', 'No: s_x² + s_y² is above 1',
  ['Yes, every pixel does', 'Yes, as it is the first pixel', 'No, as s_x is negative'], 's_x = −0.99 and s_y = 0.99, so the sum is about 1.96. Corners lie outside the round screen.');
combo(['b-3d/Code: finding', 'b-3d/Code: 3D grid']);
mc('The density changes from 0.3 to 0.7 across one march step. Where is a straight-line guess for the 0.5 crossing?', 'Halfway along the step',
  ['At the start', 'At the end', 'A quarter of the way'], '0.5 is half way from 0.3 to 0.7. Bisection then narrows it down from either side.');
combo(['b-3d/Code: 7-point', 'b-3d/Code: finding']);
mc('A 3D sphere of water is tested. Which pair of checks fits?', 'Normals point outward, and particle count stays fixed',
  ['Normals point down, and count rises', 'All densities are 0', 'Only the x faces move'], 'The surface test checks normals against the known sphere; the solver test checks nothing is lost.');
combo(['b-3d/Code: one ray', 'b-3d/Code: 3D grid']);
mc('`right = vnorm(vcross(fwd, world_up))`. What breaks if the camera looks straight up?', 'fwd and up are parallel, so the cross product is 0',
  ['Nothing at all', 'The image flips left to right', 'The fov doubles'], 'Normalising a zero vector divides by zero. Pick another up vector in that case.');
combo(['b-3d/Code: finding', 'b-3d/Code: one ray']);
out('A crossing is between t = 1.00 and t = 1.04. Five bisections run. How wide is the last bracket?', `float t0 = 1.00f, t1 = 1.04f;
for (int i = 0; i < 5; i++) {
  float m = (t0 + t1) / 2;
  if (m < 1.013f) t0 = m; else t1 = m;
}
printf("%.5f", t1 - t0);`, '0.00125', ['0.00800', '0.00250', '0.04000'],
  'Each halving splits the bracket: 0.04 / 2⁵ = 0.00125.');

combo(['b-light/Code: diffuse', 'b-light/Code: gamma']);
mc('kd = 0.8, n·l = 0.25 and ambient is 0.05. What value goes to the screen after gamma 2.2?', 'About 0.53',
  ['0.25', 'About 0.05', 'About 0.9'], 'Linear light is 0.05 + 0.8 × 0.25 = 0.25. Gamma encoding raises it to 0.25^(1/2.2) ≈ 0.53. Light is added in linear space, then encoded once.');
combo(['b-light/Code: reflect', 'b-light/Code: water']);
mc('Looking straight down, F = 0.02. The env colour is 1.0 and the colour through the water is 0.3. What is the pixel?', 'About 0.31',
  ['1.0', '0.3', 'About 0.65'], '0.02 × 1.0 + 0.98 × 0.3 = 0.314. Head-on, you mostly see into the water.');
combo(['b-light/Code: gamma', 'b-light/Code: diffuse']);
mc('Shadow rays start exactly on the surface, and lit areas are speckled. What is the fix?', 'Start them a small step out along the normal',
  ['Clamp n·l at zero', 'Raise the shininess', 'Apply gamma twice'], 'Rounding lets the ray hit its own surface. A small offset along n stops it.');
combo(['b-light/Code: water', 'b-light/Code: gamma']);
mc('σ = (4.5, 0.9, 0.6) per tank width and the path is 0.5 tank widths. About how much of each channel is left?', 'About 11%, 64% and 74%',
  ['About 45%, 90% and 60%', 'About 50% of each', 'About 2%, 41% and 55%'], 'e^−2.25 ≈ 0.11, e^−0.45 ≈ 0.64, e^−0.3 ≈ 0.74. A lookup table over d replaces `expf` on the board.');
combo(['b-light/Code: diffuse', 'b-light/Code: reflect']);
mc('The view ray is d. Which vector is v in the half vector h = vnorm(l + v)?', '−d, pointing back to the eye',
  ['d itself', 'The normal n', 'The reflected ray r'], 'l and v both point away from the surface: one to the light, one to the eye.');
combo(['b-light/Code: reflect', 'b-light/Code: water']);
mc('A ray leaves the water with η = 1.33 and c = 0.5. `refract3` finds k = 1 − η²(1 − c²). What should the pixel use?', 'Only the reflected colour: k < 0',
  ['Only the refracted colour', 'Half of each', 'Black, as no ray leaves'], 'k = 1 − 1.769 × 0.75 ≈ −0.33. Negative k means total internal reflection, so F is 1.');
