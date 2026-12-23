/* film: a sheet that keeps light. Everything the world shows is first light (L), then what the sheet has kept of it (E, which
   forgets slowly), then what the eye has grown used to (A, slower still), and a picture burnt in by a flash (Z). What is there
   now is silver; what the eye still has of a thing that is gone goes through the flight of colours (flight.js), and none of
   that is drawn: it comes out of the difference between those sheets.

     L   the light of one held frame: plasters lit by lamps, the letter, what a screen adds            rgb, and in a the lamp in the hand
     T   how much plaster, bone and iron a ray goes through: the same things, seen with the eye closed
     E   the exposure                                                                                  rgb, and in a what the lamp has painted
     A   the eye's habit
     B   the light that spreads in the sheet (halation, fog)
     Z   the last flash: how bright each place was when it went off

   All of it is held: ten or twelve frames in a second. */
/* chance and slow wandering along one line of time */
const rnd = (x) => U.hash(x, 0.37), drift = (x) => U.noise(x, 0.37);
const FILM = {
  common: `#version 300 es
precision highp float; precision highp sampler2D;
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n1(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*n1(p);p=mat2(.8,.6,-.6,.8)*p*2.03+7.1;a*=.5;}return s;}
/* light through moving water: it gathers where the surface folds it onto itself */
float water(vec2 p,float t){vec3 h=vec3(0.);float a=.4,k=1.;vec2 q=p;for(int i=0;i<7;i++){vec2 d=vec2(cos(a),sin(a))*k;float s=sin(dot(q,d)+t*(.7+.35*k)+a*3.);h+=vec3(d.x*d.x,d.x*d.y,d.y*d.y)*s/(k*k)*.62;a+=2.4;k*=1.19;}
float j=abs((1.+h.x*1.15)*(1.+h.z*1.15)-h.y*h.y*1.32);return clamp(.16/(j+.045)-.16,0.,3.);}
float hi(vec3 c){return max(c.r,max(c.g,c.b));}
float sq(float x){return x*x;}
`,
  /* the plasters */
  meshV: `#version 300 es
layout(location=0) in vec3 p; layout(location=1) in vec4 n;
uniform mat3 M; uniform vec3 LO,C; uniform float SZ,S,PS; uniform vec2 AT,R,J;
out vec3 N,P; out vec2 K; out vec3 O;
vec3 oct(vec2 e){vec3 v=vec3(e,1.-abs(e.x)-abs(e.y));if(v.z<0.)v.xy=(1.-abs(v.yx))*vec2(v.x>=0.?1.:-1.,v.y>=0.?1.:-1.);return normalize(v);}
void main(){O=p*SZ+LO;vec3 w=M*(O-C);float q=1./(1.-w.z*PS);vec2 s=AT+vec2(w.x,-w.y)*S*q;
N=M*oct(n.xy*255./127.-128./127.);P=vec3(s.x,-s.y,w.z*S*q);K=n.zw;vec2 c=(s+J)/R*2.-1.;gl_Position=vec4(c.x,-c.y,-w.z/24.,1.);}`,
  meshF: `
in vec3 N,P,O; in vec2 K; out vec4 o;
uniform vec3 RD,RC,QD,QC,FD,FC,LP,LC; uniform float LR,LI,CW; uniform vec4 LAMP,CUT; uniform vec2 GAIN;
void main(){vec3 n=normalize(N);if(!gl_FrontFacing)n=-n;
float ao=K.x,al=mix(.75,K.y*2.,.55),e=pow(1.-clamp(n.z,0.,1.),2.2);
vec3 c=RC*max(dot(n,RD),0.)*(.22+1.9*e)*pow(ao,.8);
c+=QC*max(dot(n,QD),0.)*(.22+1.9*e)*pow(ao,.8);
c+=FC*pow(max(dot(n,FD)*.8+.2,0.),1.6)*pow(ao,1.9);
vec3 l=LP-P;float r=length(l);c+=LC*max(dot(n,l/r),0.)*pow(LI/r,LR)*mix(ao,1.,.15);
vec3 q=vec3(LAMP.x-P.x,-LAMP.y-P.y,LAMP.z);float d=dot(q.xy,q.xy);
float w=LAMP.w*max(dot(n,normalize(q)),0.)*exp(-d/(LAMP.z*LAMP.z*2.6))*pow(ao,1.4);
float cut=smoothstep(0.,CW,dot(O,CUT.xyz)-CUT.w);
o=vec4(c*al*GAIN.x,w*al)*cut;if(!gl_FrontFacing)o*=.12;}`,
  /* the same as a shadow: only where it is */
  maskF: `
in vec3 N,P,O; in vec2 K; out vec4 o; uniform vec4 CUT; uniform vec3 COL; uniform float CW;
void main(){o=vec4(COL*smoothstep(0.,CW*.7,dot(O,CUT.xyz)-CUT.w),0.);}`,
  /* the same, as thickness: solid, what lies between the first skin and the last (x); hollow, a wall of one thickness, longer
     to go through where it is seen from the side (y) */
  thickF: `
in vec3 N,P,O; in vec2 K; out vec4 o; uniform vec4 CUT; uniform vec2 GAIN; uniform float S,CW;
void main(){float z=P.z/S,c=smoothstep(0.,CW,dot(O,CUT.xyz)-CUT.w),e=abs(normalize(N).z);o=vec4((gl_FrontFacing?z:-z)*GAIN.x*c+GAIN.y*c/max(e,.075),0.,0.,0.);}`,
  /* rods and bones as thickness, round, a bone hollow: each a stroke between two points in the plaster's own space */
  rodV: `#version 300 es
layout(location=0) in vec4 a; layout(location=1) in vec4 b; layout(location=2) in vec2 k;
uniform mat3 M; uniform vec3 C; uniform float S,PS; uniform vec2 AT,R; out vec2 u; out vec3 w; out vec2 vK; out float vS;
vec3 pr(vec3 o){vec3 v=M*(o-C);float g=1./(1.-v.z*PS);return vec3(AT+vec2(v.x,-v.y)*S*g,S*g);}
void main(){vec2 q=vec2(float(gl_VertexID&1)*2.-1.,float(gl_VertexID>>1)*2.-1.);vec3 A=pr(a.xyz),B=pr(b.xyz);vec2 d=B.xy-A.xy;float l=max(length(d),.01);d/=l;vec2 m=vec2(-d.y,d.x);float ra=a.w*A.z,rb=b.w*B.z,mx=max(ra,rb)*1.05;
vec2 s=mix(A.xy,B.xy,q.y*.5+.5)+d*q.y*mx+m*q.x*mx;u=vec2(q.x*mx,dot(s-A.xy,d));w=vec3(l,ra,rb);vec2 c=s/R*2.-1.;gl_Position=vec4(c.x,-c.y,0.,1.);vK=k;vS=S;}`,
  rodF: `
in vec2 u; in vec3 w; in vec2 vK; in float vS; out vec4 o; uniform float WG;
void main(){float l=w.x,t=clamp(u.y/l,0.,1.),r=mix(w.y,w.z,t);if(vK.x>.5)r*=mix(1.,.60,smoothstep(0.,.27,t)*smoothstep(1.,.73,t));
float e=max(max(-u.y,u.y-l),0.),d=length(vec2(u.x,e));if(d>r)discard;float h=2.*sqrt(max(r*r-d*d,0.));
if(vK.x>.5){float i=r*.66*smoothstep(.02,.24,t)*smoothstep(.98,.76,t);h-=.66*2.*sqrt(max(i*i-d*d,0.));h*=.86+.28*n1(u*.5/max(vS/60.,.3));}
o=vec4(0.,h/vS*vK.y*WG,0.,0.);}`,
  /* thickness to light: what lets the ray through stays dark */
  rayF: `
in vec2 uv; out vec4 o; uniform sampler2D I; uniform vec3 C0,C1; uniform vec4 PTR; uniform vec2 R;
void main(){vec4 t=texture(I,uv);float a=max(t.r,0.),b=max(t.g,0.),p=1.-exp(-a*.20),q=1.-exp(-b*1.35);vec2 d=vec2(uv.x,1.-uv.y)*R-PTR.xy;float n=1.+1.3*PTR.w*exp(-dot(d,d)/(PTR.z*PTR.z*3.));
o=vec4((C0*p*(.35+.65*p)+C1*q*(.5+.5*q))*n,0.);}`,
  /* a cell of a sheet of pictures, laid on as light */
  sprV: `#version 300 es
uniform vec4 AT; uniform vec2 R; uniform float ROT; out vec2 q;
void main(){vec2 c=vec2(float(gl_VertexID&1),float(gl_VertexID>>1));q=c;vec2 h=(c-.5)*AT.zw;float a=cos(ROT),b=sin(ROT);vec2 s=(AT.xy+vec2(h.x*a-h.y*b,h.x*b+h.y*a))/R*2.-1.;gl_Position=vec4(s.x,-s.y,0.,1.);}`,
  sprF: `
in vec2 q; out vec4 o; uniform sampler2D I; uniform vec4 CELL; uniform vec3 COL; uniform float FLIP,OV;
void main(){vec2 p=q;if(FLIP>.5)p.x=1.-p.x;float v=texture(I,CELL.xy+p*CELL.zw).r;o=vec4(COL*v,min(v*OV,1.));}`,
  /* the letter as light */
  phiF: `
in vec2 uv; out vec4 o; uniform sampler2D PHI; uniform vec2 R; uniform vec3 BOX; uniform vec3 COL; uniform float MIXU;
void main(){vec2 p=vec2(uv.x,1.-uv.y)*R,q=(p-BOX.xy)/BOX.z;if(q.x<-.2||q.y<-.2||q.x>1.2||q.y>1.2)discard;q=(q+.25)/1.5;
vec2 s=texture(PHI,q).rg;float d=mix(s.r,s.g,MIXU)*BOX.z;float a=smoothstep(1.,-1.,d);o=vec4(COL*a,0.);}`,
  /* what the sheet keeps */
  keepF: `
in vec2 uv; layout(location=0) out vec4 o; uniform sampler2D E0,L; uniform vec4 K,PT; uniform vec3 PW; uniform vec2 R; uniform float CLR;
void main(){vec4 e=texture(E0,uv),l=texture(L,uv);vec2 p=vec2(uv.x,1.-uv.y)*R,a=PT.xy,b=PT.zw-a,q=p-a;
float t=clamp(dot(q,b)/max(dot(b,b),1e-3),0.,1.),d=length(q-b*t);
float st=PW.y*(exp(-d*d/(PW.x*PW.x))+.05*exp(-d/(PW.x*7.)));
vec3 c=mix(l.rgb,e.rgb*CLR,K.x);o=vec4(max(c,vec3(0.)),clamp(e.a*K.y+l.a*K.z+st,0.,3.));}`,
  habitF: `
in vec2 uv; out vec4 o; uniform sampler2D E,A0; uniform float K;
void main(){vec4 e=texture(E,uv);vec3 c=min(e.rgb+vec3(e.a*.7),vec3(1.6));o=vec4(mix(texture(A0,uv).rgb,c,K),1.);}`,
  addF: `
in vec2 uv; out vec4 o; uniform sampler2D I; void main(){o=vec4(texture(I,uv).rgb,0.);}`,
  /* the last world, as the eye still has it: OA how far it has gone, slide (2), and OB where it was looked at */
  was: `
uniform sampler2D OLD; uniform vec4 OA; uniform vec2 OB;
void was(inout Film f){vec2 p=f.p;float u=OA.x,n=fb(p*.0075/UN+4.),n2=fb(p*.035/UN+9.),far=length(p-OB)/length(R),sp=(4.+30.*u)*UN;
/* it is in the eye: it slides, runs a little, and its three layers part */
vec2 q=p-OA.yz-(vec2(n2,fb(p*.035/UN+31.))-.5)*UN*(4.+70.*u*u);
vec3 o=vec3(textureLod(OLD,un(q-vec2(sp,-sp*.35)),1.).r,textureLod(OLD,un(q),1.).g,textureLod(OLD,un(q+vec2(sp,sp*.2)),1.).b);
float l=dot(o,vec3(.30,.55,.15)),e=sat(abs(l-dot(textureLod(OLD,un(q),5.).rgb,vec3(.30,.55,.15)))*2.1);
/* first its opposite, at the same brightness; then the colours an eye goes through, in drifts, and what was faint is further on */
vec3 op=max(vec3(2.05*l)-o,0.)*1.05,c=mix(op,flight(.25+u*4.9+(1.-l)*1.5+(n-.5)*2.7+far*.7)*(.22+l+.5*e)*l*1.4,smoothstep(.0,.20,u+(n2-.5)*.12));
/* each grain goes at its own moment: the faint ones first, and from the letter outwards; the lines last of all */
float h=(texture(GRAIN,(p*DPX/HALF/1.2+17.)/256.).g-.5)*1.7+(texture(GRAIN,(p*DPX/HALF/2.9+91.)/256.).r-.5)*1.1,d=(.10+.32*l+.42*n+.20*far+.12*(n2-.5)+.26*e)*.90,a=smoothstep(.035,-.035,u-d-h*.30)*smoothstep(.05,.20,l);
c*=a*(1.12-.45*u)*(1.-.8*quiet(p,30.*UN));
f.light=f.light*mix(.08,1.,smoothstep(0.,.5,u+.3*(1.-a)))*(1.-.88*a*sat(l*1.4)*(1.-.7*u))+c;f.ghost*=smoothstep(.2,.8,u);
/* the flash itself, going */
f.light+=mix(vec3(1.),vec3(.80,1.,.62),sat(u*14.))*3.4*exp(-u*30.)*(1.2-far*.5);}`,
  /* a flash goes off: how bright everything is, once */
  burnF: `
in vec2 uv; out vec4 o; uniform sampler2D L,Z0; uniform vec2 K;
void main(){vec4 l=texture(L,uv);float v=1.-exp(-hi(l.rgb)*K.x);o=vec4(max(v,texture(Z0,uv).r*K.y),0.,0.,1.);}`,
  /* how light spreads: down to smaller sheets and back */
  downF: `
in vec2 uv; out vec4 o; uniform sampler2D I; uniform vec2 PX; uniform float FIRST;
vec3 g(vec2 q){vec4 c=texture(I,q);return FIRST>.5?c.rgb+vec3(c.a*.6):c.rgb;}
void main(){vec3 c=g(uv)*4.;c+=g(uv+PX*vec2(-1,-1));c+=g(uv+PX*vec2(1,-1));c+=g(uv+PX*vec2(-1,1));c+=g(uv+PX);o=vec4(c/8.,1.);}`,
  upF: `
in vec2 uv; out vec4 o; uniform sampler2D I,J; uniform vec2 PX; uniform float K;
void main(){vec3 c=vec3(0.);c+=texture(I,uv+PX*vec2(-2,0)).rgb;c+=texture(I,uv+PX*vec2(2,0)).rgb;c+=texture(I,uv+PX*vec2(0,-2)).rgb;c+=texture(I,uv+PX*vec2(0,2)).rgb;
c+=2.*(texture(I,uv+PX*vec2(-1,1)).rgb+texture(I,uv+PX*vec2(1,1)).rgb+texture(I,uv+PX*vec2(1,-1)).rgb+texture(I,uv+PX*vec2(-1,-1)).rgb);
o=vec4(texture(J,uv).rgb*(1.-K)+c/12.*K,1.);}`,
};

/* a plaster from its file: how it was packed is in the head of the file (corners guessed from the edge they were found on) */
FILM.mesh = async function (url) {
  const buf = await (await fetch(url)).arrayBuffer(), h = new DataView(buf), nv = h.getUint32(8, true), nf = h.getUint32(12, true), lo = [16, 20, 24].map((o) => h.getFloat32(o, true)), size = h.getFloat32(28, true);
  const b = new Uint8Array(await new Response(new Blob([buf.slice(32)]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer());
  let o = 0; const pl = (n) => { const r = b.subarray(o, o + n); o += n; return r; }, q = [0, 1, 2].map(() => [pl(nv), pl(nv)]), nx = pl(nv), ny = pl(nv), ao = pl(nv), al = pl(nv), ix = [0, 1, 2].map(() => [pl(nf), pl(nf)]);
  const idx = new Uint16Array(nf * 3), pa = new Int32Array(nv), pb = new Int32Array(nv); let hi = -1, seen = 0;
  for (let t = 0; t < nf; t++) {
    for (let j = 0; j < 3; j++) { const i = hi + 1 - (ix[j][0][t] | ix[j][1][t] << 8); idx[t * 3 + j] = i; if (i > hi) hi = i; }
    for (let j = 0; j < 3; j++) { const v = idx[t * 3 + j]; if (v !== seen) continue; const s = []; for (let k = 0; k < 3; k++) { const w = idx[t * 3 + k]; if (w < v) s.push(w); } if (s.length === 2) { pa[v] = s[0]; pb[v] = s[1]; } else if (s.length === 1) pa[v] = pb[v] = s[0]; else pa[v] = pb[v] = v - 1; seen++; }
  }
  const un = (z) => (z & 1 ? -(z + 1) / 2 : z / 2), out = new ArrayBuffer(nv * 12), P = new Uint16Array(out), N = new Uint8Array(out), A8 = new Uint8Array(nv), C8 = new Uint8Array(nv);
  for (let v = 0; v < nv; v++) {
    const a = pa[v], c = pb[v], g = a >= 0;
    for (let j = 0; j < 3; j++) P[v * 6 + j] = (g ? (P[a * 6 + j] + P[c * 6 + j]) >> 1 : 0) + un(q[j][0][v] | q[j][1][v] << 8);
    N[v * 12 + 8] = (g ? (N[a * 12 + 8] + N[c * 12 + 8]) >> 1 : 0) + un(nx[v]); N[v * 12 + 9] = (g ? (N[a * 12 + 9] + N[c * 12 + 9]) >> 1 : 0) + un(ny[v]);
    A8[v] = (g ? (A8[a] + A8[c]) >> 1 : 0) + un(ao[v]); C8[v] = (g ? (C8[a] + C8[c]) >> 1 : 0) + un(al[v]); N[v * 12 + 10] = A8[v] * 255 / 63; N[v * 12 + 11] = C8[v] * 255 / 31;
  }
  return { nv, nf, lo, size, data: out, idx };
};
