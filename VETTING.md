# Topic vetting

This file is generated: run `node test/vetting.js` after you change the content.

A topic gets its own questions if it:

1. has right answers that can be checked,
2. makes sense without any private code,
3. fits on a phone screen,
4. supports at least five different questions.

Of 238 topics, 219 stand alone, 10 are merged into another topic, and 9 are dropped.

## CS Concepts

| Topic | Verdict | Reason | Question types |
|---|---|---|---|
| What a coroutine is | Kept: Coroutines | Sharp contrast with threads; easy to test | multiple choice, true/false |
| Generators | Kept: Coroutines | Short code with a definite output | code output, multiple choice, true/false |
| Stackful vs stackless | Kept: Coroutines | Clean two-way classification | matching, multiple choice, true/false |
| C++20 coroutines | Kept, reworked: Coroutines | Good trap questions, but the full example is too long for a phone. Short excerpts instead of the full generator | multiple choice, bug hunt, matching, true/false |
| async/await is coroutines | Kept: Coroutines | Event-loop order is a classic question | code output, true/false, bug hunt, multiple choice |
| Coroutines on a microcontroller | Kept: Coroutines | Links coroutines to state machines | multiple choice, matching, true/false, ordering, bug hunt |
| RAII | Kept: Ownership & smart pointers | Exit-path reasoning suits code questions | multiple choice, code output, ordering, bug hunt, true/false |
| Move semantics | Kept: Ownership & smart pointers | Common misconception: std::move moves | true/false, multiple choice, code output, bug hunt |
| unique_ptr | Kept: Ownership & smart pointers | Compile-error spotting works well | bug hunt, multiple choice, code output |
| shared_ptr and its control block | Kept: Ownership & smart pointers | Counting owners gives exact answers | code output, bug hunt, multiple choice, true/false |
| weak_ptr and cycles | Kept: Ownership & smart pointers | One clear failure with one clear fix | multiple choice, code output, true/false |
| Intrusive pointers | Kept: Ownership & smart pointers | No Q&A in the notes, but the layout idea is testable | multiple choice, true/false, matching, bug hunt, code output |
| Rust's borrow checker | Kept: Ownership & smart pointers | Maps neatly onto the C++ types | matching, bug hunt, multiple choice, true/false |
| The memory hierarchy | Kept: Memory, caches & allocators | Ordering by speed is a natural fit | ordering, multiple choice, true/false |
| Cache lines and locality | Kept: Memory, caches & allocators | Loop-order questions are short and concrete | multiple choice, true/false, bug hunt |
| Array of structs vs struct of arrays | Kept: Memory, caches & allocators | Cache-use fractions give exact answers | multiple choice, matching, true/false |
| Arena allocators | Kept: Memory, caches & allocators | Alignment arithmetic plus a clear trade-off | multiple choice, code output, true/false, bug hunt |
| Pool allocators and free lists | Kept: Memory, caches & allocators | The union trick is a good one-liner | multiple choice, bug hunt, ordering, code output, true/false |
| Small-buffer optimization | Kept: Memory, caches & allocators | One clear fact with a clear trade-off | multiple choice, true/false, matching |
| Data races | Kept: Atomics & lock-free code | Lost updates are easy to trace | ordering, true/false, multiple choice, bug hunt |
| Atomics and compare-and-swap | Kept: Atomics & lock-free code | CAS semantics have one right reading | code output, multiple choice, ordering, bug hunt |
| Memory ordering | Kept: Atomics & lock-free code | Publishing data is the key pattern | matching, bug hunt, multiple choice, true/false |
| A lock-free stack and the ABA problem | Kept: Atomics & lock-free code | A step-by-step failure, ideal for ordering | ordering, multiple choice, bug hunt |
| Single-producer single-consumer ring buffer | Kept, reworked: Atomics & lock-free code | Index arithmetic is exact. Short excerpts instead of the full class | multiple choice, bug hunt, true/false |
| Deadlock and priority inversion | Kept: Atomics & lock-free code | Clear scenario questions | multiple choice, true/false, ordering |
| Bloom filters | Kept: Clever data structures | Asymmetric guarantees make good traps | multiple choice, bug hunt |
| Skip lists | Kept: Clever data structures | Log-level reasoning | multiple choice, ordering, true/false |
| Persistent data structures | Kept: Clever data structures | Path copying can be counted | multiple choice, true/false, ordering |
| Ropes | Kept: Clever data structures | Cost comparison with a flat string | multiple choice, matching, true/false |
| Union-find with both tricks | Kept: Clever data structures | Famous snippet with one critical line | bug hunt, multiple choice, code output, true/false |
| Fenwick trees | Kept: Clever data structures | Bit arithmetic with exact answers | multiple choice, bug hunt, code output |
| Bitboards and bit tricks | Kept: Clever data structures | Short expressions, exact results | matching, code output, multiple choice |
| constexpr and consteval | Kept: Compile-time C++ | Three similar keywords to tell apart | matching, multiple choice, true/false, code output |
| Templates are a programming language | Kept: Compile-time C++ | Recursion with an exact result | code output, multiple choice, true/false |
| Concepts | Kept: Compile-time C++ | No Q&A in the notes, but the purpose is clear | multiple choice, bug hunt, true/false, code output |
| CRTP: static polymorphism | Kept: Compile-time C++ | Direct contrast with virtual calls | multiple choice, bug hunt, code output, true/false |
| Type erasure | Kept, reworked: Compile-time C++ | The idea is testable without the long class. The concept only; the full class does not fit a phone | multiple choice, true/false, ordering |
| Expression templates | Kept: Compile-time C++ | One precise question about temporaries | multiple choice, ordering, true/false |
| Closures | Kept: Functional ideas | Classic output puzzle | code output, multiple choice, bug hunt |
| Tail calls | Kept: Functional ideas | Yes-or-no classification with code | multiple choice, true/false, bug hunt, code output |
| Continuations and CPS | Kept: Functional ideas | Trace the callbacks | code output, multiple choice, true/false, matching |
| Lazy evaluation | Kept: Functional ideas | Pipeline output can be worked out by hand | code output, multiple choice, true/false |
| Memoization and the Y combinator | Kept, reworked: Functional ideas | Memoization is testable and useful. Focuses on memoization; the Y combinator is trivia | multiple choice, bug hunt, code output |
| Algebraic data types and pattern matching | Kept: Functional ideas | Counting states gives exact answers | multiple choice, matching, true/false |
| Garbage collection | Kept: Under the hood | Reachability questions are exact | multiple choice, matching, true/false |
| Virtual tables | Kept: Under the hood | Object size and call steps | ordering, multiple choice, bug hunt, code output, true/false |
| Floating-point surprises | Kept: Under the hood | Famous results, easy to verify | code output, multiple choice, bug hunt, true/false |
| Fixed-point arithmetic | Kept: Under the hood | Conversions with exact integers | multiple choice, bug hunt, code output |
| Undefined behavior and the optimizer | Kept: Under the hood | Real optimizer surprises | bug hunt, multiple choice, true/false |
| JIT compilers and hidden classes | Kept: Under the hood | A practical rule with a clear why | multiple choice, ordering, true/false, bug hunt |

## CS Concepts 2

| Topic | Verdict | Reason | Question types |
|---|---|---|---|
| What makes a good hash | Kept: Hashing tricks | Spotting a bad hash is a concrete skill | multiple choice, true/false |
| Open addressing and Robin Hood hashing | Kept: Hashing tricks | Deletion trap plus a hand-traceable probe | multiple choice, bug hunt, true/false |
| Cuckoo hashing | Kept: Hashing tricks | Exact worst-case bound | multiple choice, ordering, true/false |
| Rolling hashes and Rabin-Karp | Kept: Hashing tricks | Small hash sums can be done by hand | multiple choice, ordering, bug hunt, code output |
| Consistent hashing | Kept: Hashing tricks | Fractions of moved keys are exact | multiple choice, true/false |
| HyperLogLog | Kept: Hashing tricks | Probability reasoning with powers of two | multiple choice, true/false |
| Las Vegas vs Monte Carlo | Kept: Randomized algorithms | Clean classification | matching, multiple choice, true/false |
| Fisher-Yates shuffle | Kept: Randomized algorithms | A famous one-line bug | bug hunt, multiple choice, ordering, code output, true/false |
| Reservoir sampling | Kept: Randomized algorithms | Exact probabilities | multiple choice, bug hunt, ordering, true/false |
| Quickselect | Kept: Randomized algorithms | Complexity from a visible sum | multiple choice, true/false, code output |
| Treaps | Kept: Randomized algorithms | Two invariants to keep apart | matching, multiple choice, bug hunt, true/false |
| Miller-Rabin primality | Kept: Randomized algorithms | Explains why the simple test fails | multiple choice, true/false, bug hunt, code output |
| Where randomness comes from | Kept: Randomized algorithms | Security-relevant choice | multiple choice, true/false, matching, bug hunt |
| The pipeline | Kept: Parsers & interpreters | A true pipeline, so ordering fits | ordering, multiple choice, matching, true/false |
| Tokenizing | Kept: Parsers & interpreters | Maximal munch has one right answer | multiple choice, bug hunt, true/false, code output |
| Grammars | Kept: Parsers & interpreters | Precedence from nesting | multiple choice, true/false |
| Recursive descent | Kept: Parsers & interpreters | Tap-the-line works on a short parser | bug hunt, multiple choice, ordering, true/false, code output |
| Pratt parsing | Kept: Parsers & interpreters | Associativity can be computed | multiple choice, ordering, true/false |
| Tree-walking interpreters | Kept: Parsers & interpreters | Scopes and evaluation order | multiple choice, true/false, code output |
| Bytecode virtual machines | Kept: Parsers & interpreters | A small VM can be run by hand | ordering, code output, matching, bug hunt, multiple choice |
| Why bits flip | Kept: Error detection | Detect-or-correct decisions | multiple choice, true/false, matching |
| Parity | Kept: Error detection | Counting ones is exact | multiple choice, code output, true/false |
| Checksums | Kept: Error detection | Order-sensitivity is the key test | multiple choice, true/false, code output, bug hunt |
| CRC | Kept: Error detection | Short routine with one critical line | bug hunt, true/false, multiple choice |
| Hamming codes | Kept: Error detection | The error position can be computed | multiple choice |
| Reed-Solomon in one page | Kept: Error detection | n − k arithmetic | multiple choice, true/false |
| Gray code | Kept: Error detection | Formula with exact output | multiple choice, code output, true/false |
| XOR and the one-time pad | Kept: Ideas behind crypto | One property, one fatal mistake | multiple choice, code output, true/false |
| Cryptographic hash functions | Kept: Ideas behind crypto | Three properties that get confused | matching, multiple choice |
| Modular arithmetic toolkit | Kept: Ideas behind crypto | Small numbers work by hand | multiple choice, code output, bug hunt |
| Diffie-Hellman key exchange | Kept: Ideas behind crypto | Tiny-number exchange is checkable | multiple choice, ordering, true/false |
| RSA with tiny numbers | Kept: Ideas behind crypto | φ(n) and key roles are exact | multiple choice, ordering, true/false |
| Digital signatures | Kept: Ideas behind crypto | Which key does what is a classic mix-up | matching, true/false, ordering, multiple choice |
| Merkle trees | Kept: Ideas behind crypto | Proof size is a logarithm | multiple choice, ordering, true/false |
| The fallacies | Kept: Distributed systems | A forced "you cannot know" answer | multiple choice, true/false, ordering |
| Idempotency and retries | Kept: Distributed systems | Classification and backoff | multiple choice, ordering, bug hunt, true/false |
| Logical clocks | Kept: Distributed systems | Clock values can be computed | multiple choice, true/false, code output |
| The CAP theorem | Kept: Distributed systems | Often misquoted, so a good trap | multiple choice, matching, true/false |
| Consensus and Raft | Kept: Distributed systems | Majority arithmetic | multiple choice, ordering |
| CRDTs | Kept: Distributed systems | A merge you can do in your head | multiple choice, code output, true/false |
| Turing machines | Kept: Computability & complexity | One defining difference from automata | multiple choice, true/false |
| Turing completeness in odd places | Kept: Computability & complexity | Surprising true-or-false items | true/false, multiple choice |
| The halting problem | Kept: Computability & complexity | A short proof to put in order | ordering, true/false, multiple choice |
| P, NP and NP-complete | Kept: Computability & complexity | Sort famous problems | multiple choice, matching, true/false |
| Reductions | Kept: Computability & complexity | Direction errors are the whole lesson | multiple choice, true/false, ordering |
| Amortized analysis | Kept: Computability & complexity | Growth strategies compared | multiple choice, true/false |
| Approximation and pseudo-polynomial time | Kept: Computability & complexity | Explains a common paradox | multiple choice, ordering, true/false |
| Entropy | Kept: Compression | Small sums with exact answers | multiple choice, true/false |
| Run-length and delta encoding | Kept: Compression | Encode by hand | multiple choice, true/false, code output |
| Huffman coding | Kept: Compression | Greedy build gives exact totals | multiple choice, bug hunt, ordering, code output |
| LZ77 and dictionaries | Kept: Compression | Overlapping copies are a nice trap | multiple choice, code output, true/false |
| How DEFLATE combines them | Kept: Compression | Two stages in a fixed order | ordering, multiple choice, matching, true/false |
| Lossy compression | Kept: Compression | JPEG steps order well | ordering, multiple choice, matching, true/false |

## Web Dev

| Topic | Verdict | Reason | Question types |
|---|---|---|---|
| Requests and responses | Kept: HTTP | Message layout is fixed and orderable | ordering, multiple choice, true/false, code output |
| Methods and status codes | Kept: HTTP | A natural matching set | matching, multiple choice, true/false |
| Redirects and Post/Redirect/Get | Kept: HTTP | A missing exit is a perfect bug hunt | bug hunt, ordering, multiple choice, true/false |
| Cookies and sessions under the hood | Kept: HTTP | Cookie flags are easily confused | matching, multiple choice, bug hunt |
| Seeing it yourself in DevTools | Kept: HTTP | Diagnosis questions suit it | multiple choice, true/false |
| One script per action | Kept: Logins & web security | Fail-closed logic reads well as code | multiple choice, bug hunt, true/false |
| Guarding pages | Kept: Logins & web security | Ownership checks are concrete | bug hunt, multiple choice, true/false |
| Session fixation and logout | Kept: Logins & web security | One attack, one fix | multiple choice, ordering, bug hunt, true/false |
| XSS and output escaping | Kept: Logins & web security | Escaping versus prepared statements | true/false, bug hunt, multiple choice |
| CSRF tokens | Kept: Logins & web security | Why each piece is needed | multiple choice, ordering, bug hunt, true/false |
| Brute force and account enumeration | Kept: Logins & web security | No Q&A in the notes, but the rules are clear | multiple choice, true/false |
| The OWASP Top 10 map | Kept, reworked: Logins & web security | Risk-to-fix pairs match well. Generic risks and fixes, not one site’s report card | matching, multiple choice |
| Configuring PDO properly | Kept: Databases | Each option has one clear effect | matching, true/false, multiple choice, bug hunt |
| Handling expected errors | Kept: Databases | A race that code alone cannot fix | multiple choice, bug hunt, true/false |
| Schema design and constraints | Kept: Databases | Constraints map to bad data | matching, multiple choice, bug hunt |
| Relationships and joins | Kept: Databases | Join results can be counted | multiple choice, bug hunt |
| Transactions and atomic updates | Kept: Databases | Lost update is traceable | multiple choice, true/false, bug hunt, ordering |
| Query count and N+1 | Kept: Databases | Counting queries is exact | multiple choice, bug hunt |
| Migrations: changing a live schema | Kept: Databases | One rule with a clear reason | multiple choice, true/false, ordering |
| A correct HTML skeleton | Kept: HTML & JavaScript | Order and placement are checkable | multiple choice, bug hunt, ordering, true/false |
| Variables, scope and modules | Kept: HTML & JavaScript | Global leaks show up in output | code output, multiple choice, bug hunt |
| The DOM and events | Kept: HTML & JavaScript | Event choice affects real users | multiple choice, true/false, bug hunt |
| Passing server data to JavaScript | Kept: HTML & JavaScript | Subtle injection bug, very testable | multiple choice, bug hunt, code output, true/false |
| Fetch and JSON APIs | Kept: HTML & JavaScript | fetch and errors is a classic trap | multiple choice, bug hunt, ordering |
| Progressive enhancement | Kept: HTML & JavaScript | One principle, clear scenario | multiple choice, true/false, ordering |
| Keep private code out of the web root | Kept: Structure & deployment | Place-the-file questions | multiple choice, true/false |
| Configuration and secrets | Kept: Structure & deployment | Order of response matters | ordering, true/false, multiple choice, bug hunt |
| Running locally | Kept: Structure & deployment | Settings per environment | matching, multiple choice, true/false |
| Deploying with confidence | Kept: Structure & deployment | Why tags help when things break | ordering, multiple choice, true/false |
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
| The box model | Kept: Layout & responsive design | Width sums are exact | multiple choice, bug hunt, ordering, true/false |
| Flexbox beyond centering | Kept: Layout & responsive design | Short properties with visible effects | matching, multiple choice, bug hunt |
| CSS Grid | Kept: Layout & responsive design | Column counts can be computed | multiple choice, true/false, bug hunt, code output |
| Responsive without breakpoints first | Kept: Layout & responsive design | clamp() has one right reading | multiple choice, bug hunt |
| Media and container queries | Kept: Layout & responsive design | Clear contrast between the two | multiple choice, true/false, code output, bug hunt |
| Design tokens with custom properties | Kept: A visual system | Fallbacks and cascade are traceable | multiple choice, code output, bug hunt, true/false |
| Typography | Kept: A visual system | A ratio scale gives numbers | multiple choice, true/false |
| Color and contrast | Kept: A visual system | WCAG thresholds are exact | matching, multiple choice, bug hunt |
| Spacing and hierarchy | Kept: A visual system | Which-is-better questions | multiple choice, true/false |
| Components instead of copies | Kept: A visual system | Specificity has a definite winner | code output, multiple choice, true/false |
| When motion helps | Kept: Motion & interaction | Scenario decisions | multiple choice, true/false |
| What to animate (and what not to) | Kept: Motion & interaction | Cheap versus expensive properties | multiple choice, bug hunt |
| Timing and easing | Kept: Motion & interaction | Direction decides the curve | matching, multiple choice, true/false, code output |
| Reduced motion | Kept: Motion & interaction | A health reason with a simple fix | multiple choice, bug hunt, true/false |
| Interaction states | Kept: Motion & interaction | States match to moments | matching, bug hunt, true/false, multiple choice, code output |
| Semantic HTML | Kept: Forms & accessibility | Element-to-purpose matching | matching, multiple choice, bug hunt, true/false |
| Designing good forms | Kept: Forms & accessibility | Attributes with clear effects | bug hunt, matching, multiple choice, true/false |
| Error and feedback states | Kept: Forms & accessibility | Links messages to fields | multiple choice, ordering |
| Testing accessibility | Kept: Forms & accessibility | Knows the limits of tools | multiple choice, true/false, matching |
| Start from the user’s task | Kept: Design process | Priority calls with a defensible answer | multiple choice, true/false |
| Sketch, wireframe, then style | Kept: Design process | A fixed order of work | ordering, multiple choice, true/false, matching |
| Visual direction and consistency | Kept: Design process | Spot-the-odd-one-out | multiple choice, true/false |
| Critiquing your own design | Kept: Design process | Checklist items map to checks | matching, multiple choice, bug hunt |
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
| Derivatives in code: limits become finite differences | Kept: Calculus bridge | Small sums with exact answers | multiple choice, bug hunt, true/false, code output |
| Second derivatives, concavity, and neighbours | Kept: Calculus bridge | One stencil, many small sums | multiple choice, bug hunt |
| Integrals as accumulation: adding up every frame | Kept: Calculus bridge | Riemann sums are hand-checkable | multiple choice, ordering |
| Differential equations, slope fields, stepping time | Kept: Calculus bridge | Euler steps by hand | multiple choice, bug hunt, ordering, true/false, code output |
| Vectors, partial derivatives, gradient | Kept: Fields & differential equations | Direct computations | multiple choice, bug hunt, true/false |
| Divergence, curl, Laplacian | Kept: Fields & differential equations | Three operators that get mixed up | matching, multiple choice, bug hunt |
| Differential equations & stepping time (3Blue1Brown) | Kept: Fields & differential equations | State and stepping order | multiple choice, ordering, true/false, bug hunt |
| PDEs and the heat equation (3Blue1Brown) | Kept: Fields & differential equations | Discrete heat steps by hand | multiple choice, bug hunt |
| Pressure, density, viscosity | Kept: Fluid physics & grids | Continuity gives exact speeds | multiple choice, matching, true/false |
| Navier–Stokes, term by term | Kept: Fluid physics & grids | Term-to-meaning matching | matching, multiple choice, true/false |
| Grids and finite differences | Kept: Fluid physics & grids | Index maths and stencils | multiple choice, bug hunt, code output |
| Timesteps and stability (CFL) | Kept: Fluid physics & grids | Limits can be computed | multiple choice, bug hunt |
| The Stable Fluids algorithm | Kept: Stable Fluids | The order of steps is the algorithm | ordering, multiple choice, true/false |
| Semi-Lagrangian advection | Kept: Stable Fluids | Back-trace and blend by hand | multiple choice, bug hunt |
| Diffusion, projection, linear solvers | Kept: Stable Fluids | Solver traits and one update | ordering, multiple choice, matching, true/false, bug hunt |
| Water and air: free surfaces | Kept: Water in a tank | Cell labels decide the physics | matching, multiple choice, bug hunt, true/false |
| FLIP water: one frame, step by step | Kept: Water in a tank | Six ordered steps | ordering, multiple choice, bug hunt |
| SPH: Smoothed Particle Hydrodynamics | Kept: Water in a tank | Merges the video topic; small sums and order | ordering, multiple choice, true/false |
| Memory: SRAM, PSRAM, budgets | Kept: Board & display | Byte budgets are exact | multiple choice, matching, bug hunt |
| Compute: cores, floats, fixed-point, SIMD | Kept: Board & display | Type promotion is a great trap | bug hunt, multiple choice, true/false, code output |
| Drawing water on the round AMOLED | Kept: Board & display | Pixel and byte arithmetic | multiple choice, bug hunt |
| Tilt and spin: forces in the device’s frame | Kept: Board & display | Signs and sizes of forces | multiple choice, matching, ordering, bug hunt |
| 3D grids, cost, rendering | Kept: Into 3D | Cubic scaling gives exact factors | multiple choice, bug hunt |
| Vectors, dot and cross products for light | Kept: Into 3D | Merges the vec3 build step; exact products | multiple choice, bug hunt, code output |
| Cameras, rays and perspective | Kept: Into 3D | Projection sums and per-pixel order | multiple choice, ordering, bug hunt |
| Finding the water surface | Kept: Into 3D | Surface rules and a step-size trap | multiple choice, bug hunt, ordering |
| Shading: diffuse light, highlights, gamma | Kept: Light & water | Cosine and gamma values | multiple choice, bug hunt |
| Shadows | Kept: Light & water | Shadow acne is a classic bug | ordering, multiple choice, bug hunt |
| Reflection, refraction and Fresnel | Kept: Light & water | Formula results by hand | multiple choice, true/false |
| Water colour, depth and foam | Kept: Light & water | Beer–Lambert values | multiple choice, bug hunt, true/false |
| Fitting a renderer on the ESP32-S3 | Kept: Light & water | Merges the render-resolution step; cycle budgets | multiple choice, code output |
| C for C++ programmers: what’s missing | Kept: C for simulations | Habit-by-habit translation | bug hunt, matching, multiple choice, code output, ordering, true/false |
| Pointers, arrays and out-parameters | Kept: C for simulations | sizeof surprises | code output, bug hunt, multiple choice |
| Memory without RAII | Kept: C for simulations | Ownership mistakes are tappable | bug hunt, ordering, multiple choice |
| Headers, macros and finding C bugs | Kept: C for simulations | Macro expansion is exact | bug hunt, code output, ordering, multiple choice |
| C for simulations, tested on your Mac first | Kept: C for simulations | Merges the PPM build step; practical checks | multiple choice, bug hunt, code output, ordering |
| Git, GitHub and a repo that can be graded | Kept: Toolchain & sensor | Commands to tasks; merges repo setup | matching, multiple choice, ordering, true/false |
| ESP-IDF: build, flash, monitor | Kept: Toolchain & sensor | Order and symptoms | ordering, multiple choice, bug hunt |
| Reading the QMI8658 motion sensor | Kept: Toolchain & sensor | Byte order and scaling are exact | multiple choice, ordering, bug hunt |
| Coding Adventure: Simulating Fluids (video) | Merged into: SPH: Smoothed Particle Hydrodynamics | The video explains the same method | – |

## Workshop (bonus)

| Topic | Verdict | Reason | Question types |
|---|---|---|---|
| Code: a circle every frame, with fps | Kept: Particles & walls | Strip maths and frame order | multiple choice, ordering, bug hunt, code output |
| Code: particles under gravity | Kept: Particles & walls | Integrator order and units | ordering, bug hunt, multiple choice |
| Code: the round tank wall | Kept: Particles & walls | Remove only the outward part | bug hunt, multiple choice, ordering |
| Code: divergence and its tests | Kept: Particles & walls | Known answers catch scale bugs | multiple choice, bug hunt, ordering |
| Code: choosing dt with CFL | Kept: Particles & walls | Substep counts are exact | multiple choice, bug hunt, ordering, code output |
| Code: advect() | Kept: Stable Fluids in C | Clamp and aliasing bugs | ordering, multiple choice, bug hunt |
| Code: set_bnd(), lin_solve() and diffuse() | Kept: Stable Fluids in C | One constant, one sign | bug hunt, multiple choice, ordering |
| Code: project() and the divergence test | Kept: Stable Fluids in C | Order plus before-and-after numbers | ordering, multiple choice, bug hunt, true/false |
| Code: the staggered grid and cell labels | Kept: FLIP in C | Array sizes and label resets | multiple choice, ordering, bug hunt |
| Code: particles to grid and back (FLIP/PIC) | Kept: FLIP in C | Weights are exact | multiple choice, bug hunt, ordering |
| Code: the pressure solve on fluid cells | Kept: FLIP in C | One-cell updates by hand | multiple choice, ordering, bug hunt |
| Code: keeping the water’s volume | Kept: FLIP in C | Overlap arithmetic and hash grids | multiple choice, ordering, bug hunt, code output |
| Code: the QMI8658 driver | Kept: Onto the board | Start-up order and filter maths | multiple choice, bug hunt, ordering |
| Code: tilt and spin forces in the sim | Kept: Onto the board | Sign errors have visible symptoms | multiple choice, bug hunt, ordering |
| Code: the FLIP sim on the board | Kept: Onto the board | Two tasks, one snapshot | multiple choice, ordering, bug hunt |
| Code: simulate on one core, render on the other | Kept: Onto the board | Triple buffering logic | multiple choice, bug hunt, true/false, ordering |
| Code: 3D grid and trilinear transfers | Kept: The 3D solver | Weights and strides | multiple choice, bug hunt, ordering, code output |
| Code: 7-point pressure solve and 3D tests | Kept: The 3D solver | Two more faces, same maths | multiple choice, bug hunt |
| Code: one ray per pixel | Kept: The 3D solver | Pixel centres and camera setup | multiple choice, bug hunt, ordering |
| Code: finding the surface and its normal | Kept: The 3D solver | Bisection halves exactly | multiple choice, bug hunt |
| Code: diffuse and specular light | Kept: Lighting the water | Half vector and rotation bugs | bug hunt, multiple choice, ordering |
| Code: gamma, dithering, RGB565 and shadows | Kept, reworked: Lighting the water | Bit packing with the notes’ garbled line fixed. The packing formula in the notes is garbled; corrected here | ordering, multiple choice, bug hunt, code output |
| Code: reflect, refract and Fresnel | Kept, reworked: Lighting the water | Limit cases have known values. One formula is cut off in the notes; restated in full | multiple choice, bug hunt, ordering |
| Code: water colour by depth (and foam) | Kept: Lighting the water | Path length and lookup tables | multiple choice, ordering, bug hunt |
| Code: the repo and both builds | Merged into: Git, GitHub and a repo that can be graded | Setup work, but the git habits can be tested | – |
| Code: a portable sim and PPM output | Merged into: C for simulations, tested on your Mac first | Only the file-format pitfalls make good questions | – |
| Code: the ESP32 memory budget and a slice view | Merged into: Memory: SRAM, PSRAM, budgets | Same arithmetic as the theory lesson | – |
| Code: a small vec3 library | Merged into: Vectors, dot and cross products for light | Same formulas as the theory lesson | – |
| Code: render resolution from a cycle budget | Merged into: Fitting a renderer on the ESP32-S3 | Same arithmetic as the theory lesson | – |

## Combined questions

Bosses and deep endless rooms ask questions that join topics. A question counts only if:

1. you cannot answer it from one of its topics alone,
2. it takes at least two steps of reasoning,
3. a wrong option is what you get by forgetting one of the topics (where the type has options),
4. the explanation shows the steps.

| Wing | Joins topics of | Questions | Question types |
|---|---|---|---|
| CS Concepts | Coroutines | 10 | bug hunt, code output, multiple choice, matching |
| CS Concepts | Ownership & smart pointers | 10 | code output, multiple choice, bug hunt |
| CS Concepts | Memory, caches & allocators | 10 | multiple choice, code output |
| CS Concepts | Atomics & lock-free code | 10 | bug hunt, multiple choice, matching, ordering |
| CS Concepts | Clever data structures | 10 | code output, multiple choice |
| CS Concepts | Compile-time C++ | 10 | code output, multiple choice, matching |
| CS Concepts | Functional ideas | 10 | code output, multiple choice |
| CS Concepts | Under the hood | 10 | code output, ordering, multiple choice |
| CS Concepts | Different floors | 6 | multiple choice, code output |
| CS Concepts 2 | Hashing tricks | 10 | multiple choice, matching, code output |
| CS Concepts 2 | Randomized algorithms | 10 | multiple choice, bug hunt |
| CS Concepts 2 | Parsers & interpreters | 10 | multiple choice, code output, ordering, matching |
| CS Concepts 2 | Error detection | 10 | multiple choice, code output, matching |
| CS Concepts 2 | Ideas behind crypto | 10 | multiple choice, code output |
| CS Concepts 2 | Distributed systems | 10 | code output, multiple choice, ordering |
| CS Concepts 2 | Computability & complexity | 10 | multiple choice |
| CS Concepts 2 | Compression | 10 | ordering, multiple choice, code output |
| CS Concepts 2 | Different floors | 7 | multiple choice, matching, ordering |
| Web Dev | HTTP | 10 | ordering, bug hunt, multiple choice |
| Web Dev | Logins & web security | 10 | bug hunt, multiple choice |
| Web Dev | Databases | 10 | bug hunt, multiple choice |
| Web Dev | HTML & JavaScript | 10 | bug hunt, multiple choice, code output |
| Web Dev | Structure & deployment | 10 | multiple choice |
| Web Dev | Different floors | 6 | matching, multiple choice, ordering, bug hunt |
| Web Design | Layout & responsive design | 10 | code output, multiple choice, bug hunt |
| Web Design | A visual system | 10 | multiple choice, code output |
| Web Design | Motion & interaction | 10 | bug hunt, code output, multiple choice, matching, ordering |
| Web Design | Forms & accessibility | 10 | multiple choice, bug hunt, matching |
| Web Design | Design process | 10 | ordering, multiple choice |
| Web Design | Different floors | 6 | multiple choice, code output, ordering, matching |
| Fluid Simulation | Calculus bridge | 10 | multiple choice, code output, matching |
| Fluid Simulation | Fields & differential equations | 10 | multiple choice, bug hunt |
| Fluid Simulation | Fluid physics & grids | 10 | multiple choice, matching, bug hunt, code output |
| Fluid Simulation | Stable Fluids | 10 | multiple choice, bug hunt, ordering, code output |
| Fluid Simulation | Water in a tank | 10 | multiple choice, matching, code output |
| Fluid Simulation | Board & display | 10 | multiple choice, bug hunt, code output |
| Fluid Simulation | Into 3D | 10 | multiple choice, ordering |
| Fluid Simulation | Light & water | 10 | multiple choice, bug hunt |
| Fluid Simulation | C for simulations | 10 | bug hunt, multiple choice, code output |
| Fluid Simulation | Toolchain & sensor | 10 | multiple choice, bug hunt, ordering, code output |
| Fluid Simulation | Different floors | 6 | ordering, matching, multiple choice |
| Workshop (bonus) | Particles & walls | 10 | multiple choice, bug hunt, code output |
| Workshop (bonus) | Stable Fluids in C | 10 | bug hunt, matching, multiple choice, code output, ordering |
| Workshop (bonus) | FLIP in C | 10 | multiple choice, bug hunt, code output |
| Workshop (bonus) | Onto the board | 10 | bug hunt, multiple choice |
| Workshop (bonus) | The 3D solver | 10 | multiple choice, bug hunt, code output |
| Workshop (bonus) | Lighting the water | 10 | ordering, bug hunt, multiple choice |
| Workshop (bonus) | Different floors | 6 | multiple choice, matching, ordering |
