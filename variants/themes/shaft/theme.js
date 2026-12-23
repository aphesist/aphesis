/* uses: ink, pen */
/* shaft: the same hand as the city's, on toned paper, with white let in where the light falls. There is one place, and
   everything in it is above or below everything else. */
const RED = '#f93a0c';
const LOOK = { paper: U.rgb('#e9e8e3'), tone: U.rgb('#6f6e6b'), ink: U.rgb('#0b0a0c'), accent: U.rgb(RED), nightPaper: U.rgb('#070708'), nightInk: U.rgb('#dedbd1'), nightAccent: U.rgb('#ff4a14'), grey: 0.6, weight: 6.2, scratch: 1.1, gouache: 1, wash: 1 };

const wear = (() => {
  const r = A.rng(23); let b = '', w = '';
  for (let i = 0; i < 40; i++) { const x = 170 + r() * 660, y = 150 + r() * 800, l = 14 + Math.pow(r(), 2.4) * 170; b += 'M' + x.toFixed(1) + ' ' + y.toFixed(1) + 'l' + ((r() - 0.5) * 3).toFixed(1) + ' ' + l.toFixed(1); }
  for (let i = 0; i < 300; i++) { const x = 170 + r() * 660, y = 130 + r() * 850, h = 2 + r() * 13, k = 1 + r() * 2; w += 'M' + x.toFixed(1) + ' ' + y.toFixed(1) + 'h' + k.toFixed(1) + 'v' + h.toFixed(1) + 'h' + (-k).toFixed(1) + 'z'; }
  return { b, w };
})();
const RY = 462;

function ring(x, e) {
  const gap = S.phone ? 27 : 45, night = S.night > 0.5, ink = night ? '#dedbd1' : '#0d0c0e', red = night ? '#ff4a14' : RED; x.lineCap = 'butt';
  V.stretches(gap).forEach((s) => {
    if (s.a1 <= s.a0) return; const cy = e.cy + S.oy, arc = (a, b, w, c) => { x.beginPath(); x.ellipse(e.cx, cy, e.Rx, e.Ry, 0, U.lerp(s.a0, s.a1, a), U.lerp(s.a0, s.a1, b)); x.lineWidth = w; x.strokeStyle = c; x.stroke(); }, r = A.rng(90 + s.i);
    arc(0, 1, 0.9, ink); arc(0, 11 / s.len, 2.4, red); arc(1 - 11 / s.len, 1, 2.4, red); [0.26, 0.71].forEach((t) => { const a = t + r() * 0.06; arc(a, a + 4 / s.len, 2, red); });
    const [px, py] = s.at(0.46 + r() * 0.1); x.lineWidth = 1; x.strokeStyle = ink; x.beginPath(); x.moveTo(px - 7, py); x.lineTo(px + 7, py); x.moveTo(px, py - 7); x.lineTo(px, py + 7); x.stroke();
  });
}

/* the depth: a scale on the edge of the sheet that runs past while one falls */
function gauge(box) {
  const c = document.createElement('canvas'), x = U.ctx(c); c.style.cssText = 'left:auto;right:0;width:74px'; box.appendChild(c); let h = 0, d = 1, was = null;
  return (y, st) => {
    const H = st.h; if (H !== h || d !== st.dpr) { h = H; d = st.dpr; c.width = 74 * d; c.height = H * d; was = null; }
    const tight = st.phone && st.route && st.route !== 'descent', k = Math.round(y * 4) / 4 + (st.night > 0.5 ? 1e6 : 0) + (tight ? 2e6 : 0); if (k === was) return; was = k;
    const ink = st.night > 0.5 ? '#dedbd1' : '#0d0c0e', red = st.night > 0.5 ? '#ff4a14' : RED, px = 7; x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, 74, H); x.font = '9px "v-text",monospace'; x.textAlign = 'right';
    const mid = H / 2, y0 = Math.floor(y - mid / px) - 1, y1 = y + mid / px + 1; x.fillStyle = ink; for (let v = y0; v < y1; v++) { const Y = mid + (v - y) * px * 1; const t = v % 10 === 0, f = v % 5 === 0, a = 0.75 - Math.abs(Y / H - 0.5) * 0.9; x.globalAlpha = Math.max(0, a); const q = (t ? 16 : f ? 10 : 5) * (tight ? 0.5 : 1); x.fillRect(74 - q, Y, q, t ? 1.3 : 0.8); if (v % 20 === 0 && !tight) x.fillText(String(Math.abs(v)).padStart(3, '0'), 54, Y + 3); }
    x.globalAlpha = 1; x.fillStyle = red; x.fillRect(74 - (tight ? 12 : 26), mid - 0.8, tight ? 12 : 26, 1.8);
  };
}

const rule = Pen.ruled({ tol: 0.4, w: 0.8, over: 0.2 }), shade = Pen.hatch({ gap: 1.05, ang: Math.PI / 2, k: 0.85, loose: 0.5 });

V.define('shaft', {
  css: CSS, icons: ICONS, nightMs: 1900, brush: rule, stipple: shade,
  passages: (own) => [{ o: 'the bottom was moved while we were falling.', l: 'en', t: '—', a: 'scratched on a ledge' }].concat(own),
  seal: {
    defs: '<clipPath id="v-c"><use href="#aph-ink"/></clipPath>',
    under: '<g filter="url(#aph-boil)"><use href="#aph-ink" class="sh" transform="translate(9 7)"/></g>',
    over: '<g clip-path="url(#v-c)"><path class="w" d="' + wear.w + '"/><path class="b" d="' + wear.b + '"/><path class="r" d="M100 ' + RY + 'h900v3.6h-900z"/><path class="p" d="M100 ' + (RY + 7) + 'h900v2.4h-900z"/></g><path class="reg" d="M86 ' + RY + 'h36M104 ' + (RY - 18) + 'v36M876 ' + RY + 'h36M894 ' + (RY - 18) + 'v36"/>',
  },
  door(st) {
    const L = (a, b, c, d, w) => rule([[a, b], [c, d]], w), C = (r, w, a, b) => rule(A.arc(12, 12, r, a === undefined ? -90 : a, b === undefined ? 270 : b, 60), w); let sq = '';
    if (st) for (let y = 4.4; y < 19.8; y += 0.62) for (let x = 4.4; x < 19.8; x += 0.62) { const q = Math.hypot(x - 12, y - 12); if (q > 7.2) continue; const s = 0.62 - 0.05 * q; sq += 'M' + x.toFixed(2) + ' ' + y.toFixed(2) + 'h' + s.toFixed(2) + 'v' + s.toFixed(2) + 'h' + (-s).toFixed(2) + 'z'; }
    let s = C(10.4, 1.7) + C(7.7, 0.9); for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; s += L(12 + Math.cos(a) * 8.1, 12 + Math.sin(a) * 8.1, 12 + Math.cos(a) * 9.7, 12 + Math.sin(a) * 9.7, 0.55); }
    return { strokes: s + (st ? '' : C(4.9, 0.6) + C(2.2, 0.8) + L(12, 4.3, 12, 7.1, 0.6) + L(12, 16.9, 12, 19.7, 0.6) + L(4.3, 12, 7.1, 12, 0.6) + L(16.9, 12, 19.7, 12, 0.6)), dots: sq };
  },
  /* a picture is a photograph that was copied too often: the greys gone to grain, the lights painted back in white */
  plate: {
    fps: 9, dpr: 2, inMs: 1800, outMs: 900,
    glsl: `vec4 plate(vec2 p){
      vec2 q=p/D;vec2 u=at(p);float t=floor(T*3.)*.31;vec2 w=vec2((n1(vec2(q.y*.09,t))-.5)*2.2,0.)*D;
      float m=map(p+w),b=wide(p),l=clamp(m*1.12+(m-b)*.4,0.,1.);
      float gr=n1(q*.75+t*7.)*.55+h1(floor(q/1.15)+t)*.45,v=smoothstep(.12,.86,l+(gr-.5)*.62);
      float drop=step(.965,n1(vec2(q.x*.31,q.y*.012+t)))*.5;                      /* the drum's scratches run down */
      float hatch=smoothstep(.3,.36,abs(fract(q.x/3.1+n1(q*.04)*.7)-.5))*smoothstep(.62,.4,l)*smoothstep(.05,.3,l);
      v=clamp(v+hatch*.22-drop*.3,0.,1.);if(LG>.5)v=mix(v,smoothstep(.2,.8,l),.6);
      vec3 dk=mix(vec3(.05,.047,.055),vec3(.03),NIGHT),lt=mix(vec3(.96,.955,.93),vec3(.87,.86,.82),NIGHT),gy=mix(vec3(.62,.615,.6),vec3(.3),NIGHT);
      vec3 c=v<.5?mix(dk,gy,v*2.):mix(gy,lt,v*2.-1.);
      float rise=smoothstep(0.,.05,K*1.2-abs(u.y-.5)*1.5-n1(vec2(q.x*.02,3.))*.24);
      vec2 ed=min(u,1.-u)*IA/max(IA.x,IA.y);float e=min(ed.x,ed.y),rg=.004+.006*n1(q*.12);
      return vec4(c+(h1(p+T)-.5)*.03,inside(u)*rise*smoothstep(rg-.002,rg,e));}`,
  },
  arriveMs: 2100, arriveFps: 16,
  /* the old world drops out of its frame, in vertical slabs */
  arrive(x, a) {
    const r = A.rng(77), W = x.canvas.width, H = x.canvas.height, n = 26; x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = '#000'; const cx = a.box.x + a.box.s / 2;
    let X = 0; const ws = Array.from({ length: n }, () => 0.4 + r()), sum = ws.reduce((p, q) => p + q, 0);
    ws.forEach((w0) => { const w = w0 / sum * W, m = (X + w / 2) / a.dpr, late = Math.abs(m - cx) / a.w * 0.5 + r() * 0.16, k = U.clamp((a.k - late) / 0.42), h = k * k * H * 1.06, jag = (r() * 26 + 6) * a.dpr; if (h > 0) { x.fillRect(X - 1, 0, w + 2, h); for (let i = 0; i < 5; i++) x.fillRect(X + w * i / 5, h - 1, w / 5, r() * jag * (k < 1 ? 1 : 0)); } X += w; });
    if (a.k >= 1) x.fillRect(0, 0, W, H);
  },
  world(V, box) {
    const w = Ink(box, { seed: 113, sets: SETS, poses: POSES, look: LOOK, sun: [-0.62, 0.56, 0.55], far: 118, moveMs: 2500, moveFps: 20, ease: (t) => (t < 0.62 ? 0.5 * Math.pow(t / 0.62, 2.6) : 1 - 0.5 * Math.pow((1 - t) / 0.38, 2.2)), paper: () => V.words().map((q) => ({ ...q, pad: q.k === 'title' ? 14 : 24 })), marks: () => V.marks().map((q) => ({ ...q, pad: q.name === 'seal' ? 6 : 8 })) }); if (!w) return null;
    const f = w.frame, on = U.held(24), g = gauge(box); w.frame = (st, dt, now) => { f(st, dt, now); g(-w.depth(), st); if (on(now)) V.lines(ring); };
    return w;
  },
});
