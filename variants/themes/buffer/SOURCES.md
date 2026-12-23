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

No recording is used. `sound.js` works out every sound by itself, and each of them goes through one line that is on or off:
the loudness is the number of pulses, as the greys of the picture are the number of dots.

**What is stored** is the first Gnossienne by Erik Satie (written in 1890, printed in 1893), who died in 1925: all of its
four strains, both hands, 23 bars, and the order in which they are played (1 1 2 2 3 3 2 2 4 4 2 2 3 3 2 2). The notes were
read from Knute Snortum's typesetting of the edition of 1913 (Mutopia Project no. 2035,
<https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=2035>, CC BY-SA 4.0; the notes were taken, not the file) and
compared with a second reading that also had the edition of Pierre Gouin (Les Éditions Outremontaises, 2006) beside it:
every note, little note, bass and chord agrees, with its place and its length. The print itself (Rouart, Lerolle & Cie,
Paris 1913, plates 9884 to 9886) could not be opened for this.

**The memory**: 128 cells of one beat, 1.024 s each, the four strains end to end and nothing in the last 36. By night every
note is turned over about the b at 250 Hz, and what was f minor, c minor and b flat minor becomes b flat major, e flat major
and f major. In the descent every chamber has half the clock of the one before it: the fourth strain, then the same without
its bass, then the tune alone, then one note of it, of which every wave is heard, and at last a few pulses on each crest; the
hum falls with it, from 250 Hz to a tap every two seconds.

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
