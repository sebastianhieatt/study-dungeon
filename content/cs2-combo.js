// Combined questions for CS Concepts 2: each joins two or three topics.

// ---- Hashing ----
combo(['hashing/Cuckoo', 'hashing/Open addressing']);
mc('A cuckoo table can simply empty a slot when it deletes a key. A linear-probing table cannot. Why?', 'A cuckoo lookup never stops early at a gap',
  ['Cuckoo keys are always stored twice, once per table', 'Cuckoo tables rehash everything after a delete', 'Linear probing has no way to find the key first'],
  'A cuckoo lookup reads the same two slots whatever they hold. Linear probing stops at the first empty slot, so a new gap hides keys stored after it.');
combo(['hashing/Rolling', 'hashing/What makes']);
mc('Your string solution uses two large moduli but a fixed base. Other contestants can read it and submit tests against it. What is the real fix?', 'Choose the base at random when the program starts',
  ['Add a third fixed modulus to make collisions even rarer', 'Use a larger fixed base than the size of the alphabet', 'Drop the character check after two hashes match'],
  'More moduli make accidents rare, but an attacker who knows every constant can still build a collision. A random base is hidden until the program runs.');
combo(['hashing/HyperLogLog', 'hashing/What makes']);
mc('A HyperLogLog skips the hash step and uses each user’s 64-bit id directly. The ids are 1 to 1,000. What does it estimate?', 'Far too many users',
  ['About 1,000 users, as normal', 'Slightly too few users', 'Exactly 64 users'], 'It reads a long run of leading zeros as a rare event. Small ids all start with over 50 zeros, so it guesses a huge count. The hash must spread the ids first.');
combo(['hashing/Consistent', 'hashing/HyperLogLog']);
mc('Pages are spread over 4 servers on a hash ring. Each server keeps a HyperLogLog of its visitors. How do you get the number of distinct visitors to the whole site?', 'Take the maximum of each bucket, then estimate',
  ['Add the four estimates together, as the pages differ', 'Average the four estimates, as the ring is balanced', 'Use the largest estimate, as it contains the others'],
  'The ring splits pages, not people, so one visitor can be on all four servers. Adding counts them four times. The bucket maximum ignores repeats.');

// ---- Randomized algorithms ----
combo(['random/Quickselect', 'random/Las Vegas']);
mc('You change quickselect: after 10n steps it gives up and returns the current pivot. What kind of algorithm is it now?', 'Monte Carlo: the time is fixed, the answer may be wrong',
  ['Las Vegas: the answer is always right, the time varies', 'Las Vegas: the pivot is still chosen at random each round', 'Deterministic: the number of steps no longer depends on luck'],
  'Normal quickselect is Las Vegas. The step limit fixes the time, so the risk moves from the time to the answer.');
combo(['random/Fisher-Yates', 'random/Where randomness']);
mc('A card site shuffles with a correct Fisher-Yates, but seeds `mt19937` with a 32-bit number. 52! is about 2^226. What is wrong?', 'Only 2^32 of the orders can ever come up',
  ['Nothing: the loop makes every order equally likely', 'The last card is always left in the same place', 'The shuffle now needs O(n²) time to be fair'],
  'The loop is fair only if its random numbers are. One seed gives one shuffle, so a cheat can try every seed until it matches the cards they hold.');
combo(['random/Miller-Rabin', 'random/Las Vegas']);
mc('Miller-Rabin with 5 random bases says m is composite and n is prime. How sure is each answer?', 'm is certain; n is wrong at most 1 time in 1,024',
  ['Both are wrong at most 1 time in 1,024', 'n is certain; m is wrong at most 1 time in 1,024', 'm is certain; n is wrong at most 1 time in 20'],
  'A base that exposes m is a proof. For n, each base misses a composite with chance at most 1/4, and five misses have chance (1/4)^5 = 1/1024.');
combo(['random/Treaps', 'random/Where randomness']);
bug('Keys arrive in sorted order and this treap becomes one long chain. Tap the line that causes it.', `Node* insert(Node* root, int key) {
  std::mt19937 rng(42);
  Node* n = new Node(key);
  n->priority = rng();
  auto [l, r] = split(root, key);
  return merge(merge(l, n), r);
}`, 2, 'A fresh generator with the same seed gives the same first number, so every priority is equal. The shape is then not random any more. Make the generator once.');

// ---- Parsers ----
combo(['parsers/Tokenizing', 'parsers/Grammars']);
mc('The grammar allows `x - -y`. A user types `x--y` in C and gets a syntax error. Why?', 'The lexer makes one `--` token, which fits no rule here',
  ['The grammar has no rule for a minus sign before a name', 'The parser reads it as `x - (-y)` and then runs out of tokens', 'The lexer drops the second minus as if it were a space'],
  'Maximal munch takes the longest token, so the parser gets `x`, `--`, `y`. It never sees two separate minus signs. The space is what saves the first version.');
combo(['parsers/Pratt', 'parsers/Bytecode']);
mc('A Pratt parser gives `^` a left power of 6 and a right power of 5. Which bytecode comes out for `2 ^ 3 ^ 4`?', '`PUSH 2, PUSH 3, PUSH 4, POW, POW`',
  ['`PUSH 2, PUSH 3, POW, PUSH 4, POW`', '`PUSH 4, PUSH 3, POW, PUSH 2, POW`', '`POW, POW, PUSH 2, PUSH 3, PUSH 4`'],
  'The lower right power lets the inner call take the second `^`, so it means 2 ^ (3 ^ 4). In postfix, 3 and 4 are combined first, then 2 with the result.');
combo(['parsers/Recursive', 'parsers/Grammars']);
out('This parses and evaluates `10 - 3 - 2`. What is the result?', `// expr = num [ "-" expr ]
function expr() {
  const v = num();
  if (peek() === '-') {
    next();
    return v - expr();
  }
  return v;
}`, '9', ['5', '1', '−5'], 'The rule recurses on the right, so it works out 10 - (3 - 2) = 9. Minus should group to the left: use a loop, as in `num { "-" num }`, to get 5.');
combo(['parsers/The pipeline', 'parsers/Tree-walking', 'parsers/Bytecode']);
order('A bytecode language runs `2 + 3 * 4`. Put the steps in order.', ['The lexer turns characters into five tokens', 'The parser puts `3 * 4` below the `+`', 'The compiler walks the tree and emits postfix code', 'The VM loop runs `MUL`', 'The VM loop runs `ADD`'],
  'The tree decides the grouping, and walking it children first puts `MUL` before `ADD`. A tree-walker would stop after step 2 and evaluate the tree itself.');

// ---- Errors ----
combo(['errors/Hamming', 'errors/Parity']);
mc('Hamming(7,4), with no extra parity bit. Noise flips bits 3 and 5 of one word. What does the receiver do?', 'It flips bit 6, so three bits are now wrong',
  ['It flips bits 3 and 5 back, so the word is right', 'It sees that two bits are wrong and asks again', 'It notices nothing, as two flips keep the parity'],
  'Bit 3 is 011 and bit 5 is 101. Together the failing checks read 011 XOR 101 = 110, which is 6. One overall parity bit would show that the number of flips was even.');
combo(['errors/Gray', 'errors/Parity']);
out('What does this print?', `for (int n = 0; n < 6; n++) {
  int gray = n ^ (n >> 1);
  printf("%d", __builtin_parity(gray));
}`, '010101', ['011010', '000000', '011001'], 'Each Gray step flips exactly one bit, so the count of 1s goes from even to odd and back every time. 011010 is the parity of plain binary.');
combo(['errors/CRC', 'errors/Reed', 'errors/Hamming', 'errors/Why bits']);
match('Match each problem to the scheme that suits it.', [['A noisy sensor wire, where you can read again', 'CRC'], ['A printed code with a scratch across it', 'Reed-Solomon'], ['Server RAM where one bit may flip', 'Hamming with an extra parity bit'], ['A dial read while it is between two steps', 'Gray code']],
  'If you can ask again, detection is enough. Scratches wipe whole bytes, which suits Reed-Solomon. RAM needs a fast fix for single bits.');
combo(['errors/Hamming', 'errors/CRC', 'errors/Why bits']);
mc('Each word of a packet has a Hamming code, and the whole packet has a CRC. The receiver corrects the words, then the CRC still fails. What now?', 'Some word had two or more flips: ask for it again',
  ['The CRC is out of date after a correction: ignore it', 'Every word is fixed now: work out a new CRC and go on', 'The CRC bytes must be damaged: accept the packet'],
  'Hamming fixes one flip per word and makes a double flip worse. The CRC is the check on that work, and the only safe answer is to send again.');

// ---- Crypto ----
combo(['crypto/Diffie', 'crypto/XOR']);
mc('Public: p = 11, g = 2. Alice’s secret is 3 and Bob sends her 5. She XORs the message 13 with the shared secret. What does she send?', '9',
  ['8', '5', '17'], 'The shared secret is 5^3 mod 11 = 125 mod 11 = 4. Then 13 XOR 4 is 1101 XOR 0100 = 1001, which is 9. Using Bob’s 5 as the key would give 8.');
combo(['crypto/RSA', 'crypto/Modular']);
mc('An RSA key has p = 3, q = 11 and e = 3. What is the private exponent d?', '7',
  ['11', '13', '23'], 'φ = 2 × 10 = 20, so d is the inverse of 3 mod 20: 3 × 7 = 21 ≡ 1. The answer 11 comes from using n − 1 = 32 in place of φ.');
combo(['crypto/Digital', 'crypto/Cryptographic']);
mc('A company signs the MD5 hash of each update with a strong Ed25519 key. Why is a forged update still possible?', 'One signature fits two files with the same MD5',
  ['The private key can be worked out from an MD5 hash', 'Ed25519 only accepts messages shorter than MD5', 'Anyone who has the public key can sign new files'],
  'The signature covers only the hash. Someone who prepares two files with one MD5 gets the harmless one signed, then swaps it. A chain is as strong as its weakest part.');
combo(['crypto/Merkle', 'crypto/Cryptographic']);
mc('A file has 4,096 blocks in a Merkle tree built with SHA-256. How many bytes of hashes prove that one block belongs?', '384',
  ['12', '32', '131,072'], 'log2 of 4096 is 12, so 12 sibling hashes. SHA-256 gives 256 bits = 32 bytes each, and 12 × 32 = 384. All 4,096 leaf hashes would take 131,072.');

// ---- Distributed ----
combo(['distributed/CRDTs', 'distributed/Idempotency']);
out('The network delivers the same state twice. What does this log?', `const merge = (a, b) => ({
  x: Math.max(a.x, b.x),
  y: Math.max(a.y, b.y),
});
let mine = { x: 3, y: 1 };
const theirs = { x: 2, y: 4 };
mine = merge(mine, theirs);
mine = merge(mine, theirs); // a retry
console.log(mine.x + mine.y);`, '7', ['10', '16', '4'], 'The maximum of each part gives x = 3 and y = 4. Merging again changes nothing, so retries are safe. Adding the states would give 10, then 16.');
combo(['distributed/Consensus', 'distributed/The CAP']);
mc('A 4-node Raft cluster is split into two halves of 2 nodes. Who can accept writes?', 'Neither half, as Raft picks consistency',
  ['Both halves, and they merge the logs later', 'The half that has the old leader in it', 'The half that holds its election first'],
  'A majority of 4 is 3, and no half has that. Raft stops rather than risk two different histories, so it is CP. With 5 nodes, one side would always have 3.');
combo(['distributed/Logical', 'distributed/CRDTs', 'distributed/The fallacies']);
mc('A note app uses "last writer wins" with each phone’s own clock. Phone A runs 10 minutes fast. Both edit the same note offline, B five minutes after A. What is kept?', 'A’s older edit, and B’s is dropped silently',
  ['B’s edit, as it really was written last', 'Both edits, as a CRDT never loses any data', 'Neither edit, as the app sees the conflict'],
  'A’s timestamp is 10 minutes too high, so it beats an edit made 5 minutes later. Clocks disagree. Vector clocks would show that the edits were concurrent.');
combo(['distributed/Idempotency', 'distributed/The fallacies']);
order('A payment is sent and the reply gets lost. Put the safe version in order.', ['The client makes a unique ID', 'The server charges the card and saves the ID', 'The reply is lost and the client times out', 'The client waits, then sends the same ID again', 'The server finds the ID and repeats the old reply'],
  'The client cannot tell a lost request from a lost reply, so it must retry. The ID has to exist before the first try, or the server sees two payments.');

// ---- Computability ----
combo(['computability/Reductions', 'computability/P, NP']);
mc('You find a fast way to turn any SAT problem into problem X. Then a friend finds a polynomial algorithm for X. What follows?', 'P = NP',
  ['X is easy, and SAT is still hard', 'X is NP-complete, so the friend is wrong', 'Only SAT is in P'], 'SAT reduces to X, so solving X fast solves SAT fast. Every NP problem reduces to SAT, so all of them are then in P.');
combo(['computability/Turing completeness', 'computability/The halting']);
mc('A config language gets `if`, `while` and unlimited lists. Your team wants a checker that says, for every config, whether it finishes loading. What do you tell them?', 'Impossible, unless you remove the unlimited loops',
  ['Possible, as a config is much shorter than a program', 'Impossible, even if every loop gets a fixed limit', 'Possible, if the checker runs each config first'],
  'Branches plus unlimited storage make it Turing complete, so the halting problem applies. With fixed loop limits everything finishes, and the question goes away.');
combo(['computability/Approximation', 'computability/P, NP']);
mc('Knapsack with n = 20 items and a capacity of W = 10^15. What is a good exact method?', 'Try all 2^20 subsets',
  ['The O(n·W) table, as it is polynomial', 'Greedy by value per weight', 'None: it is NP-complete'], '2^20 is about a million, which is quick. The table would need 2 × 10^16 cells. Greedy can be wrong, and NP-complete does not mean hopeless for small n.');
combo(['computability/Amortized', 'computability/The halting']);
mc('A control loop must finish each pass in 1 ms. Each pass does one `push_back`, which is O(1) amortized. Is the limit safe?', 'No, one pass may have to copy the whole vector',
  ['Yes, as every single push takes constant time', 'No, as nobody can prove that a given loop ever halts', 'Yes, as long as the input arrives in random order'],
  'Amortized bounds the total, not each step, so a resize can break the limit. Reserve the space first. The halting problem is about all programs, not this one.');

// ---- Compression ----
combo(['compression/LZ77', 'compression/Huffman', 'compression/How DEFLATE']);
order('Put the work of a DEFLATE compressor in order.', ['Look back up to 32 KB for repeated text', 'Replace repeats with distance and length pairs', 'Count how often each literal, length and distance occurs', 'Build short codes for the common ones', 'Write the codes as a bitstream'],
  'LZ77 removes repeats first. Huffman can only count what is left, so it has to come second.');
combo(['compression/Run-length', 'compression/Entropy']);
mc('A sensor logs 1000, 1001, 1002 and so on for 5,000 readings. Which plan makes the file smallest?', 'Delta encoding, then run-length encoding',
  ['Run-length encoding, then delta encoding', 'Run-length encoding alone', 'Neither, as no two readings are equal'], 'The raw values have no runs, so RLE first makes it bigger. The deltas are all +1, which is one long run. Predictable data has low entropy, even when no value repeats.');
combo(['compression/Huffman', 'compression/Entropy']);
mc('A file has 8,000 symbols: A is 1/2 of them, B is 1/4, and C and D are 1/8 each. How many bytes do the Huffman codes take?', '1,750',
  ['2,000', '8,000', '1,000'], 'The codes are 1, 2, 3 and 3 bits: 0.5 + 0.5 + 0.375 + 0.375 = 1.75 bits per symbol. 8,000 × 1.75 = 14,000 bits = 1,750 bytes. Fixed 2-bit codes take 2,000.');
combo(['compression/Lossy', 'compression/How DEFLATE', 'compression/Entropy']);
mc('A folder holds 10 MB of JPEGs and 10 MB of CSV logs. Zipping the CSV alone gives 2 MB. About how big is a zip of the whole folder?', '12 MB',
  ['4 MB', '20 MB', '2 MB'], 'JPEG already ends with Huffman coding, so its bytes look random and stay at about 10 MB. Only the CSV shrinks: 10 + 2 = 12.');

// ---- Across floors ----
combo(['hashing/What makes', 'random/Las Vegas']);
mc('An attacker sends sorted input to slow down a quicksort, and colliding keys to slow down a hash table. Which one idea stops both?', 'Make a random choice that the attacker cannot see',
  ['Use a faster function for comparing and hashing', 'Double the memory each time the input grows', 'Repeat the work and take the majority answer'],
  'A random pivot and a random hash seed do the same job: no fixed input is bad for every choice. Speed alone does not change O(n²) behaviour.');
combo(['errors/CRC', 'crypto/Digital']);
mc('A device downloads firmware. The CRC is correct, but the signature check fails. What is the most likely story?', 'Someone changed it and worked out a new CRC',
  ['Noise on the wire flipped a few of its bits', 'The device is missing the private signing key', 'The CRC polynomial was the wrong one to use'],
  'Noise would break the CRC. Anyone can compute a CRC for changed data, but a signature needs the private key, which stays with the developer. Reject the file.');
combo(['compression/Entropy', 'crypto/XOR']);
mc('You want a backup that is both small and encrypted. Which order works, and why?', 'Compress first, as encrypted data looks random',
  ['Encrypt first, as compressed data cannot be encrypted', 'Encrypt first, as the key adds patterns to compress', 'Either one, as XOR does not change the length'],
  'Good encryption hides every pattern, so the result has maximum entropy and will not shrink. Compression has to see the patterns before they are hidden.');
combo(['hashing/Consistent', 'distributed/Consensus']);
mc('Servers sit at 10, 30, 50, 70 and 90 on a ring of 0 to 99. A key is stored on the next 3 servers clockwise and a write needs a majority. The key hashes to 75, and servers 90 and 50 are down. Does a write work?', 'Yes, on servers 10 and 30',
  ['No, only one copy is reachable', 'Yes, on servers 10 and 70', 'No, two failures always stop a group of three'],
  'From 75 the ring gives 90, then wraps to 10 and 30. Server 50 does not hold this key. Two of the three copies are up, and that is a majority.');
combo(['parsers/Recursive', 'computability/Turing machines']);
mc('A regex in the formal sense cannot check that brackets match to any depth, but a small recursive descent parser can. What does the parser have that the regex lacks?', 'Memory that grows with depth: the call stack',
  ['A lexer that removes the spaces before it starts', 'The power to solve problems that are undecidable', 'A rule for each possible depth of the brackets'],
  'A finite automaton has a fixed number of states, so it loses count. Each nested call adds a stack frame that remembers one open bracket.');
combo(['random/Reservoir', 'hashing/HyperLogLog', 'random/Quickselect', 'hashing/Rolling']);
match('A huge log streams past. Match each question to the right tool.', [['Keep 100 random lines, length unknown', 'Reservoir sampling'], ['About how many different users are there?', 'HyperLogLog'], ['What is the middle value of this saved list?', 'Quickselect'], ['Where does this phrase occur?', 'Rabin-Karp']],
  'The first two need tiny memory for a stream. Quickselect finds one rank without sorting. Rabin-Karp slides a hash along the text.');
combo(['compression/Huffman', 'errors/Hamming']);
order('A probe sends a picture home and cannot send it twice. Put the steps in order.', ['Compress the picture with Huffman codes', 'Add error-correcting bits', 'Send it through the noise', 'Correct the flipped bits', 'Decode the Huffman codes'],
  'One flipped bit can shift every later Huffman code, so errors must be fixed before decoding. Compression removes useless redundancy, then the code adds useful redundancy.');

// ---- Third batch: 10 per floor ----
combo(['hashing/Consistent', 'hashing/What makes']);
mc('A hash ring places servers with a weak hash that puts similar names close together. The servers are "web1" to "web4". What goes wrong?', 'They bunch up, so one owns most keys',
  ['Keys stop being found at all', 'Every key moves whenever a server is added', 'Nothing, as the ring evens it out'],
  'A server owns the arc before it. Four servers side by side leave one of them with the huge gap behind the group. A well-mixing hash spreads them out.');
combo(['hashing/Open addressing', 'hashing/What makes']);
mc('A linear-probing table of 16 slots uses `k % 16`, and every key is a multiple of 16. What happens?', 'They all start at slot 0 and form one run',
  ['They spread evenly over the slots', 'The table refuses them', 'Each one finds a free slot at once'],
  'Every key has the same home, so each insert probes past all the others: O(n) per lookup. A hash that mixes all the bits avoids this.');
combo(['hashing/Rolling', 'hashing/Open addressing']);
mc('To find a repeated substring, every window hash of a long text goes into a hash table. A hash match turns up. What is still needed?', 'A check of the characters themselves',
  ['Nothing, as equal hashes mean equal text', 'A second table with the same hash', 'Sorting the table first'],
  'Two different windows can share a hash. The table finds candidates in O(1); comparing the text confirms them.');
combo(['hashing/Cuckoo', 'hashing/Open addressing']);
match('Match each table to its worst-case lookup.', [['Cuckoo hashing', 'At most 2 slots'], ['Linear probing', 'A long run of full slots'], ['Chaining', 'A whole bucket list'], ['Robin Hood hashing', 'Short runs, but no fixed limit']],
  'Only cuckoo hashing gives a hard limit. Robin Hood evens out the runs, but a bad case can still be long.');
combo(['hashing/Consistent', 'hashing/HyperLogLog']);
mc('Each server in a cluster keeps its own HyperLogLog of visitors. How do you count unique visitors over all servers?', 'Take the max of each bucket, then count',
  ['Add the counts together', 'Average the counts', 'Keep only the largest of the counts'],
  'Visitors seen by two servers would be counted twice by adding. A merged sketch is the sketch of the union.');
combo(['hashing/Rolling', 'hashing/What makes']);
out('What does this log?', `const B = 256, M = 101;
const h = s => [...s].reduce(
  (a, c) => (a * B + c.charCodeAt(0)) % M, 0);
console.log(h('ab'), h('ba'));`, '84 36', ['36 84', '84 84', '195 195'],
  'Each letter is multiplied by a different power of B, so order matters. Just adding the codes would give 195 for both, which mixes up anagrams.');

combo(['random/Treaps', 'random/Where']);
mc('A treap takes its priorities from `rand()` with a fixed, known seed. An attacker picks the order of the keys. What can they do?', 'Make the tree deep and slow',
  ['Read the stored keys', 'Change the stored keys', 'Nothing, as priorities are random'],
  'With the seed known, the priorities are known, so keys can be sent in an order that builds a chain. Seed from a real source of randomness.');
combo(['random/Reservoir', 'random/Fisher-Yates']);
mc('You must pick 3 songs fairly from a playlist you can read only once, from start to end, without knowing its length. Which fits?', 'Reservoir sampling',
  ['Fisher-Yates on the whole list', 'Sorting by a random key', 'Quickselect for the 3rd song'],
  'Fisher-Yates and sorting need the whole list in memory. Reservoir sampling keeps 3 songs and decides as each one passes.');
combo(['random/Quickselect', 'random/Where']);
mc('Quickselect takes pivots from `mt19937` seeded with `time(0)`. Tests built to break it run in the same second. What is the risk?', 'Known pivots can force O(n²) time',
  ['The answer is sometimes wrong', 'It uses far too much memory on big inputs', '`mt19937` cannot choose pivots'],
  'Quickselect is Las Vegas: always right, but slow on bad pivots. A guessable seed lets a test pick the worst ones.');
combo(['random/Miller-Rabin', 'random/Las Vegas']);
mc('For 64-bit numbers, Miller-Rabin with the bases 2 to 37 is proven exact. What kind of algorithm is it then?', 'Deterministic: always right, fixed time',
  ['Monte Carlo: may still be wrong', 'Las Vegas: right, but random time', 'Approximate: right most of the time, not always'],
  'With random bases it is Monte Carlo. A fixed set of bases that is proven to catch every 64-bit composite removes the luck altogether.');
combo(['random/Fisher-Yates', 'random/Las Vegas']);
mc('A shuffle places each item by guessing random slots until it finds an empty one. Which kind of algorithm is it?', 'Las Vegas: always right, random time',
  ['Monte Carlo: fixed time, may be wrong', 'Deterministic: same order every time', 'Biased: some orders come up more often'],
  'The result is always a fair shuffle, but the last items may need many guesses. Fisher-Yates does the same job in a fixed n steps.');
combo(['random/Treaps', 'random/Quickselect']);
mc('An implicit treap stores the size of every subtree. How does it find the k-th element?', 'Compare k with the left size, go one way',
  ['Partition around a random pivot', 'Sort all the elements first', 'Scan the leaves in order'],
  'Like quickselect, it goes into one side only. But the sizes are already stored, so it takes O(log n), not O(n).');

combo(['parsers/Tokenizing', 'parsers/Pratt']);
mc('A lexer without maximal munch reads `2**3` as `2`, `*`, `*`, `3`. The parser has `**` as power. What happens?', 'The second `*` has no left side: an error',
  ['It gives 8 correctly', 'It gives 6', 'It gives 2'],
  'The parser sees `*` where a number should start. Taking the longest token, `**`, fixes it in the lexer.');
combo(['parsers/Grammars', 'parsers/Bytecode']);
mc('Which stack code matches `1 - 2 - 3` under the usual left-to-right grammar?', '`PUSH 1, PUSH 2, SUB, PUSH 3, SUB`',
  ['`PUSH 1, PUSH 2, PUSH 3, SUB, SUB`', '`PUSH 3, PUSH 2, SUB, PUSH 1, SUB`', '`PUSH 1, SUB, PUSH 2, SUB, PUSH 3`'],
  'The grammar groups (1 − 2) − 3 = −4, so the first SUB runs before 3 is pushed. The second option works out 1 − (2 − 3) = 2.');
combo(['parsers/Tree-walking', 'parsers/Bytecode']);
mc('A tree-walker runs `while` with a loop in the host language. How does a bytecode VM run the same loop?', 'A conditional jump back to an earlier instruction',
  ['It calls `eval` on the loop node', 'It copies the body many times', 'It uses a `while` in the host'],
  'The compiler turns the loop into jumps: test, jump out if false, body, jump back. The VM just follows the program counter.');
combo(['parsers/Recursive', 'parsers/Grammars']);
out('This parser handles `-` by recursing on the right. What does it log?', `const t = '8-3-2'.split('');
let p = 0;
const num = () => Number(t[p++]);
const right = () => {
  const v = num();
  if (t[p] !== '-') return v;
  p++;
  return v - right();
};
console.log(right());`, '7', ['3', '13', '8'],
  'Recursing on the right groups it as 8 − (3 − 2) = 7. The usual loop would give (8 − 3) − 2 = 3.');
combo(['parsers/The pipeline', 'parsers/Tokenizing', 'parsers/Grammars']);
match('Match each broken input to the stage that rejects it.', [['`1 + $`', 'The lexer: no such token'], ['`1 + * 2`', 'The parser: tokens in a bad order'], ['`(1 + 2`', 'The parser: a missing `)`'], ['`x + 1`, x never set', 'The interpreter, while running']],
  'The lexer only knows which tokens exist, and the parser only knows the grammar. Whether a name has a value is found out when the code runs.');
combo(['parsers/Pratt', 'parsers/Tree-walking']);
mc('A Pratt parser reads `a = b = 3` with `=` right-associative. What does a tree-walker then do?', 'Set b to 3, then a to that',
  ['Set a to the old b, then set b to 3', 'Set only a', 'Report an error'],
  'Right-associative means a = (b = 3). Evaluating the inner node first gives 3, which the outer node stores in a.');

combo(['errors/Parity', 'errors/Checksums']);
mc('Two bits flip in one byte. Which notices: a parity bit, or a sum of the bytes?', 'Only the sum',
  ['Only the parity bit', 'Both of them', 'Neither of them'],
  'Two flips keep the count of 1s even, so parity misses it. The byte’s value always changes, so the sum does too.');
combo(['errors/CRC', 'errors/Why bits flip']);
mc('A sensor’s CRC check fails on one reading in a thousand. What is the right response?', 'Throw it away and read again',
  ['Fix the flipped bits using the CRC value', 'Use the reading anyway', 'Turn off the CRC check'],
  'A CRC only detects errors; it cannot fix them. Over a wire you can simply ask again.');
combo(['errors/Reed-Solomon', 'errors/Checksums']);
mc('Why can a scratched QR code not rely on a checksum instead of Reed-Solomon?', 'A checksum only says it is broken',
  ['Checksums do not work on images', 'A checksum is far larger', 'QR codes do not hold bytes'],
  'Nobody can resend a printed code, so it must be fixed on the spot. Reed-Solomon’s extra symbols rebuild the lost ones.');
combo(['errors/Hamming', 'errors/Parity']);
out('A Hamming(7,4) word sits in `code[1..7]`. XOR-ing the positions of the 1s gives the bad bit, or 0. What does this print?', `int code[8] = {0, 1, 0, 1, 1, 0, 1, 1};
int s = 0;
for (int i = 1; i <= 7; i++)
  if (code[i]) s ^= i;
printf("%d", s);`, '7', ['0', '5', '3'],
  'The 1s are at 1, 3, 4, 6 and 7, and 1 ^ 3 ^ 4 ^ 6 ^ 7 = 7. Each parity check is one bit of that number, so bit 7 flipped.');
combo(['errors/CRC', 'errors/Checksums']);
mc('Why does Ethernet use a CRC rather than a simple sum?', 'A CRC catches bursts and swaps a sum misses',
  ['A CRC is a kind of encryption', 'Sums cannot be done in hardware', 'A CRC fixes the errors it finds'],
  'Addition does not care about order, and a burst can cancel out in a sum. Polynomial division catches every burst shorter than the CRC.');
combo(['errors/Reed-Solomon', 'errors/Hamming']);
mc('ECC RAM uses a Hamming code, while CDs use Reed-Solomon. Why the difference?', 'RAM gets single bit flips; scratches wipe bytes',
  ['CDs are only read once', 'RAM cannot store extra bits', 'Reed-Solomon is too new for RAM'],
  'Hamming fixes one bit per word, which suits a stray cosmic ray. Reed-Solomon works on whole bytes, so a burst ruins only a few symbols.');

combo(['crypto/Modular', 'crypto/Diffie']);
mc('p = 13 and g = 2. Alice’s secret is 2 and Bob’s is 3. What shared secret do they get?', '12',
  ['6', '4', '8'], 'Alice sends 2² = 4 and Bob sends 2³ = 8. Then 8² = 64 and 4³ = 64, and 64 mod 13 = 12.');
combo(['crypto/RSA', 'crypto/Digital']);
mc('n = 33, e = 3 and d = 7. A hash of 5 is signed with d. What is the signature?', '14',
  ['26', '5', '10'], '5⁷ mod 33 = 14. Anyone can check it: 14³ mod 33 = 5, the hash again.');
combo(['crypto/Cryptographic', 'crypto/Merkle']);
mc('Why must a Merkle tree use a collision-resistant hash?', 'Or a fake block could match a real hash',
  ['So the tree stays balanced', 'So the proofs are shorter', 'So it runs faster'],
  'The root only vouches for the blocks if no other block can give the same hash.');
combo(['crypto/XOR', 'crypto/Cryptographic']);
mc('A homemade cipher XORs every message with SHA-256 of the key. What is wrong?', 'All messages share one keystream',
  ['SHA-256 is too slow', 'The key is too short', 'Nothing, as SHA-256 is secure'],
  'It is a reused one-time pad: XOR two ciphertexts and the key drops out. Real stream ciphers mix in a fresh nonce each time.');
combo(['crypto/Digital', 'crypto/Merkle']);
mc('An update comes with a signed Merkle root, and the file arrives in blocks. One block is damaged. What can the device do?', 'Find that block and fetch it again',
  ['Nothing until the whole file arrives', 'Repair it using the signature', 'Accept it, as the root is signed'],
  'The signature makes the root trustworthy, and each block’s proof checks it against the root on its own.');
combo(['crypto/Modular', 'crypto/RSA']);
out('What does this print?', `using ll = long long;
ll pw(ll a, ll e, ll m) {
  ll r = 1;
  for (a %= m; e; e >>= 1, a = a * a % m)
    if (e & 1) r = r * a % m;
  return r;
}

ll c = pw(65, 17, 3233);
std::cout << c << ' ' << pw(c, 2753, 3233);`, '2790 65', ['65 2790', '2790 17', '65 65'],
  'Encrypting 65 with e = 17 gives 2790. Raising that to d = 2753 gives 65 back, because e · d ≡ 1 (mod φ).');

combo(['distributed/Idempotency', 'distributed/The fallacies']);
mc('A sensor posts readings and retries when no reply comes. Some readings appear twice. What is the fix?', 'Send an id and ignore repeats',
  ['Never retry at all', 'Retry more quickly', 'Use a much longer timeout before retrying'],
  'A missing reply might mean the reply was lost, not the request. With an id, a repeat does no harm, and readings are never lost.');
combo(['distributed/Logical', 'distributed/CRDTs']);
mc('Two offline phones edit the same note. Vector clocks show the edits were concurrent. What does a sequence CRDT do?', 'Keep both, merged in a fixed order',
  ['Keep the one with the later clock time', 'Ask a leader to choose one', 'Throw both edits away'],
  'Concurrent edits are not ordered, so neither should win. The CRDT merges them the same way on every copy.');
combo(['distributed/The CAP', 'distributed/Consensus']);
mc('A 5-node Raft cluster splits into 2 and 3. A client writes to the side with 2 nodes. What happens?', 'The write cannot commit there',
  ['It commits and is merged later', 'The 2 nodes elect a leader and take it', 'Both sides accept it'],
  'Committing needs a majority, 3 of 5. The small side refuses writes: Raft picks consistency over availability.');
combo(['distributed/Idempotency', 'distributed/Consensus']);
mc('A Raft leader crashes before replying to a command. The client retries with the new leader. What stops the command running twice?', 'A request id that is checked for repeats',
  ['Raft logs never hold the same thing twice', 'New leaders drop old commands', 'Retries only go to followers'],
  'The first copy may already be committed. Raft agrees on the log, but making a retry harmless is up to the application.');
combo(['distributed/Logical', 'distributed/The fallacies']);
out('This compares two vector clocks. What does it log?', `const a = {x: 2, y: 1}, b = {x: 1, y: 3};
const le = (p, q) => Object.keys(p)
  .every(k => p[k] <= q[k]);
console.log(le(a, b), le(b, a));`, 'false false', ['true false', 'false true', 'true true'],
  'Neither clock is less than or equal to the other in every place, so the events were concurrent. Neither machine saw the other’s event.');
combo(['distributed/The CAP', 'distributed/CRDTs']);
mc('A shopping cart must take items during a partition and merge later. Which pair fits?', 'An AP system with a CRDT cart',
  ['A CP system with one leader', 'An AP system with last-writer-wins', 'A CP system with vector clocks'],
  'AP keeps both sides taking items. Last-writer-wins would quietly drop one side’s items; a CRDT set keeps them all.');

combo(['computability/Turing complet', 'computability/The halting']);
mc('CSS with HTML and user clicks has been shown to be Turing complete. What follows for a tool that predicts whether any page’s animation ever stops?', 'It cannot be exact for every page',
  ['It is easy to write', 'CSS always halts', 'It needs a GPU'],
  'Anything Turing complete inherits the halting problem. Such a tool must sometimes say "do not know", or be wrong.');
combo(['computability/P, NP', 'computability/Approximation']);
mc('Knapsack is NP-complete, but a contest gives n ≤ 100 and W ≤ 10,000. What do you do?', 'The O(n·W) DP: about a million steps',
  ['Give up, as it is NP-complete', 'Try all 2¹⁰⁰ subsets', 'Use a 2-approximation'],
  'The DP is pseudo-polynomial: fast while W is small. NP-completeness only bites when W has many digits.');
combo(['computability/Turing machines', 'computability/Reductions']);
mc('To show a system is Turing complete, people often build Conway’s Game of Life in it. What is that?', 'A reduction from a known complete system',
  ['An approximation of a Turing machine', 'A proof that it always halts', 'An amortized analysis'],
  'Life can simulate any Turing machine. If the new system can run Life, it can too.');
combo(['computability/The halting', 'computability/Reductions']);
mc('You want to prove that "does this program ever print 42?" is undecidable. Which reduction works?', 'From halting: run P(x), then print 42',
  ['From printing 42 to halting', 'From SAT to the printing question', 'From sorting to halting'],
  'If you could decide printing, you could decide whether P(x) halts. That is impossible, so printing is undecidable too.');
combo(['computability/Amortized', 'computability/Reductions']);
mc('A queue is built from two stacks: push onto one; to pop from an empty "out" stack, move everything across first. What does each operation cost, amortized?', 'O(1), as each item moves once',
  ['O(n), as a move can take n steps', 'O(log n), like a heap', 'O(n²) in total'],
  'One pop can move n items, but each item is pushed, moved and popped once. The queue problem reduces to two stacks.');
combo(['computability/Approximation', 'computability/Reductions']);
mc('Vertex cover reduces to set cover, and greedy set cover is within about ln n of the best. What does that give for vertex cover?', 'A ln n approximation, worse than the 2 known',
  ['An exact answer', 'Nothing at all', 'Proof that vertex cover is in P'],
  'Approximation carries over through the reduction. The simple greedy edge method still does better, at 2.');

combo(['compression/Entropy', 'compression/Huffman']);
mc('A has probability 1/2, B 1/4, and C and D 1/8 each. What average code length does Huffman give?', '1.75 bits per symbol',
  ['2 bits per symbol', '1.5 bits per symbol', '2.25 bits per symbol'],
  'Codes of 1, 2, 3 and 3 bits give 0.5 + 0.5 + 0.375 + 0.375 = 1.75. Every probability is a power of 1/2, so this equals the entropy.');
combo(['compression/Run-length', 'compression/Lossy']);
mc('Why does JPEG run-length encode its blocks after quantising?', 'Quantising leaves long runs of zeros',
  ['Every pixel is the same colour', 'RLE removes the noise', 'The cosine transform needs it'],
  'Most high-frequency values round to zero. Reading the block in a zigzag puts those zeros together in one long run.');
combo(['compression/LZ77', 'compression/Entropy']);
mc('A million random bytes are fed to LZ77. What happens?', 'It barely shrinks, or grows a little',
  ['It shrinks by half', 'It shrinks by about 90%, like text', 'It becomes empty'],
  'Random bytes have maximum entropy and almost no repeats to point back to.');
combo(['compression/Run-length', 'compression/Entropy']);
out('What does this log?', `const s = 'AAAABBBCCD';
let out = '';
for (let i = 0, j; i < s.length; i = j) {
  for (j = i; s[j] === s[i]; j++);
  out += (j - i) + s[i];
}
console.log(out, out.length);`, '4A3B2C1D 8', ['4A3B2C1D 10', '4A3B2C1 7', 'A4B3C2D1 8'],
  'Ten letters become eight characters. The single D costs two, so data with short runs would grow.');
combo(['compression/LZ77', 'compression/Run-length']);
out('This decodes LZ77 back-references. What does it log?', `const out = ['a', 'b', 'c'];
const copy = (back, len) => {
  for (let i = 0; i < len; i++)
    out.push(out[out.length - back]);
};
copy(3, 4);
copy(1, 2);
console.log(out.join(''));`, 'abcabcaaa', ['abcabcab', 'abcabcaa', 'abcaaa'],
  'Back 3, copy 4 runs past the original three letters and copies its own output. Back 1 then repeats the last letter: a run.');
combo(['compression/Lossy', 'compression/Entropy']);
mc('Why can a lossy format go below the entropy limit, while a lossless one cannot?', 'It changes the data to something simpler',
  ['Entropy does not apply to images', 'Lossy formats use more bits', 'It compresses everything twice'],
  'The limit holds for the exact data. Lossy formats first throw detail away, and what is left has lower entropy.');
