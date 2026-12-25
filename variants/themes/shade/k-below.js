/* what lies under the sheet where the descent has led to: eight chambers and an end. In each there is a picture of the site's, and a gesture is asked for; here is said what the cloth makes of both. Round what lies there the
   cloth has sunk in and has taken the dark, and where it touches it has stayed light (b-ink.js, PRINT_FS); and there is a light that goes with the gesture.
   Three things the site's pictures cannot show under a sheet, and they are drawn here: a serpent that is round and has a head, what is written on the tablet, and whoever kneels at the edge of the sky.
   What is drawn has three colours: red is what lies under the cloth, green is ink on it, blue is where it is clean */
const mixed = (a, b, t) => a + (b - a) * U.clamp(t, 0, 1);

/* ---------- the serpent ---------- */
/* It is a string of balls, large ones and small ones, each seen as it lies in space: a ring that lies flat before the eye, a little from above. x: the sheet that is drawn on; cx cy rx ry the ring on it; from, to: where the tail ends
   and where the neck does, as angles that go round with the clock, 0 at the right; `open`: how far the jaws are apart; `sway`: how the body winds; `fat`: how thick it is, for on a small page it must be seen as well */
const BALL = (() => { let cv = null; return () => { if (cv) return cv; cv = U.canvas(64, 64); const x = U.ctx(cv), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); for (let i = 0; i <= 10; i++) { const r = i / 10; g.addColorStop(r, 'rgb(' + Math.round(255 * Math.pow(Math.max(0, 1 - r * r), 0.42)) + ',0,0)'); } x.fillStyle = g; x.beginPath(); x.arc(32, 32, 32, 0, 7); x.fill(); return cv; }; })();
function serpent(x, cx, cy, rx, ry, from, to, open, sway, fat) {
  const e = ry / rx, up = Math.sqrt(1 - e * e), near = (a) => 1 + 0.15 * Math.sin(a), R = 0.058 * rx * fat, L = 0.42 * rx * Math.sqrt(fat), span = to - from, ball = BALL(), plain = () => x.setTransform(1, 0, 0, 1, 0, 0);
  /* a place that is so far along the ring from a, aside of it and above it; and a ball there */
  const at = (a, along, side, high) => { const c = Math.cos(a), s = Math.sin(a), k = near(a); return [cx + rx * c + (-s * along + c * side) * k, cy + ry * s + (c * along + s * side) * k * e - high * k * up]; };
  const put = (p, a, d, w, h) => { const c = Math.cos(a), s = Math.sin(a), k = near(a); let A = 0, B = 0, C = 0; for (const [m, n] of [[-s * d, c * d * e], [c * w, s * w * e], [0, -h * up]]) { A += m * m; B += m * n; C += n * n; } const l = Math.sqrt(A) || 1e-3, m = B / l, n = Math.sqrt(Math.max(1e-3, C - m * m)); x.setTransform(l * k, m * k, 0, n * k, p[0], p[1]); x.drawImage(ball, -1, -1, 2, 2); };
  /* what is still open of the ring is a thread, on the cloth for a while and under it for a while */
  const a = to + 0.20; plain(); x.strokeStyle = '#e60000'; x.lineCap = 'round'; for (let b = from + Math.PI * 2 - 0.10, end = to + 0.66; b > end; b -= 0.088) { const p = at(b, 0, 0, 0), q = at(b - 0.050, 0, 0, 0), m = at(b - 0.025, 0, 0, 0.6); x.lineWidth = 0.021 * rx * fat * near(b); x.beginPath(); x.moveTo(p[0], p[1]); x.quadraticCurveTo(m[0], m[1], q[0], q[1]); x.stroke(); }
  /* the tail is a little off the ground, where the jaws can take it */
  const thick = (u) => R * (0.2 + 0.8 * Math.pow(U.smooth(0, 0.42, u), 0.8)) * (1 - 0.24 * U.smooth(0.86, 1, u)), wave = (u) => sway * R * 0.7 * Math.sin(u * 15 - 1) * U.smooth(0, 0.2, u) * U.smooth(1, 0.8, u), lift = (u) => thick(u) + R * 1.1 * U.smooth(0.10, 0, u);
  x.globalCompositeOperation = 'lighten'; const n = Math.ceil(span * rx / 2.2); for (let i = 0; i <= n; i++) { const u = i / n, r = thick(u), b = from + span * u; put(at(b, 0, wave(u), lift(u)), b, r, r, r); }
  /* the head: a skull with its upper jaw, and the lower one that hangs from it. [how far along, how wide, how high, how far above the neck] */
  const h0 = thick(1), rise = Math.tan(open * 0.20), fall = Math.tan(open * 0.44), hinge = 0.30, base = at(to, 0, 0, h0 * 1.1), o = at(a, 0, 0, 0), go = (u, side, high) => { const p = at(a, u * L, side * L, high * L); return [base[0] + p[0] - o[0], base[1] + p[1] - o[1]]; };
  const bone = (l, tilt) => { for (let i = 0; i + 1 < l.length; i++) for (let j = 0; j < 9; j++) { const t = j / 9, q = l[i].map((v, k) => v + (l[i + 1][k] - v) * t); put(go(q[0], 0, q[3] + Math.max(0, q[0] - hinge) * tilt), a, L * 0.05, q[1] * L, q[2] * L); } };
  bone([[0, 0.115, 0.115, 0], [0.16, 0.17, 0.13, 0.025], [0.32, 0.21, 0.145, 0.05], [0.48, 0.20, 0.135, 0.06], [0.66, 0.16, 0.105, 0.055], [0.84, 0.115, 0.075, 0.045], [0.97, 0.075, 0.05, 0.03]], rise);
  bone([[0.10, 0.12, 0.09, -0.05], [0.30, 0.17, 0.08, -0.09], [0.55, 0.14, 0.066, -0.10], [0.78, 0.105, 0.056, -0.095], [0.90, 0.07, 0.045, -0.085]], -fall);
  if (open > 0.3) for (const s of [-1, 1]) for (let i = 0; i < 7; i++) { const t = i / 7, w = (0.026 * (1 - t) + 0.006) * L; put(go(0.86 - 0.03 * t, s * 0.05, 0.02 + (0.86 - hinge) * rise - 0.15 * open * t), a, w, w, w); }
  /* what goes along its back, and its eyes: those one sees from here */
  plain(); x.globalCompositeOperation = 'lighter'; x.lineJoin = 'round'; x.strokeStyle = x.fillStyle = '#00f000'; const m = Math.round(span * rx / (R * 1.5)); for (let i = 1, p = null; i < m; i++) { const u = i / m, q = at(from + span * u, 0, wave(u), lift(u) + thick(u) * (0.14 + (i % 2 ? 0.40 : -0.40))); if (p) { x.lineWidth = thick(u) * 0.42; x.beginPath(); x.moveTo(p[0], p[1]); x.lineTo(q[0], q[1]); x.stroke(); } p = q; }
  for (const s of [-1, 1]) if (s * Math.sin(a) > -0.14) { const p = go(0.56, s * 0.14, 0.115 + (0.56 - hinge) * rise), r = L * 0.05 * near(a); x.beginPath(); x.ellipse(p[0], p[1], r * 1.25, r, 0, 0, 7); x.fill(); }
  x.globalCompositeOperation = 'source-over';
}

/* ---------- what is written on the tablet ---------- */
/* as it stands in the pavement; on a small page as much of it as can still be read there. t: how much of it has been struck free; until then there is no more than a trace of it */
const WRITTEN = [['DEUS OMNIUM CREATOR', 'SECUM DEUM FECIT', 'VISIBILEM ET HUNC', 'FECIT PRIMUM ET SOLUM', 'QUO OBLECTATUS EST ET', 'VALDE AMAVIT PROPRIUM', 'FILIUM QUI APPELLATUR', 'SANCTUM VERBUM'], ['DEUS OMNIUM', 'CREATOR', 'SECUM DEUM', 'FECIT']];
function inscription(x, w, h, t, few) {
  const l = WRITTEN[few ? 1 : 0], all = l.join('').length, line = h / (l.length + 0.35), font = (z) => 'bold ' + z + 'px "v-text",Georgia,serif', widest = (z) => { x.font = font(z); return Math.max(...l.map((q) => [...q].reduce((n, c) => n + x.measureText(c).width, 0))); }; let z = line * 0.98; z = Math.min(z, z * w * 0.95 / widest(z));
  for (let i = 0; i < 6; i++) { x.fillStyle = 'rgba(0,0,255,' + (0.10 + 0.16 * t).toFixed(3) + ')'; x.fillRect(i * w * 0.012, i * h * 0.014, w * (1 - 0.024 * i), h * (1 - 0.028 * i)); }
  x.globalCompositeOperation = 'lighter'; x.font = font(z); x.textBaseline = 'alphabetic'; let n = 0; const space = (w * 0.95 - widest(z)) / 21; x.font = font(z); l.forEach((q, i) => { let X = w * 0.03; for (const c of q) { const k = 0.37 + 0.63 * U.clamp(t * (all + 3) - n, 0, 1); n++; x.fillStyle = 'rgba(0,255,0,' + k.toFixed(3) + ')'; x.fillText(c, X, line * (i + 0.93)); X += x.measureText(c).width + space; } });
  x.globalCompositeOperation = 'source-over';
}

/* ---------- whoever kneels at the edge of the sky ---------- */
/* He lies there as a body lies under a sheet, before all the lines of the engraving: his head and his hand are on the other side already. In sixths of a point of the site's picture, from its place (0, 190) on */
const PILGRIM = { at: [90, 60, 1350, 900],
  /* cloak and feet; the sleeve in front; the hand that has gone through, and its arm; head and neck; the crook of the staff. And where the engraving has his head, a little higher: there it is dark */
  was: [330, 296],
  parts: ['M462 588C500 520 560 452 628 416C676 392 752 402 812 432C884 470 924 548 978 606C1010 640 1050 654 1108 656L1232 650C1268 642 1294 640 1312 654L1404 744C1398 764 1368 768 1346 758L1262 688C1230 700 1204 732 1172 768C1132 812 1070 842 984 848L930 846C948 870 968 892 966 908C960 932 926 938 908 926L838 846C822 884 764 936 696 946C640 944 566 900 510 884C506 820 524 748 552 694C528 660 496 640 462 588Z', 'M440 604C392 634 330 668 296 716C268 748 232 778 222 806C246 812 262 806 284 800C316 806 342 822 392 826C452 826 506 790 544 716C530 660 492 628 440 604Z',
    'M448 262C446 236 454 214 446 182C444 160 438 132 428 116C418 110 410 118 412 134L414 158C408 134 398 108 386 100C374 98 368 106 374 122L384 160C374 140 360 118 348 114C338 114 334 122 340 134L362 182C348 184 336 184 324 190C314 198 320 208 334 210C356 212 380 236 404 262Z', 'M392 256L456 250C478 300 490 380 492 470L436 440C430 380 416 318 392 256Z', 'M322 358C338 336 378 328 412 342C442 356 458 388 456 426C454 452 448 472 448 486C458 506 482 530 512 540L520 640C470 640 420 624 384 590C368 600 344 606 322 600C292 590 268 562 262 528C258 502 268 480 286 466L295 459L285 451L292 444L283 437C285 431 281 429 273 426L265 417L298 393C298 381 308 368 322 358Z', 'M216 780C196 764 170 752 150 736C130 718 124 694 142 688C160 682 176 692 174 706C164 700 152 700 152 710C164 732 200 744 230 760Z'],
  folds: ['M640 430C720 520 820 560 930 700', 'M612 470C680 540 760 580 838 690', 'M590 520C626 570 676 590 716 640', 'M716 420C800 470 880 560 946 660', 'M560 716C604 700 640 676 668 650', 'M720 780C770 770 810 780 838 836', 'M600 868C660 860 690 830 720 786', 'M980 846C1000 780 1040 720 1104 664', 'M340 700C390 690 440 700 486 720', 'M370 760C420 768 460 762 498 744', 'M1262 688L1312 660', 'M304 391L340 396', 'M320 412L332 413', 'M392 410C406 406 410 422 402 434C396 442 388 440 386 432', 'M382 446C368 458 348 460 334 456C318 452 306 456 299 464', 'M306 484C290 512 290 540 304 566', 'M334 480C322 512 324 546 336 580', 'M362 472C354 506 358 542 370 574', 'M332 368C362 356 398 364 422 392', 'M342 386C368 376 394 382 412 400', 'M436 402C442 426 440 446 434 466', 'M412 342C442 356 458 388 456 426C454 452 448 472 448 486', 'M452 484C446 530 424 574 396 612', 'M500 536C494 570 480 600 462 628'] };
function pilgrim(x, k) {
  const P = PILGRIM, p = P.parts.map((d) => new Path2D(d)); x.setTransform(k, 0, 0, k, -P.at[0] * k, -P.at[1] * k); x.lineJoin = x.lineCap = 'round';
  for (const r of [96, 80, 60]) { x.fillStyle = 'rgba(0,255,0,0.55)'; x.beginPath(); x.ellipse(P.was[0], P.was[1], r, r * 0.66, 0, 0, 7); x.fill(); }
  for (const [w, a] of [[74, 0.24], [54, 0.4], [34, 0.75]]) { x.strokeStyle = 'rgba(0,255,0,' + a + ')'; x.lineWidth = w; for (const q of p) x.stroke(q); }
  x.fillStyle = 'rgb(255,0,90)'; for (const q of p) x.fill(q); x.globalCompositeOperation = 'lighter'; x.strokeStyle = '#00d000'; x.lineWidth = 10; for (const d of P.folds) x.stroke(new Path2D(d)); x.globalCompositeOperation = 'source-over'; x.setTransform(1, 0, 0, 1, 0, 0);
}

/* ---------- the chambers ---------- */
/* t: how far the gesture has gone; q: what else there is to know: { tall: the site has cut the picture for a page that is higher than wide, flash: a blow, 1 to 0, a: the picture on the page, b: the second one }. What each says of itself:
     field   where the cloth lies flat and has taken the dark: its middle and how far it reaches, in parts of the picture
     stain   how dark it is round what lies there, and in the shadows of that itself
     pool    the light that goes with the gesture: its middle, how far it is full, in parts of the picture's width; and how dark it is outside of it
     glow    a small light: where, how wide in points of the page, how strong, and whether it is behind the cloth (nothing) or falls on what lies there (1)
     lamp    by night: where on the picture it is held, how far off the cloth, how strong
     tone    from which of the picture's greys on there is anything, and over how many of them it becomes light
     high, fine   how far what lies there stands out, and how fine it is;  worn: how broad a border of the picture has been worn off;  less: how much of it has gone
     shut    by day the φ in the corner of the page is light as soon as the dark outside of the pool has come as far as there   */
const BELOW = {
  /* she looks up at the serpent, and while it closes its ring she goes into the dark */
  ouroboros: (t, q) => ({ field: q.tall ? [0.5, 0.42, 0.78, 0.66] : [0.47, 0.36, 0.66, 0.62], stain: [mixed(0.46, 0.76, t), mixed(0.6, 0.92, t)], less: 0.6 * t, lamp: q.tall ? [0.42, 0.24, 1.7, mixed(1.1, 1.3, t)] : [0.2, 0, 1.9, mixed(1, 1.2, t)] }),
  /* there is a light in the gap, and the nearer the two come to each other the smaller it is and the brighter */
  hands: (t, q) => { const d = q.b ? Math.max(0, q.b.x - q.a.x) : 0; return { field: [0.5, 0.5, 0.6, 0.86], stain: [mixed(0.5, 0.74, t), mixed(0.6, 0.9, t)], glow: [q.gap[0], q.gap[1], 15 + 0.17 * d + 120 * q.flash, mixed(0.75, 1, t)], lamp: [0.42, 0.1, 1.7, mixed(0.9, 1.2, t)] }; },
  /* the light falls on his head first (on a tall page there is much cloth above him, and that is not what is to be lit) */
  scholar: (t, q) => { const e = Math.pow(t, 0.7); return { field: [0.5, 0.5, 0.6, 0.6], stain: [mixed(0.6, 0.86, t), mixed(0.72, 0.95, t)], pool: [0.62, 0.34, mixed(0.12, 0.9, e), 0.52], lamp: [...(q.tall ? [mixed(0.6, 0.5, e), 0.3] : [mixed(0.5, 0.36, e), 0.1]), mixed(1.2, 2.1, e), mixed(0.6, 1.3, e)] }; },
  tablet: (t, q) => ({ field: [0.5, 0.5, 0.62, 0.6], stain: [mixed(0.5, 0.78, t), mixed(0.4, 1, t)], pool: [0.84, 0.62, 0.16 + 0.95 * t + 0.2 * q.flash, 0.45], lamp: [mixed(0.62, 0.3, t), 0.2, mixed(1.3, 1.9, t), 1 + 0.1 * t + 0.5 * q.flash], fine: -0.5, high: 0.5, tone: [0.18, 0.62] }),
  /* the wheel has the light, and what the floor has round it has not */
  fortune: (t) => ({ field: [0.5, 0.5, 0.6, 0.6], stain: [mixed(0.55, 0.78, t), mixed(0.7, 0.95, t)], pool: [0.5, 0.49, 0.345, 0.72], lamp: [0.3, 0.12, 1.9, mixed(1, 1.1, t)], fine: -0.5, high: 0.6, tone: [0.18, 0.62] }),
  veil: (t) => ({ field: [0.5, 0.5, 0.66, 0.6], stain: [mixed(0.48, 0.74, t), mixed(0.6, 0.95, t)], lamp: [0.2, 0.1, 1.9, mixed(1, 1.1, t)], fine: -0.2, high: mixed(1, 0.7, t), tone: [0.08, mixed(0.6, 0.8, t)] }),
  /* whatever light there is comes out of the flask. By night it has the light of the lamp to itself: whoever kneels before it, and the room, have only what it leaves them, or all of it would be one light */
  alchemist: (t, q) => { const [u, v] = q.tall ? [0.686, 0.649] : [0.672, 0.571]; return { field: [0.5, 0.5, 0.6, 0.6], stain: [mixed(0.55, 0.82, t), mixed(0.7, 0.92, t)], pool: [u, v, 0.2 + 0.6 * t + 0.42 * q.flash, 0.55], glow: [u, v, 30 + 8 * t + 76 * q.flash, 1.7, 1], lamp: [u - 0.12, v - 0.16, mixed(0.9, 1.9, t) + 0.5 * q.flash, mixed(0.6, 0.38, t) + 0.25 * q.flash], fine: -0.4, high: 0.6, tone: [0.05, 0.78] }; },
  /* it is a long way to the other side, and one sees from the first moment on that one is on it: the light runs ahead of the hand (e) */
  sky: (t) => { const e = Math.sqrt(t); return { field: [0.5, 0.5, 0.6, 0.6], stain: [mixed(0.6, 0.82, t), mixed(0.8, 1, t)], pool: [0.13, 0.68, mixed(0.2, 1, e), 0.45], worn: 0.2, tone: [0.1, 0.55], lamp: [mixed(0.02, 0.16, t), mixed(0.5, 0.2, t), mixed(1.3, 1.9, t), mixed(1, 1.35, e)] }; },
  /* a picture that somebody opens elsewhere in the house lies there as these do, and asks for nothing; by night one has the lamp in one's own hand */
  opened: () => ({ field: [0.5, 0.5, 0.6, 0.66], stain: [0.5, 0.74], fine: -0.4, high: 0.7 }),
  /* and the end is a picture of nothing: one is at the bottom, and what light there still is comes from a hole that closes */
  ending: (t) => ({ field: [0.5, 0.5, 4, 4], stain: [0, 0], less: 1, pool: [0.5, 0.5, mixed(0.36, 0, t), 1], lamp: [0.5, 0.42, 1.9, 1], shut: true }),
};

/* on a page that is higher than wide the site cuts three of them where the page ends: there the whole of the desk is seen, whoever kneels at the edge of the sky has his face on the page, and whoever kneels before the flask is nearer */
const LAID = {
  scholar: (b, S) => { const w = Math.min(b.w, S.w * 1.1), h = b.h * w / b.w; return { x: -0.05 * w, y: b.y + (b.h - h) / 2, w, h }; },
  alchemist: (b, S) => { const w = b.w * 1.2, h = b.h * 1.2; return { x: S.w - 0.98 * w, y: b.y + (b.h - h) * 0.6, w, h }; },
  sky: (b) => ({ x: Math.max(b.x, 18 - 0.098 * b.w), y: b.y, w: b.w, h: b.h }),
};
const laid = (id, b, S) => (LAID[id] && S.vh > S.w * 1.1 ? LAID[id](b, S) : b);
/* the ring the serpent lies in, where the picture is in the box b: its middle, and how far it reaches to the side and up */
const ringIn = (b, tall) => { const rx = b.w * (tall ? 0.36 : 0.27); return [b.x + b.w * (tall ? 0.483 : 0.355), b.y + b.h * (tall ? 0.098 : 0.119), rx, Math.min(rx * 0.37, tall ? 50 : 132)]; };

/* ---------- what is under the sheet now ---------- */
function Below(V, G) {
  const S = V.S, gl = G.gl, cv = U.canvas(8, 8), x = U.ctx(cv); let tex = null, size = '', sent = 0, sig = '', at = -1e9, box = null, who = '', step = 0, blow = 9, done = 0, from = null, press = { k: 0, x: 0, y: 0 }, T = 0;
  /* the sheet that is drawn on here, sent to the graphics card again whenever it is another one than before */
  function send(w, h, draw) {
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-over'; x.fillStyle = '#000'; x.fillRect(0, 0, w, h); draw(x, w, h);
    if (size !== w + 'x' + h) { if (tex) gl.deleteTexture(tex); tex = G.tex(0, 0, { src: cv, mip: true }); size = w + 'x' + h; } else { gl.bindTexture(gl.TEXTURE_2D, tex); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, cv); gl.generateMipmap(gl.TEXTURE_2D); } sent++;
  }
  const swell = (s, long) => (s < 0 ? 0 : s < 0.09 ? s / 0.09 : Math.pow(Math.max(0, 1 - (s - 0.09) / long), 2));
  return {
    /* for one step of time, with the picture that lies there: what the renderer is told, or null where there is none. `now`: milliseconds; still: nothing moves by itself */
    now(a, b, now, dt, still) {
      const id = S.chamber || (a && a.kind === 'viewer' ? 'opened' : who), say = BELOW[id]; if (!say || !a) { who = ''; return null; } const t = id === 'ending' ? U.clamp((a.gain - 0.25) / 1.05, 0, 1) : S.gesture, tall = S.vh > S.w * 1.1, root = V.find('.chamber-root')[0], q = root ? +root.dataset.progress || 0 : 0; T += still ? 0 : dt; if (who !== id) { who = id; step = q; blow = 9; done = 0; sig = ''; from = null; press.k = 0; }
      /* a hand that lies on the cloth presses it in; that of whoever shows how it is done does it as well. And a blow that has counted runs out through the cloth, from where it fell */
      const hand = S.ghost && S.ghost.down ? S.ghost : S.ptr.down ? S.ptr : null; if (hand) { press.x = hand.x; press.y = hand.y; } press.k = still ? 0 : press.k + ((hand ? 1 : 0) - press.k) * (1 - Math.pow(hand ? 0.0004 : 0.02, dt)); if (press.k < 0.01) press.k = 0;
      const struck = (id === 'tablet' || id === 'alchemist') && q > step + 0.02; step = q; blow += dt; if (struck) { blow = 0; from = S.ptr.seen && S.ptr.down ? [S.ptr.x, S.ptr.y] : null; } if (t > 0.998 && !done && id !== 'ending') { done = 1; blow = 0; from = null; } const flash = still ? 0 : swell(blow, 0.8), u = U.smooth(0, 1, a.k), B = laid(id, a.box, S), gap = root && root.dataset.gap ? root.dataset.gap.split(',').map(Number) : null;
      const r = say(t, { tall, flash, a: B, b: b && b.box, gap: gap ? [gap[0], gap[1] + S.oy] : [B.x + B.w / 2, B.y + B.h / 2] }), place = (z) => [B.x + B.w * z[0], B.y + B.h * z[1]], size0 = Math.sqrt(B.w * B.h), part = 1 - (r.less || 0), out = { on: u, prints: [], field: null, lamp: null, shut: false };
      const lies = (p, tex, box, k, z, own) => { const m = Math.sqrt(box.w * box.h); out.prints.push({ tex, box, up: u * k, high: (10 + 0.075 * m) * 0.6 * (r.high || 1), fine: Math.log2(Math.max(0.55, m / 620)) + (z || 0), k: u * k, lo: own ? 0.15 : r.tone ? r.tone[0] : 0.06, span: own ? 0.4 : r.tone ? r.tone[1] : 0.52, bend: own ? 0.003 : 0.005, clip: null, worn: own ? 2 : (r.worn || 0.12) * Math.min(box.w, box.h), v: own ? 0 : p.version, own, p }); };
      lies(a, G.picture(a, 7, { mono: true }), B, part, r.fine); if (b && id !== 'ouroboros') lies(b, G.picture(b, 8, { mono: true }), b.box, 1, r.fine);
      /* what is drawn here: no more than eleven times a second, and only when it has changed */
      const own = (box, key, draw, px) => { const w = Math.round(box.w * px), h = Math.round(box.h * px); if (key + w !== sig && (still || now - at > 88 || !sig)) { sig = key + w; at = now; send(w, h, draw); } lies(a, tex, box, 1, 0, true); return box; };
      if (id === 'ouroboros') {
        const [cx, cy, rx, ry] = ringIn(B, tall), w = 2.34 * rx, h = 2 * ry + 0.56 * rx, tail = 0.42 * Math.PI, bite = U.smooth(0.93, 1, t), to = 1.32 * Math.PI + (1.10 * Math.PI - 0.47) * t + (still ? 0 : 0.045 * Math.sin(T * 1.1) * (1 - t));
        own({ x: cx - w / 2, y: cy - h / 2, w, h }, 's' + to.toFixed(3) + bite.toFixed(2), (x, W, H) => { const k = W / w; serpent(x, W / 2, H / 2, rx * k, ry * k, tail, to, (0.82 + 0.18 * Math.sin(T * 1.1)) * (1 - 0.9 * bite), Math.sin(to * 5), tall ? 1.45 : 1); }, Math.min(1.25, S.px));
      } else if (id === 'tablet') own({ x: B.x + B.w * 0.731, y: B.y + B.h * 0.549, w: B.w * 0.217, h: B.h * 0.162 }, 'w' + t.toFixed(3), (x, W, H) => inscription(x, W, H, t, S.phone || B.w < 560), S.px);
      else if (id === 'sky') { const k = B.w / 448 / 6, P = PILGRIM.at; own({ x: B.x + P[0] * k, y: B.y + 190 * k * 6 + P[1] * k, w: P[2] * k, h: P[3] * k }, 'p', (x, W) => pilgrim(x, W / P[2]), Math.min(1.25, S.px)); }
      const f = r.field, [X, Y] = place(f), pool = r.pool ? [...place(r.pool), Math.max(1, r.pool[2] * B.w), r.pool[3] * u] : [0, 0, 1, 0], g = r.glow, [gx, gy] = g ? (id === 'hands' ? g : place(g)) : [0, 0], wave = blow < 0.95 && !still, c = from || (r.pool ? pool : [X, Y]);
      out.field = { at: [X, Y, f[2] * B.w, f[3] * B.h], flat: 0.72 * u, stain: [r.stain[0], r.stain[1], u, (g && g[4]) || 0], pool, glow: g ? [gx, gy, g[2] * (S.phone ? 0.6 : 1), g[3] * u] : [0, 0, 1, 0], dent: wave ? [c[0], c[1], 20 + 760 * blow, 1.15 * Math.pow(1 - blow / 0.95, 1.5)] : press.k ? [press.x, press.y, 0, -0.95 * press.k] : null, wide: wave ? 52 : S.phone ? 40 : 58 };
      { const c = S.corner; out.shut = !!r.shut && 1.55 * pool[2] < Math.hypot(pool[0] - c.x - c.s / 2, pool[1] - c.y - c.s / 2); } if (r.lamp) out.lamp = { x: place(r.lamp)[0], y: place(r.lamp)[1], far: r.lamp[2] * size0 / 960, k: r.lamp[3] }; const o = out.prints.find((p) => p.own); out.drawn = sent; out.where = o ? [o.box.x - 40, o.box.y - 40, o.box.x + o.box.w + 40, o.box.y + o.box.h + 40] : null; return out;
    },
    /* where on the page a place of the picture is. For the serpent that is its ring, as high above the ground as the middle of its body */
    spot(p, u, v) { const b = laid(S.chamber, p.box, S); if (S.chamber !== 'ouroboros') return [b.x + b.w * u, b.y + b.h * v]; const [cx, cy, rx, ry] = ringIn(b, S.vh > S.w * 1.1); return [cx, cy - 0.06 * rx, rx, ry]; },
    end() { if (tex) gl.deleteTexture(tex); tex = null; },
  };
}
