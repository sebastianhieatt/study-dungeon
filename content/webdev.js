wing('webdev', 'Web Dev', 'HTTP, logins, databases and deploys');

floor('http', 'HTTP');
topic('Requests and responses', 'Message layout is fixed and orderable');
order('Order the parts of an HTTP request.', ['Request line', 'Headers', 'Blank line', 'Body'], 'A response looks the same, with a status line first.');
mc('In PHP, why does `header()` fail after an `echo`?', 'Headers must be sent before the body', ['`echo` closes the connection', 'PHP allows one output call per page', 'The browser has already left the page'], 'Output starts the body, so the headers are already gone.');
order('A static page posts a login form. Order what happens.', ['The browser sends a POST', 'The server runs the PHP script', 'PHP queries the database', 'PHP outputs HTML', 'The browser shows the HTML'], 'The browser only ever sees the output, never the PHP source.');
tf('A server remembers your last HTTP request without any extra help.', false, 'Each request stands alone. Cookies and sessions add the memory.');
topic('Methods and status codes', 'A natural matching set');
match('Match each status code to its meaning.', [['303', 'See another page'], ['401', 'Not logged in'], ['403', 'Logged in, but not allowed'], ['409', 'Conflict, such as a taken name'], ['500', 'The server broke']], '3xx is a redirect, 4xx is the client’s fault, 5xx is the server’s.');
mc('Why should a "delete" action never be a plain link?', 'Links send GET, which may be prefetched or repeated', ['Links cannot carry an ID', 'GET requests are never encrypted, even when using HTTPS', 'Browsers block links to scripts'], 'GET must be safe. Crawlers, prefetching or a refresh could trigger the delete.');
topic('Redirects and Post/Redirect/Get', 'A missing exit is a perfect bug hunt');
bug('Logged-out visitors can still fetch the secret with `curl`. Tap the line that needs an `exit` after it.', `session_start();
if (empty($_SESSION['user_id'])) {
    header('Location: /login.php');
}
echo $secret;`, 3, '`header()` does not stop the script. Without `exit`, the rest of the page is still sent.');
order('Order Post/Redirect/Get.', ['The browser sends the form with POST', 'The server saves the data', 'The server answers 303', 'The browser GETs the new page'], 'Refreshing now repeats a harmless GET, not the form.');
topic('Cookies and sessions under the hood', 'Cookie flags are easily confused');
match('Match each cookie flag to its effect.', [['`HttpOnly`', 'JavaScript cannot read it'], ['`Secure`', 'It is sent only over HTTPS'], ['`SameSite`', 'It limits sending from other sites'], ['`Path`', 'It limits which URLs receive it']], 'Set them before the session starts.');
mc('A PHP session is in use. What does the browser store?', 'Only a random session ID', ['The whole `$_SESSION` array', 'The password, encrypted', 'The database row of the user'], 'The data stays on the server. Whoever holds the ID is logged in, so guard it like a password.');
topic('Seeing it yourself in DevTools', 'Diagnosis questions suit it');
mc('You added a redirect, but the Network tab shows 200 for the POST. What is the likely cause?', 'Output was sent before the redirect', ['The cookie has expired', 'The browser cached an older copy of the form', 'The database is offline'], 'Look for an `echo` or whitespace before `<?php`, or a branch that skips the redirect.');
mc('Where in DevTools do you check a cookie’s flags?', 'The Application tab', ['The Elements tab', 'The Console tab', 'The Sources tab'], 'Delete the session cookie there and reload: you are logged out.');
mc('A login POST redirects and the Network tab clears. Which setting keeps the POST visible?', 'Preserve log', ['Disable cache', 'Throttling', 'Pretty print'], 'Then you can watch POST, 303, GET in a row.');
tf('Plain HTTP hides a form’s password if the method is POST.', false, 'The body travels as readable text. Only HTTPS encrypts it.');

floor('auth', 'Logins & web security');
topic('One script per action', 'Fail-closed logic reads well as code');
mc('What does it mean for a login to "fail closed"?', 'Anything unexpected means not logged in', ['The account is locked after a single mistake', 'The site shuts down on an error', 'The form is hidden after a failure'], 'An unknown user and a wrong password should take the same path.');
bug('This login lets a wrong password in on the next page load. Tap the line that comes too early.', `$user = find_user($_POST['name']);
$_SESSION['id'] = $user['id'];
if (!password_verify($pw, $user['hash'])) {
    redirect('/login.php');
}`, 2, 'The session is set before the check, and a redirect does not undo it. Verify first.');
topic('Guarding pages', 'Ownership checks are concrete');
bug('Any logged-in user can delete anyone’s note. Tap the faulty line.', `$me = require_login();
$sql = 'DELETE FROM note WHERE id = :id';
$stmt = $pdo->prepare($sql);
$stmt->execute([':id' => $_POST['id']]);`, 2, 'Add `AND user_id = :me`. Trusting the posted ID alone is an insecure direct object reference.');
mc('A user asks for a note that is not theirs. Why answer 404 and not 403?', '403 reveals that the note exists', ['404 is faster to send', '403 logs the user out', '404 hides the server’s address'], '"Not found" gives attackers nothing to learn.');
mc('A game form posts `use_potion=8`. How should the server handle it?', 'Delete the item, then heal only if a row went', ['Heal first, then delete the item', 'Check the item in JavaScript first', 'Trust it, because only owners can see the button'], 'The browser may ask for anything. The deleted row proves that the player owned the potion.');
topic('Session fixation and logout', 'One attack, one fix');
mc('What stops session fixation?', 'Making a new session ID at login', ['Using a longer session ID', 'Hashing the password twice', 'Logging out when the tab closes'], 'The ID the attacker planted becomes useless: `session_regenerate_id(true)`.');
order('Order a session fixation attack.', ['The attacker gets a valid session ID', 'The victim is tricked into using it', 'The victim logs in', 'The attacker uses the same ID'], 'A fresh ID at step three breaks the chain.');
topic('XSS and output escaping', 'Escaping versus prepared statements');
tf('Prepared statements protect a site from XSS.', false, 'They protect the SQL query. XSS is about output into HTML, which needs escaping.');
bug('This page can run a visitor’s script. Tap the faulty line.', `<h1>Search</h1>
<p>Results for <?= $_GET['q'] ?></p>
<a href="/">Home</a>`, 2, 'Wrap it: `htmlspecialchars($_GET[\'q\'], ENT_QUOTES)`. Echoing a URL parameter is reflected XSS.');
topic('CSRF tokens', 'Why each piece is needed');
mc('Why can an evil site not simply read your CSRF token?', 'The same-origin policy blocks it', ['The token is stored in the URL', 'Tokens are encrypted with the password', 'Browsers refuse to load other sites'], 'It can send a form to you, but it cannot read your pages.');
mc('Why compare tokens with `hash_equals` and not `===`?', 'Its timing does not leak how much matched', ['It ignores upper and lower case', 'It also checks that the user exists', 'It can compare tokens of different lengths'], '`===` stops at the first difference, which can be measured.');
topic('Brute force and account enumeration', 'No Q&A in the notes, but the rules are clear');
mc('Which login error is safest?', '"Wrong username or password"', ['"That username does not exist"', '"Password is 2 characters too short"', '"This account uses another password"'], 'The vague message does not tell attackers which usernames are real.');
mc('What is the usual defence against password guessing?', 'Limit attempts per user and per IP', ['Move the login page to a secret address', 'Ask for the password twice', 'Use POST, not GET'], 'For example, wait 15 minutes after five failures.');
topic('The OWASP Top 10 map', 'Risk-to-fix pairs match well', 'Generic risks and fixes, not one site’s report card');
match('Match each risk to its main fix.', [['Injection', 'Prepared statements'], ['Broken access control', 'Check the owner on each request'], ['Cryptographic failures', 'HTTPS and slow password hashes'], ['Vulnerable components', 'Keep versions up to date'], ['XSS', 'Escape on output']], 'These are the standard web risks, and each has a routine defence.');
mc('A server shows full PHP errors to visitors. Which OWASP risk is this?', 'Security misconfiguration', ['Injection', 'Broken access control', 'Server-side request forgery'], 'Error text can reveal paths, SQL and settings. Log it instead.');

floor('databases', 'Databases');
topic('Configuring PDO properly', 'Each option has one clear effect');
match('Match each PDO setting to its effect.', [['`charset=utf8mb4`', 'Emoji are stored correctly'], ['`FETCH_ASSOC`', 'Rows are keyed by column name only'], ['`ERRMODE_EXCEPTION`', 'Failures throw'], ['`EMULATE_PREPARES => false`', 'MySQL prepares the statement itself']], 'Set them once, in one bootstrap file.');
tf('MySQL’s older `utf8` charset can store every emoji.', false, 'It stops at three bytes per character. `utf8mb4` uses up to four.');
topic('Handling expected errors', 'A race that code alone cannot fix');
mc('Why is "SELECT, then INSERT if the name is free" not safe?', 'Two requests can both see it as free', ['SELECT locks the whole table', 'SELECT may return rows that were deleted', 'The name may contain a quote'], 'Only a `UNIQUE` constraint is checked atomically.');
mc('A duplicate username throws an exception. What should the code do?', 'Show "name taken" and rethrow anything else', ['Print the exception so the user can report it', 'Ignore all database errors', 'Delete the older account'], 'Handle the case you expect. Let real failures reach the error log.');
topic('Schema design and constraints', 'Constraints map to bad data');
match('Match each constraint to what it rejects.', [['`NOT NULL`', 'A missing value'], ['`UNIQUE`', 'A second copy'], ['`FOREIGN KEY`', 'A link to a row that does not exist'], ['`CHECK`', 'A value outside your rule']], 'Let the database reject bad data itself.');
mc('A page lists rows in a different order after a restart. Why?', 'The query has no `ORDER BY`', ['The index was deleted', 'The primary key changed', 'The rows were encrypted again'], 'Without it, SQL may return rows in any order.');
topic('Relationships and joins', 'Join results can be counted');
mc('There are 5 tools and the user has 2 favourites. `tools LEFT JOIN favourites` for that user returns how many rows?', '5', ['2', '7', '10'], 'LEFT JOIN keeps all the tools and fills in NULL where there is no favourite.');
mc('How do you store "many users like many tools"?', 'A join table with both IDs', ['A list of IDs in one text column', 'A `tool_id` column on the user', 'A copy of each tool per user'], 'A primary key on (user_id, tool_id) also prevents duplicates.');
topic('Transactions and atomic updates', 'Lost update is traceable');
mc('Health is 30. Two requests each read it, subtract 10 and write it back at the same time. What can the result be?', '20', ['10 every time', '0', '30'], 'Both read 30 and both write 20. `SET health = health - 10` fixes it.');
tf('If the server crashes in the middle of a transaction, the finished half is kept.', false, 'Nothing was committed, so all of it is rolled back.');
topic('Query count and N+1', 'Counting queries is exact');
mc('A page loads 20 enemies, then runs one query per enemy for its items. How many queries is that?', '21', ['20', '2', '400'], 'One for the list plus 20. A JOIN or `WHERE id IN (…)` needs 1 or 2.');
bug('This page is slow with many orders. Tap the line to move out of the loop.', `$orders = $db->query($allOrders);
foreach ($orders as $o) {
    $items = load_items($db, $o['id']);
    show($o, $items);
}`, 3, 'It runs one query per order. Load all the items at once and group them in PHP.');
topic('Migrations: changing a live schema', 'One rule with a clear reason');
mc('A migration has already run on the live site, and it has a mistake. What do you do?', 'Add a new migration that fixes it', ['Edit the old file and run it again', 'Delete the old file', 'Fix the table by hand and tell no one'], 'Each file runs once, in order. An edited one would never run again there.');
tf('`CREATE TABLE IF NOT EXISTS` adds new columns to a table that already exists.', false, 'It does nothing if the table exists. Use `ALTER TABLE`.');
mc('Each game player needs private copies of the starting enemies. What is the neatest way?', '`INSERT INTO … SELECT` from a template table', ['One shared table that everyone edits', 'One new database per player', 'A cookie that lists the enemies'], 'One design, one copy per player, so a fight changes only your own world.');

floor('browser', 'HTML & JavaScript');
topic('A correct HTML skeleton', 'Order and placement are checkable');
mc('What does `defer` on a script do?', 'Runs it after the HTML is parsed', ['Runs it only when the user scrolls', 'Downloads it after the page has loaded', 'Runs it before the HTML is parsed'], 'It downloads in parallel, so `getElementById` always finds its elements.');
bug('This page renders in quirks mode. Tap the faulty line.', `<doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
</head>`, 1, 'Without the `!` it is an unknown element. Write `<!DOCTYPE html>`.');
topic('Variables, scope and modules', 'Global leaks show up in output');
out('What does this log?', `function f() { total = 5; }
f();
console.log(typeof total);`, 'number', ['undefined', 'object', 'It throws an error'], 'With no keyword, `total` becomes a global. In strict mode or a module it would throw.');
mc('Which keyword should be your default in JavaScript?', '`const`', ['`var`', '`let`', 'None'], 'Use `let` when you reassign, and never `var`.');
topic('The DOM and events', 'Event choice affects real users');
mc('Why add `click` and `focusin` next to `mouseenter`?', 'Touch screens and keyboards have no hover', ['`mouseenter` works only once', '`click` fires sooner, so the page feels faster', 'Mouse events are deprecated'], 'Hover should never be the only way in.');
mc('What does `el.classList.toggle(\'open\', isOpen)` do when `isOpen` is true?', 'Makes sure `open` is on', ['Flips `open` on or off', 'Removes `open`', 'Replaces all other classes'], 'The second argument forces the state, so repeated calls are safe.');
topic('Passing server data to JavaScript', 'Subtle injection bug, very testable');
mc('What is event delegation?', 'One listener on a parent handles its children', ['Sending events to the server', 'Copying the parent’s listener onto every child', 'Running events on another thread'], '`event.target.closest(…)` finds the child. It also works for elements added later.');
bug('An item called `It\'s rusty` breaks its own click. Tap the faulty line.', `<div class="item"
     data-id="<?= (int) $id ?>"
     onclick="show('<?= e($name) ?>')">
  <?= e($name) ?>
</div>`, 3, 'The browser decodes `&#039;` back to a quote before running the JavaScript. Use a `data-` attribute and a listener.');
topic('Fetch and JSON APIs', 'fetch and errors is a classic trap');
mc('`fetch` gets a 401 reply. What happens?', 'It resolves, and `res.ok` is false', ['It rejects, so `catch` handles the error', 'It resolves with `null`', 'It retries once'], 'It rejects only when the network fails, so check `res.ok` yourself.');
mc('Why show a server’s error text with `textContent` and not `innerHTML`?', 'HTML inside it cannot run', ['It is translated automatically', 'It keeps the line breaks', 'It updates without a repaint'], 'Text stays text.');
bug('This shows nothing useful when the login fails. Tap the faulty line.', `const res = await fetch('/api/login');
const data = res.json();
if (!res.ok) {
  box.textContent = data.error;
}`, 2, '`res.json()` returns a promise, so it needs `await`.');
topic('Progressive enhancement', 'One principle, clear scenario');
mc('What comes first in progressive enhancement?', 'A form that works without JavaScript', ['A loading animation', 'The newest features, then older fallbacks', 'An app-store version'], 'JavaScript then improves it. If the script fails, the site still works.');
tf('A form handled with `fetch` can still work when JavaScript is off.', true, 'Give it a real `action` and `method`. `preventDefault()` runs only when the script does.');
mc('A `<button type="submit">` sits in a form with an `action`, and the script fails to load. What does a click do?', 'Sends the form as a normal POST or GET', ['Nothing', 'Shows a script error to the user', 'Reloads the stylesheet'], 'That built-in behaviour is the safety net.');

floor('deploy', 'Structure & deployment');
topic('Keep private code out of the web root', 'Place-the-file questions');
mc('Where should a file with database credentials live?', 'Outside the web root', ['In the web root, with a secret name', 'In the JavaScript folder', 'In a comment in the HTML'], 'Anything in the web root can be requested by URL.');
mc('What does `__DIR__` give you in PHP?', 'The folder of the current file', ['The folder PHP was started in', 'The web root', 'The user’s home folder'], 'So `require __DIR__ . \'/../private/x.php\'` works wherever PHP was started.');
mc('What is the danger of a public `drop_tables.php`?', 'Anyone who finds it can wipe the data', ['It slows down each request', 'Search engines will index all of the tables', 'It uses up the disk'], 'Run setup and teardown scripts from the command line.');
topic('Configuration and secrets', 'Order of response matters');
order('A password was committed to git. Order the fix.', ['Change the password at the provider', 'Ignore the file and stop tracking it', 'Commit the removal'], 'Rotation comes first, because the old password is already exposed.');
tf('Deleting a password in the next commit makes it safe.', false, 'It is still in the history and in each clone. Change it.');
mc('What belongs in a committed `config.example.php`?', 'The needed keys with fake values', ['The real values, encoded in base64', 'Last year’s passwords', 'Nothing: it should be empty'], 'It shows the next person what to fill in.');
topic('Running locally', 'Settings per environment');
match('Match each setting to its place.', [['`display_errors=On`', 'Your laptop'], ['`display_errors=Off`', 'The live site'], ['`.env` with real secrets', 'Each machine, never in git']], 'You want to see all errors, and visitors should see none.');
mc('What does `php -S localhost:8000 -t public` do?', 'Starts PHP’s built-in test server', ['Uploads `public` to a host', 'Checks the syntax of each file', 'Opens an encrypted tunnel'], 'Then edit, refresh, commit and deploy.');
topic('Deploying with confidence', 'Why tags help when things break');
order('Order a careful deploy.', ['Commit your work', 'Check that `git status` is clean', 'Tag the commit', 'Upload exactly that commit'], 'Now you know what is live, and you can go back to it.');
mc('A deploy broke the site. What does a tag on the previous deploy give you?', 'The exact version to put back', ['A copy of the database', 'A list of the visitors affected', 'An automatic fix'], 'Upload that commit again, then find the bug calmly.');
topic('HTTPS and production settings', 'Headers map to effects');
match('Match each header to its job.', [['`Strict-Transport-Security`', 'Use only HTTPS from now on'], ['`Content-Security-Policy`', 'Limit where scripts may come from'], ['`X-Content-Type-Options`', 'Do not guess file types'], ['`Referrer-Policy`', 'Limit what other sites learn about the last page']], 'They are a second line of defence.');
mc('The policy is `default-src \'self\'`. What happens to an inline `<script>`?', 'The browser blocks it', ['It runs, because it is on your page', 'It runs after a warning', 'It is moved to a file'], 'Only script files from your own domain run, which also stops much XSS.');
mc('You made a `phpinfo()` page to check a setting. What next?', 'Delete it straight away', ['Link it from the admin page', 'Keep it for next time', 'Rename it to `info.php`'], 'It shows versions, modules and paths that help attackers.');
tf('HSTS should be switched on before HTTPS works on your site.', false, 'Browsers would then refuse to load the site at all.');
