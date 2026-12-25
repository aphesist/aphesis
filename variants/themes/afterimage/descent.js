/* descent: a shutter. The door is its small opening, with somebody asleep behind it; round it stand the times, and for each
   chamber the ring has gone on by one, to a longer exposure. Pressed, the blades open and one goes through. A chamber is
   nothing but film: its picture comes as single hits of light, and it was moving while it was taken, each in its own way. Once
   it has come it stands as clear as it is in itself, on a sheet that is dark behind it, and what the gesture moves is what one
   sees first: a sheet on which something moves forgets sooner, so that the thing itself is silver and only where it has been is
   in colour. The lamp in the hand burns nothing in here. Its line goes behind the figures, and is soon over.
   When it is over it is cut, and stays on the eye through all its colours while the next one is already arriving. Behind them
   all is still the one who sleeps, in the colour of what is long over: an eyelid in one, the nape in another, the hand, the throat, and face to face at the end. */
const TIMES = ['500', '250', '100', '50', '25', '10', '5', '2', '1', 'b', 't'];
/* how each of them moved: turned, came closer, went across, went down, and round which point (in parts of the picture) */
const MOVED = { ouroboros: [2.6, 0, 0, 0, 0.5, 0.42], hands: [0, 0.05, 0.42, 0, 0.5, 0.5], scholar: [0, 0.55, 0, 0, 0.62, 0.34], tablet: [0, 0, 0, 0.34, 0.5, 0.5], fortune: [-2.1, 0.06, 0, 0, 0.5, 0.5], veil: [0.03, 0.10, 0.05, -0.10, 0.5, 0.42], alchemist: [0.12, 0.40, 0, 0, 0.62, 0.66], sky: [0.9, 0.35, 0, 0, 0.5, 0.52], ending: [0, 1.6, 0, 0, 0.5, 0.5] };
/* what of the sleeper is behind each of the nine: plaster, turn, nod, lean, where its middle is (parts of the page), how close */
const SLEEP = {
  ouroboros: ['head', 200, 6, 0, 0.62, 0.60, 232], hands: ['hand', 90, 120, 20, 0.47, 0.60, 152], scholar: ['head', 45, 24, 6, 0.60, 0.62, 196], tablet: ['head', 225, -38, 0, 0.76, 0.66, 176],
  fortune: ['head', 80, 6, -8, 0.46, 0.72, 200], veil: ['head', 20, -14, 16, 0.44, -0.12, 236], alchemist: ['hand', 92, 172, -20, 0.40, 0.36, 158], sky: ['head', 315, -6, 18, 0.16, 0.62, 178], ending: ['head', 225, 8, 0, 0.5, 0.52, 150],
};
/* how a picture lies on the sheet: how soft its edge is (`top`: above, where a head reaches up to it) and how far that is bitten into, the darkest tone that it still
   shows, and how much of its corners is held back. The others are whole, with somebody at the very edge */
const LAID = {
  ouroboros: { edge: 0.05, bite: 0.10, tones: 0.34 }, hands: { edge: 0.05, bite: 0.10, tones: 0.20 }, scholar: { edge: 0.05, bite: 0.10, tones: 0.16 }, veil: { edge: 0.05, bite: 0.10, tones: 0.20, top: 0.022 },
  alchemist: { edge: 0.05, bite: 0.08, tones: 0.20 }, fortune: { edge: 0.02, bite: 0.02, tones: 0.20, corners: 0.72 },
}, WHOLE = { edge: 0.02, bite: 0.02, tones: 0.20 };
/* where a picture lies. On a narrow page the edge of the sky would cut the head of him who looks through it, so there it is moved to where he is whole */
const liesAt = (S, q) => (S.tall && S.chamber === 'sky' ? { ...q.box, x: q.box.x + 0.08 * S.w } : q.box);
/* a place on a picture that is seen better than the rest of it: where (in its parts; `tall` in the crop of a narrow page), how wide, how bright what is dim there may
   become, and how much, by how far the gesture has gone (g), how long ago the last blow was (b, 1 at once and 0 when it is over) and whether it is held (h). Without
   `at` it is where the hand is. Where it is `struck`, light comes from it at a blow: how far, and how much */
const SEEN = {
  scholar: { r: 0.21, to: 0.85, k: (g, b, h) => 1.1 * h }, veil: { r: 0.10, to: 0.85, k: (g, b, h) => 0.8 * h },
  tablet: { at: [0.843, 0.625], r: 0.13, to: 0.95, k: (g, b) => 0.10 + 0.45 * b, struck: [0.34, 0.35] }, alchemist: { at: [0.686, 0.571], tall: [0.700, 0.649], r: 0.085, to: 1.4, k: (g, b) => 0.25 + 1.1 * b, struck: [0.40, 1.1] },
  sky: { at: [0.143, 0.665], r: 0.09, to: 0.9, k: (g) => 0.6 + 20 * Math.pow(1 - U.clamp(g / 0.5), 2) },
};
const DESCENT = {
  id: 'descent', uses: ['pic'], kit: () => SIGNS.kit(), z: 1, ap: 0.3, door: null,
  /* before the opening, and gone through it */
  kinds: [0, 1], kind: (S, st, c) => (c.inside ? 1 : 0),
  /* the ring round the blades, with the times engraved in it: it goes on by one place, and now and then */
  made: [{ id: 'dial', form: 'lean', when: (S, st, c) => !c.inside, box: (S, st, c) => (c.goes ? [0, 0, S.w, S.h] : [c.ap[0] - 438 * c.unit * c.ap[2], c.ap[1] - 438 * c.unit * c.ap[2], c.ap[0] + 438 * c.unit * c.ap[2], c.ap[1] + 438 * c.unit * c.ap[2]]), key: (S, st, c, api) => [c.ap[0], c.ap[1], c.ap[2].toFixed(4), c.turn[1].toFixed(4), clock.p, !!DESCENT.ring(api)].join(),
    glsl: `
vec4 made(vec2 p){vec2 d=p-Q0.xy;float u=UN*Q0.z,r=max(length(d),1e-3),q=r/u;if(q<328.||q>438.)return vec4(0.);float at=atan(d.x,-d.y),a=at+Q1.y;vec3 k=vec3(.026,.028,.032)*(.7+.6*fb(vec2(at*3.,q*.05)));
 vec2 e=vec2(fract(a/6.2831853),(q-338.)/58.);float t=e.y>0.&&e.y<1.?textureGrad(X0,vec2(a/6.2831853,1.-e.y),vec2(1./(6.2831853*r),0.),vec2(0.,1./(58.*u))).r:0.;
 k+=vec3(.86,.89,.95)*t*(.45+.75*smoothstep(1.2,.0,abs(at)))*(1.-.55*smoothstep(2.4,3.1,abs(at)));
 float lt=.5+.5*dot(d/r,vec2(-.55,-.83));k+=vec3(.55,.58,.64)*pow(lt,3.)*(smoothstep(1.6,0.,abs(q-333.))+smoothstep(1.4,0.,abs(q-402.))*.8+smoothstep(2.2,0.,abs(q-432.))*.7);
 /* the milled edge */
 float ml=smoothstep(.35,.65,abs(fract(at/6.2831853*180.)*2.-1.));k+=step(404.,q)*step(q,430.)*(vec3(.05,.053,.06)*ml*(.4+1.4*lt*lt));
 /* the mark the times are set to */
 vec2 m=d/u-vec2(0.,-417.);k+=(NOW*1.2+.25)*smoothstep(1.2,-1.2,max(abs(m.x)-(9.-m.y)*.62,abs(m.y)-9.));
 return vec4(mix(NOW*.030*exp(-(q-432.)/90.),k,smoothstep(433.,431.,q)),1.);}`,
    put(gl, u, S, st, c, api) { const r = DESCENT.ring(api); if (r) api.G.bind(u.X0, 0, r); gl.uniform4f(u.Q0, ...c.ap); gl.uniform4f(u.Q1, c.turn[0], c.turn[1], 0, 0); } }],
  glsl: `
/* the blades of a shutter: straight edges that all touch one circle. x how far under the next edge, y which blade, z along it */
vec4 blades(vec2 d,float ra,float tn,float uu){float r=max(length(d),1e-3),an=atan(d.y,d.x);const float N=9.;float y=acos(clamp(ra/r,0.,1.)),z=(an-y+tn)/6.28318*N,fz=fract(z),id=floor(z),w=r*6.28318/N*fz*(ra/r);return vec4(w/uu,mod(id,N),sqrt(max(r*r-ra*ra,0.))/uu,fz);}
void set(inout Film f){f.light*=1.-.9*quiet();
#if KIND==1
f.grain=.62;
#else
vec2 p=f.p,c=Q0.xy,d=p-c;float ap=Q0.w,u=UN*Q0.z,r=length(d),RB=326.*u,ra=RB*ap;vec3 now=NOW,back=f.light*(.60+.6*DK);
if(r<RB+4.*u){vec4 b=blades(d,ra,Q1.x,u);float o=smoothstep(-1.,1.,r-ra);
 float br=.55+.55*n1(vec2(b.y*17.+b.x*.05,b.z*.9))+.45*n1(vec2(b.x*1.7,b.z*.05+b.y*5.));
 /* steel, brushed along each blade; where the next one lies on it, its shadow */
 vec3 k=vec3(.036,.038,.043)*(.35+1.15*smoothstep(0.,96.,b.x))*br;
 float nx=cos(b.y*.698+1.2);k*=.72+.55*nx*nx;
 k+=vec3(.62,.65,.72)*smoothstep(1.7,0.,abs(b.x-1.2))*(.28+.72*exp(-(r-ra)/(120.*u)));
 k+=(now*.9+.12)*exp(-max(r-ra,0.)/(46.*u))*(.35+.65*smoothstep(26.,0.,b.x));
 k*=1.-.72*smoothstep(8.*u,0.,abs(r-RB));
 f.light=mix(back*1.2+now*.10,k+f.light*(SHUT==1?0.:.10),o);f.ghost*=1.-.85*o;f.base*=1.-.7*o;f.wear=mix(1.,.6,o);}
else{float q=r/u,s=smoothstep(433.,431.,q);f.light=q<436.?LAY0.rgb:now*.030*exp(-(q-432.)/90.);f.ghost*=1.-s;f.base*=1.-.8*s;}
#endif
}`,
  ring(api) {
    if (this.tx) return this.tx; if (!document.fonts.check('40px "v-text"')) return null; const w = 2048, h = 52, c = U.canvas(w, h), x = U.ctx(c), n = TIMES.length + 3; x.fillStyle = '#000'; x.fillRect(0, 0, w, h); x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.font = '400 34px "v-text"'; for (let i = 0; i < n; i++) { const X = (i + 0.5) * w / n; if (TIMES[i]) x.fillText(TIMES[i], X, 31); x.fillRect(X - 1.4, 0, 2.8, TIMES[i] ? 9 : 5); for (let j = 1; j < 4; j++) x.fillRect(X + j * w / n / 4 - 0.8, 0, 1.6, 5); }
    return (this.tx = api.G.tex(w, h, { src: c, mip: true, repeat: true }));
  },
  * later(api) { yield document.fonts.load('40px "v-text"').catch(() => {}); this.ring(api); yield 0; SIGNS.stone(api); yield 0; },
  /* the hint's words stand outside the screen, and want it as dark behind them as the caption does */
  look() { this.door = places('#door')[0] || null; const w = document.querySelector('#v-say.one'), r = w && rectOf(w); this.said = r ? [{ left: r.left - 14, top: r.top - 8, width: r.width + 28, height: r.height + 16 }] : []; },
  cue(S, st, f, api) {
    const de = document.documentElement.dataset, step1 = de.step || 'door', d = this.door || { left: S.w / 2 - 100, top: S.oy + S.vh / 2 - 100, width: 200, height: 200 }, el = d.el, un = Math.min(S.h / 900, S.w / (S.tall ? 900 : 1100)), t = st.time, cx = d.left + d.width / 2, cy = d.top + d.height / 2;
    const near = !!el && el.matches(':hover,:focus-visible'), out = ['opening', 'gathering', 'chamber', 'closing', 'away'].includes(step1), next = Math.max(0, Math.min(8, +(de.next || 0))), zt = out ? 4 : 1, at = out ? 1.04 : (near ? 0.47 : 0.32) + 0.010 * Math.sin(Math.floor(t * 1.4) * 2.1);
    this.z = toward(this.z, zt, out ? 0.10 : 0.22, f); this.ap = toward(this.ap, at, 0.24, f); this.turn = toward(this.turn === undefined ? next : this.turn, next, 0.3, f); this.near = toward(this.near || 0, near ? 1 : 0, 0.3, f); const inside = this.z >= 3.4, goes = !inside && (Math.abs(this.z - zt) > 0.003 || Math.abs(this.ap - at) > 0.02 || Math.abs(this.turn - next) > 0.004 || Math.abs(this.near - (near ? 1 : 0)) > 0.01);
    const now = lightOf(clock.p), pics = V.pictures.filter((q) => q.kind === 'chamber'), s = 186 * un * this.z, move = MOVED[S.chamber] || MOVED.veil, breath = Math.sin(Math.floor(t * 2) * 0.35), sl = SLEEP[S.chamber] || SLEEP.ouroboros, LATE = FLIGHT[7][0];
    /* going in is a cut as well; on the negative it is shorter, where what was before would lie on the picture as a dark bar */
    if (inside !== this.was) { if (this.was !== undefined) { api.leaves(0.8); if (inside && !HOLD) api.burnIn(...(st.closed ? [0.5, 1.6] : [1.1, 3])); st.clear = 1; } this.was = inside; }
    pics.forEach((q) => { if (q.going < 0 && !q.cut && !HOLD) { q.cut = true; if (!q.over) { api.burnIn(1.35, 3.6); st.clear = 1; } } if (q.going > 0) q.cut = false; });
    /* does something on it move? and has there been a blow? The page counts them at once (progress), and lets what comes of them follow (shown) */
    const root = V.find('.chamber-root')[0], aim = +((root && root.dataset.progress) || 0), is = pics.map((q) => [q.version, Math.round(q.box.x), Math.round(q.box.y)].join()).join(), moved = this.is !== undefined && is !== this.is; this.is = is;
    if (moved) this.moved = S.t; this.stir = S.t - (this.moved || -1e9) < 0.4 ? 1 : toward(this.stir || 0, 0, 0.3, f); if (S.chamber !== this.room) { this.room = S.chamber; this.blow = -1e9; this.aim = aim; } if (aim > this.aim + 0.01) this.blow = S.t; this.aim = aim;
    const g = S.gesture, p = S.ghost || S.ptr, held = !!p.down; this.held = toward(this.held || 0, held ? 1 : 0, held ? 0.25 : 0.1, f);
    return {
      unit: un, dk: this.near, keep: pics.length ? U.lerp(0.91, 0.42, this.stir) : 0.88, habit: 0.05, trail: 1, letter: now.map((v) => v * 0.5 * st.lit), dust: inside ? 0.55 : 0.9, words: said('experimental').concat(this.said || []), ap: [cx, cy, this.z, this.ap], turn: [(goes ? S.t : t) * 0.012 + this.ap * 1.9, (this.turn + 0.5) / 14 * 6.2831853], inside, goes, live: goes && 'light',
      unlit: inside, under: inside ? 1 : 0, paint: inside ? 0.90 : undefined, streak: inside ? 0.6 : 1, ray0: inside ? [0.18, 0.18, 0.20] : undefined, ray1: inside ? [0.66, 0.66, 0.66] : undefined,
      /* the lid is in the middle of the opening */
      things: inside ? [{ of: sl[0], yaw: sl[1] + breath * 0.4, pitch: sl[2] + breath * 0.8, roll: sl[3], x: S.w * sl[4], y: S.oy + S.vh * sl[5], s: sl[6] * un * (S.tall ? 0.72 : 1), iron: sl[0] === 'head' ? 0.13 : 0.6 }] : [{ of: 'head', yaw: 200, pitch: 4 + breath * 0.5, roll: 0, x: cx + 0.35 * s, y: cy - (0.60 - 0.012 * breath) * s, s, iron: 0.2 }],   /* (the iron in it is behind the blades; when they are gone it would stay as a black bar, longer than the face does) */
      lamp: inside ? { rim: [-0.7, 0.5, 0.05], rimC: LATE.map((v) => v * 0.27), rim2: [0.9, -0.1, -0.1], rim2C: LATE.map((v) => v * 0.13), fill: [-0.5, 0.6, 0.6], fillC: LATE.map((v) => v * 0.08), at: [cx, cy, 200 * un], atC: [0, 0, 0], reach: 100 } : { rim: [-0.7, 0.62, 0.22], rimC: [0.95, 0.98, 1.04], fill: [-0.66, 0.62, 0.42], fillC: [0.50, 0.52, 0.56].map((v) => v * (1 + 0.5 * this.near)), at: [cx - 60 * un, cy + 90 * un, 170 * un], atC: now.map((v) => v * (0.60 + 0.5 * this.near)), reach: 240 * un },
      draw: pics.length > 0 && ((api) => {
        const here = pics.filter((q) => !q.cut), own = S.chamber === 'ouroboros', main = here.find((q) => !q.over), b = main && liesAt(S, main), blow = U.clamp(1 - (S.t - this.blow) / 1.1), sn = SEEN[S.chamber], even = U.lerp(0.55, 0.95, this.stir), laid = LAID[S.chamber] || WHOLE, half = root && root.dataset.crop === 'full';
        /* (of adam and of the other there is only a half on each of two sheets.) First the sheet is made dark where they will stand, then what is only to be seen beside them, then they themselves */
        here.forEach((q) => { const b = liesAt(S, q); if (!own || !q.over) api.picture(q, [b.x + b.w / 2, b.y + b.h / 2, b.w, b.h], { amount: 0, hush: 0.94 }); });
        if (b && sn && sn.struck) { const c = (S.tall && sn.tall) || sn.at; SIGNS.flare(api, { x: b.x + b.w * c[0], y: b.y + b.h * c[1], r: b.w * sn.struck[0], age: S.t - this.blow, last: 2.6, glow: st.closed ? 0 : sn.struck[1], ring: 0.9 }); }   /* (through a closed lid light is dark, and would close over them: there only the ring of it is seen, that runs outward) */
        here.forEach((q) => {
          if (own && q.over) return; const b = liesAt(S, q), away = Math.pow(1 - q.k, 1.7), m = away > 0.01 ? 5 : 1, dir = q.over ? -1 : 1, px = b.x + b.w * move[4], py = b.y + b.h * move[5], lit = sn && (sn.at ? (S.tall && sn.tall) || sn.at : [(p.x - b.x) / b.w, (p.y - b.y) / b.h]), by = sn && [lit[0], lit[1], sn.r * b.w, sn.k(g, blow * blow, this.held) * (st.closed && sn.struck ? 0.3 : 1), sn.to];
          for (let i = 0; i < m; i++) {
            const o = away * (m > 1 ? i / (m - 1) : 0) * dir, r = move[0] * o, z = 1 + move[1] * Math.abs(o), X = (b.x + b.w / 2 - px) * z, Y = (b.y + b.h / 2 - py) * z, c = Math.cos(r), e = Math.sin(r);
            api.picture(q, [px + X * c - Y * e + move[2] * o * b.w, py + X * e + Y * c + move[3] * o * b.h, b.w * z, b.h * z], { ...laid, rot: r, amount: 0.84 / m, hush: 0.9 / m, even, by, part: half ? (q.over ? [0, 0.99] : [0.202, 1]) : undefined });
          }
        });
        if (own && b) this.serpent(api, main, g, t);
        if (S.chamber === 'tablet' && b) SIGNS.cut(api, { box: b, g, fresh: blow, k: main.k * main.k });
        if (S.chamber === 'hands' && here.length > 1) { const x = here.map((q) => q.box.x + q.box.w / 2), far = Math.abs(x[1] - x[0]) / 2, z = Math.max(1.5 * un, 1); SIGNS.thread(api, { x: (x[0] + x[1]) / 2, y: b.y + b.h / 2, far, z, g: Math.max(g, 0.5 * this.held), k: main.k * main.k, t }); }
      }),
    };
  },
  /* round her head goes the serpent whose tail is not yet in its mouth. The site hands it over as a sketch of a few points; where it lies in that picture, and how
     far it has got, is kept, and it is drawn here as an animal */
  serpent(api, q, g, t) {
    const z = q.box.w / (q.img.width || 640), slow = CALM ? 0 : Math.sin(t * 0.23) * 0.09, tail = 0.62 * Math.PI + slow, head = tail + U.lerp(0.6 * Math.PI, 2 * Math.PI - 0.05, g) + (CALM ? 0 : 0.05 * Math.sin(t / 0.9) * (1 - g)), near = U.smooth(0.72, 0.93, g), bit = U.smooth(0.965, 0.99, g), flick = CALM ? 0 : Math.max(0, Math.sin(Math.min((t % 2.9) / 0.6, 1) * Math.PI));
    SIGNS.serpent(api, { ring: [q.box.x + 227 * z, q.box.y + 43 * z, 184 * z, 33 * z], tilt: -0.04, tail, head, b: Math.max(5.6 * z, 5.2), k: Math.pow(q.k, 1.5), t, open: U.lerp(U.lerp(0.30, 1.05, near), 0.34, bit), tongue: flick * (1 - near) });
  },
  uniforms(gl, u, S, st, api, cue) { gl.uniform4f(u.Q0, ...cue.ap); gl.uniform4f(u.Q1, cue.turn[0], cue.turn[1], 0, 0); },
  enter() { this.z = 1; this.ap = stands() ? 0.32 : 0.02; this.turn = undefined; this.was = undefined; },
  leave() { this.tx = SIGNS.tx = null; },
};
