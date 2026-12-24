/* the archive. A platter, seen at a slant, wide enough to go round the page. What is written on it is what is kept here:
   each text has a band of tracks of its own, and its letters stand in them, eight bits to a letter, once round and on to
   the next track. The metal is grooved, so the light lies on it in two long wedges that turn against the hand; a bit is
   a place where that light is turned over. Pointed at, a text is read: the arm goes to its band and the band turns over
   behind it, all the way round. Reading turns the platter. */
const PLATTER = HEAD + LIB + OUTS + `
uniform vec4 PC;uniform vec4 TL;uniform vec4 RR;uniform vec4 SEL;uniform vec3 HL;uniform float CELL,DEEP;uniform sampler2D BITSOF;
/* BITSOF a row for every track, two before the first: r what stands at each of its places (1 a one, .5 the line between two texts), g from how far out it is kept; in its last column how the light wanders on it
   PC centre, distance of the eye, spin   TL cos and sin of the slant, cos and sin of the turn on the page   RR inner and outer edge, breadth of a track, bits to a turn
   SEL first and last track of the band that is read, how far round it is read, where the head stands */
void main(){
  vec2 p=gl_FragCoord.xy*CELL-PC.xy;p=vec2(TL.z*p.x+TL.w*p.y,-TL.w*p.x+TL.z*p.y);
  float dn=PC.z*TL.x+p.y*TL.y;if(dn<=1.)discard;float Y=p.y*PC.z/dn,s=PC.z/(PC.z-Y*TL.y);if(s<=0.)discard;vec2 q=vec2(p.x/s,Y);
  float r=length(q);if(r<RR.x-6.||r>RR.y+9.)discard;
  float a=atan(q.y,q.x),far=ss(.10,-.95,q.y/RR.y),tk=(RR.y-r)/RR.z;int t=int(floor(tk));float ft=tk-float(t),fb=fract((a+PC.w)/6.28318+1.)*RR.w;int i=int(floor(fb));
  /* the light on grooves: brightest where they run across the way from the light to the eye */
  vec2 tg=vec2(-q.y,q.x)/r;vec2 bt=texelFetch(BITSOF,ivec2(i,t+2),0).rg;float w=1.-abs(dot(tg,HL.xy)),wide=ss(.16,.90,pow(w,HL.z)+.07*(texelFetch(BITSOF,ivec2(int(RR.w),t+2),0).r-.5));
  float v=bt.r,line=step(.3,v)*step(v,.7),one=step(.9,v)*step(.13,ft)*step(ft,.87);
  /* towards the hub less and less of it is left, whole runs at a time */
  float kept=step(bt.g,ss(-.04,.52,(r-RR.x)/(RR.y-RR.x)));one*=kept;
  float d=mod(SEL.w-a+12.56636,6.28318)/6.28318,on=step(SEL.x,float(t))*step(float(t),SEL.y)*step(d,SEL.z);
  float rim=step(RR.y-r,7.)*step(r,RR.y+7.),lip=step(abs(r-RR.x),1.7);
  float ink=max(one*mix(1.,.20,wide),(1.-one)*.20*(1.-ss(.0,.35,wide))*kept),lit=max(one*(.30+.7*wide),.03);vec4 k=vec4(.015,0.,0.,1.);
  if(line>.5){ink=step(abs(ft-.5),.10);k=vec4(1.,0.,0.,1.);lit=ink*.6;}
  if(on>.5){float x=step(.9,v)*step(.13,ft)*step(ft,.87);ink=.995;lit=mix(.34,1.,x);k=vec4(0.,x,0.,1.);}
  if(rim>.5){ink=mix(1.,.45,wide);lit=.9;k=vec4(0.,0.,0.,1.);}
  if(lip>.5){ink=.9;lit=.5;k=vec4(1.,0.,0.,1.);}
  if(ink<.004&&lit<.004)discard;
  Z=vec4(ink,lit,(1.06+1.3*far+DEEP)/8.,.10*far);K=k;}`;
function archive(E) {
  const { G, S, U } = E, gl = G.gl, prog = G.prog(FULL, PLATTER), TURN = 160, ROWS = 96, tex = G.tex(TURN + 1, ROWS, { nearest: true, internal: gl.RG32F, format: gl.RG, type: gl.FLOAT }), data = new Float32Array((TURN + 1) * ROWS * 2);
  for (let r = 0; r < ROWS; r++) { for (let c = 0; c < TURN; c++) data[(r * (TURN + 1) + c) * 2 + 1] = hj(r - 2, Math.trunc(c / 3), 11); data[(r * (TURN + 1) + TURN) * 2] = hj(r - 2, 7, 3); }
  const due = asks(S), heads = beside(E, '.view:not(.leaving) .col', '.entries,.prose,.blank'); let key = '', list = [], pointed = -1, over = -1, read = 0, sel = [-1, -1], spin = 0, was = 0, tip = 0.5, aim = 0.5, post = 0, open = '', strips = new Set(), arm = null, rod = [], rodOf = '', job = null, RINGS = 26, n = 0, drawn = 0;
  /* every text on the platter, its band as broad as it is long */
  function* gather(L) {
    const A = V.find('.view.post[data-slug]'), l = []; for (const el of L) { const slug = el.dataset.slug, art = A.find((q) => q.dataset.slug === slug), text = (art || el).textContent.replace(/\s+/g, ' ').trim(); l.push({ el, slug, text, bits: bitsOf(text) }); yield; }
    const R = Math.round(U.clamp(l.length * 4 + 10, 26, 90)), all = l.reduce((n, q) => n + Math.sqrt(q.bits.length), 0), put = (r, c, v) => { if (r < ROWS - 2) data[((r + 2) * (TURN + 1) + c) * 2] = v; }; let at = 0; for (let r = 0; r < ROWS - 2; r++) for (let c = 0; c < TURN; c++) put(r, c, 0);
    l.forEach((q) => { const n = Math.max(3, Math.round(R * Math.sqrt(q.bits.length) / all)); q.a = at; q.b = Math.min(R - 1, at + n - 2); at += n; if (q.b + 1 < R) for (let c = 0; c < TURN; c++) put(q.b + 1, c, 128 / 255); for (let r = q.a; r <= q.b; r++) for (let c = 0; c < TURN; c++) put(r, c, q.bits[((r - q.a) * TURN + c) % q.bits.length]); }); yield;
    list = l; RINGS = R; n++; gl.activeTexture(gl.TEXTURE7); gl.bindTexture(gl.TEXTURE_2D, tex); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, TURN + 1, ROWS, gl.RG, gl.FLOAT, data); yield;
    /* under each entry its first bits, and the strip as long as the text is against the longest */
    const top = Math.max(...l.map((q) => q.bits.length)); for (const q of l) { const li = q.el.closest('.entry') || q.el; strips.add(li); const n = Math.min(300, q.bits.length >> 2), c = U.canvas(n, 4), x = U.ctx(c, { willReadFrequently: true }); x.fillStyle = '#1a0aee'; for (let i = 0; i < n * 4; i++) if (q.bits[i]) x.fillRect(Math.floor(i / 4), i % 4, 1, 1); li.style.setProperty('--bits', 'url(' + c.toDataURL() + ')'); li.style.setProperty('--len', (18 + 82 * q.bits.length / top).toFixed(1) + '%'); yield; }
  }
  /* where a point of the platter is on the page */
  const slant = () => { if (S.phone) { const w = S.w / 390, a = 60 * Math.PI / 180, b = -24 * Math.PI / 180; return { ph: true, ca: Math.cos(a), sa: Math.sin(a), cb: Math.cos(b), sb: Math.sin(b), D: 900 * w, x: 300 * w, y: (60 - 30 * post) * w, r0: 70 * w, r1: 300 * w }; }
    /* in a tall window so large that the head of the arm, wherever it reads, stands between the column and the edge */
    const ph = S.tall; if (ph) { const a = 60 * Math.PI / 180, b = -38 * Math.PI / 180, x = S.w * 0.52, out = (X) => { const t = (X - x) / 0.7454; return t / (1 - 8.64e-5 * t); }, k = 1 + 0.06 * post, r0 = out(S.w * 0.5 + 274); return { ph, ca: Math.cos(a), sa: Math.sin(a), cb: Math.cos(b), sb: Math.sin(b), D: 1200, x, y: S.h * 0.5, r0: r0 * k, r1: Math.max(r0 + 120, out(S.w - 24)) * k }; }
    const a = 64 * Math.PI / 180, b = -25 * Math.PI / 180, z = (1 + 0.2 * post) * S.w / 1440; return { ph, ca: Math.cos(a), sa: Math.sin(a), cb: Math.cos(b), sb: Math.sin(b), D: 1420, x: S.w * (0.5 + 0.02 * (1 - post)), y: S.h * 0.55, r0: 400 * z, r1: 850 * z }; };
  const on = (q, r, a) => { const X = r * Math.cos(a), Y = r * Math.sin(a), s = q.D / (q.D - Y * q.sa), x = X * s, y = Y * q.ca * s; return [q.x + x * q.cb - y * q.sb, q.y + x * q.sb + y * q.cb]; };
  const figures = () => V.pictures.filter((p) => p.kind === 'figure'), tilt = () => 0.07 * Math.sin(Math.floor(E.t) * 0.5);
  return {
    often: 5200, near: 2, get words() { return S.phone ? 0 : 26; }, get close() { return S.phone ? 13 : 34; }, quiet(add) { if (S.phone) heads(add, 22); else if (post > 0.5) add({ left: S.w - 62, top: S.h * 0.5 - 350, width: 62, height: 700 }, 1, 0, 20, 0); },
    progs: [prog],
    read(now) {
      if (S.phone) heads.read(now); const lit = (q) => q.el.isConnected && (q.el.matches(':hover') || q.el.matches(':focus-visible')); if (!open) over = list.findIndex(lit); if (!due(now)) return;
      const L = V.find('a.entry-link[data-slug]'), k = L.map((e) => e.dataset.slug).join(); if (L.length && !job && !(k === key && list.every((q) => q.el.isConnected))) { key = k; job = V.work(gather(L), { now: true }); job.done.then(() => { job = null; }, () => { job = null; }); }
      const e = V.find('.view.post:not([hidden])').find((e) => e.offsetParent !== null || e.getClientRects().length); open = e && !e.closest('[hidden]') && e.getBoundingClientRect().height > 10 ? e.dataset.slug : ''; over = open ? list.findIndex((q) => q.slug === open) : list.findIndex(lit);
    },
    live: () => (open ? 1 : 0) !== post || (over >= 0 ? read < 1 : read > 0) || over !== pointed || Math.abs(aim - tip) > 0.002 || n !== drawn,
    draw() {
      const dt = Math.min(0.2, (E.now - was) / 1000 || 0); was = E.now; drawn = n; const inPost = open ? 1 : 0; post = V.hold ? inPost : U.clamp(post + Math.sign(inPost - post) * dt / 1.1);
      if (over !== pointed) { if (over >= 0) { pointed = over; read = 0; } else if (read <= 0) pointed = -1; } const want = over >= 0 ? 1 : 0; read = V.hold ? want : U.clamp(read + (want ? dt / 1.15 : -dt / 0.7)); if (over < 0 && read <= 0) pointed = -1;
      if (pointed >= 0 && list[pointed]) sel = [list[pointed].a, list[pointed].b]; spin = E.t * 0.045 + S.scroll * 0.0011;
      const q = slant(), u = (prog.use(), prog.u), w = (q.r1 - q.r0) / RINGS, mid = pointed >= 0 ? (sel[0] + sel[1]) / 2 : RINGS * 0.5; aim = 1 - (mid + 0.5) / RINGS; tip += (aim - tip) * (V.hold ? 1 : part(5 / 12, dt)); const r = q.r0 + (q.r1 - q.r0) * tip, at = S.phone ? 1.56 : q.ph ? -0.12 : 0.035; arm = { q, r, at };
      gl.disable(gl.DEPTH_TEST); G.bind(u.BITSOF, 0, tex); gl.uniform1f(u.CELL, E.px); gl.uniform4f(u.PC, q.x, q.y, q.D, spin); gl.uniform4f(u.TL, q.ca, q.sa, q.cb, q.sb); gl.uniform4f(u.RR, q.r0, q.r1, w, TURN); gl.uniform4f(u.SEL, sel[0], sel[1], pointed >= 0 ? U.MJ(read) * 1.001 : -1, at);
      const la = 0.9 + (E.lean[0] / S.w - 0.5) * 1.1 + 0.12 * Math.sin(E.t * 0.21); gl.uniform3f(u.HL, Math.cos(la), Math.sin(la), 1.2); gl.uniform1f(u.DEEP, 0.2 * post); G.full();
      /* a pack has more than one of them, on one axle: at the foot of a phone the far edge of the next */
      const foot = footOf(S); if (foot) { gl.enable(gl.SCISSOR_TEST); gl.scissor(0, Math.round((S.h - foot - 26) / E.px), E.vw, E.vh); gl.uniform4f(u.PC, q.x, S.h + 22, q.D, spin); gl.uniform4f(u.SEL, -1, -1, -1, 0); G.full(); gl.disable(gl.SCISSOR_TEST); }
      gl.enable(gl.DEPTH_TEST); const L = figures(), yaw = tilt(), put = () => L.forEach((p) => E.relief(p, { yaw, pitch: -0.03, depth: 0.2, z: 20, reach: 0.9, outward: 2.4, pad: 0.42 }));
      if (L.length) { if (L.some((p) => p.going)) put(); else E.keep(['archive', yaw, E.slip, E.sun, L.map((p) => E.relief.key(p))].join(), put, true); }
    },
    marks(m) {
      const c = E.cell; if (arm && S.route === 'archive') {
        /* the arm */
        /* on a phone it is put aside as soon as the page is read on */
        const { q, r, at } = arm, [x, y] = on(q, r, at), ph = S.phone, off = ph ? 150 * U.smooth(0, 110, S.scroll + 110 * post) : 0, px = ph ? S.w - 24 : S.w - 34, py = ph ? S.w * 0.826 : S.h * 0.70, X = (x + off) / c, Y = y / c, P = (px + off) / c, Q = py / c, l = Math.hypot(P - X, Q - Y), nx = (Q - Y) / l, ny = -(P - X) / l, th = ph ? 0.62 : 1, R = ph ? 8 : 11;
        const of = [X, Y, P, Q, th, R].join(); if (of !== rodOf) { rodOf = of; rod = []; if (X < E.cw + 20) {
          const y0 = Math.floor(Math.min(Y, Q)) - 8, y1 = Math.ceil(Math.max(Y, Q)) + 8; for (let j = y0; j <= y1; j++) { let a = 1e9, b = -1e9; for (let i = Math.floor(Math.min(X, P)) - 10; i <= Math.max(X, P) + 10; i++) { const t = ((i - X) * (P - X) + (j - Y) * (Q - Y)) / (l * l); if (t < 0 || t > 1) continue; if (Math.abs((i - X) * nx + (j - Y) * ny) <= (1.4 + 4.4 * t) * th) { a = Math.min(a, i); b = Math.max(b, i); } } if (b >= a) rod.push(['paper', a - 2, j, b - a + 5, 1], ['black', a, j, b - a + 1, 1]); }
          for (let j = -R; j <= R; j++) { const w = Math.round(Math.sqrt(R * R + 4 - j * j)); rod.push(['paper', P - w - 2, Q + j, 2 * w + 4, 1], ['black', P - w, Q + j, 2 * w, 1]); } rod.push(['paper', P - 3, Q - 3, 6, 6], ['paper', X - 7, Y - 6, 14, 12], ['black', X - 5, Y - 4, 10, 8]);
        } } rod.forEach((q) => m.r(...q)); if (rod.length) m.lit(X, Y, 4);
      }
      if (S.route === 'archive' && post > 0.5) {
        /* the open text as a map of its blocks, and where in it the eye is */
        const t = list[pointed]; if (t && !S.phone) { const cols = 8, z = 2, rows = Math.min(170, Math.ceil(t.text.length / 16)), x0 = E.cw - Math.round(22 / c) - cols * z, y0 = Math.round(S.h * 0.5 / c) - rows, n = rows * cols, seen = Math.floor(S.scrollK * (rows - 1)); for (let i = 0; i < n; i++) { const o = Math.floor(i / n * t.bits.length); if (t.bits[o]) m.r(Math.floor(i / cols) <= seen ? 'blue' : 'black', x0 + (i % cols) * z, y0 + Math.floor(i / cols) * z, z, z); } m.r('blue', x0 - 3, y0 + seen * z - 1, cols * z + 5, z + 2); m.r('lit', x0 - 2, y0 + seen * z, cols * z + 3, z); }
      }
    },
    end() { if (job) job.stop(); strips.forEach((li) => { li.style.removeProperty('--bits'); li.style.removeProperty('--len'); }); },
  };
}
