/* pictures. A picture is a height in the surface: the ultramarine sheet rises where the figure is, is lit from the same
   side as everything else, and is reduced with the rest. Its darkness is the surface itself, close round the figure and
   coming apart away from it, first in dashes, then in larger and larger squares. It is kept in five planes, one for each
   bit of its tone; coming, the heaviest is there first and the others slide into register over it; going, it loses the
   lightest first. */
const RELIEF_V = HEAD + LIB + SPACE + `
layout(location=0) in vec2 at;uniform sampler2D P,MS;uniform vec4 BX;uniform vec4 TURN;uniform float PAD;
out vec2 vU;out vec3 vP;
float hgt(vec2 u){vec2 e=step(vec2(0.),u)*step(u,vec2(1.));float a=textureLod(P,u,4.2).r*e.x*e.y,m=texture(MS,(u+.6)/2.2).r;return a*.5+m*.5;}
void main(){vec2 u=mix(vec2(-PAD),vec2(1.+PAD),at);float h=hgt(u);vec3 p=vec3((u-.5)*BX.zw,(h-.35)*TURN.z);
  float c=cos(TURN.x),s=sin(TURN.x);p=vec3(c*p.x+s*p.z,p.y,-s*p.x+c*p.z);c=cos(TURN.y);s=sin(TURN.y);p=vec3(p.x,c*p.y-s*p.z,s*p.y+c*p.z);
  vU=u;vP=p;gl_Position=seen(p+vec3(BX.xy+BX.zw*.5,TURN.w));}`;
const RELIEF_F = HEAD + LIB + LIGHT + OUTS + `
in vec2 vU;in vec3 vP;uniform sampler2D P,MS,BN;uniform vec4 BX,TURN,PK,PL,PX;uniform vec3 LV;uniform float TK,CUT;uniform vec2 COME;uniform vec2 TXS;
/* PK presence gain erosion scatter   PL ceiling accent level seed   PX lod, reach of the dark round it, coarseness outward, how much of it is there
   LV where its own black and white lie, and its bend   COME how coarse it is when it begins to come, and how far its planes slide */
vec3 M(vec2 u){return texture(MS,(u+.6)/2.2).rgb;}
/* on the sides where a picture is cut off it is not cut but left off: each row of it ends where it will. With o.loose,
   above and below, stretches of its rows are missing, and others go on past it over the page */
uniform vec4 SD;uniform float LOOSE;vec2 ends(vec2 u){int j=int(floor(u.y*BX.w/16.)),s=int(PL.w);return vec2(hj(ivec3(j,3,s)),hj(ivec3(j,5,s)));}
float gaps(vec2 u){int j=int(floor(u.y*BX.w/12.)),s=int(PL.w);return hj(ivec3(int(floor(u.x*BX.z/(70.+150.*hj(ivec3(j,7,s)))+9.*hj(ivec3(j,8,s)))),j,s+31));}
float rim(vec2 u){vec4 e=vec4(u,1.-u)+(1.-SD)*.4;vec2 w=ends(u);e.xz-=.20*w*w*w;float g=gaps(u);e.yw-=.13*g*g*SD.yw*LOOSE;return ss(.0,.05,min(min(e.x,e.y),min(e.z,e.w))-.012+(fbm(u*vec2(6.,7.)+PL.w)-.5)*.15)*step(0.,min(min(u.x,u.y),min(1.-u.x,1.-u.y)));}
/* ink by day and light by night at a place of the picture; z how near the figure is, w how eaten */
vec4 body(vec2 u){
  float l=PX.x;vec2 m=M(u).xy,px=vec2(1.)/TXS*exp2(l),dm=vec2(M(u+vec2(.02,0.)).x-M(u-vec2(.02,0.)).x,M(u+vec2(0.,.02)).x-M(u-vec2(0.,.02)).x);
  float n=fbm(u*vec2(7.,11.)+PL.w),field=m.x*.62+m.y*.55,far=1.-ss(.06,.60,m.x+m.y*.55+(n-.5)*.46);
  vec2 en=ends(u);far=clamp(far+SD.x*ss(.10,-.03,u.x)*(en.y*1.5-.55)+SD.z*ss(.90,1.03,u.x)*(en.x*1.5-.55)+LOOSE*(SD.y*ss(.17,-.02,u.y)+SD.w*ss(.83,1.02,u.y))*(gaps(u)*2.-.62),0.,1.);
  /* on the side of the corner the sheet it is on has been cut, and its edge is bare; elsewhere it comes apart */
  float side=ss(-.1,.45,dot(normalize(-dm+1e-5),vec2(-.76,.65)))*CUT;
  float eat=clamp((PK.z-.45)/.55,0.,1.),firm=clamp((.45-PK.z)/.45,0.,1.);
  /* loose where it is far from the figure: the rows are read from the wrong place */
  u.x+=(hj(ivec3(int(u.y*TXS.y/exp2(l)/4.),int(TK),9))-.5)*(far*far*.10*PK.w+eat*.16);
  /* the sheets of the picture, each blunter than the one before: what a place is against what is round it, at four sizes */
  float r=rim(u),a=textureLod(P,u,l).r*r,b=textureLod(P,u,l+1.5).r*r,c=textureLod(P,u,l+3.1).r*r,d=textureLod(P,u,l+4.8).r*r,e=textureLod(P,u,l+6.3).r*r;
  float t=b+(a-b)*(1.9+firm)+(b-c)*(1.35+.5*firm)+(c-d)*.7+(d-e)*.35;
  /* its own black and white, and then lights and darks driven apart */
  t=pow(clamp((t-LV.x)/(LV.y-LV.x)*(.5+.5*PK.y),0.,1.),LV.z);t=clamp(.5+(t-.5)*1.35,0.,1.);t=mix(t,t*t*(3.-2.*t),.55);
  float gx=textureLod(P,u+vec2(px.x*6.,0.),l+3.).r-textureLod(P,u-vec2(px.x*6.,0.),l+3.).r,gy=textureLod(P,u+vec2(0.,px.y*6.),l+3.).r-textureLod(P,u-vec2(0.,px.y*6.),l+3.).r;
  vec3 q=normalize(vec3(-vec2(gx,gy)*2.-dm*.8,1.));float cy=cos(TURN.x),sy=sin(TURN.x);q=vec3(cy*q.x+sy*q.z,q.y,-sy*q.x+cy*q.z);
  t*=.86+.24*clamp(dot(q,SUN),-.4,1.);
  /* what is eaten */
  float ea=eat<=0.?0.:ss(0.,.16,eat*1.12-(fbm(u*vec2(15.,24.)+PL.w*3.)*1.1+m.x*.22-.06));
  float halo=mix(1.-ss(PX.y*.5,PX.y,far),field<.335?0.:field<.375?.0:1.,side),dark=PL.x*halo;
  float ink=mix(clamp(1.-t,0.,1.)*dark,dark*.26,ea*.85),lit=mix(ss(.2,1.,t)*.94,0.,ea*.9)*ss(.0,.3,1.-far);
  float there=mix(ss(.0,.22,1.-far),step(.335,field),side);
  return vec4(ink,lit,there<=0.?0.:max(1.-far,.012),max(ea,1.-there));}
void main(){
  float K=PK.x;if(K<=.001)discard;vec4 a;
  if(K>.995)a=body(vU);
  else{a=vec4(0.);vec2 s=vec2(0.);for(int i=0;i<5;i++){float th=ss(float(i)*.155,float(i)*.155+.34,K);if(th<=0.)continue;float g=1.-th;vec4 v=body(vU+vec2(-.9,.55)*g*g*(.10+.05*float(i))*COME.y);int b=4-i,qi=int(clamp(v.x,0.,1.)*31.99),ql=int(clamp(v.y,0.,1.)*31.99);s+=vec2(float((qi>>b)&1),float((ql>>b)&1))*float(1<<b)*th/31.;if(v.z>a.z)a.zw=v.zw;}a.xy=s;}
  float cov=(a.z<=0.?0.:1.-a.w*step(a.z,.3))*PX.w;
  if(cov<=0.||texelFetch(BN,(ivec2(gl_FragCoord.xy)/2+7)&63,0).r>cov*1.3)discard;
  /* a pixel is small where there is much to be seen, and only there */
  float busy=M(vU).z;
  float lv=PL.z+2.2-2.5*busy+PX.z*pow(1.-a.z,1.25)+(1.-K)*COME.x+a.w*1.1*step(.3,a.z);
  Z=vec4(a.x,a.y,clamp(lv,0.,6.)/8.,clamp(.02+.75*pow(1.-a.z,1.5)+a.w*.35+(1.-K)*.4,0.,1.));
  K_OUT;}`.replace('K_OUT', 'K_=vec4(0.,PL.y*.22*a.z*busy,.92*ss(.15,.7,a.z)*(1.-.8*a.w),1.)');

/* what must be known of a picture before it is drawn: its mass (what is left of it when it is nearly forgotten), over a
   field a little larger than itself; where in it there is much to be seen; and where its own black and white lie */
function masses(E) {
  const { G, U } = E, gl = G.gl, n = 88, I = 40, F = 280, kept = new Map(), cv = U.canvas(n, n), x = U.ctx(cv, { willReadFrequently: true }), fc = U.canvas(F, F), fx = U.ctx(fc, { willReadFrequently: true });
  const blur = (a, r, n) => { let s = a, d = new Float32Array(n * n); for (let k = 0; k < 3; k++) { for (let y = 0; y < n; y++) { let v = 0; for (let i = -r; i <= r; i++) v += s[y * n + U.clamp(i, 0, n - 1)]; for (let i = 0; i < n; i++) { d[y * n + i] = v / (2 * r + 1); v += s[y * n + Math.min(n - 1, i + r + 1)] - s[y * n + Math.max(0, i - r)]; } } const t = d; d = s === a ? new Float32Array(n * n) : s; s = t;
    for (let i = 0; i < n; i++) { let v = 0; for (let y = -r; y <= r; y++) v += s[U.clamp(y, 0, n - 1) * n + i]; for (let y = 0; y < n; y++) { d[y * n + i] = v / (2 * r + 1); v += s[Math.min(n - 1, y + r + 1) * n + i] - s[Math.max(0, y - r) * n + i]; } } const w = d; d = s; s = w; } return s; };
  /* how much happens in each fortieth of the picture */
  const detail = (img) => { fx.globalCompositeOperation = 'source-over'; fx.fillStyle = '#000'; fx.fillRect(0, 0, F, F); fx.imageSmoothingQuality = 'high'; fx.drawImage(img, 0, 0, F, F); const d = fx.getImageData(0, 0, F, F).data, a = new Float32Array(F * F), o = new Float32Array(I * I), z = F / I; for (let i = 0; i < F * F; i++) a[i] = d[i * 4] / 255;
    for (let y = 1; y < F - 1; y++) for (let i = 1; i < F - 1; i++) { const k = y * F + i, m = (a[k - 1] + a[k + 1] + a[k - F] + a[k + F] + a[k - F - 1] + a[k - F + 1] + a[k + F - 1] + a[k + F + 1]) / 8; o[((y / z) | 0) * I + ((i / z) | 0)] += Math.abs(a[k] - m) / (z * z); } return blur(o, 1, I); };
  const lv = (d) => { const s = []; for (let y = 24; y < 64; y++) for (let i = 24; i < 64; i++) { const v = d[(y * n + i) * 4] / 255; if (v > 0.05) s.push(v); } if (s.length < 20) return [0, 1, 1]; s.sort((a, b) => a - b); const at = (q) => s[Math.floor(q * (s.length - 1))], lo = 0.35 * at(0.08) + 0.01, hi = Math.min(1, at(0.92) * 0.93 + 0.02), m = U.clamp((at(0.5) - lo) / (hi - lo), 0.15, 0.85); return [lo, hi, U.clamp(Math.log(0.62) / Math.log(m), 0.45, 1.25)]; };
  /* left, top, right, bottom: how much of the picture runs into that side */
  const sides = (d) => { const o = [0, 0, 0, 0], v = (X, Y) => (d[((Y + 24) * n + X + 24) * 4] > 56 ? 1 : 0); for (let i = 0; i < I; i++) { o[0] += v(0, i); o[1] += v(i, 0); o[2] += v(I - 1, i); o[3] += v(i, I - 1); } return o.map((v) => U.smooth(0.05, 0.2, v / I)); };
  return (p) => {
    let q = kept.get(p.id); if (!q) { for (const [id, w] of kept) if (!V.pictures.some((o) => o.id === id)) { gl.deleteTexture(w.tex); kept.delete(id); } q = { tex: G.tex(n, n, {}), version: -1, lv: [0, 1, 1], side: [0, 0, 0, 0], fine: null, seen: 0 }; kept.set(p.id, q); }
    if (q.version !== p.version) {
      q.version = p.version; x.globalCompositeOperation = 'source-over'; x.fillStyle = '#000'; x.fillRect(0, 0, n, n); x.imageSmoothingQuality = 'high'; x.drawImage(p.img, 24, 24, I, I); const d = x.getImageData(0, 0, n, n).data, a = new Float32Array(n * n);
      /* a picture that moves is measured now and then */
      if (q.seen++ % 8 === 0) { q.lv = lv(d); q.side = sides(d); q.fine = detail(p.img); }
      for (let i = 0; i < n * n; i++) { const X = i % n - 24, Y = ((i / n) | 0) - 24, e = Math.min(X + 40 * (1 - q.side[0]), Y + 40 * (1 - q.side[1]), 39 - X + 40 * (1 - q.side[2]), 39 - Y + 40 * (1 - q.side[3])); a[i] = Math.pow(d[i * 4] / 255, 0.7) * U.clamp((e + 1) / 3); }
      const s = blur(a.slice(), 1, n), w = blur(a.slice(), 5, n), o = new Uint8Array(n * n * 4); let ms = 0.01, mw = 0.01; for (let i = 0; i < n * n; i++) { if (s[i] > ms) ms = s[i]; if (w[i] > mw) mw = w[i]; }
      for (let i = 0; i < n * n; i++) { const X = i % n - 24, Y = ((i / n) | 0) - 24, f = X >= 0 && Y >= 0 && X < I && Y < I ? q.fine[Y * I + X] : 0; o[i * 4] = 255 * Math.min(1, s[i] / ms * 1.15); o[i * 4 + 1] = 255 * w[i] / mw; o[i * 4 + 2] = 255 * U.smooth(0.010, 0.05, f); o[i * 4 + 3] = 255; }
      gl.activeTexture(gl.TEXTURE7); gl.bindTexture(gl.TEXTURE_2D, q.tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, n, n, 0, gl.RGBA, gl.UNSIGNED_BYTE, o);
    }
    return q;
  };
}
/* how much of it is there; with ?hold it has always arrived */
const there = (p) => (V.hold && p.going > 0 ? 1 : p.k);
/* a picture as a body. o: level (how coarse at its best), yaw, pitch, depth, z, reach (of the dark round it), outward (how
   much coarser away from it), pad, there, coarse and slide (how it comes), cut (its edge towards the corner is bare), over (it lies on another), loose (rows of it are missing above and below) */
function reliefs(E) {
  const { G, S } = E, gl = G.gl, prog = G.prog(RELIEF_V, RELIEF_F.replace('layout(location=1) out vec4 K;', 'layout(location=1) out vec4 K_;')), mesh = grid(gl, 150, 150), mass = E.mass = masses(E);
  return (p, o) => {
    const b = p.box, tw = p.img.naturalWidth || p.img.width, th = p.img.naturalHeight || p.img.height, q = (prog.use(), prog.u), at = (v, d) => (v === undefined ? d : v);
    const t2 = mass(p); G.picture(p, 0); gl.uniform1i(q.P, 0); G.bind(q.MS, 1, t2.tex); gl.uniform3f(q.LV, t2.lv[0], t2.lv[1], t2.lv[2]); gl.uniform4f(q.SD, t2.side[0], t2.side[1], t2.side[2], t2.side[3]); G.bind(q.BN, 2, E.bn);
    gl.uniform2f(q.R, S.w, S.h); gl.uniform3fv(q.SUN, E.sun); gl.uniform4f(q.BX, b.x, b.y, b.w, b.h); gl.uniform1f(q.PAD, at(o.pad, 0.45)); gl.uniform4f(q.TURN, o.yaw || 0, o.pitch || 0, at(o.depth, 0.32) * Math.min(b.w, b.h), o.z || 0);
    gl.uniform4f(q.PK, there(p), p.gain, p.erosion, p.scatter); gl.uniform4f(q.PL, at(o.ceiling, p.ceiling), p.accent, o.level || 0, (p.key % 997) * 0.37); gl.uniform4f(q.PX, Math.max(0, Math.log2(tw / (b.w / E.fine)) - 0.25), at(o.reach, 0.9), at(o.outward, 4), at(o.there, 1));
    gl.uniform1f(q.CUT, o.cut || 0); gl.uniform1f(q.LOOSE, o.loose || 0); gl.uniform2f(q.COME, at(o.coarse, 2.2), at(o.slide, 1)); gl.uniform1f(q.TK, E.slip); gl.uniform2f(q.TXS, tw, th);
    if (o.over) gl.clear(gl.DEPTH_BUFFER_BIT); if (p.clip) { const c = p.clip, k = E.fine; gl.enable(gl.SCISSOR_TEST); gl.scissor(Math.floor(c.x / k), Math.floor(c.y / k), Math.ceil(c.w / k), Math.ceil(c.h / k)); } mesh.draw(); if (p.clip) gl.disable(gl.SCISSOR_TEST);
  };
}
