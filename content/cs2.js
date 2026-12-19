wing('cs2', 'CS Concepts 2', 'Hashing, crypto, parsers and proofs');

floor('hashing', 'Hashing tricks');
topic('What makes a good hash', 'Spotting a bad hash is a concrete skill');
mc('Why is `price_in_cents % 1000` a poor hash for shop prices?', 'Many prices end in 99 or 00, so they cluster',
  ['The modulo operator is too slow for hash tables', 'It can return a negative number for positive prices', 'It gives a different result each time it runs'], 'A good hash mixes all the input bits so that similar keys land far apart.');
mc('What is hash flooding?', 'Sending many keys that collide on purpose',
  ['Filling a table far beyond its load factor', 'Hashing a file too large for memory', 'Using several hash functions at once'], 'It turns O(1) lookups into O(n). A random seed stops attackers from predicting collisions.');
topic('Open addressing and Robin Hood hashing', 'Deletion trap plus a hand-traceable probe');
mc('You empty a slot to delete a key from a linear-probing table. What can go wrong?', 'Later keys in the same run become unfindable',
  ['The table shrinks and every key has to move', 'The deleted key is found again', 'The hash function must be replaced'], 'Lookup stops at an empty slot. Use a tombstone or shift the later keys back.');
mc('A table of size 8 uses `k % 8` with linear probing. You insert 3, 11, then 4. Where does 4 land?', 'Slot 5', ['Slot 4', 'Slot 3', 'Slot 6'],
  '3 takes slot 3. 11 also hashes to 3 and moves to slot 4. So 4 finds its home taken and moves to 5.');
mc('In Robin Hood hashing, when do you take over an occupied slot?', 'When its item is closer to home than you are',
  ['When its item has the larger key', 'When its item was inserted first', 'When its item is further from home than you are'], 'Take from the rich, give to the poor. Probe lengths even out.');
topic('Cuckoo hashing', 'Exact worst-case bound');
mc('At most how many slots does a cuckoo lookup check?', '2', ['1', 'log₂ n', 'All of them'], 'Each key has one possible slot in each of two tables.');
order('Order a cuckoo insert that hits a taken slot.', ['Try the key’s first slot', 'Kick out the key already there', 'Move that key to its other slot', 'Repeat if that slot is taken too'], 'If the kicking goes on too long, rehash everything with new functions.');
topic('Rolling hashes and Rabin-Karp', 'Small hash sums can be done by hand');
mc('Base 10, no modulus: the window "314" has hash 314. Slide one right over "3142". What is the new hash?', '142', ['1422', '3142', '42'],
  '(314 − 3·100)·10 + 2 = 142. Each slide costs O(1).');
mc('Rabin-Karp finds equal hashes. Why still compare the characters?', 'Different strings can share a hash',
  ['The hash ignores the last character', 'The window may have moved meanwhile', 'Hashes only work on lowercase text'], 'Equal hashes mean "maybe". Different hashes mean "definitely not".');
topic('Consistent hashing', 'Fractions of moved keys are exact');
mc('With `hash % N`, you go from 10 servers to 11. About how many keys move?', 'About 10 in 11', ['About 1 in 11', 'About half', 'None'], 'A key stays only if h % 10 equals h % 11. Consistent hashing would move only about 1 in 11.');
mc('What do virtual nodes fix in consistent hashing?', 'Uneven load between servers',
  ['Hash collisions between keys', 'Slow network links', 'Servers that share an IP address'], 'Each server appears at many points on the ring, which evens out the gaps.');
topic('HyperLogLog', 'Probability reasoning with powers of two');
mc('The longest run of leading zero bits you have seen is 10. About how many distinct items were there?', 'About 1000', ['About 10', 'About 100', 'About 10 000'],
  'A run of k zeros has probability 2⁻ᵏ, so expect around 2¹⁰ = 1024 items.');
tf('Adding the same item twice raises a HyperLogLog count.', false, 'The same item has the same hash, so it cannot raise any bucket’s maximum again.');
mc('What does HyperLogLog give up to stay tiny?', 'An exact count', ['The ability to merge two counters', 'Support for text items', 'Constant-time inserts'], 'About 1.5 KB counts billions of items with roughly 2% error.');

floor('random', 'Randomized algorithms');
topic('Las Vegas vs Monte Carlo', 'Clean classification');
match('Sort out the two kinds of randomized algorithm.', [['Las Vegas', 'Always right, time varies'], ['Monte Carlo', 'Time is fixed, may be wrong'], ['Deterministic', 'Same steps on each run']], 'Randomized quicksort is Las Vegas. Miller-Rabin is Monte Carlo.');
mc('A test is wrong with probability 1/4. You run it 5 times independently. How likely is it that all 5 are wrong?', 'About 1 in 1000', ['1 in 20', 'About 1 in 100', '5 in 4'], '(1/4)⁵ = 1/1024. Repetition shrinks the error fast.');
topic('Fisher-Yates shuffle', 'A famous one-line bug');
bug('This shuffle is biased. Tap the faulty line.', `for (int i = n - 1; i > 0; --i) {
    int j = randint(0, n - 1);
    std::swap(a[i], a[j]);
}`, 2, 'j must come from 0 to i. Picking from the whole array makes some orders more likely.');
mc('Swapping each of 3 items with any index gives 27 equal paths. Why must that be biased?', '27 does not divide by 6',
  ['27 is an odd number', 'Some paths leave the array unchanged', 'There are only 3 items to swap'], 'There are 3! = 6 orders, and 27 paths cannot be shared out evenly.');
topic('Reservoir sampling', 'Exact probabilities');
mc('You keep 1 item from a stream of 10 with reservoir sampling. What is the chance that the 5th item is kept at the end?', '1/10', ['1/5', '1/2', '1/6'], 'Each item is equally likely: i/n × 1/i = 1/n.');
mc('You keep k = 3 items. Item number 12 arrives. With what probability does it enter the sample?', '1/4', ['1/12', '1/3', '1/9'], 'The rule is k/i, so 3/12.');
topic('Quickselect', 'Complexity from a visible sum');
mc('Why is quickselect O(n) on average when quicksort is O(n log n)?', 'It recurses into only one side',
  ['It does not need a pivot', 'It sorts in larger blocks', 'It stops after log n comparisons'], 'n + n/2 + n/4 + … stays below 2n.');
mc('After partitioning, the pivot lands at index 6. You want the item at index 4. Where do you look?', 'Left of the pivot', ['Right of the pivot', 'On both sides', 'Nowhere: the pivot is the answer'], 'Smaller items sit to the left, and index 4 is there.');
topic('Treaps', 'Two invariants to keep apart');
match('What orders a treap?', [['Keys', 'Follow binary search tree order'], ['Priorities', 'Follow heap order'], ['Priority values', 'Are chosen at random']], 'Random priorities give the shape of a tree built in random order.');
mc('What keeps a treap shallow?', 'Its random priorities', ['A colour on each node', 'A full rebuild after each insert', 'Keys being inserted in sorted order'], 'Expected depth is O(log n), with no red-black style case analysis.');
topic('Miller-Rabin primality', 'Explains why the simple test fails');
mc('561 = 3·11·17 passes `a^560 mod 561 = 1` for each coprime a. What is it called?', 'A Carmichael number', ['A Mersenne prime', 'A perfect number', 'A twin prime'], 'Such numbers fool the Fermat test. Miller-Rabin also checks square roots of 1.');
tf('For 64-bit numbers, Miller-Rabin with a certain fixed set of bases is always right.', true, 'The first 12 primes as bases are proven to be enough, so it becomes deterministic.');
topic('Where randomness comes from', 'Security-relevant choice');
mc('Which source is right for a password-reset token?', '`crypto.getRandomValues()`', ['`Math.random()`', '`std::mt19937` seeded with the time', 'A hash of the user’s ID'], 'A token must be unpredictable. The other sources can be guessed or rebuilt.');
tf('Two `mt19937` generators with the same seed give the same sequence.', true, 'That is great for repeatable simulations and terrible for secrets.');

floor('parsers', 'Parsers & interpreters');
topic('The pipeline', 'A true pipeline, so ordering fits');
order('Order the stages that run a program.', ['Source text', 'Tokens', 'Syntax tree', 'Bytecode', 'Execution'], 'The lexer, the parser and the compiler each hand their output to the next stage.');
mc('What does a parser know that a lexer does not?', 'How the tokens nest', ['Which characters form a number', 'Where the whitespace is', 'How long each name is'], 'The lexer sees `2 + 3 * 4` as five tokens. The parser groups `3 * 4`.');
topic('Tokenizing', 'Maximal munch has one right answer');
mc('How does C read `x+++y`?', '`x++ + y`', ['`x + ++y`', '`x + + + y`', 'As a syntax error'], 'Maximal munch takes the longest token first, so `++` comes before `+`.');
mc('How many tokens are in `if (a >= 10)`?', '6', ['5', '7', '9'], '`if` `(` `a` `>=` `10` `)`. Spaces are skipped, and `>=` is one token.');
topic('Grammars', 'Precedence from nesting');
mc('In a grammar, `expr` is built from `term`s and `term` from `factor`s. Which binds tightest?', 'Operators inside `factor`',
  ['Operators inside `expr`', 'Operators inside `term`', 'Whichever comes first in the text'], 'The deeper the rule, the tighter it binds.');
mc('Why is `expr = expr "+" term` a problem for a recursive parser?', '`expr` calls itself without reading anything',
  ['It cannot handle parentheses', 'It makes `+` right-associative', 'It needs two tokens of lookahead at each step'], 'That recursion never ends. Rewrite it as a loop: `term { "+" term }`.');
topic('Recursive descent', 'Tap-the-line works on a short parser');
bug('This parser crashes with a stack overflow on any input. Tap the faulty line.', `double expr() {
    double v = expr();
    while (peek() == '+') {
        next();
        v += term();
    }
    return v;
}`, 2, 'The first operand must be `term()`. Calling `expr()` before reading a token recurses forever.');
mc('How does `factor()` handle parentheses nested to any depth?', 'It calls `expr()` again', ['It counts the open brackets', 'It removes them while lexing', 'It keeps a list of their positions'], 'The recursion in the code mirrors the nesting in the text.');
topic('Pratt parsing', 'Associativity can be computed');
mc('`^` is right-associative. What is `2^3^2`?', '512', ['64', '36', '128'], 'It groups as 2^(3^2) = 2⁹. Grouping from the left would give 64.');
mc('What do you change to add a new binary operator to a Pratt parser?', 'One entry in the binding-power table', ['One new function per precedence level', 'The main parsing loop', 'Each rule below it in the grammar'], 'The same loop handles all levels.');
topic('Tree-walking interpreters', 'Scopes and evaluation order');
mc('How does a tree-walker look up a variable that is not in the current scope?', 'It follows the link to the enclosing scope',
  ['It searches the source text again', 'It creates a new variable with the value 0', 'It asks the lexer for the token'], 'The chain of environments is also how closures work.');
tf('A tree-walking interpreter is usually slower than a bytecode VM.', true, 'Each node costs a virtual call and a pointer chase. Bytecode is a flat array.');
topic('Bytecode virtual machines', 'A small VM can be run by hand');
order('Order the stack-machine code for `(1 + 2) * 3`.', ['`PUSH 1`', '`PUSH 2`', '`ADD`', '`PUSH 3`', '`MUL`'], 'Operands go on the stack first, then the operator: postfix order.');
out('What is left on the stack?', `PUSH 10
PUSH 4
SUB
PUSH 2
MUL`, '12', ['2', '-12', '28'], '10 − 4 = 6, then 6 × 2 = 12.');

floor('errors', 'Error detection');
topic('Why bits flip', 'Detect-or-correct decisions');
mc('Why does a QR code need correction, not just detection?', 'A damaged print cannot be sent again', ['Cameras read only in black and white', 'It holds too little data for a checksum', 'Detection needs an internet connection'], 'If you can ask again, detection is enough. If not, you must repair.');
tf('Every error-detecting scheme has to add extra bits.', true, 'Redundancy is what makes an error visible. More of it catches or fixes more.');
topic('Parity', 'Counting ones is exact');
mc('What is the even-parity bit for `1011 0110`?', '1', ['0', '5', 'It cannot be known'], 'There are five 1s, so the parity bit must be 1 to make six.');
mc('Which error does a parity bit miss?', 'Two flipped bits', ['One flipped bit', 'Three flipped bits', 'A flipped parity bit'], 'Any even number of flips leaves the parity unchanged.');
topic('Checksums', 'Order-sensitivity is the key test');
mc('Two bytes arrive swapped. Which check notices?', 'Fletcher', ['A plain sum of the bytes', 'XOR of all the bytes', 'The number of bytes'], 'Fletcher also sums the running sums, so position matters. Plain addition does not care about order.');
tf('A plain sum of the bytes can stay the same even though two bytes changed.', true, 'If one goes up by 1 and another goes down by 1, the total is unchanged.');
topic('CRC', 'Short routine with one critical line');
bug('This CRC-8 with polynomial 0x31 is wrong. Tap the faulty line.', `uint8_t step(uint8_t c, uint8_t byte) {
    c ^= byte;
    for (int i = 0; i < 8; i++)
        c = (c & 0x01) ? (c << 1) ^ 0x31
                       : c << 1;
    return c;
}`, 4, 'The bit about to be shifted out is the top one, so the test must be `c & 0x80`.');
tf('A CRC protects a message against deliberate tampering.', false, 'Anyone can recompute the CRC after a change. Use a MAC or a signature for that.');
topic('Hamming codes', 'The error position can be computed');
mc('In Hamming(7,4), parity checks 1 and 4 fail and check 2 passes. Which bit flipped?', 'Bit 5', ['Bit 3', 'Bit 4', 'Bit 2'], 'Read the failing checks as a number: 4 + 1 = 5.');
mc('Which parity checks cover bit 6?', '2 and 4', ['1 and 2', '1 and 4', 'Only 4'], '6 is 110 in binary, which is 4 + 2.');
topic('Reed-Solomon in one page', 'n − k arithmetic');
mc('Reed-Solomon sends 255 symbols for 223 of data. How many unknown errors can it fix?', '16', ['32', '8', '223'], '(255 − 223) / 2 = 16. If you know which symbols are missing, it can recover 32.');
mc('Why does Reed-Solomon handle a scratch well?', 'A burst of bad bits hits only a few symbols', ['It stores the whole message twice', 'It moves damaged parts to a safe area', 'Scratches always flip an even number of bits'], 'It works on bytes, so eight bad bits in one byte count as a single error.');
topic('Gray code', 'Formula with exact output');
mc('Gray code is `n ^ (n >> 1)`. What is it for n = 5?', '`111`', ['`101`', '`110`', '`100`'], '101 XOR 010 = 111.');
mc('Why do rotary encoders use Gray code?', 'Neighbouring positions differ in one bit', ['It needs fewer wires than plain binary does', 'It repairs its own errors', 'It can be read without a clock'], 'A read in mid-turn is off by one step at most. Binary 011 to 100 changes three bits at once.');

floor('crypto', 'Ideas behind crypto');
topic('XOR and the one-time pad', 'One property, one fatal mistake');
mc('Two messages use the same one-time pad. What does an attacker get from `c1 ^ c2`?', '`m1 ^ m2`, with the key gone', ['The key itself', 'Only random noise', 'The length of the key'], 'The key cancels out, and patterns in the language do the rest.');
out('What does this print?', `char m = 'A', k = 37;
char c = m ^ k;
std::cout << char(c ^ k);`, 'A', ['d', '37', 'An unprintable character'], 'XOR with the same key twice gives back the original.');
topic('Cryptographic hash functions', 'Three properties that get confused');
match('Match each property to what is infeasible.', [['Preimage resistance', 'Finding an input for a given hash'], ['Second preimage', 'Finding a twin for a given input'], ['Collision resistance', 'Finding any two inputs that match']], 'In a collision attack you choose both inputs, so it is the easiest of the three.');
mc('Why is plain SHA-256 a bad choice for storing passwords?', 'It is too fast', ['Its output is too short', 'It has known collisions', 'It can be reversed'], 'Attackers can try billions of guesses per second. Use a slow, salted hash such as bcrypt or Argon2.');
topic('Modular arithmetic toolkit', 'Small numbers work by hand');
mc('What is the inverse of 3 modulo 7?', '5', ['4', '2', '1/3'], '3 × 5 = 15, which is 1 mod 7.');
mc('What is 3⁴ mod 5?', '1', ['2', '4', '3'], '81 = 16·5 + 1. Fermat says the same: a^(p−1) = 1 mod p.');
topic('Diffie-Hellman key exchange', 'Tiny-number exchange is checkable');
mc('p = 23 and g = 5. Alice’s secret is 6. What does she send?', '8', ['30', '2', '15'], '5⁶ mod 23 = 15625 mod 23 = 8.');
mc('What does plain Diffie-Hellman not protect against?', 'Someone in the middle posing as each side', ['Someone who only listens', 'Someone who listens and also knows p and g', 'Messages that arrive late'], 'It has no authentication. Certificates add it.');
topic('RSA with tiny numbers', 'φ(n) and key roles are exact');
mc('p = 5 and q = 11. What is φ(n)?', '40', ['55', '16', '54'], '(5 − 1)(11 − 1) = 40.');
order('Order RSA key generation.', ['Pick two primes p and q', 'Compute n = p·q and φ = (p − 1)(q − 1)', 'Pick e that shares no factor with φ', 'Compute d, the inverse of e mod φ'], 'Publish n and e. Keep d private.');
topic('Digital signatures', 'Which key does what is a classic mix-up');
match('Who uses which key?', [['Sign a message', 'The sender’s private key'], ['Verify a signature', 'The sender’s public key'], ['Encrypt a message for Bob', 'Bob’s public key'], ['Make an HMAC', 'A key both sides share']], 'Only the owner can sign, and anyone can verify.');
tf('A device that checks signed firmware must store the private signing key.', false, 'It needs only the public key. Stealing the device does not let anyone sign firmware.');
topic('Merkle trees', 'Proof size is a logarithm');
mc('How many hashes prove that one block belongs to a Merkle tree of 1024 blocks?', '10', ['1024', '512', '2'], 'One sibling per level, and log₂ 1024 = 10.');
mc('One byte in one block changes. Which hashes change?', 'Those on the path up to the root', ['Every hash in the tree', 'Only the hash of that block itself', 'Only the root hash'], 'The root changes too, so it acts as a fingerprint of all the data.');

floor('distributed', 'Distributed systems');
topic('The fallacies', 'A forced "you cannot know" answer');
mc('A sensor sends a reading to a server and times out. Was it saved?', 'There is no way to tell', ['No, a timeout means it failed', 'Yes, the server always finishes', 'Yes, if the connection had opened'], 'Either the request or the reply may be lost. Design so that a retry is safe.');
tf('If a message arrives, its reply will arrive too.', false, 'Each direction can fail on its own.');
topic('Idempotency and retries', 'Classification and backoff');
mc('Which operation is safe to run twice?', '`SET x = 5`', ['`x = x + 5`', 'Append 5 to a list', 'Send a payment of 5'], 'Idempotent means that doing it twice has the same effect as doing it once.');
mc('Why add random jitter to retry delays?', 'So clients do not all retry at the same moment', ['So the delays stay short', 'So attackers cannot read the request', 'So each retry is sent over a brand new connection'], 'Otherwise all the clients that failed together come back together and overload the server.');
order('A server uses idempotency keys. Order a safe retry.', ['The client picks a unique ID', 'The server does the work and stores the ID', 'The reply is lost', 'The client resends with the same ID', 'The server sees the ID and skips the work'], 'At-least-once delivery plus idempotency acts like exactly once.');
topic('Logical clocks', 'Clock values can be computed');
mc('A node’s Lamport clock is 4. It receives a message stamped 9. What is its clock now?', '10', ['9', '5', '13'], 'max(4, 9) + 1 = 10.');
tf('L(A) = 3 and L(B) = 7 prove that A happened before B.', false, 'If A happened before B then L(A) < L(B), but not the other way round. They may be concurrent.');
topic('The CAP theorem', 'Often misquoted, so a good trap');
mc('During a network partition, what must a system choose between?', 'Consistency and availability', ['Speed and storage', 'Partition tolerance and security', 'Reads and writes'], 'Partitions will happen, so the real choice is what to give up while one lasts.');
match('Which side does each system usually pick?', [['Bank balance', 'Refuse rather than be wrong'], ['Shopping cart', 'Answer, even if a bit stale'], ['No partition at all', 'Can offer both']], 'The first is CP and the second is AP.');
topic('Consensus and Raft', 'Majority arithmetic');
mc('How many failed nodes can a 5-node Raft cluster survive?', '2', ['1', '3', '4'], 'A majority of 5 is 3, so 2 may fail.');
mc('You grow a cluster from 3 nodes to 4. How many failures can it survive now?', 'Still 1', ['2', '3', 'None'], 'A majority of 4 is 3. Even sizes add cost without adding safety.');
mc('Why does Raft randomize election timeouts?', 'So that one node usually stands first', ['So the leader cannot be predicted', 'So nodes save power', 'So that logs are copied in random order'], 'Otherwise candidates keep splitting the vote.');
topic('CRDTs', 'A merge you can do in your head');
mc('Two G-Counter copies hold {a:3, b:1} and {a:2, b:4}. What is the value after merging?', '7', ['10', '4', '5'], 'Take the max per node: {a:3, b:4}. The value is the sum, 7.');
mc('Why does a G-Counter merge with `max` and not `+`?', 'Merging the same state twice must change nothing', ['Addition could overflow the counter on a small device', '`max` is faster on large maps', 'Counts may need to go down'], 'Merges must be commutative, associative and idempotent.');

floor('computability', 'Computability & complexity');
topic('Turing machines', 'One defining difference from automata');
mc('What does a Turing machine have that a finite automaton lacks?', 'Unlimited memory it can rewrite', ['More than one state', 'A clock', 'The ability to read input twice as fast'], 'That is why a true regular expression cannot match nested brackets of any depth.');
mc('A Turing machine rule maps (state, symbol) to what?', 'Write, move, next state', ['Read, write, halt', 'Push, pop, next state', 'Input, output, time'], 'A finite table of such rules can compute anything a computer can.');
topic('Turing completeness in odd places', 'Surprising true-or-false items');
tf('C++ templates are Turing complete.', true, 'So some template expansions never end, which is why compilers limit the depth.');
mc('What is usually enough to make a system Turing complete?', 'Branching plus unbounded storage', ['A graphical display', 'Floating-point numbers', 'More than one processor'], 'The Game of Life, Magic: The Gathering and x86 `mov` alone all qualify.');
topic('The halting problem', 'A short proof to put in order');
order('Order the proof that no `halts(P, x)` exists.', ['Assume `halts` works for all programs', 'Build D, which does the opposite of `halts(P, P)`', 'Run D on itself', 'D halts exactly when it does not halt', 'So `halts` cannot exist'], 'It is a proof by contradiction.');
tf('Because of the halting problem, you can never prove that a given program stops.', false, 'Many single programs are easy to prove. What cannot exist is one method that works for all of them.');
topic('P, NP and NP-complete', 'Sort famous problems');
mc('Which of these is NP-hard?', 'Longest simple path', ['Shortest path', 'Sorting', 'Minimum spanning tree'], 'It contains Hamiltonian path. The others have fast algorithms.');
mc('What does it mean for a problem to be in NP?', 'A proposed answer can be checked quickly', ['It is proven to have no polynomial algorithm', 'It can only be solved by guessing', 'It needs exponential memory'], 'NP does not stand for "not polynomial". All problems in P are in NP too.');
topic('Reductions', 'Direction errors are the whole lesson');
mc('You want to show that your problem X is hard. What do you do?', 'Reduce a known hard problem to X', ['Reduce X to a known hard problem', 'Reduce X to sorting', 'Find a slow algorithm for X'], 'If X were easy, the known hard problem would be easy too.');
mc('You reduce X to SAT. What have you shown?', 'X is no harder than SAT', ['X is at least as hard as SAT', 'X is NP-complete', 'X cannot be solved quickly'], 'It means that a SAT solver can solve X.');
topic('Amortized analysis', 'Growth strategies compared');
mc('A vector grows by 100 slots each time it is full. What do n pushes cost in total?', 'O(n²)', ['O(n)', 'O(n log n)', 'O(1)'], 'There are n/100 copies of growing size. Doubling instead gives O(n) in total.');
tf('"Amortized O(1)" means O(1) on average over random inputs.', false, 'No randomness is involved. It averages over a worst-case sequence of operations.');
topic('Approximation and pseudo-polynomial time', 'Explains a common paradox');
mc('Knapsack has an O(n·W) algorithm. Why is it still NP-complete?', 'W takes only about log W bits to write', ['The algorithm gives wrong answers for large W', 'n and W cannot both be large', 'It needs too much memory'], 'Measured by input size, W is exponential. That is pseudo-polynomial time.');
mc('A vertex cover algorithm has approximation ratio 2. The best cover has 10 vertices. What is the worst it can return?', '20', ['12', '10', '100'], 'It is never more than twice the best.');

floor('compression', 'Compression');
topic('Entropy', 'Small sums with exact answers');
mc('A has probability 1/2, B and C have 1/4 each. What is the entropy in bits per symbol?', '1.5', ['1', '2', '3'], '½·1 + ¼·2 + ¼·2 = 1.5.');
mc('Why can no lossless compressor shrink every file?', 'There are fewer short files than long ones', ['Compression always adds a header', 'Some files are already stored in pure binary', 'Computers round the sizes up'], 'Pigeonhole: two files would have to share one compressed form.');
topic('Run-length and delta encoding', 'Encode by hand');
mc('Run-length encode `AAAABBA` as count-letter pairs.', '`4A2B1A`', ['`5A2B`', '`4A3B`', '`A4B2A`'], 'Each run is coded separately, so the last A gets its own pair.');
mc('Delta-encode `100 103 101 101`.', '`100 +3 -2 0`', ['`100 +3 +1 +1`', '`100 103 -2 0`', '`0 +3 +1 +1`'], 'Keep the first value, then store each change from the one before.');
tf('Run-length encoding never makes a file bigger.', false, '`ABAB` becomes `1A1B1A1B`, which is twice as long.');
topic('Huffman coding', 'Greedy build gives exact totals');
mc('Frequencies are A:5, B:2, C:1, D:1. Which two does Huffman merge first?', 'C and D', ['A and B', 'A and D', 'B and C'], 'It always merges the two smallest.');
mc('Why must Huffman codes be prefix-free?', 'So the bits can be decoded without separators', ['So that all the codes end up with the same length', 'So the file can be sorted', 'So rare symbols get short codes'], 'If 0 and 01 were both codes, 01 could be read in two ways.');
mc('A Huffman tree merges piles of 1, 1, 2 and 5. How many bits does the whole message take?', '15', ['9', '13', '18'], 'Each merge adds its total: 2 + 4 + 9 = 15. One fixed 2-bit code per symbol would take 18.');
topic('LZ77 and dictionaries', 'Overlapping copies are a nice trap');
mc('What does `ab` + (back 2, copy 4) decode to?', '`ababab`', ['`abab`', '`abba`', '`abababab`'], 'The copy reads bytes it has just written, so it may overlap itself.');
mc('Which data gains most from LZ77?', 'HTML with many repeated tags', ['A file that is already encrypted', 'A JPEG photo', 'Random bytes'], 'It replaces repeats with back-references. The others have almost no repeats.');
topic('How DEFLATE combines them', 'Two stages in a fixed order');
order('Order gzip’s path from text to file.', ['Find repeats with LZ77', 'Count the literals, lengths and distances', 'Build Huffman codes from the counts', 'Write the coded bits'], 'LZ77 removes repeats. Huffman then gives short codes to what is common.');
mc('Should a web server gzip its PNG images?', 'No, they are already compressed', ['Yes, PNG stores raw pixels', 'Yes, but only the large ones', 'No, gzip would lose quality'], 'PNG uses DEFLATE inside. Save gzip for HTML, CSS and JavaScript.');
topic('Lossy compression', 'JPEG steps order well');
order('Order the steps of JPEG.', ['Split the image into 8×8 blocks', 'Turn each block into frequencies', 'Round off the high frequencies', 'Huffman-code the result'], 'Only the rounding step loses information.');
mc('Why does text look fuzzy in a low-quality JPEG?', 'Sharp edges need the high frequencies it drops', ['JPEG stores fewer pixels', 'Text is drawn first and the image is laid over it', 'Black cannot be stored exactly'], 'What is left over rings around the edges as halos.');
