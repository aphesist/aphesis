/* vesper: one painting, several metres long, and somebody who walks along it with a light.

   Everything on the screen is made twice. First a room is painted as it was meant: its true colours, what of it is gold,
   how far it stands up from the ground, how much varnish lies on it, how badly it has cracked. Then the light comes over
   that: old varnish takes the blue out of it, the lamp rakes across the brushwork, gold answers. What the lamp has passed
   over is cleaner for a while. All of it is one canvas and one context. */
const STILL = V.calm;   /* whether everything stands still: asked of the core, never of the browser */
const ROOMS = {};

/* ---------- what every room can call ---------- */
const HEAD = `#version 300 es
precision highp float;precision highp int;precision highp sampler2D;
uniform vec2 uR,uS;          // the target in pixels, the stage in css pixels
uniform float uT,uN,uU,uK;   // the clock (held), the eye (0 open, 1 closed), one design pixel in css pixels, how much the room is there
uniform vec4 uC;             // the φ: its middle, its size, how far it has gone to its corner
uniform vec3 uL;             // the lamp
uniform sampler2D uCq,uNz;   // the net of cracks (depth, cup, island), noise
uniform float uCs;           // how large the net is
uniform sampler2D uTr;       // r: what the lamp has cleaned, g: where words stand
#define ss smoothstep
#define PI 3.14159265
float h11(float p){p=fract(p*.1031);p*=p+33.33;p*=p+p;return fract(p);}
float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec2 h22(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}
vec4 nz(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return texture(uNz,(i+f+.5)/256.);}
float vn(vec2 p){return nz(p).r;}
float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*nz(p).r;p=mat2(1.6,1.2,-1.2,1.6)*p+7.3;a*=.5;}return s/.9375;}
float lum(vec3 c){return dot(c,vec3(.3,.59,.11));}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float seg(vec2 p,vec2 a,vec2 b){p-=a;b-=a;return length(p-b*clamp(dot(p,b)/dot(b,b),0.,1.));}
vec2 ckat(vec2 p){return ((p+(nz(p*.0041).rg-.5)*70.)/uCs+vec2(3.1,1.7))/1024.;}   // where this place lies in the net
float line(float d,float w){return 1.-ss(w-.6,w+.6,abs(d));}   // d and w in css pixels
`;
/* a room writes c: true colour, gold; m: height (.5 is the ground, 1 is 16 css pixels up), varnish, light of its own above .5
   and what only the lamp finds below it, cracks */
const SCENE = HEAD + `
layout(location=0) out vec4 oC;layout(location=1) out vec4 oM;
void room(vec2 p,out vec4 c,out vec4 m);
void main(){vec2 p=vec2(gl_FragCoord.x,uR.y-gl_FragCoord.y)*(uS.x/uR.x);vec4 c=vec4(0,0,0,0),m=vec4(.5,1.,.5,1.);room(p,c,m);oC=clamp(c,0.,1.);oM=clamp(m,0.,1.);}
`;
/* leaf metal, seen from straight ahead: n its surface, l the way to the lamp, f how strong the lamp is there */
const METAL = `
vec3 leaf(vec3 n,vec3 l,float f,vec3 tone,float env,vec3 lamp){
  vec3 L=normalize(l),H=normalize(L+vec3(0,0,1));float nh=max(dot(n,H),0.);
  float s=pow(nh,34.)*2.6+pow(nh,7.)*.95,d=max(dot(n,L),0.);
  vec3 lo=tone*tone*vec3(.60,.50,.42),b=env<.6?mix(lo,tone,env/.6):mix(tone,mix(tone,vec3(1.),.40),(env-.6)/.4);
  return b*(.22+.80*env)+tone*lamp*f*(s*1.25+d*.34)+lamp*f*pow(nh,90.)*.9;
}
`;
/* the light, over whatever has been painted */
const LIGHT = HEAD + METAL + `
uniform sampler2D uA,uB;
uniform float uLi,uLr,uVg,uRl,uCk,uGn;uniform vec3 uLc,uAb,uAm,uTone,uHz;
out vec4 O;
void main(){
  vec2 q=gl_FragCoord.xy,uv=q/uR,p=vec2(q.x,uR.y-q.y)*(uS.x/uR.x),e=1./uR;float px=uS.x/uR.x;
  vec4 c=texture(uA,uv),m=texture(uB,uv),cx=texture(uA,uv+vec2(e.x,0)),cy=texture(uA,uv-vec2(0,e.y)),mx=texture(uB,uv+vec2(e.x,0)),my=texture(uB,uv-vec2(0,e.y));
  // the net of cracks: the same one everywhere
  vec2 g=ckat(p)*1024.;vec3 k=texture(uCq,g/1024.).rgb;float kx=texture(uCq,(g+vec2(px/uCs,0))/1024.).g,ky=texture(uCq,(g+vec2(0,px/uCs))/1024.).g;
  float ck=m.a*uCk;
  float h=m.r*16.+lum(c.rgb)*uRl+k.g*ck*.95;
  vec2 dh=vec2(mx.r*16.+lum(cx.rgb)*uRl+kx*ck*.95-h,my.r*16.+lum(cy.rgb)*uRl+ky*ck*.95-h)/px;
  vec3 n=normalize(vec3(-dh,1.));
  // the lamp
  vec3 l=vec3(uL.xy-p,uL.z);float d=length(l.xy),f=uLi/pow(1.+d*d/(uLr*uLr),1.4),ra=clamp(dot(n,l)/uL.z,0.,2.6);
  float tr=texture(uTr,p/uS).r,cl=ss(.12,.62,tr+(fb(p*.021)-.5)*.42+(vn(p*vec2(.02,.11))-.5)*.16);
  // what lies over the picture
  float v=m.g*(1.-.86*cl);vec3 C=pow(c.rgb,vec3(2.2))*uGn;
  vec2 w=(p/uS-.5)*vec2(1.,1.06);float vg=1.-uVg*ss(.16,.86,dot(w,w)*2.);
  v*=1.+uVg*.7*ss(.2,.9,dot(w,w)*2.);
  vec3 V=exp(-uAb*v);
  float dirt=k.r*ck;
  vec3 A=C*V+uHz*v;A*=1.-(.34+.30*clamp(f,0.,1.))*dirt;
  // what only the lamp finds
  float hid=max(.5-m.b,0.)*2.,em=max(m.b-.5,0.)*2.;float fo=clamp(f*1.5,0.,1.);
  A=mix(A,vec3(.80,.74,.62)*(.35+.4*ra),hid*fo*fo*.62);
  vec3 o=A*(uAm*vg+uLc*f*ra*.66);
  // varnish shines on the edges of the cracks and of the paint
  vec3 H=normalize(normalize(l)+vec3(0,0,1));float sp=pow(max(dot(n,H),0.),60.);
  o+=uLc*f*sp*.055*(.4+m.g)*(1.-c.a);
  if(c.a>.003){
    // leaf: thin, laid in squares, never quite flat
    vec2 z=(nz(p*.35).rg-.5)*.16+(nz(p*.09+9.).rg-.5)*.13;vec3 ng=normalize(n+vec3(z,0.));
    float ev=.44+.30*(nz(p*.012+3.).g-.5)+.18*(k.b-.5)*ck+.24*dot(ng.xy,vec2(-.35,-.8));
    vec3 au=leaf(ng,l,f,pow(c.rgb,vec3(2.2)),clamp(ev,.05,1.),uLc)*(.55+.45*vg);
    au*=1.-.62*dirt;o=mix(o,au,c.a);
  }
  o+=pow(c.rgb,vec3(2.2))*em*2.2;
  o+=uLc*(.0065*uLi/(1.+pow(d/(uLr*.55),2.)));
  // a grain, so that dark air is never flat
  o=pow(max(o,0.),vec3(1./2.2));o+=(h21(q+fract(uT)*71.)-.5)*.014;
  O=vec4(o,1.);
}
`;
/* from one room to the next: what was on show stays, held, and is taken away in the way of the place it leads to */
const WALK = HEAD + `
uniform sampler2D uA0,uB0,uA1,uB1;uniform float uM,uE;uniform vec2 uV;   // the way (see WAYS), how far, a direction or a place
layout(location=0) out vec4 oC;layout(location=1) out vec4 oM;
void main(){
  vec2 q=gl_FragCoord.xy/uR,p=vec2(q.x,1.-q.y)*uS;vec2 a=q,b=q;float k=0.,edge=0.;
  if(uM<.5){ // along the wall: the canvas ends, a strip of bare cloth with its nails, the next one begins
    float W=1.12,t=uE*W;vec2 d=vec2(uV.x,-uV.y);a=q+d*t;b=q+d*(t-W);
    float s=abs(d.x)>.5?(d.x>0.?b.x:1.-b.x):(d.y>0.?b.y:1.-b.y);float r=(vn(p.yx*.03+3.)-.5)*.004;k=step(0.,s+r);
    float gap=abs(d.x)>.5?(d.x>0.?1.-a.x:a.x):(d.y>0.?1.-a.y:a.y);edge=(1.-k)*step(gap,0.);
  }else if(uM<1.5){ // into the dark of a place
    float z=exp(uE*2.4);vec2 o=vec2(uV.x,1.-uV.y);a=o+(q-o)/z;k=ss(.55,.95,uE);b=o+(q-o)*mix(1.25,1.,uE);
  }else if(uM<2.5){ // under the water
    float y=mix(1.18,-.12,uE);float s=(vn(vec2(p.x*.013,uT*.7))-.5)*.05+(vn(vec2(p.x*.05,uT*1.3))-.5)*.014;k=step(y+s,1.-q.y);
    a=q+vec2(0.,-uE*.20);b=q+vec2(0.,(1.-uE)*.10);
  }else if(uM>3.5){ // taken by its edge and turned round, so that one sees the back of it
    float asp=uS.x/uS.y,th=.021,D=1.75,an=uE*PI*uV.x,ca=cos(an),sa=sin(an);vec2 s=(p/uS-.5)*vec2(asp,1.)*(1.+.12*sin(uE*PI));
    vec3 o=vec3(0.,0.,-(D+th)),d=vec3(s,D),bx=vec3(asp*.5,.5,th);o.xz=vec2(ca*o.x+sa*o.z,ca*o.z-sa*o.x);d.xz=vec2(ca*d.x+sa*d.z,ca*d.z-sa*d.x);
    vec3 iv=1./(d+1e-6),t0=(-bx-o)*iv,t1=(bx-o)*iv,mn=min(t0,t1),mx=max(t0,t1);float tn=max(max(mn.x,mn.y),mn.z),tf=min(min(mx.x,mx.y),mx.z);
    // the wall it hung on: where it was the plaster has kept its colour
    float pt=fb(p*.011)*.5+vn(p*vec2(.21,.17))*.10,hu=max(abs(s.x)-asp*.5,abs(s.y)-.5);vec3 wl=vec3(.150,.118,.084)*(.45+pt)*mix(1.,.52,ss(-.002,.004,hu+(vn(p*.05)-.5)*.006))*(1.-.65*ss(.0,.9,length(s*vec2(.6,1.))));
    oC=vec4(wl*(1.-.75*ss(.25,.0,abs(s.x)/asp-.5*abs(ca)+.02)*step(tf,tn)),0.);oM=vec4(.5+pt*.03,.2,.5,.3);
    if(tn<tf&&tn>0.){vec3 w=o+d*tn;float fa=.30+.70*abs(ca);
      if(tn==mn.z){vec2 u=vec2(d.z>0.?w.x/asp+.5:.5-w.x/asp,.5-w.y);oC=d.z>0.?texture(uA0,u):texture(uA1,u);oM=d.z>0.?texture(uB0,u):texture(uB1,u);oC.rgb*=fa;oM.b=.5+(oM.b-.5)*fa;}
      else{float y=tn==mn.x?w.y:w.x,tc=length(vec2((fract(y*17.)-.5)/17.,w.z*.9))-.0045,li=vn(vec2(y*420.,w.z*90.))*.5+vn(vec2(y*40.,w.z*500.))*.5;oC=vec4(mix(vec3(.34,.27,.185)*(.5+.7*li)*(.5+.5*abs(sa)),vec3(.05,.04,.035),1.-ss(-.0008,.0008,tc)),0.);oM=vec4(.5+(li-.5)*.05,.2,.5,0.);}}
    return;
  }else{ // the paint comes off in its own islands
    vec3 c=textureLod(uCq,ckat(p),0.).rgb;float d=length((p-uV*uS)/uS.y);float t=uE*2.05-d*.72-c.b*.34;k=step(0.,t);
  }
  vec4 A0=texture(uA0,a),B0=texture(uB0,a),A1=texture(uA1,b),B1=texture(uB1,b);
  if(uM>.5&&uM<1.5){float dk=ss(.1,.6,uE)*(1.-k);A0.rgb*=1.-dk*.96;float up=ss(.55,1.,uE);A1.rgb*=up;oC=k>.5?A1:A0;oM=k>.5?B1:B0;oC=mix(A0,A1,k);oM=mix(B0,B1,k);return;}
  oC=mix(A0,A1,k);oM=mix(B0,B1,k);
  if(edge>.5){float th=vn(p*vec2(.9,.12))*.5+vn(p*vec2(.12,.9))*.5;oC=vec4(vec3(.30,.24,.17)*(.55+.7*th),0.);oM=vec4(.5+(th-.5)*.05,.55,.5,0.);}
}
`;

/* ---------- canvas, textures, passes ---------- */
function Ground(box) {
  const cv = document.createElement('canvas'); box.appendChild(cv);
  const G = V.gl(cv, { alpha: true, premultipliedAlpha: true }); if (!G) { cv.remove(); return null; }
  const gl = G.gl, R = { G, gl, cv, w: 0, h: 0 };
  /* values into uniforms, by what they are */
  R.set = (p, o) => { for (const n in o) { const v = o[n], l = p.u[n]; if (l === null || v === undefined) continue; if (typeof v === 'number') gl.uniform1f(l, v); else if (v.length === 2) gl.uniform2f(l, v[0], v[1]); else if (v.length === 3) gl.uniform3f(l, v[0], v[1], v[2]); else if (v.length === 4) gl.uniform4f(l, v[0], v[1], v[2], v[3]); else gl.uniform1fv(l, v); } };
  /* noise */
  { const r = A.rng(11), d = new Uint8Array(256 * 256 * 4); for (let i = 0; i < d.length; i++) d[i] = r() * 256; R.noise = G.tex(256, 256, { data: d, repeat: true }); }
  R.cracks = G.tex(1, 1, { data: new Uint8Array([0, 128, 128, 255]), repeat: true });
  /* the net of cracks comes as lines; the islands between them are found here, each with a number of its own, and how far
     every place is from the nearest crack */
  const net = (im) => {
    const n = im.width, c = U.canvas(n, n), x = U.ctx(c, { willReadFrequently: true }); x.drawImage(im, 0, 0); const s = x.getImageData(0, 0, n, n).data, N = n * n, o = new Uint8Array(N * 4), D0 = new Uint16Array(N), id = new Int32Array(N).fill(-1), m = n - 1;
    for (let i = 0; i < N; i++) D0[i] = s[i * 4] > 150 ? 0 : s[i * 4] > 60 ? 6 : 999;
    for (let r = 0; r < 2; r++) { for (let y = 0; y < n; y++) for (let k = 0; k < n; k++) { const i = y * n + k, a = D0[y * n + ((k - 1) & m)] + 3, b = D0[((y - 1) & m) * n + k] + 3, e = D0[((y - 1) & m) * n + ((k - 1) & m)] + 4; let v = D0[i]; if (a < v) v = a; if (b < v) v = b; if (e < v) v = e; D0[i] = v; }
      for (let y = n - 1; y >= 0; y--) for (let k = n - 1; k >= 0; k--) { const i = y * n + k, a = D0[y * n + ((k + 1) & m)] + 3, b = D0[((y + 1) & m) * n + k] + 3, e = D0[((y + 1) & m) * n + ((k + 1) & m)] + 4; let v = D0[i]; if (a < v) v = a; if (b < v) v = b; if (e < v) v = e; D0[i] = v; } }
    const st = new Int32Array(N); let seed = 7;
    for (let i = 0; i < N; i++) { if (id[i] >= 0 || s[i * 4] > 60) continue; seed = (seed * 16807) % 2147483647; const v = 1 + seed % 254; let q = 0; st[q++] = i; id[i] = v; while (q) { const j = st[--q], y = j / n | 0, k = j & m, a = [y * n + ((k + 1) & m), y * n + ((k - 1) & m), ((y + 1) & m) * n + k, ((y - 1) & m) * n + k]; for (let u = 0; u < 4; u++) { const t = a[u]; if (id[t] < 0 && s[t * 4] <= 60) { id[t] = v; st[q++] = t; } } } }
    for (let i = 0; i < N; i++) { const d = D0[i] / 3; o[i * 4] = s[i * 4]; o[i * 4 + 1] = Math.round(255 * (1 - Math.exp(-d / 2.6)) * (1 - 0.22 * Math.min(1, d / 16))); o[i * 4 + 2] = id[i] < 0 ? (o[Math.max(0, i - 1) * 4 + 2] || 128) : id[i]; o[i * 4 + 3] = 255; }
    gl.bindTexture(gl.TEXTURE_2D, R.cracks); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, n, n, 0, gl.RGBA, gl.UNSIGNED_BYTE, o); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); R.fresh = true;
  };
  U.image(asset('craq.webp')).then((im) => { if (!R.dead) net(im); }).catch(() => {});
  /* pictures, fetched when they are first wanted; what is not there yet is a dark ground */
  const pics = new Map();
  R.pic = (src, o) => {
    let q = pics.get(src); if (q) return q; o = o || {};
    q = { tex: G.tex(1, 1, { data: new Uint8Array(o.empty || [22, 17, 11, 255]) }), w: 1, h: 1, ok: false }; pics.set(src, q);
    q.wait = U.image(src).then((im) => { if (R.dead) return; gl.bindTexture(gl.TEXTURE_2D, q.tex); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !!o.pre); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); if (o.mip) { gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); } if (o.repeat) { gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT); } q.w = im.width; q.h = im.height; q.ok = true; R.fresh = true; }).catch((e) => { console.error('vesper: a picture is missing'); });
    return q;
  };
  /* what a room is painted into: colour and gold; height, varnish, light, cracks */
  const target = () => { const a = G.tex(R.w, R.h), b = G.tex(R.w, R.h, { internal: gl.RGB10_A2, type: gl.UNSIGNED_INT_2_10_10_10_REV }); return { a, b, f: G.fbo([a, b]) }; };
  const drop = (t) => { if (t) { gl.deleteTexture(t.a); gl.deleteTexture(t.b); gl.deleteFramebuffer(t.f); } };
  R.now = R.old = R.mix = null;
  R.size = (w, h) => { if (w === R.w && h === R.h) return false; R.w = cv.width = w; R.h = cv.height = h; [R.now, R.old, R.mix].forEach(drop); R.now = target(); R.old = target(); R.mix = target(); return true; };
  R.keep = (from) => { const t = R.old; if (from === R.mix) { R.old = R.mix; R.mix = t; } else { R.old = R.now; R.now = t; } };
  const prog = {}; R.prog = (k, fs) => prog[k] || (prog[k] = G.prog(V.VS, fs));
  R.end = () => { R.dead = true; G.end(); };
  return R;
}
