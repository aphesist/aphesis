# variants

Other worlds for aphes.ist to wear. The site keeps one layout: the φ in the middle, seven doors turning round it, the
eye and the ear in the corner, the passage opposite, and behind each door a screen with its own parts. A variant
changes what all of that is made of, and nothing about where it is or what it does.

The site as it is stays the default (it is called `fog` here) and loads none of this but the hand in the corner, which
opens the ring of φs where a world is chosen. `?v=<id>` opens the site in a world; the last choice is remembered.

| world | gloss | what it is |
|---|---|---|
| hum | murmur | a street of poles and cables, printed on newsprint |
| city | urbs | a structure that hangs over nothing, drawn with a pen |
| shaft | puteus | one well, nine hundred metres of it; every section is a depth |
| field | pratum | the meadow of me.aphes.ist, with the φ planted in it |
| orbit | orbis | an engraved instrument over a landscape |
| vesper | vesper | a lake at the end of the day, gold and cracked varnish |
| buffer | memoria | chrome and ultramarine, everything on one grid of pixels |
| afterimage | vestigium | black film: long exposures, strobes, prints |
| shade | umbra | one sheet, in a house that has been shut; it always lies over something, and what that is one never sees |

Each has colours of its own, and a reason for them. None is borrowed from the default theme, whose red stays there, nor
from a neighbour.

| world | its colour |
|---|---|
| hum | a dried crimson, only in the shadows and in what carries current |
| city | the green of the sign over a way out, the one colour a building keeps lit; there is no way out |
| shaft | the pale blue of the pencil a drawing is planned with, left in under the ink; by night a round grating lets the same blue down as light |
| field | what grows there: leaf, pollen, seed; by night the blueprint's blue and a firefly |
| orbit | black and cream; the sun, once on each screen |
| vesper | gold, set with the blue of enamel and of old glass; malachite where a book was painted |
| buffer | ultramarine, and what it becomes when a cursor inverts it |
| afterimage | those an eye goes on seeing after a flash, in their order |
| shade | the blue of a copying pencil, for what is half in the dark; by night the yellow of one small lamp |

## build

    python3 variants/build.py --sample                     # variants/dist/: index.html and v/<id>.js, with example content
    python3 variants/build.py --sample --only city         # one world
    python3 variants/build.py --only city --worlds-only    # only v/city.js: enough after a change in themes/city/
    python3 variants/build.py --out DIR                    # another place

Serve the folder and open `index.html?v=city`. The page is made by `site/build.py`, the one beside this folder (on a branch
that has only the variants, the `site` branch's own, from a `git archive` of it), so nothing of the site is copied here;
`build.py` joins the shell to `core/` at the places in its `HOOKS` and stops if one of them is not found exactly once.

In `FASTER` stand four more places, of another kind: work that the site does all at once, or twice, and that is spread out or left
away here (the gate's eye makes a drawing when it is first asked for, not all 165 as the page opens; the forum's small pictures
are made a little in each frame, and not each in one go). The page looks the same with them and without them, the default theme
too, to the letter. One that is not found is named on the way and left out, whole, so that a change of the site never stops the
build for its sake. In a world the place of such a small picture is kept from the start, at the size the service names (`w`, `h`),
so that the lines under it do not give way when it comes; the default theme makes them at once, as before, and needs no place.

In `MENDED`, in the same manner, stand faults of the site itself that are mended here for as long as they are not mended there: they hold for its
own theme too.

The page that is published is made the other way round: `python3 site/build.py` writes the page and calls this script with
`--page FILE`, which joins the worlds to it where it is and writes `v/` beside it.

Scripts are served without their comments and their indents (`lean` in `build.py`, a tenth to a sixth less to send), so a file may say
as much as helps whoever reads it.

For looking at it: `?eye=open|closed`, `?hold` (every movement is already over), `?calm` (a world that stands still),
`?fps=2` (fewer held drawings), `?scale=.6` (a world's canvas at less than its size). `APHV.go('shaft', { hold: .4 })` stops
the change of worlds on its way. `?perf` says in a corner how it runs on this very machine, writes down every change, screen,
picture and turn of the eye with its longest frame (and, where the browser tells, what the graphics card needed), and has a
button that copies all of it.

## folders

    build.py  sample.py  worlds.json     the build, the example content, the worlds and their order in the ring
    core/core.js                         stands between the site and the runtime; the world on show answers for the marks,
                                         the doors, the plates, the ground and the eye. Also the ring of φs and the way
                                         from one world to the next
    core/core.css                        the layers a world paints on, doors without words, the ring
    core/plate.js                        how a world shows a picture (V.plate), WebGL2 for a world's own canvas (V.gl), and
                                         the canvas on which a world draws its own coming (V.veil)
    core/portrait.js                     the page's own picture (doors, φ, words, marks), for the world that comes to eat away
    core/hint.js                         what is shown, and then said, in a chamber whose gesture nobody finds
    core/sound.js                        the workshop the worlds make their sound in, and the door through which it is heard
                                         instead of the site's (see "sound")
    core/perf.js                         what ?perf shows; goes to v/perf.js, fetched only then
    core/kit/ink.js                      built geometry, drawn by a hand in a second pass: Ink(box, cfg)
    core/kit/pen.js                      other hands for the site's marks: Pen.ruled, Pen.hatch, Pen.cells
    themes/<id>/                         a world: theme.js, theme.css, sound.js, icons/, assets/, chip.webp; SOURCES.md says where
                                         every picture, every note and every number in it comes from
    fonts/  licenses/                    open fonts (SIL OFL), cut to what is set; made by tools/fonts.py
                                         and tools/shade_type.py
    tools/                               what made the icons and the fonts

## a world

`themes/<id>/` becomes one script, `v/<id>.js`, with everything inside it, asked for with a mark of its content
(`v/orbit.js?1d025e35`): browsers keep it for hours, and a new page must not wear yesterday's world.

- `theme.js` calls `V.define('<id>', {...})`. Other `.js` files in the folder are put before it, in alphabetical order.
  In scope: `V` (the core), `A` (the runtime, `window.Aphesis`), `U` (small tools), `S` (the state), `CSS`, `ICONS`,
  `ASSETS`. A first line `/* uses: ink, pen */` puts those files of `core/kit/` before everything.
  `asset('name.webp')` is the address of `assets/name.webp`: written into the script when it is small, beside it in
  `v/<id>/` when it is over 24 KB (so pictures can be fetched when they are wanted: `U.image(asset('name.webp'))`).
  Write it out in full, with quotes: the build looks for `asset('...')`.
- `theme.css` is written nested, as if it all stood inside the world's own root rule; `&` is that root. `&{--ink:#000}`
  sets tokens, `&.is-dark{...}` is the closed eye, `&.v-flat{...}` a browser without WebGL2, `&[data-sec="forum"]
  #aph-host{ .post{...} }` is a screen. The build lays it flat, so it needs no nesting from the browser and cannot leak
  into another world. `url(asset:file)` is relative to the folder: `url(asset:../../fonts/city-title.woff2)`.
- `icons/<key>.svg`: `book descent archive wall forum music me`. Any viewBox; the build drops their size and makes their
  ids their own. Every id in the page must be unique, so give ids a prefix.
- `chip.webp`: the φ of this world in the ring (232×288), cut out of its home with a rim of its ground left on it, torn, and
  transparent beyond.

### what a world may define

| field | what |
|---|---|
| `css`, `icons` | `CSS`, `ICONS`. An icon may also be a function `(state) => svg` |
| `world(V, box)` | paints the ground in `box` (a div the size of the stage). A function or a generator (see "what is made when") that returns `{ frame(S, dt, now), read(S, now), resize(S), destroy(), still(x, w, h, S), fore(x, w, h, S), eye(dark, origin), press(e, S), ready(S), later(S), near(id, S), spot(p, u, v) }`. `still` copies the world into a 2D context at stage size, for the change of worlds (all that it shows in `box`; a canvas onto which something is copied for this is cleared first, or the picture can be black), and `fore` what it has put in front of the page (`V.front`); `spot` says where a point of a picture is on the stage, where that is not simply in its `box`, and how far the ring round it reaches to the side and up, if there is one (for the hint) |
| `brush(pts, w, seed, taper, amp)` | a stroke along points, as path data. Every line the site draws comes here |
| `stipple(test, seed, count, size, box)` | a filled patch (`test(x, y)` says where, in a box of 24), as path data |
| `seal: { defs, under, over, film, boil }` | the φ's material: svg markup under and over the shell's own `#aph-ink`, made of `<use href="#aph-ink"/>` so that every layer follows it while it is drawn and while φ closes into Φ. Units: the seal's own, viewBox `-45 -90 1090 1090`. Its edge trembles eight times a second, and each time the browser inks all of it again: `film: 6` keeps that many drawings and shows one at a time (when all that trembles is in `under` and in the φ itself), `boil: false` (or a function of `S`) leaves the edge alone where it is not seen |
| `plate: { glsl, head, fps, scale, dpr, textures, inMs, outMs, over }` | how a picture is shown on its own canvas: `vec4 plate(vec2 p)`. See the head of `core/plate.js`. A canvas of the descent that lies on another is cut out along its picture, unless `over: true` |
| `takes: ['chamber', 'leaf', 'figure', 'cover', 'viewer']` | the pictures the world makes itself, out of its own scene. See "pictures" below |
| `pictureMs: { chamber: [in, out], leaf: [in, out] }` | how long those take to come and to go |
| `door(state)` | the threshold of the descent, `{ strokes, dots }`, path data in a box of 24; `dots` only squares, `M x y h s v s h -s z` |
| `senses: { eye: [open, iris, closed], ear }`, `eyeIcon(state)`, `handIcon()` | the three signs in the corner, if the hand alone is not enough |
| `dressDoor(a, key, i)` | the door's link, when the world is put on |
| `passages(own)` | the passages typed in the corner: a list of `{ o: text, l: language, t: translation or '—', a: attribution }`. Return `own` with yours before it |
| `veil: { ms, make(G) }` | how this world comes in, drawn by the graphics card on every frame of the screen in front of the new world: see the comment over `V.veil` in `core/plate.js`. A world without it says `arrive` |
| `veil.seal: true` | the φ stands still through a change of worlds and only changes its clothes. A world that makes it out of its own matter, and hides the site's, says this: then the last world's φ is on the picture that goes, and does not vanish before it |
| `arrive(x, a)`, `arriveMs`, `arriveFps` | the same with a 2D canvas: `x` is the 2D context of a still picture of the world that leaves, above the new one; what is filled is taken away from it (`destination-out`), or set another way of drawing and put `a.old`, the same picture untouched, where it should go. `a` = `{ k, n, box, dpr, w, h, holes, paths, S, from, old }`, `k` from 0 to 1, `n` the number of the drawing (one for every frame of the screen, or `arriveFps` a second). At `k = 1` nothing of the last world may be left |
| `nightMs` | how long the eye takes |
| `turn` | when the words take the colours of the other light, as a value of `S.night`: a number, or `[as the eye shuts, as it opens]`, or a function of `S` that gives either. 0.5 if it says nothing. See "the eye" below |
| `marks: ['name', ...]` | the `data-` attributes the world writes on the root, so that no section takes one for its own and carries it away |
| `hint: { ink, rim, wide }` | the colours and the breadth of the hint's trace, if the accent on the ground is not what can be seen there (see "the riddles") |
| `sound` | `SOUND`, a function of the workshop `K` that gives `{ bakes, rooms, always, scenes, events }`. See "sound" below. A world without it sounds like the site |
| `ready()` | a promise the change of worlds waits for |

### the eye

A world's ground takes `nightMs` to turn from day to night, and the words on it cannot go along with it: their colours are the
stylesheet's, and change at one stroke. Changed at the click, they would lie on the wrong ground for one or two seconds, light on
light or dark on dark. So the page keeps its colours (`is-dark`, `data-theme`) until its ground has come as far as `turn` says, goes
out a quarter of a second before that, and comes back in the others. The eye itself shuts under the finger at once.

- `S.dark` is where the eye is going, from the click on; `S.night` is how far the ground has come; `S.page` is what the page's own colours are
  at the moment. What a world draws goes by `S.night`; whatever has to agree with the stylesheet goes by `S.page`.
- `turn` is where dark words and light ones are equally clear on what lies under them. Where a ground pales evenly that is late (vesper, 0.74),
  where an edge crosses the page it is when the edge stands in the middle of the column (orbit, 0.31), and where something shuts it is while it is shut
  (afterimage, `[0.22, 0.8]`).
- With reduced motion and without graphics (`v-flat`) all of it changes at once.

### what is made when

Nothing is made at the moment it is wanted. A world is made ready while the last one is still on show and goes on moving; the
change begins when it can stand from its first frame. So its `world`, `ready` and `later` are generators, cut into pieces that
take a few milliseconds of a frame each (`V.work`):

    world: function* (V, box) {
      const G = V.gl(cv), a = G.prog(VS, FS), b = G.prog(VS, FS2);     // asked for all at once, made on the side by the browser
      const table = bake(); yield;                                     // `yield` after every piece of more than two milliseconds
      const im = yield U.image(asset('wood.webp'));                    // a promise: it goes on with the answer
      yield G.compiled;                                                // a function: asked once a frame until it says yes
      gl.drawArrays(...); yield null;                                  // null: a frame for each heavy drawing (0: the next frame, always)
      return { frame, resize, *ready(S) { ... }, *later(S) { ... } };
    }

While the page is only opening there is nothing on it that could stumble (`V.rush`): then the pieces follow one another without a
pause, and `null` is no pause either. `yield 0` is for what has to wait for a frame, such as a fence.

Where the frames themselves come slowly (more than 40 ms apart, three in a row) it is the graphics card one waits for, and the page
has time to spare: then the pieces are given a third of what lies between two frames, or a picture would take ten seconds to come.

`ready` is what has to be there for the first frame: the place one stands in, one drawing of it. `later` is everything else (the
programs, shapes and textures of every other screen): it runs once the world stands, and only while nothing on the page moves. A
screen that is entered before it is ready is made on the spot. While a world is being made `V.T`, `V.id` and `V.front` are
already its own, but the page does not wear its stylesheet yet. A program that is used before `G.compiled` stops the page until
it is there.

What is left for later comes in small steps, and after each heavy one there is a rest that is as long as the step was late: nobody
is to feel it. For the first seconds in a world everything is left that can wait. Programs that `later` asks for are held back and
begun two at a time while nothing moves. `near(id, S)`, a generator like `later`, gives what one room needs, when somebody reaches for
its door: it is made before all the rest.

### from one world to the next

The page does not change its clothes: the world that leaves becomes one picture, with everything that stands on it, and the next
one eats that picture away from its own side, in its own way (`veil`, `arrive`). Behind it the new page stands whole from the
first moment. So whatever is on the page goes at the moment the edge passes over it, and not before.

- The picture is made by the browser (`core/portrait.js`: the page once more, as an svg that is laid on a canvas). What a world draws
  in `V.front` it adds in `fore`. What is only there for the hand (the pointer, a tip, anything marked `data-live`) is not on it.
- `V.fresh` is true while the new page gets ready and while it is uncovered. Nothing arrives on a page that is fresh: what a world does
  when a section opens, when the ring comes, when a picture is asked for, is already done then. The section is made again at the same
  address, scrolled as far as it was, with what was being written and looked for. What its address does not say it leaves with
  `V.keep(name, f)` and gets back in the next world (the chamber one stands in, the lines on the wall): the places for that in the
  sections' own code are in `STAYS` in `build.py`, and one that is not found any more is left out, as in `FASTER`.
- What a world brings in slowly all the same (the words of afterimage, as the light of its flash falls) is an animation with the id
  `v-own`: all others are ended as soon as they begin.
- The root has `v-moving` meanwhile. Where a browser gives no picture of a page (iPhones), the page steps back first (`v-bare`) and
  the ground alone is eaten.
- The last wish holds. Whoever chooses again while a world is being fetched or made gets that one, and the first is put away unseen.
  A change waits until the ring of worlds is shut and the wave of the fog's eye has passed (it hurries then). Once it has begun it is
  not broken off: the next one comes after it.
- A world that fails does not take the page with it. One that cannot be made is not put on, one whose frames fail forty times in a
  row is taken off and the page stands plain (`v-flat`), and an arrival that fails is over at once.
- A browser may take a graphics context away whenever it likes. `V.gl` sees to that for the worlds: they are made anew when it is given
  back, or at the end of the change that was going on. What takes one with the shell's own `getContext` while a section is open takes it
  for that section, and loses it with the section: `V.shell.unowned(f)` takes it for the page.
- One world at a time: another φ chosen meanwhile is seen to as soon as this world has been made, or has come. The last wish holds, and
  the world one is in, chosen again, calls off the one that is being made.
- A world is tried from every neighbour and to every neighbour, at home and in a section.

### from one section to the next

The shell takes a second to leave a section. It lets the words go, and the core takes what they stood on with them: `--v-leave` is how
(a duration, a curve, a delay), if half a second does not suit the world. Meanwhile `#aph-host` is `inert`, and `V.words()` are still
those of the section that is being left, while the world is already on its way to the next room: a room that keeps places free for
words asks for that first.

The next section comes in as a whole: `--v-enter` is how long that takes, how, and after how long (0.6 s after 0.15 s unless the world
says otherwise), `--v-enters` which keyframes do it, where a fade is not its way (the buffer writes the page in, every fourth line first).
Without it whatever the site does not bring in by itself would stand there from one frame to the next, often on the room one is leaving.
On a machine so slow that the world has not set out yet when the words are ready, they wait until it has (six seconds at most).

What `S` says is where one is going, from the very click: `S.route`, `S.sec`, `S.scroll`, `S.chamber` and `S.gesture` are the next room's,
or nothing at all, while the last one is still to be seen. Which section stands on the page is `document.documentElement.dataset.sec`. So
whatever a room needs for its own last second it keeps for itself (its chamber, how far the gesture had gone, where the sun stood, what
the words were), or it changes at once, before the way has begun. The other way round the next room is not on the page yet: what goes by
its boxes waits for them, or stands where they are known to come. And what stands in a room comes and goes there, bit by bit, each thing
at a moment of its own.

No room is exchanged for another between two frames. The city draws up its shutters, in hum the wires are strung with the next picture one
after another, the afterimage keeps the old one in the eye, and what was bright in it stays longest.

### how it runs

- What travels moves on every frame of the screen, by time and not by frames: journeys, scrolling, the lean to the pointer,
  pictures that come and go, the eye, an arrival. What shivers in its place keeps its held rate (a line that is drawn again, grain,
  a flicker): `U.held(12)`. The two never share a clock.
- What is put straight into `<body>` or `<html>` while a section is open has an id that begins with `aph-`: the shell takes anything else
  for that section's own and clears it away with it.
- What does not change is drawn once: into a texture, a cached canvas, a vertex buffer. Nothing is drawn when nothing has moved.
- Everything is measured in `V.read`, before anything is written; in its frame a world asks `V.words()`, `V.marks()`, `V.ellipse()`,
  `S.scroll` and the pictures' boxes, never the page. What else it has to know of the page it asks in its own `read`, a few times a second.
- On the page only `transform` and `opacity` move. Whatever else would be painted again on each frame (a filter, a shadow, a mask, a
  variable on the root) stands still, or is a picture on a layer of its own.
- The site brings its words in with a `transform`, an `opacity` and a `filter` of its own on each of them (the archive, the forum and the
  book do), and takes them away at the end. A `transform` in a world's stylesheet is therefore not there on the way in, and the word
  snaps when the way is over: letters are pressed together or drawn out with `scale`, moved with `translate`, turned with `rotate`.
- Nothing jumps: what is measured, shown or fetched later takes the place that was kept for it.
- A 2D canvas is sent to the graphics card as a whole each time it is touched: none is touched on every frame.
- Behind words that are scrolled the ground stands still, or goes along with something that travels, exactly and on every frame. A place
  that is kept calm for them is one place for the whole column, as high as the opening one sees it through; worked out line by line it
  would open and shut under the eyes of whoever reads. (`V.words()` is measured a few times a second, `S.scroll` on every frame.)
- In a shader's loops and branches textures are read with `texelFetch` or `textureLod`; each variant is a program of its own.

### the state, `S`

`w h` the stage in pixels, `oy` how far it runs above the screen (iPhone), `vh`, `dpr` the density to draw at (it falls below the
screen's own, `px`, when the machine cannot keep up: read it in `resize`), `t` seconds, `dt` (what this frame is worth, never more than 0.25:
one late frame is a pause, but where all of them are slow a world keeps the time of the clock all the same), `now`. `center` and
`corner` are the boxes of the φ at home and in a section, `seal` where it is now, `u` 0–1 between them (each `{x, y, s}`).
`route` is the section on show (`''` at home; `book descent archive wall forum music gate`), `sec` the same but kept until it has
faded, `secK` 0–1 how much a section is there. `doors[]` with `{id, a, x, y, on}`, `focus` and `focusK` the door reached
for. `ptr` the pointer (`x y`, `sx sy` eased, `down`). `dark` and `night` (0–1, eased) the eye. `phone tall ring`.
`scroll` and `scrollK` how far the section has been read, `scrolls` whether there is more of it than fits. `ghost`, while a hint is
traced: `{ x, y, down }`, the hand nobody sees; null otherwise. All places are in the stage's own pixels.

### the tools

- `V.words()`: the blocks of text of the screen on show, as rectangles without their padding, measured again a few times a
  second. `V.marks()`: the corner signs, the passage, the φ in its corner, the name of a door reached for. A world that draws
  behind words should know both.
- `V.stretches(gap)`: the seven stretches of the ring between neighbouring doors. `V.lines(draw)`: the ring's own canvas,
  faded in and out for you; call it from `frame`. It is there only while something is drawn on it. `V.ellipse()`.
- `V.work(generator, { calm, now })`: long work in slices, as above; `calm` waits until nothing on the page moves. `V.beat.ms` is how
  long the screen's own frame is.
- `V.slowly(generator)`: what a section works out by itself, with a `yield` wherever it may be interrupted: in a world a little of it in
  each frame, on the way in as well; in the site's own theme at once. It gives a promise of the result, or the result. `V.drawn`: whether
  this browser draws with WebGL at all, answered from the contexts that are there, without making one for the question.
- The window hears `aph:world`, with `detail.id`, each time another world stands.
- `U.bitmap(src, { flip, pre })`: a picture for a texture, decoded beside the page's thread. An `<img>` is decoded again, on the page's own
  thread, each time it is sent to one, however long ago it was loaded; `U.image` is for what is drawn in 2D.
- `V.phi`: `open` (path data), `mask(n)`, `holes()` (the two counters, `.d` their path), `place(ctx, box, dpr)`.
- `V.find(selector)` inside the screen on show. `V.front`: a layer over the φ, under the doors.
- `V.gate`: what the site's own eye is doing at the gate, for a world that makes that eye itself: `at()` where it is and how
  large, `lids()` how far the two are drawn back (0 shut, 1 open), `gaze()`, `line()` the rectangle one writes on, `letters()`,
  `wrong()`, `step()`.
- `U`: `MJ lerp clamp smooth rng hash noise fbm canvas ctx image mover held svg rgb mix css spline`. `U.held(12)` is true
  when the next held drawing is due; `U.mover(v, ms)` a value that travels (on a page that is fresh it is there at once).
- `A.Sound.level()` `{rms, peak}` of what sounds now; `AphesisMusic.player` when a track is on.

### what is dressed on every screen

Selectors are the sections' own (`section-*` branches). The host is `#aph-host`; `:root[data-sec]` says which section:
`book archive wall forum music experimental gate` (`experimental` is the descent).

| screen | parts |
|---|---|
| home | `#aph-ring a` (`.ico`, `.tx .nm .gl`), `#aph-seal`, `#aph-passage`, `#aph-controls`, `#v-hand`, `#v-hands` |
| book | `#head .title .gloss-title`, `#spine`, `#plate canvas.plate-layer`, `#caption`, `#leaf #entry` (`#eTitle #eMeta #eNote #eQuote`), `#index button` (`.no .t .by`), `#foot #bIndex #folio`, `.edge` |
| archive | `.title .lede .stages li`, `.entry a.entry-link` (`.stage-icon .entry-name .entry-summary .entry-meta`), a post: `.back-row .post-title .prose` (`h2 h3 ul blockquote .code figure.sim .notes`) |
| wall | `#wallHead .title`, `#lines .line` (`.mine .owner .faint`, `.line-text`, `--size --alpha --blur`), `#composer #line #send .baseline #status`, `#hush` |
| forum | `#head h1 .w .gloss .lede .tools`, `.act`, `.threads a.row` (`.thumb .first .meta`), a thread: `.crumbs .posts .post` (`.pm .num .sigil .op`, `.body a.ref .pic`), `.composer`, `#viewer`, `#qtip` |
| music | `.m-head .m-bar .m-views .m-search .m-crumbs .m-here .m-cols .m-list .row` (`.r-g .r-n .r-by .r-t …`, `.active .on`), `.m-deck` (`.m-cover .m-now .m-seek .m-ctl .m-modes .m-vol .m-queue`), `#aph-np` |
| descent | `#door`, `#doorway`, `#caption`, `canvas.layer`, nine chambers through the plates |

The names in the ring of φs, which stand on whatever the world has there, and the words of a hint (`#v-say`) keep a rim of the ground
round their letters: `--v-rim` its breadth, `--v-rim-c` its colour (`--bg`). A world that puts them on paper of its own takes it away
(`text-shadow: none`).

What is playing (`#aph-np`) stands in the upper right corner, on whatever the world has there: its ground is kept calm like that of any
other words (`V.marks()`, 'player'), or it gets a paper of its own. On a narrow page it folds to its sign and its line beside the
names of the book and the wall (`core.css`), unless a world keeps a line free for it (shade).

Tokens a world sets: `--bg --ink --ink-soft --line --fog --accent --accent-text --seal --rubedo --rubedo-text --font-text
--font-gloss`, and the core's `--v-ico --v-ico-s` (a door's size, desktop and phone) `--v-gap --v-dim`, `--v-foot` (how
much higher the longest passage reaches on a phone, where a world's letters are wider than the site's). The glosses stay in
"Aphesis Script" in every world: it is the voice they have in common. Titles there use variable axes, so a world with its
own title face sets `font-variation-settings: normal`.

A colour that moves with a world's own clock is said on the body (`--accent`, `--seal`), not on the root: said there, every element of
the page would be looked at again each time. What the site draws in a canvas asks the body.

### pictures

The site's pictures are density maps, white where the figure is and black where there is nothing. A picture never stands on a
ground of its own: it is made of what the world is made of, it grows out of what is already on the screen, and it sinks back
into it. So a world names the kinds it makes itself (`takes`), and the core keeps `V.pictures`, the list of those that are there
now. The site goes on calling as it always did; the canvas it calls for stays empty.

| of a picture | |
|---|---|
| `kind` | `chamber` the descent · `leaf` the book · `figure` the archive · `cover` music · `viewer` the forum |
| `img`, `version` | the image or canvas it comes from, and a number that goes up whenever that has been redrawn (some are redrawn fifteen times a second) |
| `k`, `going` | how present it is, 0..1, eased; 1 while it comes, -1 while it goes, 0 at rest. One that has ended is there for one frame more, with `k` 0 |
| `box`, `frame`, `clip` | where the picture lies on the stage this very frame, `{ x, y, w, h }` in pixels; the canvas it was called for; what a scroller leaves of it, or null |
| `over` | true for the second of two chambers that lie on one another (ouroboros, hands) |
| `gain`, `erosion`, `scatter`, `ceiling`, `accent`, `legible` | what the section asks of it, on every frame |
| `focus` | the place in the picture that matters most, `[u, v]`: its brightest mass near where a face would be (`V.focus(img)`; a plate has it as `EY`) |
| `key`, `id` | a number that is always the same for the same picture, for a seed; and this one appearance of it |

`S.chamber` is the name of the chamber (`ouroboros hands scholar tablet fortune veil alchemist sky ending`) and `S.gesture` how
far its gesture has gone. `G.picture(p, unit, { mono: true })` of a world's `V.gl` is the picture as a texture with its smaller
sizes made, sent again only when its version has changed (`mono`: in one channel, for a world that reads only `.r`). A picture that is not taken goes to `plate`, as before.

A picture opened in the forum (`viewer`) has the whole screen: while it is there the thread counts as gone, `V.words()` gives only
the viewer's own bar (`k: 'note'`), and a world may leave the forum for it (`place`). Once it is closed it has 1.3 seconds to go.

No two worlds draw them with the same kind of line. The city has level floors that lean out of a wall, the shaft one stair
going round and round, hum wires that hang, the field blades and leaves that were left in the light, the buffer its cells,
vesper light through a window nobody sees, the afterimage the grains of one film, the shade a sheet that has lain over them for
years. A world that is made with the ink kit gives
it four things: `place(S)`, the set where pictures are seen; `after(S, { G, gl, D, W, H, view, depth })`, called when the
scene is drawn and before anybody sees it, to draw them in it, with its depth at hand; `busy(S)`, true while they move, for
more held drawings; and a pose may have `shift: [x, y]`, a lens that is slid and not turned. Its night can have a light of its
own: `beam(S, set, pose)` says where it comes from, what it falls on and how wide it is, and `opening` is the shape it comes
through. And it can be seen in water: `bend` says how far from each point the drawing is looked up. While its camera is carried
from one place to another nothing is inked: of what goes past only the lines are drawn that run along the way, as thin as a
pencil's, and the blacks are laid when it stands (`look.plan`, `look.trace`). A line that runs along the way stands still on
the page, so that a fall past a hundred dark floors does not flash. Somewhere on that way the one set gives way to the other: `cut(from, to)`
says where (0 to 1), `part` how, over `partMs`: a piece of GLSL that is laid over the new place with a picture of the old one, or `true` where
the world's `post` sees to it and is given that picture (`E.was`, `E.left`).

### the riddles

Eight chambers of the descent have a gesture that nobody explains; the picture has to tell it. In every world, by day and by night, large
and on a phone:

- at rest one sees at once who is there and what is being done: the figure stands out from the ground, no ornament of the world is as
  loud as it, nothing that matters is cut off;
- what the gesture acts on is the plainest thing in the picture, and it moves with the gesture from the first moment (`S.gesture`), so
  that whoever moves by accident sees that something answers: the serpent creeps round its ring to its own tail, the fingers come
  nearer, light grows on the scholar, a blow leaves its mark on the stone, the wheel turns under the hand, the veil gives way, the
  flask flares, the edge of the sky opens;
- at the end the picture is at its clearest.

Whoever finds nothing for a while is helped (`core/hint.js`): after nine seconds without a step forward an unseen hand traces the gesture
on the picture, in the world's own ink and with its brush; later an old quotation is said, and at last what to do in plain words. A step
forward puts all of it away. The default theme has none. `V.hint.wait` holds the seconds.

### the gate

The eye at the gate belongs to the world as well. The site's drawing of it is hidden by the world's css and goes on
underneath: when that one blinks, looks aside, opens wide or is refused, the world's does. The owner's desk is what one finds
behind that eye.

| world | the eye | the desk |
|---|---|---|
| hum | a bell with a camera at a stranger's door: somebody looks out | what the bell prints, a strip of paper hanging out of it |
| city | a wall of shutters; behind them the mouth of a shaft, gallery under gallery, for an iris | the one blank wall between the buildings |
| shaft | the water at the bottom of the well, and in it whoever leans over the rim | the bottom, with the daylight that gets there; by night drawn in blue |
| field | the inside of a daisy, the day's eye, that has shut; the right word opens it | in it, among the petals; by night with the fireflies |
| orbit | an engraved eye in the sky, over the mountain; every other time it opens, Orion is in it | the white of that eye |
| vesper | the sun or the moon behind oiled paper, let through where it is pricked, and the same light again in the water | the painting turned round: canvas, stretcher, labels and wax |
| buffer | a ring of memory, written to as one writes; the static closes over it | the static sorted, zeros in the middle, ones at both ends |
| afterimage | seen from inside: the lids, the vessels, and the window one looked at | the same with the lids wide open |
| shade | a head under the sheet, turned towards whoever has come; what one writes on is a seam across its mouth, and every letter undoes a stitch | the sheet when it has been pulled away: there was nobody |

What the site marks by its colour alone (the place and the option chosen at the desk, shuffle and random in the music, the
number of the open plate in the book) needs a mark of the world's own wherever its accent reads as its ink: a bead on a line in
orbit, a stroke of pollen in field, a run of dashes in afterimage, three points of gold in vesper.

### the sound

The fog keeps the site's own sound. Every other world has one of its own, made for the place it is: what is heard there is what is
there, near or far, in the room it stands in. Nothing answers a button with a chime and nothing is a tune laid on top. In each of
them an old piece is hidden, too slow, too far away or too worn to be known at once; only in the shade it comes out and may be known.

| world | what sounds | the piece in it |
|---|---|---|
| hum | the mains: the iron on the pole, a tube light, machines asleep, all the lines at once; what is left when the current goes is the wind in the wires | the Largo of Dvořák's ninth, from the loudspeakers of a town, at five in the afternoon |
| city | the building is an organ and nobody plays it: ducts as wide as streets, a wheel that turns a hundred times a minute, steel heard twice, through itself and through the air | the ground of Bach's passacaglia (BWV 582), two octaves down, a note every half minute; among the keys of the machine room its variations, from pipes that are somewhere else |
| shaft | a drop, and the well says how large it is; every time in it is a length of the picture divided by 343 | De profundis, one voice, and the well after it |
| field | wind in fronts, blades that answer it, insects at the pace they are known to have, a harp nobody plays | Satie's first Gymnopédie, from a house beyond the meadow |
| orbit | a brass regulator, a long wire at night, planets that are rubbed like glass and gut | the songs Kepler wrote down for the planets in 1619 |
| vesper | an office sung on the other shore, with viols, under four hundred metres of water and wind | Ave maris stella, with Dufay's two parts, and Dowland's falling fourth |
| buffer | a machine that was left on: everything stands on a grid of sixty frames a second | Machaut's Ma fin est mon commencement, which is read forwards and backwards |
| afterimage | a machine that pulls film, two doors away; close by, what is over: one instant that stays | the Adagio of Schubert's string quintet (D. 956), a bar of it in some minutes |
| shade | one line that is on or off, in which a loud note is a crowd of pulses and a soft one a few | Satie's first Gnossienne, which goes on from room to room; by night with its own shadow under it, upside down |

`themes/<id>/sound.js` defines one function, `const SOUND = (K) => ({ ... })`, and `theme.js` names it: `sound: SOUND`. It gets the
workshop `K` (`core/sound.js`, where every function says what it does) and gives back what the world is made of. **It uses nothing from
outside itself**: its text is also read by a thread of its own, where the baking is done.

| field | what |
|---|---|
| `bakes` | what is worked out once, in the background, and then only played: struck, held and sung tones (`K.struck`), grains thrown by chance (`K.scatter`), noise drawn by hand (`K.draw`), a graph (`K.bake`), a file (`K.file`); `K.some(4, (i) => ...)`, `K.at([...], (f) => ...)` for several. What is out of doors or behind a wall needs no high notes: `rate: 12000` weighs a quarter |
| `rooms` | where a sound can be sent: `{ hall: { size, t, tone } }`, metres and seconds. A room that is empty is unplugged |
| `always(w)` | what goes on whatever the screen is. What it returns is `s.always` on every screen |
| `scenes` | `home book archive wall forum music descent gate`, each `(s, o) => me`; one that is missing is the home's. In the descent `o.chamber` is 0 to 9 and `me.go(o, secs)` goes to the next |
| `events` | `door coalesce dissolve impact turn swell passage shift` as the site calls them, and `arrive` when the world is put on: each `(e, me, k)` |
| `level`, `top`, `cut` | how loud all of it is; what no peak goes over (-16 dBFS); `[from, to]` seconds of nothing between two screens, for a world that cuts and does not fade |

`w`, `s` and `e` are benches: whatever is on them is made there and cleared away with it. `loop` and `noise` go on; `shot(name, { at,
gain, pan, f, rate, dur, low, send, to })` is heard once; `every(secs, fn)` plans with chance, a third of a second ahead; `sway` and
`lean` move something very slowly; `night(fn)`, `watch(fn)`, `pointer(fn)`, `reach(fn)` and `typed(fn)` tell of the eye, the state,
the hand, the doors and the letters. A score is written as text (`K.line`, `K.score`, with the tuning of its time: `K.tune`), and
`s.read` can lose its place in it, misread, and go on through every screen. `const at = K.keep({ i: 0 })`, next to the bakes, is what
the world finds as it left it when it is put on again (its place in the piece). Numbers only: a bench or a sound in it would keep a
whole house from being cleared away.

While a world with a sound is on, `A.Sound.scene`, `event`, `duck` and `level` are answered by it, and the site's engine is unplugged;
it comes back with the fog. What the visitor decides stays the site's in every world: the ear, the rule that nothing sounds before
somebody has touched the page, silence while the page is hidden. The music that is played in the site is no part of this: a world
falls silent under it as the fog does.

What holds for all of them:

- as quiet as the site: -33 to -27 dBFS over a minute, all screens of a world within 4 dB, no steady tone between 2 and 6 kHz, and
  something left of it on small speakers and in mono;
- nothing comes round so that one hears it come round: a loop is long, or there are two of different lengths; the rest is chance;
  and a piece goes on from where it was, since a visitor who walks about hears only the first half minute of every screen;
- at most 4 % of a core for the thread that plays, about forty nodes at rest, 24 MB of bakes, 45 KB of script as it is served;
  nothing on the page's own thread that takes longer than 4 ms, and nothing on every frame.

`APHV.sound.render('hum', 60, { scene: 'book', night: 1, timeline: [{ at: 20, event: 'door' }] })` plays one into a buffer, faster
than time and the same each time.

## what does not change

- where things are: the φ and its box, the doors and their ellipse, the columns, the order and the function of every part;
- the gestures of the home: nothing is bound to pressing the φ, and a full turn round a door still means what it means;
- the φ leaves nowhere: it goes to its corner, closes, and comes back;
- one page that never reloads; one frame loop (`frame` is called from the shell's); every canvas is given back in `destroy`;
- the site always moves, whatever the system's motion setting (the owner's rule): a world asks `V.calm`, never the browser;
- the keyboard, the names the doors have for a screen reader.

## before a world is done

Home, a door reached for at every side of the ring, all six screens, a post, a thread, the index, the eight chambers at rest and half
way, the ring of φs, at home and over a section; each with the eye open and closed, at 1440×900 and at 390×844. Every screen that
scrolls, while it scrolls. No errors in the console. Every text can be read where it stands, over whatever is behind it (4.5 : 1; 3 : 1
where it is large). The change into the world and out of it leaves nothing behind.

Nothing strobes. A large part of the screen goes from light to dark and back at most three times in any one second, also in
the change of worlds (WCAG 2.3.1, for people with photosensitive epilepsy). What has to flicker flickers in its drawing and
keeps the light of the whole level.
