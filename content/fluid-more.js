// More questions for the topics in fluid.js.
at('calc', 'Derivatives in code: limits become finite differences');
mc('f[4] = 3, f[6] = 8 and h = 0.5. What is the central difference at i = 5?', '5', ['10', '2.5', '1'], '(8 − 3) / (2 · 0.5) = 5.');
mc('What is the derivative of 3x⁴ at x = 1?', '12', ['3', '4', '81'], '12x³ at x = 1.');
mc('A particle is at 2 m and moves at 3 m/s. Where is it after a 0.1 s frame?', '2.3 m', ['2.03 m', '5 m', '2.1 m'], 'New position ≈ old position + velocity × Δt.');
mc('Your forward-difference slope is a bit off. What is the cheapest way to improve it?', 'Switch to the central difference', ['Use a much finer grid', 'Take the limit exactly', 'Average two runs of the same formula'], 'The errors on the left and right mostly cancel.');
tf('Acceleration is the derivative of velocity.', true, 'And velocity is the derivative of position, so a sim steps both.');

at('calc', 'Second derivatives, concavity, and neighbours');
mc('f(x) = x³. What is f″(2)?', '12', ['8', '6', '24'], 'f″ = 6x.');
mc('Three neighbouring values are all 5. What is the second difference there?', '0', ['5', '10', '−5'], 'A flat line has no curvature, so diffusion leaves it alone.');
mc('A cell sits at the top of a bump (f″ < 0). What does diffusion do to it?', 'Lowers it', ['Raises it', 'Leaves it alone', 'Moves it to the next cell'], 'It is above its neighbours’ average, and diffusion pulls it toward that average.');
bug('This should be the second difference of `f`. Tap the faulty line.', `float left  = f[i-1];
float right = f[i+1];
float top   = right - f[i] + left;
float d2    = top / (h*h);`, 3, 'The centre counts twice: `right - 2*f[i] + left`.');

at('calc', 'Integrals as accumulation: adding up every frame');
mc('What is the exact value of ∫₀² 2t dt?', '4', ['2', '3', '8'], 't² from 0 to 2.');
mc('Readings of 2, 4 and 6 m/s come every 0.5 s. What distance does the left Riemann sum give?', '6 m', ['12 m', '4 m', '24 m'], '(2 + 4 + 6) × 0.5.');
mc('Why does a left sum come out too low when v keeps increasing?', 'Each slice uses its smallest value', ['The slices overlap', 'The last slice is counted twice', 'Δt is negative'], 'The left end of each slice is the lowest point.');
mc('You halve Δt. What happens in general?', 'Better accuracy, twice the steps', ['Better accuracy, half the steps', 'Worse accuracy, twice the steps', 'No change'], 'Every step costs time, so a real-time sim has to choose.');
mc('A 64×64 grid covers a 1×1 box, and each cell has density 0.5. What is the total dye?', '0.5', ['2048', '32', '0.25'], '4096 cells × 0.5 × (1/64)² = 0.5.');

at('calc', 'Differential equations, slope fields, stepping time');
mc('Which function solves dy/dt = ky with y(0) = y₀?', 'y₀ · e^(kt)', ['y₀ + kt', 'k · e^(y₀t)', 'y₀ · t^k'], 'The rate is proportional to the amount, so it grows or decays exponentially.');
mc('Dye is multiplied by 0.998 on each frame. What kind of change is that?', 'Exponential decay', ['Linear decay', 'Oscillation', 'Random noise'], 'The same fraction is lost each time, not the same amount.');
mc('dy/dt = 2y and y = 3. What is y after one Euler step with Δt = 0.5?', '6', ['3.5', '9', '4'], '3 + 0.5 × (2 · 3) = 6.');
tf('Euler’s method follows the true curve exactly if the step is small but not zero.', false, 'It follows a tangent for each step, so a small error always remains.');

at('fields', 'Vectors, partial derivatives, gradient');
mc('What is (3, −1) · (2, 4)?', '2', ['10', '(6, −4)', '−2'], '3·2 + (−1)·4 = 2.');
mc('Which of these is a vector field?', 'Velocity at each point', ['Temperature at each point', 'Pressure at each point', 'Density at each point'], 'It has a direction at each point. The others are one number per point.');
mc('f(x, y) = 3x + y². What is ∂f/∂y?', '2y', ['3', '3 + 2y', 'y²'], 'x is held fixed, so 3x counts as a constant.');
bug('This should be the x part of the pressure gradient. Tap the faulty line.', `float r = p[IX(i, j+1)];
float l = p[IX(i-1, j)];
float gx = (r - l) / (2*h);`, 1, 'The x derivative moves only i: `p[IX(i+1, j)]`.');
tf('The gradient of a scalar field is itself a scalar field.', false, 'It has one part for each direction, so it is a vector field.');

at('fields', 'Divergence, curl, Laplacian');
mc('What is ∇²f for f = x² + 3y²?', '8', ['2', '6', '4'], '2 + 6.');
mc('A point has positive divergence. What does it act like?', 'A source', ['A sink', 'A wall', 'A whirlpool'], 'More flows out than in. Water must have neither sources nor sinks.');
mc('Which quantity does vorticity confinement use to keep swirls alive?', 'Curl', ['Divergence', 'Pressure', 'Density'], 'Curl finds the spinning places, and a small force strengthens them.');
mc('What is the divergence of u = (−y, x)?', '0', ['2', '−2', 'x − y'], 'A pure rotation carries water around without adding or removing any.');
bug('This should compute 2D curl. Tap the faulty line.', `float dv = v[IX(i+1,j)] - v[IX(i-1,j)];
float du = u[IX(i,j+1)] - u[IX(i,j-1)];
float curl = (dv + du) / (2*h);`, 3, 'Curl is ∂v/∂x − ∂u/∂y, so the two parts are subtracted.');

at('fields', 'Differential equations & stepping time (3Blue1Brown)');
mc('θ = 1, its rate is 2 and Δt = 0.1. What is θ after one Euler step?', '1.2', ['3', '1.02', '2.1'], '1 + 2 × 0.1.');
mc('What does one point in phase space stand for?', 'The complete state at one moment', ['One particle of the fluid', 'The average over time', 'The final resting place'], 'For a pendulum that is its angle and its angular velocity.');
mc('A damped pendulum is drawn in phase space. What does its path look like?', 'A spiral into the centre', ['A straight line outward', 'A closed circle', 'Random dots'], 'It loses energy and comes to rest at angle 0 and speed 0.');
mc('What does a differential equation give you directly?', 'A rule for how things change', ['The answer at every time', 'The starting values', 'The size of the step'], 'You get the path by following that rule from a start.');

at('fields', 'PDEs and the heat equation (3Blue1Brown)');
mc('Besides the equation, what fixes the solution of a heat problem?', 'Initial and boundary conditions', ['The unit of temperature', 'A second equation for pressure', 'The colour of the rod'], 'You must say how it starts and what happens at the edges.');
mc('What does an insulated end of a rod mean in the maths?', '∂T/∂x = 0 there', ['T = 0 there', 'T grows there', '∂T/∂t = 1 there'], 'No heat flows out, so the slope is flat. In code you copy the neighbour’s value.');
mc('Which step of a fluid sim is the heat equation in disguise?', 'Diffusion', ['Advection', 'Projection', 'Adding gravity'], 'Dye spreading and viscosity both pull each cell toward its neighbours.');
mc('Why does a viscous fluid lose its small swirls first?', 'Fine detail decays fastest', ['Small swirls are lighter', 'Big swirls push them out', 'The grid deletes them'], 'The decay rate grows with the square of the frequency.');
mc('T = 20 and both neighbours are 20. What does a heat step do?', 'Nothing', ['Cools it a little', 'Warms it a little', 'Sets it to 0'], 'It already equals the average of its neighbours.');

at('physics', 'Pressure, density, viscosity');
mc('What is kinematic viscosity ν?', 'μ / ρ', ['μ · ρ', 'ρ / μ', 'p / ρ'], 'Viscosity divided by density.');
mc('A smoke tutorial lets "density" fade over time. Should your water do that?', 'No, in a tank it is real mass', ['Yes, all fluids fade', 'Yes, but only near the surface', 'No, unless the tank is round'], 'In smoke sims the word means dye. Losing water mass is a bug.');
mc('A pipe’s area triples. What happens to the speed of the water in it?', 'It drops to a third', ['It triples', 'It stays the same', 'It drops to a ninth'], 'A·v stays constant.');
tf('The same pressure everywhere pushes water to one side.', false, 'Only a difference in pressure makes it move.');

at('physics', 'Navier–Stokes, term by term');
mc('Where does tilting the device enter the equations?', 'In the external force', ['In the viscosity', 'In the pressure', 'In the divergence'], 'Gravity points in a new direction.');
mc('How many scalar equations is incompressible 2D Navier–Stokes?', '3', ['1', '2', '4'], 'Momentum in x, momentum in y, and zero divergence.');
mc('What is operator splitting?', 'Handling each term as its own step', ['Cutting the grid in two, one half for each core', 'Solving all terms at once', 'Running the sim twice'], 'Add forces, advect, diffuse, project: each is simple by itself.');
tf('The advection term means that the flow carries its own velocity along.', true, 'That is −(u·∇)u, and it is what makes the equation non-linear.');

at('physics', 'Grids and finite differences');
mc('Stam’s grid has N = 64 plus a border. How many floats does one field need?', '4356', ['4096', '4160', '8192'], '66² = 4356.');
mc('You halve h with central differences. By how much does the error shrink?', 'About 4 times', ['About 2 times', 'About 8 times', 'Not at all'], 'They are second-order: the error goes with h².');
mc('How do you test a stencil?', 'Feed it a field whose answer you know', ['Compare its colour with the old one', 'Run it twice', 'Use only zeros'], 'For example, x² must give a second derivative of 2.');
mc('`IX(i,j) = i + (N+2)*j`. Which step moves to the cell above, in the next row?', 'Add N + 2', ['Add 1', 'Add N', 'Subtract 1'], 'Each row holds N + 2 values, border included.');

at('physics', 'Timesteps and stability (CFL)');
mc('A frame is 0.03 s, h = 0.01 and the top speed is 1. How many substeps keep each one within CFL?', '3', ['1', '30', '10'], 'The water crosses 0.03 / 0.01 = 3 cells in a frame.');
mc('The top speed doubles. What happens to the CFL time step limit?', 'It halves', ['It doubles', 'It stays the same', 'It drops to a quarter'], 'Δt ≤ h / u.');
mc('Why does Stam solve diffusion implicitly?', 'It is stable for any time step', ['It needs no memory', 'It is exact', 'It avoids using a grid'], 'The price is some extra smoothing.');
bug('This should take enough substeps, but fast water still breaks it. Tap the faulty line.', `float cells = dt * umax / h;
int steps = (int)cells;
if (steps < 1) steps = 1;
float sub = dt / steps;`, 2, 'Casting rounds down. Use `(int)ceilf(cells)`.');

at('stam', 'The Stable Fluids algorithm');
mc('Why is `set_bnd` called again and again inside a frame?', 'Each step changes the cells next to the walls', ['The walls move when the device is tilted', 'It clears the memory for the next step', 'The grid grows by one row each time'], 'The border must always match its new neighbours.');
mc('Why project again after advection?', 'Moving the velocity adds some divergence', ['Advection is done on another core', 'The first projection was only a test', 'It sharpens the dye'], 'The second pass cleans up before the frame ends.');
mc('Your final tank uses FLIP. Why learn Stam’s solver first?', 'Its pressure solve and grid carry over', ['FLIP cannot run on a grid', 'It shows free surfaces better', 'It shows splashes and spray better than FLIP'], 'It is also the easiest fluid code to get running.');

at('stam', 'Semi-Lagrangian advection');
mc('How many cells does bilinear interpolation blend in 2D?', '4', ['2', '8', '9'], 'The four cells around the point.');
mc('The corner values are 0, 0, 4 and 4, and the point is exactly in the middle. What is the blend?', '2', ['4', '8', '0'], 'Each corner has weight ¼.');
mc('In Stam’s code, why is Δt multiplied by N?', 'To turn the step into grid cells', ['To slow the fluid down', 'To count the frames', 'To keep the solver stable for large steps'], 'Velocity is in box units, while the index runs over N cells.');
mc('Which method blurs less than plain semi-Lagrangian advection?', 'MacCormack', ['Jacobi', 'Poly6', 'Gauss–Seidel'], 'It estimates the error with an extra pass and corrects for it.');

at('stam', 'Diffusion, projection, linear solvers');
mc('What kind of equation does projection solve for the pressure?', 'A Poisson equation', ['A quadratic equation', 'An equation of state', 'A wave equation'], '∇²p equals the divergence, solved with a few sweeps.');
mc('Why can you not simply give half the rows to each core in Gauss–Seidel?', 'Updates depend on neighbours from the same sweep', ['Cores cannot share memory', 'The rows near the walls are shorter than the others', 'It would need double precision'], 'Red–black order solves this: cells of one colour do not touch each other.');
mc('a = 0.5, x0 = 4 and the four neighbours are 2 each. What is (x0 + a·sum) / (1 + 4a)?', '2.67', ['4', '8', '2'], '(4 + 0.5 · 8) / 3 = 8/3.');
tf('After a perfect projection the velocity field has no divergence.', true, 'Subtracting the pressure gradient removes exactly that part.');
mc('You cut the solver from 20 sweeps to 5. What do you risk?', 'Some divergence is left over', ['The grid shrinks', 'The program crashes', 'The dye changes colour'], 'The water looks a little compressible, but the frame is quicker.');

at('water', 'Water and air: free surfaces');
mc('About how many times denser is water than air?', '800', ['8', '80', '8000'], '1000 / 1.2 ≈ 833. That is why air can be treated as empty.');
mc('Why skip simulating the air on an ESP32?', 'The huge density jump makes the solve slow and fragile', ['Air cannot be simulated', 'Air has no pressure in real life, so there is nothing to solve', 'The screen cannot show air'], 'Empty space with pressure 0 looks almost the same.');
mc('How does a FLIP sim decide that a cell is fluid?', 'A particle is inside it', ['Its pressure is above 0', 'It was fluid on the last frame', 'It lies below the centre'], 'The labels are worked out again on each frame.');
tf('A box filled to the brim with dyed water will slosh when you tilt it.', false, 'With no empty space, pressure cancels gravity and nothing moves.');

at('water', 'FLIP water: one frame, step by step');
mc('Where does FLIP make the water incompressible?', 'On the grid', ['On the particles', 'On the screen', 'In the sensor code'], 'Particles carry the water, and the grid solves the pressure.');
mc('Pure PIC is very stable. What is wrong with it?', 'The water looks syrupy', ['It loses particles', 'It is too noisy', 'It cannot fall'], 'Copying averaged velocities smooths away the motion.');
mc('A particle has velocity 5. The grid there went from 2 to 3. What does pure FLIP give it?', '6', ['3', '5', '8'], 'Old velocity plus the change: 5 + 1.');
mc('In which step does the tilt enter a FLIP frame?', 'When gravity moves the particles', ['When the cells are labelled', 'When the pressure is solved', 'When the particles are drawn'], 'The sensor’s vector replaces the fixed gravity.');

at('water', 'SPH: Smoothed Particle Hydrodynamics');
mc('1000 particles are checked against all others. How many different pairs is that?', '499 500', ['1000', '1 000 000', '9000'], 'n(n − 1)/2. A neighbour grid avoids this.');
mc('You make the smoothing radius larger. What happens?', 'Smoother water, more work', ['Sharper detail, less work', 'Fewer neighbours for each particle', 'Stronger gravity'], 'Each particle now sees more neighbours and averages over them.');
mc('Why is the spiky kernel used for pressure?', 'Its push does not vanish up close', ['It is cheaper to draw', 'It reaches further than the other kernels', 'It is always equal to 1'], 'With poly6 the gradient fades at the centre, so particles clump.');
order('Order a grid-based neighbour search.', ['Give each particle a cell key', 'Sort the particles by key', 'Note where each cell’s run starts', 'Check the 3×3 cells around each particle'], 'After sorting, a cell’s particles sit next to each other.');
tf('SPH needs a grid to solve for the pressure.', false, 'Pressure comes from density by a simple formula. The grid is only for finding neighbours.');

at('board', 'Memory: SRAM, PSRAM, budgets');
mc('A 466×466 screen uses 2 bytes per pixel. How big is a full framebuffer?', 'About 424 KB', ['About 212 KB', 'About 1 MB', 'About 47 KB'], '434 312 bytes. That is most of the 512 KB of internal RAM.');
mc('How do you avoid a full framebuffer in fast memory?', 'Draw the picture in strips', ['Use 4 bytes per pixel', 'Turn the screen off', 'Draw each pixel twice'], 'You only need room for a strip or two at a time.');
bug('This should put the array in the large external RAM. Tap the faulty line.', `size_t bytes = n * sizeof(float);
float *u = heap_caps_malloc(bytes,
    MALLOC_CAP_INTERNAL);
if (!u) fail("no memory");`, 3, 'External RAM needs `MALLOC_CAP_SPIRAM`.');
mc('A 48×48 grid has a border on each side. How many bytes does one float field take?', '10 000', ['9 216', '2 500', '9 604'], '50 × 50 × 4.');

at('board', 'Compute: cores, floats, fixed-point, SIMD');
mc('In Q8.8 fixed point, which integer stands for 1.0?', '256', ['8', '1', '65536'], '2⁸.');
mc('What does `xTaskCreatePinnedToCore` let you choose?', 'Which core runs the task', ['The clock speed', 'The size of the RAM', 'The screen brightness'], 'A common split is the sim on one core and the display on the other.');
mc('Which number format does the ESP32-S3 handle in hardware?', '`float`', ['`double`', '`long double`', 'Decimal text'], '`double` is done in software and is many times slower.');
tf('Fixed-point values in 16 bits take half the memory of floats.', true, 'They also allow vector instructions, at the cost of range and care.');

at('board', 'Drawing water on the round AMOLED');
mc('A 93-cell grid is drawn on a 466-pixel screen. About how many pixels wide is a cell?', '5', ['2', '10', '93'], '466 / 93 ≈ 5.');
mc('What does DMA give you when you send pixels?', 'The CPU keeps working meanwhile', ['Sharper colours', 'A larger screen', 'Less memory use for the same picture'], 'A separate unit moves the data in the background.');
mc('In row y of a round screen, which pixels can you skip?', 'Those outside the circle’s left and right edges', ['Every second one, since the eye fills in the gaps', 'Those above the water', 'None of them'], 'Work out the two edges once per row: c ± √(r² − (y − c)²).');
bug('This should pack 8-bit colours into RGB565. Tap the faulty line.', `uint16_t pack(int r, int g, int b) {
    return ((r >> 3) << 11)
         | ((g >> 3) << 5)
         | (b >> 3);
}`, 3, 'Green has 6 bits, so it drops only 2: `(g >> 2) << 5`.');
mc('Why not run the simulation at 466×466?', 'Far too many cells to solve per frame', ['The screen would burn out', 'The sensor is too slow for that many pixels', 'Cells must be round'], 'Simulate on a coarse grid and scale the picture up.');

at('board', 'Tilt and spin: forces in the device’s frame');
mc('The board lies flat on a table, screen up. How much gravity acts within the screen’s plane?', 'None', ['9.81 m/s²', '4.9 m/s²', 'It depends on the water'], 'All of it points into the screen, which a 2D sim ignores.');
mc('The screen is tipped up 30° from the table. What is the gravity along it?', '4.9 m/s²', ['8.5 m/s²', '9.81 m/s²', '3.3 m/s²'], '9.81 · sin 30°.');
bug('This low-pass filter barely smooths at all. Tap the faulty line.', `// move 20% of the way to the new reading
float diff = gx_raw - gx;
gx += 0.8f * diff;`, 3, 'It moves 80% of the way. Use `0.2f * diff`.');
mc('You twist the device clockwise quickly. What does the water seem to do at first?', 'Turn the other way', ['Turn faster than the device', 'Fly to the centre', 'Nothing'], 'It lags behind. In the device’s frame this is the Euler force.');
mc('Why smooth the gyro before computing how fast the spin changes?', 'Differences make noise larger', ['The gyro is too slow', 'Smoothing removes the bias', 'Spin has no unit'], 'Two noisy readings close together can differ wildly.');

at('view3d', '3D grids, cost, rendering');
mc('What is the denominator of the 3D Gauss–Seidel diffusion step?', '1 + 6a', ['1 + 4a', '1 + 8a', '6a'], 'Each cell now has six neighbours.');
mc('What is the cheapest way to show a 3D density on a flat screen?', 'Add it up along one axis', ['March a ray for each pixel', 'Build a triangle mesh', 'Trace reflections'], 'One sum per column and no rays at all.');
bug('Diffusion in 3D ignores one direction. Tap the faulty line.', `float s = x[IX(i-1,j,k)] + x[IX(i+1,j,k)]
        + x[IX(i,j-1,k)] + x[IX(i,j+1,k)]
        + x[IX(i,j,k)] + x[IX(i,j,k+1)];
xn = (x0 + a * s) / (1 + 6*a);`, 3, 'The first term must be the layer below: `x[IX(i,j,k-1)]`.');
mc('How many times more work is a 60³ grid than a 20³ grid?', '27 times', ['3 times', '9 times', '81 times'], '3³ = 27.');

at('view3d', 'Vectors, dot and cross products for light');
mc('What is (1, 0, 0) × (0, 1, 0)?', '(0, 0, 1)', ['(1, 1, 0)', '0', '(0, 0, −1)'], 'x cross y is z, by the right-hand rule.');
mc('Two unit vectors have a dot product of −1. How do they point?', 'In opposite directions', ['In the same direction', 'At a right angle', 'At 45°'], 'cos 180° = −1.');
mc('Surfaces facing the light are dark and their backs are bright. What is wrong?', 'The normals point inward', ['The light is too weak', 'The camera is too close', 'The colours are in the wrong order'], 'Swapping the order of a cross product flips its result.');
mc('Why normalize directions before lighting maths?', 'So the dot product is a cosine', ['So that they fit into 8 bits', 'So they all point upward', 'So the light looks white'], 'Otherwise the length would change the brightness.');

at('view3d', 'Cameras, rays and perspective');
mc('An object moves twice as far away. How large does it appear?', 'Half as large', ['A quarter as tall', 'The same', 'Twice as large'], 'Size on screen goes with 1/z.');
mc('A ray is p(t) = o + t·d with o = (0, 0, 0) and d = (0, 0.6, 0.8). Where is it at t = 5?', '(0, 3, 4)', ['(0, 5.6, 5.8)', '(5, 3, 4)', '(0, 0.6, 4)'], 'Multiply d by 5 and add the origin.');
bug('This is slower than it needs to be for each pixel. Tap the line to simplify.', `for (int x = -R; x <= R; x++) {
    float d = sqrtf(x*x + y*y);
    if (d > R) continue;
    draw(x, y);
}`, 2, 'Compare squares, with no root: `if (x*x + y*y > R*R) continue;`.');
mc('The camera is fixed to the tank. What does that save?', 'Drawing the container again each frame', ['Simulating the water', 'Reading the sensor more than once a second', 'Sending pixels'], 'It looks the same every time, so one stored picture is enough.');

at('view3d', 'Finding the water surface');
mc('Why can sphere tracing take big steps?', 'It knows the distance to the nearest surface', ['It skips every second pixel', 'It guesses a distance and goes back if it was wrong', 'It uses only flat surfaces'], 'A jump of that length cannot pass through anything.');
mc('Your water looks like separate beads. What helps?', 'Larger blobs or a lower threshold', ['Smaller blobs', 'A brighter light', 'Fewer and longer steps for each ray'], 'The blobs merge only where their fields overlap enough.');
mc('What can a heightfield not show?', 'A wave that folds over', ['A sloping surface', 'Small ripples', 'Deep water'], 'It stores one height per column.');
mc('How many extra samples does a central-difference normal need in 3D?', '6', ['2', '3', '8'], 'Two along each axis.');

at('light', 'Shading: diffuse light, highlights, gamma');
mc('What does a larger shininess exponent do?', 'Makes the highlight smaller and tighter', ['Makes the highlight larger', 'Darkens the whole surface', 'Adds a second highlight next to the first'], 'Only directions very close to the mirror direction stay bright.');
mc('Which two directions does the half vector lie between?', 'To the light and to the eye', ['The normal and the floor', 'Up and right', 'The ray and its shadow'], 'When it lines up with the normal, you see the highlight.');
mc('Everything on screen looks too dark and harsh. What was probably skipped?', 'Gamma encoding', ['Ambient light', 'Dithering', 'Normalizing the light'], 'Do the maths in linear light, then raise it to about 1/2.2.');
mc('You tilt the device and the highlight slides over the water. Why?', 'The lamp stays fixed in the room', ['The water changes colour', 'The camera moves', 'The normal is wrong'], 'Seen from the device, the direction of the light has turned.');
bug('Faces turned away from the light take light off the picture. Tap the faulty line.', `float diff = kd * dot(n, l);
float hn   = fmaxf(0.0f, dot(n, h));
float spec = ks * powf(hn, 64.0f);
float lum  = ka + diff + spec;`, 1, 'Clamp it too: `kd * fmaxf(0.0f, dot(n, l))`.');

at('light', 'Shadows');
mc('A point is in hard shadow. Which light does it still get?', 'Ambient', ['Diffuse', 'Specular', 'None at all'], 'It stands for light that bounced around the room.');
mc('Why does the floor under water darken gradually, with no sharp edge?', 'Water absorbs light bit by bit', ['Water has no shadow', 'The floor is curved', 'The lamp moves a little on each frame'], 'Deeper water takes away more, so depth alone gives a good cheap shadow.');
mc('What are caustics?', 'Bright patterns focused by the waves', ['Dark speckles from rounding', 'Bubbles near the surface', 'Scratches on the glass'], 'They are beautiful and costly, so leave them for later.');
bug('Shadowed areas are pure black. Tap the line to change.', `float lit = blocked ? 0.0f : 1.0f;
float diff = fmaxf(0.0f, dot(n, l));
float lum = lit * (ka + kd * diff);`, 3, 'Ambient light must survive the shadow: `ka + lit * kd * diff`.');

at('light', 'Reflection, refraction and Fresnel');
mc('Light enters water from air at an angle. Which way does it bend?', 'Toward the normal', ['Away from the normal', 'It does not bend', 'Back into the air'], 'Water has the higher index, so the angle gets smaller.');
mc('How much light does water reflect when you look straight down?', 'About 2%', ['About 20%', 'About 50%', 'About 98%'], '((1.33 − 1) / 2.33)² ≈ 0.02.');
mc('Seen straight down, your water is a mirror, and at flat angles it is clear. What is the likely bug?', 'The cosine has the wrong sign', ['The index is too low', 'The sky is too bright', 'The normals are not long enough'], 'The ray points at the surface, so use cos θ = −d·n.');
mc('What is an environment map for?', 'Looking up what a reflected ray would see', ['Storing the height of the water', 'Finding the particle that is nearest to the ray', 'Steering the camera'], 'It is a ready-made picture in every direction, so no rays need tracing.');

at('light', 'Water colour, depth and foam');
mc('σ = 2 and the path is 0.5. What fraction of the light is left?', 'About 37%', ['About 50%', 'About 14%', 'About 61%'], 'e^(−1) ≈ 0.37.');
mc('Deep and shallow water are the same flat blue. What is missing?', 'Absorption that depends on depth', ['More foam', 'A darker floor', 'A second lamp that lights the floor'], 'Use e^(−σd) for each colour channel.');
mc('Which FLIP particles make good foam?', 'Fast or isolated ones near the surface', ['The oldest ones', 'Slow ones that rest on the floor of the tank', 'Every tenth one'], 'The sim already knows their speed, so foam is almost free.');
tf('The Beer–Lambert law is an exponential decay.', true, 'Each centimetre takes away the same fraction of what is left.');

at('light', 'Fitting a renderer on the ESP32-S3');
mc('How do you find out how many cycles a pixel really costs?', 'Time a frame on the board and divide', ['Count the lines of the drawing code', 'Time it on the Mac, which is close enough', 'Look up the clock speed in the manual'], 'Read the cycle counter before and after, then divide by the number of pixels.');
mc('How should the two cores share the work?', 'One simulates the next frame while the other draws', ['Both draw the same frame', 'One draws the left half of the screen, the other the right', 'One runs at half speed'], 'The two jobs overlap, so the slower one sets the frame rate.');
mc('Why is rendering small and scaling up fine for water?', 'Water is smooth', ['Water has no colour', 'The screen is round', 'Nobody looks at it'], 'Draw crisp things such as the rim at full size from a stored picture.');
out('How many cycles per pixel are there?', `clock  = 240000000
fps    = 30
width  = 100
height = 100
budget = clock / (fps * width * height)`, '800', ['80', '8000', '240'], '240 000 000 / 300 000.');

at('clang', 'C for C++ programmers: what’s missing');
mc('What is the float version of `sqrt` in C?', '`sqrtf`', ['`sqrt<float>`', '`fsqrt`', '`(float)sqrt`'], 'C has no overloading, so the type is part of the name.');
out('What does this print?', `typedef struct { float gx, gy, w; } force;
force f = { .gy = 2.0f };
printf("%.0f %.0f", f.gx, f.gy);`, '0 2', ['2 0', '2 2', 'Garbage, then 2'], 'Fields that you do not name are set to 0.');
mc('Why does C code use names such as `sim_step` and `imu_read`?', 'There are no namespaces', ['Short names run slower', 'The compiler requires an underscore', 'It marks them as private'], 'Each function needs its own unique name, so the module becomes a prefix.');
order('Order the conversion of a C++ class to C.', ['Put the data in a struct', 'Turn methods into functions that take a pointer', 'Give the functions a prefix', 'Replace `obj.f(x)` with `prefix_f(&obj, x)`'], 'Data, behaviour, names, then the places that call them.');

at('clang', 'Pointers, arrays and out-parameters');
mc('`float a[64];` What is `sizeof a`, in the same function?', '256', ['64', '8', '4'], '64 × 4 bytes. After it is passed to a function, only a pointer is left.');
mc('`float *u` points at a grid. What is `u + 3`?', 'The address of `u[3]`', ['The value of `u[0] + 3`', '3 bytes after u', 'The fourth row'], 'Pointer arithmetic counts in elements, not bytes.');
mc('What does `const float *a` promise?', 'The function will not write through `a`', ['The pointer will never be NULL or change its value', 'The array is stored in flash', 'The array has a fixed size'], 'Use it for each input array.');
out('What does this print?', `void add(int *x, int y) { *x += y; y = 0; }
int main(void) {
    int a = 1, b = 2;
    add(&a, b);
    printf("%d %d", a, b);
}`, '3 2', ['1 2', '3 0', '1 0'], 'a is changed through its address. y is only a copy of b.');

at('clang', 'Memory without RAII');
mc('Which call gives you zeroed memory?', '`calloc`', ['`malloc`', '`free`', '`realloc`'], '`malloc` hands over whatever was there before.');
mc('What does `free(NULL)` do?', 'Nothing', ['Crashes', 'Frees everything', 'Returns an error code'], 'So one clean-up block can free pointers that were never set.');
bug('This leaks memory when the second allocation fails. Tap the line to fix.', `float *u = malloc(SZ);
if (!u) return -1;
float *v = malloc(SZ);
if (!v) return -1;`, 4, 'u must be freed first. Many C programs jump to one `fail:` label for this.');
mc('Why write `malloc(n * sizeof *u)` and not `sizeof(float)`?', 'It stays right if the type changes', ['It is faster', 'It clears the memory', 'It allocates less'], 'The size follows the pointer’s own type.');

at('clang', 'Headers, macros and finding C bugs');
mc('What are include guards for?', 'Including a header twice is harmless', ['Hiding the code from users', 'Speeding up the program', 'Stopping other files from using it'], 'Without them, types would be defined twice.');
out('What does this print?', `#define SQ(x) x * x
printf("%d", SQ(1 + 2));`, '5', ['9', '3', '6'], 'It expands to `1 + 2 * 1 + 2`. Put brackets around the parameter and the whole body.');
mc('What does `static` mean for a function in a `.c` file?', 'Only this file can use it', ['It runs once', 'It keeps its variables on the stack', 'It cannot be changed'], 'Like an unnamed namespace in C++.');
mc('The linker says "undefined symbol sqrtf". What is missing?', '`-lm`', ['`-Wall`', '`#include <stdio.h>`', '`-O2`'], 'It adds the maths library.');

at('clang', 'C for simulations, tested on your Mac first');
bug('This clears one value too many. Tap the faulty line.', `#define N 64
#define IX(i, j) ((i) + (N + 2) * (j))
static float u[(N + 2) * (N + 2)];
for (int i = 0; i <= N + 2; i++)
    u[IX(i, 0)] = 0.0f;`, 4, 'Columns run from 0 to N + 1, so use `i < N + 2`. The extra write lands in the next row.');
mc('Why does the sim file include no board headers?', 'So the same file also runs on the Mac', ['Board headers are secret', 'To make the finished program a little smaller', 'C allows only two headers'], 'Debugging on the Mac is far easier.');
mc('Why store particles as `px[]`, `py[]`, `vx[]`, `vy[]`?', 'Loops over positions read memory in order', ['It uses less memory than one struct for each', 'C has no structs', 'It sorts the particles'], 'A loop that needs only positions does not load the velocities.');

at('tools', 'Git, GitHub and a repo that can be graded');
mc('What does `git commit` do?', 'Saves the staged changes in your local history', ['Uploads your latest changes to the GitHub copy', 'Deletes old versions', 'Compiles the project'], 'Nothing leaves your machine until `git push`.');
mc('You ran `git tag m2` and then `git push`. The tag is not on GitHub. Why?', 'Tags are pushed separately', ['The name is too short', 'Tags are always private', 'The commit was empty'], 'Use `git push --tags`.');
tf('Generated files should be kept out of git.', true, 'They are large, change all the time and can be rebuilt.');

at('tools', 'ESP-IDF: build, flash, monitor');
mc('Where does an ESP-IDF program start?', '`app_main()`', ['`main()`', '`setup()`', '`loop()`'], '`setup` and `loop` belong to Arduino.');
mc('Flashing fails with "Failed to connect". What do you check first?', 'The cable and the port name', ['The colour depth', 'The sensor address', 'The stack size'], 'Some cables only charge. If that is fine, hold BOOT while you press RESET.');
mc('Which file keeps your menuconfig choices in git?', '`sdkconfig.defaults`', ['`build/config.h`', '`.gitignore`', '`README.md`'], 'Anyone can then build with the same settings.');

at('tools', 'Reading the QMI8658 motion sensor');
mc('At ±512 °/s, a raw value of 640 means how many degrees per second?', '10', ['64', '1.25', '5'], '32768 / 512 = 64 counts for each °/s.');
bug('Values from the sensor jump around wildly. Tap the faulty line.', `uint8_t b[12];
read_regs(0x35, b, 12);
int16_t ax = (int16_t)((b[0] << 8) | b[1]);`, 3, 'The low byte comes first: `(b[1] << 8) | b[0]`.');
mc('You pick a smaller range, ±2 g. What do you gain and lose?', 'Finer steps, but strong shakes are cut off', ['Coarser steps, but no limit', 'A faster clock, but less memory', 'Less noise, but no tilt'], 'The same 65 536 steps cover a smaller span.');
mc('How do you find out which sensor axis points right on the screen?', 'Stand the board on each edge and read the values', ['Look at the colour of the chip', 'Ask the display driver which way it draws the rows', 'Assume that x is always right'], 'At rest, the axis that points up reads about +9.81.');

// A few more for the broader topics.
at('calc', 'Derivatives in code: limits become finite differences');
out('What does this print?', `float f[5] = {0, 1, 4, 9, 16};
float h = 1.0f;
printf("%.1f", (f[4] - f[2]) / (2*h));`, '6.0', ['7.0', '12.0', '5.0'], 'These are squares, and the slope of x² at 3 is 6.');
at('calc', 'Second derivatives, concavity, and neighbours');
mc('On a grid, f = 2, 5, 2 with h = 0.5. What is the second difference in the middle?', '−24', ['−6', '−12', '24'], '(2 − 10 + 2) / 0.25.');
at('calc', 'Integrals as accumulation: adding up every frame');
order('Order a Riemann sum in code.', ['Set the total to 0', 'Read the value for this slice', 'Multiply it by Δt', 'Add it to the total'], 'Repeat the last three steps for each slice.');
at('calc', 'Differential equations, slope fields, stepping time');
out('What does this print?', `y = 1
for i in range(3):
    y += 0.5 * (2 * y)
print(y)`, '8.0', ['4.0', '7.0', '3.0'], 'Each step adds y itself, so y doubles three times.');
at('fields', 'Vectors, partial derivatives, gradient');
mc('u = (1, 2) and v = (−2, 1). What does u · v = 0 tell you?', 'They are perpendicular', ['They are parallel', 'One of them is zero', 'They have different lengths'], '−2 + 2 = 0, and cos 90° = 0.');
at('fields', 'Divergence, curl, Laplacian');
mc('The values are 3 in the centre and 5, 5, 1, 1 around it. What is the Laplacian with h = 1?', '0', ['12', '−12', '9'], 'The neighbours’ average is 3, the same as the centre.');
at('fields', 'Differential equations & stepping time (3Blue1Brown)');
bug('This pendulum never swings back. Tap the faulty line.', `for (int i = 0; i < steps; i++) {
    float acc = (g / L) * sinf(th);
    om += acc * dt;
    th += om * dt;
}`, 2, 'Gravity pulls back toward the middle, so it must be `-(g / L) * sinf(th)`.');
at('fields', 'PDEs and the heat equation (3Blue1Brown)');
mc('How does a partial differential equation differ from an ordinary one?', 'It has rates in more than one variable', ['It can be solved only by a computer', 'It has no starting values', 'It describes only things that stand still'], 'Temperature depends on both place and time.');
at('physics', 'Pressure, density, viscosity');
mc('Which fluid has the highest viscosity?', 'Honey', ['Water', 'Air', 'Alcohol'], 'Its layers resist sliding past each other.');
at('physics', 'Navier–Stokes, term by term');
mc('What does the equation ∇·u = 0 say about water?', 'What flows into a spot also flows out', ['The water never moves', 'The water never spins', 'The speed is the same everywhere'], 'It cannot be squeezed or stretched.');
at('physics', 'Grids and finite differences');
out('What does this print?', `#define N 4
#define IX(i, j) ((i) + (N + 2) * (j))
printf("%d", IX(2, 3));`, '20', ['14', '18', '15'], '2 + 6 × 3.');
at('physics', 'Timesteps and stability (CFL)');
mc('h = 0.1 and ν = 0.5. What is the explicit diffusion limit h²/(4ν)?', '0.005', ['0.05', '0.02', '0.2'], '0.01 / 2.');
at('stam', 'The Stable Fluids algorithm');
order('Order Stam’s density step.', ['Add the sources', 'Swap the arrays', 'Diffuse', 'Swap again', 'Advect'], 'There is no projection here: dye may gather anywhere.');
at('stam', 'Semi-Lagrangian advection');
mc('Why trace backward and not push each value forward?', 'Each new cell then gets exactly one value', ['Forward steps need a second grid', 'Water usually flows backward', 'Backward steps need no velocity'], 'Pushed forward, values land between cells and leave gaps.');
at('stam', 'Diffusion, projection, linear solvers');
bug('This should be a Jacobi sweep. Tap the faulty line.', `for (int i = 1; i <= N; i++)
    xn[i] = (b[i] + xn[i-1] + x[i+1]) / 2;
swap(&x, &xn);`, 2, 'Jacobi reads only the old values: `x[i-1]`. With `xn` it is half Gauss–Seidel.');
at('water', 'Water and air: free surfaces');
mc('A particle moves into an air cell. What happens to the cell on that frame?', 'It becomes a fluid cell', ['It becomes a solid cell', 'It stays air until the next second', 'It pushes the particle back'], 'Labels follow the particles.');
at('water', 'FLIP water: one frame, step by step');
mc('Old velocity 2, the grid went from 4 to 5, and the blend is 90% FLIP. What is the new velocity?', '3.2', ['3.0', '4.8', '5.0'], '0.9 × (2 + 1) + 0.1 × 5.');
at('water', 'SPH: Smoothed Particle Hydrodynamics');
mc('What does an SPH kernel do?', 'Gives nearer neighbours more weight', ['Sorts the particles by speed', 'Draws the particles as soft dots', 'Keeps the particles inside the tank'], 'The weight falls to 0 at the smoothing radius.');
at('board', 'Memory: SRAM, PSRAM, budgets');
mc('Which array belongs in fast internal RAM first?', 'The one the solver reads in each sweep', ['A picture that is shown once', 'The text of the log messages', 'A backup of the settings'], 'Speed matters most where you read most often.');
at('board', 'Compute: cores, floats, fixed-point, SIMD');
out('In Q8.8, two numbers are multiplied. What does this print?', `int a = 512;   // 2.0
int b = 384;   // 1.5
int c = (a * b) >> 8;
printf("%d", c);`, '768', ['196608', '896', '3'], '768 / 256 = 3.0. Without the shift, the result is scaled twice.');
at('board', 'Drawing water on the round AMOLED');
mc('A cell is drawn with 5×5 pixels. What does smooth scaling use to hide the blocks?', 'A blend of the nearest cells', ['A random cell nearby', 'The brightest cell in the row', 'A second simulation at full size'], 'Bilinear interpolation, as in advection.');
at('board', 'Tilt and spin: forces in the device’s frame');
bug('Water flows uphill on the board. Tap the faulty line.', `read_accel(&ax, &ay);   // m/s^2
float gx = ax * SCALE;
float gy = -ay * SCALE;
set_gravity(gx, gy);`, 2, 'Both parts need the minus sign. At rest the sensor measures the push against gravity.');
at('view3d', '3D grids, cost, rendering');
mc('How many fluid neighbours can a 3D cell share a face with?', '6', ['4', '8', '26'], 'Left, right, up, down, front and back.');
at('view3d', 'Vectors, dot and cross products for light');
out('What does this print?', `vec3 a = {2, 0, 0}, b = {0, 3, 0};
float z = a.x * b.y - a.y * b.x;
printf("%.0f", z);`, '6', ['0', '5', '−6'], 'That is the z part of a × b.');
at('view3d', 'Cameras, rays and perspective');
mc('You make the focal length larger. What happens to the picture?', 'It zooms in', ['It zooms out', 'It turns upside down', 'It gets darker'], 'x on screen is f·x/z, so everything grows.');
at('view3d', 'Finding the water surface');
mc('What does screen-space fluid rendering smooth?', 'A depth picture of the particles', ['The velocity of the particles', 'The finished colours on the screen', 'A 3D grid of densities'], 'The beads melt together without any 3D field.');
at('light', 'Shading: diffuse light, highlights, gamma');
mc('What does linear 0.5 become after gamma encoding?', 'About 0.73', ['About 0.22', 'About 0.50', 'About 0.95'], '0.5^(1/2.2).');
at('light', 'Shadows');
mc('Shadow rays halve your frame rate on the board. What is a cheap substitute?', 'Darken the floor by the water depth above it', ['Cast two rays for each pixel', 'Make the whole picture darker', 'Move the lamp closer so that the shadows are shorter'], 'It needs only one lookup per pixel.');
at('light', 'Reflection, refraction and Fresnel');
mc('What does Snell’s law relate?', 'The angles on both sides of a surface', ['Brightness and distance to the lamp', 'Depth and the colour of the water', 'Wave height and wave speed'], 'n₁ sin θ₁ = n₂ sin θ₂.');
at('light', 'Water colour, depth and foam');
mc('With a heightfield, what is a nearly free estimate of the path through water?', 'The water height at that pixel', ['The distance to the lamp', 'The width of the tank', 'The speed of the water'], 'Then shallow edges stay clear and the middle turns rich.');
at('light', 'Fitting a renderer on the ESP32-S3');
mc('Which picture size scales up to about 466 by exactly 3 times?', '155', ['116', '186', '233'], '155 × 3 = 465.');
at('clang', 'C for C++ programmers: what’s missing');
tf('C lets you write two functions with the same name but different parameters.', false, 'That is overloading, and only C++ has it.');
at('clang', 'Pointers, arrays and out-parameters');
mc('`s` is a pointer to a struct. What does `s->n` mean?', '`(*s).n`', ['`*(s.n)`', '`&s.n`', '`s[n]`'], 'Follow the pointer, then take the member.');
at('clang', 'Memory without RAII');
mc('Why set a pointer to NULL after `free`?', 'A later misuse then fails at once', ['The memory is returned faster', '`free` works only on NULL pointers', 'The compiler needs it to reuse the name'], 'A pointer to freed memory may seem to work for a while.');
at('clang', 'Headers, macros and finding C bugs');
mc('Which `printf` format fits a `size_t`?', '`%zu`', ['`%d`', '`%f`', '`%s`'], 'A wrong format prints garbage.');
at('clang', 'C for simulations, tested on your Mac first');
out('A PPM has a short header, then the pixels. How many pixel bytes is this?', `int w = 100, h = 50;
printf("%d", w * h * 3);`, '15000', ['5000', '20000', '150'], 'Three bytes per pixel: red, green and blue.');
order('Order a desktop test run.', ['Allocate the arrays', 'Initialize the sim', 'Step it and write a frame, many times', 'Join the frames into a video'], '`ffmpeg` does the last step from the terminal.');
at('tools', 'Git, GitHub and a repo that can be graded');
order('Order the end of a work session.', ['Run the tests', '`git add -A`', '`git commit`', '`git push`'], 'Stage, snapshot, upload.');
at('tools', 'ESP-IDF: build, flash, monitor');
mc('How do you leave `idf.py monitor`?', 'Ctrl + ]', ['Ctrl + S', 'The letter q', 'Unplug the board first'], 'The monitor passes most other keys on to the board.');
at('tools', 'Reading the QMI8658 motion sensor');
mc('How does a chip on an I2C bus know that you mean it?', 'By its address', ['By the colour of its wire', 'By the speed of the clock', 'By its place on the board'], 'Many chips share the same two wires.');
