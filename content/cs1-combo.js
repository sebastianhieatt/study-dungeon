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
