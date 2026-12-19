wing('build', 'Workshop (bonus)', 'Build the water tank in C, step by step');

floor('b-particles', 'Particles & walls', ['physics']);
topic('Code: a circle every frame, with fps', 'Strip maths and frame order');
mc('A 466-row screen is sent in strips of 40 rows. How many strips are there?', '12', ['11', '11.65', '40'], '11 full strips and one of 26 rows. Clamp the last one.');
mc('Which test needs no square root for "inside a circle of radius r"?', '`dx*dx + dy*dy < r*r`', ['`dx + dy < r`', '`dx*dx + dy*dy < r`', '`abs(dx) < r && abs(dy) < r`'], 'Compare squared distances.');
order('Order one drawn frame.', ['Read the start time', 'Fill a strip', 'Send the strip', 'Repeat for all rows', 'Read the end time'], 'Time the whole frame, not one strip.');
topic('Code: particles under gravity', 'Integrator order and units');
order('Order one integration step.', ['Compute gravity from the tilt angle', 'Add gravity × dt to the velocity', 'Add velocity × dt to the position', 'Handle the walls'], 'Velocity first, then position: semi-implicit Euler.');
bug('The particles fall in a strange direction. Tap the faulty line.', `float tilt = 30.0f;   // degrees
float gx = g * sinf(tilt);
float gy = g * cosf(tilt);`, 1, '`sinf` and `cosf` take radians. Convert with `30.0f * M_PI / 180.0f`.');
mc('A particle starts at rest with g = 9.81. What is its speed after 100 steps of 0.01 s?', '9.81', ['0.0981', '98.1', '4.905'], '100 × 0.01 = 1 second of falling.');
topic('Code: the round tank wall', 'Remove only the outward part');
bug('Water sticks to the wall and will not slide. Tap the faulty line.', `if (r > R) {
    px[i] = cx + R * nx;
    py[i] = cy + R * ny;
    vx[i] = vy[i] = 0;
}`, 4, 'It kills the sliding motion too. Remove only the part along the normal.');
mc('v = (3, 4) and the outward unit normal is (0, 1). What is v after the wall step?', '(3, 0)', ['(0, 4)', '(3, −4)', '(0, 0)'], 'v·n = 4, so subtract 4·n. The sideways motion stays.');
mc('When should the outward velocity be left alone?', 'When it already points inward', ['When the particle is fast', 'When the wall is curved', 'Never'], 'Remove it only if v·n is positive. Otherwise particles stick.');
topic('Code: divergence and its tests', 'Known answers catch scale bugs');
mc('A divergence test uses u = x, v = y. What should each inner cell show?', '2', ['0', '1', 'x + y'], '∂x/∂x + ∂y/∂y = 2.');
mc('That test prints 128 with N = 64. What went wrong?', 'It filled u with the index, not the position', ['It divided by h twice', 'It skipped the border cells when taking the maximum', 'It used floats'], 'Index steps are 1, not h = 1/64, so the result is 64 times too large.');
bug('This divergence is wrong. Tap the faulty line.', `float du = u[IX(i+1,j)] - u[IX(i-1,j)];
float dv = v[IX(i+1,j)] - v[IX(i-1,j)];
div[IX(i,j)] = (du + dv) / (2*h);`, 2, 'v must be differenced along j: `v[IX(i,j+1)] - v[IX(i,j-1)]`.');
topic('Code: choosing dt with CFL', 'Substep counts are exact');
mc('A frame lasts 0.033 s, and CFL allows steps of 0.012 s. How many equal substeps?', '3', ['2', '4', '33'], '0.033 / 0.012 = 2.8, rounded up.');
bug('This crashes or returns infinity when the water is still. Tap the faulty line.', `float cfl_dt(float h, float vmax) {
    float dt = h / vmax;
    return dt < DT_MAX ? dt : DT_MAX;
}`, 2, 'At rest `vmax` is 0. Return `DT_MAX` early in that case.');
order('Order the time stepping for a frame.', ['Find the fastest particle', 'Compute dt and clamp it', 'Work out the number of substeps', 'Run the sim that many times'], 'Equal substeps keep the animation speed steady.');

floor('b-stam', 'Stable Fluids in C', ['stam']);
topic('Code: advect()', 'Clamp and aliasing bugs');
order('Order the inner loop of `advect`.', ['Trace back from the cell', 'Clamp the position to the grid', 'Find the cell indices and weights', 'Blend four old values'], 'Clamp before you turn the position into an index.');
mc('N = 64, dt = 0.01, u = 2, i = 10. Where is the back-traced x?', '8.72', ['9.98', '11.28', '9.36'], 'dt0 = 0.01 × 64 = 0.64, and 10 − 0.64 × 2 = 8.72.');
mc('The back-traced x is 8.72. What weight does cell 9 get?', '0.72', ['0.28', '0.5', '8.72'], 'x is 0.72 of the way from cell 8 to cell 9. Cell 8 gets 0.28.');
bug('The dye smears in one direction. Tap the faulty line.', `void dens_step(float dt) {
    diffuse(0, dens0, dens, DIFF, dt);
    advect(0, dens, dens, u, v, dt);
}`, 3, 'Source and destination are the same array. Read from `dens0` and write to `dens`.');
mc('Which test checks `advect` most directly?', 'With dt0·u = 1, a bright cell moves one cell', ['The total run time is lower than that of `diffuse`', 'The screen is not black', 'The array has no negative index'], 'Known input, known answer.');
topic('Code: set_bnd(), lin_solve() and diffuse()', 'One constant, one sign');
bug('Diffusion makes the total grow. Tap the faulty line.', `void diffuse(int b, float *x, float *x0) {
    float a = dt * diff * N * N;
    lin_solve(b, x, x0, a, 1 + a, 20);
}`, 3, 'The divisor must be `1 + 4*a`, because there are four neighbours.');
mc('At the left wall, what does `set_bnd` do to u, the horizontal velocity?', 'Copies the inner value with its sign flipped', ['Copies the inner value as it is', 'Sets it to 1', 'Leaves it as the solver last calculated it there'], 'Then the average at the wall is zero, so nothing flows through.');
mc('At the left wall, what does `set_bnd` do to v, the vertical velocity?', 'Copies the inner value as it is', ['Copies it with its sign flipped', 'Sets it to 0', 'Swaps it with u'], 'v runs along that wall, so it may slide.');
order('Order one solver iteration.', ['Loop over the inner cells', 'Set each cell from x0 and its neighbours', 'Call `set_bnd`', 'Start the next iteration'], 'The walls are refreshed after each sweep.');
topic('Code: project() and the divergence test', 'Order plus before-and-after numbers');
order('Order `project()`.', ['Compute divergence and set p to 0', 'Fix the borders of both', 'Solve for p', 'Subtract its gradient from u and v', 'Fix the velocity borders'], 'Measure, solve, subtract, then the walls.');
mc('Maximum divergence goes from 3.1 to 2.9 after `project()`. What is likely?', 'The gradient has a wrong sign or scale', ['The result is as good as expected', 'The grid is too large', 'The dye is too dark'], 'At 20 iterations it should drop by at least 10 times.');
mc('Which call turns the shared solver into a pressure solver?', '`lin_solve(0, p, div, 1, 4, n)`', ['`lin_solve(1, p, div, 4, 1, n)`', '`lin_solve(0, div, p, 1, 1, n)`', '`lin_solve(2, p, div, 0, 4, n)`'], 'a = 1 and c = 4: each cell becomes (div + its neighbours) / 4.');
bug('Pressure builds up strangely from frame to frame. Tap the line to fix.', `for each inner cell:
    div = -0.5 * h * (du + dv)
    p = p_last_frame
set_bnd(div); set_bnd(p)
lin_solve(p, div)`, 3, 'In Stam’s version p starts at 0 each time.');
tf('More solver iterations leave less divergence but take longer.', true, 'Measure it at 5, 10, 20 and 40, then pick the cheapest that looks right.');

floor('b-flip', 'FLIP in C', ['water']);
topic('Code: the staggered grid and cell labels', 'Array sizes and label resets');
mc('A staggered grid has 64×64 cells. How many horizontal velocities (u) does it store?', '4160', ['4096', '4225', '8192'], 'u sits on vertical faces: 65 × 64.');
order('Order the cell labelling.', ['Mark cells outside the circle solid, once', 'Each frame, reset the rest to air', 'Mark cells with a particle as fluid', 'Solve the pressure'], 'Labels follow the particles, so they change on each frame.');
bug('Cells stay "fluid" after the water has left. Tap the line where a reset is missing.', `void grid_label(grid_t *g, parts_t *p) {
    // start of the frame
    for (int k = 0; k < p->n; k++)
        g->type[cell_of(p, k)] = FLUID;
}`, 2, 'Before marking fluid cells, set every non-solid cell back to AIR.');
topic('Code: particles to grid and back (FLIP/PIC)', 'Weights are exact');
mc('tx = 0.25 and ty = 0.5. What is the weight (1 − tx)(1 − ty)?', '0.375', ['0.125', '0.75', '0.5'], '0.75 × 0.5.');
bug('The water is syrupy at any FLIP ratio. Tap the faulty line.', `float pic  = sample(g->u, x, y);
float flip = sample(g->u, x, y);
vx[k] = ratio * flip + (1 - ratio) * pic;`, 2, 'FLIP is the old particle velocity plus the grid change: `vx[k] + pic - sample(g->prev_u, x, y)`.');
order('Order the transfers.', ['Zero the grid and its weights', 'Splat the particle velocities', 'Divide by the weights and save a copy', 'Solve the pressure', 'Send velocities back to the particles'], 'The copy must be saved before the pressure solve changes the grid.');
mc('All particles move at (1, 0), with no pressure solve. What is each velocity after the round trip?', '(1, 0)', ['(0, 0)', '(0.9, 0)', '(1, 0.1)'], 'A uniform velocity must survive, whatever the FLIP ratio.');
topic('Code: the pressure solve on fluid cells', 'One-cell updates by hand');
mc('A cell’s outflow is 0.6 and four faces are open, with no over-relaxation. How much does each face change?', '0.15', ['0.6', '0.3', '0.1'], '0.6 / 4. The correction is shared among the open faces.');
order('Order the update of one cell.', ['Skip it unless it is fluid', 'Count its open faces', 'Compute its outflow', 'Compute the correction', 'Move the open faces'], 'Faces next to solid cells are scaled by 0, so they stay put.');
mc('Which over-relaxation value makes this solver blow up?', '2.1', ['1.0', '1.5', '1.9'], 'It must stay below 2. Around 1.9 converges fast.');
bug('This update pushes water the wrong way. Tap the faulty line.', `float div = u_right - u_left + v_top - v_bottom;
float pr = div / open * 1.9f;
u_left  -= s_left  * pr;
u_right += s_right * pr;`, 2, 'The sign is wrong. It must be `-div / open`, so that outflow is reduced.');
topic('Code: keeping the water’s volume', 'Overlap arithmetic and hash grids');
mc('Two particles of radius 0.01 are 0.012 apart. How far does each one move?', '0.004', ['0.008', '0.012', '0.002'], 'They overlap by 0.02 − 0.012 = 0.008, and each moves half.');
mc('Why use a hash grid and not check every pair of particles?', 'The work grows with n, not n²', ['It uses no memory', 'It makes the particles round', 'It removes the need for walls'], 'With 2000 particles, all pairs would be about 2 million checks.');
mc('When should the rest density be measured?', 'Once the water fills its cells evenly', ['In the middle of a splash, at top speed', 'On each frame', 'Before any particle exists'], 'It is the target that crowded cells are compared with.');

floor('b-board', 'Onto the board', ['board', 'tools']);
topic('Code: the QMI8658 driver', 'Start-up order and filter maths');
mc('A low-pass filter uses beta = 0.2. Its value is 0 and a reading of 10 arrives. What is the new value?', '2', ['10', '8', '0.2'], '0 + 0.2 × (10 − 0).');
bug('Accelerations come out about 10 times too small. Tap the faulty line.', `// ±4 g range: 8192 counts per g
float to_ms2(int16_t raw) {
    return raw / 8192.0f;
}`, 3, 'That gives g, not m/s². Multiply by 9.81.');
mc('Why read all six axes in one burst?', 'All values then belong to the same moment', ['It doubles the resolution of every reading', 'It removes the gyro bias', 'It needs no I2C address'], 'Six separate reads are slower, and the axes drift apart in time.');
bug('Negative readings turn into large positive ones. Tap the faulty line.', `int read_axis(const uint8_t *b) {
    int raw = (b[1] << 8) | b[0];
    return raw;
}`, 2, 'Cast the combined value: `(int16_t)((b[1] << 8) | b[0])`. Otherwise the sign bit is lost.');
topic('Code: tilt and spin forces in the sim', 'Sign errors have visible symptoms');
mc('With the board upright, water climbs to the top of the screen. What is the bug?', 'The accelerometer’s sign was not flipped', ['The gyro is not calibrated', 'The time step is too small', 'The wall has a radius that is far too large'], 'Gravity is minus the reading.');
bug('This should add the centrifugal push. Tap the faulty line.', `float rx = px[k] - 0.5f;
float ry = py[k] - 0.5f;
vx[k] += w * rx * dt;
vy[k] += w * w * ry * dt;`, 3, 'The acceleration is ω²r, so it needs `w * w`.');
order('Order the force pipeline.', ['Read and filter the sensor', 'Compute gravity in sim units', 'Find how fast the spin changes', 'Add all forces to the velocities', 'Move the particles'], 'Forces change velocity, and velocity changes position.');
topic('Code: the FLIP sim on the board', 'Two tasks, one snapshot');
mc('The drawn water is sometimes torn for one frame. What is the fix?', 'Draw from a copy made under a lock', ['Draw with a higher priority', 'Use more particles', 'Skip every second frame'], 'The draw task was reading positions while the sim changed them.');
mc('2000 particles have px, py, vx and vy as floats. How many bytes is that?', '32 000', ['8 000', '16 000', '64 000'], '2000 × 4 × 4.');
order('Order the board’s start-up.', ['Start the display and sensor', 'Allocate buffers and check them', 'Calibrate the gyro', 'Start the sim and draw tasks'], 'Calibrate before the sim starts to use the forces.');
mc('Which buffer needs DMA-capable memory?', 'The strip sent to the display', ['The particle positions', 'The gravity vector', 'The README numbers'], 'The display hardware reads it directly, without the CPU.');
topic('Code: simulate on one core, render on the other', 'Triple buffering logic');
mc('Why use three buffers between the sim and the renderer?', 'The sim always has a free one to write', ['Three frames are drawn at once', 'Each colour needs its own buffer', 'One is kept as a backup in case a frame fails'], 'One is ready, one is being drawn, and one is free.');
bug('The sim stalls whenever a frame is drawn. Tap the line in the wrong place.', `lock(buf_lock);
in_use = ready;
render(density_buf[in_use]);
unlock(buf_lock);`, 3, 'Rendering is slow. Hold the lock only for the swap, and render after the unlock.');
tf('If the sim runs at 30 fps and the renderer at 12, some sim frames are never drawn.', true, 'That is fine. The renderer always takes the newest finished one.');

floor('b-3d', 'The 3D solver', ['view3d']);
topic('Code: 3D grid and trilinear transfers', 'Weights and strides');
mc('tx = ty = tz = 0.5. What is each of the 8 trilinear weights?', '0.125', ['0.5', '0.25', '1'], '0.5³. All eight add up to 1.');
bug('Different cells share memory in this 3D grid. Tap the faulty line.', `#define G 32
#define CI(i, j, k) ((i) + G * (j) + G * (k))
float dens[G * G * G];`, 2, 'Each slice holds G × G values, so k must be multiplied by `G * G`.');
mc('G = 32. How many velocities sit on the x-faces?', '33 792', ['32 768', '35 937', '98 304'], '33 × 32 × 32.');
order('Order the port from 2D to 3D.', ['Add z to the particles and grid', 'Add the new velocity faces', 'Switch to 8 weights', 'Use the full gravity vector', 'Rerun the tests in 3D'], 'Data first, then transfers, then forces, then tests.');
topic('Code: 7-point pressure solve and 3D tests', 'Two more faces, same maths');
mc('A 3D cell has outflow 0.6 and six open faces. How much does each face change?', '0.1', ['0.15', '0.6', '0.06'], '0.6 / 6.');
bug('In 3D the water sinks through the floor. Tap the faulty line.', `float du = U(i+1,j,k) - U(i,j,k);
float dv = V(i,j+1,k) - V(i,j,k);
float dw = W(i,j,k+1) - W(i,j,k);
float div = du + dv;`, 4, 'The z faces are missing from the outflow: `du + dv + dw`.');
mc('What should stay exactly constant over 500 steps?', 'The number of particles', ['The speed of each particle', 'The number of fluid cells', 'The largest pressure'], 'It is the simplest sanity test, and it catches a lot.');
topic('Code: one ray per pixel', 'Pixel centres and camera setup');
mc('Pixel 0 of a 100-pixel-wide image: what is `2*(px + 0.5)/W - 1`?', '−0.99', ['−1', '0', '−0.5'], '2 × 0.5 / 100 − 1. The +0.5 samples the centre of the pixel.');
bug('The picture is wildly distorted. Tap the faulty line.', `void camera_init(camera_t *c, float fov_deg) {
    float half = fov_deg * 0.5f;
    c->tan_half_fov = tanf(half);
}`, 2, '`tanf` takes radians, so multiply by π/180 here.');
order('Order ray generation.', ['Build the camera axes once', 'Turn the pixel into screen coordinates', 'Skip it if it is outside the circle', 'Combine the axes into a direction', 'Normalize the direction'], 'Only the first step runs once. The rest runs per pixel.');
topic('Code: finding the surface and its normal', 'Bisection halves exactly');
mc('A 0.02-wide step is refined with 5 bisections. How wide is the final bracket?', '0.000625', ['0.004', '0.001', '0.00125'], '0.02 / 2⁵.');
bug('Rays that miss the water hang the program. Tap the faulty line.', `float t = t_enter;
while (density(o, d, t) < 0.5f) {
    t += step;
}
return t;`, 2, 'It needs a second exit, such as `t < tmax`, for rays that never hit.');
mc('In bisection the midpoint is still outside the water. What do you do?', 'Move the outside end to the midpoint', ['Move the inside end to the midpoint', 'Start again with a smaller step', 'Return the midpoint'], 'Always keep the surface between the two ends.');
mc('You test with a perfect sphere of water. What should each normal do?', 'Point away from the centre', ['Point toward the centre', 'Point toward the camera', 'Point straight up'], 'A shape with a known answer makes errors obvious.');

floor('b-light', 'Lighting the water', ['light']);
topic('Code: diffuse and specular light', 'Half vector and rotation bugs');
bug('Highlights appear on the wrong side. Tap the faulty line.', `vec3 l = vnorm(light_dir);
vec3 v = ray_dir;
vec3 h = vnorm(vadd(l, v));
float spec = powf(vdot(n, h), 64);`, 2, 'v must point from the surface to the eye, so it is minus the ray direction.');
mc('The highlight moves opposite to the real lamp when you tilt. What is the likely bug?', 'The light uses the inverse rotation', ['The shininess is too high', 'The ambient light is zero', 'The normals are not smooth'], 'Use the same rotation as for gravity.');
mc('You raise the shininess from 32 to 128. What happens to the highlight?', 'It gets smaller and sharper', ['It gets larger and softer', 'It moves to the edge', 'It changes colour'], '0.95³² ≈ 0.19, but 0.95¹²⁸ ≈ 0.001.');
order('Order the shading of one pixel.', ['Get the surface normal', 'Form the light, view and half vectors', 'Compute diffuse and specular', 'Add them to the ambient light'], 'Rotating the light happens once per frame, before any pixel.');
topic('Code: gamma, dithering, RGB565 and shadows', 'Bit packing with the notes’ garbled line fixed', 'The packing formula in the notes is garbled; corrected here');
order('Order the colour output.', ['Shade in linear light', 'Apply gamma', 'Add the dither', 'Cut and pack to RGB565'], 'Light adds up in linear space, so gamma comes after shading.');
mc('Which line packs 8-bit r, g, b into RGB565?', '`(r>>3)<<11 | (g>>2)<<5 | b>>3`', ['`(r>>3)<<10 | (g>>3)<<5 | b>>3`', '`r<<11 | g<<5 | b`', '`(r>>2)<<11 | (g>>3)<<5 | b>>3`'], 'Red keeps 5 bits, green 6 and blue 5.');
mc('The finished image looks pale and washed out. What is a likely cause?', 'Gamma was applied twice', ['Gamma was never applied', 'The light is too weak', 'The dither is too small'], 'Without any gamma it would look too dark.');
bug('Lit areas are covered in speckles. Tap the faulty line.', `float shadow(vec3 hit, vec3 n, vec3 l) {
    vec3 start = hit;
    return march(start, l) ? 0.0f : 1.0f;
}`, 2, 'The ray hits its own surface. Start at `vadd(hit, vscale(n, eps))`.');
topic('Code: reflect, refract and Fresnel', 'Limit cases have known values', 'One formula is cut off in the notes; restated in full');
mc('In Schlick’s formula with F₀ = 0.02, what is F when you look straight down (cos θ = 1)?', '0.02', ['1', '0', '0.98'], 'F = F₀ + (1 − F₀)(1 − cos θ)⁵, and the last factor is 0. At a grazing angle it reaches 1.');
mc('A ray goes from air into water. Which η = n₁/n₂ do you use?', '1 / 1.33', ['1.33', '1', '0.02'], 'Going out of the water it flips to 1.33.');
mc('In `refract3`, k = 1 − η²(1 − c²) comes out negative. What does it mean?', 'Total internal reflection', ['The normal is too long', 'The ray missed the water', 'The water is too deep'], 'There is no refracted ray, so all the light reflects.');
bug('This blend shows reflections when you look straight down. Tap the faulty line.', `float f0 = 0.02f;
float c = vdot(d, n);
float F = f0 + (1 - f0) * powf(1 - c, 5);`, 2, 'The ray points toward the surface, so cos θ = −d·n.');
topic('Code: water colour by depth (and foam)', 'Path length and lookup tables');
mc('σ = 0.45 and d = 2. What fraction of the light is left?', 'About 0.41', ['About 0.10', 'About 0.55', 'About 0.90'], 'e^(−0.9) ≈ 0.407.');
mc('Which distance goes into the absorption formula?', 'Along the refracted ray, inside the water', ['From the eye to the point where the ray hits', 'From the lamp to the surface', 'Across the whole tank'], 'It ends where the ray leaves the water or hits the container.');
mc('Calling `expf` for every pixel is too slow. What replaces it?', 'A lookup table filled at start-up', ['A `double` version of it', 'A longer time step for the simulation', 'A second call to `powf`'], 'A table read costs only a few cycles.');
