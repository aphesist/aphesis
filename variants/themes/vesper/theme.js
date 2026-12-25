/* vesper: a lake at the end of the day; gold, and varnish that has cracked */
const LIGHT0 = { li: 1, liN: 1.15, lr: 235, lrN: 185, vg: 0.6, rl: 3, ck: 1, cs: 1, gn: 1, lamp: [1, 0.8, 0.52], lampN: [1, 0.64, 0.30], ab: [0.6, 1, 2.2], am: [1, 0.96, 0.9], hz: [0.007, 0.005, 0.002] };
for (const k in ROOMS) ROOMS[k].light = Object.assign({}, LIGHT0, ROOMS[k].light);
const TAKEN = ['leaf', 'chamber', 'figure', 'viewer', 'cover'];
const JEWELS = {}; for (const k in KIND) JEWELS[k] = () => '<canvas class="v-jewel" width="8" height="8"></canvas>';
V.define('vesper', {
  css: CSS + ROUNDEL, icons: JEWELS, sound: SOUND, nightMs: 2800, turn: 0.74,
  takes: (kind) => !document.documentElement.classList.contains('v-flat') && TAKEN.includes(kind), pictureMs: { leaf: [3400, 1200], chamber: [3200, 1900] },
  brush: quill, stipple: pricks, senses: { eye: EYE, ear: EAR }, handIcon: HAND, door: ARCH, passages: (own) => EVENING.concat(own),
  seal: { boil: () => !document.documentElement.classList.contains('v-lit') },   /* the shell's φ is not seen while the gilded one hangs before it: 30-metals.js */
  veil: ALTAR, arrive: ARRIVE, arriveMs: ALTAR.ms, arriveFps: 16,
  world: World,
});
