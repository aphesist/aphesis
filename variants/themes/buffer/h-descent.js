/* the descent. A cloth is drawn through a ring and comes out beneath it in larger and larger pixels. What it is drawn
   through is the last pixel there is, and the largest. Reached for, it turns out to have pixels of its own: what lies
   behind it, in sixteen by sixteen bits, finest under the hand. Entered, it comes nearer until it is the whole page, and
   is resolved. Each of the nine chambers lies in a pixel of the one before it. */
const WAIST_V = HEAD + LIB + SPACE + `
layout(location=0) in vec2 at;uniform vec4 CX;uniform vec4 ZM;uniform float TT;
out vec3 vN;out vec2 vU;out float vD;
/* CX the middle, half its width in the ring, the width of the stage against 1440   ZM nearness, where the swallowed point is, how far it has come undone */
vec3 cloth(vec2 q){
  float hh=R.y*.5,y=mix(-1.28,1.34,q.y),d=abs(y),th=mix(-.17,1.17,q.x)*3.14159;
  float w=CX.z+CX.w*(y<0.?470.*pow(d,1.9):560.*pow(d,1.55))+ZM.z*760.*CX.w*(1.-.4*d);w*=1.+.30*exp(-pow((y-ZM.y)/.085,2.));
  float tw=th+.62*y/(d+.22)*(1.-ZM.z),ph=tw*19.+2.3*sin(tw*1.7+y*.9+TT*.13)+1.2*sin(tw*4.3-y*1.6+2.)+.7*sin(y*3.7+tw*2.+TT*.19);
  float A=w*.105+3.*CX.w,f=sin(ph)+.32*sin(2.*ph+1.1)+.12*sin(3.*ph+.3),r=w+A*f;
  vec3 p=vec3((34.*sin(y*2.1+TT*.21)*d+18.*sin(y*4.4+1.+TT*.17)*d)*CX.w-r*cos(th)+A*.55*cos(ph)*sin(th),y*hh,r*.5*sin(th)+A*.9*f);
  p.y+=CX.w*26.*sin(th*3.+1.7+TT*.1)*d*d;p.xy*=ZM.x;p.xy+=CX.xy;return p;}
void main(){vec2 e=vec2(.0011,.0035);vec3 p=cloth(at),a=cloth(at+vec2(e.x,0.))-cloth(at-vec2(e.x,0.)),b=cloth(at+vec2(0.,e.y))-cloth(at-vec2(0.,e.y));vN=cross(a,b);vU=at;vD=mix(-1.28,1.34,at.y);gl_Position=seen(p);}`;
const WAIST_F = HEAD + LIB + LIGHT + OUTS + `
in vec3 vN;in vec2 vU;in float vD;uniform float FADE,DEEP;
void main(){vec2 l=light(vN,HOUR);float n=fbm(vec2(vU.x*24.,vD*7.)),dn=ss(.10,1.22,vD+.22*(n-.5));
  float c=FADE*(1.-.72*ss(.42,1.2,vD+.75*(n-.5)))*(1.-.5*ss(.85,1.2,-vD+.6*(n-.5)));if(c<.004)discard;
  Z=vec4(l.x*c,l.y*c,(1.2+4.3*dn+DEEP)/8.,clamp(.03+.8*dn,0.,1.));K=vec4(.015,0.,0.,1.);}`;
/* the ninth: this pixel does not open. It goes on growing after one has gone in, and the edges close in on it in larger and
   larger ones, until the page is one */
const CLOSING = HEAD + LIB + OUTS + `
uniform vec2 R;uniform float CELL,G,TT;uniform vec3 BX;
void main(){vec2 p=gl_FragCoord.xy*CELL,q=abs(p-R*.5)/(R*.5);if(max(abs(p.x-BX.x),abs(p.y-BX.y))<BX.z){Z=vec4(1.,1.,0.,0.);K=vec4(0.,0.,0.,1.);return;}
  float d=max(q.x,q.y),n=fbm(p/90.+TT*.03),f=1.22-G*.80,x=d+.34*(n-.5);
  float ink=ss(f-.05,f+.34,x);ink=max(ink,ss(.92,1.,G));if(ink<.004)discard;
  Z=vec4(ink*.985,ink*.6,(1.3+4.6*ss(f-.1,f+.7,x)*(.35+.65*G))/8.,.25*(1.-ink));K=vec4(.02,0.,0.,1.);}`;
/* the first: a buffer whose end is joined to its beginning. The site draws its serpent as a small halo; here it is a body
   that can be followed, a ring lying round her head, near in front and far behind, and what it is made of is what the
   chamber says at its end, a byte to every row of scales. The head stays in front; turning, the tail comes round to it */
const SERPENT_V = HEAD + LIB + SPACE + `
layout(location=0) in vec2 at;uniform vec4 RC,RD;uniform vec2 JW;uniform float TT;
out vec3 vN;out vec4 vI;
/* RC the middle, half its width, half its height   RD half its depth, how thick, where the head is, how much of a turn   JW how far the jaws are open, how much is added round it */
vec3 way(float th){float w=1.+.030*sin(th*5.-TT*.8)+.022*sin(th*3.+1.);return vec3(RC.x+RC.z*cos(th)*w,RC.y+RC.w*sin(th)*w+RC.w*.17*sin(th*4.-TT*.8+2.),RD.x*sin(th)*w);}
float thick(float d,float len){float r=RD.y,h=r*(.62+.70*ss(0.,2.5,d/r))*sqrt(max(0.,1.-pow(1.-min(d/(r*.75),1.),2.)));float body=mix(r*.70,r,ss(r*4.8,r*13.,d))*mix(1.,.13,ss(.42,1.,d/len));return mix(h,body,ss(r*2.6,r*4.8,d));}
vec3 skin(vec2 q){float len=RD.w*RC.z,d=q.x*len,th=RD.z+q.x*RD.w,al=q.y*6.28318;vec3 p=way(th),t=normalize(way(th+.01)-way(th-.01)),s=normalize(cross(t,vec3(0.,-1.,0.))),u=cross(s,t);if(u.y>0.)u=-u;
  float r=thick(d,len)+JW.y,jaw=max(0.,RD.y*2.7-d);float hd=1.-ss(2.4,4.2,d/RD.y);vec3 o=(cos(al)*u*mix(1.,cos(al)>0.?.80:.60,hd)+sin(al)*s)*r;o+=u*jaw*JW.x*(cos(al)>0.?.60:-.62);return p+o-t*JW.y*(q.x<.002?1.:0.);}
void main(){vec2 e=vec2(.0009,.012);vec3 p=skin(at),a=skin(vec2(min(at.x+e.x,1.),at.y))-skin(vec2(max(at.x-e.x,0.),at.y)),b=skin(at+vec2(0.,e.y))-skin(at-vec2(0.,e.y));vec3 n=cross(a,b);float th=RD.z+at.x*RD.w;if(dot(n,p-way(th))<0.)n=-n;vN=n;
  gl_Position=seen(p);vI=vec4(at.x*RD.w*RC.z,1.-abs(2.*at.y-1.),1500./(1500.-p.z),cos(at.y*6.28318)>0.?1.:-1.);}`;
const SERPENT_F = HEAD + LIB + LIGHT + OUTS + `
in vec3 vN;in vec4 vI;uniform int WHAT,NT;uniform int TXT[32];uniform vec4 RD;uniform float KEEP,BITE,TT,CEIL;
void main(){
  float d=vI.x,r=RD.y,far=ss(1.04,.84,vI.z),lv=(.85+2.5*far)/8.;ivec2 blk=ivec2(floor(d/(r*.42)),0);if(KEEP<1.&&hi(blk+ivec2(0,int(vI.y*3.)))>KEEP)discard;
  if(d<r*2.65&&abs(vI.w)<.97)discard;
  if(WHAT==1){Z=vec4(0.,0.,lv,0.);K=vec4(0.);return;}
  vec2 l=light(vN,3);float nz=abs(normalize(vN).z),rim=step(nz,.24),up=1.-ss(.16,.86,l.x);
  /* the skin: eight scales from the back to the belly, one for each bit, and each as open as the light on it is strong; a
     one stands wide. On the head they are half as large, and there they say nothing */
  bool hd=d<r*3.9;float fx=hd?d/(r*.24):d/(r*.46),y=vI.y*(hd?13.:8.),i=floor(fx),j=floor(y);vec2 f=vec2(fract(fx),fract(y))-.5;if(hd&&mod(j,2.)>.5){f.x=fract(fx+.5)-.5;}float q=abs(f.x)+abs(f.y);
  int c=TXT[int(mod(i,float(NT)))],bit=(c>>int(7.-clamp(j,0.,7.)))&1;float open=hd?.10+.40*up:bit==1?.20+.31*up:.02+.22*up;
  float ink=step(open,q),lit=mix(.95,.16,ink),run=step(fract(i/64.+TT*.35),.16)*BITE,lemon=run*(1.-ink)*(hd?0.:1.);
  ink=max(ink,rim);
  Z=vec4(max(ink,lemon)*CEIL/.84,mix(lit,1.,lemon)*(1.-.4*rim),lv,0.);K=vec4(.0,lemon,.88,1.);}`;
/* what is behind the door, for each of the nine: sixteen rows of sixteen bits, drawn, not reduced. A one is ink that
   stays, a nought is what opens. The last is nothing but ink */
const BEHIND = [
  'fffff81fe247ce73dfebaff59ff9bff99ff9aff5dfebcf07e401f231fd87ffff', /* the serpent */
  'fffffffffffffff8ffe0070401b0015807f00be817e00fe01ff0ffffffffffff', /* the two hands */
  'fffff00fe007c003c003c003de7bde7bde7bc083e1cff00ff55ff55ff81fffff', /* the skull on his table */
  'fffff81fe007c003cff3c003df7bc003dbfbc003dfe3c003defbc003c003ffff', /* the tablet */
  'fffff81fe247ce73d66b9a59bc3d81818181bc3d9a59d66bce73e247f81fffff', /* the wheel */
  'fffffc3ff00fe3c7ec37c813d66bd00bd18bd00bd99b9429b66da9952a54ffff', /* the veiled head */
  'fffff81ffdbffdbffdbffdbffbdff7efeef7efd7c003c423c043e407f00fffff', /* the flask */
  'ccc0998f333f6676ccff99ff33c767834b83cf838fc71fff37dd73ff60006000', /* the edge of the sky */
  'ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff', /* the end */
].map((h) => h.match(/.{4}/g).map((v) => parseInt(v, 16)));

/* What is struck is told by what stands there. The tablet is a page of empty places, and at every blow a letter is written into it in sixteen bits (ἄφεσις);
   the flask, drawn as it is on its door, fills with what shines here. Where they lie in the picture, as a wide page has it and a narrow one, and how many blows they take */
const WORD = [0x1F04, 0x3C6, 0x3B5, 0x3C3, 0x3B9, 0x3C2], STRUCK = { tablet: { at: [0.71, 0.527, 0.954, 0.71], n: 6 }, alchemist: { at: [0.692, 0.560, 0.052], tall: [0.704, 0.640, 0.082], n: 7 } };

function descent(E) {
  const { G, S, U } = E, gl = G.gl, waist = G.prog(WAIST_V, WAIST_F), closing = G.prog(FULL, CLOSING), snake = G.prog(SERPENT_V, SERPENT_F), mesh = grid(gl, 260, 120), rope = grid(gl, 420, 30), root = document.documentElement; waist.va = mesh.va; snake.va = rope.va;
  const due = asks(S), hovers = matchMedia('(hover:hover)').matches, none = () => ({ x: S.w / 2, y: S.h / 2, w: S.phone ? 150 : 232 });
  let kg = 0, near = 0, split = 0, fall = 0, ran = 0, glow = 0, was = 0, last = 0, shut = 0, turn = { x: 0.5, y: 0.5 }, door = null, reached = false, drew = -1, inside = 0, room = '';
  const box = () => door || none(), wanted = () => (/opening|gathering|chamber|closing|away/.test(root.dataset.step || 'door') ? 1 : 0);
  /* the pixel: n cells to a side, each of z cells of the grid. A block is drawn whole until the hand is near enough */
  function pixel(m, b, zoom) {
    const c = E.cell, unit = Math.max(1, Math.round(b.w / c / 16)) * zoom, X = b.x / c - unit * 8, Y = b.y / c - unit * 8, bits = BEHIND[last] || null, px = (S.ptr.x / c - X) / unit, py = ((S.ptr.y) / c - Y) / unit, key = root.dataset.step === 'door' || root.dataset.step === 'returning';
    const inside = px > -1 && py > -1 && px < 17 && py < 17 && key, hx = inside ? px : 8, hy = inside ? py : 8;
    const mean = (i, j, s) => { let v = 0; for (let y = j; y < j + s; y++) for (let x = i; x < i + s; x++) v += bits ? (bits[y] >> (15 - x)) & 1 : 1; return v / (s * s); };
    const gone = zoom > 1 && last < 8 ? U.clamp(near * 1.7 - 0.62) : 0;
    const put = (i, j, s) => {
      if (s > 1) { const dx = Math.max(0, i - hx, hx - i - s), dy = Math.max(0, j - hy, hy - j - s), far = Math.hypot(dx, dy); if (far < split * (s === 16 ? 99 : s === 8 ? 26 : s === 4 ? 18 : 12) - (s === 16 ? 0.02 : 1.6)) { const h = s / 2; put(i, j, h); put(i + h, j, h); put(i, j + h, h); put(i + h, j + h, h); return; } }
      if (split > 0 && mean(i, j, s) < 0.5) return; if (gone > 0 && pick(i * 17 + j, 71) < gone) return;
      const x0 = Math.round(X + i * unit), y0 = Math.round(Y + j * unit); m.r('blue', x0, y0, Math.round(X + (i + s) * unit) - x0, Math.round(Y + (j + s) * unit) - y0);
    };
    put(0, 0, 16); return { X, Y, unit };
  }
  /* how large it is: it comes towards whoever goes in, and the last one until there is nothing beside it */
  const large = (b) => { const u = Math.max(1, Math.round(b.w / E.cell / 16)) * 8 * E.cell, z = 1 + 2.4 * U.MJ(near); return last === 8 ? U.lerp(z, 0.52 * Math.max(S.w, S.h) / u, Math.pow(shut, 1.3)) : z; };
  /* the serpent, at the scale of the picture it belongs to. What it is made of: the one is the all */
  const ALL = UTF.encode('ἓν τὸ πᾶν · '); let eye = null;
  function serpent(p) {
    const b = p.box, ph = S.phone || S.tall, z = b.w / (p.img.width || 640), g = p.going < 0 ? kg : U.clamp(S.gesture || 0), k = there(p), grow = p.going < 0 ? 1 : k, q = (snake.use(), snake.u), t = Math.floor(E.t * 6) / 6, bite = U.clamp(p.accent / 0.05);
    const A = ph ? b.w * 0.41 : 216 * z, B = ph ? b.w * 0.155 : 65 * z, D = ph ? b.w * 0.25 : 148 * z, r = ph ? b.w * 0.032 : 13.4 * z, X = ph ? b.x + b.w * 0.5 : b.x + 272 * z, Y = ph ? b.y + b.h * 0.10 : b.y + 53 * z, span = 6.28318 * U.lerp(0.56, 0.982, g), tail = 1.93 + 6.28318 * U.lerp(0.56, 0.982, g), s = Math.max(0.2, span * grow), h = tail - s - (g < 1 ? 0.035 * Math.max(0, Math.sin(E.t * 1.1)) * (1 - g) : 0), open = (1 - bite) * (0.50 + 0.12 * Math.sin(E.t * 0.9)) + 0.05;
    lies = [X, Y, A, B]; const put = (what, more) => { gl.uniform1i(q.WHAT, what); gl.uniform2f(q.JW, open, more); rope.draw(); };
    gl.uniform2f(q.R, S.w, S.h); gl.uniform3fv(q.SUN, E.sun); gl.uniform4f(q.RC, X, Y, A, B); gl.uniform4f(q.RD, D, r, h, s); gl.uniform1f(q.TT, t); gl.uniform1i(q.NT, ALL.length); gl.uniform1iv(q.TXT, Int32Array.from({ length: 32 }, (_, i) => ALL[i % ALL.length])); gl.uniform1f(q.KEEP, p.going < 0 ? k : 1); gl.uniform1f(q.BITE, bite); gl.uniform1f(q.CEIL, p.ceiling);
    gl.clear(gl.DEPTH_BUFFER_BIT); put(1, r * 0.34); gl.clear(gl.DEPTH_BUFFER_BIT); put(0, 0);
    /* where its eye is, and its mouth */
    const at = (th, up, side) => { const w = 1 + 0.030 * Math.sin(th * 5 - t * 0.8) + 0.022 * Math.sin(th * 3 + 1), x = X + A * Math.cos(th) * w, y = Y + B * Math.sin(th) * w + B * 0.17 * Math.sin(th * 4 - t * 0.8 + 2) - up, zz = D * Math.sin(th) * w + side, f = 1500 / (1500 - zz); return [S.w / 2 + (x - S.w / 2) * f, S.h / 2 + (y - S.h / 2) * f, f]; };
    eye = k > 0.05 ? { e: at(h + r * 1.95 / A, r * (0.62 + 0.36 * open), r * 0.9), m: at(h + r * 0.9 / A, 0, 0), r, k: p.going < 0 ? k : 1, bite } : null;
  }
  /* what each chamber asks of its picture. What is forgotten here does not go to crumbs: its pixels grow, until it is a few of them; and what the light is held on
     gets smaller ones. The face under the veil has them as far as the cloth has been drawn up */
  const HOW = {
    ouroboros: (g) => ({ level: 2.1 * Math.pow(g, 1.5), there: 1 - 0.35 * U.smooth(0.6, 1, g), gain: 1.2, erosion: 0.42, scatter: 0.45 }),
    scholar: (g, p) => ({ level: 1.15 * (1 - U.smooth(0, 0.75, g)), erosion: Math.min(p.erosion, 0.40), scatter: 0.4 }),
    veil: (g) => ({ clear: [0.49, 0.38, 0.25, 0.27, 0.72 - 1.02 * g] }),
  };
  /* where on the page a place of the picture is, as it stands turned a little */
  let lies = null; const blow = { of: null, n: 0, at: -99, k: 0 };
  function spot(p, u, v) {
    if (S.chamber === 'ouroboros' && lies) return lies; const b = p.box, x = (u - 0.5) * b.w, y = (v - 0.5) * b.h, c = Math.cos(turn.x), s = Math.sin(turn.x), d = Math.cos(turn.y), e = Math.sin(turn.y), z = -s * x, f = 1500 / (1500 - e * y - d * z);
    return [S.w / 2 + (c * x + b.x + b.w / 2 - S.w / 2) * f, S.h / 2 + (d * y - e * z + b.y + b.h / 2 - S.h / 2) * f];
  }
  function struck(m) {
    const w = STRUCK[room], p = w && V.pictures.find((q) => q.kind === 'chamber' && !q.over), k = p ? U.clamp((there(p) - 0.35) / 0.55) : 0, gone = (i) => k < 1 && pick(i, 57) >= k; if (k <= 0) return;   /* it comes and goes with its picture, bit by bit */
    const g = p.going < 0 ? blow.k : U.clamp(S.gesture || 0), n = Math.ceil(g * w.n - 0.03), c = E.cell, at = (S.tall && w.tall) || w.at, o = spot(p, at[0], at[1]).map((q) => q / c); if (blow.of !== p) Object.assign(blow, { of: p, n, at: -99 }); if (n > blow.n) blow.at = E.step; blow.n = n; blow.k = g; const since = E.frozen ? 99 : E.step - blow.at;
    if (room === 'tablet') {
      const to = spot(p, at[2], at[3]).map((q) => q / c), W = to[0] - o[0], H = to[1] - o[1], q = Math.max(2, Math.floor((W - 4) / 16)), z = q > 4 ? q - 2 : q > 2 ? q - 1 : 2, h = Math.max(z + 1, Math.floor((H - 4) / 6)), mx = Math.max(2, Math.round((W - q * 16 + q - z) / 2)), my = Math.max(2, Math.round((H - h * 6 + h - z) / 2)), X = Math.round(o[0]), Y = Math.round(o[1]), full = g * 96;
      if (k > 0.5) { m.r('blue', X - 1, Y - 1, 2 * mx + q * 15 + z + 2, 2 * my + h * 5 + z + 2); m.r('paper', X, Y, 2 * mx + q * 15 + z, 2 * my + h * 5 + z); }
      for (let i = 0; i < 96; i++) { if (gone(i)) continue; const x = X + mx + (i % 16) * q, y = Y + my + (i >> 4) * h; if (i < full - 0.5) { if ((WORD[i >> 4] >> (15 - i % 16)) & 1) m.r('blue', x, y, z, z); else if (z > 2) { m.r('blue', x, y, z, z); m.r('paper', x + 1, y + 1, z - 2, z - 2); } } else m.r('blue', x + (z >> 1) - (z > 2 ? 0 : 1), y + (z >> 1), 1, 1); }
      const i = Math.min(95, Math.round(full)); if (g < 1 && k === 1 && (E.frozen || since < 14 || E.step % 12 < 8)) m.lit(X + mx + (i % 16) * q + z / 2, Y + my + (i >> 4) * h + z / 2, z + (z > 2 ? 0 : 1));
      return;
    }
    /* the flask: from row to row how wide it is to either side, and up to which row it is full */
    const z = Math.max(1, Math.round(at[2] * p.box.w * 2 / c / 13)), X = Math.round(o[0]) - 8 * z, Y = Math.round(o[1]) - 9 * z, top = 14.6 - 4.9 * g - (since < 5 ? 0.6 : 0), wide = [0, 0, 1, 1, 1, 1, 2, 3, 4, 5, 5, 5, 5, 4, 3, 0];
    if (since < 8 && k === 1) for (let i = 0; i < 20; i++) { const a = (i + 0.5 * pick(i, blow.n)) / 20 * 6.283, r = z * (8.5 + since * (0.8 + pick(i, 3)) * 1.5), l = z * (3.4 - since * 0.36) * (0.6 + 0.8 * pick(i, 9)); m.line(i % 3 ? 'blue' : 'lit', o[0] + Math.cos(a) * r, o[1] + Math.sin(a) * r, o[0] + Math.cos(a) * (r + l), o[1] + Math.sin(a) * (r + l), Math.max(1, z >> 1)); }
    for (let j = 1; j < 15; j++) { if (gone(j)) continue; const e = wide[j] || (j === 1 ? 2 : 0); m.r('blue', X + (8 - e) * z - 1, Y + j * z - 1, 2 * e * z + 2, z + 2); }
    for (let j = 2; j < 15; j++) if (!gone(j)) m.r(j >= top ? 'lit' : 'paper', X + (8 - wide[j]) * z, Y + j * z, 2 * wide[j] * z, z);
    if (g < 1 && k === 1 && !E.frozen) for (let i = 0; i < 3; i++) { const t = (E.step * 0.05 + i / 3) % 1, y = 14 - t * (14 - top); if (y > top + 0.6) m.r('blue', X + (5 + 5 * pick(i, 5) + Math.sin(E.step * 0.3 + i * 2) * 0.5) * z, Y + y * z, Math.max(1, z >> 1), Math.max(1, z >> 1)); }
  }
  return {
    progs: [waist, closing, snake], spot,
    read(now) {
      if (!due(now)) return; if (/door|returning/.test(root.dataset.step || 'door')) { last = U.clamp(+(root.dataset.next || 0), 0, 8); shut = 0; }
      const d = V.find('#door')[0], r = d && d.getBoundingClientRect(); door = r && r.width ? { x: r.left + r.width / 2, y: r.top + r.height / 2 + S.oy, w: r.width } : null;
      reached = !!d && !d.inert && (d.matches(':focus-visible') || (hovers && d.matches(':hover')));
    },
    live() { const w = wanted(); return near !== w || split !== (reached || w ? 1 : 0) || (S.gesture || 0) !== drew; }, key: (s) => [E.common(s), S.chamber, last, door && [door.x, door.y, door.w]].join(),
    /* the point that falls is seen on every frame; and that the pixel is lit by it */
    runs: () => near < 0.05 && (fall < 28 || glow > 0),
    /* the pixel keeps its edge: the cloth ends a little before it */
    quiet(add) { if (near > 0.6) return; const b = box(), z = 1 + 2.4 * near, h = Math.max(1, Math.round(b.w / E.cell / 16)) * 8 * E.cell * z; add({ left: b.x - h, top: b.y - h, width: 2 * h, height: 2 * h }, 1 - U.smooth(0.3, 0.6, near), 9, 11, 0); },
    draw() {
      const want = wanted(), dt = Math.min(0.2, (E.now - was) / 1000 || 0); was = E.now; drew = S.gesture || 0; near = V.hold ? want : U.clamp(near + Math.sign(want - near) * dt / (want ? 2.1 : 1.5)); const k = U.MJ(near);
      const ask = reached || want ? 1 : 0; split = V.hold ? ask : U.clamp(split + Math.sign(ask - split) * dt * (ask ? 1.5 : 2.4));
      const b = box(), kx = Math.min(1.6, Math.max(S.w / 1440, S.h / 1500)), q = (waist.use(), waist.u), bulge = fall >= 26 && fall < 46 ? -0.05 + (fall - 26) / 20 * 1.5 : -9;
      if (k < 0.995) {
        gl.uniform2f(q.R, S.w, S.h); gl.uniform3fv(q.SUN, E.sun); gl.uniform1i(q.HOUR, E.hour); gl.uniform1f(q.TT, E.t); gl.uniform4f(q.CX, b.x, b.y, b.w * 0.30, kx * (S.phone ? 0.62 : 1)); gl.uniform4f(q.ZM, 1 + 5.5 * k * k, bulge, 0.9 * k, 0);
        gl.uniform1f(q.FADE, 1 - U.smooth(0.45, 0.95, near)); gl.uniform1f(q.DEEP, last * 0.16 + 2.6 * k); mesh.draw();
        /* whoever goes in goes through it: faded to bare paper it would still lie before the chamber's pictures, and with its last thread they would stand there all at once */
        if (near > 0) gl.clear(gl.DEPTH_BUFFER_BIT);
      }
      /* which chamber it is, or was: outside this section it has no name any more, but its pictures are still those that hung in it */
      if (S.route === 'descent') room = S.chamber;
      eye = null; const tw = Math.floor(E.t * 1.05) / 1.05, P = V.pictures.filter((p) => p.kind === 'chamber'); turn.x = 0.085 * Math.sin(tw * 0.5) + (E.lean[0] / S.w - 0.5) * 0.10; turn.y = -0.03 + 0.045 * Math.sin(tw * 0.36 + 1);
      P.forEach((p, i) => {
        if (room === 'ending' || (p.img && p.img.width === 320 && p.img.height === 200)) { if (p.going >= 0) shut = there(p) * (0.14 + 0.86 * Math.pow(U.clamp((p.gain - 0.25) / 1.05), 0.85)); return; }
        if (p.over && room === 'ouroboros') { serpent(p); return; }
        const g = p.going < 0 ? kg : (kg = U.clamp(S.gesture || 0)), how = HOW[room], h = how && how(g, p); E.relief(p, { yaw: turn.x, pitch: turn.y, depth: p.over ? 0.12 : 0.2, z: 0, reach: 0.95, outward: 2.4 + last * 0.28, pad: 0.5, coarse: 4.6, slide: 0, over: p.over ? 1 : 0, ...h, there: ((h && h.there) || 1) * U.smooth(0, 0.25, there(p)) });   /* its bare paper comes little by little too: it lies over what was there before it */
      });
      if (last === 8 && want) { const u = (closing.use(), closing.u); gl.disable(gl.DEPTH_TEST); gl.uniform2f(u.R, S.w, S.h); gl.uniform1f(u.CELL, E.px); gl.uniform1f(u.TT, E.t); gl.uniform1f(u.G, shut); gl.uniform3f(u.BX, b.x, b.y, Math.max(1, Math.round(b.w / E.cell / 16)) * 8 * E.cell * large(b)); G.full(); gl.enable(gl.DEPTH_TEST); }
    },
    marks(m) {
      const c = E.cell;
      /* a point falls, for ever. The ring closes on it, and it goes on inside the cloth */
      const go = Math.min(2.4, Math.max(0, E.run - ran)); ran = E.run; if (!E.frozen && U.MJ(near) < 0.02) { const f = fall; fall = (fall + go) % 50; if (f < 27 && fall >= 27) glow = 1; } glow = Math.max(0, glow - go / 15.6);
      /* the serpent's eye, and now and then its tongue: one bit, sent out and taken back */
      if (eye && eye.k > 0.4) { const s = Math.max(3, Math.round(eye.r * 0.30 * eye.e[2] / c)); m.r('black', eye.e[0] / c - s / 2 - 1, eye.e[1] / c - s / 2 - 1, s + 2, s + 2); m.r('lit', eye.e[0] / c - s / 2, eye.e[1] / c - s / 2, s, s); const f = E.step % 34; if (f < 5 && !eye.bite && !S.phone) { const x = eye.m[0] / c, y = eye.m[1] / c, n = [3, 7, 9, 7, 3][f], q = n > 5 ? 3 : 0; m.r('blue', x, y, n, 1); if (q) { m.r('blue', x + n, y - 1, q, 1); m.r('blue', x + n, y + 1, q, 1); } } }
      /* (whoever leaves from the door leaves it standing until it has fallen apart; behind it, it does not come back) */
      if (S.route === 'descent') inside = near; const here = S.route === 'descent' || inside < 0.02;
      struck(m); const b = box(), show = near < 0.98 || !V.hold; if (here && (last === 8 || (show && near < 1))) {
        const p = pixel(m, b, large(b)), X = Math.round(b.x / c), Y = Math.round(b.y / c), top = Y - p.unit * 8;
        if (near < 0.05 && !E.frozen && fall < 27) { const f = fall / 26, y = f * f * (top + 2), s = [2, 2, 3, 4, 5, 7][Math.min(5, Math.floor(f * 6))]; for (let q = 1; q < 4; q++) { const g = Math.max(0, f - q * 0.045); if (g > 0) m.r('blue', X - Math.ceil(s / 2 - q / 2), g * g * (top + 2), Math.max(1, s - q), Math.max(1, s - q)); } m.lit(X, y, s); }
        if (split < 0.05 && near < 0.05) { const s = Math.round(p.unit); if (glow > 0.12) { m.r('lit', X - (s >> 1) - (glow > 0.8 ? s : 0), Y - (s >> 1) - (glow > 0.8 ? s : 0), s * (glow > 0.8 ? 3 : 1), s * (glow > 0.8 ? 3 : 1)); } else m.r('lit', X - (s >> 1), Y - (s >> 1), s, s); }
        else if (last === 8 && near >= 0.05) { const s = Math.ceil(7 * (1 - shut) + 0.01); m.r('lit', X - (s >> 1), Y - (s >> 1), s, s); }
        else if (near < 0.05) { const i = Math.floor((S.ptr.x / c - p.X) / p.unit), j = Math.floor((S.ptr.y / c - p.Y) / p.unit); if (i >= 0 && j >= 0 && i < 16 && j < 16) m.lit(p.X + (i + 0.5) * p.unit, p.Y + (j + 0.5) * p.unit, Math.round(p.unit) - 1); }
      }
      /* how deep: nine pixels, each larger than the one before */
      if (here) { let y = Math.round(S.h / 2 / c) - 42; const off = near * 12; const x = E.cw - Math.round((S.phone ? 16 : 22) / c) - 5; for (let i = 0; i < 9; i++) { const s = i + 1; if (8 - i < off - 1) { /* gone */ } else if (i === last) m.lit(x, y + s / 2, s); else m.r(i < last ? 'blue' : 'black', x - s / 2, y, s, s); y += s + 5; } }
    },
  };
}
