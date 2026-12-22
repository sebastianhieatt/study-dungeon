// More questions for the topics in design.js.
at('layout', 'The box model');
mc('With `box-sizing: border-box`, a box has `width: 300px` and `padding: 20px`. How wide is its content?', '260px', ['300px', '340px', '280px'], 'The padding comes out of the 300px: 300 − 2·20.');
bug('This card is wider than 320px. Tap the line that makes the padding count on top.', `.card {
  box-sizing: content-box;
  width: 320px;
  padding: 16px;
}`, 2, 'With `content-box` the padding is added: 352px. Use `border-box`.');
order('Order the parts of a box from the inside out.', ['Content', 'Padding', 'Border', 'Margin'], 'The background covers the padding but not the margin.');
tf('Padding is coloured by the element’s own background.', true, 'Margin is outside the border, so it shows what is behind the element.');

at('layout', 'Flexbox beyond centering');
mc('A row is 600px wide. One child is `flex: 0 0 200px` and another is `flex: 1`. How wide is the second?', '400px', ['200px', '300px', '600px'], 'It takes what is left: 600 − 200.');
mc('A title sits on the left and a button on the right of a header. Which rule does that?', '`justify-content: space-between`', ['`align-items: stretch`', '`flex-direction: column`', '`flex-wrap: wrap`'], 'It pushes the first and last items to the two ends.');
bug('The menu items run off the side of a narrow phone. Tap the line to change.', `.menu {
  display: flex;
  gap: 1rem;
  flex-wrap: nowrap;
}`, 4, 'With `wrap`, items that do not fit move to the next line.');
mc('Three children have `flex: 1`, `flex: 1` and `flex: 2`. What share does the last one get?', 'Half', ['A third', 'A quarter', 'Two thirds'], '2 parts out of 1 + 1 + 2.');

at('layout', 'CSS Grid');
mc('A grid is 700px wide with a 20px gap. How many columns does `repeat(auto-fill, minmax(220px, 1fr))` make?', '3', ['2', '4', '1'], 'Three need 3·220 + 2·20 = 700, which just fits.');
mc('What does `1fr` mean?', 'One share of the leftover space', ['One pixel per frame', 'One full row', 'One unit of the current font size'], 'Two columns of `1fr` split what is left in half.');
bug('These cards become too narrow to read on phones. Tap the line to change.', `.cards {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 1rem;
}`, 3, 'It forces four columns on any screen. Use `repeat(auto-fill, minmax(16rem, 1fr))`.');
mc('Which layout is the best fit for Flexbox?', 'A row of buttons', ['A photo gallery with aligned rows', 'A calendar month', 'A dashboard with a sidebar and header'], 'One direction, sized by its content. The others need rows and columns together.');

at('layout', 'Responsive without breakpoints first');
mc('1rem is 16px and the screen is 1000px wide. What is `clamp(1rem, 1rem + 2vw, 2rem)`?', '32px', ['36px', '16px', '20px'], 'The middle is 16 + 20 = 36px, which is cut to the maximum of 32px.');
bug('On phones the second line of a long title is cut off. Tap the line to blame.', `.title {
  font-size: 2.5rem;
  height: 45px;
  overflow: hidden;
}`, 3, 'A fixed height cannot grow with its text. Remove it, or use `min-height`.');
mc('What is `px` still a good choice for?', 'Thin borders', ['Body text', 'The space between sections', 'The width of a page'], 'A 1px line need not grow with the text. Most other sizes should.');

at('layout', 'Media and container queries');
out('The screen is 800px wide. Which direction do the items run?', `.login { flex-direction: column; }
@media (width >= 576px) {
  .login { flex-direction: row; }
}`, 'In a row', ['In a column', 'Neither: it is an error', 'It depends on the text'], '800 is at least 576, so the later rule wins.');
mc('How should you check a page at different sizes?', 'Device toolbar, a real phone, and 200% zoom',
  ['On your own laptop, with the window at full size', 'By printing it', 'By reading the CSS again'], 'Each catches problems that the others miss.');

at('visual', 'Design tokens with custom properties');
bug('The button does not turn red. Tap the faulty line.', `:root {
  --danger: #b3261e;
}
button.delete {
  background: --danger;
}`, 5, 'A custom property must be read with `var(--danger)`.');
mc('What is a design token?', 'A named design decision, such as a colour or a gap',
  ['A password for the style guide', 'An image of the logo that is used on every page', 'A coin shown to users'], 'Use the name everywhere and the decision lives in one place.');
out('What is the gap?', `.list {
  gap: var(--space, 12px);
}

<ul class="list">…</ul>`, '12px', ['0', '1rem', 'The rule is ignored'], '`--space` is not set anywhere, so the fallback after the comma is used.');
tf('Two pages that copy the same gradient will always stay in step.', false, 'One copy gets edited and the other is forgotten. A shared token avoids that.');

at('visual', 'Typography');
mc('What is an advantage of a system font stack?', 'Nothing to download', ['It looks the same on every device', 'It has more weights than any web font', 'It works only on phones'], 'It uses fonts the device already has. Web fonts bring more personality at some cost.');
mc('Body text at 1rem needs a comfortable line height. Which fits?', '1.5', ['0.9', '1', '3'], 'Tight lines are tiring to read. Headings can go down to about 1.1.');

at('visual', 'Color and contrast');
mc('Grey `#767676` on white has a contrast of about 4.5 : 1. What is it good for?', 'Any text on the page', ['Only large headings', 'Only borders', 'Nothing: it fails'], 'It just meets the minimum for normal text.');
mc('What makes `oklch` handy for palettes?', 'Changing the hue keeps the lightness',
  ['It has fewer colours to choose from', 'It is always high contrast', 'It prints without ink'], 'In `rgb`, a yellow and a blue with similar numbers look very different in brightness.');
mc('White text sits on a photo. What should you check?', 'The contrast at its lightest spot',
  ['The average colour of the photo', 'The file size', 'The contrast at its darkest spot'], 'Text must be readable at the worst place, so add a dark layer if needed.');
bug('Colour-blind users may miss this error. Tap the line that should not be the only signal.', `<style>
  .bad { outline: 2px solid red; }
</style>
<label for="age">Age</label>
<input id="age" class="bad">`, 2, 'Add a message in words, such as "Enter a number".');

at('visual', 'Spacing and hierarchy');
mc('Which set of gaps comes from a spacing scale?', '4, 8, 16, 24, 32', ['7, 10, 13, 30, 41', '5, 5, 5, 5, 5', '1, 2, 3, 100, 101'], 'A short list of steps makes pages look calm and choices quick.');
mc('How many main actions should stand out on one screen?', 'One', ['As many as there are buttons', 'Three', 'None'], 'If everything shouts, nothing is heard.');
mc('A card’s title and description look the same. What is the simplest improvement?', 'A heavier title and quieter text',
  ['A line break between them', 'A different font for each card', 'All capitals for both'], 'Weight and colour create a hierarchy without making anything larger.');

at('visual', 'Components instead of copies');
mc('Why prefer classes to IDs for styling?', 'They can be reused and are easy to override',
  ['Browsers read classes first', 'IDs cannot have a background or a hover effect', 'Classes are always unique'], 'An ID beats any number of classes, which soon leads to `!important`.');
mc('You meet `!important` all over a stylesheet. What does it usually mean?', 'Rules are fighting over the same property',
  ['The page is very important', 'The stylesheet was written for an older browser', 'The file is too short'], 'One class per state removes most of these fights.');
out('What colour is the text?', `.note { color: green; }
.warn { color: orange; }

<p class="warn note">Hi</p>`, 'Orange', ['Green', 'Black', 'A mix of both'], 'Both are single classes, so the later rule in the CSS wins. The order in `class` does not matter.');

at('motion', 'When motion helps');
mc('A 300 ms entrance animation runs on a page people open 20 times a day. What should you do?', 'Shorten it or show it once',
  ['Make it longer so that it is noticed', 'Add a sound', 'Play it twice'], 'Repeated decoration turns into waiting.');
tf('An animation can help people understand what has just changed.', true, 'For example, a deleted row that slides away shows where it went.');
mc('How long should a panel take to open?', '200–400 ms', ['10–20 ms', '900–1200 ms', '2–3 seconds'], 'Short enough not to be in the way, long enough to follow.');

at('motion', 'What to animate (and what not to)');
bug('This loading animation is janky. Tap the property that forces layout on each frame.', `@keyframes slide {
  from { opacity: 0; left: -200px; }
  to   { opacity: 1; left: 0; }
}`, 2, 'Use `transform: translateX(-200px)` in place of `left`.');
mc('Why is animating `transform` cheap?', 'The finished layer is moved, with no new layout',
  ['It changes fewer colours', 'It skips every second frame to save some work', 'It runs on the web server'], 'Width, height and margin make the browser place everything again.');

at('motion', 'Timing and easing');
mc('A dialog closes. Which easing is the usual choice?', '`ease-in`', ['`ease-out`', '`linear`', '`steps(2)`'], 'It starts gently and speeds up as it leaves.');
mc('Why store durations in tokens such as `--dur-fast`?', 'So similar things move alike',
  ['So the browser can skip them', 'So users can edit them', 'So they run on the graphics chip'], 'Consistent timing makes an interface feel like one product.');
tf('`linear` is the most natural easing for a panel.', false, 'Real things speed up and slow down. Linear suits constant motion, such as a spinner.');

at('motion', 'Reduced motion');
bug('This reduced-motion rule does nothing. Tap the faulty line.', `@media (prefers-reduced-motion: no-preference) {
  * {
    animation-duration: 1ms !important;
    transition-duration: 1ms !important;
  }
}`, 1, 'The value must be `reduce`. As written, it removes motion only for people who do not mind it.');
mc('How can you test reduced motion without changing your system?', 'Emulate it in DevTools',
  ['Lower the screen brightness', 'Use a private window', 'Slow down the network'], 'It is in the Rendering panel. The macOS switch is under Accessibility, Display.');
mc('Which animation is usually fine under reduced motion?', 'A short fade', ['A full-screen zoom', 'A parallax background', 'A spinning card'], 'Large movement is what causes dizziness.');

at('motion', 'Interaction states');
mc('A collapsed strip opens a form when it is clicked. What does it need?', 'A visible label, on a real `<button>`',
  ['A brighter gradient', 'A longer animation, so that people notice it', 'A tooltip on hover only'], 'People must be able to see that it can be opened, and reach it by keyboard.');
mc('Why use `:focus-visible` and not plain `:focus` for the ring?', 'It stays hidden for mouse clicks',
  ['It works only in dark mode', 'It is faster to draw', 'It applies to disabled buttons'], 'Keyboard users still see it, so nobody has a reason to remove the outline.');

at('forms', 'Semantic HTML');
mc('Which heading order is right?', 'h1, h2, h3, h2', ['h1, h3, h2, h4', 'h2, h1, h3, h3', 'h1, h4, h4, h1'], 'One h1, and no skipped levels on the way down. Going back up is fine.');
bug('A screen-reader user cannot find this page’s title. Tap the line to change.', `<body>
  <div id="title">Tools</div>
  <main>
    <h2>Timer</h2>
  </main>
</body>`, 2, 'Use `<h1>`. A `<div>` has no meaning, so it is not announced as a heading.');
tf('`lang="en"` on `<html>` helps a screen reader choose the right voice.', true, 'Without it, English may be read with the rules of another language.');

at('forms', 'Designing good forms');
mc('What does `autocomplete="current-password"` tell a password manager?', 'Fill in the saved password',
  ['Suggest a new password', 'Never store the password', 'Show the password on screen'], 'On a sign-up form, use `new-password` to get a suggestion.');
bug('The password is visible while typing. Tap the line to change.', `<label for="pw">Password</label>
<input id="pw" name="password" type="text"
       autocomplete="current-password" required>
<button type="submit">Sign in</button>`, 2, 'It needs `type="password"`.');

at('forms', 'Error and feedback states');
order('Order what should happen when a form fails.', ['The server rejects the form', 'The page shows the error next to the field', 'Focus or an alert points the user to it', 'The user fixes that field and sends again'], 'Everything else they typed should still be there.');
mc('A request is running after a click on "Save". What should the button do?', 'Turn off and say "Saving…"',
  ['Disappear', 'Stay the same', 'Turn red'], 'It shows progress and prevents a double click.');
mc('Where should an error message go?', 'Next to the field it is about', ['In the browser console', 'At the very bottom of the page', 'In a new tab'], 'People should not have to search for the problem.');

at('forms', 'Testing accessibility');
mc('You Tab to a button. Which keys should press it?', 'Enter and Space', ['Escape', 'Only the arrow keys', 'Shift and Tab'], 'A real `<button>` does this for you.');
mc('Which tool comes with every Mac for a screen-reader test?', 'VoiceOver', ['Lighthouse', 'axe', 'Figma'], 'Cmd+F5 turns it on. Try moving through the page by headings.');
match('Match each test to what it finds.', [['Keyboard only', 'Things you cannot reach'], ['Screen reader', 'Controls with no name'], ['200% zoom', 'Cut-off text'], ['Automated checker', 'Missing attributes and low contrast']], 'Automatic tools find about a third of the problems. The rest takes a person.');

at('process', 'Start from the user’s task');
mc('What is the main task on a login page?', 'Getting in', ['Reading the news', 'Admiring the gradient', 'Learning the company’s history'], 'Every element should help with that or stay out of the way.');
mc('A returning user opens a page of tools. What should be largest?', 'The names of the tools', ['The date', 'A picture of the team', 'The footer links'], 'They scan for a name they know.');
tf('You should know who will use a page before you choose its layout.', true, 'A daily user and a first-time visitor need different things first.');

at('process', 'Sketch, wireframe, then style');
mc('What is the point of sketching on paper first?', 'Bad ideas are cheap to throw away',
  ['Paper shows the true colours', 'Users prefer handwriting', 'It replaces testing'], 'Nobody gets attached to a two-minute sketch.');
match('Match each stage to what it settles.', [['Sketch', 'Which boxes there are'], ['Wireframe', 'Layout and hierarchy'], ['Styled design', 'Colour and type']], 'Settling one thing at a time keeps changes small.');

at('process', 'Visual direction and consistency');
mc('In a hard-shadow style, what does `box-shadow: 6px 6px 0 black` look like?', 'A solid copy, down and to the right',
  ['A soft glow all around the box, 6px wide', 'A thin line on top', 'A shadow inside the box'], 'The third value is the blur, and it is zero.');
mc('You pick 3px black outlines as your style. What follows?', 'Buttons and inputs get them too',
  ['Only the header gets them', 'Each page picks its own width', 'Shadows are no longer allowed'], 'A direction works only if you commit to it everywhere.');
tf('Corner radii should come from a few set values.', true, 'Keep them as tokens. Many slightly different corners look like mistakes.');

at('process', 'Critiquing your own design');
mc('What does the squint test tell you?', 'Whether the main thing still stands out',
  ['Whether the text is spelled right', 'Whether the page is fast', 'Whether the colours match the logo'], 'Blurring removes the detail and leaves only the hierarchy.');
mc('Which state do designers forget most easily?', 'The page with no data yet', ['The home page', 'The page with ten items', 'The logo'], 'New users see the empty state first.');
bug('Tap the line that breaks the spacing scale of 4, 8, 16, 24 and 32.', `.card    { padding: 16px; }
.card h2 { margin-bottom: 8px; }
.card p  { margin-bottom: 13px; }
.grid    { gap: 24px; }`, 3, 'One-off numbers add up to a page that feels untidy. Use 8px or 16px.');

// A few broader ones.
at('layout', 'The box model');
mc('Two boxes sit side by side with `margin: 10px` in a flex row. How far apart are they?', '20px', ['10px', '0', '15px'], 'Margins do not collapse in a flex container, so both count.');
at('layout', 'Responsive without breakpoints first');
mc('What does `width: min(100%, 40rem)` do?', 'Fills small screens and stops at 40rem',
  ['Is always 40rem wide', 'Is at least 40rem wide', 'Fills every screen completely'], '`min()` takes the smaller value, so the box never overflows.');
at('visual', 'Typography');
mc('A type scale has ratio 1.25 and the base is 16px. What is one step down?', '12.8px', ['14px', '12px', '20px'], '16 / 1.25.');
at('motion', 'What to animate (and what not to)');
mc('What can a CSS `@keyframes` animation do that a transition cannot?', 'Run as soon as the element appears',
  ['Change colours', 'Use easing', 'Last longer than a second'], 'It brings its own starting frame. A transition needs a change from a painted state.');
at('motion', 'Interaction states');
out('The button is disabled. How opaque is it?', `button          { opacity: 1; }
button:hover    { opacity: .9; }
button:disabled { opacity: .5; }`, '0.5, even when hovered', ['0.9 when hovered', '1', '0.45'], '`:hover` and `:disabled` have equal weight, so the later rule wins.');
at('forms', 'Semantic HTML');
mc('When is a `<div>` the right choice?', 'For a wrapper that only serves layout',
  ['For a control that people click or tap often', 'For the page title', 'For the main menu'], 'It has no meaning of its own, which is fine when there is nothing to say.');
at('forms', 'Testing accessibility');
tf('An image that carries information needs an `alt` text.', true, 'A screen reader reads it aloud. Purely decorative images take an empty `alt=""`.');
at('process', 'Start from the user’s task');
mc('You can remove one thing from a checkout page. Which is the best candidate?', 'A carousel of other products', ['The total price', 'The pay button', 'The delivery address'], 'It pulls people away from the one task they came to finish.');

// A few more for the broader topics.
at('layout', 'The box model');
mc('Two stacked blocks have bottom margin 30px and top margin 20px. How far apart are they?', '30px', ['50px', '20px', '10px'], 'Vertical margins collapse: only the larger one counts. They do not collapse in flex or grid.');
at('layout', 'Flexbox beyond centering');
bug('A long file name pushes the delete button off the card. Tap the line to add `min-width: 0` after.', `.row { display: flex; }
.delete { flex: 0 0 auto; }
.name {
  flex: 1;
  overflow: hidden;
}`, 4, 'Flex items do not shrink below their content unless you allow it.');
at('layout', 'CSS Grid');
out('How wide is the first column?', `.page {
  display: grid;
  width: 900px;
  gap: 0;
  grid-template-columns: 1fr 200px 1fr;
}`, '350px', ['300px', '450px', '233px'], '(900 − 200) / 2.');
at('layout', 'Responsive without breakpoints first');
mc('Why put `max-width: 100%` on images?', 'So they never overflow a narrow screen', ['So they load in a smaller file size', 'So they always fill the whole window', 'So they keep their original colours'], 'Add `height: auto` to keep their shape.');
at('layout', 'Media and container queries');
bug('These styles apply on large screens, but should apply on small ones. Tap the faulty line.', `.menu { display: flex; }
@media (min-width: 600px) {
  .menu { flex-direction: column; }
}`, 2, 'For small screens use `max-width: 600px`, or make the column the default.');
at('visual', 'Design tokens with custom properties');
out('How large is the text?', `.note { font-size: var(--size, 18px); }
/* --size is not set anywhere */`, '18px', ['0', '16px', 'The rule is an error'], 'The second value is the fallback.');
at('visual', 'Typography');
mc('A page uses five fonts and eight sizes. What is the best first step?', 'Cut it down to one or two fonts and a scale', ['Add one more font that links all the others', 'Make every size a little larger than it is', 'Set the whole page in bold capital letters'], 'A few steps that repeat look planned.');
at('visual', 'Color and contrast');
mc('Dark mode: why avoid pure white text on pure black?', 'The harsh contrast can tire the eyes', ['Screens cannot show both at once', 'It fails the WCAG contrast minimum', 'Browsers swap the two colours back'], 'Slightly softer tones still pass 4.5 : 1 easily.');
at('visual', 'Spacing and hierarchy');
mc('Which gap should be larger?', 'The one between two sections', ['The one between a label and its field', 'The one between an icon and its text', 'The one between two lines of a paragraph'], 'Space shows what belongs together.');
at('visual', 'Components instead of copies');
mc('You need a red version of `.button`. What is the cleanest way?', 'Add a second class that changes the colour', ['Copy the rule and rename it to `.button2`', 'Write the colour into each button’s HTML', 'Make `.button` red and repair the others'], 'For example `class="button danger"`.');
at('motion', 'What to animate (and what not to)');
mc('A panel should slide open without pushing other content each frame. What do you animate?', '`transform`', ['`height`', '`margin-top`', '`padding`'], 'It does not change the layout.');
at('motion', 'Timing and easing');
out('When does the third item start to move?', `.item {
  transition: opacity 200ms;
  transition-delay: calc(var(--i) * 50ms);
}
/* third item: --i is 2 */`, 'After 100 ms', ['After 150 ms', 'After 200 ms', 'At once'], '2 × 50 ms. A short stagger guides the eye.');
at('motion', 'Reduced motion');
tf('Reduced motion means that the page must not give any visual feedback.', false, 'Colour changes and short fades are fine. Large movement is the problem.');
at('motion', 'Interaction states');
mc('How large should a touch target be, as a rule of thumb?', 'About 44 × 44 px', ['About 16 × 16 px', 'About 24 × 10 px', 'About 120 × 120 px'], 'A fingertip is far less exact than a mouse.');
at('forms', 'Semantic HTML');
mc('Which element should hold links to the main parts of a site?', '`<nav>`', ['`<section>`', '`<aside>`', '`<span>`'], 'Screen readers can then jump straight to it.');
at('forms', 'Designing good forms');
mc('Which `type` brings up the keyboard with @ on a phone?', '`email`', ['`text`', '`password`', '`search`'], 'The right type saves taps and checks the format.');
at('forms', 'Error and feedback states');
mc('Which error message helps most?', '"Use at least 8 characters"', ['"Invalid input"', '"Error 422"', '"Something is wrong here"'], 'Say what to do, not just that it failed.');
at('forms', 'Testing accessibility');
mc('You press Tab and cannot see where you are. What is missing?', 'A visible focus style', ['A higher contrast mode', 'An `alt` text for the link', 'A heading on the page'], 'Never remove the outline without a replacement.');
at('process', 'Start from the user’s task');
mc('Three of four people miss the search box in a test. What do you change?', 'The place or weight of the search box', ['The people that you picked for the test', 'The text of the instructions you gave', 'The speed at which the results load'], 'If people miss it, the design hides it.');
at('process', 'Critiquing your own design');
mc('Which content should you use to test a card layout?', 'Very long and very short real texts', ['The same perfect title for each card', 'Grey boxes in place of any text', 'Only the texts that fit on one line'], 'Real data breaks layouts that placeholder text does not.');

// ---- Third batch: at least 8 questions per topic ----
at('layout', 'Media and container queries');
mc('Which rule lets a card use container queries on its parent?', '`container-type: inline-size` on the parent',
  ['`display: container` on the card', '`@media (container)` on the body', '`position: relative` on the parent'],
  'The parent must be marked as a container. Then `@container (width > 30rem)` rules inside it respond to its width.');
mc('Which widths make a sensible quick test set?', '320px, 390px, 768px and a desktop width',
  ['Only 1280px', 'Only your own phone', '100px and 5000px'], 'Add a real phone and 200% browser zoom.');

at('visual', 'Design tokens with custom properties');
mc('Two stylesheets each copy the same gradient. What does moving it into one `tokens.css` give you?', 'One place to change it for both',
  ['A faster download', 'Sharper colours', 'Support for very old browsers that lack variables'], 'Both files use `var(--bg-gradient)`, so a change lands everywhere at once.');

at('visual', 'Spacing and hierarchy');
mc('Each card holds a link, a `<br>`, then its description, all at one size. What makes it clearer?', 'A heading for the name and quieter text below',
  ['More `<br>` tags', 'Bold for every word', 'A larger font for both the name and the description'], 'Size, weight and colour separate the name from the detail; margins replace the `<br>`.');

at('visual', 'Components instead of copies');
mc('Why does an ID rule beat a class rule for the same property?', 'IDs have higher specificity',
  ['IDs always come later in the file', 'Classes only set colours', 'Browsers read IDs first'], 'One ID outweighs any number of classes. That fight is often why `!important` appears.');
tf('The same component can be defined twice in a stylesheet without causing trouble.', false, 'The later block quietly overrides parts of the first, so nobody knows which rule wins. Keep one block per component.');

at('motion', 'When motion helps');
mc('A panel swap takes 900 ms and runs many times a session. What should change?', 'Shorten it to about 200–400 ms',
  ['Make it 2 seconds', 'Add a sound', 'Keep it, as slow motion always looks smooth and calm'], 'Layout changes feel quick at 200–400 ms. Repeated slow motion becomes waiting.');
mc('Which motion is decoration rather than explanation?', 'Cards growing in on every page load',
  ['A panel sliding from the button that opened it', 'A highlight on the item just added', 'A shake on a wrong password'], 'The others tell you where something came from or what changed. Decoration is fine once, but costs time on every visit.');
tf('Motion that shows where a panel came from helps users follow the change.', true, 'It links the new state to the action that caused it.');

at('motion', 'What to animate (and what not to)');
mc('A login card animates `width`. Why can the text inside look jittery?', 'The text rewraps on every frame',
  ['`width` cannot be animated', 'The GPU is too slow for text', 'The font files are downloaded again on every frame'], 'Each frame changes the layout. Animate `transform` or fade with `opacity` instead.');

at('motion', 'Timing and easing');
mc('Which easing suits an element leaving the screen?', '`ease-in`',
  ['`ease-out`', '`linear`', '`step-end`'], 'It starts slowly and speeds away. Entering things use `ease-out`.');
mc('What does `cubic-bezier()` let you do?', 'Define your own easing curve',
  ['Draw curved borders', 'Bend text along a path', 'Set a colour gradient between two custom properties'], 'Keep a few custom curves as tokens and reuse them.');

at('motion', 'Reduced motion');
mc('Why is `!important` acceptable in a reduced-motion rule?', 'It must beat every component’s animation',
  ['It makes the rule load first', 'Media queries require it', 'It turns off JavaScript animations on the page as well'], 'The rule is meant to override everything, which is the rare case `!important` is for.');
mc('Which illness is the main reason for the reduced-motion setting?', 'Vestibular disorders that cause dizziness',
  ['Colour blindness', 'Poor eyesight that makes small text hard to read', 'Hearing loss'], 'Large movement on screen can make some people dizzy or sick.');

at('forms', 'Error and feedback states');
mc('A failed login silently reloads an empty form. What is the main problem?', 'The user does not know what went wrong',
  ['The page loads too slowly', 'The password is shown', 'Screen readers cannot read forms that reload the page'], 'Show a clear message near the form, and keep what they typed, except the password.');

at('process', 'Sketch, wireframe, then style');
mc('When do the design tokens come in?', 'After the wireframe settles layout and hierarchy',
  ['Before any sketching', 'Only after launch', 'Never, on small sites with only a page or two'], 'Colours and type go on once the structure works in grey.');
mc('Which tools suit a quick wireframe?', 'Paper, Excalidraw or Figma',
  ['A finished stylesheet', 'A database', 'A photo editor, with every colour already chosen'], 'Anything that is fast to change and throw away.');

at('process', 'Visual direction and consistency');
mc('The cards are bold with thick outlines, but the inputs keep the browser’s thin grey border. What is the fix?', 'Give inputs the same border weight and radius',
  ['Remove the card outlines', 'Make the inputs invisible', 'Use a new, more playful font for all the inputs'], 'Same visual language everywhere: inputs follow the card style.');
mc('Which rule sums up consistency?', 'Same thing, same look; different thing, different look',
  ['Every element looks unique', 'Use as many colours as possible', 'Only buttons need a style'], 'People learn the look once and then trust it.');
