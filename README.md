# Study Dungeon

A pixel-art dungeon crawl for studying computer science, web development, web design and fluid simulation. Right answers hit monsters, wrong answers cost hearts, and each floor ends with a boss.

It has 1,457 questions on 42 floors, in six types: multiple choice, true/false, code output, bug hunt, ordering and matching. [VETTING.md](VETTING.md) shows how each topic was judged and which question types it got.

## Install it on your iPhone

1. Open **https://sebastianhieatt.github.io/study-dungeon/** in **Safari**.
2. Tap the **Share** button. On newer versions of iOS it may be behind the **•••** button.
3. Scroll down and tap **Add to Home Screen**. If you see **Open as Web App**, leave it on.
4. Tap **Add**.
5. Open **Dungeon** from your Home Screen once while you are online. After that it also works offline.

**Your progress is stored only on your phone.** Deleting the app deletes it. The Home Screen app and the Safari tab keep separate progress, so play in the app.

## How to play

- A floor has 7 monsters and a boss that takes 3 hits.
- You start with 3 hearts and gain one every 5 levels, up to 6.
- Three right answers in a row land a critical hit, which earns more gold.
- If you run out of hearts, you keep your XP and gold and try the floor again.
- The shop sells potions (restore a heart), 50/50 scrolls (remove two wrong options) and shields (block one miss).
- The Workshop is a bonus wing about building the water simulation in C. Its floors open when you clear the matching theory floors.

### Endless dungeon

Pick the wings you want, even ones with locked floors, and see how deep you get on one life. Every right answer clears a room. Every tenth room is a boss that takes 3 hits, and beating it restores a heart. Your deepest room is saved as your record.

### Questions you struggle with

The game notes a topic when you get a question wrong, even if a shield saved you, or when you needed a scroll to get it right. Other questions on that topic then come up more often, usually within the next 10 or so questions. At most one question in three is a repeat topic like this, and clean answers make the topic fade again.

### Camp

Camp ranks the units and topics you struggle with most, based on your last 10 answers in each topic. Open a topic to read the questions you missed with their explanations, or tap **Practise** for 5 questions with no hearts at stake.

## Updates

Push to `main`, and GitHub Pages publishes the new version within a few minutes. The app picks it up the next time you open it online. Progress is kept, except for questions whose wording changed: those count as new.

## Run it on your computer

There is nothing to install or build.

```sh
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Add or change questions

Questions are in `content/`, two files per wing. `cs1.js` sets up the floors and topics, and `cs1-more.js` adds more questions to them. Each question goes under a `topic(...)`, or under `at('floor-id', 'Topic name')` in a `-more` file:

```js
mc('Question?', 'Right answer', ['Wrong', 'Wrong', 'Wrong'], 'Why.');
tf('Statement.', true, 'Why.');
out('What does this print?', `code`, 'Right', ['Wrong', 'Wrong', 'Wrong'], 'Why.');
bug('What goes wrong?', `code`, 3, 'Why.');            // 3 = the faulty line, counted from 1
order('Order these.', ['First', 'Second', 'Third'], 'Why.');
match('Match these.', [['Left', 'Right'], ['Left', 'Right'], ['Left', 'Right']], 'Why.');
```

Text between backticks is shown as code. Each topic needs at least 5 questions. Then run:

```sh
node test/vetting.js   # rebuilds VETTING.md
node test/check.js     # checks the questions and the game rules
```
