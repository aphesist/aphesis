/* the one line. A picture here is a single line wound outwards, never lifted, thick where the picture asks for it and thin
   everywhere else: Mellan cut a face that way in 1649, beginning at the tip of the nose, and so does this one. The
   turns come to lie further apart the further out they are, like a shell's. It is laid straight on whatever place is on show:
   ink where there is paper, pale where there is night, and its last turns run out into the landscape.
   Where the line runs, how it wavers and what of the picture lies under it is worked out once (BAKED) for as long as the picture stays
   where it is, and read from there (KEPT) while it comes, goes, grows brighter, wears through and trembles; while it is moved or turned
   everything is worked out at once (WHOLE). WORN is where it is worn through, a quarter as large, and ALONG the line that lies along a ring */
const WOUND = `#version 300 es
precision highp float;precision highp int;
#ifdef BAKED
layout(location=0) out vec4 O;layout(location=1) out vec4 O1;
#else
out vec4 O;
#endif
uniform sampler2D M,K0,K1,K2;uniform vec2 PO,NO,MD,TH;uniform ivec2 KO;uniform vec4 KW;uniform float D,T,NM,CU,FD,RT,EX,KK;uniform vec4 KQ,KT,KS,B,W,H,P,X,CL,CM,NF,LV,RG,CD,CN;uniform vec3 AC;
#define TAU 6.2831853
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n1(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<3;i++){s+=a*n1(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s*1.14;}
float night(vec2 p){return NM<.5?0.:NM<1.5?1.:smoothstep(-NF.w,NF.w,NF.z-distance(p,NF.xy));}
/* W the middle x, y, the distance between the first turns, a seed; CU how that grows on the way out. H where the line begins and how far it has come, where its thin end is lost, how much of the picture's edge is given up.
   P gain, erosion, scatter, ceiling. X how much of the accent, how large the soft shape round a lit figure is, thinnest, turn. LV the darkest and the lightest in the picture, how much its small forms are brought out, how dark round it.
   FD how much of its thinnest is lost on the way out. KQ where there are words: the line runs on under them, thin; KT the same for a stone that is written on (its middle, half its size), and KS, KK for what is said to help, as far as it is out. EX how steep the light is when it is the light that is the line. RG, RT a ring that the line lies along instead (middle, two radii, tilt).
   CM.w below nothing: the line stays outside of that circle. MD how the picture is read by day and at night: 0 its light is the line, 1 its shadow is, 2 it is a drawing already.
   PO where the corner of what is drawn lies; NO the noise goes with the picture, this far; TH the quick waver; KO, KW where what is kept lies */
float turns(float r){return log(1.+CU*r/W.z)/CU;}
float out_(float n){return W.z/CU*(exp(CU*n)-1.);}
/* the way it wears through, at a place on the line */
float worn(vec2 q){return fb((q+NO)*.013+vec2(W.w,T*.05));}
/* what is under the line at the place d from the middle: how far that is from the line (rr, as far from the middle as it is there), its turn n, the light t and the shadow m of the picture, and how near its edge is (ed) */
void under(vec2 d,float r,out float rr,out float b,out vec3 nn,out float t,out float m,out float ed){
  float a=atan(d.y,d.x)/TAU+X.w,n=floor(turns(r)-a+.5)+a;rr=out_(n);b=W.z+CU*rr;nn=n<=.12?vec3(-1.):vec3(n1(vec2(a*r*.045+n*7.3+W.w,n*3.1)),n1(vec2(a*r*.4+n*2.7,n)),n1(vec2(a*r*.4+n*2.7,n+17.5)));
  vec2 q=W.xy+d/max(r,1e-3)*rr,u=(q-B.xy)/B.zw;
  /* the picture has no edge: long before it, and never at the same distance, the line loses its swing */
  float sf=min(B.z,B.w)*H.w;vec2 e=max(1.-min(u,1.-u)*B.zw/sf,0.);float m0=1.-length(e);ed=smoothstep(.0,.72,m0-(fb((q+NO)*.017+W.w)-.42)*1.1*(1.-smoothstep(.55,1.,m0)));
  u=clamp(u,0.,1.);float lod=max(0.,log2(b/B.z*float(textureSize(M,0).x)*.55)),tc=textureLod(M,u,max(lod+1.2,X.y-1.4)).r,mm=textureLod(M,u,X.y).r,w2=clamp((LV.w-.66)/.34,0.,1.),m2=textureLod(M,u,X.y+1.5+.8*w2).r;t=textureLod(M,u,lod).r;
  float lv=max(LV.y-LV.x,.05);t=clamp((t-LV.x)/lv,0.,1.);tc=clamp((tc-LV.x)/lv,0.,1.);t=clamp(t+(t-tc)*LV.z,0.,1.);
  m=max(clamp((mm-LV.x*.75)*2.1,0.,1.),clamp((m2-LV.x*.75)*(1.7+.7*w2),0.,1.)*LV.w);}
float wide(float t,float m,float mode,float thin,float top){
  if(mode<.5)return thin+(top-thin)*pow(t,EX);if(mode<1.5)return thin+(top-thin)*m*pow(max(0.,1.-1.06*t),1.05);return thin+(top-thin)*pow(t,.8);}
/* the line as it is seen, from what is under it */
vec4 ink(vec2 p,float r,float rr,float b,vec3 nn,float t,float m,float ed,float w1){
  /* loose where it is scattered: it shakes along its way */
  float lo=P.z*(.10+.9*smoothstep(.35,1.,r/H.z)),j=(nn.x-.5)*lo*b*.95+dot(nn.yz-.5,TH)*lo*b*.35;m*=clamp(P.x,0.,1.2)*ed;float tn=clamp(t*(EX>1.?min(P.x,1.):P.x),0.,1.)*ed;
  /* worn through where it is eroded: the line goes on, as thin as it can be */
  float er=mix(1.,smoothstep(P.y-.34,P.y-.04,w1),.92);
  float far=1.-smoothstep(.40,1.,r/H.z)*FD,thin=X.z*far,top=min(.96,.12+P.w*1.02);float N=night(p),mode=mix(MD.x,MD.y,step(.5,N)),wd=wide(mode>.5&&mode<1.5?t:tn,m,mode,thin,top);wd=mix(thin,wd,er);
  float gl=X.x*smoothstep(.45,.9,t)*ed;wd=max(wd,gl*.7);if(KQ.z>0.)wd=mix(wd,min(wd,thin*.8),1.-smoothstep(3.,34.,length(max(abs(p-KQ.xy)-KQ.zw,0.))));if(KK>0.)wd=mix(wd,min(wd,thin*.8),KK*(1.-smoothstep(4.,46.,length(max(abs(p-KS.xy)-KS.zw,0.)))));if(KT.z>0.)wd=mix(wd,min(wd,thin*.8),1.-smoothstep(1.,6.,length(max(abs(p-KT.xy)-KT.zw,0.))));
  float s=clamp((wd*b*.5-abs(r-rr-j))*D+.5,0.,1.)*smoothstep(.0,.035,wd);
  /* where it begins and ends: cut across, and the end is a bead */
  s*=clamp((H.y-rr)*D*TAU+.5,0.,1.)*clamp((rr-H.x)*D*TAU+.5,0.,1.);
  if(H.y<H.z*.98){float g=(fract(turns(H.y))-X.w)*TAU;s=max(s,clamp((3.4-distance(p,W.xy+H.y*vec2(cos(g),sin(g))))*D+.5,0.,1.));}
  if(CL.w>0.)s*=clamp((CL.z-distance(p,CL.xy))*CL.w*D+.5,0.,1.);if(CM.w!=0.)s*=clamp((CM.z-distance(p,CM.xy))*CM.w*D+.5,0.,1.);
  vec4 c=mix(CD,CN,N);c.rgb=mix(c.rgb,AC,clamp(gl,0.,1.));float al=s*c.a*mix(.62,1.,smoothstep(.10,.3,wd))*smoothstep(1.,.86,r/H.z);return vec4(c.rgb*al,al);}
#ifdef ALONG
/* a small winding of its own for what is itself a ring: the turns run along the body, and are cut like scales, every other row by half a scale */
vec4 along(vec2 p){
  vec2 v=p-RG.xy,z=RG.zw;float c=cos(RT),s=sin(RT);vec2 q=vec2(v.x*c+v.y*s,v.y*c-v.x*s);float k0=length(q/z),k1=length(q/(z*z)),ds=k0*(k0-1.)/max(k1,1e-6),b=W.z,hf=b*9.;if(abs(ds)>hf)discard;
  float a=atan(q.y/z.y,q.x/z.x),tu=(ds+hf)/b,row=floor(tu-a/TAU+.5),of=(row+a/TAU)*b-hf;vec2 u=(p-B.xy)/B.zw;float t=clamp((textureLod(M,clamp(u,0.,1.),max(0.,log2(b/B.z*float(textureSize(M,0).x)*.8))).r-LV.x)/max(LV.y-LV.x,.05),0.,1.)*step(max(abs(u.x-.5),abs(u.y-.5)),.5);
  float ln=0.;for(int i=0;i<16;i++){float g=a*(float(i)+.5)/16.;ln+=length(z*vec2(sin(g),cos(g)));}ln*=a/16.;float sc=fract(ln/(b*3.1)+.5*mod(row,2.)),gap=smoothstep(0.,.16,sc)*smoothstep(1.,.84,sc);
  float w=pow(t,.8)*(.93-.34*exp(-pow(abs(of/b+1.)/1.4,2.)))*(.42+.58*gap)*clamp(P.x,0.,1.1);w=max(w,(.12*exp(-pow(abs(of/b)/4.6,2.))+.30*exp(-pow(abs(of/b)/2.1,2.))*(.45+.55*gap)));
  float al=clamp((w*b*.5-abs(ds-of))*D+.5,0.,1.)*smoothstep(0.,.03,w)*step(fract(a/TAU+.62),H.w);float N=night(p);vec4 k=mix(CD,CN,N);k.rgb=mix(k.rgb,AC,clamp(X.x*t*1.4,0.,1.));al*=k.a*mix(.62,1.,smoothstep(.10,.3,w));return vec4(k.rgb*al,al);}
#endif
void main(){
#ifdef WORN
  O=vec4(worn((PO+gl_FragCoord.xy*4.)/D));
#else
  vec2 p=vec2(PO.x+gl_FragCoord.x,PO.y-gl_FragCoord.y)/D,d=p-W.xy;
#ifdef ALONG
  O=along(p);
#else
  float r=length(d),rr,b,t,m,ed;vec3 nn;
#ifdef BAKED
  O=O1=vec4(0.);if(r>H.z)return;under(d,r,rr,b,nn,t,m,ed);if(nn.x<0.)return;O=vec4((r-rr)/b+.5,nn.x,nn.y,1.);O1=vec4(t,m,ed,nn.z);
#else
  if(r>H.y+16.||r>H.z||r<H.x-16.)discard;
#ifdef KEPT
  ivec2 c=ivec2(gl_FragCoord.xy)-KO;vec4 g=texelFetch(K0,c,0);if(g.a<.5)discard;vec4 h=texelFetch(K1,c,0);float v=g.r-.5;b=(W.z+CU*r)/(1.+CU*v);rr=r-v*b;
  O=ink(p,r,rr,b,vec3(g.gb,h.a),h.r,h.g,h.b,P.y>.04?textureLod(K2,((W.xy+d/max(r,1e-3)*rr)*D-KW.xy)*KW.zw,0.).r:1.);
#else
  under(d,r,rr,b,nn,t,m,ed);if(nn.x<0.)discard;O=ink(p,r,rr,b,nn,t,m,ed,worn(W.xy+d/max(r,1e-3)*rr));
#endif
#endif
#endif
#endif
}`;

/* where the line begins. The pictures of the descent are always the same: the bridge of the nose, the stone, the hub, the flask, the sun
   (on a screen that is taller than wide two of them are cut another way). The other pictures of the site are known by their
   light: a grid of eight by eight, and the place. A picture nobody knows begins where the eye goes first */
const STARTS = { ouroboros: [0.445, 0.53, 0.606, 0.434], scholar: [0.695, 0.335], tablet: [0.832, 0.6185], fortune: [0.5, 0.5157], veil: [0.455, 0.37], alchemist: [0.685, 0.575, 0.686, 0.649], sky: [0.9, 0.556] };
/* pavements and woodcuts are drawings already: their light is what is printed. Of everything else it is the shadow */
const DRAWN = { fortune: 1, sky: 1 };
/* [the light, u, v, is it a drawing, what must be seen of it in a round window: left, top, right, bottom, how large] */
const KNOWN = [
  ['000204d8001828ea410466a75828525678462129444211372641124421212124', .505, .265, 0, [0, .05, 1, 1], 1.12], ['000015540000377540006584a5548386b9316697bb6057746b71034235950010', .392, .47], ['522222234001aba25002ab9382548b839875231265742119636997abbaabacdd', .689, .42, 0, [.05, .05, .95, .95], 1.1],
  ['32111422221113221211211213431112229412122497431112a5382111651321', .355, .54, 0, [.1, .1, .95, 1], 1.1], ['15010000087a000034aa72003b8a777509a9a584176878711bcba680bddddcc7', .42, .175, 0, [0, 0, 1, .9], 1], ['1200001041056100a1067400986333427b9a7564599a9496598998644bbca764', .545, .277, 0, [0, .08, 1, 1], 1.1],
  ['3223000033b2243235c9331324ab632421633532211102101000002010000010', .745, .27, 0, [.05, 0, .95, 1], 1.08], ['231111113331111136765311446798213657a8214479aa5134758b9634558995', .7, .44, 0, [.14, .1, 1, .96], 1.02], ['12365311357678625668878356798754456aa753476874532564454212312321', .496, .51, 0, [0, 0, 1, 1], 1.3],
  ['100000011002100000172122112877bc00398265894a6053798b727677765567', .463, .26, 1, [.02, .17, 1, .95], 1.03], ['00020001002310010077600138886001299b5467149a53681169736754698336', .43, .157, 1, [.06, .05, 1, .97], 1.03], ['4454444446577475235994444565666444456534434564225732245333233343', .499, .497, 1, [.05, .05, .95, .95], 1.12],
  ['1123311100121126000a311900064119009ec75713add7626b1bb445621dc235', .445, .324], ['00000000000005010500063217357a6313358564074123441620343215214533', .695, .335], ['0000300053126000761483008757750078788775893985878838846611244222', .543, .165, 0, [0, 0, 1, .92], 1.04],
  ['006cc40002bbca0004786620038a8330059653400aa876815dbb9ab52ccccba3', .455, .37, 0, [0, 0, 1, 1], 1.05], ['3334432123223301121111120121122101313994002279810001966001137541', .686, .709], ['5655655465466434545743345375334455636445465345555735556467555575', .873, .535, 1],
  ['00001443000037752001668485659496b94167a8ab7057746c72132214840000', .379, .455], ['0000000300000004049200487ca828dad8374968b31033067210100572100003', .499, .519], ['00009439000281270404a425b5587b2270136761900257859200668997002868', .5, .5]];

function Wound(E) {
  const { G, gl } = E, kinds = new Map(), progs = {}, prog = (k) => progs[k] || (progs[k] = G.prog(V.VS, WOUND.replace('300 es', '300 es\n#define ' + k), { p: 0 }));
  const near = { nearest: true }, TEN = gl && { nearest: true, internal: gl.RGB10_A2, type: gl.UNSIGNED_INT_2_10_10_10_REV }, GREY = gl && { internal: gl.R8, format: gl.RED }, away = (b) => { if (b) { b.tex.forEach((t) => gl.deleteTexture(t)); gl.deleteFramebuffer(b.f); } };
  /* what is in a picture: its darkest and its lightest where there is something, whether it is known, and where it begins */
  const reads = (p) => {
    const c = kinds.get(p.id); if (c && c.key === p.key) return c; if (c) forget(c); const q = { key: p.key, lo: 0.08, hi: 0.92, at: null, drawn: false, body: null, fit: 0 };
    try {
      const n = 64, x = U.ctx(U.canvas(n, n), { willReadFrequently: true }); x.imageSmoothingQuality = 'high'; x.drawImage(p.img, 0, 0, n, n); const d = x.getImageData(0, 0, n, n).data, v = [], g = new Float32Array(64);
      for (let i = 0; i < n * n; i++) { const w = d[i * 4] / 255; if (w > 0.08) v.push(w); g[(i >> 9) * 8 + ((i & 63) >> 3)] += w / 64; }
      v.sort((a, b) => a - b); if (v.length > 40) { q.lo = Math.min(0.16, v[Math.floor(v.length * 0.03)]); q.hi = Math.max(0.42, v[Math.floor(v.length * 0.95)]); }
      let best = 1.05; KNOWN.forEach((k) => { let s = 0; for (let i = 0; i < 64; i++) s += Math.abs(parseInt(k[0][i], 16) - g[i] * 15) / 64; if (s < best) { best = s; q.at = [k[1], k[2]]; q.drawn = !!k[3]; q.body = k[4]; q.fit = k[5]; } });
    } catch (_) { /* a picture from elsewhere cannot be read */ }
    kinds.set(p.id, q); return q;
  };
  const forget = (q) => { away(q.kept); away(q.worn); q.kept = q.worn = null; };
  /* two lists of numbers: are they the same, to a fiftieth of a pixel */
  const same = (a, b) => { for (let i = 0; i < a.length; i++) if (Math.abs(a[i] - b[i]) > 0.02) return false; return true; };
  const col = (at, c) => gl.uniform4f(at, c[0] / 255, c[1] / 255, c[2] / 255, c[3] === undefined ? 1 : c[3]);
  const disc = (at, c) => { const e = c && c[3] > 0 ? c[3] : 0; gl.uniform4f(at, c ? c[0] : 0, c ? c[1] : 0, c ? c[2] - e / 2 : 0, c ? (e ? 1 / (e * E.D) : c[3] || 1) : 0); };
  const E2 = {
    reads,
    /* its programs, before the first picture comes */
    *ahead() { const l = []; for (const k of ['WHOLE', 'BAKED', 'KEPT', 'WORN', 'ALONG']) { l.push(prog(k)); yield; } yield G.compiled; if (gl.isContextLost()) return; const two = [G.tex(1, 1, TEN), G.tex(1, 1, near)], one = [G.tex(1, 1, near)], grey = [G.tex(1, 1, GREY)], on = [one, two, grey].map((tex) => ({ tex, f: G.fbo(tex) })); for (const [i, p] of l.entries()) { G.warm(p, on[[0, 1, 0, 2, 0][i]].f); yield 0; } on.forEach(away); },
    /* where in the picture the line begins, 0..1. Of the pictures of the descent the chamber says it */
    from(p, chamber) { const s = p.kind === 'chamber' && STARTS[chamber]; if (s) return innerHeight > innerWidth * 1.1 && s[2] ? [s[2], s[3]] : [s[0], s[1]]; if (p.kind === 'chamber') return [0.5, 0.5]; return reads(p).at || p.focus || [0.5, 0.4]; },
    /* the picture in a round window: all of what matters in it can be seen, in the middle; and where the line begins */
    round(p, x, y, r) { const q = reads(p), iw = p.img.naturalWidth || p.img.width, ih = p.img.naturalHeight || p.img.height, e = q.body || [0, 0, 1, 1], s = 2 * r * (q.fit || 1.08) / Math.hypot((e[2] - e[0]) * iw, (e[3] - e[1]) * ih), box = { x: x - (e[0] + e[2]) / 2 * iw * s, y: y - (e[1] + e[3]) / 2 * ih * s, w: iw * s, h: ih * s }, f = E2.from(p); return { box, c: [box.x + f[0] * box.w, box.y + f[1] * box.h] }; },
    /* o: { c: middle, b: between the first turns, grow, k how much of it, going, far: where it is lost, day, night: colours [r, g, b, a], paper: how it is read [by day, at night], nf, clip and clip2: circles [x, y, r] that it stays inside of (with a fourth above nothing it fades over so many px before their edge; clip2 with -1: outside of), thin, accent: colour, box, soft, turn, round: how dark round a lit figure, heal: how much of its wear is mended, steep: how steep its light is at night, words: a rectangle to keep clear of, slab: another { x, y, w, h } (its middle, half its size), told: a third, with k how much of it, fade: 0 if it stays as strong to its end, along: [x, y, a, b, tilt] a ring it lies along } */
    draw(p, o, t) {
      if (!p.img || o.k <= 0) return; const B = o.box || p.box, q = reads(p), D = E.D, far = o.far, w = o.along || NONE, fine = o.fine === undefined ? 0.7 : o.fine, round = o.round === undefined ? 0.5 : o.round, soft = o.soft === undefined ? 0.16 : o.soft, worn = p.erosion * (1 - (o.heal || 0));
      /* it is drawn at an even speed along its length, so the turns come quickly at first and slowly at the end */
      const go = Math.pow(U.clamp(o.k), 0.6), from = o.going < 0 ? (1 - o.k) * far : 0, to = o.going < 0 ? far * 1.01 : Math.max(1, go * far * 1.01), a = Math.floor(t * 6) * 0.58;
      /* the part of the page that it can be on, in pixels: all of the line, and what there is of it now */
      let x0 = 0, y0 = 0, x1 = E.W, y1 = E.H; const inside = (x, y, r) => { x0 = Math.max(x0, Math.floor((x - r) * D)); x1 = Math.min(x1, Math.ceil((x + r) * D)); y0 = Math.max(y0, Math.floor((y - r) * D)); y1 = Math.min(y1, Math.ceil((y + r) * D)); };
      inside(o.c[0], o.c[1], far); if (o.clip) inside(o.clip[0], o.clip[1], o.clip[2] + 1); if (o.clip2 && !(o.clip2[3] < 0)) inside(o.clip2[0], o.clip2[1], o.clip2[2] + 1); if (x1 <= x0 || y1 <= y0) return; const box = [x0, y0, x1, y1];
      if (!q.an) q.an = [o.c[0], o.c[1]]; const geo = [o.c[0], o.c[1], o.b, (o.grow || 0) * 1e4, far, (o.turn || 0) * 1e3, B.x, B.y, B.w, B.h, q.lo * 99, q.hi * 99, fine * 9, round * 9, soft * 99, p.version, D * 9, ...box];
      const say = (u, X0, Y0) => {
        gl.uniform2f(u.PO, X0, Y0); gl.uniform2f(u.NO, q.an[0] - o.c[0], q.an[1] - o.c[1]); gl.uniform1f(u.D, D); gl.uniform1f(u.T, t || 0); gl.uniform4f(u.B, B.x, B.y, B.w, B.h); gl.uniform4f(u.W, o.c[0], o.c[1], o.b, (p.key % 97) + 0.5); gl.uniform1f(u.CU, Math.max(1e-4, o.grow || 0)); gl.uniform4f(u.H, from, to, far, o.along ? go : soft);
        gl.uniform4f(u.X, o.accent ? p.accent : 0, Math.max(2, Math.log2((p.img.naturalWidth || p.img.width) / 26)), o.thin === undefined ? 0.09 : o.thin, o.turn || 0); gl.uniform4f(u.LV, q.lo, q.hi, fine, round); gl.uniform1i(u.M, 0);
      };
      let how = o.along ? 'ALONG' : 'WHOLE';
      if (!o.along) {
        /* it stands where it stood in the last drawing (or this is its first): what is under it can be kept */
        if (!(q.kept && same(geo, q.kept.geo)) && (!q.geo || same(geo, q.geo))) {
          const W = x1 - x0, H = y1 - y0; let k = q.kept; if (!k || k.W !== W || k.H !== H) { away(k); const tex = [G.tex(W, H, TEN), G.tex(W, H, near)]; k = q.kept = { tex, f: G.fbo(tex), W, H }; } k.geo = geo;
          const u = prog('BAKED').use().u; G.picture(p, 0, { mono: true }); gl.bindFramebuffer(gl.FRAMEBUFFER, k.f); gl.viewport(0, 0, W, H); gl.disable(gl.BLEND); say(u, x0, y1); G.full();
        }
        if (q.kept && q.kept.geo && same(geo, q.kept.geo)) how = 'KEPT'; q.geo = geo;
        if (how === 'KEPT' && worn > 0.04) {
          const W = Math.ceil((x1 - x0) / 4) + 4, H = Math.ceil((y1 - y0) / 4) + 4; let k = q.worn; if (!k || k.W !== W || k.H !== H) { away(k); const tex = [G.tex(W, H, GREY)]; k = q.worn = { tex, f: G.fbo(tex[0]), W, H }; }
          if (k.t !== t || k.geo !== q.kept.geo) { k.t = t; k.geo = q.kept.geo; const u = prog('WORN').use().u; gl.bindFramebuffer(gl.FRAMEBUFFER, k.f); gl.viewport(0, 0, W, H); gl.disable(gl.BLEND); say(u, x0 - 8, y0 - 8); G.full(); }
        }
      }
      if (!o.along) inside(o.c[0], o.c[1], to + 17); if (x1 <= x0 || y1 <= y0) return;
      const u = prog(how).use().u; gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, E.W, E.H); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.enable(gl.SCISSOR_TEST); gl.scissor(x0, E.H - y1, x1 - x0, y1 - y0); say(u, 0, E.H);
      if (how === 'KEPT') { G.bind(u.K0, 0, q.kept.tex[0]); G.bind(u.K1, 1, q.kept.tex[1]); if (worn > 0.04) { G.bind(u.K2, 2, q.worn.tex[0]); gl.uniform4f(u.KW, box[0] - 8, box[1] - 8, 0.25 / q.worn.W, 0.25 / q.worn.H); } gl.uniform2i(u.KO, box[0], E.H - box[3]); } else G.picture(p, 0, { mono: true });
      gl.uniform2f(u.TH, Math.cos(a), Math.sin(a)); gl.uniform4f(u.RG, w[0], w[1], w[2], w[3]); gl.uniform1f(u.RT, w[4] || 0); gl.uniform1f(u.FD, o.fade === undefined ? 1 : o.fade); gl.uniform1f(u.EX, o.steep || 0.85); const kq = o.words; gl.uniform4f(u.KQ, kq ? kq.left + kq.width / 2 : 0, kq ? kq.top + kq.height / 2 : 0, kq ? kq.width / 2 : 0, kq ? kq.height / 2 : 0); const kt = o.slab; gl.uniform4f(u.KT, kt ? kt.x : 0, kt ? kt.y : 0, kt ? kt.w : 0, kt ? kt.h : 0); const ks = o.told; gl.uniform1f(u.KK, ks ? ks.k : 0); if (ks) gl.uniform4f(u.KS, ks.x, ks.y, ks.w, ks.h); gl.uniform4f(u.P, p.gain, worn, p.scatter, p.ceiling);
      const c = o.accent || WHITE, md = (v) => (v === 1 && q.drawn ? 2 : v); gl.uniform3f(u.AC, c[0] / 255, c[1] / 255, c[2] / 255); col(u.CD, o.day); col(u.CN, o.night); gl.uniform2f(u.MD, md(o.paper[0]), md(o.paper[1])); gl.uniform1f(u.NM, o.nf[0]); gl.uniform4f(u.NF, o.nf[1], o.nf[2], o.nf[3], o.nf[4]); disc(u.CL, o.clip); disc(u.CM, o.clip2);
      G.full(); gl.disable(gl.SCISSOR_TEST); gl.disable(gl.BLEND);
    },
    /* does it tremble or wear at all: if not, there is nothing to draw again while it stands */
    lives: (p) => p.scatter > 0 || p.erosion > 0.04,
    /* those that are no longer there are given up */
    tidy() { for (const [id, q] of kinds) if (!V.pictures.some((p) => p.id === id)) { forget(q); kinds.delete(id); } },
  };
  return E2;
}
