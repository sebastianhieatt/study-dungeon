// More questions for the topics in cs2.js.
at('hashing', 'What makes a good hash');
mc('You flip one bit of the input. What should a well-mixing hash do?', 'Flip about half of the output bits',
  ['Flip exactly one output bit', 'Leave the output unchanged', 'Flip every output bit'], 'This is the avalanche effect. It sends similar keys far apart.');
mc('A contest judge has tests built to slow down `std::unordered_map<int, int>`. What fixes it?', 'A custom hash with a random seed',
  ['Reserving more buckets', 'Using `long long` keys', 'Inserting the keys in sorted order'], 'The attacker can no longer predict which keys collide.');
tf('FNV-1a is a good choice for checking that a download was not tampered with.', false, 'It is fast but easy to fool. Use a cryptographic hash such as SHA-256.');

at('hashing', 'Open addressing and Robin Hood hashing');
mc('Why is open addressing often faster than chaining in practice?', 'Probes read neighbouring memory',
  ['It never has collisions', 'It needs no hash function', 'Its table is always half the size'], 'A chain follows a pointer for each item, which may miss the cache every time.');
bug('This linear-probing lookup can run forever. Tap the line that should change.', `int find(Key k) {
    int i = hash(k) % size;
    while (table[i].key != k)
        i = (i + 1) % size;
    return i;
}`, 3, 'It must also stop at an empty slot, which means the key is not there.');

at('hashing', 'Cuckoo hashing');
mc('A cuckoo insert keeps kicking keys around in a circle. What is the fix?', 'Pick new hash functions and rebuild',
  ['Delete the oldest key', 'Store the key in a linked list', 'Wait for a slot to become free'], 'It is rare while the table is at most about half full.');
tf('Cuckoo hashing gives a worst-case bound on lookups, not just an average one.', true, 'A key has two possible homes, so two reads always settle it.');
mc('What can a cuckoo filter do that a plain Bloom filter cannot?', 'Delete items',
  ['Give exact answers', 'Store the original keys', 'Work without hashing'], 'It stores small fingerprints that can be removed again.');

at('hashing', 'Rolling hashes and Rabin-Karp');
order('Order one slide of a Rabin-Karp window.', ['Subtract the leaving character’s term', 'Multiply by the base', 'Add the new character', 'Compare with the pattern’s hash'], 'That is a fixed amount of work, however long the window is.');
bug('This substring hash sometimes comes out negative. Tap the line at fault.', `long long get(int l, int r) {
    long long cut = h[l] * pw[r - l] % M;
    long long d = h[r] - cut;
    return d % M;
}`, 4, 'In C++ the remainder of a negative number is negative. Use `(d % M + M) % M`.');
mc('Why do contest solutions hash with two different moduli?', 'A false match must then fool both',
  ['One modulus is for letters, one for digits', 'It doubles the speed', 'It avoids all multiplication'], 'The chance of a collision becomes tiny.');

at('hashing', 'Consistent hashing');
mc('On a hash ring, which server owns a key?', 'The next one clockwise',
  ['The one with the lowest number', 'The one with the fewest keys', 'The nearest in either direction'], 'So a new server takes keys from only one neighbour.');
mc('Servers sit at 10, 40 and 70 on a ring of 100. A key hashes to 85. Who gets it?', 'The server at 10', ['The server at 70', 'The server at 40', 'Nobody'], 'Going clockwise from 85 wraps past 100 to 10.');
mc('With consistent hashing, 5 servers become 6. About what share of the keys move?', 'One sixth', ['Five sixths', 'A half', 'All of them'], 'The new server takes its fair share, and everything else stays put.');

at('hashing', 'HyperLogLog');
mc('Why does HyperLogLog split the hashes into many buckets?', 'One bucket alone is far too noisy',
  ['So it can list the items later', 'To keep the items sorted', 'So two threads can write at once'], 'A single lucky hash could double the estimate. Averaging many buckets smooths that out.');
tf('Merging two HyperLogLog counters gives a good count of the union.', true, 'Take the larger value in each bucket. Items seen by both do not count twice.');

at('random', 'Las Vegas vs Monte Carlo');
mc('Why does picking a random pivot protect quicksort?', 'No fixed input is slow for every choice',
  ['Random pivots are always the median', 'It removes the need to compare', 'It makes the array shorter'], 'An attacker cannot prepare a bad input without knowing the random choices.');
mc('An algorithm guesses, checks its answer exactly, and repeats until the check passes. Which kind is it?', 'Las Vegas',
  ['Monte Carlo', 'Deterministic', 'Greedy'], 'The answer is always right. Only the number of tries is random.');
tf('Running a Monte Carlo test again with new random choices can lower its error.', true, 'Independent errors multiply, so the chance of all of them failing drops fast.');

at('random', 'Fisher-Yates shuffle');
order('Order one step of Fisher-Yates, working from the end.', ['Take the last unshuffled position i', 'Pick a random j from 0 to i', 'Swap items i and j', 'Move i down by one'], 'Each item ends up in each position with equal chance.');
mc('How long does Fisher-Yates take for n items?', 'O(n)', ['O(n log n)', 'O(n²)', 'O(log n)'], 'One swap per position. Sorting by random keys would cost O(n log n).');
mc('How many orders can a fair shuffle of 4 items give?', '24', ['16', '4', '256'], '4! = 24. Swapping with any index makes 256 paths, and 256 does not divide evenly by 24.');

at('random', 'Reservoir sampling');
bug('This keeps one random item from a stream, but not fairly. Tap the faulty line.', `int pick, n = 0;
void add(int x) {
    n++;
    if (randint(1, 10) == 1) pick = x;
}`, 4, 'Item n must be kept with probability 1/n: `randint(1, n) == 1`.');
mc('Why use reservoir sampling on a tiny device?', 'It needs memory only for the sample',
  ['It finishes before the stream ends', 'It compresses each reading', 'It needs no random numbers'], 'The length of the stream need not be known in advance.');
mc('You keep 5 items and only 3 have arrived so far. What is in the sample?', 'All 3', ['None yet', 'One of the 3 at random', 'Copies that fill 5 slots'], 'The first k items always go in.');

at('random', 'Quickselect');
mc('Which C++ function does quickselect for you?', '`std::nth_element`', ['`std::sort`', '`std::lower_bound`', '`std::partition`'], 'It also falls back to a safe method if the pivots go badly.');
mc('What does quickselect guarantee about the rest of the array when it ends?', 'Smaller items left of k, larger ones right',
  ['The whole array is sorted', 'The array is unchanged', 'The left part is sorted and the right part is not'], 'That makes it handy for "the 10 smallest, in any order".');
tf('Median-of-medians makes quickselect O(n) in the worst case.', true, 'It picks a pivot that is good enough every time, but with a large constant.');

at('random', 'Treaps');
mc('Which two operations are enough to build everything else in a treap?', 'Split and merge', ['Push and pop', 'Find and union', 'Hash and compare'], 'Insert is a split and two merges. Range operations work the same way.');
mc('What does an implicit treap use in place of a key?', 'The sizes of its subtrees',
  ['The memory address of each node', 'A hash of each value', 'The time of insertion'], 'Position is worked out from sizes, so inserting in the middle shifts nothing.');
bug('This check for a valid max-heap treap has one wrong line. Tap it.', `bool ok(Node* t) {
    if (!t) return true;
    Node *l = t->l, *r = t->r;
    if (l && l->key > t->key) return false;
    if (r && r->key > t->key) return false;
    if (l && l->pri > t->pri) return false;
    if (r && r->pri > t->pri) return false;
    return ok(l) && ok(r);
}`, 5, 'Keys on the right must be larger, so that test should be `r->key < t->key`.');

at('random', 'Miller-Rabin primality');
mc('One round of Miller-Rabin misses a composite with probability at most 1/4. After 10 rounds?', 'At most about 1 in a million',
  ['At most 1 in 40', 'About 1 in 40, since 4 × 10 = 40', 'Exactly zero'], '4¹⁰ = 1,048,576.');
tf('If Miller-Rabin says "composite", the number is certainly composite.', true, 'It has found a proof. Only the answer "probably prime" can be wrong.');
bug('This modular multiply is wrong for large 64-bit numbers. Tap the faulty line.', `using u64 = uint64_t;
u64 mulmod(u64 a, u64 b, u64 m) {
    return a * b % m;
}`, 3, 'The product overflows before `%`. Use `(__int128)a * b % m`.');

at('random', 'Where randomness comes from');
mc('A bug appears only in some runs of your simulation. What helps you repeat it?', 'Logging the seed and using it again',
  ['Switching to a hardware source', 'Calling the generator twice', 'Seeding with the current time'], 'A seeded generator replays the same sequence exactly.');
match('Match each source to its use.', [['`std::mt19937`', 'A repeatable simulation'], ['`random_bytes()` in PHP', 'A secret token'], ['`esp_random()`', 'Hardware noise on a chip']], 'Secrets need a source that cannot be predicted from its output.');
tf('Seeing enough outputs of `mt19937` lets someone predict the rest.', true, 'Its internal state can be rebuilt from 624 outputs.');

at('parsers', 'The pipeline');
match('Match each stage to its output.', [['Lexer', 'A list of tokens'], ['Parser', 'A syntax tree'], ['Compiler', 'Code for a machine']], 'An interpreter skips the last step and runs the tree or the bytecode.');
tf('Python compiles your source to bytecode before running it.', true, 'So do PHP and Java. A virtual machine then runs the bytecode.');
mc('Which stage would report a missing closing bracket?', 'The parser', ['The lexer', 'The virtual machine', 'The linker'], 'Each bracket is a fine token on its own. Only the structure is wrong.');

at('parsers', 'Tokenizing');
bug('This number lexer drops part of its input. Tap the faulty line.', `int number() {
    int v = 0;
    while (isdigit(s[i]))
        v = s[i++] - '0';
    return v;
}`, 4, 'Earlier digits are overwritten. It should be `v = v * 10 + (s[i++] - \'0\')`.');
mc('Why did `vector<vector<int>>` fail to compile before C++11?', '`>>` was read as a shift operator',
  ['Vectors could not be nested', '`int` had to be `long`', 'The name was too long'], 'Maximal munch took both characters as one token. People wrote `> >`.');
tf('A lexer usually throws comments and spaces away.', true, 'Then the parser never has to think about them.');

at('parsers', 'Grammars');
mc('With `factor = NUMBER | "(" expr ")" | "-" factor`, is `--5` allowed?', 'Yes, `factor` can repeat itself',
  ['No, only one sign is allowed', 'No, it needs brackets', 'Only with a space between the signs'], 'The minus rule applies twice: `-` factor, then `-` factor again.');
mc('In `if a if b x else y`, to which `if` do most languages attach the `else`?', 'The nearest one, `if b`',
  ['The first one, `if a`', 'Both of them', 'Neither: it is an error'], 'This is the "dangling else". The grammar alone allows both readings.');
mc('In `term { "+" term }`, what do the braces mean in EBNF?', 'Zero or more times', ['Exactly once', 'At most once', 'At least twice'], 'A single `term` on its own is a valid expression too.');

at('parsers', 'Recursive descent');
order('Order the calls a recursive descent parser makes for `(7)`.', ['`expr()`', '`term()`', '`factor()` sees the bracket', '`expr()` again, for the inside', '`expect(\')\')`'], 'Each grammar rule is one function, and brackets lead back to the top rule.');
bug('This gives 2 for `10 - 5 - 3`, but also gives 8 for `10 - 5 + 3 - 6`. Tap the faulty line.', `while (peek() == '+' || peek() == '-') {
    next();
    char op = peek();
    double r = term();
    v = (op == '+') ? v + r : v - r;
}`, 3, 'The operator is already consumed, so `op` holds the next digit. Use `char op = next();`.');
tf('Real compilers such as Clang use hand-written recursive descent.', true, 'GCC, V8 and Go do too. It makes good error messages easy.');

at('parsers', 'Pratt parsing');
mc('`+` has binding power 1 and `*` has 3. While parsing the right side of `*`, you meet `+`. What happens?', 'The loop stops and returns',
  ['`+` takes the right side first', 'It reports an error', 'The two are merged'], '`+` binds less tightly than the current minimum, so the product is finished first.');
mc('How does a Pratt parser make an operator right-associative?', 'It gives the right side a slightly lower power',
  ['It reads the input backwards', 'It adds hidden brackets in the lexer', 'It parses the line twice and keeps the second result'], 'Then the same operator can be picked up again inside the right operand.');
mc('What does `2 ^ 2 ^ 3` give if a parser wrongly treats `^` as left-associative?', '64', ['256', '12', '512'], '(2²)³ = 64. The usual reading is 2^(2³) = 256.');

at('parsers', 'Tree-walking interpreters');
out('What does this log?', `const ev = n => typeof n === 'number' ? n
  : n[0] === '+' ? ev(n[1]) + ev(n[2])
  : ev(n[1]) * ev(n[2]);
console.log(ev(['*', 2, ['+', 3, 4]]));`, '14', ['10', '24', '9'], 'Each node evaluates its children first: 2 × (3 + 4).');
mc('How does a tree-walker run a `while` loop?', 'With a loop in the host language',
  ['By copying the body once per pass', 'By jumping to a bytecode address', 'By turning it into recursion in the source'], 'It evaluates the condition node, then the body node, again and again.');
mc('An inner function reads a variable of the function around it. Which structure makes that work?', 'A chain of environments',
  ['A list of tokens', 'The operand stack', 'The grammar’s start rule'], 'Each scope links to the one that encloses it.');

at('parsers', 'Bytecode virtual machines');
match('Match each machine to its style.', [['Java’s JVM', 'Stack machine'], ['Lua', 'Register machine'], ['x86 processor', 'Real hardware, not a VM']], 'WebAssembly and Python are stack machines too. Lua and PHP’s engine use registers.');
bug('`ADD` gives wrong results in this VM. Tap the faulty line.', `case OP_PUSH:
    stack[sp++] = code[pc++]; break;
case OP_ADD:
    stack[sp-1] += stack[sp];
    sp--; break;
case OP_HALT:
    return stack[sp-1];`, 4, 'The top item is at `sp-1`, so this reads past the stack. Do `sp--` first, then add.');
mc('Why is bytecode faster to run than walking a syntax tree?', 'It is one flat array, read in order',
  ['It skips all the calculations', 'It is stored in the registers', 'It runs on the graphics chip'], 'Walking a tree means following a pointer for each node.');

at('errors', 'Why bits flip');
match('Detect and resend, or correct on the spot?', [['A sensor read over I2C', 'Detect, then read again'], ['A probe far out in space', 'Correct without asking'], ['ECC memory in a server', 'Correct single flips as you read']], 'Correction costs more extra bits, so use it when asking again is impossible or too slow.');
mc('Which of these can flip a stored bit without anyone touching the device?', 'A cosmic ray hitting RAM',
  ['Reading the same byte twice', 'Low screen brightness', 'A very long file name'], 'It is rare, but large servers see it often enough to use ECC memory.');
mc('TCP gets a damaged packet. What does it rely on?', 'The sender transmitting it again',
  ['Repairing the bits from parity', 'Guessing from nearby packets', 'The user reloading the page'], 'TCP detects errors with a checksum and lets the missing data be sent again.');

at('errors', 'Parity');
out('What does this print?', `unsigned x = 0xB2;   // 1011 0010
int p = 0;
while (x) { p ^= x & 1; x >>= 1; }
std::cout << p;`, '0', ['1', '4', '8'], 'There are four 1s, an even number, so the XOR of all bits is 0.');
tf('A parity bit tells you which bit was flipped.', false, 'It says only that an odd number of bits changed. Hamming codes can locate the bit.');
mc('What does the serial setting `8E1` mean?', '8 data bits, even parity, 1 stop bit',
  ['8 errors allowed in 1 second', '8 bytes, encrypted, 1 channel', '81 bits per frame'], '`8N1` is the same without the parity bit.');

at('errors', 'Checksums');
mc('Why does Fletcher keep two sums?', 'The second one depends on the order',
  ['One is a backup of the other', 'One is for odd bytes, one for even', 'So the total never overflows'], 'The second adds up the running totals, so an early byte counts more often than a late one.');
out('What does this print?', `int a = 0, b = 0;
for (int x : {1, 2, 3}) { a += x; b += a; }
std::cout << a << ' ' << b;`, '6 10', ['6 6', '6 14', '3 10'], 'a goes 1, 3, 6 and b adds those up: 1 + 3 + 6 = 10. Reversed input would give b = 14.');
mc('What does Luhn’s algorithm on card numbers always catch?', 'One mistyped digit',
  ['Every swap of two digits', 'A stolen card', 'A card that has expired'], 'It also catches most swaps of neighbours, but not 09 and 90.');

at('errors', 'CRC');
mc('In CRC arithmetic, what is "addition" of bits?', 'XOR', ['OR', 'AND', 'Normal addition with a carry'], 'The message is divided as a polynomial whose coefficients are bits, so nothing carries.');
mc('Your CRC never matches the sensor’s, though the polynomial is right. What else should you check?', 'The initial value',
  ['The supply voltage', 'The length of the wires', 'The compiler version'], 'Datasheets list both. Starting from 0xFF or 0x00 gives different results.');
mc('Which damage is a CRC sure to catch?', 'A burst shorter than the CRC',
  ['Any change at all', 'A change by someone who updates the CRC', 'Two messages that were swapped whole'], 'That makes it a good fit for noisy wires, where errors come in bursts.');

at('errors', 'Hamming codes');
mc('Where do the parity bits sit in Hamming(7,4)?', 'Positions 1, 2 and 4', ['Positions 5, 6 and 7', 'Positions 1, 3 and 5', 'Positions 2, 4 and 6'], 'Powers of two. Each covers the positions whose number contains that power.');
mc('All three parity checks pass. What do you conclude?', 'Probably no bit flipped',
  ['Bit 7 flipped', 'Bit 0 flipped', 'All the bits flipped'], 'The failing checks add up to 0, which means no error. Three or more flips could still hide.');
mc('What does one extra overall parity bit add to a Hamming code?', 'It can detect double errors',
  ['It can correct double errors', 'It doubles the data size', 'It speeds up decoding'], 'This is SECDED: single error correction, double error detection.');

at('errors', 'Reed-Solomon in one page');
mc('Reed-Solomon sends n = 10 symbols for k = 6. How many known-missing symbols can it recover?', '4', ['2', '6', '10'], 'Any k correct ones rebuild the data, so up to n − k may be missing.');
mc('What is the idea behind Reed-Solomon?', 'A polynomial is fixed by enough of its points',
  ['Each byte is sent three times and the majority wins', 'Every error has a unique sound', 'Bits are stored in two places'], 'Two points fix a line. In the same way, k points fix a polynomial of degree k − 1.');
tf('A QR code at level H can survive more damage than one at level L.', true, 'Level H recovers about 30%, and level L about 7%. The price is a bigger code.');

at('errors', 'Gray code');
out('What does this print?', `for (int n = 0; n < 4; n++)
    std::cout << (n ^ (n >> 1)) << ' ';`, '0 1 3 2', ['0 1 2 3', '0 2 3 1', '0 1 3 4'], 'In binary that is 00, 01, 11, 10: one bit changes each time.');
mc('Which list is in Gray code order?', '`00 01 11 10`', ['`00 01 10 11`', '`00 11 01 10`', '`11 00 10 01`'], 'Neighbours differ in one bit, and so do the last and the first.');
mc('A plain binary encoder is read while it moves from 3 to 4. What might it report?', 'Any value from 0 to 7',
  ['Only 3 or 4', 'Always 0', 'Only an odd number'], '011 to 100 changes all three bits, and they do not change at the same instant.');

at('crypto', 'XOR and the one-time pad');
mc('Which is not required for a one-time pad to be unbreakable?', 'A key with no zero bytes',
  ['A truly random key', 'A key as long as the message', 'A key that is used just once'], 'A random key may contain anything, zeros included.');
mc('How does a stream cipher such as ChaCha20 avoid huge keys?', 'It stretches a short key into a long keystream',
  ['It encrypts only the first block and sends the rest as it is', 'It sends the key with the message', 'It compresses the key'], 'The message is then XORed with that keystream.');
tf('XOR encryption with a short repeating key is unbreakable.', false, 'The repeats leave patterns that are easy to find. Only a random key used once is unbreakable.');

at('crypto', 'Cryptographic hash functions');
mc('A hash has 64 bits. After about how many random tries do you expect a collision?', '2³²', ['2⁶⁴', '2⁸', '2⁶³'], 'This is the birthday bound: 2 to the power n/2.');
mc('Which of these should you not use for signatures any more?', 'SHA-1', ['SHA-256', 'BLAKE3', 'SHA-512'], 'SHA-1 and MD5 have practical collisions.');
mc('What does a salt do for stored passwords?', 'Gives equal passwords different hashes',
  ['Makes each hash shorter', 'Lets you decrypt the hash later', 'Hides the user’s name'], 'So one prepared table cannot crack many accounts at once.');

at('crypto', 'Modular arithmetic toolkit');
out('What does this print?', `long long a = 3, e = 5, n = 7, r = 1;
while (e) {
    if (e & 1) r = r * a % n;
    a = a * a % n;
    e >>= 1;
}
std::cout << r;`, '5', ['1', '3', '15'], '3⁵ = 243 = 34·7 + 5. Squaring needs only about log₂ e steps.');
mc('When does `a` have an inverse modulo n?', 'When a and n share no factor',
  ['When a is smaller than n', 'When n is even', 'Always, unless a is 1'], 'gcd(a, n) must be 1. For example, 2 has no inverse modulo 4.');
mc('What is φ(7·11)?', '60', ['77', '18', '76'], '(7 − 1)(11 − 1) = 60.');

at('crypto', 'Diffie-Hellman key exchange');
mc('p = 11, g = 2. Alice’s secret is 3 and Bob sends 5. What is the shared secret?', '4', ['8', '10', '15'], '5³ = 125 = 11·11 + 4.');
order('Order a Diffie-Hellman exchange.', ['Agree on public p and g', 'Each side picks a secret number', 'Each side sends g to that power', 'Each side raises what it got to its own secret'], 'Both end with g^(ab), which never crosses the wire.');
tf('An eavesdropper who sees p, g, g^a and g^b can easily work out g^(ab).', false, 'That would need a discrete logarithm, which is infeasible for large numbers.');

at('crypto', 'RSA with tiny numbers');
mc('n = 33 and e = 3. What is the ciphertext of m = 4?', '31', ['12', '64', '7'], '4³ = 64, and 64 mod 33 = 31.');
mc('φ = 20 and e = 3. What is d?', '7', ['17', '6', '13'], '3 × 7 = 21, which is 1 mod 20.');
mc('Someone manages to factor n. What can they do?', 'Compute the private key',
  ['Only read old messages', 'Change the public key', 'Nothing without the password'], 'The factors give φ(n), and φ(n) gives d.');
tf('Textbook RSA encrypts the same message to the same ciphertext each time.', true, 'An attacker can test guesses that way. Real RSA adds random padding.');

at('crypto', 'Digital signatures');
order('Order signing and checking a message.', ['Hash the message', 'Sign the hash with the private key', 'Send the message and the signature', 'Hash the received message', 'Check it with the public key'], 'Signing the short hash is quicker than signing the whole message.');
mc('What can an HMAC not prove to an outsider?', 'Which of the two parties wrote it',
  ['That the message is unchanged', 'That the writer knew the key', 'That the hash matches'], 'Both sides hold the same key, so either could have made it.');
mc('What does a digital signature not give you?', 'Secrecy', ['Proof of who signed', 'Proof that nothing changed', 'A check anyone can do'], 'The message itself stays readable. Encrypt it as well if it must be private.');

at('crypto', 'Merkle trees');
order('Order the building of a Merkle tree.', ['Split the data into blocks', 'Hash each block', 'Hash pairs of hashes', 'Repeat until one root is left'], 'The root stands for all of the data.');
mc('A tree has 8 blocks. How many sibling hashes are in one proof?', '3', ['7', '8', '4'], 'log₂ 8 = 3, one for each level.');
mc('You trust only a file’s Merkle root. What does that let you do?', 'Check each block as it arrives, from anyone',
  ['Rebuild the file from the root', 'Read blocks you do not have', 'Change a block without being noticed'], 'BitTorrent uses this to accept pieces from strangers.');

at('distributed', 'The fallacies');
mc('Which assumption is safe when a program spans two machines?', 'Messages may be lost',
  ['Latency is zero', 'Both clocks agree', 'Bandwidth is unlimited'], 'The other three are classic fallacies.');
mc('A call across the network takes 20 ms. You make 100, one after another. What is the simplest improvement?', 'Ask for all 100 in one request',
  ['Use a faster processor', 'Retry each call twice', 'Compress each reply'], 'The waiting adds up to 2 seconds. Latency, not computing, is the cost.');
tf('No reply within a second proves that the other machine has crashed.', false, 'It may be slow, or a message may be lost. From outside they look the same.');

at('distributed', 'Idempotency and retries');
mc('Which HTTP method is not meant to be idempotent?', 'POST', ['GET', 'PUT', 'DELETE'], 'Sending a POST twice may create two things.');
mc('Delays double from 1 second: 1, 2, 4… How long is the fifth wait?', '16 s', ['5 s', '10 s', '32 s'], '1, 2, 4, 8, 16. Add jitter on top.');

at('distributed', 'Logical clocks');
mc('Vector clocks {A:2, B:1} and {A:1, B:3}: what do they tell you?', 'The events were concurrent',
  ['The first happened before the second', 'The second happened before the first', 'One of the clocks is broken'], 'Each is ahead in one place, so neither saw the other.');
mc('Why are wall-clock times unreliable for ordering events on two machines?', 'Clocks drift and can jump backward',
  ['Time stamps are always text', 'Servers have no clocks', 'Time zones cannot be stored'], 'A correction over the network can even move a clock back.');
mc('A Lamport clock is at 6 when the node sends a message. What stamp does it carry?', '7', ['6', '0', '12'], 'Sending is an event, so the counter goes up first.');

at('distributed', 'The CAP theorem');
tf('A system spread over data centres can choose to never have partitions.', false, 'Networks fail. The choice is what to give up while they do.');
mc('A partition splits a CP system. A client reaches the smaller side. What happens?', 'The request is refused',
  ['It gets possibly stale data', 'The partition is repaired first', 'Both sides accept writes'], 'It would rather give no answer than a wrong one. An AP system would answer.');
mc('What does PACELC add to CAP?', 'Even without a partition, latency trades against consistency',
  ['A third kind of failure', 'A proof that all three can be had if the network is fast enough', 'A way to have all three'], 'Waiting for more copies to agree takes time.');

at('distributed', 'Consensus and Raft');
order('Order a Raft election.', ['A follower hears nothing for a while', 'It becomes a candidate', 'It asks the others for votes', 'A majority says yes', 'It becomes leader for this term'], 'The random timeout usually lets one node get there first.');
mc('When is a Raft log entry committed?', 'When a majority has stored it',
  ['As soon as the leader writes it', 'When every node has stored it', 'After a fixed delay'], 'Any later leader needs a majority too, so the two groups overlap and the entry survives.');

at('distributed', 'CRDTs');
out('What does this log?', `const merge = (a, b) => Object.fromEntries(
  [...new Set([...Object.keys(a),
               ...Object.keys(b)])]
  .map(k => [k,
    Math.max(a[k] ?? 0, b[k] ?? 0)]));
const m = merge({ x: 2 }, { x: 1, y: 5 });
console.log(m.x + m.y);`, '7', ['8', '6', '5'], 'The larger count wins for each node: x is 2 and y is 5.');
mc('What is the danger of "last writer wins"?', 'One of two edits silently disappears',
  ['The copies never agree', 'It needs a central server', 'Merging takes exponential time'], 'It is simple, and fine when losing an edit does not matter.');
tf('CRDT copies reach the same state even if updates arrive in a different order.', true, 'The merge is commutative, so order does not matter.');

at('computability', 'Turing machines');
mc('What does the Church-Turing thesis say?', 'A Turing machine can compute whatever any computer can',
  ['Turing machines are the fastest computers', 'Every problem can be solved, given enough time and memory', 'Computers will become intelligent'], 'It is about what can be computed, not about speed.');
tf('A true regular expression can check that brackets are balanced to any depth.', false, 'It has only a fixed number of states and cannot count without limit.');
mc('Strictly speaking, a real laptop is what kind of machine?', 'A finite-state machine with a huge number of states',
  ['A Turing machine with an endless tape and one head', 'A machine with a single state', 'Not a machine in the mathematical sense'], 'Its memory is finite. In practice we treat it as a Turing machine.');

at('computability', 'Turing completeness in odd places');
mc('Which of these is Turing complete?', 'Conway’s Game of Life', ['A bubble-level app', 'A JPEG file', 'A fixed multiplication table'], 'Its simple rules can simulate any computer, given enough space.');
mc('Why do compilers limit how deep templates may expand?', 'Some expansions would never end',
  ['Deep templates are illegal C++', 'Each level needs its own file', 'Templates must fit in the cache'], 'Templates are Turing complete, so the compiler cannot always tell in advance.');
tf('A language without any loops or recursion can still be Turing complete because it has `if`.', false, 'Branching alone always ends. It also needs some way to repeat, and unlimited storage.');

at('computability', 'The halting problem');
mc('What does Rice’s theorem rule out?', 'A perfect checker for what programs do',
  ['Checking the syntax of a program', 'Running a program for ten steps', 'Proving one given program correct'], 'Any non-trivial question about behaviour is undecidable in general.');
mc('D does the opposite of what `halts(P, P)` predicts. What happens with `D(D)`?', 'Either prediction turns out wrong',
  ['It halts after one step', 'It loops forever, and `halts` says so', 'The compiler rejects it'], 'If it halts it must loop, and if it loops it must halt. So `halts` cannot exist.');
mc('Why do type checkers reject some programs that would run fine?', 'Exact answers are impossible, so they play safe',
  ['They check the comments too', 'They test each program on one input', 'They run each program once and reject the slow ones'], 'A checker must err on one side: reject good programs or miss bad ones.');

at('computability', 'P, NP and NP-complete');
match('Match each class to its meaning.', [['P', 'Solvable in polynomial time'], ['NP', 'Answers can be checked in polynomial time'], ['NP-complete', 'In NP, and as hard as anything in NP']], 'Whether P equals NP is still open.');
mc('Someone finds a polynomial algorithm for SAT. What follows?', 'P = NP',
  ['Only SAT becomes easy', 'P ≠ NP', 'Nothing until it is tested'], 'Each NP problem can be turned into SAT, so all of them become easy.');
mc('A contest problem looks NP-complete, but n ≤ 20. What do you try?', 'Dynamic programming over subsets',
  ['A greedy choice, taking the best item first', 'Giving up', 'Sorting the input twice'], '2²⁰ is about a million, which is small enough.');

at('computability', 'Reductions');
tf('If A reduces quickly to B and B is easy, then A is easy.', true, 'Turn A into B and solve B.');
mc('"This is just shortest path on states (node, keys held)." What have you done?', 'Reduced your problem to a known one',
  ['Proved your problem is NP-complete', 'Found an approximation', 'Used amortized analysis'], 'You can now use Dijkstra or breadth-first search on those states.');
order('Order a proof that problem X is NP-hard.', ['Pick a known NP-hard problem A', 'Turn any instance of A into one of X', 'Show the conversion is quick', 'Show both have the same answer'], 'A fast solver for X would then solve A.');

at('computability', 'Amortized analysis');
mc('A vector doubles when full, starting at 1 slot. How many copies do 8 pushes cause?', '7', ['8', '28', '64'], 'It copies 1, 2 and 4 items when it grows: 7 in total, less than one per push.');
mc('What does the potential method do?', 'Cheap steps save up credit for costly ones',
  ['It skips the costly steps when it finds the average', 'It measures electric power', 'It picks the luckiest input'], 'The saved credit pays for each resize in advance.');
tf('One `push_back` can take O(n) time even though it is amortized O(1).', true, 'The push that triggers a resize copies everything. A hard real-time loop may care.');

at('computability', 'Approximation and pseudo-polynomial time');
mc('Knapsack with n = 100 and W = 10¹⁸. Is the O(n·W) table practical?', 'No, it is far too large',
  ['Yes, 100 is small', 'Yes, with a faster computer', 'No, but only because n is even'], 'The cost grows with the value of W, not its number of digits.');
order('Order the greedy 2-approximation for vertex cover.', ['Find an edge with no end chosen', 'Choose both of its ends', 'Drop all edges they touch', 'Repeat until no edge is left'], 'Any cover needs at least one end of each edge you picked, so you use at most twice as many.');
mc('Which method gives no promise about how good its answer is?', 'Simulated annealing',
  ['The greedy 2-approximation for vertex cover', 'Exact dynamic programming', 'Trying all the possibilities'], 'It is a heuristic. It often works well, but nothing is guaranteed.');

at('compression', 'Entropy');
mc('A fair coin has an entropy of 1 bit per flip. What about a coin that always lands heads?', '0 bits', ['1 bit', '2 bits', '½ bit'], 'You learn nothing from a result you already knew.');
mc('Why does zipping an encrypted file not help?', 'It looks random, so nothing is predictable',
  ['Encrypted files are read-only until you enter the key', 'The zip program lacks the key', 'It is already as small as a hash'], 'Compress first, then encrypt.');
mc('Eight symbols are equally likely. How many bits per symbol does any lossless code need on average?', '3', ['1', '4', '8'], 'log₂ 8 = 3.');

at('compression', 'Run-length and delta encoding');
out('What does this log?', `const f = s => s.replace(/(.)\\1*/g,
  (run, c) => run.length + c);
console.log(f('AAAB'));`, '3A1B', ['A3B1', '4A', '3AB'], 'Each run becomes its length and its character.');
mc('A varint stores 7 bits per byte. How many bytes does 300 need?', '2', ['1', '3', '4'], 'One byte reaches 127, and two bytes reach 16,383.');

at('compression', 'Huffman coding');
mc('The codes are A = 0, B = 10, C = 11. What does `010110` say?', 'ABCA', ['ABAC', 'ACBA', 'ABCB'], 'Read 0, 10, 11, 0. No separators are needed.');
bug('This should add up the size of a Huffman-coded message. Tap the faulty line.', `long long bits = 0;
while (pq.size() > 1) {
    long long a = pq.top(); pq.pop();
    long long b = pq.top();
    bits += a + b;
    pq.push(a + b);
}`, 4, 'The second item is never removed. Add `pq.pop();` after reading it.');

at('compression', 'LZ77 and dictionaries');
mc('How can LZ77 write `aaaaaaaa` (8 letters)?', '`a` + (back 1, copy 7)', ['`a` + (back 7, copy 1)', '`8a`', '`aa` + (back 8, copy 6)'], 'The copy reads letters it has just written.');
mc('DEFLATE’s window is 32 KB. What does that limit?', 'How far back a reference can point',
  ['The size of the file that it can compress', 'The number of symbols', 'The length of file names'], 'Repeats further apart than that are not found.');
mc('Why choose LZ4 over gzip for a live log stream?', 'It is much faster',
  ['It makes smaller files', 'It can repair errors', 'It encrypts the data'], 'It uses back-references alone and skips the Huffman stage.');

at('compression', 'How DEFLATE combines them');
mc('What does the Huffman stage add after LZ77?', 'Short codes for the common symbols and lengths',
  ['It finds longer repeats', 'It adds check bits that can repair a damaged file', 'It splits the file into blocks'], 'Some literals, lengths and distances turn up much more often than others.');
mc('What gives Brotli an advantage on small web pages?', 'A built-in dictionary of common web text',
  ['It drops unneeded HTML', 'It sends images as text', 'It removes words that readers are likely to skip'], 'It can refer to common phrases before they have appeared in the page.');
match('Match each format to what it uses.', [['ZIP and PNG', 'DEFLATE'], ['LZ4', 'LZ77-style matches only'], ['JPEG', 'Frequencies, rounding, then Huffman']], 'The first two are lossless, and JPEG is lossy.');

at('compression', 'Lossy compression');
match('What does each format throw away?', [['JPEG', 'Fine detail in high frequencies'], ['MP3', 'Sounds masked by louder ones'], ['Video', 'Whole frames, kept as changes']], 'Each hides its losses where people notice them least.');
mc('What does the quality slider of a JPEG control?', 'How harshly frequencies are rounded',
  ['The number of pixels', 'The number of colours on screen', 'The size of the 8×8 blocks'], 'Harsher rounding leaves more zeros, which compress well.');
tf('Saving sensor readings as a lossy file is fine if you will compute with them later.', false, 'The lost detail cannot be recovered and would skew the results.');

// A few more for the broader topics.
at('hashing', 'What makes a good hash');
mc('A table has 23 slots for 23 keys from a perfect random hash. Is a collision likely?', 'Yes, it is almost certain', ['No, since each key has its own slot', 'Only if the keys are similar', 'Only if the table has a prime size'], 'This is the birthday effect: collisions start long before the table is full.');
at('hashing', 'Open addressing and Robin Hood hashing');
mc('Why keep an open-addressing table well below full?', 'Probe runs get very long near 100%', ['Empty slots are faster to write', 'The hash function needs free memory', 'Keys would be stored out of order'], 'Many tables grow at a load of about 70 to 90%.');
at('hashing', 'Rolling hashes and Rabin-Karp');
mc('How long does one slide of the window take, for a pattern of length m?', 'O(1)', ['O(m)', 'O(log m)', 'O(m²)'], 'Drop one character, shift, add one. That is the whole point.');
at('hashing', 'HyperLogLog');
mc('About how much memory does a HyperLogLog need to count billions of visitors within about 1%?', 'About 12 KB', ['About 12 MB', 'About 12 GB', 'About 12 bytes'], 'It stores one small number for each of 16 384 buckets.');
at('random', 'Fisher-Yates shuffle');
out('The random picks are fixed here. What does this print?', `a = [1, 2, 3]
picks = [0, 0]        # for i = 2, then 1
for i, j in zip([2, 1], picks):
    a[i], a[j] = a[j], a[i]
print(a)`, '[2, 3, 1]', ['[3, 2, 1]', '[1, 2, 3]', '[3, 1, 2]'], 'After the first swap it is [3, 2, 1], then the first two swap.');
at('random', 'Reservoir sampling');
order('Order one step of keeping k items from a stream.', ['Read item number i', 'Pick a random j from 1 to i', 'Check whether j is at most k', 'If so, replace slot j'], 'Item i stays with probability k/i.');
at('random', 'Quickselect');
mc('A bad pivot is chosen every time. How slow is quickselect then?', 'O(n²)', ['O(n)', 'O(n log n)', 'O(log n)'], 'Each step removes just one item. Random pivots make this very unlikely.');
at('random', 'Where randomness comes from');
bug('An attacker can guess these tokens. Tap the faulty line.', `function newToken() {
  const n = Math.random();
  return n.toString(36).slice(2);
}`, 2, '`Math.random` is predictable. Use `crypto.getRandomValues`.');
at('parsers', 'Tokenizing');
out('What does this print?', `import re
src = "x1 = 42+y"
print(len(re.findall(r"\\w+|[=+]", src)))`, '5', ['4', '6', '9'], 'x1, =, 42, + and y. Spaces are skipped.');
at('parsers', 'Grammars');
mc('A grammar gives two different trees for `1 - 2 - 3`. What is it called?', 'Ambiguous', ['Recursive', 'Incomplete', 'Regular'], 'One tree gives −4 and the other 2, so the meaning is unclear.');
at('parsers', 'Pratt parsing');
order('Order how a Pratt parser reads `1 + 2 * 3`.', ['Read 1', 'See `+` and parse its right side', 'Read 2', 'See `*`, which binds tighter', 'Read 3'], 'So 2 * 3 is grouped before the plus is built.');
at('parsers', 'Bytecode virtual machines');
bug('This VM never moves past a jump that is not taken. Tap the line where a step is missing.', `case JUMP_IF_FALSE:
    if (!pop()) ip = code[ip];
    else { }
    break;`, 3, 'When the jump is not taken, the address must still be skipped: `ip++`.');
at('parsers', 'Tree-walking interpreters');
mc('How does a tree-walker often carry out a `return` inside nested loops?', 'It throws a special exception', ['It deletes the rest of the tree', 'It restarts the function', 'It runs the loops to their end'], 'That leaves all the nested calls at once. The function call catches it.');
at('errors', 'Parity');
mc('Data is 3 rows and 3 columns, with a parity bit for each row and column. One bit flips. What can you do?', 'Find it and fix it', ['Notice it, but not find it', 'Nothing, it goes unseen', 'Fix it only in the last row'], 'The failing row and the failing column cross at the bad bit.');
at('errors', 'Checksums');
bug('Swapped bytes go unnoticed. Tap the line to change so that order counts.', `uint8_t a = 0, b = 0;
for (int i = 0; i < n; i++) {
    a += data[i];
    b += data[i];
}`, 4, 'In Fletcher the second sum adds up the first: `b += a`.');
at('errors', 'CRC');
mc('How does the receiver check a CRC?', 'Computes it again and compares', ['Decrypts it with a key', 'Adds up all of the bits', 'Asks the sender for it twice'], 'In many protocols, running it over data plus CRC must give 0.');
at('errors', 'Hamming codes');
mc('How many parity bits does a Hamming code need for 11 data bits?', '4', ['3', '5', '11'], '2⁴ = 16 must be at least 11 + 4 + 1.');
at('errors', 'Gray code');
mc('What is the Gray code of 6 (binary 110)?', '`101`', ['`110`', '`111`', '`011`'], '110 ^ 011 = 101.');
at('crypto', 'XOR and the one-time pad');
out('What does this print?', `m = 0b1100
k = 0b1010
c = m ^ k
print(bin(c), bin(c ^ k))`, '0b110 0b1100', ['0b1000 0b1010', '0b1110 0b1100', '0b110 0b1010'], 'XOR with the same key again brings the message back.');
at('crypto', 'Cryptographic hash functions');
mc('Which function is made for storing passwords?', 'Argon2', ['SHA-256', 'CRC32', 'FNV-1a'], 'It is slow and uses much memory on purpose, which makes guessing costly.');
at('crypto', 'Modular arithmetic toolkit');
mc('How many multiplications does fast exponentiation need for a^1024?', '10 squarings', ['1023 multiplications', '512 squarings', '100 multiplications'], '1024 = 2¹⁰.');
bug('This fast power gives wrong results. Tap the faulty line.', `def power(a, e, m):
    r = 1
    while e:
        if e & 1: r = r * a % m
        a = a * 2 % m
        e >>= 1
    return r`, 5, 'The base must be squared: `a * a % m`.');
at('crypto', 'RSA with tiny numbers');
mc('n = 33 and d = 7. What is the message for ciphertext c = 2?', '29', ['14', '2', '31'], '2⁷ = 128, and 128 − 3 · 33 = 29.');
at('crypto', 'Digital signatures');
mc('Why sign the hash of a file and not the file itself?', 'Signing is slow, and a hash is short', ['The hash hides the content of the file', 'A file cannot be turned into numbers', 'The hash proves who owns the file'], 'Changing one byte changes the hash, so the signature still covers everything.');
at('distributed', 'The fallacies');
order('Order how one order gets placed twice.', ['The client sends the order', 'The server saves it', 'The reply is lost', 'The client times out', 'The client sends it again'], 'An idempotency key lets the server spot the second one.');
at('distributed', 'Idempotency and retries');
bug('A retry can charge the customer twice. Tap the line to change.', `async function pay(order) {
  const key = crypto.randomUUID();
  await charge(order.total, key);
}`, 2, 'A new key is made on each try. Make it once per order and save it with the order.');
at('distributed', 'Logical clocks');
mc('Vector clocks {A:2, B:1} and {A:2, B:3}: how are the events related?', 'The first happened before the second', ['The second happened before the first', 'They were concurrent', 'They are the same event'], 'Each entry of the first is at most that of the second.');
at('distributed', 'Consensus and Raft');
mc('How many nodes does a Raft cluster need to survive 3 failures?', '7', ['4', '5', '6'], 'A majority of 7 is 4, and 7 − 3 = 4 are left.');
at('distributed', 'CRDTs');
mc('How does a CRDT counter support both plus and minus?', 'With two grow-only counters', ['With one counter that may shrink', 'With a lock on one server', 'With a clock on each update'], 'The value is the sum of additions minus the sum of removals.');
at('computability', 'P, NP and NP-complete');
mc('Which of these problems is known to be in P?', 'Shortest path in a map', ['Travelling salesman', 'Boolean satisfiability', 'Graph colouring with 3 colours'], 'Dijkstra solves it fast. The other three are NP-hard.');
at('computability', 'The halting problem');
mc('A tool runs your program for 10 seconds and it has not stopped. What do you know?', 'Nothing certain about whether it stops', ['That it runs forever', 'That it stops within an hour', 'That it has an endless loop somewhere'], 'It might stop one second later.');
at('computability', 'Amortized analysis');
mc('A vector doubles when full. About how many copies do n pushes cause in total?', 'Fewer than 2n', ['About n²', 'About n · log n', 'Exactly n for each push'], '1 + 2 + 4 + … + n is less than 2n.');
at('computability', 'Approximation and pseudo-polynomial time');
mc('Greedy set cover takes which set next?', 'The one that covers the most uncovered items', ['The smallest one that is left over', 'The one with the fewest new items in it', 'A random one among the remaining sets'], 'It is not always optimal, but it is never worse than about ln n times.');
at('compression', 'Entropy');
mc('Which string has the lowest entropy per letter?', '`AAAAAAAB`', ['`ABABABAB`', '`ABCDABCD`', '`ABCDEFGH`'], 'One letter is nearly certain, so each letter tells you little.');
at('compression', 'Run-length and delta encoding');
out('What does this print?', `d = [100, 3, -2, 0]
for i in range(1, len(d)):
    d[i] += d[i - 1]
print(d)`, '[100, 103, 101, 101]', ['[100, 103, 98, 100]', '[100, 3, 1, 1]', '[101, 101, 103, 100]'], 'Decoding a delta list is a running sum.');
at('compression', 'Huffman coding');
order('Order the building of a Huffman code.', ['Count each symbol', 'Take the two rarest', 'Join them into one node', 'Repeat until one tree is left', 'Read the codes from root to leaf'], 'Rare symbols end up deep, so they get long codes.');
at('compression', 'LZ77 and dictionaries');
out('What does this print?', `s = "ab"
back, n = 2, 5
for _ in range(n):
    s += s[-back]
print(s)`, 'abababa', ['ababab', 'abaabaa', 'abbbbbb'], 'Copying one letter at a time lets a match overlap itself.');

// ---- Third batch: at least 8 questions per topic ----
at('hashing', 'What makes a good hash');
mc('Python, Rust and PHP seed their string hash with a random value at start-up. What does that stop?', 'Attackers making keys that all collide',
  ['Hash values too large for memory', 'Strings longer than the table', 'Keys being stored twice by mistake in the same bucket'],
  'Without knowing the seed, nobody can work out a set of keys that land in one bucket.');
tf('A hash for a table should be slow, so that it cannot be attacked.', false, 'Tables want speed. A random seed stops attacks; slowness is only wanted for password hashes.');

at('hashing', 'Open addressing and Robin Hood hashing');
mc('Linear probing, size 8, `k % 8`. Key 5 sits in slot 5 and 13 in slot 6. Deleting 5 leaves a tombstone. How does a lookup for 13 go?', 'From slot 5, finding it in slot 6',
  ['Slot 5, where it stops and says missing', 'Straight to slot 6', 'Slot 13, past the end of the table'],
  'The tombstone tells the lookup to keep going. An empty slot there would have stopped it early.');
tf('Robin Hood hashing evens out how far keys sit from their home slots.', true, 'The key further from home wins the slot, so no key ends up much worse off than the rest.');

at('hashing', 'Cuckoo hashing');
mc('Plain cuckoo hashing with two tables works well up to about what load?', '50%',
  ['10%', '90%', '100%'], 'Past that, inserts start kicking in long loops. Buckets with 4 slots each push it past 90%.');
mc('How do bucketed cuckoo tables reach over 90% full?', 'Each slot can hold up to 4 keys',
  ['They use one hash function', 'They never kick keys out', 'They keep the keys of each slot in linked lists'],
  'Each key still has only two places, but each place has room for several keys, so kicks are rarely needed.');
tf('A cuckoo insert can fail even when the table still has free slots.', true, 'The kicks can go round in a loop. The table is then rebuilt with new hash functions.');

at('hashing', 'Rolling hashes and Rabin-Karp');
out('What does this log?', `const B = 10, M = 7;
let h = 0;
for (const d of [3, 1, 4]) h = (h * B + d) % M;
console.log(h);`, '6', ['4', '0', '314'], '314 mod 7 = 6. Taking the remainder at each step gives the same answer as at the end, with small numbers.');
mc('rsync looks for matching blocks in a changed file. What lets it test every offset cheaply?', 'A rolling hash of each window',
  ['A SHA-256 of the whole file', 'Sorting the bytes of both files', 'Comparing the file sizes'],
  'Sliding the window one byte costs O(1). A strong hash then confirms the matches.');

at('hashing', 'Consistent hashing');
mc('Which of these use consistent hashing?', 'Cassandra and DynamoDB',
  ['A single `std::unordered_map`', 'The Linux file system', 'A JPEG encoder'], 'Both spread keys over many machines that come and go.');
mc('Servers sit at 20, 50 and 80 on a ring of 100. The one at 50 is removed. Which keys move?', 'Keys 21 to 50, to the server at 80',
  ['Every key on the ring', 'Keys 51 to 80, to the server at 20', 'Only the key at exactly 50'],
  'A key belongs to the next server clockwise. Only the keys the removed server owned need a new home.');
tf('Without virtual nodes, a few servers on a ring can get very uneven shares.', true, 'Random points leave gaps of very different sizes. Many points per server smooth that out.');

at('hashing', 'HyperLogLog');
mc('Which Redis commands use HyperLogLog?', '`PFADD` and `PFCOUNT`',
  ['`SET` and `GET`', '`LPUSH` and `LPOP`', '`ZADD` and `ZRANGE`'], 'PF honours Philippe Flajolet, who invented the method.');
tf('HyperLogLog can list the items it has counted.', false, 'It keeps one small maximum per bucket. The items themselves are never stored.');

at('random', 'Las Vegas vs Monte Carlo');
mc('Which of these is a Monte Carlo algorithm?', 'Miller-Rabin testing',
  ['Randomized quicksort', 'Fisher-Yates shuffling', 'Quickselect with random pivots'], 'Its time is fixed, and it can be wrong with small probability. The others are always right.');
mc('A Monte Carlo test is wrong with probability 1/4. About how many independent runs bring the error below one in a million?', '10',
  ['4', '100', '1,000,000'], '4¹⁰ is about a million, so (1/4)¹⁰ is about one in a million.');
tf('A Las Vegas algorithm can give a wrong answer if it is unlucky.', false, 'Las Vegas is always right. Only its running time depends on luck.');

at('random', 'Fisher-Yates shuffle');
mc('Why is `rand() % n` a poor way to pick a random index?', 'It favours small numbers unless n divides the range',
  ['It can return numbers above n', 'It always returns the same number', 'It is slower than sorting the whole range and picking one'],
  'If RAND_MAX + 1 is not a multiple of n, the low remainders come up a little more often.');
tf('`std::shuffle` with a good generator gives every order the same chance.', true, 'It runs Fisher-Yates with a uniform pick at each step.');

at('random', 'Reservoir sampling');
mc('Reservoir sampling with k = 1: item 4 arrives. With what probability does it replace the current pick?', '1/4',
  ['1/2', '1/3', '1'], 'Item i is kept with probability k/i. That leaves every item seen so far with the same chance.');
tf('Reservoir sampling needs the length of the stream in advance.', false, 'That is the point of it: it works on a stream of unknown length, in O(k) memory.');

at('random', 'Quickselect');
mc('You need the median of a million numbers, once. What is fastest on average?', 'Quickselect',
  ['Sorting them first', 'A binary search', 'Building a skip list'], 'Expected O(n), against O(n log n) for sorting.');
out('What does this print?', `#include <algorithm>
std::vector<int> v{9, 4, 7, 1, 8};
auto mid = v.begin() + 2;
std::nth_element(v.begin(), mid, v.end());
std::cout << v[2];`, '7', ['4', '1', '8'], 'Sorted, the list is 1 4 7 8 9. `nth_element` puts the right value at index 2 without sorting the rest.');

at('random', 'Treaps');
mc('Sorted keys are put one by one into a plain binary search tree. What shape results?', 'A chain, like a linked list',
  ['A perfectly balanced tree', 'A tree two levels deep', 'A heap ordered by key, with priorities ignored'], 'Each key goes to the right of the last. A treap’s random priorities avoid this.');
tf('An implicit treap can reverse a range of positions in O(log n).', true, 'Split out the range, flip a lazy "reversed" flag on its root, and merge it back.');
mc('In a max-heap treap, a node has priority 90 and its new child has 95. What happens?', 'The child is rotated above it',
  ['Their keys are swapped', 'The child is deleted', 'Nothing at all'], 'A rotation fixes the heap order and keeps the keys in search-tree order.');

at('random', 'Miller-Rabin primality');
mc('Why does Miller-Rabin on 64-bit numbers need `__int128` or a careful multiply?', '`a · b mod n` overflows 64 bits',
  ['Primes need 128 bits to store', 'The bases are larger than 64 bits', 'Division is undefined in 64 bits'],
  'Two numbers below 2⁶⁴ can multiply to almost 2¹²⁸ before the remainder is taken.');
mc('For a prime p and any a not divisible by p, what does Fermat’s little theorem say?', 'a^(p−1) ≡ 1 (mod p)',
  ['a^p ≡ 0 (mod p)', 'a^(p+1) ≡ 1 (mod p)', 'a · p ≡ 1 (mod p)'], 'Miller-Rabin builds on this, and also checks the square roots of 1 along the way.');
out('What does this print?', `using ll = long long;
ll pw(ll a, ll e, ll m) {
  ll r = 1;
  for (a %= m; e; e >>= 1, a = a * a % m)
    if (e & 1) r = r * a % m;
  return r;
}

std::cout << pw(2, 560, 561) << ' ';
std::cout << pw(2, 10, 11);`, '1 1', ['0 1', '1 0', '2 1'], 'Both pass the Fermat test, but 561 = 3 · 11 · 17 is a Carmichael number. Fermat alone cannot tell.');

at('random', 'Where randomness comes from');
mc('Which JavaScript call is right for making a session token?', '`crypto.getRandomValues()`',
  ['`Math.random()`', '`Date.now()`', '`performance.now()`'], '`Math.random()` is a fast PRNG whose state can be worked out. Tokens need a CSPRNG.');
mc('When is the ESP32-S3’s `esp_random()` truly random?', 'When Wi-Fi or Bluetooth is on',
  ['Only in deep sleep', 'Only straight after a reset', 'Always, with no conditions'], 'The radio supplies the noise that feeds the hardware generator.');

at('parsers', 'The pipeline');
mc('Which stage turns `x = 42;` into IDENT, EQUALS, NUMBER, SEMICOLON?', 'The lexer',
  ['The parser', 'The interpreter', 'The code generator'], 'The lexer turns characters into tokens. The parser then works out their structure.');
mc('What does a JSON parser build from the text it reads?', 'A tree of objects, arrays and values',
  ['A list of machine instructions', 'A hash of the whole file', 'A flat list of characters'], 'Nesting in the text becomes nesting in the tree.');
tf('PHP compiles each script to bytecode before running it.', true, 'Like Python and Java, it then runs that bytecode on a virtual machine.');

at('parsers', 'Tokenizing');
mc('With maximal munch, how does C read `a-->b`?', '`a`, `--`, `>`, `b`',
  ['`a`, `-`, `->`, `b`', '`a`, `-`, `-`, `>b`', '`a`, `-->`, `b`'], 'The lexer takes the longest token it can at each point: `--` first, then `>`.');
mc('What is a token made of?', 'A type and a value',
  ['A line number alone', 'A tree of child tokens', 'A hash and a length'], 'For example, type NUMBER with value 42. Many lexers also note the position for error messages.');

at('parsers', 'Grammars');
mc('With the usual `expr`, `term` and `factor` grammar, what is `(2 + 3) * 4`?', '20',
  ['14', '24', '9'], 'The brackets send `2 + 3` back through `expr` inside a `factor`, so it is worked out first.');
tf('In the usual grammar, `2 - 3 - 4` means `2 - (3 - 4)`.', false, 'The loop in `expr` takes the terms from left to right, giving (2 − 3) − 4 = −5.');

at('parsers', 'Recursive descent');
out('What does this log?', `const t = ['2', '*', '(', '3', '+', '4', ')'];
let p = 0;
const expr = () => {
  let v = term();
  while (t[p] === '+') { p++; v += term(); }
  return v;
};
const term = () => {
  let v = factor();
  while (t[p] === '*') { p++; v *= factor(); }
  return v;
};
const factor = () => {
  if (t[p] !== '(') return Number(t[p++]);
  p++;
  const v = expr();
  p++;
  return v;
};
console.log(expr());`, '14', ['10', '9', '24'], 'The bracket makes `factor` call `expr`, which gives 7. Then 2 × 7 = 14.');
mc('Why are hand-written recursive descent parsers good at error messages?', 'Each function knows which rule failed',
  ['They read the file twice', 'They stop at the first character', 'Parser generators report nothing'], 'If `factor` expected a `)`, it can say exactly that, with the position.');
tf('In a recursive descent parser, each grammar rule usually becomes one function.', true, 'The functions call each other the way the rules refer to each other.');

at('parsers', 'Pratt parsing');
mc('`+` has binding powers {1, 2} and `*` has {3, 4}. How does `1 * 2 + 3` group?', '(1 * 2) + 3',
  ['1 * (2 + 3)', '1 + (2 * 3)', 'It is an error'], 'After `1 * 2`, the `+` binds too weakly to join the right side of `*`, so the product is finished first.');
tf('A Pratt parser needs one function for each level of precedence.', false, 'One loop with a table of binding powers handles every level.');

at('parsers', 'Tree-walking interpreters');
mc('Why is a tree-walking interpreter slow?', 'Each node costs a call and a pointer jump',
  ['It compiles the program before every line', 'It cannot use variables', 'It runs the nodes in random order'],
  'Running `a + b` means visiting three nodes scattered in memory. A bytecode loop reads a flat array instead.');
mc('Which free book builds a tree-walker in Java and then a fast VM in C?', 'Crafting Interpreters',
  ['The Art of Computer Programming', 'Clean Code', 'The Pragmatic Programmer'], 'Robert Nystrom’s book is free to read online.');

at('parsers', 'Bytecode virtual machines');
mc('Which of these uses a register VM?', 'Lua',
  ['The JVM', 'CPython', 'WebAssembly'], 'Lua, like PHP’s Zend engine, works on registers. The other three are stack machines.');
mc('Which stack code works out `2 * (3 + 4)`?', '`PUSH 2, PUSH 3, PUSH 4, ADD, MUL`',
  ['`PUSH 2, PUSH 3, MUL, PUSH 4, ADD`', '`PUSH 2, MUL, PUSH 3, ADD, PUSH 4`', '`ADD, MUL, PUSH 2, PUSH 3, PUSH 4`'],
  'Postfix order: the inner sum is finished before the multiply sees its two numbers.');

at('errors', 'Why bits flip');
mc('Which of these needs error correction, not just detection?', 'A probe sending data from deep space',
  ['A web page loaded over TCP', 'An I2C read that can be repeated', 'A file copied from a USB stick you still have'],
  'The probe’s data may take hours to arrive, and it may not be able to send again. The others can just ask again.');
tf('ECC RAM can fix a single flipped bit without the program noticing.', true, 'It stores extra check bits with every word and corrects one bad bit on each read.');
mc('A sensor on a long I2C wire sometimes returns a bad reading. What is the usual fix?', 'Check its CRC and read again',
  ['Use Reed-Solomon on every byte', 'Switch to a lossy format', 'Nothing, as wires do not flip bits'], 'A wire lets you ask again, so detection is enough.');

at('errors', 'Parity');
mc('With odd parity, which bit is added to `1100 0000`?', '1',
  ['0', '2', 'None is needed'], 'There are two 1s. Odd parity wants an odd count, so the parity bit is 1.');
out('What does this print?', `unsigned x = 0xB2;
printf("%d", __builtin_parity(x));`, '0', ['1', '4', '2'], '0xB2 is `1011 0010`, which has four 1s. The parity is even, so 0.');

at('errors', 'Checksums');
out('This runs Luhn’s check on a card number. What does it log?', `const d = [7, 9, 9, 2, 7, 3, 9, 8, 7, 1, 3];
let sum = 0;
d.reverse().forEach((x, i) => {
  if (i % 2) { x *= 2; if (x > 9) x -= 9; }
  sum += x;
});
console.log(sum % 10 === 0);`, 'true', ['false', '70', 'undefined'], 'Every second digit from the right is doubled. The total is 70, a multiple of 10, so the number passes.');
mc('Which checksum does zlib use?', 'Adler-32',
  ['CRC-8', 'SHA-256', 'Luhn'], 'Adler-32 is a Fletcher-style pair of sums: fast, and order matters.');

at('errors', 'CRC');
mc('Which CRC do Ethernet, ZIP and PNG use?', 'CRC-32',
  ['CRC-8', 'CRC-16', 'CRC-64'], 'Small sensors often use CRC-8, but files and networks use 32 bits.');
tf('A CRC can be worked out one byte at a time with a 256-entry table.', true, 'The table holds the effect of every possible byte, so each byte costs one lookup and a few XORs.');

at('errors', 'Hamming codes');
mc('Hamming(7,4) sends how many bits for every 4 data bits?', '7',
  ['4', '8', '12'], '4 data bits and 3 parity bits. That is enough to find and fix one flipped bit.');
mc('In Hamming(7,4), only check 4 fails. Which bit flipped?', 'Bit 4, which is a parity bit',
  ['Bit 7, a data bit', 'None: one check can fail by chance', 'Bit 1, the first parity bit'], 'The failed checks, read as a binary number, give the position: just 4. A flipped parity bit is found and fixed like any other.');

at('errors', 'Reed-Solomon in one page');
mc('Two points fix a line. How many correct points fix a polynomial of degree 5?', '6',
  ['5', '10', '2'], 'A degree-d polynomial needs d + 1 points. Reed-Solomon sends extra points beyond those.');
mc('Which of these uses Reed-Solomon?', 'RAID-6',
  ['TCP checksums', 'UART parity', 'HTTP gzip'], 'RAID-6 can rebuild two lost disks: two erasures.');
tf('With the same extra symbols, Reed-Solomon can recover more erasures than unknown errors.', true, 'n − k erasures, but only (n − k)/2 errors: an erasure already says where it is.');

at('errors', 'Gray code');
mc('How many bits change between the Gray codes of 7 and 8?', '1',
  ['4', '2', '0'], 'In plain binary, 0111 to 1000 changes all four bits. Gray code always changes exactly one.');
tf('The 3-bit Gray code lists every value from 0 to 7 exactly once.', true, 'It is a reordering of all eight values, not a different set.');

at('crypto', 'XOR and the one-time pad');
mc('A one-time pad key is 16 bytes. How much can it safely encrypt?', '16 bytes, once',
  ['Any length, as often as you like', '32 bytes, if you XOR twice', '16 bytes, any number of times'], 'The key must be as long as the message and never used again.');
out('What does this log?', `const m = 0b1010, k = 0b0110;
const c = m ^ k;
console.log(c, c ^ k);`, '12 10', ['10 12', '6 10', '12 6'], '1010 XOR 0110 = 1100, which is 12. XOR with the key again gives back 1010, which is 10.');

at('crypto', 'Cryptographic hash functions');
mc('Which pair has practical collision attacks?', 'MD5 and SHA-1',
  ['SHA-256 and BLAKE3', 'Argon2 and bcrypt', 'SHA-512 and SHA-256'], 'Researchers have made real colliding files for both. Use SHA-256 or BLAKE3.');
mc('A 256-bit hash gives how many bits of security against collisions?', '128',
  ['256', '64', '512'], 'The birthday bound: collisions appear after about 2^(n/2) tries.');

at('crypto', 'Modular arithmetic toolkit');
mc('Using Fermat’s little theorem, what is the inverse of 4 modulo 7?', '2',
  ['4', '3', '5'], '4⁵ mod 7 = 2, and 4 × 2 = 8 ≡ 1 (mod 7).');

at('crypto', 'Diffie-Hellman key exchange');
mc('p = 23 and g = 5. Bob’s secret is 15. What does he send?', '19',
  ['8', '2', '15'], '5¹⁵ mod 23 = 19. His secret 15 itself never leaves his machine.');
mc('Which kind of Diffie-Hellman does modern TLS mostly use?', 'X25519, on an elliptic curve',
  ['RSA with 512-bit keys', 'A one-time pad', 'MD5 with a salt'], 'The same idea on an elliptic curve gives small keys and fast maths.');
mc('What stops a man in the middle from running Diffie-Hellman with each side?', 'Certificates that sign the public values',
  ['A larger prime p', 'Picking g at random', 'Sending g^a twice'], 'Plain DH has no idea who is on the other end. A signature proves who sent the public value.');

at('crypto', 'RSA with tiny numbers');
mc('In the textbook example, e = 17 and φ = 3120. Why is d = 2753?', '17 · 2753 ≡ 1 (mod 3120)',
  ['2753 is the next prime after 17', '2753 = 3233 − 480', '17 + 2753 = 2770'], 'd is the inverse of e modulo φ. That is what makes decryption undo encryption.');

at('crypto', 'Digital signatures');
mc('What is Ed25519 used for?', 'Digital signatures',
  ['Compressing images', 'Hashing passwords', 'Encrypting disks'], 'It is the modern default for signing: fast, small keys and signatures.');
tf('Anyone with the public key can check a signature.', true, 'That is the point: only the private key can sign, but everyone can verify.');

at('crypto', 'Merkle trees');
mc('A Merkle tree has 16 leaves. How many hashes does it hold, leaves included?', '31',
  ['16', '32', '4'], '16 + 8 + 4 + 2 + 1 = 31.');
mc('Which of these uses Merkle trees?', 'BitTorrent',
  ['JPEG', 'UART', 'DNS lookups'], 'Each piece can be checked against the root as soon as it arrives, from any peer.');
tf('Changing one block of a file changes the Merkle root.', true, 'The change moves up through every hash on the path to the root.');

at('distributed', 'The fallacies');
mc('Which is one of the classic fallacies of distributed computing?', '"Latency is zero"',
  ['"Disks can fail"', '"Users make typos"', '"Code has bugs"'], 'The fallacies are things people wrongly assume. The other three are true.');
tf('A sensor posting readings over Wi-Fi to a server is already a distributed system.', true, 'Two machines, an unreliable network between them: every fallacy applies.');

at('distributed', 'Idempotency and retries');
mc('How can a MySQL table make a payment insert safe to retry?', 'A `UNIQUE` column for the idempotency key',
  ['An `AUTO_INCREMENT` id', 'A larger `VARCHAR` size', 'An index on the amount'], 'A second insert with the same key fails, so the payment is stored once.');
tf('With enough retries, "exactly once" delivery is possible over an unreliable network.', false, 'You get at-least-once delivery. Idempotency makes the repeats harmless.');

at('distributed', 'Logical clocks');
out('What does this log?', `let a = 0, b = 0;
a++;                       // a does work
const msg = ++a;           // a sends
b++;                       // b does work
b = Math.max(b, msg) + 1;  // b receives
console.log(a, b);`, '2 3', ['2 2', '1 3', '2 4'], 'A’s send gets stamp 2. B was at 1, so on receiving it moves to max(1, 2) + 1 = 3.');
mc('Why can NTP make timestamps unreliable for ordering events?', 'It can move a clock backwards',
  ['It only runs at night', 'It uses Lamport clocks', 'It rounds to whole minutes'], 'A correction can make a later event look earlier than one before it.');

at('distributed', 'The CAP theorem');
mc('Which of these is usually AP?', 'DNS',
  ['etcd', 'ZooKeeper', 'A bank ledger'], 'DNS keeps answering with cached, possibly stale records. The others refuse rather than disagree.');
mc('In PACELC, what is traded when there is no partition?', 'Latency against consistency',
  ['Availability against cost', 'Speed against memory', 'Disk space against CPU'], 'Waiting for replicas to agree keeps data consistent, but makes each request slower.');
tf('An AP system may return stale data during a partition.', true, 'It keeps answering on both sides, so one side may not have the latest writes.');

at('distributed', 'Consensus and Raft');
mc('What are the three roles of a Raft node?', 'Follower, candidate, leader',
  ['Client, server, proxy', 'Reader, writer, cache', 'Primary, backup, witness'], 'A follower that hears nothing becomes a candidate, and a candidate with a majority becomes leader.');
mc('Which project uses Raft?', 'etcd, behind Kubernetes',
  ['SQLite', 'gzip', 'The Redis HyperLogLog'], 'CockroachDB and Consul use it too.');

at('distributed', 'CRDTs');
mc('Which tools use sequence CRDTs so offline edits merge cleanly?', 'Yjs and Automerge',
  ['gzip and Brotli', 'MySQL and PHP', 'JPEG and PNG'], 'They let each copy edit on its own and merge later, in any order.');
mc('Which three properties must a CRDT merge have?', 'Commutative, associative, idempotent',
  ['Fast, small and secure', 'Ordered, locked and atomic', 'Lossy, lazy and random'], 'Then any order of merges, and any repeats, give the same result.');

at('computability', 'Turing machines');
mc('What does a Turing machine’s head do in one step?', 'Writes one cell and moves one place',
  ['Reads the whole tape at once', 'Jumps to any cell it likes', 'Deletes the whole tape'], 'Read, write, move left or right, change state: that is all.');
tf('A Turing machine’s table of rules is finite.', true, 'The tape is unbounded, but the rules are a fixed, finite list.');
mc('A Turing machine has no rule for its current state and symbol. What does it do?', 'It halts',
  ['It starts again', 'It moves right for ever', 'It picks a random rule'], 'With nothing to do, it stops. What is on the tape is then the output.');

at('computability', 'Turing completeness in odd places');
mc('Which of these is not Turing complete?', 'A plain regular expression',
  ['Conway’s Game of Life', 'Minecraft redstone', 'x86 `mov` alone'], 'A true regex is a finite automaton with no memory to write to. The others can simulate any Turing machine.');
tf('Excel with `LAMBDA` is Turing complete.', true, '`LAMBDA` allows recursion, and the sheet gives as much storage as you need.');
mc('A system is Turing complete. What follows?', 'Some programs in it may never halt',
  ['It runs faster than C', 'It cannot have bugs', 'It needs a GPU'], 'Turing completeness brings the halting problem with it.');

at('computability', 'The halting problem');
mc('A linter warns about a bug that can never happen. Why do linters do that?', 'Exact answers are undecidable, so they play safe',
  ['They run the program first', 'They ignore the code', 'Linters pick warnings at random'], 'By Rice’s theorem no tool can be exact for all programs, so it errs on the side of warning.');
tf('The halting problem says no single algorithm decides halting for every program and input.', true, 'Particular programs can still be shown to halt. Only a general method is ruled out.');

at('computability', 'P, NP and NP-complete');
mc('Sudoku of any size is in NP. Why?', 'A filled grid can be checked quickly',
  ['It can be solved quickly', 'It always has one answer', 'It only uses numbers'], 'NP is about checking a proposed answer in polynomial time, not finding one.');
tf('Finding a shortest path is NP-complete.', false, 'Dijkstra solves it in polynomial time. Longest simple path is the hard one.');

at('computability', 'Reductions');
mc('Graph 3-colouring is reduced to SAT. What does that show?', '3-colouring is no harder than SAT',
  ['SAT is no harder than 3-colouring', 'Both are in P', '3-colouring is undecidable'], 'A fast SAT solver would then solve 3-colouring. It says nothing the other way.');
mc('Why must a reduction be quick?', 'Otherwise it could do all the work itself',
  ['Slow reductions do not compile', 'B must be faster than A', 'It must fit in memory'], 'If the reduction took exponential time, solving B quickly would prove nothing about A.');
tf('To prove your problem NP-hard, you reduce your problem to SAT.', false, 'The other way round: reduce SAT, or another NP-hard problem, to yours.');

at('computability', 'Amortized analysis');
mc('A vector doubles from 1 slot. How many times does it grow during 1,000 pushes?', '10',
  ['1,000', '100', '500'], '1, 2, 4, … 512, 1024: it grows when it passes each power of two, ten times.');
mc('How is amortized cost different from average-case cost?', 'It needs no randomness',
  ['It ignores the slow steps', 'It only counts the first step', 'It assumes random input'], 'It bounds the total over any sequence of operations, even the worst.');

at('computability', 'Approximation and pseudo-polynomial time');
mc('Greedy vertex cover, with ratio 2, finds a cover of 10 vertices. What is the smallest the best cover could be?', '5',
  ['10', '2', '0'], 'The greedy answer is at most twice the best, so the best is at least 10 / 2 = 5.');
tf('An NP-hard problem can still be solved exactly when the input is small.', true, 'Exponential time is fine for n = 20. Hardness only bites as inputs grow.');

at('compression', 'Entropy');
mc('Four symbols are equally likely. What is the entropy?', '2 bits per symbol',
  ['4 bits per symbol', '1 bit per symbol', '0.25 bits per symbol'], 'log₂ 4 = 2. No lossless code can average less.');
tf('Random data compresses well with gzip.', false, 'Random data has maximum entropy, so there is nothing to squeeze out.');

at('compression', 'Run-length and delta encoding');
mc('What does `3A2B1C` decode to?', 'AAABBC',
  ['ABC', 'AAABBBC', 'AABBBC'], 'Each count says how many times the letter after it repeats.');
mc('Which formats store small numbers as varints?', 'Protobuf and SQLite',
  ['JPEG and MP3', 'CSV and HTML', 'PNG and GIF'], 'WebAssembly does too. Small numbers take one byte instead of four or eight.');

at('compression', 'Huffman coding');
mc('Huffman codes are within how much of the entropy per symbol?', '1 bit',
  ['8 bits', 'Exactly equal, always', 'Half the entropy'], 'Each code is a whole number of bits, which can waste up to one bit per symbol.');
out('What does this print?', `#include <queue>
std::priority_queue<int, std::vector<int>,
  std::greater<>> pq;
for (int f : {4, 2, 1, 1}) pq.push(f);
int bits = 0;
while (pq.size() > 1) {
  int a = pq.top(); pq.pop();
  int b = pq.top(); pq.pop();
  bits += a + b;
  pq.push(a + b);
}
std::cout << bits;`, '14', ['8', '16', '12'], 'Merges: 1 + 1 = 2, then 2 + 2 = 4, then 4 + 4 = 8. Adding the merges gives 2 + 4 + 8 = 14 bits.');

at('compression', 'LZ77 and dictionaries');
mc('Which of these uses LZ alone, with no Huffman stage?', 'LZ4',
  ['gzip', 'PNG', 'DEFLATE'], 'LZ4 and Snappy skip the entropy coding to be very fast.');
tf('An LZ77 copy may overlap the bytes it is writing.', true, 'Back 1, copy 7 repeats the last byte: a run, for free.');

at('compression', 'How DEFLATE combines them');
mc('Which HTTP header says a response body is gzipped?', '`Content-Encoding: gzip`',
  ['`Content-Type: gzip`', '`Accept: gzip`', '`Cache-Control: gzip`'], 'The browser sends `Accept-Encoding` to say what it can take, and the server answers with `Content-Encoding`.');
mc('About how much do HTML, CSS and JS often shrink with gzip or Brotli?', '70 to 80%',
  ['5%', '99.9%', 'They grow'], 'Text is full of repeats, and LZ plus Huffman removes most of them.');
tf('Zstandard and Brotli usually compress better than DEFLATE.', true, 'They are newer, with bigger windows and better entropy coding.');

at('compression', 'Lossy compression');
mc('JPEG splits an image into blocks of what size?', '8 × 8 pixels',
  ['2 × 2 pixels', '64 × 64 pixels', '1 × 1 pixel'], 'Each block goes through the discrete cosine transform on its own.');
mc('What does MP3 drop?', 'Sounds masked by louder nearby ones',
  ['Every second sample', 'All sounds above 1 kHz', 'The left channel'], 'Psychoacoustics: you would not hear them anyway.');
mc('How does video save space between full frames?', 'It sends motion and differences',
  ['It drops every other frame', 'It sends only the audio', 'It sends each frame as text'], 'Most of a frame looks like the last one, moved a little.');
