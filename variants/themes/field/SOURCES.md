# field: where everything in it comes from

Nothing in this world is taken from a photograph, a drawing or a scan. The meadow is the site's own, the plants were written
down as curves and painted by a program, and the rest is worked out in the page while one looks at it.

## the meadow

Its painter is the garden of me.aphes.ist (`me/garden/garden.html` on the branch `me`): the ground, the tufts and how they are
sown, the mist, the dandelion clocks, the focus by depths, the brush and the print over it all. The programs are in
`a-shaders.js`, what drives them in `b-meadow.js`. New here are the night, the looks from above and from below, and the plants.

## the pictures in `assets/`

Painted by `tools/`. `plants.py` holds each plant as curves (how a frond carries its leaflets, how a poppy's petals fold, where a
bell hangs), `hand.py` lays strokes along them from dark to light and draws them together with a brush.

| file | what it shows | made by |
|---|---|---|
| `doors.webp` | the seven doors, eight moments of each: a fern that unrolls, paired maple keys, a poppy capsule that gets its flower back, a daisy, a ladybird on a blade, lily of the valley, a dandelion that lets its seeds go | `tools/doors.py` |
| `flora.webp` | the plants that stand in the rooms: three fern fronds, poppies (red, white, yellow, a bud, a capsule), three daisies from below, two bells, a ladybird, four turns of a maple key | `tools/flora.py`, which also writes `a-flora.js` |
| `small.webp` | the four stages of an entry as four stages of a poppy, and ladybirds with no spots to nine | `tools/small.py` |
| `phi.webp` | the paint on the φ: old strokes, moss, lichen, the grass's green climbing from its foot. Its outline is the site's own | `tools/phi.py` |

## what is drawn in the page

The leaves of the forum and what has eaten of them, the drops, the great leaf of a thread, the bells of the music, the inside of
the shut daisy with the eye in it, the burrow, the moths, the ants, the moon: programs in `a-shaders.js` and strokes in the files
of the places (`c1-book.js` to `c7-gate.js`).

The pictures that grow in the grass, in leaves, petals and drops are the site's own (its chambers, its book, its archive); each is
named where the site shows it.

## the sound

There is no recording in it: `sound.js` works all of it out in the page. It was made after what has been written down about these
things, and after some field recordings that were only measured. (Those are from radio aporee, at the Internet Archive; (p) has the
public domain mark, (s) is CC BY-SA. Nothing of any of them is in here.)

| what | the number | from |
|---|---|---|
| grass in the wind | a meadow is plain noise that becomes louder and brighter together, and out of which near blades stand. From 63 Hz up, octave by octave: -14 -5 -7 -8 -8 -11 -18 -24 dB | measured: Felix Blume, *Tall Grass Prairie* (`aporee_38613_44126`, p); Nicolas Germain, *Wind grass* (`aporee_30687_35293`, p); fabian.faylona, *Fast walking through the grass* (`aporee_60647_69693`, p) |
| the harp | a round string sounds at 0.2 times the wind's speed over its thickness, but stays on the overtones it has anyway; several of them stand side by side, and climb and fall with the wind | the usual law of the aeolian tone; measured: krzysztoftopolski, *Wind harp* (`aporee_27952_32214`, p); dlee, *Owl Hooting Near Aeolian Harp* (`aporee_58276_66843`, p) |
| bees | the wings of a honey bee beat about 230 times a second, those of a bumblebee 150 to 200 | what any book on bees says; not measured |
| grasshoppers | *Chorthippus biguttulus* sings verses of two to five seconds made of strokes of 80 ms, each of them six bursts of 5 to 8 ms; *Ch. brunneus* says something of 130 to 250 ms, and is answered | von Helversen 1972; Ronacher and Stange 2013; `PMC8648708` |
| tree crickets | 2129 Hz; 21 closings of the wings a second, in pieces of 1.5 and 0.95 s with half a second between them | measured on `pellucens` in the R package seewave; udo noll, *Italian tree crickets* (`aporee_45482_51638`, `aporee_29383_38296`, s) |
| field crickets | 4.7 kHz, four pulses of 21 ms with 16 ms between them | Kostarakos, Hennig and Römer 2009 (`PMC2760545`); Kostarakos and Römer 2010 (`PMC3971155`) |
| midwife toads | 1341 Hz (81 of them: 1160 to 1486), 132 ms, one call every 1.44 s | Lodé and Le Jacques 2003 |
| the snipe | not its voice but its tail: a tone that rises from 275 to 330 Hz in two seconds while the bird falls, cut into 11.3 pieces a second by its wings, one flight every seven seconds or so | measured: john grzinich, *Common Snipe flying in the bog* (`aporee_3949_5305`, s) |
| the corncrake | two strokes of 195 and 210 ms, half a second from one to the other, again after 1.16 to 1.24 s; some twenty pulses in each | measured: john grzinich, *The endless corn crake* (`aporee_18484_21461`, p); alas23/sala, *Corn crake* (`aporee_60567_69603`, p) |
| the quail | three whips of 30 ms from 1.7 to 4.2 kHz, the second after 250 ms and the third after another 135, about once a second, up to eight times | The Sound Approach, *Common Quail*; the sonograms at fssbirding.org.uk |
| the wood pigeon | about 480 Hz; first four notes, then five, two or three times, and at last one alone | the sonogram at fssbirding.org.uk; notes of recordists at xeno-canto |
| the tawny owl | the first note climbs from 750 to 850 Hz and falls again; three or four seconds later a very short one, and a long one that trembles | Appleby and Redpath 1997 (*Journal of Raptor Research* 31); wildechoes.org |
| water | every bubble is a bell, the smaller the higher, and rises while it comes up: here most of them lie between 700 and 2600 Hz, and the pipe swallows at 200 to 700 | Minnaert's law; measured: maciej janasik, *Water tank trickle* (`aporee_24540_28477`, p); udo noll, *Ditch drains into water pipe* (`aporee_55517_63460`, s) |
| what a stem carries | treehoppers (*Enchenopa binotata*) talk through the plant: a whine at 165 or 333 Hz and then two to ten pulses; she answers lower | McNett and Cocroft 2008; McNett and others 2010 |
| the piano | a string falls fast at first (here 12 dB a second at middle c, and some 40 % more with every octave) and then goes on for long, because the strings of one key are never quite in tune with each other; what is high in it goes first | what any book on pianos says; not measured |
| a piano from outside | behind a wall little is left of it above 600 Hz, through an open window above 1300. So it is from the φ; under the bells the window is nearer than in either of these | measured: OR poiesis, *From/behind window* (`aporee_14326_16672`, p); Felix Blume, *Singing and piano rehearsal recorded from the street* (`aporee_38775_44296`, p) |

What is played in the house are the bars 1 to 21 of the first *Gymnopédie* by Erik Satie (1888), which is in the public domain. Under
the bells it is what one listens to: the wind lies down before it begins, and gets up again when it is over. The notes were read in the
engraving of the Mutopia Project (no. 37) and compared with the first edition (bars 1 to 15) and with a second copy. The piano stands
where French pianos stood then: a at 435 Hz, the *diapason normal* of 1859.

## the letters

`text.woff2` is Goudy Bookletter 1911 by Barry Schwartz, after Frederic Goudy's Kennerley of 1911, from Google Fonts
(`ofl/goudybookletter1911`), cut to what is set. SIL Open Font License 1.1:
`variants/licenses/goudybookletter1911-OFL.txt`.

## what was only learned from

By night the book is a blueprint, as in Anna Atkins's *Photographs of British Algae: Cyanotype Impressions* (1843–53), and by day
its pictures are bleached into a living leaf, as in chlorophyll prints. Fireflies fall into step with one another as the real
ones do. No picture of any of these is used.
