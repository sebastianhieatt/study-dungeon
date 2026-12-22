// Practice-only generators for Web Design: fresh numbers and selectors each time.
(() => {
  const px = (x) => `${+x.toFixed(1)}px`;

  at('layout', 'The box model');
  gen('box-width', (r) => {
    const w = r.pick([100, 160, 200, 240, 300]), p = r.pick([8, 10, 16, 20]), b = r.pick([1, 2, 3, 4]), m = r.pick([10, 12, 20]);
    const border = r.int(0, 1);
    const total = border ? w : w + 2 * p + 2 * b;
    return r.mc(`A box has \`width: ${w}px; padding: ${p}px; border: ${b}px solid; margin: ${m}px\` and \`box-sizing: ${border ? 'border-box' : 'content-box'}\`. How wide is its border box?`,
      `${total}px`, [`${w + 2 * p + 2 * b + 2 * m}px`, `${border ? w + 2 * p + 2 * b : w}px`, `${w + p + b}px`, `${w + 2 * p}px`, `${total + 2 * m}px`],
      border ? 'With border-box, width already includes padding and border. Margin is always outside.' : `Content-box adds padding and border on both sides: ${w} + ${2 * p} + ${2 * b}. Margin sits outside.`);
  });

  at('layout', 'Flexbox beyond centering');
  gen('flex-grow', (r) => {
    const basis = r.pick([50, 80, 100, 120]), g1 = r.int(1, 3), g2 = (g1 % 3) + 1, unit = r.pick([20, 30, 40, 50]);
    const free = (g1 + g2) * unit, w = 2 * basis + free;
    const a = basis + g1 * unit;
    return r.mc(`A ${w}px flex row holds two items with \`flex-basis: ${basis}px\`, the first with \`flex-grow: ${g1}\`, the second with \`flex-grow: ${g2}\`. How wide is the first?`,
      `${a}px`, [`${w / 2}px`, `${basis + g2 * unit}px`, `${Math.round(w * g1 / (g1 + g2))}px`, `${basis}px`, `${a + unit}px`],
      `Leftover space is ${w} − ${2 * basis} = ${free}px, shared ${g1}:${g2}. The first gets ${g1 * unit}px on top of its ${basis}px.`);
  });

  at('layout', 'CSS Grid');
  gen('auto-fill', (r) => {
    const m = r.pick([10, 12, 15, 16, 20]), gap = r.pick([0, 16, 24]), w = r.pick([360, 390, 600, 768, 1024, 1280]);
    const cols = Math.max(1, Math.floor((w + gap) / (m * 16 + gap)));
    return r.mc(`A ${w}px wide grid uses \`repeat(auto-fill, minmax(${m}rem, 1fr))\` with \`gap: ${gap}px\` and 1rem = 16px. How many columns?`,
      cols, [Math.max(1, Math.floor(w / (m * 16))) === cols ? cols + 1 : Math.max(1, Math.floor(w / (m * 16))), cols + 2, Math.max(1, cols - 1), Math.round(w / m), cols + 3],
      `Each column needs ${m * 16}px plus a ${gap}px gap between columns. n columns fit while n × ${m * 16} + (n − 1) × ${gap} ≤ ${w}.`);
  });

  at('layout', 'Responsive without breakpoints first');
  gen('clamp', (r) => {
    const [lo, base, vw, hi] = r.pick([[1.75, 1.2, 2, 2.5], [1, 0.8, 1, 1.5], [1.25, 1, 1.5, 2], [2, 1.5, 3, 3.5]]);
    const v = r.pick([320, 390, 768, 1024, 1440, 1920]);
    const pref = 16 * base + (vw * v) / 100;
    const right = Math.min(Math.max(16 * lo, pref), 16 * hi);
    return r.mc(`\`font-size: clamp(${lo}rem, ${base}rem + ${vw}vw, ${hi}rem)\` on a ${v}px wide screen, with 1rem = 16px. What size is the text?`,
      px(right), [px(pref), px(16 * lo) === px(right) ? px(16 * hi) : px(16 * lo), px(16 * hi) === px(right) ? px(16 * base) : px(16 * hi), px(right + 4), px(vw * v / 100)],
      `The middle value is ${16 * base} + ${vw}% of ${v} = ${+pref.toFixed(1)}px, then it is held between ${16 * lo}px and ${16 * hi}px.`);
  });
  gen('min-width', (r) => {
    const w = r.pick([320, 360, 390, 414, 600, 768, 1024]), max = r.pick([30, 34, 40]);
    const right = Math.min(w - 32, max * 16);
    return r.mc(`A card has \`width: min(100% - 2rem, ${max}rem)\`. How wide is it in a ${w}px container, with 1rem = 16px?`,
      `${right}px`, [`${w}px`, `${max * 16}px` === `${right}px` ? `${w - 32}px` : `${max * 16}px`, `${w - 16}px`, `${max}px`, `${right + 16}px`],
      `100% − 2rem is ${w - 32}px and ${max}rem is ${max * 16}px; \`min\` takes the smaller.`);
  });

  at('layout', 'Media and container queries');
  gen('media-applies', (r) => {
    const x = r.pick([30, 40, 48, 64]), v = r.pick([320, 390, 640, 768, 1024, 1280]), kind = r.pick(['min-width', 'max-width']);
    const applies = kind === 'min-width' ? v >= x * 16 : v <= x * 16;
    return r.tf(`On a ${v}px wide screen, rules inside \`@media (${kind}: ${x}rem)\` apply (1rem = 16px).`, applies,
      `${x}rem is ${x * 16}px, and the screen is ${v}px, so the query is ${applies ? 'met' : 'not met'}.`);
  });

  at('visual', 'Typography');
  gen('type-scale', (r) => {
    const ratio = r.pick([1.2, 1.25, 1.333, 1.5]), step = r.int(1, 4);
    const size = 16 * ratio ** step;
    return r.mc(`A type scale starts at 16px with ratio ${ratio}. How big is step ${step}?`, px(size),
      [px(16 + 16 * (ratio - 1) * step), px(16 * ratio * step), px(16 * ratio ** (step + 1)), px(16 * ratio ** (step - 1)), px(size + 2)],
      `Each step multiplies by ${ratio}: 16 × ${ratio}^${step}.`);
  });

  at('visual', 'Color and contrast');
  gen('contrast', (r) => {
    const g = r.int(60, 200);
    const lum = (c) => {
      const s = c / 255;
      return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
    };
    const ratio = 1.05 / (lum(g) + 0.05);
    const shown = ratio.toFixed(2);
    const naive = (1.05 / (g / 255 + 0.05)).toFixed(2);
    const big = r.int(0, 1);
    const need = big ? 3 : 4.5;
    const hex = '#' + g.toString(16).padStart(2, '0').repeat(3);
    const verdict = (x, ok) => `${x}:1, so it ${ok ? 'passes' : 'fails'}`;
    const pass = ratio >= need;
    return r.mc(`Grey ${hex} text sits on white and is ${big ? 'large (24px)' : 'normal-sized body text'}. What is the contrast ratio, and does it pass WCAG AA?`,
      verdict(shown, pass), [verdict(shown, !pass), verdict(naive, !pass), verdict(naive, pass), verdict((ratio + 1).toFixed(2), !pass)],
      `Relative luminance uses the sRGB curve, not the raw value. (1.05) / (L + 0.05) = ${shown}; ${big ? 'large text' : 'body text'} needs ${need}:1.`);
  });

  at('visual', 'Spacing and hierarchy');
  gen('off-scale', (r) => {
    const scale = [4, 8, 16, 24, 32, 48];
    const odd = r.pick([7, 10, 12, 15, 20, 30]);
    const pickd = [];
    while (pickd.length < 3) {
      const s = r.pick(scale);
      if (!pickd.includes(s)) pickd.push(s);
    }
    return r.mc('The spacing scale is 4, 8, 16, 24, 32 and 48px. Which gap breaks it?', `${odd}px`, pickd.map((x) => `${x}px`),
      'Every gap should come from the scale, so the whole page shares one rhythm.');
  });

  at('visual', 'Components instead of copies');
  gen('specificity', (r) => {
    const ids = r.int(0, 1), cls = r.int(0, 2), els = r.int(1, 2);
    const parts = [];
    if (ids) parts.push(r.pick(['#nav', '#main', '#title']));
    const cpool = ['.card', '.menu', '.open', '.item'];
    for (let i = 0; i < cls; i++) parts.push(cpool[(i + r.int(0, 1) * 2) % 4]);
    const epool = ['a', 'p', 'li', 'span'];
    for (let i = 0; i < els; i++) parts.push(epool[(i + r.int(0, 3)) % 4]);
    const sel = parts.join(' ');
    const t = (a, b, c) => `(${a}, ${b}, ${c})`;
    return r.mc(`What is the specificity of \`${sel}\`, as (ids, classes, elements)?`, t(ids, cls, els),
      [t(els, cls, ids), t(ids, cls + els, 0), t(0, ids + cls, els), t(ids, cls, els + 1), t(ids + 1, cls, els)],
      'Count each kind separately: ids first, then classes, attributes and pseudo-classes, then elements. Any id beats any number of classes.');
  });

  at('visual', 'Design tokens with custom properties');
  gen('var-nearest', (r) => {
    const [a, b, c] = [r.pick([8, 12, 16]), r.pick([20, 24]), r.pick([4, 6])];
    const inner = r.int(0, 1);
    return r.mc(`\`:root { --gap: ${a}px }\`, \`.card { --gap: ${b}px }\` and \`.tight { --gap: ${c}px }\`. What is \`var(--gap)\` on a \`<p${inner ? ' class="tight"' : ''}>\` inside a \`.card\`?`,
      `${inner ? c : b}px`, [`${a}px`, `${inner ? b : c}px`, `${a + b}px`, '0px'],
      'A custom property is inherited, and the nearest value set on the element or its ancestors wins.');
  });

  at('motion', 'What to animate (and what not to)');
  gen('layout-prop', (r) => {
    const [prop, costly] = r.pick([['width', true], ['height', true], ['margin-left', true], ['padding', true], ['top', true],
      ['transform', false], ['opacity', false]]);
    return r.tf(`Animating \`${prop}\` makes the browser redo layout on every frame.`, costly,
      costly ? `${prop} changes the box’s size or position in the flow, so layout runs each frame.` : `${prop} only changes how the painted layer is drawn, so the compositor handles it.`);
  });

  at('motion', 'Timing and easing');
  gen('stagger', (r) => {
    const d = r.pick([30, 40, 50, 60]), t = r.pick([200, 250, 300]), i = r.int(2, 8);
    return r.mc(`Cards use \`animation: in ${t}ms; animation-delay: calc(var(--i) * ${d}ms)\`. When does the card with \`--i: ${i}\` finish?`,
      `${i * d + t} ms`, [`${i * d} ms`, `${t} ms`, `${(i + 1) * d + t} ms`, `${i * (d + t)} ms`],
      `It waits ${i} × ${d} = ${i * d} ms, then runs for ${t} ms.`);
  });

  at('forms', 'Designing good forms');
  gen('autocomplete', (r) => {
    const table = [['the password on a sign-in form', 'current-password'], ['a new password on a sign-up form', 'new-password'],
      ['an email address', 'email'], ['the account name on a sign-in form', 'username']];
    const [what, token] = r.pick(table);
    return r.mc(`Which \`autocomplete\` value suits ${what}?`, `\`${token}\``, table.filter((x) => x[1] !== token).map((x) => `\`${x[1]}\``),
      'The right token lets password managers fill and save the field correctly.');
  });

  at('forms', 'Semantic HTML');
  gen('heading-skip', (r) => {
    const a = r.int(1, 4), b = a + r.int(1, 2);
    return r.tf(`An \`<h${a}>\` followed directly by an \`<h${b}>\` keeps the heading order without skipping a level.`, b - a === 1,
      b - a === 1 ? 'Going down one level at a time is fine.' : `Jumping from h${a} to h${b} skips h${a + 1}, which confuses screen reader users who move by heading.`);
  });

  at('forms', 'Testing accessibility');
  gen('zoom-width', (r) => {
    const w = r.pick([1280, 1440, 1920]), z = r.pick([150, 200, 300, 400]);
    return r.mc(`A ${w}px wide window is zoomed to ${z}%. How wide does the page’s layout see the viewport, in CSS pixels?`,
      `${Math.round(w * 100 / z)}px`, [`${w}px`, `${w * z / 100}px`, `${Math.round(w / 2)}px` === `${Math.round(w * 100 / z)}px` ? `${Math.round(w / 3)}px` : `${Math.round(w / 2)}px`, `${Math.round(w * 100 / z) - 100}px`],
      'Zoom makes each CSS pixel bigger, so fewer fit: the page lays out as if the window were narrower, often triggering phone layouts.');
  });
})();
