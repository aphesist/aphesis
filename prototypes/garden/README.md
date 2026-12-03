# garden (prototype)

A prototype of the redesigned me.aphes.ist: a meadow seen from low in the grass, painted rather than modelled, with
four dandelions that are the page's four parts.

me.aphes.ist is an exception to the design system: green, light and paint instead of the neutral scale and stipple. The
two faces, the φ and the lowercase stay, and the icons keep the system's way of drawing (brush strokes and square
stipple).

## The parts

| dandelion | gloss | holds |
| --- | --- | --- |
| about | nomen | name, line, lede, bio, photos, education, awards, tools, languages |
| notes | folia | short messages, one small dandelion each (sample text for now; they would be written from the desk) |
| work | opera | the works, with their links |
| work with me | scribe | what i'm looking for, email, github |

The words come from `me/content/me.json` on the `me` branch. The glosses stay in the address and in the code; the page
shows only the plain names.

## States and the moves between them

Like natochi.cv, the garden paints a new picture only while a move runs. Between moves it holds the last picture and
lets it breathe (see *Idle*).

- **Home.** A low camera in the grass, tilted a little, looking up past large blades close to the lens into an empty,
  misty meadow: a pale crest and a veiled sun, and nothing else on the horizon. The four dandelions are dandelion
  height, so they stand among the grass the way they would in a real field: partly hidden but still easy to make out.
  Their names float above them in white.
- **Hover.** Pointing at a dandelion or its name parts the grass. The blades between the camera and the head lean
  aside and settle lower, the head lets go of a few seeds, and the small animated dandelion appears beside the name.
  When the pointer leaves, the grass closes again. It runs on held frames like everything else; each one is painted
  again on the GPU in a few milliseconds (see *Grass that makes way*).
- **Opening (3.75 s).** One move with no cut. The camera drops into the grass, banks into the turn and pushes through,
  blades sweeping past the lens, while the focus is pulled from the field onto the head. As it arrives a gust runs through
  the grass and takes about a third of the seeds, from the windward side. The camera rises a little and turns with
  them, and everything slows into a held frame. The light swells as the seeds cross it.
- **Room.** The held frame looks down a little onto the head, so the meadow sits behind it rather than the white sky:
  the head on one third, its seeds hanging in the air, the grass still bent. The words come out of the air on the
  other side, in the middle of the frame's height. Each paragraph rises a little and comes into focus, one after
  another, while its words appear one by one. When the room closes they go on the wind toward their side, the first
  read the first gone. A room taller than the screen scrolls; at its top and bottom the words fade and go out of focus
  word by word instead of being cut. The type grows with the screen (body text from 15 to 21 px, titles about three and
  a half times that). Each title has a short brush stroke under it. The about room has section names. Its photos
  are four taped prints in a loose row, overlapping a little, developed in the garden's colours and held slightly out
  of focus. Pointing at one (or tapping it on a phone) straightens it and brings it forward and into focus. Each work has its name in the script face, its state, its line, and links to visit it and to its
  source.
- **The notes.** The closest and slowest shot of all. Every note is a seed of the notes dandelion. As the camera
  arrives, the wind takes them one by one, the oldest first, and they spread across the frame. Each seed rings a glass
  note as it goes. In the held frame:
  - the head is large on the left, and the camera, a little above it, looks down;
  - the seeds hang across the rest of the frame over the dark of the meadow, where white shows, each with its date
    beside it;
  - the newest is nearest the head, the older ones further downwind and deeper.

  A new note is a new seed, so there are always as many as there are notes. Clicking a seed (or its date) is a short
  move of its own: the camera drifts to that seed until it fills the frame, sharp against the blurred meadow, and the
  note is written beside it. The other seeds sink back into the mist. *Newer* and *older* (or the arrow keys) drift
  from one seed to the next, and back returns to all of them. A note has its own address (`#notes/2026-12-03`).
- **Closing (2.7 s).** The wind lets go, the seeds drift back onto the head, and the camera pulls back and rises out of
  the grass to the home frame.
- **The desk.** A state of its own, reached the same way. Hold the φ (it grows heavier as you hold it) or draw a circle
  around a dandelion. The camera turns aside and sinks to the ground, and the blades around it bow outward, so you lie
  in the grass looking up at the sky through them. When it comes to rest the gate's two lines are written on the sky,
  then a sketch of the desk. Nothing is sent anywhere. The way back is the same as from a room. The desk is not in the
  address.

Back is the button, Escape or a click on the field (from a note it goes back to the notes), or the browser's back
(straight to the field). A part also lives in the address (`#nomen`, `#notes`, `#opera`, `#scribe`). `?motion=reduce` cuts instead of moving, `?fps=` changes the held frame rate
(12 by default) and `?still` turns off the idle.

Phones get their own arrangement of the same meadow (the four one behind another, the words at the foot of the
screen), because a tall screen cannot hold them side by side.

## Sound

The sound uses the same design as aphes.ist's own (`Aphesis.Sound` on `design-system`), with a different voice.

- **Engine.** One fixed graph is built once and never rebuilt, and every change is a glide on it. Each state has its
  own voice, and two chord sets crossfade between them. It starts on its own where the browser allows. Otherwise it
  starts at the first tap, click or key. Other parts of the engine:
  - mute is remembered (`aphesis.sound`);
  - it sleeps when the tab is hidden;
  - the pointer pans it a little;
  - it ducks under the songs;
  - an ear button sits at the bottom left.
- **Voice.** Aphes.ist hums low and buzzes. The garden is air instead. Nothing sounds below about 110 Hz. Its layers:
  - **Wind** made of three bands of noise (a soft body, high air and a thin whistle where it crosses the grass), with
    slow gusts.
  - **A faint high chord** of slightly detuned sines that drifts in a long room.
  - **A voice far off** humming single notes through vowel formants. Together with the chord and the glass, it is a
    nod to the airy, washed-out sound of *All About Lily Chou-Chou*.
  - **Glass bells** now and then.
- **Moments.** Hovering rings one bell and makes a swish of grass. Opening brings the parting, the gust that takes the
  seeds, a run of glass and the voice. In the notes every seed rings its own glass note as the wind takes it. The desk is darker and closer, with keys that tick and a chime for each line
  accepted.

## How it is made

- **A painting with depth (2.5D).** Every tuft, far stroke and dandelion stands at a real place, and a camera
  projects them, so moving it gives true parallax. Nothing is a 3D model: everything is drawn as brush strokes, back
  to front, in depth slices.
- **Painted on the GPU.** Where WebGL2 is there, nothing is painted on the CPU. The CPU works out where things are and
  lists them. The GPU draws every blade, stem, head and seed into two textures, slice by slice, in a few milliseconds a
  frame, so every move keeps its beat. Without WebGL2 a canvas paints the same frame (`?gl1` forces it).
- **Focus.** Each slice is blurred by its distance from the focus: painted small, then laid back up with a cubic
  B-spline, so what is off focus comes back round and soft rather than in flat ramps.
- **The near ground.** Bands of land at equal depth only stack right when the camera looks straight down the field.
  Nearer than 9 m the ground is worked out for each pixel instead: its ray is traced over a small map of the land's
  height, bumps and all, which matter to a camera a hand above them. The map is made once for each arrangement.
- **Two layers, one print.** The grass, land, stems and the bodies of the heads are painted into one texture. The fine
  things go into a second: the down at the edge of a near head, the seeds in the air, the light edge of a stem. One
  last pass does the rest:
  - it turns the first into brush patches (a smooth Kuwahara filter);
  - it lays the second over it, with its edges dragged like dry paint;
  - it adds glow, light through the mist from the sun, a soft film curve, canvas tooth, grain, a vignette and graduated
    filters.

  Far heads are painted into the grass layer, so the blades in front of them cover them as they would.
- **Grass that makes way.** Each tuft knows how far it stands from the line between the camera and each dandelion. When
  a dandelion is pointed at or opened, the tufts in that corridor and in a ring around the head lean away from it and
  sink, and the near ones lean most.
- **Idle.** While a frame is held, only the print pass runs again, at the same low frame rate. The painted picture is
  not redrawn, and nothing in it is bent or rippled (in the notes the frame is painted again on the GPU, so the
  seeds bob). That pass:
  - drifts the mist;
  - floats a few motes;
  - lets the light breathe;
  - lifts seeds off the hovered head.

  If a machine takes too long over it, the idle turns itself off.
- **Light buffer.** The glow, the rays and the reading of the picture all come from a small buffer made on the GPU. It is
  read back without waiting for the GPU (into a buffer, picked up a frame or more later), so reading never stalls a
  move.
- **Words that can be read.** No shadow, no glow, no darkened patch behind the words. Two things keep them legible
  instead:
  - **Ink that answers the picture.** The page reads the light under every word, line by line. The ink is white over
    the meadow and turns the deep green of the grass over the mist, crossfading slowly, a line at a time. It never cuts.
  - **The veil.** Under the words and labels the painting goes out of focus, softly and unevenly, like breath on a lens.
    It is a defocus only: nothing is darkened. It eases in and out with the words. (Without WebGL there is no veil;
    the ink still answers the picture.)
- **The photos.** A photo in its own colours does not belong in the meadow, so each one is developed the way the
  meadow is painted (`imagines/develop.py`):
  - it is cut to a 4:5 print;
  - its light is spread a little, as through mist on a lens;
  - its tones are laid onto the garden's own: the deep of the grass in the shadows, the meadow's sage in the middle and
    the mist on top;
  - a little of its own hues is kept, so skin is not the green of the grass;
  - the bright parts glow, a breath of mist lies over all of it, and the corners fall into the deep;
  - grain is added, and none of the photo's metadata is kept.

  Only the developed prints are kept here (400 by 500, about 25 KB each). The originals are not. The build puts them in
  the page.
- **The reading mark.** A small animated dandelion (brush stem, stipple head, seeds lifting off and growing back) waits
  at the end of the paragraph being read, as in a visual novel: on hover on a computer, on tap on a phone. Beside the
  about room's photos it waits outside the last print. The same mark appears beside a dandelion's name on hover.
- **The songs.** A small player at the foot (*carmina*). The prototype plays five quiet sample tones; the real page plays
  four or five tracks picked in the desk from the phonotheca.
- **Speed.** Several things keep it fast:
  - it paints only while moving;
  - it paints at about 0.6 of the screen's pixels (the brush pass hides it);
  - the painting, the glow and the light all stay on the GPU;
  - if a move runs slowly on a machine, it paints smaller next time and remembers it.

## Build

```bash
python3 prototypes/garden/build.py        # writes prototypes/garden/garden.html, self-contained
```

It reads the words from `me` and the faces from `design-system` with `git show`; nothing of those branches is copied
here. The photos come from `imagines/` (the prints and their words in `imagines.json`). To add or change one, develop
it first (this needs Pillow and numpy):

```bash
python3 prototypes/garden/imagines/develop.py photo.jpg prototypes/garden/imagines/5.jpg --crop 0.1,0.2,0.8
```

`mail/clavis.html` is a draft of the gate's email in the garden's colours, with a dandelion painted by the garden
(`mail/dandelion.png`).

## Next: what needs the other branches

These are changes on production branches, to be made only once they are agreed:

- **`backend` (content service).**
  - Add `https://me.aphes.ist` to `ALLOWED_ORIGINS`, so the gate and the desk work there. The session cookie is already
    shared, since it is the same site.
  - A `notes` kind for *folia*: date, text, published; a migration plus a `Kind3` variant, as `awards` was added. Each
    published note becomes one small dandelion in the notes, so the page needs nothing else to grow with them.
  - `me.songs`: the chosen track ids from the phonotheca, as a text.
  - Photo uploads for *imagines*: a larger limit than the density maps, under their own prefix. The desk develops a
    photo before it is sent, the way `imagines/develop.py` does (in the browser, on a canvas), so what is stored is
    the print and the page only shows it.
  - The email: when the key is asked for from me.aphes.ist, send `mail/clavis.html`'s look (same words, same
    silence); the image goes to the content bucket as `mail/me-dandelion.png`.
- **`section/gate`.** Build the gate and desk for a second host, opened by the garden's hidden gestures instead of the
  aphes.ist entrances. `ed-me.js` gains *folia* (notes), *carmina* (pick four or five from `music.aphes.ist/index.json`)
  and *imagines* (photos).
- **`section/music`.** Add `https://me.aphes.ist` to the bucket's CORS, so the page can read the index and stream the
  tracks.
- **`me`.** Replace the page with the garden. Its CSP gains `media-src` for music.aphes.ist and the music host in
  `connect-src`. The page reads texts, works, awards, notes and songs from the content service, as it reads texts today.
