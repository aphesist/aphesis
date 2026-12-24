/* the second hand: not a pen but a print. Black and one red on a warm sheet, the greys only worn black; every edge is
   torn along the thing it is on, as paint comes off steel, and red moves in the blacks, slowly, as it does in a shadow
   one looks at for too long. With the eye closed the same street has only the light of a screen that was left on behind a
   window, a cold blue green, and of one street lamp; the red is far down in the shadow.

   It is printed as a print is, in passes (hand.js runs them), and only where there is something new to print:
     GROUND  the bare sheet, once for a size: what belongs to the page and never moves
     WOBBLE  how far the print is off its place
     WHAT    which kind of thing each point shows, and whether it has to be laid down again
     PIECE   the things themselves, one small program for each kind, each only on its own points
     TONES, STRUNG   the wires (wires.js)
     LAY     all of it put on the sheet, as it lies now    SHEET   and the sheet looked at (sheet.js)
   What PIECE leaves is the colour on a plain sheet, and next to it how much of the bare sheet shows through (`w`), so that
   the grain of the paper stays with the page when a thing moves over it.

     R  the page in points; RS OFF  the part of it that is drawn, how large and where    D  points per px    TK  which drawing this is    CK  a clock that runs in held steps
     NF  how near and how far one sees    CTR  the middle of the glow on the page (px) and its radius (css px)
     FOC  z: where a chimney stands   w: the kind of ground (0 the street, 1 a dark room, 2 plain paper, 3 daylight at the end of a room)
     HO  a hole in the wall, and what is behind it: x y r on    ZF  from how far off a thing is behind the wires of its place, and from where on it is far
     G0 G1 GZ  what the kit has drawn; GZ, how far off everything is, is read with all its digits: on a phone they are not all there unless one asks */
const COMMON = `precision highp float;precision highp int;precision highp sampler2DShadow;
uniform vec2 R,RS,NF,OFF;uniform float D,TK,CK;
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float nl(vec2 p){vec2 i=floor(p),f=p-i;return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float n1(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*n1(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
float fk(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*nl(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.3;a*=.52;}return s;}
float stp(float q,float t){return smoothstep(t-.012,t+.012,q);}
vec3 oct(vec2 e){e=e*2.-1.;vec3 n=vec3(e,1.-abs(e.x)-abs(e.y));if(n.z<0.)n.xy=(1.-abs(n.yx))*vec2(n.x>=0.?1.:-1.,n.y>=0.?1.:-1.);return normalize(n);}
float lin(float d){return 2.*NF.x*NF.y/(NF.y+NF.x-(d*2.-1.)*(NF.y-NF.x));}
ivec2 lim(vec2 p){return ivec2(clamp(p,vec2(0.),RS-1.));}
/* the ground by night is a tube, lit from its middle: r away from there */
vec3 tube(float r){vec3 c=mix(vec3(.17,.43,.46),vec3(.062,.2,.235),smoothstep(0.,.62,r));c=mix(c,vec3(.022,.08,.105),smoothstep(.5,1.2,r));return mix(c,vec3(.009,.03,.043),smoothstep(1.,1.95,r));}
`;

/* the sheet: how light its grain is, how brown where hands have held it, the specks near its edges; and which patch of the print
   a point belongs to. It was not printed in one go: one patch after the other is laid down again, in seven turns */
const GROUND = `${COMMON}out vec4 O;
void main(){vec2 p=gl_FragCoord.xy,sp=vec2(p.x,R.y-p.y),cs=sp/D,uv=sp/R;float edge=max(abs(uv.x-.5),abs(uv.y-.5))*2.,sk=0.;
 vec2 q=cs/6.,i=floor(q);float hh=h1(i);if(hh>.985){float d=length(q-i-.5-(vec2(h1(i+3.),h1(i+5.))-.5)*.6);sk=(1.-smoothstep(.04,.16,d))*smoothstep(.3,1.,edge)*.7;}
 O=vec4((n1(cs*vec2(.7,.1))-.5)*.5+(n1(cs*vec2(.12,.6)+7.)-.5)*.5+.5,smoothstep(.86,1.06,edge+(fb(cs*.006)-.5)*.3),sk,floor(h1(floor((cs+(vec2(n1(cs*.013),n1(cs*.013+77.))-.5)*170.)/88.)+5.)*7.)/255.);}`;

/* A patch is laid down a hair beside where it was, never the whole sheet at once: how far, in both directions, 3.2 px in all.
     TURN  whose turn it is; under 0: all of them */
const WOBBLE = `${COMMON}uniform sampler2D GD;uniform float TURN;out vec4 O;
void main(){vec2 p=gl_FragCoord.xy,q=vec2(p.x,R.y-p.y)/D;float n=floor(texelFetch(GD,ivec2(p),0).a*255.+.5);if(TURN>=0.&&n!=TURN)discard;
 float te=mod(floor((TK+n)/7.),5.)*.37;O=vec4(((vec2(n1(q*.03+te*7.1),n1(q*.03+41.+te*7.1))-.5)*.9+(vec2(n1(q*.31+te*3.),n1(q*.31+19.+te*3.))-.5)*.7)/3.2+.5,0.,1.);}`;

/* how much of the light that comes down falls on P: four looks into the shadows */
const SHADE = `uniform sampler2DShadow SM;uniform mat4 IVP,SVP;
float shade(vec3 P,vec3 n){vec4 q=SVP*vec4(P+n*.35,1.);vec3 s=q.xyz/q.w*.5+.5;if(any(lessThan(s,vec3(0.)))||any(greaterThan(s,vec3(1.))))return 1.;
 float a=0.;vec2 px=1.2/vec2(textureSize(SM,0));for(int i=0;i<4;i++){vec2 o=vec2(float(i&1)*2.-1.,float(i>>1)*2.-1.);a+=textureLod(SM,vec3(s.xy+o*px,s.z-.0012),0.);}return a*.25;}
`;

/* So of a street that stands still a seventh is printed at a time; besides, whatever moves by itself (the kit marks it: 128 more in its
   material) and what was under it when it was printed last (WAS: the last print, see PIECE), and what is never still (KINDS says so: its
   number and 128). KINDS: a kind for each material.
     TURNS  the patches to be printed, a bit for each    SMOKE  where the chimney smokes: a box on the page
   Out comes, as a depth, which kind of thing is to be printed: 1 where nothing is to be done.
   CAST  a place in which shadows move, on the bare wall of the descent and on the post at the gate: whatever is not in the light it was printed
   in (LAST; NOW comes out) is printed again. And a hole opens in that wall (HO; HOW: as it was): what is behind it is not printed at all, but where
   something stood before it a moment ago (a bird that has flown on) */
const WHAT = `${COMMON}uniform highp sampler2D GZ;uniform sampler2D G0,GD,WB,WAS,KINDS;uniform int TURNS;uniform vec4 SMOKE;
#ifdef CAST
${SHADE}uniform sampler2D LAST;uniform vec3 SUN;uniform vec4 HO,HOW;out vec4 NOW;
#endif
void main(){ivec2 ip=ivec2(gl_FragCoord.xy);vec2 p=gl_FragCoord.xy+OFF,sp=vec2(p.x,R.y-p.y);
 ivec2 c=lim(gl_FragCoord.xy+(texelFetch(WB,ivec2(p),0).xy-.5)*3.2*D);vec4 g=texelFetch(G0,c,0);float dz=texelFetch(GZ,c,0).r,mat=floor(g.b*255.+.5),kind=1.;
 int last=int(texelFetch(WAS,ip,0).a*255.+.5);bool sky=dz>.99999,due=(TURNS>>int(texelFetch(GD,ivec2(p),0).a*255.+.5)&1)==1||mat>127.5||(last&4)!=0;
 if(!sky)kind=floor(texelFetch(KINDS,ivec2(mod(mat,128.),0),0).r*255.+.5);else if(all(greaterThan(sp,SMOKE.xy))&&all(lessThan(sp,SMOKE.zw)))due=true;
 if(kind>127.5){kind-=128.;due=true;}
#ifdef CAST
 float now=1.,was=texelFetch(LAST,ip,0).r;if(!sky){vec3 n=oct(g.rg);vec4 q=IVP*vec4((vec2(c)+.5+OFF)/R*2.-1.,dz*2.-1.,1.);now=dot(n,SUN)>0.?shade(q.xyz/q.w,n):0.;}
 if(abs(now-was)>.03)due=true;
 if(HO.w>.5||HOW.w>.5){float z=sky?1e5:lin(dz);if(z>34.){if(HO.w>.5&&length(sp/D-HO.xy)<HO.z*.9)due=(last&3)<2;else if(HOW.w>.5&&length(sp/D-HOW.xy)<HOW.z*.9)due=true;}}
 NOW=vec4(due?now:was);
#endif
 gl_FragDepth=due?kind/64.:1.;}`;

/* the things. One text, made into a program for every kind there is, by day and by night (DARK): what a kind does not need is not
   in its program. The kinds, their materials and their needs:
     LIT  the light that falls on it   AO  and what is taken of it in corners   TEAR  long tears along the thing   FINE  small flakes
     DOTS  pin holes   RIM  how dark the line round it is, where the next thing is behind this one or its face turns
     CRAWL  red moves in its blacks */
const PIECES = [
  ['SKY'],
  ['FLAT', [8, 19, 20, 21, 24, 27, 29, 36], 'FACE'],
  ['METAL', [0], 'FACE LIT AO TEAR FINE DOTS CRAWL', 1],
  ['IRON', [1], 'FACE LIT AO TEAR FINE CRAWL', 0.6],
  ['CABLE', [2], 'FACE LIT FINE'],
  ['PAINT', [3, 18], 'FACE LIT AO TEAR FINE DOTS CRAWL', 0.6],
  ['LEAF', [4], ''],
  ['TILE', [5], 'FACE LIT AO TEAR FINE', 1],
  ['CLAY', [6], 'FACE LIT AO TEAR FINE', 1],
  ['TUBE', [7], 'FACE'],
  ['PLASTER', [9], 'FACE LIT AO TEAR FINE CRAWL', 1],
  ['WALL', [22], 'FACE LIT AO'],
  ['BAKELITE', [23], 'FACE LIT AO FINE'],
  ['FLOOR', [28], 'FACE LIT AO FINE'],
  ['SETS', [30, 31, 32, 33, 34], 'FACE'],
  ['ENAMEL', [35], 'FACE LIT AO FINE'],
  ['EYE', [37], 'FACE'],
];
const PIECE = `${COMMON}${SHADE}uniform highp sampler2D GZ;uniform sampler2D G0,G1,WB;uniform vec3 EYE,SUN,CTR;uniform vec4 FOC,HO;uniform float PX,FAR,HAZE;
uniform vec2 ZF;out vec4 O;
const vec3 K=vec3(.126,.108,.1),B=vec3(.235,.185,.165),M=vec3(.43,.355,.325),Gy=vec3(.64,.565,.525),W=vec3(.8,.745,.71),V=vec3(.905,.865,.835),R1=vec3(.315,.06,.076),R2=vec3(.5,.078,.108),PAP=vec3(.984,.969,.953),AIR=vec3(.86,.8,.775);
#ifdef SETS
/* the wall: its picture and where that lies on the page (px); how far the sets are on, how much is being typed, what goes
   through all of them; and the pointer, which is a magnet */
uniform sampler2D EA;uniform vec4 EB,EP;uniform vec3 EW;
#endif
#ifdef EYE
uniform sampler2D EA;uniform vec4 EB,EP;
#endif
void main(){
 vec2 p=gl_FragCoord.xy+OFF,sp=vec2(p.x,R.y-p.y),cs=sp/D,c=gl_FragCoord.xy+(texelFetch(WB,ivec2(p),0).xy-.5)*3.2*D;ivec2 ic=lim(c);
#ifdef DARK
 float r=length((sp-CTR.xy)/D/CTR.z*vec2(.86,1.));vec3 SHEET=tube(r);
#else
 const vec3 SHEET=PAP;
#endif
 vec4 g=texelFetch(G0,ic,0);float dz=texelFetch(GZ,ic,0).r,z=lin(dz),w=0.;vec3 C=K;
#ifdef SKY
 dz=.9999;
#endif
 vec4 wp=IVP*vec4((c+OFF)/R*2.-1.,dz*2.-1.,1.);vec3 P=wp.xyz/wp.w;
#ifdef SKY
 w=1.;C=vec3(0.);
#if SKY==0
 vec3 dr=normalize(P-EYE);float el=dr.y/max(.05,length(dr.xz)),az=atan(dr.x,-dr.z);
 /* the far roofs reach no higher than this */
 if(el<.05){
  float r1=.008+.032*fb(vec2(az*6.,1.))+.004*nl(vec2(az*110.,2.)),r2=.001+.018*fb(vec2(az*11.,5.))+.008*nl(vec2(az*160.,3.))+.009*h1(vec2(floor(az*150.),1.))*step(.55,h1(vec2(floor(az*150.),4.)));
#ifdef DARK
  if(el<=r1)w=.62;if(el<=r2)w=.36;vec2 lq=vec2(az*150.,el*190.),li=floor(lq);float lh=h1(li+3.);if(lh>.93&&el<r2&&el>-.012){float a=step(length(lq-li-.5),.2)*step(.12,fract(lh*77.+floor(CK*1.3)*.07));C=mix(C,lh>.985?vec3(.8,.14,.18):vec3(.72,.93,.88),a);w*=1.-a;}
#else
  float a=step(el,r1)*.85;C=mix(C,vec3(.915,.872,.85),a);w*=1.-a;a=step(el,r2)*.85;C=mix(C,vec3(.835,.775,.75),a);w*=1.-a;
#endif
 }
 /* one chimney still works */
 float sx=az-FOC.z;if(abs(sx)<.3&&el<.26){float ch=step(abs(sx),.0034)*step(el,.088),a=clamp((el-.088)/.17,0.,1.),cx=a*.075+(fb(vec2(el*13.-CK*.09,4.))-.5)*.07*a,wd=.004+a*.04,sm=(1.-smoothstep(wd*.6,wd,abs(sx-cx)))*step(.088,el)*(1.-a)*step(.42+.22*a,fk(vec2(sx*42.,el*30.-CK*.3)));
  a=max(ch*.9,sm*.55);C*=1.-a;
#ifdef DARK
  w=mix(w,mix(.4,1.5,sm*(1.-ch)),a);}
#else
  C+=vec3(.74,.68,.665)*a;w*=1.-a;}
#endif
#elif SKY==1
#ifdef DARK
 w=.4;
#else
 C=K;w=0.;
#endif
#elif SKY==3
 /* the far end of a long room: whatever is out there is mostly light */
 vec3 dr=normalize(P-EYE);float el=dr.y/max(.05,length(dr.xz)),az=atan(dr.x,-dr.z);
#ifdef DARK
 C=mix(vec3(.5,.84,.83),vec3(.3,.62,.64),smoothstep(-.02,.16,abs(el-.02)));w=0.;
#else
 float r1=.012+.03*fb(vec2(az*9.,1.))+.012*h1(vec2(floor(az*70.),1.)),a=step(el,r1)*smoothstep(-.09,.02,el)*.9;C=vec3(.86,.8,.775)*a;w=1.-a;
#endif
#endif
#else
 float mat=mod(floor(g.b*255.+.5),128.),id=g.a*7.31+mat,mpp=z*PX*D,det=1.-smoothstep(.12,.6,mpp),big=1.-smoothstep(.5,2.6,mpp),q=0.;vec3 n=oct(g.rg);bool red=false,glow=false,lamp=false;
#ifdef FACE
 vec4 fa=texelFetch(G1,ic,0);
#ifndef FLOATS
 fa.zw=exp2((fa.zw-.5)*12.);fa.xy*=fa.zw;
#endif
 vec2 su=fa.xy+vec2(floor(id*31.),floor(id*57.)),u=fa.xy/fa.zw,h=min(u,1.-u)*fa.zw;
#endif
#ifdef LIT
 float nd=dot(n,SUN),sh=nd>0.?(HO.w>.5&&z<14.?1.:shade(P,n)):0.,lit=max(0.,nd)*sh;
#endif
#ifdef AO
 float ao=0.;{float rr=clamp(3.4/(z*PX),4.*D,40.*D),j=h1(p*.77)*6.283;for(int i=0;i<6;i++){float a=float(i)*2.399+j,d=z-lin(texelFetch(GZ,lim(c+vec2(cos(a),sin(a))*rr*sqrt((float(i)+.6)/6.)),0).r);ao+=smoothstep(.2,1.6,d)*(1.-smoothstep(7.,20.,d));}ao/=6.;}
 float k=lit+(n.y>.6?.06:0.)-ao*.42;
#endif
 /* paint comes off along a thing: long tears, small flakes, and pin holes; from far off one does not see them */
 float tear=0.,fine=0.,dots=0.;
#ifdef TEAR
 if(big>0.)tear=(fk(su*vec2(.42,.13))-.5)*big;
#endif
#ifdef FINE
 if(det>0.)fine=(fk(su*vec2(2.7,1.1)+40.)-.5)*det;
#endif
#ifdef DOTS
 if(det>0.){vec2 dq=su*1.9,di=floor(dq);if(h1(di+2.)>.9)dots=step(length(dq-di-.5-(vec2(h1(di+5.),h1(di+7.))-.5)*.6),.08+.13*h1(di+8.))*det;}
#endif
#ifdef PAINT
 /* painted steel, and the poles down the street: black in the shade, then red, and grey where the red has gone */
 float t0=mat==18.?.34:.5;q=k+tear*1.05+fine*.42;
 {float worn=fk(su*vec2(.3,.085)+vec2(3.,CK*.004))+(k-.55)*.55+fine*.3+(mat==18.?.12+smoothstep(20.,75.,P.y)*.3:0.);red=worn<.56;}
 C=mix(K,red?R1:B,stp(q,t0));C=mix(C,red?R2:Gy,stp(q,t0+.07));C=mix(C,red?R2*1.1:W,stp(q,t0+.42)*(red?.6:1.));
 if(!red&&q>t0+.07)C=mix(C,B,dots);
#endif
#ifdef CABLE
 /* a cable: black, a dull light along its back where it is thick enough to have one */
 q=n.y+fine*.5;C=mix(K,M,stp(q,.66)*(1.-smoothstep(.05,.12,mpp))*step(.55,sh+.4));
#endif
#ifdef LEAF
 /* leaves: red where the sun gets in, black where it does not */
 {float cl=fb(P.xy*.09/max(1.,mpp*3.)+P.z*.02+5.)+(h1(vec2(id*91.,3.))-.5)*.16;q=max(0.,dot(n,SUN))*.2+(n.y+.2)*.12+cl;C=mix(K,R1*1.12,stp(q,.62));C=mix(C,R2,stp(q,.72));}
#endif
#ifdef ENAMEL
 /* black enamel: quiet, so that one can read on it. Along its edges it has been worn off; the crimson moves far down in it */
 q=k+fine*.1;C=mix(K,mix(K,B,.62),stp(q,.3));
 {float bl=fb(cs*.0052+id*3.+vec2(CK*.006,CK*-.011))+(nl(cs*.05)-.5)*.05;C=mix(C,vec3(.235,.055,.066),stp(bl,.57)*.9);C=mix(C,vec3(.33,.06,.078),stp(bl,.64)*.9);}
 {float ed=min(min(fa.x,fa.z-fa.x),min(fa.y,fa.w-fa.y));if(ed<.4){ed+=(fk(su*2.6)-.5)*.5;C=mix(C,M,stp(-ed,-.06)*stp(q,.3));C=mix(C,Gy,stp(-ed,.02)*stp(q,.3));}}
#endif
#ifdef BAKELITE
 /* bakelite: smooth, yellowed, its shade cut with a knife */
 q=k+fine*.12;C=mix(K,M,stp(q,.12));C=mix(C,Gy,stp(q,.2));C=mix(C,vec3(.93,.885,.83),stp(q,.42));
#endif
#ifdef FLOOR
 /* a floor that has been walked on: pale, and the light of the far end lies on it */
 q=k+(fk(P.xz*vec2(.2,.06))-.5)*.7+fine*.2;C=mix(vec3(.66,.585,.55),vec3(.8,.745,.715),stp(q,.2));C=mix(C,vec3(.915,.88,.855),stp(q,.44));
#endif
#ifdef WALL
 /* a wall inside: where the sun falls it is the sheet itself; the rest is a thin wash, rubbed */
 {vec2 uv=sp/R;float edge=max(abs(uv.x-.5),abs(uv.y-.5))*2.,m1=fk(P.xy*.045)-.5,m2=fk(P.xy*vec2(.5,.13)+9.)-.5,cr=0.;C=mix(vec3(.815,.755,.725),vec3(.7,.63,.6),stp(m1+m2*.5,.07));C=mix(C,vec3(.6,.525,.495),stp(m1*1.2+m2*.7+edge*.1,.22));
  w=stp(k+m2*.25,.3);C*=1.-w;if(nl(P.xy*.06+3.)>=.66){cr=(1.-smoothstep(.002,.005,abs(fk(P.xy*.075+31.)-.5)))*.8;C=mix(C,vec3(.55,.47,.44),cr);w*=1.-cr;}}
#endif
#ifdef TILE
 /* roof tiles: a dull light on every ridge */
 q=k*.75+max(0.,n.y)*.34-ao*.2+tear*.3+fine*.4;C=mix(K,B,stp(q,.16));C=mix(C,M,stp(q,.27));C=mix(C,Gy,stp(q,.5));
#endif
#ifdef PLASTER
 /* plaster, stained from above */
 {float st=big>0.?(fk(vec2(su.x*.3,su.y*.03))-.5)*.3*big:0.;q=(.5+k*.6)+tear*.3+fine*.22+st-smoothstep(9.,0.,fa.y)*.3*step(6.,fa.w);}C=mix(K,B,stp(q,.2));C=mix(C,M,stp(q,.34));C=mix(C,mix(M,Gy,.75),stp(q,.48));C=mix(C,W*.92,stp(q,1.02));
#endif
#ifdef CLAY
 /* porcelain: pale, its shade sharp, a cold light on the rim */
 q=.34+(lit+max(0.,n.y)*.25-ao*.3)*.95+tear*.25+fine*.25-max(0.,-n.y)*.45;C=mix(K,B,stp(q,.2));C=mix(C,M,stp(q,.3));C=mix(C,Gy,stp(q,.42));C=mix(C,W,stp(q,.7));C=mix(C,V,stp(q,1.02));
#endif
#ifdef IRON
 /* dark iron: what light it takes is brown, and rust sits in it */
 q=k*.62+tear*.5+fine*.4;C=mix(K,B,stp(q,.3));C=mix(C,M,stp(q,.42));C=mix(C,Gy*.94,stp(q,.62));
 if(q>.2)C=mix(C,R1,stp(fk(su*vec2(.7,.4)+9.),.7)*stp(q,.22)*.9);
#endif
#ifdef METAL
 /* pale metal: grey in the light, black out of it, chipped, a little rust */
 q=k+.05+tear*mix(.3,.62,smoothstep(.3,2.2,min(fa.z,fa.w)))+fine*.38;C=mix(K,B,stp(q,.2));C=mix(C,M,stp(q,.29));C=mix(C,Gy,stp(q,.4));C=mix(C,W,stp(q,.8));
 if(q>.28)C=mix(C,R1*1.1,stp(fk(su*vec2(.5,.22)+3.),.655)*stp(q,.3));C=mix(C,B,dots*stp(q,.4));
#endif
#ifdef RIM
 if(mpp<1.4){float e=0.,lw=clamp(5./pow(max(z,1.),.4),.6,1.5)*D;
  for(int i=0;i<8;i++){float a=float(i)*.7854+.39;ivec2 o=lim(c+vec2(cos(a),sin(a))*lw);vec4 gi=texelFetch(G0,o,0);float zi=lin(texelFetch(GZ,o,0).r);
#ifdef CLAY
   bool df=zi-z>.25&&abs(gi.a-g.a)>.002;
#else
   float t=dot(oct(gi.rg),n);bool df=(abs(gi.a-g.a)>.002&&t<.98)||t<.8||abs(zi-z)>.03*z+.2;
#endif
   if(df&&zi>=z-.05)e+=1.;}
  C=mix(C,K,smoothstep(1.,3.8,e)*RIM*(1.-smoothstep(.2,1.4,mpp)));}
#endif
#ifdef CRAWL
 /* red in the blacks: it crawls */
 if(big>0.&&q<.212){float bl=fb(su*vec2(.085,.04)*CRAWL+vec2(CK*.0075,CK*.012)+3.)+fine*.22,bk=stp(bl,CRAWL>1.?.61:.575)*(1.-stp(q,.2))*big;C=mix(C,vec3(.27,.045,.062),bk*.9);C=mix(C,R2,bk*stp(bl,.66)*.8);}
#endif
#ifdef FLAT
 if(mat==19.)C=vec3(.8,.735,.71);
#ifdef DARK
 if(mat==24.){C=vec3(.8,.07,.12);glow=true;}
 if(mat==8.){C=vec3(.95,.24,.27);glow=true;}
 if(mat==27.){C=vec3(.74,.97,.93);glow=true;}
 if(mat==36.){C=mix(vec3(.21,.44,.44),vec3(.31,.57,.55),smoothstep(.0,.9,fa.y/fa.w));glow=true;}
#else
 if(mat==8.)C=vec3(.62,.05,.09);
 if(mat==27.||mat==36.)C=vec3(.95,.925,.89);
#endif
 if(mat==21.){float sl=step(.42,fract(fa.y/1.15));C=mix(K,B,sl);
#ifdef DARK
  if(fract(id*5.7)>=.42){float fl=.72+.28*h1(vec2(floor(CK*7.),id))*step(.5,fract(id*3.1));C=mix(vec3(.05,.16,.18),mix(vec3(.52,.88,.84),vec3(.8,.82,.77),step(.62,fract(id*11.))),(.35+.65*sl)*fl);glow=true;}
#endif
 }
#endif
#ifdef TUBE
 /* a tube with nothing on it but what is written there: pale by day; by night it is the light of the room. A window stands at its side, narrow, where the glass turns away: nothing is written there */
 {float cr=min(fa.z,fa.w)*.085,rd=length(max(cr-h,0.))-cr,vg=pow(length((u-.5)*vec2(1.5,1.6)),2.4),ln=step(.5,fract(sp.y/D/3.));
 vec2 wq=vec2(u.x-.912+(u.y-.76)*(u.y-.76)*.5,u.y-.76+(u.x-.912)*.35);float wn=step(abs(wq.x),.02)*step(abs(wq.y),.115)*step(.0022,abs(wq.x-.003))*step(.0045,abs(wq.y-.02))*step(.0045,abs(wq.y+.052));
#ifdef DARK
 C=mix(vec3(.052,.2,.21),vec3(.02,.1,.115),clamp(vg*.9,0.,1.));C*=.93+.14*ln+.03*sin((u.y*1.3+CK*.11)*6.283);C+=wn*vec3(.02,.05,.052);C=mix(C,K*.3,smoothstep(-.12,.04,rd));glow=true;
#else
 C=mix(vec3(.972,.958,.925),vec3(.82,.795,.765),clamp(vg*.75,0.,1.));C*=1.-.022*ln;C=mix(C,vec3(1.,.995,.98),wn*.7);C=mix(C,K,smoothstep(-.12,.04,rd));
#endif
 }
#endif
#ifdef EYE
 /* the pane of the bell at the gate: the eye of whoever looks out, in lines that swell where the engraver cut deep.
    EB: which of the eight (column, row), how high the picture is, how much it shakes. EP: how near it has come, and whether
    it has gone and only its trace is left in the glass */
 {vec2 sz=fa.zw/mpp,v=u*2.-1.;float cr=min(fa.z,fa.w)*.085,rd=length(max(cr-h,0.))-cr,vg=dot(v,v),t9=floor(CK*9.),pit=clamp(sz.y/60.,3.2,6.5),ln=(1.-u.y)*sz.y/pit+sin(u.x*sz.x*.05+CK*31.)*EB.w*.7,fr=fract(ln),jr=floor(ln);
 vec2 q=vec2(u.x,.5+((jr+.5)*pit/sz.y-.5)/max(EB.z,.012));q.x+=(h1(vec2(jr,t9))-.5)*(.003+EB.w*.07+(1.-EB.z)*.12);q-=.5;q.y*=sz.y/sz.x*1.75;q=q*(1.+.045*vg)/(1.+.55*EP.x)+.5;
 vec2 at=(EB.xy+q)/vec2(4.,2.);float L=max(0.,log2(448./sz.x*pit*.42/(1.+.55*EP.x))),ins=step(0.,min(q.x,q.y))*step(max(q.x,q.y),1.),a=textureLod(EA,at,L).r*ins,m=textureLod(EA,at,L+4.).r*ins,t;
 vec2 wq=vec2(u.x-.912+(u.y-.76)*(u.y-.76)*.5,u.y-.76+(u.x-.912)*.35);float wn=step(abs(wq.x),.02)*step(abs(wq.y),.115)*step(.0022,abs(wq.x-.003))*step(.0045,abs(wq.y-.02))*step(.0045,abs(wq.y+.052));
#ifdef DARK
 /* by night it is lit from the tube itself: the light is on the lid and in the white, and dies away behind it */
 {float r9=length((q-vec2(.5,.53))*vec2(2.25,2.1));t=pow(1.-clamp(a*1.2,0.,1.),1.5)*exp(-r9*r9*r9)*(.55+.45*min(1.,m*3.3))*ins;}t*=1.-.8*EP.y;float cv=clamp((.1+.9*t-abs(fr-.5)*2.)*pit*.5*D+.5,0.,1.);
 vec3 gd=mix(vec3(.03,.115,.13),vec3(.012,.05,.06),clamp(vg*.55,0.,1.)),lt=mix(vec3(.12,.34,.36),vec3(.8,.97,.93),smoothstep(.05,.62,t));lt=mix(lt,vec3(.62,.09,.17),smoothstep(.7,.92,a));C=mix(gd,lt,cv*(1.-.25*vg))+wn*vec3(.02,.05,.052);C=mix(C,K*.3,smoothstep(-.12,.04,rd));glow=true;
#else
 t=clamp(pow(a,.82)*1.12+.6*(a-m),0.,1.);t*=1.-.8*EP.y;float cv=clamp((.1+.9*t-abs(fr-.5)*2.)*pit*.5*D+.5,0.,1.);
 vec3 gd=mix(vec3(.965,.952,.92),vec3(.82,.795,.765),clamp(vg*.5,0.,1.)),ik=K;float rr=nl(cs*.0125+vec2(CK*.012,CK*-.02))*.68+nl(cs*.041+4.)*.32;ik=mix(ik,vec3(.36,.045,.075),stp(rr,.58)*step(.6,t));C=mix(gd,ik,cv);C=mix(C,vec3(1.,.995,.98),wn*.6*(1.-cv*.6));C=mix(C,K,smoothstep(-.12,.04,rd));
#endif
 }
#endif
#ifdef SETS
 /* a set of the wall. It is given the whole picture and shows the piece that lies where it stands; its lines swell where the
    chalk was thick, as wires do. Each has a time of its own, and what is near it bends it */
 {float rs=fract(id*13.7);vec2 sz=fa.zw/mpp,v=u*2.-1.,ct=cs-vec2(u.x-.5,.5-u.y)*sz;float cr=min(fa.z,fa.w)*.1,rd=length(max(cr-h,0.))-cr,vg=dot(v,v);
 float s1=h1(vec2(rs,3.)),s2=h1(vec2(rs*7.,7.)),t9=floor(CK*9.),on=smoothstep(s1*.62,s1*.62+.3,EW.x),un=EW.y*(.35+.65*s2);
 vec2 b=(cs-ct)*(1.+.045*vg),mg=cs-EP.xy;float zoom=mat==31.?(R.y>R.x?.86:.46):1.,ml=exp(-dot(mg,mg)/9000.)*EP.z;
 vec2 at=ct+b*zoom+(mat==31.?vec2(ct.x<EB.x+EB.z*.5?EB.x+EB.z*.255:EB.x+EB.z*.83,EB.y+EB.w*.62)-ct+(vec2(s1,s2)-.5)*(R.y>R.x?vec2(16.,12.):vec2(110.,150.)):(vec2(s1,s2)-.5)*vec2(9.,7.));
 at+=mg*ml*.75+vec2(-mg.y,mg.x)*ml*.35;
 /* some roll now and then; the word that was said goes through all of them, from the machine up */
 float ro=step(.9,h1(vec2(floor(CK*.21+s1*7.),s2)));at.y+=ro*fract(CK*.45+s1)*sz.y;
 float wd=(length(ct-vec2(R.x*.5,R.y*.86)/D)/(R.y/D)-(1.-EW.z)*1.25)*7.,wv=EW.z>0.?exp(-wd*wd):0.;
 float pit=mix(4.,5.6,s2)*(mat==31.?1.25:1.)*clamp(R.y/D/900.,.8,1.4),ln=(1.-u.y)*sz.y/pit+sin(u.x*sz.x*.045+CK*31.)*un*.5+wv*sin(u.x*19.+CK*24.)*1.6,fr=fract(ln);
 float jr=floor(ln);at.y+=(.5-fr)*pit*zoom;at.x+=(h1(vec2(jr,t9+s1*9.))-.5)*(un*16.+wv*60.+2.*(1.-on)*90.+(s2>.8?step(.82,h1(vec2(floor(jr/6.),floor(CK*2.3))))*34.:0.));
 vec2 eu=(at-EB.xy)/EB.zw;float L=log2(1440./EB.z*pit*.42*zoom),t=0.;
 if(mat<31.5&&all(greaterThan(eu,vec2(0.)))&&all(lessThan(eu,vec2(1.)))){float a=textureLod(EA,eu,max(0.,L)).r,m=textureLod(EA,eu,max(0.,L)+3.4).r;t=clamp(pow(a,.82)*1.5+.75*(a-m)-.05,0.,1.);}
 float st=h1(vec2(floor(u.x*sz.x/7.),jr)+t9);if(mat==34.)t=st*.8*step(.2,h1(vec2(jr,t9)));t=mix(st*.7*step(.03,EW.x),t,on);
 if(mat==32.)t=.06+.05*h1(vec2(jr,t9));bool off=mat==33.;
 float wi=mat==32.?.5:.1+.9*t,cv=off?0.:clamp((wi-abs(fr-.5)*2.)*pit*.5*D+.5,0.,1.)*step(.02,EW.x);
 vec2 wq=vec2(u.x-.2+s1*.1+(u.y-.8)*.12,u.y-.8+(u.x-.2)*.1);float wn=step(abs(wq.x),.05)*step(abs(wq.y),.085)*step(.006,abs(wq.x-.006))*step(.006,abs(wq.y+.012));
#ifdef DARK
 vec3 gd=mix(vec3(.03,.115,.13),vec3(.012,.05,.06),vg*.55);if(mat==32.)gd=vec3(.016,.07,.082);vec3 ln3=mix(vec3(.12,.34,.36),vec3(.8,.97,.93),smoothstep(.05,.62,t));if(s2>.93)ln3=mix(ln3,vec3(.8,.12,.2),.8);
 C=mix(gd*(off?.7:1.),mat==32.?vec3(.05,.17,.185):ln3,cv*(1.-.3*vg));C+=wn*vec3(.02,.05,.052)+wv*vec3(.1,.2,.2)*(off?0.:1.);C=mix(C,K*.3,smoothstep(-.1,.03,rd));glow=true;
#else
 vec3 gd=mix(vec3(.955,.945,.915),vec3(.83,.81,.78),clamp(vg*.55,0.,1.)),ik=K;if(mat==32.){gd=vec3(.126,.108,.1);ik=vec3(.17,.148,.138);}
 if(t>.62){float rr=nl(cs*.0125+vec2(CK*.012,CK*-.02)+s1*9.)*.68+nl(cs*.041+4.)*.32;ik=mix(ik,vec3(.36,.045,.075),stp(rr,.6));}
 C=mix(gd,ik,cv);if(off)C*=.93;C=mix(C,vec3(1.,.995,.98),wn*.5*(1.-cv));C=mix(C,K,smoothstep(-.1,.03,rd));
#endif
 }
#endif
 /* what is far away goes pale: into the air, and that is a third of it the sheet */
 float mist=1.-exp(-pow(z/FAR,HAZE)),ma=mist*.94;
#ifndef DARK
 C=mix(C,AIR*.65,ma);w=mix(w,.35,ma);
#else
 C=mix(C+PAP*w,mix(AIR,PAP,.35),ma);w=0.;
#ifdef WALL
 /* the lamp that lights it is never quite steady: LAY sees to that, wherever more of the ground is said to show than there is */
 if(big>0.)tear=(fk(su*vec2(.42,.13))-.5)*big;
 {float lp=stp(k+tear*.5,.3);C=mix(mix(vec3(.007,.024,.032),vec3(.026,.078,.094),smoothstep(.55,.8,C.g)),mix(vec3(.2,.5,.52),vec3(.075,.215,.245),smoothstep(.2,.95,r))*mix(.5,1.,smoothstep(.45,.75,C.g)),lp);lamp=lp>.5;}
#else
 if(!glow){
  /* what the tube makes of it: the same tones, in blue, and the light of the middle in the air before them */
  float l=dot(C,vec3(.36,.52,.12));vec3 nc=mix(vec3(.007,.022,.03),vec3(.34,.6,.59),l*l*1.15+l*.06);
#ifdef FLAT
  if(mat==19.)nc*=.42;
#endif
#ifdef FLOOR
  nc*=.42;
#endif
#ifdef BAKELITE
  nc*=.5;
#endif
#ifdef ENAMEL
  {float a=fract(id*5.3);nc+=vec3(.026,.08,.084)*step(.4,a)*(.3+.7*exp(-pow((cs.x+cs.y*.5-R.x/D*(.25+.6*a))/110.,2.)));}
#endif
#ifdef LEAF
  red=C.r>.3;
#endif
  if(red)nc=mix(nc,vec3(.2,.014,.042)*(.6+l*1.7),.72);
  w=clamp(.16*(1.-r*.6)+mist*.8,0.,.9);C=nc*(1.-w);}
#endif
#endif
#endif
 /* What it looks like on a plain sheet. Next to it, in one byte: how much of the sheet that is (30: all of it, 31: it is nothing but the
    sheet; by night, where the sheet is already in it, 29: the lamp is on it), whether it moves by itself, and how far off it is */
#ifdef DARK
 float of=0.;
#else
 float of=floor(w*30.+.5);
#endif
#ifdef SKY
 if(w==1.&&C==vec3(0.))of=31.;float far=3.;
#else
 float far=z<ZF.x?0.:z<ZF.y?1.:2.;
#endif
#if defined(DARK)&&defined(WALL)
 if(lamp)of=29.;
#endif
 O=vec4(C+w*SHEET,(of*8.+(g.b>.5?4.:0.)+far)/255.);
}`;
