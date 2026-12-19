// More questions for the topics in webdev.js.
at('http', 'Requests and responses');
mc('A form posts `user=sam&age=15`. Which PHP expression holds `15`?', '`$_POST[\'age\']`', ['`$_GET[\'age\']`', '`$_SESSION[\'age\']`', '`$_POST[1]`'], 'Form fields arrive by name. `$_GET` holds what is in the URL.');
mc('What does HTTPS add to HTTP?', 'Encryption for the whole exchange',
  ['A faster way to find the server', 'A login for each visitor', 'A limit on the size of a request'], 'It is the same HTTP inside a TLS connection, so nobody on the way can read it.');
out('Which status does this reply have?', `HTTP/1.1 404 Not Found
Content-Type: text/html

<h1>200 OK</h1>`, '404', ['200', '302', 'None'], 'Only the status line counts. The text in the body can say anything.');

at('http', 'Methods and status codes');
mc('A recipe page is opened with `recipe.php?id=3`. Is GET right?', 'Yes, it only reads, and the URL can be shared',
  ['No, IDs must be sent in the body', 'No, GET cannot carry parameters, so the ID gets lost', 'Yes, because GET is encrypted'], 'GET is for reading. Anything that changes data should use POST.');
mc('A form arrives without its required email field. Which status fits?', '400', ['200', '404', '500'], 'The client sent a bad request. Nothing is wrong with the server.');
mc('Which code family means that the server is at fault?', '5xx', ['2xx', '3xx', '4xx'], '500 means it broke, and 503 means it is not available.');
tf('A logout link that uses GET can be triggered by another site.', true, 'For example by an `<img>` whose address is your logout URL. Use a POST form.');

at('http', 'Redirects and Post/Redirect/Get');
mc('Why does refreshing sometimes ask "Submit the form again?"', 'The page was the reply to a POST',
  ['The cookie is too old', 'The page has too many fields', 'The server sent a 303'], 'A redirect after the POST would make refresh repeat a harmless GET.');
mc('What does status 303 tell the browser?', 'Fetch the new address with GET',
  ['Send the POST again to the new address', 'Wait and then try again', 'Show the page from its cache'], 'That makes it the exact fit for Post/Redirect/Get.');
bug('A visitor with a wrong password still gets the welcome mail. Tap the line that needs an `exit` after it.', `if (!$ok) {
    header('Location: /login.php?e=1');
}
send_welcome_mail($user);
header('Location: /home.php');`, 2, 'The script keeps running after a redirect header.');

at('http', 'Cookies and sessions under the hood');
mc('How does a server delete a cookie?', 'It sends the same cookie with a past expiry date',
  ['It sends an empty page with no `Set-Cookie` header at all', 'It calls the browser’s delete function', 'It cannot be done'], 'The name, path and domain must match the original.');
bug('The session cookie can be read by scripts on the page. Tap the line to fix.', `session_set_cookie_params([
    'secure'   => true,
    'httponly' => false,
    'samesite' => 'Lax',
]);
session_start();`, 3, 'With `httponly` on, an injected script cannot steal the ID through `document.cookie`.');
mc('Someone copies your session ID. What can they do?', 'Act as you until the session ends',
  ['Read your password', 'Nothing without your password', 'See only the pages that are public'], 'The ID works like a temporary password.');

at('http', 'Seeing it yourself in DevTools');
mc('Which command shows a page’s raw response headers in a terminal?', '`curl -i https://example.com`', ['`ping example.com`', '`php -S localhost:8000`', '`git log --stat`'], '`-i` prints the status line and headers before the body.');

at('auth', 'One script per action');
mc('Why store `user_id` in the session and not the username?', 'The ID never changes',
  ['Usernames are secret', 'Sessions can hold only numbers', 'The ID is shorter to type'], 'It is also the primary key, so each query can use it directly.');
bug('An unknown username ends up on the members page. Tap the test that lets them through.', `$user = find_user($name);
$hash = $user['hash'] ?? '';
if ($user && !password_verify($pw, $hash)) {
    redirect('/login.php?error=1');
}
log_in($user);`, 3, 'With no user the test is false, so the code falls through. Use `!$user || !password_verify(…)`.');
mc('A login script is opened with GET. What is the right reply?', '405, method not allowed',
  ['200 with an empty page', '500, server error', '303 to the members page'], 'Each script should do one job and refuse the rest.');

at('auth', 'Guarding pages');
mc('Where should a protected page check the session?', 'At the very top, before any output',
  ['At the end, once the page is built', 'In the JavaScript that loads last', 'Only on pages with forms'], 'A redirect must be sent before the body, and nothing secret may leak first.');
mc('A JSON endpoint is called by someone who is not logged in. What should it send?', '401 with a JSON error',
  ['A redirect to the login page', '200 with an empty list', 'The login form as HTML'], 'A script cannot use a login page. It needs a status that it can check.');

at('auth', 'Session fixation and logout');
bug('This login is open to session fixation. Tap the line that should come after a fresh session ID.', `session_start();
$user = check_login($_POST);
if (!$user) fail();
$_SESSION['user_id'] = $user['id'];
redirect('/home.php');`, 4, 'Call `session_regenerate_id(true)` just before the session gains power.');
mc('Why not make a new session ID on every request?', 'Parallel requests would break',
  ['IDs would run out', 'PHP allows it only once', 'Cookies cannot be changed'], 'Login is the moment that matters. After that there is little to gain.');
tf('Closing the browser tab always logs you out on the server.', false, 'The server does not see the tab close. Offer a logout button that destroys the session.');

at('auth', 'XSS and output escaping');
mc('Someone registers as `<img src=x onerror=alert(1)>`. The site prints names without escaping. What happens?', 'The script runs for each visitor who sees the name',
  ['The name shows as plain text', 'The database rejects the name because of the brackets', 'Only the attacker sees the alert'], 'This is stored XSS. Escape on output with `htmlspecialchars`.');
mc('What does `htmlspecialchars` turn `<` into?', '`&lt;`', ['`\\<`', '`%3C`', 'Nothing: it deletes it'], 'The browser shows the character but does not start a tag.');
mc('A user may enter a website link. Why is escaping it inside `href` not enough?', 'It may start with `javascript:`',
  ['Links cannot be escaped', 'Browsers ignore escaped links', 'It may be too long for the column'], 'Check that it begins with `https://` or `http://` as well.');

at('auth', 'CSRF tokens');
order('Order a CSRF attack.', ['The victim is logged in to your site', 'They visit an evil page', 'It submits a hidden form to your site', 'The browser attaches the victim’s cookie', 'Your site acts on the request'], 'A token that the evil page cannot read breaks the chain.');
mc('Where does a CSRF token come from?', '`random_bytes`, stored in the session',
  ['A hash of the username and the current date', 'The current time', 'The name of the form'], 'It has to be impossible to guess.');
bug('This page is missing its CSRF protection. Tap the line that needs a token field after it.', `<form action="/delete.php" method="post">
  <input type="hidden" name="id" value="4">
  <button type="submit">Delete</button>
</form>`, 1, 'Add a hidden token inside the form, and check it on the server for each POST.');
tf('`SameSite=Lax` stops the cookie from going along with a cross-site form POST.', true, 'It is a good first defence. Tokens are the second.');

at('auth', 'Brute force and account enumeration');
mc('A limiter counts failures by username only. What can an attacker still do?', 'Try one common password on many usernames',
  ['Try many passwords on one username', 'Read the failure count', 'Log in without a password'], 'Count by IP address too.');
mc('A sign-up form says "that name is taken". What is the usual view of this leak?', 'Accept it, but limit the rate',
  ['Remove the sign-up form', 'Let two people share the name', 'Say nothing and drop the request without an error'], 'People need to know. Rate limits stop mass checking.');
tf('A login that answers faster for unknown usernames can reveal which names exist.', true, 'Skipping the slow password hash shows in the timing. Some sites hash a dummy password to hide it.');

at('auth', 'The OWASP Top 10 map');
mc('A site lets anyone open `/invoice?id=17` and see another customer’s invoice. Which risk is this?', 'Broken access control', ['Injection', 'Cryptographic failure', 'Logging failure'], 'The server must check that the invoice belongs to the person asking.');
mc('Nobody notices ten thousand failed logins overnight. Which risk is this?', 'Logging and monitoring failures', ['Broken access control', 'Server-side request forgery', 'Injection'], 'Record failed logins, and raise an alert on a spike.');
match('Match each mistake to its OWASP risk.', [['A query built by joining strings', 'Injection'], ['Passwords stored as plain text', 'Cryptographic failures'], ['A library with a known hole', 'Vulnerable components']], 'Knowing the category points you to the standard fix.');

at('databases', 'Configuring PDO properly');
mc('With PDO’s default fetch mode, what does a row of one column `name` look like?', '`[\'name\' => \'sam\', 0 => \'sam\']`', ['`[\'name\' => \'sam\']`', '`[0 => \'sam\']`', '`\'sam\'`'], 'Each value appears twice. `FETCH_ASSOC` keeps only the names.');
bug('This query is open to SQL injection. Tap the faulty line.', `$name = trim($_POST['name']);
$sql = "SELECT * FROM user WHERE name='$name'";
$row = $pdo->query($sql)->fetch();`, 2, 'Use a placeholder: `prepare(\'… WHERE name = :n\')`, then `execute([\':n\' => $name])`.');
mc('Why create the database connection in one shared file?', 'The settings are then the same everywhere',
  ['PHP allows only one connection per server', 'It makes queries run in parallel', 'It hides the table names'], 'You set the charset and error mode once and cannot forget them.');

at('databases', 'Handling expected errors');
mc('Why should a page never print a database exception?', 'It can show SQL, host names and paths',
  ['It is always in English', 'It stops the page from loading', 'It clears the session'], 'Log it, and show a short general message.');
bug('This hides every database problem from you. Tap the line that should rethrow.', `try {
    add_user($name);
} catch (PDOException $e) {
    if ($e->errorInfo[1] === 1062) taken();
    // ignore
}`, 5, 'Only the duplicate-name error is expected. End the block with `throw $e;`.');
tf('A `UNIQUE` constraint holds even when two requests arrive at the same instant.', true, 'The database checks and inserts as one step.');

at('databases', 'Schema design and constraints');
mc('bcrypt hashes are 60 characters. Why make the column `VARCHAR(255)`?', 'A future algorithm may be longer',
  ['It makes lookups faster', 'Passwords may have 255 characters', 'MySQL rounds it up anyway'], '`PASSWORD_DEFAULT` can change with a new PHP version.');
mc('You often search orders by `customer_id`. What speeds that up?', 'An index on `customer_id`',
  ['A longer column name', 'Storing the table twice', 'Adding `ORDER BY`'], 'Without an index the database reads the whole table.');
bug('Two accounts can share an email address here. Tap the line to change.', `CREATE TABLE user (
  id       INT PRIMARY KEY AUTO_INCREMENT,
  username VARCHAR(50)  NOT NULL UNIQUE,
  email    VARCHAR(254) NOT NULL
);`, 4, 'Add `UNIQUE` so that the database itself refuses a second copy.');

at('databases', 'Relationships and joins');
mc('One user has many notes. Where does the link go?', 'A `user_id` column on the note',
  ['A `note_id` column on the user', 'A list of notes on the user', 'In both tables'], 'The "many" side points at the "one" side.');
mc('A user is deleted, and `note.user_id` has `ON DELETE CASCADE`. What happens to their notes?', 'They are deleted too',
  ['They stay, with no owner', 'The delete is refused', 'They move to the first user'], 'No orphan rows are left behind.');
mc('There are 5 tools, and a user likes 2. An inner join of tools and that user’s likes gives how many rows?', '2', ['5', '3', '10'], 'An inner join keeps only the matches. A LEFT JOIN would give 5.');

at('databases', 'Transactions and atomic updates');
bug('Two hits at the same moment can count as one. Tap the line that starts the race.', `$hp = get_health($pdo, $id);
$hp = $hp - 10;
set_health($pdo, $id, $hp);`, 1, 'Both requests can read the same value. Use `UPDATE … SET health = health - 10`.');
order('Order a transaction that moves money.', ['Begin the transaction', 'Take the amount from account A', 'Add it to account B', 'Commit'], 'If anything fails in between, roll back and neither account changes.');
mc('What does `GREATEST(health - 10, 0)` do in an UPDATE?', 'Stops health from going below zero',
  ['Picks the player with the most health', 'Sorts the players by health', 'Adds 10 when health is zero'], 'The rule is applied in the same step as the change.');

at('databases', 'Query count and N+1');
mc('Your list of IDs is empty. What happens with `WHERE id IN ()`?', 'It is a syntax error',
  ['It matches every row', 'It matches no rows', 'It matches rows with a NULL id'], 'Return early when the list is empty.');
mc('Each query takes 2 ms, and a page runs 150 of them in turn. How long is that?', '300 ms', ['2 ms', '152 ms', '75 ms'], 'Round trips add up. Joining them into a few queries makes the page feel instant.');
mc('PHP loops over 10,000 rows to find the 12 different room numbers. What is better?', '`SELECT DISTINCT room_id`',
  ['A faster loop in PHP', '`SELECT *` with a `LIMIT`', 'One query per room'], 'Let the database do the filtering, so only 12 values travel.');

at('databases', 'Migrations: changing a live schema');
order('Put these migrations in the order they should run.', ['`001_create_user.sql`', '`002_create_note.sql`', '`003_add_note_color.sql`'], 'Each builds on the one before. Numbers make the order clear on each machine.');
mc('What is the trouble with changing a live table by hand?', 'The change is not recorded anywhere',
  ['It is slower than a script', 'MySQL undoes it at midnight', 'It locks the table for good'], 'Nobody can rebuild the same database on another machine.');

at('browser', 'A correct HTML skeleton');
order('Order the skeleton of an HTML page.', ['`<!DOCTYPE html>`', '`<html lang="en">`', '`<head>` with charset and title', '`<body>`'], 'The doctype always comes first, and it is never closed.');
mc('Why run a page through an HTML validator when it looks fine?', 'Browsers silently patch over mistakes',
  ['It makes the page load faster', 'Search engines require a certificate', 'It minifies the code'], 'A missing `>` or a stray tag can break in another browser or after the next edit.');
mc('Where does `<meta charset="utf-8">` belong?', 'At the start of `<head>`', ['At the end of `<body>`', 'Before the doctype', 'In a separate file'], 'The browser needs to know the encoding before it reads any text.');

at('browser', 'Variables, scope and modules');
bug('This throws an error. Tap the line that breaks a rule.', `const count = 0;
let name = 'Ada';
name = 'Grace';
count = count + 1;`, 4, 'A `const` cannot be assigned again. Use `let` for values that change.');
mc('What do you get for free with `<script type="module">`?', 'Strict mode, its own scope and `defer`',
  ['Support for very old browsers', 'Automatic error reports', 'Faster arithmetic'], 'You can also use `import` and `export`.');
out('What does this log?', `let x = 1;
{
  let x = 2;
}
console.log(x);`, '1', ['2', 'undefined', 'It throws an error'], '`let` is limited to its block, so the inner x is a different variable.');

at('browser', 'The DOM and events');
mc('Why prefer `mouseenter` over `mouseover` for a panel?', 'It fires once, not again for each child',
  ['It also works on touch screens', 'It fires before the pointer arrives', 'It can be cancelled'], '`mouseover` bubbles up from each child element that the pointer crosses.');
mc('Four functions each add and remove the same classes. What is a cleaner design?', 'One state variable and one `render()`',
  ['One function per class', 'A timer that corrects the classes', 'Inline styles on each element'], 'Then the screen always follows from the state, and the copies cannot drift apart.');
tf('The DOM is the HTML file exactly as it was sent.', false, 'It is a live tree built from the HTML. Scripts change it, and the browser repairs mistakes.');

at('browser', 'Passing server data to JavaScript');
mc('What is a safe way to put a PHP array into a script?', '`json_encode` with the hex flags',
  ['Joining the values with commas', '`implode` inside quotes', '`print_r`'], 'The `JSON_HEX_*` flags stop `</script>` in the data from ending the block early.');
mc('You have `<div data-user-id="7">` in `el`. How does JavaScript read the 7?', '`el.dataset.userId`', ['`el.userId`', '`el.data[\'user-id\']`', '`el.value`'], 'Dashes become camelCase, and the value is always a string.');
out('A map stores positions as text. What does this log?', `const id = '12,3';
console.log(id[0], id.split(',')[0]);`, '1 12', ['12 12', '1 3', '12 1'], 'Taking one character breaks at 10 and above. Keep the fields separate.');

at('browser', 'Fetch and JSON APIs');
mc('Which request body sends an entire form, hidden fields included?', '`new FormData(form)`', ['`form.innerHTML`', '`JSON.parse(form)`', '`form.textContent`'], 'The CSRF token goes along with the other fields.');
bug('The page reloads before the request finishes. Tap the line that needs `e.preventDefault()` after it.', `form.addEventListener('submit', async (e) => {
  const res = await fetch('/api/save', {
    method: 'POST', body: new FormData(form),
  });
  show(res.ok);
});`, 1, 'Without it the browser also sends the form in the normal way.');
mc('When does `fetch` reject?', 'When the network fails',
  ['On any status of 400 or above', 'When the reply is not JSON', 'When the reply is empty'], 'A 404 or 500 is still a reply, so test `res.ok`.');

at('browser', 'Progressive enhancement');
order('Order the layers of progressive enhancement.', ['HTML that works by itself', 'CSS that makes it clear and pleasant', 'JavaScript that makes it quicker'], 'Each layer may fail without taking down the one below.');
mc('A site shows a blank page when one script fails. What does that suggest?', 'All its content depends on JavaScript',
  ['Its server is too slow to send the HTML', 'Its images are missing', 'Its HTML is too long'], 'Send real content in the HTML and let scripts improve it.');

at('deploy', 'Keep private code out of the web root');
mc('Your host lets you write only inside the web root. How do you protect a private folder?', 'Deny access in an `.htaccess` file',
  ['Give it a long name', 'Put an empty file in it', 'Mark it as hidden in your editor'], 'For example `Require all denied`. Outside the web root is still better.');
tf('A `.php` file with passwords in the web root is safe as long as PHP never breaks.', true, 'PHP runs it and prints nothing. If the server ever sends it as plain text, the passwords are out, so move it.');

at('deploy', 'Configuration and secrets');
mc('Old credentials are commented out in your code. What should you do?', 'Revoke them at the provider and delete the comment',
  ['Leave them, since comments do not run and nobody sees them', 'Encode them in base64', 'Move them to the bottom of the file'], 'Anyone who can read the code can use them.');
bug('This config template should not be committed as it is. Tap the faulty line.', `return [
    'db_host' => '127.0.0.1',
    'db_user' => 'change-me',
    'db_pass' => 'Tr0ub4dor&3',
];`, 4, 'It looks like a real password. Use a placeholder such as `change-me`.');

at('deploy', 'Running locally');
mc('Why not test on the live site?', 'Each typo is public and bugs touch real data',
  ['Live sites cannot be changed while visitors use them', 'Browsers cache nothing there', 'It costs money for each visit'], 'A local copy lets you break things in private.');
mc('How does your laptop get the same tables as the live site?', 'Run the same migration files',
  ['Copy the users’ passwords', 'Guess from the PHP code', 'Connect to the live database'], 'That is the reason to keep them in git.');
tf('`php -S` is meant for serving a busy public site.', false, 'It is a small test server. Use a real web server in production.');

at('deploy', 'Deploying with confidence');
mc('Why deploy from a commit and not from your working folder?', 'Only finished, recorded work goes live',
  ['Commits upload faster', 'Git compresses the images', 'The folder may be on another disk'], 'A half-edited file in the folder would otherwise reach your visitors.');
mc('Which folder should never be uploaded to a web server?', '`.git/`', ['`css/`', '`img/`', '`js/`'], 'It holds your full history, and perhaps old secrets.');
mc('An automatic deploy needs an SFTP password. Where does it go?', 'In the repository’s secrets',
  ['In the workflow file', 'In the commit message', 'In a public wiki page'], 'The workflow reads it at run time, and it never appears in the code.');

at('deploy', 'HTTPS and production settings');
mc('A visitor types your address without `https`. What should the server do?', 'Redirect to the HTTPS address',
  ['Serve the page over HTTP', 'Show an error', 'Ask the visitor to log in'], 'Once HSTS is set, the browser will go straight to HTTPS next time.');

// A few more for the broader topics.
at('http', 'Requests and responses');
mc('Which header tells the browser that a reply is JSON?', '`Content-Type: application/json`', ['`Accept-Language: application/json`', '`Location: application/json`', '`Content-Length: application/json`'], 'Without it, PHP says `text/html`.');
at('http', 'Methods and status codes');
mc('A user is logged in but not allowed to open the admin page. Which status fits?', '403', ['401', '302', '500'], '401 means "log in first". 403 means "I know you, and the answer is no".');
at('http', 'Cookies and sessions under the hood');
mc('Where does PHP keep what you put into `$_SESSION`?', 'On the server', ['In the browser’s cookie', 'In the page’s HTML', 'In the address bar'], 'The cookie only carries the ID that finds it.');
at('auth', 'Guarding pages');
bug('Logged-out visitors get an error page full of details. Tap the line to guard first.', `<?php
session_start();
$id = $_SESSION['user_id'];
$notes = load_notes($id);`, 3, 'Check `isset($_SESSION["user_id"])` first, then redirect and `exit`.');
at('auth', 'Session fixation and logout');
order('Order a proper logout.', ['Receive a POST', 'Check its CSRF token', 'Empty the session data', 'Delete the session cookie', 'Destroy the session'], 'After that, redirect to the login page.');
at('auth', 'XSS and output escaping');
mc('When should text from a user be escaped?', 'When it is printed into the page', ['When it is first saved to the database', 'Only when it contains a `<script>` tag', 'When the user logs out again'], 'The right escaping depends on where the text goes: HTML, a URL or JavaScript.');
at('auth', 'CSRF tokens');
mc('A form from a page opened yesterday is refused. Why?', 'The session and its token have expired', ['The password was stored as a hash', 'The browser blocks old HTML pages', 'Tokens work only once per computer'], 'Show a friendly message and a fresh form.');
at('auth', 'Brute force and account enumeration');
mc('Why does `password_hash` take a noticeable time?', 'To make mass guessing expensive', ['To give the database time to connect', 'To hide the length of the password', 'To let the browser show a spinner'], 'One login barely notices it. Billions of guesses do.');
at('databases', 'Configuring PDO properly');
bug('Database errors pass silently. Tap the line to change.', `$opt = [
  PDO::ATTR_ERRMODE => PDO::ERRMODE_SILENT,
  PDO::ATTR_EMULATE_PREPARES => false,
];`, 2, 'Use `PDO::ERRMODE_EXCEPTION`.');
at('databases', 'Schema design and constraints');
mc('Which type suits a price in a shop?', '`DECIMAL(10,2)`', ['`FLOAT`', '`VARCHAR(10)`', '`TINYINT`'], 'A float cannot store 0.10 exactly. Whole cents in an `INT` work too.');
at('databases', 'Relationships and joins');
bug('Users without notes are missing from this list. Tap the line to change.', `SELECT u.name, COUNT(n.id)
FROM user u
JOIN note n ON n.user_id = u.id
GROUP BY u.id, u.name;`, 3, 'Use `LEFT JOIN`, which keeps users with no match and counts 0.');
at('databases', 'Transactions and atomic updates');
mc('An UPDATE says `WHERE id = 5 AND stock > 0`. How do you learn whether something was sold?', 'Check the number of changed rows', ['Run the same UPDATE a second time', 'Read the stock before the UPDATE', 'Wait for the database to throw an error'], '`rowCount()` is 1 if it worked and 0 if the stock was gone.');
at('databases', 'Query count and N+1');
mc('What is the usual fix for one query per row in a loop?', 'One query with a JOIN or `IN (…)`', ['A faster server with more memory', 'The same loop written in JavaScript', 'A transaction around the whole loop'], 'Fetch all you need at once, then group it in code.');
at('browser', 'Variables, scope and modules');
out('What does this log?', `const a = { n: 1 };
const b = a;
b.n = 5;
console.log(a.n);`, '5', ['1', 'undefined', 'It throws an error'], 'Both names point at one object. `const` protects the name, not the content.');
at('browser', 'The DOM and events');
bug('`btn` is null, so this throws. Tap the line to change.', `<head>
  <script src="app.js"></script>
</head>
<body><button id="btn">Go</button></body>`, 2, 'The script runs before the button exists. Add `defer`.');
at('browser', 'Passing server data to JavaScript');
out('What does this log?', `const el = { dataset: { count: '5' } };
console.log(el.dataset.count + 1,
  Number(el.dataset.count) + 1);`, '51 6', ['6 6', '51 51', '6 51'], 'Data attributes are always text, so convert them first.');
at('browser', 'Fetch and JSON APIs');
order('Order a login with `fetch`.', ['Stop the normal submit', 'Send the form data', 'Check `res.ok`', 'Read the JSON', 'Show the result'], 'In between, turn the button off so nobody sends it twice.');
at('deploy', 'Configuration and secrets');
mc('Why is a `.gitignore` entry not enough for a password file that was committed?', 'The old commits still contain it', ['The entry works only after a restart', 'Git ignores rules about passwords', 'The file is now read-only for you'], 'Change the password. Then clean up the history if needed.');
at('deploy', 'Running locally');
mc('A page works on your laptop but fails on the server. What do you compare first?', 'PHP versions and settings', ['The size of both screens', 'The colour of the error page', 'The names of the two computers'], 'The error log of the server usually names the cause.');
at('deploy', 'HTTPS and production settings');
mc('Which two settings are right for PHP errors on a live site?', 'Do not display them, but log them', ['Display them, but do not log them', 'Display them and log them', 'Neither display nor log them'], 'Visitors see a plain message, and you still find the cause.');
at('http', 'Redirects and Post/Redirect/Get');
mc('Which header sends the browser to another page?', '`Location`', ['`Referer`', '`Content-Type`', '`Set-Cookie`'], 'It goes with a 3xx status, such as 302 or 303.');
at('http', 'Seeing it yourself in DevTools');
mc('A click does nothing. Where do you look first in DevTools?', 'The Console, for a red error', ['The Elements tab, for the colours', 'The Application tab, for cookies', 'The Performance tab, for frames'], 'A script that threw an error stops right there.');
