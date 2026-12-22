// Combined questions for Fluid Simulation: each joins two or three topics.

// ---- Calculus ----
combo(['calc/Derivatives', 'calc/Integrals']);
mc('A ball is at 2, 3, 5 and 9 m, measured every 0.5 s. You work out the three forward-difference velocities, then their left Riemann sum. What do you get?', '7',
  ['14', '9', '3.5'], 'The velocities are 2, 4 and 8, and (2 + 4 + 8) × 0.5 = 7. That is the whole change, 9 − 2. Adding up a rate undoes taking the rate: the Fundamental Theorem.');
combo(['calc/Second derivatives', 'calc/Differential']);
mc('A cell holds 1 and its neighbours 3 and 7, with h = 0.5. It follows df/dt = 0.1 f″. What is it after one Euler step of 0.5 s?', '2.6',
  ['1.4', '1.8', '4.2'], 'f″ ≈ (3 − 2 + 7) / 0.25 = 32. The step adds 0.1 × 32 × 0.5 = 1.6, which gives 2.6. Leaving out the division by h² gives 1.4.');
combo(['calc/Differential', 'calc/Integrals']);
out('What does this print?', `float x = 0, v = 10, dt = 0.1f;
for (int i = 0; i < 2; i++) {
  x += v * dt;
  v += -2 * v * dt;
}
printf("%.2f\\n", x);`, '1.80', ['2.00', '1.44', '0.80'], 'First step: x = 1, then v = 10 − 2 = 8. Second step: x = 1 + 0.8 = 1.8. Updating v before x would give 1.44, and without drag it would be 2.');
combo(['calc/Derivatives', 'calc/Second derivatives', 'calc/Integrals', 'calc/Differential']);
match('Match each line of C to its idea from calculus.', [['`(f[i+1] - f[i-1]) / (2*h)`', 'Slope'], ['`(f[i+1] - 2*f[i] + f[i-1]) / (h*h)`', 'Concavity'], ['`x += v * dt`', 'Adding up a rate'], ['`y -= k * y * dt`', 'Exponential decay']],
  'Differences over h stand in for derivatives. Adding a rate times dt stands in for an integral, and it becomes decay when the rate depends on the value itself.');

// ---- Fields ----
combo(['fields/Vectors', 'fields/Divergence']);
mc('Pressure is p = x² + 3y². The push on the water is −∇p. What is the divergence of that push?', '−8',
  ['8', '0', '−2x − 6y'], '∇p = (2x, 6y), so the push is (−2x, −6y). Its divergence is −2 − 6 = −8. Divergence of a gradient is the Laplacian, and the minus sign stays.');
combo(['fields/Divergence', 'fields/Vectors']);
mc('A velocity field is u = x − y, v = x + y. A perfect projection then runs on it. What is left of its outflow and its spin?', 'No outflow, and the same spin',
  ['The same outflow, and no spin', 'Neither outflow nor spin', 'Half of each, as they are mixed'], 'The divergence is 1 + 1 = 2 and the curl is 1 − (−1) = 2. Projection subtracts a gradient. That removes the divergence, and a gradient has no curl, so the spin is untouched.');
combo(['fields/PDEs', 'fields/Differential']);
mc('A sine wave of temperature drops from 8 to 4 in 10 s. A second wave has twice the frequency and also starts at 8. How high is it after 10 s?', '0.5',
  ['2', '4', '1'], 'The decay rate goes with frequency squared, so it is 4 times as fast. That is four halvings in the same time: 8, 4, 2, 1, 0.5. Two halvings would give 2.');
combo(['fields/PDEs', 'fields/Vectors']);
bug('Both ends of this rod should be insulated, but heat leaks out on the left. Tap the line to change.', `for (int i = 1; i < n - 1; i++)
  Tn[i] = T[i] + k * (T[i+1]
          - 2 * T[i] + T[i-1]);
Tn[0] = 0;
Tn[n-1] = Tn[n-2];`, 4, 'Insulated means that no heat flows, so the gradient is 0 at the end: copy the neighbour, as the right end does. Fixing the value at 0 is a cold wall that soaks up heat.');

// ---- Physics ----
combo(['physics/Grids', 'physics/Timesteps']);
mc('A tank 1 m wide has 64 cells across. Shaking makes the water reach 4 m/s. A frame is 1/30 s. How many substeps does CFL need with C = 1?', '9',
  ['8', '3', '4'], 'h = 1/64 m, so the water crosses 4 × 64 / 30 = 8.53 cells in a frame. Round up, as 8 steps would still move more than one cell each.');
combo(['physics/Pressure', 'physics/Timesteps']);
mc('A fluid has μ = 2 Pa·s and ρ = 1000 kg/m³. The grid has h = 0.02 m. What is the explicit diffusion limit h² / (4ν), in seconds?', '0.05',
  ['0.00005', '0.2', '0.01'], 'ν = μ / ρ = 0.002. Then 0.0004 / (4 × 0.002) = 0.05. Putting μ in the place of ν gives a limit a thousand times too small.');
combo(['physics/Navier', 'physics/Pressure']);
match('You delete one term of Navier–Stokes. Match it to what you see.', [['Pressure', 'The water squashes into a thin layer'], ['Viscosity', 'Swirls go on and on'], ['External force', 'Tilting does nothing'], ['Advection', 'A swirl never drifts along with the flow']],
  'Each term has one job: keep the volume, smooth the motion, push, or carry. A missing job is the quickest clue to a broken step.');
combo(['physics/Grids', 'physics/Navier']);
bug('This viscosity step makes the water rougher and then fills it with NaN. Tap the line to change.', `float lap = (u0[IX(i+1, j)] + u0[IX(i-1, j)]
  + u0[IX(i, j+1)] + u0[IX(i, j-1)]
  - 4 * u0[IX(i, j)]) / (h * h);
u[IX(i, j)] = u0[IX(i, j)] - dt * nu * lap;`, 4, 'The stencil is right: it is positive where a cell is below its neighbours. Viscosity is +ν∇²u, so the cell must go up there. The minus sign drives it away from the average.');

// ---- Stam ----
combo(['stam/Semi-Lagrangian', 'stam/The Stable']);
mc('In the cell beside the left wall, u is 4, and `set_bnd(1, u)` has run. A trace goes far past that wall and is clamped to x = 0.5. Which u does it sample?', '0',
  ['4', '−4', '2'], 'The border cell 0 holds the mirrored value −4 and cell 1 holds 4. At x = 0.5 the two weights are equal: (−4 + 4) / 2 = 0. That is how the wall stops the flow.');
combo(['stam/Diffusion', 'stam/The Stable']);
mc('The largest divergence is 0.2 after forces and diffusion, 0.001 after `project()`, and 0.15 at the end of `vel_step`. What is missing?', 'A second `project()` after the advection',
  ['More iterations in the first `project()` call', 'A call of `set_bnd` before the diffusion', 'A smaller time step for the diffusion'],
  'The first projection works, as 0.001 shows. Advection then carries the velocity along itself and brings divergence back, so a last projection has to clean up.');
combo(['stam/Semi-Lagrangian', 'stam/Diffusion']);
bug('Dye moves with the flow, but it never spreads, however large `diff` is. Tap the line that reads the wrong data.', `add_source(x, x0, dt);
SWAP(x0, x);
diffuse(0, x, x0, diff, dt);
advect(0, x, x0, u, v, dt);`, 4, '`diffuse` writes its result into `x`. Without another `SWAP`, `advect` reads the undiffused `x0` and writes over that result.');
combo(['stam/Semi-Lagrangian', 'stam/The Stable']);
mc('Cells 8 to 12 hold 2, 6, 9, 1 and 5. The flow is 2.5 cells/s to the right and dt is 0.5 s. What does semi-Lagrangian advection write into cell 10?', '5',
  ['2', '6', '3'], 'Trace back: 10 − 1.25 = 8.75. Blend cells 8 and 9: 0.25 × 2 + 0.75 × 6 = 5. Tracing forward to 11.25 would give 2, and swapping the weights would give 3.');

// ---- Water ----
combo(['water/Water and air', 'water/FLIP']);
mc('You fill a closed FLIP tank completely with particles, then tilt it. Nothing moves. Is this a bug?', 'No: with no air cells, pressure cancels gravity',
  ['Yes: the tilt is added to the grid, not the particles', 'Yes: the FLIP ratio is too low, so the water is stiff', 'No: FLIP water moves only when particles overlap'],
  'Every cell is FLUID, so no cell has p = 0 and the water has nowhere to go. A pressure gradient balances even gravity exactly. Leave some air and it sloshes.');
combo(['water/SPH', 'water/FLIP', 'water/Water and air']);
match('Match each method to how it treats the water.', [['SPH', 'Pressure from how crowded the particles are'], ['FLIP', 'Particles get the change in grid velocity'], ['PIC', 'Particles copy the grid velocity'], ['Stam’s solver', 'The whole box is full of fluid']],
  'SPH has no pressure grid. FLIP and PIC use the same grid solve and differ in what they bring back. Stam alone has no free surface.');
combo(['water/SPH', 'water/FLIP']);
mc('FLIP has a drift term and SPH has p = k(ρ − ρ₀). What do these two have in common?', 'Too many particles in one place push outward',
  ['Both make fast particles slow down near a wall', 'Both give every particle the average velocity', 'Both set the pressure to zero at the surface'],
  'Each compares the crowding with a rest value and turns the extra into a push. In SPH that is all the pressure there is. In FLIP it only corrects small errors in the grid solve.');
combo(['water/SPH', 'water/Water and air']);
mc('Near the surface an SPH particle has few neighbours, so ρ = 850. With k = 2 and ρ₀ = 1000, what is its pressure, and what does a grid solver use in the air beside it?', '−300, and 0',
  ['300, and 0', '−300, and −300', '1,700, and 1,000'], '2 × (850 − 1000) = −300. Negative pressure pulls particles together, so SPH surfaces can clump, and many sims clamp it at 0. A grid solver fixes air at p = 0.');

// ---- Board ----
combo(['board/Memory', 'board/Compute']);
mc('You need 8 fields of 66 × 66 cells in 100 KB of internal RAM. Does it fit as `float`, or as 16-bit fixed-point?', 'Only as fixed-point: 68 KB, not 136 KB',
  ['Both ways: 34 KB as fixed-point, 68 KB as `float`', 'Neither way: 136 KB as fixed-point, 272 KB as `float`', 'Only as `float`: the chip has no fixed-point unit'],
  '66 × 66 × 8 = 34,848 values. At 4 bytes that is 136 KB and at 2 bytes 68 KB. Fixed-point uses normal integer instructions, so it needs no special unit.');
combo(['board/Drawing', 'board/Compute']);
mc('The sim takes 20 ms on core 1. On core 0, filling strips takes 12 ms in total, and DMA sends them in 16 ms while the next ones are filled. What is the best frame rate?', '50 fps',
  ['21 fps', '31 fps', '62 fps'], 'Filling and sending overlap, so drawing takes about 16 ms. The two cores overlap too, so the slower side sets the pace: 20 ms, which is 50 fps. Adding everything gives 21.');
combo(['board/Tilt', 'board/Drawing']);
mc('Screen axes are x right and y up. The still board reads (+6.9, +6.9) from its accelerometer. Row 0 of the image is the top row. Where does the water collect?', 'Bottom left',
  ['Top right', 'Top left', 'Bottom right'], 'Gravity is minus the reading: (−6.9, −6.9), so left and down. Forgetting the minus sends the water to the top right. Forgetting that rows count downward flips it to the top left.');
combo(['board/Tilt', 'board/Compute']);
bug('This runs for every particle. The results are right, but it is far too slow on the ESP32-S3. Tap the line to change.', `float ax = f->gx + f->w * f->w * rx;
float ay = f->gy + f->w * f->w * ry;
ax += 2.0f * f->w * vy[k];
ay -= 2.0 * f->w * vx[k];
vx[k] += ax * dt;
vy[k] += ay * dt;`, 4, 'The physics is fine. But `2.0` is a `double`, so this line runs in software. `2.0f` keeps it on the FPU.');

// ---- 3D view ----
combo(['view3d/Vectors', 'view3d/Cameras']);
mc('The camera looks along (0, 0, 1). You get a triangle’s normal from the edges (1, 0, 0) × (0, 1, 0). Does that normal face the camera?', 'No: swap the two edges to turn it round',
  ['Yes: it has the same direction as the view', 'Yes: any normal of length 1 faces the camera', 'No: the two edges are parallel, so it is zero'],
  'The cross product is (0, 0, 1), the way the camera looks, so it points away from the eye. A visible face has n · d below 0. Swapping the order flips the sign.');
combo(['view3d/Finding', 'view3d/3D grids']);
mc('A ray takes 64 trilinear samples to find the water, then 6 more for a central-difference normal. How many grid values does it read?', '560',
  ['70', '512', '280'], 'Each trilinear sample blends 8 cells: (64 + 6) × 8 = 560. With bilinear’s 4 it would be 280. This is why a full 3D march is so costly on the board.');
combo(['view3d/Cameras', 'view3d/Finding', 'view3d/Vectors']);
order('Light one pixel of 3D water. Put the steps in order.', ['Build the ray through the pixel', 'March until the density crosses the threshold', 'Refine the hit between the last two samples', 'Take the gradient of the density there', 'Negate and normalise it to get the normal', 'Take the dot product with the light direction'],
  'The ray finds where, the gradient finds which way the surface faces, and the dot product finds how bright. It is only a cosine if both vectors have length 1.');
combo(['view3d/3D grids', 'view3d/Cameras', 'view3d/Finding']);
mc('You halve the grid from 64³ to 32³ and halve the picture’s width and height. Rays march in half-cell steps. How much cheaper is the ray marching?', '8 times',
  ['4 times', '16 times', '32 times'], 'There are 4 times fewer rays. Cells are twice as wide, so each ray takes half the steps: 4 × 2 = 8. The grid has 8 times fewer cells, but a ray crosses only one line of them.');

// ---- Light ----
combo(['light/Reflection', 'light/Water colour']);
mc('The tank floor has brightness 0.8 and the water lets half the light through. The sky has brightness 1.0 and Fresnel gives F = 0.1. How bright is the pixel?', '0.46',
  ['0.82', '0.41', '0.40'], 'The floor seen through the water is 0.8 × 0.5 = 0.4. Blend: 0.1 × 1.0 + 0.9 × 0.4 = 0.46. The sky is reflected at the surface, so the water does not absorb it.');
combo(['light/Shadows', 'light/Shading', 'light/Fitting']);
mc('The tank’s own shadow is baked into an image. The highlight uses a light that is fixed in the room. You tilt the board by 40°. What looks wrong?', 'The baked shadow stays put as the light turns',
  ['The highlight stays put as the camera turns', 'The tank shifts, as a baked image is flat', 'Nothing, as both were made with one light'],
  'In the device’s frame the camera and the tank are still, but the room light turns. The highlight follows it and the baked shadow cannot. It is the price of baking, so keep baked shadows soft.');
combo(['light/Fitting', 'light/Water colour']);
mc('A water pixel costs 650 cycles, with absorption on three channels. You render 120 × 120 at 30 fps on one 240 MHz core. Does it fit?', 'Yes, if you skip pixels outside the circle',
  ['Yes, with more than half of the budget to spare', 'No, only about 37 cycles per pixel are free', 'No, even if you skip pixels outside the circle'],
  '240,000,000 / (14,400 × 30) = 555 cycles per pixel, which is too few. Only 78.5% of the pixels are in the circle, which leaves 707 each. A table for `expf` would help further.');
combo(['light/Reflection', 'light/Shading']);
bug('Reflections point the right way, but the water is a mirror when you look straight down. `d` points at the surface. Tap the line to change.', `float c = vdot(d, n);
float F = f0 + (1 - f0) * pow5(1 - c);
vec3 r = vsub(d, vscale(n, 2 * c));
vec3 col = mix(refracted, env(r), F);`, 2, 'Looking down, d · n is −1. The reflection formula wants that sign, but Fresnel wants the cosine, +1. With −1, (1 − c) is 2 and F becomes huge. Use `1 + c` here.');

// ---- C ----
combo(['clang/Pointers', 'clang/Memory']);
bug('Most of the new array holds rubbish. Tap the line to change.', `float *make_field(int n) {
  float *a = malloc(n * sizeof *a);
  if (!a) return NULL;
  memset(a, 0, sizeof a);
  return a;
}`, 4, '`a` is a pointer, so `sizeof a` is 4 or 8 bytes, and only one or two floats are cleared. `malloc` does not clear. Use `n * sizeof *a`, or `calloc`.');
combo(['clang/Memory', 'clang/Pointers', 'clang/C for C++']);
mc('`int make(float *g, int n)` runs `g = malloc(n * sizeof *g)` and returns 0. The caller has `float *u = NULL; make(u, 64);` and crashes at `u[0]`. Why?', '`make` changed its own copy; `u` is still NULL',
  ['The memory was freed when `make` returned', '`sizeof *g` is 0, as `g` was NULL at that point', 'C needs a cast on the result of `malloc` here'],
  'C passes pointers by value and has no references. Take a `float **g` and write `*g = malloc(...)`, or return the pointer. The block is also leaked, as nobody holds its address.');
combo(['clang/Memory', 'clang/C for simulations']);
mc('`sim_step` has a local `float tmp[66 * 66]`. It passes every test on the Mac, even with AddressSanitizer. The board resets at once. Why?', 'It needs 17 KB, more than the task’s stack',
  ['The ESP32 has no hardware for `float` arrays', 'The sanitizer fixed the bug only on the Mac', 'Local arrays are read-only on the ESP32'],
  '66 × 66 × 4 = 17,424 bytes. That is nothing for an 8 MB stack on the Mac, but a task often has 8 KB. Make it `static`, or let the caller hand it in.');
combo(['clang/Headers', 'clang/C for simulations']);
out('What does this print?', `#define N 4
#define IX(i, j) (i + (N + 2) * j)

int j = 2;
printf("%d\\n", IX(1, j + 1));`, '14', ['19', '15', '13'], 'The macro pastes text: 1 + 6 * j + 1 = 1 + 12 + 1 = 14. The cell (1, 3) is 1 + 6 × 3 = 19. With `(j)` in brackets the macro would give that.');

// ---- Tools ----
combo(['tools/Git', 'tools/ESP-IDF']);
mc('Your board runs well. A friend clones the repo and builds it, and every `MALLOC_CAP_SPIRAM` allocation returns NULL. What did you forget to commit?', '`sdkconfig.defaults` with PSRAM turned on',
  ['The `build/` folder with the finished firmware', 'The `managed_components/` folder', 'A tag for the commit that works'],
  'You turned PSRAM on in menuconfig, which changed only your own `sdkconfig`. The defaults file carries that choice to a fresh clone. Build output never belongs in git.');
combo(['tools/Reading', 'tools/ESP-IDF']);
bug('The monitor shows 0.00 unless you shake the board hard. The range is ±4 g. Tap the line to change.', `int16_t ax = (int16_t)((b[1] << 8) | b[0]);
float a = ax / 8192 * 9.81f;
ESP_LOGI(TAG, "ax = %.2f", a);`, 2, 'The bytes are joined correctly and 8192 counts per g is right. But `ax / 8192` divides two integers, so anything below 1 g becomes 0. Write `ax * 9.81f / 8192.0f`.');
combo(['tools/Git', 'tools/ESP-IDF']);
order('Finish milestone 3 so that the tag holds true numbers. Put the steps in order.', ['Flash the board and read the fps in the monitor', 'Write the fps into the README', '`git add -A` and `git commit`', '`git tag m3`', '`git push && git push --tags`'],
  'A tag names one commit, so the README has to be in that commit already. Tags need their own push.');
combo(['tools/ESP-IDF', 'tools/Reading']);
mc('A loop reads the motion sensor and steps the sim as fast as it can. After some seconds: "Task watchdog got triggered". The sensor makes 250 readings a second. What is the best fix?', 'Pause with `vTaskDelay(1)` once per frame',
  ['Lower the sensor’s rate to 30 readings a second', 'Read each axis in its own short transaction', 'Turn the watchdog off in the menuconfig'],
  'The loop never lets other tasks run. A pause of a tick costs little, as no new reading is ready for 4 ms anyway. Single-axis reads are slower and can mix two moments.');

// ---- Across floors ----
combo(['board/Tilt', 'water/FLIP', 'board/Drawing']);
order('From a tilt of the hand to a new picture: put the steps in order.', ['Read and filter the accelerometer', 'Turn it into gravity with a minus sign', 'Add gravity to the particles and move them', 'Copy their velocities onto the grid', 'Solve the pressure on the fluid cells', 'Bring the change back to the particles', 'Draw the particles in strips'],
  'The sensor only enters at the particle step. The pressure solve then fixes what gravity broke, and drawing uses the finished positions.');
combo(['calc/Differential', 'light/Water colour', 'fields/PDEs', 'board/Tilt']);
match('All four shrink by a fixed fraction at each step. Match each to its factor.', [['Light over a depth d of water', '`exp(-sigma * d)`'], ['Dye that fades the same at any fps', '`exp(-k * dt)`'], ['A heat wave of frequency f after time t', '`exp(-c * f*f * t)`'], ['The gap to a steady reading in a low-pass filter', '`1 - beta` per frame']],
  'They are all dy/dx = −ky with another letter. The filter’s factor is per frame, so it depends on the frame rate, which is the trap that the dye line avoids.');
combo(['fields/Vectors', 'view3d/Finding', 'calc/Derivatives']);
mc('Around a hit point the density is 0.2 at x + h and 0.6 at x − h. It is equal on both sides in y and in z. What is the surface normal that points out of the water?', '(1, 0, 0)',
  ['(−1, 0, 0)', '(−0.4, 0, 0)', '(0, 0.7, 0.7)'], 'The central difference in x is negative, so the gradient points to −x, into the water. Negating it gives +x, and normalising makes its length 1.');
combo(['physics/Timesteps', 'view3d/3D grids', 'board/Memory']);
mc('You double N in an explicit 3D sim, with the same tank and the same top speed. What happens to the memory, and to the work for one second of water?', '8 times the memory, 16 times the work',
  ['4 times the memory, 8 times the work', '8 times the memory, 8 times the work', '8 times the memory, 64 times the work'],
  'Twice as many cells on three axes is 8 times. The cells are half as wide, so CFL halves the time step and you need twice as many steps: 8 × 2 = 16.');
combo(['stam/Diffusion', 'board/Compute', 'clang/C for simulations']);
mc('You give the top half of a Gauss–Seidel sweep to core 0 and the bottom half to core 1. The result differs a little on each run, and the tests fail now and then. What is the cleanest fix?', 'Colour the cells like a chessboard, one colour at a time',
  ['Use `double`, so that both of the cores round the same way', 'Put a mutex around each single cell that gets updated', 'Pin both halves to one core, but with two separate tasks'],
  'At the middle, each core reads cells that the other is writing, so timing decides the result. In red–black order a cell only reads the other colour, which stays still.');
combo(['board/Memory', 'board/Drawing', 'light/Fitting']);
match('Match each piece of data to the best memory on the board.', [['An 80 KB grid that every step reads at random', 'Internal SRAM'], ['A 424 KB picture of the full screen', 'PSRAM'], ['The strip that is being sent to the panel', 'DMA-capable RAM'], ['A picture of the tank that never changes', 'Flash']],
  'The hottest data gets the fastest memory. The full picture does not fit inside. DMA needs its own kind of buffer, and constants need no RAM at all.');

// ---- Third batch: 10 per floor ----
combo(['calc/Derivatives', 'calc/Second derivatives']);
out('f(x) = x³, x = 2, h = 0.1. What does this print?', `double f(double x) { return x * x * x; }

double h = 0.1, x = 2;
double d1 = (f(x + h) - f(x - h)) / (2 * h);
double d2 = (f(x+h) - 2*f(x) + f(x-h)) / (h*h);
printf("%.2f %.2f", d1, d2);`, '12.01 12.00', ['12.00 12.00', '12.01 6.00', '11.41 12.00'],
  'The exact values are f′(2) = 12 and f″(2) = 12. The central difference is off by h² = 0.01; the second difference is exact for a cubic here.');
combo(['calc/Integrals', 'calc/Differential']);
mc('dy/dt = −0.5y and y(0) = 8. Two Euler steps of Δt = 0.5 give y(1) ≈ ?', '4.5',
  ['4', '4.85', '6'], '8 → 8 − 2 = 6 → 6 − 1.5 = 4.5. The exact answer is 8e^−0.5 ≈ 4.85; each step uses the old, steeper slope, so Euler undershoots.');
combo(['calc/Second derivatives', 'calc/Differential']);
mc('An explicit diffusion step uses k = 0.75 on the values 0, 1, 0. What is the new middle value?', '−0.5',
  ['0.25', '0', '0.5'], '1 + 0.75 × (0 + 0 − 2) = −0.5. It shoots past the average, which is why explicit steps blow up when k is above about 0.5.');
combo(['calc/Integrals', 'calc/Derivatives']);
mc('A velocity log reads 2, 4 and 6 m/s at t = 0, 0.5 and 1 s. What is the acceleration at t = 0.5 by central difference, and the left-sum distance over [0, 1]?', '4 m/s² and 3 m',
  ['2 m/s² and 3 m', '4 m/s² and 6 m', '8 m/s² and 4 m'], '(6 − 2) / 1 = 4 m/s². The left sum is (2 + 4) × 0.5 = 3 m. Differences turn samples into rates; sums turn rates into totals.');
combo(['calc/Differential', 'calc/Integrals']);
mc('Dye is multiplied by 0.998 each frame at 60 fps. What factor per frame keeps the same fade at 30 fps?', '0.998², about 0.996',
  ['0.998 × 2', '0.998 ÷ 2', '0.998, the same'], 'One 30 fps frame covers two 60 fps frames, so the factor is applied twice. In general use 0.998^(60·Δt), or e^(−kΔt).');
combo(['calc/Derivatives', 'calc/Differential']);
out('Velocity is updated first, then position. What does this print?', `float p = 2, v = 3, a = -10, dt = 0.1f;
v += a * dt;
p += v * dt;
printf("%.1f %.1f", p, v);`, '2.2 2.0', ['2.3 2.0', '2.2 3.0', '1.2 2.0'],
  'v = 3 − 1 = 2, then p = 2 + 0.2 = 2.2. Plain Euler would move with the old v and give 2.3.');

combo(['fields/Vectors', 'fields/Divergence']);
mc('u = (x², y). What is the divergence at (1, 0)?', '3',
  ['2', '1', '0'], '∂(x²)/∂x + ∂y/∂y = 2x + 1 = 3 at x = 1. Positive, so that point acts as a source.');
combo(['fields/Divergence', 'fields/PDEs']);
mc('T = x² + y², and the heat equation is ∂T/∂t = 0.5∇²T. How fast does T change?', 'It rises at 2 per second everywhere',
  ['It falls at 2 per second', 'It stays the same', 'It rises fastest at the origin'], '∇²T = 2 + 2 = 4, so the rate is 0.5 × 4 = 2. A bowl shape sits below its neighbours’ average everywhere, so it fills in.');
combo(['fields/Vectors', 'fields/Differential']);
mc('Pressure p = 3x + y, and the force is −∇p. Water starts still. What is its velocity after one Euler step of Δt = 0.1?', '(−0.3, −0.1)',
  ['(0.3, 0.1)', '(−3, −1)', '(0.3, −0.1)'], '∇p = (3, 1), so the push is (−3, −1), from high pressure to low. Times 0.1 gives (−0.3, −0.1).');
combo(['fields/Divergence', 'fields/Vectors']);
mc('Projection runs on the pure swirl u = (−y, x). What does it change?', 'Nothing: the divergence is already 0',
  ['It removes the swirl', 'It doubles the curl', 'It adds outflow'], 'div = 0 + 0 = 0 and curl = 2. Projection only removes the divergent part, so the spin stays.');
combo(['fields/PDEs', 'fields/Differential']);
mc('Under the heat equation, a sine wave halves in height each second. At double the frequency, what is left after 1 second?', '1/16',
  ['1/4', '1/2', '1/8'], 'The decay rate grows with frequency squared, so it is 4 times faster: (1/2)⁴ = 1/16. Fine detail fades first.');
combo(['fields/Differential', 'fields/Vectors']);
mc('A pendulum has θ = 0.5, ω = 2 and θ̈ = −10 sin θ. After one Euler step of 0.1, what is (θ, ω)?', '(0.7, 1.52)',
  ['(0.7, 2)', '(0.5, 1.52)', '(0.7, 1.5)'], 'θ += 0.1 × 2 = 0.7. ω += 0.1 × (−10 sin 0.5) = 2 − 0.479 ≈ 1.52. Both parts of the state vector move together.');

combo(['physics/Pressure', 'physics/Timesteps']);
mc('Water at 2 m/s goes from a pipe of 0.1 m² into one of 0.025 m². With h = 0.01 and C = 1, what is the largest CFL step there?', '0.00125 s',
  ['0.005 s', '0.0025 s', '0.01 s'], 'Continuity: 2 × 0.1 / 0.025 = 8 m/s. Then Δt ≤ 0.01 / 8 = 0.00125 s. Faster flow means smaller steps.');
combo(['physics/Navier', 'physics/Grids']);
mc('ν = 0.1 and h = 1. A u value is 1 with neighbours 2, 2, 3 and 3. What does the viscosity term ν∇²u give?', '0.6',
  ['6', '1.1', '0.1'], 'The 5-point Laplacian is 2 + 2 + 3 + 3 − 4 × 1 = 6. Times ν gives 0.6, pulling u up toward its neighbours.');
combo(['physics/Grids', 'physics/Timesteps']);
out('How many substeps does one frame need?', `#include <math.h>
float dt = 1.0f / 30, h = 1.0f / 64, umax = 4;
int steps = (int)ceilf(dt * umax / h);
printf("%d", steps);`, '9', ['8', '1', '64'],
  'Each substep may be at most h / umax = 1/256 s. The frame is 1/30 s, which is 8.53 substeps, so round up to 9.');
combo(['physics/Pressure', 'physics/Navier']);
mc('Water has μ ≈ 0.001 Pa·s and ρ = 1000 kg/m³. What is the ν used in the viscosity term?', '1 × 10⁻⁶ m²/s',
  ['1 m²/s', '1 × 10⁻³ m²/s', '1000 m²/s'], 'ν = μ / ρ. Honey is thousands of times larger, which is why a big ν makes the sim look like honey.');
combo(['physics/Navier', 'physics/Timesteps']);
mc('Explicit viscosity needs Δt ≤ h²/(4ν). With h = 0.01 and ν = 0.001, what is the limit, and what happens if h halves?', '0.025 s, then 0.00625 s',
  ['0.025 s, then 0.0125 s', '0.0025 s, then 0.005 s', '0.25 s, then 0.0625 s'], '10⁻⁴ / 0.004 = 0.025 s. The limit scales with h², so half the spacing gives a quarter of the step. That is why Stam solves it implicitly.');
combo(['physics/Grids', 'physics/Pressure']);
mc('A MAC cell (h = 1) has face velocities: left 1, right 3, bottom 2, top 0. What is its divergence?', '0, as as much leaves as comes in',
  ['2, as more leaves than enters', '−2, as more enters than leaves', '6, the sum of the faces'], '(3 − 1) + (0 − 2) = 0. Continuity holds, so this cell neither gains nor loses water.');

combo(['stam/Semi-Lagrangian', 'stam/Diffusion']);
mc('A cell at x = 10 has u = 3 cells/s, with Δt = 0.5 s. d0[8] = 2 and d0[9] = 6. What value does advection give?', '4',
  ['3', '5', '6'], 'Trace back to 10 − 1.5 = 8.5, halfway between cells 8 and 9: (2 + 6) / 2 = 4. Blending like this blurs, much as diffusion does.');
combo(['stam/Diffusion', 'stam/The Stable']);
mc('Why does diffuse() use Gauss–Seidel rather than one explicit step?', 'Any diffusion rate stays stable',
  ['It uses less memory', 'It never needs set_bnd', 'It is exact after one sweep'], 'Solving backwards (implicitly) cannot overshoot, so the step size Stam picks does not break it.');
combo(['stam/The Stable', 'stam/Semi-Lagrangian']);
mc('Why does vel_step project before advecting the velocity?', 'Advecting along a divergent field moves water wrongly',
  ['Advection needs pressure values', 'It makes advection faster', 'It fills the walls with dye'], 'Advection traces along the velocity, so it should be divergence-free first. A second projection cleans up after.');
combo(['stam/Semi-Lagrangian', 'stam/The Stable']);
order('Order what advect() does for the whole grid.', ['Trace each cell back by dt0 times its velocity', 'Clamp the point inside the grid', 'Blend the four nearest old values', 'Write the result into the new array', 'Call set_bnd on the new array'],
  'It reads the old array and writes the new one, and fixes the walls once every cell is done.');
combo(['stam/Semi-Lagrangian', 'stam/The Stable']);
mc('A cell next to the left wall traces back to x = −1.3. What happens before sampling?', 'It is clamped to 0.5, inside the border',
  ['It reads memory before the array', 'It wraps to the right wall', 'It is set to 0'], 'Clamping keeps indices valid. set_bnd then fills the border cells it reads from.');
combo(['stam/Diffusion', 'stam/The Stable']);
out('What does this print?', `float dt = 0.1f, diff = 0.0001f;
int N = 64;
float a = dt * diff * N * N;
printf("%.3f %.3f", a, 1 + 4 * a);`, '0.041 1.164', ['0.041 1.041', '0.010 1.041', '4.096 17.384'],
  'a = 0.1 × 0.0001 × 4096 = 0.04096, and lin_solve divides by c = 1 + 4a. The four neighbours share the rest.');

combo(['water/Water and air', 'water/FLIP']);
out('A particle had velocity 1.0. The grid had 0.8 before the solve and 1.2 after. What does the 0.9 FLIP blend give?', `float vold = 1.0f, gold = 0.8f, gnew = 1.2f;
float flip = vold + (gnew - gold);
float pic = gnew;
printf("%.2f", 0.9f * flip + 0.1f * pic);`, '1.38', ['1.40', '1.20', '1.24'],
  'FLIP adds the change, 0.4, to get 1.4. PIC copies 1.2. 0.9 × 1.4 + 0.1 × 1.2 = 1.38.');
combo(['water/SPH', 'water/Water and air']);
mc('SPH uses p = k(ρ − ρ₀), k = 2 and ρ₀ = 1000. A particle at the free surface has ρ = 950. What happens?', 'p = −100 pulls particles together',
  ['p = 100 pushes particles apart', 'p = 0, as it is at the surface', 'p = −1900 and it explodes'], 'Too few neighbours means negative pressure, which makes surface particles clump. Many codes clamp it at 0.');
combo(['water/FLIP', 'water/Water and air']);
mc('h = 0.1 and a particle sits at x = 0.37 in an AIR cell. What happens to the label?', 'Cell 3 becomes FLUID',
  ['Cell 4 becomes FLUID', 'Cell 3 stays AIR', 'Cell 3 becomes SOLID'], '(int)(0.37 / 0.1) = 3. Any cell with a particle is fluid this frame, unless it is solid.');
combo(['water/SPH', 'water/FLIP']);
mc('With 1,000 particles, how many pairs does an all-pairs search check, and how does FLIP avoid it?', '499,500; its particles only touch nearby grid cells',
  ['1,000; it sorts the particles', '1,000,000; it skips air cells', '499,500; it uses fewer particles'], 'n(n − 1)/2 = 499,500. FLIP talks to the grid, so the cost grows with n, not n².');
combo(['water/Water and air', 'water/FLIP', 'water/SPH']);
mc('Water slowly shrinks over a minute, though no particles are lost. Which fix matches an SPH idea?', 'A drift term that pushes from crowded cells',
  ['A larger time step', 'More PIC in the blend', 'Pressure in the air cells'], 'Like SPH’s pressure from density error, the drift term spreads out cells holding too many particles, which keeps the volume.');
combo(['water/FLIP', 'water/SPH']);
mc('Why is FLIP built before SPH for this tank?', 'The grid solve makes it truly incompressible',
  ['SPH needs no particles', 'FLIP has no grid', 'SPH cannot tilt'], 'SPH water is a little springy, as its pressure comes from a stiffness k. FLIP enforces zero divergence directly.');

combo(['board/Memory', 'board/Drawing']);
mc('A 466 × 40 strip and a full 466 × 466 frame, both in RGB565: about how big is each?', 'About 36 KB and 424 KB',
  ['About 18 KB and 212 KB', 'About 73 KB and 848 KB', 'About 36 KB and 36 KB'], '466 × 40 × 2 = 37,280 B; 466 × 466 × 2 = 434,312 B. A strip fits in fast internal RAM; a full frame barely fits in all 512 KB.');
combo(['board/Compute', 'board/Memory']);
out('Two Q16.16 numbers are multiplied. What does this print?', `int32_t a = 98304, b = 131072;
int32_t c = (int32_t)(((int64_t)a * b) >> 16);
printf("%d", c);`, '196608', ['12884901888', '3', '98304'],
  'a is 1.5 and b is 2.0. The product has 32 fraction bits, so shift back by 16: 196608 is 3.0 in Q16.16.');
combo(['board/Tilt', 'board/Compute']);
out('A low-pass filter with β = 0.2 starts at 0 and reads 10 twice. What does it print?', `float gx = 0, beta = 0.2f;
for (int i = 0; i < 2; i++)
  gx += beta * (10.0f - gx);
printf("%.1f", gx);`, '3.6', ['4.0', '2.0', '10.0'],
  '0 + 0.2 × 10 = 2, then 2 + 0.2 × 8 = 3.6. The `f` suffix keeps it in single-precision floats.');
combo(['board/Tilt', 'board/Drawing']);
mc('The board lies flat and spins at ω = 3 rad/s. Water sits 0.02 m from the centre. What does it feel in the screen plane?', '0.18 m/s² outward, so it gathers at the rim',
  ['9.81 m/s² downward', 'Nothing at all', '0.06 m/s² toward the centre'], 'Flat means no in-plane gravity. Centrifugal ω²r = 9 × 0.02 = 0.18 m/s², pointing out.');
combo(['board/Memory', 'board/Compute']);
mc('Six float fields at N = 128, each (N + 2)², need about 396 KB. Where should the hot inner loop’s data go?', 'Keep it small in internal SRAM; large data goes to PSRAM',
  ['All of it in PSRAM', 'All of it on the stack', 'In flash, as it is larger'], '130² × 4 × 6 = 405,600 B. That will not sit comfortably in 512 KB, and PSRAM is slower for random reads.');
combo(['board/Compute', 'board/Drawing']);
out('What does this print?', `int r = 255, g = 128, b = 0;
uint16_t c = ((r & 0xF8) << 8)
           | ((g & 0xFC) << 3) | (b >> 3);
printf("%04X", c);`, 'FC00', ['F800', 'FF80', '0400'],
  'Red keeps 5 bits at the top: 0xF800. Green 128 keeps 6 bits: 0x0400. Blue is 0. Together 0xFC00.');

combo(['view3d/3D grids', 'view3d/Vectors']);
mc('In 3D, how many neighbours does the Laplacian use, and what is the diffuse denominator?', '6 neighbours; 1 + 6a',
  ['4 neighbours; 1 + 4a', '8 neighbours; 1 + 8a', '26 neighbours; 1 + 26a'], 'Each axis adds two neighbours: ±x, ±y, ±z. The denominator grows to match.');
combo(['view3d/Cameras', 'view3d/Vectors']);
mc('Focal length 1. Where does the point (3, 1, 2) land on screen?', '(1.5, 0.5)',
  ['(3, 1)', '(6, 2)', '(1.5, 1)'], 'Divide x and y by depth z: 3/2 and 1/2. Twice as far would mean half the size.');
combo(['view3d/Finding', 'view3d/Vectors']);
mc('The water normal is taken as +∇φ, where φ is higher inside the water. The lit side looks dark. Why?', 'The normal points into the water',
  ['The light is too far away', 'The step size is too small', 'The gradient is zero'], 'φ grows into the water, so its gradient points inward. Use −∇φ, normalised.');
combo(['view3d/3D grids', 'view3d/Cameras']);
mc('A 466 × 466 screen is round. About how many rays are needed per frame?', 'About 170,500',
  ['About 217,000', 'About 108,500', 'About 466'], '466² = 217,156 pixels, and the circle covers π/4 ≈ 78.5% of them.');
combo(['view3d/Finding', 'view3d/3D grids']);
mc('A ray march steps 2 cells at a time through a grid. What can it miss?', 'Thin sheets of water',
  ['The far wall', 'The camera', 'Nothing, it is just faster'], 'A sheet thinner than one step can lie between two samples. Half a cell per step, then refining, is safer.');
combo(['view3d/Vectors', 'view3d/Cameras']);
mc('A camera looks along (0, 0, 1) with up (0, 1, 0). What is forward × up?', '(−1, 0, 0)',
  ['(1, 0, 0)', '(0, 0, 1)', '(0, −1, 0)'], '(0·0 − 1·1, 1·0 − 0·0, 0·1 − 0·0) = (−1, 0, 0). The cross product gives the camera’s side axis.');

combo(['light/Shading', 'light/Reflection']);
mc('A ray d = (1, −1, 0)/√2 hits a floor with n = (0, 1, 0). What is r = d − 2(d·n)n?', '(1, 1, 0)/√2',
  ['(−1, 1, 0)/√2', '(1, −1, 0)/√2', '(0, 1, 0)'], 'd·n = −1/√2, so add 2/√2 to y. The down part flips; the sideways part stays.');
combo(['light/Water colour', 'light/Shading']);
mc('Light crosses 4 cm of water with σ = (0.45, 0.06, 0.02) per cm for red, green and blue. What is left?', 'About 17%, 79% and 92%: blue-green',
  ['About 45%, 6% and 2%: red', 'All three about 50%: grey', 'About 0%, 0% and 100%: deep blue'], 'e^(−σd): e^−1.8 ≈ 0.17, e^−0.24 ≈ 0.79, e^−0.08 ≈ 0.92. Red fades fastest.');
combo(['light/Shadows', 'light/Shading']);
mc('Lit surfaces are covered in dark speckles. What is wrong, and how do you fix it?', 'Shadow rays hit their own surface; start them a little out along n',
  ['The light is behind the surface; flip the light', 'Gamma is applied twice; remove one', 'The normals are not normalised; normalise them'], 'This is shadow acne: rounding errors. A small offset along the normal fixes it.');
combo(['light/Reflection', 'light/Fitting']);
mc('Schlick’s F = F₀ + (1 − F₀)(1 − cos θ)⁵ with F₀ = 0.02. Why is it a lookup table on the ESP32?', 'The power is costly, and cos θ in 0–1 indexes well',
  ['F₀ changes each frame', 'Floats cannot do powers', 'Tables are more exact'], 'F goes from 0.02 head-on to 1 at grazing angles. A small table replaces the power for every pixel.');
combo(['light/Shading', 'light/Fitting']);
mc('Lighting gives 0.5 in linear light. About what value should go to the screen after gamma 2.2?', 'About 0.73',
  ['0.5', 'About 0.22', '1.1'], '0.5^(1/2.2) ≈ 0.73. On the board, a 256-entry table does this cheaply.');
combo(['light/Water colour', 'light/Fitting']);
mc('Simulating takes 25 ms and rendering 15 ms. Core 0 simulates frame n + 1 while core 1 renders frame n. What frame rate is that?', 'About 40 fps',
  ['25 fps', '67 fps', '100 fps'], 'The slower stage sets the pace: 1000 / 25 = 40. On one core it would be 1000 / 40 = 25.');

combo(['clang/Pointers', 'clang/Headers']);
out('What does this print?', `float a[4] = {1, 2, 3, 4};
float *p = a + 1;
printf("%zu ", sizeof a / sizeof *a);
printf("%td %.0f", (p + 2) - a, p[1]);`, '4 3 3', ['4 2 2', '16 3 3', '4 3 2'],
  '16 bytes / 4 = 4 elements. p + 2 is a + 3, so the difference is 3, and p[1] is a[2] = 3. `%zu` is for sizes and `%td` for pointer differences.');
combo(['clang/Headers', 'clang/C for C++']);
out('What does this print?', `#define SQ(x) x * x
printf("%d", 100 / SQ(5));`, '100', ['4', '25', '20'],
  'The macro pastes text: 100 / 5 * 5, which is 20 * 5 = 100. Brackets round the whole body fix it, or use a `static inline` function.');
combo(['clang/Memory', 'clang/Pointers']);
bug('This crashes the board when memory runs low. Tap the line to change.', `float *make_field(int n) {
  float *f = heap_caps_malloc(n * sizeof *f,
    MALLOC_CAP_SPIRAM);
  f[0] = 0;
  return f;
}`, 4, 'heap_caps_malloc can return NULL. Check it before writing, and tell the caller.');
combo(['clang/Headers', 'clang/C for simulations']);
out('What does this print?', `float x = 4;
printf("%.1f %.1f", 1 / 2 * x, 1.0f / 2 * x);`, '0.0 2.0', ['2.0 2.0', '0.5 2.0', '0.0 0.0'],
  '`1 / 2` is integer division, which is 0. `1.0f / 2` is 0.5 as a float, and stays single precision.');
combo(['clang/Memory', 'clang/C for simulations']);
mc('A FreeRTOS task with an 8 KB stack declares `float grid[66 * 66];`. What happens?', 'The stack overflows, as the array needs about 17 KB',
  ['It works, as floats are small', 'The compiler moves it to PSRAM', 'It is freed automatically'], '66 × 66 × 4 = 17,424 bytes. Make it `static`, or allocate it on the heap.');
combo(['clang/C for C++', 'clang/Pointers']);
out('What does this print?', `typedef struct { float x, y; } vec2;
void scale(vec2 *v, float k) {
  v->x *= k; v->y *= k;
}

vec2 a = { .y = 2 };
scale(&a, 3);
printf("%.0f %.0f", a.x, a.y);`, '0 6', ['3 6', '0 2', '6 6'],
  'Fields that are not named start at 0. C has no references, so `scale` takes a pointer and uses `->`.');

combo(['tools/Git', 'tools/ESP-IDF']);
mc('Which of these belong in git for an ESP-IDF project?', '`sdkconfig.defaults` yes, `build/` no',
  ['Both of them', 'Neither of them', '`build/` yes, `sdkconfig.defaults` no'], 'The defaults let a fresh clone rebuild your settings. The build folder is output and is made again.');
combo(['tools/Reading', 'tools/ESP-IDF']);
mc('`idf.py monitor` shows WHO_AM_I = 0x00, not 0x05. What next?', 'Check the I2C address and wiring first',
  ['Carry on and scale the readings', 'Flash the board again', 'Raise the CPU speed'], 'The wrong value means you are not talking to the sensor. Every later reading would be junk.');
combo(['tools/Reading', 'tools/Git']);
out('Two bytes arrive low byte first. What does this print?', `uint8_t lo = 0x34, hi = 0xFE;
int16_t v = (int16_t)(lo | (hi << 8));
printf("%d", v);`, '-460', ['65076', '13566', '460'],
  'Little endian: 0xFE34. As a signed 16-bit value that is 65076 − 65536 = −460.');
combo(['tools/ESP-IDF', 'tools/Git']);
order('Order a milestone hand-in.', ['Build and flash the board', 'Read fps in the monitor', 'Write the numbers in the README', 'Commit and push', 'Tag the commit and push tags'],
  'The grader cannot see your board, so the measurements go in the README before the tag marks that commit.');
combo(['tools/ESP-IDF', 'tools/Reading']);
mc('A task reads the sensor in a tight loop with no delay, and the board resets after a few seconds. Why?', 'The task watchdog was never fed',
  ['The sensor ran out of data', 'I2C needs a faster clock', 'The stack is too large'], 'A busy loop starves the idle task. `vTaskDelay`, or waiting for new data, lets it run.');
combo(['tools/Git', 'tools/Reading']);
mc('The grader clones your repo but has no board. How can they see the sensor works?', 'The README shows logged readings and how they were made',
  ['They cannot, so leave it out', 'The `.gitignore` lists the sensor', 'A tag holds the readings'], 'Only what is in the repo can be checked. Measured values and a short log make your claim testable.');
