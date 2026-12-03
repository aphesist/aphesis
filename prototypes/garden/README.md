# garden (prototype)

A first prototype of the redesigned me.aphes.ist: a field you see from low down, painted rather than modelled, with
four dandelions that are the page's four parts. Click one: the camera drifts down to it in one continuous move, the
focus is pulled onto it, the wind takes its seeds, and what it holds settles into the space beside it. Back (the
button, Escape, a click on the field, or the browser's back) reverses all of it, and the seeds gather on the stem
again.

me.aphes.ist is an exception to the design system: green, light and paint instead of the neutral scale and stipple. The
two faces, the φ and the lowercase stay.

## The parts

| dandelion | gloss | holds |
| --- | --- | --- |
| about | nomen | name, line, lede, bio, photos (empty slots for now), education, awards, tools, languages |
| notes | folia | short messages (sample text for now; they would be written from the desk) |
| work | opera | the works, with their links |
| work with me | scribe | what i'm looking for, email, github |

The words come from `me/content/me.json` on the `me` branch.

## How it is made

- **A painting with depth (2.5D).** Every tuft of grass, dab of far field and dandelion stands at a real place in the
  field, and a camera projects them, so moving the camera gives true parallax and focus. Nothing is a 3D model: each
  thing is drawn as brush strokes on a 2D canvas, back to front, in depth slices.
- **Focus.** Each slice is blurred by its distance from the focus (painted small and laid back up), so the camera can
  pull focus from the field to a head a few centimetres away.
- **The paint pass (WebGL).** The canvas goes through one shader: a smooth Kuwahara filter that turns strokes into
  brush patches, glow from what is bright, a soft film curve with lifted, washed shadows, canvas tooth, grain and a
  vignette.
- **The fine layer.** Seed heads and seeds in the air are drawn sharp, on a second canvas over the paint, so they stay
  delicate.
- **Held frames.** The garden is drawn 12 times a second (`?fps=` changes it), and the room's text appears on steps
  too.
- **Always moving.** Like aphes.ist, the garden animates even where the system asks for reduced motion; `?motion=reduce`
  stills it (the camera cuts, the seeds are simply gone). Without WebGL the painting is shown without the paint pass;
  without script the rooms are a plain page.

## Build

```bash
python3 prototypes/garden/build.py        # writes prototypes/garden/garden.html, self-contained
```

It reads the words from `me` and the faces from `design-system` with `git show`; nothing of those branches is copied
here.

## Not done yet

- Photos, and the notes as real data (a short-notes kind in the content service and a place in the desk).
- The live text refresh from the content service that the current page has.
- Performance work for phones (quality steps, as natochi.cv does), and a pass on the colours and the far field.
