# natochi.cv: how it is made

A study of https://natochi.cv/ (seen 2026-12-02): the personal site the owner saw on X in November. Read from its
public files (`index.html`, `tree/css/style.css`, `js/views.js`, `tree/src/main.js`, about 110 KB minified) and
rendered with headless Chromium. This is for learning the ideas; none of its code is to be copied.

## What it is

- **Who:** natochi, a dropout in Santiago de Chile; the site is "the silhouette tree, version 20" of their own
  `natochi-city` project. A post about it went viral on X; the site greets you with "hi, visitor #N" linking to that
  post (a Cloudflare Worker counts views; it skips iframes and automation).
- **One canvas, nothing else.** The whole page is `<canvas id="sheet">` with an aria-label listing the branches. No
  DOM text, no framework. The text is drawn on the canvas in Libre Franklin (subset to Latin, weights 500 to 700).
- **The look:** light grey ink (`#b8bbc3`) on charcoal paper (`#2a282c`), inside a thin black frame. A tree
  silhouette that reads as ink pressed onto paper, grass and wildflowers along the bottom, scattered silver specks.

## The structure: the tree is the menu

- The root has four labelled twigs, each a branch: **me**, **writing**, **updates**, **work with me**.
- Clicking one grows that limb, the camera eases toward it, the rest of the tree slides away, and the label gets a
  full stop ("me.") as the sign that it is open.
  - **me** opens into the bio, typed in paragraph by paragraph, with key words underlined by hand and links inline,
    and four photos pinned beside it with tape, printed as halftone.
  - **updates** grows a long limb with a clump of foliage at every dated post (jun 13 ... apr 20), like growth rings.
  - **writing** holds essays; **work with me** holds "book a call" and an email address.
- Escape or Backspace goes back; a small back button sits bottom-left. Roots appear under the trunk when you are in
  a branch.
- Content is plain data in the script: each entry is a run of text pieces (`{s, mark}`, `{s, href}`), and posts are
  blocks (`p`, `li`, `img`, `meta`). Each photo has a grey version and a colour version.
- Bottom-right: a small music player ("maybe you'll know me better if you listen to what i like!") with five
  tracks, 30-second previews, and links to Apple Music and Spotify.

## How the ink look is made

Two stages.

1. **The ink map (2D canvas).** The tree, foliage, text and photos are drawn into an offscreen canvas, one kind per
   colour channel: red for solid strokes (branches, twigs, text), green for foliage density, blue for photo tone.
   The tree is generated from a seed: trunk and branch curves with wobble, twigs at set angles, grass blades as
   short random walks, ground grit with a log distribution. Layout values (trunk height, twig lengths and angles,
   curl) sit in one table.
2. **The paper shader (WebGL, one full-screen pass).** It reads that map and prints it:
   - **Rough edges:** the map is sampled slightly displaced by two scales of noise, so every edge is ragged.
   - **Bleed:** each sample is averaged with its four neighbours, then thresholded with a noisy threshold, so the
     ink spreads and pools like it soaked in.
   - **Foliage:** density plus a field of randomly turned small ellipses (leaves) minus large noise holes, cut sharply.
     This is why the canopy looks like blobs and lace.
   - **Photos:** turned into a halftone dot screen at 22.5°, each dot slightly irregular, like a screen print.
   - **Wear:** large thin patches where less ink took, single-pixel pores, round pinholes.
   - **Paper:** flat colour with fine grain, soft mottling and specks, plus a few silver flecks.
   - **Parallax:** the paper and its grain shift a few pixels with the mouse (or the phone's tilt) while the ink stays
     still, so the ink reads as a cut-out lying on the sheet. Every grain is locked to device pixels so it never
     shimmers.
   - **Frame:** a black frame with a lighter bevel and a shadow on the paper; other modes are a torn sheet and a
     print sheet with crop marks.
   - About thirty parameters (bleed, thresh, lace, holes, leaf, grain, mottle ...) can be changed from the URL for
     tuning, as can the frame, photo style (stamp, cameo, leaf, pasted, plain), seed, speed and quality.

There is **no water ripple** in this version.

## The craft details

- **It only draws when something changes:** the animation loop renders when a branch is growing, text is typing,
  the camera is moving or the pointer changed what is hovered; otherwise it idles.
- **Self-tuning quality:** it measures frame times; if frames run slow it steps the resolution down (1, .8, .65,
  .5) and remembers the setting in localStorage, and steps back if that did not help.
- **Motion with easing everywhere:** opening eases out (cubic), closing eases in and out; the camera follows with
  frame-rate independent smoothing; text types at a speed set by its length.
- **Reduced motion:** with `prefers-reduced-motion`, growth, typing and parallax are instant or off.
- **Touch:** long text can be dragged with a finger; tilt drives the parallax on phones.
- **Voice:** everything lowercase, warm and casual ("hope u blushed", "kisses kisses bye bye"), with hand underlines
  on the words that matter.

## What aphesis could take from it

- **One idea, all the way through.** The tree is the menu, the archive, and the picture at once. Nothing is a
  decoration on top of a normal site.
- **Draw a map, then print it.** Draw shapes into channels of an offscreen buffer, then one shader turns them into a
  material. aphesis already does this: its stipple is a density field passing a threshold. A garden could be drawn
  as a density map and printed through the same stipple rules, which keeps it inside the design system.
- **Imperfection as rules:** noisy displacement, neighbour bleed, a noisy threshold, wear and pores. Each is a few
  lines, and together they make it look printed by hand.
- **Ink still, paper moving.** A small parallax between layers gives depth with no 3D.
- **Content as small typed runs,** so a renderer can draw it on canvas with marks and links, and still keep an
  accessible label.
- **Only render on change, and adapt quality to the device.**
- **Personal touches:** the visitor number, the music player, taped photos, dated updates as growth along a limb.
