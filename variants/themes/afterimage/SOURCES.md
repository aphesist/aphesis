# Sources

Everything here that was not drawn for this world is in the public domain or was given to it (CC0). The licence of each
record was read again on the museum's own catalogue before this list was written.

## The two plasters

`assets/head.bin` and `assets/hand.bin` are not pictures: they are two sculptures, measured in space by the museum that
keeps them, and lit by this world's own lamps.

| File | Work | Author, year | Collection, number | Licence |
|---|---|---|---|---|
| `assets/head.bin` | Model of the Greek Slave, plaster and metal pins | Hiram Powers, 1843 | Smithsonian American Art Museum, 1968.155.8; 3D scan `3d_package:8edffe56-c358-4c3a-a61f-019f615ccef0` | CC0 |
| `assets/hand.bin` | Life Cast of Left Forearm and Hand (fragment, study for "The Greek Slave"), plaster | studio of Hiram Powers, about 1843 | Smithsonian American Art Museum, 1968.155.136; 3D scan `3d_package:7f2659ba-2953-47a5-9358-921da9b0ce16` | CC0 |

What was done to them:

1. The museum's file at full resolution (an `.obj` of 2.8 GB for the figure, 360 MB for the hand) was read as it is, in inches.
2. Of the figure only the head and shoulders were kept, everything above 27.5 inches; the arm is whole. Nothing was modelled,
   mended or changed in shape: the index finger and the thumb are broken off on the plaster too.
3. Both were reduced to about 80 000 and 34 000 triangles.
4. For every point was worked out how much of the open air it sees (the shade in its folds), and the lightness of the plaster
   there was read from the museum's photographic texture; the texture itself is not used.
5. Points were rounded to 1/16383 of the length of the piece, normals to 8 bits, and the whole was packed with deflate. `shop.js`
   (`WORK.plaster`) unpacks it.

Where a piece is cut off, the light on it fades out before the edge. With the eye closed one looks through the plaster: the iron
in the head and the bones in the arm (`INSIDE` in `sets.js`) are this world's own drawing. There is nothing like that in the museum's file.

## Photographs

| File | Work | Author, year | Collection, number | Licence |
|---|---|---|---|---|
| `assets/horse.webp`, and the outlines in `icons/music.svg` | A horse cantering (Animal Locomotion, plate 596), collotype | Eadweard Muybridge, 1887 | Wellcome Collection, B2010764X | Public Domain Mark |
| `assets/wear.webp`, the dust | The bones of a hand, viewed through x-ray, photoprint | after Arthur Schuster, 1896 | Wellcome Collection, V0029530 and V0029550 | Public Domain Mark |
| the same | The bones of a hand, with a ring on one finger, viewed through x-ray, photoprint | after Arthur Schuster, 1896 | Wellcome Collection, V0029534 | Public Domain Mark |
| the same | A snake in the process of swallowing a small mammal, viewed through x-ray, photoprint | after Arthur Schuster, 1896 | Wellcome Collection, V0029552 | Public Domain Mark |

- `horse.webp`: the twelve frames of the plate were cut out of their background and put on one line of ground, so that
  they can be run one after the other. The horse is grey on black; nothing was drawn into it.
- `wear.webp`: only the empty paper beside what the radiographs show was used, for its real dust and stains. The long
  scratches and the hairs, in the second channel, and the slow unevenness of the coating, in the third, are made by code.

## Drawn for this world

- `icons/*.svg`: cut as if from sheets of film. The heads and the hand on them are outlines of the two plasters above, the horse
  is the one above; the rest is drawn.
- In the descent (`signs.js`): the serpent, on the ring the site draws for it, and the inscription on the tablet of Hermes. Its letters are
  too small in the site's picture to be read, so they are written once more in their places, as they stand in the pavement of Siena
  cathedral (1488), after Lactantius, *Divinae institutiones* IV 6.
- Everything else on the screens (the wheel, the shutter, the cords, the vessels of the eye, the plaster of the wall, the water)
  is made by the shaders in the files beside this one. The pictures in the book, in the descent and in the archive are the site's own.

## The sound

There is no recording in it: `sound.js` works all of it out in the page.

**What is played.** The second movement (Adagio) of Franz Schubert's string quintet in C, D. 956, of 1828, bars 1 to 19: the three
middle parts all of it, the first violin and the second cello the first four bars, and of the rest what they repeat in each bar. Read
from the study score of 1912 (Eulenburg, Leipzig, E. E. 1115, pages 29 and 30; archive.org, `quinetop1630000schu`), and bars 1 to 14
compared note by note with the score and the parts of another edition (Bavarian State Library, `bsb11462016`, dated 1892). Both are out
of copyright. No source has a metronome mark; a quaver of 0.92 seconds is this world's own. The strings, the players and the wood are
made by code. By day one flash of the picture is one harmony of it; the first four bars are played as they are written only on the
sound track of the music page and, by night, behind a wall.

The rest was made after these numbers.

| What | The number | From |
|---|---|---|
| the tone that only the ear makes | noise with a gap in it whose upper edge is 1.5 times the lower one, at least 5 seconds long, 41 to 51 dB SPL; when it stops, many hear a faint tone at 1.1 to 1.2 times the lower edge, for up to 5 or 6 seconds. It works from 0.5 to 8 kHz, best from 2 to 5 | E. Zwicker, "Negative afterimage in hearing", 1964; PMC5436623, PMC3202731, doi 10.3389/fnins.2025.1656934 |
| the projector | 16 mm at 24 pictures a second: 61.5 to 63.4 dB(A) at 3 feet, made by the fan, the gears, the motor, the claw and the film; 4.6 dB less at 16 pictures; a closed case takes away the high part; its speed wavers by 0.33 to 0.85 % about once a second, its strength by about 1.6 % | National Bureau of Standards, Circular 439, *Acoustic performance of 16-millimeter sound motion-picture projectors* |
| the six of the forum | 24 pictures a second, 23.976 (what became of 24 in television with colour), 25, and the 18 and 16 of silent film; the sixth is a 24 that runs a little fast | the standards |
| the optical sound track | the holes of the film pass 96 times a second and tremble in the light; what the cinema's own curve leaves is -7 dB at 40 Hz, all from 100 Hz to 1.6 kHz, -10 dB at 5 kHz and -18 dB at 8; where nothing is played the track is closed, so that its noise comes and goes with the music | *Journal of the SMPE* 28/3, 30/1, 36/5, 37/9 |
| violins, viola, cellos | the air in a violin's box at 270 to 290 Hz, two modes of its body at 430 to 480 and 510 to 580, a hill made by the bridge at 2 to 3 kHz; the air in a cello at 102 to 104 | Music Acoustics, University of New South Wales; strad3d.org; Bynum and Rossing |
| the flash | the converter's whine climbs while the capacitor fills; the report is gas that is suddenly hot and pushes | physlink.com, "Ask the experts", 227 |
| the shutter with curtains | two of them, one after the other, and a train of wheels that holds the second back. Each stop is noise, 9 to 15 dB louder from one band to the next above, 20 dB down after 12 ms at the top and after 40 in the middle | measured on two recordings (both CC0): Freesound 338220 by cabled_mess and 234118 by animationIsaac. They were only measured; nothing of them is in here |
| the tray | fibre papers are 0.75 to 4 minutes in the developer, and the tray is rocked meanwhile | Kodak's table for processing in trays; Ilford, *Processing B&W RC paper* |

## Letters

League Gothic (`fonts/after-title.woff2`) and Courier Prime (`fonts/after-text.woff2`, `fonts/after-italic.woff2`), both under the
SIL Open Font License: `variants/licenses/leaguegothic-OFL.txt`, `variants/licenses/courierprime-OFL.txt`.
