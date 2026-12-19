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
