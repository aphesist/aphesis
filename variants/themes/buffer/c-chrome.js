/* the φ. It is the only thing here that is not made of pixels: liquid metal, and what it shows is the page round it.
   Its body comes from its own outline: a membrane is stretched over the shape and blown up a little (the solution of
   the simplest equation there is), which gives a tube with a round back, thick where the stroke is thick, and flowing
   together where strokes meet. The light on it is the finished page, one bit and all, bent by that body.
   It has a canvas and a context of its own, because it lies above the words, and because it glides on while the page under it is
   held: the page is handed to it whenever that is another. How its body is inclined is not asked again for every drawing: it is
   kept, to the pixel for the two places where it rests, and as a row of shapes for the way between them */
const BODY = HEAD + `
uniform sampler2D H,CUT;uniform float NN,RIM;layout(location=0) out vec4 O;layout(location=1) out vec4 E;
vec4 cub(float v){vec4 n=vec4(1.,2.,3.,4.)-v,s=n*n*n;float x=s.x,y=s.y-4.*s.x,z=s.z-4.*s.y+6.*s.x;return vec4(x,y,z,6.-x-y-z)/6.;}
float hgt(vec2 uv){vec2 sz=vec2(textureSize(H,0)),st=uv*sz-.5,f=fract(st);st-=f;vec4 xc=cub(f.x),yc=cub(f.y),c=st.xxyy+vec2(-.5,1.5).xyxy,s=vec4(xc.xz+xc.yw,yc.xz+yc.yw),o=(c+vec4(xc.yw,yc.yw)/s)/sz.xxyy;
  float a=textureLod(H,o.xz,0.).r,b=textureLod(H,o.yz,0.).r,d=textureLod(H,o.xw,0.).r,e=textureLod(H,o.yw,0.).r,sx=s.x/(s.x+s.y),sy=s.z/(s.z+s.w);return mix(mix(e,d,sx),mix(b,a,sx),sy);}
/* O how the body slopes there (6e4: nothing is there)   E how much of the pixel is the φ's, and how much of that is its edge: the shape less itself drawn in from every side */
void main(){
  vec2 q=gl_FragCoord.xy/NN;float px=1./float(textureSize(H,0).x),c=texelFetch(CUT,ivec2(gl_FragCoord.xy),0).r,k=c;
  for(int i=0;i<8;i++){float a=float(i)*.78539816;k*=textureLod(CUT,(gl_FragCoord.xy-RIM*vec2(cos(a),sin(a)))/NN,0.).r;}E=vec4(c,c*(1.-k),0.,1.);
  if(textureLod(H,q,0.).r+textureLod(H,q+px*2.,0.).r+textureLod(H,q-px*2.,0.).r+textureLod(H,q+vec2(2.,-2.)*px,0.).r+textureLod(H,q+vec2(-2.,2.)*px,0.).r<=0.){O=vec4(6e4,0.,0.,1.);return;}
  float e=px*1.05,u=hgt(q);vec2 g=vec2(hgt(q+vec2(e,0.))-hgt(q-vec2(e,0.)),hgt(q+vec2(0.,e))-hgt(q-vec2(0.,e)))/2.1,s=-g/(sqrt(max(2.*u,0.))+1e-4);
  O=vec4(s*min(1.,3e4/max(length(s),1.)),0.,1.);}`;
/* its outline on the way, as two strips of triangles */
const STRIP = HEAD + 'layout(location=0) in vec2 at;uniform vec4 AT;void main(){gl_Position=vec4((AT.xy+(at+vec2(45.,90.))/1090.*AT.z)/AT.w*2.-1.,0.,1.);}', WHITE = HEAD + 'out vec4 O;void main(){O=vec4(1.);}';
const METAL = COLOURS + LIB + `
/* F the page   RS the stage, FC how much of F it fills   BX where the φ is on it   AT where the φ is in this canvas, how large, and the canvas' height
   PALE how much light its edge has of its own   PXS how large its pixels are (while the page is still being remembered)   RP the rings, NR of them */
uniform sampler2D F,EDGE;uniform vec2 RS,FC;uniform vec3 BX;uniform vec4 AT;uniform float T,N,SM,PALE,PXS;uniform vec4 RP[5];uniform int NR;layout(location=0) out vec4 O;
#ifdef REST
uniform sampler2D NS;
vec2 edge(vec2 f){return texelFetch(EDGE,ivec2(f),0).rg;}
#else
/* two shapes of the row and how far it is from the one to the other   RIM how broad the edge is */
uniform highp sampler2DArray NS;uniform vec3 K;uniform float RIM;
vec2 edge(vec2 f){float c=texelFetch(EDGE,ivec2(f),0).r,k=c;if(c>0.)for(int i=0;i<8;i++){float a=float(i)*.78539816;k*=textureLod(EDGE,(f-RIM*vec2(cos(a),sin(a)))/vec2(textureSize(EDGE,0)),0.).r;}return vec2(c,c*(1.-k));}
#endif
float f2(vec2 p){return vn(p)*.62+vn(p*2.03+9.)*.38;}
/* how the noise differs across p, from h on this side to h on that, along and down. The four places nearly always lie in one cell of it, whose corners are then asked for once */
float at4(vec4 c,vec2 f){f=f*f*(3.-2.*f);return mix(mix(c.x,c.y,f.x),mix(c.z,c.w,f.x),f.y)/4294967296.;}
vec2 slope(vec2 p,float h){vec2 k=floor(p-h);if(k!=floor(p+h))return vec2(vn(p+vec2(h,0.))-vn(p-vec2(h,0.)),vn(p+vec2(0.,h))-vn(p-vec2(0.,h)));
  ivec2 i=ivec2(k)+32768;uint x=uint(i.x),a=pcg(uint(i.y)),b=pcg(uint(i.y+1));vec4 c=vec4(pcg(x+a),pcg(x+1u+a),pcg(x+b),pcg(x+1u+b));vec2 f=fract(p),g=fract(p+h),l=fract(p-h);return vec2(at4(c,vec2(g.x,f.y))-at4(c,vec2(l.x,f.y)),at4(c,vec2(f.x,g.y))-at4(c,vec2(f.x,l.y)));}
vec3 page(vec2 p,float lod){vec2 u=p/RS;u=1.-abs(mod(u,2.)-1.);return textureLod(F,u*FC,lod).rgb;}
/* cut out along its own outline; and a line tells it from the page, darker away from the light, or by night in the corner a pale one */
vec4 cutOut(vec3 m,vec2 f,vec2 e){vec2 q=f/AT.z;float t=clamp(dot(q-vec2(.15,.1),vec2(.7,.85))/1.2125,0.,1.),r=e.y*(t<.45?mix(.42,.72,t/.45):mix(.72,.95,(t-.45)/.55))*(1.-N),p=e.y*PALE;
  vec4 o=vec4(floor(clamp(m,0.,1.)*255.+.5)/255.*e.x,e.x);o=vec4(14.,8.,96.,255.)/255.*r+o*(1.-r);
  return p>0.?vec4(mix(vec3(.901961,.894118,1.),mix(vec3(.643137,.611765,1.),vec3(.415686,.360784,.941176),max(0.,t*2.-1.)),min(1.,t*2.)),1.)*p+o*(1.-p):o;}
void main(){
  vec2 f=vec2(gl_FragCoord.x,AT.w-gl_FragCoord.y),e=edge(f),c=f-AT.xy;
#ifdef REST
  if(PXS>1.)c=vec2((floor(gl_FragCoord.x/PXS)+.5)*PXS,AT.w-(floor(gl_FragCoord.y/PXS)+.5)*PXS);
  vec2 s=texelFetch(NS,ivec2(c),0).rg;if(PXS>1.&&s.x>5e4){c=f;s=texelFetch(NS,ivec2(c),0).rg;}
  if(s.x>5e4){O=e.x>0.?cutOut(vec3(0.),f,e):vec4(0.);return;}
  vec2 q=c/AT.z;vec3 n=normalize(vec3(s,1.));
#else
  if(e.x<=0.){O=vec4(0.);return;}
  vec2 q=c/AT.z,s=mix(textureLod(NS,vec3(q,K.x),0.).rg,textureLod(NS,vec3(q,K.y),0.).rg,K.z);vec3 n=normalize(vec3(s,sqrt(max(0.,1.-dot(s,s)))+1e-4));
#endif
  float nz0=n.z;
  /* it is liquid: slow swellings, and the rings that a passing hand leaves in it */
  vec2 w=vec2(q.x,q.y*.86)*6.6+vec2(T*.05,-T*.085);const float h=.03;
  vec2 a=(slope(w,h)*.62+slope(w*2.03+9.,h*2.03)*.38)/(2.*h)*.27*SM;
  for(int i=0;i<NR;i++){vec4 r=RP[i];vec2 d=q-r.xy;float l=length(d)+1e-4,fr=r.z*.55,k=exp(-pow((l-fr)/.075,2.))*r.w*exp(-l*2.4);a+=d/l*cos((l-fr)*74.)*k*1.5;}
  n=normalize(vec3(n.xy-a*(.16+n.z),n.z));
  vec3 r=vec3(2.*n.z*n.xy,2.*n.z*n.z-1.);
  vec2 at=BX.xy+q*BX.z,p=at+r.xy/(abs(r.z)+.16)*(BX.z*.55+60.);
  float j=max(length(dFdx(p)),length(dFdy(p)))/RS.x*FC.x*float(textureSize(F,0).x);
  vec3 l=page(p,clamp(log2(max(j,1.))+.9,.6,6.5)),dc=vec3(0.),nc=vec3(0.);
  float s1=r.x*.60+r.y*.80,hz=exp(-pow(r.z/.17,2.)),w1=dot(r,vec3(-.4512,-.7019,.5515)),w2=dot(r,vec3(.5534,.3522,.7547)),w3=dot(r,vec3(-.2236,.8944,.3913));
  if(N<1.){
    /* the room by day: a pale ceiling, one black line where it meets the floor, a floor that grows lighter towards us */
    float day=s1<0.?.10+.90*ss(.02,.2,-s1)-.30*ss(.55,1.,-s1):.03+.60*ss(.10,.42,s1)+.36*ss(.5,.9,s1);day*=1.-.6*hz;
    dc=clamp((l-.5)*1.28+.55,0.,1.06)*day+UM*vec3(.9,1.3,1.)*(.62*(1.-day)*(.12+.88*ss(-.15,.75,r.x*.8-r.y*.25+.25*f2(w*.6+4.)-.12)));
    dc+=.9*ss(.95,.982,w1)+.7*ss(.972,.99,w2)+.6*ss(.97,.988,w3);
    dc=mix(vec3(.045,.035,.17),dc,ss(.03,.36,nz0));
  }
  if(N>0.){
    /* by night there is nothing to show but the few bits still held, the row of light when it comes, and what is left of it */
    float ng=s1<0.?.02+.30*pow(ss(.05,.9,-s1),1.6):.015+.10*ss(.3,1.,s1);
    nc=l*vec3(1.5,1.5,1.35)*(.35+.9*ss(-.2,.7,abs(s1)))+vec3(.60,.62,.86)*ng*(1.-.8*hz);
    nc+=vec3(.86,.86,1.)*(.95*ss(.962,.986,w1)+.35*ss(.975,.992,w3))+INV*(1.05*ss(.955,.985,w2)+.30*ss(.72,.97,w2)*ss(.1,.6,s1));
    nc+=vec3(.42,.42,.62)*pow(1.-nz0,3.)*.75*ss(-.3,.5,-s1);
    /* small, in the corner of a dark page, there is nothing near it to be seen in: it keeps a little light of its own */
    nc+=vec3(.36,.33,.70)*(1.-SM)*ss(.10,.85,nz0);
  }
  O=cutOut(mix(dc,nc,N),f-AT.xy,e);
}`;

/* the two shapes in which it rests, once they have been blown up: they are the same whenever this world comes again */
const SWELLED = new Map();
function chrome(E) {
  const { V, U, S } = E, cv = U.canvas(8, 8), G = V.gl(cv, { alpha: true, premultipliedAlpha: true });
  /* (a browser that has one context for us and not two shows the shell's own φ, in ink) */
  if (!G) { document.documentElement.classList.remove('v-flat'); return null; }
  const gl = G.gl, body = G.prog(FULL, BODY), strip = G.prog(STRIP, WHITE), rest = G.prog(FULL, HEAD + '#define REST\n' + METAL), way = G.prog(FULL, HEAD + METAL), fine = !!gl.getExtension('EXT_color_buffer_float'), floats = fine || !!gl.getExtension('EXT_color_buffer_half_float');
  const n = 320, ROW = 24, size2 = n * n, ns = new Float32Array(2 * size2), tall = G.tex(n, n, { internal: gl.R16F, format: gl.RED, type: gl.FLOAT }), rings = []; cv.className = 'phi'; V.front.appendChild(cv); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  /* the shapes: a row of them for the way, and one more for a φ that is just being written */
  const shapes = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D_ARRAY, shapes); gl.texStorage3D(gl.TEXTURE_2D_ARRAY, 1, gl.RG16F, n, n, ROW + 1); [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(([a, v]) => gl.texParameteri(gl.TEXTURE_2D_ARRAY, a, v));
  let page = null, pageF = null, pad = -1, had = 0, busy = null, last = [0, 0, 0], where = '', night = -1, at = [0, 0, 8, 8], css = '', lies = null, drawn = -1e9, moved = true; const lasting = [null, null];
  /* which places of a net of n by n lie in the shape d */
  const inside = (d) => U.ctx(V.phi.mask(n, d), { willReadFrequently: true }).getImageData(0, 0, n, n).data;
  const pull = (u, list, w) => { const L = list.length; for (let q = 0; q < L; q++) { const i = list[q]; u[i] += w * ((u[i - 1] + u[i + 1] + u[i - n] + u[i + n] + 1) / 4 - u[i]); } }, lift = (u, list) => { for (const i of list) if (u[i] < 0) u[i] = 0; };
  /* the membrane u over that shape: only what is inside is worked on, and it starts from where it was. After a hundred and sixty rounds it does not change any more */
  function* swell(u, d, times) { const px = inside(d), l = []; for (let i = n + 1; i < size2 - n - 1; i++) { if (px[i * 4 + 3] > 110) l.push(i); else u[i] = 0; } yield; const list = Int32Array.from(l); for (let k = times; k--;) { pull(u, list, 1.9); if (k % 6 === 0) yield; } lift(u, list); }
  /* of a φ that is being written only what lies near the pen is worked on: the rest has come to rest already. calm: how often nothing new was found */
  const pen = { u: null, of: '', t: -1e9, calm: 0, was: new Uint8Array(size2), l: [] };
  function write(d, now) {
    if (now - pen.t < 31 || (pen.of === d && pen.calm > 7)) return; pen.t = now; const first = !pen.u, u = pen.u = pen.u || new Float32Array(size2), b = [n, n, 0, 0];
    if (d !== pen.of) { const px = inside(d); for (let y = 1, i = n; y < n - 1; y++) for (let x = 0; x < n; x++, i++) { const k = px[i * 4 + 3] > 110 && x > 0 && x < n - 1 ? 1 : 0; if (k === pen.was[i]) continue; pen.was[i] = k; if (!k) u[i] = 0; if (x < b[0]) b[0] = x; if (x > b[2]) b[2] = x; if (y < b[1]) b[1] = y; if (y > b[3]) b[3] = y; } pen.of = d; pen.calm = 0; pen.l.push(b); if (pen.l.length > 6) pen.l.shift(); } else pen.calm++;
    const at = (i, f) => pen.l.reduce((v, b) => f(v, b[i]), i < 2 ? n : 0), x0 = Math.max(1, at(0, Math.min) - 40), y0 = Math.max(1, at(1, Math.min) - 40), x1 = Math.min(n - 2, at(2, Math.max) + 40), y1 = Math.min(n - 2, at(3, Math.max) + 40), l = []; for (let y = y0; y <= y1; y++) for (let x = x0, i = y * n + x; x <= x1; x++, i++) if (pen.was[i]) l.push(i);
    for (let k = first ? 70 : 26; k--;) pull(u, l, 1.8); lift(u, l); incline(u, ROW);
  }
  /* how it is inclined at each of its places, the same curve through them as in BODY, as shape number k */
  const wide = [0, 1, 2, 3].map((i) => { const f = 0.05, g = 1 - f; return [g * g * g, 4 - 6 * f * f + 3 * f * f * f, 4 - 6 * g * g + 3 * g * g * g, f * f * f][i] / 6 / 2.1; }), t1 = new Float32Array(size2), t2 = new Float32Array(size2);
  function incline(u, k) {
    const [, w1, w2, w3] = wide; for (let i = n; i < size2 - n; i++) { t1[i] = (u[i - n] + 4 * u[i] + u[i + n]) / 6; t2[i] = (u[i - 1] + 4 * u[i] + u[i + 1]) / 6; }
    for (let i = 3 * n; i < size2 - 3 * n; i++) {
      const h = (t1[i - 1] + 4 * t1[i] + t1[i + 1]) / 6, x = w1 * (t1[i + 1] - t1[i - 1]) + w2 * (t1[i + 2] - t1[i - 2]) + w3 * (t1[i + 3] - t1[i - 3]), y = w1 * (t2[i + n] - t2[i - n]) + w2 * (t2[i + 2 * n] - t2[i - 2 * n]) + w3 * (t2[i + 3 * n] - t2[i - 3 * n]);
      if (x || y || h) { const z = Math.sqrt(2 * h) + 1e-4, l = Math.sqrt(x * x + y * y + z * z); ns[2 * i] = -x / l; ns[2 * i + 1] = -y / l; } else ns[2 * i] = ns[2 * i + 1] = 0;
    }
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D_ARRAY, shapes); gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, k, n, n, 1, gl.RG, gl.FLOAT, ns);
  }
  /* how broad its edge is at a size, in pixels of the screen */
  const edge = (z) => Math.max(1, 0.0021 * z, 0.9 * (S.dpr || 1));
  /* the φ at rest, as large as it stands there: its slopes and its edge for every pixel. (then: what is still to be waited for once the page has done its own part) */
  function* lay(i, d, z, then) {
    const was = lasting[i]; if (was && was.d === d && was.z === z) return; let u = SWELLED.get(d); if (!u) { u = new Float32Array(size2); yield* swell(u, d, 160); if (d === V.phi.open || d === V.phi.shut) SWELLED.set(d, u); }
    const c = U.canvas(z, z), x = U.ctx(c, { willReadFrequently: true }), k = z / 1090; x.setTransform(k, 0, 0, k, 45 * k, 90 * k); x.fillStyle = '#fff'; x.fill(new Path2D(d)); yield; if (then) yield* then;
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tall); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, n, n, gl.RED, gl.FLOAT, u); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); const cut = G.tex(0, 0, { internal: gl.R8, format: gl.RED, src: c }); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); yield;
    const o = { d, z, ns: G.tex(z, z, { nearest: true, internal: fine ? gl.RG32F : gl.RG16F, format: gl.RG, type: gl.FLOAT }), edge: G.tex(z, z, { nearest: true, internal: gl.RG8, format: gl.RG }) }, f = G.fbo([o.ns, o.edge]), q = body.use().u;
    G.bind(q.H, 0, tall); G.bind(q.CUT, 1, cut); gl.uniform1f(q.NN, z); gl.uniform1f(q.RIM, edge(z)); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.viewport(0, 0, z, z); G.full(); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.deleteFramebuffer(f); gl.deleteTexture(cut);
    if (was) { gl.deleteTexture(was.ns); gl.deleteTexture(was.edge); } lasting[i] = o; moved = true;
  }
  /* on the way: how far along the row of shapes it is. The ring closes first, then it slides down; both are eased, and the shapes lie evenly along both */
  const far = (k) => 0.5 * U.MJ(U.clamp(k / 0.618)) + 0.5 * U.MJ(U.clamp((k - 0.382) / 0.618));
  function* family() { const row = new Float32Array(size2); for (let k = 0; k < ROW; k++) { let a = 0, b = 1; for (let i = 0; i < 24; i++) { const m = (a + b) / 2; if (far(m) < k / (ROW - 1)) a = m; else b = m; } const d = V.shell.phi(k === 0 ? 0 : k === ROW - 1 ? 1 : b); yield; yield* swell(row, d, k ? 70 : 160); yield; incline(row, k); had = k + 1; yield; } }
  /* its outline is two strokes, each written down along one side and back along the other: two strips, which the card fills, and what is left of their steps is smoothed there */
  const pts = new Float32Array(8192), pb = gl.createBuffer(), va = gl.createVertexArray(); gl.bindVertexArray(va); gl.bindBuffer(gl.ARRAY_BUFFER, pb); gl.bufferData(gl.ARRAY_BUFFER, pts.byteLength, gl.DYNAMIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.bindVertexArray(null);
  let many = null, manyF = null, out = null, outF = null, room = 0;
  function outline(d, z) {
    if (room !== z) {
      [[many, 'Renderbuffer'], [manyF, 'Framebuffer'], [outF, 'Framebuffer'], [out, 'Texture']].forEach(([o, k]) => o && gl['delete' + k](o)); room = z;
      many = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, many); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, Math.min(8, gl.getParameter(gl.MAX_SAMPLES)), gl.R8, z, z); manyF = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, manyF); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, many); gl.activeTexture(gl.TEXTURE1); out = G.tex(z, z, { internal: gl.R8, format: gl.RED }); outF = G.fbo(out);
    }
    const runs = []; let k = 0; for (const s of d.split('M')) { if (!s) continue; const p = s.replace('Z', '').split(/[ L]/), m = p.length >> 2, a = k; for (let i = 0; i < m && k < 4094; i++) { const j = 2 * m - 1 - i; pts[2 * k] = p[2 * i]; pts[2 * k + 1] = p[2 * i + 1]; pts[2 * k + 2] = p[2 * j]; pts[2 * k + 3] = p[2 * j + 1]; k += 2; } runs.push([a, k - a]); }
    gl.bindBuffer(gl.ARRAY_BUFFER, pb); gl.bufferSubData(gl.ARRAY_BUFFER, 0, pts, 0, k * 2); gl.bindFramebuffer(gl.FRAMEBUFFER, manyF); gl.viewport(0, 0, z, z); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); const q = strip.use().u; gl.uniform4f(q.AT, at[0], at[1], at[2], z);
    gl.bindVertexArray(va); runs.forEach(([a, c]) => gl.drawArrays(gl.TRIANGLE_STRIP, a, c)); gl.bindVertexArray(null); gl.bindFramebuffer(gl.READ_FRAMEBUFFER, manyF); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, outF); gl.blitFramebuffer(0, 0, z, z, 0, 0, z, z, gl.COLOR_BUFFER_BIT, gl.NEAREST); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }
  const whole = (b) => [Math.round(b.x * S.dpr), Math.round(b.y * S.dpr), Math.max(8, Math.min(1400, Math.round(b.s * S.dpr)))], near = (a, b) => Math.abs(a.s - b.s) + Math.abs(a.x - b.x) + Math.abs(a.y - b.y) < 0.03;
  /* the shell writes its outline into the page: it is read when it has changed */
  let ink = V.phi.path(), inkT = -1e9, fresh = false; const seen = new MutationObserver(() => { fresh = true; }); seen.observe(document.getElementById('aph-ink'), { attributes: true, attributeFilter: ['d'] });
  return {
    canvas: cv, get rippling() { return rings.length > 0; },
    /* what it needs to stand at once where it stands now; and later the other of its two places, and the way between them */
    *ready() { const i = S.u > 0.5 ? 1 : 0, d = i ? V.phi.shut : V.phi.open, progs = made(gl, [body, rest]); if (floats && V.phi.path() === d) yield* lay(i, d, whole(i ? S.corner : S.center)[2], progs); yield* progs; },
    *later() {
      /* every program is used once before it is needed, on a surface that nobody sees */
      yield G.compiled; const dot = G.tex(4, 4), scrap = G.fbo(G.tex(4, 4)); for (const q of [rest, way, strip]) {
        q.use(); ['NS', 'EDGE', 'F'].forEach((n, i) => { if (!q.u[n]) return; gl.uniform1i(q.u[n], i); gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, dot); }); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D_ARRAY, shapes); G.warm(q, scrap); yield 0;
      } outline(V.phi.open, whole(S.center)[2] + 2); yield 0;
      if (floats) { yield* lay(0, V.phi.open, whole(S.center)[2]); yield* lay(1, V.phi.shut, whole(S.corner)[2]); } yield* family();
    },
    touch(p, now) { const b = S.seal, X = (p.x - b.x) / b.s, Y = (p.y - b.y) / b.s; if (X < 0.16 || X > 0.84 || Y < 0.1 || Y > 0.98 || now - last[2] < 170 || Math.hypot(X - last[0], Y - last[1]) < 0.012) return; last = [X, Y, now]; rings.push([X, Y, now]); if (rings.length > 5) rings.shift(); },
    /* the page as it is now, for it to be seen in. Beyond its edge lies more of the same */
    mirror(c) {
      gl.activeTexture(gl.TEXTURE2); if (!page || page.w !== E.pw || page.h !== E.ph) { if (page) { gl.deleteTexture(page.tex); gl.deleteFramebuffer(pageF); } page = { tex: G.tex(E.pw, E.ph, { mip: true }), w: E.pw, h: E.ph }; pageF = G.fbo(page.tex); pad = -1; }
      const k = S.night > 0.5 ? 1 : 0; if (k !== pad) { pad = k; gl.bindFramebuffer(gl.FRAMEBUFFER, pageF); gl.clearColor(...(k ? RGB.pit : RGB.paper), 1); gl.clear(gl.COLOR_BUFFER_BIT); gl.bindFramebuffer(gl.FRAMEBUFFER, null); }
      gl.bindTexture(gl.TEXTURE_2D, page.tex); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.generateMipmap(gl.TEXTURE_2D); moved = true;
    },
    /* now, t its own time, big how large its pixels are. It is drawn when the page has changed or it has moved; at rest its metal goes so slowly that it is held as the page is */
    draw(now, t, big) {
      if (!page) return; if (fresh) { fresh = false; ink = V.phi.path(); inkT = now; } while (rings.length && now - rings[0][2] > 1900) rings.shift();
      const s = S.seal, C = S.center, K = S.corner, d = S.dpr || 1, i = near(s, C) ? 0 : 1, here = [s.x, s.y, s.s].join(), a = whole(C), b = whole(K), z = (i ? b : a)[2];
      if (!moved && here === where && !rings.length && S.night === night && now - drawn < 80) return; where = here; night = S.night; moved = false; drawn = now;
      /* it rests once it stands in its place and nothing more is written of it. (What it needs for that is there already, but for a page that has been given another size) */
      const known = ink === (i ? V.phi.shut : V.phi.open), still = (!i || near(s, K)) && (S.u < 1e-4 || S.u > 0.9999) && (known || now - inkT > 120) && (pen.of !== ink || pen.calm > 7); let L = still && lasting[i]; if (L && (L.d !== ink || L.z !== z)) L = null;
      if (still && !L && floats && !busy) { busy = V.work(lay(i, ink, z), { now: true }); busy.done.then(() => { busy = null; }); }
      const e = U.clamp((s.s - C.s) / (K.s - C.s || 1)), M = L ? z : a[2] + 2;
      /* on its way it comes to lie on whole pixels as it nears its place */
      let x = 0, y = 0; if (L) { [x, y] = i ? b : a; at = [0, 0, L.z, M]; } else { const f = (q, j) => q * d + U.lerp(a[j] - [C.x, C.y, C.s][j] * d, b[j] - [K.x, K.y, K.s][j] * d, e), X = f(s.x, 0), Y = f(s.y, 1); x = Math.floor(X); y = Math.floor(Y); at = [X - x, Y - y, f(s.s, 2), M]; }
      if (cv.width !== M) { cv.width = cv.height = M; cv.style.width = cv.style.height = M / d + 'px'; } const c = 'translate(' + x / d + 'px,' + y / d + 'px)'; if (c !== css) cv.style.transform = css = c; lies = [x / d, y / d, M / d];
      let k = [ROW, ROW, 0]; if (!L) {
        const going = S.u > 0 && S.u < 1, o = going ? V.shell.phi(S.u) : ink, g = far(S.u) * (ROW - 1), g0 = Math.min(ROW - 2, Math.floor(g)); outline(o, M);
        if (had === ROW && (going || (still && known))) k = [g0, g0 + 1, g - g0]; else write(o, now);
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, M, M); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.viewport(0, M - Math.min(M, Math.ceil(at[1] + at[2]) + 1), Math.min(M, Math.ceil(at[0] + at[2]) + 1), Math.min(M, Math.ceil(at[1] + at[2]) + 1));
      const q = (L ? rest : way).use().u; if (L) { G.bind(q.NS, 0, L.ns); G.bind(q.EDGE, 1, L.edge); } else { gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D_ARRAY, shapes); gl.uniform1i(q.NS, 0); G.bind(q.EDGE, 1, out); gl.uniform3f(q.K, k[0], k[1], k[2]); gl.uniform1f(q.RIM, edge(at[2])); }
      G.bind(q.F, 2, page.tex); gl.uniform2f(q.RS, S.w, S.h); gl.uniform2f(q.FC, E.fw / E.pw, E.fh / E.ph); gl.uniform3f(q.BX, s.x, s.y, s.s); gl.uniform4f(q.AT, at[0], at[1], at[2], M); gl.uniform1f(q.T, t); gl.uniform1f(q.N, S.night); gl.uniform1f(q.SM, U.lerp(0.45, 1, U.clamp((s.s - 60) / 300))); gl.uniform1f(q.PALE, 0.62 * S.night * U.clamp((200 - s.s) / 90)); gl.uniform1f(q.PXS, big);
      if (rings.length) { const R = new Float32Array(20); rings.forEach((r, j) => { const g = (now - r[2]) / 1000; R.set([r[0], r[1], g, Math.max(0, 1 - g / 1.9)], j * 4); }); gl.uniform4fv(q.RP, R); } gl.uniform1i(q.NR, rings.length); G.full();
    },
    /* for the picture of this world when it leaves: drawn once more, and copied to where it stands */
    copy(x, k, now, t) { moved = true; this.draw(now, t, 1); if (lies) x.drawImage(cv, lies[0] * k, lies[1] * k, lies[2] * k, lies[2] * k); },
    end() { seen.disconnect(); if (busy) busy.stop(); G.end(); cv.width = cv.height = 1; },
  };
}
