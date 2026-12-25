/* sheet: the film in use. `Sheet(box)` keeps the exposure going and shows it; what is in front of the sheet, and how it is
   lit, is said by the sets (sets.js): one for the home and one for each screen. Nothing travels from one set to the next:
   the shutter closes for two held frames, and the last picture is still on the eye.

   There are two times in it. What shivers in its place (the flicker of a lamp, the grain, a pose that is held, the single hits of
   light a picture is made of) changes twelve times a second: that is a tick. What travels (the letter and its outlines, the lamp in
   the hand, lids, blades, a skin, a page that is pulled on) and what fades is exposed and shown on every frame of the screen; `f`
   says how many held frames of time have gone by, a part of one or several. When neither is due, nothing is drawn at all. */
const FPS = 12;
/* daylight taken apart, 0 red to 1 violet, with the dark lines that are really in it */
FILM.band = `
vec3 band(float u){if(u<0.||u>1.)return vec3(0.);vec3 c=vec3(1.3,.10,.02)*exp(-sq((u-.10)/.15))+vec3(1.,.72,.05)*exp(-sq((u-.29)/.09))+vec3(.05,.85,.18)*exp(-sq((u-.47)/.13))+vec3(.02,.16,1.4)*exp(-sq((u-.78)/.20));
float d=.8*smoothstep(.0035,.001,abs(u-.115))+.6*smoothstep(.003,.001,abs(u-.17))+.85*smoothstep(.004,.001,abs(u-.285))+.6*smoothstep(.003,.001,abs(u-.44))+.85*smoothstep(.005,.001,abs(u-.555))+.5*smoothstep(.003,.001,abs(u-.60))+.8*smoothstep(.006,.001,abs(u-.76))+.7*smoothstep(.004,.001,abs(u-.90))+.7*smoothstep(.004,.001,abs(u-.925));
return c*(1.-min(d,1.))*smoothstep(0.,.05,u)*smoothstep(1.,.93,u);}
`;
/* the last pass: the sheet itself, with what is seen on it, grain, dust and scratches. A set may put its own matter in: `bend`
   moves the sheet under the eye, `set` works in film light (0 nothing, 1 burnt out) before the grain. It is a program of its own
   for the open eye and for the closed one (SHUT), for each kind of a set that has several (KIND), and while a world comes. */
FILM.show = (code, shut, kind, was) => `
#define SHUT ${shut ? 1 : 0}
#define KIND ${kind || 0}
in vec2 uv; out vec4 o;
uniform sampler2D KEPT,SOFT,COAT,DARK,TRAIL,BURNT,GRAIN,NEG,M0,M1,M2,M3,M4,X0,X1,X2;
uniform vec2 R,ZK; uniform ivec2 SEED; uniform vec3 BOX,NOW,SEE; uniform vec4 AT0,AT1,AT2,Q0,Q1,Q2,Q3,LP[5]; uniform float T,LID,GLARE,UN,DPX,LEV,DUST,DK;
/* what a set keeps in layers of its own, those it has made: at this very point, where a layer is as fine as the canvas; and one that is not, at q. Outside it there
   is nothing. LP: how large it would be if it covered the stage, and where its corner is */
vec4 lay(sampler2D m,vec4 l){ivec2 q=HERE-ivec2(l.zw),s=textureSize(m,0);return q.x<0||q.y<0||q.x>=s.x||q.y>=s.y?vec4(0.):texelFetch(m,q,0);}
vec4 laySoft(sampler2D m,vec4 l,vec2 q){return textureLod(m,(q*l.xy-l.zw)/vec2(textureSize(m,0)),0.);}
#define LAY0 lay(M0,LP[0])
#define LAY1 lay(M1,LP[1])
#define IN(b) (gl_FragCoord.x>b.x&&gl_FragCoord.y>b.y&&gl_FragCoord.x<b.z&&gl_FragCoord.y<b.w)
vec2 un(vec2 p){return vec2(p.x/R.x,1.-p.y/R.y);}
/* what is seen: the light the sheet has kept, what has spread of it, and the stroke of the lamp in the hand (how faint that has become says how
   old it is); and in a what the eye misses there. SEE: whether what is kept is seen at all, whether the sheet is as fine as the canvas, and
   how far that stroke stays behind what is there, instead of lying on it */
vec4 seen(vec4 e,vec4 s){vec3 c=(e.rgb+s.rgb)*SEE.x;float a=min(e.a,1.5);if(a>5e-4)c+=flight(6.6*pow(1.-min(a/.72,1.),.9))*pow(a,.75)*.95*(1.-SEE.z*smoothstep(.05,.45,hi(e.rgb)+5.*hi(s.rgb)));return vec4(c,max(s.a-hi(c)*1.05,0.));}
vec4 seenAt(vec2 z){return seen(textureLod(KEPT,z,0.),textureLod(SOFT,z,0.));}
vec3 lightAt(vec2 p){return seenAt(un(p)).rgb;}
/* how much it has to stay dark here: r for the words of a screen, g for the site's own signs, b for both, going over wide */
vec3 dim;
float quiet(){return dim.r;}
/* where words lie over what is there, a light behind them is no brighter than m, and what was silver has gone as far as a light on the eye goes, to its
   deep blue-violet: it can be seen, and is dark */
vec3 calm(vec3 c,float m){float l=dot(c,vec3(.25,.65,.10));vec3 d=c/(1.+l/m)*.92;return SHUT==0?mix(d,vec3(.15,.09,1.02)*.5*sat(l*1.2),.6):d;}
${FILM.band}float lids(vec2 p){vec2 q=p/R;float x=q.x*2.-1.,s=.03+.05*(1.-LID),a=mix(-.35,.60-.07*x*x,LID),b=mix(1.3,.58-.02*x*x,LID);return max(smoothstep(a+s,a-s,q.y),smoothstep(b-s,b+s,q.y));}
struct Film{vec2 p;vec3 seen;vec3 base;vec3 light;vec3 ghost;float wear;float grain;float lid;};
${/vec2 bend\(/.test(code || '') ? '' : 'vec2 bend(vec2 p){return p;}'}
${/void set\(/.test(code || '') ? '' : 'void set(inout Film f){}'}
${code || ''}
${was ? Coming.was : ''}
void main(){
vec2 p=vec2(uv.x,1.-uv.y)*R,z=un(bend(p));vec4 ct=texelFetch(COAT,HERE,0),n=SEE.y>0.?seen(texelFetch(KEPT,HERE,0),textureLod(SOFT,uv,0.)):seenAt(z);float m=ct.r,m2=ct.g;Film f;f.p=p;dim=IN(AT2)?textureLod(DARK,uv,0.).rgb:vec3(0.);
/* the coating is uneven */
f.lid=LID>0.?lids(p):0.;f.base=mix(vec3(.004,.004,.006),vec3(.022,.022,.027),smoothstep(.25,.75,m))*(.7+.6*m2);
/* what is there, and what was there a moment ago */
f.light=f.seen=n.rgb;f.wear=1.;f.grain=1.;f.ghost=n.a>0.?flight(2.7+3.2*(1.-sat(n.a*1.5)))*n.a:vec3(0.);
/* and what a flash has left: the weaker the light was, the sooner its colour is over. Beyond the sheet, where it is turned, there is none of it: its outermost row would stand there as bars */
if(ZK.y>0.){float zi=textureLod(BURNT,z,0.).r*smoothstep(.06,.02,abs(z.y-.5)-.5);f.light+=flight(ZK.x+(1.-zi)*1.9)*zi*zi*(.35+.65*zi)*ZK.y*1.15;}
/* the past places of the letter; those of a title come after the matter of a screen. In the corner, where the letter is small, they lie so close on one another that on
   the negative they would be as dark as itself: there they are no more than its brown shadow, and all that is left behind it where it has a bed as the signs have */
bool title=IN(AT1);vec3 own=vec3(0.);if(!title&&IN(AT0)){vec3 tr=texelFetch(TRAIL,HERE,0).rgb;float cn=SHUT==0?0.:smoothstep(166.,90.,BOX.z);own=tr*mix(1.,min(1.,.34/max(hi(tr),.01)),cn);f.light+=own;own*=cn;}
set(f);
/* so it is behind the site's own signs, and the name of a door that is reached for: from bright to dark in even steps for the eye, so that no edge is seen */
float sg=smoothstep(.04,.76,dim.g);if(sg>0.){vec3 k=SHUT==0?calm(f.light,.13):min(f.light,.8)*.05;f.light=k*pow(max(f.light,1e-4)/max(k,1e-4),vec3(1.-sg))+own*sg;f.ghost*=1.-.9*sg;}
/* (between the letters of a title many of its traces lie on one another: together they stay so far behind the ink that the word is read) */
if(title){vec3 tr=texelFetch(TRAIL,HERE,0).rgb;f.light+=tr*min(1.,SHUT==0?.40/max(dot(tr,vec3(.25,.70,.05)),.01):.27/max(hi(tr),.01));}
${was ? 'was(f);' : ''}
vec4 g=texelFetch(GRAIN,(HERE+SEED)&511,0);float gr=(g.r-.5)*4.4;
/* wear: dust on the coating, and lines where it is gone */
float dirt=ct.b*1.3*DUST*f.wear,cuts=ct.a*1.22*DUST*f.wear;vec3 c;
#if SHUT==0
 vec3 d=1.-exp(-max(f.light,0.)*1.25);float lum=hi(d);
 /* faint light is single grains of it */
 float dv=smoothstep(-.16,.16,lum*1.5-g.g*.92-.04);d*=mix(1.,.35+1.15*dv,(1.-smoothstep(.12,.62,lum))*.85*f.grain);
 c=f.base+d+f.ghost*(.42+GLARE*.4)*(.55+.9*g.b);
 c*=1.+gr*(.10+.24*(1.-lum))*f.grain;c+=gr*(.0035+.008*m)*f.grain;
 float du=dirt+cuts;c=mix(c+du*mix(vec3(.235,.24,.255),vec3(.12,.15,.36),smoothstep(.45,.75,m2))*(.6+LEV*.4),c*(1.-.8*du),smoothstep(.28,.75,lum));
 if(f.lid>0.)c=mix(c,textureLod(NEG,uv,0.).rgb*.42*(.8+.4*m2),f.lid);
#else
 /* the negative: where there was light it is dense, where there was none the mask is clear */
 vec3 q=mix(vec3(hi(f.light)),f.light,.42);float dn=1.-exp(-(q.r+q.g+q.b)*.5*(1.+GLARE*.9));dn=sat(dn+gr*.10*f.grain*(.25+dn)*(1.4-dn));vec3 t=exp(-q*(1.1+GLARE*.8));
 /* the mask is not as thick everywhere: where something is written on it, it is thinner than anywhere else */
 vec3 a=textureLod(NEG,uv,0.).rgb;a*=(1.+dim.b*max(1.22-a.r/.715,0.))*(1.-hi(f.base)*1.6);c=mix(a*mix(vec3(1.),t,.55),vec3(.0065,.0105,.017),dn*dn*(3.-2.*dn)*.97+.03*dn);
 c+=a*hi(f.ghost)*(.10+.22*GLARE)*(1.-dn);
 c*=1.+gr*.075*f.grain;c*=1.-.62*dirt;c+=cuts*vec3(.20,.17,.10)*(.5+dn);
#endif
o=vec4(pow(max(c,0.),vec3(1./1.35)),1.);}`;
/* what a set has worked out once, in a texture of its own: `made` says what is where. O: where the texture begins, Q: how large the whole
   stage is, in its points */
FILM.made = (code) => `
in vec2 uv; out vec4 o; uniform sampler2D PHI,X0,X1; uniform vec2 R,O,Q; uniform vec3 NOW; uniform vec4 Q0,Q1,Q2,Q3; uniform float UN,T;
${code}
void main(){vec2 g=gl_FragCoord.xy+O;o=made(vec2(g.x,Q.y-g.y)*R/Q);}`;

function* Sheet(box) {
  const cv = document.createElement('canvas'); box.appendChild(cv);
  const G = V.gl(cv); if (!G) { cv.remove(); return null; }
  const gl = G.gl, { clamp, lerp } = U, shop = Shop(), still = CALM;
  const F32 = !!gl.getExtension('EXT_color_buffer_float'), F16 = F32 || !!gl.getExtension('EXT_color_buffer_half_float');
  const half = (i, f) => (F16 ? { internal: i, format: f, type: gl.HALF_FLOAT } : {}), FORM = { deep: half(gl.RGBA16F, gl.RGBA), one: half(gl.R16F, gl.RED), lean: F32 ? half(gl.R11F_G11F_B10F, gl.RGB) : half(gl.RGBA16F, gl.RGBA), flat: {}, grey: { internal: gl.R8, format: gl.RED }, pair: { internal: gl.RG8, format: gl.RG } };
  const samples = Math.min(4, F16 ? (gl.getInternalformatParameter(gl.RENDERBUFFER, gl.RGBA16F, gl.SAMPLES) || [0])[0] : 4);
  /* the programs: asked for by name, and made on the side */
  const KIT = { mesh: [FILM.meshV, FILM.meshF], glow: [FILM.meshV, FILM.glowF], mask: [FILM.meshV, FILM.maskF], thick: [FILM.meshV, FILM.thickF], rod: [FILM.rodV, FILM.rodF], light1: [V.VS, FILM.shed(1) + FILM.lightF], light2: [V.VS, FILM.shed(2) + FILM.lightF], keep0: [V.VS, FILM.shed(0) + FILM.keepF], keep1: [V.VS, FILM.shed(1) + FILM.keepF], keep2: [V.VS, FILM.shed(2) + FILM.keepF],
    spr: [FILM.sprV, FILM.sprF], phi: [FILM.sprV, FILM.phiF], pic: [FILM.sprV, FILM.picF], skin: [FILM.skinV, FILM.skinF], relief: [V.VS, FILM.reliefF], streak: [FILM.streakV, FILM.streakF], habit: [V.VS, FILM.habitF], add: [V.VS, FILM.addF], burn: [V.VS, FILM.burnF], last: [V.VS, FILM.lastF], down: [V.VS, FILM.downF], up: [V.VS, FILM.upF], halo: [V.VS, FILM.haloF], used: [V.VS, FILM.usedF], coat: [V.VS, FILM.coatF(1)], scar: [V.VS, FILM.coatF(0)], drift: [V.VS, Coming.driftF], box: [FILM.boxV, FILM.boxF], neg: [V.VS, FILM.negF], trail: [FILM.trailV, FILM.trailF], name: [FILM.nameV, FILM.nameF] };
  Object.values(SETS).forEach((q) => { if (q.kit) Object.assign(KIT, q.kit()); });
  const P = {}, prog = (k, vs, fs) => P[k] || (P[k] = G.prog(vs, FILM.common + fs)), use = (k) => prog(k, ...KIT[k]).use().u, there = (q) => q.ok || (q.ok = G.compiled());
  /* flat: this one looks at the sheet straight, and may read it point by point where both are equally fine */
  const showOf = (set, shut, kind, was) => { const p = prog(['show', set.id, shut ? 'x' : '', kind || 0, was ? 'w' : ''].join('-'), V.VS, FILM.show(set.glsl, shut, kind, was)); if (p.flat === undefined) p.flat = set.bends ? !set.bends.includes(kind || 0) : !/vec2 bend\(/.test(set.glsl || ''); return p; }, madeOf = (set, m) => prog('made-' + set.id + '-' + m.id, V.VS, FILM.made(m.glsl));
  /* What a set is drawn with is asked for all at once: a slow compiler works on several of them side by side. Until everything is there one sees the
     plain film and nothing that the set would put on it: a screen that is opened early does not make the page stand still */
  const PLAIN = { id: 'plain' }, tools = {}, toolsOf = (set, shut) => tools[set.id + shut] || (tools[set.id + shut] = [showOf(set, shut, 0), ...(set.uses || []).concat(Object.keys(set.kit ? set.kit() : {})).map((k) => prog(k, ...KIT[k])), ...(set.made || []).filter((m) => m.glsl).map((m) => madeOf(set, m))]), whole = (set) => HOLD || toolsOf(set, st.closed).every(there);
  let D = 1, d1 = 1, cw = 0, ch = 0, w1 = 0, h1 = 0, W = 0, H = 0, t = {}, M = null, X = null, sized = true, name = null, first = true, ended = false, wake = 40, took = [], slots = {}, marks = '', dim = [0, 0, 0, 0], coated = '', lined = null, titled = null, lit = '', glowed = '';
  const mesh = {}, rods = {}, sheets = {}, title = Title(G, shop), nothing = gl.createVertexArray(), black = G.tex(1, 1, { data: new Uint8Array(4) }); Coming.sheet = { G, gl };
  const st = { frame: 0, time: 0, glare: 0, trail: [-105, 0], lamp: [0, 0, 92, 0], lampOn: 0, px: 0, py: 0, seed: [0, 0], shift: [0, 0], lev: 0, door: '', fk: 0, since: 0, closed: S.night > 0.5, lid: 0, born: null, lit: V.hold || still ? 1 : 0, zAt: -1e9, zLast: 3, burst: 0, blink: 1e9, track: '',
    dark: -1, run: 0, laid: 0, wait: 0, shake: null, light: 0, see: 0, idle: 0, glow: 0, painted: -1e9, habit: 0, fresh: 1, clear: 0, said: '', shown: null, leaves: (len) => leaves(len) };
  /* something travels: for so many seconds there is an exposure on every frame; or, where only what is shown of it changes, a new picture */
  const moves = (s) => { st.light = Math.max(st.light, S.t + s); }, shows = (s) => { st.see = Math.max(st.see, S.t + s); };

  /* ---------- matter ---------- */
  /* a picture of ours, of which only its brightness is used; black until it is there */
  const tex = (src, o) => { const x = G.tex(1, 1, { data: new Uint8Array(4), repeat: !(o && o.clamp) }); x.done = U.bitmap(src).then((im) => { if (ended || gl.isContextLost()) return; gl.bindTexture(gl.TEXTURE_2D, x); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, im); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); x.ready = true; wake = 40; }).catch(() => {}); return x; };
  const pic = (k, src, o) => sheets[k] || (sheets[k] = tex(src, o)), HORSE = () => pic('horse', asset('horse.webp'), { clamp: true });
  const array = (l) => { const vao = gl.createVertexArray(); gl.bindVertexArray(vao); l(); gl.bindVertexArray(null); return vao; }, buffer = (at, d, how) => { const b = gl.createBuffer(); gl.bindBuffer(at, b); gl.bufferData(at, d, how || gl.STATIC_DRAW); return b; };
  const load = (k, url) => fetch(url).then((r) => r.arrayBuffer()).then((b) => shop.do('plaster', b)).then((m) => {
    if (ended || gl.isContextLost()) return; const sz = m.size / 16383, lo = m.lo, hi = lo.map((v, i) => v + m.far[i] * sz), cut = lo.map((v, i) => (CUT[k][i] ? Math.max(v, CUT[k][3]) : v)), pad = 0.5, all = [lo, hi].map((c, j) => c.map((v, i) => INSIDE[k].reduce((a, [p, q]) => (j ? Math.max(a, p[i] + pad, q[i] + pad) : Math.min(a, p[i] - pad, q[i] - pad)), v)));
    const vao = array(() => { buffer(gl.ARRAY_BUFFER, m.data); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.UNSIGNED_SHORT, false, 12, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 4, gl.UNSIGNED_BYTE, true, 12, 8); buffer(gl.ELEMENT_ARRAY_BUFFER, m.idx); });
    mesh[k] = { vao, n: m.idx.length, lo, sz, at: [cut, hi], all }; wake = 60; st.fresh = 1; moves(0.5);
  }).catch((e) => { if (!ended) console.error('plaster ' + k + ': ' + e.message); });
  const wear = tex(asset('wear.webp')), N0 = 288, late = [wear.done, load('head', asset('head.bin')), load('hand', asset('hand.bin'))]; yield;
  const alpha = (d) => { const px = U.ctx(V.phi.mask(N0, d, N0 / 6)).getImageData(0, 0, N0, N0).data, a = new Uint8Array(N0 * N0); for (let i = 0; i < a.length; i++) a[i] = px[i * 4 + 3]; return a; };
  const open = alpha(V.phi.open || V.phi.path()); yield; const closed = alpha(V.phi.shut || V.phi.path()); yield;
  const field = yield shop.do('letter', open, closed, N0), phi = G.tex(N0, N0, { data: field, internal: gl.RG16F, format: gl.RG, type: gl.FLOAT }), ember = Ember(shop, field, N0);
  /* the grain is made as large as it is seen here, and again when the page is drawn finer or coarser than before */
  const grain = G.tex(512, 512, { repeat: true }); let grained = 0, graining = null;
  const grind = () => { const k = Math.max(1, D / 1.15); if (k === grained) return; grained = k; graining = shop.do('grain', 512, [512 / k, 512 / k / 2.3].map(Math.round)).then((a) => { if (ended || k !== grained || gl.isContextLost()) return; gl.bindTexture(gl.TEXTURE_2D, grain); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 512, 512, gl.RGBA, gl.UNSIGNED_BYTE, a); }); };
  Object.entries(INSIDE).forEach(([k, l]) => { const a = new Float32Array(l.length * 10); l.forEach(([p, q, r0, r1, kind, g], i) => a.set([...p, r0, ...q, r1, kind, g], i * 10)); rods[k] = { n: l.length, vao: array(() => { buffer(gl.ARRAY_BUFFER, a); [[0, 4, 0], [1, 4, 16], [2, 2, 32]].forEach(([i, n, o]) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 40, o); gl.vertexAttribDivisor(i, 1); }); }) }; });

  /* ---------- the sheets ---------- */
  const drop = (x) => { if (!x) return; if (x.t) gl.deleteTexture(x.t); (x.rb || []).forEach((q) => gl.deleteRenderbuffer(q)); if (x.fb) gl.deleteFramebuffer(x.fb); };
  const mk = (w, h, k) => { const x = G.tex(w, h, FORM[k || 'deep']); return { w, h, t: x, fb: G.fbo(x) }; };
  const rb = (w, h, f, at, n) => { const r = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, r); if (n > 1) gl.renderbufferStorageMultisample(gl.RENDERBUFFER, n, f, w, h); else gl.renderbufferStorage(gl.RENDERBUFFER, f, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, at, gl.RENDERBUFFER, r); return r; };
  /* sizes are taken over when the next frame is drawn: a window that is being dragged changes them more often than that */
  function fit(S) {
    if (!sized) return w1 > 0; sized = false; W = S.w; H = S.h; const phone = S.phone, D2 = Math.min(phone ? 2 : 1.5, S.dpr) * (+V.q.get('scale') || 1), c = [Math.max(2, Math.round(W * D2)), Math.max(2, Math.round(H * D2))]; d1 = Math.min(D2, phone ? 1.4 : 1); const a = Math.max(2, Math.round(W * d1)), b = Math.max(2, Math.round(H * d1));
    if (c[0] !== cw || c[1] !== ch || D !== D2) { D = D2; [cw, ch] = c; cv.width = cw; cv.height = ch; Object.values(slots).forEach(drop); slots = {}; drop(gone.x); drop(gone.spare); gone.x = gone.spare = null; drop(t.C); drop(t.TR); t.C = mk(cw, ch, 'flat'); t.TR = mk(cw, ch, 'lean'); gl.bindFramebuffer(gl.FRAMEBUFFER, t.TR.fb); t.TR.rb = [rb(cw, ch, gl.DEPTH_COMPONENT16, gl.DEPTH_ATTACHMENT, 1)]; [t.K, t.NEG].forEach(drop); t.K = mk(Math.ceil(W / 4), Math.ceil(H / 4), 'flat'); t.NEG = mk(Math.ceil(W / 4), Math.ceil(H / 4)); coated = marks = ''; lined = titled = null; grind(); shows(0.1); }
    follow();
    if (a === w1 && b === h1) return true; w1 = a; h1 = b; ['P', 'W', 'L', 'E0', 'E1', 'Z', 'A0', 'A1', 'S'].forEach((k) => { drop(t[k]); t[k] = 'A0A1S'.includes(k) ? mk(w1 >> 1, h1 >> 1) : mk(w1, h1, k === 'W' || k === 'Z' ? 'one' : 'deep'); }); gl.bindFramebuffer(gl.FRAMEBUFFER, t.W.fb); t.W.rb = [rb(w1, h1, gl.DEPTH_COMPONENT16, gl.DEPTH_ATTACHMENT, 1)];
    for (let i = 0, w = w1, h = h1; i < 6; i++) { w = Math.max(2, w >> 1); h = Math.max(2, h >> 1); drop(t['D' + i]); t['D' + i] = mk(w, h); if (i > 0 && i < 5) { drop(t['U' + i]); t['U' + i] = mk(w, h); } }
    /* the plasters are taken with soft edges into a small sheet, in pieces where they are larger than it is, and laid from there on the others */
    drop(M); drop(X); M = { w: Math.min(w1, 1280), h: Math.min(h1, 1280), fb: gl.createFramebuffer() }; gl.bindFramebuffer(gl.FRAMEBUFFER, M.fb); M.rb = [rb(M.w, M.h, F16 ? gl.RGBA16F : gl.RGBA8, gl.COLOR_ATTACHMENT0, samples), rb(M.w, M.h, gl.DEPTH_COMPONENT16, gl.DEPTH_ATTACHMENT, samples)]; X = mk(M.w, M.h); gl.bindFramebuffer(gl.FRAMEBUFFER, X.fb); X.rb = [rb(M.w, M.h, gl.DEPTH_COMPONENT16, gl.DEPTH_ATTACHMENT, 1)];
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); took = []; lit = glowed = ''; wake = 40; st.fresh = 1; st.glow = 0; moves(0.5); return true;
  }
  const to = (x) => { gl.bindFramebuffer(gl.FRAMEBUFFER, x ? x.fb : null); gl.viewport(0, 0, x ? x.w : cw, x ? x.h : ch); };
  const clear = () => { gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); };
  const adding = (f) => { gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); f(); gl.disable(gl.BLEND); };
  /* laid over what is there: light that is added, and as much taken from what lies behind it as its a says */
  const over = (f) => { gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.ONE, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE); f(); gl.disable(gl.BLEND); };
  /* only in this part of the sheet: [x0, y0, x1, y1], in its own pixels, y going up */
  const within = (r, f) => { gl.enable(gl.SCISSOR_TEST); gl.scissor(r[0], r[1], Math.max(0, r[2] - r[0]), Math.max(0, r[3] - r[1])); f(); gl.disable(gl.SCISSOR_TEST); };
  const strip = (k, n) => { gl.bindVertexArray(nothing); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, k, n); gl.bindVertexArray(null); }, quad = (n) => strip(4, n || 1);
  /* the part of a sheet of w by h that a rectangle of the stage covers */
  const part = (x0, y0, x1, y1, w, h) => [clamp(Math.floor(x0 * w / W), 0, w), clamp(Math.floor(h - y1 * h / H), 0, h), clamp(Math.ceil(x1 * w / W), 0, w), clamp(Math.ceil(h - y0 * h / H), 0, h)];
  const join = (a, b) => (a ? (b ? [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[2], b[2]), Math.max(a[3], b[3])] : a) : b), meet = (a, b) => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3], empty = (r) => !r || r[2] <= r[0] || r[3] <= r[1];

  /* the turn of a plaster: round its height, then nodding, then leaning */
  function turn(y, x, z) { const r = Math.PI / 180, a = Math.cos(y * r), b = Math.sin(y * r), c = Math.cos(x * r), d = Math.sin(x * r), e = Math.cos(z * r), f = Math.sin(z * r);
    const m = [a, 0, b, d * b, c, -d * a, -c * b, d, c * a], o = [e * m[0] - f * m[3], e * m[1] - f * m[4], e * m[2] - f * m[5], f * m[0] + e * m[3], f * m[1] + e * m[4], f * m[2] + e * m[5], m[6], m[7], m[8]];
    return new Float32Array([o[0], o[3], o[6], o[1], o[4], o[7], o[2], o[5], o[8]]); }
  const unit = (v) => { const l = Math.hypot(...v) || 1; return v.map((q) => q / l); };
  /* the part of the sheet a plaster can cover in this pose: from the corners of what it fits in */
  function reach(b, o, how) {
    const m = mesh[b.of], [lo, hi] = how === 'thick' ? m.all : m.at, c = MID[b.of]; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let i = 0; i < 8; i++) { const x = (i & 1 ? hi : lo)[0] - c[0], y = (i & 2 ? hi : lo)[1] - c[1], z = (i & 4 ? hi : lo)[2] - c[2], q = b.s / (1 - (o[2] * x + o[5] * y + o[8] * z) / 60), X = b.x + (o[0] * x + o[3] * y + o[6] * z) * q, Y = b.y - (o[1] * x + o[4] * y + o[7] * z) * q; x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y); }
    return part(x0 - 3, y0 - 3, x1 + 3, y1 + 3, w1, h1);
  }
  /* one plaster in one pose: b = { of, yaw, pitch, roll, x, y, s, gain } in stage pixels; lamps from the set. `how` is what is
     asked of it: how it is lit (mesh), what the lamp in the hand adds (glow), where it is (mask), or how thick it is (thick) */
  function plaster(b, o, lamp, how, w, h) {
    const m = mesh[b.of], j = st.frame, g = b.gain === undefined ? 1 : b.gain, u = use(how);
    gl.uniformMatrix3fv(u.M, false, o); gl.uniform3fv(u.LO, m.lo); gl.uniform3fv(u.C, MID[b.of]); gl.uniform1f(u.PS, 1 / 60); gl.uniform1f(u.S, b.s); gl.uniform1f(u.SZ, m.sz); gl.uniform4fv(u.CUT, CUT[b.of]); gl.uniform1f(u.CW, SPAN[b.of]);
    gl.uniform2f(u.AT, b.x, b.y); gl.uniform2f(u.R, w || W, h || H); gl.uniform2f(u.J, ((j * 0.618) % 1 - 0.5) / d1, ((j * 0.414) % 1 - 0.5) / d1);
    if (how === 'mask') gl.uniform3fv(u.COL, b.mask); else if (how === 'glow') gl.uniform4fv(u.LAMP, st.lamp); else if (how === 'thick') gl.uniform2f(u.GAIN, ...(b.of === 'head' ? [0.055 * g, 0.50 * g] : [0.42 * g, 0.05 * g]));
    else {
      gl.uniform2f(u.GAIN, g, 0); gl.uniform3fv(u.RD, unit(lamp.rim)); gl.uniform3fv(u.RC, lamp.rimC); gl.uniform3fv(u.QD, unit(lamp.rim2 || [1, 0, -1])); gl.uniform3fv(u.QC, lamp.rim2C || [0, 0, 0]); gl.uniform3fv(u.FD, unit(lamp.fill)); gl.uniform3fv(u.FC, lamp.fillC);
      gl.uniform3f(u.LP, lamp.at[0], -lamp.at[1], lamp.at[2]); gl.uniform1f(u.LI, lamp.reach); gl.uniform1f(u.LR, 1.6);
    }
    gl.bindVertexArray(m.vao); gl.drawElements(gl.TRIANGLES, m.n, gl.UNSIGNED_SHORT, 0);
    if (how === 'thick') {
      /* there is something in both of them */
      const r = rods[b.of], v = use('rod'); gl.uniformMatrix3fv(v.M, false, o); gl.uniform3fv(v.C, MID[b.of]); gl.uniform1f(v.S, b.s); gl.uniform1f(v.WG, b.iron === undefined ? 1 : b.iron); gl.uniform1f(v.PS, 1 / 60); gl.uniform2f(v.AT, b.x, b.y); gl.uniform2f(v.R, W, H); gl.bindVertexArray(r.vao); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, r.n);
    }
    gl.bindVertexArray(null);
  }
  /* `draw` into the small sheet, piece by piece, and each piece laid on `x` as `blend` says. `quick`: without soft edges */
  function cast(r, draw, x, blend, quick) {
    for (let y = r[1]; y < r[3]; y += M.h) for (let q = r[0]; q < r[2]; q += M.w) {
      const w = Math.min(M.w, r[2] - q), h = Math.min(M.h, r[3] - y); gl.bindFramebuffer(gl.FRAMEBUFFER, quick ? X.fb : M.fb); gl.viewport(-q, -y, w1, h1); within([0, 0, w, h], () => { gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); draw(); });
      if (!quick) { gl.bindFramebuffer(gl.READ_FRAMEBUFFER, M.fb); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, X.fb); gl.blitFramebuffer(0, 0, w, h, 0, 0, w, h, gl.COLOR_BUFFER_BIT, gl.NEAREST); }
      to(x); const u = use('add'); G.bind(u.I, 0, X.t); gl.uniform2i(u.OFF, q, y); gl.enable(gl.BLEND); blend(); within([q, y, q + w, y + h], () => G.full()); gl.disable(gl.BLEND);
    }
  }
  const deepest = (f) => { gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); f(); gl.disable(gl.DEPTH_TEST); };
  /* some plasters onto a sheet, `k` how much of them (the rest is what was there); `quick` without soft edges */
  function shoot(x, l, r, cue, how, k, quick) {
    const one = (q, lamp) => plaster(q.b, q.o, lamp, how), put = (r, draw) => cast(r, draw, x, () => { gl.blendColor(0, 0, 0, k); gl.blendFunc(gl.CONSTANT_ALPHA, gl.ONE); }, quick);
    to(x); within(r, () => { if (k === 1) clear(); else { const u = use('add'); G.bind(u.I, 0, X.t); gl.uniform2i(u.OFF, 0, 0); gl.enable(gl.BLEND); gl.blendColor(0, 0, 0, 1 - k); gl.blendFunc(gl.ZERO, gl.CONSTANT_ALPHA); G.full(); gl.disable(gl.BLEND); } });
    if (how === 'thick') put(r, () => adding(() => l.forEach((q) => one(q))));
    /* shadows: how much of each lamp is covered */
    else if (how === 'mask') put(r, () => { gl.enable(gl.BLEND); gl.blendEquation(gl.MAX); l.forEach((q) => one(q)); gl.blendEquation(gl.FUNC_ADD); gl.disable(gl.BLEND); });
    /* several exposures on one sheet: each is taken by itself, and the light of all of them is added */
    else if (cue.double) l.forEach((q) => put(q.r, () => deepest(() => one(q, Object.assign({}, cue.lamp, cue.light(q.b))))));
    else put(r, () => deepest(() => l.forEach((q) => one(q, cue.lamp))));
  }
  /* the plasters of a set, each with its turn and the part of the sheet it can cover. `shake`: how far one trembles from where it is; that is no pose of its own */
  const posed = (cue, how) => cue.things.filter((b) => mesh[b.of] && b.gain !== 0).map((b) => { const o = turn(b.yaw, b.pitch, b.roll); return { b, o, r: reach(b, o, how), key: poseOf(b) }; }).filter((q) => !empty(q.r));
  const poseOf = (b) => [b.of, b.yaw, b.pitch, b.roll, b.x, b.y, b.s, b.gain, b.iron, b.mask, b.col].map((v) => (typeof v === 'number' ? v.toFixed(3) : v)).join();
  /* those that touch one another go together: { r the part of the sheet they are on, l the plasters } */
  function groups(l) { const all = []; l.forEach((q) => { let g = { r: q.r, l: [q] }; for (let i = 0; i < all.length;) if (meet(all[i].r, g.r)) { g = { r: join(all[i].r, g.r), l: all[i].l.concat(g.l) }; all.splice(i, 1); i = 0; } else i++; all.push(g); }); return all; }
  /* The plasters of this set into P, those that touch one another together, and only when one of them has moved or its light has changed.
     The first time is quick, it may be the only one. One that stands is taken a few times more in the next ticks, each time a part of a pixel
     further and with soft edges, and all of these are put together: so it gets as smooth as on a sheet that lay open for longer. Says whether
     anything is new */
  function take(cue, tick) {
    const how = st.closed ? 'thick' : cue.masks ? 'mask' : 'mesh', a = cue.lamp, lamp = how === 'mesh' && a ? [a.rim, a.rimC, a.rim2, a.rim2C, a.fill, a.fillC, a.at, a.reach].flat().map((v) => (v === undefined ? '' : v.toFixed(4))).join() : '', all = groups(posed(cue, how)); let news = false; st.shake = null;
    all.forEach((g) => { if (g.l.length === 1) { if (g.l[0].b.shake) st.shake = { r: g.r, by: g.l[0].b.shake }; } else g.l.forEach((q) => { const s = q.b.shake; if (s) { q.b = Object.assign({}, q.b, { x: q.b.x + s[0], y: q.b.y + s[1] }); q.key = poseOf(q.b); } }); });
    all.forEach((g) => { g.key = [how, lamp, ...g.l.map((q) => q.key)].join('|'); const o = took.find((q) => q.key === g.key); g.n = o ? o.n : 0; });
    took.forEach((o) => { if (!all.some((g) => g.key === o.key)) { to(t.P); within(o.r, clear); news = true; } }); took = all;
    all.forEach((g) => { if (g.n && !(tick && g.n < 4)) return; shoot(t.P, g.l, g.r, cue, how, 1 / (g.n + 1), !g.n); if (!g.n) news = true; g.n++; }); return news;
  }
  /* the lamp in the hand, where it falls on them: twelve times a second is enough, what it leaves builds up slowly. `unlit`: it does not fall on them at all */
  function glow(cue) {
    if (st.closed || cue.masks || cue.double || cue.unlit || !st.lampOn || !took.length) { st.glow = 0; glowed = ''; return; }
    const z = st.lamp[2] * 4.3, r = part(st.lamp[0] - z, st.lamp[1] - z, st.lamp[0] + z, st.lamp[1] + z, w1, h1), l = took.filter((g) => meet(g.r, r)), key = [st.lamp[0], st.lamp[1], ...l.map((g) => g.key)].join('|'); if (!l.length) { st.glow = 0; glowed = ''; return; }
    if (key === glowed) return; glowed = key; st.glow = 1; to(t.W); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); within(r, () => deepest(() => l.forEach((g) => g.l.forEach((q) => plaster(q.b, q.o, null, 'glow')))));
  }
  /* one cell of a sheet of pictures: middle, size, turn, light. over: it stands before what is there already, and is not added to it */
  function sprite(x, cell, at, col, rot, flip, over, w, h) { const u = use('spr'); G.bind(u.I, 0, x); gl.uniform4fv(u.CELL, cell); gl.uniform4fv(u.AT, at); gl.uniform2f(u.R, w || W, h || H); gl.uniform3fv(u.COL, col); gl.uniform1f(u.ROT, rot || 0); gl.uniform1f(u.FLIP, flip ? 1 : 0); gl.uniform1f(u.OV, over || 0); gl.enable(gl.BLEND); if (over) gl.blendFuncSeparate(gl.ONE, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE); else gl.blendFunc(gl.ONE, gl.ONE); quad(); gl.disable(gl.BLEND); }
  const horse = (n, at, col, rot, flip, over, w, h) => { const k = ((n % 12) + 12) % 12; sprite(HORSE(), [(k % 4) / 4 + 0.001, Math.floor(k / 4) / 3 + 0.001, 0.248, 0.331], at, col, rot, flip, over, w, h); };

  /* what is on a sheet burns itself in: `k` how strongly, `last` how many seconds the eye keeps it; without a sheet, what is kept there */
  function burnIn(k, last, from) { const u = use('burn'); to(t.Z); G.bind(u.I, 0, (from || t.E0).t); gl.uniform1f(u.K, k); G.full(); st.zAt = S.t; st.zLast = last; }
  /* and a leaf of paper with it, which lay before the sheet and is not on it: b = [left, top, width, height] */
  function burnLeaf(b, k) { const u = use('box'); to(t.Z); gl.uniform4f(u.B, ...b); gl.uniform2f(u.R, W, H); gl.uniform1f(u.S, 9); gl.uniform2f(u.COL, k, 0); adding(() => quad()); }
  /* One place gives way to the next as a picture goes from the eye: what was dark in it is over first, what was bright stays longest, and in the negative it is
     the other way round. It is taken before anything is asked of the page: all that the old place was drawn with is still there. So do the things of a section come
     that lie on the sheet itself, and whatever else is there from one moment to the next (`len`: how many seconds it takes) */
  const gone = { at: -1e9, len: 1, x: null, spare: null }, going = () => (S.t - gone.at) / gone.len;
  function leaves(len) {
    if (first || HOLD || still || V.fresh || sized || !st.cue || !st.set || gl.isContextLost() || !there(prog('last', ...KIT.last))) return;
    const x = gone.spare || mk(cw, ch, 'flat'); show(S, st.set, st.cue, x); rest(x); gone.spare = gone.x; gone.x = x; gone.at = S.t; gone.len = len || 0.56;
  }
  function rest(x) { const k = going(); if (!(k >= 0 && k < 1) || !gone.x) return; const u = use('last'); to(x || null); G.bind(u.I, 0, gone.x.t); gl.uniform1f(u.K, k); gl.uniform1f(u.NG, st.closed ? 1 : 0); gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE); G.full(); gl.disable(gl.BLEND); shows(0.1); }
  /* the light that `shed` finds: with the uniforms of whichever pass asks for it */
  function shedding(u, cue, src, x) {
    G.bind(u.I, 0, x.t); if (!src) return; const s = st.shake; if (s && x === t.P) { gl.uniform4f(u.TB, s.r[0] - 2, s.r[1] - 2, s.r[2] + 2, s.r[3] + 2); gl.uniform2f(u.TS, s.by[0] * w1 / W, -s.by[1] * h1 / H); } else gl.uniform2f(u.TS, 0, 0);
    const c = cue.lamp && cue.lamp.atC && !st.closed ? cue.lamp.atC : [0, 0, 0]; gl.uniform4f(u.C, c[0], c[1], c[2], S.t < st.dark ? 0 : 1);
    if (src === 2) { gl.uniform3fv(u.C0, cue.ray0 || [0.40, 0.40, 0.44]); gl.uniform3fv(u.C1, cue.ray1 || [1.5, 1.5, 1.5]); gl.uniform2f(u.R, W, H); gl.uniform2f(u.Q, w1, h1); gl.uniform4f(u.PTR, st.lamp[0], st.lamp[1], st.lamp[2], cue.unlit ? 0 : st.lampOn); }
  }
  /* a texture of a set's own, X0 to X2 */
  const own = (u, i, x) => G.bind(u['X' + i], 15 - i, x);
  const lighten = (cue, src, x, y) => { const u = use('light' + src); to(y); shedding(u, cue, src, x); G.full(); };
  /* a reel of small frames, taken once of what there is: the head turning, the head close by, the hand reaching, the horse */
  let reelT = null; const RW = 8, RH = 5, CW = 176, CH = 132;
  function* winding() {
    if (reelT) return; const w = RW * CW, h = RH * CH, to2 = { w, h, fb: gl.createFramebuffer() }; gl.bindFramebuffer(gl.FRAMEBUFFER, to2.fb); to2.rb = [rb(w, h, F16 ? gl.RGBA16F : gl.RGBA8, gl.COLOR_ATTACHMENT0, samples), rb(w, h, gl.DEPTH_COMPONENT16, gl.DEPTH_ATTACHMENT, samples)];
    const x = mk(w, h), lamp = (a) => ({ rim: [-0.8 * a, 0.4, -0.2], rimC: [1.9, 1.9, 1.9], rim2: [0.9 * a, 0.1, 0.1], rim2C: [0.35, 0.35, 0.35], fill: [-0.3 * a, 0.5, 0.8], fillC: [0.22, 0.22, 0.22], at: [0, 0, 1], reach: 1 }), start = () => { to(to2); }; start(); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    for (let j = 0; j < 3; j++) for (let i = 0; i < 8; i++) {
      const cx = (i + 0.5) * CW, cy = (j + 0.5) * CH, b = j === 0 ? { of: 'head', yaw: 135 + i * 45, pitch: 4, roll: 0, x: cx, y: cy + 2, s: 11.2 } : j === 1 ? { of: 'head', yaw: 150 + i * 14, pitch: 8 - i * 2, roll: 6 - i, x: cx, y: cy - 6, s: 23 } : { of: 'hand', yaw: 92 - 2 * i, pitch: 128 - 9 * i, roll: 20 + 2 * i, x: cx - 24 + 3 * i, y: cy + 12, s: 12.6 };
      start(); within([i * CW, h - (j + 1) * CH, (i + 1) * CW, h - j * CH], () => deepest(() => plaster(b, turn(b.yaw, b.pitch, b.roll), lamp(1), 'mesh', w, h))); gl.bindFramebuffer(gl.FRAMEBUFFER, null); if (i % 2) yield 0;
    }
    start(); for (let i = 0; i < 12; i++) horse(i, [(i % 8 + 0.5) * CW, (3.5 + Math.floor(i / 8)) * CH + 2, CW * 0.98, CW * 0.98 * 0.625], [0.8, 0.8, 0.8], 0, false, 0, w, h);
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, to2.fb); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, x.fb); gl.blitFramebuffer(0, 0, w, h, 0, 0, w, h, gl.COLOR_BUFFER_BIT, gl.NEAREST); gl.bindFramebuffer(gl.FRAMEBUFFER, null); drop(to2); gl.deleteFramebuffer(x.fb);
    /* the first row is at the top */
    gl.bindTexture(gl.TEXTURE_2D, x.t); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); if (reelT) gl.deleteTexture(x.t); else reelT = x.t; wake = 30;
  }
  /* asked for before it is there, it is made then and there */
  const reel = () => { if (!reelT && mesh.head && mesh.hand && HORSE().ready) for (const g = winding(); !g.next().done;); return reelT; };
  /* a picture of the site as light that is still arriving (see picF). `at` its middle and size, `o` { rot, round, edge, amount; top: its edge
     above, where that is another; bite: how far its edges are eaten; corners: how much of them is held back; tones: it keeps its own, down
     to this one; even: how much of it is not left to chance; hush: how much it covers of what is behind it; part: from where to where across
     it there is a picture; by: a place on it that is seen better } */
  function picture(q, at, o) {
    const tx = G.picture(q, 0, { mono: true }); if (!tx) return; const u = use('pic'), z = o.amount === 0 ? 1.3 : 1; G.bind(u.I, 0, tx); gl.uniform4f(u.AT, at[0], at[1], at[2] * z, at[3] * z); gl.uniform2f(u.R, W, H); gl.uniform1f(u.ROT, o.rot || 0); gl.uniform2f(u.SZ, at[2], at[3]);
    gl.uniform4f(u.PA, q.gain, q.erosion, q.scatter, q.ceiling); gl.uniform4f(u.PB, q.k, q.key % 97 * 0.137, st.frame % 911, q.accent); gl.uniform4f(u.PC, o.round ? 1 : 0, Math.max(q.legible ? 1 : 0, o.even || 0), o.edge === undefined ? 0.16 : o.edge, o.amount === undefined ? 1 : o.amount);
    gl.uniform4f(u.PD, o.hush || 0, o.bite === undefined ? 0.34 : o.bite, o.tones || 0, o.top || o.edge || 0.16); gl.uniform4f(u.PE, ...(o.part || [0, 1]), o.by ? o.by[4] : 1, o.corners || 0); gl.uniform4fv(u.BY, o.by ? o.by.slice(0, 4) : [0, 0, 1, 0]); gl.uniform3f(u.COL, 0.94, 0.97, 1.02); gl.uniform3fv(u.NOW, lightOf(clock.p));
    const c = q.clip, f = () => over(() => quad()); if (c) within(part(c.x, c.y, c.x + c.w, c.y + c.h, w1, h1), f); else f();
  }
  /* the same as a skin that floats: `fold` 0 flat, 1 crumpled, `stir` where the water is stirred and how much, `T` the time of the water. What the
     picture is in itself (reliefF) is worked out once, as large as it is seen */
  const FOLDS = 84, skinV = array(() => { const n = FOLDS + 1, l = new Uint16Array(FOLDS * FOLDS * 6); for (let j = 0, i = 0; j < FOLDS; j++) for (let k = 0; k < FOLDS; k++, i += 6) { const a = j * n + k; l.set([a, a + 1, a + n + 1, a, a + n + 1, a + n], i); } buffer(gl.ELEMENT_ARRAY_BUFFER, l); }), reliefs = new Map();
  function skin(q, at, fold, stir, T) {
    const tx = G.picture(q, 0, { mono: true }); if (!tx) return; const seed = q.key % 97 * 0.137, w = Math.max(2, Math.round(at[2] * d1)), h = Math.max(2, Math.round(at[3] * d1)), key = [q.version, w, h, q.key].join(); let r = reliefs.get(q.id), u;
    if (!r || r.key !== key) {
      for (const [id, x] of reliefs) if (id === q.id || !V.pictures.some((o) => o.id === id)) { drop(x); reliefs.delete(id); }
      r = mk(w, h); r.key = key; reliefs.set(q.id, r); u = use('relief'); to(r); G.bind(u.I, 0, tx); gl.uniform4f(u.PB, 0, seed, 0, 0); gl.uniform2f(u.SZ, at[2], at[3]); G.full();
    }
    const m = fold > 0.02 || stir[3] > 0.02 ? 1 : 0.64, s = part(at[0] - m * at[2], at[1] - m * at[3], at[0] + m * at[2], at[1] + m * at[3], w1, h1);
    cast(s, () => {
      const u = use('skin'); G.bind(u.I, 0, tx); G.bind(u.X, 1, r.t); gl.uniform4fv(u.AT, at); gl.uniform2f(u.R, W, H); gl.uniform1f(u.N, FOLDS); gl.uniform1f(u.T, T); gl.uniform1f(u.CR, fold); gl.uniform4fv(u.ST, stir); gl.uniform1f(u.SEED, seed); gl.uniform2f(u.SZ, at[2], at[3]);
      gl.uniform4f(u.PA, q.gain, q.erosion, q.scatter, q.ceiling); gl.uniform4f(u.PB, q.k, seed, st.frame % 911, q.accent); gl.uniform3f(u.COL, 0.94, 0.97, 1.02); gl.uniform3fv(u.NOW, lightOf(clock.p)); gl.bindVertexArray(skinV); adding(() => gl.drawElements(gl.TRIANGLES, FOLDS * FOLDS * 6, gl.UNSIGNED_SHORT, 0)); gl.bindVertexArray(null);
    }, t.L, () => gl.blendFunc(gl.ONE, gl.ONE));
  }

  /* ---------- one exposure ---------- */
  /* f is how many held frames of time go by in it */
  function expose(S, cue, f, tick) {
    const dark = S.t < st.dark, src = st.closed ? 2 : 1, keep = st.fresh ? 0 : Math.pow(cue.keep || 0.88, f), all = st.fresh || HOLD; let u, from = t.P, how = src;
    /* a flash: everything is there at once, flat and white, and only the eye keeps it */
    if (st.burst && !st.closed) { const lamp = Object.assign({}, cue.lamp, { fill: [0.12, 0.3, 1], fillC: [1.25, 1.25, 1.25] }); to(t.E1); clear(); groups(posed(cue, 'mesh')).forEach((g) => shoot(t.E1, g.l, g.r, { lamp }, 'mesh', 1)); lighten(cue, 1, t.E1, t.L); if (cue.draw) cue.draw(api, st); burnIn(1.5 * st.burst, 14, t.L); st.burst = 0; lit = ''; }
    /* light */
    const news = dark ? false : take(cue, tick); if (tick) glow(cue);
    /* pictures and what else a screen adds: their hits change with the ticks, unless they travel */
    if (cue.draw || cue.solid) {
      if (tick || news || cue.flows || lit !== name) { lighten(cue, src, t.P, t.L); lit = name; if (!dark) { if (cue.solid) cue.solid(api, st); to(t.L); if (cue.draw) cue.draw(api, st); } st.idle = 0; }
      from = t.L; how = 0;
    } else lit = '';
    /* what the sheet keeps of it, and what travels over it */
    u = use('keep' + how); to(t.E1); shedding(u, cue, how, from); G.bind(u.E0, 1, t.E0.t); G.bind(u.W, 2, t.W.t); gl.uniform1f(u.LW, st.glow * st.lampOn * 1.5); gl.uniform4f(u.K, keep, Math.pow(cue.paint || 0.965, f), 0.11 * Math.min(f, 3), st.clear ? 0 : 1); st.clear = 0; G.full(); [t.E0, t.E1] = [t.E1, t.E0]; st.run = 0; lay(S, cue); st.fresh = 0;
    if (!tick) { st.habit += f; return; }
    /* the eye's habit is slow, and a small part of a small step would be lost in the numbers it is kept in: every other tick will do */
    if (st.frame & 1 || all) {
      u = use('habit'); to(t.A1); G.bind(u.E, 0, t.E0.t); G.bind(u.A0, 1, t.A0.t); gl.uniform1f(u.K, 1 - Math.pow(1 - (cue.habit || 0.035), clamp(st.habit + f, 0.5, 12))); G.full(); [t.A0, t.A1] = [t.A1, t.A0]; st.habit = 0;
      u = use('used'); to(t.S); gl.colorMask(false, false, false, true); G.bind(u.A, 0, t.A0.t); G.full(); gl.colorMask(true, true, true, true);
    } else st.habit += f;
    /* the light that spreads is wide and faint: the same where nothing travels */
    if (st.frame & 1 && S.t >= st.light && cue.live !== 'light' && !all) return;
    u = use('down'); let from2 = t.E0; for (let i = 0; i < 6; i++) { const q = t['D' + i]; to(q); G.bind(u.I, 0, from2.t); gl.uniform2f(u.PX, 1 / from2.w, 1 / from2.h); gl.uniform1f(u.FIRST, i ? 0 : 0.6); G.full(); from2 = q; }
    u = use('up'); for (let i = 4; i > 0; i--) { const q = t['U' + i]; to(q); G.bind(u.I, 0, from2.t); G.bind(u.J, 1, t['D' + i].t); gl.uniform2f(u.PX, 0.5 / from2.w, 0.5 / from2.h); gl.uniform1f(u.K, i > 1 ? 0.62 : 0.5); G.full(); from2 = q; }
    u = use('halo'); to(t.S); gl.colorMask(true, true, true, false); G.bind(u.B, 0, t.U1.t); G.bind(u.F, 1, t.U3.t); G.full(); gl.colorMask(true, true, true, true);
  }
  /* what travels is laid on the sheet on every frame, more often than the sheet forgets: so much of it as has shone since it was last done. What the
     sheet will yet forget of the time before, all at once, is added to it */
  function lay(S, cue) {
    const k = cue.keep || 0.88, f = clamp(st.laid, 0.001, 9), b = S.seal, small = st.closed ? 1 - 0.7 * S.u : 1, c = cue.letter.map((v) => v * small * st.lit * (st.fresh ? 1 : 1 - Math.pow(k, f)) * Math.pow(k, -st.run)); let u; st.laid = 0; to(t.E0);
    /* the letter, as light; on the negative, in the corner, hardly any: it would close the letter's own eyes */
    if (hiOf(c) > 0) { u = use('phi'); G.bind(u.PHI, 0, phi); gl.uniform4f(u.AT, b.x + b.s / 2, b.y + b.s / 2, b.s * 1.4, b.s * 1.4); gl.uniform1f(u.ROT, 0); gl.uniform2f(u.R, W, H); gl.uniform3fv(u.COL, c); gl.uniform1f(u.MIXU, S.u); adding(() => quad()); }
    /* the lamp in the hand draws a line from where it was to where it is */
    const far = Math.hypot(st.lamp[0] - st.px, st.lamp[1] - st.py), way = far > 340 * cue.unit ? 0 : clamp(far / f / (26 * cue.unit)) * 0.85 * st.lampOn * (cue.streak === undefined ? 1 : cue.streak);
    if (way > 0) { u = use('streak'); gl.uniform4f(u.PT, st.px, st.py, st.lamp[0], st.lamp[1]); gl.uniform2f(u.R, W, H); gl.uniform1f(u.M, 96 * cue.unit); gl.uniform2f(u.PW, 1.5 * cue.unit + 1 / d1, way); adding(() => quad()); } st.px = st.lamp[0]; st.py = st.lamp[1]; if (st.glow || way > 0) st.painted = S.t;
  }
  const hiOf = (c) => Math.max(c[0], c[1], c[2]);

  /* ---------- what is laid under the sheet ---------- */
  /* the coating is the same as long as the page is as large as it is; its scratches are somewhere else now and then */
  function coat(cue) {
    const a = [cue.unit.toFixed(4), wear.ready].join() + '|', b = a + st.shift; if (coated === b) return; const all = !coated.startsWith(a), u = use(all ? 'coat' : 'scar'); coated = b;
    to(t.C); gl.colorMask(all, all, all, true); G.bind(u.WEAR, 0, wear); gl.uniform2f(u.R, W, H); gl.uniform1f(u.UN, cue.unit); gl.uniform2f(u.SH, st.shift[0], st.shift[1]); G.full(); gl.colorMask(true, true, true, true);
  }
  /* where it has to stay dark: soft enough to be small, and drawn again only when something has moved. The letter in the corner shines by day and needs no bed; by
     night it is ink, and what lies behind it would be of its own colour */
  function hush(cue) {
    const g = 30 * cue.unit, l = (cue.words || []).slice(0, 14).map((r) => [r.left, r.top, r.width, r.height, (r.soft || cue.soft || 30) * cue.unit, 1, 0]).concat([...V.marks(), ...worlds.values()].filter((q) => q.k > 0.02 && (st.closed || q.name !== 'seal')).slice(0, 8).map((q) => [q.left - g, q.top - g, q.width + 2 * g, q.height + 2 * g, 42 * cue.unit, 0, q.k])), key = l.map((r) => r.map((v) => v.toFixed(2))).join('|') + '.'; if (key === marks) return; marks = key;
    /* and it is asked for only where there is any: a little wider, because it is coarse */
    dim = l.length ? part(...l.reduce((a, r) => { const s = Math.max(r[4] * 2.6, 70) + 8; return [Math.min(a[0], r[0] - s), Math.min(a[1], r[1] - s), Math.max(a[2], r[0] + r[2] + s), Math.max(a[3], r[1] + r[3] + s)]; }, [1e9, 1e9, -1e9, -1e9]), cw, ch) : [0, 0, 0, 0];
    to(t.K); clear(); const u = use('box'); gl.uniform2f(u.R, W, H); gl.enable(gl.BLEND); gl.blendEquation(gl.MAX); l.forEach((r) => { gl.uniform4f(u.B, r[0], r[1], r[2], r[3]); gl.uniform1f(u.S, r[4]); gl.uniform2f(u.COL, r[5], r[6]); quad(); }); gl.blendEquation(gl.FUNC_ADD); gl.disable(gl.BLEND);
  }
  /* what a set has worked out once: a texture each, made again when what it says of itself has changed. `at` its fineness: 1 as fine as
     the canvas, less than that a part of the stage's own pixels, 'd' as fine as the exposure; `box` the part of the stage it is for */
  function layers(S, set, cue) {
    return (set.made || []).map((m, i) => {
      if (m.when && !m.when(S, st, cue)) return null; const at = m.at || 1, form = m.form || 'flat', [w, h] = at === 1 ? [cw, ch] : at === 'd' ? [w1, h1] : [Math.ceil(W * at), Math.ceil(H * at)], r = m.box ? part(...m.box(S, st, cue), w, h) : [0, 0, w, h], k = [i, form].join(), X = m.box ? Math.min(w, Math.ceil((r[2] - r[0]) / 32) * 32) : w, Y = m.box ? Math.min(h, Math.ceil((r[3] - r[1]) / 32) * 32) : h;
      let x = slots[k]; if (!x || x.w !== X || x.h !== Y) { drop(x); x = slots[k] = mk(X, Y, form); } const key = [set.id, m.id, st.closed, cue.unit.toFixed(4), r[0], r[1], m.key ? m.key(S, st, cue, api) : ''].join('|'); if (x.key === key) return x; x.at = [w, h, r[0], r[1]];
      const p = m.glsl && madeOf(set, m), onto = () => { gl.bindFramebuffer(gl.FRAMEBUFFER, x.fb); gl.viewport(-r[0], -r[1], w, h); }; if (p) {
        if (!there(p)) return null; const u = p.use().u; onto(); gl.uniform2f(u.R, W, H); gl.uniform2f(u.O, r[0], r[1]); gl.uniform2f(u.Q, w, h); gl.uniform1f(u.UN, cue.unit); gl.uniform1f(u.T, st.time); gl.uniform3fv(u.NOW, lightOf(clock.p)); if (m.put) m.put(gl, u, S, st, cue, api); G.full();
      }
      if (m.draw) { onto(); m.draw(api, S, st, cue, x); } x.key = key; return x;
    });
  }
  /* the outline of the letter in straight pieces (WORK.outline), worked out before: as large as it is at home, for every place on its way from
     the open one to the closed one, and once more closed, as large as it is in the corner. `from` says where the pieces of each begin. One that
     was worked out for another size still serves until its own is there */
  const STEPS = 64, SMALL = 64; let outline = null, outlined = null;
  function follow() {
    const big = V.shell.centerBox().s; if (outlined && (outlined.going || outlined.big === big)) return; const l = Array.from({ length: STEPS + 1 }, (_, i) => [i / STEPS, big]).concat([[1, SMALL]]);
    const q = outlined = shop.do('outline', field, N0, l).then((a) => {
      q.going = false; if (ended || gl.isContextLost()) return; if (outline) { gl.deleteVertexArray(outline.vao); outline.held.forEach((b) => gl.deleteBuffer(b)); }
      const from = Array.from(a.subarray(0, l.length + 1)), most = Math.max(...l.map((_, i) => from[i + 1] - from[i])), idx = new Uint16Array(most * 6), held = []; for (let i = 0; i < most; i++) idx.set([0, 1, 2, 2, 1, 3].map((v) => v + i * 4), i * 6);
      outline = { from, big, held, vao: array(() => { held.push(buffer(gl.ARRAY_BUFFER, a), buffer(gl.ELEMENT_ARRAY_BUFFER, idx)); gl.enableVertexAttribArray(0); gl.enableVertexAttribArray(1); }) }; shows(0.1); follow();
    }); q.big = big; q.going = true;
  }
  /* the past places of the letter and of a title, in one sheet: where they can be is all that is cleared and drawn */
  function outlines(S, cue, f) {
    const k = (cue.trail === undefined ? 1 : cue.trail) * st.lit, b = S.seal, un = cue.unit, line = Math.max(0.95 / D, 0.85 * un), tx = st.trail[0] * 1.14, ty = st.trail[1] * 1.14, m = 6 * un + line + 2, tt = title.at(S, f, st.since), tk = tt ? (cue.titleTrail === undefined ? 0.80 : cue.titleTrail) * tt.k : 0;
    const colours = []; for (let i = 1; i <= 19; i++) colours.push(lightOf(clock.then(S.t, 1.2 + 15 * i / 19)).map((v) => v * 0.72));
    const a0 = k > 0 ? part(b.x + Math.min(0, tx) - m, b.y + Math.min(0, ty) - m, b.x + b.s + Math.max(0, tx) + m, b.y + b.s + Math.max(0, ty) + m, cw, ch) : null, q = tt && tt.at, a1 = tk > 0 ? part(q.left - Math.abs(tt.tr[0]), q.top - Math.abs(tt.tr[1]), q.left + q.width + Math.abs(tt.tr[0]), q.top + q.height + Math.abs(tt.tr[1]), cw, ch) : null;
    to(t.TR); const was = join(lined, titled); if (!empty(was)) within(was, () => { gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); }); lined = empty(a0) ? null : a0; titled = empty(a1) ? null : a1; if (tt && tt.going) shows(0.05);
    const set = (u, n, k, at) => { const a = new Float32Array(n * 4); for (let i = 0; i < n; i++) { const c = colours[i]; a.set([c[0] * k, c[1] * k, c[2] * k, at((i + 1) / n)], i * 4); } gl.uniform4fv(u['TRC[0]'], a); };
    if (lined && outline) {
      const u = use('trail'), i = S.u >= 1 && b.s < 1.5 * SMALL ? STEPS + 1 : Math.round(clamp(S.u) * STEPS), at = outline.from[i], n = outline.from[i + 1] - at; G.bind(u.PHI, 0, phi); set(u, 19, k, (q) => q * (0.62 + 0.38 * q)); gl.uniform3f(u.BOX, b.x, b.y, b.s); gl.uniform2f(u.R, W, H); gl.uniform2f(u.Q, cw, ch); gl.uniform2f(u.TRL, st.trail[0], st.trail[1]); gl.uniform1f(u.UN, un); gl.uniform1f(u.T, st.time); gl.uniform1f(u.LINE, line); gl.uniform1f(u.MIXU, S.u);
      /* how far the outline can be from the middle of its strip: the pieces are straight, the waves are not, and between two steps it is on its way */
      gl.uniform1f(u.WIDE, line + 0.35 + 0.4 * b.s / (i > STEPS ? SMALL : outline.big)); gl.uniform1f(u.OFF, 1.3 * b.s * Math.abs(S.u - Math.min(i, STEPS) / STEPS));
      gl.bindVertexArray(outline.vao); gl.bindBuffer(gl.ARRAY_BUFFER, outline.held[0]); [[0, 4, 0], [1, 1, 4]].forEach(([l, m, o]) => gl.vertexAttribPointer(l, m, gl.FLOAT, false, 20, (outline.from.length + at * 20 + o) * 4)); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LESS); adding(() => gl.drawElementsInstanced(gl.TRIANGLES, n * 6, gl.UNSIGNED_SHORT, 0, 19)); gl.disable(gl.DEPTH_TEST); gl.bindVertexArray(null); }
    if (titled) { const u = use('name'); G.bind(u.TWD, 0, title.tex); set(u, 13, tk, (q) => q); gl.uniform4f(u.TB, q.left, q.top, q.width, q.height); gl.uniform2f(u.R, W, H); gl.uniform2f(u.TT, tt.tr[0], tt.tr[1]); gl.uniform1f(u.LINE, line); adding(() => quad(13)); }
  }

  /* the sheet on the canvas */
  function show(S, set, cue, out) {
    const f = st.shown === null ? 1 : clamp((S.t - st.shown) * FPS, 0, 8), kind = set.kind ? set.kind(S, st, cue) : 0, cm = Coming.film && Coming.film.open; st.shown = S.t;
    let is = whole(set) ? set : PLAIN, p = showOf(is, st.closed, is === set ? kind : 0, is === set && cm); if (kind && is === set && !there(p) && !HOLD) p = showOf(set, st.closed, 0, cm);
    coat(cue); hush(cue); outlines(S, cue, f); if (st.closed || st.lid > 0) { const u = use('neg'); to(t.NEG); gl.uniform2f(u.R, W, H); gl.uniform1f(u.UN, cue.unit); gl.uniform1f(u.T, st.time); G.full(); } if (cm) { st.came = true; for (const g = drifting(cue.unit); !g.next().done;); } else if (st.came && !Coming.on) { st.came = false; drop(slots.drift); delete slots.drift; } const l = is === set ? layers(S, set, cue) : [];
    const u = p.use().u, none = [0, 0, 0, 0]; to(out || null); G.bind(u.KEPT, 0, t.E0.t); G.bind(u.SOFT, 9 + l.length, t.S.t); G.bind(u.COAT, 1, t.C.t); G.bind(u.DARK, 2, t.K.t); G.bind(u.TRAIL, 3, t.TR.t); G.bind(u.BURNT, 4, t.Z.t); G.bind(u.GRAIN, 5, grain); G.bind(u.NEG, 6, t.NEG.t); l.forEach((x, i) => G.bind(u['M' + i], 9 + i, x ? x.t : black)); if (l.length) gl.uniform4fv(u.LP, l.map((x) => (x ? x.at : [1, 1, 0, 0])).flat());
    gl.uniform2f(u.R, W, H); gl.uniform1f(u.DPX, D); gl.uniform3f(u.SEE, cue.unseen ? 0 : 1, w1 === cw && h1 === ch && p.flat ? 1 : 0, cue.under || 0); gl.uniform1f(u.UN, cue.unit); gl.uniform1f(u.T, cue.runs && !still ? S.t : st.time); gl.uniform1f(u.LID, st.lid); gl.uniform1f(u.GLARE, st.glare); gl.uniform1f(u.LEV, st.lev); gl.uniform1f(u.DK, cue.dk === undefined ? st.fk : cue.dk); gl.uniform3fv(u.NOW, lightOf(clock.p));
    /* a burnt picture is over sooner than the letter: the flight is run through while it lasts */
    gl.uniform2f(u.ZK, ...burnt()); gl.uniform4fv(u.AT0, lined || none); gl.uniform4fv(u.AT1, titled || none); gl.uniform4fv(u.AT2, dim);
    gl.uniform3f(u.BOX, S.seal.x, S.seal.y, S.seal.s); gl.uniform2i(u.SEED, st.seed[0], st.seed[1]); gl.uniform1f(u.DUST, cue.dust === undefined ? 1 : cue.dust);
    if (is.uniforms) is.uniforms(gl, u, S, st, api, cue); if (cm && is === set) Coming.put(gl, u, S, f, slots.drift.t); G.full();
  }
  const burnt = () => { const za = S.t - st.zAt, zk = V.hold || still ? 0 : clamp(1 - za / st.zLast); return [za < 0.25 ? 0 : clamp((za - 0.25) / st.zLast * 7.4, 0, 7), zk > 0 ? (st.zLast > 8 ? 1 : 0.85) * Math.pow(zk, 1.3) : 0]; };
  /* the drifts in which the last world goes (Coming): bit by bit where there is time for it */
  function* drifting(unit) { if (slots.drift) return; const q = mk(cw, ch, 'flat'), n = 6, h = Math.ceil(ch / n); for (let i = 0; i < n; i++) { const u = use('drift'); to(q); gl.uniform2f(u.R, W, H); gl.uniform1f(u.UN, unit); within([0, i * h, cw, Math.min(ch, (i + 1) * h)], () => G.full()); yield 0; } slots.drift = q; }

  /* ---------- time ---------- */
  const due = U.held(+(V.q.get('fps') || 0) || FPS); let asked = -1e9, askedOf = null, room = '', scrolled = 0, track = '';
  /* the names in the ring of worlds are signs as well while one sees them, and the ring turns: where they are is asked on every frame, as long as it is open */
  const worlds = new Map(); let turned = 0;
  function chosen(S, now) {
    const open = V.chooser && V.chooser.on, d = Math.min(0.1, (now - turned) / 1000); turned = now; if (!open && !worlds.size) return; shows(0.1);
    if (open) document.querySelectorAll('#v-hands button:is(:hover,:focus-visible,[aria-pressed="true"]) .tx').forEach((e) => worlds.set(e, { ...worlds.get(e), at: now }));
    worlds.forEach((q, e) => { const on = q.at === now, r = e.getBoundingClientRect(); Object.assign(q, { left: r.left, top: r.top + S.oy, width: r.width, height: r.height, k: r.width ? clamp((q.k || 0) + (on ? 1 : -1) * (HOLD ? 1 : d * 4)) : 0 }); if (!on && !q.k) worlds.delete(e); });
  }
  /* asked of the page before anything is written: often while something on it moves, and now and then when it stands */
  function read(S, now) {
    chosen(S, now); const r = V.shell.route || '', is = SETS[r] ? r : '', set = SETS[is], sec = document.documentElement.dataset.sec || ''; if (is !== name && r !== askedOf) leaves(); else if (sec && sec !== room) leaves(0.9); room = sec; const busy = r !== askedOf || S.scroll !== scrolled || st.since < 2.5 || V.fresh || V.pictures.some((q) => q.going); if (!busy && now - asked < (set.every === undefined ? 240 : set.every)) return; asked = now; askedOf = r; scrolled = S.scroll;
    const np = document.getElementById('aph-np'); track = np && np.classList.contains('playing') ? np.querySelector('.np-name').textContent : ''; title.read(r); if (set.look) set.look(S, st);
  }
  function frame(S, dt, now) {
    if (!fit(S)) return; const f = clamp(dt * FPS, 0, 8), tick = due(now) || first, key = SETS[S.route] ? S.route : '', set = SETS[key]; st.run += f; st.laid += f; st.wait += f; st.since += dt; st.glare *= Math.pow(0.962, f); if (tick) st.time = still ? 3 : S.t;
    /* what sets the letter alight: the page opens; and further down, a door is taken, the eye is opened, a track begins */
    if (st.born === null) { st.born = S.t; st.blink = S.t + 50; }
    if (Coming.on && !Coming.lit) { Coming.lit = true; clock.flash(S.t); }   /* the letter is white before the light has spread */
    if (!st.lit && (V.moving && V.veil.G ? Coming.film && Coming.film.open : S.t - st.born > 0.45)) { st.lit = 1; clock.flash(S.t); if (!key && !Coming.on) st.burst = 1; st.blink = S.t + 52; moves(0.8); }
    if (key !== name) { if (!first) { if (HOLD) wake = 60; else { burnIn(1.4, key ? 4 : 6); if (st.cue && st.cue.sheet && st.cue.sheet[2] > 1) burnLeaf(st.cue.sheet, 0.5); st.dark = S.t + 2 / FPS; clock.flash(S.t); st.blink = S.t + 52; moves(1.5); } st.clear = 1; st.glare = still ? 0 : Math.max(st.glare, 0.4); } name = key; st.since = V.fresh ? 60 : 0; st.live = false; if (set.enter) set.enter(api, st, S); }
    /* the eye: lids come down, and what was seen is still there in its opposite; opened, it is dazzled */
    const n = S.night, shut = S.dark ? n > 0.24 : n > 0.80; st.lid = still || V.hold || shut ? 0 : S.dark ? U.smooth(0, 0.2, n) : U.smooth(0.42, 0.80, n); if (n > 0.001 && n < 0.999) shows(0.1);
    if (shut !== st.closed) { if (HOLD) wake = 60; else { burnIn(1.2, shut ? 7 : 3); if (!shut) { clock.flash(S.t); if (!key) st.burst = 1; } st.blink = S.t + 52; moves(1.5); } st.closed = shut; st.clear = 1; st.glare = still ? 0 : shut ? 1.7 : 0.8; }
    if (track !== st.track) { st.track = track; if (track && !V.hold) { clock.flash(S.t); st.blink = S.t + 52; } }
    /* at rest the eye blinks now and then, and what it had stopped seeing is there again for a while */
    if (!V.hold && !still && S.t > st.blink) { st.blink = S.t + 44 + 20 * rnd(st.frame); clock.flash(S.t, 1.6); if (!key) { st.dark = S.t + 2 / FPS; st.burst = 0.6; moves(1); } }
    if (clock.tick(S.t, shut)) ember.dress(clock.p, shut); ember.frame(S, now);
    /* the lamp in the hand follows the pointer, and goes out when it rests; while the hint traces a gesture (S.ghost), it is in that hand */
    const g = S.ghost, p = g ? { x: g.x, y: g.y, at: now, seen: true } : S.ptr; if (!g !== !st.lent) { st.lent = g; st.px = p.x; st.py = p.y; } const age = now - (p.at || -1e9), un = Math.min(H / 900, W / 1100) || 1; st.lampOn = p.seen && age < 2600 ? 1 - U.smooth(1600, 2600, age) : 0; if (!st.lampSeen && p.seen) { st.px = p.x; st.py = p.y; st.lampSeen = 1; }
    if (p.seen && (p.x !== st.lamp[0] || p.y !== st.lamp[1])) moves(0.12); st.lamp = [p.x, p.y, 92 * Math.max(un, 0.7), st.lampOn * 1.5];
    /* the letter's outlines: behind it when it travels, and at rest where the eye looks */
    const c = S.seal, cx = c.x + c.s / 2, cy = c.y + c.s * 0.46, per = Math.max(f, 0.02), vx = (cx - (st.sx === undefined ? cx : st.sx)) / per, vy = (cy - (st.sy === undefined ? cy : st.sy)) / per, v = Math.hypot(vx, vy); st.sx = cx; st.sy = cy; if (v > 0.1) moves(0.4);
    const dx = p.x - cx, dy = p.y - cy, r = Math.hypot(dx, dy) || 1, live = p.seen && !still ? Math.min(1, r / (c.s * 0.8)) : 0, len = c.s * 0.19, go = v > 3 ? Math.min(3.2, 420 / v) : 0;
    const tx = go ? -vx * go : live ? dx / r * len * (0.35 + live * 0.85) : -len, ty = go ? -vy * go : live ? dy / r * len * (0.35 + live * 0.85) : 0, e = go || (V.hold && first) ? 1 : 1 - Math.pow(0.82, f); if (Math.hypot(tx - st.trail[0], ty - st.trail[1]) > 0.3) shows(0.02); st.trail[0] += (tx - st.trail[0]) * e; st.trail[1] += (ty - st.trail[1]) * e;
    /* what the screen behind a door is drawn with is asked for when the door is reached for, and what the other eye sees as soon as the lid moves */
    if (S.focus >= 0 && S.doors[S.focus] && S.doors[S.focus].id !== st.door) { st.door = S.doors[S.focus].id; toolsOf(SETS[st.door === 'me' ? 'gate' : st.door] || set, shut); } if (!!S.dark !== shut) toolsOf(set, !shut); if (S.focusK > 0.002 && (S.focusK < 0.998 || (set.runs && set.runs(st)))) shows(0.05); st.fk = S.focusK;
    if (V.pictures.some((q) => q.going)) moves(0.1); if (S.scroll !== st.scroll) { st.scroll = S.scroll; shows(0.2); } if (Coming.on || st.since < 1.2) moves(0.05);
    /* the colours of a flash go over: as long as one sees them step */
    const z = burnt()[1]; if (z > 0 && z / st.zLast > 0.08) shows(0.05);
    if (tick) {
      const snd = A.Sound && A.Sound.level ? A.Sound.level() : { rms: 0 }; st.lev = lerp(st.lev, clamp((snd.rms || 0) * 4), 0.5);
      st.seed = still ? [11, 37] : [Math.floor(rnd(st.frame * 3.1) * 512), Math.floor(rnd(st.frame * 7.7 + 5) * 512)];
      if (!still && rnd(st.frame * 1.37) > 0.86) st.shift = [Math.floor(rnd(st.frame) * 9) / 9, Math.floor(rnd(st.frame + 40) * 7) / 7]; st.frame++; st.idle++;
    }
    const flash = S.t < st.light, light = tick || flash || st.live === 'light'; if (!light && !st.live && S.t >= st.see) return;
    /* when time is held for a picture the sheet is given its light at once */
    let cue; if (HOLD && wake > 0) { for (let i = 0; i < 5; i++) { if (i) st.frame++; cue = set.cue(S, st, 9, api); st.laid = 9; expose(S, cue, 9, true); } wake = 0; st.wait = 0; } else {
      cue = set.cue(S, st, clamp(st.wait, 0.001, 8), api); st.wait = 0; if (!whole(set)) cue.draw = cue.solid = null;
      /* a sheet on which nothing has changed for long is as it will be, and is left alone */
      const say = [cue.things.map(poseOf), cue.letter, cue.lamp ? cue.lamp.atC : '', c.x, c.y, c.s, S.u, cue.draw || cue.solid ? cue.still || st.frame : '', st.closed].join(); if (say !== st.said || S.t < st.dark || S.t - st.painted < 12) st.idle = 0; st.said = say;
      /* while something travels the sheet forgets, and takes its light, once more between two ticks; what travels is on it on every frame */
      const go = flash || cue.live === 'light'; if (go ? tick || st.run > 0.45 : tick && (st.idle < 70 || (st.idle < 260 && st.idle % 6 === 0))) { if (still) st.laid = 4; expose(S, cue, still ? 4 : clamp(st.run, 0.001, 8), tick); } else if (go) lay(S, cue);
    }
    st.live = cue.live || false; if (tick && set.after) set.after(S, st, f, api);
    const u1 = cue.unit.toFixed(3); if (V.shell.host.__un !== u1) { V.shell.host.__un = u1; V.shell.host.style.setProperty('--un', u1); }
    show(S, set, cue); rest(); st.cue = cue; st.set = set; first = false;
  }
  const api = {
    G, gl, st, frame, read, use, own, to, quad, strip, adding, over, within, cast, part, pic, horse, HORSE, picture, skin, reel, burnIn, leaves, prog, mk, shop, phi, FORM, resize() { sized = true; },
    get size() { return { w1, h1, d1, D, cw, ch }; }, get stage() { return [W, H]; }, sheet: (k) => t[k],
    /* before it is put on: the programs of the place one stands in, and one drawing that nobody sees */
    *ready(S) {
      fit(S); const key = SETS[S.route] ? S.route : '', set = SETS[key], shut = S.night > 0.5, comes = !!V.making && !V.making.worn; st.closed = shut;
      ['mesh', 'mask', 'thick', 'rod', 'glow', 'light1', 'light2', 'keep0', 'keep1', 'keep2', 'phi', 'spr', 'streak', 'habit', 'add', 'burn', 'last', 'down', 'up', 'halo', 'used', 'coat', 'scar', 'box', 'neg', 'trail', 'name'].forEach((k) => prog(k, ...KIT[k])); yield;
      showOf(PLAIN, shut); toolsOf(set, shut); if (comes) { showOf(set, shut, 0, true); prog('drift', ...KIT.drift); } yield G.compiled;
      yield graining; yield Promise.race([Promise.all([outlined, ...late]), new Promise((ok) => setTimeout(ok, 2500))]); yield null; read(S, performance.now());
      const cue = set.cue(S, st, 1, api); if (comes) yield* drifting(cue.unit); st.laid = 1; expose(S, cue, 1, true); yield null; show(S, set, cue); if (set.enter) set.enter(api, st, S); st.fresh = 1; st.shown = null; yield null;
    },
    /* the other screens, and then all of them for the other eye: while nothing moves */
    *later(S) {
      const shut = S.night > 0.5, sets = Object.values(SETS), warmed = new Set(), warm = function* (l, aside) { yield () => l.every(there); for (const p of l) if (!warmed.has(p) && !gl.isContextLost()) { warmed.add(p); G.warm(p, aside && t.L.fb); yield 0; } },
        eye = function* (s) { for (const q of sets) { const l = toolsOf(q, s); yield* warm((q.kinds || [0]).map((k) => showOf(q, s, k))); yield* warm(l, true); } };
      yield* warm([shut, !shut].map((s) => showOf(PLAIN, s))); for (const q of sets) if (q.later) yield* q.later(api);
      yield* eye(shut); yield Promise.all(late); yield HORSE().done; if (mesh.head && mesh.hand) yield* winding();
      yield* eye(!shut);
      yield* warm(Object.keys(KIT).filter((k) => k !== 'drift').map((k) => prog(k, ...KIT[k])), true);
    },
    still(x, w, h, S) { if (st.cue) { show(S, st.set, st.cue); x.drawImage(cv, 0, 0, w, h); } },
    /* what it has written on the page goes with it */
    clean() {
      V.find('[data-ghost],[data-edge],[data-t],[style*="--age"],[style*="--off"],[style*="--cut"]').forEach((e) => { ['--age', '--was', '--off', '--cut'].forEach((n) => e.style.removeProperty(n)); ['ghost', 'edge', 't'].forEach((n) => delete e.dataset[n]); ['__aged', '__of', '__was', '__t', '__off', '__far', '__cut'].forEach((n) => delete e[n]); });
      if (V.shell) { V.shell.host.style.removeProperty('--un'); delete V.shell.host.__un; }
    },
    destroy() { this.clean(); ended = true; Coming.end(); Coming.sheet = null; shop.end(); ember.end(); clock.end(); title.end(); Object.values(SETS).forEach((q) => { if (q.leave) q.leave(); }); G.end(); cv.remove(); },
  };
  return api;
}
