# Topic vetting

This file is generated: run `node test/vetting.js` after you change the content.

A topic gets its own questions if it:

1. has right answers that can be checked,
2. makes sense without any private code,
3. fits on a phone screen,
4. supports at least two different questions.

Of 238 topics, 219 stand alone, 10 are merged into another topic, and 9 are dropped.

## CS Concepts

| Topic | Verdict | Reason | Question types |
|---|---|---|---|
| What a coroutine is | Kept: Coroutines | Sharp contrast with threads; easy to test | multiple choice, true/false |
| Generators | Kept: Coroutines | Short code with a definite output | code output, multiple choice |
| Stackful vs stackless | Kept: Coroutines | Clean two-way classification | matching, multiple choice |
| C++20 coroutines | Kept, reworked: Coroutines | Good trap questions, but the full example is too long for a phone. Short excerpts instead of the full generator | multiple choice, bug hunt |
| async/await is coroutines | Kept: Coroutines | Event-loop order is a classic question | code output, true/false |
| Coroutines on a microcontroller | Kept: Coroutines | Links coroutines to state machines | multiple choice, matching, true/false, ordering |
| RAII | Kept: Ownership & smart pointers | Exit-path reasoning suits code questions | multiple choice, code output |
| Move semantics | Kept: Ownership & smart pointers | Common misconception: std::move moves | true/false, multiple choice |
| unique_ptr | Kept: Ownership & smart pointers | Compile-error spotting works well | bug hunt, multiple choice |
| shared_ptr and its control block | Kept: Ownership & smart pointers | Counting owners gives exact answers | code output, bug hunt |
| weak_ptr and cycles | Kept: Ownership & smart pointers | One clear failure with one clear fix | multiple choice |
| Intrusive pointers | Kept: Ownership & smart pointers | No Q&A in the notes, but the layout idea is testable | multiple choice, true/false |
| Rust's borrow checker | Kept: Ownership & smart pointers | Maps neatly onto the C++ types | matching, bug hunt |
| The memory hierarchy | Kept: Memory, caches & allocators | Ordering by speed is a natural fit | ordering, multiple choice |
| Cache lines and locality | Kept: Memory, caches & allocators | Loop-order questions are short and concrete | multiple choice, true/false |
| Array of structs vs struct of arrays | Kept: Memory, caches & allocators | Cache-use fractions give exact answers | multiple choice |
| Arena allocators | Kept: Memory, caches & allocators | Alignment arithmetic plus a clear trade-off | multiple choice |
| Pool allocators and free lists | Kept: Memory, caches & allocators | The union trick is a good one-liner | multiple choice, bug hunt |
| Small-buffer optimization | Kept: Memory, caches & allocators | One clear fact with a clear trade-off | multiple choice, true/false, matching |
| Data races | Kept: Atomics & lock-free code | Lost updates are easy to trace | ordering, true/false |
| Atomics and compare-and-swap | Kept: Atomics & lock-free code | CAS semantics have one right reading | code output, multiple choice |
| Memory ordering | Kept: Atomics & lock-free code | Publishing data is the key pattern | matching, bug hunt |
| A lock-free stack and the ABA problem | Kept: Atomics & lock-free code | A step-by-step failure, ideal for ordering | ordering, multiple choice |
| Single-producer single-consumer ring buffer | Kept, reworked: Atomics & lock-free code | Index arithmetic is exact. Short excerpts instead of the full class | multiple choice |
| Deadlock and priority inversion | Kept: Atomics & lock-free code | Clear scenario questions | multiple choice, true/false |
| Bloom filters | Kept: Clever data structures | Asymmetric guarantees make good traps | multiple choice |
| Skip lists | Kept: Clever data structures | Log-level reasoning | multiple choice, ordering |
| Persistent data structures | Kept: Clever data structures | Path copying can be counted | multiple choice, true/false |
| Ropes | Kept: Clever data structures | Cost comparison with a flat string | multiple choice |
| Union-find with both tricks | Kept: Clever data structures | Famous snippet with one critical line | bug hunt, multiple choice |
| Fenwick trees | Kept: Clever data structures | Bit arithmetic with exact answers | multiple choice |
| Bitboards and bit tricks | Kept: Clever data structures | Short expressions, exact results | matching, code output |
| constexpr and consteval | Kept: Compile-time C++ | Three similar keywords to tell apart | matching, multiple choice |
| Templates are a programming language | Kept: Compile-time C++ | Recursion with an exact result | code output, multiple choice |
| Concepts | Kept: Compile-time C++ | No Q&A in the notes, but the purpose is clear | multiple choice |
| CRTP: static polymorphism | Kept: Compile-time C++ | Direct contrast with virtual calls | multiple choice, bug hunt |
| Type erasure | Kept, reworked: Compile-time C++ | The idea is testable without the long class. The concept only; the full class does not fit a phone | multiple choice, true/false |
| Expression templates | Kept: Compile-time C++ | One precise question about temporaries | multiple choice |
| Closures | Kept: Functional ideas | Classic output puzzle | code output, multiple choice |
| Tail calls | Kept: Functional ideas | Yes-or-no classification with code | multiple choice, true/false |
| Continuations and CPS | Kept: Functional ideas | Trace the callbacks | code output, multiple choice |
| Lazy evaluation | Kept: Functional ideas | Pipeline output can be worked out by hand | code output, multiple choice |
| Memoization and the Y combinator | Kept, reworked: Functional ideas | Memoization is testable and useful. Focuses on memoization; the Y combinator is trivia | multiple choice |
| Algebraic data types and pattern matching | Kept: Functional ideas | Counting states gives exact answers | multiple choice, matching |
| Garbage collection | Kept: Under the hood | Reachability questions are exact | multiple choice, matching |
| Virtual tables | Kept: Under the hood | Object size and call steps | ordering, multiple choice |
| Floating-point surprises | Kept: Under the hood | Famous results, easy to verify | code output, multiple choice |
| Fixed-point arithmetic | Kept: Under the hood | Conversions with exact integers | multiple choice, bug hunt |
| Undefined behavior and the optimizer | Kept: Under the hood | Real optimizer surprises | bug hunt, multiple choice |
| JIT compilers and hidden classes | Kept: Under the hood | A practical rule with a clear why | multiple choice, ordering, true/false |

## CS Concepts 2

| Topic | Verdict | Reason | Question types |
|---|---|---|---|
| What makes a good hash | Kept: Hashing tricks | Spotting a bad hash is a concrete skill | multiple choice |
| Open addressing and Robin Hood hashing | Kept: Hashing tricks | Deletion trap plus a hand-traceable probe | multiple choice |
| Cuckoo hashing | Kept: Hashing tricks | Exact worst-case bound | multiple choice, ordering |
| Rolling hashes and Rabin-Karp | Kept: Hashing tricks | Small hash sums can be done by hand | multiple choice |
| Consistent hashing | Kept: Hashing tricks | Fractions of moved keys are exact | multiple choice |
| HyperLogLog | Kept: Hashing tricks | Probability reasoning with powers of two | multiple choice, true/false |
| Las Vegas vs Monte Carlo | Kept: Randomized algorithms | Clean classification | matching, multiple choice |
| Fisher-Yates shuffle | Kept: Randomized algorithms | A famous one-line bug | bug hunt, multiple choice |
| Reservoir sampling | Kept: Randomized algorithms | Exact probabilities | multiple choice |
| Quickselect | Kept: Randomized algorithms | Complexity from a visible sum | multiple choice |
| Treaps | Kept: Randomized algorithms | Two invariants to keep apart | matching, multiple choice |
| Miller-Rabin primality | Kept: Randomized algorithms | Explains why the simple test fails | multiple choice, true/false |
| Where randomness comes from | Kept: Randomized algorithms | Security-relevant choice | multiple choice, true/false |
| The pipeline | Kept: Parsers & interpreters | A true pipeline, so ordering fits | ordering, multiple choice |
| Tokenizing | Kept: Parsers & interpreters | Maximal munch has one right answer | multiple choice |
| Grammars | Kept: Parsers & interpreters | Precedence from nesting | multiple choice |
| Recursive descent | Kept: Parsers & interpreters | Tap-the-line works on a short parser | bug hunt, multiple choice |
| Pratt parsing | Kept: Parsers & interpreters | Associativity can be computed | multiple choice |
| Tree-walking interpreters | Kept: Parsers & interpreters | Scopes and evaluation order | multiple choice, true/false |
| Bytecode virtual machines | Kept: Parsers & interpreters | A small VM can be run by hand | ordering, code output |
| Why bits flip | Kept: Error detection | Detect-or-correct decisions | multiple choice, true/false |
| Parity | Kept: Error detection | Counting ones is exact | multiple choice |
| Checksums | Kept: Error detection | Order-sensitivity is the key test | multiple choice, true/false |
| CRC | Kept: Error detection | Short routine with one critical line | bug hunt, true/false |
| Hamming codes | Kept: Error detection | The error position can be computed | multiple choice |
| Reed-Solomon in one page | Kept: Error detection | n − k arithmetic | multiple choice |
| Gray code | Kept: Error detection | Formula with exact output | multiple choice |
| XOR and the one-time pad | Kept: Ideas behind crypto | One property, one fatal mistake | multiple choice, code output |
| Cryptographic hash functions | Kept: Ideas behind crypto | Three properties that get confused | matching, multiple choice |
| Modular arithmetic toolkit | Kept: Ideas behind crypto | Small numbers work by hand | multiple choice |
| Diffie-Hellman key exchange | Kept: Ideas behind crypto | Tiny-number exchange is checkable | multiple choice |
| RSA with tiny numbers | Kept: Ideas behind crypto | φ(n) and key roles are exact | multiple choice, ordering |
| Digital signatures | Kept: Ideas behind crypto | Which key does what is a classic mix-up | matching, true/false |
| Merkle trees | Kept: Ideas behind crypto | Proof size is a logarithm | multiple choice |
| The fallacies | Kept: Distributed systems | A forced "you cannot know" answer | multiple choice, true/false |
| Idempotency and retries | Kept: Distributed systems | Classification and backoff | multiple choice, ordering |
| Logical clocks | Kept: Distributed systems | Clock values can be computed | multiple choice, true/false |
| The CAP theorem | Kept: Distributed systems | Often misquoted, so a good trap | multiple choice, matching |
| Consensus and Raft | Kept: Distributed systems | Majority arithmetic | multiple choice |
| CRDTs | Kept: Distributed systems | A merge you can do in your head | multiple choice |
| Turing machines | Kept: Computability & complexity | One defining difference from automata | multiple choice |
| Turing completeness in odd places | Kept: Computability & complexity | Surprising true-or-false items | true/false, multiple choice |
| The halting problem | Kept: Computability & complexity | A short proof to put in order | ordering, true/false |
| P, NP and NP-complete | Kept: Computability & complexity | Sort famous problems | multiple choice |
| Reductions | Kept: Computability & complexity | Direction errors are the whole lesson | multiple choice |
| Amortized analysis | Kept: Computability & complexity | Growth strategies compared | multiple choice, true/false |
| Approximation and pseudo-polynomial time | Kept: Computability & complexity | Explains a common paradox | multiple choice |
| Entropy | Kept: Compression | Small sums with exact answers | multiple choice |
| Run-length and delta encoding | Kept: Compression | Encode by hand | multiple choice, true/false |
| Huffman coding | Kept: Compression | Greedy build gives exact totals | multiple choice |
| LZ77 and dictionaries | Kept: Compression | Overlapping copies are a nice trap | multiple choice |
| How DEFLATE combines them | Kept: Compression | Two stages in a fixed order | ordering, multiple choice |
| Lossy compression | Kept: Compression | JPEG steps order well | ordering, multiple choice |

## Web Dev

| Topic | Verdict | Reason | Question types |
|---|---|---|---|
| Requests and responses | Kept: HTTP | Message layout is fixed and orderable | ordering, multiple choice, true/false |
| Methods and status codes | Kept: HTTP | A natural matching set | matching, multiple choice |
| Redirects and Post/Redirect/Get | Kept: HTTP | A missing exit is a perfect bug hunt | bug hunt, ordering |
| Cookies and sessions under the hood | Kept: HTTP | Cookie flags are easily confused | matching, multiple choice |
| Seeing it yourself in DevTools | Kept: HTTP | Diagnosis questions suit it | multiple choice, true/false |
| One script per action | Kept: Logins & web security | Fail-closed logic reads well as code | multiple choice, bug hunt |
| Guarding pages | Kept: Logins & web security | Ownership checks are concrete | bug hunt, multiple choice |
| Session fixation and logout | Kept: Logins & web security | One attack, one fix | multiple choice, ordering |
| XSS and output escaping | Kept: Logins & web security | Escaping versus prepared statements | true/false, bug hunt |
| CSRF tokens | Kept: Logins & web security | Why each piece is needed | multiple choice |
| Brute force and account enumeration | Kept: Logins & web security | No Q&A in the notes, but the rules are clear | multiple choice |
| The OWASP Top 10 map | Kept, reworked: Logins & web security | Risk-to-fix pairs match well. Generic risks and fixes, not one site’s report card | matching, multiple choice |
| Configuring PDO properly | Kept: Databases | Each option has one clear effect | matching, true/false |
| Handling expected errors | Kept: Databases | A race that code alone cannot fix | multiple choice |
| Schema design and constraints | Kept: Databases | Constraints map to bad data | matching, multiple choice |
| Relationships and joins | Kept: Databases | Join results can be counted | multiple choice |
| Transactions and atomic updates | Kept: Databases | Lost update is traceable | multiple choice, true/false |
| Query count and N+1 | Kept: Databases | Counting queries is exact | multiple choice, bug hunt |
| Migrations: changing a live schema | Kept: Databases | One rule with a clear reason | multiple choice, true/false |
| A correct HTML skeleton | Kept: HTML & JavaScript | Order and placement are checkable | multiple choice, bug hunt |
| Variables, scope and modules | Kept: HTML & JavaScript | Global leaks show up in output | code output, multiple choice |
| The DOM and events | Kept: HTML & JavaScript | Event choice affects real users | multiple choice |
| Passing server data to JavaScript | Kept: HTML & JavaScript | Subtle injection bug, very testable | multiple choice, bug hunt |
| Fetch and JSON APIs | Kept: HTML & JavaScript | fetch and errors is a classic trap | multiple choice, bug hunt |
| Progressive enhancement | Kept: HTML & JavaScript | One principle, clear scenario | multiple choice, true/false |
| Keep private code out of the web root | Kept: Structure & deployment | Place-the-file questions | multiple choice |
| Configuration and secrets | Kept: Structure & deployment | Order of response matters | ordering, true/false, multiple choice |
| Running locally | Kept: Structure & deployment | Settings per environment | matching, multiple choice |
| Deploying with confidence | Kept: Structure & deployment | Why tags help when things break | ordering, multiple choice |
| HTTPS and production settings | Kept: Structure & deployment | Headers map to effects | matching, multiple choice, true/false |
| The path of a request through a site | Merged into: HTTP | The general steps are useful; the details were about one site | – |
| Data patterns in a text game | Merged into: Databases | Template rows and item use work as generic game questions | – |
| Review: file overview | Dropped | A table of private files; nothing to learn from it elsewhere | – |
| Review: class projects | Dropped | About private coursework | – |
| Review: what works well | Dropped | Opinion about one site, so no checkable answer | – |
| Review: follow-up notes | Dropped | About one private site; the general lessons are in other floors | – |

## Web Design

| Topic | Verdict | Reason | Question types |
|---|---|---|---|
| The box model | Kept: Layout & responsive design | Width sums are exact | multiple choice |
| Flexbox beyond centering | Kept: Layout & responsive design | Short properties with visible effects | matching, multiple choice |
| CSS Grid | Kept: Layout & responsive design | Column counts can be computed | multiple choice, true/false |
| Responsive without breakpoints first | Kept: Layout & responsive design | clamp() has one right reading | multiple choice |
| Media and container queries | Kept: Layout & responsive design | Clear contrast between the two | multiple choice, true/false |
| Design tokens with custom properties | Kept: A visual system | Fallbacks and cascade are traceable | multiple choice, code output |
| Typography | Kept: A visual system | A ratio scale gives numbers | multiple choice, true/false |
| Color and contrast | Kept: A visual system | WCAG thresholds are exact | matching, multiple choice |
| Spacing and hierarchy | Kept: A visual system | Which-is-better questions | multiple choice, true/false |
| Components instead of copies | Kept: A visual system | Specificity has a definite winner | code output, multiple choice |
| When motion helps | Kept: Motion & interaction | Scenario decisions | multiple choice |
| What to animate (and what not to) | Kept: Motion & interaction | Cheap versus expensive properties | multiple choice, bug hunt |
| Timing and easing | Kept: Motion & interaction | Direction decides the curve | matching, multiple choice |
| Reduced motion | Kept: Motion & interaction | A health reason with a simple fix | multiple choice |
| Interaction states | Kept: Motion & interaction | States match to moments | matching, bug hunt, true/false, multiple choice |
| Semantic HTML | Kept: Forms & accessibility | Element-to-purpose matching | matching, multiple choice |
| Designing good forms | Kept: Forms & accessibility | Attributes with clear effects | bug hunt, matching, multiple choice, true/false |
| Error and feedback states | Kept: Forms & accessibility | Links messages to fields | multiple choice |
| Testing accessibility | Kept: Forms & accessibility | Knows the limits of tools | multiple choice, true/false |
| Start from the user’s task | Kept: Design process | Priority calls with a defensible answer | multiple choice, true/false |
| Sketch, wireframe, then style | Kept: Design process | A fixed order of work | ordering, multiple choice, true/false |
| Visual direction and consistency | Kept: Design process | Spot-the-odd-one-out | multiple choice |
| Critiquing your own design | Kept: Design process | Checklist items map to checks | matching, multiple choice |
| CSS techniques | Merged into: Layout & responsive design | Same material as the layout lessons | – |
| Game user interface | Merged into: A visual system | Two ideas stand alone: colour-only signals and hover on touch screens | – |
| Review: the look of a site | Dropped | Describes one private site | – |
| Review: class pages | Dropped | About private coursework | – |
| Review: what works | Dropped | Opinion about one site, so no checkable answer | – |
| Review: next steps | Dropped | About one private site; the general lessons are in other floors | – |
| Page redesign exercise | Dropped | An open-ended project, so no single right answer | – |

## Fluid Simulation

| Topic | Verdict | Reason | Question types |
|---|---|---|---|
| Derivatives in code: limits become finite differences | Kept: Calculus bridge | Small sums with exact answers | multiple choice, bug hunt |
| Second derivatives, concavity, and neighbours | Kept: Calculus bridge | One stencil, many small sums | multiple choice, bug hunt |
| Integrals as accumulation: adding up every frame | Kept: Calculus bridge | Riemann sums are hand-checkable | multiple choice |
| Differential equations, slope fields, stepping time | Kept: Calculus bridge | Euler steps by hand | multiple choice, bug hunt, ordering |
| Vectors, partial derivatives, gradient | Kept: Fields & differential equations | Direct computations | multiple choice |
| Divergence, curl, Laplacian | Kept: Fields & differential equations | Three operators that get mixed up | matching, multiple choice |
| Differential equations & stepping time (3Blue1Brown) | Kept: Fields & differential equations | State and stepping order | multiple choice, ordering, true/false |
| PDEs and the heat equation (3Blue1Brown) | Kept: Fields & differential equations | Discrete heat steps by hand | multiple choice, bug hunt |
| Pressure, density, viscosity | Kept: Fluid physics & grids | Continuity gives exact speeds | multiple choice, matching, true/false |
| Navier–Stokes, term by term | Kept: Fluid physics & grids | Term-to-meaning matching | matching, multiple choice |
| Grids and finite differences | Kept: Fluid physics & grids | Index maths and stencils | multiple choice, bug hunt |
| Timesteps and stability (CFL) | Kept: Fluid physics & grids | Limits can be computed | multiple choice |
| The Stable Fluids algorithm | Kept: Stable Fluids | The order of steps is the algorithm | ordering, multiple choice, true/false |
| Semi-Lagrangian advection | Kept: Stable Fluids | Back-trace and blend by hand | multiple choice, bug hunt |
| Diffusion, projection, linear solvers | Kept: Stable Fluids | Solver traits and one update | ordering, multiple choice, matching |
| Water and air: free surfaces | Kept: Water in a tank | Cell labels decide the physics | matching, multiple choice, bug hunt |
| FLIP water: one frame, step by step | Kept: Water in a tank | Six ordered steps | ordering, multiple choice, bug hunt |
| SPH: Smoothed Particle Hydrodynamics | Kept: Water in a tank | Merges the video topic; small sums and order | ordering, multiple choice |
| Memory: SRAM, PSRAM, budgets | Kept: Board & display | Byte budgets are exact | multiple choice, matching |
| Compute: cores, floats, fixed-point, SIMD | Kept: Board & display | Type promotion is a great trap | bug hunt, multiple choice |
| Drawing water on the round AMOLED | Kept: Board & display | Pixel and byte arithmetic | multiple choice |
| Tilt and spin: forces in the device’s frame | Kept: Board & display | Signs and sizes of forces | multiple choice, matching, ordering |
| 3D grids, cost, rendering | Kept: Into 3D | Cubic scaling gives exact factors | multiple choice |
| Vectors, dot and cross products for light | Kept: Into 3D | Merges the vec3 build step; exact products | multiple choice, bug hunt |
| Cameras, rays and perspective | Kept: Into 3D | Projection sums and per-pixel order | multiple choice, ordering |
| Finding the water surface | Kept: Into 3D | Surface rules and a step-size trap | multiple choice, bug hunt, ordering |
| Shading: diffuse light, highlights, gamma | Kept: Light & water | Cosine and gamma values | multiple choice |
| Shadows | Kept: Light & water | Shadow acne is a classic bug | ordering, multiple choice |
| Reflection, refraction and Fresnel | Kept: Light & water | Formula results by hand | multiple choice, true/false |
| Water colour, depth and foam | Kept: Light & water | Beer–Lambert values | multiple choice, bug hunt |
| Fitting a renderer on the ESP32-S3 | Kept: Light & water | Merges the render-resolution step; cycle budgets | multiple choice |
| C for C++ programmers: what’s missing | Kept: C for simulations | Habit-by-habit translation | bug hunt, matching, multiple choice |
| Pointers, arrays and out-parameters | Kept: C for simulations | sizeof surprises | code output, bug hunt, multiple choice |
| Memory without RAII | Kept: C for simulations | Ownership mistakes are tappable | bug hunt, ordering, multiple choice |
| Headers, macros and finding C bugs | Kept: C for simulations | Macro expansion is exact | bug hunt, code output, ordering |
| C for simulations, tested on your Mac first | Kept: C for simulations | Merges the PPM build step; practical checks | multiple choice |
| Git, GitHub and a repo that can be graded | Kept: Toolchain & sensor | Commands to tasks; merges repo setup | matching, multiple choice, ordering |
| ESP-IDF: build, flash, monitor | Kept: Toolchain & sensor | Order and symptoms | ordering, multiple choice, bug hunt |
| Reading the QMI8658 motion sensor | Kept: Toolchain & sensor | Byte order and scaling are exact | multiple choice, ordering |
| Coding Adventure: Simulating Fluids (video) | Merged into: SPH: Smoothed Particle Hydrodynamics | The video explains the same method | – |

## Workshop (bonus)

| Topic | Verdict | Reason | Question types |
|---|---|---|---|
| Code: a circle every frame, with fps | Kept: Particles & walls | Strip maths and frame order | multiple choice, ordering |
| Code: particles under gravity | Kept: Particles & walls | Integrator order and units | ordering, bug hunt, multiple choice |
| Code: the round tank wall | Kept: Particles & walls | Remove only the outward part | bug hunt, multiple choice |
| Code: divergence and its tests | Kept: Particles & walls | Known answers catch scale bugs | multiple choice, bug hunt |
| Code: choosing dt with CFL | Kept: Particles & walls | Substep counts are exact | multiple choice, bug hunt, ordering |
| Code: advect() | Kept: Stable Fluids in C | Clamp and aliasing bugs | ordering, multiple choice, bug hunt |
| Code: set_bnd(), lin_solve() and diffuse() | Kept: Stable Fluids in C | One constant, one sign | bug hunt, multiple choice, ordering |
| Code: project() and the divergence test | Kept: Stable Fluids in C | Order plus before-and-after numbers | ordering, multiple choice, bug hunt, true/false |
| Code: the staggered grid and cell labels | Kept: FLIP in C | Array sizes and label resets | multiple choice, ordering, bug hunt |
| Code: particles to grid and back (FLIP/PIC) | Kept: FLIP in C | Weights are exact | multiple choice, bug hunt, ordering |
| Code: the pressure solve on fluid cells | Kept: FLIP in C | One-cell updates by hand | multiple choice, ordering, bug hunt |
| Code: keeping the water’s volume | Kept: FLIP in C | Overlap arithmetic and hash grids | multiple choice |
| Code: the QMI8658 driver | Kept: Onto the board | Start-up order and filter maths | multiple choice, bug hunt |
| Code: tilt and spin forces in the sim | Kept: Onto the board | Sign errors have visible symptoms | multiple choice, bug hunt, ordering |
| Code: the FLIP sim on the board | Kept: Onto the board | Two tasks, one snapshot | multiple choice, ordering |
| Code: simulate on one core, render on the other | Kept: Onto the board | Triple buffering logic | multiple choice, bug hunt, true/false |
| Code: 3D grid and trilinear transfers | Kept: The 3D solver | Weights and strides | multiple choice, bug hunt, ordering |
| Code: 7-point pressure solve and 3D tests | Kept: The 3D solver | Two more faces, same maths | multiple choice, bug hunt |
| Code: one ray per pixel | Kept: The 3D solver | Pixel centres and camera setup | multiple choice, bug hunt, ordering |
| Code: finding the surface and its normal | Kept: The 3D solver | Bisection halves exactly | multiple choice, bug hunt |
| Code: diffuse and specular light | Kept: Lighting the water | Half vector and rotation bugs | bug hunt, multiple choice, ordering |
| Code: gamma, dithering, RGB565 and shadows | Kept, reworked: Lighting the water | Bit packing with the notes’ garbled line fixed. The packing formula in the notes is garbled; corrected here | ordering, multiple choice, bug hunt |
| Code: reflect, refract and Fresnel | Kept, reworked: Lighting the water | Limit cases have known values. One formula is cut off in the notes; restated in full | multiple choice, bug hunt |
| Code: water colour by depth (and foam) | Kept: Lighting the water | Path length and lookup tables | multiple choice |
| Code: the repo and both builds | Merged into: Git, GitHub and a repo that can be graded | Setup work, but the git habits can be tested | – |
| Code: a portable sim and PPM output | Merged into: C for simulations, tested on your Mac first | Only the file-format pitfalls make good questions | – |
| Code: the ESP32 memory budget and a slice view | Merged into: Memory: SRAM, PSRAM, budgets | Same arithmetic as the theory lesson | – |
| Code: a small vec3 library | Merged into: Vectors, dot and cross products for light | Same formulas as the theory lesson | – |
| Code: render resolution from a cycle budget | Merged into: Fitting a renderer on the ESP32-S3 | Same arithmetic as the theory lesson | – |
