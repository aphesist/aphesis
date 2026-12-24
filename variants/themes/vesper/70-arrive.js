/* ---------- how one comes here: an altarpiece is opened ---------- */
/* The last world turns out to be the outside of two wings of oak, painted long ago and cracked since. The φ is their clasp: from
   there light runs up and down the seam between them, and gilding along their edges to the hinges. Then they are opened, one a
   little after the other, and what they kept stands behind them, still dark, until the light gets in. All of it is drawn by the
   graphics card, on every frame (ALTAR); a browser without WebGL 2 paints the same on a canvas, a few times a second (ARRIVE). */
/* a piece of old gilding: leaf over a brown ground, rubbed through where hands have been */
const GILDED = (w, h, night, seed, worn) => {
  const c = U.canvas(w, h), x = U.ctx(c), r = A.rng(seed); x.fillStyle = night ? '#66532f' : '#a0742a'; x.fillRect(0, 0, w, h);
  for (let i = w * h / 260; i > 0; i--) { x.globalAlpha = 0.06 + 0.20 * r(); x.fillStyle = r() < 0.55 ? (night ? '#c9b07a' : '#f6d489') : '#5a3a12'; x.fillRect(r() * w - 8, r() * h, 3 + r() * r() * 40, 0.7 + r() * 1.6); }
  x.globalAlpha = 0.35; x.fillStyle = '#4a2f10'; for (let i = 0; i < w; i += 58) x.fillRect(i + r() * 4, 0, 1, h); for (let j = 0; j < h; j += 58) x.fillRect(0, j + r() * 4, w, 1);
  for (let i = w * h / 5200 * worn; i > 0; i--) { const X = r() * w, Y = r() * h, s = 2 + 11 * r() * r(); x.globalAlpha = 0.75; x.fillStyle = r() < 0.8 ? '#3e2310' : '#cdb58c'; x.beginPath(); for (let j = 0; j < 9; j++) { const a = j / 9 * 6.283, q = s * (0.5 + 0.7 * r()); x.lineTo(X + Math.cos(a) * q * 1.9, Y + Math.sin(a) * q * 0.7); } x.fill(); }
  return c;
};
/* how thick a wing is: oak along its grain, and on its two corners what is left of the gilding */
const OAKEN = (night) => {
  const w = 56, h = 900, c = U.canvas(w, h), x = U.ctx(c), r = A.rng(41), g = GILDED(w, h, night, 9, 2.2); x.fillStyle = night ? '#2c2015' : '#4a3017'; x.fillRect(0, 0, w, h);
  for (let i = 0; i < 420; i++) { x.globalAlpha = 0.10 + 0.25 * r(); x.fillStyle = r() < 0.5 ? '#150c05' : night ? '#54412a' : '#8a5d2c'; const l = 40 + 300 * r(); x.fillRect(r() * w, r() * h - l / 2, 0.6 + 1.3 * r(), l); } x.globalAlpha = 1;
  for (const [x0, m] of [[0, 17], [w, -13]]) { x.save(); x.beginPath(); x.moveTo(x0, 0); for (let y = 0; y <= h; y += 5) { const v = m * (0.45 + 0.75 * r()) * (r() < 0.08 ? 0.15 : 1); x.lineTo(x0 + v, y); } x.lineTo(x0, h); x.closePath(); x.clip(); x.drawImage(g, 0, 0); x.restore(); }
  return c;
};
/* the net of cracks over the whole of it */
const NET = (x, im, W, H, cx, f) => { const n = im.width * 0.62 * f; for (let X = cx - n * Math.ceil(cx / n); X < W; X += n) for (let Y = 0; Y < H; Y += n) x.drawImage(im, X, Y, n, n); };
/* when every place is reached: what comes from the seam runs fast along the cracks, and slowly into the islands between them. im: the
   net, its lines light. Worked out some rows at a time */
const REACH = function* (im, W, H, cx, cy, d) {
  const s = Math.sqrt(W * H / 24000), w = Math.ceil(W / s), h = Math.ceil(H / s), N = w * h, x = U.ctx(U.canvas(w, h), { willReadFrequently: true }), T = new Float32Array(N).fill(1e9), v = new Float32Array(N), r = A.rng(17), i0 = Math.round(cx / s), j0 = cy / s;
  x.fillStyle = '#000'; x.fillRect(0, 0, w, h); x.imageSmoothingQuality = 'high'; if (im) NET(x, im, w, h, cx / s, d / s); yield; const p = x.getImageData(0, 0, w, h).data; yield;
  for (let i = 0; i < N; i++) { v[i] = (0.75 + 0.5 * r()) / (0.13 + Math.min(1, p[i * 4] / 44)); if (i % 4000 === 3999) yield; }
  for (let j = 0; j < h; j++) T[j * w + i0] = Math.abs(j - j0) * 0.42;
  const by = (i, j, k, l) => { if (k < 0 || k >= w || l < 0 || l >= h) return; const a = l * w + k, b = j * w + i, t = T[a] + v[b] * (k !== i && l !== j ? 1.42 : 1); if (t < T[b]) T[b] = t; };
  for (let q = 0; q < 6; q++) {
    for (let j = 0; j < h; j++) { for (let i = 0; i < w; i++) { by(i, j, i - 1, j); by(i, j, i, j - 1); by(i, j, i - 1, j - 1); by(i, j, i + 1, j - 1); } if (j % 8 === 7) yield; }
    for (let j = h - 1; j >= 0; j--) { for (let i = w - 1; i >= 0; i--) { by(i, j, i + 1, j); by(i, j, i, j + 1); by(i, j, i + 1, j + 1); by(i, j, i - 1, j + 1); } if (j % 8 === 0) yield; }
  }
  const m = T.slice().sort()[Math.floor(N * 0.96)] || 1; yield; for (let i = 0; i < N; i++) T[i] = Math.min(1.04, T[i] / m); return { w, h, T };
};
/* a forged hinge that points to the right, l long, b half its height at the wall: its shadow, the iron, a light on its edge */
const HINGE = (x, l, b, d, night) => {
  const draw = () => { x.beginPath(); x.moveTo(-2, -b); x.quadraticCurveTo(l * 0.5, -b * 0.78, l * 0.86, -b * 0.34); x.bezierCurveTo(l * 0.88, -b * 1.5, l * 1.02, -b * 1.5, l * 0.99, -b * 0.55); x.lineTo(l * 1.13, 0); x.lineTo(l * 0.99, b * 0.55); x.bezierCurveTo(l * 1.02, b * 1.5, l * 0.88, b * 1.5, l * 0.86, b * 0.34); x.quadraticCurveTo(l * 0.5, b * 0.78, -2, b); x.closePath(); };
  x.translate(0, 3 * d); x.fillStyle = 'rgba(5,3,1,.5)'; draw(); x.fill(); x.translate(0, -3 * d); x.fillStyle = '#17120d'; draw(); x.fill(); x.lineWidth = 1.3 * d; x.strokeStyle = night ? 'rgba(214,190,140,.38)' : 'rgba(236,196,120,.50)'; draw(); x.stroke();
};
const PLANKS = (W, cx) => [0.33, 0.68].flatMap((f) => [cx * f, W - (W - cx) * f]);   /* where the boards meet */
/* ---------- by the graphics card ---------- */
/* how far what comes from the seam has got: varnish that has soaked in, cracks, and the light that runs ahead in them */
const SEEP = `#version 300 es
precision highp float;precision highp sampler2D;uniform sampler2D uT;uniform float uF;out vec4 O;
void main(){float q=uF-texelFetch(uT,ivec2(gl_FragCoord.xy),0).r;O=vec4(clamp(vec3(.31*clamp((q-.05)/.16,0.,1.),q/.03,q<0.?0.:min(1.,q/.02)*(1.-(q-.02)/.17)),0.,1.),1.);}
`;
/* c0: the clasp; what is given in pixels is in the screen's own. rect: how much of a pixel lies between a and a+w */
const BOARD = `#version 300 es
precision highp float;precision highp int;precision highp sampler2D;
uniform vec4 uAt;uniform vec2 uWH;uniform float uNi;uniform vec3 uGl;   // the clasp, a pixel of the stage, how wide the moulding is; the screen; by night; the light behind the seam: how much of it goes far, how much stays near, how long it is
out vec4 O;
float rect(float a,float w){return clamp(min(a+.5,w)-max(a-.5,0.),0.,1.);}
vec3 warm(){return mix(vec3(255.,206.,128.),vec3(206.,220.,240.),uNi)/255.;}
float shine(vec2 q){float r=length(q);return r<.3?mix(1.,.62,r/.3):r<.62?mix(.62,.2,(r-.3)/.32):max(0.,.2*(1.-(r-.62)/.38));}
`;
/* the two wings while they are closed, over the last world: how far each thing on them has come */
const WINGED = BOARD + `
uniform sampler2D uOld,uRe,uNet,uGi,uHi,uLa;uniform vec4 uGo,uJo;uniform vec2 uHg;   // the last world, how far it has got, the net, gilding, a hinge, when each stroke of leaf ends; how far the moulding, the joints, the seam, the hinges are; where the boards meet; how long a hinge is, how high
float e,s0,s1,run;
/* a line along the moulding, i from the edge of the wing and l wide, that has run r of its way from the clasp to the hinges */
float on(float i,float l,float r){float n=(run-4.*i)*r;return rect(e-i+l*.5,l)*clamp(min(n,n-s0+s1*i+.5),0.,1.);}
float late(float l){return clamp(uGo.x*1.12-.12*l,0.,1.);}
void main(){
  vec2 p=vec2(gl_FragCoord.x,uWH.y-gl_FragCoord.y);float d=uAt.z,fw=uAt.w;
  vec3 c=texelFetch(uOld,ivec2(p),0).rgb,k=textureLod(uRe,p/uWH,0.).rgb;float n=textureLod(uNet,vec2(p.x-uAt.x,p.y)/(634.88*d),0.).r;
  c*=mix(vec3(1.),vec3(.7255,.5529,.3059),k.r)*(1.-n*k.g*.66);c=mix(c,mix(vec3(1.,.804,.439),vec3(.839,.886,.965),uNi),n*k.b);
  if(abs(p.y-uAt.y)<uGo.y){vec4 a=p.x-uJo,b=a+5.*d;vec2 j=vec2(0);for(int i=0;i<4;i++)j+=vec2(rect(a[i],1.6*d),rect(b[i],11.*d));vec3 f=1.-vec3(.1176,.0667,.0235);c*=(1.-f*j.x*.6)*(1.-f*j.y*.176);}
  // the moulding: from the clasp up and down the seam, along head and foot, and down the hinges. The dark ground first, and on it
  // the leaf, laid in strokes that never end together
  bool l=p.x<uAt.x,u=p.y<uAt.y;float w=l?uAt.x:uWH.x-uAt.x,hh=u?uAt.y:uWH.y-uAt.y,wx=abs(p.x-uAt.x),dy=u?p.y:uWH.y-p.y;e=min(min(wx,w-wx),dy);
  if(e<fw*1.75&&uGo.x>0.){
    run=2.*hh+w;if(e==wx){s0=hh-dy;s1=0.;}else if(e==dy){s0=hh+wx;s1=2.;}else{s0=hh+w+dy;s1=4.;}
    vec3 dk=vec3(.0314,.0157,.0039),br=vec3(.1098,.0627,.0235),hi=mix(vec3(1.,.914,.690),vec3(.914,.827,.627),uNi);float r=late(1.);
    c=mix(c,dk,.22*on(1.45*fw,.5*fw,uGo.x));c=mix(c,dk,.45*on(1.12*fw,.24*fw,uGo.x));c=mix(c,mix(vec3(.3373,.1490,.0588),vec3(.2,.149,.1098),uNi),on(.5*fw,fw,uGo.x));
    float z=fw/11.,j=clamp(floor(e/z),0.,10.),m=clamp(j+(e/z-j<.5?-1.:1.),0.,10.),g=0.;
    for(int i=0;i<2;i++){g=max(g,on((j+.5)*z,z+.9*d,late(.25+.75*texelFetch(uLa,ivec2(int(j),0),0).r)));j=m;}c=mix(c,texelFetch(uGi,ivec2(p)&255,0).rgb,g);
    c=mix(c,vec3(.2275,.1294,.0314),.30*on(.65*fw,.46*fw,r));c=mix(c,br,.9*on(.04*fw,.10*fw,r));c=mix(c,hi,.55*on(.29*fw,.16*fw,r));c=mix(c,vec3(.1647,.0941,.0275),.62*on(.56*fw,.13*fw,r));c=mix(c,hi,.42*on(.72*fw,.10*fw,r));c=mix(c,br,.8*on(.96*fw,.10*fw,r));
  }
  // forged hinges
  float b=.62*fw;vec2 h=vec2(min(p.x,uWH.x-p.x),p.y-uWH.y*(p.y<uWH.y*.5?.17:.83));
  if(uGo.w>0.&&h.x<uHg.x*1.14*uGo.w+3.*d&&abs(h.y)<uHg.y*.5){
    vec4 q=textureLod(uHi,vec2((h.x/uGo.w+2.)/(uHg.x*1.14+8.),h.y/uHg.y+.5),0.);c=c*(1.-q.a)+q.rgb;
    for(int i=0;i<3;i++){vec2 z=vec2(h.x-uHg.x*uGo.w*(i==0?.16:i==1?.44:.70),h.y);c=mix(c,vec3(.0235,.0157,.0118),clamp(b*.24-length(z)+.5,0.,1.));c=mix(c,mix(vec3(.7804,.6039,.2980),vec3(.5529,.4784,.3333),uNi),clamp(b*.15-length(z+vec2(.6,.8)*d)+.5,0.,1.));}
  }
  // the seam, with the light that is kept behind it
  c=mix(c,vec3(.0314,.0157,.0078),rect(p.x-uAt.x+1.7*d,3.4*d)*clamp(uGo.z-abs(p.y-uAt.y)+.5,0.,1.));
  if(uGl.z>2.){vec2 q=p-uAt.xy;c=mix(c,warm(),uGl.x*shine(q/vec2(33.8*d,uGl.z*1.25)));c=mix(c,warm(),uGl.y*shine(q/vec2(4.16*d,uGl.z*1.25)));}
  O=vec4(c,1.);
}
`;
/* the two wings as they are opened, in perspective: what they were painted with, how thick they are, and their shadows on what stands
   behind them */
const OPENING = BOARD + `
uniform sampler2D uCo,uEd;uniform vec4 uLe,uRi;uniform vec4 uBa;uniform vec2 uSh;   // the wings, their edge; of each its cosine and sine, where its free edge is and how much larger there; where the back of that edge is, left and right, how thick one is, how far one stands off; the dark all over, their shadows
void wing(inout vec4 o,vec2 p,float s,vec4 a,float back){
  float W=uWH.x,H=uWH.y,D=uBa.w,w=s<0.?uAt.x:W-uAt.x,hx=s<0.?0.:W,q=(back-p.x)*s/(230.*uAt.z);vec3 dk=vec3(6.,4.,2.)/255.;
  if(q>=0.&&q<1.){float f=uSh.y*(1.-q);o=o*(1.-f)+vec4(vec3(5.,3.,1.)/255.*f,f);}
  float m=s*a.x*D-(p.x-W*.5)*a.y,r=D*(hx-p.x)/m;
  if(r>=0.&&r<=w){
    float z=1.-r*a.y/D,rx=D*(-m+(hx-p.x)*a.y)/(m*m),y=p.y-uAt.y,t=(p.x-hx)/(a.z-hx),f=min(.80,.10+.86*a.y);
    o=vec4(textureGrad(uCo,vec2(s<0.?r:W-r,H-uAt.y-y*z)/vec2(W,H),vec2(-s*rx/W,y*a.y/D*rx/H),vec2(0.,-z/H)).rgb,1.);
    o.rgb=mix(o.rgb,dk,f*(t<.82?mix(.75,1.,t/.82):mix(1.,.62,(t-.82)/.18)));
  }
  // how thick it is, and that somebody gilded even that
  float l=min(a.z,back),v=abs(back-a.z)+.6,g=clamp((p.x-a.z)/(back-a.z),0.,1.),f=rect(p.x-l,v);
  if(f>0.){
    vec3 c=textureLod(uEd,vec2((p.x-l)/v,(p.y-uAt.y+uAt.y*a.w)/(H*a.w)),0.).rgb;
    c=mix(c,g<.6?dk:mix(dk,warm(),min(1.,(g-.6)/.3)),g<.22?mix(.62,.34,g/.22):g<.6?mix(.34,.20,(g-.22)/.38):g<.9?mix(.20,.26,(g-.6)/.3):mix(.26,.08,(g-.9)/.1));o=mix(o,vec4(c,1.),f);
  }
  f=.85*rect(p.x-a.z+.8*uAt.z,1.6*uAt.z);o=o*(1.-f)+vec4(vec3(5.,3.,1.)/255.*f,f);
}
void main(){
  vec2 p=vec2(gl_FragCoord.x,uWH.y-gl_FragCoord.y),q=p-uAt.xy;O=vec4(vec3(7.,4.,2.)/255.,1.)*uSh.x;wing(O,p,-1.,uLe,uBa.x);wing(O,p,1.,uRi,uBa.y);
  if(uGl.x>0.){float f=uGl.x*shine(q/vec2(91.*uAt.z,uGl.z*1.25));O=O*(1.-f)+vec4(warm()*f,f);f=uGl.y*shine(q/vec2(10.4*uAt.z,uGl.z*1.25));O=O*(1.-f)+vec4(warm()*f,f);}
}
`;
const SHUT = 0.32;   /* how much of the time they need to be there at all */
/* what the wings are at the moment k: how far they are turned, the left one and, a little later, the right one */
const TURNED = (k, at) => { const u = U.clamp((k - at) / (1 - at)), e = u * u * (3 - 2 * u); return 0.05 * U.smooth(0, 0.16, u) + e * 1.36; };
const ALTAR = {
  ms: 3300,
  * make(G) {
    const gl = G.gl, S = V.S, set = SETS(gl), P = { seep: G.prog(V.VS, SEEP), shut: G.prog(V.VS, WINGED), open: G.prog(V.VS, OPENING) }, UNIT = { uOld: 0, uRe: 1, uNet: 2, uGi: 3, uHi: 4, uLa: 5, uT: 6, uCo: 7, uEd: 8 }, aniso = gl.getExtension('EXT_texture_filter_anisotropic');
    let o = null, im = null; try { im = yield U.bitmap(asset('craq.webp')); } catch (_) { im = null; }   /* (then the wings have no cracks) */
    const put = (u, t) => { gl.activeTexture(gl.TEXTURE0 + UNIT[u]); gl.bindTexture(gl.TEXTURE_2D, t); }, drop = () => { if (o) { for (const k of ['tT', 're', 'gi', 'hi', 'ed']) gl.deleteTexture(o[k]); gl.deleteFramebuffer(o.f); } o = null; };
    const net = im ? G.tex(0, 0, { src: im, repeat: true, internal: gl.R8, format: gl.RED }) : G.tex(1, 1, { data: new Uint8Array(4) }), r = A.rng(23), la = G.tex(11, 1, { nearest: true, internal: gl.R32F, format: gl.RED, type: gl.FLOAT, data: Float32Array.from({ length: 33 }, () => r()).filter((_, i) => i % 3 === 0) }); yield;
    /* all that depends on how large the screen is, and on whether it is night */
    const of = (a) => [a.w, a.h, a.dpr, a.box.x, a.box.y, a.box.s, a.night].join();
    function* fit(a) {
      drop(); const d = a.dpr, W = Math.round(a.w * d), H = Math.round(a.h * d), cx = (a.box.x + a.box.s / 2) * d, cy = (a.box.y + a.box.s * 0.5) * d, fw = Math.max(13, Math.min(30, Math.min(a.w, a.h) * 0.030)) * d, n = { key: of(a), W, H, d, cx, cy, fw, night: a.night, long: Math.min(cx * 0.52, 300 * d), high: Math.ceil(fw * 2.2 + 8 * d) };
      const q = yield* REACH(im, W, H, cx, cy, d); n.w = q.w; n.h = q.h; gl.activeTexture(gl.TEXTURE9); n.tT = G.tex(q.w, q.h, { nearest: true, internal: gl.R32F, format: gl.RED, type: gl.FLOAT, data: q.T }); n.re = G.tex(q.w, q.h); n.f = G.fbo(n.re); yield;
      const c = U.canvas(Math.ceil(n.long * 1.14 + 8), n.high), x = U.ctx(c); x.translate(2, n.high / 2); HINGE(x, n.long, fw * 0.62, d, a.night); gl.activeTexture(gl.TEXTURE9); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); n.hi = G.tex(0, 0, { src: c }); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); n.hx = c.width; yield;
      const g = GILDED(256, 256, a.night, 5, 2.6); yield; const e = OAKEN(a.night); yield; gl.activeTexture(gl.TEXTURE9); n.gi = G.tex(0, 0, { src: g, nearest: true }); n.ed = G.tex(0, 0, { src: e }); o = n; yield;
    }
    const now = () => ({ w: S.w, h: S.h, dpr: S.px, box: S.center, night: S.night > 0.5 || S.dark }), use = (p) => { p.use(); if (!p.met) { p.met = true; for (const n in UNIT) if (p.u[n]) gl.uniform1i(p.u[n], UNIT[n]); } return p; };
    /* one dot with each shader, so that nothing of that is left for the moment itself */
    yield* fit(now()); yield G.compiled; gl.activeTexture(gl.TEXTURE9); const one = G.tex(1, 1), dot = G.fbo(one); for (const k in P) { G.warm(use(P[k]), dot); yield 0; } gl.deleteTexture(one); gl.deleteFramebuffer(dot);
    /* the wings closed, t of the way there: into f, or onto the screen */
    function shut(t, f, glow) {
      const ss = U.smooth, { W, H, cx, cy, d, fw } = o, far = Math.max(cy, H - cy), p = use(P.seep); set(p, { uF: 1.26 * Math.pow(U.clamp(t / 0.88), 1.35) }); gl.bindFramebuffer(gl.FRAMEBUFFER, o.f); gl.viewport(0, 0, o.w, o.h); G.full();
      gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.viewport(0, 0, W, H); const L = ss(0, 0.45, t) * far; set(use(P.shut), { uWH: [W, H], uAt: [cx, cy, d, fw], uNi: +o.night, uGo: [ss(0.08, 0.84, t), ss(0.10, 0.70, t) * far, L, ss(0.50, 0.95, t)], uJo: PLANKS(W, cx), uHg: [o.long, o.high], uGl: glow ? [0.34 * ss(0.05, 0.6, t), 0.9 * ss(0.05, 0.6, t), L] : [0, 0, 0] }); G.full();
    }
    return {
      * start(a) {
        const q = { w: a.w, h: a.h, dpr: a.dpr, box: a.box, night: a.S.night > 0.5 || a.S.dark }; if (!o || o.key !== of(q)) yield* fit(q);
        gl.activeTexture(gl.TEXTURE9); o.co = G.tex(o.W, o.H); if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 8); o.fc = G.fbo(o.co); for (const [u, t] of [['uOld', a.old], ['uRe', o.re], ['uNet', net], ['uGi', o.gi], ['uHi', o.hi], ['uLa', la], ['uT', o.tT], ['uEd', o.ed]]) put(u, t); yield;
        /* the wings as they are when all of it has come: what will be opened */
        shut(1, o.fc, false); put('uCo', o.co); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.bindFramebuffer(gl.FRAMEBUFFER, null); yield 0;
      },
      draw(a) {
        const k = a.k, { W, H, cx, cy, d, fw } = o; if (k < SHUT) { shut(k / SHUT, null, true); return; }
        const D = 1.15 * W + 0.22 * H, th = fw * 1.25, op = U.smooth(SHUT, 0.79, k), gap = 1 - U.smooth(SHUT, 0.53, k), back = [0, 0], wing = [-1, 1].map((s, i) => { const an = TURNED(k, SHUT + 0.045 * i), ca = Math.cos(an), sa = Math.sin(an), w = i ? W - cx : cx, at = (z) => { const q = D / (D - w * sa + z * ca); return [W / 2 + ((i ? W : 0) - s * (w * ca + z * sa) - W / 2) * q, q]; }, F = at(0); back[i] = at(th)[0]; return [ca, sa, F[0], F[1]]; });
        set(use(P.open), { uWH: [W, H], uAt: [cx, cy, d, fw], uNi: +o.night, uGl: [0.30 * gap, 0.55 * gap, H], uLe: wing[0], uRi: wing[1], uBa: [back[0], back[1], th, D], uSh: [0.94 * Math.pow(1 - op, 1.4), 0.62 * (1 - 0.6 * op)] }); G.full();
      },
      end() { gl.deleteTexture(o.co); gl.deleteFramebuffer(o.fc); o.co = o.fc = null; },
    };
  },
};
/* ---------- and on a canvas ---------- */
const OAK = { craq: null, line: null, thread: null, of: null };
const OAKREADY = () => (OAK.craq ? Promise.resolve() : Promise.race([U.image(asset('craq.webp')).then((im) => {
  const c = U.canvas(im.width, im.height), x = U.ctx(c); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.globalCompositeOperation = 'difference'; x.drawImage(im, 0, 0); OAK.craq = c; OAK.line = im;   /* dark lines on white, and the same lines as threads of light */
  const c2 = U.canvas(im.width, im.height), y = U.ctx(c2, { willReadFrequently: true }); y.drawImage(im, 0, 0); const q = y.getImageData(0, 0, c2.width, c2.height), v = q.data; for (let i = 0; i < v.length; i += 4) { v[i + 3] = v[i]; v[i] = v[i + 1] = v[i + 2] = 255; } y.putImageData(q, 0, 0); OAK.thread = c2;
}), new Promise((ok) => setTimeout(ok, 1500))]).catch(() => {}));
const SPREAD = (W, H, cx, cy, d) => { const g = REACH(OAK.line, W, H, cx, cy, d); let r; do r = g.next(); while (!r.done); const { w, h, T } = r.value, c = U.canvas(w, h), x = U.ctx(c); return { c, x, T, im: x.createImageData(w, h) }; };
/* the places that have been reached, as a small picture of one colour: f says how much of it is there, by how long ago that was */
const STAIN = (o, [R0, G0, B0], f) => { const { c, x, T, im } = o.reach, D = im.data; for (let i = 0; i < T.length; i++) { const k = i * 4; D[k] = R0; D[k + 1] = G0; D[k + 2] = B0; D[k + 3] = 255 * U.clamp(f(o.f - T[i])); } x.putImageData(im, 0, 0); return c; };
/* the two wings, closed, over the picture that is there already: t is how far the gilding has run */
const WINGS = (x, a, t, o) => {
  const { W, H, cx, cy, d, fw } = o, ss = U.smooth, run = ss(0.08, 0.84, t), fall = ss(0, 0.45, t);
  x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.lineJoin = 'miter'; x.lineCap = 'butt';
  /* cracks run out from the seam, the light behind it goes ahead in them, and the varnish soaks from them into the paint */
  o.f = 1.26 * Math.pow(U.clamp(t / 0.88), 1.35); const c2 = o.tmp, y = c2 && U.ctx(c2), paint = (im, f, col, how, al) => { y.setTransform(1, 0, 0, 1, 0, 0); y.globalAlpha = 1; y.globalCompositeOperation = 'copy'; y.fillStyle = 'rgba(0,0,0,0)'; y.fillRect(0, 0, W, H); y.globalCompositeOperation = 'source-over'; NET(y, im, W, H, cx, d); y.globalCompositeOperation = 'destination-in'; y.drawImage(STAIN(o, [0, 0, 0], f), 0, 0, W, H); if (col) { y.globalCompositeOperation = 'source-in'; y.fillStyle = col; y.fillRect(0, 0, W, H); } x.globalCompositeOperation = how; x.globalAlpha = al; x.drawImage(c2, 0, 0); };
  x.globalCompositeOperation = 'multiply'; x.drawImage(STAIN(o, [185, 141, 78], (q) => 0.31 * U.clamp((q - 0.05) / 0.16)), 0, 0, W, H);
  if (OAK.craq) { paint(OAK.craq, (q) => q / 0.03, '', 'multiply', 0.66); if (t < 1) paint(OAK.thread, (q) => (q < 0 ? 0 : Math.min(1, q / 0.02) * (1 - (q - 0.02) / 0.17)), o.night ? 'rgb(214,226,246)' : 'rgb(255,205,112)', 'source-over', 1); }
  x.globalCompositeOperation = 'multiply'; const jl = ss(0.10, 0.70, t) * Math.max(cy, H - cy); x.globalAlpha = 0.8; for (const q of o.joints) { x.fillStyle = 'rgba(30,17,6,.75)'; x.fillRect(q, cy - jl, 1.6 * d, jl * 2); x.fillStyle = 'rgba(30,17,6,.22)'; x.fillRect(q - 5 * d, cy - jl, 11 * d, jl * 2); }
  x.globalCompositeOperation = 'source-over';
  /* the moulding runs from the clasp up and down the seam, along head and foot, and down the hinges: the dark ground first, and
     on it the leaf, laid in strokes that never end together */
  const h2 = fw / 2, path = (side, up) => { const x0 = side < 0 ? cx - h2 : cx + h2, x1 = side < 0 ? h2 : W - h2, y1 = up ? h2 : H - h2; return [[x0, cy], [x0, y1], [x1, y1], [x1, cy]]; };
  const late = (l) => U.clamp(run * 1.12 - 0.12 * l), lay = (w, off, style, alpha, rn) => { x.lineWidth = w; x.strokeStyle = style; x.globalAlpha = alpha; for (const s of [-1, 1]) for (const up of [0, 1]) { const p = path(s, up), sx = s < 0 ? -1 : 1, q = [[p[0][0] + sx * off, p[0][1]], [p[1][0] + sx * off, p[1][1] + (up ? off : -off)], [p[2][0] - sx * off, p[2][1] + (up ? off : -off)], [p[3][0] - sx * off, p[3][1]]], L = Math.abs(q[1][1] - q[0][1]) + Math.abs(q[2][0] - q[1][0]) + Math.abs(q[3][1] - q[2][1]); x.setLineDash([L * (rn === undefined ? late(1) : rn) + 0.01, L * 2]); x.beginPath(); q.forEach((v, i) => (i ? x.lineTo(v[0], v[1]) : x.moveTo(v[0], v[1]))); x.stroke(); } x.setLineDash([]); };
  lay(fw * 0.5, fw * 0.95, 'rgba(8,4,1,1)', 0.22, run); lay(fw * 0.24, fw * 0.62, 'rgba(8,4,1,1)', 0.45, run); lay(fw, 0, o.night ? '#33261c' : '#56260f', 1, run);
  for (let j = 0; j < 11; j++) lay(fw / 11 + 0.9 * d, -h2 + (j + 0.5) * fw / 11, o.gold, 1, late(0.25 + 0.75 * o.run[j * 3]));
  lay(fw * 0.46, h2 * 0.30, '#3a2108', 0.30); lay(fw * 0.10, -h2 * 0.92, '#1c1006', 0.9); lay(fw * 0.16, -h2 * 0.42, o.hi, 0.55); lay(fw * 0.13, h2 * 0.12, '#2a1807', 0.62); lay(fw * 0.10, h2 * 0.44, o.hi, 0.42); lay(fw * 0.10, h2 * 0.92, '#1c1006', 0.8);
  /* forged hinges */
  const hk = ss(0.50, 0.95, t); if (hk > 0) for (const s of [-1, 1]) for (const f of [0.17, 0.83]) { const l = o.hinge * hk, b = fw * 0.62; x.save(); x.translate(s < 0 ? 0 : W, H * f); x.scale(-s, 1); x.globalAlpha = 1; HINGE(x, l, b, d, o.night);
    for (const n of [0.16, 0.44, 0.70]) { x.beginPath(); x.arc(l * n, 0, b * 0.24, 0, 7); x.fillStyle = '#060403'; x.fill(); x.beginPath(); x.arc(l * n - 0.6 * d, -0.8 * d, b * 0.15, 0, 7); x.fillStyle = o.night ? '#8d7a55' : '#c79a4c'; x.fill(); } x.restore(); }
  /* the seam, with the light that is kept behind it */
  const L = fall * Math.max(cy, H - cy); x.globalAlpha = 1; x.fillStyle = '#080402'; x.fillRect(cx - 1.7 * d, cy - L, 3.4 * d, L * 2);
};
const ARRIVE = (x, a) => {
  const W = x.canvas.width, H = x.canvas.height, d = a.dpr, k = a.k, ss = U.smooth, night = a.S.night > 0.5 || a.S.dark; x.setTransform(1, 0, 0, 1, 0, 0);
  if (k >= 1) { x.clearRect(0, 0, W, H); OAK.of = null; OAK.comp = OAK.o = null; return; }
  if (OAK.of !== a.old) {
    const fw = Math.max(13, Math.min(30, Math.min(a.w, a.h) * 0.030)) * d, cx = (a.box.x + a.box.s / 2) * d, cy = (a.box.y + a.box.s * 0.5) * d, g = GILDED(256, 256, night, 5, 2.6), c = U.canvas(W, H), y = U.ctx(c);
    const o = OAK.o = { W, H, cx, cy, d, fw, night, joints: PLANKS(W, cx), hinge: Math.min(cx * 0.52, 300 * d), gold: x.createPattern(g, 'repeat'), hi: night ? '#e9d3a0' : '#ffe9b0', edge: OAKEN(night), run: (() => { const r = A.rng(23); return Array.from({ length: 40 }, () => r()); })(), reach: SPREAD(W, H, cx, cy, d), tmp: U.canvas(W, H), f: 0 };
    y.drawImage(a.old, 0, 0); WINGS(y, a, 1, o); OAK.of = a.old; OAK.comp = c;
  }
  const o = OAK.o, { cx, cy } = o, warm = night ? [206, 220, 240] : [255, 206, 128], glow = (A0) => 'rgba(' + warm.join() + ',' + A0.toFixed(3) + ')';
  const t = Math.min(1, k / SHUT);
  const slit = (w, alpha, L) => { if (alpha <= 0.004 || L < 2) return; const g = x.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, glow(alpha)); g.addColorStop(0.30, glow(alpha * 0.62)); g.addColorStop(0.62, glow(alpha * 0.20)); g.addColorStop(1, glow(0)); x.save(); x.translate(cx, cy); x.scale(w * 1.3, L * 1.25); x.globalAlpha = 1; x.fillStyle = g; x.fillRect(-1, -1, 2, 2); x.restore(); };
  if (t < 1) {
    x.globalCompositeOperation = 'copy'; x.drawImage(a.old, 0, 0); x.globalCompositeOperation = 'source-over'; WINGS(x, a, t, o);
    const L = ss(0, 0.45, t) * Math.max(cy, H - cy), b = ss(0.05, 0.6, t); slit(26 * d, 0.34 * b, L); slit(3.2 * d, 0.9 * b, L); return;
  }
  /* open */
  const D = 1.15 * W + 0.22 * H, mid = W / 2, N = 34, th = o.fw * 1.25, eL = TURNED(k, SHUT), eR = TURNED(k, SHUT + 0.045), op = ss(SHUT, 0.79, k);
  x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, W, H); x.globalAlpha = 1;
  x.fillStyle = 'rgba(7,4,2,' + (0.94 * (1 - op) ** 1.4).toFixed(3) + ')'; x.fillRect(0, 0, W, H);
  for (const s of [-1, 1]) {
    const an = s < 0 ? eL : eR, ca = Math.cos(an), sa = Math.sin(an), w = s < 0 ? cx : W - cx, hx = s < 0 ? 0 : W, X = (r, z) => { const px = hx - s * (r * ca + z * sa), dz = r * sa - z * ca; return [mid + (px - mid) * D / (D - dz), D / (D - dz)]; };
    const F = X(w, 0), B = X(w, th), out = (v) => (s < 0 ? v < -2 : v > W + 2);
    /* its shadow on what stands behind */
    if (!out(B[0])) { const l = 230 * d, g = x.createLinearGradient(B[0], 0, B[0] - s * l, 0); g.addColorStop(0, 'rgba(5,3,1,' + (0.62 * (1 - 0.6 * op)).toFixed(3) + ')'); g.addColorStop(1, 'rgba(5,3,1,0)'); x.fillStyle = g; x.fillRect(s < 0 ? B[0] : B[0] - l, 0, l, H); }
    for (let i = 0; i < N; i++) { const r0 = w * i / N, r1 = w * (i + 1) / N, p0 = X(r0, 0), p1 = X(r1, 0), sc = (p0[1] + p1[1]) / 2, l = Math.min(p0[0], p1[0]), q = Math.abs(p1[0] - p0[0]); if (l > W || l + q < 0) continue; x.drawImage(OAK.comp, s < 0 ? r0 : W - r1, 0, r1 - r0, H, l - 0.5, cy - cy * sc, q + 1, H * sc); }
    if (!out(F[0])) { const g = x.createLinearGradient(hx, 0, F[0], 0), dk = Math.min(0.80, 0.10 + 0.86 * sa); g.addColorStop(0, 'rgba(6,4,2,' + (dk * 0.75).toFixed(3) + ')'); g.addColorStop(0.82, 'rgba(6,4,2,' + dk.toFixed(3) + ')'); g.addColorStop(1, 'rgba(6,4,2,' + (dk * 0.62).toFixed(3) + ')'); x.fillStyle = g; x.fillRect(Math.min(hx, F[0]), 0, Math.abs(F[0] - hx), H); }
    /* how thick it is, and that somebody gilded even that */
    if (!out(B[0])) { const l = Math.min(F[0], B[0]), q = Math.abs(B[0] - F[0]); x.drawImage(o.edge, l, cy - cy * F[1], q + 0.6, H * F[1]); const g = x.createLinearGradient(F[0], 0, B[0], 0); g.addColorStop(0, 'rgba(6,4,2,.62)'); g.addColorStop(0.22, 'rgba(6,4,2,.34)'); g.addColorStop(0.60, 'rgba(6,4,2,.20)'); g.addColorStop(0.90, glow(0.26)); g.addColorStop(1, glow(0.08)); x.fillStyle = g; x.fillRect(l, 0, q + 0.6, H); x.fillStyle = 'rgba(5,3,1,.85)'; x.fillRect(F[0] - 0.8 * d, 0, 1.6 * d, H); }
  }
  const gap = 1 - ss(SHUT, 0.53, k); slit(70 * d, 0.30 * gap, H); slit(8 * d, 0.55 * gap, H);
};
