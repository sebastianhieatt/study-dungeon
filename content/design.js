wing('design', 'Web Design', 'Layout, type, motion and accessibility');

floor('layout', 'Layout & responsive design');
topic('The box model', 'Width sums are exact');
mc('`width: 200px; padding: 20px; border: 2px solid`. How wide is the box by default?', '244px', ['200px', '222px', '240px'], '200 + 2·20 + 2·2. With `box-sizing: border-box` it would be 200px.');
mc('Which of these takes up no space in the layout?', '`outline`', ['`border`', '`padding`', '`margin`'], 'An outline is drawn on top, so it never moves its neighbours.');
topic('Flexbox beyond centering', 'Short properties with visible effects');
match('Match each flex rule to its effect.', [['`flex: 1`', 'Takes the leftover space'], ['`flex: 0 0 60px`', 'Stays at 60px'], ['`flex-wrap: wrap`', 'Lets items drop to a new line'], ['`gap: 1rem`', 'Adds space only between items']], '`gap` needs no fix for the last item, unlike margins.');
mc('The screen is 320px wide and 1rem is 16px. How wide is `width: min(100% - 2rem, 34rem)`?', '288px', ['320px', '544px', '34px'], '320 − 32 = 288, which is smaller than 544.');
mc('`align-items: center` does not centre a login card vertically. What is missing?', 'A height on the container', ['A width on the card', '`position: absolute` on the card', 'A margin on the body'], 'Without a height the container is only as tall as the card. `min-height: 100dvh` fixes it.');
topic('CSS Grid', 'Column counts can be computed');
mc('A grid is 1000px wide with no gap. How many columns does `repeat(auto-fill, minmax(300px, 1fr))` make?', '3', ['1', '2', '4'], 'Three columns of 300px fit. Then 1fr stretches them to share the width.');
mc('When is Grid a better choice than Flexbox?', 'When rows and columns must line up', ['When there is a single row of buttons', 'When items should overflow', 'When the page has no images'], 'Flexbox handles one direction, Grid handles two.');
tf('In `1fr 2fr`, the second column gets twice the leftover space of the first.', true, 'The `fr` unit shares out whatever is left after fixed sizes and gaps.');
topic('Responsive without breakpoints first', 'clamp() has one right reading');
mc('1rem is 16px and the screen is 400px wide. What is `clamp(1.75rem, 1.2rem + 2vw, 2.5rem)`?', '28px', ['27.2px', '40px', '19.2px'], 'The middle is 19.2 + 8 = 27.2px, which is below the minimum of 28px.');
mc('Why is `font-size: 5vw` bad for accessibility?', 'Zooming the page does not enlarge it', ['It becomes far too small on large screens', 'Screen readers skip it', 'It works only in portrait mode'], 'vw follows the screen, not the user’s settings. Mix in rem with `clamp()`.');
mc('A page looks tiny and zoomed out on phones. What is missing?', 'The viewport meta tag', ['A mobile stylesheet', 'A `lang` attribute', 'A favicon'], '`width=device-width, initial-scale=1` tells the phone to use its real width.');
topic('Media and container queries', 'Clear contrast between the two');
mc('A card must adapt to the column it sits in, not to the screen. What do you use?', 'A container query', ['A media query', 'A viewport unit', 'A print stylesheet'], 'Container queries look at the parent’s size.');
mc('What does "mobile-first" CSS look like?', 'Base styles for small screens, queries add more', ['A separate site for phones', 'Desktop styles first, with `max-width` overrides after', 'All sizes written in `vw`'], 'Use `min-width` or `>=` queries to add layout as space grows.');
tf('On phones, `100vh` can hide content behind the browser’s address bar.', true, '`100vh` uses the largest viewport. `100dvh` follows what is really visible.');

floor('visual', 'A visual system');
topic('Design tokens with custom properties', 'Fallbacks and cascade are traceable');
mc('You stored your brand colour in `--accent`. How many lines change when you rebrand?', '1', ['One per page', 'One per button', 'One per stylesheet'], 'Each use of `var(--accent)` updates by itself.');
out('What colour is the button text?', `:root  { --accent: red; }
.dark  { --accent: blue; }
button { color: var(--accent); }

<div class="dark"><button>Go</button></div>`, 'Blue', ['Red', 'Black', 'Purple'], 'Custom properties inherit, so the nearest ancestor that sets it wins.');
topic('Typography', 'A ratio scale gives numbers');
mc('A type scale starts at 1rem with ratio 1.25. What is the second step up?', '1.5625rem', ['1.5rem', '2.5rem', '1.25rem'], '1 × 1.25 × 1.25.');
mc('What is a comfortable line length for body text?', '45–75 characters', ['15–30 characters', '90–120 characters', 'The full screen width'], 'On longer lines the eye loses its place when it jumps back.');
mc('Compared with body text, what line height suits a large heading?', 'A tighter one, about 1.1', ['A looser one, about 2', 'The same 1.5', 'Exactly 1em of extra space'], 'Large text at 1.5 looks like separate lines.');
tf('Setting font sizes in `rem` respects the text size a user picks in their browser.', true, '1rem follows the root font size. Sizes in `px` ignore that setting.');
topic('Color and contrast', 'WCAG thresholds are exact');
match('Match each item to its minimum WCAG contrast.', [['Normal text', '4.5 : 1'], ['Large or bold headings and input borders', '3 : 1'], ['Pure decoration', 'No minimum']], 'DevTools shows the ratio when you inspect text.');
mc('Grey `#999` on white is about 2.8 : 1. Where is it fine?', 'In a decorative line', ['In body text', 'In a large heading', 'In an input border'], 'Body text needs 4.5, and large text and borders need 3.');
mc('A game map marks safe rooms green and locked rooms red. What should you add?', 'An icon or label on each state', ['A brighter green and red', 'A thicker outline on all rooms', 'A sound when the map opens'], 'Colour alone fails for colour-blind players.');
topic('Spacing and hierarchy', 'Which-is-better questions');
mc('A label is 16px from its own field and 16px from the field above. What should change?', 'Move it closer to its own field', ['Make the label bold', 'Add a line under each label', 'Increase all the gaps equally'], 'Proximity shows what belongs together.');
mc('Why use margins and not `<br>` to space things out?', '`<br>` is content, so CSS cannot tune it well', ['`<br>` was removed from HTML, so browsers skip it', 'Margins load faster', '`<br>` only works inside forms'], 'A `<br>` means a line break in text, such as in a poem or an address.');
tf('Size is the only good way to show what matters most on a page.', false, 'Weight, colour and empty space work too, and are often calmer.');
topic('Components instead of copies', 'Specificity has a definite winner');
out('What is the padding?', `#signin { padding: 30px; }
.hidden { padding: 0; }

<div id="signin" class="hidden"></div>`, '30px', ['0', '15px', 'The browser default'], 'An ID beats a class, wherever it appears. Prefer classes for styling.');
mc('Four selectors repeat the same card styles. What is the cleanest fix?', 'One `.card` class that they all use', ['A comment that links the four copies', 'The same rules with `!important`', 'One ID shared by all four'], 'Each element then adds only what is different about it.');

floor('motion', 'Motion & interaction');
topic('When motion helps', 'Scenario decisions');
mc('Which animation is doing useful work?', 'A panel slides in from the button that opened it', ['A logo spins on each page load', 'Each paragraph fades in slowly as you scroll down', 'The background colour drifts'], 'Good motion explains where something came from or what changed.');
mc('About how long should feedback on a button press last?', '100–200 ms', ['5–10 ms', '600–900 ms', '1–2 seconds'], 'Panels can take 200–400 ms. Longer feels slow when repeated.');
topic('What to animate (and what not to)', 'Cheap versus expensive properties');
mc('Which pair is cheapest to animate?', '`transform` and `opacity`', ['`width` and `height`', '`margin` and `padding`', '`top` and `left`'], 'They skip layout, so the browser just moves the finished layer.');
bug('This hover effect makes the text around it jump. Tap the faulty line.', `.card {
  transition: 200ms ease-out;
}
.card:hover {
  width: 110%;
}`, 5, 'Animating width recalculates the layout on each frame. Use `transform: scale(1.05)`.');
mc('An element is added to the page and given its "open" class in the same step. The CSS transition does not run. Why?', 'The starting style was never painted', ['Transitions need a mouse event', 'New elements cannot have transitions', 'The duration is reset to zero'], 'Use `@keyframes`, which include their own starting frame.');
topic('Timing and easing', 'Direction decides the curve');
match('Match each easing to its use.', [['`ease-out`', 'Something enters the screen'], ['`ease-in`', 'Something leaves the screen'], ['`linear`', 'A constant spin, such as a loader']], 'Ease-out starts fast, so it feels like an instant response.');
mc('What does `ease-out` feel like?', 'Fast at first, then it settles', ['Slow at first, then fast', 'The same speed throughout', 'It overshoots, then bounces back'], 'Real objects slow down as they come to rest.');
topic('Reduced motion', 'A health reason with a simple fix');
mc('Who is `prefers-reduced-motion` for?', 'People who get dizzy from movement', ['People with slow phones', 'People with a small data plan', 'People who use dark mode'], 'It is an operating-system setting that your CSS can read.');
mc('With reduced motion on, what should a sliding panel do?', 'Appear at once or with a short fade', ['Slide in the same way, at half the speed', 'Stay closed', 'Ask the user first'], 'Remove the large movement, but keep the feature.');
topic('Interaction states', 'States match to moments');
match('Match each state to its moment.', [['`:hover`', 'The pointer is over it'], ['`:focus-visible`', 'The keyboard has reached it'], ['`:active`', 'It is being pressed'], ['`:disabled`', 'It cannot be used now']], 'Design them all, not just hover.');
bug('This makes a site very hard to use by keyboard. Tap the faulty line.', `button {
  border-radius: 8px;
  cursor: pointer;
  outline: none;
}`, 4, 'Keyboard users can no longer see where they are. Style `:focus-visible` to fit the design.');
tf('It is fine for a menu to open only on hover.', false, 'Touch screens have no hover and keyboards have no pointer. Add click and focus.');
mc('Two forms share one space. Which pattern works on every device?', 'Two tabs that you click', ['Panels that swap on hover', 'A long press to swap', 'Two overlapping cards'], 'Tabs are real buttons, so touch, keyboard and screen readers all work.');
mc('Where does `!important` make sense in a motion stylesheet?', 'In the reduced-motion rule', ['On each transition', 'On hover colours', 'Nowhere: it is always a mistake'], 'That rule must beat every component’s own animation.');

floor('forms', 'Forms & accessibility');
topic('Semantic HTML', 'Element-to-purpose matching');
match('Match each element to its purpose.', [['`<button>`', 'Does something on this page'], ['`<a href>`', 'Goes to another place'], ['`<nav>`', 'Holds the main links'], ['`<main>`', 'Holds the page’s own content'], ['`<h1>`', 'Names the page']], 'Screen readers and search engines rely on these meanings.');
mc('What do you lose when a `<div onclick>` replaces a `<button>`?', 'Keyboard focus and the spoken role', ['The ability to style it with your own CSS', 'Click events on phones', 'The text inside it'], 'A real button is focusable, reacts to Enter and Space, and is announced as a button.');
mc('A whole card should be clickable. What is the accessible way?', 'Stretch the title link over the card', ['Wrap everything in the card in one big link', 'Put `onclick` on the card', 'Repeat the link on each line'], 'The link text stays short, so screen readers do not read out the entire card.');
topic('Designing good forms', 'Attributes with clear effects');
bug('Clicking any label selects the first option. Tap the line to blame.', `<input type="radio" name="size" id="size">
<label for="size">Small</label>
<input type="radio" name="size" id="size">
<label for="size">Large</label>`, 3, 'IDs must be unique. Give the second input its own id, or wrap each input in its label.');
match('Match each attribute to what it gives the user.', [['`type="email"`', 'A keyboard with an @ key'], ['`autocomplete="new-password"`', 'A suggested strong password'], ['`<legend>`', 'The question for a group of options'], ['`minlength="12"`', 'A check before sending']], 'Small attributes, big help on phones.');
mc('Which is the best label for a sign-up button?', '"Create account"', ['"Submit"', '"OK"', '"Click here"'], 'A button should say what will happen.');
tf('A `placeholder` can replace a `<label>`.', false, 'It disappears when you type and is often too pale to read.');
tf('With `required` and `type="email"` in the HTML, the server can skip its own checks.', false, 'Anyone can send a request without your form. Browser checks are only for convenience.');
topic('Error and feedback states', 'Links messages to fields');
mc('A form comes back with an error. What should happen to what the user typed?', 'Keep it, except passwords', ['Clear it all for safety', 'Keep it, including passwords', 'Clear only the valid fields'], 'Retyping everything is a punishment.');
mc('Which attribute ties an error message to its input?', '`aria-describedby`', ['`aria-hidden`', '`title`', '`data-error`'], 'Add `aria-invalid="true"` to the input as well.');
mc('An error appears without a page reload. How does a screen reader find out?', 'The message has `role="alert"`', ['The message is red', 'The page title changes', 'It reads all changes by itself'], 'Live regions are announced when their text changes.');
topic('Testing accessibility', 'Knows the limits of tools');
mc('Lighthouse scores a page 100 for accessibility. What do you know?', 'No problem that it can detect was found', ['The page is fully accessible', 'Keyboard users can reach and do everything', 'All labels make sense'], 'Automated tools find only about a third of issues.');
mc('What is the quickest useful accessibility test?', 'Use the page with only the keyboard', ['Count the images', 'Check the page weight', 'Open it in two browsers and compare them'], 'Tab through it. Can you reach everything, and always see where you are?');
tf('A page should still work at 200% zoom without sideways scrolling.', true, 'Many people with low vision browse that way.');

floor('process', 'Design process');
topic('Start from the user’s task', 'Priority calls with a defensible answer');
mc('A page lists tools for people who visit daily. What matters most?', 'Finding and opening a tool fast', ['A long welcome message', 'An entrance animation', 'A description of the site’s history'], 'Returning users want big, clear names that they can scan.');
mc('Which question comes first in a design?', 'What is the user trying to do?', ['Which colours are in fashion?', 'Which framework should we use?', 'How many pages will there be?'], 'Each element should then serve that task.');
tf('Decoration is always wrong on a page with a clear task.', false, 'It is fine as long as it does not slow the task down.');
topic('Sketch, wireframe, then style', 'A fixed order of work');
order('Order the design steps.', ['Name the user’s task', 'Sketch boxes on paper', 'Make a grey wireframe', 'Apply colours and type', 'Critique and refine'], 'Cheap steps come first, while changes are easy.');
mc('Why wireframe in grey?', 'Colour can hide a weak layout', ['Grey files are smaller', 'Clients prefer grey', 'Grey passes contrast checks'], 'Without colour, the hierarchy must come from size, weight and space.');
mc('Which two widths are a good starting pair to design for?', '390px and 1280px', ['100px and 200px', '1920px and 3840px', '768px only'], 'One phone and one desktop. The sizes in between follow.');
tf('A paper sketch should show the final colours.', false, 'Sketches are for boxes and labels. They should be fast to throw away.');
topic('Visual direction and consistency', 'Spot-the-odd-one-out');
mc('Cards have thick black borders and round corners. The inputs are thin, grey and square. What is wrong?', 'They break the visual language', ['Inputs must always be grey', 'Cards should not have borders', 'Nothing: contrast is good'], 'Use the same border and radius tokens throughout.');
mc('What marks a neo-brutalist style?', 'Solid outlines, flat colour, hard shadows', ['Soft shadows, blurred glass and pale gradients', 'Thin grey lines and small type', 'Photos behind all the text'], 'For example `box-shadow: 6px 6px 0 black`, with no blur.');
mc('Two buttons look the same, but one deletes your account. Which rule is broken?', 'Different things should look different', ['Buttons should have icons', 'A page should have only one button on it', 'Delete should be a link'], 'The reverse holds too: same thing, same look.');
topic('Critiquing your own design', 'Checklist items map to checks');
match('Match each check to what it finds.', [['Squint test', 'Whether the main thing stands out'], ['200% zoom', 'Text that gets cut off'], ['Contrast checker', 'Text that is too pale'], ['Empty state', 'A blank page when there is no data']], 'Run the same list on each page before you call it done.');
mc('A list has no items yet. What should the page show?', 'A short message and what to do next', ['An empty card', 'An error in red', 'A loading spinner until something is added'], 'For example: "No tools yet. Add your first one."');
mc('How many fonts should a page use at most, as a rule?', 'Two', ['One per section', 'Five', 'As many as fit the mood'], 'One for headings and one for text is plenty.');
mc('You blur your eyes, and a banner stands out more than the "Pay" button. What next?', 'Make the banner quieter', ['Make all the text larger', 'Add an arrow to the button', 'Nothing, banners should stand out'], 'One primary action per screen should win.');
