/* the ground: everything that is a picture. One WebGL context. A place is printed, by day and at night by programs of their own, into a
   texture as large as the screen, and again only where something in it has changed. What never moves in it is worked out once and
   kept on plates, as inks that have not been printed yet; what moves is added to those. What is seen is one of the printed
   sheets, or two with the instrument's circle or the edge of the shadow between them, and the one line over it (e-line.js). The
   land of the home is a sheet a little larger than the screen: it leans behind the glass without being printed again. All
   lengths are CSS pixels from the top left. */

/* inks: paper, blue, warm, black, and the light that is laid on last. By day, then by night: the same plates */
const INK = {
  land: [[252, 244, 222], [50, 108, 194], [204, 98, 38], [22, 24, 28], [251, 245, 226], [200, 212, 222], [12, 22, 54], [32, 24, 44], [4, 6, 13], [243, 238, 220]],
  eclipse: [[222, 214, 200], [20, 44, 84], [150, 62, 30], [6, 9, 16], [246, 240, 224], [186, 190, 200], [11, 19, 44], [44, 22, 34], [4, 5, 11], [243, 238, 220]],
  vellum: [[245, 235, 208], [58, 106, 184], [198, 98, 44], [22, 24, 28], [251, 245, 226], [196, 208, 222], [12, 24, 60], [30, 26, 50], [4, 7, 16], [243, 238, 220]],
};
const HEAD = `#version 300 es
precision highp float;precision highp int;
`;
const NOISE = `#define TAU 6.2831853
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n1(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*n1(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
float sq(float v){return v*v;}
`;
const GLSL = `/* R the page; D pixels to one of its own; T the time; RP how far the ruled lines lie apart; OF how far the page is from the corner of the texture, and how high that is, in pixels; C the φ's disc; LD which of the
   smaller copies of a picture is read. GR the grain, QT where there are words, PP and PQ the clouds in the paper (see CLOUDS), P0 to P2 the place's own plates */
uniform vec2 R;uniform float D,T,RP;uniform vec3 OF;uniform vec4 C,LD;uniform vec3 IK[10];uniform sampler2D GR,QT,PP,PQ,P0,P1,P2;
const float n=NIGHT?1.:0.;
#define AT (ivec2(gl_FragCoord.xy)-ivec2(OF.xy))
#define HERE ivec2(gl_FragCoord.xy)
/* inks as they are kept on a plate */
vec4 keep(vec3 q){return vec4(q*.4+.2,1.);}
vec3 kept(vec4 v){return v.xyz*2.5-.5;}
/* where there are words: 1 on them, falling off outside */
float quiet(vec2 p){return textureLod(QT,vec2(p.x/R.x,1.-p.y/R.y),0.).r;}
/* the print: ruled lines carry the blue, as in the skies of steel engravings, grain carries the rest; the inks take light from one another */
vec3 lay(vec3 q,int o){return exp((IK[o]+q.x*IK[o+1]+q.y*IK[o+2]+q.z*IK[o+3])/2.2);}
vec4 screen(vec4 q){
  vec3 g=texelFetch(GR,AT&127,0).rgb;float L=abs(fract((floor(R.y*D)-gl_FragCoord.y+OF.y)/RP)*2.-1.);
  vec3 s=vec3(L*.82+g.r*.18,g.g,g.b);return vec4(mix(q.xyz,clamp((q.xyz-s)/.6+.5,0.,1.35),vec3(.24,.15,.20)),clamp(q.w,0.,1.));}
vec3 printed(vec4 q){vec4 o=screen(q);return NIGHT?mix(lay(o.xyz,5),IK[9],o.w):mix(lay(o.xyz,0),IK[4],o.w);}
/* specks on the plate: some took no ink, some took too much */
float dust(vec2 p){vec2 c=floor(p/83.),f=p-(c+.5)*83.;float h=h1(c);if(h>.17)return 0.;vec2 o=(vec2(h1(c+7.),h1(c+13.))-.5)*66.;float r=.35+h*5.5;return (1.-smoothstep(r-.5,r+.5,length(f-o)))*(h1(c+3.)>.42?1.:-1.);}
float corner(vec2 p){vec2 q=(p/R-.5)*vec2(1.05,1.);return smoothstep(.42,.86,length(q));}
vec2 lap(vec2 u){return vec2(1.-abs(mod(u.x,2.)-1.),min(abs(u.y),1.));}
/* the φ's own small disc in the corner of a screen: 1 on it */
float boss(vec2 p){return clamp((C.z-distance(p,C.xy))*D+.5,0.,1.);}
/* the disc stays one lamp while things pass through it: what is light or dark over a large part of a round picture is taken out of it, and the drawing stays */
float lamp(sampler2D s,vec2 u,float l){float w=log2(float(textureSize(s,0).x)/11.);return clamp(textureLod(s,u,l).r+(.56-textureLod(s,u,w).r)*.86,0.,1.);}
/* a round thing as plates: its light, and how warm it is printed */
vec3 roundInk(float t,float w){t=(t-.58)*1.35+.62;float d=clamp(1.10-t*1.08,0.,1.15);return vec3(d*(1.16-w),d*(.06+w),smoothstep(.42,.0,t)*.85);}
vec2 turned(vec2 d,float a){float c=cos(a),s=sin(a);return vec2(c*d.x+s*d.y,c*d.y-s*d.x);}
/* the sheet after sunset: indigo paper, with the stains, the folds and the grain that it has by day. g how light it is */
vec3 indigo(float g){vec3 h=texelFetch(GR,AT&127,0).rgb;return vec3(.112,.168,.298)*max(0.,g*(texelFetch(PP,AT,0).r+.5))*(.89+.22*h.r)+vec3(.030,.034,.032)*step(.90,h.g);}
`;
/* the edge of the land of the first picture */
const LANDS = `
uniform sampler2D SL,ST;uniform vec4 LA;
float edge(float x){x=1.-abs(mod(x,2.)-1.);float f=clamp(x,0.,1.)*219.;int i=int(min(f,218.));return mix(texelFetch(SL,ivec2(i,0),0).r,texelFetch(SL,ivec2(i+1,0),0).r,f-float(i))*.25+.5;}
float inland(vec2 u){return clamp((u.y-edge(u.x))*LA.w*D*.8+.5,0.,1.);}
`;
/* which of the smaller copies of a picture is read, when n of its pixels lie on px of the page */
const copy = (n, px, D) => Math.max(0, Math.log2(n / (px * D)));
/* the corona is engraved: lines run out from the middle, and there are twice as many whenever they have come twice as far apart. How far a place is from the nearest, and how wide the light makes that line, both in pixels of its edge */
const RAY = 'vec2 ray(vec2 d,float r){float N=220.*exp2(floor(log2(max(r,1.))));return vec2(abs(fract(atan(d.y,d.x)/TAU*N+.5)*2.-1.),1.)/max(N*2./(TAU*r*DK.z*D),.12);}';
const PLACES = {
  /* the volcano. A round thing stands behind it like a great moon (body), or takes the whole field (BROAD: a program of its own; by day the words and the marks on it are in ink). PL: the crater x, y, the size and how much it smokes; DR how far the sky has drifted; FT the foot of the sheet inked darker, in a low window, where the marks would stand on bright land (less under the φ) */
  land: { ink: 'land', maps: ['home'], soft: 46, also: 'BROAD', lod: (u, D) => [copy(2200, u.LA[2], D), copy(1240, u.RB[2] / u.RK[2], D)], glsl: `
#ifdef BROAD
uniform sampler2D B;uniform vec4 RB,RK;
vec3 paint(vec2 p){
  float q=quiet(p),k=dust(p);vec2 w=.5+(p-RB.xy)/RB.z*RK.z*vec2(1.,1./RK.w),e=smoothstep(vec2(0.),vec2(.03),min(w,1.-w));float t=mix(.56,lamp(B,clamp(w,0.,1.),LD.y),e.x*e.y);vec3 a=mix(roundInk(t,RK.y),mix(.27,.42,n)*vec3(1.1-RK.y,.1+RK.y,0.),q*.86);
  a.xz+=corner(p)*.08*(1.-q);a*=mix(1.,1.12,n);a.z=max(a.z,-k*.8);return printed(vec4(a,k*.55));}
#else
` + LANDS + `
uniform sampler2D A;uniform vec4 PL;uniform float DR,FT;
/* the smoke of the crater: round heads with creases between them, that grow on the way up and lean with the wind */
float fb3(vec2 p){float s=0.,a=.5;for(int i=0;i<3;i++){s+=a*n1(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
float heads(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*abs(2.*n1(p)-1.);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.52;}return s;}
float puff(vec2 s){float h=-s.y,H=max(h,0.),x=s.x-.02*H-.30*pow(H,1.6)-.03*sin(h*3.1-T*.35)*H,w=.022+.22*pow(H,.70),g=.12+.36*H;if(abs(x)>w*2.6+.05)return -1.;
  vec2 u=vec2(x/g,log(g)/.36+T*.13),q=vec2(fb3(u*1.1+vec2(4.,4.+T*.04)),fb3(u*1.1+vec2(14.,7.)))-.47;return 1.-pow(abs(x+q.x*w*1.5)/w,1.7)+1.9*(heads(u+q*1.1+vec2(3.,0.))-.33)-.9*smoothstep(.72,2.,h+q.y*.5)-.4*smoothstep(.02,-.02,h);}
vec3 paint(vec2 p){
  vec2 u=(p-LA.xy)/LA.zw;float q=quiet(p),l=inland(u);vec2 v=vec2(u.x+DR,min(u.y,edge(u.x+DR)-.002));vec3 a=textureLod(A,lap(l>=1.?u:v),LD.x).rgb;if(l>0.&&l<1.)a=mix(a,textureLod(A,lap(u),LD.x).rgb,l);
  a+=(a-textureLod(A,lap(l>.5?u:v),4.5).rgb)*.30;float c=corner(p),up=1.-clamp(p.y/R.y*1.5,0.,1.);
  if(PL.w>0.){vec2 s=(p-PL.xy)/(PL.z*PL.w);if(s.y<.05&&s.y>-2.2&&s.x>-.6&&s.x<1.7){float m=puff(s);if(m>0.){float t=clamp(.46+(m-puff(s-vec2(.040,.050)))*.75+(m-puff(s-vec2(.018,.022)))*.9,0.,1.),o=smoothstep(0.,.22,m)*(1.-.9*smoothstep(1.12,2.16,-s.y))*(1.-l*step(0.,s.y));a=mix(a,NIGHT?mix(vec3(.50,.1,.10),vec3(.10,.0,.0),t):mix(vec3(.38,.10,.13),vec3(.03,.045,.0),t),o*.88);}}}
  if(!NIGHT)a.y*=1.-.62*(1.-l)*smoothstep(.58,.30,u.y);a*=NIGHT?vec3(1.18):vec3(.80,1.02,.88);if(q>0.)a=mix(a,textureLod(A,lap(u),5.).rgb*(NIGHT?1.2:mix(.62,1.34,l)),q*.86);a.x+=c*.06+n*(.16+.2*up);a.z+=c*.05+FT*(1.-n)*smoothstep(R.y-158.,R.y-62.,p.y)*mix(.3,1.,smoothstep(.09,.24,abs(p.x/R.x-.5)));
  float k=dust(p);a.z=max(a.z,-k*.8);return printed(vec4(a,k*.55));}
#endif` },
  /* the round thing in the ring. It is on the glass and does not lean with the land */
  body: { ink: 'land', maps: [], lod: (u, D) => [copy(640, u.RB[2] / u.RK[2], D)], glsl: `
uniform sampler2D B;uniform vec4 RB,RK;
vec3 paint(vec2 p){float k=dust(p);vec3 a=roundInk(lamp(B,.5+(p-RB.xy)/RB.z*RK.z*vec2(1.,1./RK.w),LD.x),RK.y)*mix(1.,1.1,n);a.z=max(a.z,-k*.8);return printed(vec4(a,k*.55));}` },

  /* the gate: an eye over the same mountain. It is the glass, lying down; what lies behind it stands on its head in it, and a round thing in its middle looks out.
     LU and LL the circles of the upper and of the lower lid (LU.w 0: it is shut), EC its middle, IR the ring of the iris (IR.w: at night it is the sky that is in it), PU the pupil */
  oculus: { ink: 'land', maps: ['home'], soft: 46, lod: (u, D) => [copy(2200, u.LA[2], D), u.RK[0] ? copy(640, Math.max(1, u.IR[2]) / u.RK[2], D) : 0], still: ['LA', 'EC', 'FT'], keeps: 'qm', plate: LANDS + `
uniform sampler2D A;uniform vec2 EC;uniform float FT;
void plate(vec2 p){
  float c=corner(p),q=quiet(p);vec2 u=(p-LA.xy)/LA.zw;float l=inland(u),up=1.-clamp(p.y/R.y*1.5,0.,1.);
  vec3 a=textureLod(A,lap(u),LD.x).rgb;a+=(a-textureLod(A,lap(u),4.5).rgb)*.30;if(!NIGHT)a.y*=1.-.62*(1.-l)*smoothstep(.58,.30,u.y);a*=NIGHT?vec3(1.18):vec3(.80,1.02,.88);a=mix(a,textureLod(A,lap(u),5.).rgb*(NIGHT?1.2:.62),q*.8*(1.-l));a.x+=c*.06+n*(.16+.2*up);a.z+=c*.05+FT*(1.-n)*l*smoothstep(R.y-190.,R.y-40.,p.y);
  O0=keep(a);O1=vec4(textureLod(A,lap((EC-(p-EC)*1.9-LA.xy)/LA.zw),2.6).rgb,NIGHT?texelFetch(ST,AT,0).r*(1.-l)*(1.-q*.8):0.);}`, glsl: `
uniform sampler2D B;uniform vec4 LU,LL,IR,RK;uniform float PU;
float cut(float d,float per,float v){return v<.03?0.:clamp((v-abs(fract(d/per)*2.-1.))*per*D*.5+.5,0.,1.);}
vec3 paint(vec2 p){
  vec4 w1=texelFetch(P1,HERE,0);float k=dust(p),e1=distance(p,LU.xy)-LU.z,e2=distance(p,LL.xy)-LL.z,e=max(e1,e2),in1=clamp(-e*D+.5,0.,1.)*LU.w;vec3 o=vec3(0.);
  if(in1<1.){vec3 a=kept(texelFetch(P0,HERE,0));if(LU.w>0.&&e<120.)a.z+=(.05*exp(-max(e,0.)/20.)+.46*cut(e,5.,.52*exp(-max(e,0.)/30.)))*(1.-in1)*LU.w;a.z=max(a.z,-k*.8);o=printed(vec4(a,max(w1.a,k*.55)));if(in1<=0.)return o;}
  /* the white of it is paper, and the lids throw their shade on it */
  vec3 b=w1.rgb;float lid=exp(min(e1,0.)/34.),low=exp(min(e2,0.)/16.),sh=max(cut(e1,4.2,.86*lid),cut(e2,4.2,.62*low));vec3 v=b*vec3(.13,.17,.10)+vec3(.0,.03,.0);v.z+=.78*sh+.05*lid;v.x+=.22*sh;
  vec2 d=(p-IR.xy)/max(IR.z,1.);float r=length(d),on=0.;
  if(r<1.02&&IR.z>1.){vec3 w=roundInk(lamp(B,.5+d*RK.z*vec2(1.,1./RK.w),LD.y),RK.y)*mix(1.,1.1,n);w=mix(w,vec3(.42+.38*r*r,.03,.02+.09*r),IR.w*n);float ag=atan(d.y,d.x)/TAU,rim=smoothstep(.70,1.,r);w.z+=.14*rim+.80*max(clamp((.96*rim-abs(fract(ag*216.)*2.-1.))*r*IR.z*TAU/216.*D*.5+.5,0.,1.)*step(.03,rim),cut(e1,4.2,.74*lid));w=mix(w,vec3(1.,.5,1.15),clamp((PU-r*IR.z)*D+.5,0.,1.));on=clamp((1.-r)*IR.z*D+.5,0.,1.);v=mix(v,w,on);}
  vec3 o1=printed(vec4(v,0.));if(NIGHT)o1=mix(o1,indigo(1.02)*(1.14-.36*(b.z+.5*b.x))*(1.-.10*lid)*(1.-.62*sh),1.-on);return mix(o,o1,in1);}` },

  /* totality over the same mountain; at night the moon in the earth's shadow. LT how much of the daylight is there: when it has come back, the middle of the sheet is bare paper and the land is only at its edges. DK the disc; DH the diamond: its angle, how much of it, how much of the corona is there, how much of the disc;
     TN a fall through round things, each inside the last: how far. It has programs of its own */
  eclipse: { ink: 'eclipse', maps: ['home', 'corona', 'redmoon'], also: 'FALL', lod: (u, D) => [copy(2200, u.LA[2], D), copy(118, u.DK[2], D), copy(318, u.DK[2], D)], still: ['LA', 'DK'], keeps: 'qmm', box: (u, E, l) => (l < 2 ? [u.DK[0] - 4.6 * u.DK[2], u.DK[1] - 3.42 * u.DK[2], u.DK[0] + 4.6 * u.DK[2], u.DK[1] + 3.42 * u.DK[2]] : null), plate: LANDS + `
uniform sampler2D A,M1;uniform vec4 DK;uniform vec3 IL[4];
float rag(vec2 p){return length((p-R*.5)/(R*vec2(.50,.51)))+texelFetch(PQ,AT,0).r*.7-.35;}
${RAY}
/* kept: the inks as they are in totality; how much of the corona there is (at night the stars), of the light at the horizon, of the land, and of its lines where it gives no light any more: they run on to the edge of the sheet; and the sheet when the light is back */
void plate(vec2 p){
  vec2 u=(p-LA.xy)/LA.zw;vec3 a=textureLod(A,lap(u),LD.x).rgb;float l=inland(u),up=1.-clamp(p.y/R.y*1.5,0.,1.),c=corner(p),k=dust(p),hz=exp(-sq((u.y-.70)/.115))*(1.-l*.8),v=rag(p);
  O0=keep(NIGHT?a*1.2+vec3(.22+.2*up+c*.15,0.,.05+.1*c):a*vec3(1.5,.75,.9)+vec3(.46+.22*up+c*.2,0.,.05+.12*c)+vec3(-.62,.42,-.05)*hz);
  if(NIGHT){O1=vec4(texelFetch(ST,AT,0).r*(1.-l),0.,l,1.);O2=vec4(indigo(.98-.10*v)+max(k,0.)*.2,.06+.80*smoothstep(.70,1.46,v));}
  else{vec2 d=(p-DK.xy)/DK.z,w=.5+d*vec2(118./1080.,118./800.),g=smoothstep(vec2(0.),vec2(.10),min(w,1.-w));O1=vec4(textureLod(M1,clamp(w,0.,1.),LD.y).r*g.x*g.y,hz,l,clamp(.5-ray(d,length(d)).x,0.,1.));
    a+=(a-textureLod(A,lap(u),4.5).rgb)*.3;a*=vec3(.86,1.1,.86)*smoothstep(.66,1.42,v)*.60;vec4 z=texelFetch(PP,AT,0);a.y+=.022+.07*smoothstep(.35,.8,z.g)+c*.10;a.z+=.018*z.a+c*.03+max(-k*.6,0.)*.8;vec4 o=screen(vec4(a,0.));O2=vec4(exp((IL[0]+o.x*IL[1]+o.y*IL[2]+o.z*IL[3])/2.2),1.);}}`, glsl: `
uniform sampler2D M2,B0,B1,B2;uniform vec4 DK,DH,K0,K1,K2;uniform float LT,TN;
${RAY}
/* a round thing seen from inside, z its radius */
vec3 well(sampler2D s,vec4 k,vec2 x,float z){vec2 w=.5+x/z*k.z*vec2(1.,1./k.w);float l=max(0.,log2(float(textureSize(s,0).x)*k.z/(z*D)));return roundInk(lamp(s,k.x<1.5?w:clamp(w,0.,1.),l),k.y)*vec3(1.05,.95,1.)+vec3(.30,0.,.20);}
vec3 paint(vec2 p){
  vec4 w1=texelFetch(P1,HERE,0),lit=texelFetch(P2,HERE,0);if(!NIGHT&&LT>=1.)return lit.rgb;
  vec3 q=kept(texelFetch(P0,HERE,0)),add=vec3(0.);vec2 d=(p-DK.xy)/DK.z;float r=length(d),dim=1.-DH.z,hi=0.,l=w1.b,k=dust(p),lt=LT,rm=0.,on=0.;
  if(NIGHT){q+=dim*vec3(.3,0.,.2);hi=w1.r*smoothstep(1.02,1.5,r+dim*3.);}
  else{
    q+=dim*(vec3(.25,0.,.16)-.6*w1.g*vec3(-.62,.42,-.05));vec2 e=d/max(r,1e-3);
    if(DH.z>0.&&w1.r<.004)hi=w1.a*.1925*DH.z*(1.-.35*l);else if(DH.z>0.){vec2 y=ray(d,r);float f=n1(e*7.+vec2(r*1.9-T*.55,0.))*.55+n1(e*19.+vec2(0.,r*3.1-T*.9))*.45,z=pow(w1.r,1.05)*(.62+.72*f);
      float j=clamp(z*1.5*y.y-y.x+.5,0.,1.);hi=mix(z,j*(.35+.65*smoothstep(0.,.35,z)),.55)*DH.z*(1.-.35*l);}
    if(DH.z>0.&&abs(r-1.012)<.08)add=vec3(.42,.13,.11)*exp(-sq((r-1.012)*55.))*smoothstep(.35,.75,n1(e*5.+2.))*DH.z;
    float disc=clamp((1.-r)*DK.z*D+.5,0.,1.)*DH.w;q=mix(q,vec3(1.3,.5,1.4),disc);hi*=1.-disc;
    /* the diamond: the one point of the sun that is seen */
    if(DH.y>.001){vec2 o=vec2(cos(DH.x),sin(DH.x)),v=d-o*1.002;float dd=dot(v,v);vec2 w=vec2(dot(v,o),dot(v,vec2(-o.y,o.x)));float z=exp(-dd*190.)*1.6+exp(-abs(w.x)*70.)*exp(-abs(w.y)*3.4)*.8+exp(-abs(w.y)*70.)*exp(-abs(w.x)*3.4)*.8;hi=max(hi,DH.y*z);add+=DH.y*vec3(.95,.60,.16)*(exp(-sqrt(dd)*5.5)*.62+.10*exp(-abs(r-1.)*16.)*smoothstep(-.2,1.,dot(e,o)));}}
#ifdef FALL
  /* only what is seen of the three is worked out: two of them where one passes into the next. The first of all opens in the moon, from its middle (zo) */
  float ry=r*DK.z,z0=DK.z*exp(TN),zo=z0*smoothstep(0.,.35,TN),z1=z0/3.6,z2=z1/3.6;if(ry<z0+1.){vec2 x=d*DK.z;float g0=1.;vec3 t=q+vec3(.25,0.,.2),u=t;
    if(ry>z1-1.&&K0.x>0.){t=well(B0,K0,x,z0);g0=0.;}float rim=exp(-abs(zo-ry)*1.1);
    if(ry<z1+1.){float o=clamp((z1-ry)*D+.5,0.,1.);t=mix(t,ry>z2-1.&&K1.x>0.?well(B1,K1,x,z1):u,o);g0=mix(g0,K1.x>0.?0.:1.,o);rim=max(rim*(1.-o),exp(-abs(z1-ry)*1.1));}
    if(ry<z2+1.){float o=clamp((z2-ry)*D+.5,0.,1.);t=mix(t,K2.x>0.?well(B2,K2,x,z2):u,o);g0=mix(g0,K2.x>0.?0.:1.,o);rim=max(rim*(1.-o),exp(-abs(z2-ry)*1.1));}
    on=clamp((zo-ry)*D+.5,0.,1.);q=mix(q,t,on);hi=mix(hi,rim*.8,on);add*=1.-on;lt=mix(lt,g0,on);rm=rim*on;}
#endif
  q.z=max(q.z,-k*.8);vec3 o=printed(vec4(q,max(hi,k*.3)));if(!NIGHT)o+=add;
  if(lt>0.){if(NIGHT)o=mix(o,mix(mix(lit.rgb,o,lit.a),IK[9],rm*.7),lt);else o=mix(o,lit.rgb*exp(-2.6*rm),lt);}
  if(NIGHT&&r<1.4){float s=clamp((1.-r)*DK.z*D+.5,0.,1.)*DH.w*(1.-on);if(s>0.)o=mix(o,pow(textureLod(M2,.5+d*.4818,LD.z).rgb,vec3(.92))*(.90+.22*screen(vec4(.5)).y),s);
    o+=vec3(.20,.10,.07)*exp(-max(r-1.,0.)*7.)*(1.-s)*DH.z*(1.-l);}
  return o;}` },

  /* the canyon, and the glass the page is in. HG the glass: middle, neck, half its width there, its reach; FL how much it opens over the neck and under it; SB top and bottom of the sheet; SD how much has run down, how much is running.
     On a narrow sheet the sand fills it from side to side, and the canyon is seen over it (LA) and under it (LB); BD where the sand begins and ends; LC the canyon as it is seen through the sand */
  canyon: { ink: 'land', maps: ['canyon'], soft: 40, lod: (u, D) => [copy(1914, u.LA[2], D), copy(1914, u.LB[2], D), copy(1914, u.LC[2], D)], still: ['LA', 'LB', 'LC', 'BD', 'HG', 'FL', 'SB'], keeps: 'qm',
    box: (u, E) => { const w = u.BD[0] ? E.w : u.HG[2] * (1 + Math.max(u.FL[0] * ((u.HG[1] - u.SB[0]) / u.HG[3]) ** 2, u.FL[1] * ((u.SB[1] - u.HG[1]) / u.HG[3]) ** 2)) + 2; return [u.HG[0] - w, u.BD[0] ? u.BD[0] - 12 : 0, u.HG[0] + w, u.BD[0] ? u.BD[1] + 12 : E.h]; }, plate: `
uniform sampler2D A;uniform vec4 LA,LB,LC,HG;uniform vec2 BD,FL;
float waist(float y){float t=(y-HG.y)/HG.w;return HG.z*(1.+(y>HG.y?FL.y:FL.x)*t*t);}
/* kept: the inks (at night the colours), with an empty glass; how the sand settles, its grain, what is inside of the glass, and the light on its edge */
void plate(vec2 p){
  float w=waist(p.y),x=p.x-HG.x,e0=abs(x)-w,e=e0,c=corner(p),q=quiet(p),s1=0.;
  if(BD.x>0.)e=max(e,max(BD.x+7.*sin(p.x*.0135+1.1)+3.*n1(vec2(p.x*.035,3.))-p.y,p.y-BD.y-10.*(n1(vec2(p.x*.017,5.))-.5)-4.*(n1(vec2(p.x*.09,8.))-.5)));
  float in1=clamp(-e*D+.5,0.,1.);bool up=BD.x<=0.||p.y<BD.x+40.,lo=p.y>BD.y-46.;vec4 LR=up?LA:lo?LB:LC;vec2 u=(p-LR.xy)/LR.zw,uc=(p-LC.xy)/LC.zw;
  vec3 a=textureLod(A,clamp(u,0.,1.),up?LD.x:lo?LD.y:LD.z).rgb;a=mix(a,textureLod(A,clamp(u,0.,1.),5.).rgb*vec3(.9),q*(BD.x>0.?.25:.7));a*=mix(vec3(.94),vec3(1.02,1.05,.92),n);a.z+=(BD.x>0.?mix(.22,.05,n)*exp(-max(e,0.)/12.):mix(.34,.16,n)*exp(-max(e,0.)/30.))+c*mix(.14,.06,n);a.x+=n*(.16+c*.1);if(BD.x>0.){a.z+=(.34*boss(p)+.08*step(HG.y,p.y))*(1.-n);a.y*=1.-.4*boss(p);}
  /* inside the glass the canyon is far away; by night it is a sheet of the night */
  vec3 I=vec3(0.);if(in1>0.){float m=pow(clamp(1.+e0/w,0.,1.),7.);vec2 v=.5+(uc-.5)*(.93-.10*m);vec3 b=textureLod(A,clamp(v,0.,1.),2.6).rgb;s1=fb(vec2(x*.006,p.y*.002+4.));
    if(NIGHT)I=indigo(.84+.22*p.y/R.y)*(1.16-.42*(b.x*.5+b.z*.6))*(1.-.45*m);else a=mix(a,b*vec3(.15,.13,.045)*(1.+1.8*m)+vec3(.0,.035,m*.18),in1);}
  O0=NIGHT?vec4(mix(printed(vec4(a,0.)),I,in1),1.):keep(a);O1=vec4(s1,h1(floor(p*1.4)+3.),in1,.55*exp(-sq((e0+5.)*.55))*step(e,1.)*smoothstep(.2,.9,n1(vec2(p.y*.006+(x>0.?3.:0.),2.))));}`, glsl: `
uniform vec4 HG;uniform vec2 BD,FL,SB,SD;
float waist(float y){float t=(y-HG.y)/HG.w;return HG.z*(1.+(y>HG.y?FL.y:FL.x)*t*t);}
vec3 paint(vec2 p){
  vec4 w1=texelFetch(P1,HERE,0);vec3 o=NIGHT?texelFetch(P0,HERE,0).rgb:kept(texelFetch(P0,HERE,0));float k=dust(p),in1=w1.b;
  if(in1>0.){float w=waist(p.y),x=p.x-HG.x,m=pow(clamp(abs(x)/w,0.,1.),7.);
    /* what has run down: layers, one on the other */
    float H=SB.y-SB.x,lv=SB.y-(.035+.33*SD.x)*H,top=lv+90.*sq(x/w)*(.4+.6*SD.x)+7.*(n1(vec2(x*.012,2.))-.5)-26.*exp(-sq(x/70.))*SD.x,h=p.y-top;
    if(h>-1.){float i=(h+10.*(w1.r-.5))/19.,j=i+.35*n1(vec2(x*.02,floor(i))),f=fract(j),t=h1(vec2(floor(j),5.)),ln=smoothstep(.10,.0,min(f,1.-f)),g1=w1.g,c1=clamp(h*D+.5,0.,1.)*in1;
      if(NIGHT)o=mix(o,(indigo(.84+.22*p.y/R.y)*(1.28-.55*t)+ln*vec3(.06,.07,.09)+.05*step(.90,g1)*(1.-t))*(1.-.45*m),c1);
      else{vec3 s=mix(vec3(.02,.13,.0),vec3(.10,.34,.04),t);s.z+=ln*.16+.12*step(.90,g1)*t+m*.18;s.y+=.10*step(.86,g1);o=mix(o,s,c1);}}
    /* and what is still above */
    float ls=BD.x>0.?BD.x-46.:SB.x+(.06+.52*SD.x)*H*.62,hs=p.y-ls-24.*exp(-sq(x/90.))*(1.-SD.x)-6.*n1(vec2(x*.014,9.));if(hs>0.&&p.y<HG.y){float c2=smoothstep(HG.y,HG.y-.42*H,p.y)*clamp(hs*D+.5,0.,1.)*(1.-SD.x*.7)*in1;if(NIGHT)o*=1.+.14*c2;else o.y+=.10*c2;}
    /* the running sand */
    if(SD.y>.01){float r=1.2+1.6*n1(vec2(p.y*.03-T*9.,1.)),s=clamp((r-abs(x+1.6*(n1(vec2(p.y*.02-T*6.,7.))-.5)))*D+.5,0.,1.)*step(p.y,top)*step(ls+20.,p.y)*SD.y*step(.28,h1(vec2(floor(x*.9),floor(p.y*.5-T*160.))))*in1;o=mix(o,NIGHT?IK[9]*.86:vec3(.02,.55,.10),s);}}
  if(NIGHT)return mix(o,IK[9],max(w1.a*.45,max(k,0.)*.4));o.z=max(o.z,-k*.7);return mix(printed(vec4(o,w1.a*.7)),IK[4],max(k,0.)*.4);}` },

  /* two who look at the same thing. LN the lens the talk is in: middle x, y, half its width, the radius of both circles; LO how far their middles lie apart. What is seen on its left (LA) and on its right (LB) are two places of one picture, and MI is where they meet; if it lies on its side (LY.x), over it and under it; LY.y when both are the one place behind an opened picture. LC the picture as it is seen through the glass */
  men: { ink: 'land', maps: ['twomen'], soft: (u) => (u.LY[0] ? 90 : 40), lod: (u, D) => [copy(2000, u.LA[2], D)], still: ['LA', 'LB', 'LC', 'LY', 'MI', 'SO'], keeps: 'qm', plate: `
uniform sampler2D A;uniform vec4 LA,LB,LC;uniform vec2 LY,MI,SO;
vec3 seen(vec2 p,float l){float w=LY.x>.5?46.:60.,s=smoothstep(-w,w,(LY.x>.5?p.y-MI.y:p.x-MI.x)+80.*(texelFetch(PQ,AT,0).g-.5));vec3 a=s<1.?textureLod(A,clamp((p-LA.xy)/LA.zw,0.,1.),l).rgb:vec3(0.),b=s>0.?textureLod(A,clamp((p-LB.xy)/LB.zw,0.,1.),l).rgb:vec3(0.);return mix(a,b,s);}
/* kept: the inks outside of the glass; what is inside (at night as a colour), and where there are words or, at night, stars */
void plate(vec2 p){
  float c=corner(p),q=quiet(p),y=p.y/R.y,s=0.;vec3 a=seen(p,LD.x),b=textureLod(A,clamp((p-LC.xy)/LC.zw,0.,1.),2.2).rgb;
  if(NIGHT){float nd=smoothstep(.55,.95,a.x*.4+a.y*.65+a.z*.95);a=mix(vec3(.62-.32*exp(-sq((y-.58)/.30)),.02,.02),mix(a*vec3(.80,.75,.80)+vec3(.36,.02,.06),a*vec3(.61,.21,.58)+vec3(.32,.0,-.09),LY.y*smoothstep(.36,.60,y)),nd)+vec3(c*.1,0.,c*.08);
    if(y<.62){vec2 pc=(floor(p/4.)+.5)*4.;vec3 b2=seen(pc,2.5);float sh=h1(floor(p/4.)+9.);s=step(.9966,sh)*clamp((.7+.9*fract(sh*7919.)-distance(p,pc))*D+.5,0.,1.)*(1.-smoothstep(.40,.50,b2.x*.4+b2.y*.65+b2.z*.95))*smoothstep(.62,.15,y)*.8;}
    O1=vec4(indigo(.84+.24*exp(-sq((y-.62)/.34)))*(1.12-.34*(b.z+.5*b.x)),s);}
  else{float dk=smoothstep(.32,1.1,a.z+a.y*.35);vec2 g=(p-SO)/vec2(R.x*.42,R.y*.40);float glow=exp(-dot(g,g));
    a*=vec3(.66,.60,.74);a+=vec3(.40*smoothstep(.75,.0,y),.10*glow,-.10*glow)*(1.-dk);a.x*=1.-.5*glow*(1.-dk);a.z+=c*.10+.12*dk+LY.x*.34*boss(p);O1=vec4(b*vec3(.08,.10,.05)+vec3(.015,.03,.0)+vec3(.05,.0,.0)*smoothstep(.6,.0,y),LY.x>.5?0.:q);}
  O0=keep(LY.x>.5?a+(NIGHT?vec3(.08,0.,.04):vec3(.06,.05,.13))*q:mix(a,a+(NIGHT?vec3(.12,0.,.10):vec3(.04,.06,.22)),q*.7));}`, glsl: `
uniform vec4 LN;uniform vec2 LO;
vec3 paint(vec2 p){
  float e=max(distance(p,LN.xy+LO),distance(p,LN.xy-LO))-LN.w,in1=clamp(-e*D+.5,0.,1.),k=dust(p);vec4 w1=texelFetch(P1,HERE,0);vec3 r=vec3(0.);
  if(!NIGHT||in1<1.){vec3 a=vec3(0.);if(in1<1.){a=kept(texelFetch(P0,HERE,0));a.z+=(NIGHT?.12:.20*(1.-.35*w1.a))*exp(-max(e,0.)/26.);}
    if(!NIGHT)a=mix(a,w1.rgb,in1);a.z=max(a.z,-k*.7);r=printed(vec4(a,max(NIGHT?w1.a*(1.-in1):0.,k*.4)));}
  return NIGHT?mix(r,w1.rgb*(.72+.28*clamp(-e/60.,0.,1.))+max(k,0.)*.3,in1):r;}` },

  /* the sea, and what plays is the sun coming out of it. SU the sun x, y, r and LI how much light there is on the water; HZ the horizon; LB where the picture of the night lies; WQ how much of the water is taken away under the words */
  sea: { ink: 'land', maps: ['sea', 'nightsea'], bars: true, still: ['LA', 'LB', 'SU', 'HZ', 'WQ', 'SUN'], box: (u, E) => [0, u.HZ, E.w, E.h], glsl: `
uniform sampler2D A,M1;uniform vec4 LA,LB;uniform vec3 SU,SUN;uniform float HZ,WQ,LI;
/* where there are words the water is left bare */
vec3 paint(vec2 p){
  float c=corner(p),q=quiet(p),w=smoothstep(0.,2.,p.y-HZ),dp=max(p.y-HZ,0.),lg=log(1.+dp*.0035)/.0035;
  float rip=(n1(vec2(p.x*.010+T*.10,p.y*.42-T*.5))-.5)*w*min(dp*.10,14.);vec2 u=(p+vec2(rip,0.)-LA.xy)/LA.zw,v=(p+vec2(rip,0.)-LB.xy)/LB.zw;vec3 a=vec3(0.);float hi=0.;vec2 d=p-SU.xy;float r=length(d+vec2(rip*1.6,0.)*w);
  if(!NIGHT){vec3 day=texture(A,clamp(u,0.,1.)).rgb;float g=exp(-dot(d/vec2(R.x*.5,R.y*.34),d/vec2(R.x*.5,R.y*.34)));day=day*vec3(.95,.6,.7)+vec3(.10*(1.-g)-.10*g,.12*g,0.)*(1.-w*.5);
    day=mix(day,vec3(.05+.04*w,.045,.0),q*mix(.72,.94*WQ,w));day.x+=w*(.10+.14*smoothstep(0.,R.y*.8,dp))*(1.-q*WQ)+.10*(1.-w)*smoothstep(HZ,0.,p.y);
    /* light on the water, under the sun */
    float wd=SU.z*(.62+dp/R.y*.9),bn=n1(vec2(p.x*.018+T*.3,lg*.33-T*.6)),gl=w*smoothstep(.56,.70,bn)*exp(-sq(d.x/wd))*LI*(1.-.75*q);day=mix(day,vec3(.0,.42,.0),gl*.75);
    a=day;}
  if(NIGHT){vec2 vm=vec2(lap(v).x,1.-abs(mod(v.y,2.)-1.));vec3 ng=texture(M1,vm).rgb*vec3(.60,.35,.34)+vec3(.10,0.,0.);float g=exp(-length(d)/(SU.z*2.4)),sw=n1(vec2(p.x*.0032/(1.+dp*.002)+2.,lg*.11-T*.05))+.5*n1(vec2(p.x*.008-T*.02,lg*.27+5.))-.75;ng.x+=w*(.42*sw+.22*dp/R.y)-.30*g*(1.-w);ng.z-=.16*g*(1.-w);
    float wd=SU.z*(.36+dp/R.y*.8),bn=n1(vec2(p.x*.022+T*.3,lg*.36-T*.6)),gl=w*smoothstep(.55,.70,bn)*exp(-sq(d.x/wd))*LI*(1.-.72*q);hi=gl;a=ng;}
  a.z+=c*.08;float gap=w*smoothstep(.50,.62,n1(vec2(p.x*.006,p.y*.30+T*.35)))*smoothstep(0.,SU.z*1.1,dp)*.8;float on=clamp((SU.z-r)*D+.5,0.,1.)*(1.-gap);
  float k=dust(p);a.z=max(a.z,-k*.7);vec3 o=printed(vec4(a,k*.4));if(NIGHT)o=mix(mix(o,indigo(.86+.34*exp(-abs(p.y-HZ)/150.)),q*WQ),IK[9]*.92,hi*.62);vec4 h=screen(vec4(.18,.2,.1,.0));vec3 sd=mix(SUN*(1.02-.16*h.y-.05*smoothstep(.4,1.,r/SU.z)),IK[9]*(1.-.10*h.y-.10*smoothstep(.3,1.,r/SU.z)),n);
  o+=mix(vec3(.10,.055,.0),vec3(.05,.055,.06),n)*exp(-max(r-SU.z,0.)/(SU.z*.45))*(1.-w)*(1.-on);return mix(o,sd*mix(1.,.92,w),on);}` },

  /* a table of the sky with turning discs of paper: WH the wheel: x, y, radius; TU how far it has turned, and the ring on it; WI the window: its radius, where the sheet with the words begins, 1 if that is a height */
  folio: { ink: 'vellum', maps: ['dragon'], lod: (u, D) => [copy(653.5, u.WH[2], D)], still: ['WH', 'WI', 'T1', 'T2'], keeps: 'cmq', box: (u) => [u.WH[0] - u.WH[2] - 1, u.WH[1] - u.WH[2] - 1, u.WI[2] ? u.WH[0] + u.WH[2] + 1 : u.WI[1] + 1, u.WI[2] ? u.WI[1] + 1 : u.WH[1] + u.WH[2] + 1], both: `
/* the sheet at night, and the specks on it */
vec3 done(vec3 o,vec2 p){
  if(NIGHT){float lum=dot(o,vec3(.3,.56,.14)),k=smoothstep(.70,.18,lum);vec4 h=screen(vec4(.35,.3,.3,0.));vec3 b=vec3(.050,.098,.225)*(.86+.28*h.x)*(1.-.30*corner(p))*mix(.62,1.12,smoothstep(.45,.95,lum));b=mix(b,vec3(.78,.83,.88),k*.92);float dd=smoothstep(.02,.16,distance(o,vec3(lum)));o=mix(b,mix(b,vec3(.36,.47,.66),.30),dd*(1.-k));}
  return mix(o,vec3(NIGHT?.8:.12),abs(dust(p))*.30);}`, plate: `
uniform vec3 WH,WI,T1,T2;
float drop(float e,float w){return exp(-max(e,0.)/w);}
/* kept: everything but the wheel and the ring; how much shade lies on them, where they are seen, and where it is the ring; and the paper of the ring */
void plate(vec2 p){
  float c=corner(p),r=distance(p,WH.xy),s=WI.z>.5?p.y-WI.y:p.x-WI.y;
  vec4 cl=texelFetch(PP,AT,0);float m2=cl.b,fi=cl.a;vec3 v=vec3(0.,.05+.10*smoothstep(.35,.75,cl.g)+.05*m2+.018*fi,.012*fi+.05*smoothstep(.62,.8,m2)*.4);v.y+=c*.12;v.z+=c*.05;
  vec3 pap=lay(screen(vec4(v,0.)).xyz,0);float e=r-WH.z,rr=WI.x*1.17,f=r-rr,g=r-WI.x,fc=clamp(-f*D+.5,0.,1.),on=clamp(-e*D+.5,0.,1.),sh=mix(1.-.5*drop(f,9.)*step(0.,f),1.-.30*drop(-g,7.)*step(g,0.),fc);vec3 o=pap*(1.-.42*drop(e,16.)*step(0.,e));
  /* two small discs of their own over the big one: the title is on one, the three signs on the other */
  for(int i=0;i<2;i++){vec3 z=i==0?T1:T2;if(z.z<1.)continue;float g=distance(p,z.xy)-z.z,q=1.-.5*drop(g,8.)*step(0.,g),b=clamp(-g*D+.5,0.,1.);o*=q;sh*=q;if(b>0.){o=mix(o,lay(screen(vec4(v*vec3(1.,.75,1.)+vec3(0.,.014,0.),0.)).xyz,0),b);on*=1.-b;}}
  /* the sheet with the words lies over half of it */
  float q=1.-.46*drop(-s,26.)*step(s,0.),b=clamp(s*D+.5,0.,1.);o=mix(o*q,pap*(1.-.10*exp(-max(s,0.)/60.)),b);
  O0=vec4(done(o,p),1.);O1=vec4(sh*q,on*(1.-b),fc,1.);O2=keep(v*vec3(1.,.6,1.)+vec3(0.,.02,0.));}`, glsl: `
uniform sampler2D A;uniform vec3 WH;uniform vec2 TU;
vec3 paint(vec2 p){
  vec4 w1=texelFetch(P1,HERE,0);vec3 o=texelFetch(P0,HERE,0).rgb,k=vec3(0.);if(w1.g<=0.)return o;vec2 d=p-WH.xy;
  if(w1.b<1.)k=pow(textureLod(A,.5+turned(d,TU.x)/WH.z*.5/1.01,LD.x).rgb,vec3(1.04,1.02,1.))*(1.04-.10*screen(vec4(.3)).y);
  if(w1.b>0.){vec3 v=kept(texelFetch(P2,HERE,0));v.y+=.05*fb(turned(d,TU.y)*.02);k=mix(k,lay(screen(vec4(v,0.)).xyz,0),w1.b);}
  return mix(o,done(k*w1.r,p),w1.g);}` },

  /* the inside of the sky: by day the sky as it was cut in wood, at night as it is. WH its pole and scale: x, y, radius of the ring; TU how far it has turned; HZ the horizon */
  sky: { ink: 'land', maps: ['home', 'chart'], soft: 64, lod: (u, D) => [copy(2200, u.LA[2], D), copy(492.5, u.WH[2], D)], still: ['LA', 'HZ'], keeps: 'qm', box: (u, E) => [0, 0, E.w, Math.min(E.h, u.LA[1] + 0.74 * u.LA[3] + 2)], plate: LANDS + `
uniform sampler2D A;uniform float HZ;
/* kept: the inks without the figures (at night the colours without the stars); how strong those are, and how much they wear away round the words */
void plate(vec2 p){
  float c=corner(p),q=max(quiet(p),1.-smoothstep(C.z*1.1,C.z*1.8,distance(p,C.xy))),b=boss(p),y=clamp(p.y/HZ,0.,1.);vec2 u=(p-LA.xy)/LA.zw;float l=inland(u),k=dust(p);vec4 z=texelFetch(PQ,AT,0);vec3 a=textureLod(A,lap(u),LD.x).rgb;
  a=a*(NIGHT?vec3(1.2):l<1.?vec3(1.):vec3(1.05,1.05,1.15))+vec3(n*.25,0.,l<1.?NIGHT?.2:.10:.12);float f=1.-smoothstep(.86,.985,y+(z.a-.5)*.07);a=mix(vec3(.44-.36*pow(y,1.3),.015+.16*pow(y,3.),0.),a,l);
  a.x+=c*.08;a.z+=c*.05;
  if(NIGHT){a.z=max(a.z,-k*.7);O0=vec4(mix(printed(vec4(a,k*.45)),indigo(.72+.52*pow(y,2.4)),1.-l)*(1.-.42*b),1.);O1=vec4((1.-l)*(1.-q*.6)*(1.-.42*b),(1.-l)*(1.-q*.7)*(1.-.6*smoothstep(.8,1.,y)),1.-.42*b,1.);}
  else{O0=keep(mix(a,vec3(.03,.05,.0),b*.9));O1=vec4(f*(1.-l)*(1.-b*.9),(q*.62+(z.b-.5)*.34*q*(1.-q)*4.+.1)/.9,0.,1.);}}`, glsl: `
uniform sampler2D M1,SP,MW;uniform vec3 WH;uniform float TU;
vec3 paint(vec2 p){
  vec4 w1=texelFetch(P1,HERE,0);vec2 d=turned(p-WH.xy,TU)/WH.z;
  if(NIGHT){vec3 o=texelFetch(P0,HERE,0).rgb;if(w1.r<=0.)return o;vec2 u=vec2(.5+d.x*.25,.5-d.y*.25);return mix(o+textureLod(MW,u,0.).r*vec3(.10,.12,.15)*w1.r,IK[9]*w1.b,textureLod(SP,u,0.).r*w1.g);}
  vec3 a=kept(texelFetch(P0,HERE,0));float k=dust(p);if(w1.r>0.){vec2 w=.5+d*.373134;if(w.x>0.&&w.y>0.&&w.x<1.&&w.y<1.){float z=w1.g*.9-.1;a.xz+=vec2(.45,.80)*(1.-smoothstep(.34-z,.62-z*.86,textureLod(M1,w,LD.y).r))*w1.r;}}
  a.z=max(a.z,-k*.7);return printed(vec4(a,k*.45));}` },
};
/* what lies still in the paper is worked out once for a size of the page. First: the paper of the night with its stains and folds, the large
   stains, the small ones, the fibres; then the ragged edge of the light in the descent, and what breaks the edge of the glass, of the words and of the sky */
const CLOUDS = HEAD + `in vec2 uv;layout(location=0) out vec4 O;layout(location=1) out vec4 P;uniform vec2 R;
` + NOISE + `void main(){vec2 p=vec2(uv.x,1.-uv.y)*R;
  float m=fb(p*.0042+3.),m2=fb(p*.021+9.),fi=n1(vec2(p.x*.7+n1(p*.03)*18.,p.y*.045)),t=1.-.34*smoothstep(.35,.75,m)-.16*m2-.06*fi-.16*smoothstep(.42,.86,length((p/R-.5)*vec2(1.05,1.))),a=abs(p.x-R.x*.5)-R.x*.1667+3.*(n1(vec2(p.y*.02,4.))-.5),b=p.y-R.y*.5+3.*(n1(vec2(p.x*.02,7.))-.5);
  float fo=.10*exp(-abs(a)/2.2)*sign(a)-.05*exp(-abs(a)/9.)+.09*exp(-abs(b)/2.2)*sign(b)-.05*exp(-abs(b)/9.);O=vec4(.20+.50*t+fo,m,m2,fi);
  P=vec4(((fb(p*.0050+7.)-.5)*.46+(n1(vec2(p.x*.003,p.y*.16))-.5)*.16+.35)/.7,n1(p*.026),n1(p*.09),n1(p*.02));}`;
/* the milky way round the pole, as wide as the chart of the stars there */
const MILKY = HEAD + 'in vec2 uv;out vec4 O;\n' + NOISE + `/* the milky way, where it is: how far a place is from the plane of the galaxy */
float milk(vec2 d){float r=length(d);if(r>1.97)return 0.;float de=(1.-r)*1.5707963,ra=atan(-d.y,d.x),b=asin(clamp(sin(de)*.4560+cos(de)*.8900*cos(ra-3.36604),-1.,1.))*57.29578,cl=fb(d*5.+vec2(9.,2.)),dk=fb(d*9.+vec2(1.,5.));
  return clamp(exp(-sq((b+3.*(cl-.5))/11.))*(.35+1.1*smoothstep(.3,.75,cl))-.55*exp(-sq((b-1.)/4.))*smoothstep(.42,.66,dk),0.,1.);}
void main(){O=vec4(milk((vec2(uv.x,1.-uv.y)-.5)*4.));}`;
/* where there are words: 1 on them, falling off outside over SO; on the water the edge breaks into bars, as light on water does, and so does the whole of it while the words are still coming (QK) */
const WORDS_ON = (bars) => HEAD + 'in vec2 uv;out vec4 O;uniform vec2 R;uniform vec4 Q[16];uniform float QK[16];uniform int QN;uniform float SO;\n' + NOISE + `void main(){vec2 p=vec2(uv.x,1.-uv.y)*R;float q=0.${bars ? ',j=n1(vec2(p.x*.0045+3.,p.y*.17))+.5*n1(vec2(p.x*.011,p.y*.41+7.))-.75' : ''};
  for(int i=0;i<16;i++){if(i>=QN)break;vec2 d=max(abs(p-Q[i].xy)-Q[i].zw,0.);${bars ? 'float s=length(d/vec2(190.,64.))+1.6*(1.-QK[i]);q=max(q,1.-smoothstep(.30,.95,s+j*.8*smoothstep(0.,.45,s)));' : 'q=max(q,QK[i]*(1.-smoothstep(0.,SO,length(d))));'}}O=vec4(q);}`;
/* what is seen: a place, or one with another inside of the instrument's circle, by day, at night, or with the edge of the shadow over them.
   The land of the home (OUT) leans by SH pixels. What does not lean with it is laid on here: the round thing in the ring, behind the edge of
   the mountain and with a little shade round it (BS where its sheet lies, BK the black ink), and the stars */
const COMPOSE = HEAD + `out vec4 O;uniform float D,FH;uniform vec4 I,NF,SK,RB;uniform ivec2 SH,BS;uniform vec2 R;uniform vec3 SC,BK[2];uniform sampler2D A,AN,B,BN,C,CN,ST,QT;
LANDvec3 dusk(vec3 a,vec3 b,float n){float e=4.*n*(1.-n);vec3 c=mix(a,b,n);return mix(c,c*vec3(1.04,.52,.34)+vec3(.11,.026,.0),e*.72);}
void main(){ivec2 c=ivec2(gl_FragCoord.xy);vec2 p=vec2(gl_FragCoord.x,FH-gl_FragCoord.y)/D;float n=SK.y;vec3 o=vec3(0.);
#ifdef EYE
  n=smoothstep(-NF.w,NF.w,NF.z-distance(p,NF.xy));
#endif
#ifdef OUT
  ivec2 s=c+SH,f=c+BS;vec2 q=p+SK.zw;float on=0.,h=0.,sky=RB.w+SK.x>0.?1.-inland((q-LA.xy)/LA.zw):0.;if(RB.w>0.){float r=distance(p,RB.xy)/RB.z;on=clamp((1.-r)*RB.z*D+.5,0.,1.)*sky;h=.10*(1.-on)*sky*exp(-max(r-1.,0.)*22.);}
#ifdef EYE
  if(n<1.){o=texelFetch(A,s,0).rgb*exp(BK[0]*h);if(on>0.)o=mix(o,texelFetch(C,f,0).rgb,on);}
  if(n>0.){vec3 b=texelFetch(AN,s,0).rgb*exp(BK[1]*h);if(on>0.)b=mix(b,texelFetch(CN,f,0).rgb,on);o=n<1.?dusk(o,b,n):b;}
#else
  o=texelFetch(A,s,0).rgb*exp(BK[0]*h);if(on>0.)o=mix(o,texelFetch(C,f,0).rgb,on);
#endif
  if(SK.x*n*sky>0.){float k=texelFetch(ST,c,0).r;if(k>0.)o=mix(o,SC,k*n*(sky-on)*(1.-.8*textureLod(QT,vec2(q.x/R.x,1.-q.y/R.y),0.).r));}
#endif
#ifdef INN
  float in1=1.;
#ifdef OUT
  in1=clamp((I.z-distance(p,I.xy))*D+.5,0.,1.);if(in1>0.){
#else
  {
#endif
  vec3 b=texelFetch(B,c,0).rgb;
#ifdef EYE
  b=n<=0.?b:n>=1.?texelFetch(BN,c,0).rgb:dusk(b,texelFetch(BN,c,0).rgb,n);
#endif
  o=mix(o,b,in1);}
#endif
  O=vec4(o,1.);}`;

/* a promise that is kept by the frames themselves, because a picture goes to the card a strip at a time, is not waited for: it is asked at every frame */
const answer = (p) => { let k = false; p.then(() => { k = true; }, () => { k = true; }); return () => k; };
/* the grain: noise with nothing coarse in it, every value as frequent as every other. The values are put in order together with their places, as whole numbers, which is quick.
   It knows nothing but what it is given, and so can be sent to a worker as it is written here */
function* grains(rng) {
  const n = 128, out = new Uint8Array(n * n * 4), rnd = rng(77), b = new Float32Array(n * n), c = new Float32Array(n * n), o = new Float64Array(n * n), at = (i) => i & (n - 1), K = [0.06, 0.24, 0.4, 0.24, 0.06];
  for (let ch = 0; ch < 3; ch++) {
    const a = new Float32Array(n * n); for (let i = 0; i < n * n; i++) a[i] = rnd(); yield;
    for (let r = 0; r < 3; r++) {
      for (let y = 0; y < n; y++) { for (let x = 0; x < n; x++) { let s = 0; for (let k = -2; k < 3; k++) s += a[y * n + at(x + k)] * K[k + 2]; b[y * n + x] = s; } if (y % 32 === 31) yield; }
      for (let y = 0; y < n; y++) { for (let x = 0; x < n; x++) { let s = 0; for (let k = -2; k < 3; k++) s += b[at(y + k) * n + x] * K[k + 2]; c[y * n + x] = a[y * n + x] - s; } if (y % 32 === 31) yield; }
      for (let i = 0; i < n * n; i++) o[i] = Math.round((c[i] + 1) * 1073741824) * 16384 + i; o.sort(); for (let k = 0; k < n * n; k++) a[o[k] % 16384] = k / (n * n - 1); yield;
    }
    for (let i = 0; i < n * n; i++) out[i * 4 + ch] = a[i] * 255;
  }
  return out;
}
/* what takes long can be done beside the page. `worker` runs a piece of a program there, `beside` a generator (as it is written) to its end: it gives what that gives, or
   nothing where a browser cannot do it */
const worker = (src) => { const u = URL.createObjectURL(new Blob([src], { type: 'text/javascript' })), w = new Worker(u); URL.revokeObjectURL(u); return w; };
const beside = (job) => new Promise((ok) => { try { const w = worker('const g=' + job + ';let r;while(!(r=g.next()).done);postMessage(r.value,[r.value.buffer])'), end = (v) => { w.terminate(); ok(v); }; w.onmessage = (e) => end(e.data); w.onerror = () => end(null); } catch (_) { ok(null); } });
function Ground(cv) {
  const G = V.gl(cv); if (!G) return null;
  const gl = G.gl, E = { G, gl, D: 1, w: 1, h: 1, W: 0, H: 0 }, progs = {}, maps = {}, rounds = {}, plates = {}, frames = {}, mask = {}, given = {}, kept = [null, null];
  const lin = (c) => c.map((v) => Math.log(Math.pow(Math.max(v / 255, 0.01), 2.2)));
  const inks = {}; Object.keys(INK).forEach((k) => { inks[k] = new Float32Array(INK[k].flatMap((c, i) => (i % 5 === 4 ? c.map((v) => v / 255) : lin(c)))); });
  const grey = { internal: gl.R8, format: gl.RED }, FORM = { m: { nearest: true, internal: gl.RGBA8 }, c: { nearest: true, internal: gl.RGBA8 }, q: { nearest: true, internal: gl.RGB10_A2, type: gl.UNSIGNED_INT_2_10_10_10_REV } };
  const sheetOf = (W, H, k) => { const tex = G.tex(W, H, k); return { tex, f: G.fbo(tex), W, H }; }, away = (t) => { if (t) { [].concat(t.tex).forEach((x) => gl.deleteTexture(x)); gl.deleteFramebuffer(t.f); } };
  const line = G.tex(220, 1, { internal: gl.R16F, format: gl.RED, type: gl.FLOAT, nearest: true, data: new Float32Array(SKYLINE.map((v) => (v - 0.5) * 4)) });
  const blank = G.tex(1, 1, { data: new Uint8Array([140, 140, 140, 255]) }), dark = G.tex(1, 1, { data: new Uint8Array([0, 0, 0, 255]) });
  /* a sheet stays bound where it was made, and there a program looks for every picture that it has not been given yet: a browser refuses a drawing that could read what it draws on */
  const unread = () => gl.bindTexture(gl.TEXTURE_2D, dark);
  let off = false, grain = dark;
  /* the grain is made beside the page while the first pictures are on their way, or where a browser cannot do that on the page, in small slices. What has been printed without it is printed again */
  E.grind = () => V.work((function* () { const data = (yield beside('(' + grains + ')(' + U.rng + ')')) || (yield* grains(U.rng)); if (off) return; grain = G.tex(128, 128, { data, nearest: true, repeat: true }); E.forget(); if (E.came) E.came(''); })(), { now: true }).done;
  /* a picture on its way to the card in strips that take about half a millisecond each (grey takes the browser longer, which has to pick it out of the colours): one in a frame,
     or as many as there is time for when somebody waits for it (o.now) */
  function* put(im, mono, o) {
    const t = gl.createTexture(), w = im.naturalWidth || im.width, h = im.naturalHeight || im.height, n = Math.ceil((mono ? 262144 : 524288) / w), f = mono ? gl.RED : gl.RGBA; gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, Math.floor(Math.log2(Math.max(w, h))) + 1, mono ? gl.R8 : gl.RGBA8, w, h);
    for (let y = 0; y < h; y += n) { gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_SKIP_ROWS, y); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, y, w, Math.min(n, h - y), f, gl.UNSIGNED_BYTE, im); gl.pixelStorei(gl.UNPACK_SKIP_ROWS, 0); if (!V.hold) yield o.now ? 1 : 0; }
    gl.bindTexture(gl.TEXTURE_2D, t); gl.generateMipmap(gl.TEXTURE_2D); [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(([a, v]) => gl.texParameteri(gl.TEXTURE_2D, a, v)); return t;
  }
  /* fetching: a picture is asked for once, and is a texture as soon as it has come. `calm`: nobody waits for it yet, and it goes to the card only while nothing
     moves, until somebody does. `first` is somebody who has to see it before it goes there */
  const fetchInto = (box, name, url, mono, calm, first) => {
    const had = box[name]; if (had) { if (!calm) Object.assign(had.o, { calm: false, now: true }); return had.p; } const q = box[name] = { tex: null, o: { calm: !!calm, now: !calm } };
    q.p = V.work((function* () { const im = yield U.bitmap(url); if (off || gl.isContextLost()) return; if (first) { first(im); yield 0; } const t = yield* put(im, mono, q.o); if (im.close) im.close(); q.tex = t; if (E.came) E.came(name); })(), q.o).done.catch(() => { delete box[name]; }); return q.p;
  };
  E.want = (name, calm) => fetchInto(maps, name, GROUND[name], name === 'corona' || name === 'chart', calm, name === 'home' && !TONE.d ? sample : null);
  E.round = (name) => fetchInto(rounds, name, ROUND[name][0], true);
  E.need = (place, calm) => Promise.all(PLACES[place].maps.map((name) => E.want(name, calm)));
  E.has = (name) => !!(maps[name] && maps[name].tex); E.hasRound = (name) => !!(rounds[name] && rounds[name].tex);

  /* ---------- the programs: a place by day (0) or at night (1); `more` its plate, or what else is in it ---------- */
  const prog = E.prog = (place, side, more = '') => {
    const k = place + side + more; if (progs[k]) return progs[k]; const P = PLACES[place], plate = more === 'PLATE', out = plate ? [...P.keeps].map((_, i) => 'layout(location=' + i + ') out vec4 O' + i + ';').join('') : 'out vec4 O;';
    return (progs[k] = G.prog(V.VS, HEAD + (more ? '#define ' + more + '\n' : '') + '#define NIGHT ' + (side ? 'true' : 'false') + '\n' + out + '\n' + NOISE + GLSL + (P.both || '') + (plate ? P.plate : P.glsl) + '\nvoid main(){vec2 p=vec2(gl_FragCoord.x-OF.x,OF.z-gl_FragCoord.y-OF.y)/D;' + (plate ? 'plate(p);}' : 'O=vec4(paint(p),1.);}'), { p: 0 }));
  };
  const small = {}, SHADOW = [5, 6, 7], tool = (k) => small[k] || (small[k] = G.prog(V.VS, k === 'clouds' ? CLOUDS : k === 'milk' ? MILKY : k === 'bars' || k === 'words' ? WORDS_ON(k === 'bars') : COMPOSE.replace('LAND', LANDS.replace(',ST', '')).replace('300 es', '300 es' + (k & 1 ? '\n#define OUT' : '') + (k & 2 ? '\n#define INN' : '') + (k & 4 ? '\n#define EYE' : '')), { p: 0 }));
  const bits = (place) => [PLACES[place].plate && 'PLATE', '', PLACES[place].also].filter((m) => m !== undefined), parts = (place, side) => bits(place).map((m) => prog(place, side, m));
  /* is all of a place there: its pictures, and its programs for this side, which have all drawn before (what is only said to be made may still stop the page the first time) */
  const warmed = new Set(); E.placed = (place, side) => PLACES[place].maps.every(E.has) && (V.hold || parts(place, side).every((p) => warmed.has(p)));
  /* and can the edge of the shadow be seen: it has programs of its own */
  E.dusk = () => V.hold || SHADOW.every((k) => warmed.has(tool(k)));
  /* and all of that before anybody asks for it, a little at a time. Each program draws once where nobody sees it, which is when a driver finishes it, and finishes it for
     as many sheets as it is given: a plate's gets as many as the plate has */
  const scraps = {}, scrap = (keeps) => { if (!scraps[keeps]) { scraps[keeps] = G.fbo([...keeps].map((c) => G.tex(1, 1, FORM[c]))); unread(); } return scraps[keeps]; };
  /* (the programs are asked for at once, and are made while the pictures are on their way. A list of them, and of the sheets that each draws on) */
  E.ask = function* (place, side) {
    const P = PLACES[place], l = [], add = (p, keeps) => l.push([p, keeps || 'c']); for (const m of bits(place)) { add(prog(place, side, m), m === 'PLATE' && P.keeps); yield; } if (place === 'land') { add(prog('body', side)); yield; } if (side) { E.pen(); yield; }
    for (const k of [1, 2, 3, P.bars ? 'bars' : 'words'].concat(place !== 'land' ? 'clouds' : progs['land' + (1 - side)] ? SHADOW : [], place === 'sky' && side ? 'milk' : [])) { add(tool(k)); yield; } return l;
  };
  E.ahead = function* (place, side, calm, first) {
    const there = answer(E.need(place, calm)), l = yield* E.ask(place, side); yield there; if (off) return; yield G.compiled; if (off) return; if (place !== 'land') { clouds(); yield 0; } if (place === 'sky' && side) { milky(); yield 0; } for (const [p, keeps] of l) { if (off) return; if (warmed.has(p)) continue; G.warm(p, scrap(keeps)); warmed.add(p); yield first ? 1 : 0; }
  };

  /* ---------- the sheets ---------- */
  E.resize = (w, h, D) => {
    const W = Math.round(w * D), H = Math.round(h * D); E.w = w; E.h = h; E.D = D; if (cv.width === W && cv.height === H && E.W) return; cv.width = E.W = W; cv.height = E.H = H; E.mx = Math.ceil(8.5 * D); E.my = Math.ceil(5 * D);
    [frames, mask, plates].forEach((l) => { for (const k in l) { away(l[k]); delete l[k]; } }); kept.forEach((t, i) => { away(t); kept[i] = null; }); away(given.clouds); delete given.clouds;
  };
  /* one of them by its name: the land of the home (land0 by day, land1 at night), the place one is in (room0, room1), the one that was before it (last0, last1) */
  const sheet = (name) => { let t = frames[name]; if (!t) { const m = name.startsWith('land') ? 2 : 0; t = frames[name] = Object.assign(sheetOf(E.W + m * E.mx, E.H + m * E.my, FORM.c), { ox: m && E.mx, oy: m && E.my, out: m > 0, done: false, place: '', was: [] }); } return t; };
  E.done = (name, place) => !!(frames[name] && frames[name].done && (!place || frames[name].place === place));
  E.forget = () => { for (const k in frames) { frames[k].done = false; frames[k].was.length = 0; } };
  /* what is no longer looked at is given back */
  E.leave = (...names) => names.forEach((k) => { if (!frames[k]) return; away(frames[k]); delete frames[k]; const s = +k.slice(-1); if (k.startsWith('room') && kept[s]) { away(kept[s]); kept[s] = null; } });
  /* one place straight into another: the one that was is what lies outside now */
  E.swap = () => [0, 1].forEach((s) => { const t = frames['last' + s]; if (frames['room' + s]) frames['last' + s] = frames['room' + s]; else delete frames['last' + s]; if (t) { frames['room' + s] = t; t.done = false; t.was.length = 0; } else delete frames['room' + s]; });
  const onto = (p, t) => { gl.bindFramebuffer(gl.FRAMEBUFFER, t ? t.f : null); gl.viewport(0, 0, t ? t.W : E.W, t ? t.H : E.H); gl.disable(gl.BLEND); return p.use().u; };
  const clouds = () => { if (given.clouds) return given.clouds.tex; const tex = [0, 1].map(() => G.tex(E.W, E.H, FORM.m)), t = given.clouds = { tex, f: G.fbo(tex), W: E.W, H: E.H }; gl.uniform2f(onto(tool('clouds'), t).R, E.w, E.h); G.full(); return tex; };
  const milky = () => { if (given.milk) return given.milk.tex; const t = given.milk = sheetOf(1024, 1024, grey); onto(tool('milk'), t); G.full(); return t.tex; };
  /* where the words of a place are ('out' the home, 'inn' the room): list is [[middle x, y, half its width, half its height, 1 if they were there before the room was, how far they have come by themselves (whole, if nothing is said)]...], up how far the others have come. True if they are not where they were */
  E.words = (where, list, soft, bars, up = 1) => {
    let m = mask[where]; const n = Math.min(16, list.length), on = (q) => (q[4] ? 1 : up) * (q[5] === undefined ? 1 : q[5]); if (!m && !n) return false; if (!m) m = mask[where] = { tex: null, f: null, was: [], n: 0 };
    let same = m.was.length === n * 5 + 1 && m.was[n * 5] === soft; for (let i = 0; same && i < n * 4; i++) same = m.was[i] === list[i >> 2][i & 3]; for (let i = 0; same && i < n; i++) same = m.was[n * 4 + i] === on(list[i]); if (same) return false; m.was.length = 0; for (let i = 0; i < n * 4; i++) m.was.push(list[i >> 2][i & 3]); for (let i = 0; i < n; i++) m.was.push(on(list[i])); m.was.push(soft); m.n++;
    const W = bars ? E.W : Math.ceil(E.w / 4), H = bars ? E.H : Math.ceil(E.h / 4); if (m.W !== W || m.H !== H) { away(m.tex && m); Object.assign(m, sheetOf(W, H, grey)); }
    const u = onto(tool(bars ? 'bars' : 'words'), m); gl.uniform2f(u.R, E.w, E.h); gl.uniform1f(u.SO, soft); gl.uniform1i(u.QN, n); if (n) { gl.uniform4fv(u.Q, new Float32Array(m.was.slice(0, n * 4))); gl.uniform1fv(u.QK, new Float32Array(m.was.slice(n * 4, n * 5))); } G.full(); return true;
  };
  /* a drawing as one more plate, by the pen: the stars over a land, or ('SP') those round the pole, n by n with their middle in the middle. draw(L) as for a layer of the lines, in pixels of the page, k of the plate's to one */
  let pen = null; E.pen = () => { if (!pen) pen = Pen(G); return G.compiled(); };   /* (asked for before it is needed: true when it can draw) */
  E.plate = (name, n, k, draw) => { const W = n || E.W, H = n || E.H; let t = plates[name]; if (!t || t.W !== W || t.H !== H) { away(t); t = plates[name] = sheetOf(W, H, grey); } const p = pen || (E.pen(), pen), l = { runs: [], count: 0, x: n / 2 / k, y: n / 2 / k, z: 1, g: 0 }; p.dye(0, WHITE); p.take(l, draw); p.lay([l], 1, W, H, k, NONE, ONES, t.f); p.drop(l); };
  E.hasPlate = (name) => !!plates[name];

  const draw = (p, P, t, v, box, own) => {
    if (box) { const x0 = Math.max(0, Math.floor(box[0] * E.D) + t.ox), y0 = Math.max(0, Math.floor(box[1] * E.D) + t.oy), x1 = Math.min(t.W, Math.ceil(box[2] * E.D) + t.ox), y1 = Math.min(t.H, Math.ceil(box[3] * E.D) + t.oy); if (x1 <= x0 || y1 <= y0) return; gl.enable(gl.SCISSOR_TEST); gl.scissor(x0, t.H - y1, x1 - x0, y1 - y0); }
    const u = onto(p, t), D = E.D, w = mask[t.out ? 'out' : 'inn'], c = v.ring; let n = 0; const tex = (k, x) => { if (u[k]) G.bind(u[k], n++, x || dark); };
    gl.uniform2f(u.R, E.w, E.h); gl.uniform1f(u.D, D); gl.uniform1f(u.T, v.t || 0); gl.uniform1f(u.RP, D < 1.3 ? 3 : D < 1.8 ? 4 : 5); gl.uniform3f(u.OF, t.ox, t.oy, E.H + 2 * t.oy); if (c) gl.uniform4f(u.C, c[0], c[1], c[2], 0);
    gl.uniform3fv(u.IK, inks[P.ink]); if (u.IL) gl.uniform3fv(u.IL, inks.land.subarray(0, 12)); if (P.lod) { const l = P.lod(v.u, D); gl.uniform4f(u.LD, l[0], l[1] || 0, l[2] || 0, 0); }
    tex('GR', grain); tex('QT', w && w.tex); if (u.PP || u.PQ) { const q = clouds(); onto(p, t); tex('PP', q[0]); tex('PQ', q[1]); } if (u.MW) { const q = milky(); onto(p, t); tex('MW', q); } if (own) own.tex.forEach((x, i) => tex('P' + i, x));
    P.maps.forEach((q, k) => tex(['A', 'M1', 'M2'][k], maps[q].tex)); tex('SL', line); tex('ST', plates[v.sky] && plates[v.sky].tex); tex('SP', plates.SP && plates.SP.tex); if (v.rounds) for (const k in v.rounds) tex(k, E.hasRound(v.rounds[k]) ? rounds[v.rounds[k]].tex : blank);
    for (const k in v.u) { const q = v.u[k], z = u[k]; if (z) { if (typeof q === 'number') gl.uniform1f(z, q); else if (q.length === 4) gl.uniform4f(z, q[0], q[1], q[2], q[3]); else if (q.length === 3) gl.uniform3f(z, q[0], q[1], q[2]); else gl.uniform2f(z, q[0], q[1]); } }
    G.full(); warmed.add(p); if (box) gl.disable(gl.SCISSOR_TEST);
  };
  /* a part of the home's land, or all of it (no box) */
  E.land = (side, v, box) => { const t = sheet('land' + side); t.done = true; draw(prog('land', side, v.more), PLACES.land, t, v, box); };
  /* the round thing in the ring r. True if it was not there yet */
  E.body = (side, name, r) => {
    if (!E.hasRound(name)) return false; const n = 2 * Math.ceil((r.R + 1) * E.D), x = Math.round(r.cx * E.D) - n / 2, y = Math.round(r.cy * E.D) - n / 2, k = 'body' + side, at = name + x + ',' + y; let t = frames[k]; if (t && t.W !== n) { away(t); t = null; } if (!t) t = frames[k] = Object.assign(sheetOf(n, n, FORM.c), { was: [] });
    if (t.place === at) return false; t.place = at; t.ox = -x; t.oy = y + n - E.H; t.done = true; draw(prog('body', side), PLACES.body, t, { u: { RB: [r.cx, r.cy, r.R, 1], RK: roundK(name) }, rounds: { B: name } }); return true;
  };
  /* the place one is in, by day (side 0) or at night (1), and of that only what is another than when it was printed last. v: { place, t the time, u: { what the shader needs }, rounds: { sampler: name }, sky: the plate of its stars, ring: the φ's disc, more }. True if there was anything to do */
  E.print = (side, v) => {
    const t = sheet('room' + side), P = PLACES[v.place], was = t.was; let n = 0, level = t.done && t.place === v.place ? 0 : 3; t.place = v.place;
    const see = (x, l) => { if (was[n] !== x) { was[n] = x; if (level < l) level = l; } n++; }; see(mask.inn ? mask.inn.n : 0, 3); see(v.more || '', 2); see(v.sky ? v.key : '', 3); for (let i = 0; i < 3; i++) see(v.ring[i], 3);
    for (const k in v.u) { const q = v.u[k], l = P.still.includes(k) ? 3 : 2; if (typeof q === 'number') see(q, l); else for (let i = 0; i < q.length; i++) see(q[i], l); } if (v.rounds) for (const k in v.rounds) see(E.hasRound(v.rounds[k]) ? v.rounds[k] : '', 2); see(v.t || 0, 1); if (!level) return false; t.done = true;
    if (level === 3 && P.plate) { let k = kept[side]; if (!k || k.keeps !== P.keeps) { away(k); const tex = [...P.keeps].map((c) => G.tex(E.W, E.H, FORM[c])); k = kept[side] = { tex, f: G.fbo(tex), W: E.W, H: E.H, ox: 0, oy: 0, keeps: P.keeps }; } draw(prog(v.place, side, 'PLATE'), P, k, v); }
    draw(prog(v.place, side, v.more), P, t, v, level < 3 && P.box ? P.box(v.u, E, level) : null, P.plate && kept[side]); return true;
  };
  /* to the screen. q: { out, inn: sheets by their names without the side, or ''; iris: [x, y, r]; nf: the edge of the shadow [0 day, 1 night or 2 both, x, y, r, soft]; lean: [x, y] in pixels; land: where the land lies; ring; body: is there a round thing in it; stars: is the sky to be seen } */
  E.show = (q) => {
    const nf = q.nf, eye = nf[0] === 2, side = nf[0] === 1 ? 1 : 0, u = onto(tool((q.out ? 1 : 0) + (q.inn ? 2 : 0) + (eye ? 4 : 0)), null), land = q.out === 'land'; gl.uniform1f(u.D, E.D); gl.uniform1f(u.FH, E.H); if (u.NF) gl.uniform4f(u.NF, nf[1], nf[2], nf[3], nf[4]); if (u.I) gl.uniform4f(u.I, q.iris[0], q.iris[1], q.iris[2], 0); const at = (k, i, t) => { if (u[k]) G.bind(u[k], i, t || dark); };
    if (q.out) {
      const lx = land ? q.lean[0] : 0, ly = land ? q.lean[1] : 0, stars = land && q.stars && nf[0] && plates.home ? 1 : 0, s = eye ? 0 : side, body = land && q.body, b = frames['body' + s], b1 = frames.body1; gl.uniform2i(u.SH, (land ? E.mx : 0) - lx, (land ? E.my : 0) + ly); gl.uniform4f(u.SK, stars, side, -lx / E.D, -ly / E.D); at('A', 0, sheet(q.out + s).tex); if (eye) at('AN', 1, sheet(q.out + 1).tex);
      gl.uniform2f(u.R, E.w, E.h); if (q.land) gl.uniform4f(u.LA, q.land[0], q.land[1], q.land[2], q.land[3]); if (q.ring) gl.uniform4f(u.RB, q.ring.cx, q.ring.cy, q.ring.R, body && b ? 1 : 0); if (b) gl.uniform2i(u.BS, b.ox, b.oy); const k = inks.land, z = 1 / 2.2; gl.uniform3fv(u.BK, eye ? [k[9] * z, k[10] * z, k[11] * z, k[24] * z, k[25] * z, k[26] * z] : side ? [k[24] * z, k[25] * z, k[26] * z, 0, 0, 0] : [k[9] * z, k[10] * z, k[11] * z, 0, 0, 0]); gl.uniform3f(u.SC, k[27], k[28], k[29]);
      at('C', 7, body && b && b.tex); at('CN', 8, body && b1 && b1.tex); at('ST', 4, stars ? plates.home.tex : null); at('QT', 5, mask.out && mask.out.tex); at('SL', 6, line);
    }
    if (q.inn) { at('B', 2, sheet(q.inn + (eye ? 0 : side)).tex); if (eye) at('BN', 3, sheet(q.inn + 1).tex); }
    G.full();
  };
  E.end = () => { off = true; G.end(); };
  return E;
}
const WHITE = [255, 255, 255], NONE = [0, 0, 0, 0], ONES = [1, 1];
/* where there is no webgl nothing is printed: the sheet stays bare, the instrument is drawn on it in ink, and by night the stars are on it */
let bare = false;
function Bare(cv) {
  const no = () => {}, never = () => false, x = U.ctx(cv), charts = {}; let shown = '', n = 0;
  return { D: 1, W: 0, has: never, hasRound: never, round: no, want: () => Promise.resolve(), need: () => Promise.resolve(), placed: () => true, dusk: () => true, words: never, print: never, body: never, done: () => true, leave: no, show: no, swap: no, end: no, grind: () => Promise.resolve(), *ask() {}, *ahead() {},
    resize(w, h, D) { this.D = D; this.W = Math.round(w * D); cv.width = this.W; cv.height = Math.round(h * D); shown = ''; for (const k in charts) if (k !== 'SP') delete charts[k]; }, hasPlate: (name) => !!charts[name],
    plate(name, m, k, draw) { const W = m || cv.width, H = m || cv.height, c = U.canvas(W, H), p = Quill(c), l = { runs: [], count: 0, x: m / 2 / k, y: m / 2 / k, z: 1, g: 0 }; p.dye(0, WHITE); p.take(l, draw); p.lay([l], 1, W, H, k, NONE); charts[name] = c; n++; },
    /* the stars over a land, or those round the pole, turned as far as they are; and by day the sun on the water */
    sky(name, P, turn) {
      const c = charts[name], sun = name === 'sun', sig = name + n + (name === 'SP' ? turn.toFixed(2) : sun ? [P.x, P.y, P.r].join() : ''); cv.style.visibility = c || sun ? '' : 'hidden'; if (!(c || sun) || sig === shown) return; shown = sig; const D = this.D;
      if (sun) { x.setTransform(D, 0, 0, D, 0, 0); x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, cv.width, cv.height); x.fillStyle = rgb(SUN); x.beginPath(); x.arc(P.x, P.y, P.r - 1, 0, TAU); x.fill(); return; }
      x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-over'; x.fillStyle = '#0c1636'; x.fillRect(0, 0, cv.width, cv.height); x.globalCompositeOperation = 'screen';
      if (name === 'SP') { x.setTransform(D, 0, 0, D, P.x * D, P.y * D); x.rotate(turn); x.drawImage(c, -2 * P.R, -2 * P.R, 4 * P.R, 4 * P.R); } else x.drawImage(c, 0, 0, cv.width, cv.height);
    } };
}
/* what a round thing needs to be sampled: is it a body or a field, how warm, how large its circle is in it, its proportions */
const roundK = (name) => { const r = name && ROUND[name]; return r ? [r[1] + 1, r[2], CUT[r[1]].r, CUT[r[1]].a] : [0, 0, 1, 1]; };
