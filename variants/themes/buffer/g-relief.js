/* pictures. A picture is a height in the surface: the ultramarine sheet rises where the figure is, is lit from the same
   side as everything else, and is reduced with the rest. Its darkness is the surface itself, close round the figure and
   coming apart away from it, first in dashes, then in larger and larger squares. It is kept in five planes, one for each
   bit of its tone; coming, the heaviest is there first and the others slide into register over it; going, it loses the
   lightest first. */
const RELIEF_V = HEAD + SPACE + `
layout(location=0) in vec2 at;uniform sampler2D P,MS;uniform vec4 BX;uniform vec4 TURN;uniform float PAD;
out vec2 vU;
float hgt(vec2 u){vec2 e=step(vec2(0.),u)*step(u,vec2(1.));float a=textureLod(P,u,4.2).r*e.x*e.y,m=textureLod(MS,(u+.6)/2.2,0.).r;return a*.5+m*.5;}
void main(){vec2 u=mix(vec2(-PAD),vec2(1.+PAD),at);float h=hgt(u);vec3 p=vec3((u-.5)*BX.zw,(h-.35)*TURN.z);
  float c=cos(TURN.x),s=sin(TURN.x);p=vec3(c*p.x+s*p.z,p.y,-s*p.x+c*p.z);c=cos(TURN.y);s=sin(TURN.y);p=vec3(p.x,c*p.y-s*p.z,s*p.y+c*p.z);
  vU=u;gl_Position=seen(p+vec3(BX.xy+BX.zw*.5,TURN.w));}`;
/* there are three of it: STILL is a picture that has come; MAP is what it is made of, laid flat, and COMING puts that together from its planes for as long as they slide:
   so that what it consists of is asked for as often as it changes, and where its planes are on every frame */
const RELIEF_F = HEAD + LIB + LIGHT + `
uniform sampler2D P,MS,BN,BODY;uniform vec4 BX,TURN,PK,PL,PX,SD,MZ;uniform vec3 LV;uniform float TK,CUT,LOOSE,LOW,PAD,ONLY,CH;uniform vec2 COME,TXS;uniform vec4 CL;
/* PK presence gain erosion scatter   PL ceiling accent level seed   PX lod, reach of the dark round it, coarseness outward, how much of it is there
   LV where its own black and white lie, and its bend   COME how coarse it is when it begins to come, and how far its planes slide   LOW how many half steps one of these texels is wide
   MZ how large its MAP is and how much of a texture it fills   ONLY what does not slip is there already
   CL a place whose pixels stay small, and (over) how far it reaches (0: none), CH from which height down */
vec3 M(vec2 u){return textureLod(MS,(u+.6)/2.2,0.).rgb;}
float seenAt(vec2 u,float b){return CL.z<=0.?b:max(b,ss(1.2,.6,length((u-CL.xy)*CL.zw))*ss(CH-.05,CH+.06,u.y));}
#ifndef COMING
/* on the sides where a picture is cut off it is not cut but left off: each row of it ends where it will. With LOOSE,
   above and below, stretches of its rows are missing, and others go on past it over the page */
vec2 ends(vec2 u){int j=int(floor(u.y*BX.w/16.)),s=int(PL.w);return vec2(hj(ivec3(j,3,s)),hj(ivec3(j,5,s)));}
float gaps(vec2 u){int j=int(floor(u.y*BX.w/12.)),s=int(PL.w);return hj(ivec3(int(floor(u.x*BX.z/(70.+150.*hj(ivec3(j,7,s)))+9.*hj(ivec3(j,8,s)))),j,s+31));}
float P1(vec2 u,float l){return textureLod(P,u,l).r;}
/* ink by day and light by night at a place of the picture; z how near the figure is, w how eaten; and how much there is to be seen there.
   It is asked in the order in which it can be known early that there is nothing: far from the figure is no surface, and beyond the picture's own edge no picture */
vec4 body(vec2 u,out float busy){
  float l=PX.x;vec3 ms=M(u);vec2 m=ms.xy,en=ends(u),dm=vec2(0.);busy=seenAt(u,ms.z);
  float n=fbm(u*vec2(7.,11.)+PL.w),field=m.x*.62+m.y*.55,far=1.-ss(.06,.60,m.x+m.y*.55+(n-.5)*.46),side=0.;
  far=far+SD.x*ss(.10,-.03,u.x)*(en.y*1.5-.55)+SD.z*ss(.90,1.03,u.x)*(en.x*1.5-.55);if(LOOSE>0.)far+=LOOSE*(SD.y*ss(.17,-.02,u.y)+SD.w*ss(.83,1.02,u.y))*(gaps(u)*2.-.62);far=clamp(far,0.,1.);
  if(far>=1.&&field<.335)return vec4(0.);
  float eat=clamp((PK.z-.45)/.55,0.,1.),firm=clamp((.45-PK.z)/.45,0.,1.),sl=far*far*.10*PK.w+eat*.16;if(ONLY>0.&&sl<=0.)return vec4(0.);
  /* on the side of the corner the sheet it is on has been cut, and its edge is bare; elsewhere it comes apart */
  if(CUT>0.){dm=vec2(M(u+vec2(.02,0.)).x-M(u-vec2(.02,0.)).x,M(u+vec2(0.,.02)).x-M(u-vec2(0.,.02)).x);side=ss(-.1,.45,dot(normalize(-dm+1e-5),vec2(-.76,.65)))*CUT;}
  /* loose where it is far from the figure: the rows are read from the wrong place */
  vec2 v=u;if(sl>0.)v.x+=(hj(ivec3(int(u.y*TXS.y/exp2(l)/4.),int(TK),9))-.5)*sl;
  float r=0.,t=0.;
  if(min(min(v.x,v.y),min(1.-v.x,1.-v.y))>=0.){vec4 e=vec4(v,1.-v)+(1.-SD)*.4;e.xz-=.20*en*en*en;if(LOOSE>0.){float g=gaps(v);e.yw-=.13*g*g*SD.yw*LOOSE;}
    float k=min(min(e.x,e.y),min(e.z,e.w))-.012;r=k>.126?1.:k<-.067?0.:ss(.0,.05,k+(fbm(v*vec2(6.,7.)+PL.w)-.5)*.15);}
  if(r>0.){
    /* the sheets of the picture, each blunter than the one before: what a place is against what is round it, at four sizes */
    float a=P1(v,l)*r,b=P1(v,l+1.5)*r,c=P1(v,l+3.1)*r,d=P1(v,l+4.8)*r,e=P1(v,l+6.3)*r;
    t=b+(a-b)*(1.9+firm)+(b-c)*(1.35+.5*firm)+(c-d)*.7+(d-e)*.35;
    /* its own black and white, and then lights and darks driven apart */
    t=pow(clamp((t-LV.x)/(LV.y-LV.x)*(.5+.5*PK.y),0.,1.),LV.z);t=clamp(.5+(t-.5)*1.35,0.,1.);t=mix(t,t*t*(3.-2.*t),.55);
    if(t>0.){if(CUT<=0.)dm=vec2(M(u+vec2(.02,0.)).x-M(u-vec2(.02,0.)).x,M(u+vec2(0.,.02)).x-M(u-vec2(0.,.02)).x);vec2 px=vec2(1.)/TXS*exp2(l);
      float gx=P1(v+vec2(px.x*6.,0.),l+3.)-P1(v-vec2(px.x*6.,0.),l+3.),gy=P1(v+vec2(0.,px.y*6.),l+3.)-P1(v-vec2(0.,px.y*6.),l+3.);
      vec3 q=normalize(vec3(-vec2(gx,gy)*2.-dm*.8,1.));float cy=cos(TURN.x),sy=sin(TURN.x);q=vec3(cy*q.x+sy*q.z,q.y,-sy*q.x+cy*q.z);t*=.86+.24*clamp(dot(q,SUN),-.4,1.);}}
  /* what is eaten */
  float ea=eat<=0.?0.:ss(0.,.16,eat*1.12-(fbm(v*vec2(15.,24.)+PL.w*3.)*1.1+m.x*.22-.06));
  float dark=PL.x*mix(1.-ss(PX.y*.5,PX.y,far),step(.375,field),side);
  float ink=mix(clamp(1.-t,0.,1.)*dark,dark*.26,ea*.85),lit=mix(ss(.2,1.,t)*.94,0.,ea*.9)*ss(.0,.3,1.-far);
  float there=mix(ss(.0,.22,1.-far),step(.335,field),side);
  return vec4(ink,lit,there<=0.?0.:max(1.-far,.012),max(ea,1.-there));}
#endif
#ifdef MAP
layout(location=0) out vec4 O;void main(){float b;O=body(gl_FragCoord.xy/MZ.xy*(1.+2.*PAD)-PAD,b);}
#else
in vec2 vU;` + OUTS + `
void main(){
  float k=PK.x,busy;if(k<=.001)discard;vec4 a;
#ifdef COMING
  /* the planes that are in their place already are all read at the same one */
  busy=seenAt(vU,M(vU).z);a=vec4(0.);vec4 v,w=vec4(0.);vec2 s=vec2(0.);bool had=false;for(int i=0;i<5;i++){float th=ss(float(i)*.155,float(i)*.155+.34,k);if(th<=0.)continue;float g=1.-th;vec2 u=(vU+vec2(-.9,.55)*g*g*(.10+.05*float(i))*COME.y+PAD)/(1.+2.*PAD);if(min(min(u.x,u.y),min(1.-u.x,1.-u.y))<0.)continue;
    if(g>0.)v=textureLod(BODY,u*MZ.zw,0.);else{if(!had)w=textureLod(BODY,u*MZ.zw,0.);had=true;v=w;}
    int b=4-i,qi=int(clamp(v.x,0.,1.)*31.99),ql=int(clamp(v.y,0.,1.)*31.99);s+=vec2(float((qi>>b)&1),float((ql>>b)&1))*float(1<<b)*th/31.;if(v.z>a.z)a.zw=v.zw;}a.xy=s;
#else
  a=body(vU,busy);
#endif
  float cov=(a.z<=0.?0.:1.-a.w*step(a.z,.3))*PX.w;
  if(cov<=0.||texelFetch(BN,(ivec2(gl_FragCoord.xy*LOW)/2+7)&63,0).r>cov*1.3)discard;
  /* a pixel is small where there is much to be seen, and only there */
  float lv=PL.z+2.2-2.5*busy+PX.z*pow(1.-a.z,1.25)+(1.-k)*COME.x+a.w*1.1*step(.3,a.z);
  Z=vec4(a.x,a.y,clamp(lv,0.,6.)/8.,clamp(.02+.75*pow(1.-a.z,1.5)+a.w*.35+(1.-k)*.4,0.,1.));
  K=vec4(0.,PL.y*.22*a.z*busy,.92*ss(.15,.7,a.z)*(1.-.8*a.w),1.);}
#endif`;

/* what must be known of a picture before it is drawn: its mass (what is left of it when it is nearly forgotten), over a
   field a little larger than itself; where in it there is much to be seen; and where its own black and white lie. It is measured
   in slices when it comes, and is not there before that is known; one that moves is measured again, and shown with what was known of it until then */
function masses(E) {
  const { G, U } = E, gl = G.gl, n = 88, I = 40, F = 280, kept = new Map(), x = U.ctx(U.canvas(n, n), { willReadFrequently: true }), fx = U.ctx(U.canvas(F, F), { willReadFrequently: true });
  const blur = (a, r, n) => { let s = a, d = new Float32Array(n * n); for (let k = 0; k < 3; k++) { for (let y = 0; y < n; y++) { let v = 0; for (let i = -r; i <= r; i++) v += s[y * n + U.clamp(i, 0, n - 1)]; for (let i = 0; i < n; i++) { d[y * n + i] = v / (2 * r + 1); v += s[y * n + Math.min(n - 1, i + r + 1)] - s[y * n + Math.max(0, i - r)]; } } const t = d; d = s === a ? new Float32Array(n * n) : s; s = t;
    for (let i = 0; i < n; i++) { let v = 0; for (let y = -r; y <= r; y++) v += s[U.clamp(y, 0, n - 1) * n + i]; for (let y = 0; y < n; y++) { d[y * n + i] = v / (2 * r + 1); v += s[Math.min(n - 1, y + r + 1) * n + i] - s[Math.max(0, y - r) * n + i]; } } const w = d; d = s; s = w; } return s; };
  /* how much happens in each fortieth of the picture */
  function* detail(img) {
    fx.globalCompositeOperation = 'source-over'; fx.fillStyle = '#000'; fx.fillRect(0, 0, F, F); fx.imageSmoothingQuality = 'high'; fx.drawImage(img, 0, 0, F, F); yield; const d = fx.getImageData(0, 0, F, F).data, a = new Float32Array(F * F), o = new Float32Array(I * I), z = F / I; for (let i = 0; i < F * F; i++) a[i] = d[i * 4] / 255; yield;
    for (let y = 1; y < F - 1; y++) { for (let i = 1; i < F - 1; i++) { const k = y * F + i, m = (a[k - 1] + a[k + 1] + a[k - F] + a[k + F] + a[k - F - 1] + a[k - F + 1] + a[k + F - 1] + a[k + F + 1]) / 8; o[((y / z) | 0) * I + ((i / z) | 0)] += Math.abs(a[k] - m) / (z * z); } if (y % 70 === 0) yield; } return blur(o, 1, I);
  }
  const lv = (d) => { const s = []; for (let y = 24; y < 64; y++) for (let i = 24; i < 64; i++) { const v = d[(y * n + i) * 4] / 255; if (v > 0.05) s.push(v); } if (s.length < 20) return [0, 1, 1]; s.sort((a, b) => a - b); const at = (q) => s[Math.floor(q * (s.length - 1))], lo = 0.35 * at(0.08) + 0.01, hi = Math.min(1, at(0.92) * 0.93 + 0.02), m = U.clamp((at(0.5) - lo) / (hi - lo), 0.15, 0.85); return [lo, hi, U.clamp(Math.log(0.62) / Math.log(m), 0.45, 1.25)]; };
  /* left, top, right, bottom: how much of the picture runs into that side */
  const sides = (d) => { const o = [0, 0, 0, 0], v = (X, Y) => (d[((Y + 24) * n + X + 24) * 4] > 56 ? 1 : 0); for (let i = 0; i < I; i++) { o[0] += v(0, i); o[1] += v(i, 0); o[2] += v(I - 1, i); o[3] += v(i, I - 1); } return o.map((v) => U.smooth(0.05, 0.2, v / I)); };
  function* measure(p, q) {
    q.version = p.version; x.globalCompositeOperation = 'source-over'; x.fillStyle = '#000'; x.fillRect(0, 0, n, n); x.imageSmoothingQuality = 'high'; x.drawImage(p.img, 24, 24, I, I); const d = x.getImageData(0, 0, n, n).data, a = new Float32Array(n * n); yield;
    /* a picture that moves is measured now and then */
    if (q.seen++ % 8 === 0) { const l = lv(d), s = sides(d); q.fine = yield* detail(p.img); q.lv = l; q.side = s; yield; }
    for (let i = 0; i < n * n; i++) { const X = i % n - 24, Y = ((i / n) | 0) - 24, e = Math.min(X + 40 * (1 - q.side[0]), Y + 40 * (1 - q.side[1]), 39 - X + 40 * (1 - q.side[2]), 39 - Y + 40 * (1 - q.side[3])); a[i] = Math.pow(d[i * 4] / 255, 0.7) * U.clamp((e + 1) / 3); }
    const s = blur(a.slice(), 1, n), w = blur(a.slice(), 5, n), o = new Uint8Array(n * n * 4), b = Array.from({ length: 16 }, () => [n, n, 0, 0]), grow = (b, x0, y0, x1, y1) => { b[0] = Math.min(b[0], x0); b[1] = Math.min(b[1], y0); b[2] = Math.max(b[2], x1); b[3] = Math.max(b[3], y1); }; yield; let ms = 0.01, mw = 0.01; for (let i = 0; i < n * n; i++) { if (s[i] > ms) ms = s[i]; if (w[i] > mw) mw = w[i]; }
    for (let i = 0; i < n * n; i++) { const x = i % n, y = (i / n) | 0, X = x - 24, Y = y - 24, f = X >= 0 && Y >= 0 && X < I && Y < I ? q.fine[Y * I + X] : 0; o[i * 4] = 255 * Math.min(1, s[i] / ms * 1.15); o[i * 4 + 1] = 255 * w[i] / mw; o[i * 4 + 2] = 255 * U.smooth(0.010, 0.05, f); o[i * 4 + 3] = 255; const v = o[i * 4] * 0.62 + o[i * 4 + 1] * 0.55; if (v > 80) grow(b[Math.min(15, ((v - 80) / 14) | 0)], x, y, x, y); }
    /* how far it reaches at all, in parts of the picture; less far while only a share k of it is there, and nowhere as long as that is not enough for any of it */
    for (let i = 14; i >= 0; i--) grow(b[i], ...b[i + 1]); q.reach = (k) => { const v = 80 / Math.max(k, 0.01), r = v < 304 && b[((v - 80) / 14) | 0]; return r && r[2] >= r[0] ? r.map((v, i) => (v + (i < 2 ? -1 : 2)) / n * 2.2 - 0.6) : null; }; gl.activeTexture(gl.TEXTURE7); gl.bindTexture(gl.TEXTURE_2D, q.tex); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, n, n, gl.RGBA, gl.UNSIGNED_BYTE, o); q.n++;
  }
  const drop = (q) => { if (q.job) q.job.stop(); gl.deleteTexture(q.tex); if (q.map) { gl.deleteTexture(q.map.tex); gl.deleteFramebuffer(q.map.f); } };
  const of = (p) => {
    let q = kept.get(p.id); if (!q) { for (const [id, w] of kept) if (!V.pictures.some((o) => o.id === id)) { drop(w); kept.delete(id); } q = { tex: G.tex(n, n, {}), version: -1, lv: [0, 1, 1], side: [0, 0, 0, 0], fine: null, reach: null, seen: 0, n: 0, at: -1e9, job: null, map: null }; kept.set(p.id, q); }
    if (q.version !== p.version && !q.job && E.now - q.at > 75) { q.at = E.now; q.job = V.work(measure(p, q), { now: true }); q.job.done.then(() => { q.job = null; }, () => { q.job = null; }); }
    return q.n ? q : null;
  };
  /* how often it has been measured, for whoever wants to know whether it is another */
  of.n = (p) => (kept.has(p.id) ? kept.get(p.id).n : 0); of.end = () => kept.forEach((q) => q.job && q.job.stop()); return of;
}
/* how much of it is there; with ?hold it has always arrived */
const there = (p) => (V.hold && p.going > 0 ? 1 : p.k);
/* a picture as a body. o: level (how coarse at its best), yaw, pitch, depth, z, reach (of the dark round it), outward (how
   much coarser away from it), pad, there, coarse and slide (how it comes), cut (its edge towards the corner is bare), over (it lies on another), loose (rows of it are missing above and below),
   only (it stands there already as it is, but for what slips), clear (a place of the picture, how far round it, and from which height down: what one looks for there
   has small pixels), gain, erosion, scatter (in place of its own) */
function reliefs(E) {
  const { G, S } = E, gl = G.gl, [still, map, coming] = ['STILL', 'MAP', 'COMING'].map((k) => G.prog(k === 'MAP' ? FULL : RELIEF_V, RELIEF_F.replace(HEAD, HEAD + '#define ' + k + '\n'))), mesh = grid(gl, 150, 150), mass = masses(E), at = (v, d) => (v === undefined ? d : v); let done = false; map.one = true; still.va = coming.va = mesh.va; const all = () => done || (done = [still, map, coming].every((q) => q.there));
  /* what all three have to know */
  function tell(g, p, o, m) {
    const q = (g.use(), g.u), b = p.box, w = p.img.width, h = p.img.height; G.picture(p, 0, { mono: true }); gl.uniform1i(q.P, 0); G.bind(q.MS, 1, m.tex); G.bind(q.BN, 2, E.bn); gl.uniform3f(q.LV, m.lv[0], m.lv[1], m.lv[2]); gl.uniform4f(q.SD, m.side[0], m.side[1], m.side[2], m.side[3]);
    gl.uniform2f(q.R, S.w, S.h); gl.uniform3fv(q.SUN, E.sun); gl.uniform4f(q.BX, b.x, b.y, b.w, b.h); gl.uniform1f(q.PAD, at(o.pad, 0.45)); gl.uniform4f(q.TURN, o.yaw || 0, o.pitch || 0, at(o.depth, 0.32) * Math.min(b.w, b.h), o.z || 0);
    gl.uniform4f(q.PK, there(p), at(o.gain, p.gain), at(o.erosion, p.erosion), at(o.scatter, p.scatter)); if (o.clear) { const c = o.clear; gl.uniform4f(q.CL, c[0], c[1], 1 / c[2], 1 / c[3]); gl.uniform1f(q.CH, c[4]); } else gl.uniform4f(q.CL, 0, 0, 0, 0); gl.uniform4f(q.PL, at(o.ceiling, p.ceiling), p.accent, o.level || 0, (p.key % 997) * 0.37); gl.uniform4f(q.PX, Math.max(0, Math.log2(w / (b.w / E.px)) - 0.25), at(o.reach, 0.9), at(o.outward, 4), at(o.there, 1));
    gl.uniform1f(q.CUT, o.cut || 0); gl.uniform1f(q.LOOSE, o.loose || 0); gl.uniform2f(q.COME, at(o.coarse, 2.2), at(o.slide, 1)); gl.uniform1f(q.TK, E.slip); gl.uniform2f(q.TXS, w, h); gl.uniform1f(q.LOW, 1 << E.low); gl.uniform1f(q.ONLY, g === still && o.only ? 1 : 0); return q;
  }
  /* laid flat, once for every held drawing in which it is another */
  function flat(p, o, m) {
    const b = p.box, k = 1 + 2 * at(o.pad, 0.45), W = Math.ceil(b.w * k / E.fine), H = Math.ceil(b.h * k / E.fine); let t = m.map; if (!t || t.w < W || t.h < H) { if (t) { gl.deleteTexture(t.tex); gl.deleteFramebuffer(t.f); } gl.activeTexture(gl.TEXTURE7); t = m.map = { w: W, h: H, tex: G.tex(W, H, {}), f: null, step: -1, of: '' }; t.f = G.fbo(t.tex); }
    const w = Math.max(1, W >> E.low), h = Math.max(1, H >> E.low), of = [E.low, W, H, m.n, p.version, at(o.gain, p.gain), at(o.erosion, p.erosion), at(o.scatter, p.scatter), p.ceiling, E.slip, o.yaw, E.sun, o.clear].join(); if (of !== t.of && (t.step !== E.step || t.low !== E.low)) {
      t.of = of; t.step = E.step; t.low = E.low; const q = tell(map, p, o, m); gl.uniform4f(q.MZ, w, h, w / t.w, h / t.h); gl.bindFramebuffer(gl.FRAMEBUFFER, t.f); gl.viewport(0, 0, w, h); gl.disable(gl.DEPTH_TEST); G.full(); gl.enable(gl.DEPTH_TEST); gl.bindFramebuffer(gl.FRAMEBUFFER, E.into); gl.viewport(0, 0, E.vw, E.vh);
    }
    return [w, h, w / t.w, h / t.h];
  }
  const draw = (p, o) => {
    const m = mass(p), k = there(p); if (!m || k <= 0.001 || !all()) return; const z = k > 0.995 ? null : flat(p, o, m), q = tell(z ? coming : still, p, o, m); if (z) { gl.uniform4f(q.MZ, z[0], z[1], z[2], z[3]); G.bind(q.BODY, 3, m.map.tex); }
    if (o.over) gl.clear(gl.DEPTH_BUFFER_BIT); if (p.clip) { const c = p.clip, k = E.px; gl.enable(gl.SCISSOR_TEST); gl.scissor(Math.floor(c.x / k), Math.floor(c.y / k), Math.ceil(c.w / k), Math.ceil(c.h / k)); } mesh.draw(); if (p.clip) gl.disable(gl.SCISSOR_TEST);
  };
  /* what of a picture is seen in how it is drawn: while that is the same it need not be drawn again */
  const key = (p) => { const b = p.box, c = p.clip; return [p.id, p.version, mass.n(p), all(), there(p), p.gain, p.erosion, p.scatter, p.ceiling, p.accent, b.x, b.y, b.w, b.h, c ? [c.x, c.y, c.w, c.h] : ''].join(); };
  return Object.assign(draw, { mass, key, end: mass.end, progs: [still, map, coming] });
}
