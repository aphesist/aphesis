# garden (prototype)

A prototype of the redesigned me.aphes.ist: a meadow seen from low in the grass, painted rather than modelled, with
four dandelions that are the page's four parts.

me.aphes.ist is an exception to the design system: green, light and paint instead of the neutral scale and stipple. The
two faces, the φ and the lowercase stay, and the icons keep the system's way of drawing (brush strokes and square
stipple).

## The parts

| dandelion | gloss | holds |
| --- | --- | --- |
| about | nomen | name, line, lede, bio, photos (empty slots for now), education, awards, tools, languages |
| notes | folia | short messages (sample text for now; they would be written from the desk) |
| work | opera | the works, with their links |
| work with me | scribe | what i'm looking for, email, github |

The words come from `me/content/me.json` on the `me` branch.

## States and the moves between them

The garden is still unless it is going somewhere, like natochi.cv: it draws only while a move runs, and holds the last
frame otherwise.

- **Home (still).** A low camera in the grass, looking a little up across the meadow to a misty line of trees on the
  crest, the sun veiled in the upper left. The four heads stand against the trees with their labels above them.
- **Opening (3.75 s).** One move with no cut. The camera drops into the grass, banks into the turn and pushes through,
  blades sweeping past the lens, while the focus is pulled from the field onto the head. As it arrives a gust runs through
  the grass and takes about a third of the seeds, from the windward side. The camera rises a little and turns with
  them, and everything slows into a held frame. The light swells as the seeds cross it.
- **Room (still).** The held frame: the head on one third, its seeds hanging in the air, the grass still bent, a few
  close blades out of focus at the edge. The words are written low in the grass on the other side, paragraph by
  paragraph.
- **Closing (2.7 s).** The wind lets go, the seeds drift back onto the head, and the camera pulls back and rises out of
  the grass to the home frame.

Back is the button, Escape, a click on the field, or the browser's back; the part also lives in the address
(`#nomen`, `#notes`, `#opera`, `#scribe`). `?motion=reduce` cuts instead of moving; `?fps=` changes the held frame rate
(12 by default).

Phones get their own arrangement of the same meadow (the four one behind another, the words at the foot of the
screen), because a tall screen cannot hold them side by side.

## How it is made

- **A painting with depth (2.5D).** Every tuft, far stroke, tree and dandelion stands at a real place, and a camera
  projects them, so moving it gives true parallax. Nothing is a 3D model: everything is drawn as brush strokes on a 2D
  canvas, back to front, in depth slices.
- **Focus.** Each slice is blurred by its distance from the focus (painted small and laid back up).
- **Two layers, one print.** The grass, land, trees, stems and the bodies of the heads are painted into one canvas; the
  fine things (the down at the edge of a head, the seeds in the air, the light edge of a stem) into a second. One
  WebGL pass turns the first into brush patches (a smooth Kuwahara filter), lays the second over it with its edges
  dragged like dry paint, then adds glow, light through the mist from the sun, a soft film curve, canvas tooth, grain, a
  vignette and graduated filters at the top and foot. So the heads are painted like the grass, not drawn on top of it.
- **Light buffer.** The glow, the rays and the reading of the picture all come from a small buffer made on the GPU. It is
  read back only when the picture is still.
- **White words, difference where needed.** The words are white with a soft shadow. Where the picture behind a line is
  too light to read them, that line (only that one) prints with `mix-blend-mode: difference`. The rooms are neither
  fixed nor transformed, so each paragraph can blend with the painting itself.
- **The reading mark.** A small animated dandelion (brush stem, stipple head, seeds lifting off and growing back) waits
  at the end of the paragraph being read, as in a visual novel: on hover on a computer, on tap on a phone.
- **The songs.** A small player at the foot (*carmina*). The prototype plays five quiet sample tones; the real page plays
  four or five tracks picked in the desk from the phonotheca.
- **The hidden desk.** Hold the φ (it grows heavier as you hold it) or draw a circle around a dandelion. The prototype shows
  the gate's two lines and a sketch of the desk; nothing is sent anywhere.
- **Speed.** It draws only while moving, paints at about 0.6 of the screen's pixels (the brush pass hides it), keeps the
  glow on the GPU, and if a move runs slowly on a machine it paints smaller next time and remembers it.

## Build

```bash
python3 prototypes/garden/build.py        # writes prototypes/garden/garden.html, self-contained
```

It reads the words from `me` and the faces from `design-system` with `git show`; nothing of those branches is copied
here.

`mail/clavis.html` is a draft of the gate's email in the garden's colours, with a dandelion painted by the garden
(`mail/dandelion.png`).

## Next: what needs the other branches

These are changes on production branches, to be made only once they are agreed:

- **`backend` (content service).**
  - Add `https://me.aphes.ist` to `ALLOWED_ORIGINS`, so the gate and the desk work there. The session cookie is already
    shared, since it is the same site.
  - A `notes` kind for *folia*: date, text, published; a migration plus a `Kind3` variant, as `awards` was added.
  - `me.songs`: the chosen track ids from the phonotheca, as a text.
  - Photo uploads for *imagines*: a larger limit than the density maps, under their own prefix.
  - The email: when the key is asked for from me.aphes.ist, send `mail/clavis.html`'s look (same words, same
    silence); the image goes to the content bucket as `mail/me-dandelion.png`.
- **`section/gate`.** Build the gate and desk for a second host, opened by the garden's hidden gestures instead of the
  aphes.ist entrances. `ed-me.js` gains *folia* (notes), *carmina* (pick four or five from `music.aphes.ist/index.json`)
  and *imagines* (photos).
- **`section/music`.** Add `https://me.aphes.ist` to the bucket's CORS, so the page can read the index and stream the
  tracks.
- **`me`.** Replace the page with the garden. Its CSP gains `media-src` for music.aphes.ist and the music host in
  `connect-src`. The page reads texts, works, awards, notes and songs from the content service, as it reads texts today.
