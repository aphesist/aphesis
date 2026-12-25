/* what the sheet lies over behind each door, and from where one looks at it. The words of the site lie where they lie: what is under them is calm, light by day and dark by night */
HERE.sheets = { home: asset('home.bin'), behind: asset('behind.bin'), archive: asset('archive.bin'), archiveb: asset('archiveb.bin'), archivep: asset('archivep.bin'), archivebp: asset('archivebp.bin'), gate: asset('gate.bin'), gateb: asset('gateb.bin'), gatec: asset('gatec.bin'), music: asset('music.bin'), book: asset('book.bin'), bookb: asset('bookb.bin'),
  forum: asset('forum.bin'), forumb: asset('forumb.bin'), forumc: asset('forumc.bin'), forump: asset('forump.bin'), forumpb: asset('forumpb.bin'), forumpc: asset('forumpc.bin'),
  wall: asset('wall.bin'), wallb: asset('wallb.bin'), wallp: asset('wallp.bin'), wallpb: asset('wallpb.bin'),
  descent0: asset('descent0.bin'), descent0h: asset('descent0h.bin'), descent1: asset('descent1.bin'), descent1h: asset('descent1h.bin'), descent2: asset('descent2.bin') };
/* (a page counts as tall from the same moment on as in the site's own css) */
const WIDE = (S) => S.w / S.h, TALL = (S) => S.vh >= S.w;
/* a room's eye, given for a page of 1440 by 900. A wider page shows more at its sides; one that is narrower goes back until as much of the width is seen as `keep` says (1: all of it) */
const sight = (o) => (S) => { const k = Math.max(1, (1.6 / WIDE(S)) * (o.keep === undefined ? 1 : o.keep)), t = Math.tan(o.fov * Math.PI / 360) * k; return lens(o.eye, o.at, Math.atan(t) * 360 / Math.PI, WIDE(S), 0.1, 60, o.shift); };
/* on a page that is higher than wide the words hang below what is under the sheet, and not between: it has the page down to `LEAD.top` to itself, the name of the room stands at its foot, and all of it goes away upwards with the
   words (`LEAD.y`). `wide` and `high`: how much of the house that is, `mid`: at what part of that height the eye looks */
const LEAD = { top: 380, y: 0 };
/* and what goes with the words fades where they do, before it reaches the φ and the corners below (`--sh-band` in theme.css) */
const BAND = (S) => ({ x: 0, y: 84, w: S.w, h: S.h - 84 - (S.w > 600 ? 62 : 84) });
const upper = (o) => Object.assign((S) => { const p = Math.min(S.w / o.wide, LEAD.top / o.high), d = Math.hypot(...vec.sub(o.at, o.eye)); return lens(o.eye, o.at, Math.atan(S.h / 2 / p / d) * 360 / Math.PI, WIDE(S), 0.1, 60, [(o.across === undefined ? 0.5 : o.across) * 2 - 1, 1 - (LEAD.top * o.mid - LEAD.y) / S.h * 2]); },
  /* where on the page something is that lies so far across and below the point that is looked at */
  { at: (S, x, y) => { const p = Math.min(S.w / o.wide, LEAD.top / o.high); return [S.w * o.across + x * p, LEAD.top * o.mid - LEAD.y + y * p]; } });
/* one look for a wide page, another for a tall one */
const either = (wide, tall) => (S) => (TALL(S) ? tall : wide)(S);
/* home is hung straight before the eye: `HANG.px` points of the page to one unit of the cloth, its hem always at the foot of the page */
const HANG = { px: 255, far: 9, foot: -0.17, x: 0 };
/* (a page that is narrow sees one breadth of it: the light one, and on both sides of it the dark ones that take a part of what is held up there) */
const hang = (S) => { const p = Math.max(S.h / 3.53, S.w / 6.1); HANG.px = p; const z = HANG.foot + S.h / 2 / p, x = -0.42 * U.smooth(4.4, 2.6, S.w / p); HANG.z = z; HANG.x = x; return lens([x, -HANG.far, z], [x, 0, z], 2 * Math.atan(S.h / 2 / p / HANG.far) * 180 / Math.PI, WIDE(S), 0.1, 60); };
/* a place on the page as a place on the cloth at home, and the other way */
const onCloth = (S, x, y) => [(x - S.w / 2) / HANG.px + HANG.x, HANG.z + (S.h / 2 - y) / HANG.px];

/* how far the calm reaches round a block of words: [as calm as can be up to here, none beyond here] in points of the page. The marks of the shell have a `name`, the blocks of a section a `k`. (What is calm is
   written down for every sixteenth point only: so it goes that far beyond the last letter) */
const CALM = (r) => (r.name ? [2, 58] : [16, 98]);
/* what a sheet does by itself, as how far it is from its first shape to its next ones */
const BREATH = (t) => { const u = t / 5.6 % 1; return u < 0.34 ? U.smooth(0, 0.34, u) : u < 0.44 ? 1 : 1 - U.smooth(0.44, 0.94, u); };

/* the head at the gate, close before whoever has come: its mouth is where one writes and its eyes are where the site's eye is, whatever the page. `at`: the middle of the mouth, `up`: how far above it the eyes are, `far`: how far
   off one stands; `base`, `px`: how many points of the page one unit of it takes; y: where its mouth is on the page; how it is turned; `near`: one step nearer, until there is only the mouth (what is asked last is written into it) */
const VEILED = { at: [0, -0.45, 0.14], up: 0.33, far: 5, base: 0, px: 700, y: 0, key: '', near: 0, turn: 0, nod: 0, s: 0, gasp: 0, n: 0, lens: null };
VEILED.see = (S) => {
  const g = V.gate.at(); if (!VEILED.base) VEILED.look(S, 0, true); const t = VEILED.turn, n = VEILED.nod, c = Math.cos(n), d = VEILED.far, p = VEILED.at;
  VEILED.lens = lens([p[0] - Math.sin(t) * c * d, p[1] - Math.cos(t) * c * d, p[2] + Math.sin(n) * d], p, 2 * Math.atan(S.h / 2 / VEILED.px / d) * 180 / Math.PI, WIDE(S), 0.1, 60, [g.cx / S.w * 2 - 1, 1 - VEILED.y / S.h * 2]);
};
/* where it has turned to and where it is, for one step of time: true when anything of it has changed. The line comes a little after the eye; until then it is known where it will be */
VEILED.look = (S, dt, calm) => {
  const g = V.gate.at(), l = V.gate.line(), step = V.gate.step(), y = l ? l.bottom - 7 : g.cy + g.a * 0.411 + 84, key = S.w + 'x' + S.h, k = calm ? 1 : 1 - Math.pow(0.012, dt), was = [VEILED.px, VEILED.y, VEILED.turn, VEILED.nod];
  if (key !== VEILED.key || !VEILED.base) { VEILED.key = key; VEILED.base = 0; } if (step === 'one' || !VEILED.base) VEILED.base = Math.max(120, (y - g.cy) / VEILED.up); if (step === 'one' && !VEILED.y) VEILED.near = 0;
  VEILED.near += ((step === 'two' ? 1 : step === 'opening' ? 0.14 : 0) - VEILED.near) * k; VEILED.px = VEILED.base * (1 + 1.25 * VEILED.near); VEILED.y = VEILED.y && VEILED.at0 === key ? VEILED.y + (y - VEILED.y) * k : y; VEILED.at0 = key;
  const [a, b, x, z] = V.gate.gaze(), e = calm ? 1 : 1 - Math.pow(0.035, dt), f = 1 - 0.8 * VEILED.near; VEILED.turn += (-(a * 0.30 + x * 0.34) * f - VEILED.turn) * e; VEILED.nod += ((b * 0.13 + z * 0.10) * f - VEILED.nod) * e;
  if (Math.abs(VEILED.px - was[0]) / was[0] < 4e-4 && Math.abs(VEILED.y - was[1]) < 0.12 && Math.abs(VEILED.turn - was[2]) + Math.abs(VEILED.nod - was[3]) < 6e-4 && VEILED.lens) { [VEILED.px, VEILED.y, VEILED.turn, VEILED.nod] = was; return false; } VEILED.see(S); return true;
};
const face = (S, T, dt, calm) => {
  const l = Math.min(1, V.gate.lids()[0]), n = V.gate.letters(); if (n !== VEILED.n) { if (n > VEILED.n) VEILED.gasp = Math.min(1.4, VEILED.gasp + 0.8); VEILED.n = n; } VEILED.gasp *= Math.pow(0.03, dt);
  const step = V.gate.step(), want = step === 'opening' ? 2 : step === 'two' ? 1.62 + (calm ? 0 : 0.16 * BREATH(T)) : l * (calm ? 0.72 : 0.24 + 0.76 * BREATH(T) + 0.36 * VEILED.gasp); VEILED.s += (want - VEILED.s) * (calm ? 1 : 1 - Math.pow(0.0015, dt)); return VEILED.s;
};

/* the same eye, further down into the hole (0: where it was, 1: there is nothing any more but the hole) */
const sunk = (e, at, s) => lens(vec.add(at, vec.sub(e.eye, at), Math.exp(-1.95 * s)), at, Math.atan(1 / e.k) * 360 / Math.PI, e.asp, 0.05, 60, [e.sx, e.sy]);

/* a lamp that is held to the cloth, right before the place of the page that is pointed at: as near to it as the picture that lies there is small */
const HELD = { far: 1.15, k: 1 }, beside = (S, x, y) => { const e = FLAT(S), d = e.ray(x, y), t = -e.eye[1] / d[1]; return [e.eye[0] + d[0] * t, -HELD.far, e.eye[2] + d[2] * t]; };
HELD.to = (S, b) => { HELD.k = 1; HELD.far = U.clamp(0.42 * Math.sqrt(b.w * b.h) * 18 / (S.h * FLAT(S).k), 0.62, 1.15); };

/* the sheet of the book: which leaf it is, and how far the wave has gone */
const LEAFED = { v: 0, id: '', at: 0, t: 9 };
const leafed = (S, dt, calm) => { const p = V.pictures.filter((q) => q.kind === 'leaf' && q.going >= 0).pop(), id = p ? p.key || p.id : LEAFED.id; if (id !== LEAFED.id) { if (LEAFED.id !== '') { LEAFED.at = LEAFED.at ? 0 : 1; LEAFED.t = calm ? 9 : 0; } LEAFED.id = id; } LEAFED.t += dt; const d = LEAFED.at - LEAFED.v; if (calm) return LEAFED.v = LEAFED.at; LEAFED.v += Math.sign(d) * Math.min(Math.abs(d), dt / 2.4); return U.smooth(0, 1, LEAFED.v); };
/* the sheet over the hole: how much of it is gone. It is pulled at, a little at a time, by whatever is down there */
/* every chamber one has been down to has taken more of it */
const DRAWN = { v: 0.4, pull: 0, next: 5, near: 0, down: 0 };
const drawn = (S, T, dt, calm) => {
  const rest = 1 + Math.min(2, (+document.documentElement.dataset.next || 0) / 3 | 0);
  const c = S.center, d = Math.hypot(S.ptr.x - c.x, S.ptr.y - c.y) / Math.max(1, c.s), n = !S.phone && S.ptr.seen ? U.smooth(2.4, 0.5, d) : 0; DRAWN.near += (n - DRAWN.near) * (1 - Math.pow(n > DRAWN.near ? 0.08 : 0.5, dt)); if (calm) return DRAWN.v = rest;
  DRAWN.next -= dt; if (DRAWN.next <= 0) { DRAWN.next = 6 + 9 * ((T * 7.31) % 1); DRAWN.pull = 1; } DRAWN.pull *= Math.pow(0.30, dt);
  const to = DRAWN.down ? 4 : Math.min(4, rest + DRAWN.near + 0.42 * DRAWN.pull); DRAWN.v += (to - DRAWN.v) * (1 - Math.pow(DRAWN.down ? 0.02 : to > DRAWN.v ? 0.05 : 0.4, dt * (DRAWN.down || 1)));   /* (`down`: how firmly it is being pulled in. That begins softly, or all of it would go in the first moment) */ if (Math.abs(to - DRAWN.v) < 0.012) DRAWN.v = to; return DRAWN.v;
};

/* the two in the forum: how far the sheet between them has been drawn to the left one (0), to the right one (2) or to nobody (1). One of them draws at it, as one does who is about to say something, and lets it go again; and after a while
   the other one answers. Whoever points at what somebody has said makes one of them draw; and as long as something is being written the left one holds it */
const TALK = { t: [99, 99], k: [0, 0], n: 0, next: 3.2 }, DRAW = (t) => U.smooth(0, 1.5, t) * (1 - U.smooth(2.0, 4.8, t));
TALK.say = (who, k, hold) => { const t = TALK.t[who]; if (t > 3.4) { TALK.t[who] = 0; TALK.k[who] = k; } else if (hold && t > 1.5) TALK.t[who] = 1.5; TALK.next = Math.max(TALK.next, 4); };
const talking = (S, T, dt, calm) => {
  const q = TALK; if (calm) return 1; q.t[0] += dt; q.t[1] += dt; q.next -= dt; const r = (T * 7.31) % 1; if (q.next <= 0) { const w = q.n++ % 2; q.say(w, 0.62 + 0.38 * r); q.next = w ? 8 + 9 * r : 2.6 + 1.8 * r; }
  return 1 - q.k[0] * DRAW(q.t[0]) + q.k[1] * DRAW(q.t[1]);
};

/* the two stand so far apart that the words have room between their faces, however small the page is; then the page cuts off the backs of their heads */
const apart = (S) => { const p = Math.max(366, S.h * 0.439 / Math.max(1, 1.376 / WIDE(S))); return lens([0, -9.1945, 0.4631], [0, -0.2, 0.149], Math.atan(S.h / 18 / p) * 360 / Math.PI, WIDE(S), 0.1, 60, [0, 0.2556]); };

/* on the wall there are people, side by side under one sheet: seven places, and in the middle one nobody stands. Whatever comes to be read there is said by one of them: the cloth goes in at its mouth, and for as long as a breath takes it has
   a face. The place in the middle is kept for whoever reads: it begins to fill with the first letter that is written, and as long as that line hangs on the wall somebody stands in it. x: where the first of them is, `by`: how many of them to
   one unit; w: how far each has come; t, k: since when it speaks, and how much; `who`: the last one who spoke; `writes`: how much has been written, `mine`: whether it hangs there */
const ROW = { x: -3.477, by: 1 / 1.159, w: new Float32Array(7), t: Array(7).fill(99), k: Array(7).fill(0), who: 2, writes: 0, mine: false, mid: 0, px: (S) => Math.max(S.h * 0.278, S.w / 7.6) };
ROW.say = (i, k) => { if (ROW.t[i] > 3.4) { ROW.t[i] = 0; ROW.k[i] = k; ROW.who = i; } };
/* who says what comes up at this place of the page: whoever stands nearest to it; on a tall page, where one looks along them, any of those who are seen but the last one */
ROW.near = (S, x, n) => { if (TALL(S)) { const l = [1, 2, 4, 5].filter((i) => i !== ROW.who); return l[n % l.length]; } const f = ((x - S.w / 2) / ROW.px(S) - ROW.x) * ROW.by, i = U.clamp(Math.round(f), 0, 6); return i === 3 ? (f < 3 ? 2 : 4) : i; };
/* and where on the page each of them is, for the lamp nobody carries */
ROW.at = (S, i) => { const X = ROW.x + i / ROW.by; return TALL(S) ? [Math.min(0.74, (X + 2.9) / 5.2) * S.w, S.h * 0.2] : [S.w / 2 + X * ROW.px(S), S.h * 0.30]; };
const saying = (S, T, dt, calm) => {
  const q = ROW, rest = TALL(S) ? 0.3 : 0; let sum = 0; for (let i = 0; i < 7; i++) {
    q.t[i] += dt; let w = calm ? 0 : q.k[i] * DRAW(q.t[i]); if (i === 3) { const to = q.mine ? 0.82 : q.writes, d = to - q.mid; q.mid = calm || Math.abs(d) < 0.003 ? to : q.mid + d * (1 - Math.pow(0.14, dt)); w = Math.max(w, q.mid); } else w = rest + (1 - rest) * w; q.w[i] = w; sum += w * (1 + i * 0.37); }
  return sum;
};
const abreast = (S) => lens([0, -9.2945, 0.8141], [0, -0.3, 0.5], Math.atan(S.h / 18 / ROW.px(S)) * 360 / Math.PI, WIDE(S), 0.1, 60, [0, 0.429]);

/* a room: the sheet and, where it has several shapes, their names (`stages`) and which of them it is in at this moment (`stage`); the eye; the lamp somebody has left there; how strong it is (`power`); how its tone is taken (`look`: times, plus; `pale`: from what height on it goes out into the light, down to where, how far);
   what is behind everything (`back`: 1 paper, 0 ink); on a tall page, how far above the foot of the name the cloth has gone out into the light, and over how much of it (`ends`) */
/* (a sheet that hangs flat before the eye reaches over the page on every side: on a page that is higher than wide one stands as near to it as that asks for) */
const FLAT = sight({ eye: [0, -9, 2.2], at: [0, 0, 2.2], fov: 25, keep: 0.3 });
const ROOMS = {
  home: { sheet: 'home', eye: hang, back: 0, front: -0.05 },
  /* a sheet hung up by two nails, and what is on the leaf has come through it. Whenever a leaf is turned a wave goes through the sheet, from the one side to the other */
  book: { sheet: 'book', stages: ['book', 'bookb'], eye: sight({ eye: [0, -5, 1.3], at: [0, 0, 1.3], fov: 25.36, shift: [-0.486, 0.151] }), lamp: (S, x, y) => [-1.0 + 2.2 * x, -1.15 - 0.2 * Math.sin(x * Math.PI), 1.35 + (0.5 - y) * 1.5], aim: (l) => [l[0] * 0.8, 3, l[2] - 0.2], stage: (S, T, dt, calm) => leafed(S, dt, calm) },
  /* on a tall page it hangs above the words, seen a little from the right, and goes away upwards with them. `lies`: where on it the engraving is, from the point that is looked at */
  bookp: { sheet: 'book', stages: ['book', 'bookb'], eye: upper({ eye: [1.0, -4.4, 1.3], at: [0.3351, -1.4746, 1.3], wide: 1.4817, high: 1.603, across: 0.5622, mid: 0.5128 }), follow: 1, lies: [-0.452, -0.403, 0.467, 0.577],
    lamp: (S, x, y) => [-0.62 + 1.2 * x, -1.3, 1.62 - 0.4 * y], aim: (l) => [l[0] * 0.8, 3, l[2] - 0.2], stage: (S, T, dt, calm) => leafed(S, dt, calm) },
  /* two things that have been covered: something tall at the left, that may be somebody, and an armchair at the right. By night the lamp goes from the one to the other with whoever carries it */
  archive: { sheet: 'archive', eye: sight({ eye: [0, -5, 1.3], at: [0, 0, 1.3], fov: 29.3, shift: [0, 0.222] }), floor: 1,
    lamp: (S, x, y) => [-0.4 + 1.3 * x, -2.2 + 0.4 * x, 1.3 - 0.6 * x + (0.5 - y) * 0.9], aim: (l) => [l[0], l[1] + 5, l[2] - 2.2] },
  /* on a tall page one stands beside the tall one, and has it close before one; the chair is far off behind it */
  archivep: { sheet: 'archivep', eye: upper({ eye: [-6.4, -2.6, 0.9], at: [-3.6206, -1.4709, 0.9], wide: 1.18, high: 1.27, across: 0.63, mid: 0.475 }), follow: 1, ends: [50, 96], floor: 1, lamp: (S, x, y) => [-1.12 + 0.36 * x, -1.3 + 0.3 * x, 1.75 - 0.5 * y], aim: (l) => [l[0] + 1.5, l[1] + 3, l[2] - 1.5] },
  /* somebody stands beside somebody, as far as the wall goes, and they hold the sheet up between them. By night the lamp goes along them with whoever carries it, from the one to the next; or it is with the one who speaks */
  wall: { sheet: 'wall', stages: ['wall', 'wallb'], row: ROW, stage: saying, eye: abreast, look: [1.3, -0.13], pale: [0.02, -0.29, 0.88],
    lamp: (S, x, y) => { const e = abreast(S), d = e.ray(x, y), t = (-1.2 - e.eye[1]) / d[1]; return [e.eye[0] + d[0] * t, -1.2, U.clamp(e.eye[2] + d[2] * t, 0.02, 1.2)]; }, aim: (l) => [l[0], 1, l[2] - 0.3] },
  /* on a tall page one stands at the end of them and looks along their faces, against the light */
  wallp: { sheet: 'wallp', stages: ['wallp', 'wallpb'], row: ROW, stage: saying, eye: upper({ eye: [-4.6294, -2.2973, 0.6093], at: [-1.17, -0.3, 0.4], wide: 1.6957, high: 1.8304, across: 0.359, mid: 0.4513 }), follow: 1, ends: [72, 84], look: [1.3, -0.10], pale: [0.06, -0.36, 0.85],
    lamp: (S, x, y) => [-2.6 + 5.2 * x, -1.05, 0.95 - 1.6 * U.clamp(y, 0, 0.5)], aim: (l) => [l[0] - 0.15, 1, l[2] - 0.3] },
  /* two people face to face under one sheet, and both have it in their mouths. What is said lies on it, between them (`trace`: how much of it is left to see where one scrolls, by day) */
  forum: { sheet: 'forum', trace: 0.08, stages: ['forumb', 'forum', 'forumc'], eye: apart, stage: talking, calm: (r, d, n) => (r.name ? CALM(r) : [16 - 8 * n, 56 + 34 * n]),
    lamp: (S, x, y) => [(x - 0.5) * 1.1, -0.62, 0.45 + (0.5 - y) * 0.5], aim: (l) => [l[0], 1, l[2] - 0.35] },
  /* on a tall page one stands behind the shoulder of the one and has the face of the other before one */
  forump: { sheet: 'forump', stages: ['forumpb', 'forump', 'forumpc'], eye: upper({ eye: [7.0748, -5.7275, 0.8778], at: [0, -0.2, 0.25], wide: 2.364, high: 2.552, across: 0.53, mid: 0.435 }), follow: 1, ends: [50, 96], stage: talking,
    lamp: (S, x, y) => [-0.62 + 0.7 * x, -0.72, 0.62 - 0.4 * y], aim: (l) => [l[0] - 0.4, 1, l[2] - 0.3] },
  /* two grand pianos, one on top of the other, and nobody has seen them for years. What plays is under the sheet, and it breathes while it plays. All of it stands at the right edge of the page, however wide that is, and the upper hem of the sheet is beyond the page */
  music: { sheet: 'music', eye: either((S) => { const a = WIDE(S), k = Math.max(1, 1.6 / a * 0.9); return lens([0.7, -5, 3.1], [0.7, 0, 3.1], 2 * Math.atan(Math.tan(35.238 * Math.PI / 360) * k) * 180 / Math.PI, a, 0.1, 60, [1.9277 * 1.6 / a - 1, 1.4044 / k]); }, upper({ eye: [2.7, -4.2, 2.4], at: [1.2591, -1.5687, 2.4], wide: 1.1607, high: 1.18, across: 0.8318, mid: -0.222 })), follow: 1, ends: [40, 100], floor: 1, plays: [1.0, 0.7, 0.1], calm: (r) => (r.k === 'deck' ? [12, 38] : CALM(r)),
    lamp: (S, x, y) => (TALL(S) ? [0.95 - 1.1 * (1 - x), -0.8, 1.42 + (0.5 - y) * 0.3] : [-0.75 + 1.7 * x, -1.8 + 0.9 * x, 1.7 - 0.25 * x + (0.5 - y) * 0.7]), aim: (l) => [l[0] + 0.3, l[1] + 3, l[2] - 1.6] },
  /* a hole in the floor, and the sheet that lay over it is being drawn into it. It gives a little whenever it is pulled, and more of it goes when somebody comes near; who goes down goes with it. By night the lamp is held to one side: each fold
     that runs into the hole has a light flank and a dark one, the far rim is lit, and the hole itself is not (and the lamp looks midway between the edges of the page: what it does
     not see has no shadow) */
  descent: { sheet: 'descent1', stages: ['descent0', 'descent0h', 'descent1', 'descent1h', 'descent2'], hole: [0, 0, 0.468, 0.11], back: 0, floor: 1, eye: either(sight({ eye: [0, -1.910, 10.813], at: [0, 0, -0.02], fov: 16.23 }), sight({ eye: [0, -1.910, 10.813], at: [0, 0, -0.02], fov: 16.23, keep: 0.37 })),
    lamp: (S, x, y) => [-2.3 + 1.6 * x, 1.4 - y, 1.05], aim: (l) => [l[0] + 0.04 + 0.12 * l[0] ** 2, l[1] - 0.04 - 0.28 * l[1] ** 2, l[2] - 1], power: 3.8, stage: (S, T, dt, calm) => drawn(S, T, dt, calm), calm: (r, dusk) => (r.name ? (dusk ? null : [0, 26]) : CALM(r)) },
  /* a picture that has the whole page: a chamber of the descent, or one that is opened in the forum */
  shown: { sheet: 'taut', eye: FLAT, lamp: beside, aim: (l) => [l[0], 3, l[2] - 0.1], get power() { return 1.05 * HELD.k * (HELD.far * HELD.far + 0.18) / 1.5; }, calm: (r, dusk) => (dusk && r.name ? (r.name === 'seal' ? [0, 34] : null) : r.k === 'note' ? [14, 180] : CALM(r)) },
  /* the site's eye is the head under the sheet: it stands where that eye is and is as large, it draws the cloth in when the lids open, and it turns towards whoever is there. Each letter is a breath */
  gate: { sheet: 'gate', stages: ['gate', 'gateb', 'gatec'], eye: () => VEILED.lens, floor: 0,
    /* a lamp straight before it would take its face away: when the light goes from one side of it to the other it goes over the crown */
    lamp: (S, x, y) => { const u = (x - 0.5) * 2.6; return [u, -1.42 + 0.3 * VEILED.near, 0.62 + (0.5 - y) * 0.7 + 1.05 * Math.exp(-u * u * 7)]; }, aim: () => [0, -0.2, 0.3], calm: (r, dusk) => (r.name ? (dusk && r.name !== 'seal' ? null : [0, 30]) : r.k === 'eye' || r.k === 'line' ? null : [4, 90]), stage: face },
  /* and when it is pulled away there is nobody. The desk lies on what is left, and by night the lamp stands on the other side of the page, not on the words */
  desk: { sheet: 'taut', eye: FLAT, lamp: (S, x, y) => [(TALL(S) ? -1.6 : 1.3) + 0.5 * (x - 0.5), -1.5, 2.9 + 0.3 * (0.5 - y)], aim: (l) => [l[0], 3, l[2] - 0.1] },
};

/* whoever leaves the archive and comes back finds the tall one a pace nearer; and the next time it stands where it always stood */
ROOMS.archiveb = Object.assign({}, ROOMS.archive, { sheet: 'archiveb' }); ROOMS.archivebp = Object.assign({}, ROOMS.archivep, { sheet: 'archivebp', lamp: (S, x, y) => [-1.18 + 0.3 * x, -1.95 + 0.3 * x, 1.75 - 0.5 * y] }); const NEARER = { on: false };

/* whether somebody has opened a picture, and it has the page to itself */
const opened = () => V.pictures.some((p) => p.kind === 'viewer' && p.going >= 0);
/* which of them this page is */
const roomOf = (S) => { if (!S.route) return 'home'; if (S.route === 'descent' && S.chamber) return 'shown'; if (S.route === 'gate' && V.gate.step() === 'desk') return 'desk'; if (S.route === 'forum' && TALL(S) && !opened()) return 'forump'; if (S.route === 'wall' && TALL(S)) return 'wallp'; if (S.route === 'book' && TALL(S) && !opened()) return 'bookp'; if (opened()) return 'shown'; return S.route === 'archive' ? 'archive' + (NEARER.on ? 'b' : '') + (TALL(S) ? 'p' : '') : ROOMS[S.route] ? S.route : 'home'; };
