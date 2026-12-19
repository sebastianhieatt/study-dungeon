wing('cs1', 'CS Concepts', 'Pointers, caches, threads and runtimes');

floor('coroutines', 'Coroutines');
topic('What a coroutine is', 'Sharp contrast with threads; easy to test');
mc('What separates a coroutine from a thread?', 'It gives up control only where it chooses to',
  ['It always runs on its own CPU core', 'It can be interrupted at any instruction by the OS', 'It needs a mutex around every shared variable'],
  'Coroutines are cooperative. Threads are preemptive: the scheduler can interrupt them anywhere.');
tf('Two coroutines on one thread need a mutex to protect `counter++` when there is no suspension point inside it.', false,
  'Only one runs at a time, and neither can be interrupted mid-update. Data can still change across a `yield` or `await`.');
topic('Generators', 'Short code with a definite output');
out('What does this print?', `def fib():
    a, b = 0, 1
    while True:
        yield a
        a, b = b, a + b

g = fib()
print([next(g) for _ in range(6)])`, '[0, 1, 1, 2, 3, 5]', ['[1, 1, 2, 3, 5, 8]', '[0, 1, 2, 3, 4, 5]', 'Nothing: it loops forever'],
  'Each `next()` runs to the following `yield`, hands out `a`, then pauses. The first value is 0.');
mc('Why can a generator contain an infinite loop without hanging the program?', 'It pauses at every `yield`',
  ['The loop runs on a background thread', 'The compiler limits how many times it runs', 'Its values are all computed before the first call'],
  'It computes the next value only when someone asks for it.');
topic('Stackful vs stackless', 'Clean two-way classification');
match('Match each coroutine style to its trait.', [['Goroutine', 'Has its own growable stack'], ['JS async function', 'Stores only its own frame'], ['OS thread', 'Can be preempted by the kernel']],
  'Goroutines are stackful, JS async functions are stackless, and threads are scheduled by the OS.');
mc('Why does `async` spread to every caller in JavaScript but not in Go?', 'JS coroutines are stackless, so each frame must suspend itself',
  ['Go has no way to wait for a network reply', 'JavaScript runs each async function on a separate thread', 'Go copies all its variables to the heap before every call'],
  'A goroutine keeps a whole stack, so the runtime can pause it inside any nested call.');
topic('C++20 coroutines', 'Good trap questions, but the full example is too long for a phone', 'Short excerpts instead of the full generator');
mc('`initial_suspend()` returns `suspend_always`. What happens when you call the coroutine?', 'It is created paused, before its body runs',
  ['It runs up to the first `co_yield`', 'It runs to completion and stores every value', 'It throws unless the caller awaits it'],
  'The body starts only at the first `resume()`.');
bug('This coroutine is called with a temporary string. Tap the line that causes a dangling reference.', `Gen letters(
    const std::string& s)
{
    for (char c : s)
        co_yield c;
}`, 2, 'The temporary dies at the end of the call expression, but the frame still holds a reference. Take the string by value.');
topic('async/await is coroutines', 'Event-loop order is a classic question');
out('In what order are the letters logged?', `async function f() {
  console.log('A');
  await null;
  console.log('B');
}
f();
console.log('C');`, 'A C B', ['A B C', 'C A B', 'A C, then an error'],
  'The function runs until `await`, then suspends. The rest resumes after the current script finishes.');
tf('While one async function runs `while(true){}`, other awaited code still makes progress.', false,
  'The loop never suspends, so the single event-loop thread never gets control back.');
topic('Coroutines on a microcontroller', 'Links coroutines to state machines');
mc('In a C "protothread", why must state that survives a yield be `static`?', 'Each yield really returns, so the stack frame is gone',
  ['The watchdog clears local variables', '`switch` can only read variables that live in flash memory', 'The compiler keeps locals in flash memory'],
  'Only static or global variables outlive the return. C++20 coroutines fix this by saving the frame.');
match('Match each way of juggling tasks to its cost.', [['FreeRTOS task', 'RAM for its own stack'], ['Hand-written state machine', 'Messy code to maintain'], ['Protothread', 'Ordinary locals are lost']],
  'Stackless coroutines have the compiler write the state machine for you.');
tf('`await` in JavaScript blocks the whole page until the network replies.', false,
  'Only that function is suspended. The event loop keeps handling clicks and rendering.');
order('Put one use of a coroutine in order.', ['The caller resumes it', 'It runs its body with its saved locals', 'It reaches a `yield` and suspends', 'The caller gets control back'],
  'The frame outlives each suspension, so the next resume carries on from the same place.');

floor('ownership', 'Ownership & smart pointers');
topic('RAII', 'Exit-path reasoning suits code questions');
mc('When does a `std::lock_guard` release its mutex?', 'When it goes out of scope, however that happens',
  ['Only when the function returns normally', 'When the garbage collector next runs', 'When you call its `unlock()` method yourself'],
  'Destructors run on return, `break` and exceptions alike.');
out('What does this print?', `struct T {
  char c;
  ~T() { std::cout << c; }
};
int main() {
  T a{'a'};
  { T b{'b'}; }
  T d{'d'};
}`, 'bda', ['abd', 'bad', 'dab'], 'b dies at the inner brace. The rest are destroyed in reverse order of construction: d, then a.');
topic('Move semantics', 'Common misconception: std::move moves');
tf('`std::move(x)` by itself moves the contents of `x`.', false,
  'It is only a cast that says "you may steal from this". The move constructor or assignment does the moving.');
mc('What does moving a `std::vector` with a million elements cost?', 'Constant time: a few pointers change hands',
  ['Linear time: each element is moved in turn', 'Logarithmic time, because of the doubling rule', 'Nothing at all: the compiler always removes it'],
  'The new vector takes the buffer pointer and the source is left empty but valid.');
topic('unique_ptr', 'Compile-error spotting works well');
bug('Tap the line that does not compile.', `auto p = std::make_unique<int>(7);
int* view = p.get();
std::unique_ptr<int> q = p;
std::cout << *view;`, 3, 'A copy would create two owners. Write `std::move(p)` to transfer ownership.');
mc('With the default deleter, how big is a `unique_ptr` compared with a raw pointer?', 'The same size',
  ['Twice the size, for a reference count', 'One byte bigger, for an ownership flag', 'It depends on the size of the object'],
  'Sole ownership needs no counter, so there is zero overhead.');
topic('shared_ptr and its control block', 'Counting owners gives exact answers');
out('What does this print?', `auto a = std::make_shared<int>(1);
auto b = a;
std::weak_ptr<int> w = b;
std::cout << a.use_count();`, '2', ['1', '3', '0'], 'a and b own the object. A `weak_ptr` raises only the weak count.');
bug('This program frees the same memory twice. Tap the line that creates the problem.', `int* raw = new int(5);
std::shared_ptr<int> a(raw);
std::shared_ptr<int> b(raw);
std::shared_ptr<int> c = a;`, 3, 'b builds a second control block for the same pointer, so both blocks delete it. Copy the `shared_ptr`, as line 4 does.');
topic('weak_ptr and cycles', 'One clear failure with one clear fix');
mc('A doubly linked list uses `shared_ptr` for both `next` and `prev`. You drop the head. What is freed?', 'Nothing: neighbours keep each other alive',
  ['Every node, one after another', 'Only the head node', 'Every node except the tail, which has no next'],
  'Counts in a cycle never reach zero. Make `prev` a `weak_ptr` or a raw pointer.');
mc('What does `weak_ptr::lock()` return once the object is gone?', 'An empty `shared_ptr`',
  ['A dangling raw pointer', 'A fresh copy of the object', 'It throws `std::bad_alloc`'], 'So `if (auto p = w.lock())` is a safe check.');
topic('Intrusive pointers', 'No Q&A in the notes, but the layout idea is testable');
mc('Where does an intrusive pointer keep the reference count?', 'Inside the object itself',
  ['In a separate control block', 'In a global hash table', 'In the spare bits of the pointer'], 'That saves an allocation and lets you rebuild a counted pointer from a raw `this`.');
tf('An intrusive pointer can be recreated safely from a raw `this` pointer.', true, 'The count travels with the object, so there is no second control block to create by mistake.');
topic("Rust's borrow checker", 'Maps neatly onto the C++ types');
match('Match each Rust type to its closest C++ relative.', [['`Box<T>`', '`unique_ptr<T>`'], ['`Arc<T>`', '`shared_ptr<T>`'], ['`Weak<T>`', '`weak_ptr<T>`'], ['`&mut T`', 'An exclusive, checked reference']],
  '`Rc<T>` is like `shared_ptr` too, but its count is not atomic.');
bug('Rust would reject this pattern. Tap the line that can invalidate `first`.', `std::vector<int> v{1, 2, 3};
int& first = v[0];
v.push_back(4);
std::cout << first;`, 3, '`push_back` may reallocate, which leaves `first` dangling. Rust forbids changing `v` while it is borrowed.');

floor('memory', 'Memory, caches & allocators');
topic('The memory hierarchy', 'Ordering by speed is a natural fit');
order('Order these from fastest to slowest access.', ['CPU register', 'L1 cache', 'L3 cache', 'RAM', 'SSD'], 'Roughly 0 ns, 1 ns, 10–40 ns, 80–100 ns and 100 µs.');
mc('Why can a `vector` beat a linked list at inserting in the middle, for small n?', 'Walking the list misses the cache at each node',
  ['Vectors insert in constant time', 'Lists have to shift every later element', 'The list must be sorted again after each insert'], 'Shifting a small vector is one fast pass over neighbouring memory.');
topic('Cache lines and locality', 'Loop-order questions are short and concrete');
mc('`grid[y][x]` is row-major. Which loop order is fast?', 'y outside, x inside',
  ['x outside, y inside', 'Both orders run at the same speed', 'Whichever dimension is smaller goes outside'], 'The last index should change fastest, so memory is read in order.');
mc('Two threads update separate counters that sit side by side, and both slow down. Why?', 'The counters share a cache line',
  ['The counters overflow at the same time', 'Both threads are waiting for the same mutex', 'The compiler merged them into one variable'], 'This is false sharing. Align or pad each counter to its own 64-byte line.');
tf('False sharing makes a program print wrong totals.', false, 'The results stay correct. It only costs speed, because each write invalidates the other core’s copy.');
topic('Array of structs vs struct of arrays', 'Cache-use fractions give exact answers');
mc('A struct holds floats x, y, vx, vy. A loop does only `x += vx*dt`. How much of each cache line is useful?', 'Half', ['All of it', 'A quarter', 'Three quarters'],
  'x and vx are used. y and vy come along for nothing.');
mc('Which layout helps the compiler use SIMD over every particle’s x?', '`float x[N], y[N];`',
  ['`struct P { float x, y; } ps[N];`', '`struct P *ps[N];` with each P on the heap', '`std::list<P> ps;`'], 'Struct of arrays puts all the x values next to each other.');
topic('Arena allocators', 'Alignment arithmetic plus a clear trade-off');
mc('An arena has `used = 20` and aligns to 16 bytes. Where does the next block start?', '32', ['16', '20', '36'], '(20 + 15) & ~15 = 32, the next multiple of 16.');
mc('What can an arena not do?', 'Free one object on its own',
  ['Allocate objects of different sizes', 'Allocate in a few instructions', 'Release everything at once'], 'It only moves a pointer forward, then resets everything together. That also means no fragmentation.');
topic('Pool allocators and free lists', 'The union trick is a good one-liner');
mc('Where does a pool allocator keep the "next free" pointer?', 'In the freed block’s own bytes',
  ['In a separate array of pointers', 'In a header before each live object', 'In a hash table keyed by address'], 'A free block’s memory is unused, so it can hold the pointer at no extra cost.');
bug('This pool allocator crashes when it is full. Tap the line that needs a check before it.', `Particle *p_alloc(void) {
    Block *b = free_list;
    free_list = b->next;
    return &b->p;
}`, 3, 'When the pool is empty `b` is NULL, so `b->next` dereferences a null pointer.');
topic('Small-buffer optimization', 'One clear fact with a clear trade-off');
mc('Why might `std::string s = "hi";` never touch the heap?', 'Short strings are stored inside the object',
  ['String literals are always shared', 'The compiler turns it into a `char*`', 'The heap is only used after a copy'], 'Around 15–22 characters fit inline, depending on the library.');
tf('Small-buffer optimization makes every string move cheaper.', false, 'Moving an inline string copies its buffer. Only heap-backed strings can just hand over a pointer.');
match('Match each allocator to the job it suits.', [['Arena', 'Many objects that die together'], ['Pool', 'Many objects of one size'], ['Inline buffer', 'One object that is usually tiny']], 'Pick by lifetime and size.');

floor('concurrency', 'Atomics & lock-free code');
topic('Data races', 'Lost updates are easy to trace');
order('Two threads run `counter++` from 5. Order a lost update.', ['Thread A loads 5', 'Thread B also loads 5', 'Thread A stores 6', 'Thread B overwrites it with 6'], 'Two increments, but the counter only reaches 6.');
tf('In C++, a data race on a plain `int` is only a risk of a slightly wrong number.', false, 'It is undefined behaviour. The compiler may even keep the value in a register and never see other writes.');
topic('Atomics and compare-and-swap', 'CAS semantics have one right reading');
out('What does this print?', `std::atomic<int> x{5};
int want = 4;
bool ok = x.compare_exchange_strong(want, 9);
std::cout << ok << want << x;`, '055', ['149', '045', '199'], 'x is not 4, so the swap fails and `want` is updated to the real value, 5.');
mc('Why is a CAS usually placed in a loop?', 'Another thread may have changed the value first',
  ['It needs several passes to write all the bytes', 'The loop gives it exclusive access to the core', 'It only succeeds on every second attempt'], 'On failure you get the fresh value, recompute and try again.');
topic('Memory ordering', 'Publishing data is the key pattern');
match('Match each memory order to its use.', [['`relaxed`', 'A statistics counter'], ['`release`', 'Publishing finished data'], ['`acquire`', 'Reading the published flag'], ['`seq_cst`', 'One global order for everyone']], 'Release and acquire work as a pair. `seq_cst` is the default.');
bug('The consumer sometimes reads stale data. Tap the line to change.', `// producer
data = 42;
ready.store(true, std::memory_order_relaxed);
// consumer
while (!ready.load(std::memory_order_acquire));
use(data);`, 3, 'A relaxed store does not publish earlier writes. It must be `memory_order_release`.');
topic('A lock-free stack and the ABA problem', 'A step-by-step failure, ideal for ordering');
order('Put the ABA failure in order.', ['Thread 1 reads head = A, then pauses', 'Thread 2 pops A and B', 'Thread 2 pushes A back', 'Thread 1’s CAS sees A and succeeds', 'The stack points at the freed B'], 'CAS compares only the pointer value, so the change goes unnoticed.');
mc('Which fix defeats ABA?', 'Pair the pointer with a counter that always changes',
  ['Use `compare_exchange_strong` instead of weak', 'Mark the head pointer `volatile`', 'Retry the CAS a fixed number of times'], 'The tag differs even when the address comes back. Hazard pointers also work.');
topic('Single-producer single-consumer ring buffer', 'Index arithmetic is exact', 'Short excerpts instead of the full class');
mc('A ring buffer has N = 8, head = 13 and tail = 9. How many items are in it?', '4', ['5', '8', '13'], 'Indices only grow, so the count is head − tail. `% N` maps them into the buffer.');
mc('In a single-producer single-consumer ring buffer, who writes `tail`?', 'Only the consumer',
  ['Only the producer', 'Whichever thread gets there first', 'Both, guarded by a mutex'], 'Each index has one writer. The other side only reads it.');
topic('Deadlock and priority inversion', 'Clear scenario questions');
mc('Thread 1 locks A then B. Thread 2 locks B then A. What is the simplest fix?', 'Both lock A first',
  ['Give thread 1 a higher priority', 'Use recursive mutexes', 'Unlock in the opposite order'], 'One global lock order makes a cycle impossible. `std::scoped_lock(a, b)` also works.');
mc('What does priority inheritance do?', 'Lifts the lock holder to its waiter’s priority',
  ['Gives new threads their parent’s priority', 'Lowers the waiting task until the lock is free', 'Lets a high-priority task take the lock by force'], 'Then a medium task cannot keep the lock holder from running. FreeRTOS mutexes do this; binary semaphores do not.');
tf('Lock-free code is always faster than code with a mutex.', false, 'It guarantees that some thread makes progress. It does not promise speed.');
mc('What should the consumer of a ring buffer use when it reads `head`?', 'An acquire load', ['A relaxed load', 'A release store', 'A plain, non-atomic read'], 'It pairs with the producer’s release, so the item’s bytes are visible.');

floor('structures', 'Clever data structures');
topic('Bloom filters', 'Asymmetric guarantees make good traps');
mc('A Bloom filter answers "no". What do you know?', 'The item was never inserted',
  ['The item is probably missing, with about 1% error', 'The filter is full', 'The item may have been deleted'], 'Inserting sets all k bits, so one zero bit is proof. Only "yes" can be wrong.');
mc('Why can a plain Bloom filter not delete an item?', 'Its bits may belong to other items too',
  ['Its hash functions cannot be reversed', 'It stores items in sorted order', 'Deleting would change the number of hashes'], 'Counting Bloom filters replace each bit with a small counter.');
topic('Skip lists', 'Log-level reasoning');
mc('About how many levels does a skip list with 1024 items have?', '10', ['2', '32', '512'], 'Each level keeps about half the nodes below it, so log₂ 1024 = 10.');
order('Order a skip-list search.', ['Start at the top level', 'Move right while the next key is not too big', 'Drop down a level', 'Reach the bottom level and check the key'], 'The express lanes skip most of the list, so search is O(log n) on average.');
topic('Persistent data structures', 'Path copying can be counted');
mc('You change one leaf in a persistent binary tree of depth 5. Which nodes are copied?', 'Those on the path from root to leaf',
  ['Every node in the tree', 'Only the leaf itself', 'The leaf and all the leaves beside it'], 'Everything else is shared with the old version. Git stores commits in the same way.');
tf('After updating a persistent structure, the old version can still be read.', true, 'That is what "persistent" means here. It has nothing to do with saving to disk.');
topic('Ropes', 'Cost comparison with a flat string');
mc('Inserting one character at the start of a 100 MB `std::string` is slow. Why?', 'Every later byte must shift along',
  ['The string is hashed again', 'Each character is its own allocation', 'The string must be checked for a null byte'], 'That is O(n). A rope touches only O(log n) nodes.');
mc('What does each inner node of a rope store to find position i quickly?', 'The length of its left subtree',
  ['A hash of its text', 'A copy of the text below it', 'The line number it starts on'], 'Compare i with that length to go left or right.');
topic('Union-find with both tricks', 'Famous snippet with one critical line');
bug('This union-find is correct but slow on long chains. Tap the line that misses path compression.', `int find(int x) {
    if (p[x] == x) return x;
    return find(p[x]);
}`, 3, 'Write `return p[x] = find(p[x]);` so each node ends up pointing straight at the root.');
mc('In union by size, what gets attached to what?', 'The smaller tree goes under the larger root',
  ['The larger tree goes under the smaller root', 'The newer tree goes under the older root', 'The first argument goes under the second'], 'Nodes get deeper only when their group at least doubles, so trees stay shallow.');
topic('Fenwick trees', 'Bit arithmetic with exact answers');
mc('What is `12 & -12`?', '4', ['0', '8', '12'], '12 is 1100 in binary and its lowest set bit is 100.');
mc('`sum(i)` in a Fenwick tree repeats `i -= i & -i`. Which indexes does `sum(13)` visit?', '13, 12, 8',
  ['13, 14, 16', '13, 6, 3, 1', '13, 12, 11, 10, …'], '1101 loses its lowest set bit each time: 1101, 1100, 1000.');
topic('Bitboards and bit tricks', 'Short expressions, exact results');
match('Match each expression to what it does.', [['`x & (x - 1)`', 'Clears the lowest set bit'], ['`x & -x`', 'Keeps only the lowest set bit'], ['`__builtin_popcountll(x)`', 'Counts the set bits'], ['`__builtin_ctzll(x)`', 'Gives the index of the lowest set bit']], 'These turn many loops into one instruction.');
out('What does this print?', `int mask = 5;
for (int s = mask; s; s = (s - 1) & mask)
    std::cout << s << ' ';`, '5 4 1', ['5 4 3 2 1', '1 4 5', '5 3 1'], 'It walks the non-empty submasks of 101: 101, 100, 001.');

floor('compiletime', 'Compile-time C++');
topic('constexpr and consteval', 'Three similar keywords to tell apart');
match('Match each keyword to its meaning.', [['`constexpr` function', 'May run at compile time or run time'], ['`consteval` function', 'Must run at compile time'], ['`if constexpr`', 'Discards the branch not taken']], 'They look alike but promise different things.');
mc('You call a `consteval` function with a value read from the user. What happens?', 'It does not compile',
  ['It runs at run time instead', 'It returns a default value', 'It throws an exception'], '`consteval` means only at compile time, and the user’s value is not known then.');
mc('Why store a lookup table as `constexpr` on a microcontroller?', 'It can live in flash, so it costs no RAM',
  ['It can be resized while the program runs', 'It is recomputed at each boot for accuracy', 'It is stored in the CPU registers'], 'It also needs no start-up time, since the compiler already did the work.');
topic('Templates are a programming language', 'Recursion with an exact result');
out('What does this print?', `template <int N> struct F {
  static constexpr int v = N * F<N-1>::v;
};
template <> struct F<0> {
  static constexpr int v = 1;
};
std::cout << F<4>::v;`, '24', ['0', '4', '10'], '4 × 3 × 2 × 1 × 1. The specialization for 0 is the base case.');
mc('What stops a recursive template from expanding forever?', 'A specialization for the base case',
  ['A `return` statement in the body', 'The linker removes unused copies', 'A `break` inside `if constexpr`'], 'Without one, the compiler gives up at its depth limit.');
topic('Concepts', 'No Q&A in the notes, but the purpose is clear');
mc('What is the main benefit of `template <Number T>` over `template <class T>`?', 'Errors name the requirement that failed',
  ['The code runs faster', 'The template is compiled only once', 'T can be chosen at run time'], 'You get "T does not satisfy Number" in place of pages of template noise.');
mc('This concept is `requires(T a, T b) { { a + b } -> std::same_as<T>; }`. Which type fails it?', '`short`', ['`int`', '`double`', '`std::string`'],
  'Adding two `short`s promotes to `int`, so the result is not the same type.');
topic('CRTP: static polymorphism', 'Direct contrast with virtual calls');
mc('Why can CRTP be faster than virtual functions?', 'The call target is known when compiling',
  ['It stores the vtable in the CPU cache', 'It runs the two versions in parallel', 'It avoids passing the `this` pointer'], 'With no vtable lookup, the compiler can also inline the call.');
mc('What do you give up with CRTP?', 'Mixing derived types behind one base pointer',
  ['Calling derived methods from the base', 'Having more than one derived class', 'Storing data in the base class'], '`Base<A>` and `Base<B>` are unrelated types.');
bug('This CRTP base has a mistake. Tap the faulty line.', `template <class D>
struct Solver {
  void step() {
    static_cast<D>(this)->advect();
  }
};
struct Flip : Solver<Flip> { void advect(); };`, 4, '`this` is a pointer, so the cast must be `static_cast<D*>(this)`.');
topic('Type erasure', 'The idea is testable without the long class', 'The concept only; the full class does not fit a phone');
mc('Which of these uses type erasure?', '`std::function<void()>`', ['`std::vector<int>`', '`std::array<int, 4>`', '`std::pair<int, int>`'], 'It can hold any callable with that signature behind a single type.');
tf('With type erasure, the wrapped types must share a common base class.', false, 'The wrapper supplies its own hidden interface. The types only need the right operations.');
topic('Expression templates', 'One precise question about temporaries');
mc('In an expression-template library, what does `a + b` return?', 'A small object describing the sum',
  ['A new vector with the results', 'A reference to `a`, changed in place', 'A pointer to a cached result'], 'The loop runs once, when the expression is assigned.');
mc('What does `r = a + b + c` avoid with expression templates?', 'A temporary vector and a second loop',
  ['Reading `c` from memory', 'Any floating-point rounding', 'The need for an assignment'], 'Eigen uses this to match hand-written loops.');

floor('functional', 'Functional ideas');
topic('Closures', 'Classic output puzzle');
out('What does this log?', `for (var i = 0; i < 3; i++)
  setTimeout(() => console.log(i));`, '3 3 3', ['0 1 2', '1 2 3', '2 2 2'], '`var` makes one shared variable, and it is 3 by the time the callbacks run. `let` would give 0 1 2.');
out('What does this log?', `function counter() {
  let n = 0;
  return () => ++n;
}
const c = counter(), d = counter();
c(); c();
console.log(d());`, '1', ['0', '2', '3'], 'Each call to `counter` makes its own `n`. d’s `n` has not been touched yet.');
mc('What is the C++ lambda `[n](int x) { return x + n; }` under the hood?', 'A struct with a field `n` and an `operator()`',
  ['A global function with a hidden static `n`', 'A function pointer and a garbage-collected scope', 'A macro expanded at each call'], 'Captures become fields of a compiler-made type.');
topic('Tail calls', 'Yes-or-no classification with code');
mc('Which return is a tail call?', '`return go(n - 1, n * acc);`', ['`return n * go(n - 1);`', '`return 1 + go(n - 1);`', '`return go(n - 1) && done;`'], 'Nothing is left to do after the call, so the frame can be reused.');
tf('Java guarantees that tail recursion runs in constant stack space.', false, 'Java and Python never do this. Scheme guarantees it, and C++ compilers often do it at `-O2` without promising.');
topic('Continuations and CPS', 'Trace the callbacks');
out('What does this log?', `const add = (a, b, k) => k(a + b);
add(1, 2, r => add(r, 3, s => console.log(s)));`, '6', ['3', '5', '123'], 'r is 3, and 3 + 3 = 6. Each result is passed on to the rest of the computation.');
mc('After `await x`, what is the continuation?', 'All the code after the `await`',
  ['The promise `x` itself', 'The function that called this one', 'The error handler for `x`'], 'It is packaged up and runs when x resolves.');
topic('Lazy evaluation', 'Pipeline output can be worked out by hand');
out('What does this print?', `auto v = std::views::iota(1)
  | std::views::transform(
      [](int x) { return x * x; })
  | std::views::filter(
      [](int x) { return x % 2 == 0; })
  | std::views::take(3);
for (int s : v) std::cout << s << ' ';`, '4 16 36', ['2 4 6', '1 4 9', 'Nothing: the range is infinite'], 'Squares of 1, 2, 3… filtered to even ones. `take` stops the infinite range.');
mc('What is a known cost of lazy evaluation?', 'Suspended work can pile up in memory',
  ['Infinite sequences become impossible', 'Each value is computed twice', 'Functions can no longer be pure'], 'These unevaluated chunks are called thunks.');
topic('Memoization and the Y combinator', 'Memoization is testable and useful', 'Focuses on memoization; the Y combinator is trivia');
mc('Why is memoizing `rand()` a bug?', 'It would return the same number each time',
  ['Its results are too large to cache', 'It takes no arguments, so it will not compile', 'Caching makes it slower than a direct call'], 'Memoization is safe only for pure functions: same input, same output, no side effects.');
mc('Naive recursive Fibonacci is exponential. With memoization it is…', 'Linear in n', ['Quadratic in n', 'Still exponential, but faster', 'Constant time'], 'Each of the n values is computed once. This is top-down dynamic programming.');
topic('Algebraic data types and pattern matching', 'Counting states gives exact answers');
mc('`struct { bool a; bool b; }` can hold how many values?', '4', ['2', '3', '8'], 'Product types multiply: 2 × 2. Sum types add.');
mc('Why is `Ok{user} | Err{reason}` better than `{ ok, user, err }`?', 'Nonsense combinations cannot be built',
  ['It always takes less memory', 'It can be extended at run time', 'It never needs to be checked'], 'The struct allows "ok with an error". The sum type makes that state impossible.');
match('Match each language to its sum type.', [['C++', '`std::variant`'], ['Rust', '`enum` with `match`'], ['Java 21', 'Sealed interfaces'], ['TypeScript', 'Discriminated unions']], 'The compiler or `std::visit` checks that each case is handled.');

floor('underhood', 'Under the hood');
topic('Garbage collection', 'Reachability questions are exact');
mc('`a` and `b` point at each other, and nothing else points at them. Which collector frees them?', 'Tracing, but not plain reference counting',
  ['Reference counting, but not tracing', 'Both of them', 'Neither of them'], 'Tracing only asks what the roots can reach. Counts in a cycle never hit zero.');
match('Match each colour in tri-colour marking.', [['White', 'Not seen yet'], ['Grey', 'Seen, still to be scanned'], ['Black', 'Fully scanned']], 'Anything still white at the end is garbage.');
topic('Virtual tables', 'Object size and call steps');
order('Order the steps of a virtual call.', ['Load the vptr from the object', 'Load the function pointer from the vtable', 'Jump to that address'], 'It is cheap, but the indirect jump blocks inlining.');
mc('A class already has one virtual function. You add a second. How much does each object grow?', 'Not at all',
  ['By one pointer', 'By the size of the function', 'By two pointers'], 'Each object holds one vptr. Only the shared vtable gets longer.');
topic('Floating-point surprises', 'Famous results, easy to verify');
out('What does this print?', `float big = 16777216.0f;   // 2 to the 24
printf("%d", big + 1.0f == big);`, '1', ['0', '16777217', 'It does not compile'], 'A float has 24 significant bits, so above 2²⁴ it cannot hold every integer.');
out('What does this log?', `console.log(0.1 + 0.2 === 0.3, NaN === NaN);`, 'false false', ['true false', 'false true', 'true true'], '0.1 has no exact binary form, and NaN is not equal to anything, itself included.');
mc('What helps most when adding a million tiny numbers to a large float total?', 'Kahan summation',
  ['Adding them in a random order', 'Using the `-ffast-math` flag', 'Rounding each one to two decimals'], 'It carries the lost low-order bits along in a correction term.');
topic('Fixed-point arithmetic', 'Conversions with exact integers');
mc('In Q16.16, which integer represents 1.5?', '98304', ['65537', '24576', '15000'], '1.5 × 65536 = 98304.');
bug('This Q16.16 multiply gives garbage for large values. Tap the faulty line.', `typedef int32_t q16;
q16 qmul(q16 a, q16 b) {
    int32_t wide = a * b;
    return wide >> 16;
}`, 3, 'The product needs up to 64 bits. Use `int64_t wide = (int64_t)a * b;`.');
topic('Undefined behavior and the optimizer', 'Real optimizer surprises');
bug('The compiler may delete the null check. Tap the line that lets it.', `int f(int *p) {
    int x = *p;
    if (!p) return 0;
    return x;
}`, 2, 'Dereferencing p promises that it is not null, so the later check "cannot" be true.');
mc('Why might `for (int i = 0; i >= 0; i++)` never end at `-O2`?', 'Signed overflow is undefined, so the test is dropped',
  ['`i` is promoted to 64 bits', 'The loop is moved to another thread', '`i` wraps to zero instead of going negative'], 'The compiler may assume i never wraps to a negative number.');
topic('JIT compilers and hidden classes', 'A practical rule with a clear why');
mc('A hot function sees `{x:1, y:2}` and `{y:2, x:1}`. Why is it slower than with one shape?', 'Their hidden classes differ',
  ['The second object is stored on disk', 'Keys must be sorted at each access', 'The second object has no prototype'], 'Creation order defines the shape, so the inline cache now has to handle two layouts.');
order('Order the life of a hot JavaScript function.', ['It is interpreted', 'The engine notices it is hot', 'It is compiled for the types seen so far', 'A new type arrives and breaks the guess', 'It is deoptimized'], 'The fast code has guards that check the engine’s assumptions.');
tf('Deleting a property from an object in hot code helps the JIT.', false, 'It changes the object’s shape. Create all fields in the same order and keep them.');
