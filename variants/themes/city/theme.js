/* uses: ink, pen */
/* city: a structure that hangs over nothing, drawn with a pen. Black, paper and one vermilion. */
const RED = '#f93a0c';
const LOOK = { paper: U.rgb('#fbfaf4'), tone: U.rgb('#8b8a86'), ink: U.rgb('#0d0c0e'), accent: U.rgb(RED), nightPaper: U.rgb('#09090a'), nightInk: U.rgb('#efece2'), nightAccent: U.rgb('#ff4a14'), grey: 0.8, weight: 7, scratch: 1 };

/* the φ: a plate of vermilion that has been up there a long time. Scratches run down it, and a register line crosses */
const wear = (() => {
  const r = A.rng(9); let b = '', w = '', p = '';
  for (let i = 0; i < 74; i++) { const x = 170 + r() * 660, y = 150 + r() * 800, l = 12 + Math.pow(r(), 3) * 150; b += 'M' + x.toFixed(1) + ' ' + y.toFixed(1) + 'l' + ((r() - 0.5) * 3).toFixed(1) + ' ' + l.toFixed(1); }
  for (let i = 0; i < 260; i++) { const x = 170 + r() * 660, y = 130 + r() * 850, h = 3 + r() * 13, k = 1.6 + r() * 3.4; w += 'M' + x.toFixed(1) + ' ' + y.toFixed(1) + 'h' + k.toFixed(1) + 'v' + h.toFixed(1) + 'h' + (-k).toFixed(1) + 'z'; }
  for (let i = 0; i < 120; i++) { const x = 170 + r() * 660, y = 130 + r() * 850, k = 2 + r() * 5; p += 'M' + x.toFixed(1) + ' ' + y.toFixed(1) + 'h' + k.toFixed(1) + 'v' + (k * r() + 1).toFixed(1) + 'h' + (-k).toFixed(1) + 'z'; }
  return { b, w, p };
})();
const RY = 462;   /* where the register line crosses, in the φ's own units */

/* the ring: seven drawn arcs, each with its measure marks and the pale dashes of a line that was corrected */
function ring(x, e, k) {
  const ph = S.phone ? 27 : 47, night = S.night > 0.5; x.lineCap = 'butt';
  V.stretches(ph).forEach((s, i) => {
    if (s.a1 <= s.a0) return; const cy = e.cy + S.oy, arc = (a, b, w, c) => { x.beginPath(); x.ellipse(e.cx, cy, e.Rx, e.Ry, 0, U.lerp(s.a0, s.a1, a), U.lerp(s.a0, s.a1, b)); x.lineWidth = w; x.strokeStyle = c; x.stroke(); };
    const r = A.rng(40 + s.i), pale = night ? '#f4f1e7' : '#fffdf4', red = night ? '#ff4a14' : RED;
    arc(0, 1, 2.6, night ? 'rgba(9,9,10,.8)' : 'rgba(255,253,244,.55)'); arc(0, 1, 1.15, red);
    for (let j = 0; j < 4; j++) { const a = r() * 0.94, b = a + (4 + r() * 13) / s.len; arc(a, Math.min(1, b), 1.7, pale); }
    arc(0, 7 / s.len, 2.2, pale); arc(1 - 7 / s.len, 1, 2.2, pale);
    [0.24 + r() * 0.1, 0.5, 0.7 + r() * 0.1].forEach((t, j) => { const [px, py, d] = s.at(t), l = j === 1 ? 6 : 3.5; x.lineWidth = 1; x.strokeStyle = j === 1 ? pale : red; x.beginPath(); x.moveTo(px - Math.sin(d) * l, py + Math.cos(d) * l); x.lineTo(px + Math.sin(d) * l, py - Math.cos(d) * l); if (j === 1) { x.moveTo(px - Math.cos(d) * l, py - Math.sin(d) * l); x.lineTo(px + Math.cos(d) * l, py + Math.sin(d) * l); } x.stroke(); });
    [s.at(0), s.at(1)].forEach(([px, py]) => { x.fillStyle = red; x.fillRect(px - 2, py - 2, 4, 4); });
  });
}

const rule = Pen.ruled({ tol: 0.55, w: 0.92, over: 0.35 }), shade = Pen.hatch({ gap: 1.12, ang: -0.7854, k: 0.9 });

V.define('city', {
  css: CSS, icons: ICONS, nightMs: 1900, brush: rule, stipple: shade,
  passages: (own) => [{ o: 'maybe on earth. maybe in the future.', l: 'en', t: '—', a: 'level unknown' }].concat(own),
  seal: {
    defs: '<clipPath id="v-c"><use href="#aph-ink"/></clipPath>',
    under: '<g filter="url(#aph-boil)"><use href="#aph-ink" class="sh" transform="translate(13 15)"/><use href="#aph-ink" class="rim"/></g>',
    over: '<g clip-path="url(#v-c)"><path class="w" d="' + wear.w + '"/><path class="b" d="' + wear.b + '"/><path class="k" d="' + wear.p + '"/><path class="k" d="M100 ' + RY + 'h900v4.5h-900z"/><path class="w" style="opacity:1" d="M100 ' + (RY + 6.5) + 'h900v3h-900z"/></g><path class="reg" d="M88 ' + RY + 'h32M104 ' + (RY - 16) + 'v32M878 ' + RY + 'h32M894 ' + (RY - 16) + 'v32"/>',
  },
  /* the door of the descent: a bulkhead, its leaf drawn back from a stepped frame */
  door(st) {
    const L = (a, b, c, d, w) => rule([[a, b], [c, d]], w), R = (x, y, X, Y, w) => rule([[x, y], [X, y], [X, Y], [x, Y], [x, y]], w); let sq = '';
    if (st) for (let y = 7; y < 21; y += 0.62) for (let x = 7.4; x < 16.6; x += 0.62) { const k = (y - 7) / 14, s = 0.2 + 0.4 * k; sq += 'M' + x.toFixed(2) + ' ' + y.toFixed(2) + 'h' + s.toFixed(2) + 'v' + s.toFixed(2) + 'h' + (-s).toFixed(2) + 'z'; }
    return { strokes: R(2.6, 1.8, 21.4, 22.2, 1.5) + R(5.2, 4.6, 18.8, 22.2, 0.7) + R(7, 6.6, 17, 21.4, 1.2) + [4.2, 8.6, 13, 17.4].map((y) => L(2.6, y + 1, 5.2, y + 1, 0.6) + L(18.8, y + 1, 21.4, y + 1, 0.6)).join('') + L(2.6, 1.8, 7, 6.6, 0.5) + L(21.4, 1.8, 17, 6.6, 0.5) + L(9.4, 3.2, 14.6, 3.2, 1.1) + (st ? '' : L(12, 6.6, 12, 21.4, 0.8) + L(10.4, 12.6, 10.4, 15.6, 0.9) + L(13.6, 12.6, 13.6, 15.6, 0.9)), dots: sq };
  },
  /* a picture is printed on a sheet: a screen of dots for the greys, solid black where it is dark, and pen scratches */
  plate: {
    fps: 9, dpr: 2, inMs: 1700, outMs: 900,
    glsl: `vec4 plate(vec2 p){
      vec2 q=p/D;float t=floor(T*2.)*.37;vec2 w=(vec2(n1(q*.05+t),n1(q*.05+9.+t))-.5)*1.6*D;
      float m=map(p+w),b=wide(p),l=clamp(m*1.18+(m-b)*.35,0.,1.);
      vec2 u=at(p);float f=feather(p,.012),fr=fb(q*vec2(.02,.03)+3.);
      float up=smoothstep(0.,.04,K*1.25-(1.-u.y)*.8-fr*.35);
      float tone=1.-l;                                  /* how dark the print is */
      vec2 r=mat2(.7071,.7071,-.7071,.7071)*q/3.3;vec2 c=fract(r)-.5;float dt=1.-smoothstep(-.14,.14,length(c)-sqrt(clamp(tone*.62-.05,0.,1.)*.5)*1.02);
      float blk=smoothstep(.6,.68,tone+(fb(q*.06)-.5)*.16);
      float s=smoothstep(.36,.42,abs(fract((q.x*.86+q.y*.5)/5.2+n1(q*.03)*.6)-.5))*step(.34,n1(vec2(floor((q.x*.86+q.y*.5)/5.2),q.y*.05)));
      float ink=max(blk*(1.-s*.75*(1.-smoothstep(.86,.98,tone))),dt*(1.-smoothstep(.5,.72,l)));
      float e=smoothstep(.1,.2,abs(m-map(p+w+vec2(1.6,1.1)*D)));ink=max(ink,e*step(.2,l));
      if(LG>.5){ink=mix(ink,smoothstep(.45,.55,tone+(fract(r.x)-.5)*.3),.6);}
      vec3 pap=mix(vec3(.985,.98,.955),vec3(.045,.045,.05),NIGHT),ik=mix(vec3(.05,.047,.055),vec3(.94,.93,.89),NIGHT);
      if(NIGHT>.5)ink=1.-ink;if(NIGHT>.5)ink=min(ink,smoothstep(.02,.12,l+b*.2));
      vec2 ed=min(u,1.-u)*IA/max(IA.x,IA.y);float bd=min(ed.x,ed.y);ink=max(ink,1.-smoothstep(.0045,.006,bd));
      return vec4(mix(pap,ik,ink)+(h1(p+T)-.5)*.03,inside(u)*up*f);}`,
  },
  arriveMs: 2300, arriveFps: 14,
  /* a beam goes through: a round hole, bored outward from the φ, its rim in broken pieces */
  arrive(x, a) {
    const cx = (a.box.x + a.box.s * 0.5) * a.dpr, cy = (a.box.y + a.box.s * 0.5) * a.dpr, far = Math.hypot(a.w, a.h) * 0.62 * a.dpr, e = Math.pow(a.k, 1.7), R = far * e + 14 * a.dpr, r = A.rng(Math.floor(a.k * 40) + 3);
    x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = '#000'; x.beginPath(); const n = 90; for (let i = 0; i <= n; i++) { const t = i / n * Math.PI * 2, q = R * (0.93 + r() * 0.13); x[i ? 'lineTo' : 'moveTo'](cx + Math.cos(t) * q, cy + Math.sin(t) * q); } x.fill();
    for (let i = 0; i < 26; i++) { const t = r() * Math.PI * 2, q = R * (1 + r() * 0.3), w = (10 + r() * 70) * a.dpr, h = (4 + r() * 22) * a.dpr; x.fillRect(cx + Math.cos(t) * q - w / 2, cy + Math.sin(t) * q - h / 2, w, h); }
    if (a.k >= 1) x.fillRect(0, 0, x.canvas.width, x.canvas.height);
  },
  world(V, box) {
    const w = Ink(box, { seed: 71, sets: SETS, poses: POSES, look: LOOK, sun: [-0.42, 0.5, 0.76], far: 330, paper: () => V.words().filter((w) => w.k !== 'form').map((w) => ({ ...w, pad: w.k === 'title' ? 4 : 12 })) }); if (!w) return null;
    const f = w.frame, on = U.held(24); w.frame = (st, dt, now) => { f(st, dt, now); if (on(now)) V.lines(ring); };
    return w;
  },
});
