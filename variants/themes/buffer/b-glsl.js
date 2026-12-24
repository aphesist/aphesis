/* what the programs of this world share, and the passes every picture in it goes through.
   Everything is drawn twice. First as tone, on a small canvas with one texel for each pixel of the grid: how much ink
   by day, how much light by night, how coarse the memory is there, how much its rows slip; and which ink. Then the
   whole of it is reduced to one bit at once, so that a surface, a body and a mark are made of the same pixels and come
   apart in the same way. Rows of these canvases run from the top down, as the page does. */
const HEAD = '#version 300 es\nprecision highp float;precision highp int;precision highp sampler2D;\n';
const LIB = `
uint pcg(uint v){uint s=v*747796405u+2891336453u;uint w=((s>>((s>>28u)+4u))^s)*277803737u;return (w>>22u)^w;}
float hi(ivec2 p){return float(pcg(uint(p.x+32768)+pcg(uint(p.y+32768))))/4294967296.;}
float hj(ivec3 p){return float(pcg(uint(p.x+32768)+pcg(uint(p.y+32768)+pcg(uint(p.z+32768)))))/4294967296.;}
/* noise: hi at the four corners of a cell, of which each two share the number of their row */
float vn(vec2 p){ivec2 i=ivec2(floor(p))+32768;vec2 f=fract(p);f=f*f*(3.-2.*f);uint x=uint(i.x),a=pcg(uint(i.y)),b=pcg(uint(i.y+1));
  return mix(mix(float(pcg(x+a)),float(pcg(x+1u+a)),f.x),mix(float(pcg(x+b)),float(pcg(x+1u+b)),f.x),f.y)/4294967296.;}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*vn(p);p=mat2(1.6,-1.2,1.2,1.6)*p+7.3;a*=.5;}return s;}
float ss(float a,float b,float x){float t=clamp((x-a)/(b-a),0.,1.);return t*t*(3.-2.*t);}
`;
const FULL = '#version 300 es\nlayout(location=0) in vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
/* the same, but as far away as there is anything: where something has been drawn already nothing of it is asked for */
const UNDER = FULL.replace('p,0.,1.', 'p,1.,1.');
/* the same numbers for the script: what is alike for a whole row is worked out there, once */
const pcg = (v) => { const s = (Math.imul(v, 747796405) + 2891336453) >>> 0, w = Math.imul((s >>> ((s >>> 28) + 4)) ^ s, 277803737) >>> 0; return ((w >>> 22) ^ w) >>> 0; };
const hj = (x, y, z) => Math.fround(pcg((x + 32768 + pcg((y + 32768 + pcg(z + 32768)) >>> 0)) >>> 0)) / 4294967296;

/* the colours. There is one ink; the only other colour is what the ink becomes when it is turned over */
const INKS = { paper: '#ebebea', um: '#1a0aee', black: '#0b0a16', inv: '#e5f511', pit: '#06060b' };
const RGB = Object.fromEntries(Object.entries(INKS).map(([k, v]) => [k, U.rgb(v)])), vec3 = (v) => 'vec3(' + v.map((n) => n.toFixed(9)).join() + ')';
const COLOURS = 'const vec3 ' + Object.entries(RGB).map(([k, v]) => k.toUpperCase() + '=' + vec3(v)).join() + ';\n';

/* tone to one bit.
   ZA, KA the scene that is there, ZB, KB the one that comes, MX between them; CO how much coarser than itself all is
   (a passage from one place to another: everything is nearly forgotten, then remembered as something else).
   A pixel is as large as the thing is deep. These canvases are twice as fine as the grid: the half step is kept for
   pictures, and there only for the places where something is to be seen; all else begins at one whole cell and goes up to
   thirty-two. A square is taken whole where what is under it asks, on the whole, for that size or a larger one, so the
   sizes tile without a gap. Of a tone: r how much ink by day, g how much light by night, b the size (in eighths, 0 the half
   step), a how loose the rows are; of a kind: r how much of it is black, g how much of it is turned over, b how much of it is being
   looked at: to read a memory is to write it again, so by night that much of it does not fade.
   It takes two passes. CELLS asks once for each whole cell, and says where that is not enough: where a half step is asked for, or
   where the halves of a cell have not slipped equally far. BITS lays the cells on the canvas, asks again for those halves alone, and
   sets the marks into it. Of each there are three: by day, by night, and for what lies between (the eye that turns, two places at once) */
const GRID = HEAD + `precision highp usampler2D;
layout(std140) uniform Grid{vec4 Q[32],QK[32],DR[7],G0,G1,G2,G3;};
/* C the canvas in half steps   MX, CO as above   T the drawing in which the rows last slipped, JOLT how hard   N the night   AGE since when the row of light
   has been on its way, and the one before it, SWEEP how long it takes, GLOW how long what it wrote stays pale   TOP the largest square there can be, LOW the
   finest that has been drawn */
#define C G0.xy
#define AGE G0.zw
#define MX G1.x
#define CO G1.y
#define T G1.z
#define N G1.w
#define SWEEP G2.x
#define JOLT G2.y
#define GLOW G2.z
#define TOP int(G2.w)
#define LOW int(G3.x)
` + COLOURS + LIB + `uniform sampler2D ZA,ZB,KA,KB,BN,ROWS;uniform usampler2D NEAR;const float PER=9.5;
vec4 tone(ivec2 b,int l){vec4 a=texelFetch(ZA,b,l);
#ifdef TWO
  if(MX>0.)a=mix(a,texelFetch(ZB,b,l),MX);
#endif
  return a;}
vec4 kind(ivec2 b,int l){vec4 a=texelFetch(KA,b,l);
#ifdef TWO
  if(MX>0.)a=mix(a,texelFetch(KB,b,l),MX);
#endif
  return a;}
/* the mean of the four halves of a cell, as finely as the card can say it (the next size has it only in whole steps, and says nothing where there is a little) */
vec4 four(ivec2 b){vec2 p=(vec2(b)*2.+1.)/vec2(textureSize(ZA,0));vec4 a=textureLod(ZA,p,0.);
#ifdef TWO
  if(MX>0.)a=mix(a,textureLod(ZB,p,0.),MX);
#endif
  return a;}
/* the words (Q, QK) and the doors (DR): NEAR has for every sixteen cells a bit for each of them that comes so near, and only those are asked */
int next(inout uint m){uint b=m&(~m+1u);m^=b;return int(floatBitsToUint(float(b))>>23)-127;}
/* how much of the ground may be drawn on at p: 0 where words stand */
float quiet(vec2 p){float q=1.;uvec2 m=texelFetch(NEAR,ivec2(p)>>5,0).rg;
  for(int n=0;n<32&&m.x!=0u;n++){int i=next(m.x);vec4 r=Q[i],k=QK[i];vec2 d=max(r.xy-p,p-r.zw);float e=length(max(d,0.))+min(max(d.x,d.y),0.);q=min(q,1.-k.x*(1.-ss(k.z,k.y,e)));}
  for(int n=0;n<7&&m.y!=0u;n++){vec4 d=DR[next(m.y)];q=min(q,ss(.62,1.,distance(p,d.xy)/d.z));}return q;}
/* the light round a door: white cells, fewer and fewer */
float halo(vec2 p){float q=0.;uint m=texelFetch(NEAR,ivec2(p)>>5,0).g;for(int n=0;n<7&&m!=0u;n++){vec4 d=DR[next(m)];q=max(q,1.-ss(.42,1.18,distance(p,d.xy)/d.z));}return q;}
/* the threshold at a square: blue noise; where the rows are loose the same number is held for a while in some stretches of a row, which makes a dash */
float thr(ivec2 b,int l,float loose){int x=b.x;if(loose>.05){int seg=b.x/14;if(hj(ivec3(b.y,seg,l))<.62*ss(.05,.42,loose))x=b.x/(1+int(8.*pow(hj(ivec3(b.y+91,seg,l)),3.)))+seg*5;}return texelFetch(BN,ivec2(x+29*l,b.y+13*l)&63,0).r*.985+.004;}
/* how far the half step c has slipped, in a row that slips by sl (ROWS); what has a half in the last place of its kind holds still */
float slipped(ivec2 c,float sl){return sl*(.12+1.7*tone(c>>LOW,LOW).a+JOLT*2.)*step(.1,abs(kind(c>>LOW,LOW).a-.5));}
/* where the half step c is read when it has slipped by n cells */
ivec2 from(ivec2 c,int n){return ivec2(clamp(c.x-2*n,0,int(C.x)-1),c.y);}
/* how large the square is that lies there, and its tone (at the half step itself, 0, that is still to be asked for). It is looked for from the largest down. No part of a square asks for more than the
   whole of it does times the number of such parts: sizes that cannot be reached in that way are passed over (.0314: what rounding may have taken away at each halving) */
int size(ivec2 s,out vec4 z){for(int l=TOP;l>0;l--){z=tone(s>>l,l);if(z.b*8.+CO>=float(l)-.02)return l;float most=(z.b*8.+float(l)*.0314)*4.;while(l>1&&min(most,8.)+CO<float(l-1)-.02){l--;most*=4.;}}return 0;}
/* by day: ink on paper; and what lies on the paper where there is none */
vec3 day(ivec2 cc,ivec2 b,int l,vec4 z,out bool speck){
  vec2 mid=(vec2(b)+.5)*float(1<<l);speck=false;
  if(z.r>=.004&&thr(b,l,z.a)<=z.r*quiet(mid)){vec4 k=kind(b,l);float nr=hi(b+l*977);return nr<k.r?BLACK:nr>1.-k.g?INV:UM;}
  float hl=halo(vec2(cc*2+1));if(hl>0.&&texelFetch(BN,(cc+ivec2(11,37))&63,0).r<hl)return vec3(1.);
  float sp=hj(ivec3(cc,int(T*.04)));speck=sp>.99935||sp<.0006;return speck&&quiet(mid)>.9?sp>.5?BLACK:UM:PAPER;}
/* by night the refresh has stopped: a bit is there only for as long as it holds, and no two hold equally long. A row
   of light passes, and all that it passes over is written again */
vec3 night(ivec2 c,ivec2 b,int l,vec4 z){
  vec2 mid=(vec2(b)+.5)*float(1<<l);vec3 o=PIT;ivec2 cc=c>>1;
  if(z.g>=.004&&thr(b,l,z.a)<=z.g*quiet(mid)){
    vec4 k=kind(b,l);float nr=hi(b+l*977),y=mid.y/C.y,age=AGE.x-y*SWEEP;if(age<0.)age=max(AGE.y-y*SWEEP,0.);
    float keep=PER*(.1+1.02*pow(texelFetch(BN,ivec2(b.x*3+17*l,b.y*5+31)&63,0).r,.8));if(nr<k.b&&age>.3)age=.3;
    if(age<=keep)o=nr>1.-k.g?INV*(age<keep*.8?1.:.6):age<.13?INV:age<GLOW?vec3(.66,.63,1.):age/PER<.22?vec3(.30,.24,1.):age<keep*.8?UM*vec3(1.35,1.6,1.):UM*vec3(.8,.8,.52);
    else if(age<keep*1.06)o=vec3(.05,.03,.2);
  }
  float ry=AGE.x/SWEEP*C.y;if(abs(float(cc.y*2+1)-ry)<2.){if(hj(ivec3(cc.x>>2,int(T),5))<=.86)o=INV;}
  else if(float(c.y)<ry&&float(c.y)>ry-10.&&hj(ivec3(cc.x>>3,cc.y,int(T)))<.3)o=INV*.62;
  return o;}
/* the eye's turn: blocks fall out of the day in the order of the table, the places of the words first */
bool dark(ivec2 cc){
#ifndef NIGHT
  return false;
#elif !defined(DAY)
  return true;
#else
  if(N<=0.||N>=1.)return N>=1.;ivec2 nb=cc>>4;float nt=texelFetch(BN,nb&63,0).r*.8+.2*texelFetch(BN,(cc>>1)&63,0).r;return mix(nt*.16,.12+nt*.88,quiet((vec2(nb)+.5)*32.))<=N*1.02-.005;
#endif
}
vec3 bit(bool dk,ivec2 c,ivec2 b,int l,vec4 z,out bool speck){speck=false;
#ifndef DAY
  return night(c,b,l,z);
#elif !defined(NIGHT)
  return day(c>>1,b,l,z,speck);
#else
  if(dk)return night(c,b,l,z);return day(c>>1,b,l,z,speck);
#endif
}
`;
/* the colour of a cell; and in its alpha: 128 its halves are not alike, 64 it is night there, and how far its marks have slipped */
const CELLS = GRID + `layout(location=0) out vec4 O;
void main(){
  ivec2 cc=ivec2(gl_FragCoord.xy),c=cc*2;int n=0,m=0,l;vec4 z;bool two=false,speck,dk=dark(cc);vec3 o=vec3(0.);float sl=texelFetch(ROWS,ivec2(cc.y>>1,0),0).r;
  /* (where there is nothing at all the four halves of a cell slip alike, and by night and by day alike nothing is drawn: both can be seen from the four together) */
  if(sl!=0.){vec4 h=vec4(sl*(.12+JOLT*2.));if(kind(cc>>LOW,LOW+1).a>0.)h=vec4(slipped(c,sl),slipped(c+ivec2(1,0),sl),slipped(c+ivec2(0,1),sl),slipped(c+1,sl));vec4 a=round(h),b=round(h*.2);two=any(notEqual(a,a.xxxx))||any(notEqual(b,b.xxxx));n=int(a.x);m=int(b.x);}
  if(dk){float ry=AGE.x/SWEEP*C.y,y=float(c.y);two=two||(y<ry&&y>ry-10.)!=(y+1.<ry&&y+1.>ry-10.);}
  if(!two){
    ivec2 s=from(c,n);l=size(s,z);
    if(l==0){z=four(s>>1);if((dk?z.g:z.r)>0.){int x=from(c+ivec2(1,0),n).x;vec4 t=max(max(tone(s,0),tone(ivec2(x,c.y),0)),max(tone(ivec2(s.x,c.y+1),0),tone(ivec2(x,c.y+1),0)));two=(dk?t.g:t.r)>=.004;}}
    if(!two){o=bit(dk,c,s>>l,l,z,speck);two=l==0&&speck;}
  }
  O=vec4(o,float((two?128:0)+(dk?64:0)+clamp(m,-32,31)+32)/255.);
}`;
const BITS = GRID + `uniform sampler2D CELL,MARK;layout(location=0) out vec4 O;
void main(){
  ivec2 c=ivec2(int(gl_FragCoord.x),int(C.y-gl_FragCoord.y)),cc=c>>1;vec4 a=texelFetch(CELL,cc,0);int i=int(a.a*255.+.5),m=(i&63)-32;bool dk=(i&64)!=0;vec3 o=a.rgb;
  if(i>127){float sl=texelFetch(ROWS,ivec2(cc.y>>1,0),0).r,sh=sl==0.?0.:slipped(c,sl);vec4 z;bool speck;ivec2 s=from(c,int(round(sh)));int l=size(s,z);if(l==0)z=tone(s,0);m=int(round(sh*.2));o=bit(dk,c,s>>l,l,z,speck);}
  vec4 k=texelFetch(MARK,ivec2(clamp(cc.x-m,0,(int(C.x)-1)>>1),cc.y),0);
  if(k.a>.5)o=k.b>.5?(k.g>.5?INV:1.-o):k.r>.5&&k.g>.5?(dk?PIT:PAPER):k.r>.5?(dk?vec3(.80,.80,.92):BLACK):(dk?vec3(.36,.30,1.):UM);
  O=vec4(o,1.);
}`;

/* the two passes as they are run. What they have to know is one block of numbers: the words and the doors round which the page is
   kept clear, and the state of the memory; the cells are made again only when one of these has changed, or what is under them */
function onebit(E) {
  const { G } = E, gl = G.gl, NAMES = ['ZA', 'ZB', 'KA', 'KB', 'BN', 'ROWS', 'NEAR', 'CELL', 'MARK'], SIZE = 300;
  const of = (how) => [CELLS, BITS].map((s) => { const q = G.prog(FULL, s.replace(HEAD, HEAD + how)), o = { q, set: false, use() { q.use(); if (o.set) return; o.set = true; NAMES.forEach((n, i) => gl.uniform1i(q.u[n], i)); gl.uniformBlockBinding(q.p, gl.getUniformBlockIndex(q.p, 'Grid'), 0); } }; return o; });
  /* (that of the present hour is asked for first) */
  const HOW = { day: '#define DAY\n', night: '#define NIGHT\n', both: '#define DAY\n#define NIGHT\n#define TWO\n' }, hour = (n) => (n <= 0 ? 'day' : n < 1 ? 'both' : 'night'), ways = {}; for (const k of [hour(E.S.night), ...Object.keys(HOW)]) ways[k] = ways[k] || of(HOW[k]); const held = gl.createBuffer(); gl.bindBuffer(gl.UNIFORM_BUFFER, held); gl.bufferData(gl.UNIFORM_BUFFER, SIZE * 4, gl.DYNAMIC_DRAW);
  /* d the numbers of now, w those the cells were made with: the words at 0, how they are kept clear at 128, the doors at 256, then the state */
  const d = new Float32Array(SIZE), w = new Float32Array(SIZE), order = table(), bn = G.tex(64, 64, { nearest: true, internal: gl.R8, format: gl.RED, data: order }); E.bn = bn;
  let n = 0, tw = 1, th = 1, tiles = null, rows = null, near = null, line = null, cell = null, f = null, slip = -1, way = '', from = [];
  const same = (a, b) => { for (; a < b; a++) if (d[a] !== w[a]) return false; return true; };
  function tile(x0, y0, x1, y1, i) { const X0 = Math.max(0, Math.floor(x0 / 32)), X1 = Math.min(tw - 1, Math.floor(x1 / 32)), Y1 = Math.min(th - 1, Math.floor(y1 / 32)); for (let y = Math.max(0, Math.floor(y0 / 32)); y <= Y1; y++) for (let x = X0; x <= X1; x++) tiles[(y * tw + x) * 2 + (i >> 5)] |= 1 << (i & 31); }
  const bound = (list) => { list.forEach((t, u) => { gl.activeTexture(gl.TEXTURE0 + u); gl.bindTexture(gl.TEXTURE_2D, t); }); gl.bindBufferBase(gl.UNIFORM_BUFFER, 0, held); };
  /* only: the parts of it that are to be renewed, as x, y, width, height */
  function pass(i, to, only) {
    if (!i && !to) return; bound(from.concat(i ? [cell, E.M.tex] : null)); gl.disable(gl.DEPTH_TEST);
    gl.bindFramebuffer(gl.FRAMEBUFFER, i ? null : to); gl.viewport(0, 0, i ? E.fw : E.cw, i ? E.fh : E.ch); ways[way][i].use(); if (!only) { G.full(); return; }
    gl.enable(gl.SCISSOR_TEST); only.forEach((r) => { gl.scissor(r[0], r[1], r[2], r[3]); G.full(); }); gl.disable(gl.SCISSOR_TEST);
  }
  /* what goes on between two held drawings. By night that is the row of light: where it has been since the last, and what it has written there and is brightest for a moment (a square is written
     when the row passes its middle); everything else fades with the held drawings. While the eye turns it is also the blocks whose turn it is to go over (`dark`, in CELLS): from N = lo on the first of its cells, and at hi the last */
  let lo = null, hi = null, found = false; const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  function quiet(x, y) {
    let q = 1; for (let i = 0; i < n; i++) { const r = i * 4, a = Math.max(d[r] - x, x - d[r + 2]), b = Math.max(d[r + 1] - y, y - d[r + 3]), e = Math.hypot(Math.max(a, 0), Math.max(b, 0)) + Math.min(Math.max(a, b), 0); q = Math.min(q, 1 - d[r + 128] * (1 - ss(d[r + 130], d[r + 129], e))); }
    for (let i = 256; i < 284; i += 4) if (d[i + 2] > 0) q = Math.min(q, ss(0.62, 1, Math.hypot(x - d[i], y - d[i + 1]) / d[i + 2])); return q;
  }
  function between(o, k) {
    const m = (1 << (o.top - 1)) + 12, at = (t) => t / o.sweep * E.fh, a = Math.max(0, Math.floor((at(w[286] - 0.13) - m) / 2)), b = Math.min(E.ch, Math.ceil((at(d[286]) + m) / 2)); if (k === 'night') return b > a ? [[0, a, E.cw, b - a]] : [];
    const tx = Math.ceil(E.cw / 16), ty = Math.ceil(E.ch / 16), l = []; if (!found) { found = true; lo = new Float32Array(tx * ty); hi = new Float32Array(tx * ty); for (let j = 0, i = 0; j < ty; j++) for (let x = 0; x < tx; x++, i++) { const v = order[(j & 63) * 64 + (x & 63)] / 255 * 0.8, q = quiet(x * 32 + 16, j * 32 + 16), f = (t) => t * 0.16 * (1 - q) + (0.12 + t * 0.88) * q; lo[i] = (f(v) + 0.004) / 1.02; hi[i] = (f(v + 0.2) + 0.006) / 1.02; } }
    const n0 = Math.min(w[291], d[291]), n1 = Math.max(w[291], d[291]); for (let j = 0, i = 0; j < ty; j++) { const lit = j * 16 < b && j * 16 + 16 > a; let run = null; for (let x = 0; x < tx; x++, i++) if (lo[i] <= n1 && (lit || hi[i] >= n0)) { if (run) run[2] += 16; else l.push(run = [x * 16, j * 16, 16, 16]); } else run = null; } return l;
  }
  return {
    size() {
      [near, line, cell].forEach((t) => t && gl.deleteTexture(t)); if (f) gl.deleteFramebuffer(f); tw = E.pw >> 5; th = E.ph >> 5; tiles = new Uint32Array(tw * th * 2); rows = new Float32Array((E.ch >> 1) + 1);
      near = G.tex(tw, th, { nearest: true, internal: gl.RG32UI, format: gl.RG_INTEGER, type: gl.UNSIGNED_INT }); line = G.tex(rows.length, 1, { nearest: true, internal: gl.R32F, format: gl.RED, type: gl.FLOAT }); cell = G.tex(E.cw, E.ch, { nearest: true }); f = G.fbo(cell); slip = -1; w.fill(NaN);
    },
    /* a place to be kept clear: a rectangle of the stage, how much, and from where to where round it the ground comes back */
    clear() { n = 0; }, add(r, k, near, far, pad) { if (n > 31 || r.width < 1) return; pad = pad || 0; const c = E.fine, q = n * 4; d[q] = (r.left - pad) / c; d[q + 1] = (r.top - pad) / c; d[q + 2] = (r.left + r.width + pad) / c; d[q + 3] = (r.top + r.height + pad) / c; d[q + 128] = k; d[q + 129] = far / c; d[q + 130] = near / c; n++; },
    door(i, x, y, r) { d[256 + i * 4] = x; d[257 + i * 4] = y; d[258 + i * 4] = r; },
    /* o: a, b the two places, mx between them, co, top, low, n the night, jolt, age, sweep, glow; held: this is a held drawing; fresh: they have been drawn again; marks: these have.
       It says whether the canvas is another now */
    draw(o) {
      d.fill(0, n * 4, 128); d.fill(0, 128 + n * 4, 256); const dusk = o.n > 0; d.set([E.fw, E.fh, dusk ? o.age[0] : 0, dusk ? o.age[1] : 0, o.mx, o.co, E.slip, o.n, o.sweep, o.jolt, o.glow, o.top, o.low], 284);
      const k = o.mx > 0 || (dusk && o.n < 1) ? 'both' : dusk ? 'night' : 'day', geo = !same(0, 284), on = !same(286, 288) || !same(291, 292), again = o.fresh || geo || k !== way || !same(284, 286) || !same(288, 291) || !same(292, SIZE) || (on && (o.held || o.mx > 0 || d[286] < w[286])), some = on && !again ? between(o, k) : []; if (geo) found = false;
      if (!again && !some.length && !o.marks) return false;
      if (geo) {
        tiles.fill(0); for (let i = 0; i < n; i++) { const q = i * 4, e = d[q + 129]; if (d[q + 128] > 0) tile(d[q] - e, d[q + 1] - e, d[q + 2] + e, d[q + 3] + e, i); } for (let i = 0; i < 7; i++) { const x = d[256 + i * 4], y = d[257 + i * 4], r = 1.18 * d[258 + i * 4]; if (r > 0) tile(x - r, y - r, x + r, y + r, 32 + i); }
        gl.activeTexture(gl.TEXTURE6); gl.bindTexture(gl.TEXTURE_2D, near); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, tw, th, gl.RG_INTEGER, gl.UNSIGNED_INT, tiles);
      }
      /* two rows together slip, by a little or by much, and most do not */
      if (E.slip !== slip) { slip = E.slip; const t = Math.trunc(slip), F = Math.fround; for (let r = 0; r < rows.length; r++) { const b = hj(r, t, 3), a = F(F(hj(r, t, 7) * 2) - 1); rows[r] = b > F(0.9) ? a * 30 : b > F(0.68) ? a * 6 : 0; } gl.activeTexture(gl.TEXTURE5); gl.bindTexture(gl.TEXTURE_2D, line); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, rows.length, 1, gl.RED, gl.FLOAT, rows); }
      if (again || some.length) { w.set(d); way = k; gl.bindBuffer(gl.UNIFORM_BUFFER, held); gl.bufferSubData(gl.UNIFORM_BUFFER, 0, d); }
      from = [o.a.z, o.b.z, o.a.k, o.b.k, bn, line, near]; pass(0, (again || some.length) && f, again ? null : some); pass(1); return true;
    },
    way: hour, progs: (k) => ways[k].map((p) => p.q),
    /* the programs of one way (or of all three) are used once before they are needed (E.tried, theme.js) */
    *warm(only) { for (const k in ways) for (const p of ways[k]) { if (p.set || (only && k !== only)) continue; bound([bn, bn, bn, bn, bn, line, near, bn, bn]); p.use(); G.warm(p.q, E.scrap[0]); yield null; } },
    /* the last pass by itself: what is held, on the canvas once more */
    lay() { if (way) pass(1); },
  };
}
