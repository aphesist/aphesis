/* wall: three lanterns, a yellow-green, a blue and a rose, whose light is white where all of them fall. One hand is held
   before them, so there are three shadows of it, and each is lit by the other two. A line is printed the same way, once in
   each of the three: new, they fall on one another and it is white; the longer it has been on the wall the further they have
   come apart, and near the pointer they find each other again. */
const WALL = {
  id: 'wall', list: [],
  made: [
    /* thrown plaster: how high it stands, which way it leans, and a crack or two */
    { id: 'plaster', when: (S, st) => !st.closed, glsl: `
#define HT(v) (fb((v)*vec2(.013,.021)+3.)*1.5+.42*fb((v)*.062+7.)+.10*n1((v)*.55))
vec4 made(vec2 p){vec2 w=p/UN,e=vec2(1.6,0.);float h=HT(w),cr=abs(fb(w*.0065+vec2(1.7,8.3))-.5);vec2 g=vec2(HT(w+e.xy)-h,HT(w+e.yx)-h)*5.2;
return vec4(h/2.1,g*.4+.5,1.-.5*smoothstep(.0035,.0,cr)*smoothstep(.45,.7,n1(w*.004+3.)));}` },
    /* closed: the plate, and how unevenly it has been wiped */
    { id: 'plate', when: (S, st) => st.closed, glsl: 'vec4 made(vec2 p){vec2 w=p/UN;return vec4(fb(w*.05)*.5+fb(w*.011+4.)*.7,fb(w*vec2(.012,.05)+2.),0.,1.);}' },
  ],
  glsl: `
/* how much of each lantern the hand keeps off this place: a sharp shadow with a soft one round it */
vec3 cover(){vec3 a=textureLod(X0,uv,0.).rgb,b=textureLod(X1,uv,0.).rgb,c=textureLod(X2,uv,0.).rgb;return clamp(vec3(mix(a.r,b.r,.35)*1.05,mix(b.g,c.g,.35)*1.08,mix(b.b,c.b,.8)*1.14),0.,1.);}
void set(inout Film f){vec2 p=f.p;
#if SHUT==1
/* the hand itself, seen through. Where something is written the plate has been wiped, so that it can be read */
vec2 l=LAY1.rg;float wq=quiet();wq=smoothstep(.12,.62,wq+(l.g-.5)*.5*step(.001,wq));f.light=f.light*1.1*(1.-.93*wq)+vec3(.07)*l.r*(1.-.5*wq);f.ghost*=.6*(1.-.9*wq);
#else
/* every lantern stands somewhere else, so each finds other sides of the plaster */
vec4 k=LAY0;float h=k.r*2.1;vec2 g=(k.gb-.5)*2.5;
vec3 o=cover(),r=vec3(length(p-Q0.xy)/Q0.z,length(p-Q1.xy)/Q1.z,length(p-Q2.xy)/Q2.z);
/* the disc of a lantern: even, its edge a little brighter, and a breath of light outside it */
vec3 on=smoothstep(vec3(1.012),vec3(.985),r+(h-.9)*.012)*(.90+.16*smoothstep(vec3(.90),vec3(1.),r)-.30*r*r*.6)+.075*exp(-max(r-1.,0.)*4.2);
vec3 re=vec3(1.+dot(g,normalize(Q0.xy-p)),1.+dot(g,normalize(Q1.xy-p)),1.+dot(g,normalize(Q2.xy-p)));
on*=max(re,.12)*(1.-.94*o);
vec3 l=(vec3(.63,.90,.20)*on.x+vec3(.14,.29,.92)*on.y+vec3(.68,.19,.39)*on.z)*k.a*.235*(.72+.34*h)*(1.-.46*quiet());
f.light=l+f.light*.9;f.ghost=vec3(0.);f.base*=.3;f.wear=.45;f.grain=.7;
#endif
}`,
  look() {
    this.list = V.find('#lines .line-text, #wallHead .title, #hush .aph-gloss').map((e) => {
      const big = e.classList.contains('title'), line = !big && !!e.closest('#lines'), s = big ? [...e.childNodes].filter((n) => !(n.classList && n.classList.contains('sr'))).map((n) => n.textContent).join('').trim() : e.textContent;
      if (e.__far === undefined) e.__far = big ? 0.42 : 1 - U.clamp(((parseFloat(getComputedStyle(e.parentElement).getPropertyValue('--alpha')) || 1) - 0.46) / 0.5);
      return Object.assign(rectOf(e), { big, line, s });
    });
  },
  cue(S, st, f) {
    const ph = S.tall, un = ph ? S.vh / 844 * 0.72 : Math.min(S.h / 900, S.w / 1360), t = st.time, p = S.ptr, k = p.seen && !ph && !CALM ? [(p.x / S.w - 0.5), (p.y / S.h - 0.5)] : [0, 0], m = this.m = (this.m || [0, 0]).map((v, i) => toward(v, k[i], 0.14, f)), goes = Math.hypot(k[0] - m[0], k[1] - m[1]) > 0.0012;
    const X = (x) => S.w * x, Y = (y) => S.oy + S.vh * y, q = Math.floor(t * 4), bend = 9 * Math.sin(Math.floor(t * 3) * 0.17), sway = 4 * Math.sin(Math.floor(t * 3) * 0.11 + 1);
    /* one hand: nearer to a lantern its shadow is larger, and the three part when the hand (the pointer) goes to the side */
    const hand = (x, y, s, mask) => ({ of: 'hand', yaw: 92, pitch: 171 + bend * 0.6, roll: 25 + sway, x, y, s: s * un, mask }), dx = m[0] * S.w * 0.16, dy = m[1] * 60;
    const things = ph ? [[0.30, 0.600, 28.5], [0.38, 0.618, 29.5], [0.47, 0.642, 31]].map((q, i) => hand(X(q[0]), Y(q[1]), q[2] * S.w / 390 / un, [0, 1, 2].map((j) => (i === j ? 1 : 0))))
      : [hand(X(0.300) - dx * 0.6, Y(0.575) - dy, 82, [1, 0, 0]), hand(X(0.362) - dx * 0.95, Y(0.590) - dy, 84, [0, 1, 0]), hand(X(0.432) - dx * 1.4, Y(0.615) - dy, 88, [0, 0, 1])];
    const tr = (i) => (rnd(q + i * 7) - 0.5) * 1.6 * un, R1 = (ph ? 330 : 600) * un; this.near(S, st);
    return {
      unit: un, things, masks: true, keep: 0.72, soft: st.closed ? 40 : 38, unseen: !st.closed, live: goes && 'light', dust: 0.7, titleTrail: 0, letter: [0, 0, 0], streak: 0, trail: 0.8,
      words: said('wall').concat(this.list.filter((r) => r.line && r.width > 2 && r.height > 2 && seen(r)).map((r) => ({ left: r.left - 14, top: r.top - 6, width: r.width + 28, height: r.height + 12 }))).slice(0, 14),
      lanterns: ph ? [[X(0.20), Y(0.36), R1], [X(0.86), Y(0.42), R1], [X(0.48), Y(0.74), R1 * 1.05]] : [[X(0.375) + m[0] * 90 + tr(0), Y(0.42) + tr(1), R1], [X(0.635) + m[0] * 60 + tr(2), Y(0.38) + tr(3), R1 * 0.95], [X(0.50) + m[0] * 30 + tr(4), Y(0.68) + tr(5), R1 * 0.97]],
      ray0: [0.30, 0.30, 0.33], ray1: [1.0, 1.0, 1.0],
    };
  },
  uniforms(gl, u, S, st, api, cue) { cue.lanterns.forEach((l, i) => gl.uniform4f(u['Q' + i], l[0], l[1], l[2], 0)); ['E0', 'D0', 'U1'].forEach((k, i) => api.own(u, i, api.sheet(k).t)); },
  /* each line in its three prints: how far apart they are is how long it has been there, and how far away */
  near(S) {
    const p = S.ptr, R = S.phone ? 120 : 250;
    this.list.forEach((r) => {
      const e = r.el; if (e.dataset.t !== r.s) { e.dataset.t = r.s; e.__t = S.t; }
      const dx = Math.max(r.left - p.x, 0, p.x - r.left - r.width), dy = Math.max(r.top - p.y, 0, p.y - r.top - r.height), near = p.seen && !S.phone ? 1 - U.smooth(10, R, Math.hypot(dx, dy)) : 0;
      const age = HOLD ? 0.5 : U.clamp((S.t - e.__t) / 20), off = r.big ? 0.034 : 0.012 + 0.10 * e.__far * (0.35 + 0.65 * age) + 0.09 * age * age, v = (Math.round(off * (1 - near) * (age < 1 ? 500 : 1000)) / (age < 1 ? 500 : 1000)).toFixed(3); if (e.__off !== v) { e.__off = v; e.style.setProperty('--off', v + 'em'); }
    });
  },
};
