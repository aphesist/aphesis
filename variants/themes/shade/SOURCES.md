# shade: where everything in it comes from

Nothing in this world is taken from a photograph, a scan or a drawing, except for the pictures that the site itself shows, and nobody
was the model for the heads under the cloth.

## the idea

Nobody was ever let into the room in Arcueil in which Erik Satie lived. When he had died, in 1925, his friends went in, and found it
full of things that had been kept and thick with dust: two grand pianos, one of them holding letters and parcels that had never been
opened, a great many umbrellas nobody had used, seven suits that were all the same
([Robert Orledge at Gresham College](https://www.gresham.ac.uk/watch-now/erik-satie-poet-playwright-composer),
[The Common Reader](https://commonreader.wustl.edu/play-like-satie/)). It is also told that one of the pianos stood on top of the
other ([The Irish Times](https://www.irishtimes.com/opinion/an-irish-diary/2025/06/30/erik-satie-the-eccentric-20th-century-french-composer-who-coined-the-idea-of-ambient-or-background-music)).
This is that house before anybody has gone in, and the sheet does not say what it lies over.

## the sheets in `assets/`

Each file is one sheet of 240 by 160 points, as it came to rest over something. They were let fall by a small simulation of cloth
written for this (extended position based dynamics: threads that can be bent but hardly drawn out, friction, and a cloth that lies on
itself) over bodies that were written down as distances: ellipsoids and capsules that run into one another for whoever is under it,
boxes for the furniture. Then what lay under it was taken away. How much of the window gets to each point, and what is left of the
light on the floor, was worked out once and lies in the file as well. The simulation is not kept here.

| file | what it lies over, or hangs from | room |
|---|---|---|
| `home` | a rail; it is a little too long and breaks on the floor | home |
| `behind` | no sheet but a plate of heights: the φ, a hand, a fingertip, somebody who walks past, each as it presses into a cloth that hangs before it | home, music |
| `book`, `bookb` | two nails; and the wave that goes through it when a leaf is turned | book |
| `archive`, `archiveb` | something tall that may be somebody, and an armchair; and the same with the tall one a pace nearer | archive |
| `archivep`, `archivebp` | the same two, for a page that is higher than wide | archive |
| `wall`, `wallb` | a row of people who hold it up between them, with one place left empty; and all of them as they draw it in to speak | wall |
| `wallp`, `wallpb` | the same row, seen along their faces | wall |
| `forum`, `forumb`, `forumc` | two people face to face, who both have it in their mouths; and the one or the other of them draws | forum |
| `forump`, `forumpb`, `forumpc` | the same two, over the shoulder of the one | forum |
| `music` | two grand pianos, one on top of the other | music |
| `descent0` to `descent2`, `descent0h`, `descent1h` | a hole in the floor, five moments of being drawn into it | descent |
| `gate`, `gateb`, `gatec` | a head; as it draws the cloth in, and as it draws it into its mouth | gate |

## what is drawn in the page

- The doors, the three senses, the small signs of the player, the covers' and the threads' small pictures: cut or printed by programs
  (`d-marks.js`, `j-small.js`). The site's own pictures, those of the descent, the book, the archive and whatever is opened in the
  forum, come through the cloth as the site draws them.
- What lies under the sheet in the chambers of the descent are the site's own pictures, but for three things that cannot be seen under a
  cloth as they are there, and that are drawn by a program (`k-below.js`): the serpent, as a body that is round and has a head, on the
  ring that it has still to close; whoever kneels at the edge of the sky, drawn anew after the wood engraving that Camille Flammarion
  printed in 1888 (*L'atmosphère: météorologie populaire*); and what is written on the tablet of Hermes, in letters that can be read: it is
  what stands in the pavement of the cathedral of Siena, in the panel of 1488 that is given to Giovanni di Stefano
  ([the words](https://ucm.es/ecologiaysostenibilidadenlaedadmedia/mosaico-de-hermes-mercurio-trismegisto), with a slip in the second of
  them; [the pavement](https://www.gutenberg.org/ebooks/59168), Robert Hobart Cust, *The Pavement Masters of Siena*, 1901).
- The seam at the gate, the four fingers at the edge of the page, the names of the rooms, the grain: programs in `b-ink.js`. The grain
  is one tile of 512 by 512 values (four times as many on a fine screen) in which every value is there equally often and no two that
  are alike lie near each other; it is worked out while the world is made ready.

## the letters

- Titles: Bodoni Moda (the Bodoni Moda Project Authors, SIL Open Font License), from which everything that is thinner than a certain
  width has been taken away, so that only the stems are left. The changed font is called "Aphesis Shade".
- Text: Old Standard TT (Alexey Kryukov, SIL Open Font License).

Both are made by `tools/shade_type.py`; the licences are in `licenses/`.

## the words in the corner

All of them are Satie's, who died in 1925 (`i-said.js`): the first sentence of what he wrote about himself, and what stands over the
notes of the first three Gnossiennes where other music says loud or soft. The translations were made for this.

## the sound

No recording is used. `sound.js` works out every sound by itself, and each of them goes through one line that is on or off:
the loudness is the number of pulses, as the greys of the picture are the number of dots.

**What is stored** is the first Gnossienne by Erik Satie (written in 1890, printed in 1893), who died in 1925: all of its
four strains, both hands, 23 bars, and the order in which they are played (1 1 2 2 3 3 2 2 4 4 2 2 3 3 2 2): so it is heard at
the music, and on every other screen each strain is said once before the next. The notes were
read from Knute Snortum's typesetting of the edition of 1913 (Mutopia Project no. 2035,
<https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=2035>, CC BY-SA 4.0; the notes were taken, not the file) and
compared with a second reading that also had the edition of Pierre Gouin (Les Éditions Outremontaises, 2006) beside it:
every note, little note, bass and chord agrees, with its place and its length. The print itself (Rouart, Lerolle & Cie,
Paris 1913, plates 9884 to 9886) could not be opened for this.

**The memory**: 128 cells of one beat, 1.024 s each, the four strains end to end and nothing in the last 36. By night the tune
throws a shadow: each of its notes turned over about the b at 250 Hz, one to four octaves below it. The shadow is there for a bar
before the piece begins, goes down where the tune goes up, and meets it on the b and the f, which are their own images. In the
descent every chamber has half the clock of the one before it: the piece itself, then the same at half its pace, then two bars
of the fourth strain without the bass, then the tune alone, then one note of it, of which every wave is heard, and at last a few
pulses on each crest; the hum falls with it, from 250 Hz to a tap every two seconds. By night only the shadow is left down
there, and what was f minor is b flat major.

| What is real in it | Number | Where it was read |
|---|---|---|
| how often a memory is refreshed | all of it in 64 ms, a row every 7.8 µs, which is 128 kHz; 250 Hz lies nine octaves below | Callan, Zajić and Prvulović, "FASE: Finding Amplitude-modulated Side-channel Emanations", ISCA 2015, 4.2 |
| the hum is faint while the memory is read and clear when it is idle | the refresh is put off under load, and its carrier weakens | the same |
| how a memory forgets that is not refreshed | all of it within 2.5 to 35 s, slowly, then fast, then slowly again, each bit once, towards a ground state of its own | Halderman and others, "Lest We Remember: Cold Boot Attacks on Encryption Keys", USENIX Security 2008 |
| ferrite cores: half a current does nothing, two halves turn one core, reading empties it and it has to be written again | | Byte, July 1976 |
| a memory that plays music by being read | the core memory of an IBM 1401, heard with a radio | Jóhann Gunnarsson, Iceland, 1964 |
| how stiff the strings are | 8.5e-5 at c2, 3.6e-4 at c4 | Bensa, Bilbao, Kronland-Martinet and Smith, Journal of the Acoustical Society of America 114 (2003) |
| how a soft note rises and falls | up in 10 to 30 ms, 20 to 35 dB down in the first second, 3 to 5 in each one after it; neighbouring partials differ by up to 8 dB | measured on the softest notes of the Salamander Grand Piano, version 3 (Alexander Holm, CC BY 3.0); nothing of it is on the site |
| the blow of the key | the lowest mode of the board near 90 Hz, more of them between 300 Hz and 1 kHz | "Understanding the complex nature of piano tone" and "Vibrational and acoustical characteristics of the piano soundboard" (arXiv 1212.3068) |
| the metal of the φ | one wave bends another, and they stand as 1 to 1.618 | John Chowning tuned "Stria" (1977) by that number |
