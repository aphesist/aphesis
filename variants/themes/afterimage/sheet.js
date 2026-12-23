/* sheet: the film in use. `Sheet(box)` keeps the exposure going and shows it; what is in front of the sheet, and how it is
   lit, is said by the sets (sets.js): one for the home and one for each screen. Nothing travels from one set to the next:
   the shutter closes for two frames, and the last picture is still on the eye. */
const FPS = 12;
/* the last pass: the sheet itself, with what it has kept, what the eye adds, grain, dust and scratches. A set may put its
   own matter in: `bend` moves the sheet under the eye, `set` works in film light (0 nothing, 1 burnt out) before the grain. */
FILM.show = (code) => `
in vec2 uv; out vec4 o;
uniform sampler2D E,A,B,F,PHI,WEAR,GRAIN,Z,TWD,D1T,X0,X1,X2;
uniform vec2 R,TRL,SH; uniform vec3 BOX,NOISE; uniform vec4 PTR; uniform float T,FR,CLO,LID,GLARE,UN,DPX,HALF,MIXU,LEV,DUST,TRK,LINE,DR,DK,SCR,PH; uniform vec2 ZK; uniform vec4 W[14]; uniform float WN; uniform vec3 TRC[19];
uniform vec4 Q0,Q1,Q2,Q3,TB,WD[14],MK[5]; uniform vec3 TT; uniform float MN;
#define NTR 19
#define sat(x) clamp(x,0.,1.)
float box(vec2 p,vec4 r,float s){vec2 a=smoothstep(r.xy-s,r.xy+s,p)*(1.-smoothstep(r.xy+r.zw-s,r.xy+r.zw+s,p));return a.x*a.y;}
float quiet(vec2 p,float s){float q=0.;for(int i=0;i<14;i++){if(float(i)>=WN)break;q=max(q,box(p,W[i],s));}return q;}
/* the site's own signs (the senses, the passage, the name of a door, the player) keep a dark place on every screen */
float hush(vec2 p,float s){float q=0.;for(int i=0;i<5;i++){if(float(i)>=MN)break;q=max(q,box(p,MK[i],s));}return q;}
float letter(vec2 p){vec2 q=((p-BOX.xy)/BOX.z+.25)/1.5;if(q.x<.02||q.y<.02||q.x>.98||q.y>.98)return .5;vec2 s=texture(PHI,q).rg;return mix(s.r,s.g,MIXU);}
vec2 un(vec2 p){return vec2(p.x/R.x,1.-p.y/R.y);}
/* the stroke of the lamp in the hand: how faint it has become says how old it is */
vec4 kept(vec2 p){vec4 e=texture(E,un(p));e.a=clamp(e.a,0.,1.5);e.rgb+=flight(6.6*pow(1.-min(e.a/.72,1.),.9))*pow(e.a,.75)*.95;return e;}
vec3 lightAt(vec2 p){return kept(p).rgb+texture(B,un(p)).rgb*vec3(.16,.20,.34)+texture(F,un(p)).rgb*vec3(.20,.24,.46);}
/* daylight taken apart, 0 red to 1 violet, with the dark lines that are really in it */
vec3 band(float u){if(u<0.||u>1.)return vec3(0.);vec3 c=vec3(1.3,.10,.02)*exp(-sq((u-.10)/.15))+vec3(1.,.72,.05)*exp(-sq((u-.29)/.09))+vec3(.05,.85,.18)*exp(-sq((u-.47)/.13))+vec3(.02,.16,1.4)*exp(-sq((u-.78)/.20));
float d=.8*smoothstep(.0035,.001,abs(u-.115))+.6*smoothstep(.003,.001,abs(u-.17))+.85*smoothstep(.004,.001,abs(u-.285))+.6*smoothstep(.003,.001,abs(u-.44))+.85*smoothstep(.005,.001,abs(u-.555))+.5*smoothstep(.003,.001,abs(u-.60))+.8*smoothstep(.006,.001,abs(u-.76))+.7*smoothstep(.004,.001,abs(u-.90))+.7*smoothstep(.004,.001,abs(u-.925));
return c*(1.-min(d,1.))*smoothstep(0.,.05,u)*smoothstep(1.,.93,u);}
float lids(vec2 p){vec2 q=p/R;float x=q.x*2.-1.,s=.03+.05*(1.-LID),a=mix(-.35,.60-.07*x*x,LID),b=mix(1.3,.58-.02*x*x,LID);return max(smoothstep(a+s,a-s,q.y),smoothstep(b-s,b+s,q.y));}
/* the mask of a colour negative, lit from behind; it is also what a closed lid lets through. Slow blots drift in it */
vec3 mask(vec2 p){float b1=fb(p*.0019/UN+vec2(T*.021,-T*.013)),b2=fb(p*.0031/UN-vec2(T*.017,T*.011)+b1*1.7);vec2 q=p/R-vec2(.5,.48);float l=1.10-.62*dot(q,q)-.24*smoothstep(.46,.74,b1)-.20*smoothstep(.52,.78,b2);return vec3(.715,.330,.118)*l*mix(vec3(1.),vec3(1.05,.93,.72),smoothstep(.35,.7,b2));}
struct Film{vec2 p;vec3 base;vec3 light;vec3 ghost;float wear;float grain;float lid;};
${/vec2 bend\(/.test(code || '') ? '' : 'vec2 bend(vec2 p){return p;}'}
${/void set\(/.test(code || '') ? '' : 'void set(inout Film f){}'}
${code || ''}
${FILM.was}
void main(){
vec2 p=vec2(uv.x,1.-uv.y)*R;Film f;f.p=p;vec2 z=bend(p);
/* the coating is uneven */
float m=fb(p*.0042/UN+3.1),m2=fb(p*.017/UN+9.);
f.lid=LID>0.?lids(p):0.;f.base=mix(vec3(.004,.004,.006),vec3(.022,.022,.027),smoothstep(.25,.75,m))*(.7+.6*m2);
f.light=lightAt(z);f.wear=1.;f.grain=1.;
/* what was there a moment ago */
float ha=max(hi(texture(A,un(z)).rgb)-hi(f.light)*1.05,0.);f.ghost=flight(2.7+3.2*(1.-sat(ha*1.5)))*ha;
/* and what a flash has left: the weaker the light was, the sooner its colour is over */
if(ZK.y>0.){float zi=texture(Z,un(z)).r;f.light+=flight(ZK.x+(1.-zi)*1.9)*zi*zi*(.35+.65*zi)*ZK.y*1.15;}
/* the past places of the letter, each in the colour the letter had there */
if(TRK>0.){vec2 q=(p-BOX.xy)/BOX.z;float rr=length(TRL)/BOX.z+.1;if(q.x>-rr&&q.x<1.+rr&&q.y>-rr&&q.y<1.+rr){vec3 tl=vec3(0.);for(int i=1;i<=NTR;i++){float k=float(i)/float(NTR);k=k*(.62+.38*k);vec2 w=p-TRL*k*1.14;w+=vec2(sin(w.y*.021/UN+k*9.+T*.6),cos(w.x*.017/UN+k*7.))*k*2.6*UN;float d=abs(letter(w))*BOX.z;tl+=TRC[i-1]*smoothstep(LINE,LINE*.25,d)*pow(1.-k,.75)*(.55+.45*n1(w*.05+k*31.));}
f.light+=tl*TRK;}}
set(f);
if(MN>0.){float hs=hush(p,30.*UN);f.light*=1.-.95*hs;f.ghost*=1.-.9*hs;}
/* and of the title of a screen */
if(TT.z>0.&&p.x>TB.x-abs(TT.x)&&p.x<TB.x+TB.z+abs(TT.x)&&p.y>TB.y-abs(TT.y)&&p.y<TB.y+TB.w+abs(TT.y)){vec3 tl=vec3(0.);for(int i=1;i<=13;i++){float k=float(i)/13.;vec2 w=(p-TT.xy*k-TB.xy)/TB.zw;if(w.x<0.||w.y<0.||w.x>1.||w.y>1.)continue;float d=abs(textureLod(TWD,w,0.).r)*TB.w;tl+=TRC[i-1]*smoothstep(LINE,LINE*.25,d)*pow(1.-k,.8);}f.light+=tl*TT.z;}
if(OA.w>0.)was(f);
vec3 g=texture(GRAIN,(p*DPX/HALF+NOISE.xy)/256.).rgb,g2=texture(GRAIN,(p*DPX/HALF/2.3+NOISE.yx+71.)/256.).rgb;
float gr=((g.r-.5)*1.25+(g2.g-.5)*.9)*2.;
/* wear: dust on the coating, and lines where it is gone */
vec2 wp=p/UN/1024.;float w=texture(WEAR,vec2(fract(wp.x*.93)*.5,fract(wp.y*.93))).r;
float s=texture(WEAR,vec2(fract(wp.x*.71+SH.x)*.5+.5,fract(wp.y*.71+SH.y))).r;
float s2=texture(WEAR,vec2(fract(wp.y*.64+.37)*.5+.5,fract(wp.x*.64+.11))).r;
float dirt=pow(w,1.35)*(.55+.75*m)*DUST*f.wear,cuts=(s*.8+s2*.42)*DUST*f.wear;vec3 c;
if(CLO<.5){
 vec3 d=1.-exp(-max(f.light,0.)*1.25);float lum=hi(d);
 /* faint light is single grains of it */
 float dv=smoothstep(-.16,.16,lum*1.5-g.b*.92-.04);d*=mix(1.,.35+1.15*dv,(1.-smoothstep(.12,.62,lum))*.85*f.grain);
 c=f.base+d+f.ghost*(.42+GLARE*.4)*(.55+.9*g2.b);
 c*=1.+gr*(.10+.24*(1.-lum))*f.grain;c+=gr*(.0035+.008*m)*f.grain;
 float du=dirt+cuts;c=mix(c+du*mix(vec3(.235,.24,.255),vec3(.12,.15,.36),smoothstep(.45,.75,m2))*(.6+LEV*.4),c*(1.-.8*du),smoothstep(.28,.75,lum));
 if(f.lid>0.)c=mix(c,mask(p)*.42*(.8+.4*m2),f.lid);
}else{
 /* the negative: where there was light it is dense, where there was none the mask is clear */
 vec3 q=mix(vec3(hi(f.light)),f.light,.42);float dn=1.-exp(-(q.r+q.g+q.b)*.5*(1.+GLARE*.9));dn=sat(dn+gr*.10*f.grain*(.25+dn)*(1.4-dn));vec3 t=exp(-q*(1.1+GLARE*.8));
 vec3 a=mask(p)*(1.-hi(f.base)*1.6);c=mix(a*mix(vec3(1.),t,.55),vec3(.0065,.0105,.017),dn*dn*(3.-2.*dn)*.97+.03*dn);
 c+=a*hi(f.ghost)*(.10+.22*GLARE)*(1.-dn);
 c*=1.+gr*.075*f.grain;c*=1.-.62*dirt;c+=cuts*vec3(.20,.17,.10)*(.5+dn);
}
c=pow(max(c,0.),vec3(1./1.35));
o=vec4(c,1.);}`;

function Sheet(box) {
  const cv = document.createElement('canvas'); box.appendChild(cv);
  const G = V.gl(cv); if (!G) { cv.remove(); return null; }
  const gl = G.gl, { clamp, lerp } = U;
  const F16 = !!(gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float'));
  const deep = F16 ? { internal: gl.RGBA16F, format: gl.RGBA, type: gl.HALF_FLOAT } : {};
  const MS = F16 ? (gl.getInternalformatParameter(gl.RENDERBUFFER, gl.RGBA16F, gl.SAMPLES) || [0])[0] : 4, samples = Math.min(4, MS);
  const P = {}, prog = (k, vs, fs, at) => P[k] || (P[k] = G.prog(vs, FILM.common + fs, at));
  const still = CALM;
  let D = 1, d1 = 1, cw = 0, ch = 0, w1 = 0, h1 = 0, t = {}, name = null, first = true, ended = false, wake = 40, wasDark = S.dark;
  const mesh = {}, rods = {}, sheets = {}, title = Title(G);
  const st = { black: 0, frame: 0, glare: 0, trail: [-105, 0], lamp: [0, 0, 0, 0], px: 0, py: 0, seed: [0, 0], shift: [0, 0], lev: 0, door: '', fk: 0, since: 0, time: 0, closed: S.night > 0.5, lid: 0, born: S.t, lit: V.hold || still ? 1 : 0, zAt: -1e9, zLast: 3, burst: 0, blink: S.t + 50, track: '' };

  /* ---------- matter ---------- */
  const tex = (src, o) => { const x = G.tex(1, 1, { data: new Uint8Array([0, 0, 0, 255]), repeat: !(o && o.clamp) }); U.image(src).then((im) => { if (ended || gl.isContextLost()) return; gl.bindTexture(gl.TEXTURE_2D, x); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); if (o && o.mip) { gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); } x.ready = true; wake = 40; }).catch(() => {}); return x; };
  /* a picture is sent for the first time it is asked for */
  const pic = (k, src, o) => sheets[k] || (sheets[k] = tex(src, o));
  const wear = tex(asset('wear.webp'), { mip: true });
  const grain = (() => { const n = 256, a = new Uint8Array(n * n * 4), r = A.rng(77), f = new Float32Array(n * n); for (let c = 0; c < 3; c++) { for (let i = 0; i < n * n; i++) f[i] = (r() + r() + r() + r() - 2) * 0.86; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const at = (a1, b1) => f[((y + b1) & 255) * n + ((x + a1) & 255)]; const v = c === 2 ? r() : 0.5 + at(0, 0) * 0.42 + (at(1, 0) + at(0, 1) + at(-1, 0) + at(0, -1)) * 0.10; a[(y * n + x) * 4 + c] = clamp(v, 0, 1) * 255; } } return G.tex(n, n, { data: a, repeat: true }); })();
  const N0 = 288, field = FILM.letter(N0), phi = G.tex(N0, N0, { data: field, internal: gl.RG16F, format: gl.RG, type: gl.FLOAT }), unlight = light(field, N0);
  const load = (k, url) => FILM.mesh(url).then((m) => {
    if (ended || gl.isContextLost()) return; const vao = gl.createVertexArray(); gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, m.data, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.UNSIGNED_SHORT, false, 12, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 4, gl.UNSIGNED_BYTE, true, 12, 8);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, m.idx, gl.STATIC_DRAW); gl.bindVertexArray(null);
    mesh[k] = { vao, n: m.idx.length, lo: m.lo, sz: m.size / 16383 }; wake = 60; st.fresh = 1;
  }).catch((e) => { console.error('plaster ' + k + ': ' + e.message); });
  load('head', asset('head.bin')); load('hand', asset('hand.bin'));
  Object.entries(INSIDE).forEach(([k, l]) => { const a = new Float32Array(l.length * 10); l.forEach(([p, q, r0, r1, kind, g], i) => a.set([...p, r0, ...q, r1, kind, g], i * 10)); const vao = gl.createVertexArray(); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, a, gl.STATIC_DRAW); [[0, 4, 0], [1, 4, 16], [2, 2, 32]].forEach(([i, n, o]) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 40, o); gl.vertexAttribDivisor(i, 1); }); gl.bindVertexArray(null); rods[k] = { vao, n: l.length }; });

  /* ---------- the sheets ---------- */
  function resize(S) {
    const s = S || V.S; D = Math.min(s.phone ? 2 : 1.5, s.dpr) * (+V.q.get('scale') || 1); cw = Math.max(2, Math.round(s.w * D)); ch = Math.max(2, Math.round(s.h * D));
    if (cv.width !== cw || cv.height !== ch) { cv.width = cw; cv.height = ch; }
    d1 = Math.min(D, s.phone ? 1.4 : 1); const a = Math.max(2, Math.round(s.w * d1)), b = Math.max(2, Math.round(s.h * d1)); if (a === w1 && b === h1) return; w1 = a; h1 = b;
    Object.values(t).forEach((x) => { (x.tex || []).forEach((q) => gl.deleteTexture(q)); (x.rb || []).forEach((q) => gl.deleteRenderbuffer(q)); gl.deleteFramebuffer(x.fb); });
    const mk = (w, h) => { const x = G.tex(w, h, deep); return { w, h, tex: [x], t: x, fb: G.fbo(x) }; };
    const rb = (w, h, f, at) => { const r = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, r); if (samples > 1) gl.renderbufferStorageMultisample(gl.RENDERBUFFER, samples, f, w, h); else gl.renderbufferStorage(gl.RENDERBUFFER, f, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, at, gl.RENDERBUFFER, r); return r; };
    t = { L: mk(w1, h1), E0: mk(w1, h1), E1: mk(w1, h1), A0: mk(w1 >> 1, h1 >> 1), A1: mk(w1 >> 1, h1 >> 1), Z0: mk(w1, h1), Z1: mk(w1, h1) };
    const m = { w: w1, h: h1, fb: gl.createFramebuffer() }; gl.bindFramebuffer(gl.FRAMEBUFFER, m.fb); m.rb = [rb(w1, h1, F16 ? gl.RGBA16F : gl.RGBA8, gl.COLOR_ATTACHMENT0), rb(w1, h1, gl.DEPTH_COMPONENT24, gl.DEPTH_ATTACHMENT)]; t.M = m;
    for (let i = 0, w = w1, h = h1; i < 6; i++) { w = Math.max(2, w >> 1); h = Math.max(2, h >> 1); t['D' + i] = mk(w, h); if (i < 5) t['U' + i] = mk(w, h); }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); wake = 40; st.fresh = 1;
  }
  const to = (x) => { gl.bindFramebuffer(gl.FRAMEBUFFER, x ? x.fb : null); gl.viewport(0, 0, x ? x.w : cw, x ? x.h : ch); };
  const clear = (x) => { to(x); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | (x === t.M ? gl.DEPTH_BUFFER_BIT : 0)); };
  const adding = (f) => { gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); f(); gl.disable(gl.BLEND); };

  /* the turn of a plaster: round its height, then nodding, then leaning */
  function turn(y, x, z) { const r = Math.PI / 180, a = Math.cos(y * r), b = Math.sin(y * r), c = Math.cos(x * r), d = Math.sin(x * r), e = Math.cos(z * r), f = Math.sin(z * r);
    const m = [a, 0, b, d * b, c, -d * a, -c * b, d, c * a], o = [e * m[0] - f * m[3], e * m[1] - f * m[4], e * m[2] - f * m[5], f * m[0] + e * m[3], f * m[1] + e * m[4], f * m[2] + e * m[5], m[6], m[7], m[8]];
    return new Float32Array([o[0], o[3], o[6], o[1], o[4], o[7], o[2], o[5], o[8]]); }
  const unit = (v) => { const l = Math.hypot(...v) || 1; return v.map((q) => q / l); };

  /* one plaster in one pose: b = { of, yaw, pitch, roll, x, y, s, gain } in stage pixels; lamps from the set */
  function plaster(S, b, lamp, thick) {
    const m = mesh[b.of]; if (!m || b.gain <= 0) return; const j = st.frame, M = turn(b.yaw, b.pitch, b.roll), g = b.gain === undefined ? 1 : b.gain;
    const p = thick ? prog('thick', FILM.meshV, FILM.thickF) : b.mask ? prog('mask', FILM.meshV, FILM.maskF) : prog('mesh', FILM.meshV, FILM.meshF), u = p.use().u; if (b.mask && !thick) gl.uniform3fv(u.COL, b.mask);
    gl.uniformMatrix3fv(u.M, false, M); gl.uniform3fv(u.LO, m.lo); gl.uniform3fv(u.C, MID[b.of]); gl.uniform1f(u.PS, 1 / 60);
    gl.uniform2f(u.AT, b.x, b.y); gl.uniform2f(u.R, S.w, S.h); gl.uniform2f(u.J, ((j * 0.618) % 1 - 0.5) / d1, ((j * 0.414) % 1 - 0.5) / d1);
    gl.uniform4fv(u.CUT, b.cut || CUT[b.of]); gl.uniform1f(u.CW, b.span || SPAN[b.of]); gl.uniform1f(u.S, b.s); gl.uniform1f(u.SZ, m.sz); gl.uniform2f(u.GAIN, ...(thick ? (b.of === 'head' ? [0.055 * g, 0.50 * g] : [0.42 * g, 0.05 * g]) : [g, 0]));
    if (!thick && !b.mask) {
      gl.uniform3fv(u.RD, unit(lamp.rim)); gl.uniform3fv(u.RC, lamp.rimC); gl.uniform3fv(u.QD, unit(lamp.rim2 || [1, 0, -1])); gl.uniform3fv(u.QC, lamp.rim2C || [0, 0, 0]);
      gl.uniform3fv(u.FD, unit(lamp.fill)); gl.uniform3fv(u.FC, lamp.fillC); gl.uniform3fv(u.LP, [lamp.at[0], -lamp.at[1], lamp.at[2]]); gl.uniform3fv(u.LC, lamp.atC); gl.uniform1f(u.LI, lamp.reach); gl.uniform1f(u.LR, lamp.fall || 1.6); gl.uniform4fv(u.LAMP, st.lamp);
    }
    gl.bindVertexArray(m.vao); gl.drawElements(gl.TRIANGLES, m.n, gl.UNSIGNED_SHORT, 0);
    if (thick) {
      /* there is something in both of them */
      const r = rods[b.of], v = prog('rod', FILM.rodV, FILM.rodF).use().u; gl.uniformMatrix3fv(v.M, false, M); gl.uniform3fv(v.C, MID[b.of]); gl.uniform1f(v.S, b.s); gl.uniform1f(v.WG, b.iron === undefined ? 1 : b.iron); gl.uniform1f(v.PS, 1 / 60); gl.uniform2f(v.AT, b.x, b.y); gl.uniform2f(v.R, S.w, S.h); gl.bindVertexArray(r.vao); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, r.n);
    }
    gl.bindVertexArray(null);
  }
  /* the letter, as light */
  function letterLight(S, b, col, mix) { const u = prog('phi', V.VS, FILM.phiF).use().u; G.bind(u.PHI, 0, phi); gl.uniform2f(u.R, S.w, S.h); gl.uniform3f(u.BOX, b.x, b.y, b.s); gl.uniform3fv(u.COL, col); gl.uniform1f(u.MIXU, mix); adding(() => G.full()); }
  /* one cell of a sheet of pictures: middle, size, turn, light */
  const nothing = gl.createVertexArray();
  /* over: it stands before what is there already, and is not added to it */
  function sprite(S, x, cell, at, col, rot, flip, over) { const u = prog('spr', FILM.sprV, FILM.sprF).use().u; G.bind(u.I, 0, x); gl.uniform4fv(u.CELL, cell); gl.uniform4fv(u.AT, at); gl.uniform2f(u.R, S.w, S.h); gl.uniform3fv(u.COL, col); gl.uniform1f(u.ROT, rot || 0); gl.uniform1f(u.FLIP, flip ? 1 : 0); gl.uniform1f(u.OV, over || 0); gl.bindVertexArray(nothing); gl.enable(gl.BLEND); if (over) gl.blendFuncSeparate(gl.ONE, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE); else gl.blendFunc(gl.ONE, gl.ONE); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.disable(gl.BLEND); gl.bindVertexArray(null); }
  const horse = (S, n, at, col, rot, flip, over) => { const k = ((n % 12) + 12) % 12; sprite(S, pic('horse', asset('horse.webp'), { mip: true, clamp: true }), [(k % 4) / 4 + 0.001, Math.floor(k / 4) / 3 + 0.001, 0.248, 0.331], at, col, rot, flip, over); };

  /* what is in L burns itself in: `k` how strongly, `last` how many seconds the eye keeps it */
  function burnIn(S, k, last, kept) { const u = prog('burn', V.VS, FILM.burnF).use().u; to(t.Z1); G.bind(u.L, 0, (kept ? t.E0 : t.L).t); G.bind(u.Z0, 1, t.Z0.t); gl.uniform2f(u.K, k, 0); G.full(); [t.Z0, t.Z1] = [t.Z1, t.Z0]; st.zAt = S.t; st.zLast = last; }
  /* the plasters of this frame into L */
  function things(S, cue, closed) {
    clear(t.M);
    const resolve = (x) => { gl.bindFramebuffer(gl.READ_FRAMEBUFFER, t.M.fb); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, x.fb); gl.blitFramebuffer(0, 0, w1, h1, 0, 0, w1, h1, gl.COLOR_BUFFER_BIT, gl.NEAREST); };
    if (!st.black && cue.things.length) {
      const deep1 = (fn) => { gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); fn(); gl.disable(gl.DEPTH_TEST); };
      if (closed) adding(() => cue.things.forEach((b) => plaster(S, b, cue.lamp, true)));
      /* shadows: how much of each lamp is covered */
      else if (cue.masks) { gl.enable(gl.BLEND); gl.blendEquation(gl.MAX); gl.blendFunc(gl.ONE, gl.ONE); cue.things.forEach((b) => plaster(S, b, cue.lamp, false)); gl.blendEquation(gl.FUNC_ADD); gl.disable(gl.BLEND); }
      /* several exposures on one sheet: each is taken by itself, and the light of all of them is added */
      else if (cue.double) { clear(t.L); cue.things.forEach((b) => { clear(t.M); deep1(() => plaster(S, b, cue.light ? Object.assign({}, cue.lamp, cue.light(b)) : cue.lamp, false)); resolve(t.E1); to(t.L); const u = prog('add', V.VS, FILM.addF).use().u; G.bind(u.I, 0, t.E1.t); adding(() => G.full()); }); return; }
      else deep1(() => cue.things.forEach((b) => { if (b.over) gl.clear(gl.DEPTH_BUFFER_BIT); plaster(S, b, cue.lamp, false); }));
    }
    if (cue.solid && !st.black && !closed) { to(t.M); cue.solid(api, st); }
    resolve(closed ? t.E1 : t.L);
  }
  /* a reel of small frames, taken once of what there is: the head turning, the head close by, the hand reaching, the horse */
  let reelT = null; const RW = 8, RH = 5, CW = 176, CH = 132;
  function reel() {
    if (reelT || !mesh.head || !mesh.hand || !sheets.horse || !sheets.horse.ready) { pic('horse', asset('horse.webp'), { mip: true, clamp: true }); return reelT; }
    const w = RW * CW, h = RH * CH, to2 = { w, h, fb: gl.createFramebuffer() }, rb = [F16 ? gl.RGBA16F : gl.RGBA8, gl.DEPTH_COMPONENT24].map((k, i) => { const r = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, r); if (samples > 1) gl.renderbufferStorageMultisample(gl.RENDERBUFFER, samples, k, w, h); else gl.renderbufferStorage(gl.RENDERBUFFER, k, w, h); gl.bindFramebuffer(gl.FRAMEBUFFER, to2.fb); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, i ? gl.DEPTH_ATTACHMENT : gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, r); return r; });
    const x = G.tex(w, h, deep), fb = G.fbo(x), Z = { w, h }, l0 = st.lamp, lamp = (a) => ({ rim: [-0.8 * a, 0.4, -0.2], rimC: [1.9, 1.9, 1.9], rim2: [0.9 * a, 0.1, 0.1], rim2C: [0.35, 0.35, 0.35], fill: [-0.3 * a, 0.5, 0.8], fillC: [0.22, 0.22, 0.22], at: [0, 0, 1], atC: [0, 0, 0], reach: 1 }); st.lamp = [0, 0, 1, 0];
    to(to2); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST); gl.enable(gl.SCISSOR_TEST);
    for (let j = 0; j < 3; j++) for (let i = 0; i < 8; i++) { gl.scissor(i * CW, h - (j + 1) * CH, CW, CH); const cx = (i + 0.5) * CW, cy = (j + 0.5) * CH; plaster(Z, j === 0 ? { of: 'head', yaw: 135 + i * 45, pitch: 4, roll: 0, x: cx, y: cy + 2, s: 11.2 } : j === 1 ? { of: 'head', yaw: 150 + i * 14, pitch: 8 - i * 2, roll: 6 - i, x: cx, y: cy - 6, s: 23 } : { of: 'hand', yaw: 92 - 2 * i, pitch: 128 - 9 * i, roll: 20 + 2 * i, x: cx - 24 + 3 * i, y: cy + 12, s: 12.6 }, lamp(1), false); }
    gl.disable(gl.SCISSOR_TEST); gl.disable(gl.DEPTH_TEST); for (let i = 0; i < 12; i++) horse(Z, i, [(i % 8 + 0.5) * CW, (3.5 + Math.floor(i / 8)) * CH + 2, CW * 0.98, CW * 0.98 * 0.625], [0.8, 0.8, 0.8]);
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, to2.fb); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, fb); gl.blitFramebuffer(0, 0, w, h, 0, 0, w, h, gl.COLOR_BUFFER_BIT, gl.NEAREST); gl.bindFramebuffer(gl.FRAMEBUFFER, null); rb.forEach((r) => gl.deleteRenderbuffer(r)); gl.deleteFramebuffer(to2.fb); gl.deleteFramebuffer(fb);
    /* the first row is at the top */
    gl.bindTexture(gl.TEXTURE_2D, x); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); st.lamp = l0; reelT = x; wake = 30; return reelT;
  }
  /* a picture of the site as light that is still arriving (see picF). `at` its middle and size, `o` { rot, col, round, edge, amount } */
  function picture(S, q, at, o) {
    const tx = G.picture(q, 0); if (!tx) return; const u = prog('pic', FILM.sprV, FILM.picF).use().u; G.bind(u.I, 0, tx); gl.uniform4fv(u.AT, at); gl.uniform2f(u.R, S.w, S.h); gl.uniform1f(u.ROT, o.rot || 0); gl.uniform2f(u.SZ, at[2], at[3]);
    gl.uniform4f(u.PA, q.gain, q.erosion, q.scatter, q.ceiling); gl.uniform4f(u.PB, o.k === undefined ? q.k : o.k, q.key % 97 * 0.137, st.frame % 911, q.accent); gl.uniform4f(u.PC, o.round ? 1 : 0, q.legible ? 1 : 0, o.edge === undefined ? 0.16 : o.edge, o.amount === undefined ? 1 : o.amount);
    gl.uniform3fv(u.COL, o.col || [0.94, 0.97, 1.02]); gl.uniform3fv(u.NOW, lightOf(clock.p)); const c = q.clip; if (c) { gl.enable(gl.SCISSOR_TEST); gl.scissor(Math.round(c.x * d1), Math.round((S.h - c.y - c.h) * d1), Math.max(0, Math.round(c.w * d1)), Math.max(0, Math.round(c.h * d1))); }
    gl.bindVertexArray(nothing); adding(() => gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)); gl.bindVertexArray(null); if (c) gl.disable(gl.SCISSOR_TEST);
  }
  /* the same as a skin that floats: `fold` 0 flat, 1 crumpled */
  function skin(S, q, at, fold, stir) {
    const tx = G.picture(q, 0); if (!tx) return; const n = 84, u = prog('skin', FILM.skinV, FILM.skinF).use().u; G.bind(u.I, 0, tx); gl.uniform4fv(u.AT, at); gl.uniform2f(u.R, S.w, S.h); gl.uniform2f(u.N, n, n); gl.uniform1f(u.T, st.time); gl.uniform1f(u.CR, fold); gl.uniform4fv(u.ST, stir || [0, 0, 1, 0]); gl.uniform1f(u.SEED, q.key % 97 * 0.137); gl.uniform2f(u.SZ, at[2], at[3]);
    gl.uniform4f(u.PA, q.gain, q.erosion, q.scatter, q.ceiling); gl.uniform4f(u.PB, q.k, q.key % 97 * 0.137, st.frame % 911, q.accent); gl.uniform3f(u.COL, 0.94, 0.97, 1.02); gl.uniform3fv(u.NOW, lightOf(clock.p)); gl.bindVertexArray(nothing); adding(() => gl.drawArraysInstanced(gl.TRIANGLES, 0, 6, n * n)); gl.bindVertexArray(null);
  }
  /* one frame of the sheet; f is how many frames of time go by in it */
  function expose(S, set, f) {
    st.frame++; const cue = set.cue(S, st, f, api), closed = st.closed; cue.keep = cue.keep || 0.88;
    /* a flash: everything is there at once, flat and white, and only the eye keeps it */
    if (st.burst && !closed) { const l = cue.lamp; cue.lamp = Object.assign({}, l, { fill: [0.12, 0.3, 1], fillC: [1.25, 1.25, 1.25] }); things(S, cue, false); to(t.L); if (cue.draw) cue.draw(api, st, f); burnIn(S, 1.5 * st.burst, 14); cue.lamp = l; st.burst = 0; }
    /* light */
    things(S, cue, closed);
    let u; to(t.L);
    if (closed) { u = prog('ray', V.VS, FILM.rayF).use().u; G.bind(u.I, 0, t.E1.t); gl.uniform3fv(u.C0, cue.ray0 || [0.40, 0.40, 0.44]); gl.uniform3fv(u.C1, cue.ray1 || [1.5, 1.5, 1.5]); gl.uniform2f(u.R, S.w, S.h); gl.uniform4f(u.PTR, st.lamp[0], st.lamp[1], st.lamp[2], st.lampOn); G.full(); }
    if (closed && cue.solid && !st.black) { clear(t.M); cue.solid(api, st); gl.bindFramebuffer(gl.READ_FRAMEBUFFER, t.M.fb); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, t.E1.fb); gl.blitFramebuffer(0, 0, w1, h1, 0, 0, w1, h1, gl.COLOR_BUFFER_BIT, gl.NEAREST); to(t.L); u = prog('add', V.VS, FILM.addF).use().u; G.bind(u.I, 0, t.E1.t); adding(() => G.full()); }
    if (cue.draw && !st.black) cue.draw(api, st, f);
    letterLight(S, S.seal, cue.letter.map((v) => v * st.lit), S.u);
    /* what the sheet keeps of it: the lamp in the hand draws a line from where it was to where it is */
    u = prog('keep', V.VS, FILM.keepF).use().u; to(t.E1); G.bind(u.E0, 0, t.E0.t); G.bind(u.L, 1, t.L.t); gl.uniform2f(u.R, S.w, S.h);
    const fast = Math.hypot(st.lamp[0] - st.px, st.lamp[1] - st.py), on = st.lampOn;
    gl.uniform4f(u.K, st.fresh ? 0 : Math.pow(cue.keep, f), Math.pow(cue.paint || 0.965, f), 0.11 * Math.min(f, 3), 0); gl.uniform4f(u.PT, st.px, st.py, st.lamp[0], st.lamp[1]);
    gl.uniform3f(u.PW, 1.5 * cue.unit + 1 / d1, on * (fast > 340 * cue.unit ? 0 : clamp(fast / (26 * cue.unit))) * 0.85 * (cue.streak === undefined ? 1 : cue.streak), 0); gl.uniform1f(u.CLR, st.clear ? 0 : 1); st.clear = 0; G.full(); [t.E0, t.E1] = [t.E1, t.E0]; st.px = st.lamp[0]; st.py = st.lamp[1];
    u = prog('habit', V.VS, FILM.habitF).use().u; to(t.A1); G.bind(u.E, 0, t.E0.t); G.bind(u.A0, 1, t.A0.t); gl.uniform1f(u.K, 1 - Math.pow(1 - (cue.habit || 0.035), f)); G.full(); [t.A0, t.A1] = [t.A1, t.A0];
    /* the light that spreads */
    u = prog('down', V.VS, FILM.downF).use().u; let src = t.E0; for (let i = 0; i < 6; i++) { const q = t['D' + i]; to(q); G.bind(u.I, 0, src.t); gl.uniform2f(u.PX, 1 / src.w, 1 / src.h); gl.uniform1f(u.FIRST, i ? 0 : 1); G.full(); src = q; }
    u = prog('up', V.VS, FILM.upF).use().u; for (let i = 4; i >= 0; i--) { const q = t['U' + i]; to(q); G.bind(u.I, 0, src.t); G.bind(u.J, 1, t['D' + i].t); gl.uniform2f(u.PX, 0.5 / src.w, 0.5 / src.h); gl.uniform1f(u.K, i > 1 ? 0.62 : 0.5); G.full(); src = q; }
    st.fresh = 0; if (st.black) st.black--;
    return cue;
  }

  /* the sheet on the canvas */
  function show(S, set, cue) {
    const p = P['show-' + set.id] || (P['show-' + set.id] = G.prog(V.VS, FILM.common + FILM.show(set.glsl))), u = p.use().u;
    to(null); G.bind(u.E, 0, t.E0.t); G.bind(u.A, 1, t.A0.t); G.bind(u.B, 2, t.U1.t); G.bind(u.F, 3, t.U3.t); G.bind(u.PHI, 4, phi); G.bind(u.WEAR, 5, wear); G.bind(u.GRAIN, 6, grain); G.bind(u.Z, 10, t.Z0.t);
    const tt = title.look(S, Math.max(0.5, st.last || 1), st.since); if (tt) { G.bind(u.TWD, 11, title.tex); gl.uniform4f(u.TB, tt.at.left, tt.at.top, tt.at.width, tt.at.height); gl.uniform3f(u.TT, tt.tr[0], tt.tr[1], cue.titleTrail === undefined ? 0.95 : cue.titleTrail); } else gl.uniform3f(u.TT, 0, 0, 0);
    gl.uniform2f(u.R, S.w, S.h); gl.uniform1f(u.DPX, D); gl.uniform1f(u.HALF, Math.max(1, D / 1.15)); gl.uniform1f(u.UN, cue.unit); gl.uniform1f(u.T, st.time); gl.uniform1f(u.FR, st.frame);
    gl.uniform1f(u.CLO, st.closed ? 1 : 0); gl.uniform1f(u.LID, st.lid); gl.uniform1f(u.GLARE, st.glare); gl.uniform1f(u.MIXU, S.u); gl.uniform1f(u.LEV, st.lev); gl.uniform1f(u.DR, DOORS.indexOf(st.door)); gl.uniform1f(u.DK, st.fk); gl.uniform1f(u.SCR, S.scroll); gl.uniform1f(u.PH, clock.p);
    /* a burnt picture is over sooner than the letter: the flight is run through while it lasts */
    const za = S.t - st.zAt, zk = V.hold || still ? 0 : clamp(1 - za / st.zLast); gl.uniform2f(u.ZK, za < 0.25 ? 0 : clamp((za - 0.25) / st.zLast * 7.4, 0, 7), zk > 0 ? (st.zLast > 8 ? 1 : 0.85) * Math.pow(zk, 1.3) : 0);
    const trc = new Float32Array(57); for (let i = 0; i < 19; i++) { const k = (i + 1) / 19, c = lightOf(clock.then(S.t, 1.2 + 15 * k)); trc.set(c.map((v) => v * 0.72), i * 3); } gl.uniform3fv(u['TRC[0]'], trc);
    gl.uniform3f(u.BOX, S.seal.x, S.seal.y, S.seal.s); gl.uniform2f(u.TRL, st.trail[0], st.trail[1]); gl.uniform1f(u.TRK, (cue.trail === undefined ? 1 : cue.trail) * st.lit); gl.uniform1f(u.LINE, Math.max(0.95 / D, 0.85 * cue.unit));
    gl.uniform3f(u.NOISE, st.seed[0], st.seed[1], 0); gl.uniform2f(u.SH, st.shift[0], st.shift[1]); gl.uniform1f(u.DUST, cue.dust === undefined ? 1 : cue.dust); gl.uniform4f(u.PTR, st.lamp[0], st.lamp[1], st.lampOn, 0);
    const w = cue.words || []; gl.uniform1f(u.WN, Math.min(14, w.length)); if (w.length) { const a = new Float32Array(56); w.slice(0, 14).forEach((r, i) => a.set([r.left, r.top, r.width, r.height], i * 4)); gl.uniform4fv(u['W[0]'], a); if (cue.data) { const b = new Float32Array(56); cue.data.slice(0, 14).forEach((r, i) => b.set(r, i * 4)); gl.uniform4fv(u['WD[0]'], b); } }
    const mk = V.marks().filter((q) => q.k > 0.02 && q.name !== 'seal').slice(0, 5); gl.uniform1f(u.MN, mk.length); if (mk.length) { const a = new Float32Array(20), g = 16 * cue.unit; mk.forEach((q, i) => a.set([q.left - g, q.top - g, q.width + 2 * g, q.height + 2 * g], i * 4)); gl.uniform4fv(u['MK[0]'], a); }
    if (set.uniforms) set.uniforms(gl, u, S, st, api, cue);
    const cm = Coming.sheet(G); if (cm) { G.bind(u.OLD, 12, cm.tex); gl.uniform4f(u.OA, cm.u, cm.go[0], cm.go[1], 1); gl.uniform2f(u.OB, S.seal.x + S.seal.s / 2, S.seal.y + S.seal.s * 0.46); } else gl.uniform4f(u.OA, 0, 0, 0, 0);
    G.full();
  }

  Coming.on = true;
  /* ---------- time ---------- */
  const fpsQ = +(V.q.get('fps') || 0), due = U.held(fpsQ || FPS); let left = 0;
  function frame(S, dt, now) {
    left += dt; if (!w1 || !due(now)) return; const f = clamp(left * FPS, 0.5, 8); left = 0; st.last = f;
    const key = SETS[S.route] ? S.route : '', set = SETS[key];
    st.time = still ? 3 : S.t;
    /* what sets the letter alight: the page opens; and further down, a door is taken, the eye is opened, a track begins */
    if (Coming.old && !Coming.lit) { Coming.lit = true; clock.flash(S.t); }   /* the letter is white before the light has spread */
    if (!st.lit && (Coming.old ? Coming.open : S.t - st.born > 0.45)) { st.lit = 1; clock.flash(S.t); if (!key && !Coming.old) st.burst = 1; st.blink = S.t + 52; }
    if (key !== name) { if (!first) { if (HOLD) wake = 60; else { burnIn(S, 1.4, key ? 4 : 6, true); st.black = 2; clock.flash(S.t); st.blink = S.t + 52; } st.clear = 1; st.glare = still ? 0 : Math.max(st.glare, 0.4); } name = key; st.since = 0; if (set.enter) set.enter(api, st, S); }
    st.since += f / FPS; st.glare *= Math.pow(0.962, f);
    /* the eye: lids come down in three or four frames, and what was seen is still there in its opposite; opened, it is dazzled */
    const n = S.night, shut = S.dark ? n > 0.24 : n > 0.80; if (S.dark !== wasDark) { wasDark = S.dark; }
    st.lid = still || V.hold ? 0 : Math.round((S.dark ? (shut ? 0 : U.smooth(0, 0.2, n)) : (shut ? 0 : U.smooth(0.42, 0.80, n))) * 4) / 4;
    if (shut !== st.closed) { if (HOLD) wake = 60; else { burnIn(S, 1.2, shut ? 7 : 3, true); if (!shut) { clock.flash(S.t); if (!key) st.burst = 1; } st.blink = S.t + 52; } st.closed = shut; st.clear = 1; st.glare = still ? 0 : shut ? 1.7 : 0.8; }
    const np = document.getElementById('aph-np'), tr = np && np.classList.contains('playing') ? np.querySelector('.np-name').textContent : ''; if (tr !== st.track) { st.track = tr; if (tr && !V.hold) { clock.flash(S.t); st.blink = S.t + 52; } }
    /* at rest the eye blinks now and then, and what it had stopped seeing is there again for a while */
    if (!V.hold && !still && S.t > st.blink) { st.blink = S.t + 44 + 20 * rnd(st.frame); clock.flash(S.t, 1.6); if (!key) { st.black = 2; st.burst = 0.6; } }
    if (clock.tick(S.t, shut)) dressLetter(clock.p, shut);
    /* the lamp in the hand follows the pointer, and goes out when it rests */
    const p = S.ptr, age = now - (p.at || -1e9); st.lampOn = p.seen && age < 2600 ? 1 - U.smooth(1600, 2600, age) : 0; if (!st.lampSeen && p.seen) { st.px = p.x; st.py = p.y; st.lampSeen = 1; }
    const un = Math.min(S.h / 900, S.w / 1100) || 1; st.lamp = [p.x, p.y, 92 * Math.max(un, 0.7), st.lampOn * 1.5];
    /* the letter's outlines: behind it when it travels, and at rest where the eye looks */
    const c = S.seal, cx = c.x + c.s / 2, cy = c.y + c.s * 0.46, vx = (cx - (st.sx === undefined ? cx : st.sx)) / f, vy = (cy - (st.sy === undefined ? cy : st.sy)) / f, v = Math.hypot(vx, vy); st.sx = cx; st.sy = cy;
    const dx = p.x - cx, dy = p.y - cy, r = Math.hypot(dx, dy) || 1, live = p.seen && !still ? Math.min(1, r / (c.s * 0.8)) : 0, len = c.s * 0.19, go = v > 3 ? Math.min(3.2, 420 / v) : 0;
    const tx = go ? -vx * go : live ? dx / r * len * (0.35 + live * 0.85) : -len, ty = go ? -vy * go : live ? dy / r * len * (0.35 + live * 0.85) : 0, e = go ? 1 : 1 - Math.pow(0.82, f); st.trail[0] += (tx - st.trail[0]) * e; st.trail[1] += (ty - st.trail[1]) * e;
    if (V.hold && first) st.trail = [tx, ty];
    const snd = A.Sound && A.Sound.level ? A.Sound.level() : { rms: 0 }; st.lev = lerp(st.lev, clamp((snd.rms || 0) * 4), 0.5);
    if (S.focus >= 0 && S.doors[S.focus]) st.door = S.doors[S.focus].id; st.fk = S.focusK;
    st.seed = still ? [11, 37] : [Math.floor(rnd(st.frame * 3.1) * 256), Math.floor(rnd(st.frame * 7.7 + 5) * 256)];
    if (!still && rnd(st.frame * 1.37) > 0.86) st.shift = [Math.floor(rnd(st.frame) * 9) / 9, Math.floor(rnd(st.frame + 40) * 7) / 7];
    /* when time is held for a picture the sheet is given its light at once */
    let cue; if (HOLD && wake > 0) { for (let i = 0; i < 5; i++) cue = expose(S, set, 9); wake = 0; } else cue = expose(S, set, still ? 4 : f);
    if (set.after) set.after(S, st, f, api);
    const u1 = cue.unit.toFixed(3); if (V.shell && V.shell.host.__un !== u1) { V.shell.host.__un = u1; V.shell.host.style.setProperty('--un', u1); }
    show(S, set, cue); st.cue = cue; st.set = set; first = false;
  }
  const api = {
    G, gl, st, frame, resize, plaster, tex, pic, prog, to, sprite, horse, picture, skin, reel, adding, burnIn, S,
    get size() { return { w1, h1, d1, D }; }, sheet: (k) => t[k].t,
    still(x, w, h, S) { if (st.cue) { show(S, st.set, st.cue); x.drawImage(cv, 0, 0, w, h); } },
    /* what it has written on the page goes with it */
    clean() {
      V.find('[data-ghost],[data-edge],[data-t],[style*="--age"],[style*="--off"],[style*="--cut"]').forEach((e) => { ['--age', '--was', '--off', '--cut'].forEach((n) => e.style.removeProperty(n)); ['ghost', 'edge', 't'].forEach((n) => delete e.dataset[n]); ['__aged', '__of', '__t', '__off', '__far', '__cut'].forEach((n) => delete e[n]); });
      if (V.shell) { V.shell.host.style.removeProperty('--un'); delete V.shell.host.__un; }
    },
    destroy() { this.clean(); ended = true; Coming.on = false; Coming.tex = null; Coming.made = null; unlight(); clock.end(); title.end(); Object.values(SETS).forEach((q) => { if (q.leave) q.leave(); }); G.end(); cv.remove(); },
  };
  return api;
}
