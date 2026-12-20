// Pixel art as text grids. One character is one pixel; '.' is transparent.
(function () {
  const PAL = {
    k: '#17131f', w: '#f4ead2', s: '#e9b48a', h: '#7a4a2b', b: '#4f7bd9', B: '#2f4c94', g: '#c9ced8', G: '#7f8797',
    y: '#ffcf5a', Y: '#c98a2b', r: '#e5484d', R: '#8f2436', o: '#ff8f3f', c: '#573d99', u: '#9a78e0', e: '#ffffff',
    n: '#5aa860', N: '#2f6b43', q: '#56688f', Q: '#333f63',
  };
  // m = main colour, d = dark shade, l = light shade: set per wing.
  const TINT = {
    cs1: ['#5fae5b', '#2f6a3c', '#a5dc7f'], cs2: ['#9a78e0', '#573d99', '#cdb6ff'],
    webdev: ['#d9604f', '#85302f', '#ffa07a'], design: ['#e58bb9', '#97467b', '#ffc7df'],
    fluid: ['#3fa7d6', '#1f5f92', '#9be3f5'], build: ['#c79a4b', '#77552a', '#f0cf85'],
  };
  const ART = {
    cs1: `
..d......d..
...d....d...
...dmmmmd...
..mmmmmmmm..
.mekmmmmekm.
.meemmmmeem.
dmmmmddmmmmd
.mlmmddmmlm.
dmmmmddmmmmd
.mmlmddmlmm.
d.mmmmmmmm.d
..d..dd..d..`,
    cs2: `
...mmmmmm...
..mllllmmm..
.mllmmmmmmm.
.mekkmmekkm.
.meekmmeekm.
.mmmmmmmmmm.
.mmmkkkkmmm.
.mmmkeekmmm.
dmmmmmmmmmmd
.mmmmmmmmmd.
.mdmmdmmdmm.
.d..d..d..d.`,
    webdev: `
d..........d
.d..dddd..d.
.d.dmmmmd.d.
..dmlmmmmd..
d.mememeem.d
.dmkmkmkkmd.
..mmmmmmmm..
dddmekkemddd
...dmmmmd...
.dd.dddd.dd.
d..d....d..d
d..d....d..d`,
    design: `
.kkkkkkkkkk.
kmmmmmmmmmmk
kmllllllllmk
kmemmmmmmemk
kmekmmmmekmk
kyyyyyyyyyyk
kwkwkwkwkwkk
kkrrrrrrrrkk
kkwkrrrrkwkk
kmmmmyymmmmk
kdddddddddddk
.kkkkkkkkkk.`,
    fluid: `
.....ll.....
.....lm.....
....lmmm....
...lmmmmm...
..lmmmmmmm..
.lmemmmmemm.
.lmekmmekmm.
lmmmmmmmmmmd
lmmmkkkkmmmd
lmmmmmmmmmdd
.dmmmmmmmdd.
..dddddddd..`,
    build: `
..dddddddd..
..dmmmmmmd..
..dyymmyyd..
..dykmmykd..
..dmmmmmmd..
dd.dkkkkd.dd
dmdmmmmmmdmd
dmdmlrrlmdmd
dmdmlrrlmdmd
gg.dmmmmd.gg
...dd..dd...
..ddd..ddd..`,
    crown: `
.y..yy..y...
.yy.yy.yy...
.yyyyyyyy...
.YrYYYYrY...`,
    heart: `
.rr.rr.
rwrrrrr
rrrrrrr
.rrrrr.
..rrr..
...r...`,
    heartEmpty: `
.GG.GG.
G..G..G
G.....G
.G...G.
..G.G..
...G...`,
    potion: `
...hh...
...gg...
...gg...
..g..g..
.grrrrg.
.grwrrg.
.grrrrg.
..gggg..`,
    scroll: `
.YwwwwwY
.YwwwwwY
..wkkkw.
..wwwww.
..wkkkw.
..wwwww.
YwwwwwY.
YwwwwwY.`,
    shield: `
gggggggg
gbbbyBBg
gbbbyBBg
gyyyyyyg
gbbbyBBg
.gbbyBg.
..gbyg..
...gg...`,
    coin: `
..yyyy..
.yYYYYy.
yYyyyyYy
yYyYYyYy
yYyYYyYy
yYyyyyYy
.yYYYYy.
..yyyy..`,
    star: `
...yy...
...yy...
yyyyyyyy
.yyyyyy.
..yyyy..
.yyyyyy.
.yy..yy.
.y....y.`,
    starEmpty: `
...GG...
...GG...
GGGGGGGG
.GGGGGG.
..GGGG..
.GGGGGG.
.GG..GG.
.G....G.`,
    lock: `
..gggg..
.gg..gg.
.g....g.
yyyyyyyy
yyykkyyy
yyykkyyy
yyyykyyy
yyyyyyyy`,
    portal: `
...GGGGGG...
..GgggggGG..
.GgkkkkkkGG.
.GgkccccckG.
GgkccuuccckG
GgkcuuuucckG
GgkcuueuuckG
GgkccuuuuckG
GgkcccuucckG
GgkkcccckkkG
GgGkkkkkkGgG
GGGGGGGGGGGG`,
    campfire: `
.....o......
.....oo.....
....ooo.o...
...oooo.oo..
...ooyoooo..
..ooyyyooo..
..oyyeyyoo..
..oyeeeyoo..
...yyeyyo...
.hh.yyy.hhh.
hhhhhhhhhhhh
.hhh....hhh.`,
    torch: `
..o...
..oo..
.oyo..
.oyyo.
.oyyo.
..oo..
..hh..
..hh..
..hh..
...h..`,
  };
  // Bosses are symmetric, so only the left half is drawn here.
  const BOSS = {
    cs1: `
.d........
..d.......
..dd....d.
...dd.dddd
....ddmmmm
...dmmmmmm
..dmmlmmmm
..dmeeemmm
..dmekemmm
d.dmeeemmm
.ddmmmmmmk
..dmmwkwkw
.ddmmkkkkk
d.dmmmwkwk
..ddmmmmmm
.dd.dmmlmm
d..d.ddmmm
..d...dddd`,
    cs2: `
...dddd...
..dmmmmd..
.dmllmmmd.
.dmlmmmmmd
dmmmmmmmmm
dmmeeemmmm
dmmekemmmm
dmmeeemmml
dmmmmmmmll
.dmmmmmlle
.dmmmmmlee
dmmmmkkmll
dmmmmkwkkk
.dmmmmkkkk
.dmmmmmmmm
..dmmdmmmm
..dmd.dmmd
...d...dd.`,
    webdev: `
.........g
.........g
d........g
dd......GG
.d.d...dgg
.dd...dmrr
d.d..dmmrr
.dddmmmmmm
..dmeeemmm
ddmmekemmm
d.dmeeemmm
..dmmmmmkk
.ddmwkwkwk
d.ddmkkkkk
d.d.dmmmmm
.d..ddmmmm
.d.d..dddd
d..d...dd.`,
    design: `
...GGGGGGG
..Gggggggg
..Ggkkkkkk
..Gkkeeekk
..Gkkerekk
..Ggkkkkkk
...Ggggkgk
.GGGGGGGGG
GggGmmmmmm
GggGmlllll
GGGGmlmmmm
GkkGmlmmyy
GkkGmlmmyY
GkkGmmmmmm
.GG.GGGGGG
...GggGkkk
...GggG...
..GGGGG...`,
    fluid: `
.........l
........ll
.......lmm
.....lllmm
...llmmmmd
..lmmddddd
.lmmdmmmmm
.lmdmeeemm
lmmdmekemm
lmdmmeeemm
lmdmmmmmmm
lmddmmkkkk
.lmdmmkwkw
.lmmddmkkk
..lmmmdddd
...llmmmmm
.....lllmm
........ll`,
    build: `
....oo....
....GG....
....Gg....
..dddddddd
..dmmmmmmm
..dmyyymmm
..dmyryymm
..dmyyymmm
..dmmmkwkw
dd.ddddddd
mmdmmkkkkk
mldmkrroro
mmdmkrooyy
mmdmkooyye
dd.mkkkkkk
gg.dmmmmmm
g..dddd...
..ggggg...`,
  };
  for (const [id, half] of Object.entries(BOSS)) {
    ART[id + 'Boss'] = half.trim().split('\n').map((r) => r + [...r].reverse().join('')).join('\n');
    TINT[id + 'Boss'] = TINT[id];
  }
  // The player: a body with a weapon on top, so every skin works with every weapon.
  // Bodies stand on the same 12 rows, counted from the feet up; hats rise above them. The weapon
  // hand is at column 10, row 7. x and y place the other parts in that same grid.
  const SKINS = {
    knight: { art: `
....GGGG....
...GggggG...
...GkkkkG...
...GskskG...
...GssssG...
..BBbbbbBB..
.BbbbyybbBb.
.sbbbyybb.s.
..kkkkkkk...
..BBB.BBB...
..BB...BB...
.hhh...hhh..` },
    ranger: { art: `
....NNNN....
...NnnnnN...
..NnNNNNnN..
..NNskskNN..
...NssssN...
..NNnnnnNN..
.NnnnyynnNn.
.snnnhhnn.s.
..hhhhyhh...
..hhh.hhh...
..hh...hh...
.hhh...hhh..`, back: true, x: -2, y: 5, fx: `
...NN
..NNN
.NNnN
.NnnN
NNnnN
NN.NN` },
    ninja: { art: `
....QQQQ....
...QqqqqQ...
...rrrrrr...
...QskskQ...
...QqqqqQ...
..QQqqqqQQ..
.QqqqqqqqQq.
.sqqrrrqq.s.
..rrrrrrr...
..QQQ.QQQ...
..QQ...QQ...
.qqq...qqq..`, x: -2, y: 2, fx: `
R.rrr
.rrR.
rr...` },
    wizard: { art: `
.......u....
......uu....
.....ucu....
....uucuu...
...uuuuuuu..
.cccccccccc.
...ssssss...
...skssks...
...wwwwww...
..ucwwwwcu..
.uuucwwcuuu.
.suuuyyuu.s.
..uuuuuuu...
..uuucuuu...
..uuucuuu...
.cuuucuuuc..`, x: 6, y: -5, fx: `
.y.
yey
.y.` },
    skeleton: { art: `
....wwww....
...wwwwww...
...wkwwkw...
...wwkkww...
....wkwk....
..w.wwww.w..
.wwwkwwkwww.
.w..wwww..w.
....kwwk....
...wwwwww...
...w....w...
..ww....ww..` },
    king: { art: `
...y.yy.y...
...yyyyyy...
...yryyry...
...YYYYYY...
...hskskh...
...hssssh...
....hhhh....
..RRyhhyRR..
.RyyyyyyyRy.
.syyyeyyy.s.
..YYYYYYY...
..yyY.Yyy...
..YY...YY...
.YYY...YYY..`, x: 1, y: -3, fx: `
e........
.......e.
.........
.........
........e` },
  };
  // hit: milliseconds until the blow lands. length: the whole attack. shot: what flies at the foe.
  const WEAPONS = {
    sword: { hit: 0, length: 350, x: 10, y: 5, art: `
.g
.g
.g
Yy
Y.` },
    dagger: { hit: 100, length: 500, x: 11, y: 6, art: `
Y...
ygge
Y...` },
    axe: { hit: 340, length: 600, x: 11, y: 1, art: `
h.gg.
hgggg
hggge
h.gg.
h....
h....
h....
h....
h....` },
    bow: { hit: 420, length: 550, x: 10, y: 3, art: `
hh...
w.h..
w..h.
w...h
w...h
w...h
w..h.
w.h..
hh...`, shot: `
w.....g.
.hhhhhgg
w.....g.` },
    staff: { hit: 480, length: 700, x: 10, y: 1, art: `
.oo.
oyyo
oeyo
.oo.
.h..
.h..
.h..
.h..
.h..
.h..` , shot: `
..oo.
ooyyo
.oyeo
ooyyo
..oo.` },
    hammer: { hit: 420, length: 900, x: 9, y: 2, art: `
GgggGG
GgyygG
GgggGG
..h...
..h...
..h...
..h...
..h...`, shot: `
...yy
..yy.
.yyy.
yyyyy
...yy
..yy.
.yy..
.y...` },
  };
  for (const [kind, set] of [['skin', SKINS], ['weapon', WEAPONS]]) {
    for (const [id, s] of Object.entries(set)) {
      ART[`${kind}-${id}`] = s.art;
      if (s.fx) ART['fx-' + id] = s.fx;
      if (s.shot) ART['shot-' + id] = s.shot;
    }
  }
  const rows = (name) => ART[name].trim().split('\n');

  function paint(ctx, name, ox, oy, tint) {
    const [m, d, l] = TINT[tint] || [];
    rows(name).forEach((row, y) => [...row].forEach((c, x) => {
      const col = c === 'm' ? m : c === 'd' ? d : c === 'l' ? l : PAL[c];
      if (col) { ctx.fillStyle = col; ctx.fillRect(ox + x, oy + y, 1, 1); }
    }));
  }

  // A canvas at 1 pixel per cell; CSS scales it up with image-rendering: pixelated.
  function sprite(name, scale, opts) {
    const { tint, crown } = opts || {};
    const r = rows(name);
    const w = Math.max(...r.map((x) => x.length));
    const top = crown ? 4 : 0;
    const c = document.createElement('canvas');
    c.width = w;
    c.height = r.length + top;
    c.className = 'px';
    c.style.width = w * scale + 'px';
    c.style.height = c.height * scale + 'px';
    c.setAttribute('aria-hidden', 'true');
    const ctx = c.getContext('2d');
    if (crown) paint(ctx, 'crown', 1, 0);
    paint(ctx, name, 0, top, tint || name);
    return c;
  }

  function player({ skin, weapon }, scale) {
    const body = sprite('skin-' + skin, scale);
    const place = (c, x, y, cls) => {
      c.classList.add(cls);
      c.style.left = x * scale + 'px';
      c.style.top = (body.height - 12 + y) * scale + 'px';
      return c;
    };
    const { fx, back, x, y } = SKINS[skin];
    const parts = [body, place(sprite('weapon-' + weapon, scale), WEAPONS[weapon].x, WEAPONS[weapon].y, 'weapon')];
    if (fx) parts.splice(back ? 0 : 1, 0, place(sprite('fx-' + skin, scale), x, y, 'fx'));
    const idle = document.createElement('span');
    idle.className = 'idle';
    idle.append(...parts);
    const box = document.createElement('span');
    box.className = `hero skin-${skin}`;
    box.style.width = body.style.width;
    box.style.height = body.style.height;
    box.append(idle);
    return box;
  }
  window.Sprites = { sprite, player, TINT, SKINS, WEAPONS };
})();
