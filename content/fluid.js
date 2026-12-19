wing('fluid', 'Fluid Simulation', 'Calculus, water physics and an ESP32');

floor('calc', 'Calculus bridge');
topic('Derivatives in code: limits become finite differences', 'Small sums with exact answers');
mc('f(x) = x², x = 3, h = 0.1. What is the forward difference?', '6.1', ['6', '6.01', '0.61'], '(9.61 − 9) / 0.1 = 6.1. It is off by h.');
mc('f(x) = x², x = 3, h = 0.1. What is the central difference?', '6', ['6.1', '12', '5.9'], '(9.61 − 8.41) / 0.2 = 6. The errors on the two sides cancel.');
bug('This loop should fill `d` with central differences. Tap the faulty line.', `float f[N], d[N];
for (int i = 0; i < N; i++)
    d[i] = (f[i+1] - f[i-1]) / (2*h);`, 2, 'At i = 0 and i = N − 1 it reads outside the array. Loop from 1 to N − 2.');
mc('Why can a grid simulation not let h go to 0?', 'Values exist only at the grid points', ['Division by h is not allowed', 'Limits do not exist for fluids', 'Floats cannot go below 1'], 'It stops before the limit and uses a small, fixed h.');
topic('Second derivatives, concavity, and neighbours', 'One stencil, many small sums');
mc('With h = 1, f(0) = 1, f(1) = 4 and f(2) = 9. Estimate f″(1).', '2', ['5', '8', '10'], '9 − 2·4 + 1 = 2.');
mc('A graph is concave up at a point. Where is the point?', 'Below the average of its neighbours', ['Above the average of its neighbours', 'Exactly at the average', 'At a maximum'], 'Like the bottom of a cup. Diffusion would raise it.');
bug('A test with f(x) = x² and h = 0.1 prints 0.2, not 2. Tap the faulty line.', `float left = f[i-1], right = f[i+1];
float top = right - 2*f[i] + left;
float d2 = top / h;`, 3, 'A second difference is divided by h². The result is too small by one factor of h.');
topic('Integrals as accumulation: adding up every frame', 'Riemann sums are hand-checkable');
mc('v(t) = 2t on [0, 2]. What is the left Riemann sum with Δt = 0.5?', '3', ['4', '5', '6'], '0.5 × (0 + 1 + 2 + 3) = 3. The exact value is 4.');
mc('What does `pos += vel * dt` on each frame compute?', 'A left Riemann sum of velocity', ['The derivative of position', 'The exact integral', 'The average velocity'], 'Simulating is integrating, one slice at a time.');
mc('The total water in your sim drops 1% per frame and nothing drains. What does it mean?', 'A bug or numerical leak loses mass', ['The frame rate is too high', 'The water is evaporating correctly', 'The total is measured in the wrong unit'], 'A total that should stay constant is a cheap and strong test.');
topic('Differential equations, slope fields, stepping time', 'Euler steps by hand');
mc('dy/dt = −0.5y and y = 8. What is y after one Euler step with Δt = 1?', '4', ['4.85', '7.5', '3.5'], '8 + 1·(−4) = 4. The exact value is 8e^(−0.5) ≈ 4.85.');
mc('In the slope field of dy/dx = x − y, what is the slope at (2, 1)?', '1', ['−1', '2', '3'], '2 − 1 = 1.');
bug('The dye fades half as fast on a slower screen. Tap the faulty line.', `void fade(float *dye, int n, float dt) {
    for (int i = 0; i < n; i++)
        dye[i] *= 0.998f;
}`, 3, 'A fixed factor per frame depends on the frame rate. Use `expf(-k * dt)`.');
order('Order one step of following a slope field.', ['Stand at the current point', 'Read the slope there', 'Multiply the slope by the step size', 'Add the result to move on'], 'That is Euler’s method. A fluid sim does it for each cell.');

floor('fields', 'Fields & differential equations');
topic('Vectors, partial derivatives, gradient', 'Direct computations');
mc('f(x, y) = x²y. What is ∂f/∂x?', '2xy', ['x²', '2x', '2xy + x²'], 'Treat y as a constant.');
mc('f = x² + y². What is the gradient at (1, 2)?', '(2, 4)', ['(1, 4)', '(2, 2)', '5'], '∇f = (2x, 2y). It is a vector and points uphill.');
mc('The force −∇p acts on water. Which way does it push?', 'From high pressure to low', ['From low pressure to high', 'Along lines of equal pressure', 'Always downward'], '∇p points uphill in pressure, and the minus sign flips it.');
topic('Divergence, curl, Laplacian', 'Three operators that get mixed up');
match('Match each operator to what it measures.', [['Gradient', 'Direction of steepest increase'], ['Divergence', 'Net flow out of a point'], ['Curl', 'Local spin'], ['Laplacian', 'Gap to the neighbours’ average']], 'Incompressible water has zero divergence everywhere.');
mc('What is the divergence of u = (x, y)?', '2', ['0', 'x + y', '1'], '∂x/∂x + ∂y/∂y = 1 + 1.');
mc('What is the 2D curl of u = (−y, x)?', '2', ['0', '−2', '1'], '∂v/∂x − ∂u/∂y = 1 − (−1). It is a pure rotation.');
mc('Maximum divergence is 0.8 before your projection step and 0.8 after it. What does that suggest?', 'The step never changes the velocity', ['The water is compressible', 'The time step is too small', 'The projection worked perfectly'], 'Projection exists to bring divergence close to 0. Check that it runs and writes its result back.');
topic('Differential equations & stepping time (3Blue1Brown)', 'State and stepping order');
mc('To step a pendulum forward, which state do you need?', 'Its angle and its angular velocity', ['Only its angle', 'Only its acceleration', 'Its whole history since it was released'], 'A second-order equation becomes two first-order ones.');
order('Order one pendulum step.', ['Read the angle and angular velocity', 'Compute the angular acceleration', 'Add the changes times Δt', 'Draw it'], 'Rule, change, step, repeat: the loop of every simulator.');
mc('When is replacing sin θ with θ a fair approximation?', 'For small swings', ['For fast swings', 'For heavy weights', 'For long strings only'], 'For large angles the linear version swings too fast.');
tf('Plain Euler with a large Δt can make a pendulum gain energy.', true, 'Each step overshoots a little outward. Smaller steps reduce it.');
topic('PDEs and the heat equation (3Blue1Brown)', 'Discrete heat steps by hand');
mc('T = 10 and its neighbours are 4 and 8. With k = 0.25, what is T + k(left + right − 2T)?', '8', ['7.5', '6', '12'], '10 + 0.25 × (12 − 20) = 8.');
mc('Under the heat equation, you double a sine wave’s frequency. How much faster does it decay?', '4 times', ['2 times', '8 times', 'It does not change'], 'The rate grows with frequency squared, so fine detail dies first.');
bug('This heat step gives results that depend on the loop direction. Tap the faulty line.', `for (int i = 1; i < n - 1; i++) {
    float d2 = T[i+1] - 2*T[i] + T[i-1];
    T[i] = T[i] + k * d2;
}`, 3, 'It overwrites values that the next cell still needs. Write into a second array.');

floor('physics', 'Fluid physics & grids');
topic('Pressure, density, viscosity', 'Continuity gives exact speeds');
mc('Water moves at 2 m/s in a pipe of 0.1 m². The pipe narrows to 0.05 m². What is the new speed?', '4 m/s', ['1 m/s', '2 m/s', '8 m/s'], 'The flow A·v stays the same: 0.2 = 0.05 × 4.');
match('Match each idea to its description.', [['Eulerian', 'Watch fixed points in space'], ['Lagrangian', 'Follow moving particles'], ['Viscosity', 'Friction inside the fluid'], ['Density', 'Mass per volume']], 'Grids are Eulerian and SPH is Lagrangian.');
mc('What accelerates a fluid?', 'A difference in pressure', ['High pressure on its own', 'High density on its own', 'Constant velocity'], 'Uniform pressure pushes equally from all sides.');
tf('In a grid solver, water can look like honey even with zero viscosity.', true, 'The solver itself blurs the motion. This is called numerical viscosity.');
topic('Navier–Stokes, term by term', 'Term-to-meaning matching');
match('Match each Navier–Stokes term to its job.', [['−(u·∇)u', 'The flow carries itself along'], ['−∇p / ρ', 'Keeps the flow free of divergence'], ['ν∇²u', 'Smooths out velocity'], ['f', 'Adds gravity and tilt']], 'Solvers apply them one after another. This is operator splitting.');
mc('You delete the pressure step. What does the water do?', 'It collapses into a thin layer', ['It stops moving and hangs in the air', 'It spins faster', 'It turns to ice'], 'Nothing keeps it incompressible any more.');
mc('Your water swirls forever after the tilt stops. Which term is too small?', 'Viscosity', ['Pressure', 'Advection', 'External force'], 'ν∇²u drains energy from the swirls.');
topic('Grids and finite differences', 'Index maths and stencils');
mc('`IX(i,j) = i + (N+2)*j` with N = 10. What is `IX(3, 2)`?', '27', ['23', '32', '25'], '3 + 12 × 2 = 27.');
mc('The centre is 1, its neighbours are 2, 2, 3, 3, and h = 1. What is the 5-point Laplacian?', '6', ['9', '10', '2.5'], '2 + 2 + 3 + 3 − 4·1 = 6.');
bug('Cells from different rows share memory. Tap the faulty line.', `#define N 64
#define IX(i, j) ((i) + N * (j))
float u[(N + 2) * (N + 2)];`, 2, 'Each row holds N + 2 values, so the stride must be N + 2.');
mc('Where does a staggered (MAC) grid keep velocity?', 'On the cell faces', ['At the cell centres', 'At the cell corners', 'Only on the boundary'], 'Pressure stays at the centres. This avoids checkerboard patterns.');
topic('Timesteps and stability (CFL)', 'Limits can be computed');
mc('h = 0.01, the top speed is 2 and C = 1. What is the largest stable Δt?', '0.005', ['0.02', '0.05', '0.0025'], 'Δt = h / u = 0.01 / 2.');
mc('Explicit diffusion needs Δt ≤ h²/(4ν). You halve h. What happens to the limit?', 'It becomes 4 times smaller', ['It halves', 'It doubles', 'It stays the same'], 'The limit goes with h squared.');
mc('The water turns to NaN only when you shake the board hard. What do you check first?', 'Whether Δt is too big for that speed', ['Whether the screen is too slow', 'Whether gravity points down', 'Whether the grid is too fine for the screen'], 'Faster water needs a smaller step. Take substeps or limit the speed.');

floor('stam', 'Stable Fluids');
topic('The Stable Fluids algorithm', 'The order of steps is the algorithm');
order('Order Stam’s velocity step.', ['Add the forces', 'Diffuse the velocity', 'Project for the first time', 'Advect the velocity', 'Project again'], 'Advection works best on a divergence-free field, and it brings some divergence back.');
mc('Which step does the density update not need?', '`project`', ['`add_source`', '`diffuse`', '`advect`'], 'Dye is just carried along. Only velocity must be divergence-free.');
mc('Dye leaks through the walls. Which function is the suspect?', '`set_bnd`', ['`add_source`', '`diffuse`', '`SWAP`'], 'It must negate the velocity component that points into the wall.');
mc('Why does Stam’s solver swap pointers between steps?', 'To avoid copying whole arrays', ['To free memory early', 'To run on two cores', 'To reverse time'], 'The new values become the old ones at no cost.');
tf('On its own, Stam’s solver can show water with air above it.', false, 'It assumes the box is full of fluid. A free surface needs cell labels, as in FLIP.');
topic('Semi-Lagrangian advection', 'Back-trace and blend by hand');
mc('A cell at x = 10 has u = 3 cells/s and Δt = 0.5 s. Where does the back-trace land?', '8.5', ['11.5', '7', '13'], '10 − 0.5 × 3. It looks upstream to see where the fluid came from.');
mc('Values are 2 at position 0 and 6 at position 1. What is the linear blend at 0.25?', '3', ['2.25', '4', '5'], '2 + 0.25 × (6 − 2) = 3.');
mc('Why can semi-Lagrangian advection never blow up?', 'A blend stays within its neighbours’ range', ['It uses double precision', 'It limits the frame rate when the flow is fast', 'It skips fast cells'], 'Interpolation cannot create a new maximum.');
bug('Cells near the wall read garbage memory. Tap the line that needs a clamp after it.', `float x = i - dt0 * u[IX(i,j)];
int i0 = (int)x, i1 = i0 + 1;
float s1 = x - i0, s0 = 1 - s1;`, 1, 'Clamp x to [0.5, N + 0.5] before you turn it into an index.');
mc('Sharp dye edges blur into fog within seconds. Why?', 'Each interpolation averages a little', ['The viscosity is negative', 'The dye is losing mass through the walls', 'The screen has too few colours'], 'This is numerical dissipation. MacCormack or a finer grid helps.');
topic('Diffusion, projection, linear solvers', 'Solver traits and one update');
order('Order the projection step.', ['Compute the divergence', 'Solve for the pressure', 'Subtract the pressure gradient', 'Fix the walls'], 'Measure the divergence, find the pressure that explains it, then remove it.');
mc('One Jacobi diffusion update: a = 1, x0 = 5, all neighbours 0. What is the new x?', '1', ['5', '1.25', '0'], '(5 + 1·0) / (1 + 4·1) = 1.');
match('Match each solver to its trait.', [['Gauss–Seidel', 'Uses new values straight away'], ['Jacobi', 'Uses only last sweep’s values'], ['Red–black', 'Updates like a chessboard']], 'Jacobi and red–black split easily across two cores.');
mc('Most of the frame goes to the pressure solve. What is the cheapest thing to try?', 'Fewer solver iterations', ['A larger grid', 'More dye', 'Double precision'], 'Iterations trade quality for speed. Check how it looks.');

floor('water', 'Water in a tank');
topic('Water and air: free surfaces', 'Cell labels decide the physics');
match('Match each cell type to its rule.', [['Fluid', 'Pressure is solved here'], ['Air', 'Pressure is fixed at 0'], ['Solid', 'Nothing flows through']], 'These three labels are what make a surface appear.');
mc('A closed box is completely full of water under steady gravity. What moves?', 'Nothing', ['The water swirls slowly', 'The water sinks to the bottom', 'A wave crosses the top'], 'Pressure balances gravity exactly. Sloshing needs empty space.');
mc('How should cells outside a round screen be labelled?', 'Solid', ['Air', 'Fluid', 'They need no label'], 'If they were air, water would fall into the hidden corners.');
bug('The water hangs as a blob without a surface. Tap the faulty line.', `for (int c = 0; c < CELLS; c++) {
    if (type[c] == SOLID) continue;
    solve_pressure(c);
}`, 2, 'Air cells must be skipped too. Solving them makes air behave like water.');
topic('FLIP water: one frame, step by step', 'Six ordered steps');
order('Order one FLIP frame.', ['Add gravity and move the particles', 'Push overlapping particles apart', 'Handle wall collisions', 'Copy velocities to the grid', 'Solve the pressure', 'Send changes back to the particles'], 'Particles carry the water, and the grid keeps it incompressible.');
mc('What does FLIP send from the grid back to the particles?', 'The change in velocity', ['The new velocity', 'The pressure', 'The cell labels'], 'PIC copies the new velocity itself, which is calmer but syrupy.');
mc('Your FLIP water sparkles with noise. What do you change?', 'Mix in a little more PIC', ['Use pure FLIP', 'Remove the pressure solve', 'Add more particles per cell'], 'Going from 0.99 to 0.9 FLIP damps the noise.');
bug('This blend should be 90% FLIP. Tap the faulty line.', `float pic  = new_v;
float flip = old_v + (new_v - prev_v);
vx[i] = 0.1f * flip + 0.9f * pic;`, 3, 'The weights are swapped, so this is 90% PIC: syrupy water.');
mc('The water slowly loses height although no particle is lost. What helps?', 'A term that pushes out of crowded cells', ['Stronger gravity', 'A smaller screen', 'A higher FLIP ratio, close to pure FLIP'], 'Small errors pack the particles closer. Drift compensation undoes it.');
topic('SPH: Smoothed Particle Hydrodynamics', 'Merges the video topic; small sums and order');
order('Order one SPH step.', ['Build the neighbour grid', 'Compute each density', 'Turn density into pressure', 'Sum up the forces', 'Move the particles'], 'Each step needs the result of the one before.');
mc('p = k(ρ − ρ₀) with k = 2, ρ = 1100 and ρ₀ = 1000. What is p?', '200', ['2200', '100', '4200'], '2 × 100. Too dense means positive pressure, which pushes particles apart.');
mc('In a 2D hash grid with cells as wide as the kernel radius, how many cells does a particle check?', '9', ['4', '8', '27'], 'Its own cell and the 8 around it.');
mc('SPH water bounces like jelly. What do you try first?', 'Smaller time steps', ['Fewer particles', 'A larger screen', 'No viscosity'], 'SPH pressure acts like stiff springs, and stiff springs need small steps.');
mc('Particle A pushes B harder than B pushes A. What will you see?', 'The water drifts sideways on its own', ['The water freezes', 'The particles stick together in larger clumps', 'Nothing, the errors cancel'], 'Unequal pairs create momentum. Use the average of the two pressures.');

floor('board', 'Board & display');
topic('Memory: SRAM, PSRAM, budgets', 'Byte budgets are exact');
mc('A 64×64 grid has 5 float fields. How many KB is that?', '80', ['20', '160', '320'], '64 × 64 × 5 × 4 bytes = 81 920 bytes = 80 KB.');
mc('Asking for 400 KB of internal RAM returns NULL. What is the best response?', 'Use PSRAM or a smaller grid', ['Try again in a loop', 'Ignore it, the pointer still works', 'Ask for 800 KB'], 'The ESP32-S3 has 512 KB of internal SRAM, shared with everything else.');
match('Match each memory to its character.', [['Internal SRAM', 'Fast and small'], ['PSRAM', 'Large and slower'], ['Flash', 'Keeps its contents without power']], 'Keep the arrays you use most in internal SRAM.');
mc('A 3D water sim stores u, its saved copy and its weight sums on each face. How many arrays does u cost?', '3', ['1', '2', '6'], 'A budget must count each array you allocate, not each idea.');
topic('Compute: cores, floats, fixed-point, SIMD', 'Type promotion is a great trap');
bug('This runs far slower than it should on an ESP32-S3. Tap the faulty line.', `float damp(float v, float dt) {
    float k = 0.5f * dt;
    return v * (1.0 - k);
}`, 3, '`1.0` is a double, so the maths runs in software. Write `1.0f`.');
mc('The sim takes 25 ms and drawing takes 15 ms. Run side by side on two cores, what frame rate do you get?', '40 fps', ['25 fps', '67 fps', '80 fps'], 'The slower part sets the pace: 1000 / 25 = 40.');
mc('Why multiply by `1/h` worked out in advance, and not divide by `h` in a hot loop?', 'Division is much slower', ['Division is less exact', 'Division needs a double', 'Division uses more memory'], 'Compute the reciprocal once, outside the loop.');
topic('Drawing water on the round AMOLED', 'Pixel and byte arithmetic');
mc('A strip is 466 pixels wide and 40 rows high, in RGB565. How many bytes is that?', '37 280', ['18 640', '55 920', '74 560'], '466 × 40 × 2 bytes per pixel.');
mc('Why draw air as black on an AMOLED screen?', 'Black pixels are switched off', ['Black is faster to send', 'Black hides dead pixels', 'Other colours need more RAM'], 'It saves power and gives strong contrast.');
mc('The screen shows half of the old frame and half of the new one. What is the likely cause?', 'The buffer changes while DMA sends it', ['The grid is too small', 'The screen is round', 'The colours use 16 bits rather than 24'], 'Use two buffers, and wait for each transfer to finish.');
topic('Tilt and spin: forces in the device’s frame', 'Signs and sizes of forces');
mc('An upright, still board’s accelerometer reads (0, +9.81). What gravity should the water feel?', '(0, −9.81)', ['(0, +9.81)', '(0, 0)', '(9.81, 0)'], 'At rest it measures the push that holds it up. Gravity is the opposite.');
match('Match each force to what you see.', [['Euler', 'Water lags when you twist suddenly'], ['Centrifugal', 'Water moves outward in a spin'], ['Coriolis', 'Moving water curves sideways']], 'They appear because the sim lives in the rotating frame of the device.');
mc('Spin is 2 rad/s and the water is 0.3 from the centre. What is the centrifugal acceleration ω²r?', '1.2', ['0.6', '0.36', '2.4'], '2² × 0.3 = 1.2.');
order('Order the path from sensor to water.', ['Read the raw sensor', 'Scale it and map it to screen axes', 'Smooth it', 'Compute gravity and spin forces', 'Add them to the particles'], 'Clean numbers first, then physics.');

floor('view3d', 'Into 3D');
topic('3D grids, cost, rendering', 'Cubic scaling gives exact factors');
mc('You double N in a 3D grid. By how much does memory grow?', '8 times', ['2 times', '4 times', '6 times'], '2³ = 8.');
mc('How much memory do 8 float fields on a 32³ grid take?', '1 MB', ['128 KB', '256 KB', '8 MB'], '32 768 × 4 × 8 = 1 048 576 bytes.');
mc('How many samples does trilinear interpolation blend?', '8', ['4', '6', '27'], 'The corners of a cube. Bilinear uses 4.');
mc('A 3D sim runs at 6 fps and you need 24. What is the strongest lever?', 'A smaller N', ['A brighter screen', 'Fewer colours', 'A longer time step'], 'Work goes with N³, so 32 down to 20 is about 4 times faster.');
topic('Vectors, dot and cross products for light', 'Merges the vec3 build step; exact products');
mc('What is (1, 2, 3) · (4, −1, 2)?', '8', ['(4, −2, 6)', '12', '6'], '4 − 2 + 6 = 8. A dot product is a number.');
mc('What is the length of (3, 4, 12)?', '13', ['19', '169', '12'], '√(9 + 16 + 144) = √169.');
mc('Two unit vectors have dot product 0.5. What is the angle between them?', '60°', ['30°', '45°', '90°'], 'For unit vectors the dot product is cos θ, and cos 60° = 0.5.');
bug('One bad pixel turns the whole image black. Tap the line that needs a guard before it.', `vec3 vnorm(vec3 a) {
    float len = sqrtf(vdot(a, a));
    return vscale(a, 1.0f / len);
}`, 3, 'For a zero vector this divides by 0, and NaN spreads. Check that len is greater than 0.');
topic('Cameras, rays and perspective', 'Projection sums and per-pixel order');
mc('The focal length is 1. Where on screen is the x of point (2, 1, 4)?', '0.5', ['2', '0.25', '8'], 'x/z = 2/4. Dividing by depth makes far things small.');
order('Order the work for one pixel.', ['Skip it if it is outside the round screen', 'Build the ray through it', 'Find what the ray hits first', 'Shade that point'], 'Skipping first saves about 21% of the work.');
mc('About what part of a square screen does its inscribed circle cover?', '79%', ['50%', '67%', '90%'], 'π/4 ≈ 0.785.');
topic('Finding the water surface', 'Surface rules and a step-size trap');
mc('In a density field, where is the water surface?', 'Where density crosses a threshold', ['Where density is highest', 'Where density is zero', 'At the centre of each particle'], 'This is called a level set.');
mc('Rays step 4 cells at a time, and thin sheets of water flicker. Why?', 'Rays jump right over thin water', ['The light is too dim', 'The normals are too long', 'The particles are sorted wrongly'], 'March about half a cell at a time, then refine the hit.');
bug('The lit water is bright where it should be dark. Tap the faulty line.', `vec3 normal_at(vec3 p) {
    vec3 g = density_gradient(p);
    return vnorm(g);
}`, 3, 'The gradient points into the water, where density grows. The outward normal is `vscale(g, -1)`, normalized.');
order('Order the search for a surface point.', ['Splat particles onto a density grid', 'March until the density crosses the threshold', 'Refine between the last two samples', 'Take the normal from the gradient'], 'Field, hit, refine, normal.');

floor('light', 'Light & water');
topic('Shading: diffuse light, highlights, gamma', 'Cosine and gamma values');
mc('The light is 60° from the surface normal. How bright is the diffuse light?', '50% of full', ['87% of full', '60% of full', '33% of full'], 'cos 60° = 0.5.');
mc('Why write `max(0, n·l)` and not just `n·l`?', 'Surfaces facing away would get negative light', ['The dot product of two unit vectors may exceed 1', 'It makes highlights smaller', 'It avoids a square root'], 'Less than no light makes no sense, so clamp it at 0.');
mc('Smooth gradients show stripes in RGB565. What is the fix?', 'Add a tiny dither pattern before rounding', ['Blur the finished frame before you send it', 'Use a brighter light', 'Apply gamma twice'], 'Red and blue have only 32 levels each. Dither hides the steps.');
topic('Shadows', 'Shadow acne is a classic bug');
order('Order shading with a hard shadow.', ['Find the hit point and normal', 'Move the point slightly off the surface', 'Cast a ray toward the light', 'Keep only ambient light if it is blocked'], 'The small offset keeps the ray from hitting the surface it starts on.');
mc('A lit surface is covered in dark speckles. What is the likely cause?', 'Shadow rays hit their own surface', ['The light is too far away', 'The normals are too short', 'The floor is too dark'], 'This is shadow acne, caused by rounding.');
mc('Why do real shadows have soft edges?', 'Lights have size', ['Air bends the light', 'Surfaces are never flat', 'Eyes blur dark areas'], 'Near the edge, a point can see part of the light.');
topic('Reflection, refraction and Fresnel', 'Formula results by hand');
mc('Reflect d = (0.6, −0.8, 0) about n = (0, 1, 0). What do you get?', '(0.6, 0.8, 0)', ['(−0.6, −0.8, 0)', '(−0.6, 0.8, 0)', '(0.6, −0.8, 0)'], 'd·n = −0.8, so r = d + 1.6n. Only the part along the normal flips.');
mc('Why is a lake a mirror near the horizon but clear at your feet?', 'Reflection grows at flat viewing angles', ['Distant water is deeper', 'Distant water is calmer', 'The sky is brighter close to the horizon'], 'This is the Fresnel effect. Looking straight down, water reflects only about 2%.');
tf('Light leaving water at 60° from the normal is totally reflected.', true, 'The critical angle for water is about 48.8°. Beyond it, no light gets out.');
topic('Water colour, depth and foam', 'Beer–Lambert values');
mc('A fraction 0.6 of the light survives a path through water. What survives twice the path?', '0.36', ['0.3', '0.2', '0.6'], 'The fraction is squared: 0.6 × 0.6.');
mc('Why does deep water look blue-green?', 'Red light is absorbed first', ['Blue light is created by the water', 'The floor is blue', 'Red light travels too fast'], 'Each colour has its own absorption rate.');
bug('Deep water comes out grey, not blue. Tap the line to blame.', `vec3 sigma = { 0.9f, 0.9f, 0.9f };
c.x *= expf(-sigma.x * d);
c.y *= expf(-sigma.y * d);
c.z *= expf(-sigma.z * d);`, 1, 'All channels fade equally. Red needs a much larger value than blue.');
topic('Fitting a renderer on the ESP32-S3', 'Merges the render-resolution step; cycle budgets');
mc('You halve the render width and height. What happens to the cycles available per pixel?', '4 times as many', ['Twice as many', 'Half as many', '8 times as many'], 'There are a quarter as many pixels to share the same time.');
mc('A 240 MHz core renders at 20 fps and needs 1000 cycles per pixel. How many pixels fit in a frame?', '12 000', ['4 800', '120 000', '240 000'], '240 000 000 / 20 / 1000.');
mc('Which of these should be rendered once, ahead of time?', 'The container, which never moves on screen', ['The water surface', 'The highlights, which follow the moving lamp', 'The foam'], 'Anything fixed relative to the camera can be a stored image.');

floor('clang', 'C for simulations');
topic('C for C++ programmers: what’s missing', 'Habit-by-habit translation');
bug('This is compiled as C. Tap the line that fails.', `sim_t s;
sim_init(&s, 64);
s.step(0.01f);
sim_free(&s);`, 3, 'C structs have no methods. Write `sim_step(&s, 0.01f)`.');
match('Match each C++ feature to its C replacement.', [['Method', 'Function that takes a struct pointer'], ['Reference', 'Pointer'], ['Namespace', 'Name prefix such as `sim_`'], ['Destructor', '`sim_free()` that you call yourself']], 'The struct pointer plays the role of `this`.');
mc('Which line is fine in C but an error in C++?', '`float *u = malloc(64);`', ['`int x = 5;`', '`float *u = NULL;`', '`bool ok = true;`'], 'C converts `void *` without a cast.');
topic('Pointers, arrays and out-parameters', 'sizeof surprises');
out('On a 64-bit Mac, what does this print?', `void f(float a[]) {
    printf("%zu", sizeof a);
}
int main(void) {
    float u[64];
    f(u);
}`, '8', ['256', '64', '4'], 'An array parameter is really a pointer, and a pointer is 8 bytes there.');
bug('This scales only the first two numbers. Tap the faulty line.', `void scale(float *a, float k) {
    int n = sizeof a / sizeof a[0];
    for (int i = 0; i < n; i++)
        a[i] *= k;
}`, 2, '`sizeof a` is the size of the pointer. Pass the length as a parameter.');
mc('How do you call `void minmax(const float *a, int n, float *lo, float *hi)`?', '`minmax(u, n, &lo, &hi);`', ['`minmax(&u, n, lo, hi);`', '`minmax(u, n, *lo, *hi);`', '`minmax(u[], n, lo, hi);`'], 'Pass the addresses so the function can write the results.');
topic('Memory without RAII', 'Ownership mistakes are tappable');
bug('The caller gets a pointer to dead memory. Tap the line that causes it.', `float *make_grid(void) {
    float g[4096] = {0};
    return g;
}`, 2, 'g lives on the stack and is gone after the return. Use `malloc`, or make it `static`.');
order('Order the life of an allocation.', ['Call `malloc`', 'Check for NULL', 'Use the memory', 'Call `free` once', 'Set the pointer to NULL'], 'The last step turns a later misuse into an obvious crash.');
mc('A task has an 8 KB stack. What does `float u[66*66];` inside it do?', 'Overflows the stack', ['Fits with room to spare', 'Goes to the heap automatically', 'Fails to compile'], '66 × 66 × 4 is about 17 KB.');
topic('Headers, macros and finding C bugs', 'Macro expansion is exact');
bug('`IX(i, j + 1)` gives the wrong cell. Tap the faulty line.', `#define N 64
#define IX(i, j) i + (N + 2) * j
u[IX(i, j + 1)] = 0;`, 2, 'It expands to `i + (N + 2) * j + 1`. Put brackets around each parameter and the whole body.');
out('What does this print?', `float k = 1 / 2 * 10.0f;
printf("%.1f", k);`, '0.0', ['5.0', '0.5', '20.0'], '`1 / 2` is integer division, so it is 0 before the 10 is used.');
order('Order a C build.', ['The preprocessor expands headers and macros', 'Each `.c` file becomes an object file', 'The linker joins the object files', 'You run the program'], 'A missing library shows up only at the link step.');
topic('C for simulations, tested on your Mac first', 'Merges the PPM build step; practical checks');
mc('The sim works on the Mac but glitches on the ESP32. What is the best next step?', 'Rebuild on the Mac with AddressSanitizer', ['Lower the screen brightness', 'Rewrite the sim in C++', 'Add a short delay after each frame is drawn'], 'It stops at the first out-of-bounds access, which the ESP32 hides.');
mc('What makes a good automatic test for a simulation?', 'A value that physics says cannot change', ['A screenshot that must match exactly', 'The colour of the first pixel', 'The time it takes to compile'], 'For example, the particle count or the total amount of water.');
mc('A PPM image comes out slanted. What is the likely cause?', 'Rows are not exactly width × 3 bytes', ['The header says P6', 'The colours are in the wrong order', 'The file has too many frames'], 'Each row then starts a little further off than the last.');

floor('tools', 'Toolchain & sensor');
topic('Git, GitHub and a repo that can be graded', 'Commands to tasks; merges repo setup');
match('Match each command to its job.', [['`git add -A`', 'Stage all changes'], ['`git commit`', 'Save a snapshot locally'], ['`git push`', 'Upload commits'], ['`git tag m2`', 'Name the current commit']], 'Tags need their own upload: `git push --tags`.');
mc('3000 files from `build/` are already tracked by git. You add `build/` to `.gitignore`. What else is needed?', '`git rm -r --cached build`', ['`git push --force`', '`git init` again', 'Nothing, they vanish'], '`.gitignore` affects only untracked files. `--cached` keeps your local copies.');
order('Order the first day of a project.', ['Create the repository', 'Add a `.gitignore`', 'Run the first build', 'Commit and push'], 'Ignore rules go in before the first build, so nothing generated gets committed.');
mc('Which of these belongs in git?', '`sdkconfig.defaults`', ['`build/`', 'Compiled binaries', 'Rendered video frames'], 'Commit your settings and sources. Anything generated can be rebuilt.');
topic('ESP-IDF: build, flash, monitor', 'Order and symptoms');
order('Order the steps for a new ESP-IDF project.', ['`idf.py set-target esp32s3`', '`idf.py menuconfig`', '`idf.py build`', '`idf.py -p PORT flash monitor`'], 'Set the target first, because it resets the configuration.');
mc('"Task watchdog got triggered" appears. What does it usually mean?', 'A task loops without pausing', ['The battery is low', 'The flash memory is full', 'The USB cable came loose'], 'Call `vTaskDelay(1)` once per frame so other tasks get a turn.');
mc('`esp_timer_get_time()` goes from 1 250 000 to 1 275 000 during a frame. How long did it take?', '25 ms', ['25 s', '2.5 ms', '25 µs'], 'It counts microseconds: 25 000 µs, or 40 fps.');
mc('Why flash an unchanged demo before writing any code?', 'It proves the tools, cable and board work', ['It unlocks the chip', 'It installs the sensor driver for good', 'It makes all of your later builds much faster'], 'After that, any problem is in your own code.');
bug('This prints 0.00004 where about 40 fps is expected. Tap the faulty line.', `int64_t t0 = esp_timer_get_time();
draw_frame();
int64_t dt = esp_timer_get_time() - t0;
float fps = 1.0f / dt;`, 4, 'dt is in microseconds, so use `1e6f / dt`.');
topic('Reading the QMI8658 motion sensor', 'Byte order and scaling are exact');
mc('Bytes arrive low first: `0x00`, then `0x10`. What is the 16-bit value?', '4096', ['16', '1', '256'], '(0x10 << 8) | 0x00 = 0x1000.');
mc('At ±4 g, a raw reading of 32768 means 4 g. What does 4096 mean?', '0.5 g', ['1 g', '0.125 g', '2 g'], 'One g is 8192 counts, and 4096 is half of that.');
mc('The water slowly spins while the board lies still. What was skipped?', 'Removing the gyro’s bias', ['Setting the screen colour', 'Reading all three axes', 'Enabling PSRAM'], 'Average the gyro at rest, then subtract it from later readings.');
mc('The sensor’s `WHO_AM_I` register returns 0x00, not 0x05. What do you check first?', 'The I2C address and pins', ['The gyro range', 'The filter strength', 'The frame rate'], 'You are probably not talking to the chip at all.');
order('Order the sensor’s start-up.', ['Find its I2C address', 'Check `WHO_AM_I`', 'Set the ranges', 'Enable the sensors', 'Average the gyro at rest'], 'Check who you are talking to before you write settings. Calibrate last.');
