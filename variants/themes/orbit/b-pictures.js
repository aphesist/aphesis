/* the pictures of the world. Every one is a real one and in the public domain (SOURCES.md says which); they were cut, made
   even in their light and, the grounds, taken apart into three printing plates: how much blue, how much warm ink and how much
   black. The shaders print them on paper by day and, from the same plates with other inks, on a night. */
const GROUND = {
  home: asset('home.webp'),
  canyon: asset('canyon.webp'),
  twomen: asset('twomen.webp'),
  sea: asset('sea.webp'),
  nightsea: asset('nightsea.webp'),
  dragon: asset('dragon.webp'),
  corona: asset('corona.webp'),
  redmoon: asset('redmoon.webp'),
  chart: asset('chart.webp'),
};

/* the round things. Each is scaled and placed so that its circle has the same place and the same size, and the same light:
   what changes under the φ is the picture and never the brightness. [address, 1 if its field fills the screen, warmth of its ink] */
const ROUND = {
  moon: [asset('r-moon.webp'), 0, 0.10],
  volvelle: [asset('r-volvelle.webp'), 0, 0.75],
  glass: [asset('r-glass.webp'), 0, 0.20],
  compass: [asset('r-compass.webp'), 0, 0.55],
  watch: [asset('r-watch.webp'), 0, 0.35],
  astrolabe: [asset('r-astrolabe.webp'), 0, 0.80],
  owl: [asset('r-owl.webp'), 0, 0.30],
  ammonite: [asset('r-ammonite.webp'), 0, 0.65],
  urchin: [asset('r-urchin.webp'), 0, 0.15],
  diatom: [asset('r-diatom.webp'), 0, 0.05],
  basket: [asset('r-basket.webp'), 0, 0.50],
  pine: [asset('r-pine.webp'), 0, 0.85],
  pine2: [asset('r-pine2.webp'), 0, 0.70],
  eye2: [asset('r-eye2.webp'), 0, 0.90],
  eye3: [asset('r-eye3.webp'), 0, 0.60],
  eye4: [asset('r-eye4.webp'), 0, 0.25],
  globe: [asset('r-globe.webp'), 0, 0.00],
  splash: [asset('r-splash.webp'), 0, 0.10],
  saxifrage: [asset('r-saxifrage.webp'), 0, 0.45],
  aconite: [asset('r-aconite.webp'), 0, 0.20],
  snow: [asset('r-snow.webp'), 0, 0.00],
  snow2: [asset('r-snow2.webp'), 0, 0.05],
  silphium: [asset('r-silphium.webp'), 0, 0.55],
  rose: [asset('r-rose.webp'), 1, 0.50],
  sunflower: [asset('r-sunflower.webp'), 1, 0.85],
  jelly: [asset('r-jelly.webp'), 1, 0.70],
  pelagia: [asset('r-pelagia.webp'), 1, 0.55],
  helio: [asset('r-helio.webp'), 1, 0.30],
  cage: [asset('r-cage.webp'), 1, 0.10],
  medusa: [asset('r-medusa.webp'), 1, 0.40],
  crater: [asset('r-crater.webp'), 1, 0.35],
  ringlake: [asset('r-ringlake.webp'), 1, 0.05],
  richat: [asset('r-richat.webp'), 1, 0.80],
  hurricane: [asset('r-hurricane.webp'), 1, 0.05],
  trails: [asset('r-trails.webp'), 1, 0.60],
  helix: [asset('r-helix.webp'), 1, 0.30],
  horsetail: [asset('r-horsetail.webp'), 1, 0.40],
  scabiosa: [asset('r-scabiosa.webp'), 1, 0.20],
  allium: [asset('r-allium.webp'), 1, 0.50],
};
/* the circle's radius, as a part of the picture's width; and the picture's proportions */
const CUT = [{ r: 310 / 640, a: 1 }, { r: 236 / 1240, a: 1064 / 1240 }];
/* what belongs to a door: the last one is held for as long as the door is reached for. Those that take the whole field stand
   together, so that the land goes once and comes back once, and what flickers is the drawing and never the light */
const SETS = {
  book: ['pine', 'snow', 'astrolabe', 'volvelle'],
  descent: ['crater', 'hurricane', 'eye4', 'eye2'],
  archive: ['richat', 'watch', 'pine2', 'ammonite'],
  wall: ['globe', 'urchin', 'trails', 'cage'],
  forum: ['ringlake', 'moon', 'splash', 'owl'],
  music: ['basket', 'diatom', 'pelagia', 'jelly'],
  me: ['snow2', 'aconite', 'sunflower', 'allium'],
};
/* the opening: slow inside the ring, then quicker, over the whole field at its quickest, back into the ring, slow, and the land. [picture, milliseconds] */
const OPENING = [['eye2', 330], ['moon', 270], ['snow', 210], ['pine', 180], ['watch', 140], ['urchin', 120], ['diatom', 110], ['volvelle', 100], ['jelly', 95], ['crater', 95], ['hurricane', 95], ['helio', 95], ['ringlake', 95], ['allium', 95], ['richat', 110], ['owl', 110], ['aconite', 140], ['ammonite', 160], ['globe', 240], ['moon', 420]];
/* one of these comes by when the instrument strikes a minute */
const STRIKES = ['glass', 'compass', 'saxifrage', 'silphium', 'eye3', 'helix', 'medusa', 'horsetail', 'scabiosa', 'helio', 'rose', 'basket', 'snow2', 'trails', 'cage', 'pelagia'];

/* the edge of the land in the first picture: its height at 220 places from left to right, in parts of the picture */
const SKYLINE = [.6906,.6908,.6915,.6921,.6915,.6909,.6902,.6901,.6886,.6871,.6862,.6850,.6831,.6829,.6844,.6841,.6833,.6822,.6814,.6807,.6798,.6783,.6776,.6782,.6790,.6784,.6774,.6764,.6747,.6738,.6734,.6734,.6681,.6660,.6648,.6638,.6627,.6617,.6611,.6605,.6595,.6561,.6537,.6521,.6502,.6487,.6483,.6462,.6453,.6439,.6396,.6376,.6352,.6333,.6302,.6290,.6274,.6254,.6230,.6209,.6183,.6158,.6131,.6099,.6072,.6040,.6017,.5991,.5962,.5930,.5902,.5874,.5845,.5812,.5783,.5754,.5721,.5687,.5653,.5639,.5624,.5606,.5563,.5477,.5452,.5457,.5446,.5441,.5440,.5488,.5523,.5576,.5612,.5643,.5679,.5709,.5745,.5785,.5813,.5834,.5872,.5898,.5928,.5960,.5998,.6026,.6058,.6090,.6119,.6148,.6174,.6205,.6229,.6257,.6289,.6328,.6367,.6464,.6529,.6484,.6453,.6462,.6464,.6437,.6414,.6423,.6466,.6528,.6511,.6569,.6600,.6620,.6651,.6660,.6679,.6697,.6711,.6725,.6722,.6719,.6705,.6704,.6703,.6704,.6716,.6737,.6759,.6769,.6776,.6789,.6795,.6801,.6807,.6808,.6809,.6810,.6816,.6827,.6835,.6844,.6851,.6872,.6868,.6841,.6836,.6856,.6879,.6898,.6907,.6911,.6914,.6918,.6932,.6946,.6973,.7009,.7034,.7059,.7082,.7109,.7126,.7148,.7170,.7192,.7208,.7225,.7232,.7244,.7251,.7268,.7283,.7295,.7307,.7315,.7327,.7334,.7328,.7324,.7327,.7334,.7318,.7315,.7334,.7354,.7371,.7380,.7391,.7396,.7394,.7392,.7383,.7385,.7387,.7389,.7391,.7393,.7390,.7378,.7379,.7381];
const skyline = (u) => { const x = U.clamp(u) * (SKYLINE.length - 1), i = Math.min(SKYLINE.length - 2, Math.floor(x)); return SKYLINE[i] + (SKYLINE[i + 1] - SKYLINE[i]) * (x - i); };
/* the crater, in the picture: the φ stands in it */
const CRATER = [0.3905, 0.5447], LAND = 2001 / 2200;
