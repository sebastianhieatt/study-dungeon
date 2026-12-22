// Builds VETTING.md from the content files. Run: node test/vetting.js
const fs = require('fs');
const path = require('path');
const Game = require('../game.js');
for (const f of ['cs1', 'cs2', 'webdev', 'design', 'fluid', 'build']) {
  require(`../content/${f}.js`);
  require(`../content/${f}-more.js`);
  require(`../content/${f}-combo.js`);
  require(`../content/${f}-gen.js`);
}

const TYPES = { mc: 'multiple choice', tf: 'true/false', out: 'code output', bug: 'bug hunt', order: 'ordering', match: 'matching' };

// [wing, topic, where it went, reason]. Topics about private projects have generic names.
const MERGED = [
  ['webdev', 'The path of a request through a site', 'HTTP', 'The general steps are useful; the details were about one site'],
  ['webdev', 'Data patterns in a text game', 'Databases', 'Template rows and item use work as generic game questions'],
  ['design', 'CSS techniques', 'Layout & responsive design', 'Same material as the layout lessons'],
  ['design', 'Game user interface', 'A visual system', 'Two ideas stand alone: colour-only signals and hover on touch screens'],
  ['fluid', 'Coding Adventure: Simulating Fluids (video)', 'SPH: Smoothed Particle Hydrodynamics', 'The video explains the same method'],
  ['build', 'Code: the repo and both builds', 'Git, GitHub and a repo that can be graded', 'Setup work, but the git habits can be tested'],
  ['build', 'Code: a portable sim and PPM output', 'C for simulations, tested on your Mac first', 'Only the file-format pitfalls make good questions'],
  ['build', 'Code: the ESP32 memory budget and a slice view', 'Memory: SRAM, PSRAM, budgets', 'Same arithmetic as the theory lesson'],
  ['build', 'Code: a small vec3 library', 'Vectors, dot and cross products for light', 'Same formulas as the theory lesson'],
  ['build', 'Code: render resolution from a cycle budget', 'Fitting a renderer on the ESP32-S3', 'Same arithmetic as the theory lesson'],
];
const DROPPED = [
  ['webdev', 'Review: file overview', 'A table of private files; nothing to learn from it elsewhere'],
  ['webdev', 'Review: class projects', 'About private coursework'],
  ['webdev', 'Review: what works well', 'Opinion about one site, so no checkable answer'],
  ['webdev', 'Review: follow-up notes', 'About one private site; the general lessons are in other floors'],
  ['design', 'Review: the look of a site', 'Describes one private site'],
  ['design', 'Review: class pages', 'About private coursework'],
  ['design', 'Review: what works', 'Opinion about one site, so no checkable answer'],
  ['design', 'Review: next steps', 'About one private site; the general lessons are in other floors'],
  ['design', 'Page redesign exercise', 'An open-ended project, so no single right answer'],
];

const kept = Game.FLOORS.flatMap((f) => f.topics);
const counts = () => ({ standalone: kept.length, merged: MERGED.length, dropped: DROPPED.length });

function render() {
  const c = counts();
  const cell = (s) => s.replace(/\|/g, '\\|');
  const lines = [
    '# Topic vetting', '',
    'This file is generated: run `node test/vetting.js` after you change the content.', '',
    'A topic gets its own questions if it:', '',
    '1. has right answers that can be checked,',
    '2. makes sense without any private code,',
    '3. fits on a phone screen,',
    '4. supports at least five different questions.', '',
    `Of ${c.standalone + c.merged + c.dropped} topics, ${c.standalone} stand alone, ${c.merged} are merged into another topic, and ${c.dropped} are dropped.`,
  ];
  for (const w of Game.WINGS) {
    lines.push('', `## ${w.name}`, '', '| Topic | Verdict | Reason | Question types |', '|---|---|---|---|');
    for (const f of w.floors) {
      f.topics.forEach((t, i) => {
        const types = [...new Set(f.questions.filter((q) => q.topic === i).map((q) => TYPES[q.type]))].join(', ');
        const why = t.rework ? `${t.why}. ${t.rework}` : t.why;
        lines.push(`| ${cell(t.name)} | ${t.rework ? 'Kept, reworked' : 'Kept'}: ${f.name} | ${cell(why)} | ${types} |`);
      });
    }
    for (const [id, name, into, why] of MERGED) if (id === w.id) lines.push(`| ${name} | Merged into: ${into} | ${why} | – |`);
    for (const [id, name, why] of DROPPED) if (id === w.id) lines.push(`| ${name} | Dropped | ${why} | – |`);
  }
  lines.push('', '## Combined questions', '',
    'Bosses and deep endless rooms ask questions that join topics. A question counts only if:', '',
    '1. you cannot answer it from one of its topics alone,',
    '2. it takes at least two steps of reasoning,',
    '3. a wrong option is what you get by forgetting one of the topics (where the type has options),',
    '4. the explanation shows the steps.', '',
    '| Wing | Joins topics of | Questions | Question types |', '|---|---|---|---|');
  for (const w of Game.WINGS) {
    for (const [name, list] of [...w.floors.map((f) => [f.name, f.combos]), ['Different floors', w.combos]]) {
      lines.push(`| ${w.name} | ${cell(name)} | ${list.length} | ${[...new Set(list.map((q) => TYPES[q.type]))].join(', ')} |`);
    }
  }
  return lines.join('\n') + '\n';
}

module.exports = { render, counts };
if (require.main === module) fs.writeFileSync(path.join(__dirname, '..', 'VETTING.md'), render());
