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
5. Points were rounded to 1/16383 of the length of the piece, normals to 8 bits, and the whole was packed with deflate. `film.js`
   (`FILM.mesh`) unpacks it.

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
- Everything else on the screens (the wheel, the shutter, the cords, the vessels of the eye, the plaster of the wall, the water)
  is made by the shaders in the files beside this one. The pictures in the book, in the descent and in the archive are the site's own.

## Letters

League Gothic (`fonts/after-title.woff2`) and Courier Prime (`fonts/after-text.woff2`, `fonts/after-italic.woff2`), both under the
SIL Open Font License: `variants/licenses/leaguegothic-OFL.txt`, `variants/licenses/courierprime-OFL.txt`.
