/* vesper: one painting, several metres long, and somebody who walks along it with a light.

   Everything on the screen is made in three goes. First a room is painted as it was meant: its true colours, what of it is gold,
   how far it stands up from the ground, how much varnish lies on it, how badly it has cracked. Then one feels over it: which way
   every place of it is turned, and what the cracks hold. Both only where something of the room has changed. Then the light comes
   over that, as often as it moves: old varnish takes the blue out of it, the lamp rakes across the brushwork, gold answers. What
   the lamp has passed over is cleaner for a while. What stands in front of the page (the φ, the doors) hangs on a canvas of its
   own: 30-metals.js. */
const STILL = V.calm;   /* whether everything stands still: asked of the core, never of the browser */
const ROOMS = {};

/* ---------- what every room can call ---------- */
const HEAD = `#version 300 es
precision highp float;precision highp int;precision highp sampler2D;
uniform vec2 uR,uS;          // the target in pixels, the stage in css pixels
uniform float uT,uN,uU;      // the clock (held), the eye (0 open, 1 closed), one design pixel in css pixels
uniform vec4 uC;             // the φ: its middle, its size, how far it has gone to its corner
uniform vec3 uL;             // the lamp
uniform sampler2D uCq,uNz;   // the net of cracks (depth, cup, island), noise
uniform float uCs;           // how large the net is
uniform sampler2D uTr,uWd;   // what the lamp has cleaned, where words stand
uniform float uFa;           // how much is left of what it has cleaned: that fades everywhere at once
#define ss smoothstep
#define PI 3.14159265
float h11(float p){p=fract(p*.1031);p*=p+33.33;p*=p+p;return fract(p);}
float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec2 h22(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}
vec4 nz(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return textureLod(uNz,(i+f+.5)/256.,0.);}
float vn(vec2 p){return nz(p).r;}
float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*nz(p).r;p=mat2(1.6,1.2,-1.2,1.6)*p+7.3;a*=.5;}return s/.9375;}
float lum(vec3 c){return dot(c,vec3(.3,.59,.11));}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float seg(vec2 p,vec2 a,vec2 b){p-=a;b-=a;return length(p-b*clamp(dot(p,b)/dot(b,b),0.,1.));}
vec2 ckat(vec2 p){return ((p+(nz(p*.0041).rg-.5)*70.)/uCs+vec2(3.1,1.7))/1024.;}   // where this place lies in the net
float line(float d,float w){return 1.-ss(w-.6,w+.6,abs(d));}   // d and w in css pixels
float clean(vec2 p){return textureLod(uTr,p/uS,0.).r*uFa;}
`;
/* four numbers between 0 and 1 in one: what is worked out once and kept is kept like that, for every card can write and read it */
const PACK = `
uint pack4(vec4 v){uvec4 u=uvec4(clamp(v,0.,1.)*255.+.5);return u.x|(u.y<<8)|(u.z<<16)|(u.w<<24);}
vec4 open4(uint u){return vec4(uvec4(u,u>>8,u>>16,u>>24)&255u)/255.;}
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
/* a corner of each of the drawing's oblongs: every one is two triangles, and there is nothing to be read for them */
const CORNER = 'int i=gl_VertexID/6,v=gl_VertexID%6;vec2 q=vec2(v==1||v==2||v==4,v==2||v==4||v==5);';
const PATCHES = '#version 300 es\nuniform vec4 uRe[32];uniform vec2 uR;void main(){' + CORNER + 'vec4 r=uRe[i];gl_Position=vec4((r.xy+q*r.zw)/uR*2.-1.,0.,1.);}';   /* oblongs in pixels: place, size */
/* which way every place is turned, from how far it stands up, how light it is (a light stroke is a thick one) and the net of cracks, the
   same one everywhere; with that whatever else the light asks: varnish, light of its own, dirt in the cracks, and the island a place
   lies on */
const RELIEF = HEAD + `
uniform sampler2D uA,uB;uniform float uRl,uCk;   // how much a light stroke stands up, how deep the cracks are
out highp uvec2 oN;
void main(){
  ivec2 i=ivec2(gl_FragCoord.xy),z=ivec2(uR)-1,r=min(i+ivec2(1,0),z),o=max(i-ivec2(0,1),0);float px=uS.x/uR.x;vec2 p=vec2(gl_FragCoord.x,uR.y-gl_FragCoord.y)*px;
  vec4 c=texelFetch(uA,i,0),m=texelFetch(uB,i,0);float ck=m.a*uCk;
  vec2 g=ckat(p)*1024.;vec3 k=texture(uCq,g/1024.).rgb;float kx=texture(uCq,(g+vec2(px/uCs,0))/1024.).g,ky=texture(uCq,(g+vec2(0,px/uCs))/1024.).g;
  float h=m.r*16.+lum(c.rgb)*uRl+k.g*ck*.95;
  vec2 dh=vec2(texelFetch(uB,r,0).r*16.+lum(texelFetch(uA,r,0).rgb)*uRl+kx*ck*.95-h,texelFetch(uB,o,0).r*16.+lum(texelFetch(uA,o,0).rgb)*uRl+ky*ck*.95-h)/px;
  uvec4 e=uvec4(clamp(vec4(m.g,m.b,k.r*ck,(k.b-.5)*ck+.5),0.,1.)*vec4(255.,1023.,127.,127.)+.5);oN=uvec2(packSnorm2x16(normalize(vec3(-dh,1.)).xy),e.x|(e.y<<8)|(e.z<<18)|(e.w<<25));   // (light of its own begins at .5, and eight bits do not have that)
}
`;
/* what is uneven about the light itself, and stays where it is: how the cleaned way is frayed, how the leaf is laid. Once for every
   size of the screen */
const UNEVEN = HEAD + `
out vec4 O;void main(){vec2 p=vec2(gl_FragCoord.x,uR.y-gl_FragCoord.y)*(uS.x/uR.x);O=vec4(((fb(p*.021)-.5)*.42+(vn(p*vec2(.02,.11))-.5)*.16)/.6+.5,nz(p*.012+3.).g,0.,1.);}
`;
/* the light, over whatever has been painted */
const LAMP = HEAD + METAL + `
uniform sampler2D uA,uEv,uBird;uniform highp usampler2D uNo;
uniform float uLi,uLr,uVg,uGn;uniform vec3 uLc,uAb,uAm,uHz;
uniform vec4 uBd;             // under the paint: the bird that is nearest to the lamp, where, which, how much of it is found
out vec4 O;
void main(){
  ivec2 i=ivec2(gl_FragCoord.xy);vec2 q=gl_FragCoord.xy,p=vec2(q.x,uR.y-q.y)*(uS.x/uR.x);
  vec4 c=texelFetch(uA,i,0);uvec2 w=texelFetch(uNo,i,0).rg;vec2 nn=unpackSnorm2x16(w.x),ev0=textureLod(uEv,q/uR,0.).rg;vec3 n=vec3(nn,sqrt(max(1.-dot(nn,nn),0.)));
  vec4 e=vec4(uvec4(w.y,w.y>>8,w.y>>18,w.y>>25)&uvec4(255u,1023u,127u,127u))/vec4(255.,1023.,127.,127.);float mg=e.x,mb=e.y,dirt=e.z,kb=e.w;
  // the lamp
  vec3 l=vec3(uL.xy-p,uL.z);float d=length(l.xy),f=uLi/pow(1.+d*d/(uLr*uLr),1.4),ra=clamp(dot(n,l)/uL.z,0.,2.6);
  float cl=ss(.12,.62,clean(p)+(ev0.r-.5)*.6);
  if(d>330.*uU)mb=max(mb,.5);
  if(uBd.w>0.){vec2 b=(p-uBd.xy)/(104.*uU)+.5;if(b.x>0.&&b.x<1.&&b.y>0.&&b.y<1.){float h=textureLod(uBird,vec2((uBd.z+b.x)/12.,b.y),0.).r*uBd.w*(.8+.3*vn(p*.4));mb=min(mb,max(mb,.5)-min(h,1.)*.5*(1.-c.a)*(1.-clamp((mb-.5)*8.,0.,1.)));}}
  // what lies over the picture
  vec3 P=pow(c.rgb,vec3(2.2)),C=P*uGn;vec2 u=(p/uS-.5)*vec2(1.,1.06);float uu=dot(u,u)*2.,vg=1.-uVg*ss(.16,.86,uu),v=mg*(1.-.86*cl)*(1.+uVg*.7*ss(.2,.9,uu));
  vec3 V=exp(-uAb*v),A=C*V+uHz*v;A*=1.-(.34+.30*clamp(f,0.,1.))*dirt;
  // what only the lamp finds
  float hid=max(.5-mb,0.)*2.,em=max(mb-.5,0.)*2.,fo=clamp(f*1.5,0.,1.);
  A=mix(A,vec3(.80,.74,.62)*(.35+.4*ra),hid*fo*fo*.62);
  vec3 o=A*(uAm*vg+uLc*f*ra*.66);
  // varnish shines on the edges of the cracks and of the paint
  o+=uLc*f*pow(max(dot(n,normalize(normalize(l)+vec3(0,0,1))),0.),60.)*.055*(.4+mg)*(1.-c.a);
  if(c.a>.003){
    // leaf: thin, laid in squares, never quite flat
    vec2 z=(nz(p*.35).rg-.5)*.16+(nz(p*.09+9.).rg-.5)*.13;vec3 ng=normalize(n+vec3(z,0.));
    float ev=.44+.30*(ev0.g-.5)+.18*(kb-.5)+.24*dot(ng.xy,vec2(-.35,-.8));
    vec3 au=leaf(ng,l,f,P,clamp(ev,.05,1.),uLc)*(.55+.45*vg);
    au*=1.-.62*dirt;o=mix(o,au,c.a);
  }
  o+=P*em*2.2+uLc*(.0065*uLi/(1.+pow(d/(uLr*.55),2.)));
  // a grain, so that dark air is never flat
  o=pow(max(o,0.),vec3(1./2.2));o+=(h21(q+fract(uT)*71.)-.5)*.014;
  O=vec4(o,1.);
}
`;
/* from one room to the next: what was on show stays, held, and is taken away in the way of the place it leads to */
const WALK = (way) => HEAD + '#define WAY ' + way + `
uniform sampler2D uA0,uB0,uA1,uB1;uniform float uE;uniform vec2 uV;   // how far, a direction or a place
layout(location=0) out vec4 oC;layout(location=1) out vec4 oM;
void main(){
  vec2 q=gl_FragCoord.xy/uR,p=vec2(q.x,1.-q.y)*uS;vec2 a=q,b=q;float k=0.,edge=0.;
#if WAY==0   // along the wall: the canvas ends, a strip of bare cloth with its nails, the next one begins
    float W=1.12,t=uE*W;vec2 d=vec2(uV.x,-uV.y);a=q+d*t;b=q+d*(t-W);
    float s=abs(d.x)>.5?(d.x>0.?b.x:1.-b.x):(d.y>0.?b.y:1.-b.y);float r=(vn(p.yx*.03+3.)-.5)*.004;k=step(0.,s+r);
    float gap=abs(d.x)>.5?(d.x>0.?1.-a.x:a.x):(d.y>0.?1.-a.y:a.y);edge=(1.-k)*step(gap,0.);
#elif WAY==1   // into the dark of a place
    float z=exp(uE*2.4);vec2 o=vec2(uV.x,1.-uV.y);a=o+(q-o)/z;k=ss(.55,.95,uE);b=o+(q-o)*mix(1.25,1.,uE);
#elif WAY==2   // under the water
    float y=mix(1.18,-.12,uE);float s=(vn(vec2(p.x*.013,uT*.7))-.5)*.05+(vn(vec2(p.x*.05,uT*1.3))-.5)*.014;k=step(y+s,1.-q.y);
    a=q+vec2(0.,-uE*.20);b=q+vec2(0.,(1.-uE)*.10);
#elif WAY==4   // taken by its edge and turned round, so that one sees the back of it
    float asp=uS.x/uS.y,th=.021,D=1.75,an=uE*PI*uV.x,ca=cos(an),sa=sin(an);vec2 s=(p/uS-.5)*vec2(asp,1.)*(1.+.12*sin(uE*PI));
    vec3 o=vec3(0.,0.,-(D+th)),d=vec3(s,D),bx=vec3(asp*.5,.5,th);o.xz=vec2(ca*o.x+sa*o.z,ca*o.z-sa*o.x);d.xz=vec2(ca*d.x+sa*d.z,ca*d.z-sa*d.x);
    vec3 iv=1./(d+1e-6),t0=(-bx-o)*iv,t1=(bx-o)*iv,mn=min(t0,t1),mx=max(t0,t1);float tn=max(max(mn.x,mn.y),mn.z),tf=min(min(mx.x,mx.y),mx.z);
    // the wall it hung on: where it was the plaster has kept its colour
    float pt=fb(p*.011)*.5+vn(p*vec2(.21,.17))*.10,hu=max(abs(s.x)-asp*.5,abs(s.y)-.5);vec3 wl=vec3(.150,.118,.084)*(.45+pt)*mix(1.,.52,ss(-.002,.004,hu+(vn(p*.05)-.5)*.006))*(1.-.65*ss(.0,.9,length(s*vec2(.6,1.))));
    oC=vec4(wl*(1.-.75*ss(.25,.0,abs(s.x)/asp-.5*abs(ca)+.02)*step(tf,tn)),0.);oM=vec4(.5+pt*.03,.2,.5,.3);
    if(tn<tf&&tn>0.){vec3 w=o+d*tn;float fa=.30+.70*abs(ca);
      if(tn==mn.z){vec2 u=vec2(d.z>0.?w.x/asp+.5:.5-w.x/asp,.5-w.y);oC=d.z>0.?textureLod(uA0,u,0.):textureLod(uA1,u,0.);oM=d.z>0.?textureLod(uB0,u,0.):textureLod(uB1,u,0.);oC.rgb*=fa;oM.b=.5+(oM.b-.5)*fa;}
      else{float y=tn==mn.x?w.y:w.x,tc=length(vec2((fract(y*17.)-.5)/17.,w.z*.9))-.0045,li=vn(vec2(y*420.,w.z*90.))*.5+vn(vec2(y*40.,w.z*500.))*.5;oC=vec4(mix(vec3(.34,.27,.185)*(.5+.7*li)*(.5+.5*abs(sa)),vec3(.05,.04,.035),1.-ss(-.0008,.0008,tc)),0.);oM=vec4(.5+(li-.5)*.05,.2,.5,0.);}}
#else   // the paint comes off in its own islands
    vec3 c=textureLod(uCq,ckat(p),0.).rgb;float d=length((p-uV*uS)/uS.y);float t=uE*2.05-d*.72-c.b*.34;k=step(0.,t);
#endif
#if WAY!=4
  vec4 A0=textureLod(uA0,a,0.),B0=textureLod(uB0,a,0.),A1=textureLod(uA1,b,0.),B1=textureLod(uB1,b,0.);
#if WAY==1
  float dk=ss(.1,.6,uE)*(1.-k);A0.rgb*=1.-dk*.96;float up=ss(.55,1.,uE);A1.rgb*=up;
#endif
  oC=mix(A0,A1,k);oM=mix(B0,B1,k);
  if(edge>.5){float th=vn(p*vec2(.9,.12))*.5+vn(p*vec2(.12,.9))*.5;oC=vec4(vec3(.30,.24,.17)*mix(vec3(1.),vec3(.40,.47,.62),uN)*(.55+.7*th),0.);oM=vec4(.5+(th-.5)*.05,.55,.5,0.);}   // (as dark as the room it belongs to)
#endif
}
`;

/* what lies behind something that moves in a room: by day, by night, or both and how far the eye is between them. Its colour comes as light */
const BOTH = `
uniform sampler2D uA0,uB0,uA1,uB1;uniform float uM;
void both(ivec2 i,out vec4 a,out vec4 b){
  if(uM<=0.){a=texelFetch(uA0,i,0);b=texelFetch(uB0,i,0);a.rgb=pow(a.rgb,vec3(2.2));}else if(uM>=1.){a=texelFetch(uA1,i,0);b=texelFetch(uB1,i,0);a.rgb=pow(a.rgb,vec3(2.2));}
  else{vec4 c=texelFetch(uA1,i,0);a=texelFetch(uA0,i,0);a=vec4(mix(pow(a.rgb,vec3(2.2)),pow(c.rgb,vec3(2.2)),uM),mix(a.a,c.a,uM));b=mix(texelFetch(uB0,i,0),texelFetch(uB1,i,0),uM);}
}
`;
/* ---------- canvas, textures, passes ---------- */
/* values into uniforms, by the kind the program has them as, and only those that are not what they were */
const SETS = (gl) => {
  const F = { [gl.FLOAT]: 'uniform1fv', [gl.FLOAT_VEC2]: 'uniform2fv', [gl.FLOAT_VEC3]: 'uniform3fv', [gl.FLOAT_VEC4]: 'uniform4fv' };
  const kinds = (p) => { const m = p.kinds = {}, n = gl.getProgramParameter(p.p, gl.ACTIVE_UNIFORMS) || 0; for (let i = 0; i < n; i++) { const u = gl.getActiveUniform(p.p, i); if (F[u.type]) m[u.name] = F[u.type]; } return m; };
  return (p, o) => {
    const m = p.was || (p.was = {}), k = p.kinds || kinds(p);
    for (const n in o) {
      const v = o[n]; if (v === undefined || !k[n]) continue; let w = m[n];
      if (typeof v === 'number') { if (w !== v) { m[n] = v; gl.uniform1f(p.u[n], v); } continue; }
      if (w) { let same = true; for (let i = 0; i < v.length; i++) if (w[i] !== v[i]) { w[i] = v[i]; same = false; } if (same) continue; } else w = m[n] = Float32Array.from(v);
      gl[k[n]](p.u[n], w);
    }
  };
};
/* the noise everything is made from, the same one in every context: made once, some rows at a time */
const GRAIN = { d: null, * make() { if (GRAIN.d) return; const r = A.rng(11), d = new Uint8Array(256 * 256 * 4); for (let i = 0; i < d.length; i++) { d[i] = r() * 256; if (i % 16384 === 16383) yield; } GRAIN.d = d; } };
/* The net of cracks comes as lines. The islands between them are found here, each with a number of its own, and how far every place is
   from the nearest crack. That is a million places, many times over: it is done beside the page, once, or, where a page has no
   such thing, a few rows at a time */
const ISLES = function* (s, n) {
  const N = n * n, o = new Uint8Array(N * 4), D0 = new Uint16Array(N), id = new Int32Array(N).fill(-1), m = n - 1;
  for (let i = 0; i < N; i++) D0[i] = s[i * 4] > 150 ? 0 : s[i * 4] > 60 ? 6 : 999; yield;
  for (let r = 0; r < 2; r++) {
    for (let y = 0; y < n; y++) { for (let k = 0; k < n; k++) { const i = y * n + k, a = D0[y * n + ((k - 1) & m)] + 3, b = D0[((y - 1) & m) * n + k] + 3, e = D0[((y - 1) & m) * n + ((k - 1) & m)] + 4; let v = D0[i]; if (a < v) v = a; if (b < v) v = b; if (e < v) v = e; D0[i] = v; } if (y % 32 === 0) yield; }
    for (let y = n - 1; y >= 0; y--) { for (let k = n - 1; k >= 0; k--) { const i = y * n + k, a = D0[y * n + ((k + 1) & m)] + 3, b = D0[((y + 1) & m) * n + k] + 3, e = D0[((y + 1) & m) * n + ((k + 1) & m)] + 4; let v = D0[i]; if (a < v) v = a; if (b < v) v = b; if (e < v) v = e; D0[i] = v; } if (y % 32 === 0) yield; }
  }
  const st = new Int32Array(N); let seed = 7, c = 0;
  for (let i = 0; i < N; i++) { if (id[i] >= 0 || s[i * 4] > 60) continue; seed = (seed * 16807) % 2147483647; const v = 1 + seed % 254; let q = 0; st[q++] = i; id[i] = v; while (q) { const j = st[--q], y = j / n | 0, k = j & m, a = y * n + ((k + 1) & m), b = y * n + ((k - 1) & m), e = ((y + 1) & m) * n + k, f = ((y - 1) & m) * n + k; if (id[a] < 0 && s[a * 4] <= 60) { id[a] = v; st[q++] = a; } if (id[b] < 0 && s[b * 4] <= 60) { id[b] = v; st[q++] = b; } if (id[e] < 0 && s[e * 4] <= 60) { id[e] = v; st[q++] = e; } if (id[f] < 0 && s[f * 4] <= 60) { id[f] = v; st[q++] = f; } if (++c % 30000 === 0) yield; } }
  for (let i = 0; i < N; i++) { const d = D0[i] / 3; o[i * 4] = s[i * 4]; o[i * 4 + 1] = Math.round(255 * (1 - Math.exp(-d / 2.6)) * (1 - 0.22 * Math.min(1, d / 16))); o[i * 4 + 2] = id[i] < 0 ? (o[Math.max(0, i - 1) * 4 + 2] || 128) : id[i]; o[i * 4 + 3] = 255; if (i % 30000 === 0) yield; }
  return o;
};
const NETS = { of: null, data: null };
function* cracks() {
  if (NETS.data) return NETS.data;
  if (NETS.of) return yield NETS.of;   /* somebody has asked already */
  let done, un; NETS.of = new Promise((ok) => { done = ok; });
  const src = asset('craq.webp'), beside = () => new Promise((ok, no) => {
    const w = new Worker(un = URL.createObjectURL(new Blob(['const F=' + ISLES + ';onmessage=(e)=>{const b=e.data,n=b.width,x=new OffscreenCanvas(n,n).getContext("2d",{willReadFrequently:true});x.drawImage(b,0,0);const g=F(x.getImageData(0,0,n,n).data,n);let r;do r=g.next();while(!r.done);postMessage(r.value,[r.value.buffer]);};'], { type: 'text/javascript' })));
    w.onmessage = (e) => { w.terminate(); ok(e.data); }; w.onerror = () => { w.terminate(); no(new Error('worker')); }; U.bitmap(src).then((b) => w.postMessage(b, b.close ? [b] : [])).catch(no);
  });
  let d = null; try { d = yield beside(); } catch (_) { d = null; } if (un) URL.revokeObjectURL(un);
  if (!d) { try { const im = yield U.image(src), n = im.width, x = U.ctx(U.canvas(n, n), { willReadFrequently: true }); x.drawImage(im, 0, 0); yield; d = yield* ISLES(x.getImageData(0, 0, n, n).data, n); } catch (_) { d = null; } }
  NETS.data = d; if (!d) NETS.of = null; done(d); return d;
}
/* both contexts want it, and it is four megabytes: it is sent in four goes */
function* netted(gl, unit, t, d) {
  const at = () => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); }; at(); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1024, 1024, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
  for (let y = 0; y < 1024; y += 256) { at(); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, y, 1024, 256, gl.RGBA, gl.UNSIGNED_BYTE, d, y * 4096); yield; }
  at(); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); yield;
}
function Ground(box) {
  const cv = document.createElement('canvas'); box.appendChild(cv);
  const G = V.gl(cv, { alpha: false }); if (!G) { cv.remove(); return null; }
  const gl = G.gl, R = { G, gl, cv, w: 0, h: 0, scale: +(V.q.get('scale') || 1), fresh: false, came: [] };   /* came: the pictures that have come since the last frame */
  R.set = SETS(gl);
  R.noise = G.tex(256, 256, { data: GRAIN.d, repeat: true });
  R.cracks = G.tex(1, 1, { data: new Uint8Array([0, 128, 128, 255]), repeat: true });
  R.cracked = function* (d) { yield* netted(gl, 0, R.cracks, d); R.fresh = true; };
  /* pictures, fetched when they are first wanted and unpacked beside the page; what is not there yet is a dark ground. The largest has twelve
     megabytes: it is sent a band at a time, to a sheet of its own, and changes places with the ground when it is whole */
  const pics = new Map();
  function* sent(q, src, o) {
    const im = yield U.bitmap(src, { pre: o.pre }); if (R.dead) return; const w = im.width || im.naturalWidth, h = im.height || im.naturalHeight, f = o.mono ? gl.RED : gl.RGBA, n = Math.max(64, Math.round(1048576 / (w * (o.mono ? 1 : 4)))); let t = null;
    for (let y = 0; y < h; y += n) {
      gl.activeTexture(gl.TEXTURE0); if (t) gl.bindTexture(gl.TEXTURE_2D, t); else { t = G.tex(w, h, { internal: o.mono ? gl.R8 : gl.RGBA, format: f, repeat: o.repeat }); gl.bindTexture(gl.TEXTURE_2D, t); }
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !!o.pre); gl.pixelStorei(gl.UNPACK_SKIP_ROWS, y); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, y, w, Math.min(n, h - y), f, gl.UNSIGNED_BYTE, im); gl.pixelStorei(gl.UNPACK_SKIP_ROWS, 0); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      yield null; if (R.dead) return;
    }
    if (o.mip) { gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); yield null; if (R.dead) return; }
    if (im.close) im.close(); gl.deleteTexture(q.tex); q.tex = t; R.came.push(q);
  }
  R.pic = (src, o) => {
    let q = pics.get(src); if (q) return q; o = o || {}; gl.activeTexture(gl.TEXTURE0);
    q = { tex: G.tex(1, 1, { data: new Uint8Array(o.empty || [22, 17, 11, 255]) }), ok: false }; pics.set(src, q);
    V.work(sent(q, src, o), V.quiet ? { calm: true } : { now: true }).done.catch(() => { console.error('vesper: a picture is missing'); }).then(() => { q.ok = true; });
    return q;
  };
  /* What a room is painted in is a pair: colour and gold; height, varnish, light (finely: a brushstroke is thin) and cracks (of three depths).
     Its face is which way each place of it is turned, and what it looks like by the lamp. There are as many of both as are needed at a
     time, and they are passed round */
  const all = [], free = { pair: [], face: [] };
  const made = (kind) => {
    gl.activeTexture(gl.TEXTURE0); const t = { kind }; all.push(t);
    if (kind === 'pair') { t.a = G.tex(R.w, R.h); t.b = G.tex(R.w, R.h, { internal: gl.RGB10_A2, type: gl.UNSIGNED_INT_2_10_10_10_REV }); t.f = G.fbo([t.a, t.b]); } else { t.n = G.tex(R.w, R.h, { nearest: true, internal: gl.RG32UI, format: gl.RG_INTEGER, type: gl.UNSIGNED_INT }); t.fn = G.fbo(t.n); t.l = G.tex(R.w, R.h); t.fl = G.fbo(t.l); } return t;
  };
  R.take = (kind) => free[kind].pop() || made(kind); R.give = (t) => { if (t) free[t.kind].push(t); return null; };
  /* an oblong of one picture to a place of another */
  R.copy = (f, i, to, x, y, X, Y, w, h) => { gl.activeTexture(gl.TEXTURE0); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.readBuffer(gl.COLOR_ATTACHMENT0 + i); gl.bindTexture(gl.TEXTURE_2D, to); gl.copyTexSubImage2D(gl.TEXTURE_2D, 0, X, Y, x, y, w, h); };
  /* the same picture, further up by so many pixels: what comes in at the edge is not there yet */
  R.slid = (t, up) => { const q = R.take('pair'), n = R.h - Math.abs(up); if (n > 0) for (const [i, k] of [[0, q.a], [1, q.b]]) R.copy(t.f, i, k, 0, Math.max(0, -up), 0, Math.max(0, up), R.w, n); R.give(t); return q; };
  R.present = (t) => { gl.bindFramebuffer(gl.READ_FRAMEBUFFER, t.fl); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, null); gl.blitFramebuffer(0, 0, R.w, R.h, 0, 0, R.w, R.h, gl.COLOR_BUFFER_BIT, gl.NEAREST); };
  R.even = null;   /* what is uneven about the light itself: UNEVEN */
  R.size = (w, h) => {
    if (w === R.w && h === R.h) return false; R.w = cv.width = w; R.h = cv.height = h; for (const t of all) for (const k in t) if (k !== 'kind') gl[k[0] === 'f' ? 'deleteFramebuffer' : 'deleteTexture'](t[k]); all.length = free.pair.length = free.face.length = 0; gl.activeTexture(gl.TEXTURE0);
    if (R.even) { gl.deleteTexture(R.even.t); gl.deleteFramebuffer(R.even.f); } const W = Math.ceil(w / 2), H = Math.ceil(h / 2), e = G.tex(W, H); R.even = { t: e, f: G.fbo(e), w: W, h: H }; return true;
  };
  const prog = {}; R.prog = (k, fs) => prog[k] || (prog[k] = G.prog(PATCHES, fs));
  R.end = () => { R.dead = true; G.end(); };
  return R;
}
/* What lies behind something that moves in a room is painted by day or by night (shade), and both while the eye is on its way: the other one
   some rows at a time, and nothing changes before all of it is there */
function Both(R, st, shade) {
  const t = [null, null]; let job = null, of = 0;
  const B = {
    n: 0, leave(all) { for (const i of [0, 1]) t[i] = all ? null : R.give(t[i]); job = null; }, there: () => !!(t[0] || t[1]),
    lay(l, T, n) { if (!B.there()) { B.n = n; if (n < 1) t[0] = R.take('pair'); if (n > 0) t[1] = R.take('pair'); } for (const i of [0, 1]) if (t[i] && !(job && of === i)) shade(t[i], l, T, i); },
    /* the eye is to be there: gives how far it is */
    turn(n) {
      if (!B.there()) return n; if (!job && (n < 1 && !t[0] || n > 0 && !t[1])) { of = t[0] ? 1 : 0; t[of] = R.take('pair'); job = R.task([[0, 0, R.w, R.h]], 110); }
      if (job) { const l = R.share(job); if (l.length) shade(t[of], l, st.T, of); if (!job.over) return B.n; job = null; } if (n <= 0 && t[1]) t[1] = R.give(t[1]); if (n >= 1 && t[0]) t[0] = R.give(t[0]); return B.n = n;
    },
    /* everything has gone up by so many pixels: it is moved, and what comes in at its end is painted */
    slide(up, T) {
      const h = Math.min(R.h, Math.abs(up)), l = [[0, up > 0 ? 0 : R.h - h, R.w, h]]; if (up) for (const i of [0, 1]) if (t[i]) { t[i] = R.slid(t[i], up); shade(t[i], l, T, i); }
      if (job && up < 0) { const d = Math.min(job.y, -up); job.y -= d; job.done -= d * R.w; }
    },
    bind(p) { const a = t[0] || t[1], b = t[1] || t[0]; R.bind(p, 'uA0', 0, a.a); R.bind(p, 'uB0', 1, a.b); R.bind(p, 'uA1', 2, b.a); R.bind(p, 'uB1', 3, b.b); R.set(p, { uM: !t[1] ? 0 : !t[0] ? 1 : B.n }); return 4; },
  };
  return B;
}
/* The site's pictures as a room paints them. Each is worked out once, some rows at a time, in whole numbers: what every place of it will be,
   and when its turn comes. m: how far it goes beyond its box; four: four numbers for a place, or two. A picture stays where it was
   painted; whoever moves the ground under it says by how many pixels */
const PLATE = PICS_ => HEAD + PACK + PICS_ + `
uniform vec2 uOr;   // where on the stage this begins, in pixels: its left edge, its foot
#define AT (vec2(gl_FragCoord.x+uOr.x,uOr.y-gl_FragCoord.y)*(uS.x/uR.x))
`;
function Plates(R, id, fs, m, four, more) {
  const gl = R.gl, S = V.S, all = new Map(), p = R.prog(id, fs), box = { 'uPa[0]': new Float32Array(8), 'uPb[0]': new Float32Array(8), 'uPc[0]': new Float32Array(8), uOr: [0, 0], uR: [0, 0], uS: [0, 0], uCs: 1 }, form = four ? [gl.RGBA32UI, gl.RGBA_INTEGER] : [gl.RG32UI, gl.RG_INTEGER], drop = (q) => { gl.deleteTexture(q.t); gl.deleteFramebuffer(q.f); };
  const made = (w, h, data) => { gl.activeTexture(gl.TEXTURE0); return R.G.tex(w, h, { nearest: true, internal: form[0], format: form[1], type: gl.UNSIGNED_INT, data }); }, nil = made(1, 1, new Uint32Array(4));
  return {
    ready: () => p.there, leave() { all.forEach(drop); all.clear(); },
    /* one dot, before the first of them is there */
    meet() { const t = made(1, 1), q = { t, f: R.G.fbo(t) }, g = R.on(p, q.f); box.uR.fill(1); box.uS.fill(1); R.set(g, box); for (const i of [0, 1]) R.bind(g, 'uPic' + i, 0, R.none); if (more) more(g, 1); R.patches(g, [[0, 0, 1, 1]]); drop(q); },
    /* the picture q, which lies in b: up says how far the ground has gone up since the room was entered. Gives { x, y, w, h, on }: where it is in pixels, whether it is another than the last time */
    of(q, b, cs, up) {
      const k = R.h / S.h, key = [q.version, Math.round(b.w * 10), Math.round(b.h * 10), Math.round(b.x * 10), up === undefined ? Math.round(b.y * 10) : 0, R.w, R.h].join(); let f = all.get(q.id); up = up || 0;
      if (!f || f.key !== key) { if (f) drop(f); const x = Math.floor((b.x - b.w * m) * k), w = Math.ceil((b.x + b.w * (1 + m)) * k) - x, h = Math.ceil(b.h * (1 + 2 * m) * k) + 1, y = Math.floor(R.h - (b.y + b.h * (1 + m)) * k), t = made(w, h); f = { key, x, w, h, foot: y, up, b: [b.x, b.y, b.w, b.h], t, f: R.G.fbo(t), k: -1, job: R.task([[0, 0, w, h]], 60) }; all.set(q.id, f); }
      if (f.job && p.there) {
        const l = R.share(f.job), g = R.on(p, f.f), pic = R.G.picture(q, 0, { mono: true }); gl.viewport(0, 0, f.w, f.h); box['uPa[0]'].set(f.b); box['uPb[0]'].set([1, 0, (q.key % 997) / 997, q.accent]); box['uPc[0]'].set([q.gain, q.erosion, q.scatter, q.ceiling]); box.uOr[0] = f.x; box.uOr[1] = R.h - f.foot; box.uR[0] = f.w; box.uR[1] = f.h; box.uS[0] = f.w / k; box.uS[1] = f.h / k; box.uCs = cs;
        R.set(g, box); R.bind(g, 'uPic0', 0, pic); R.bind(g, 'uPic1', 0, pic); if (more) more(g, 1); R.patches(g, l); if (f.job.over) f.job = null; f.k = -1;
      }
      f.y = f.foot + up - f.up; return f;
    },
    /* those that are gone: f is told where they were */
    keep(l, f) { for (const [id, q] of all) if (!l.some((o) => o.id === id)) { f(q); drop(q); all.delete(id); } },
    /* the last two of the site's pictures, for the drawing p: their numbers from unit u on, where they lie, how much of each there is and its seed */
    bind(g, l, u) { const at = box.at || (box.at = new Float32Array(8)), k = box.k || (box.k = new Float32Array(8)); at.fill(0); k.fill(0); for (const i of [0, 1]) { const q = l[i], f = q && all.get(q.id); R.bind(g, 'uPl' + i, u + i, f ? f.t : nil); if (f) { at.set([f.x, f.y, f.w, f.h], i * 4); k[i * 4] = q.k; k[i * 4 + 1] = (q.key % 997) / 997; } } R.set(g, { 'uPo[0]': at, 'uPk[0]': k }); return u + 2; },
  };
}
