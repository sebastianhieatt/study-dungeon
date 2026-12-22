// Combined questions for CS Concepts: each joins two or three topics.

// ---- Coroutines ----
combo(['coroutines/Generators', 'coroutines/Stackful']);
bug('This should yield 1, 2, 3, but the 2 never appears. Tap the line to change.', `function* inner() {
  yield 2;
}
function* outer() {
  yield 1;
  inner();
  yield 3;
}`, 6, 'Step 1: calling a generator only creates it. Step 2: JS coroutines are stackless, so `inner` cannot suspend `outer` for it. `yield* inner()` passes its values up.');
combo(['coroutines/async', 'coroutines/What a']);
out('`save` returns a Promise that takes a moment. What is `total` in the end?', `let total = 0;
async function add(n) {
  const old = total;
  await save();
  total = old + n;
}
await Promise.all([add(5), add(7)]);
console.log(total);`, '7', ['12', '5', '0'], 'Both calls read 0 before either one writes. One thread protects the code between suspension points, but not data carried across an `await`. The second write wins.');
combo(['coroutines/C++20', 'coroutines/Generators']);
out('`Gen` starts paused (`suspend_always`). What does this print?', `Gen g() {
  std::cout << "a";
  co_yield 1;
  std::cout << "b";
}
int main() {
  Gen x = g();
  std::cout << "c";
  x.next();
  std::cout << "d";
}`, 'cad', ['acd', 'cabd', 'acbd'], 'The body waits for the first resume, so c comes first. `next` then runs to the `co_yield` and stops, so b is never printed.');
combo(['coroutines/Coroutines on', 'coroutines/Stackful', 'coroutines/What a']);
mc('A chip has very little RAM and needs 50 small tasks. None may be interrupted half way through an update. What fits best?', 'Stackless coroutines in one loop',
  ['50 FreeRTOS tasks, each with a small stack', 'Stackful fibers, one for each of the tasks', '50 preemptive threads that share one mutex'],
  'Not being interrupted means cooperative, which rules out tasks and threads. Little RAM rules out a whole stack each, which rules out fibers.');

// ---- Ownership ----
combo(['ownership/shared_ptr', 'ownership/weak_ptr']);
out('What does this print?', `auto a = std::make_shared<int>(5);
std::weak_ptr<int> w = a;
auto b = a;
std::cout << a.use_count();
a.reset();
std::cout << b.use_count();
b.reset();
std::cout << w.expired();`, '211', ['321', '210', '311'], 'A `weak_ptr` does not raise the strong count, so it is 2, then 1. When `b` lets go the object dies, so the weak pointer has expired and prints 1.');
combo(['ownership/RAII', 'ownership/Move']);
out('`Log` prints its letter when destroyed. What does this print?', `auto a = std::make_unique<Log>('A');
{
  auto b = std::move(a);
  std::cout << "1";
}
std::cout << "2";`, '1A2', ['12A', 'A12', '1A2A'], 'The move makes `b` the owner, and `b` dies at the inner brace. `a` is null by then, so its destructor deletes nothing.');
combo(['ownership/Rust', 'ownership/shared_ptr']);
mc('You port C++ code that shares one `shared_ptr` between two threads to Rust. Which type replaces it?', '`Arc<T>`',
  ['`Rc<T>`', '`Box<T>`', '`&mut T`'], 'Several owners rules out `Box`. Two threads need an atomic count, as `shared_ptr` has, and `Rc` has a plain one. Rust refuses to send an `Rc` to another thread.');
combo(['ownership/Intrusive', 'ownership/shared_ptr']);
mc('A method makes a second `shared_ptr` from raw `this` and the object is deleted twice. Why would an intrusive pointer survive the same step?', 'The count is in the object, so both pointers share it',
  ['An intrusive pointer is never allowed to delete its object', 'It looks up the old control block using the raw address', 'The count is atomic, so two deletes cannot overlap in time'],
  'Two `shared_ptr`s made from a raw pointer get two control blocks, each counting to zero alone. With the count inside the object there is only one to find.');

// ---- Memory ----
combo(['memory/Array of', 'memory/Cache lines']);
mc('A particle has 8 floats and a cache line is 64 bytes. A loop reads only `x` for 1,600 particles. How many lines does it load in AoS, and in SoA?', '800 and 100',
  ['1,600 and 100', '800 and 800', '100 and 800'], 'AoS: 32 bytes each, so 2 particles per line, 800 lines. SoA: 16 floats per line, so 1600 / 16 = 100 lines.');
combo(['memory/Arena', 'memory/Pool']);
mc('Bullets are all the same size, but each one dies at a different time. The path-finding scratch data all dies at the end of the frame. Which allocators fit?', 'Pool for bullets, arena for scratch',
  ['Arena for bullets, pool for scratch', 'One arena for both, reset each frame', 'One pool for both, with large blocks'],
  'An arena cannot free one object, so bullets need a free list. Data with one shared lifetime needs no per-object free, so an arena is cheapest.');
combo(['memory/Small-buffer', 'memory/Cache lines']);
mc('A vector holds 10,000 strings of 5 letters. Another holds 10,000 strings of 60 letters. Why is scanning the second so much slower per string?', 'Each long string sits in its own heap block',
  ['Long strings are compared backwards, which defeats the cache', 'The vector stores long strings as a linked list of pieces', 'Small-buffer strings are kept in CPU registers for the loop'],
  'Short strings live inside the string objects, which are side by side in the vector. Long ones need a jump to the heap, which often misses the cache.');
combo(['memory/Arena', 'memory/The memory']);
out('This arena starts at `used = 0`. What is `used` after both calls?', `size_t aligned =
    (a->used + 15) & ~(size_t)15;
a->used = aligned + n;

arena_alloc(a, 20);
arena_alloc(a, 10);`, '42', ['30', '36', '48'], 'First call: 0 + 20 = 20. Second: 20 rounds up to 32, then 32 + 10 = 42. Adding 20 and 10 forgets the alignment.');

// ---- Concurrency ----
combo(['concurrency/Data races', 'concurrency/Atomics']);
bug('Many threads call this. The counter is atomic, yet updates get lost. Tap the line that loses them.', `std::atomic<int> hits{0};
void record() {
  int now = hits.load();
  now = now + 1;
  hits.store(now);
}`, 5, 'Each operation is indivisible, but the three together are not. Another thread can add between the load and the store. Use `fetch_add` or a CAS loop.');
combo(['concurrency/Single-producer', 'concurrency/Memory ordering']);
bug('A single-producer ring buffer sometimes hands out old data on ARM. Tap the line to change.', `bool push(T v) {
  size_t h = head.load(relaxed);
  if (h - tail.load(acquire) == N)
    return false;
  buf[h % N] = v;
  head.store(h + 1, relaxed);
  return true;
}`, 6, 'The store to `head` publishes the new item. With `relaxed`, the consumer may see the new index before the data. It must be `release`. The first load can stay relaxed, as only this thread writes `head`.');
combo(['concurrency/A lock-free', 'concurrency/Atomics']);
mc('A lock-free pop read head as (A, version 7). Other threads then popped A and B and pushed A back, which made it (A, version 10). The CAS compares both parts at once. What happens?', 'It fails, so the thread reads the head again',
  ['It succeeds, as the address A is the same', 'It succeeds, but only with `relaxed` ordering', 'It waits until the version is 7 again'],
  'A plain CAS sees only A and goes through with an old `next`: the ABA problem. The version never goes back, so the pair differs. A failed CAS loads the current value for another try.');
combo(['concurrency/Deadlock', 'concurrency/Data races', 'concurrency/Atomics']);
match('Match each symptom to its likely cause.', [['Two threads stop for ever, each holding one lock', 'Locks taken in different orders'], ['A total is sometimes too low', 'Plain `counter++` from two threads'], ['An urgent task waits while a medium one runs', 'A low-priority task holds the lock'], ['A lock-free pop returns a freed node', 'An address was reused before the CAS']],
  'They are deadlock, a data race, priority inversion and ABA. Each needs a different fix.');

// ---- Structures ----
combo(['structures/Fenwick', 'structures/Bitboards']);
out('This is the Fenwick tree query loop. What does it print?', `int i = 13;
while (i > 0) {
  printf("%d ", i);
  i &= i - 1;
}`, '13 12 8', ['13 14 16', '13 12 11', '13 8 4'], '13 is 1101. `i & (i - 1)` clears the lowest set bit, the same as `i -= i & -i`: 1101, 1100, 1000. Going up to 14 and 16 is the update loop.');
combo(['structures/Persistent', 'structures/Ropes']);
mc('An editor keeps a 1 MB text in a rope and wants undo for every keystroke. What does path copying cost per keystroke?', 'About log n new nodes',
  ['A full copy of the text', 'One new node, always', 'Nothing until you undo'], 'A keystroke touches the nodes from the root to one leaf. Path copying copies those and shares the rest, so every old version stays readable.');
combo(['structures/Bloom', 'structures/Skip']);
mc('A database checks a Bloom filter with 1% false positives before searching a skip list on disk. Of 10,000 lookups for keys that are not there, about how many reach the disk?', 'About 100',
  ['None of them', 'About 9,900', 'All 10,000'], 'The filter never misses a real key, but 1% of absent keys get a "probably yes". 1% of 10,000 is 100 wasted searches, each taking about log n steps.');
combo(['structures/Union-find', 'structures/Persistent']);
mc('You want an undo button for `unite` in a union-find. Which trick must you drop, and what bound do you keep?', 'Path compression, with O(log n) finds',
  ['Union by size, with O(α(n)) finds', 'Both tricks, with O(1) finds', 'Path compression, with O(α(n)) finds'],
  'Compression rewires many nodes in a `find`, so undoing is costly. Union by size changes two values and alone keeps the trees at log n height.');

// ---- Compile time ----
combo(['compiletime/Templates', 'compiletime/constexpr']);
out('What does this print?', `template <int N>
constexpr int f() {
  if constexpr (N == 0) return 1;
  else return N * f<N - 1>();
}
static_assert(f<3>() == 6);
std::cout << f<4>() / f<2>();`, '12', ['6', '2', 'It does not compile'], '`if constexpr` is the base case, so the recursion stops at 0. f<4> is 24 and f<2> is 2, which gives 12.');
combo(['compiletime/Type erasure', 'compiletime/CRTP']);
mc('You need one `std::vector` that holds circles and squares, and the two classes share no base. Which technique works, and what does it cost?', 'Type erasure, with a virtual call per use',
  ['CRTP, with no virtual calls at all', 'A concept, checked only at compile time', 'CRTP, with one shared `Base` for both'],
  'In CRTP, `Base<Circle>` and `Base<Square>` are different types, so they cannot share a vector. Type erasure hides the type behind one wrapper and pays with a virtual call.');
combo(['compiletime/Concepts', 'compiletime/Expression']);
mc('`lerp` needs `a * s` to return exactly `T`. It rejects vectors from an expression-template library. Why?', '`a * s` returns a lazy expression type, not `T`',
  ['Expression templates cannot be used with `float` scalars', 'A concept can only check classes that you wrote yourself', 'The library works out `a * s` too late for the linker'],
  'Expression templates return a small "product" object that is evaluated on assignment. `same_as<T>` sees that other type and fails.');
combo(['compiletime/constexpr', 'compiletime/Concepts', 'compiletime/CRTP']);
match('Match each need to the C++ feature.', [['A lookup table built by the compiler', '`constexpr`'], ['A function that must never run at runtime', '`consteval`'], ['A clear error when `T` has no `+`', 'A concept'], ['A base class that calls derived code without a vtable', 'CRTP'], ['Unrelated types in one vector', 'Type erasure']],
  '`constexpr` may run at compile time, while `consteval` has to. The other three are about types: checking them, knowing them early, or hiding them.');

// ---- Functional ----
combo(['functional/Closures', 'functional/Memoization']);
out('What does this log?', `function memo(f) {
  const seen = {};
  return (x) => seen[x] ??= f(x);
}
let runs = 0;
const sq = memo((x) => {
  runs++;
  return x * x;
});
sq(3); sq(3); sq(4);
const again = memo(sq);
again(3);
console.log(runs);`, '2', ['3', '4', '1'], '`seen` lives in the closure, so the second `sq(3)` is free. `again` has its own empty cache, but it calls `sq`, whose cache already has 3.');
combo(['functional/Tail', 'functional/Continuations']);
mc('`fact(n, k) = n < 2 ? k(1) : fact(n - 1, r => k(n * r))`. Is the call to `fact` a tail call, and what grows instead of the stack?', 'Yes, and the chain of closures grows',
  ['No, because `n * r` still has to happen', 'Yes, and nothing grows at all', 'No, so the stack grows as usual'],
  'The call is the last thing `fact` does. The multiply is moved into the continuation, so the waiting work is kept in closures on the heap.');
combo(['functional/Lazy', 'functional/Closures']);
out('What does this print?', `int k = 2;
auto v = std::views::iota(1)
  | std::views::transform(
      [&k](int x) { return x * k; })
  | std::views::take(3);
k = 10;
for (int x : v) std::cout << x << ' ';`, '10 20 30', ['2 4 6', '10 10 10', '2 20 30'], 'Nothing is computed until the loop runs. The lambda holds a reference, so by then it reads k = 10. With `[k]` it would print 2 4 6.');
combo(['functional/Algebraic', 'functional/Memoization']);
mc('A memo table maps a key to an `int`, with 0 meaning "not computed yet". Some real results are 0. What goes wrong, and which type fixes it?', 'Zeros are computed again; use an optional',
  ['Zeros are returned too early; use a struct', 'The table grows for ever; use a pair', 'Nothing goes wrong, as 0 is a valid result'],
  'The special value hides a real answer, so the work is repeated every time. A sum type, "nothing or a value", keeps the two cases apart.');

// ---- Under the hood ----
combo(['underhood/Fixed-point', 'underhood/Floating']);
out('What does this print?', `int32_t tenth = (int32_t)(0.1 * 65536);
int32_t sum = 0;
for (int i = 0; i < 10; i++) sum += tenth;
printf("%d %d\\n", sum, sum == 65536);`, '65530 0', ['65536 1', '65536 0', '65530 1'], '0.1 × 65536 = 6553.6, and the cast cuts it to 6553. Ten of those make 65530, not 65536. Fixed-point adds exactly, but 0.1 has no exact binary form there either.');
combo(['underhood/Garbage', 'underhood/Virtual']);
order('Reference counting drops the last pointer to a `Derived` held as a `Base*`. Put the steps in order.', ['The count reaches zero', 'The object’s vptr is loaded', 'The destructor is found in the vtable', '`~Derived()` runs', '`~Base()` runs', 'The memory is freed'],
  'The count decides when. The vtable decides which destructor, and only if it is virtual. Derived parts are destroyed before base parts.');
combo(['underhood/JIT', 'underhood/Floating']);
mc('A JIT compiled `a + b` for small integers. Then `0.5` is passed in, and later `0.1 + 0.2 === 0.3` is tested. What happens?', 'The guard fails and it deoptimizes; the test is false',
  ['The fast path truncates 0.5 to 0; the test is true', 'The guard fails and it throws; the test is false', 'It deoptimizes, and the slow path makes the test true'],
  'A wrong guess costs speed, never correctness: the engine falls back to general code. The result is still a double, and 0.1 has no exact binary form.');
combo(['underhood/Floating', 'underhood/Fixed-point']);
mc('A `float` clock adds 1.0 each tick, and a Q16.16 clock does too. What stops each one first?', 'The float sticks at 2^24; Q16.16 overflows at 2^15',
  ['The float overflows at 2^24; Q16.16 sticks at 2^15', 'Both stick at 2^24, as both have 24 useful bits', 'The float never stops; Q16.16 overflows at 2^31'],
  'Above 2^24 a float cannot hold every integer, so x + 1 == x. A signed Q16.16 has 16 integer bits, one of them the sign, so its largest value is just under 32,768.');

// ---- Across floors ----
combo(['coroutines/C++20', 'ownership/shared_ptr', 'functional/Closures']);
mc('A coroutine takes `const std::string& s` and is called with `"hi"s`. A lambda captures `[&s]` and is stored for later. What do the two bugs share?', 'A reference outlives the object it points to',
  ['A copy is made each time the function resumes', 'Two owners both try to delete the string', 'The string is changed by two threads at once'],
  'The coroutine frame and the closure both keep only a reference. The string dies first. Taking it by value makes the frame or closure the owner.');
combo(['memory/Cache lines', 'concurrency/Atomics', 'concurrency/Single-producer']);
mc('A ring buffer is correct, but slow when both cores are busy. `head` and `tail` are declared side by side. What is the fix?', 'Put `head` and `tail` on separate cache lines',
  ['Change both of the indexes to `memory_order_relaxed`', 'Guard both of the indexes with one shared mutex', 'Make the buffer small enough to fit in one line'],
  'Each core writes only its own index, but the writes keep taking the shared line away from the other core. That is false sharing. `alignas(64)` fixes it, and relaxed ordering would break it.');
combo(['ownership/RAII', 'underhood/Garbage']);
mc('A function opens a file object and then throws an exception. In which case is the file closed right then, with no extra code from you?', 'C++, as the destructor runs when the scope ends',
  ['Java, as the collector runs when an exception is thrown', 'JavaScript, as the object can no longer be reached', 'Go, as tracing starts again from the current stack'],
  'A tracing collector frees what cannot be reached, but at a time of its own choosing. RAII ties the release to the scope, on every way out, and that includes exceptions.');
combo(['compiletime/CRTP', 'underhood/Virtual', 'memory/The memory']);
mc('A loop calls a tiny `area()` on 10 million shapes through a base pointer. Rewriting it with CRTP, one array per shape, makes it far faster. What is the main gain?', 'The call is inlined and the data is in order',
  ['The vtable is moved from the disk into the cache', 'The shapes no longer need to store their sizes', 'The compiler runs the whole loop at compile time'],
  'A virtual call blocks inlining and pointers scatter the data. Known types allow inlining, and plain arrays let the cache and SIMD help.');
combo(['functional/Lazy', 'coroutines/Generators', 'structures/Skip']);
out('What does this log?', `function* evens() {
  for (let i = 0; ; i += 2) {
    log.push(i);
    yield i;
  }
}
const log = [];
for (const x of evens())
  if (x * x > 20) break;
console.log(log.join(' '));`, '0 2 4 6', ['0 2 4', '0 2 4 6 8', 'It never ends'], 'The generator makes one value per request, so the endless loop is safe. 4 × 4 = 16 is too small and 6 × 6 = 36 stops the loop, after 6 was logged.');
combo(['structures/Persistent', 'concurrency/Data races', 'ownership/shared_ptr']);
mc('Threads read a tree while one thread updates it. The writer copies the path, then swaps in the new root atomically. Why do readers need no lock?', 'Nobody changes a node that a reader can see',
  ['Readers always see the newest version at once', 'Every reader gets a full copy of the whole tree', 'The atomic swap pauses the readers for a moment'],
  'A data race needs a write to shared memory. Old nodes are never written again, so a reader finishes on its old version. `shared_ptr` can free that version after the last reader.');

// ---- Third batch: 10 per floor ----
combo(['coroutines/Generators', 'coroutines/C++20']);
mc('In the notes’ C++ generator, `initial_suspend` is changed to `suspend_never`. `next()` still resumes first and then reads the value. What does looping over `counter(3)` print?', '1 2',
  ['0 1 2', '0 1', 'Nothing'],
  'The body now runs straight away and stops at `co_yield 0`. The first `next()` resumes past it, so 0 is never read.');
combo(['coroutines/async', 'coroutines/What a coroutine']);
out('What does this log?', `let total = 0;
async function add() {
  const t = total;
  await null;
  total = t + 1;
}
Promise.all([add(), add()])
  .then(() => console.log(total));`, '1', ['2', '0', 'It changes from run to run'],
  'Both calls read 0 before either resumes. There is one thread and no preemption, yet the update is lost: the read and the write sit on either side of an `await`.');
combo(['coroutines/Stackful', 'coroutines/Coroutines on']);
mc('An ESP32 program has 200 sensor jobs. Each must wait without blocking the others, and RAM is tight. Which fits best?', 'Stackless coroutines in one loop',
  ['200 FreeRTOS tasks, each with a stack', '200 stackful fibers with 4 KB stacks', 'One thread that waits on each sensor in turn'],
  'A stackless frame holds only the locals that cross a yield. 200 stacks of a few KB each could take most of the RAM, and waiting in turn blocks everything.');
combo(['coroutines/C++20', 'coroutines/What a coroutine']);
mc('A C++20 coroutine stays suspended, and its owner goes away without calling `destroy()`. What happens to its frame?', 'It leaks',
  ['The thread’s stack frees it', 'It resumes once to clean up', 'It is freed at the next `co_yield`'],
  'The frame keeps the locals alive between resumes, so it usually lives on the heap. Only `destroy()` frees it, which is why generator classes call it in their destructor.');
combo(['coroutines/Generators', 'coroutines/async']);
out('In what order are these logged?', `const log = [];
function* g() {
  log.push('g1');
  yield;
  log.push('g2');
}
async function a() {
  log.push('a1');
  await null;
  log.push('a2');
}
const it = g();
a();
it.next();
log.push('main');
it.next();
setTimeout(() => console.log(log.join(' ')));`, 'a1 g1 main g2 a2', ['a1 a2 g1 main g2', 'g1 a1 main g2 a2', 'a1 g1 g2 main a2'],
  'A generator runs only when `next()` is called, right then. The async function resumes from a microtask, after all of the plain code.');
combo(['coroutines/Stackful', 'coroutines/async', 'coroutines/Coroutines on']);
match('Match each one to how it can pause deep inside nested calls.', [['Go goroutine', 'The runtime saves the whole stack'], ['JavaScript `async`', 'Each caller must `await` in turn'], ['PHP 8.1 Fiber', 'Stackful, so it pauses at any depth'], ['C protothread', 'Only at the top, with `static` state']],
  'Stackful coroutines have their own stack, so they can pause anywhere. Stackless ones pass the pause up one frame at a time, and protothreads cannot keep locals at all.');

combo(['ownership/unique_ptr', 'ownership/Move']);
out('What does this print?', `std::vector<std::unique_ptr<int>> v;
v.push_back(std::make_unique<int>(1));
auto p = std::make_unique<int>(2);
v.push_back(std::move(p));
std::cout << v.size() << (p ? 'y' : 'n');`, '2n', ['2y', '1n', 'It does not compile'],
  'A temporary moves in by itself. A named `unique_ptr` must be moved on purpose, which leaves `p` empty.');
combo(['ownership/shared_ptr', 'ownership/weak_ptr', 'ownership/RAII']);
out('What does this print?', `struct Bye {
  ~Bye() { std::cout << "bye "; }
};

std::weak_ptr<Bye> w;
{
  auto s = std::make_shared<Bye>();
  w = s;
  std::cout << w.expired() << ' ';
}
std::cout << w.expired();`, '0 bye 1', ['0 1 bye', '1 bye 1', '0 bye 0'],
  'The block ends, so `s` dies, the strong count hits 0 and the destructor runs. `w` does not keep the object, so it is now expired.');
combo(['ownership/Rust', 'ownership/unique_ptr', 'ownership/Move']);
mc('Rust: `let b = a;` with `a: Box<i32>`, then `a` is used. C++: `auto b = std::move(a);` with a `unique_ptr`, then `*a`. What happens?', 'Rust does not compile; C++ reads a null pointer',
  ['Both compile and print the value', 'Neither of them compiles', 'Rust crashes when run; C++ does not compile'],
  'Both move ownership. Rust checks use-after-move at compile time. C++ leaves `a` null and lets you dereference it: undefined behaviour.');
combo(['ownership/Intrusive', 'ownership/shared_ptr']);
mc('How many heap allocations does each need for one object: `shared_ptr<T>(new T)`, `make_shared<T>()`, an intrusive pointer?', '2, 1 and 1',
  ['2, 2 and 1', '1, 1 and 1', '2, 1 and 2'],
  '`new T` and then a separate control block make two. `make_shared` puts both in one block. An intrusive count lives in the object itself.');
combo(['ownership/RAII', 'ownership/Move', 'ownership/unique_ptr']);
bug('This crashes after the job is handed over. Tap the faulty line.', `void keep(std::unique_ptr<Job> j);

void run(std::unique_ptr<Job> j) {
  log(j->name);
  keep(std::move(j));
  log(j->name);
}`, 6, 'Moving into `keep` leaves `j` empty, and `keep` now owns the job and may already have deleted it. Log before the move.');
combo(['ownership/weak_ptr', 'ownership/Rust']);
mc('A Rust tree uses `Rc` for children and `Weak` for parents. Which C++ design is the same?', '`shared_ptr` down, `weak_ptr` up',
  ['`weak_ptr` down, `shared_ptr` up', '`unique_ptr` both ways', '`shared_ptr` both ways'],
  'Owning links go down the tree, and the back links do not own, so no cycle keeps the nodes alive. `Rc` is a `shared_ptr` without atomic counts.');

combo(['memory/Pool', 'memory/Cache lines']);
mc('Particles come from a pool and are freed in random order. Over time, a loop over the live ones gets slower. Why?', 'The free list hands out scattered blocks',
  ['The pool splits into blocks of different sizes', 'Freed blocks are slower to read than new ones', 'The free list grows longer than the pool'],
  'Freed blocks go back in whatever order they were freed. New particles land far apart, so each cache line holds fewer useful ones.');
combo(['memory/Small-buffer', 'memory/The memory hierarchy']);
mc('A `std::vector<std::string>` holds a million 10-character names. How many heap allocations do the names themselves need?', 'None, as each fits inside its string',
  ['One for each name', 'One for all of them together', 'Two for each name: text and length'],
  'Short strings sit inside the string objects, which sit in the vector’s one buffer. A loop over the names reads memory in order, with no pointer jumps.');
combo(['memory/Arena', 'memory/Small-buffer']);
mc('A parser builds a tree for one file and frees it all at the end. Each node holds a short name. Which pair makes the fewest heap calls?', 'An arena for nodes, names stored inline',
  ['A pool for nodes, `new` for each name', '`new` for each node, an arena for names', '`shared_ptr` for nodes, plus long strings'],
  'The arena gives every node with a pointer bump and frees them all at once. Short names inside each node need no allocation at all.');
combo(['memory/Cache lines', 'memory/Array of structs']);
mc('Particles have 4 floats (16 bytes). A loop reads only `x` of 1,024 particles, with 64-byte lines. How many lines does it touch in AoS, and in SoA?', '256 in AoS, 64 in SoA',
  ['64 in both', '256 in both', '1,024 in AoS, 16 in SoA'],
  'AoS spans 16 KB, so 256 lines. In SoA the `x` array is 4 KB, so 64 lines, all of them fully used.');
combo(['memory/The memory hierarchy', 'memory/Pool']);
mc('A linked list of 1,000 nodes is rebuilt from a pool in order, so node i sits at `pool[i]`. Why does walking it get faster?', 'Neighbouring nodes now share cache lines',
  ['The pool makes each pointer smaller', 'The list now has fewer nodes', 'Pool memory skips the cache'],
  'The walk is still O(n), but most steps now hit a line already loaded, instead of a RAM miss.');
combo(['memory/Arena', 'memory/Cache lines']);
mc('Eight threads each own an arena. Their `used` counters are kept in one `size_t used[8]` array. Why can that be slow?', 'All eight counters share one cache line',
  ['Arenas cannot be used by threads', 'The counters overflow after 64 calls', 'Each counter needs a page of its own'],
  '8 × 8 bytes is exactly one line. Every bump writes to it, so the cores keep taking it from each other: false sharing. Pad each counter to 64 bytes.');

combo(['concurrency/Single-producer', 'concurrency/Data races']);
mc('A second producer is added to the ring buffer, and both use the same `push`. What can go wrong?', 'Both read the same head and fill one slot',
  ['The consumer starts reading backwards', 'Head can never pass tail again', 'Nothing, as `head` is atomic'],
  'Each producer loads `head`, writes the slot, then stores `head + 1`. Two of them can do this at once and overwrite each other.');
combo(['concurrency/Atomics', 'concurrency/Memory ordering']);
mc('A thread writes `data = 42`, then `ready.store(true, relaxed)`. Another spins on `ready.load(acquire)` and then reads `data`. Is it safe?', 'No: the store must be `release`',
  ['Yes: one acquire is enough', 'Yes: atomics order everything', 'No: `data` must be atomic too'],
  'An acquire load only pairs with a release store. With a relaxed store, the write to `data` may become visible after `ready`.');
combo(['concurrency/Deadlock', 'concurrency/Data races']);
mc('To get rid of a deadlock, someone removes the lock around a shared map. What do they get?', 'A data race, which is undefined behaviour',
  ['A map that is now lock-free', 'Slightly stale reads, but nothing worse', 'The same deadlock in another thread'],
  'Two threads writing the map with no synchronisation is a race. The fix for deadlock is one lock order, or `scoped_lock`.');
combo(['concurrency/A lock-free', 'concurrency/Memory ordering']);
mc('A lock-free push sets `n->next`, then a CAS makes `n` the head. Which order must the successful CAS have, at least?', '`release`, so poppers see `next`',
  ['`relaxed`, as a CAS is atomic anyway', '`acquire`, so the pusher sees old nodes', 'None, as a stack needs no ordering'],
  'Publishing a node is like setting a ready flag. A pop that loads the head with acquire then sees the `next` written before it.');
combo(['concurrency/Single-producer', 'concurrency/Memory ordering', 'concurrency/Atomics']);
order('Put the producer’s steps for one correct push in order.', ['Load `head` (relaxed)', 'Load `tail` (acquire) and check for room', 'Write the item into `buf[h % N]`', 'Store `head + 1` (release)'],
  'Only the producer writes `head`, so its own read can be relaxed. Acquire on `tail` sees the slot the consumer freed, and release publishes the item.');
combo(['concurrency/Deadlock', 'concurrency/Atomics']);
mc('On one core, a high-priority task spins in a CAS loop for a flag that a low-priority task will clear. What happens?', 'It can spin forever, as the other never runs',
  ['The CAS gives the other task a boost', 'The scheduler shares the time evenly', 'The CAS succeeds after a while anyway'],
  'Spinning gives no priority inheritance. The low-priority task never gets the core to clear the flag. A mutex would lend it the priority.');

combo(['structures/Bitboards', 'structures/Bloom']);
out('A tiny Bloom filter set bits 3, 17 and 40. A query hashes to bits 17 and 5. What does this print?', `uint64_t bits = 0;
int h[] = {3, 17, 40};
for (int x : h) bits |= 1ULL << x;
bool in = (bits >> 17 & 1) && (bits >> 5 & 1);
std::cout << in << __builtin_popcountll(bits);`, '03', ['13', '02', '12'],
  'Bit 5 is 0, so the item is definitely not there. Three bits are set.');
combo(['structures/Fenwick', 'structures/Bitboards']);
out('What does this print?', `int i = 13, steps = 0;
while (i > 0) { i -= i & -i; steps++; }
std::cout << steps << ' ';
std::cout << __builtin_popcount(13);`, '3 3', ['4 3', '3 4', '2 3'],
  'Each step clears the lowest set bit: 13, 12, 8, 0. So a Fenwick sum takes one step for each 1 bit in the index.');
combo(['structures/Skip', 'structures/Bloom']);
mc('A database checks a Bloom filter before searching a skip list. The filter says "maybe" for a key that is not there. What does that cost?', 'One wasted O(log n) search',
  ['A wrong answer for the user', 'The key gets added by mistake', 'Nothing, as the filter is never wrong'],
  'A false positive only means the search runs and finds nothing. A "no" from the filter would skip the search entirely.');
combo(['structures/Persistent', 'structures/Ropes']);
mc('A rope is made persistent with path copying. An insert into a balanced rope of a million chunks makes about how many new nodes?', 'About 20',
  ['About a million', 'About 1,000', 'Just 1'],
  'Only the path from the root to the change is copied, and log₂ of a million is about 20. Every old version stays readable.');
combo(['structures/Union-find', 'structures/Bitboards']);
out('This builds a bitmask of every node in node 1’s group. What does it print?', `int p[8];
for (int i = 0; i < 8; i++) p[i] = i;
p[3] = 1; p[5] = 1; p[6] = 5;
unsigned group = 0;
for (int i = 0; i < 8; i++) {
  int r = i;
  while (p[r] != r) r = p[r];
  if (r == 1) group |= 1u << i;
}
std::cout << group;`, '106', ['104', '4', '42'],
  'Nodes 1, 3, 5 and 6 reach root 1 (6 goes through 5). Bits 1, 3, 5 and 6 are 2 + 8 + 32 + 64 = 106.');
combo(['structures/Ropes', 'structures/Skip']);
mc('A skip list and a rope can both find the item at position i quickly if each link or node stores one extra number. What is it?', 'How many items it covers',
  ['The hash of the item', 'The height of the whole tree', 'The time it was added'],
  'A rope stores the left side’s length, and an indexable skip list stores each link’s width. Add them up on the way down.');

combo(['compiletime/CRTP', 'compiletime/Type erasure']);
mc('You want an inner loop with no virtual calls, and also a list of different solvers chosen while the program runs. Which pair works?', 'CRTP inside, type erasure for the list',
  ['CRTP for both parts', 'Type erasure for both parts', 'Concepts for the list, virtual calls inside'],
  'CRTP inlines the hot calls within each solver. Type erasure pays one indirect call per step to pick the solver, which is cheap at that level.');
combo(['compiletime/Concepts', 'compiletime/constexpr']);
out('What does this print?', `#include <concepts>
template <std::integral T>
constexpr T twice(T x) { return x * 2; }

static_assert(twice(21) == 42);
std::cout << twice(5) << ' ' << twice(true);`, '10 1', ['10 2', '10 0', 'It does not compile'],
  '`bool` counts as integral, so it passes the concept. `true * 2` is the `int` 2, but returning it as a `bool` turns it back into true, shown as 1.');
combo(['compiletime/Expression templates', 'compiletime/Type erasure']);
mc('A library stores expression objects inside a `std::function<float(int)>` to use later. What is lost?', 'Inlining: each element costs an indirect call',
  ['Nothing, as it is just as fast', 'The sum is now computed at once', 'The vectors are copied into it'],
  'Expression templates are fast because the compiler sees the whole expression. Type erasure hides it behind a call it cannot see through.');
combo(['compiletime/Templates', 'compiletime/constexpr']);
out('What does this print?', `template <int N>
constexpr int fib() {
  if constexpr (N < 2) return N;
  else return fib<N - 1>() + fib<N - 2>();
}

int a[fib<6>()];
std::cout << sizeof(a) / sizeof(int);`, '8', ['6', '13', '5'],
  'fib<6> is 8, worked out at compile time, so it can size an array. `if constexpr` stops the recursion at 0 and 1.');
combo(['compiletime/CRTP', 'compiletime/Concepts']);
mc('A CRTP base calls `static_cast<D*>(this)->advect(dt)`, but `D` has no `advect`. When is that reported?', 'When `step` is used with that `D`',
  ['When the program reaches the call', 'Never, as the base version runs', 'When the base template is first read'],
  'Template members are only checked when they are used. A concept on `D` would report it sooner and more clearly.');
combo(['compiletime/Expression templates', 'compiletime/Concepts']);
mc('An expression-template library limits its `operator+` with a concept `VecExpr`. What does that prevent?', 'Its `+` taking types like `int`',
  ['Temporary vectors in `a + b + c`', 'Storing expressions with `auto`', 'Fusing loops when assigning'],
  'A template `operator+` with no limits would match any two types, and steal sums it was never meant for.');

combo(['functional/Closures', 'functional/Memoization']);
out('What does this log?', `function memo(f) {
  const seen = {};
  return n => seen[n] || (seen[n] = f(n));
}
let runs = 0;
const z = memo(n => { runs++; return n * 0; });
z(3); z(3); z(3);
console.log(runs);`, '3', ['1', '0', '2'],
  'The cache inside the closure does hold 0, but `||` treats 0 as missing, so `f` runs every time. Test with `n in seen`, or use `??=`.');
combo(['functional/Tail calls', 'functional/Continuations']);
mc('In continuation-passing style, nothing happens after each call. What must the language do so deep CPS code does not overflow the stack?', 'Optimise tail calls',
  ['Evaluate lazily', 'Collect closures early', 'Check patterns'],
  'Every call in CPS is a tail call. Without tail-call optimisation, each one still adds a frame.');
combo(['functional/Lazy', 'functional/Memoization']);
mc('In Haskell, `fibs = 0 : 1 : zipWith (+) fibs (tail fibs)`. Why is `fibs !! 30` fast?', 'Each element is worked out once and kept',
  ['It is turned into a closed formula', 'The elements are computed in parallel', 'Haskell caches every function call'],
  'A lazy list keeps each value after it is first needed, which works like memoization. Plain recursive Fibonacci would redo the work.');
combo(['functional/Algebraic', 'functional/Closures']);
mc('An event is `Click{x, y}` or `Key{code}`. A table maps each kind to a handler closure. What does pattern matching add over the table?', 'A check that every kind is handled',
  ['Closures cannot use event fields', 'It makes events smaller in memory', 'It runs the handlers in parallel'],
  'An exhaustive `match` fails to compile when a new event kind has no case. A table just misses it while the program runs.');
combo(['functional/Continuations', 'functional/Lazy']);
out('What does this log?', `function* nums() {
  let i = 0;
  while (true) yield i++;
}
const it = nums();
const nx = () => it.next().value;
const take = (n, k) => n === 0 ? k([])
  : take(n - 1, r => k([...r, nx()]));
take(3, r => console.log(r.join(' ')));`, '0 1 2', ['2 1 0', '0 0 0', '1 2 3'],
  'The innermost continuation runs first and takes 0, then each outer one adds the next value. The generator only makes three values.');
combo(['functional/Tail calls', 'functional/Algebraic']);
mc('A list is the sum type `Nil | Cons(head, tail)`. Which sum function runs in constant stack in Scheme?', 'One passing a total and returning the call',
  ['One that returns `head + sum(tail)`', 'Any of them, as it is a sum type', 'None, as lists need a frame per node'],
  'Matching on `Cons` and returning `sum(tail, total + head)` makes the call the last step. `head + sum(tail)` still has to add afterwards.');

combo(['underhood/Floating', 'underhood/JIT']);
mc('A JavaScript loop adds small integers. Then one value is 0.5. What does V8 do?', 'Leaves its fast integer path for doubles',
  ['Rounds 0.5 down to 0', 'Throws a type error', 'Keeps using integer maths'],
  'The JIT guessed "always small integers". The guard fails, the code deoptimizes, and later it may compile again for doubles.');
combo(['underhood/Undefined', 'underhood/Fixed']);
mc('A Q16.16 multiply does `(a * b) >> 16` with `int32_t`. Besides a wrong answer, what may the compiler do?', 'Anything, as signed overflow is undefined',
  ['Nothing worse than wrapping round', 'Widen it to 64 bits for you', 'Refuse to compile it'],
  'Large inputs overflow 32 bits, and signed overflow is undefined. The fix is the `int64_t` cast before the multiply.');
combo(['underhood/Virtual', 'underhood/JIT']);
mc('A C++ virtual call and a V8 read on a known shape both skip a search by name. What do they use instead?', 'A fixed offset found through a hidden pointer',
  ['A hash table lookup by name', 'A scan through all the methods', 'A call into the garbage collector'],
  'The vptr leads to a vtable slot. The hidden class gives a fixed field offset, and the inline cache remembers it.');
combo(['underhood/Floating', 'underhood/Undefined']);
mc('Which of these is undefined behaviour in C?', '`INT_MAX + 1` as an `int`',
  ['`FLT_MAX * 2` as a `float`', '`1.0f / 0.0f`', '`UINT_MAX + 1` as an `unsigned`'],
  'Float overflow and division by zero give infinity under IEEE 754, and unsigned values wrap. Only signed overflow is undefined.');
combo(['underhood/JIT', 'underhood/Undefined']);
mc('A C compiler deletes a null check after a dereference. A JIT drops a type check after seeing only integers. What differs if the guess is wrong?', 'The JIT deoptimizes; C has no safety net',
  ['Both crash straight away', 'Both fix it on the next run', 'The C program recompiles itself'],
  'A JIT keeps a cheap guard and falls back when it fails. The C compiler assumed undefined behaviour never happens, so nothing checks.');
combo(['underhood/Virtual', 'underhood/Garbage']);
mc('A class with a virtual destructor is held by `shared_ptr<Base>`. The last owner goes away. What runs?', 'The derived destructor, then the base one',
  ['Only the base destructor', 'A garbage collection pass', 'Nothing until the program ends'],
  'Reference counting frees it the moment the count hits 0. The virtual destructor sends the call to the derived class first.');
