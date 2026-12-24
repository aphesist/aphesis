/* the book. Its leaves lie on one another and are seen from the corner. Round the picture they have been cut away,
   sheet after sheet, along its own outline: each lies deeper than the last, a little to one side, and is kept in larger
   pixels, until nothing of it is left. The leaf on top is the page that is read. */
const STACK = HEAD + LIB + OUTS + `
uniform sampler2D MA,MB,PA,PB;uniform vec4 BA,BB;uniform vec4 KS;uniform vec2 LO;uniform float CELL,SPINE;
float mass(sampler2D t,vec4 b,vec2 p){vec2 u=((p-b.xy)/b.zw+.6)/2.2,o=max(-u,u-1.);float d=max(o.x,o.y);vec2 m=textureLod(t,u,0.).rg;return (m.x*.62+m.y*.55)*(d>0.?exp(-d*9.):1.);}
float L(sampler2D t,vec4 b,vec2 p,float l){vec2 u=(p-b.xy)/b.zw,e=step(vec2(.004),u)*step(u,vec2(.996));return textureLod(t,u,l).r*e.x*e.y;}
vec2 off(float k){return vec2(-12.,19.)*k+vec2(-1.4,1.2)*k*k;}
/* closed (KS.w), there is no picture to cut round: the leaves are whole, and lie under a cover that is a blank page. BA is then the middle of it and half its size */
float field(vec2 p){if(KS.w>0.){vec2 d=abs(p-BA.xy)-BA.zw;return .335-.02*max(d.x,d.y);}float a=KS.x>0.?mass(MA,BA,p)*KS.x:0.,b=KS.y>0.?mass(MB,BB,p)*KS.y:0.;return max(a,b);}
/* how far inside of leaf k a place is. Its edge wanders by a hundredth, which is only asked for near it */
float sheet(vec2 p,float k){float f=field(p-off(k))-.335;return f<-.0101||f>.069?f:f-.02*(fbm(p/60.+k*3.)-.5);}
void main(){
  vec2 p=gl_FragCoord.xy*CELL;if(KS.w>0.){float s=sheet(p,0.);if(s>.05)discard;if(s>0.){Z=vec4(.85,.6,1./8.,.02);K=vec4(.25,0.,0.,1.);return;}}
  for(int i=1;i<7;i++){float k=float(i),s=sheet(p,k);if(s<=0.)continue;
    vec2 q=p-off(k);float a=0.;if(KS.x>0.)a=max(a,(L(PA,BA,q,LO.x+k)*1.3-L(PA,BA,q,LO.x+k+2.)*.3)*KS.x);if(KS.y>0.)a=max(a,(L(PB,BB,q,LO.y+k)*1.3-L(PB,BB,q,LO.y+k+2.)*.3)*KS.y);
    float over=sheet(p+vec2(5.,-6.),k-1.),sh=over>0.?.45:0.,rim=s<.022+.006*k?1.:0.;
    float t=pow(clamp((a-.03)/.8,0.,1.),.7),den=.94-.12*k;
    float ink=rim>0.?0.:clamp((1.-t)*den+sh,0.,.97),lit=rim>0.?.75-.09*k:(t+KS.w*.62)*(.8-.1*k)*(1.-sh*1.6);
    Z=vec4(ink,lit,(1.+k*.86)/8.,.02+.10*k);K=vec4(sh>0.&&rim<=0.?.30:0.,0.,0.,1.);if(p.x>SPINE)discard;return;}
  discard;}`;
function book(E) {
  const { G, S } = E, gl = G.gl, prog = G.prog(UNDER, STACK), leaves = () => V.pictures.filter((p) => p.kind === 'leaf').slice(-2); let raw = '', text = '', now = [], was = [], from = 0, head = 0, rows = 0, sp = null, shut = false, asked = -1e9;
  /* the spine: the words of the leaf as they are kept, a row of eight bits to a letter. A new leaf is written over the old
     one from the top */
  function spine(m) {
    if (!sp || !sp.h || S.phone) return; const c = E.cell, n = rows = Math.floor(sp.h / c), x = Math.round((sp.x + sp.w / 2) / c) - 4, y = Math.round(sp.y / c); head = V.hold ? n : Math.min(n, Math.floor(9 * (E.run - from)));
    for (let j = 0; j < n; j++) { const b = j < head ? now : was; for (let i = 0; i < 8; i++) if (b[j * 8 + i]) m.r('black', x + i, y + j, 1, 1); }
    if (head < n) { m.r('blue', x - 2, y + head - 1, 12, 3); m.r('lit', x - 1, y + head, 10, 1); }
  }
  /* the leaves under the picture, as far as there can be any */
  function stack(L) {
    const [a, b] = L, m = L.map((p) => E.relief.mass(p)), q = (prog.use(), prog.u), tall = S.h > S.w, c = E.px, no = [0, 0, 1, 1], bx = (p) => (p ? [p.box.x, p.box.y, p.box.w, p.box.h] : no), lod = (p) => (p ? Math.max(0, Math.log2(p.img.width / (p.box.w / (2 * c)))) : 0);
    const cover = [S.w * (tall ? 0.56 : 0.285), S.oy + S.vh * (tall ? 0.37 : 0.52), tall ? S.w * 0.27 : S.vh * 0.215, tall ? S.w * 0.36 : S.vh * 0.285], to = [1e9, 1e9, -1e9, -1e9], more = (x0, y0, x1, y1) => { to[0] = Math.min(to[0], x0 - 124); to[1] = Math.min(to[1], y0 - 2); to[2] = Math.max(to[2], x1 + 2); to[3] = Math.max(to[3], y1 + 159); };
    if (shut) more(cover[0] - cover[2], cover[1] - cover[3], cover[0] + cover[2], cover[1] + cover[3]); L.forEach((p, i) => { const r = m[i] && m[i].reach(there(p)), d = p.box; if (r) more(d.x + r[0] * d.w, d.y + r[1] * d.h, d.x + r[2] * d.w, d.y + r[3] * d.h); }); if (to[2] < to[0]) return;
    [[q.MA, 0], [q.MB, 1]].forEach(([u, i]) => G.bind(u, i, m[i] ? m[i].tex : E.bn)); [[q.PA, a], [q.PB, b]].forEach(([u, p], i) => { if (p) G.picture(p, 2 + i, { mono: true }); else G.bind(u, 2 + i, E.bn); gl.uniform1i(u, 2 + i); });
    gl.uniform2f(q.LO, lod(a), lod(b)); gl.uniform4f(q.BA, ...(shut ? cover : bx(a))); gl.uniform4f(q.BB, ...bx(b)); gl.uniform4f(q.KS, m[0] ? there(a) : 0, m[1] ? there(b) : 0, 1, shut ? 1 : 0); gl.uniform1f(q.CELL, c); gl.uniform1f(q.SPINE, S.phone || !sp || !sp.w ? S.w * 2 : sp.x + sp.w / 2 - 14);
    gl.enable(gl.SCISSOR_TEST); const x = Math.max(0, Math.floor(to[0] / c)), y = Math.max(0, Math.floor(to[1] / c)); gl.scissor(x, y, Math.max(0, Math.min(E.vw, Math.ceil(to[2] / c)) - x), Math.max(0, Math.min(E.vh, Math.ceil(to[3] / c)) - y)); G.full(); gl.disable(gl.SCISSOR_TEST);
  }
  /* the leaf is turned a little, in steps, and with the hand */
  const pose = () => { const st = Math.floor(E.t * 1.1) / 1.1; return [0.10 * Math.sin(st * 0.55) + (E.lean[0] / S.w - 0.5) * 0.16, -0.05 + 0.05 * Math.sin(st * 0.37 + 1)]; }, under = (L) => [L.map((p) => E.relief.key(p)).join(), shut, sp && sp.x, sp && sp.w].join();
  return {
    progs: [prog], words: 30, marks: spine, slips: true,
    read(t) {
      if (t - asked < 80) return; asked = t; const e = V.find('#spine')[0], r = e && e.getBoundingClientRect(), no = V.find('#closed')[0], q = V.find('#entry')[0] || V.find('#index')[0], w = q ? q.textContent : ''; sp = r ? { x: r.left, y: r.top + S.oy, w: r.width, h: r.height } : null; shut = !!no && !no.hidden;
      if (w === raw) return; raw = w; const s = w.replace(/\s+/g, ' ').trim(); if (s && s !== text) { was = now; now = bitsOf(s); text = s; from = E.run - 1; }
    },
    live: () => head < rows,
    key() { const L = leaves(); return [under(L), pose(), E.sun, L.some((p) => p.erosion > 0.45) ? E.slip : ''].join(); },
    draw(all) {
      const L = leaves(), [yaw, pitch] = pose(), going = L.some((p) => p.going); if (all && !going) E.keep('book' + under(L), () => stack(L));
      L.forEach((p) => E.relief(p, { yaw, pitch, depth: 0.30, ceiling: 0.97, reach: 0.72, outward: 2.6, z: 40, cut: 1, only: !all })); if (all && going) stack(L);
    },
  };
}
