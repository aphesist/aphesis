/* gate: the inside of an eye. Its vessels go round the one place that has none, where it looks, and all of it is dim with
   the purple that light takes away; where light fell last it is still bleached: a window, with the letter standing in it, and
   its sun on a wall, upside down as every picture in an eye is. (In 1878 a physiologist fixed the last thing a rabbit had
   seen in its retina, a window with its cross, in alum. He called it an optogram.) The vessels lie before it all, and kept
   the light off what is behind them. Closed, it is the negative, and that is the colour an eye really has inside. */
const GATE = {
  id: 'gate',
  glsl: `
/* a window with an arch, one bar down it and two across: less than nothing in a pane. Its half width is 1, up is up */
float panes(vec2 v){float o=v.y<.9?max(abs(v.x)-1.,-1.55-v.y):length(vec2(v.x,v.y-.9))-1.;return max(o,-min(abs(v.x)-.05,min(abs(v.y-.9)-.045,abs(v.y+.32)-.06)));}
void set(inout Film f){vec2 p=f.p,q=(p-Q0.xy)/Q0.z,tq=q+vec2(.60,.515);vec3 now=flight(PH);float ec=length(q),g=fb(p*.012/UN),g2=fb(p*.06/UN+5.);
/* the vessels, and what runs in them */
float od=length((tq-vec2(.285,.49))*vec2(1.12,1.)),come=1.-smoothstep(Q1.x-.12,Q1.x,od),v=texture(X0,tq).r*step(abs(tq.x-.5),.499)*step(abs(tq.y-.5),.499),s=textureLod(X0,tq,3.4).r*step(abs(tq.x-.5),.499)*step(abs(tq.y-.5),.499);
float beat=.78+.36*exp(-sq((fract(od*.9-T*.42)-.5)/.12));
/* the room, as it fell in: turned over both ways and bent, sharp only where the eye looked */
vec2 m=vec2(-q.x,q.y)*(1.+1.5*dot(q,q));float sf=.035+3.2*ec*ec+.05*g2;
float win=1.-smoothstep(-sf,sf,panes((m-vec2(0.,-.047))/.094)+(g2-.5)*.10);
vec2 z=m-vec2(-.330,.020);z.y+=z.x*.52;float sun=1.-smoothstep(-.20,.26,panes(z/vec2(.092,.088)));
float side=smoothstep(-.196,-.204,m.x)*(1.-smoothstep(.0,.01,abs(m.y-.01)-.215-.62*(-m.x-.2)));
vec2 e=(vec2(.5-q.x/.185,.46-(q.y+.005)/.185)+.25)/1.5;float d=e.x>0.&&e.y>0.&&e.x<1.&&e.y<1.?texture(PHI,e).r:.5,o=1.-smoothstep(-.012,.014,d+(g2-.5)*.022);
float bl=clamp(max(win*(.93-.10*g)*(1.-.94*o),max(sun*.46,side*.13)+.05*g*g),0.,1.);
/* what the light did not reach is still purple; what it reached has none left */
vec3 pur=vec3(.088,.013,.062)*(.50+.95*g)*(.75+.5*g2),pale=mix(vec3(.56,.54,.50),now*.85+.10,.42);
vec3 k=mix(pur,pale,bl);k*=1.-.80*smoothstep(.15,.85,v)*(.35+.65*bl);
k+=vec3(.90,.93,1.02)*(v*v*.80*beat+s*.13)*come*(1.-.92*bl)*(1.10-.95*ec);
k+=now*.55*exp(-abs(d)*70.)*win;
/* where they all come in it does not see */
k+=vec3(.74,.76,.82)*((1.-smoothstep(.026,.044,od))*(.40+.45*smoothstep(.004,.026,od))*(1.-.7*v)+.16*exp(-od*20.))*(.4+.6*come);
/* the dimmer pit in the middle, and the end of the light */
k*=1.-.35*exp(-sq(ec/.055))*(1.-bl);k*=1.05-.86*smoothstep(.22,.74,ec+(g-.5)*.10);
f.light=f.light+k*Q0.w;f.base*=.5;f.ghost*=.6;f.light*=1.-.93*quiet(p,30.*UN)*Q1.y;}`,
  /* grown, not drawn: each vessel goes on from where it is, turning about the place that has none, and gives off smaller ones */
  tree(api) {
    if (this.tx) return this.tx; const N = 1280, c = U.canvas(N, N), x = U.ctx(c), z = N / 1024; let a = 5, n = 0; const r = () => (a = (Math.imul(a, 1664525) + 1013904223) >>> 0) / 4294967296, O = [0.285, 0.49], M = [0.60, 0.515], todo = [];
    x.fillStyle = '#000'; x.fillRect(0, 0, N, N); x.lineCap = 'round';
    [[-1.25, 8.5, 1], [1.22, 8, 1], [-1.02, 6, 1.15], [1, 5.8, 1.15], [-2, 5, -0.22], [2.05, 5.2, -0.22], [-2.45, 4, -0.12], [2.6, 3.8, -0.12], [-0.3, 2.3, 0], [0.35, 2.1, 0], [3.1, 2.8, 0]].forEach(([an, w, t]) => todo.push([O[0] + Math.cos(an) * 0.012, O[1] + Math.sin(an) * 0.012, an, w, t, 0, 0.13]));
    while (todo.length && n < 12000) {
      let [X, Y, an, w, t, deep, wob] = todo.shift(), left = 0.03 + r() * 0.06; const ds = 0.0075;
      while (w > 0.5) {
        n++; const X2 = X + Math.cos(an) * ds, Y2 = Y + Math.sin(an) * ds; if ((X2 - 0.5) ** 2 + (Y2 - 0.5) ** 2 > 0.235 || (X2 - M[0]) ** 2 + (Y2 - M[1]) ** 2 < (0.045 + 0.02 * r()) ** 2) break;
        const g = Math.round(105 + 140 * Math.min(1, w / 6)); x.strokeStyle = 'rgb(' + g + ',' + g + ',' + g + ')'; x.lineWidth = Math.max(1, w * z); x.beginPath(); x.moveTo(X * N, Y * N); x.lineTo(X2 * N, Y2 * N); x.stroke(); X = X2; Y = Y2;
        const da = ((Math.atan2(M[1] - Y, M[0] - X) - an + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI; an += t * da * 0.03 + (r() - 0.5) * wob; w *= [0.994, 0.984, 0.976, 0.965][Math.min(3, deep)]; left -= ds;
        if (left < 0) { const s = r() > 0.5 ? 1 : -1, b = 0.45 + 0.55 * r(); if (deep < 4) todo.push([X, Y, an + s * b, w * (0.45 + 0.33 * r()), deep ? 0 : t * 0.2, deep + 1, wob * 1.35]); an -= s * b * 0.16; w *= 0.94; left = (0.04 + r() * 0.055) * [1, 0.95, 1.1, 1.4][Math.min(3, deep)]; }
      }
    }
    return (this.tx = api.G.tex(N, N, { src: c, mip: true }));
  },
  cue(S, st) {
    const ph = S.tall, un = ph ? S.w / 430 : Math.min(S.h / 900, S.w / 1360), w = V.words(), eye = w.find((q) => q.k === 'eye'), desk = w.filter((q) => q.k === 'column'), at = eye ? [eye.left + eye.width / 2, eye.top + eye.height / 2] : [S.w / 2, S.oy + S.vh * 0.46];
    return { unit: un, things: [], keep: 0.8, letter: lightOf(clock.p).map((v) => v * 0.5 * st.lit), dust: 0.7, words: eye ? w.filter((q) => q.k === 'line').map((r) => ({ left: r.left - 6, top: r.top + r.height * 0.15, width: r.width + 12, height: r.height * 0.9 })) : desk, retina: [at[0], at[1], (ph ? 1020 : 1400) * un, eye || !desk.length ? 1 : 0.4], dye: [V.hold || V.reduced ? 9 : 0.04 + st.since * 0.42, eye ? 0.86 : 1] };
  },
  uniforms(gl, u, S, st, api, cue) { api.G.bind(u.X0, 7, this.tree(api)); gl.uniform4f(u.Q0, ...cue.retina); gl.uniform4f(u.Q1, cue.dye[0], cue.dye[1], 0, 0); },
  leave() { this.tx = null; },
};
