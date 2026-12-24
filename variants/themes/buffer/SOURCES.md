# Sources

No picture in this world comes from anywhere else. Its surfaces, the metal of the φ, the tape, the net, the disc, the
serpent, the line of quicksilver and the eye at the gate are drawn by its own code; the pictures that open in it are the
site's own.

| File | What it is |
|---|---|
| `assets/doors36.png`, `assets/doors24.png` | the seven doors, each modelled by code as a small body and drawn in twelve held turns on the grid, for a desk and for a phone |
| `assets/d1.png` … `d6.png` | six masks of the same blue noise, for words that come and go cell by cell |
| `assets/up.png`, `assets/down.png` | the two edges of a page that runs on: bits of the same noise, fewer and fewer of them |
| `icons/*.svg` | the seven doors again, one turn of each, as outlines of cells |
| `assets/buffer-body.woff2` | Host Grotesk, cut to what is set (SIL OFL, `variants/licenses/hostgrotesk-OFL.txt`) |

The nine drawings behind the door of the descent, sixteen cells by sixteen, were drawn by hand for this world and are kept
as numbers in `h-descent.js`.

The other two faces, Jersey 10 (`fonts/buffer-title.woff2`) and Departure Mono (`fonts/buffer-text.woff2`), are described
with the other fonts in `variants/licenses/`.

## Sound

No recording is used. `sound.js` works out every sound by itself. It is a machine that somebody left on: two pulses, one wave
of 32 samples, one register that makes noise, and the reverb of a console that came later. The picture stands on one grid of
pixels, and this stands on one grid of time: pitch, loudness (sixteen steps) and tone change sixty times in a second and never
in between.

**What is stored** is the rondeau "Ma fin est mon commencement" by Guillaume de Machaut, who died in 1377: all of it, three
voices, 320 cells of one minim. The second voice is the first one read from its end to its beginning, and the third turns
round in the middle and goes back as it came; so what is stored here is a ring, and its end is its beginning. The notes were
read from Johannes Wolf, *Geschichte der Mensural-Notation von 1250-1460*, Leipzig, Breitkopf & Härtel, 1904, part III, no. 22,
pages 64 and 65 (and the old notation in part II, no. XXII, page 40), after Paris, Bibliothèque nationale de France, français
22546. The edition is in the public domain; its scans are at <https://archive.org/details/geschichtederme04wolfgoog>,
<https://archive.org/details/geschichtederme00wolfgoog> (which repeats a system on page 65 by mistake) and
<https://archive.org/details/geschichtederme01wolfgoog>. The piece proves itself: both upper voices are each other's mirror in
the print, note by note, and so is the lower one with itself, but for one plica which the editor says he left out. The sharps
are his. On its way to the middle the first voice is read an octave higher here, and so is the second on its way back.

**How it is read.** Every screen reads the same 320 cells: home one after the other, 64 frames for each, about six minutes and
a half with the places where it waits; the book by leaves of sixteen cells, on the back of each leaf from the end; the archive
by slots of ten, wherever its cursor stops; the wall writes over them, eight bits for a letter, and a bit chooses which of the
two mirrored voices is heard; in the forum seven heads read at seven places, two of them backwards; in the descent there is one
channel less, or one bit less, with every chamber, and the clock is slower by a twelfth of an octave; at the gate the head
stands still in the middle, between the last cell of the way there and the first of the way back. A door is a cell of its own.
By night the clock is halved, and everything is an octave lower and takes twice as long.

| What is real in it | Number | Where it was read |
|---|---|---|
| the pulses: eight steps, one, two or four of them up; the pitch is a whole number in a register | 131072 / (2048 - x) Hz | Pan Docs, "Audio Registers", <https://gbdev.io/pandocs/Audio_Registers.html> |
| the wave: 32 samples of four bits | 65536 / (2048 - x) Hz | the same |
| the noise: a shift register of fifteen bits, or of seven, which comes round after 127 steps and is then nearly a tone | 262144 / (r * 2^s) Hz | the same, and "Audio Details", <https://gbdev.io/pandocs/Audio_details.html> |
| the condenser at the end of the line, which lets nothing stand | about 28 Hz, from its charge factor of 0.999958 at 4194304 Hz | "Audio Details" |
| the rooms: two walls that answer the same ear, two that answer the other, four echoes and two all-passes, with the registers of the console's own presets | hall (archive, the upper chambers), space echo (home, the lower chambers), studio large (book, gate), studio medium (wall, music), half echo (forum); 22050 Hz | Martin Korth's hardware notes as kept in psx-spx, "Sound Processing Unit", <https://psx-spx.consoledev.net/soundprocessingunitspu/> |

That machine shows 59.73 pictures in a second (<https://gbdev.io/pandocs/Specifications.html>); here it is sixty. Its pitches
are kept as they come out of whole numbers, each a little beside the note.
