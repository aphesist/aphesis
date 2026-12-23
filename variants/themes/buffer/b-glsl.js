/* what the programs of this world share, and the two passes every picture in it goes through.
   Everything is drawn twice. First as tone, on a small canvas with one texel for each pixel of the grid: how much ink
   by day, how much light by night, how coarse the memory is there, how much its rows slip; and which ink. Then the
   whole of it is reduced to one bit at once, so that a surface, a body and a mark are made of the same pixels and come
   apart in the same way. Rows of these canvases run from the top down, as the page does. */
const HEAD = '#version 300 es\nprecision highp float;precision highp int;precision highp sampler2D;\n';
const LIB = `
uint pcg(uint v){uint s=v*747796405u+2891336453u;uint w=((s>>((s>>28u)+4u))^s)*277803737u;return (w>>22u)^w;}
float hi(ivec2 p){return float(pcg(uint(p.x+32768)+pcg(uint(p.y+32768))))/4294967296.;}
float hj(ivec3 p){return float(pcg(uint(p.x+32768)+pcg(uint(p.y+32768)+pcg(uint(p.z+32768)))))/4294967296.;}
float vn(vec2 p){ivec2 i=ivec2(floor(p));vec2 f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hi(i),hi(i+ivec2(1,0)),f.x),mix(hi(i+ivec2(0,1)),hi(i+ivec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*vn(p);p=mat2(1.6,-1.2,1.2,1.6)*p+7.3;a*=.5;}return s;}
float ss(float a,float b,float x){float t=clamp((x-a)/(b-a),0.,1.);return t*t*(3.-2.*t);}
`;
const FULL = '#version 300 es\nlayout(location=0) in vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';

/* tone to one bit.
   ZA, KA the scene that is there, ZB, KB the one that comes, MX between them; CO how much coarser than itself all is
   (a passage from one place to another: everything is nearly forgotten, then remembered as something else).
   A pixel is as large as the thing is deep. These canvases are twice as fine as the grid: the half step is kept for
   pictures, and there only for the places where something is to be seen; all else begins at one whole cell and goes up to
   thirty-two. A square is taken whole where what is under it asks, on the whole, for that size or a larger one, so the
   sizes tile without a gap. Of a tone: r how much ink by day, g how much light by night, b the size (in eighths, 0 the half
   step), a how loose the rows are; of a kind: r how much of it is black, g how much of it is turned over, b how much of it is being
   looked at: to read a memory is to write it again, so by night that much of it does not fade. */
const BITS = HEAD + LIB + `
uniform sampler2D ZA,ZB,KA,KB,MARK,BN;
uniform vec2 C;uniform float MX,CO,T,SLIP,N,SWEEP,JOLT,GLOW;uniform vec2 AGE;const float PER=9.5;
uniform vec4 Q[32];uniform vec4 QK[32];uniform int QN;uniform vec3 DR[7];
uniform vec3 PAPER,UM,BLACK,INV,PIT;
layout(location=0) out vec4 O;
vec4 tone(ivec2 b,int l){vec4 a=texelFetch(ZA,b,l);return MX<=0.?a:mix(a,texelFetch(ZB,b,l),MX);}
vec4 kind(ivec2 b,int l){vec4 a=texelFetch(KA,b,l);return MX<=0.?a:mix(a,texelFetch(KB,b,l),MX);}
/* how much of the ground may be drawn on at p: 0 where words stand */
float quiet(vec2 p){float q=1.;for(int i=0;i<QN;i++){vec4 r=Q[i];vec2 d=max(r.xy-p,p-r.zw);float e=length(max(d,0.))+min(max(d.x,d.y),0.);q=min(q,1.-QK[i].x*(1.-ss(QK[i].z,QK[i].y,e)));}
  for(int i=0;i<7;i++){if(DR[i].z<=0.)continue;float e=distance(p,DR[i].xy)/DR[i].z;q=min(q,ss(.62,1.,e));}return q;}
float slipOf(int y,float t){int r=y>>1;float b=hj(ivec3(r,int(t),3)),a=hj(ivec3(r,int(t),7))*2.-1.;return b>.9?a*30.:b>.68?a*6.:0.;}
/* the light round a door: white cells, fewer and fewer */
float halo(vec2 p){float q=0.;for(int i=0;i<7;i++){if(DR[i].z<=0.)continue;float e=distance(p,DR[i].xy)/DR[i].z;q=max(q,1.-ss(.42,1.18,e));}return q;}
/* the threshold at a square: blue noise; where the rows are loose the same number is held for a while in some stretches of a row, which makes a dash */
float thr(ivec2 b,int l,float loose){int seg=b.x/14;float d=hj(ivec3(b.y,seg,l));int run=1+int(8.*pow(hj(ivec3(b.y+91,seg,l)),3.));int x=d<.62*ss(.05,.42,loose)?b.x/run+seg*5:b.x;return texelFetch(BN,ivec2(x+29*l,b.y+13*l)&63,0).r*.985+.004;}
void main(){
  ivec2 c=ivec2(gl_FragCoord.xy),ci=ivec2(C)-1,cc=c>>1;
  if(c.x>ci.x||c.y>ci.y){O=vec4(N>.5?PIT:PAPER,1.);return;}
  /* rows slip; what has a half in the last place of its kind holds still */
  float loc=tone(c,0).a,sh=slipOf(cc.y,T)*(.12+1.7*loc+JOLT*2.)*SLIP*step(.1,abs(kind(c,0).a-.5));
  ivec2 s=ivec2(clamp(c.x-2*int(round(sh)),0,ci.x),c.y);
  ivec2 b=s;int l=0;vec4 z=vec4(0.);
  for(int i=6;i>=0;i--){b=s>>i;l=i;z=tone(b,i);if(i==0)break;if(z.b*8.+CO>=float(i)-.02)break;}
  vec2 mid=(vec2(b)+.5)*float(1<<l);
  float q=quiet(mid);
  vec4 k=kind(b,l);
  float th=thr(b,l,z.a),nr=hi(b+l*977),day=step(th,z.r*q),lit=step(th,z.g*q);
  /* by day: ink on paper */
  vec3 ink=nr<k.r?BLACK:nr>1.-k.g?INV:UM,dc=mix(PAPER,ink,day);
  float sp=hj(ivec3(cc,int(T*.04)));if(day<.5){float hl=halo(vec2(cc*2+1));if(hl>0.&&texelFetch(BN,(cc+ivec2(11,37))&63,0).r<hl)dc=vec3(1.);else if(q>.9){if(sp>.99935)dc=BLACK;else if(sp<.0006)dc=UM;}}
  /* by night the refresh has stopped: a bit is there only for as long as it holds, and no two hold equally long. A row
     of light passes, and all that it passes over is written again */
  /* AGE since when the line has been on its way, and the one before it; GLOW how long what it wrote stays pale */
  float y=mid.y/C.y,age=AGE.x-y*SWEEP;if(age<0.)age=max(AGE.y-y*SWEEP,0.);float keep=PER*(.1+1.02*pow(texelFetch(BN,ivec2(b.x*3+17*l,b.y*5+31)&63,0).r,.8));
  if(nr<k.b&&age>.3)age=.3;float on=lit*step(age,keep),f=age/PER;
  vec3 nc=PIT;
  if(on>.5){vec3 u=age<.13?INV:age<GLOW?vec3(.66,.63,1.):f<.22?vec3(.30,.24,1.):age<keep*.8?UM*vec3(1.35,1.6,1.):UM*vec3(.8,.8,.52);nc=nr>1.-k.g?INV*(age<keep*.8?1.:.6):u;}
  else if(lit>.5&&age<keep*1.06)nc=vec3(.05,.03,.2);
  float ry=AGE.x/SWEEP*C.y;if(abs(float(cc.y*2+1)-ry)<2.){nc=mix(nc,INV,step(hj(ivec3(cc.x>>2,int(T),5)),.86));}
  else if(float(c.y)<ry&&float(c.y)>ry-10.&&hj(ivec3(cc.x>>3,cc.y,int(T)))<.3)nc=INV*.62;
  /* the marks, on the same rows */
  ivec2 ms=ivec2(clamp(cc.x-int(round(sh*.2)),0,ci.x>>1),cc.y);vec4 m=texelFetch(MARK,ms,0);
  if(m.a>.5){if(m.b>.5){if(m.g>.5){dc=INV;nc=INV;}else{dc=1.-dc;nc=1.-nc;}}else if(m.r>.5&&m.g>.5){dc=PAPER;nc=PIT;}else if(m.r>.5){dc=BLACK;nc=vec3(.80,.80,.92);}else{dc=UM;nc=vec3(.36,.30,1.);}}
  /* the eye's turn: blocks fall out of the day in the order of the table, the places of the words first */
  ivec2 nb=cc>>4;float nt=texelFetch(BN,nb&63,0).r*.8+.2*texelFetch(BN,(cc>>1)&63,0).r;nt=mix(nt*.16,.12+nt*.88,quiet((vec2(nb)+.5)*32.));
  O=vec4(mix(dc,nc,step(nt,N*1.02-.005)),1.);
}`;
/* the finished page, laid on the canvas the right way up */
const COPY = HEAD + 'uniform sampler2D F;uniform float FH;out vec4 O;void main(){O=vec4(texelFetch(F,ivec2(int(gl_FragCoord.x),int(FH-gl_FragCoord.y)),0).rgb,1.);}';
