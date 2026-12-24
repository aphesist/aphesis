/* descent: a shutter. The door is its small opening, with somebody asleep behind it; round it stand the times, and for each
   chamber the ring has gone on by one, to a longer exposure. Pressed, the blades open and one goes through. A chamber is
   nothing but film: its picture comes as single hits of light, and it was moving while it was taken, each in its own way.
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
const DESCENT = {
  id: 'descent', uses: ['pic'], z: 1, ap: 0.3, door: null,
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
#if KIND==0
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
  * later(api) { yield document.fonts.load('40px "v-text"').catch(() => {}); this.ring(api); yield 0; },
  look() { this.door = places('#door')[0] || null; },
  cue(S, st, f, api) {
    const de = document.documentElement.dataset, step1 = de.step || 'door', d = this.door || { left: S.w / 2 - 100, top: S.oy + S.vh / 2 - 100, width: 200, height: 200 }, el = d.el, un = Math.min(S.h / 900, S.w / (S.tall ? 900 : 1100)), t = st.time, cx = d.left + d.width / 2, cy = d.top + d.height / 2;
    const near = !!el && el.matches(':hover,:focus-visible'), out = ['opening', 'gathering', 'chamber', 'closing', 'away'].includes(step1), next = Math.max(0, Math.min(8, +(de.next || 0))), zt = out ? 4 : 1, at = out ? 1.04 : (near ? 0.47 : 0.32) + 0.010 * Math.sin(Math.floor(t * 1.4) * 2.1);
    this.z = toward(this.z, zt, out ? 0.10 : 0.22, f); this.ap = toward(this.ap, at, 0.24, f); this.turn = toward(this.turn === undefined ? next : this.turn, next, 0.3, f); this.near = toward(this.near || 0, near ? 1 : 0, 0.3, f); const inside = this.z >= 3.4, goes = !inside && (Math.abs(this.z - zt) > 0.003 || Math.abs(this.ap - at) > 0.02 || Math.abs(this.turn - next) > 0.004 || Math.abs(this.near - (near ? 1 : 0)) > 0.01);
    const now = lightOf(clock.p), pics = V.pictures.filter((q) => q.kind === 'chamber'), s = 186 * un * this.z, move = MOVED[S.chamber] || MOVED.veil, breath = Math.sin(Math.floor(t * 2) * 0.35), sl = SLEEP[S.chamber] || SLEEP.ouroboros, LATE = FLIGHT[7][0];
    /* going in is a cut as well */
    if (inside !== this.was) { if (this.was !== undefined) { if (inside && !HOLD) api.burnIn(1.1, 3); st.clear = 1; } this.was = inside; }
    pics.forEach((q) => { if (q.going < 0 && !q.cut && !HOLD) { q.cut = true; if (!q.over) { api.burnIn(1.35, 3.6); st.clear = 1; } } if (q.going > 0) q.cut = false; });
    return {
      unit: un, dk: this.near, keep: pics.length ? 0.935 : 0.88, habit: 0.05, trail: 1, letter: now.map((v) => v * 0.5 * st.lit), dust: 0.9, words: V.words(), ap: [cx, cy, this.z, this.ap], turn: [(goes ? S.t : t) * 0.012 + this.ap * 1.9, (this.turn + 0.5) / 14 * 6.2831853], inside, goes, live: goes && 'light',
      /* the lid is in the middle of the opening */
      things: inside ? [{ of: sl[0], yaw: sl[1] + breath * 0.4, pitch: sl[2] + breath * 0.8, roll: sl[3], x: S.w * sl[4], y: S.oy + S.vh * sl[5], s: sl[6] * un * (S.tall ? 0.72 : 1), iron: sl[0] === 'head' ? 0.13 : 0.6 }] : [{ of: 'head', yaw: 200, pitch: 4 + breath * 0.5, roll: 0, x: cx + 0.35 * s, y: cy - (0.60 - 0.012 * breath) * s, s }],
      lamp: inside ? { rim: [-0.7, 0.5, 0.05], rimC: LATE.map((v) => v * 0.58), rim2: [0.9, -0.1, -0.1], rim2C: LATE.map((v) => v * 0.30), fill: [-0.5, 0.6, 0.6], fillC: LATE.map((v) => v * 0.20), at: [cx, cy, 200 * un], atC: [0, 0, 0], reach: 100 } : { rim: [-0.7, 0.62, 0.22], rimC: [0.95, 0.98, 1.04], fill: [-0.66, 0.62, 0.42], fillC: [0.50, 0.52, 0.56].map((v) => v * (1 + 0.5 * this.near)), at: [cx - 60 * un, cy + 90 * un, 170 * un], atC: now.map((v) => v * (0.60 + 0.5 * this.near)), reach: 240 * un },
      draw: pics.length > 0 && ((api) => {
        pics.forEach((q) => {
          if (q.cut) return; const b = q.box, away = Math.pow(1 - q.k, 1.7), m = away > 0.01 ? 5 : 1, dir = q.over ? -1 : 1, px = b.x + b.w * move[4], py = b.y + b.h * move[5];
          for (let i = 0; i < m; i++) {
            const o = away * (m > 1 ? i / (m - 1) : 0) * dir, r = move[0] * o, z = 1 + move[1] * Math.abs(o), X = (b.x + b.w / 2 - px) * z, Y = (b.y + b.h / 2 - py) * z, c = Math.cos(r), e = Math.sin(r);
            api.picture(q, [px + X * c - Y * e + move[2] * o * b.w, py + X * e + Y * c + move[3] * o * b.h, b.w * z, b.h * z], { rot: r, amount: 1.12 / m, edge: 0.13 });
          }
        });
      }),
    };
  },
  uniforms(gl, u, S, st, api, cue) { gl.uniform4f(u.Q0, ...cue.ap); gl.uniform4f(u.Q1, cue.turn[0], cue.turn[1], 0, 0); },
  enter() { this.z = 1; this.ap = HOLD ? 0.32 : 0.02; this.turn = undefined; this.was = undefined; },
  leave() { this.tx = null; },
};
