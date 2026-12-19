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
