// Combined questions for Web Dev: each joins two or three topics.

// ---- HTTP ----
combo(['http/Redirects', 'http/Cookies']);
order('A login uses Post/Redirect/Get. Put the messages in order.', ['The browser POSTs the name and password', 'The server checks them and fills `$_SESSION`', 'The server replies 303 with a `Set-Cookie` header', 'The browser sends a GET with the cookie', 'The server finds the session and sends the page'],
  'The page comes from a separate GET, so a refresh repeats only that. The cookie carries the login from one request to the next.');
combo(['http/Requests', 'http/Redirects', 'http/Seeing']);
bug('DevTools shows 200 for this POST where you expected 303. Tap the line that causes it.', `<?php
session_start();
echo 'Saving...';
save_note($_POST['text']);
header('Location: /notes.php', true, 303);
exit;`, 3, 'Headers come before the body. The echo starts the body, so the status 200 may already be on its way and the later `header()` fails.');
combo(['http/Cookies', 'http/Seeing']);
mc('The login POST returns 303 with `Set-Cookie: id=a1; Secure`. The next GET has no Cookie header and you land on the login page again. The address starts with `http://`. Why?', 'The browser keeps `Secure` cookies off plain HTTP',
  ['A 303 reply is not allowed to set any cookies', 'The server forgot the session during the redirect', '`Secure` hides the cookie from the Network tab'],
  'The password was right, as the 303 shows. `Secure` means HTTPS only, so the browser does not send it here. Use HTTPS, rather than removing the flag.');
combo(['http/Methods', 'http/Cookies']);
mc('A site deletes notes with the link `/delete.php?id=4`. Its cookie is `SameSite=Lax`. Another site shows you that link and you click it. Is the note deleted?', 'Yes, as Lax sends cookies when you follow a link',
  ['No, as Lax blocks every request from another site', 'No, as a GET request never carries any cookies', 'Yes, as `SameSite` only works with JavaScript'],
  'Lax holds cookies back on cross-site POSTs, but not when a person follows a link. It relies on GET being safe. Deleting must be a POST.');

// ---- Auth ----
combo(['auth/Guarding', 'auth/CSRF']);
bug('Login and CSRF checks both work, yet a user can delete other people’s notes. Tap the line to change.', `$me = require_login();
check_csrf();
$id = (int) $_POST['id'];
$q = $pdo->prepare(
  'DELETE FROM note WHERE id = ?');
$q->execute([$id]);
echo $q->rowCount();`, 5, 'The guards prove who you are and that you meant it, not that the note is yours. Add `AND user_id = ?` with `$me`.');
combo(['auth/XSS', 'auth/CSRF']);
mc('Every form has a good CSRF token, but a comment box has an XSS hole. Can an injected script still post forms as the victim?', 'Yes, it can read the token from the page',
  ['No, the token is checked with `hash_equals`', 'No, the same-origin policy blocks the script', 'Yes, but only if the cookie is not `HttpOnly`'],
  'The token works because other sites cannot read your pages. An injected script runs inside your site, so it can. XSS breaks CSRF protection.');
combo(['auth/Brute', 'auth/One script']);
mc('A login gives one error for both failures. Unknown names are answered in 2 ms and real names in 250 ms. What leaks, and why?', 'Which names exist: the slow hash only runs for them',
  ['Nothing: the visitor sees the same message both times', 'The password length: longer ones take longer to check', 'Which names exist: the database is slow to find real rows'],
  '`password_verify` is slow on purpose, and `!$user ||` skips it for unknown names. Checking against a dummy hash makes both paths take the same time.');
combo(['auth/Session', 'auth/XSS']);
mc('A site calls `session_regenerate_id(true)` at login. Which attacker does that stop?', 'One who planted a known ID before the login',
  ['One whose script reads the cookie after the login', 'One who tries many passwords at the login form', 'One who puts a script into a comment on the page'],
  'A new ID makes the planted one useless: that is session fixation. A script that runs later sees the new ID, so XSS needs escaping and `HttpOnly`.');

// ---- Databases ----
combo(['databases/Transactions', 'databases/Handling']);
bug('A repeated purchase key is a normal case here, but it leaves a transaction open. Tap the line to change.', `$pdo->beginTransaction();
try {
  take_gold($pdo, $me, 50);
  save_purchase($pdo, $me, $key); // UNIQUE
  $pdo->commit();
} catch (PDOException $e) {
  if ($e->errorInfo[1] === 1062) return;
  $pdo->rollBack();
  throw $e;
}`, 7, 'Error 1062 is expected, so it needs no error page. But the gold was already taken inside the transaction, so this path must roll back before it returns.');
combo(['databases/Query count', 'databases/Relationships']);
mc('Four authors have 3, 0, 1 and 2 books. A page runs one query for the authors, then one per author. You change it to one `LEFT JOIN`. How many queries did it run, and how many rows come back now?', '5 queries, 7 rows',
  ['5 queries, 6 rows', '4 queries, 7 rows', '4 queries, 4 rows'], 'One query plus one for each of 4 authors is 5. The join gives 3 + 1 + 2 rows for the books, plus one row with `NULL` for the author with none. A plain `JOIN` would give 6.');
combo(['databases/Transactions', 'databases/Schema']);
mc('One ticket is left. Two requests run `UPDATE ticket SET left_n = left_n - 1 WHERE id = 9 AND left_n > 0` at once. What should the PHP check?', 'The row count: it is 1 for the winner and 0 for the other',
  ['`left_n`, with a SELECT before the update, to see if any are left', 'Nothing: the second request waits and then sells the ticket too', 'The exception: the second update breaks the `left_n > 0` rule'],
  'The database runs the updates one after the other. The second finds no row that matches, which is not an error. A SELECT first would bring back the race.');
combo(['databases/Migrations', 'databases/Schema']);
mc('A migration adds `UNIQUE (email)`. It works on your laptop and fails on the live site. What is the likely cause and fix?', 'Live rows share an email: clean them up in a migration first',
  ['Live has more rows: add the index with no name this time', 'The file ran twice: edit it so it checks whether it ran', 'The column has no index: make it the primary key instead'],
  'The schema is the same, but the data is not. A constraint must hold for the rows already there. Test migrations on a copy with realistic data.');

// ---- Browser ----
combo(['browser/The DOM', 'browser/Fetch']);
bug('The page reloads before the message appears. Tap the line that is in the wrong place.', `form.addEventListener('submit', async (e) => {
  const body = new FormData(form);
  const res = await fetch('/api/save.php', {
    method: 'POST', body });
  e.preventDefault();
  msg.textContent = res.ok ? 'Saved' : 'Failed';
});`, 5, 'At the `await` the handler gives control back, and the browser goes on with its normal submit. `preventDefault()` must run before the first `await`.');
combo(['browser/Fetch', 'browser/The DOM']);
mc('At load, each list item gets a click listener. Later, fetch replaces the list with new items, and clicks on them do nothing. What is the best fix?', 'Put one listener on the list itself',
  ['Add `defer` to the script that loads it', 'Use `await` before the list is replaced', 'Set the new items with `textContent`'],
  'The listeners belonged to the old elements, which are gone. A listener on the parent sees clicks from any child, old or new, through `event.target.closest`.');
combo(['browser/A correct', 'browser/Variables']);
out('`a.js` logs A. In what order do the letters appear?', `<script defer src="a.js"></script>
<script>console.log('B')</script>
<script type="module">
  console.log('C')
</script>
<script>console.log('D')</script>`, 'B D A C', ['A B C D', 'B C D A', 'B A D C'], 'Plain inline scripts run as the parser reaches them: B, D. Deferred scripts and modules wait until parsing ends, then run in page order: A, C.');
combo(['browser/Progressive', 'browser/Fetch']);
mc('A sign-up uses `<button type="button">` and a click handler that calls fetch. The form has no `action`. The script fails to load. What happens, and what is the fix?', 'Nothing happens: use a real submit and enhance it',
  ['The form is sent by GET: add `method="post"` to it', 'The browser tries again: show a loading message', 'Nothing happens: load the script with `defer`'],
  'A plain button does nothing by itself. With a submit button, an `action` and a `method`, the form works alone, and fetch takes over only when it loads.');

// ---- Deploy ----
combo(['deploy/Keep private', 'deploy/Configuration']);
mc('`config.php` holds the database password. It is in `.gitignore`, but it sits in the web root. For ten minutes an update stops PHP from running. What should you do?', 'Change the password, then move the file out of the web root',
  ['Nothing: the file is ignored by git, so it never left the server', 'Move the file out of the web root and keep the same password', 'Delete the file from the git history, then upload it again'],
  '`.gitignore` protects the repo, not the URL. Without PHP, the server may have sent the file as plain text. Treat the password as leaked.');
combo(['deploy/Running', 'deploy/HTTPS']);
mc('A page works on your laptop. Live, it is blank with status 500. How do you find the cause safely?', 'Read the error log on the live server',
  ['Turn on `display_errors` on the live site', 'Add `phpinfo()` to the top of the page', 'Remove the security headers one by one'],
  'The live site hides errors on purpose, as they show paths and SQL to everyone. The log has the same text for you only. Then repeat the bug on your laptop.');
combo(['deploy/Deploying', 'deploy/Configuration']);
mc('A deploy script empties the server folder, then uploads exactly the tagged commit. Afterwards the site cannot reach its database. Why?', '`config.php` is not in git, so it was deleted',
  ['The tag also changed the database password', 'The tagged commit has an older copy of the data', 'Git removed the passwords from the files it sent'],
  'Secrets stay out of git, so a deploy from git cannot bring them back. The script has to leave the live config alone, or create it from stored secrets.');
combo(['deploy/HTTPS', 'deploy/Running']);
mc('An inline menu script works on your laptop and does nothing live. Only the live site sends `Content-Security-Policy: default-src \'self\'`. What is the best fix?', 'Move it to a file, and send the header locally too',
  ['Remove the header, as the script is your own code', 'Add `defer` to the inline script, so it runs later', 'Load the script from a CDN, as that is not inline'],
  'The policy allows only files from your own domain, so an inline or CDN script is blocked. Sending the same header on your laptop shows such problems early.');

// ---- Across floors ----
combo(['auth/XSS', 'deploy/HTTPS', 'http/Cookies']);
match('Match each layer to what it does when someone attacks.', [['`htmlspecialchars` on output', 'Injected text never becomes a tag'], ['Content-Security-Policy', 'An injected inline script is not run'], ['`HttpOnly`', 'A running script cannot read the session ID'], ['`SameSite=Lax`', 'Another site’s POST arrives without the cookie']],
  'The first three are layers against XSS, each one useful when the one before it fails. The last is against CSRF.');
combo(['auth/Guarding', 'browser/Fetch', 'http/Redirects']);
mc('An API file uses the same guard as normal pages: no session means a redirect to the login page. The session has run out and the page calls fetch. What does the JavaScript see?', '`res.ok` is true, then `res.json()` fails on HTML',
  ['`res.status` is 302 and `res.ok` is false', 'fetch rejects, as the user is not logged in', '`res.ok` is false and the JSON has an error'],
  'fetch follows the redirect by itself and gets the login page with status 200. An API should answer 401 with JSON, so that the caller can tell.');
combo(['databases/Handling', 'http/Methods', 'browser/Fetch']);
order('Two people sign up as "sam" at the same moment. Put the loser’s path in order.', ['PHP tries the INSERT', 'The `UNIQUE` index rejects it', 'PHP catches error 1062', 'PHP replies 409 with a JSON message', 'The page sees `res.ok` is false and shows the text'],
  'Only the index can decide a tie. PHP turns the database error into an HTTP answer, and JavaScript turns that into words. fetch does not throw on a 409.');
combo(['browser/Passing', 'auth/XSS']);
bug('`e()` is `htmlspecialchars` with `ENT_QUOTES`. One line can still run a script from the name. Tap it.', `<?php $name = e($user['name']); ?>
<h1><?= $name ?></h1>
<input value="<?= $name ?>">
<button onclick="hi('<?= $name ?>')">
  Say hi
</button>`, 4, 'The browser decodes the attribute before it runs it as JavaScript, so an escaped quote is a real quote again. Put the name in a `data-` attribute and read it from a listener.');
combo(['http/Redirects', 'databases/Schema', 'databases/Handling']);
mc('A shop uses Post/Redirect/Get, but a double click on Pay still creates two orders. What stops it for certain?', 'A one-time order key in a `UNIQUE` column',
  ['A 303 redirect in place of the 302 redirect', 'A SELECT for a recent order before the INSERT', 'A `GET` form, as GET is safe to repeat'],
  'PRG only makes a refresh safe. Two POSTs can arrive together, so a SELECT can miss the other one. The same key twice breaks the constraint.');
combo(['auth/CSRF', 'browser/Fetch', 'http/Requests']);
mc('PHP checks `$_POST[\'csrf\']`. A page sends the right token with `body: JSON.stringify({ csrf, id })` and gets 403. Why?', 'PHP does not fill `$_POST` from a JSON body',
  ['The token is out of date after the first request', 'fetch leaves out the session cookie on a POST', 'A 403 means that the JSON has a syntax error'],
  '`$_POST` is filled from form-style bodies only. Send a `FormData`, or read `php://input` and decode it. fetch sends cookies to its own site by default.');

// ---- Third batch: 10 per floor ----
combo(['http/Methods', 'http/Cookies']);
mc('An evil page links to `yoursite/delete.php?id=5`, and a logged-in user clicks it. The delete is a GET and the cookie is `SameSite=Lax`. What happens?', 'The item is deleted: Lax allows top-level GETs',
  ['Nothing, as Lax blocks every cross-site request', 'The browser asks the user first', 'Only the page loads, with no cookie'],
  'Lax still sends the cookie when the user follows a link. That is why anything that changes data must be a POST.');
combo(['http/Requests', 'http/Cookies']);
mc('A reply carries `Set-Cookie: PHPSESSID=abc; HttpOnly`. What does the browser send with its next request to that site?', 'A `Cookie: PHPSESSID=abc` header',
  ['A `Set-Cookie` header back', 'The cookie inside the URL', 'Nothing, as HttpOnly hides it from the server'],
  'HttpOnly only hides the cookie from scripts. The browser still sends it with every request, which is how the session works.');
combo(['http/Methods', 'http/Redirects']);
mc('A form POSTs a new comment, and the server replies 200 with the page. The user refreshes. What happens, and what fixes it?', 'It posts again; reply with a 303',
  ['Nothing, as a 200 is safe', 'The page goes blank; use GET', 'The comment is deleted; use 404'],
  'Refresh repeats the last request, the POST. Redirecting to a GET page makes refresh harmless.');
combo(['http/Cookies', 'http/Seeing']);
mc('In DevTools, the session cookie has no tick under HttpOnly. Which attack can now steal it?', 'A script reading `document.cookie`',
  ['A man in the middle on HTTPS', 'A CSRF form post', 'A brute-force login'],
  'Any injected script can read and send the ID somewhere. With HttpOnly, scripts cannot see it at all.');
combo(['http/Methods', 'http/Seeing']);
mc('A page calls `http_response_code(409)` for a taken name, but DevTools shows 200. What is most likely?', 'Output was sent before the call',
  ['409 does not exist', 'DevTools always shows 200', 'The browser changed it'],
  'The status line goes out with the headers. Once the body has started, the code can no longer change.');
combo(['http/Cookies', 'http/Redirects']);
mc('A logout destroys the session and redirects, but deletes the cookie with a different path than it was set with. What happens?', 'The old cookie stays in the browser',
  ['All cookies are deleted', 'The redirect fails', 'The session comes back'],
  'To delete a cookie, send it again with the same name, path and domain and a past expiry. A different path is a different cookie.');

combo(['auth/XSS', 'auth/Guarding']);
mc('An admin page is guarded, but it prints user names without escaping. A user names themself `<script>…</script>`. What happens when the admin opens the page?', 'The script runs with the admin’s session',
  ['Nothing, as the page is guarded', 'The guard blocks the script', 'The name shows as plain text'],
  'The guard only checks who asks for the page. The script arrives inside it and runs as the admin.');
combo(['auth/Session fixation', 'auth/Guarding']);
mc('An attacker plants a session ID, the victim logs in, and the ID is not changed. Every page has a guard. Does the guard help?', 'No: the planted ID is now logged in',
  ['Yes, as guards check the password again', 'Yes, as guards block old IDs', 'Only on the admin pages'],
  'The guard sees a logged-in session and lets the attacker in. Regenerating the ID at login fixes it.');
combo(['auth/The OWASP', 'auth/Brute force']);
mc('There is no limit on login attempts, and failed logins are never logged. Which two risks are these?', 'Authentication and logging failures',
  ['Injection and XSS', 'Outdated components and SSRF', 'Insecure design and cryptography'],
  'Unlimited guessing is an authentication failure. Not noticing it is a logging failure.');
combo(['auth/CSRF', 'auth/Session fixation']);
mc('The CSRF token lives in the session. At login, `session_regenerate_id(true)` runs. What happens to the token?', 'It is kept, as the data moves to the new ID',
  ['It is deleted with the old session', 'It is sent to the attacker', 'It becomes the session ID'],
  'Only the ID changes; the session data stays. Some sites also make a fresh token at login.');
combo(['auth/One script', 'auth/Brute force']);
bug('This login tells attackers which names exist. Tap the line to change.', `[$name, $pw] = [$_POST['name'], $_POST['pw']];
$user = find_user($pdo, $name);
if (!$user) {
  fail('No account with that name');
}
if (!password_verify($pw, $user['hash'])) {
  fail('Wrong password');
}
login($user);`, 4, 'Two different messages show which names exist. Use one test, `!$user || !password_verify(...)`, and one message for both.');
combo(['auth/XSS', 'auth/The OWASP']);
mc('Where does XSS sit in the current OWASP Top 10?', 'Under injection',
  ['Under broken access control', 'Under cryptographic failures', 'It is not on the list'],
  'Since 2021, XSS counts as injection: data treated as code. The fix is escaping for the place you print into.');

combo(['databases/Transactions', 'databases/Schema']);
mc('Deleting a game should remove its rows in five tables. What makes sure nothing is left half-done?', 'A transaction, or cascading foreign keys',
  ['An index on each table', '`ORDER BY` on each delete', 'A larger `VARCHAR` column'],
  'A transaction rolls back if any delete fails. With `ON DELETE CASCADE`, deleting the game row removes the rest at once.');
combo(['databases/Handling', 'databases/Configuring']);
bug('A duplicate name still shows "Account created". Tap the line to change.', `$pdo = new PDO($dsn, $user, $pass, [
  PDO::ATTR_ERRMODE => PDO::ERRMODE_SILENT,
]);
$ok = $pdo->prepare($sql)->execute([$name]);
echo 'Account created';`, 2, 'Silent mode hides the duplicate-key error. Use `ERRMODE_EXCEPTION`, then catch SQLSTATE 23000 and show "that name is taken".');
combo(['databases/Query count', 'databases/Relationships']);
mc('A page lists 50 users, then runs one query each for their note counts. What replaces all of that?', 'One query with `LEFT JOIN` and `GROUP BY`',
  ['An index on the users table', '50 queries run side by side', 'Caching each count in the session'],
  '51 queries become 1. `LEFT JOIN` keeps users with no notes, who get a count of 0.');
combo(['databases/Migrations', 'databases/Schema']);
mc('Emails must become unique on a live table that already has duplicates. What is the right change?', 'A new migration: tidy duplicates, then add `UNIQUE`',
  ['Edit the old create-table file', 'Add `UNIQUE` in phpMyAdmin by hand', 'Run `CREATE TABLE IF NOT EXISTS` again'],
  'Adding the constraint fails while duplicates exist. A new numbered file records both steps for every machine.');
combo(['databases/Transactions', 'databases/Handling']);
mc('A transfer runs two UPDATEs in a transaction, and the second one throws. What should the catch block do?', 'Roll back, log it, show a short message',
  ['Commit the part that worked', 'Print the exception', 'Run the first UPDATE again'],
  'Rolling back undoes the first UPDATE, so no money vanishes. The details go to the log, not the page.');
combo(['databases/Configuring', 'databases/Relationships']);
mc('A join returns an `id` column from each of two tables, fetched as an associative array. What goes wrong?', 'One `id` overwrites the other',
  ['The query fails', 'The two ids are added up', 'PDO renames them id1 and id2'],
  'Array keys must be unique, so the second `id` replaces the first. Give them aliases, such as `n.id AS note_id`.');

combo(['browser/Fetch', 'browser/Progressive']);
mc('A form sends `new FormData(form)` with `fetch`, and the server also accepts a plain POST. What happens when the script fails to load?', 'The form posts normally and still works',
  ['The form does nothing', 'The page goes blank', 'The browser retries the script'],
  'Without the script, nothing calls `preventDefault()`, so the browser submits the form itself.');
combo(['browser/Passing', 'browser/The DOM']);
mc('A grid of 100 cells is redrawn after every move. Each cell has `data-x` and `data-y`. How should clicks be handled?', 'One listener on the grid, with `closest()`',
  ['A new `onclick` string on each cell', 'One listener per cell, added once', 'A timer that checks the mouse'],
  'Listeners on old cells vanish when they are replaced. The grid stays, and the data attributes say which cell was clicked.');
combo(['browser/Variables', 'browser/A correct']);
mc('Two classic scripts, both loaded with `defer`, each set `page = ...` with no keyword. What happens?', 'They share and overwrite one global',
  ['Each gets its own copy', 'The second one throws an error', 'Neither of them runs'],
  'Classic scripts are not strict, so a missing keyword makes `window.page`. As modules, both would throw instead.');
combo(['browser/Fetch', 'browser/Variables']);
out('What does this log?', `const log = [];
async function load() {
  log.push('start');
  const res = await Promise.resolve({ok: 0});
  log.push(res.ok ? 'ok' : 'fail');
}
load();
log.push('after');
setTimeout(() => console.log(log.join(' ')));`, 'start after fail', ['start fail after', 'after start fail', 'start after ok'],
  'The function runs until `await`, then the caller carries on. A reply with `ok` false does not throw, so the code must check it.');
combo(['browser/A correct', 'browser/The DOM']);
mc('A script in the head, without `defer`, calls `document.getElementById("menu")`. What does it get?', '`null`, as the body is not read yet',
  ['The menu element', 'An error page', 'A copy of the element'],
  'The script runs as soon as the parser reaches it. `defer` waits until the whole page has been parsed.');
combo(['browser/Progressive', 'browser/Passing']);
mc('Item details are built by JavaScript from a JSON blob, with nothing in the HTML. What happens when the script fails?', 'The items are not shown at all',
  ['The browser builds them from the JSON', 'Only the styling is lost', 'The server sends them again'],
  'Progressive enhancement would print the items as HTML first, and let the script add to them.');

combo(['deploy/Keep private', 'deploy/Configuration']);
mc('The config file with the password sits outside the web root, and git ignores it. A new teammate clones the repo. How do they set it up?', 'Copy the example file and fill it in',
  ['Ask for the live file by email', 'Download it from the web root', 'Commit their own password'],
  'The committed example shows every setting with fake values. Each machine keeps its own real copy.');
combo(['deploy/Running', 'deploy/HTTPS']);
mc('The live server is set up by copying your laptop’s php.ini, which has `display_errors=On`. What is the risk?', 'Visitors see paths and SQL in errors',
  ['The site runs more slowly', 'HTTPS stops working', 'Sessions end sooner'],
  'Errors are useful on your laptop, but on the live site they show attackers how it is built. Live needs its own settings.');
combo(['deploy/Deploying', 'deploy/Configuration']);
mc('An automatic deploy runs from GitHub. Where do the server password and the database password belong?', 'Repo secrets, and a config file on the server',
  ['Both in the workflow file', 'Both in the README', 'Both in a public `.env` file'],
  'The workflow reads the server password from secrets. The database password never leaves the server.');
combo(['deploy/HTTPS', 'deploy/Deploying']);
mc('HSTS is on with a one-year max-age, and then the certificate runs out. What do returning visitors get?', 'An error they cannot click past',
  ['The site over plain HTTP', 'A warning they can skip', 'The site as normal'],
  'HSTS forbids plain HTTP and skipping certificate errors. Renew certificates automatically before turning it on.');
combo(['deploy/Keep private', 'deploy/Running']);
mc('`php -S localhost:8000 -t public` serves only `public/`. Why does that match the live set-up?', 'Files outside it cannot be requested',
  ['It makes PHP run faster', 'It turns errors off', 'It copies the database'],
  'If a page works locally only because it can reach a private file by URL, you find out before it goes live.');
combo(['deploy/Running', 'deploy/Configuration']);
mc('Locally the database host is `localhost`; live it is the host’s server. Where does that difference belong?', 'In each machine’s config file',
  ['An `if` on the domain in every page', 'In the git history', 'In the HTML'],
  'The code stays the same everywhere. Only the config file, which git ignores, changes from machine to machine.');
