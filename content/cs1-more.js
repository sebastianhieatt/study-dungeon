// More questions for the topics in cs1.js.
at('coroutines', 'What a coroutine is');
mc('What is kept between a coroutine’s suspend and its next resume?', 'Its position and its local variables',
  ['Only its return value', 'Only the variables marked `static`', 'Nothing: it starts again from the top'],
  'The frame outlives the pause, so the body carries on as if nothing had happened.');
tf('An ordinary function is a coroutine that never suspends.', true, 'Subroutines are the special case: one entry, one run, one return.');
mc('Coroutine A never yields. What happens to coroutine B on the same thread?', 'It never gets a turn',
  ['The scheduler interrupts A after a time slice', 'It moves to another CPU core', 'It runs at half speed'], 'Cooperative tasks must give up control on their own. Nothing forces A to stop.');
mc('A task reads `total`, awaits a reply, then writes `total + 1`. Why can this lose an update?', 'Another task may change `total` during the await',
  ['`await` makes a copy of every variable', 'The addition can be interrupted half way', 'Coroutines cannot share variables'], 'Code between suspension points is safe. Data read before one may be stale after it.');

at('coroutines', 'Generators');
out('What does this log?', `function* g() {
  yield 1;
  yield 2;
  return 3;
}
console.log([...g()].join(' '));`, '1 2', ['1 2 3', '3', '1'], 'Spreading collects only the yielded values. The returned value is not part of the sequence.');
out('What does this print?', `def g():
    print('a', end=' ')
    yield 1
    print('b', end=' ')

it = g()
print('c', end=' ')
next(it)
print('d')`, 'c a d', ['a c d', 'a b c d', 'c a b d'], 'Calling `g()` runs nothing. `next` runs the body to the first `yield`, so b is never reached.');
tf('A generator can only be looped over once.', true, 'Once it finishes it stays finished. Call the function again to get a fresh one.');

at('coroutines', 'Stackful vs stackless');
mc('A C++20 coroutine calls a normal helper function. Can the helper suspend the coroutine?', 'No, only the coroutine’s own body can',
  ['Yes, from any depth of calls', 'Yes, if the helper is `inline`', 'No, coroutines cannot call helpers'], 'A stackless coroutine saves only its own frame. The helper would have to be a coroutine that is awaited.');
mc('Why can a program hold millions of stackless coroutines?', 'Each frame holds just the locals it needs',
  ['They all share one big stack per core', 'The kernel compresses them when idle', 'Idle ones are written out to disk'], 'A stackful coroutine needs a whole stack, which starts at a few KB in Go.');
tf('Lua coroutines can yield from inside a nested function call.', true, 'They are stackful: each has its own call stack, and the whole stack is paused.');

at('coroutines', 'C++20 coroutines');
mc('Which keyword does not turn a function into a C++20 coroutine?', '`co_routine`', ['`co_await`', '`co_yield`', '`co_return`'],
  'Using any one of the other three in the body is enough. There is no `co_routine` keyword.');
mc('Where does a C++20 coroutine’s frame usually live?', 'On the heap',
  ['On the caller’s stack', 'In a thread-local buffer', 'In the program’s read-only data'], 'The compiler may skip the allocation when it can prove how long the coroutine lives.');
match('Match each `coroutine_handle` member to its job.', [['`resume()`', 'Continue to the next suspension'], ['`done()`', 'Check whether it has finished'], ['`destroy()`', 'Free the frame']], 'The handle is a pointer to the frame, so it can dangle like any other pointer.');
tf('A generator class that destroys its handle in the destructor should not be copyable.', true, 'Two copies would destroy the same frame. Delete the copy constructor, as `unique_ptr` does.');

at('coroutines', 'async/await is coroutines');
out('In what order are the numbers logged?', `setTimeout(() => console.log(1));
Promise.resolve().then(() => console.log(2));
console.log(3);`, '3 2 1', ['1 2 3', '3 1 2', '2 3 1'], 'The script finishes first. Promise callbacks run before the next timer.');
bug('`data` turns out to be a Promise. Tap the line that is missing an `await`.', `async function load() {
  const res = await fetch('/api');
  const data = res.json();
  show(data);
}`, 3, '`res.json()` is asynchronous too: it returns a Promise.');
mc('What does an `async` function return the moment it is called?', 'A Promise',
  ['Its final value', '`undefined`, until it finishes', 'A new thread'], 'The caller gets the Promise at once, and it settles later.');
tf('Classic PHP has an event loop that runs other code during a database query.', false, 'One request runs top to bottom and waits. PHP 8.1 Fibers give libraries a way to build such a loop.');

at('coroutines', 'Coroutines on a microcontroller');
bug('This protothread always prints 0. Tap the line to change.', `void count(void) {
    CO_BEGIN;
    int n = 0;
    for (;;) {
        printf("%d", n++);
        CO_YIELD;
    }
    CO_END;
}`, 3, 'Each yield returns from the function, so a plain local is lost. Make it `static int n`.');
mc('In the protothread macros, what is used as the label to jump back to?', 'The line number, `__LINE__`',
  ['The address of the function', 'A random number', 'The current tick count'], 'The macro stores `__LINE__` and uses it as a `case` label, so two yields cannot share a line.');

at('ownership', 'RAII');
order('A function locks a mutex with `lock_guard`, then throws. Order what happens.', ['The guard locks the mutex', 'The exception is thrown', 'The stack unwinds', 'The guard’s destructor unlocks', 'A `catch` further up runs'], 'Destructors run during unwinding, before the handler does.');
mc('Why does Java need try-with-resources for files?', 'It has no destructor that runs at a known time',
  ['Files cannot be objects in Java', 'Its garbage collector never frees files', 'It has no exceptions'], 'The collector runs eventually. A C++ destructor runs exactly at the end of the scope.');
mc('Which C pattern does RAII replace?', '`goto cleanup;` at each failure', ['`switch` with fall-through', 'Header guards', '`static` local variables'], 'The compiler writes the clean-up code on each exit path for you.');

at('ownership', 'Move semantics');
out('What does this print?', `auto p = std::make_unique<int>(3);
auto q = std::move(p);
std::cout << (p == nullptr) << *q;`, '13', ['03', '10', '33'], 'The pointer moved to q, and a moved-from `unique_ptr` is null.');
mc('After `b = std::move(a)` on two strings, what may you safely do with `a`?', 'Assign to it or let it be destroyed',
  ['Read its old text', 'Nothing: touching it is undefined', 'Move from it again to get the text back'], 'It is valid, but you should not rely on what it contains.');
mc('What does the "rule of zero" advise?', 'Use members that clean up themselves, and write no destructor',
  ['Set each pointer to zero after `delete`', 'Never allocate on the heap, and keep all objects on the stack', 'Start all reference counts at zero'], 'With smart pointers and containers as members, the default copy, move and destructor are right.');
tf('`T&&` in a normal function parameter can bind to a temporary.', true, 'It is an rvalue reference. It also binds to anything you pass through `std::move`.');

at('ownership', 'unique_ptr');
mc('What is the right way to let a function look at an object owned by `std::unique_ptr<T> p`?', 'Pass `*p` or `p.get()`',
  ['Pass a copy of `p`', 'Pass `std::move(p)`', 'Pass `p.release()`'], 'Raw pointers and references are fine for access without ownership, while the owner outlives them.');
mc('What is a custom deleter for?', 'Releasing a C resource with its own function',
  ['Deleting the object twice as a check', 'Delaying `delete` until exit', 'Sharing the object between threads'], 'For example, `unique_ptr<FILE, decltype(&fclose)>` closes the file.');
bug('This crashes. Tap the line that uses an empty pointer.', `auto a = std::make_unique<Ball>();
auto b = std::move(a);
b->bounce();
a->bounce();`, 4, 'Ownership went to b, so a is null.');

at('ownership', 'shared_ptr and its control block');
out('What does this print?', `auto a = std::make_shared<int>(1);
{
  auto b = a;
  std::cout << a.use_count();
}
std::cout << a.use_count();`, '21', ['11', '22', '12'], 'b raises the count to 2, and the closing brace drops it back to 1.');
mc('Why prefer `make_shared<T>()` over `shared_ptr<T>(new T)`?', 'One allocation in place of two',
  ['It skips the reference count', 'The object lives on the stack', 'It makes the object thread-safe'], 'The object and its control block share one block of memory, which also helps the cache.');
mc('A function only reads an object and does not keep it. What should it take?', '`const T&`', ['`std::shared_ptr<T>` by value', '`std::weak_ptr<T>` by value', '`std::shared_ptr<T>&&`'], 'Copying a `shared_ptr` costs two atomic operations for nothing.');
tf('`shared_ptr` makes the object it points to safe to change from two threads.', false, 'Only the count is atomic. The object itself still needs its own protection.');

at('ownership', 'weak_ptr and cycles');
out('What does this print?', `std::weak_ptr<int> w;
{
  auto s = std::make_shared<int>(8);
  w = s;
}
std::cout << w.expired() << !w.lock();`, '11', ['00', '10', '18'], 'The only owner died at the brace. A `weak_ptr` does not keep the object alive.');
mc('In a tree, which link should be the weak one?', 'Child to parent', ['Parent to child', 'Both directions', 'Neither'], 'The parent owns its children. A strong link back would make a cycle.');
tf('A `weak_ptr` must be turned into a `shared_ptr` before you can use the object.', true, '`lock()` does that, and the result keeps the object alive while you use it.');

at('ownership', 'Intrusive pointers');
match('Match each design to where its count lives.', [['`shared_ptr`', 'In a separate control block'], ['Intrusive pointer', 'In the object'], ['`unique_ptr`', 'There is no count']], 'An intrusive count saves an allocation, but the class must be written for it.');
bug('This C reference count leaks every object. Tap the line at fault.', `void release(Obj *o) {
    o->refs = o->refs - 1;
    if (o->refs < 0)
        free(o);
}`, 3, 'The last owner takes the count to 0, so the test must be `== 0`.');
mc('What is the drawback of intrusive counting?', 'The type itself has to carry the counter',
  ['The pointer is twice as large as a plain one', 'It needs a garbage collector', 'It cannot be used in C'], 'You cannot use it on a type you do not control, such as a plain `int`.');

at('ownership', "Rust's borrow checker");
mc('Which set of borrows does Rust allow at the same time?', 'Ten `&T`', ['Two `&mut T`', 'One `&T` and one `&mut T`', 'Ten `&T` and one `&mut T`'], 'Many readers or one writer, never both.');
mc('Why can an `Rc<T>` not be sent to another thread?', 'Its count is not atomic',
  ['It lives on the stack', 'It has no destructor', 'Threads cannot own heap data in Rust'], 'Use `Arc<T>` for that. The compiler refuses the `Rc`.');
tf('The borrow checker slows down a Rust program while it runs.', false, 'All the checks happen at compile time, and there is no garbage collector.');

at('memory', 'The memory hierarchy');
mc('About how much slower is a RAM access than an L1 hit?', 'Around 100 times', ['About 2 times', 'About 10 times', 'Around 100,000 times'], 'L1 takes about 1 ns and RAM about 80–100 ns.');
mc('Two passes over n items are both O(n), but one is ten times slower. What is the likely cause?', 'It misses the cache far more often',
  ['Big-O was worked out wrongly', 'It uses more registers', 'It does fewer comparisons'], 'Big-O counts steps, not how long each memory access takes.');
tf('On the ESP32-S3, a cache miss to external PSRAM costs more than an internal SRAM access.', true, 'PSRAM sits behind a cache and is several times slower when it misses.');

at('memory', 'Cache lines and locality');
mc('With 64-byte lines, how many 4-byte floats arrive with one miss?', '16', ['4', '8', '64'], '64 / 4 = 16, if the first float starts the line.');
mc('A loop keeps reusing the same small table. Which kind of locality is that?', 'Temporal', ['Spatial', 'Sequential', 'Virtual'], 'Recently used data is still cached. Spatial locality is about neighbours.');
bug('This row-major sum is slow. Tap the line that jumps furthest through memory.', `float sum = 0;
for (int x = 0; x < N; x++)
    for (int y = 0; y < N; y++)
        sum += grid[y][x];`, 3, 'The inner loop steps `y`, so each access jumps a whole row. Swap the loops.');

at('memory', 'Array of structs vs struct of arrays');
mc('A loop reads every field of one particle, then moves to the next. Which layout suits it?', 'Array of structs',
  ['Struct of arrays', 'A linked list', 'A hash map by field name'], 'All the fields of a particle sit together. Struct of arrays wins when a loop needs just a few fields.');
mc('A struct has 8 floats and a loop reads 2 of them. How much of each cache line is used?', 'A quarter', ['Half', 'An eighth', 'All of it'], '2 of 8 fields is 25%. Struct of arrays would use 100%.');
match('Match each declaration to its layout.', [['`struct P { float x, y; } ps[N];`', 'Array of structs'], ['`float x[N], y[N];`', 'Struct of arrays'], ['`struct P *ps[N];`', 'Array of pointers']], 'The pointer version may miss the cache at each object.');

at('memory', 'Arena allocators');
out('What does this print?', `size_t used = 33;
size_t a = (used + 15) & ~(size_t)15;
printf("%d", (int)a);`, '48', ['32', '33', '64'], 'It rounds up to the next multiple of 16.');
mc('Which job suits an arena best?', 'Temporary objects for one frame',
  ['Chat messages deleted one at a time', 'A cache that evicts old entries', 'Files that stay open for hours'], 'Everything dies together, so one reset frees the lot.');
tf('Resetting an arena takes longer when it holds more objects.', false, 'It only sets `used = 0`. No object is visited.');

at('memory', 'Pool allocators and free lists');
order('Order a free in a pool allocator.', ['Cast the object’s address to a block', 'Store the old list head in the block', 'Make this block the new head'], 'That is constant time, with no search.');
mc('Why can a pool never fragment?', 'Any free block fits any request',
  ['It merges neighbouring blocks', 'It moves live objects together', 'It never frees anything'], 'All blocks are the same size, so no hole is ever too small.');
bug('This pool loses free blocks. Tap the faulty line.', `void p_free(Particle *p) {
    Block *b = (Block *)p;
    b->next = NULL;
    free_list = b;
}`, 3, 'The rest of the list is dropped. It should be `b->next = free_list;`.');

at('memory', 'Small-buffer optimization');
mc('What is the price of storing short strings inline?', 'Each string object is larger',
  ['Strings cannot grow any more', 'Reading one character takes two lookups', 'Short strings cannot be copied'], 'The buffer takes up space even when the text is on the heap.');
mc('Which other standard type often has a small inline buffer?', '`std::function`', ['`std::vector`', '`std::map`', '`std::list`'], 'A small callable fits inside it without an allocation.');

at('concurrency', 'Data races');
mc('Which pair of accesses is a data race without synchronization?', 'One thread writes `x`, another reads `x`',
  ['Two threads read `x`', 'One thread writes `x` twice', 'Two threads write to different variables'], 'It takes two threads, one location and at least one write.');
bug('At `-O2` the waiting thread may never stop. Tap the line to change.', `bool done = false;
void worker() { compute(); done = true; }
void wait() {
    while (!done) {}
}`, 1, 'A plain `bool` may be kept in a register. Make it `std::atomic<bool>`.');
mc('Two threads each run `counter++` 1000 times on a plain `int`. What is the most you could see?', '2000', ['1000', '1001', '4000'], 'Lost updates can only lower the total, though formally the behaviour is undefined.');

at('concurrency', 'Atomics and compare-and-swap');
out('What does this print?', `std::atomic<int> x{5};
int old = x.fetch_add(3);
std::cout << old << x;`, '58', ['88', '55', '85'], '`fetch_add` returns the value from before the addition.');
mc('`compare_exchange_weak` may fail even when the values match. Why is that acceptable?', 'It is used in a loop that tries again',
  ['The failure is reported as an exception', 'It then takes a lock', 'It only happens in debug builds'], 'These spurious failures make it cheaper on some processors.');
order('Order one round of a CAS loop that doubles a value.', ['Load the current value', 'Compute the doubled value', 'Swap only if nothing has changed', 'On failure, retry with the fresh value'], 'The work is redone until no other thread got in between.');

at('concurrency', 'Memory ordering');
mc('What does an acquire load that reads a release store guarantee?', 'Writes made before the store are visible',
  ['No other thread can read the flag', 'The load is faster than a plain one', 'All threads stop until it completes'], 'That pairing is how one thread publishes data to another.');
mc('Broken memory ordering passes every test on an x86 laptop. Why may it fail on an ESP32?', 'Its cores may reorder more freely',
  ['Its integers are smaller', 'It has no atomic instructions', 'Its compiler ignores `memory_order`'], 'x86 is strict, so it hides many mistakes. ARM and Xtensa are weaker.');
tf('A `relaxed` increment can lose updates.', false, 'It is still atomic. It only gives no promise about the order of other memory operations.');

at('concurrency', 'A lock-free stack and the ABA problem');
mc('What does "lock-free" guarantee?', 'Some thread always makes progress',
  ['Every thread finishes in fixed time', 'No thread ever retries', 'It runs faster than a mutex'], 'One paused thread cannot block the others, which a held lock can.');
bug('This lock-free push can lose nodes. Tap the line that should be a compare-and-swap.', `void push(Node* n) {
    n->next = head.load();
    head.store(n);
}`, 3, 'Another thread may push between the load and the store. Loop on `compare_exchange_weak(n->next, n)`.');
mc('What do hazard pointers prevent?', 'Freeing a node that another thread may still read',
  ['Two threads pushing a new node at the same moment', 'Pointers being null', 'The stack growing too large'], 'If memory is not reused too early, the same address cannot come back by surprise.');

at('concurrency', 'Single-producer single-consumer ring buffer');
mc('With N = 8, the producer sees head = 20 and tail = 12. What does `push` do?', 'Returns false: the buffer is full',
  ['Writes to slot 4', 'Writes to slot 0', 'Returns false: the buffer is empty'], '20 − 12 = 8 = N. It is empty only when the two are equal.');
mc('N = 8 and head = 21. Which slot does the next push use?', '5', ['0', '2', '8'], '21 % 8 = 5.');
bug('The consumer may read an item before it is written. Tap the misplaced line.', `bool push(const T& v) {
    size_t h = head.load(relaxed);
    head.store(h + 1, release);
    buf[h % N] = v;
    return true;
}`, 3, 'Publish the index only after the item is in the buffer.');
tf('Two producers can safely share a single-producer ring buffer if they take turns by luck.', false, 'Both could read the same head and write the same slot. It is correct only for one writer.');

at('concurrency', 'Deadlock and priority inversion');
order('Order a priority inversion.', ['A low task takes the lock', 'A high task wakes and waits for the lock', 'A medium task becomes ready', 'The medium task keeps the low one from running', 'The high task misses its deadline'], 'This kept resetting the Mars Pathfinder lander in 1997.');
mc('On FreeRTOS, what should guard shared data?', 'A mutex', ['A binary semaphore', 'A delay', 'A task notification'], 'Its mutexes have priority inheritance. Plain binary semaphores do not.');

at('structures', 'Bloom filters');
mc('About how many bits per item give a 1% false-positive rate?', '10', ['1', '100', '1000'], 'The size of the items does not matter, since only hashes are stored.');
bug('This Bloom filter query is wrong. Tap the faulty line.', `bool maybe(Key x) {
    for (int i = 0; i < k; i++)
        if (bits[hash(x, i)]) return true;
    return false;
}`, 3, 'All k bits must be set. Return false at the first zero bit, and true at the end.');
mc('A database keeps a Bloom filter for each file. What does it save?', 'Disk reads for keys that are not there',
  ['The space taken by the keys', 'Sorting the file again after each new key', 'Writing new keys to disk'], 'A "no" is certain, so the file can be skipped.');

at('structures', 'Skip lists');
mc('How does a skip list decide how tall a new node is?', 'By flipping coins',
  ['By the size of its key', 'By the number of nodes so far', 'By rotating its neighbours'], 'Each extra level has probability 1/2, so no rebalancing is needed.');
tf('A skip list always finds an item in O(log n) steps.', false, 'That is the expected cost. An unlucky set of coin flips can make it slower.');
mc('Out of 800 nodes, about how many reach the third level of a skip list?', '200', ['400', '267', '100'], 'All 800 are on level 1, half on level 2 and a quarter on level 3.');

at('structures', 'Persistent data structures');
mc('Each update to a persistent balanced tree of n nodes uses how much new memory?', 'O(log n)', ['O(1)', 'O(n)', 'O(n log n)'], 'Only the nodes on one root-to-leaf path are copied.');
mc('You commit a change to one file in a deep folder. What does Git create?', 'A blob, a tree for each folder on the path, and a commit',
  ['A full copy of every file in the project, and a commit', 'Only a list of changed lines', 'A blob for each file in that folder'], 'Every other object is shared with the parent commit.');
order('Order a path-copying update.', ['Walk from the root to the target leaf', 'Copy the leaf with its new value', 'Copy each parent to point at the new child', 'Hand back the new root'], 'The old root still describes the old version.');

at('structures', 'Ropes');
match('Match each editor structure to its idea.', [['Rope', 'Tree with text chunks in its leaves'], ['Gap buffer', 'One array with a hole at the cursor'], ['Piece table', 'A list of spans into two buffers']], 'Emacs uses a gap buffer, and VS Code uses a kind of piece table.');
mc('A rope node stores 10 as the length of its left side. Where is character 14?', 'At position 4 on the right',
  ['At position 14 on the right', 'At position 4 on the left', 'At position 10 on the left'], '14 ≥ 10, so go right and subtract 10.');
tf('A rope is a good choice for a short string that never changes.', false, 'A flat array is simpler, smaller and kinder to the cache. Ropes pay off for large texts with many edits.');

at('structures', 'Union-find with both tricks');
bug('This merge corrupts the groups. Tap the line that needs `find` first.', `void unite(int a, int b) {
    if (a == b) return;
    if (sz[a] < sz[b]) std::swap(a, b);
    p[b] = a;
    sz[a] += sz[b];
}`, 2, 'a and b must be roots before they are compared and linked: `a = find(a); b = find(b);`.');
mc('With both tricks, about what does each operation cost?', 'Effectively constant', ['O(log n)', 'O(√n)', 'O(n)'], 'It is O(α(n)), and α is at most 4 for any n you will meet.');
out('What does this print?', `int p[] = {0, 0, 1, 2};
auto find = [&](auto self, int x) -> int {
  if (p[x] == x) return x;
  return p[x] = self(self, p[x]);
};
find(find, 3);
std::cout << p[3] << p[2] << p[1];`, '000', ['210', '012', '200'], 'Path compression points each node on the way straight at the root, 0.');

at('structures', 'Fenwick trees');
mc('`add(i, d)` repeats `i += i & -i`. Which indexes does `add(6, d)` touch when n = 16?', '6, 8, 16', ['6, 7, 8', '6, 4', '6, 12'], '6 + 2 = 8, 8 + 8 = 16. These are the ranges that contain index 6.');
mc('How many elements does `bit[12]` cover?', '4', ['1', '3', '12'], 'The lowest set bit of 12 is 4, so it covers 9 to 12.');
mc('How do you get the sum of elements 5 to 9?', '`sum(9) - sum(4)`', ['`sum(9) - sum(5)`', '`sum(5) + sum(9)`', '`sum(10) - sum(5)`'], 'Take away the prefix that ends just before 5.');
bug('This sum never ends for most inputs. Tap the faulty line.', `int sum(int i) {
  int s = 0;
  for (; i > 0; i += i & -i)
    s += bit[i];
  return s;
}`, 3, 'A query moves down with `i -= i & -i`. Moving up is for updates.');

at('structures', 'Bitboards and bit tricks');
mc('x is a power of two. What is `x & (x - 1)`?', '0', ['1', 'x', 'x − 1'], 'Subtracting 1 clears the only set bit and sets the lower ones.');
mc('On a bitboard with 8 squares per row, what does `pawns << 8` do?', 'Moves every pawn up one row',
  ['Moves every pawn eight columns right', 'Multiplies the number of pawns by 8', 'Removes pawns from the first row'], 'Masking with the empty squares then keeps just the legal pushes.');
out('What does this print?', `unsigned x = 44;   // 101100
x &= x - 1;
std::cout << x << ' ' << (x & -x);`, '40 8', ['43 1', '40 4', '36 4'], '101100 loses its lowest set bit and becomes 101000, whose lowest bit is 8.');

at('compiletime', 'constexpr and consteval');
tf('A `constexpr` function can also be called with values known only at run time.', true, 'Then it runs like an ordinary function. `consteval` forbids that.');
mc('What proves that a function really ran at compile time?', 'Using its result in `static_assert`',
  ['Marking it `inline`', 'Calling it on the first line of `main`', 'Printing its result'], '`static_assert` needs a compile-time value, or the code does not build.');
out('What does this print?', `constexpr auto sq = [](int x) { return x * x; };
int a[sq(3)];
std::cout << sizeof(a) / sizeof(a[0]);`, '9', ['3', '6', 'It does not compile'], 'An array size must be a compile-time constant, and `sq(3)` is one.');

at('compiletime', 'Templates are a programming language');
out('What does this print?', `template <int A, int B> struct G {
  static constexpr int v = G<B, A % B>::v;
};
template <int A> struct G<A, 0> {
  static constexpr int v = A;
};
std::cout << G<12, 18>::v;`, '6', ['2', '12', '36'], 'This is the Euclidean algorithm for the greatest common divisor, run by the compiler.');
tf('C++ templates can express any computation, given enough compiler memory.', true, 'They are Turing-complete: recursion and branching both come from specialization.');
mc('What did Erwin Unruh’s famous 1994 template program do?', 'Listed primes in its compiler errors',
  ['Crashed every C++ compiler', 'Sorted an array at run time', 'Compiled C++ into Java'], 'It showed that templates could compute by accident of design.');

at('compiletime', 'Concepts');
bug('`Vec` should accept types that can be added and scaled. Tap the line that rejects float vectors.', `template <class T>
concept Vec = requires(T a, T b, float s) {
    { a + b } -> std::same_as<T>;
    { a * s } -> std::same_as<float>;
};`, 4, 'Scaling a vector gives a vector, so this should be `std::same_as<T>`.');
mc('Which older trick do concepts mostly replace?', '`std::enable_if`', ['`std::move`', '`reinterpret_cast`', '`#include` guards'], 'SFINAE did the same job with much harder error messages.');
tf('A concept checks its requirements while the program runs.', false, 'It is all done at compile time, when the template is used.');

at('compiletime', 'CRTP: static polymorphism');
out('What does this print?', `template <class D> struct Base {
  void hi() { static_cast<D*>(this)->name(); }
};
struct Cat : Base<Cat> {
  void name() { std::cout << "cat"; }
};
int main() { Cat c; c.hi(); }`, 'cat', ['base', 'Nothing', 'It does not compile'], 'The base casts itself to the derived type, so the call is chosen at compile time.');
mc('You need a list of mixed shapes chosen while the program runs. CRTP or virtual?', 'Virtual functions', ['CRTP', 'Either works equally well', 'Neither can do it'], 'Each CRTP base is a different type, so one list cannot hold them all.');

at('compiletime', 'Type erasure');
order('Order a call to `draw()` on a type-erased object.', ['The wrapper’s `draw()` is called', 'It calls a hidden virtual function', 'The templated model forwards the call', 'The real object’s `draw()` runs'], 'The virtual interface is inside the wrapper, so the real type never sees it.');
mc('Two lambdas have different types. How can one `std::vector` hold both?', 'Store them as `std::function`',
  ['Store them as `auto`', 'Give them the same body', 'Cast both to `void*`'], '`std::function` hides the concrete type and keeps only the signature.');
mc('What does type erasure cost compared with a template?', 'An indirect call, and often an allocation',
  ['Much longer compile errors', 'One copy of the code for each caller', 'Nothing at all'], 'That is the price of choosing the type at run time.');

at('compiletime', 'Expression templates');
order('Order what happens in `r = a + b + c` with expression templates.', ['`a + b` builds a small sum node', '`+ c` wraps that in a second node', 'The assignment starts one loop', 'Each element is computed and stored'], 'No arithmetic on elements happens before the assignment.');
mc('Why is `auto e = a + b;` risky with such a library?', 'e refers to a and b and is not a result',
  ['`auto` forces a deep copy', 'The sum is computed twice as slowly', 'The compiler cannot deduce the type'], 'If a or b dies first, e dangles. Write the vector type to force the calculation.');
tf('Without expression templates, `a + b + c` on big vectors makes at least one temporary vector.', true, '`a + b` must be stored before c can be added.');

at('functional', 'Closures');
bug('This returns a lambda that reads a dead variable. Tap the line to fix.', `auto makeAdder(int n) {
    return [&n](int x) {
        return x + n;
    };
}`, 2, 'n dies when `makeAdder` returns. Capture it by value: `[n]`.');
out('What does this print?', `int n = 1;
auto byVal = [n] { return n; };
auto byRef = [&n] { return n; };
n = 5;
std::cout << byVal() << byRef();`, '15', ['11', '55', '51'], '`[n]` copied the value when the lambda was made. `[&n]` looks at the variable now.');

at('functional', 'Tail calls');
bug('This sum uses one stack frame per item. Tap the line that stops it being a tail call.', `int sum(Node* n) {
    if (!n) return 0;
    return n->val + sum(n->next);
}`, 3, 'The addition happens after the call returns. Pass a running total along instead.');
mc('What does an accumulator argument do for a recursive function?', 'Leaves no work to do after the call',
  ['Counts how many calls were made', 'Caches earlier results', 'Stops the recursion at a set depth'], 'Then the recursive call can be in tail position.');
mc('Your recursive search overflows the stack on a path of a million nodes. What is the reliable fix in C++?', 'Use your own stack in a loop',
  ['Mark the function `inline`', 'Return early more often', 'Turn on warnings'], 'C++ does not promise tail-call optimization, and a search that branches is not a tail call anyway.');

at('functional', 'Continuations and CPS');
mc('What does a function in continuation-passing style do with its result?', 'Passes it to a callback',
  ['Returns it twice', 'Stores it in a global', 'Throws it as an exception'], 'The callback is "the rest of the program".');
out('What does this log?', `const sq = (x, k) => k(x * x);
const inc = (x, k) => k(x + 1);
sq(3, a => inc(a, b => sq(b, console.log)));`, '100', ['10', '16', '81'], '3 squared is 9, plus 1 is 10, squared is 100.');
tf('Scheme’s `call/cc` can let a program return to the same point more than once.', true, 'It captures the rest of the computation as a function, which can be called again.');
match('Match each tool to how it handles "what happens next".', [['Callback', 'You pass it by hand'], ['Promise', 'You attach it with `.then`'], ['`await`', 'The compiler packages it for you']], 'All three are continuations, with less and less manual work.');

at('functional', 'Lazy evaluation');
out('What does this print?', `auto v = std::views::iota(1, 4)
  | std::views::transform([](int x) {
      std::cout << x; return x; });
std::cout << "go ";
for (int s : v) std::cout << '-';`, 'go 1-2-3-', ['123go ---', 'go 123---', 'go ---'], 'Building the pipeline runs nothing. Each value is computed as the loop asks for it.');
mc('What does `take 5 [1..]` give in Haskell?', 'The first five numbers',
  ['An error: the list is infinite', 'It never finishes', 'The number 5'], 'Only the part that is needed is evaluated.');
tf('JavaScript’s `array.map(f)` is lazy.', false, 'It builds the whole new array at once. Generators give you the lazy version.');

at('functional', 'Memoization and the Y combinator');
bug('This memoized Fibonacci is still exponential. Tap the line that forgets something.', `long fib(int n) {
    if (n < 2) return n;
    if (memo[n]) return memo[n];
    return fib(n-1) + fib(n-2);
}`, 4, 'The result is never stored. Write `return memo[n] = fib(n-1) + fib(n-2);`.');
mc('Which function is safe to memoize?', '`gcd(a, b)`', ['`currentTime()`', '`readNextLine(file)`', '`appendToLog(text)`'], 'It always gives the same output for the same input and changes nothing else.');
mc('What does the Y combinator make possible?', 'Recursion without naming the function',
  ['Running two functions at once', 'Functions with no arguments', 'Caching without any memory'], 'It is how the lambda calculus gets loops.');

at('functional', 'Algebraic data types and pattern matching');
mc('A type is either `Circle(one of 3 sizes)` or `Square(one of 4 sizes)`. How many values does it have?', '7', ['12', '2', '4'], 'Sum types add: 3 + 4. A struct holding both would have 12.');
tf('With an exhaustive `match`, adding a new variant can cause a compile error.', true, 'That is useful: the compiler lists each place that must handle the new case.');

at('underhood', 'Garbage collection');
mc('What is the generational hypothesis?', 'Most objects die young',
  ['Old objects are freed first', 'Each object lives for the same time', 'Big objects live longer'], 'So collectors check the young area often and the old area rarely.');
mc('What does a write barrier do for a concurrent collector?', 'Notes pointer changes made while it is marking',
  ['Stops all writes until marking ends', 'Blocks writes to memory that has already been freed', 'Writes live objects to disk'], 'Without it, the program could hide a live object from the collector.');
mc('Which is a "root" for a tracing collector?', 'A local variable on the stack',
  ['The largest object on the heap', 'An object with no pointers', 'The oldest object'], 'Roots are the stack and global variables. Anything they cannot reach is garbage.');

at('underhood', 'Virtual tables');
bug('Deleting through the base pointer skips the derived clean-up. Tap the line to change.', `struct Shape {
    ~Shape() {}
    virtual void draw() = 0;
};
struct Mesh : Shape { std::vector<int> v;
    void draw() override {} };`, 2, 'The destructor must be `virtual`, or `delete shape` is undefined behaviour.');
out('What does this print?', `struct A { void f() { std::cout << 'A'; }
  virtual void g() { std::cout << 'a'; } };
struct B : A { void f() { std::cout << 'B'; }
  void g() override { std::cout << 'b'; } };
B b;
A& r = b;
r.f(); r.g();`, 'Ab', ['Bb', 'Aa', 'Ba'], 'f is not virtual, so the type of the reference decides. g goes through the vtable.');
tf('In Java, an ordinary instance method is virtual unless you say otherwise.', true, 'In C++ it is the reverse: you opt in with `virtual`.');
mc('How do C programs get the effect of a vtable?', 'A struct of function pointers',
  ['The `virtual` keyword in a header', 'A macro for each class', 'It is not possible in C'], 'Driver code often passes such a struct around.');

at('underhood', 'Floating-point surprises');
bug('This loop may never end. Tap the faulty line.', `float x = 0.0f;
while (x != 1.0f) {
    x += 0.1f;
    draw(x);
}`, 2, '0.1 is not exact, so x can step past 1.0. Use `x < 1.0f`, or count with an integer.');
mc('You subtract 1.0000001 from 1.0000002 in `float`. What goes wrong?', 'Almost all the precise digits cancel',
  ['The result is too small for a float to hold', 'The result is NaN', 'The sign is lost'], 'This is catastrophic cancellation: what is left is mostly rounding error.');

at('underhood', 'Fixed-point arithmetic');
mc('Which operation on Q16.16 numbers needs no special care beyond overflow?', 'Addition', ['Multiplication', 'Division', 'Square root'], 'Both numbers have the same scale, so plain integer addition is right.');
out('What does this print?', `int32_t a = 5 << 15;      // 2.5 in Q16.16
int32_t b = 4 << 16;      // 4.0
int32_t c = ((int64_t)a * b) >> 16;
printf("%d", c >> 16);`, '10', ['20', '8', '655360'], '2.5 × 4 = 10. The first shift restores the scale and the last one drops the fraction.');
mc('Why do some lockstep multiplayer games use fixed point?', 'Every machine gets the same bits',
  ['It can store larger numbers', 'It needs less network traffic per number', 'It never overflows'], 'Integer maths is deterministic. Floating-point results can differ between builds.');

at('underhood', 'Undefined behavior and the optimizer');
mc('Which flags catch many undefined-behaviour bugs while you test?', '`-fsanitize=address,undefined`', ['`-O3 -ffast-math`', '`-std=c++20`', '`-S -masm=intel`'], 'The sanitizers stop the program at the bad access or overflow.');
mc('Which of these is defined behaviour in C?', '`unsigned` overflow', ['Signed overflow', 'Reading past an array', 'Using memory after `free`'], 'Unsigned arithmetic wraps around by definition.');
bug('The overflow check can be optimized away. Tap that line.', `int add10(int x) {
    int y = x + 10;
    if (y < x) return -1;
    return y;
}`, 3, 'Signed overflow is undefined, so the compiler may assume y is never less than x. Test `x > INT_MAX - 10` first.');

at('underhood', 'JIT compilers and hidden classes');
bug('Points made here end up with two shapes. Tap the line responsible.', `function point(x, y, label) {
  const p = { x, y };
  if (label) p.label = label;
  return p;
}`, 3, 'Only some objects get the extra property. Always set it, for example to `null`.');
mc('What does an inline cache remember?', 'The shape last seen at that property access',
  ['The values that the property had on recent calls', 'The source code of hot functions', 'The results of pure functions'], 'If the shape matches, the property is at a known offset.');
tf('A JIT compiler knows things at run time that an ahead-of-time compiler does not.', true, 'It sees the actual types and hot paths, and can bet on them with guards.');

// A few more for the broader topics.
at('coroutines', 'Generators');
out('What does this print?', `def gen():
    yield 1
    yield 2
g = gen()
next(g)
print(next(g), next(g, "end"))`, '2 end', ['1 2', '2 1', '1 end'], 'The first value was already taken. The default is used when nothing is left.');
at('coroutines', 'async/await is coroutines');
mc('Two requests take 1 s each and do not depend on each other. How long does `Promise.all` need?', 'About 1 s', ['About 2 s', 'About 0.5 s', 'No time at all'], 'Both wait at the same time. Awaiting them one by one takes 2 s.');
at('coroutines', 'Stackful vs stackless');
mc('What does switching between two stackful coroutines have to swap?', 'The stack pointer and saved registers', ['The whole heap of the running program', 'Only the line number to jump back to', 'The source code of both functions'], 'Each has its own stack, so nothing needs copying.');
at('ownership', 'RAII');
bug('The file stays open when `parse` throws. Tap the line to replace with an RAII type.', `void load(const char* path) {
    FILE* f = fopen(path, "r");
    parse(f);
    fclose(f);
}`, 2, 'An `std::ifstream`, or a `unique_ptr` with `fclose` as its deleter, closes itself on every way out.');
at('ownership', 'Move semantics');
bug('This string is copied although it could be moved. Tap the line to change.', `struct User {
    std::string name;
    User(std::string n)
        : name(n) {}
};`, 4, '`n` is a named variable, so it must be handed over with `name(std::move(n))`.');
at('ownership', 'unique_ptr');
mc('What happens when you copy a `unique_ptr`?', 'The program does not compile', ['Both pointers own the object', 'The first one becomes empty', 'The object itself is copied'], 'Its copy constructor is deleted. Use `std::move` to hand it over.');
at('ownership', 'shared_ptr and its control block');
mc('A `shared_ptr` is copied on another core. Why does that cost more than copying a raw pointer?', 'The count is changed atomically', ['The object is copied as well', 'A lock is held on the whole heap', 'The control block moves to a new address'], 'Pass by reference where you do not need to share ownership.');
at('ownership', 'Rust\'s borrow checker');
mc('In Rust, what happens to `a` after `let b = a;` when `a` is a `String`?', 'It can no longer be used', ['It becomes an empty string', 'It shares the text with b', 'It is copied, so both work'], 'Ownership has moved. The compiler rejects any later use of a.');
at('memory', 'Cache lines and locality');
mc('How do you stop two per-thread counters from sharing a cache line?', 'Align each one to 64 bytes', ['Declare both of them `volatile`', 'Make both of them 8-bit numbers', 'Put them next to each other in a struct'], '`alignas(64)` gives each its own line.');
at('memory', 'Array of structs vs struct of arrays');
mc('A particle has 16 bytes and you read only its 4-byte x. How much more memory does AoS load than SoA?', '4 times', ['2 times', '12 times', '16 times'], 'Every line brings 12 bytes of other fields for each 4 you need.');
at('memory', 'Arena allocators');
bug('This arena returns misaligned blocks. Tap the faulty line.', `void* alloc(size_t n, size_t align) {
    size_t p = used;
    if (p + n > cap) return nullptr;
    used = p + n;
    return base + p;
}`, 2, 'Round up first: `(used + align - 1) & ~(align - 1)`.');
at('memory', 'Pool allocators and free lists');
mc('Each block in a pool is 32 bytes. You store 20-byte objects. How much is wasted per object?', '12 bytes', ['0 bytes', '20 bytes', '32 bytes'], 'A pool never fragments, but blocks have one fixed size.');
at('concurrency', 'Data races');
mc('Two threads only read the same `int`, and nobody writes it. What is needed?', 'Nothing', ['A mutex', 'An atomic', 'A memory fence'], 'A race needs at least one writer.');
at('concurrency', 'Atomics and compare-and-swap');
bug('Two threads can both win here. Tap the line that is not atomic as a whole.', `std::atomic<bool> taken{false};
bool try_take() {
    if (!taken) { taken = true; return true; }
    return false;
}`, 3, 'The check and the write are two steps. Use `!taken.exchange(true)`.');
at('concurrency', 'Deadlock and priority inversion');
mc('What does `std::scoped_lock lk(a, b);` do for you?', 'Locks both without risk of deadlock', ['Locks whichever one is free first', 'Locks them only for reading', 'Merges the two into a single mutex'], 'The order you write them in does not matter.');
at('structures', 'Bloom filters');
mc('You insert far more items than a Bloom filter was sized for. What happens?', 'False positives rise', ['Inserted items get lost', 'The filter grows by itself', 'It starts to give false negatives'], 'More bits are set, so more lookups say "maybe". It still never misses an inserted item.');
at('structures', 'Skip lists');
mc('What does the bottom level of a skip list contain?', 'Every item, in order', ['Only the tallest nodes', 'Half of the items', 'The newest items'], 'The levels above are express lanes.');
at('structures', 'Fenwick trees');
mc('Which index does `bit[8]` start from, if it ends at 8?', '1', ['4', '5', '8'], '8 & −8 = 8, so it covers 8 elements: 1 to 8.');
at('structures', 'Bitboards and bit tricks');
out('What does this print?', `unsigned x = 0b10110;
printf("%u", x & (x - 1));`, '20', ['22', '6', '18'], 'It clears the lowest set bit: 10110 becomes 10100.');
at('structures', 'Ropes');
mc('How does a rope insert text in the middle?', 'Split at the spot, then join three pieces', ['Shift each later character by one place', 'Copy the whole text into a larger buffer', 'Append the text and sort the characters'], 'Only a few nodes change, so it takes O(log n).');
at('compiletime', 'constexpr and consteval');
out('What does this print?', `constexpr int f(int n) {
    return n < 2 ? n : f(n-1) + f(n-2);
}
static_assert(f(7) == 13);
std::cout << f(6);`, '8', ['13', '5', '6'], 'The Fibonacci numbers are 0, 1, 1, 2, 3, 5, 8, 13.');
at('compiletime', 'Templates are a programming language');
mc('What does `if constexpr` do with the branch that is not taken in a template?', 'It is not compiled for that type', ['It runs after the other branch', 'It is kept but never reached', 'It causes a warning at run time'], 'So it may contain code that would be invalid for that type.');
at('compiletime', 'CRTP: static polymorphism');
mc('What does the base class do in CRTP to reach the derived method?', 'Casts `this` to the derived type', ['Looks it up in a vtable', 'Keeps a pointer to each child', 'Compares the names of the types'], '`static_cast<D*>(this)->method()`.');
at('functional', 'Closures');
bug('All buttons show the same number. Tap the line to change.', `for (var i = 0; i < 3; i++) {
  buttons[i].onclick = () => show(i);
}`, 1, 'With `var` all functions share one i. `let` makes a new one for each turn.');
at('functional', 'Lazy evaluation');
out('What does this print?', `g = (x * x for x in range(4))
print(sum(g), sum(g))`, '14 0', ['14 14', '0 14', '30 0'], 'A generator is used up after the first pass.');
at('functional', 'Memoization and the Y combinator');
mc('What does a cache for memoization need when inputs never stop coming?', 'A size limit', ['A second copy', 'A random key', 'A slower function'], 'Otherwise it grows until memory runs out.');
at('functional', 'Algebraic data types and pattern matching');
mc('`Option<bool>` is either `None` or `Some(bool)`. How many values does it have?', '3', ['2', '4', '1'], 'None, Some(true) and Some(false): a sum adds up.');
at('underhood', 'Garbage collection');
mc('In tri-colour marking, what does a grey object mean?', 'Reached, but its pointers are not scanned yet', ['Unreachable, so it will be freed next', 'Fully scanned, so it is safe to keep', 'Pinned in memory, so it cannot be moved'], 'When no grey ones are left, everything white is garbage.');
at('underhood', 'Floating-point surprises');
out('What does this print?', `float f = 16777216.0f;   // 2^24
f = f + 1.0f;
printf("%.0f", f);`, '16777216', ['16777217', '16777218', '0'], 'A float has 24 bits of precision, so the 1 is lost.');
at('underhood', 'Fixed-point arithmetic');
mc('What is the smallest step that Q16.16 can show?', '1 / 65536', ['1 / 16', '1 / 256', '1 / 32768'], '16 bits are kept for the fraction.');
at('underhood', 'Undefined behavior and the optimizer');
bug('This reads one element too many. Tap the faulty line.', `int a[4] = {1, 2, 3, 4};
int sum = 0;
for (int i = 0; i <= 4; i++)
    sum += a[i];`, 3, 'a[4] is out of bounds, which is undefined behaviour. Use `i < 4`.');
at('underhood', 'Virtual tables');
mc('An object of a class with virtual functions carries an extra hidden member. What is it?', 'A pointer to the class’s vtable', ['A copy of the whole vtable', 'The name of the class as text', 'A pointer to its base object'], 'That costs 8 bytes per object on a 64-bit machine.');

// ---- Third batch: at least 8 questions per topic ----
at('coroutines', 'What a coroutine is');
mc('A coroutine is suspended. What starts its body running again?', 'A call that resumes it',
  ['The operating system, after a time slice', 'A hardware timer interrupt on the core', 'The garbage collector when memory is low'],
  'Nothing resumes a coroutine by force. Its owner, or a scheduler or event loop acting for it, chooses when.');
tf('Coroutines give preemptive multitasking, as threads do.', false, 'They are cooperative: each one decides when to yield. Threads can be interrupted anywhere.');

at('coroutines', 'Generators');
out('What does this log?', `function* count(n) {
  for (let i = n; i > 0; i--) yield i;
}
const g = count(3);
g.next();
console.log([...g].join(' '));`, '2 1', ['3 2 1', '1', '3 2'], 'The first `next()` takes 3. Spreading collects only what is left.');
mc('You rewrite a generator by hand as a class. What must it keep as fields?', 'The variables that live across each `yield`',
  ['Every value it has ever produced', 'A copy of the caller’s whole stack', 'Nothing, as generators need no state'],
  'That is the state machine the compiler writes for you: where it stopped, plus the locals it will need next time.');

at('coroutines', 'Stackful vs stackless');
mc('A goroutine starts with a few kilobytes of stack. What happens when it needs more?', 'The runtime grows its stack',
  ['The program crashes with a stack overflow', 'It moves to a new operating-system thread', 'It turns stackless until it returns'],
  'Go copies the stack to a bigger block when it fills up. That is how it can afford many small stackful coroutines.');
tf('In JavaScript, a plain helper called from an `async` function can `await` on its behalf.', false, 'JS coroutines are stackless. The helper must itself be `async`, and the caller must await it.');

at('coroutines', 'C++20 coroutines');
mc('Which `promise_type` member runs at each `co_yield v`?', '`yield_value(v)`',
  ['`return_value(v)`', '`initial_suspend()`', '`get_return_object()`'], 'Its return value, often `suspend_always`, decides whether the coroutine pauses there.');
tf('C++20 comes with a ready-made `std::generator` type.', false, 'C++20 has only the machinery. `std::generator` arrived in C++23.');

at('coroutines', 'async/await is coroutines');
out('What does this log?', `const log = [];
setTimeout(() => log.push('B'), 0);
(async () => {
  log.push('C');
  await null;
  log.push('D');
})();
log.push('E');
setTimeout(() => console.log(log.join('')), 5);`, 'CEDB', ['CDEB', 'CEBD', 'BCED'],
  'The async body runs at once, up to `await`. D then waits for a microtask, which runs before any timer, so B comes last.');

at('coroutines', 'Coroutines on a microcontroller');
mc('Why must two `CO_YIELD`s in a protothread never share a line?', 'Each uses `__LINE__` as its case label',
  ['The compiler allows one macro per line', 'Both yields would run twice in a row', 'The ESP32 cannot jump into a line'],
  'Two yields on one line make two `case` labels with the same number, which does not compile.');
mc('Compared with FreeRTOS tasks, what do stackless coroutines save on an ESP32?', 'A separate stack in RAM for each task',
  ['All of the flash used by the program', 'The need for any main loop', 'Interrupts from the hardware timers that switch tasks'],
  'Each task needs its own stack, often several KB. A stackless frame keeps only the locals that cross a yield.');

at('ownership', 'RAII');
mc('A function returns early from a block that holds a `std::unique_ptr`. What happens to the object?', 'It is deleted as the block is left',
  ['It leaks until the program ends', 'It is deleted at the next collection', 'It is deleted only if you call `reset()`'],
  'The destructor runs on every way out of the scope, early returns included.');
tf('In C++, destructors still run when an exception leaves their scope.', true, 'Stack unwinding destroys the objects in every scope it leaves. That is what makes RAII safe.');

at('ownership', 'Move semantics');
out('What does this print?', `std::string a = "hello";
std::string b = std::move(a);
a = "hi";
std::cout << a << ' ' << b;`, 'hi hello', ['hello hello', 'hi hi', 'hello hi'], 'Giving a moved-from string a new value is allowed. After that it is an ordinary string again.');

at('ownership', 'unique_ptr');
mc('A function takes `std::unique_ptr<Node> n` by value. What must the caller write?', '`f(std::move(p))`, giving up `p`',
  ['`f(p)`, which copies the pointer', '`f(&p)`, which passes its address', '`f(*p)`, which passes the object'],
  'A `unique_ptr` cannot be copied, so the caller hands over ownership on purpose, where everyone can see it.');
out('What does this print?', `auto p = std::make_unique<int>(7);
int* raw = p.get();
auto q = std::move(p);
std::cout << (p == nullptr) << *raw;`, '17', ['07', '10', 'It does not compile'],
  'Moving passes ownership to `q` and empties `p`. The object itself stays put, so `raw` still points at 7.');

at('ownership', 'shared_ptr and its control block');
mc('An object must hand out a `shared_ptr` to itself. What should its class use?', '`shared_from_this()`, from a base',
  ['`std::shared_ptr<T>(this)`', '`std::make_shared<T>(*this)`', '`std::unique_ptr<T>(this)`'],
  '`enable_shared_from_this` finds the existing control block. A new `shared_ptr` from `this` makes a second block and a double delete.');

at('ownership', 'weak_ptr and cycles');
out('What does this print?', `auto s = std::make_shared<int>(4);
std::weak_ptr<int> w = s;
std::cout << s.use_count();
auto t = w.lock();
std::cout << s.use_count();`, '12', ['11', '22', '21'], 'A `weak_ptr` adds no strong count. `lock()` returns a real `shared_ptr`, so the count goes up to 2.');
tf('A `weak_ptr` keeps the control block alive after the object is deleted.', true, 'The weak count keeps the block, so `expired()` and `lock()` can still answer safely.');
mc('A cache maps names to big textures, but must not keep unused ones alive. What should it store?', '`weak_ptr`s to them',
  ['`shared_ptr`s to them', '`unique_ptr`s to them', 'Copies of every texture'],
  'The cache can `lock()` a texture while someone else still owns it. Once the last owner lets go, the texture is freed.');

at('ownership', 'Intrusive pointers');
mc('Why can an intrusive pointer be rebuilt from a raw `this`, while `shared_ptr<T>(this)` is a bug?', 'The count is inside the object itself',
  ['Raw pointers are always safe in C++', 'Intrusive pointers never free anything', 'The compiler adds a hidden vtable for it'],
  'Every pointer finds the same count in the object, so no second count can appear.');
out('What does this print?', `typedef struct { int refs; } Obj;
void retain(Obj *o) { o->refs++; }
int release(Obj *o) { return --o->refs == 0; }

Obj o = {1};
retain(&o);
printf("%d", release(&o));
printf("%d", release(&o));`, '01', ['10', '11', '00'],
  'After `retain` there are two owners. The first release leaves 1, so 0. The second reaches zero and returns 1: time to free.');
mc('Which of these uses an intrusive count?', 'The Linux kernel’s `kref`',
  ['A `shared_ptr` from `make_shared`', 'A `unique_ptr` with a custom deleter', 'The tracing collector in Java'],
  'A `kref` sits inside the structure it counts. `make_shared` puts its count next to the object, but in a separate control block.');

at('ownership', 'Rust\'s borrow checker');
mc('Rust rejects `let s = &v;` while a `&mut v` is still in use. Which rule is that?', 'One writer or many readers, never both',
  ['Every value must be cloned before reading', 'References cannot point at vectors', 'A value can be borrowed only once in total'],
  'A shared borrow while a mutable one is alive could see half-finished changes, so it is refused at compile time.');
tf('Rust frees memory with a garbage collector running in the background.', false, 'Ownership decides at compile time where each value is dropped. There is no collector.');

at('memory', 'The memory hierarchy');
mc('An L1 hit takes about 1 ns. About how long does an SSD read take?', 'About 100 µs, 100,000 times longer',
  ['About 10 ns, 10 times longer', 'About 100 ns, the same as RAM', 'About 1 s, a billion times longer'],
  'Each step down the hierarchy is far slower. Disk is in a different league from RAM.');
tf('A RAM miss costs about as long as a single add instruction.', false, 'At around 100 ns, one miss costs as much time as hundreds of simple instructions.');
mc('A core loads a value. Which store does it check first?', 'L1 cache', ['L3 cache', 'Main memory', 'L2 cache'], 'L1 is the smallest and fastest. Only on a miss does the search go on to L2, L3 and then RAM.');

at('memory', 'Cache lines and locality');
mc('An array of 1,000 `int`s starts at the start of a 64-byte line. How many lines does one full pass touch?', '63',
  ['1,000', '16', '250'], '4,000 bytes / 64 = 62.5, so 63 lines. Each miss brings 16 `int`s along.');

at('memory', 'Array of structs vs struct of arrays');
mc('An entity system keeps all positions in one array and all health values in another. Which layout is this?', 'Struct of arrays',
  ['Array of structs', 'A linked list of entities', 'A hash map for each entity'], 'Each field gets its own array. That is data-oriented design.');
tf('Struct of arrays is always faster than array of structs.', false, 'It wins when a loop reads a few fields of many items. When a loop uses every field of one item, AoS keeps them on one line.');

at('memory', 'Arena allocators');
mc('An arena holds 1,024 bytes with `used = 1,000`. A 32-byte block is asked for, aligned to 16. What happens?', 'It returns `NULL`, as it is full',
  ['It returns the block at byte 1,000', 'It returns the block at byte 1,008', 'It grows itself to 2,048 bytes'],
  'Aligning gives 1,008, and 1,008 + 32 = 1,040 is past the end.');
mc('Why do memory leaks inside one PHP request rarely matter?', 'The request’s memory is all thrown away at the end',
  ['PHP has no heap at all', 'PHP checks for leaks before each line', 'Leaked memory is moved to disk until the server restarts'],
  'Each request works like an arena: lots of small objects, one reset when it finishes.');

at('memory', 'Pool allocators and free lists');
out('This pool keeps its free list as indexes. What does it print?', `int next[4] = {1, 2, 3, -1};
int head = 0;

int a = head; head = next[a];
int b = head; head = next[b];
next[a] = head; head = a;
printf("%d %d", head, next[head]);`, '0 2', ['2 3', '1 2', '0 1'],
  'Two allocations take blocks 0 and 1. Freeing 0 pushes it back on top, pointing at block 2.');
tf('A pool allocator can hand out blocks of any size.', false, 'Every block has the same size. That is why alloc and free are O(1), with no fragmentation.');

at('memory', 'Small-buffer optimization');
mc('Why is `sizeof(std::string)` often 32 bytes on a 64-bit system, when a pointer and a length need only 16?', 'It keeps room for a short string inside',
  ['It stores a hash of the text for speed', 'Each string keeps a reference count', 'It is padded out to a whole cache line, 64 bytes, for speed'],
  'The extra bytes hold short text inline, so no heap allocation is needed for it.');
tf('A `std::function` holding a small lambda may not allocate on the heap at all.', true, 'Many libraries store small callables inline: the same small-buffer trick as strings.');
mc('A program builds millions of strings of about 40 characters each. Does small-buffer optimization help?', 'No: they are too long to fit inside',
  ['Yes: every string is stored inside', 'Yes: it shares the text between strings', 'No: it only works for `char` arrays'],
  'The inline buffer holds about 15 to 22 characters. Longer strings go to the heap as usual.');

at('concurrency', 'Data races');
mc('Which change removes the data race on a shared `int` counter?', 'Make it `std::atomic<int>`',
  ['Mark it `volatile`', 'Make it `static`', 'Read it twice in a row'],
  '`volatile` stops some compiler tricks, but gives no atomicity and no ordering between threads.');
tf('A data race needs at least one of the two accesses to be a write.', true, 'Two threads that only read the same value do not race.');

at('concurrency', 'Atomics and compare-and-swap');
out('What does this print?', `#include <atomic>
std::atomic<int> x{5};
int e = 5;
bool a = x.compare_exchange_strong(e, 9);
bool b = x.compare_exchange_strong(e, 7);
std::cout << a << b << ' ' << x << ' ' << e;`, '10 9 9', ['11 7 5', '10 9 5', '11 7 9'],
  'The first swap expects 5 and finds 5, so x becomes 9. The second still expects 5, finds 9 and fails; on failure, `e` is given the current value, 9.');
mc('What does `x.fetch_add(1)` return?', 'The value before the add',
  ['The value after the add', '`true` if the add worked', 'Nothing: it returns `void`'], 'Like `x++`, it hands back the old value. That is handy for taking a unique ticket number.');

at('concurrency', 'Memory ordering');
mc('Which memory order do `std::atomic` operations use if you name none?', '`seq_cst`',
  ['`relaxed`', '`acquire`', '`release`'], 'Sequential consistency is the default: one order that every thread agrees on. Simplest, and slowest.');
mc('A statistics counter is only read after every thread has been joined. Which order is enough for its increments?', '`relaxed`',
  ['`seq_cst` on every increment', '`acquire` on every increment', 'A mutex around each increment'],
  'Each increment only needs to be indivisible. Joining the threads already makes the final value visible.');
mc('Which memory order should a store that publishes data use?', '`release`',
  ['`acquire`', '`relaxed`', '`consume`'], 'A release store makes every earlier write visible to a thread that reads it with an acquire load.');

at('concurrency', 'A lock-free stack and the ABA problem');
mc('In the ABA problem, what has really changed when the CAS on the head succeeds?', 'The `next` it read earlier is stale',
  ['The head points at another address', 'The CAS instruction was cut in half', 'Nothing: the stack is still correct'],
  'The head is A again, but the node A pointed to was popped and may be freed.');
mc('A tagged pointer pairs the head with a counter. When does the counter change?', 'On every successful update of the head',
  ['Only when a node is freed', 'Once every second', 'Only when two threads collide on the same node at once'],
  'A counter that only goes up makes the old (A, tag) pair different from the new one.');
mc('Why does the ABA problem depend on memory being reused?', 'Address A has to come back as the head',
  ['Freed memory is always set to zero', 'A CAS only works on fresh memory', 'Reuse makes the pointers larger'],
  'If A were never reused, the head could never equal A again after it was popped.');

at('concurrency', 'Single-producer single-consumer ring buffer');
mc('Why must N be a power of two when the indexes grow forever?', 'So `h % N` stays right when the index wraps',
  ['So the buffer fits in one cache line', 'So push and pop can share one index', 'Atomics only work on powers of two'],
  'Unsigned indexes wrap at 2⁶⁴. Only when N divides 2⁶⁴ does `% N` carry on smoothly across the wrap.');
mc('N = 4, head = 6 and tail = 6. What does `pop` return?', '`false`, as the buffer is empty',
  ['`true`, with the item in slot 2', '`false`, as the buffer is full', '`true`, with the item in slot 0'], 'Equal indexes mean nothing waits. Full would be head − tail = 4.');

at('concurrency', 'Deadlock and priority inversion');
mc('What stopped the Mars Pathfinder lander resetting in 1997?', 'Turning on priority inheritance remotely',
  ['Replacing a faulty memory chip', 'Lowering the clock speed of the CPU', 'Removing every lock from the code'],
  'A low-priority task held a lock that a high-priority task needed, while medium-priority work kept it from running.');

at('structures', 'Bloom filters');
mc('A Bloom filter has m bits and holds n items. Which number of hash functions k gives the fewest false positives?', '(m/n) · ln 2',
  ['m · n', 'n / m', 'log₂ m'], 'Too few hashes check too little. Too many fill the array with ones.');
mc('Which kind of Bloom filter can delete items?', 'A counting Bloom filter',
  ['One with more hash functions', 'One with fewer bits', 'A sorted Bloom filter'], 'Small counters replace the bits, so deleting lowers them without wiping out other items.');

at('structures', 'Skip lists');
mc('Why are skip lists easier to make concurrent than red-black trees?', 'An insert only changes a few nearby links',
  ['They never need any locks at all', 'They store no pointers', 'They keep no order between items'],
  'A tree may rotate nodes far from the change. A skip list insert only splices in one node per level.');
tf('Redis uses skip lists for its sorted sets.', true, 'They give O(log n) inserts and range queries, with simple code.');

at('structures', 'Persistent data structures');
mc('A persistent segment tree keeps one version per prefix of an array. What can it answer quickly?', 'The k-th smallest value in a range',
  ['Whether the array is sorted', 'How many arrays are different', 'The longest path in a graph'],
  'Subtracting two versions gives the counts for any range, which can then be searched for the k-th value.');
tf('Path copying changes old nodes in place to save memory.', false, 'It never changes a node. It copies the path to the change and shares the rest.');
mc('An editor keeps each version of a document as a persistent tree. How does undo work?', 'It goes back to the previous root',
  ['It replays every edit backwards', 'It reloads the file from disk', 'It copies the whole tree again'], 'Every old version is still complete and readable, so undo just picks the earlier root.');

at('structures', 'Ropes');
tf('Splitting a balanced rope in two takes O(log n) time.', true, 'Only the nodes along one path from the root are cut or copied.');
mc('Why does a rope keep chunks of text in its leaves, not one character each?', 'Fewer nodes, so less memory and fewer jumps',
  ['Single characters cannot be stored in a tree', 'Chunks keep the tree unbalanced on purpose', 'It lets the rope drop the length field'],
  'A node per character would mean a pointer or two per byte, and a cache miss at almost every step.');

at('structures', 'Union-find with both tricks');
mc('Which problem suits union-find?', 'Are two farms connected, as roads are added?',
  ['Shortest path with weighted roads', 'Sorting cows by height', 'Counting inversions in an array'],
  'Union-find answers "same group?" while groups only ever merge.');
tf('Union-find can split a group back into two.', false, 'It only merges. Splitting needs another structure, or handling the queries in reverse.');
mc('With only path compression, a find on a long chain is slow the first time. What about the second time?', 'Fast, as the chain now points at the root',
  ['Just as slow as the first time', 'Slower, as the chain doubles', 'It overflows the stack'],
  'The first find points every node it passed straight at the root.');

at('structures', 'Fenwick trees');
out('What does this print?', `int bit[9] = {};
void add(int i, int d) {
  for (; i <= 8; i += i & -i) bit[i] += d;
}

add(3, 5);
std::cout << bit[3] << bit[4] << bit[8];`, '555', ['500', '050', '505'],
  '`add(3)` visits 3, then 3 + 1 = 4, then 4 + 4 = 8. Each of those ranges contains index 3.');

at('structures', 'Bitboards and bit tricks');
out('What does this print?', `unsigned x = 44;
std::cout << __builtin_popcount(x) << ' ';
std::cout << __builtin_ctz(x);`, '3 2', ['2 3', '3 5', '4 2'], '44 is `101100`: three ones, and two zeros below the lowest one.');
mc('Which mask holds the bottom row of an 8 × 8 bitboard, bits 0 to 7?', '`0xFF`',
  ['`0x80`', '`0xFF00`', '`0x0101010101010101`'], 'Eight ones in the lowest byte. `0x0101…` is the first column, one bit from each row.');

at('compiletime', 'constexpr and consteval');
mc('Before C++26, why does a `constexpr` sine table need its own formula?', '`std::sin` is not `constexpr` yet',
  ['Tables cannot hold floats', 'Compilers cannot multiply at compile time', '`constexpr` forbids loops'], 'So pre-C++26 tables use a polynomial or a Taylor series written by hand.');

at('compiletime', 'Templates are a programming language');
out('What does this print?', `template <int N> struct P {
  static constexpr int v = 2 * P<N - 1>::v;
};
template <> struct P<0> {
  static constexpr int v = 1;
};

std::cout << P<5>::v;`, '32', ['10', '25', '16'], 'Each level doubles, and the specialisation for 0 starts at 1: 2⁵ = 32.');
mc('Templates can compute types, not just numbers. Which standard tool does that?', '`std::conditional_t<B, T, F>`',
  ['`std::sqrt(x)`', '`std::printf(...)`', '`std::rand()`'], 'It picks T or F at compile time, depending on B: an `if` that returns a type.');

at('compiletime', 'Concepts');
out('What does this print?', `#include <concepts>
template <class T>
concept Small = sizeof(T) <= 4;

std::cout << Small<char> << Small<double>;`, '10', ['01', '11', '00'], 'A `char` is 1 byte and a `double` is 8. A concept is a compile-time `bool`.');
mc('Which concept from `<concepts>` accepts `int` and `long` but not `double`?', '`std::integral`',
  ['`std::floating_point`', '`std::copyable`', '`std::same_as<int>`'], '`copyable` also accepts `double`, and `same_as<int>` turns down `long`.');
tf('A template can also be constrained with `requires` after its parameter list.', true, '`template <Vec V>` and `template <class V> requires Vec<V>` mean the same thing.');

at('compiletime', 'CRTP: static polymorphism');
mc('Which call reaches `Derived::advect` from inside `Solver<Derived>`?', '`static_cast<Derived*>(this)->advect()`',
  ['`this->advect()` through a vtable', '`dynamic_cast<Solver*>(this)->advect()`', '`Derived::advect()` with no object'],
  'The base knows its derived type from the template argument, so a static cast is safe and free.');
tf('With CRTP, `Solver<Flip>` and `Solver<Mac>` are two unrelated base classes.', true, 'Each one is its own type, so you cannot keep both in one array of `Solver*`.');

at('compiletime', 'Type erasure');
mc('Which part of the type-erasure pattern is a template?', 'The `Model<T>` that wraps each type',
  ['The `Concept` interface', 'The outer `Drawable` class itself', 'The `draw()` method of `Circle`'],
  'One `Model<T>` is made for each wrapped type. Everything outside sees only the plain `Concept` interface.');
tf('`std::any` can hold a value of any copyable type.', true, 'It hides the type and gives it back only through `any_cast` with the right type.');
mc('Why does a type-erased `Drawable` usually allocate on the heap?', 'Each wrapped type can have a different size',
  ['Virtual functions only work on the heap', 'The heap is faster than the stack', 'It keeps a spare copy for undo'],
  'A fixed-size object cannot hold any type directly, so it points to one. Small types may fit an inline buffer instead.');

at('compiletime', 'Expression templates');
mc('Which C++ library uses expression templates for matrices?', 'Eigen',
  ['jQuery', 'SQLite', 'OpenSSL'], 'That is how its matrix code matches loops written by hand.');
mc('With expression templates, how many loops does `r = a + b + c` run?', 'One',
  ['Two', 'Three', 'None'], 'The sums are only described. Assignment runs one loop that adds three elements at a time.');
tf('Expression templates let `r = a * 2 + b` become one pass over the data.', true, 'The scale and the add are both nodes in the expression, fused when it is assigned.');

at('functional', 'Closures');
out('What does this log?', `const fs = [];
for (let i = 0; i < 3; i++)
  fs.push(() => i * 10);
console.log(fs.map(f => f()).join(' '));`, '0 10 20', ['30 30 30', '20 20 20', '0 0 0'],
  '`let` makes a new `i` for each loop, so each closure keeps its own.');
mc('What does `[=]` capture in a C++ lambda?', 'Each variable it uses, by value',
  ['Every variable in scope, by reference', 'Only the global variables', 'Nothing until you name them'],
  'The lambda gets a copy of each local it mentions. `[&]` would refer to them instead.');

at('functional', 'Tail calls');
mc('Which browser engine implements the proper tail calls in the JavaScript standard?', 'Safari’s',
  ['Chrome’s', 'Firefox’s', 'None of them'], 'They are in the spec, but only Safari’s engine does them.');
out('What does this print?', `long fact(long n, long acc) {
  return n <= 1 ? acc : fact(n - 1, n * acc);
}

std::cout << fact(5, 1);`, '120', ['24', '5', '720'], 'The total travels in `acc`: 5, 20, 60, 120. The call is the last step, so it is a tail call.');
tf('`return 1 + f(x);` is a tail call.', false, 'The caller still has to add 1 after `f` returns, so its frame must stay.');

at('functional', 'Continuations and CPS');
out('What does this log?', `function add(a, b, k) { k(a + b); }
function sq(x, k) { k(x * x); }
add(1, 2, r => sq(r, s => console.log(s)));`, '9', ['6', '3', '5'], 'Each result goes into the next callback: 1 + 2 = 3, then 3 × 3 = 9.');
mc('"Callback hell" is what kind of code written by hand?', 'Continuation-passing style',
  ['Tail-recursive code', 'Pattern matching', 'Object-oriented code'], 'Each callback is the rest of the work. `async`/`await` lets the compiler write it for you.');

at('functional', 'Lazy evaluation');
out('What does this print?', `#include <ranges>
auto v = std::views::iota(1, 10)
  | std::views::filter(
      [](int x) { return x % 3 == 0; });
for (int x : v) std::cout << x;`, '369', ['36', '3456789', '0369'], '`iota(1, 10)` gives 1 to 9, and the filter keeps the multiples of 3.');
tf('C++20 range views compute nothing until you loop over them.', true, 'A view only describes the steps. Each element is made when the loop asks for it.');

at('functional', 'Memoization and the Y combinator');
out('How many times does `f` run in total?', `const memo = new Map();
let calls = 0;
function f(n) {
  calls++;
  if (n < 2) return n;
  if (memo.has(n)) return memo.get(n);
  const v = f(n - 1) + f(n - 2);
  memo.set(n, v);
  return v;
}
f(5);
console.log(calls);`, '9', ['15', '5', '6'],
  'f(5), f(4), f(3), f(2), f(1) and f(0) run down the left side, then f(1), f(2) and f(3) are answered from the cache: 9.');
mc('C++23 "deducing this" lets a lambda do what?', 'Call itself recursively',
  ['Capture variables by move', 'Run only at compile time', 'Return several values'], 'With `this auto self` as its first parameter, it can call `self(n - 1)`.');

at('functional', 'Algebraic data types and pattern matching');
mc('A `char` has 256 values. How many does `std::variant<bool, char>` have?', '258',
  ['512', '256', '2'], 'A sum type adds the cases: 2 + 256. A struct of both would multiply them: 512.');
mc('Which Java feature gives sum types with checked `switch`es?', 'Sealed interfaces',
  ['Checked exceptions', 'Generic wildcards', 'Abstract classes alone'], 'Java 21 can check that a `switch` covers every class that a sealed interface permits.');

at('underhood', 'Garbage collection');
mc('Why does PHP need a cycle collector on top of reference counting?', 'Counts in a cycle never reach zero',
  ['Reference counting is too slow', 'Cycles corrupt the counts', 'PHP cannot free strings'], 'Two objects that point at each other keep each other alive, so something must find such cycles.');
tf('A young-generation collection usually frees most of the objects it looks at.', true, 'Most objects die young, which is why collecting the young area often pays off.');

at('underhood', 'Virtual tables');
mc('A program has 3 classes with virtual functions and 1,000 objects of each. How many vtables are there?', '3',
  ['3,000', '1,000', '1'], 'There is one vtable per class. Each object holds only a pointer to its class’s table.');

at('underhood', 'Floating-point surprises');
out('What does this print?', `float a = 1e8f, b = -1e8f, c = 1.0f;
printf("%g %g", (a + b) + c, a + (b + c));`, '1 0', ['1 1', '0 0', '0 1'],
  '`b + c` cannot hold the 1 next to 100 million, so it is lost. Float addition is not associative.');
tf('In IEEE 754, `NaN == NaN` is false.', true, 'NaN is not equal to anything, not even itself. `x != x` is a classic NaN test.');

at('underhood', 'Fixed-point arithmetic');
out('What does this print?', `#include <stdint.h>
int32_t a = 3 << 16, b = 1 << 15;
int32_t p = (int32_t)(((int64_t)a * b) >> 16);
printf("%d", p);`, '98304', ['49152', '196608', '1'], '3 × 0.5 = 1.5, and 1.5 × 65,536 = 98,304.');
mc('The ESP32-S3 has a single-precision FPU. What is slow on it?', '`double` maths, done in software',
  ['`float` addition', 'Integer multiplication', 'Bit shifts'], 'The FPU only handles 32-bit floats. `double` operations fall back to library code.');

at('underhood', 'Undefined behavior and the optimizer');
mc('Why may a compiler turn `if (x + 1 > x)` into `if (true)` for an `int x`?', 'Signed overflow is undefined, so it assumes none',
  ['It checks every possible value of `x`', '`int` values in C wrap round to zero', '`x + 1` is always done in `long`'],
  'If overflow cannot happen, x + 1 is always bigger than x.');
tf('Reading an uninitialised local `int` in C is undefined behaviour.', true, 'Its value could be anything, and the optimiser may assume the read never happens.');

at('underhood', 'JIT compilers and hidden classes');
mc('A hot function always gets integers, then one day gets a string. What does the JIT do?', 'Deoptimizes and falls back to slower code',
  ['Crashes with a type error', 'Converts the string to 0', 'Ignores the string entirely'], 'A guard notices the guess was wrong and leaves the fast code. It may compile again later.');
mc('In which order should a constructor set its fields, for the JIT?', 'The same order for every object',
  ['Alphabetical order', 'A random order each time', 'The biggest values first'], 'Same order, same hidden class. One shape keeps the inline cache fast.');
