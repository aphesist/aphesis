/* the book. Its leaves lie on one another and are seen from the corner. Round the picture they have been cut away,
   sheet after sheet, along its own outline: each lies deeper than the last, a little to one side, and is kept in larger
   pixels, until nothing of it is left. The leaf on top is the page that is read. */
const STACK = HEAD + LIB + OUTS + `
uniform sampler2D MA,MB,PA,PB,BN;uniform vec4 BA,BB;uniform vec4 KS;uniform vec2 LO;uniform float CELL,SPINE;
float mass(sampler2D t,vec4 b,vec2 p){vec2 u=((p-b.xy)/b.zw+.6)/2.2;vec2 o=max(-u,u-1.);float d=max(max(o.x,o.y),0.);vec2 m=texture(t,u).rg;return (m.x*.62+m.y*.55)*exp(-d*9.);}
float L(sampler2D t,vec4 b,vec2 p,float l){vec2 u=(p-b.xy)/b.zw,e=step(vec2(.004),u)*step(u,vec2(.996));return textureLod(t,u,l).r*e.x*e.y;}
vec2 off(float k){return vec2(-12.,19.)*k+vec2(-1.4,1.2)*k*k;}
/* closed (KS.w), there is no picture to cut round: the leaves are whole, and lie under a cover that is a blank page. BA is then the middle of it and half its size */
float field(vec2 p){if(KS.w>0.){vec2 d=abs(p-BA.xy)-BA.zw;return .335-.02*max(d.x,d.y);}float a=KS.x>0.?mass(MA,BA,p)*KS.x:0.,b=KS.y>0.?mass(MB,BB,p)*KS.y:0.;return max(a,b);}
float sheet(vec2 p,float k){return field(p-off(k))-.335-.02*(fbm(p/60.+k*3.)-.5);}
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
  const { G, S, U, M } = E, gl = G.gl, prog = G.prog(FULL, STACK); const turn = { yaw: 0, pitch: 0 }; let text = '', now = [], was = [], head = 0;
  /* the spine: the words of the leaf as they are kept, a row of eight bits to a letter. A new leaf is written over the old
     one from the top */
  function spine(m) {
    const sp = V.find('#spine')[0], r = sp && sp.getBoundingClientRect(); if (!r || !r.height || S.phone) return; const c = E.cell, n = Math.floor(r.height / c), x = Math.round((r.left + r.width / 2) / c) - 4, y = Math.round((r.top + S.oy) / c), q = V.find('#entry')[0] || V.find('#index')[0], t = q ? q.textContent.replace(/\s+/g, ' ').trim() : '';
    if (t && t !== text) { was = now; now = bitsOf(t); text = t; head = V.hold ? n : 0; } if (head < n) head = Math.min(n, head + 9);
    for (let j = 0; j < n; j++) { const b = j < head ? now : was; for (let i = 0; i < 8; i++) if (b[j * 8 + i]) m.r('black', x + i, y + j, 1, 1); }
    if (head < n) { m.r('blue', x - 2, y + head - 1, 12, 3); m.r('lit', x - 1, y + head, 10, 1); }
  }
  return {
    words: 30, marks: spine,
    draw() {
      const L = V.pictures.filter((p) => p.kind === 'leaf').slice(-2), q = (prog.use(), prog.u), sp = V.find('#spine')[0], r = sp && sp.getBoundingClientRect(), none = [0, 0, 1, 1];
      const a = L[0], b = L[1], ta = a && E.mass(a), tb = b && E.mass(b);
      gl.disable(gl.DEPTH_TEST); prog.use(); G.bind(q.MA, 0, ta ? ta.tex : E.bn); G.bind(q.MB, 1, tb ? tb.tex : E.bn); [[a, q.PA, 2], [b, q.PB, 3]].forEach(([p, u, n]) => { if (p) G.picture(p, n); else G.bind(u, n, E.bn); gl.uniform1i(u, n); }); const lod = (p) => (p ? Math.max(0, Math.log2((p.img.naturalWidth || p.img.width) / (p.box.w / E.cell))) : 0); gl.uniform2f(q.LO, lod(a), lod(b)); const bx = (p) => (p ? [p.box.x, p.box.y, p.box.w, p.box.h] : none); const no = V.find('#closed')[0], shut = !!no && !no.hidden, tall = S.h > S.w; gl.uniform4f(q.BA, ...(shut ? [S.w * (tall ? 0.56 : 0.285), S.oy + S.vh * (tall ? 0.37 : 0.52), tall ? S.w * 0.27 : S.vh * 0.215, tall ? S.w * 0.36 : S.vh * 0.285] : bx(a))); gl.uniform4f(q.BB, ...bx(b));
      gl.uniform4f(q.KS, a ? there(a) : 0, b ? there(b) : 0, 1, shut ? 1 : 0); gl.uniform1f(q.CELL, E.fine); gl.uniform1f(q.SPINE, S.phone || !r || !r.width ? S.w * 2 : r.left + r.width / 2 - 14);
      if (a || b || shut) G.full(); gl.enable(gl.DEPTH_TEST);
      const st = Math.floor(E.t * 1.1) / 1.1; turn.yaw = 0.10 * Math.sin(st * 0.55) + (S.ptr.sx / S.w - 0.5) * 0.16; turn.pitch = -0.05 + 0.05 * Math.sin(st * 0.37 + 1);
      L.forEach((p) => E.relief(p, { yaw: turn.yaw, pitch: turn.pitch, depth: 0.30, ceiling: 0.97, reach: 0.72, outward: 2.6, z: 40, cut: 1 }));
    },
  };
}
