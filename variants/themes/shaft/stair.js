/* the stair: in this world a picture is one line. Whoever looks down the well sees a single stair going round and round, and
   where the picture is light its treads are wide, where it is dark there is nearly nothing between them and the drop. The
   whole of a face unrolls that way from the tip of a nose. The well's own bottom is always put at the place that matters: an
   eye socket, a hub, the gap between two hands. The turns run slowly outward, because we are still falling; the picture
   falls with us and stays.
   It is the lesson of an engraving of 1649, made with one line that begins at the middle and is never lifted. */
const STAIR = `
/* the well seen from above: how far a point is from the axis, and which way, for an eye that is not on the axis */
vec3 well(vec2 q,vec4 c){vec2 v=q-c.xy;float a=dot(c.zw,v),k=1.-dot(c.zw,c.zw),r=(a+sqrt(a*a+k*dot(v,v)))/k;vec2 u=v+c.zw*r;return vec3(u/max(length(u),1e-3),r);}
/* one stair, going down: .x white of the treads, .y ink on them, .z how much of the ground it covers, .w the pencil.
   All of it is planned in blue from the middle outward, on a wall painted over for it, and then inked the same way; when
   it goes the ink is lifted first. GO is how far a flight has got: at 0 it is only pencil */
vec4 stair(int n,vec2 q,vec4 c,float flow,out float ton,out vec4 st,out float nt){
 vec3 g=well(q,c);float r=g.z,th=atan(g.y,g.x)/6.2831853+.5,b=bulge(n,q),ds=min(LN*r,15.)*b,rr=max(r-ds,.01);
 float t=log(1.+WIDER*rr/P0)/WIDER-th-flow,i=floor(t),f=t-i,sp=P0+WIDER*rr;
 float rc=P0*(exp(WIDER*(i+.5+th+flow))-1.)/WIDER,rs=max(rc,0.)+ds;vec2 w=c.xy-c.zw*rs+g.xy*rs;
 float oc=floor(log2(max(rc,5.)/9.)*2.)*.5,N=max(7.,floor(6.2831853*9.*exp2(oc)*1.19/ST)),s=th*N,j=floor(s),e=s-j,al=6.2831853*max(rc,1.)/N;
 float L=mix(7.,26.,h1(vec2(i,3.7))),fl=floor((s+h1(vec2(i,9.1))*60.)/L),sr=h1(vec2(i*1.7+float(n)*31.,fl*2.3));
 vec2 p=pic(n,mix(w,q,.36),sr,i);float l=p.x;ton=l;st=vec4(i,j,sr,sp);nt=0.;if(p.y<=0.)return vec4(0.);
 float px=1./D,wd=mix(.07,.945,l),d=1.-f,in_=1.-smoothstep(wd-px/sp*.9,wd+px/sp*.35,d);
 float x=min(e,1.-e)*al,ln=(1.-smoothstep(.12,.12+px*1.3,x))*mix(1.,.3,smoothstep(.5,.95,l))*step(h1(vec2(j,i)),mix(1.1,.5,smoothstep(.55,.95,l)));
 float sh=(1.-smoothstep(0.,mix(1.15,.02,smoothstep(.1,.9,l)),e))*step(.3,h1(vec2(j*3.,i)))*.9;                       /* each step in the shade of the one above */
 float rail=(wd*sp>4.4?1.-smoothstep(px*.45,px*1.5,abs(d-wd+1.5/sp)*sp):0.)*mix(.9,.35,l);
 float land=step(.9,h1(vec2(fl,i*5.)))*step(.35,l);ln*=1.-land*.85;sh*=1.-land;
 float ink=max(max(ln,rail),sh);
 /* the side of the stair, below the tread: its balusters, only just */
 float bal=(1.-smoothstep(px*.3,px*1.1,abs(fract(s*2.)-.5)*al*.5))*step(wd,d)*step(d,wd+.34)*smoothstep(.08,.35,l)*.75;
 /* by night nothing is lit but the edge of each step, and it is as broad as the picture is light there */
 if(NIGHT>0.){float r2=h1(vec2(j*1.3,i)),tk=al*.44*pow(l,.8)*step(.05+r2*.12,l)*step(r2,.955+.045*l),y=abs(d-.5)-mix(.24,.455,l);
  nt=(1.-smoothstep(tk-px*.5,tk+px*.6,abs(e-.5)*al))*(1.-smoothstep(-px/sp*.5,px/sp*.8,y))*step(.02,tk)*mix(.62,1.,l)*(1.-.75*step(.985,h1(vec2(j,i+floor(T*1.1+r2*7.)*3.))));
  nt=max(nt,(1.-smoothstep(px*.3,px*1.1,abs(d-.02)*sp))*.2*smoothstep(.0,.2,l));}
 /* and the dark it stands in, that ends where a flight ends */
 float gd=step(.05+h1(vec2(fl*1.9,i*.7))*.3,near(n,w)+l*.7);
 if(GO<.02){float a=h1(vec2(fl*2.3,i*1.9)),o=max(1.-smoothstep(px*.45,px*1.4,abs(d-wd)*sp),(1.-smoothstep(px*.45,px*1.4,(1.-d)*sp))*step(a,.8));
  o=max(o,(1.-smoothstep(px*.4,px*1.3,x))*in_*step(h1(vec2(j*.7,i+3.)),.25+l*.6));o=max(o,(1.-smoothstep(px*.4,px*1.3,abs(fract((d*.8+s*1.3)*1.5)-.5)*sp*.8))*step(l,.42)*step(.06,l)*.75);
  o*=.62+.38*a;nt=o*.95;return vec4(mix(1.,o,SHEET),0.,p.y,o);}
 return vec4(max(in_*(1.-ink),bal),max(in_*ink,gd),p.y,step(h1(vec2(i*3.3,fl))+.001,RD*8.*smoothstep(.3,.12,l))*in_);}
`;
/* what the stair asks of a picture: how lit a place is, and whether the flight that passes there was ever built */
const WELL = `#version 300 es
precision highp float;out vec4 O;uniform vec2 R;uniform vec4 PB[2],PA[2],CA[2],CZ[8];uniform float SF,D,T,NIGHT,P0,WIDER,ST,LN,FLOW,TWO,RD;uniform int ZN;uniform sampler2D PT0,PT1;
uniform vec3 PAPER,INKC,ACC,NPAPER,NINK,NACC;const float SHEET=0.;float GO=1.;
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n1(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float tx(int n,vec2 w,float lod){vec2 u=(w-PB[n].xy)/PB[n].zw,e=min(u,1.-u);if(min(e.x,e.y)<=-.09)return 0.;float m=n==0?textureLod(PT0,u,lod).r:textureLod(PT1,u,lod).r;return m*smoothstep(-.09,-.05,min(e.x,e.y));}
float bulge(int n,vec2 w){return min(1.,tx(n,w,4.)*PA[n].y)*PA[n].x;}
float near(int n,vec2 w){return min(1.,tx(n,w,5.2)*PA[n].y*1.6);}
/* the words of the page, the mark and the tools keep their places */
float room(vec2 w,float r){float k=1.;for(int i=0;i<8;i++){if(i>=ZN)break;vec2 z=abs(w-CZ[i].xy)-CZ[i].zw;k=min(k,step(r*46.,max(z.x*.7,z.y*1.5)));}return k;}
vec2 pic(int n,vec2 w,float r,float i){
 float k=PA[n].x,o=clamp(length(w-CA[n].xy)/max(PB[n].z,PB[n].w)*1.2+(r-.5)*.24,0.,1.),go=smoothstep(.4+o*.4,.6+o*.4,k),m=tx(n,w,SF),b=tx(n,w,3.6),l=clamp((m+(m-b)*1.1)*PA[n].y,0.,1.);l*=mix(1.14,.95,l);
 l*=1.-.9*step(1.-PA[n].z,h1(vec2(i,r*91.)));
 GO=go;vec2 u=w-PB[n].xy,v=PB[n].xy+PB[n].zw-w;float e=min(min(u.x,v.x),min(u.y,v.y)*1.4);
 return vec2(l*(go<.02?1.:mix(.35,1.,go)),step(o*.4+.005,k)*step(r*.2+.015,near(n,w)+m*.35)*step(r*150.-48.,e)*room(w,r));}
`;
const WELL_MAIN = `
void main(){vec2 q=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y)/D;
 q+=(vec2(n1(q*.06+T*7.1),n1(q*.06+31.+T*7.1))-.5)*1.1;
 float l,m=0.,g,g2;vec4 s,s2;vec4 a=stair(0,q,CA[0],FLOW,l,s,g);if(TWO>.5){vec4 b=stair(1,q,CA[1],FLOW,m,s2,g2);if(max(b.x,b.y)*b.z>.02){a=b;l=m;s=s2;g=g2;}}if(a.z<=0.)discard;
 vec3 tr=mix(PAPER*.9,vec3(.97,.965,.94),smoothstep(.22,.6,l+(n1(q*.9)-.5)*.3)),col=mix(INKC,mix(tr,ACC,a.w),a.x);
 float turn=smoothstep(-.02,.02,NIGHT-.03-.94*h1(vec2(s.x,floor(s.y/9.))));
 col=mix(col,mix(NPAPER,mix(NINK,NACC,a.w),g),turn);
 O=vec4(col+(h1(q*D+T)-.5)*.04,max(max(a.x,a.y),turn*g)*a.z);}
`;
/* the same stair in the flow of a page, on a canvas of its own: white and ink on the sheet, and nothing round it */
const PAGE = `
const float WIDER=.002,LN=.05,RD=.01,SHEET=1.;float P0=4.,ST=6.,GO=1.;
float bulge(int n,vec2 w){return min(1.,wide(w*D))*K;}
float near(int n,vec2 w){return min(1.,wide(w*D)*1.6);}
vec2 pic(int n,vec2 w,float r,float i){
 vec2 u=at(w*D),z=R*(1.-M)/D,e=min(u,1.-u)*z;float o=clamp(length((u-EY)*z)/max(z.x,z.y)*1.2+(r-.5)*.24,0.,1.),go=smoothstep(.4+o*.4,.6+o*.4,K),m=map(w*D),b=wide(w*D),l=clamp((m+(m-b)*mix(.7,.4,LG))*mix(1.05,1.15,LG),0.,1.);l*=mix(1.14,.95,l);
 GO=go;
 return vec2(l*(go<.02?1.:mix(.35,1.,go)),step(o*.4+.005,K)*step(r*mix(.2,.1,LG)+.015,near(n,w)+m*.4)*step(r*mix(62.,24.,LG)-6.,min(e.x,e.y*1.3)));}
`;
const PAGE_MAIN = `
vec4 plate(vec2 p){vec2 q=p/D,z=R*(1.-M)/D;P0=clamp(min(z.x,z.y)/122.,2.7,4.4);ST=P0*1.52;
 q+=(vec2(n1(q*.06+T*7.1),n1(q*.06+31.+T*7.1))-.5)*.9;
 vec2 o=(P/D-z*.5)/max(z.x,z.y)*step(0.,P.x)*step(P.x,R.x)*step(0.,P.y)*step(P.y,R.y),c=R/D*.5+(EY-.5)*vec2(min(z.x,z.y*IA.x/IA.y),min(z.y,z.x*IA.y/IA.x));
 float l,g;vec4 s;vec4 a=stair(0,q,vec4(c,o*.34),T*.3,l,s,g);
 float turn=step(h1(vec2(s.x,floor(s.y/9.)))*.94+.03,NIGHT);vec3 wt=mix(vec3(.86,.855,.835),vec3(.985,.98,.955),smoothstep(.2,.6,l));
 vec3 day=mix(vec3(.043,.039,.047),mix(wt,ACC,a.w),a.x),ngt=mix(vec3(.027,.027,.031),mix(vec3(.87,.86,.82),ACC,a.w),g);
 return vec4(mix(day,ngt,turn),max(max(a.x,a.y)*(1.-turn*.35),turn*g)*a.z);}
`;
const Well = (() => {
  let G = null, gl = null, P = null, layer = null, none = null, fall = 0, speed = 0, flow = 0, shown = false, fast = [], slow = []; const axis = [0, 0, 0];
  /* where the bottom of the well is put in each picture */
  const FOCUS = { ouroboros: [0.464, 0.56], hands: [0.5, 0.487], scholar: [0.219, 0.387], tablet: [0.523, 0.2], fortune: [0.509, 0.521], veil: [0.463, 0.448], alchemist: [0.688, 0.585], sky: [0.9, 0.567], ending: [0.5, 0.5] };
  /* the ring over her head, in the pixels of its picture: middle and half axes */
  const RING = [227, 43, 184, 33], N = 56; let small = null, seenV = -1, on = new Float32Array(N);
  const TOP = -836;
  const beat = U.held(9), whole = (q) => q.kind === 'chamber' || q.kind === 'viewer', rooms = () => V.pictures.filter((q) => whole(q) && q.k > 0.002);
  /* a picture opened in the forum is down there too: one lets go of the rail, and is back on the gallery when it is closed */
  const seen = () => V.pictures.some((q) => q.kind === 'viewer' && q.going >= 0), down = (S) => S.route === 'descent' || seen();
  let aim = [0.5, 0.5], from = [0.5, 0.5], ch = '', tm = 1;
  const spot = (S) => { const q = V.pictures.find((p) => whole(p) && (p.kind === 'viewer' ? p.going >= 0 : !p.going)), f = q && q.kind === 'viewer' ? q.focus : FOCUS[S.chamber]; return q && f ? [(q.box.x + q.box.w * f[0]) / S.w, (q.box.y + q.box.h * f[1]) / S.h] : null; };
  const program = () => P || (P = G.prog(V.VS, WELL + STAIR + WELL_MAIN)), other = (a, b) => a.length !== b.length || a.some((v, i) => Math.abs(v - b[i]) > 0.05);
  const fit = ({ W, H }) => { if (layer && layer.w === W && layer.h === H) return; if (layer) { gl.deleteTexture(layer.t); gl.deleteFramebuffer(layer.f); } const t = G.tex(W, H, { nearest: true }); layer = { w: W, h: H, t, f: G.fbo(t) }; fast = []; };
  return {
    /* falling: slowly while there is something to look at, and fast from one thing to the next */
    step(S, dt) {
      if (!down(S) && !rooms().length) fall = 0; const l = rooms(); if (S.chamber === 'ouroboros' && l[1]) l[1].ring = true; const k = l.length ? Math.min(...l.map((q) => q.k)) : 1, want = !down(S) ? 0 : 0.35 + 34 * Math.pow(U.clamp(1 - k), 1.5); speed = U.lerp(speed, want, Math.min(1, dt * 5)); fall += speed * dt; flow += (0.3 + speed * 0.16) * dt;
      const p = spot(S), is = S.chamber || (S.route === 'forum' ? 'viewer' : ''); if (p) { if (ch !== is) { ch = is; from = aim.slice(); tm = V.hold ? 1 : 0; } tm = Math.min(1, tm + dt / 2.2); const e = U.MJ(tm); aim = [0, 1].map((i) => U.lerp(from[i], p[i], e)); }
    },
    busy: () => V.pictures.some((q) => q.ring && q.k > 0.01 && q.k < 0.99),
    place: (S) => ((S.route === 'descent' && (S.chamber || rooms().length)) || seen() ? 'front' : null),
    /* the well repeats: how much of it has gone by for good */
    turns: () => fall - fall % PIT,
    pose(wide) { const y = TOP - (fall % PIT); return { eye: [0, y, 0], look: [0, y - 100, 0], fov: wide ? 0.98 : 1.16, shift: [aim[0] * 2 - 1, 1 - aim[1] * 2], laps: Math.floor(fall / PIT), lap: [0, PIT, 0] }; },
    /* the serpent that has its own tail: a spine, hung in the well, its far end lower than its head until it closes */
    coil(q, S, p) {
      const c = rooms().find((r) => r.ring); if (!c) return; const im = c.img, mw = im.naturalWidth || im.width, mh = im.naturalHeight || im.height;
      if (!small) small = U.canvas(128, 72); if (seenV !== c.version) { seenV = c.version; const x = U.ctx(small, { willReadFrequently: true }); x.drawImage(im, 0, 0, 128, 72); const d = x.getImageData(0, 0, 128, 72).data; for (let i = 0; i < N; i++) { const a = i / N * Math.PI * 2, X = Math.round((RING[0] + RING[2] * Math.cos(a)) / mw * 128), Y = Math.round((RING[1] + RING[3] * Math.sin(a)) / mh * 72); let m = 0; for (let v = -2; v <= 2; v++) for (let u = -2; u <= 2; u++) { const o = ((U.clamp(Y + v, 0, 71)) * 128 + U.clamp(X + u, 0, 127)) * 4; m = Math.max(m, d[o]); } on[i] = m / 255; } }
      const F = S.h / 2 / Math.tan(p.fov / 2), s = c.box.w / mw, D0 = 27, m = D0 / F, X = (c.box.x + RING[0] * s - aim[0] * S.w) * m, Z = (c.box.y + RING[1] * s - aim[1] * S.h) * m, R = RING[2] * s * m, sway = Math.floor(S.t * 4.5) / 4.5 * 0.4;
      const lit = [], first = (() => { for (let i = 0; i < N; i++) if (on[i] > 0.3 && on[(i + N - 1) % N] <= 0.3) return i; return 0; })(); for (let n = 0; n < N; n++) { const i = (first + n) % N; if (on[i] > 0.3) lit.push(i); }
      const L = lit.length, open = 1 - L / N, add = (a, b, k) => a.map((v, q) => v + b[q] * k), nrm = (v) => { const l = Math.hypot(...v) || 1; return v.map((x) => x / l); };
      const at = (a, h) => [p.eye[0] + X + R * Math.cos(a), p.eye[1] - D0 + R * 0.46 * Math.sin(a) - h * 0.2, p.eye[2] + Z + R * 0.2 * Math.sin(a) - h];
      const axis = nrm([0, 0.2, -1]);
      lit.forEach((i, n) => {
        const a = i / N * Math.PI * 2, u = n / Math.max(1, L - 1), late = U.clamp(c.k * 1.6 - (1 - u) * 0.6), lift = (h) => (u - 0.5) * open * R * 0.42 + Math.sin(sway + n * 0.24) * R * 0.012 + h, down = Math.pow(1 - late, 2) * 34;
        const P = at(a, lift(0)), q0 = at(a - 0.05, lift(0)), q1 = at(a + 0.05, lift(0)), d = nrm([0, 1, 2].map((k) => q1[k] - q0[k])), out = nrm([P[0] - p.eye[0] - X, (P[1] - p.eye[1] + D0) * 0.8, (P[2] - p.eye[2] - Z) * 0.6]); P[1] -= down;
        const g = R * (0.03 + 0.034 * Math.pow(u, 0.8)), l = R * Math.PI / N * 0.62, sd = n * 0.021 + 0.07;
        q.beam(add(P, d, -l), add(P, d, l), g * 1.5, g * 1.2, 3, sd); q.beam(add(P, axis, g * 0.5), add(add(P, axis, g * (n % 2 ? 2.5 : 3.1)), d, -g * 0.8), g * 0.3, g * 0.55, 3, sd + 0.3);
        [-1, 1].forEach((k) => q.beam(P, add(add(P, axis, -g * 1.15), out, k * g * 1.5), g * 0.26, g * 0.4, 3, sd + 0.5));
        if (n === L - 1) { const H = (e, h, o) => add(add(add(P, d, e * g), axis, h * g), out, (o || 0) * g); q.beam(H(0.2, 0), H(4.2, 0.1), g * 2.3, g * 2, 3, 0.91); q.beam(H(3.6, 0.7), H(7.6, 1.5), g * 0.8, g * 1.7, 3, 0.93); q.beam(H(3.4, -0.6), H(6.8, -1.6), g * 0.6, g * 1.4, 3, 0.95); [-1, 1].forEach((k) => q.beam(H(2.6, 0.9, k * 0.7), H(1.2, 2.9, k * 1.3), g * 0.35, g * 0.35, 3, 0.97)); [0, 1, 2].forEach((t) => q.beam(H(5 + t * 0.8, 0.5 + t * 0.2), H(5.2 + t * 0.8, -0.5 + t * 0.2), g * 0.18, g * 0.22, 9, 0.5)); }
      });
    },
    /* somebody, further down than we are, and what fell with them */
    down(q, S, p) {
      const t = Math.floor(S.t * 9) / 9, y = p.eye[1] - 46 - Math.sin(t * 0.21) * 3, x = p.eye[0] - 12.4 + Math.sin(t * 0.13) * 1.2, z = p.eye[2] + 5.6 + Math.cos(t * 0.17), a = t * 0.16 + 0.7, k = 1.5, at = (u, v, h) => [x + (Math.cos(a) * u - Math.sin(a) * v) * k, y + (h || 0) * k, z + (Math.sin(a) * u + Math.cos(a) * v) * k], b = (c, d, w) => q.beam(at(...c), at(...d), w * k, w * k, S.night > 0.5 ? 9 : 6, 0.4), f = Math.sin(t * 1.1) * 0.12;
      b([0, -0.42], [0, 0.3], 0.36); b([0, 0.42, 0.05], [0, 0.66, 0.05], 0.22); b([0.16, 0.26], [0.78, 0.5 + f, 0.25], 0.12); b([-0.16, 0.26], [-0.8, 0.42 - f, 0.2], 0.12); b([0.1, -0.4], [0.42, -1.2 + f, 0.2], 0.15); b([-0.1, -0.4], [-0.3, -1.26 - f, 0.3], 0.15);
      for (let i = 0; i < 9; i++) { const r = A.rng(70 + i * 7), d = 22 + r() * 40, e = r() * 6.28, m = 11 + r() * 9, w = t * (r() - 0.5) * 0.5 + r() * 6, h = 0.12 + r() * 0.5; q.box(p.eye[0] + Math.cos(e) * m * d / 40, p.eye[1] - d - Math.sin(t * 0.3 + i) * 1.5, p.eye[2] + Math.sin(e) * m * d / 40, h, h * 0.4, h * (1 + r() * 4), i % 3 ? 1 : 0, [Math.sin(w / 2) * 0.5, Math.sin(w / 2) * 0.86, 0, Math.cos(w / 2)], 0.3 + i * 0.01); }
    },
    /* ---------- the stair, on a sheet of its own ---------- */
    setup(g) { G = g; gl = g.gl; P = layer = null; none = G.tex(1, 1); fast = []; },
    *later(w) { program(); yield G.compiled; fit(w.sheet); G.warm(P); yield 0; },
    /* It is drawn again on every frame on which a picture comes or goes, the well leans another way or one falls fast, and nine times a second for
       what only runs on slowly in it. True if the page has to be shown anew */
    stir(S, { D, W, H, view }) {
      const l = rooms().slice(0, 2), leaves = V.pictures.filter((q) => q.kind === 'leaf' && q.k > 0.002), had = shown; if (l[1] && l[1].ring) l.pop(); shown = l.length + leaves.length > 0; if (!shown) { fast = []; return had; }
      /* in the well: the axis is where the well's bottom is, and what hangs nearer stays in front */
      const F = S.h / 2 / Math.tan(view.pose.fov / 2), m = view.vp, ey = view.pose.eye[1], at = (y) => { const c = [0, 1, 3].map((i) => m[4 + i] * y + m[12 + i]); return [(c[0] / c[2] * 0.5 + 0.5) * S.w, (0.5 - c[1] / c[2] * 0.5) * S.h]; }, c0 = at(ey - 1e5), c1 = at(ey - 40), off = [0, 1].map((i) => U.clamp((c0[i] - c1[i]) / (30 * F / 40), -0.6, 0.6)); axis[0] = c0[0]; axis[1] = c0[1]; axis[2] = l.length ? 30 * F : 0;
      const z = V.words().concat(V.marks()).slice(0, 8).flatMap((q) => [q.left + q.width / 2, q.top + q.height / 2, q.width / 2 + 10, q.height / 2 + 8]), due = beat(S.now), f = [W, H, D * 1e3, S.night * 50, flow, ...z, ...(l.length ? [c0[0] / 4, c0[1] / 4, off[0] * 40, off[1] * 40] : []), ...(leaves.length ? [S.ptr.sx / S.w * 12, S.ptr.sy / S.h * 12] : [])], s = [Math.floor(S.t * 4.5), S.t]; for (const q of l.concat(leaves)) { f.push(q.id * 1e3, q.k * 500, q.box.x, q.box.y, q.box.w, q.box.h); s.push(q.version, q.gain * 50, q.erosion * 50); }
      if (!other(f, fast) && !(due && other(s, slow))) return false; fit({ W, H }); fast = f; slow = s; program();
      const k = LOOK, u = P.use().u; gl.bindFramebuffer(gl.FRAMEBUFFER, layer.f); gl.viewport(0, 0, W, H); gl.disable(gl.SCISSOR_TEST); gl.disable(gl.DEPTH_TEST); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      [['PAPER', k.paper], ['INKC', k.ink], ['ACC', k.accent], ['NPAPER', k.nightPaper], ['NINK', k.nightInk], ['NACC', k.nightAccent]].forEach(([n, c]) => gl.uniform3fv(u[n], c)); gl.uniform2f(u.R, W, H); gl.uniform1f(u.D, D); gl.uniform1f(u.T, Math.floor(S.t * 4.5) / 4.5 % 9); gl.uniform1f(u.NIGHT, S.night); gl.uniform1f(u.WIDER, 0.002); gl.uniform1f(u.LN, 0.06); gl.uniform1f(u.RD, 0.01); gl.uniform1i(u.ZN, z.length / 4); if (z.length) gl.uniform4fv(u.CZ, z);
      const lay = (set, eyes, lean, pitch, run, soft) => {
        [0, 1].forEach((i) => { const q = set[i], b = q ? q.box : { x: 0, y: 0, w: 1, h: 1 }, e = eyes[i] || eyes[0]; if (q) G.picture(q, i, { mono: true }); gl.uniform1i(u['PT' + i], q ? i : 0);
          gl.uniform4f(u['PB[' + i + ']'], b.x, b.y, b.w, b.h); gl.uniform4f(u['PA[' + i + ']'], q ? q.k : 0, q ? q.gain : 0, q ? U.clamp((q.erosion - 0.5) * 0.9) : 0, 0); gl.uniform4f(u['CA[' + i + ']'], e[0], e[1], lean[0], lean[1]); });
        gl.uniform1f(u.P0, pitch); gl.uniform1f(u.ST, pitch * 1.52); gl.uniform1f(u.TWO, set[1] ? 1 : 0); gl.uniform1f(u.FLOW, run % 4096); gl.uniform1f(u.SF, soft); G.full();
      };
      if (l.length) { const b = l[1] && l[1].box; lay(l, [c0, b ? [b.x + b.w * 0.515, b.y + b.h * 0.503] : c0], off, S.phone ? 3.8 : 4.6, flow, S.chamber === 'tablet' ? 1 : 0.5); }
      /* on the page of the book: a well of its own, that leans as one leans over it */
      const lean = [(S.ptr.sx / S.w - 0.5) * 0.3 + Math.sin(S.t * 0.11) * 0.03, (S.ptr.sy / S.h - 0.5) * 0.3]; gl.enable(gl.SCISSOR_TEST);
      leaves.forEach((q) => { const f = q.focus, b = q.box, x = Math.max(48, b.w * 0.09), y = Math.max(48, b.h * 0.09), X = Math.max(0, Math.floor((b.x - x) * D)), Y = Math.max(0, Math.floor(H - (b.y + b.h + y) * D)); gl.scissor(X, Y, Math.max(0, Math.min(W, Math.ceil((b.x + b.w + x) * D)) - X), Math.max(0, Math.min(H, Math.ceil(H - (b.y - y) * D)) - Y)); lay([q], [[b.x + b.w * f[0], b.y + b.h * f[1]]], lean, U.clamp(Math.min(b.w, b.h) / 128, 2.9, 4.4), S.t * 0.35 + (1 - q.k) * 14, 1.15); });
      gl.disable(gl.SCISSOR_TEST); gl.disable(gl.BLEND); return true;
    },
    /* and how that lies over the drawing: what hangs nearer than the stair is in front of it. AXIS: where its middle is, how near it is there, and
       whether there is one */
    LAY: `uniform sampler2D WALL;uniform vec4 AXIS;
vec3 lay(vec2 p,vec4 c,float z){if(AXIS.w<.5||z<min(AXIS.z/max(length(p/D-AXIS.xy),1.),130.)*.62)return c.rgb;vec4 w=texelFetch(WALL,ivec2(gl_FragCoord.xy),0);return w.rgb+c.rgb*(1.-w.a);}`,
    laid(gl, u) { const is = shown && layer; gl.uniform4f(u.AXIS, ...axis, is ? 1 : 0); G.bind(u.WALL, 7, is ? layer.t : none); },
  };
})();
