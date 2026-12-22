// Combined questions for Web Design: each joins two or three topics.

// ---- Layout ----
combo(['layout/The box', 'layout/Flexbox']);
out('How wide is each `.main`? The row has one `.side` and two `.main` children.', `* { box-sizing: border-box; }
.row {
  width: 640px;
  padding: 20px;
  display: flex;
  gap: 20px;
}
.side { flex: 0 0 100px; }
.main { flex: 1; }`, '230px', ['250px', '270px', '200px'], 'The padding comes out of the 640, which leaves 600. Two gaps take 40 and the side takes 100. That leaves 460 for two, so 230 each.');
combo(['layout/CSS Grid', 'layout/The box']);
out('How many columns does this make, and how wide are they?', `* { box-sizing: border-box; }
.cards {
  width: 740px;
  padding: 20px;
  display: grid;
  gap: 20px;
  grid-template-columns:
    repeat(auto-fill, minmax(200px, 1fr));
}`, '3 of 220px', ['3 of 200px', '3 of 233px', '2 of 340px'], 'There are 700px inside the padding. Three columns need 3 × 200 + 2 × 20 = 640, and four need 860. `1fr` shares the rest: (700 − 40) / 3 = 220.');
combo(['layout/Media', 'layout/Flexbox']);
mc('A card puts its picture beside the text from `@media (width >= 40rem)`. In a 300px sidebar on a laptop the text is squashed. What fixes the card everywhere?', 'A container query on the card’s parent',
  ['A media query with a larger number', '`flex: 1` on both of the children', 'A fixed height on the card’s picture'],
  'The media query asks about the screen, which is wide, though the space for the card is not. A container query asks about the parent, so it works in any place.');
combo(['layout/Responsive', 'layout/CSS Grid']);
bug('On a 320px phone the page scrolls sideways. Tap the line to change.', `.page { padding: 1rem; }
.cards {
  display: grid;
  gap: 1rem;
  grid-template-columns:
    repeat(auto-fill, minmax(20rem, 1fr));
}`, 6, '20rem is 320px, but the padding leaves only 288px, and `minmax` never goes below its minimum. `minmax(min(20rem, 100%), 1fr)` lets the column shrink.');

// ---- Visual ----
combo(['visual/Design tokens', 'visual/Color']);
mc('A dark theme changes one token, `--surface`, from white to `#222`. Text uses `--ink`, which is `#111`. What goes wrong?', 'The text almost vanishes: change `--ink` with it',
  ['Nothing: tokens keep the contrast ratio the same', 'Only links change: they do not use the ink token', 'The text turns white: the browser corrects contrast'],
  'Contrast is a property of a pair. A token changes one side everywhere at once, so a theme has to set surface and ink together, then check every pair.');
combo(['visual/Typography', 'visual/Design tokens']);
mc('`--step-2` is two steps up a type scale with base `1rem` and ratio 1.25. A reader has set their browser font to 20px. How big is a `--step-2` heading for them?', '31.25px',
  ['25px', '30px', '50px'], 'Two steps are 1.25 × 1.25 = 1.5625rem. 1rem is the reader’s 20px, so 1.5625 × 20 = 31.25px. With the usual 16px it would be 25px.');
combo(['visual/Components', 'visual/Design tokens']);
out('What padding does `<div id="news" class="card compact">` get? 1rem is 16px.', `:root { --gap: 1rem; }
.card { padding: var(--gap); }
.compact { --gap: 0.5rem; }
#news { padding: 10px; }`, '10px', ['8px', '16px', '18px'], 'The token does become 0.5rem here, so `.card` alone would give 8px. But an ID beats a class. This is why components should be styled with classes.');
combo(['visual/Color', 'visual/Spacing']);
mc('A grey with a contrast of 3.2:1 on white is used for a 28px heading and a 14px caption. Which is right?', 'The heading passes; darken the caption and keep it small',
  ['Both pass, as 3:1 is the minimum for any kind of text', 'Both fail, as all text on a page needs at least 4.5:1', 'The caption passes, as quiet text is meant to look lighter'],
  'Large text needs 3:1 and normal text 4.5:1. The caption can still look less important through its size, weight and space. Those do not cost contrast.');

// ---- Motion ----
combo(['motion/What to', 'motion/Timing']);
bug('The menu should slide in, but it jumps. Tap the line to change.', `.menu {
  transform: translateX(-100%);
  transition: left 200ms ease-out;
}
.menu.open {
  transform: none;
}`, 3, 'The rule that changes is `transform`, but the transition watches `left`. The time and the easing are fine. `transform` is also the cheap one to animate.');
combo(['motion/Reduced', 'motion/What to']);
out('With reduced motion on, what does the user see when a `.toast` is added?', `.toast {
  opacity: 0;
  animation: show 300ms forwards;
}
@keyframes show { to { opacity: 1; } }
@media (prefers-reduced-motion: reduce) {
  .toast { animation: none; }
}`, 'No toast at all', ['The toast at once', 'A 300ms fade', 'The toast for 300ms'], 'Only the animation ever raises the opacity from 0. Without it the toast stays invisible. Shorten the animation to 1ms, or make the base style the visible one.');
combo(['motion/Timing', 'motion/Interaction']);
mc('A button shrinks while it is pressed, with `transition: transform 500ms ease-in`. People say that it feels dead. Why, and what fixes it?', 'It starts slowly and takes long: about 100ms, `ease-out`',
  ['It uses the wrong property: animate `width`, `ease-in`', 'It is too quick to notice: about 900ms, `linear`', 'It needs no pressed state at all: use hover in its place'],
  'A tap lasts about 100ms, and `ease-in` hardly moves in that time. Feedback needs a fast start, so `ease-out`, within 100 to 200ms.');
combo(['motion/When motion', 'motion/Timing', 'motion/Reduced']);
match('Match each case to the best motion.', [['A panel opens after a click', '`ease-out`, about 250ms'], ['A message leaves the screen', '`ease-in`, about 200ms'], ['The user has asked for less motion', 'A short fade, no sliding'], ['A page that is opened 20 times a day', 'No intro animation']],
  'Things that arrive start fast, and things that leave speed up. Motion should explain a change, so repeated decoration turns into waiting.');

// ---- Forms ----
combo(['forms/Semantic', 'forms/Testing']);
mc('A `<div class="button" onclick="save()">` looks perfect and works with a mouse. Which quick test shows the problem, and what is the fix?', 'Press Tab: it is skipped. Use a `<button>`',
  ['Zoom to 200%: it is cut off. Use `rem` for it', 'Check the contrast: it is low. Use a darker colour', 'Run Lighthouse only: a score of 100 proves it is fine'],
  'A `<div>` cannot be focused, ignores Enter and Space, and is not announced as a button. A real `<button>` gives you all of that. Automatic tools find only part of the problems.');
combo(['forms/Error', 'forms/Designing']);
bug('A screen reader says the field is invalid, but never reads the reason. Tap the line to change.', `<label for="mail">Email</label>
<input id="mail" name="mail" type="email"
  aria-invalid="true"
  aria-describedby="mail-error">
<p class="error">Use a full address.</p>`, 5, '`aria-describedby` points at an `id`, and nothing on the page has it. The paragraph needs `id="mail-error"`.');
combo(['forms/Designing', 'forms/Semantic', 'forms/Error']);
match('Match each need to the markup.', [['The question above a group of radio buttons', '`<legend>` in a `<fieldset>`'], ['A rule that is read out with its input', '`aria-describedby`'], ['A message that appears after a fetch', '`role="alert"`'], ['A password manager offers a new password', '`autocomplete="new-password"`']],
  'Each one tells software something that a sighted user gets from the layout: what belongs together, what explains what, and what just changed.');
combo(['forms/Error', 'forms/Designing']);
mc('A sign-up with five fields comes back from the server: the username is taken. What should the page show?', 'All values but the password, and the error at the username',
  ['An empty form, with the error in a list at the very top', 'All values, the password too, and a red username outline', 'A new page that has only the error and a link to go back'],
  'Keep what people typed, so they fix one field, not five. Do not send a password back. The message has to be text beside the field, as colour alone is not enough.');

// ---- Process ----
combo(['process/Start', 'process/Sketch', 'process/Visual', 'process/Critiquing']);
order('Put a page redesign in order.', ['Write down who uses the page and for what', 'Sketch boxes and labels on paper', 'Make a wireframe in greyscale', 'Add colours and type from your tokens', 'Run the squint test and the rest of the checklist'],
  'Each step is harder to undo than the one before. Choosing colours early makes a weak layout look finished.');
combo(['process/Start', 'process/Critiquing']);
mc('People come to a library site to search for books. In a squint test only the big photo of the building stands out. What should change?', 'Make the search box the strongest thing on the page',
  ['Nothing: a strong photo is what a squint test looks for', 'Add a second photo, so that the page looks balanced', 'Make every part larger, so that all of it stands out'],
  'The squint test says what is strongest. The user’s task says what should be. Here they do not match, and making everything strong makes nothing strong.');
combo(['process/Visual', 'process/Critiquing']);
mc('"Cancel" and "Delete account" are both large red filled buttons. Contrast, spacing and alignment all pass. What is still wrong?', 'Different actions look the same, so mistakes are easy',
  ['Nothing: the same look on every button is consistent', 'Red is never allowed on a button, even for deleting', 'Both are too small for a finger on a phone screen'],
  'Consistent means the same thing gets the same look, and a different thing a clearly different one. A checklist of numbers does not catch this.');
combo(['process/Sketch', 'process/Critiquing']);
mc('A wireframe shows six cards with short titles. On the first day the page has no cards, and later a title of 90 letters breaks the layout. What was missing from the sketches?', 'The empty case and the longest real content',
  ['Colours, as greyscale hides this kind of problem', 'A version at 1280px, as cards need more width', 'A type scale, as long titles need smaller text'],
  'Neat sample content hides the states that break a page. They are on the critique list, but they are cheapest to solve on paper.');

// ---- Across floors ----
combo(['layout/Responsive', 'visual/Typography', 'forms/Testing']);
mc('A heading uses `font-size: 6vw`. It looks right on every screen size, but fails one accessibility test. Which, and what is the fix?', 'Zoom: use `clamp()` with a `rem` part in it',
  ['Contrast: use a heavier weight for the heading', 'Keyboard: use an `<h1>`, so it can be focused', 'Zoom: use `10vw`, so that the text starts larger'],
  '`vw` follows the window, not the reader’s zoom or font setting, so the text does not grow. `clamp(1.75rem, 1.2rem + 2vw, 2.5rem)` has parts that do.');
combo(['visual/Color', 'forms/Error', 'process/Critiquing']);
mc('You take a greyscale screenshot of a form with one wrong field, and you cannot find the wrong field. What does this prove?', 'The error is shown by colour alone: add a message',
  ['The red is too light: use a darker red outline', 'The test is unfair: nobody sees only in grey', 'The wireframe is bad: move the field to the top'],
  'Some people cannot tell that red from the normal border. A darker red has the same problem. A text message beside the field works for everyone.');
combo(['layout/The box', 'motion/Interaction', 'motion/What to']);
mc('Cards in a flex row get a 2px border on hover, and the cards beside them jump. `box-sizing` is `border-box` and the cards have no fixed width. What is the smallest fix?', 'Use `outline`, as it takes up no space',
  ['Add a transition, so that the jump is smooth', 'Use `content-box`, so that the border is inside', 'Give the border a `z-index` above the others'],
  'A border is part of the box, so a card sized by its content grows by 4px. A transition would only reflow the row on every frame. An outline is drawn on top.');
combo(['visual/Design tokens', 'motion/Reduced', 'motion/Timing']);
out('The user has reduced motion on. What still moves slowly?', `:root { --dur: 300ms; }
@media (prefers-reduced-motion: reduce) {
  :root { --dur: 1ms; }
}
.card  { transition: transform var(--dur); }
.panel { transition: transform var(--dur); }
.menu  { transition: transform 300ms; }`, 'Only the menu', ['Nothing', 'All three', 'The card and the panel'], 'One token switches off everything that uses it. The menu has its own number, so it misses the change. A raw value is a decision that nobody can find later.');
combo(['process/Start', 'layout/Media', 'forms/Semantic', 'forms/Testing']);
order('Build a booking form mobile-first. Put the steps in order.', ['Write down what the visitor wants to do', 'Sketch it at 390px', 'Write the HTML with labels and buttons', 'Style the small screen with no queries', 'Add `@media (width >= 48rem)` for larger screens', 'Test it with the keyboard and at 200% zoom'],
  'The task decides the content, the HTML gives it meaning, and the base styles are the phone version. Queries then only add layout.');
combo(['motion/What to', 'layout/Responsive', 'visual/Design tokens', 'forms/Semantic']);
match('Match each symptom to its cause.', [['Text jitters while a panel opens', 'The panel animates `width`'], ['The second line of a title is cut off', 'A fixed `height` on the title'], ['A new brand colour needs 40 edits', 'Raw colours in place of tokens'], ['The Tab key skips the menu button', 'The button is a `<div>`']],
  'Four different floors, one habit: let the browser and the system do the work, and do not fix a size, a colour or a role by hand.');

// ---- Third batch: 10 per floor ----
combo(['layout/The box model', 'layout/CSS Grid']);
mc('A grid has `grid-template-columns: repeat(3, 100px)`. Each item sets `width: 100px; padding: 10px` with the default `content-box`. What happens?', 'Each item is 120px wide and overflows its column',
  ['Each fits its 100px column exactly, padding and all', 'The grid adds a fourth column', 'The padding is ignored'],
  'Padding is added to the 100px content. With `border-box`, or no width at all, items fit their cells.');
combo(['layout/Flexbox', 'layout/The box model']);
mc('A flex row has three 200px children with 20px side padding each, in a 700px container that does not wrap. Box sizing is `content-box`. What happens?', 'They shrink to fit, as flex items can shrink',
  ['They overflow the container by exactly 20px', 'They wrap onto two lines', 'They keep 240px each and overlap'],
  'They want 3 × 240 = 720px. `flex-shrink` defaults to 1, so each gives up some width to fit in 700px.');
combo(['layout/Responsive', 'layout/Media']);
mc('A title uses `font-size: clamp(1.75rem, 1.2rem + 2vw, 2.5rem)`. What does that mean for breakpoints?', 'It needs none: the size scales between the limits',
  ['It needs one per device', 'It only works when it sits inside a media query', 'It turns off below 40rem'],
  'Fluid sizing removes many media queries. Keep queries for real layout changes, like stacking columns.');
combo(['layout/CSS Grid', 'layout/Media']);
mc('A grid uses `repeat(auto-fill, minmax(16rem, 1fr))`. Is a media query still needed to drop to one column on phones?', 'No: below 32rem only one column fits',
  ['Yes, always', 'Only on iPhones', 'Yes, as `fr` units ignore the screen’s width'],
  'Columns need at least 16rem each, so the grid counts how many fit. Narrow screens get one.');
combo(['layout/Flexbox', 'layout/Responsive']);
mc('A card has `width: min(100% - 2rem, 34rem)`. How wide is it on a 400px screen, with 1rem = 16px?', '368px',
  ['400px', '544px', '34px'], '100% − 2rem = 400 − 32 = 368px, which is less than 34rem (544px), so `min` picks 368px.');
combo(['layout/The box model', 'layout/Responsive']);
mc('A title has `height: 45px; overflow: hidden` and 40px text. On a phone it wraps to two lines. What happens?', 'The second line is cut off',
  ['The box grows to fit', 'The text shrinks to fit', 'A scroll bar appears inside the title'],
  'A fixed height does not grow, and `overflow: hidden` hides the rest. Leave height off anything that holds text.');

combo(['visual/Color', 'visual/Design tokens']);
mc('A dark theme swaps `--surface` to near black, but `--ink` stays black. What breaks?', 'Text becomes unreadable on the new surface',
  ['Nothing, as the tokens adjust their own contrast', 'The page stops loading', 'Only the links change'],
  'Tokens change values, not contrast. Every text and surface pair must be checked again for 4.5:1.');
combo(['visual/Typography', 'visual/Spacing']);
mc('With a type scale of ratio 1.25 from 16px, what size is step 2?', '25px',
  ['20px', '24px', '32px'], 'Step 1 is 16 × 1.25 = 20px; step 2 is 20 × 1.25 = 25px. A scale makes sizes repeatable, just as a spacing scale does for gaps.');
combo(['visual/Components', 'visual/Color']);
mc('`.button` has dark text on a light red. A designer makes `.button.danger` a deep red but keeps the dark text. What should you check?', 'Contrast: dark text on deep red may fail 4.5:1',
  ['The specificity of the two classes, in case one loses', 'The font file size', 'Whether red is allowed'],
  'The variant changes one colour, so its text colour must be checked again. White text often suits the deep red.');
combo(['visual/Spacing', 'visual/Components']);
mc('Every card uses `margin: 7px` here, `10px` there and `30px` elsewhere. What fixes this most cleanly?', 'One `.card` class using gaps from a scale',
  ['Pick the most common value and copy it to every card', 'Remove all margins', 'Use `!important` on the largest'],
  'The component holds the spacing once, and the scale makes the values match across pages.');
combo(['visual/Color', 'visual/Typography']);
mc('A 20px bold heading has a contrast of 3.5:1. Does it pass?', 'Yes, as bold text from 18.7px counts as large',
  ['No, as all text, at any size, needs at least 4.5:1', 'No, as headings need 7:1', 'Only on a white background'],
  'Large text needs 3:1. Normal-sized text at 3.5:1 would fail.');
combo(['visual/Design tokens', 'visual/Components']);
out('What colour is the danger button’s background?', `:root { --accent: orange; }
.button { background: var(--accent); }
.danger { --accent: crimson; }

<button class="button danger">`, 'crimson', ['orange', 'transparent', 'black'],
  'The variable is set again on the element itself, and `var()` reads the nearest value. The variant changes one token instead of the rule.');

combo(['motion/Timing', 'motion/Reduced']);
mc('Under reduced motion, the rule sets `transition-duration: 0.01ms`. Why not `0`?', 'So `transitionend` events still fire for scripts',
  ['Browsers ignore 0', 'Zero makes the page flicker', 'It is required by the CSS specification for media queries'],
  'Code that waits for a transition to end would hang with no transition at all. A tiny duration keeps it working.');
combo(['motion/What to animate', 'motion/Timing']);
mc('A menu fades in with `opacity` over 2 seconds, `linear`. What is wrong?', 'Too slow and mechanical; aim for 200ms ease-out',
  ['Opacity is costly to animate, as it forces a new layout', 'Menus must not fade', 'It should animate `display`'],
  'The property is cheap, but the timing is wrong: UI changes should be quick and ease out.');
combo(['motion/Interaction', 'motion/Reduced']);
mc('Under reduced motion, a button loses its press-down animation. What should still show that it was pressed?', 'A colour or shadow change',
  ['Nothing at all', 'A full-screen flash', 'A delay before the action'],
  'Reduced motion removes movement, not feedback. Fades and colour changes are usually fine.');
combo(['motion/When', 'motion/What to animate']);
mc('A "card added" highlight should explain what changed without slowing the page. Which fits best?', 'A brief `opacity` and `transform` pop on that card',
  ['A width animation on the whole list, so it grows', 'A 2-second slide of the whole page', 'No feedback at all'],
  'It points at the change, lasts a moment and uses cheap properties.');
combo(['motion/Interaction', 'motion/Timing']);
mc('Hover colour changes on buttons feel sluggish at 400 ms. What duration suits feedback?', 'About 100–200 ms',
  ['About 1 second', 'Exactly 400 ms', 'No transition, ever'],
  'Feedback must feel instant. Longer times suit bigger changes, such as panels.');
combo(['motion/What to animate', 'motion/Reduced']);
order('Order a cheap, considerate entrance animation for cards.', ['Use `@keyframes` with `opacity` and `transform`', 'Stagger cards with a small `animation-delay`', 'Keep it short, under about 400 ms', 'Turn it off under `prefers-reduced-motion`'],
  'Cheap properties first, then timing, then the reduced-motion override that beats them all.');

combo(['forms/Designing', 'forms/Semantic']);
mc('A radio group asks "Which plan?" with three options. What is the best markup?', '`<fieldset>` with `<legend>Which plan?</legend>`',
  ['A `<div>` with a bold heading above the three options', 'Three `<h3>` tags', 'A `<table>` of options'],
  'Screen readers read the legend as the question for each option.');
combo(['forms/Error', 'forms/Testing']);
mc('An error message appears after `fetch`, but VoiceOver says nothing. What is missing?', 'A live region such as `role="alert"`',
  ['A larger font', 'A red border', '`tabindex="-1"` on the form'],
  'New text is only read out when it is inside a live region, or when focus moves to it.');
combo(['forms/Designing', 'forms/Error']);
mc('A sign-up field needs at least 12 characters. When should the rule be shown?', 'Before typing, under the field',
  ['Only after a failed submit, next to the button', 'Only in the server log', 'In a pop-up on page load'],
  'Explaining the rule first prevents the error. Link the hint with `aria-describedby` too.');
combo(['forms/Semantic', 'forms/Testing']);
mc('A "button" is a `<div onclick>`. Which test finds that most quickly?', 'The keyboard test: Tab cannot reach it',
  ['An automated Lighthouse colour and contrast check', 'A 200% zoom test', 'A spell check'],
  'A `<div>` is not focusable and ignores Enter and Space. A real `<button>` gets all of that for free.');
combo(['forms/Testing', 'forms/Designing']);
mc('Three radio buttons share `id="plan"`, each with `<label for="plan">`. What does clicking the third label do?', 'Selects the first radio',
  ['Selects the third radio', 'Selects all three', 'Nothing at all'],
  '`for` points at the first element with that id. Unique ids, or labels that wrap their inputs, fix it.');
combo(['forms/Error', 'forms/Semantic']);
mc('After a failed submit, the error summary is in a `<div>` at the top. How can keyboard users get to it at once?', 'Move focus to it, with a heading inside',
  ['Make it blink so that people notice it is there', 'Put it in the footer', 'Use a larger font only'],
  'Focus takes them there and the heading names it, so screen readers read it out too.');

combo(['process/Critiquing', 'process/Visual direction']);
mc('The squint test shows every card equally loud, and the main action blends in. What fixes both?', 'Quieter cards and one bold primary button',
  ['More colours on each card', 'Thicker outlines everywhere', 'Bigger text for everything, so all of it is easy to read'],
  'Hierarchy needs contrast between parts. When everything shouts, nothing stands out.');
combo(['process/Start from the', 'process/Critiquing']);
mc('The Tools table has no rows, and the page shows an empty card. What does the user’s task suggest?', 'A short "No tools yet" note with a next step',
  ['Hide the page', 'Show a loading spinner until a tool is added', 'Leave the card empty'],
  'The empty state should still help the user do their task, or tell them what to do next.');
combo(['process/Sketch', 'process/Visual direction']);
mc('A wireframe in grey looks flat and confusing. What should you do before adding colour?', 'Fix the hierarchy with size, weight and space',
  ['Add the brand colours to make it look finished', 'Add more borders', 'Skip to the final design'],
  'Colour can hide a weak layout. If it works in grey, the style will only help it.');
combo(['process/Start from the', 'process/Sketch']);
mc('A sketch is ready for a page people use to find one tool fast. Which question should it answer first?', 'Can you spot the tool you want at a glance?',
  ['Which font looks best?', 'Which background gradient suits the brand best?', 'How do the cards animate?'],
  'Sketches settle the task and the layout. Fonts, colours and motion come later.');
combo(['process/Critiquing', 'process/Start from the']);
mc('A redesign uses a stretched link so the whole card is clickable. Why not wrap the whole card in `<a>`?', 'Screen readers would read the whole card as the link',
  ['Cards cannot contain links inside headings', 'It breaks the grid', 'Links cannot have padding'],
  'The stretched link keeps the link name short, just the tool name, while the whole card still works.');
combo(['process/Visual direction', 'process/Sketch']);
mc('Halfway through styling, you decide on rounded corners for some cards only. What does the design process say?', 'Pick values from your radius tokens and apply them everywhere',
  ['Mix corners for variety, so the cards feel less repetitive', 'Leave it to each page', 'Decide again for each card'],
  'Same thing, same look. A direction set once guides every later choice.');
