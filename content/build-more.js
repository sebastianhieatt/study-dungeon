// More questions for the topics in build.js.
at('b-particles', 'Code: a circle every frame, with fps');
bug('The last strip runs off the bottom of the screen. Tap the line that needs a limit.', `for (int y0 = 0; y0 < 466; y0 += 40) {
    int y1 = y0 + 40;
    fill(strip, y0, y1);
    send(strip, y0, y1);
}`, 2, '466 is not a multiple of 40. Clamp y1 to 466.');
mc('Shapes are right but the colours are wrong on the board. What do you suspect?', 'The two bytes of each pixel are swapped', ['The circle test uses squared distances', 'The strip buffer is too small for a row', 'The frame rate is too low for the panel'], 'Some panels want the high byte first.');
mc('Why print the fps once a second and not on each frame?', 'Printing itself slows the loop', ['The timer changes only once a second', 'The monitor shows one line at a time', 'The fps is the same on every frame'], 'An average over a second is also easier to read.');
out('What does this print?', `int rows = 466, strip = 40;
printf("%d %d", rows / strip, rows % strip);`, '11 26', ['12 26', '11 40', '11.65 0'], 'Integer division drops the fraction: 11 full strips and 26 rows left over.');
at('b-particles', 'Code: particles under gravity');
bug('This should be semi-implicit Euler. Tap the line that is in the wrong place.', `for (int i = 0; i < n; i++) {
    py[i] += vy[i] * dt;
    vy[i] += gy * dt;
}`, 2, 'The position must use the new velocity, so the velocity is updated first.');
mc('Here angle 0 means straight down, y points down and g = 9.81. What is (gx, gy) at 90° clockwise?', '(9.81, 0)', ['(0, 9.81)', '(0, −9.81)', '(9.81, 9.81)'], 'gx = g·sin θ and gy = g·cos θ.');
mc('From rest, g = 10 and dt = 0.1. How far has a particle fallen after 2 semi-implicit steps?', '0.3', ['0.1', '0.2', '0.4'], 'The speeds are 1 and 2, so it moves 0.1 + 0.2.');
mc('What makes "one particle, 100 steps from rest" a good unit test?', 'You can work out the exact answer by hand', ['It uses every function in the program', 'It looks good in the finished video', 'It runs only on the board, never on the Mac'], 'The speed must be 9.81 after one second.');
at('b-particles', 'Code: the round tank wall');
order('Order the wall step for one particle.', ['Find its offset from the centre', 'Skip it if it is inside', 'Compute the outward normal', 'Place it on the circle', 'Remove its outward velocity'], 'Fix the position first, then the velocity.');
mc('A particle is 0.6 from the centre and R = 0.49. How far is it moved back?', '0.11', ['0.49', '0.6', '1.09'], '0.6 − 0.49.');
bug('This normal is not a unit vector. Tap the faulty line.', `float dx = px[i] - cx, dy = py[i] - cy;
float r = sqrtf(dx*dx + dy*dy);
float nx = dx / R, ny = dy / R;
float s = vx[i]*nx + vy[i]*ny;`, 3, 'Divide by the particle’s own distance r, not by the tank radius R.');
mc('Why is the wall radius the tank radius minus the particle radius?', 'So the whole particle stays inside, not just its centre', ['So the particles bounce back a little faster', 'So the square root can be left out', 'So the grid has an even number of cells'], 'For example 0.5 − 0.01.');
at('b-particles', 'Code: divergence and its tests');
mc('A test field is u = −y, v = x. What divergence should each inner cell show?', '0', ['2', '−2', 'x − y'], 'It is a pure swirl, so nothing flows in or out.');
mc('A test uses u = x² and v = 0. What is the divergence at x = 0.25?', '0.5', ['0.0625', '0.25', '2'], '2x. Central differences are exact for a parabola.');
order('Order a divergence test.', ['Fill u and v from a formula', 'Call `divergence()`', 'Find the largest error', 'Print PASS or FAIL'], 'Known input, known answer, measured error.');
bug('This loop reads outside the array. Tap the faulty line.', `for (int j = 1; j <= N; j++)
    for (int i = 1; i <= N + 1; i++)
        div[IX(i,j)] = u[IX(i+1,j)]
                     - u[IX(i-1,j)];`, 2, 'The inner cells run from 1 to N. At i = N + 1 it reads column N + 2.');
at('b-particles', 'Code: choosing dt with CFL');
mc('h = 1/64, C = 1 and vmax = 2. What is dt?', 'About 0.0078 s', ['About 0.031 s', 'About 0.0039 s', 'About 0.125 s'], '1 / (64 × 2) = 1/128.');
mc('Why compare squared speeds while you look for the fastest particle?', 'You then need only one square root at the end', ['Squared speeds are always smaller', 'Squares take less memory than floats', 'The CFL formula uses the squared speed'], 'The largest square belongs to the largest speed.');
mc('dt changes from frame to frame and the animation speed wobbles. What is missing?', 'Equal substeps that fill the whole frame', ['A higher limit for the particle speed', 'A second core for the drawing task', 'A larger cell size for fast particles'], 'Each frame must cover the same amount of simulated time.');
out('What does this print?', `float frame = 0.05f, dt = 0.02f;
int steps = (int)ceilf(frame / dt);
printf("%d", steps);`, '3', ['2', '2.5', '4'], '2.5 rounded up.');

at('b-stam', 'Code: advect()');
bug('Fast flow still reads outside the grid. Tap the line that comes too early.', `int i0 = (int)x;
if (x < 0.5f) x = 0.5f;
if (x > N + 0.5f) x = N + 0.5f;
float s1 = x - i0;`, 1, 'The index must be computed after the clamps.');
mc('What should `advect` do to a field that is the same everywhere?', 'Leave it unchanged', ['Fade it a little each step', 'Move it to one side', 'Set it to zero at the walls'], 'Any blend of equal values gives the same value, so this is an easy test.');
mc('The weights are s0 = 0.75, s1 = 0.25, and the two values are 4 and 8. What is the blend?', '5', ['6', '7', '12'], '0.75 · 4 + 0.25 · 8.');
at('b-stam', 'Code: set_bnd(), lin_solve() and diffuse()');
mc('u = 1 in the cells next to the left wall. What is `u[IX(0,j)]` after `set_bnd(1, u)`?', '−1', ['1', '0', '0.5'], 'The wall lies between the two cells, and there the average is 0.');
mc('dt = 0.01, diff = 0.0001 and N = 100. What is a = dt · diff · N²?', '0.01', ['0.0001', '0.001', '1'], '0.000001 × 10 000.');
mc('What does `set_bnd` store in a corner cell?', 'The average of its two border neighbours', ['The value of the opposite corner', 'Zero, because corners are solid', 'The largest value next to it'], 'The corners have no inner neighbour of their own.');
bug('Velocity leaks through the walls during the solve. Tap the line after which a call is missing.', `for (int k = 0; k < iters; k++) {
    sweep_inner_cells(x, x0, a, c);
}
copy_result(x);`, 2, 'Call `set_bnd(b, x)` after each sweep, inside the loop.');
at('b-stam', 'Code: project() and the divergence test');
mc('How do you check `project()` with no known answer?', 'Compare the largest divergence before and after', ['Compare the dye colour with the last run', 'Count how many cells have a pressure', 'Check that the velocity is zero everywhere'], 'Start from random velocities. It should drop at least 10 times.');
bug('This should remove the pressure gradient from v. Tap the faulty line.', `// for each inner cell
float g = p[IX(i+1,j)] - p[IX(i-1,j)];
v[IX(i,j)] -= 0.5f * g / h;`, 2, 'v is the y velocity, so use `p[IX(i,j+1)] - p[IX(i,j-1)]`.');
mc('Where is time best measured when you compare N = 48 with N = 64?', 'On the board, around one velocity step', ['On the Mac, since both have the same speed', 'On the board, including the printing', 'In the video, by counting frames'], 'The board’s speed is what matters. Put the numbers in a small table.');

at('b-flip', 'Code: the staggered grid and cell labels');
mc('h = 1/64 and px = 0.5. Which column is the particle in?', '32', ['31', '64', '0'], '`(int)(px / h)` = 0.5 × 64.');
mc('Where is the centre of cell (i, j)?', '((i + 0.5)h, (j + 0.5)h)', ['(i·h, j·h)', '((i + 1)h, (j + 1)h)', '(i + 0.5, j + 0.5)'], 'i·h is its left edge, so add half a cell.');
bug('A particle exactly on the right edge writes outside the array. Tap the line that needs a clamp after it.', `int i = (int)(px[k] / h);
g->type[i + G * j] = FLUID;
g->count++;`, 1, 'At px = 1 the index is G. Clamp it to G − 1.');
mc('Roughly how many cells should be fluid?', 'The area of the water divided by h²', ['Exactly one for each particle', 'All the cells that are not solid', 'The number of particles times h'], 'A quick check that the labels make sense.');
at('b-flip', 'Code: particles to grid and back (FLIP/PIC)');
mc('A face received weighted velocities 1.0 and 2.0 with weights 0.5 and 0.5. What is its velocity?', '3', ['1.5', '2', '6'], 'Divide the sum 3.0 by the weight sum 1.0.');
bug('Some face velocities turn into NaN. Tap the faulty line.', `for (int f = 0; f < FACES; f++) {
    g->u[f] = g->u[f] / g->du[f];
    g->prev_u[f] = g->u[f];
}`, 2, 'Faces with no particle nearby have weight 0. Divide only where `du > 0`.');
mc('The water drifts sideways by itself after the transfer. What was probably forgotten?', 'The half-cell offset of the face grids', ['The limit for the particle speed', 'The gravity vector from the sensor', 'The second of the two cores'], 'u and v sit on different faces, so each needs its own offset.');
at('b-flip', 'Code: the pressure solve on fluid cells');
mc('A cell has a solid wall on one side and outflow 0.6. With no over-relaxation, how much does each open face change?', '0.2', ['0.15', '0.6', '0.12'], 'Three faces are open: 0.6 / 3.');
mc('Why do air cells act as pressure 0?', 'They are open, but never solved', ['They are marked as solid', 'Their velocity is set to zero', 'They contain very light particles'], 'Skipping them is what creates a free surface.');
mc('div = −0.4, four faces are open, over-relaxation is 1. What is the correction `pr`?', '0.1', ['−0.1', '0.4', '−1.6'], '−(−0.4) / 4. Water flows in, so the faces are pushed outward.');
at('b-flip', 'Code: keeping the water’s volume');
order('Order the build of a hash grid.', ['Count the particles in each cell', 'Add the counts up to get start positions', 'Write each particle’s index into its cell’s range'], 'Counts, prefix sums, then fill.');
bug('Separating particles makes the water creep to one side. Tap the line after which a step is missing.', `float s = 0.5f * (2*r - d) / d;
px[a] += dx * s;
// next pair`, 2, 'Both must move: `px[b] -= dx * s` too.');
mc('Which set of tests fits this step?', 'Particle count, all inside, and fluid cells within 5%', ['Frame rate, colour depth and screen size', 'Speed of each particle, pressure and file size', 'Number of walls, gravity and stack size'], 'They check that no water is lost, leaks or shrinks.');
out('Counts are turned into start positions. What does this print?', `int count[4] = {2, 0, 3, 1};
int start = 0;
for (int c = 0; c < 4; c++) {
    printf("%d ", start);
    start += count[c];
}`, '0 2 2 5', ['2 2 5 6', '0 2 0 3', '2 0 3 1'], 'Each cell starts where the ones before it end.');

at('b-board', 'Code: the QMI8658 driver');
order('Order the driver’s start-up.', ['Find the address on the bus', 'Check `WHO_AM_I`', 'Turn on auto-increment', 'Set ranges and rates', 'Enable both sensors'], 'Calibration comes after that, while the board is still.');
mc('What does beta = 1 do in the filter `f += beta * (raw - f)`?', 'No smoothing at all', ['The strongest smoothing', 'It freezes the value', 'It doubles each reading'], 'The value jumps straight to each new reading.');
mc('A still board reads 0.02 rad/s after calibration. What will the water do?', 'Turn slowly by itself', ['Stay perfectly level', 'Flow up the wall', 'Fall twice as fast'], 'That is about 1.1° each second of spin that is not there.');
at('b-board', 'Code: tilt and spin forces in the sim');
mc('ω goes from 1.0 to 1.5 rad/s in 0.1 s. What is the angular acceleration α?', '5 rad/s²', ['0.5 rad/s²', '0.05 rad/s²', '15 rad/s²'], '0.5 / 0.1.');
mc('On the desktop you set a constant spin and no gravity. What should the particles do?', 'Drift outward', ['Fall to the bottom', 'Gather in the centre', 'Stay where they are'], 'That tests the centrifugal force by itself.');
mc('The water jitters although you hold the board still. Which input is the likely cause?', 'α computed from unfiltered gyro values', ['Gravity scaled to simulation units', 'The wall radius used for collisions', 'The colour table used for drawing'], 'Differences between noisy readings make large spikes.');
bug('This should add the Coriolis force. Tap the faulty line.', `// a = (2*w*vy, -2*w*vx)
float ax =  2 * w * vy[k];
float ay = -2 * w * vy[k];
vx[k] += ax * dt;  vy[k] += ay * dt;`, 3, 'The y part depends on the x velocity: `-2 * w * vx[k]`. The force is always sideways to the motion.');
at('b-board', 'Code: the FLIP sim on the board');
mc('The board resets with "stack overflow" in the sim task. What do you change?', 'Move big arrays off the stack, or enlarge it', ['Lower the priority of the drawing task', 'Use a smaller display strip buffer', 'Call `printf` less often in the loop'], 'Task stacks are only a few KB.');
mc('Why measure sim time and draw time separately?', 'To see which one to speed up', ['Their sum is always the frame time', 'The timer cannot measure both together', 'The display needs both numbers to start'], 'On two cores the slower one sets the pace.');
bug('This should put the strip where the display hardware can read it. Tap the faulty line.', `size_t n = 466 * 40 * sizeof(uint16_t);
uint16_t *strip =
    heap_caps_malloc(n, MALLOC_CAP_SPIRAM);
if (!strip) abort();`, 3, 'Ask for `MALLOC_CAP_DMA`.');
at('b-board', 'Code: simulate on one core, render on the other');
mc('A 32³ density grid of floats is kept three times. How much memory is that?', '384 KB', ['128 KB', '96 KB', '1.5 MB'], '32 768 × 4 bytes = 128 KB for each.');
order('Order one hand-off.', ['The sim picks a free buffer', 'It writes the new density', 'It marks the buffer as ready, under the lock', 'The renderer marks it as in use', 'The renderer draws from it'], 'The lock covers only the changes of index.');
mc('Which buffer may the sim write into?', 'The one that is neither ready nor in use', ['The one that the renderer is reading', 'The newest finished one', 'Any one, as long as it is fast'], 'With three buffers there is always one.');
mc('What does the lock protect here?', 'The indices that say which buffer is which', ['The colours of the finished image', 'The whole of each density grid while it is drawn', 'The speed of the two cores'], 'So it is held only for a moment.');

at('b-3d', 'Code: 3D grid and trilinear transfers');
out('`CI(i,j,k) = i + G*(j + G*k)`. What does this print?', `#define G 10
#define CI(i,j,k) ((i) + G*((j) + G*(k)))
printf("%d", CI(3, 2, 1));`, '123', ['33', '321', '24'], '3 + 10 · (2 + 10).');
mc('Which test checks the 8 trilinear weights of any particle?', 'They add up to 1', ['They are all equal', 'They are all above 0.1', 'They multiply to 1'], 'Otherwise the transfer would create or lose momentum.');
mc('What does the tank look like if you extrude the round screen into depth?', 'A cylinder', ['A sphere', 'A cube', 'A cone'], 'Cells outside it are marked as solid.');
at('b-3d', 'Code: 7-point pressure solve and 3D tests');
mc('An inner fluid cell touches no wall in 3D. What is its count of open faces?', '6', ['4', '7', '8'], 'Two along each axis.');
bug('A 2D solver was ported to 3D and corrects too strongly. Tap the faulty line.', `float div = du + dv + dw;
float open = sx0 + sx1 + sy0 + sy1;
float pr = -div / open * relax;`, 2, 'Add `sz0 + sz1`. With only four faces counted, the correction is too large.');
mc('Why must a 3D test include motion along z?', 'Errors in the z faces stay hidden without it', ['The z axis is the slowest to compute', 'Gravity never acts along x or y', 'The count of particles depends on z'], 'A test that looks like 2D passes even if z is broken.');
mc('Outflow is 0.9 before the solve. Which value after it meets "at least 10 times smaller"?', '0.08', ['0.1', '0.45', '0.8'], 'The limit is 0.09.');
at('b-3d', 'Code: one ray per pixel');
mc('How do you get the camera’s right axis from forward and world-up?', 'With a cross product, then normalize', ['With a dot product, then clamp', 'By adding them and halving the result', 'By swapping x and y of forward'], 'The cross product is perpendicular to both.');
mc('The picture is upside down. Which line do you check?', 'The one that turns the pixel row into sy', ['The one that normalizes the ray', 'The one that sets the field of view', 'The one that skips the corners'], 'Rows count downward, so sy = 1 − 2(py + 0.5)/W.');
mc('Which direction should the ray of the centre pixel have?', 'The same as the camera’s forward axis', ['The same as the light direction', 'Straight up, along the world axis', 'Any one, since it depends on the width'], 'That makes it an easy test.');
at('b-3d', 'Code: finding the surface and its normal');
mc('You keep the surface between t0 = 1.00 and t1 = 1.04. What is the next test point?', '1.02', ['1.00', '1.04', '2.04'], 'Bisection always tries the middle.');
mc('What should `sample_density` return outside the grid?', '0', ['0.5', '1', 'The last value inside'], 'Outside there is no water, so a ray never finds a false surface.');
bug('Thin sheets of water disappear. Tap the line to change.', `float cell = 1.0f / G;
float step = 3.0f * cell;
float t = t_enter;
while (t < tmax && rho(t) < 0.5f) t += step;`, 2, 'Three cells per step jumps over thin water. Use about half a cell.');

at('b-light', 'Code: diffuse and specular light');
mc('n·l = −0.3 and kd = 0.8. What is the diffuse light after clamping?', '0', ['−0.24', '0.24', '0.5'], 'The surface faces away from the light.');
mc('How often must the light be turned into the device frame?', 'Once per frame', ['Once per pixel', 'Once at start-up', 'Once per particle'], 'The tilt is the same for all pixels of a frame.');
mc('l = (0, 1, 0) and v = (1, 0, 0). What is the half vector?', '(0.707, 0.707, 0)', ['(1, 1, 0)', '(0.5, 0.5, 0)', '(0, 0, 1)'], 'Add them, then normalize the sum.');
at('b-light', 'Code: gamma, dithering, RGB565 and shadows');
mc('How many values can RGB565 show for green?', '64', ['32', '128', '256'], '6 bits. Red and blue have 5 bits, so 32.');
out('What does this print?', `int r = 255, g = 0, b = 0;
int c = ((r >> 3) << 11) | ((g >> 2) << 5)
      | (b >> 3);
printf("%X", c);`, 'F800', ['FF00', '001F', '07E0'], 'Pure red fills the top five bits.');
mc('When is gamma applied in the output steps?', 'After shading and before the dither', ['Before the light is computed', 'After packing into 16 bits', 'Only when the panel swaps bytes'], 'Light adds up in linear space.');
at('b-light', 'Code: reflect, refract and Fresnel');
mc('Why write `m*m*m*m*m` and not `powf(m, 5)`?', 'A few multiplications are much cheaper', ['`powf` works only with doubles', 'The result is more than twice as bright', '`powf` cannot handle values below 1'], 'This runs for each pixel.');
mc('F₀ = 0.02 and cos θ = 0.5. What is Schlick’s F?', 'About 0.05', ['About 0.02', 'About 0.5', 'About 0.98'], '0.02 + 0.98 × 0.5⁵ ≈ 0.051.');
order('Order the colour of one water pixel.', ['Look up the reflected direction', 'Find the refracted colour', 'Compute the Fresnel factor', 'Blend the two'], 'colour = F · reflected + (1 − F) · refracted.');
at('b-light', 'Code: water colour by depth (and foam)');
mc('What should `absorb` return for a path of length 0?', 'The colour unchanged', ['Black', 'Pure blue', 'Half of the colour'], 'e⁰ = 1, which makes a quick test.');
order('Order the refracted colour.', ['Bend the ray into the water', 'March until it leaves the water', 'Look up the container colour there', 'Multiply each channel by e^(−σd)'], 'Then Fresnel blends it with the reflection.');
mc('Which σ per channel (red, green, blue) gives blue-looking deep water?', '(4.5, 0.9, 0.6)', ['(0.6, 0.9, 4.5)', '(0.9, 0.9, 0.9)', '(0.6, 4.5, 0.6)'], 'Red must be absorbed the most.');
bug('Colours depend on the grid size. Tap the faulty line.', `// sigma is per tank width
int cells = count_water_cells(ray);
float d = cells;
c.x *= expf(-sigma.x * d);`, 3, 'd must be in tank widths too: `cells * h`.');

// ---- Third batch: at least 8 questions per topic ----
at('b-particles', 'Code: a circle every frame, with fps');
mc('`esp_timer_get_time()` went up by 50,000 between frames. What is the frame rate?', '20 fps',
  ['50 fps', '5 fps', '200 fps'], 'It counts microseconds: 50,000 µs is 0.05 s, and 1 / 0.05 = 20.');
at('b-particles', 'Code: particles under gravity');
mc('Gravity comes from angle θ as g_x = g sin θ and g_y = g cos θ. Which θ makes g_x = g?', 'π/2 radians',
  ['90, as the code uses degrees', '0 radians', 'π radians'], '`sinf` and `cosf` take radians. Passing 90 would point gravity somewhere odd.');
at('b-particles', 'Code: the round tank wall');
mc('A particle sits exactly at the tank centre, so r = 0. What must the wall code do?', 'Skip it, as n = d / r would divide by zero',
  ['Push it to the wall', 'Set its velocity to zero', 'Delete the particle, as it is stuck in the centre'], 'The centre is far from the wall, so nothing needs doing. Guard against r = 0 before dividing.');
at('b-particles', 'Code: divergence and its tests');
mc('A test fills u = x using the index i, not the cell centre (i − 0.5)h. What happens?', 'The field is h times too big, so the test fails',
  ['Nothing changes', 'The divergence becomes 0', 'The program crashes when it reads past the array'], 'Positions must be in tank units. Using raw indices scales every value by 1/h.');
at('b-particles', 'Code: choosing dt with CFL');
mc('Why clamp dt to `dt_max`, such as 1/60 s?', 'Slow water would otherwise take huge steps',
  ['To make the sim run faster', 'Because CFL needs it', 'So that dt is never exactly 0 when the water is still'], 'A tiny top speed gives a giant CFL step, which forces and walls cannot handle.');

at('b-flip', 'Code: the staggered grid and cell labels');
mc('In `grid_init`, when is a cell solid?', 'Its centre is more than 0.5 from (0.5, 0.5)',
  ['Any corner is outside the circle', 'It holds no particles', 'It is on row 0 or column 0, at the border of the grid'], 'The test uses the cell centre ((i + 0.5)h, (j + 0.5)h) against the round tank.');
at('b-flip', 'Code: particles to grid and back (FLIP/PIC)');
mc('Why is `prev_u` copied before the pressure solve?', 'FLIP needs the change the solve made',
  ['PIC needs the old value', 'To undo the pressure solve if it fails to converge', 'The solve reads it as input'], 'FLIP adds u − prev_u to each particle. Without the copy, that change is lost.');
at('b-flip', 'Code: the pressure solve on fluid cells');
mc('A fluid cell has `st == 0`. What does the solver do?', 'Skip it: no face can move',
  ['Divide by 1 instead', 'Set its pressure to 1', 'Mark it as air, so the pressure there is 0'], 'Every neighbour is solid, so there is nowhere for water to go.');
at('b-flip', 'Code: keeping the water’s volume');
mc('What cell size does the hash grid use for particles of radius r?', '2r, so overlaps sit in the same or next cell',
  ['r', 'One grid cell h', '4r'], 'Two particles can only overlap when closer than 2r, so checking the 3 × 3 block around a particle finds every pair.');

at('b-board', 'Code: the QMI8658 driver');
mc('At ±4 g, the raw accelerometer reads 8192. What is that in m/s²?', '9.81',
  ['4', '39.24', '1'], '8192 counts are 1 g at this range: 8192 × 9.81 / 8192.');
at('b-board', 'Code: tilt and spin forces in the sim');
mc('Why is α worked out from the filtered ω, not the raw one?', 'Differencing makes noise far worse',
  ['Raw ω has the wrong units', 'The raw gyro gives degrees', 'Filters change the sign'], 'Dividing small noisy changes by a small Δt gives huge spikes. Filter first, and filter α again.');
at('b-board', 'Code: the FLIP sim on the board');
mc('Why print the free heap at start-up?', 'To see how much room the buffers left',
  ['To speed up allocation', 'The watchdog needs it to know the board started well', 'To free unused memory'], 'It shows at once whether a bigger grid or more particles would still fit.');
at('b-board', 'Code: simulate on one core, render on the other');
mc('How long should the lock be held?', 'Only for the swap of buffer indices',
  ['For the whole render', 'For the whole sim step', 'For the whole frame, so nothing changes while drawing'], 'A short lock means neither core waits for the other’s real work.');

at('b-3d', 'Code: 3D grid and trilinear transfers');
mc('In 3D, which parts of the accelerometer reading go into gravity?', 'x, y and z',
  ['Only x and y', 'Only z', 'None, it is fixed'], 'The 2D sim drops z. In 3D the whole vector matters.');
at('b-3d', 'Code: 7-point pressure solve and 3D tests');
mc('Why may the 3D solve need more iterations than the 2D one?', 'Changes must spread across far more cells',
  ['Floats are less exact in 3D', 'The over-relaxation must be 1', 'Six faces cancel out, so each sweep does half as much'], 'A pressure change travels about one cell per sweep, and 3D grids have many more cells to reach.');
at('b-3d', 'Code: one ray per pixel');
mc('With fov = 90°, what is t = tan(fov/2)?', '1',
  ['0.5', '1.57', '0'], 'tan 45° = 1. Pass radians to `tanf`: π/4.');
mc('How often does `camera_init` run?', 'Once, as the camera is fixed to the tank',
  ['Once per pixel', 'Once per frame', 'Whenever the board tilts, as the light changes then'], 'The camera never moves relative to the screen, so the basis is built once.');
at('b-3d', 'Code: finding the surface and its normal');
mc('Which density value marks the water surface in `march`?', '0.5',
  ['0', '1', 'The rest density'], 'The surface is where the density crosses 0.5, going from below to above.');

at('b-light', 'Code: diffuse and specular light');
mc('What colour is the specular highlight added as?', 'White, on top of the base colour',
  ['The water’s base colour', 'Black', 'The ambient colour'], 'A highlight is the light’s own colour reflected, so it is added as white.');
at('b-light', 'Code: gamma, dithering, RGB565 and shadows');
mc('Why add a Bayer threshold before cutting to 5 or 6 bits?', 'To hide banding in smooth gradients',
  ['To sharpen edges', 'To save memory', 'To make soft shadows without casting extra rays'], 'Few levels give visible bands. Small patterned offsets turn them into fine texture.');
at('b-light', 'Code: reflect, refract and Fresnel');
mc('What does the pre-baked `env` image show?', 'The container, seen from the tank centre in every direction',
  ['The water surface', 'The previous frame', 'A sky photo'], 'Baked once on the desktop, it gives reflections without tracing more rays.');
at('b-light', 'Code: water colour by depth (and foam)');
mc('Where does the cheap foam go?', 'Near the surface, where particles move fast',
  ['On every wall', 'Where the water is deepest', 'Only in still water'], 'Fast particles near the surface mark splashes, so they are whitened.');
