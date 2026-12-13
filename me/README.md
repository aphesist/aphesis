# me.aphes.ist

The garden: a meadow seen from low in the grass, painted rather than modelled, with four dandelions that are the page's
four parts. It is one self-contained page (`garden/garden.html`), with a hidden desk (`garden/desk.js`) from which the
owner writes the notes, picks the songs, adds the photos and edits the words.

me.aphes.ist is an exception to the design system: green, light and paint instead of the neutral scale and stipple. The
two faces, the φ and the lowercase stay, and the icons keep the system's way of drawing (brush strokes and square
stipple). Proper nouns keep their capitals.

## What is here

| path | what |
| --- | --- |
| `content/me.json` | every word on the page, as data: the name, the lines and paragraphs, the works, the awards, education, tools, languages, what i am looking for and the contact |
| `garden/garden.html` | the page: the painting (WebGL2, with a canvas fallback), the rooms, the notes, the songs, the sound, the pointer, and the plain page for no script |
| `garden/desk.js` | the gate and the desk, put into the page at build |
| `garden/worker.js` | the Pages worker, written to `dist/_worker.js`: the link preview the desk set, written into `/` as it is served |
| `garden/seed.svg` | the favicon: a dandelion seed drawn with the garden's pen, deep green, and white where the browser is dark |
| `garden/imagines/` | the prints the page is built with, shown while the content service has no photos (`imagines.json` lists them with their words; a page names them `print-1`…); `develop.py` is the desk's grade outside the browser, for these |
| `garden/mail/` | `clavis.html`, the draft the gate's email was made from, and the dandelion it shows (the content service sends it, see `backend/README.md`) |
| `public/` | `_headers` (security headers and the CSP), `robots.txt` and `apple-touch-icon.png`, copied as they are |
| `tools/make_icons.py` | makes `public/apple-touch-icon.png` from the favicon: the seed in the garden's white on its deep green, 180 × 180. A phone's browser fills its tiles and the home screen with it; without it, it drew the favicon as if it were light, a deep green seed on a dark tile |
| `build.py` | builds the page and writes `dist/` |

## The parts

| dandelion | gloss | holds |
| --- | --- | --- |
| about | nomen | the name, then its sections (as built: the line, lede, bio, photos, education, awards, tools and languages) |
| notes | folia | short notes, one seed of the notes dandelion each |
| work | opera | its sections (as built: the works, with their links) |
| work with me | scribe | its sections (as built: what i'm looking for, email, github) |

Each of the three pages is an ordered list of sections, written from the desk:

- **words**: paragraphs (a blank line between them), plain, large (the lede's size) or small (the line under the name);
- **a list**: a name (a link when it has an address), a note beside it, a line, and a source; with plain names, or the
  large names of the works with *visit* and *source* under them;
- **rows**: a label and its words, as the tools are;
- **photos**: prints, taped in loose rows; a page can have as many photo sections as it wants.

A page with no sections in the content service is the page as built, from `content/me.json` and the words the service
had before there were sections. Words anywhere (a section, a list's line, a row, a note) take links:
`[the words](the address)`, the address an `https://` one, a bare domain (`github.com/aphesist`) or an email; an
`https://` address left bare is a link to itself.

The glosses stay in the address (`#nomen`, `#notes`, `#opera`, `#scribe`, a note at `#notes/2026-12-03`) and in the
code; the page shows only the plain names.

## States and the moves between them

The garden paints a new picture only while a move runs. Between moves it holds the last picture and lets it breathe.

- **The opening (7 s).** The page opens on mist, painted before anything else, so nothing appears before it. Under it
  the camera is down among the stems, the nearest blades tall across the frame and the only thing in focus. The mist
  thins unevenly, last along the horizon, and the painting comes into focus; the camera slides through the stems and
  turns, then rises past the tips and draws back a little to where it rests, the focus pulled out to the meadow as
  the dandelions come into sight. Their names come one by one from the left, and last the φ, the ear and the songs.
  A key, a click, a touch or the wheel hurries it (a click then opens nothing). Opened again in the same session it
  starts higher and lasts 3.6 s; where less motion is asked for, the camera stays where it is and only the mist and
  the focus change. An address with a room in it skips the move: the mist lifts from the room. Without WebGL the
  painted mist itself fades.
- **Home.** A low camera in the grass, tilted a little, looking up past large blades into an empty, misty meadow. The
  four dandelions stand among the grass, partly hidden but easy to make out, their names above them in one ink.
- **Hover.** Pointing at a dandelion or its name parts the grass in front of it a little (a third of the way it goes
  when it opens), and the head lets go of a few seeds of light, each brightening as it rises and fading as it drifts
  off; when the pointer leaves, no new seed sets off but those in the air finish their flight. The name's underline
  draws in from its first letter and goes on to the last as it leaves. On a touch screen, as on aphes.ist, the first
  tap on a dandelion or its name is the hover (the grass parts, the seeds go, the mote waits beside the name) and a
  second tap on the same one opens it; a tap anywhere else lets it go. A key opens at once.
- **Opening (3.75 s).** One move with no cut: the camera drops into the grass, banks and pushes through, the focus is
  pulled onto the head, a gust takes about a third of its seeds, and everything slows into a held frame.
- **Room.** The head on one third, its seeds in the air, the words coming out of the air on the other side, a
  paragraph at a time, word by word; they go on the wind as the room closes. A tall room scrolls, and its words fade
  and go out of focus at its edges instead of being cut. The about room has its photos as taped prints in loose rows,
  each brought forward and into focus when pointed at (or tapped).
- **The notes.** Every note is a seed of the notes dandelion. The wind takes them one by one as the camera arrives,
  the oldest first, and they hang across the frame with their dates, the newest nearest the head. Clicking one drifts
  the camera to it and writes the note beside it; *newer* and *older* (or the arrow keys) move along them.
- **Closing (2.7 s).** The seeds drift back onto the head, and the camera pulls back out of the grass.
- **The desk.** Hold the φ (it grows heavier as you hold it) or draw a circle around a dandelion. The camera sinks to
  the ground and you lie in the grass looking up; the gate's two lines are written on the sky. The desk is not in the
  address.

Back is the button, Escape or a click on the field, or the browser's back. `?motion=reduce` cuts instead of moving,
`?fps=` changes the held frame rate (12 by default), `?still` turns off the idle and `?gl1` forces the canvas.
Phones get their own arrangement of the same meadow: the camera stays down in the grass as on a wide screen, turned
toward the sun so that its glow is in the frame, and the four stand one behind another into it, the nearer shorter
and lower, the further taller. Each stands in its own grass, half behind the blades in front of it, so that pointing
at one (or the first tap) visibly parts the grass and shows it, as on a wide screen; their patches of tall grass are
smaller than on a wide screen, so that one does not wall off the next, and every name is over its own head.

On a phone the browser's bars are kept as quiet as a page can make them. The first tap asks for the whole screen where
the browser lets a page have it (Android, an iPad), once: left, it is not asked for again. An iPhone lets no page have
it, in any browser (they are all Safari underneath). Safari 26 draws nothing fixed under its bars, fills them with
the colour of a fixed layer that touches the edge (black, for a canvas), and draws the page itself behind the status
bar only once the page is scrolled away from its top. So there the page runs on 62 px past the top of the screen and
140 px past its foot, and stands scrolled down by those 62 px. A finger never moves it: nothing on the page pans
(`touch-action: none`) but a room or the desk that has more to show than fits, kept marked ahead of any touch, since
Safari settles what a touch may do as it begins; that one takes the swipe while it can still move that way, and at its
end keeps it rather than handing it to the page (which would fold Safari's bar, show its scrollbar and shift the
painting). A field, a list or a clipped line would hand a swipe on too, so none of them pans either. Whatever else
moves the page (a focus, a turn of the phone) is undone, except while something is being typed: the desk stands in
the page, not fixed over it, so that Safari can lift the field over the keyboard. Out past the screen the painting goes
on as its own edge in a mirror, which under the glass of the bars reads as the meadow going on; what stood fixed at
the top of the screen (the names, the marks) stands in the page instead, so no fixed layer touches the edge. The page
also takes the colour of the painting's top edge, read off a frame now and then, and gives it to theme-color, for the
browsers that paint their bars with that. None of this applies anywhere but an iPhone or an iPad.

## The marks

- **The pointer** is one seed of a dandelion, drawn with the icons' pen, wherever there is a mouse or a pen. Its point
  is where the pointer is and its hairs trail behind; it leans as it is carried and swings back when it stops, and it
  takes the ink of the words. It has a pose for each of the system's cursors, and the system's never shows (the desk
  scrolls with no bar and its textareas grow with their words, with no handle):
  - *resting*: leaning, its hairs trailing;
  - *something to click* (and the field where a click does something): its hairs open and it lifts a little;
  - *something to type in*: it stands up, its foot down and its hairs folded, a caret centred on the pointer;
  - *switched off*: it fades back;
  - *waiting* (the desk on the service, a photo developing): its hairs open into a ring that turns over its point.
- **The reading mark** is a mote of light that floats beside what can be clicked, and only that (a dandelion's name, a
  note's date, a link, a button, *back to the field*), while it is pointed at or has the focus: a little after the
  last letter, about as high as the middle of the small letters, sized to the words. It breathes, and now and then a
  speck lifts off it on the wind. It rises in and sinks away; from one thing to the next it leaves the first and
  rises beside the next.
- **The right click** writes a few words on the meadow where the pointer is, by what is under it: cut, copy, paste
  and choose all in a field; copy the words chosen; open or copy a link (write to it, for an email); copy where you
  are; back to the field (or leave the desk); silence the sound or let it sound. They come out of the air one after
  another in the ink of what is behind them, the painting goes out of focus under them (the veil), whatever was
  written there steps back while they are there, and they go on the wind. The reading mark floats beside the one
  pointed at; the arrow keys move along them, Escape closes them, and what is copied is said in a word that rises and
  goes. Shift with the right click, or a touch, opens the browser's own.
- **The browser's other states** are the garden's too: words chosen are white on the deep of the grass (deep on a
  breath of it, over the mist), never the system's blue; nothing scrolls with a bar, but a short brush mark beside a
  tall room or the desk (the same stroke as the rule under a heading, stood on end, and in the ink of what is behind
  it) drifts down as you read, only while the words move or a hand is near it; then the faint line it runs on shows
  too, and it can be dragged, or clicked beside to page;
  nothing is dragged out as a ghost picture; the focus is a stippled ring; the browser's autofill keeps the line's ink;
  a word the desk cannot spell is stippled under; there are no tooltips, and what the ear does is written above it
  while it is pointed at. The link a pointer is over still shows in the browser's own corner: only the browser draws
  that.
- **What stops a save** in the desk is said under the line that needs changing (a handle where an address goes, a
  list item with no name, a row with no label): that line gets the keys and is brought into sight, and the words go
  as soon as it is changed. The desk's own line at its foot says it too, and is brought into sight when something the
  service refused is said there.
- **The ink.** No shadow and no darkened patch behind the words. The page reads the picture under them: the ink is
  white over the meadow and the deep green of the grass only over the mist; under the words the painting goes softly
  out of focus (the veil). The φ is the exception: white always, kept read by the veil alone. The picture is read off
  the GPU without waiting on it; a browser that hands back an empty copy twice is read at once instead, and failing
  that, off the picture as it shows. The page says it is dark already (`color-scheme: dark`, in the head and the
  style, a rule for dark mode, and Dark Reader's `darkreader-lock`), so that an extension that darkens pages leaves it
  as it is: one on an iPhone had taken it for a light page and turned the deep green into a pale grey, which over the
  mist could not be read (the notes, the desk).
- **The songs** are one line at the foot, on the right, words and two marks: the mark at its left plays and pauses,
  and *songs* (once one is chosen, its title, underlined as far as it has played, fading out at its end if it is too
  long for the line) with the seed beside it opens the list. The list pushes nothing: it rises out of the air above
  the line, one song after another, the nearest first, while the seed leans as into a breath of wind; it goes on the
  wind, the furthest first, as soon as a song is chosen, when a hand goes anywhere else, or at Escape. A new title
  comes up out of the air the same way. Paused, a song fades out and keeps its place, and goes on from there. Titles
  are lowercase, as everything on the site. The line is never still while nothing is paused: every few seconds a
  breath of wind goes through *songs*, or the title playing, letter by letter, and each letter lifts and leans from
  its foot, lightens, sways back and settles, as the grass does; a long title's wave passes as quickly as a short
  one's. Paused, the title holds still, and so does all of it for reduced motion. On a phone a song is two short
  lines: its title on the line, beside the marks, and who it is by above it, smaller and lighter, as the list has them;
  each is a narrow window that keeps clear of the way back, and one too long for it drifts slowly through it and back
  between two soft edges, resting at each end (a pause holds it where it is).

## Sound

Made the way aphes.ist's is (`Aphesis.Sound`), with the garden's own voice: wind in gusts, a faint high chord, a voice
far off and glass bells, nothing below about 110 Hz. One fixed graph, a voice for each state crossfaded, on where the
browser allows it or at the first gesture; mute is kept (`aphesis.sound`), it sleeps when the tab is hidden, and it
ducks under the songs. The ear at the bottom left silences it.

## Content

With a content service (`--content-api`, the deploy's is `https://content-api.aphes.ist`) the page bakes in what the
service has at build, and reads it again as it opens, so what the desk saves shows without a rebuild:

- `GET /v1/sections`: the pages' published sections, by page and position (a page with none is the page as built);
- `GET /v1/texts`: `me.name`, for the pages as built the `me.*` keys that replace the matching words (`me.meta`,
  `me.lede`, `me.bio`, ...), and the garden's own words, the `garden.*` keys: its link preview (`garden.preview.title`,
  `garden.preview.description`, baked in as the page's title and og: description, and written live by the worker
  below), and, baked in as `words`, the dandelions' names, which are their rooms' titles too but the first's (`garden.about`, `garden.notes`, `garden.work`,
  `garden.reach`), the notes room's line and its line with nothing written (`garden.notes.line`,
  `garden.notes.empty`), the ways back (`garden.back`, `garden.back.note`), a note's ways to the next
  (`garden.newer`, `garden.older`) and *songs* (`garden.songs`). One set back in the desk is the garden's own again
  as the page opens;
- `GET /v1/works` and `GET /v1/awards`: for the pages as built, a work's `line` and `status` (its tag), matched by id,
  and the published awards;
- `GET /v1/notes`: the published notes, newest first; each is a seed;
- `GET /v1/songs`: the published songs, in their order; each `src` plays from `https://music.aphes.ist/<src>`;
- `GET /v1/photos`: the published photos, which the photo sections name by id; while there are none, the page as
  built shows the prints in `garden/imagines`.

Anything that does not answer keeps what the page was built with. The service answers `https://me.aphes.ist` fully (the
desk) and `https://aphesist-me.pages.dev` for its public reads only.

## The desk

The same gate as aphes.ist's, against the same content service: the password, then the three words the service mails
to the owner. Asked for from me.aphes.ist, the mail comes in the garden's colours, with a dandelion painted by the
garden. The session is a cookie of content-api.aphes.ist, the same site as this page, so it travels with the requests
and no script here sees it; every write carries the session's CSRF token. Its places:

- **nomen**, **opera**, **scribe**: the about page (and the name at its top), the work page and the page about working
  with me. Each lists its sections: edit one, move it earlier or later, take it back (a draft, off the page) or let it
  go, remove it, or add a section of words, a list, rows or photos. A section opened shows its heading, its look and
  what it holds: the paragraphs; the list's entries, each with its name, note, line, address and source, to add, move
  or remove; the rows; the prints. While a page is still the page as built, the first section opened carries all of
  it over to the service, in its order and published (its prints uploaded as photos), so that nothing goes missing.
- **folia**: write a note (its day and its words), let it go or keep it as a draft; edit, take back or remove one.
- **carmina**: up to five songs, searched in the phonotheca's index (read through the service, `GET /v1/admin/music`)
  and kept in order.
- **verba**: the garden's own words (the `garden.*` texts above), each with what it is, to change and save, or set
  back to the garden's own; saved, the garden behind the desk renames its dandelions and writes its rooms again, and
  a link shared from then on shows the new preview.

A photo chosen in a photo section is developed in the browser into a print of the garden (cut to 4:5, its tones laid
onto the garden's, a little of its own hue kept, glow, mist, grain), 400 by 500, about 25 KB, and kept with its words
(its alt) the moment it is kept. Only the print is uploaded and stored; the photo's own colours never leave the device.
A photo no section names any more is taken out of the service.

A link in any field of words: select the words, press *link them* and give the address; or write
`[the words](the address)` by hand.

## Build

```bash
python3 me/build.py                          # dist/: index.html, seed.svg, _headers, robots.txt, apple-touch-icon.png, _worker.js, _routes.json (samples)
python3 me/build.py --out DIR                # somewhere else
python3 me/build.py --content-api URL        # the content service (or APHESIS_CONTENT_API)
python3 me/build.py --fragment FILE          # also the page without doctype/html/head/body, for a preview host
python3 me/build.py --require-filled         # stop while a [[placeholder]] is left in content/me.json (the deploy does)
python3 me/build.py --ref design-system      # the design system from another ref
```

`index.html` holds everything: the two faces, the favicon, the words, the desk, the prints and the content as it was
at build. The faces are read with `git show` from `origin/design-system` (else `design-system`); nothing of it is
copied into this branch. Without a content service the notes and songs are samples, the desk has nothing to open,
and the page makes no request at all. Without script the page is a plain one with the same words.

**The link preview.** Crawlers (discord, imessage, whatsapp, slack, x) read the served HTML and run no script, so the
preview the desk sets has to be in the page as it leaves Cloudflare. `dist/_worker.js` (from `garden/worker.js`, Pages'
advanced mode) runs on `/` only (`dist/_routes.json`; every other path is a static file with `public/_headers`): it asks
the content service for the texts the owner set, keeps the answer a minute, and writes `garden.preview.title` over the
`og:title` and the `<title>`, and `garden.preview.description` over the `og:description`, with HTMLRewriter. A key not
set, or a service that is down or slow (1.5 s): the page goes out as built, which already carries the words the service
had then. It sets the headers `public/_headers` gives `/` itself, and the page's ETag changes with the words. The same
way as aphes.ist's own (`site/src/worker.js` on `site`). A site that has already shown a link keeps its own copy of the
preview for a while (discord, whatsapp), so a changed preview shows there on a link not shared before, or once it lets
its copy go.

To add a print to `garden/imagines` by hand (the desk does this by itself for the photos it adds), develop it first
(this needs Pillow and numpy):

```bash
python3 me/garden/imagines/develop.py photo.jpg me/garden/imagines/5.jpg --crop 0.1,0.2,0.8
```

## Deploy

The workflow `me` builds the page with the content service's address and publishes it with wrangler to the Cloudflare
Pages project **`aphesist-me`** on every push to `me` that touches `me/` or the workflow (a commit whose message carries
`[skip ci]` does not run it). It uses the repository's `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`, creates the
project the first time, and the page answers at `https://aphesist-me.pages.dev`. Runs started by a push may wait for
approval in Actions.

The domain is attached once, by hand: Cloudflare dashboard → Workers & Pages → `aphesist-me` → Custom domains → Set up a
custom domain → `me.aphes.ist` → Activate. Pages serves and certifies only the hostnames added to the project; the
`aphes.ist` zone is on Cloudflare, so that step also creates the proxied CNAME `me` → `aphesist-me.pages.dev`.

The CSP in `public/_headers` allows the content service for `connect-src` and `img-src` (the photos), the phonotheca
for `media-src` (the songs, played by an audio element, which needs no CORS), `data:` and `blob:` images (the prints,
and a photo while it develops) and `data:` fonts, since the faces are embedded.
