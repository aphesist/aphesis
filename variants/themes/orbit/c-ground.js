/* the ground: everything that is a picture. One WebGL context. Each place is a program that paints a whole screen into a
   texture and is painted again only when something in it has changed; what is seen is one of those textures, or two with
   the instrument's circle between them, and the one line over it (d-line.js). All lengths are CSS pixels from the top left. */

/* inks: paper, blue, warm, black, and the light that is laid on last. By day, then by night: the same plates */
const INK = {
  land: [[252, 244, 222], [50, 108, 194], [204, 98, 38], [22, 24, 28], [251, 245, 226], [200, 212, 222], [12, 22, 54], [32, 24, 44], [4, 6, 13], [243, 238, 220]],
  eclipse: [[222, 214, 200], [20, 44, 84], [150, 62, 30], [6, 9, 16], [246, 240, 224], [186, 190, 200], [11, 19, 44], [44, 22, 34], [4, 5, 11], [243, 238, 220]],
  vellum: [[245, 235, 208], [58, 106, 184], [198, 98, 44], [22, 24, 28], [251, 245, 226], [196, 208, 222], [12, 24, 60], [30, 26, 50], [4, 7, 16], [243, 238, 220]],
};
const GLSL = `#version 300 es
precision highp float;precision highp int;
in vec2 uv;out vec4 O;
uniform vec2 R;uniform float D,T,RP,GQ;uniform vec4 C,NF,Q[16];uniform float NM;uniform int QN;uniform vec3 IK[10];uniform sampler2D GR;
#define TAU 6.2831853
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n1(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*n1(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
float sq(float v){return v*v;}
/* how far the earth's shadow has come over this place: 0 day, 1 night */
float night(vec2 p){return NM<.5?0.:NM<1.5?1.:smoothstep(-NF.w,NF.w,NF.z-distance(p,NF.xy));}
/* where there are words: 1 on them, falling off outside */
float quiet(vec2 p,float soft){float q=0.;for(int i=0;i<QN;i++){vec2 d=max(abs(p-Q[i].xy)-Q[i].zw,0.);q=max(q,1.-smoothstep(0.,soft,length(d)));}return q;}
/* the print: ruled lines carry the blue, as in the skies of steel engravings, grain carries the rest; the inks take light from one another */
vec3 lay(vec3 q,int o){return exp((IK[o]+q.x*IK[o+1]+q.y*IK[o+2]+q.z*IK[o+3])/2.2);}
vec3 shade(vec3 c,float n){float e=4.*n*(1.-n);return mix(c,c*vec3(1.04,.52,.34)+vec3(.11,.026,.0),e*.72);}
vec4 screen(vec4 q){
  ivec2 c=ivec2(gl_FragCoord.xy);vec3 g=texelFetch(GR,c&127,0).rgb;float L=abs(fract((floor(R.y*D)-gl_FragCoord.y)/RP)*2.-1.);
  vec3 s=vec3(L*.82+g.r*.18,g.g,g.b);return vec4(mix(q.xyz,clamp((q.xyz-s)/.6+.5,0.,1.35),vec3(.24,.15,.20)*GQ),clamp(q.w,0.,1.));}
vec3 printed(vec4 q,float n){
  vec4 o=screen(q);vec3 k=n<=0.?lay(o.xyz,0):n>=1.?lay(o.xyz,5):mix(lay(o.xyz,0),lay(o.xyz,5),n);return mix(shade(k,n),mix(IK[4],IK[9],n),o.w);}
/* specks on the plate: some took no ink, some took too much */
float dust(vec2 p){vec2 c=floor(p/83.),f=p-(c+.5)*83.;float h=h1(c);if(h>.17)return 0.;vec2 o=(vec2(h1(c+7.),h1(c+13.))-.5)*66.;float r=.35+h*5.5;return (1.-smoothstep(r-.5,r+.5,length(f-o)))*(h1(c+3.)>.42?1.:-1.);}
float corner(vec2 p){vec2 q=(p/R-.5)*vec2(1.05,1.);return smoothstep(.42,.86,length(q));}
vec2 lap(vec2 u){return vec2(1.-abs(mod(u.x,2.)-1.),min(abs(u.y),1.));}
/* the φ's own small disc in the corner of a screen: 1 on it */
float boss(vec2 p){return clamp((C.z-distance(p,C.xy))*D+.5,0.,1.);}
/* the disc stays one lamp while things pass through it: what is light or dark over a large part of a round picture is taken out of it, and the drawing stays */
float lamp(sampler2D s,vec2 u){float w=log2(float(textureSize(s,0).x)/11.);return clamp(texture(s,u).r+(.56-textureLod(s,u,w).r)*.86,0.,1.);}
/* a round thing as plates: its light, and how warm it is printed */
vec3 roundInk(float t,float w){t=(t-.58)*1.35+.62;float d=clamp(1.10-t*1.08,0.,1.15);return vec3(d*(1.16-w),d*(.06+w),smoothstep(.42,.0,t)*.85);}
vec2 turned(vec2 d,float a){float c=cos(a),s=sin(a);return vec2(c*d.x+s*d.y,c*d.y-s*d.x);}
/* the sheet after sunset: indigo paper, with the stains, the folds and the grain that it has by day. g how light it is */
vec3 indigo(vec2 p,float g){
  float m=fb(p*.0042+3.),m2=fb(p*.021+9.),fi=n1(vec2(p.x*.7+n1(p*.03)*18.,p.y*.045)),t=1.-.34*smoothstep(.35,.75,m)-.16*m2-.06*fi-.16*corner(p),a=abs(p.x-R.x*.5)-R.x*.1667+3.*(n1(vec2(p.y*.02,4.))-.5),b=p.y-R.y*.5+3.*(n1(vec2(p.x*.02,7.))-.5);
  float fo=.10*exp(-abs(a)/2.2)*sign(a)-.05*exp(-abs(a)/9.)+.09*exp(-abs(b)/2.2)*sign(b)-.05*exp(-abs(b)/9.);vec3 h=texelFetch(GR,ivec2(gl_FragCoord.xy)&127,0).rgb;
  return vec3(.112,.168,.298)*max(0.,g*(.70+.50*t+fo))*(.89+.22*h.r)+vec3(.030,.034,.032)*step(.90,h.g);}
`;
/* the edge of the land of the first picture */
const LANDS = `
uniform sampler2D SL,ST;uniform vec4 LA;
float edge(float x){x=1.-abs(mod(x,2.)-1.);float f=clamp(x,0.,1.)*219.;int i=int(min(f,218.));return mix(texelFetch(SL,ivec2(i,0),0).r,texelFetch(SL,ivec2(i+1,0),0).r,f-float(i))*.25+.5;}
float inland(vec2 u){return clamp((u.y-edge(u.x))*LA.w*D*.8+.5,0.,1.);}
`;
const PLACES = {
  /* the volcano. A round thing stands behind it like a great moon, or takes the whole field. PL: the crater x, y, the size and how much it smokes; DR how far the sky has drifted; FT the foot of the sheet inked darker, in a low window, where the marks would stand on bright land (less under the φ) */
  land: { ink: 'land', maps: ['home'], glsl: LANDS + `
uniform sampler2D A,B;uniform vec4 RB,RK,PL;uniform float DR,FT;
/* the smoke of the crater: round heads with creases between them, that grow on the way up and lean with the wind */
float fb3(vec2 p){float s=0.,a=.5;for(int i=0;i<3;i++){s+=a*n1(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
float heads(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*abs(2.*n1(p)-1.);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.52;}return s;}
float puff(vec2 s){float h=-s.y,H=max(h,0.),x=s.x-.02*H-.30*pow(H,1.6)-.03*sin(h*3.1-T*.35)*H,w=.022+.22*pow(H,.70),g=.12+.36*H;if(abs(x)>w*2.6+.05)return -1.;
  vec2 u=vec2(x/g,log(g)/.36+T*.13),q=vec2(fb3(u*1.1+vec2(4.,4.+T*.04)),fb3(u*1.1+vec2(14.,7.)))-.47;return 1.-pow(abs(x+q.x*w*1.5)/w,1.7)+1.9*(heads(u+q*1.1+vec2(3.,0.))-.33)-.9*smoothstep(.72,2.,h+q.y*.5)-.4*smoothstep(.02,-.02,h);}
vec3 paint(vec2 p){
  float n=night(p);vec2 u=(p-LA.xy)/LA.zw;float q=quiet(p,46.),l=inland(u);vec2 v=vec2(u.x+DR,min(u.y,edge(u.x+DR)-.002));vec3 a=l>=1.?texture(A,lap(u)).rgb:l<=0.?texture(A,lap(v)).rgb:mix(texture(A,lap(v)).rgb,texture(A,lap(u)).rgb,l);
  a+=(a-textureLod(A,lap(l>.5?u:v),4.5).rgb)*.30;float c=corner(p),up=1.-clamp(p.y/R.y*1.5,0.,1.);
  if(PL.w>0.){vec2 s=(p-PL.xy)/(PL.z*PL.w);if(s.y<.05&&s.y>-2.2&&s.x>-.6&&s.x<1.7){float m=puff(s);if(m>0.){float t=clamp(.46+(m-puff(s-vec2(.040,.050)))*.75+(m-puff(s-vec2(.018,.022)))*.9,0.,1.),o=smoothstep(0.,.22,m)*(1.-.9*smoothstep(1.12,2.16,-s.y))*(1.-l*step(0.,s.y));a=mix(a,mix(mix(vec3(.38,.10,.13),vec3(.03,.045,.0),t),mix(vec3(.50,.1,.10),vec3(.10,.0,.0),t),n),o*.88);}}}
  a.y*=mix(1.-.62*(1.-l)*smoothstep(.58,.30,u.y),1.,n);a*=mix(vec3(.80,1.02,.88),vec3(1.18),n);a=mix(a,textureLod(A,lap(u),5.).rgb*mix(.62,1.2,n),q*.86);a.x+=c*.06+n*(.16+.2*up);a.z+=c*.05+FT*(1.-n)*smoothstep(R.y-158.,R.y-62.,p.y)*mix(.3,1.,smoothstep(.09,.24,abs(p.x/R.x-.5)));
  float s=0.,on=0.;
  if(RK.x>.5){vec2 d=(p-RB.xy)/RB.z;float r=length(d);
    if(RK.x<1.5){float t=lamp(B,.5+d*RK.z*vec2(1.,1./RK.w));on=clamp((1.-r)*RB.z*D+.5,0.,1.)*(1.-l);vec3 k=roundInk(t,RK.y);a=mix(a,k*mix(1.,1.1,n),on);a.z+=.10*(1.-on)*(1.-l)*exp(-max(r-1.,0.)*22.);}
    else{vec2 w=.5+d*RK.z*vec2(1.,1./RK.w);vec2 e=smoothstep(vec2(0.),vec2(.03),min(w,1.-w));float t=mix(.56,lamp(B,clamp(w,0.,1.)),e.x*e.y);a=mix(roundInk(t,RK.y),vec3(.42*(1.1-RK.y),.42*(.1+RK.y),0.),q*.8);a.xz+=c*.08;a*=mix(1.,1.12,n);on=1.;}}
  if(n>0.)s=texture(ST,p/R).r*(1.-l)*(1.-on)*n*(1.-q*.8);
  float k=dust(p);a.z=max(a.z,-k*.8);return printed(vec4(a,max(s,k*.55)),n);}` },

  /* the gate: an eye over the same mountain. It is the glass, lying down; what lies behind it stands on its head in it, and a round thing in its middle looks out.
     LU and LL the circles of the upper and of the lower lid (LU.w 0: it is shut), EC its middle, IR the ring of the iris (IR.w: at night it is the sky that is in it), PU the pupil */
  oculus: { ink: 'land', maps: ['home'], glsl: LANDS + `
uniform sampler2D A,B;uniform vec4 LU,LL,IR,RK;uniform vec2 EC;uniform float PU,FT;
float cut(float d,float per,float v){return v<.03?0.:clamp((v-abs(fract(d/per)*2.-1.))*per*D*.5+.5,0.,1.);}
vec3 paint(vec2 p){
  float n=night(p),c=corner(p),q=quiet(p,46.),k=dust(p);vec2 u=(p-LA.xy)/LA.zw;float l=inland(u),up=1.-clamp(p.y/R.y*1.5,0.,1.);
  vec3 a=texture(A,lap(u)).rgb;a+=(a-textureLod(A,lap(u),4.5).rgb)*.30;a.y*=mix(1.-.62*(1.-l)*smoothstep(.58,.30,u.y),1.,n);a*=mix(vec3(.80,1.02,.88),vec3(1.18),n);a=mix(a,textureLod(A,lap(u),5.).rgb*mix(.62,1.2,n),q*.8*(1.-l));a.x+=c*.06+n*(.16+.2*up);a.z+=c*.05+FT*(1.-n)*l*smoothstep(R.y-190.,R.y-40.,p.y);
  float s=n>0.?texture(ST,p/R).r*(1.-l)*n*(1.-q*.8):0.,e1=distance(p,LU.xy)-LU.z,e2=distance(p,LL.xy)-LL.z,e=max(e1,e2),in1=clamp(-e*D+.5,0.,1.)*LU.w;
  a.z=max(a.z+(.05*exp(-max(e,0.)/20.)+.46*cut(e,5.,.52*exp(-max(e,0.)/30.)))*(1.-in1)*LU.w,-k*.8);vec3 o=printed(vec4(a,max(s,k*.55)),n);if(in1<=0.)return o;
  /* the white of it is paper, and the lids throw their shade on it */
  vec3 b=textureLod(A,lap((EC-(p-EC)*1.9-LA.xy)/LA.zw),2.6).rgb;float lid=exp(min(e1,0.)/34.),low=exp(min(e2,0.)/16.);float sh=max(cut(e1,4.2,.86*lid),cut(e2,4.2,.62*low));vec3 v=b*vec3(.13,.17,.10)+vec3(.0,.03,.0);v.z+=.78*sh+.05*lid;v.x+=.22*sh;
  vec2 d=(p-IR.xy)/max(IR.z,1.);float r=length(d),on=0.;
  if(r<1.02&&IR.z>1.){vec3 w=roundInk(lamp(B,.5+d*RK.z*vec2(1.,1./RK.w)),RK.y)*mix(1.,1.1,n);w=mix(w,vec3(.42+.38*r*r,.03,.02+.09*r),IR.w*n);float ag=atan(d.y,d.x)/TAU,rim=smoothstep(.70,1.,r);w.z+=.14*rim+.80*max(clamp((.96*rim-abs(fract(ag*216.)*2.-1.))*r*IR.z*TAU/216.*D*.5+.5,0.,1.)*step(.03,rim),cut(e1,4.2,.74*lid));w=mix(w,vec3(1.,.5,1.15),clamp((PU-r*IR.z)*D+.5,0.,1.));on=clamp((1.-r)*IR.z*D+.5,0.,1.);v=mix(v,w,on);}
  vec3 o1=printed(vec4(v,0.),n);if(n>0.)o1=mix(o1,shade(indigo(p,1.02)*(1.14-.36*(b.z+.5*b.x))*(1.-.10*lid)*(1.-.62*sh),n),n*(1.-on));return mix(o,o1,in1);}` },

  /* totality over the same mountain; at night the moon in the earth's shadow. LT how much of the daylight is there: when it has come back, the middle of the sheet is bare paper and the land is only at its edges. DK the disc; DH the diamond: its angle, how much of it, how much of the corona is there, how much of the disc;
     TN a fall through round things, each inside the last: how far, their number, is it on */
  eclipse: { ink: 'eclipse', maps: ['home', 'corona', 'redmoon'], glsl: LANDS + `
uniform sampler2D A,M1,M2,B0,B1,B2;uniform vec4 DK,DH,TN,K0,K1,K2;uniform float LT;uniform vec3 IL[4];
vec3 sheet(vec2 p,vec2 u,float c,float rim){vec3 a=texture(A,lap(u)).rgb;a+=(a-textureLod(A,lap(u),4.5).rgb)*.3;a*=vec3(.86,1.1,.86);
  float v=length((p-R*.5)/(R*vec2(.50,.51)))+(fb(p*.0050+7.)-.5)*.46+(n1(vec2(p.x*.003,p.y*.16))-.5)*.16,e=smoothstep(.66,1.42,v);a*=e*.60;
  float m=fb(p*.0042+3.);a.y+=.022+.07*smoothstep(.35,.8,m)+c*.10;a.z+=.018*n1(vec2(p.x*.7+n1(p*.03)*18.,p.y*.045))+c*.03+rim*.8;vec4 o=screen(vec4(a,0.));return exp((IL[0]+o.x*IL[1]+o.y*IL[2]+o.z*IL[3])/2.2);}
vec3 well(sampler2D s,vec4 k,vec2 d,vec3 a){float t;if(k.x<1.5)t=lamp(s,.5+d*k.z*vec2(1.,1./k.w));else t=lamp(s,clamp(.5+d*k.z*vec2(1.,1./k.w),0.,1.));return roundInk(t,k.y)*vec3(1.05,.95,1.)+vec3(.30,0.,.20);}
vec3 paint(vec2 p){
  float n=night(p);vec2 u=(p-LA.xy)/LA.zw;vec3 a=texture(A,lap(u)).rgb;float l=inland(u),up=1.-clamp(p.y/R.y*1.5,0.,1.),c=corner(p);
  vec2 d=(p-DK.xy)/DK.z;float r=length(d),g=atan(d.y,d.x);vec2 e=d/max(r,1e-3);
  float hz=exp(-sq((u.y-.70)/.115)),dim=1.-DH.z;vec3 day=a*vec3(1.5,.75,.9)+vec3(.46+.22*up+c*.2+.25*dim,0.,.05+.12*c+.16*dim),ng=a*1.2+vec3(.22+.2*up+c*.15+.3*dim,0.,.05+.1*c+.2*dim);
  day+=vec3(-.62,.42,-.05)*hz*(1.-l*.8)*(1.-dim*.6);
  float hi=0.;vec3 add=vec3(0.);
  if(n<1.){vec2 w=.5+d*vec2(118./1080.,118./800.),q=smoothstep(vec2(0.),vec2(.10),min(w,1.-w));float k=texture(M1,clamp(w,0.,1.)).r*q.x*q.y;
    float f=n1(e*7.+vec2(r*1.9-T*.55,0.))*.55+n1(e*19.+vec2(0.,r*3.1-T*.9))*.45;k=pow(max(k,0.),1.05)*(.62+.72*f);
    float N=220.*exp2(floor(log2(max(r,1.))*1.)),L=abs(fract(g/TAU*N+.5)*2.-1.),aa=max(N*2./(TAU*r*DK.z*D),.12),j=clamp((k*1.5-L)/aa+.5,0.,1.);
    hi=mix(k,j*(.35+.65*smoothstep(0.,.35,k)),.55)*DH.z*(1.-.35*l);add=vec3(.42,.13,.11)*exp(-sq((r-1.012)*55.))*smoothstep(.35,.75,n1(e*5.+2.))*DH.z;}
  float disc=clamp((1.-r)*DK.z*D+.5,0.,1.)*DH.w;day=mix(day,vec3(1.3,.5,1.4),disc);hi*=1.-disc;
  /* the diamond: the one point of the sun that is seen */
  if(DH.y>.001&&n<1.){vec2 o=vec2(cos(DH.x),sin(DH.x));vec2 v=d-o*1.002;float dd=dot(v,v);vec2 w=vec2(dot(v,o),dot(v,vec2(-o.y,o.x)));float z=exp(-dd*190.)*1.6+exp(-abs(w.x)*70.)*exp(-abs(w.y)*3.4)*.8+exp(-abs(w.y)*70.)*exp(-abs(w.x)*3.4)*.8;hi=max(hi,DH.y*z);add+=DH.y*vec3(.95,.60,.16)*(exp(-sqrt(dd)*5.5)*.62+.10*exp(-abs(r-1.)*16.)*smoothstep(-.2,1.,dot(e,o)));}
  if(n>0.){float s=texture(ST,p/R).r*(1.-l)*smoothstep(1.02,1.5,r+dim*3.);hi=mix(hi,s,n);}
  vec3 q=mix(day,ng,n);float lt=LT,rm=0.;
  /* the fall */
  if(TN.z>.5){float z0=DK.z*exp(TN.x);if(r*DK.z<z0){float i=0.;
    float z1=z0/3.6,z2=z1/3.6;vec2 x=d*DK.z;float ry=r*DK.z;
    vec3 t0=K0.x>0.?well(B0,K0,x/z0,q):q+vec3(.25,0.,.2);vec3 t=t0;float g0=K0.x>0.?0.:1.,on=clamp((z0-ry)*D+.5,0.,1.),rim=exp(-abs(z0-ry)*1.1);
    if(ry<z1+1.){float o=clamp((z1-ry)*D+.5,0.,1.);t=mix(t,K1.x>0.?well(B1,K1,x/z1,q):q+vec3(.25,0.,.2),o);g0=mix(g0,K1.x>0.?0.:1.,o);rim=max(rim*(1.-o),exp(-abs(z1-ry)*1.1));}
    if(ry<z2+1.){float o=clamp((z2-ry)*D+.5,0.,1.);t=mix(t,K2.x>0.?well(B2,K2,x/z2,q):q+vec3(.25,0.,.2),o);g0=mix(g0,K2.x>0.?0.:1.,o);rim=max(rim*(1.-o),exp(-abs(z2-ry)*1.1));}
    q=mix(q,t,on);hi=mix(hi,rim*.8,on);add*=1.-on;lt=mix(lt,g0,on);rm=rim*on;}}
  float k=dust(p);q.z=max(q.z,-k*.8);vec3 o=printed(vec4(q,max(hi,k*.3)),n)+add*(1.-n);if(lt>0.&&n<1.)o=mix(o,sheet(p,u,c,max(rm,-k*.6)),lt*(1.-n));
  if(lt>0.&&n>0.){float v=length((p-R*.5)/(R*vec2(.50,.51)))+(fb(p*.0050+7.)-.5)*.46+(n1(vec2(p.x*.003,p.y*.16))-.5)*.16,e=smoothstep(.70,1.46,v);o=mix(o,mix(mix(shade(indigo(p,.98-.10*v),n)+max(k,0.)*.2,o,.06+.80*e),IK[9],rm*.7),lt*n);}
  if(n>0.&&r<1.4){vec4 h=screen(vec4(.5));vec3 m=texture(M2,.5+d*.4818).rgb;m=pow(m,vec3(.92))*(.90+.22*h.y);float s=clamp((1.-r)*DK.z*D+.5,0.,1.)*DH.w*n*(1.-TN.z);o=mix(o+m*.0,m,s);o+=vec3(.20,.10,.07)*exp(-max(r-1.,0.)*7.)*(1.-s)*DH.z*n*(1.-l);}
  return o;}` },

  /* the canyon, and the glass the page is in. HG the glass: middle, neck, half its width there, its reach; FL how much it opens over the neck and under it; SD how much has run down, how much is running, top and bottom of the sheet.
     On a narrow sheet the sand fills it from side to side, and the canyon is seen over it (LA) and under it (LB); BD where the sand begins and ends; LC the canyon as it is seen through the sand */
  canyon: { ink: 'land', maps: ['canyon'], glsl: `
uniform sampler2D A;uniform vec4 LA,LB,LC,HG,SD;uniform vec2 BD,FL;
float waist(float y){float t=(y-HG.y)/HG.w;return HG.z*(1.+(y>HG.y?FL.y:FL.x)*t*t);}
vec3 paint(vec2 p){
  float n=night(p),w=waist(p.y),x=p.x-HG.x,e0=abs(x)-w,e=e0,c=corner(p),q=quiet(p,40.);
  if(BD.x>0.)e=max(e,max(BD.x+7.*sin(p.x*.0135+1.1)+3.*n1(vec2(p.x*.035,3.))-p.y,p.y-BD.y-10.*(n1(vec2(p.x*.017,5.))-.5)-4.*(n1(vec2(p.x*.09,8.))-.5)));
  float in1=clamp(-e*D+.5,0.,1.);vec4 LR=BD.x<=0.||p.y<BD.x+40.?LA:p.y>BD.y-46.?LB:LC;vec2 u=(p-LR.xy)/LR.zw,uc=(p-LC.xy)/LC.zw;
  vec3 a=texture(A,clamp(u,0.,1.)).rgb;a=mix(a,textureLod(A,clamp(u,0.,1.),5.).rgb*vec3(.9),q*(BD.x>0.?.25:.7));a*=mix(vec3(.94),vec3(1.02,1.05,.92),n);a.z+=(BD.x>0.?mix(.22,.05,n)*exp(-max(e,0.)/12.):mix(.34,.16,n)*exp(-max(e,0.)/30.))+c*mix(.14,.06,n);a.x+=n*(.16+c*.1);if(BD.x>0.){a.z+=(.34*boss(p)+.08*step(HG.y,p.y))*(1.-n);a.y*=1.-.4*boss(p);}
  /* inside the glass the canyon is far away; by night it is a sheet of the night */
  vec3 I=vec3(0.);if(in1>0.){float k=clamp(1.+e0/w,0.,1.),m=pow(k,7.);vec3 P=n>0.?indigo(p,.84+.22*p.y/R.y):I;vec2 v=.5+(uc-.5)*(.93-.10*m);vec3 b=textureLod(A,clamp(v,0.,1.),2.6).rgb;vec3 day=b*vec3(.15,.13,.045)*(1.+1.8*m)+vec3(.0,.035,.0),ng=vec3(0.);
    vec3 o=mix(day,ng,n);I=P*(1.16-.42*(b.x*.5+b.z*.6));
    /* what has run down: layers, one on the other */
    float H=SD.w-SD.z,lv=SD.w-(.035+.33*SD.x)*H,top=lv+90.*sq(x/w)*(.4+.6*SD.x)+7.*(n1(vec2(x*.012,2.))-.5)-26.*exp(-sq(x/70.))*SD.x,h=p.y-top;
    if(h>-1.){float y=h+10.*(fb(vec2(x*.006,p.y*.002+4.))-.5),i=y/19.,f=fract(i+.35*n1(vec2(x*.02,floor(i)))),t=h1(vec2(floor(i+.35*n1(vec2(x*.02,floor(i)))),5.));float ln=smoothstep(.10,.0,min(f,1.-f)),g1=h1(floor(p*1.4)+3.);
      vec3 s=mix(vec3(.02,.13,.0),vec3(.10,.34,.04),t);s.z+=ln*.16+.12*step(.90,g1)*t;s.y+=.10*step(.86,g1);float c1=clamp(h*D+.5,0.,1.);o=mix(o,s,c1);I=mix(I,P*(1.28-.55*t)+ln*vec3(.06,.07,.09)+.05*step(.90,g1)*(1.-t),c1);}
    /* and what is still above */
    float ls=BD.x>0.?BD.x-46.:SD.z+(.06+.52*SD.x)*H*.62,hs=p.y-ls-24.*exp(-sq(x/90.))*(1.-SD.x)-6.*n1(vec2(x*.014,9.));if(hs>0.&&p.y<HG.y){float fade=smoothstep(HG.y,HG.y-.42*H,p.y);float c2=fade*clamp(hs*D+.5,0.,1.)*(1.-SD.x*.7);o+=vec3(.0,.10,.0)*c2;I*=1.+.14*c2;}
    /* the running sand */
    if(SD.y>.01){float r=1.2+1.6*n1(vec2(p.y*.03-T*9.,1.)),s=clamp((r-abs(x+1.6*(n1(vec2(p.y*.02-T*6.,7.))-.5)))*D+.5,0.,1.)*step(p.y,top)*step(ls+20.,p.y)*SD.y*step(.28,h1(vec2(floor(x*.9),floor(p.y*.5-T*160.))));o=mix(o,vec3(.02,.55,.10),s);I=mix(I,IK[9]*.86,s);}
    o.z+=m*.18;I*=1.-.45*m;a=mix(a,o,in1);}
  float hi=.55*exp(-sq((e0+5.)*.55))*step(e,1.)*smoothstep(.2,.9,n1(vec2(p.y*.006+(x>0.?3.:0.),2.)));float k=dust(p);a.z=max(a.z,-k*.7);vec3 o=printed(vec4(a,hi*.7*(1.-n)),n);if(n>0.)o=mix(o,shade(I,n),in1*n);return mix(o,mix(IK[4],IK[9],n),max(hi*.45*n,max(k,0.)*.4));}` },

  /* two who look at the same thing. LN the lens the talk is in: middle x, y, half its width, the radius of both circles. What is seen on its left (LA) and on its right (LB) are two places of one picture; if it lies on its side (LO.z), over it and under it; LO.w when both are the one place behind an opened picture. LC the picture as it is seen through the glass */
  men: { ink: 'land', maps: ['twomen'], glsl: `
uniform sampler2D A;uniform vec4 LA,LB,LC,LN,SO,LO;
vec3 seen(vec2 p,float l){float w=LO.z>.5?46.:60.,s=smoothstep(-w,w,(LO.z>.5?p.y-LN.y:p.x-LN.x)+80.*(n1(p*.026)-.5));vec3 a=s<1.?textureLod(A,clamp((p-LA.xy)/LA.zw,0.,1.),l).rgb:vec3(0.),b=s>0.?textureLod(A,clamp((p-LB.xy)/LB.zw,0.,1.),l).rgb:vec3(0.);return mix(a,b,s);}
vec3 paint(vec2 p){
  float n=night(p),c=corner(p),q=quiet(p,mix(40.,90.,LO.z));float e=max(distance(p,LN.xy+LO.xy),distance(p,LN.xy-LO.xy))-LN.w,in1=clamp(-e*D+.5,0.,1.);
  vec3 a=seen(p,log2(max(float(textureSize(A,0).x)/(LA.z*D),1.)));float y=p.y/R.y,dk=smoothstep(.32,1.1,a.z+a.y*.35);
  float glow=exp(-dot((p-SO.xy)/vec2(R.x*.42,R.y*.40),(p-SO.xy)/vec2(R.x*.42,R.y*.40)));
  vec3 day=a*vec3(.66,.60,.74);day+=vec3(.40*smoothstep(.75,.0,y),.10*glow,-.10*glow)*(1.-dk);day.x*=1.-.5*glow*(1.-dk);day.z+=c*.10+.12*dk+LO.z*.34*boss(p);
  float nd=smoothstep(.55,.95,a.x*.4+a.y*.65+a.z*.95);vec3 ng=mix(vec3(.62-.32*exp(-sq((y-.58)/.30)),.02,.02),mix(a*vec3(.80,.75,.80)+vec3(.36,.02,.06),a*vec3(.61,.21,.58)+vec3(.32,.0,-.09),LO.w*smoothstep(.36,.60,y)),nd);ng+=vec3(c*.1,0.,c*.08);
  a=mix(day,ng,n);a.z+=mix(.20,.12,n)*exp(-max(e,0.)/26.);
  vec3 b=textureLod(A,clamp((p-LC.xy)/LC.zw,0.,1.),2.2).rgb;float far1=b.z+.5*b.x;b=b*vec3(.08,.10,.05)+vec3(.015,.03,.0)+vec3(.05,.0,.0)*smoothstep(.6,.0,y);
  a=mix(a,b,in1);a=LO.z>.5?a+mix(vec3(.06,.05,.13),vec3(.08,0.,.04),n)*q*(1.-in1):mix(a,mix(a*.5,a+vec3(.12,0.,.10),n),q*.7*(1.-in1));
  float s=0.;if(n>0.&&in1<1.&&y<.62){vec2 pc=(floor(p/4.)+.5)*4.;vec3 b2=seen(pc,2.5);float sh=h1(floor(p/4.)+9.);s=step(.9966,sh)*clamp((.7+.9*fract(sh*7919.)-distance(p,pc))*D+.5,0.,1.)*(1.-smoothstep(.40,.50,b2.x*.4+b2.y*.65+b2.z*.95))*smoothstep(.62,.15,y)*(1.-in1)*n*.8;}float k=dust(p);a.z=max(a.z,-k*.7);vec3 r=printed(vec4(a,max(s,k*.4)),n);
  if(n>0.&&in1>0.)r=mix(r,shade(indigo(p,.84+.24*exp(-sq((y-.62)/.34)))*(1.12-.34*far1)*(.72+.28*clamp(-e/60.,0.,1.)),n)+max(k,0.)*.3,in1*n);return r;}` },

  /* the sea, and what plays is the sun coming out of it. SU the sun x, y, r and how much light there is on the water; HZ the horizon; LB where the picture of the night lies; WQ how much of the water is taken away under the words */
  sea: { ink: 'land', maps: ['sea', 'nightsea'], glsl: `
uniform sampler2D A,M1;uniform vec4 LA,LB,SU;uniform vec3 SUN;uniform float HZ,WQ;
/* where there are words the water is left bare, and its edge breaks into bars, as light on water does */
float bare(vec2 p){float q=0.,j=n1(vec2(p.x*.0045+3.,p.y*.17))+.5*n1(vec2(p.x*.011,p.y*.41+7.))-.75;for(int i=0;i<QN;i++){vec2 d=max(abs(p-Q[i].xy)-Q[i].zw,0.);float s=length(d/vec2(190.,64.));q=max(q,1.-smoothstep(.30,.95,s+j*.8*smoothstep(0.,.45,s)));}return q;}
vec3 paint(vec2 p){
  float n=night(p),c=corner(p),q=bare(p),w=smoothstep(0.,2.,p.y-HZ),dp=max(p.y-HZ,0.),lg=log(1.+dp*.0035)/.0035;
  float rip=(n1(vec2(p.x*.010+T*.10,p.y*.42-T*.5))-.5)*w*min(dp*.10,14.);vec2 u=(p+vec2(rip,0.)-LA.xy)/LA.zw,v=(p+vec2(rip,0.)-LB.xy)/LB.zw;vec3 a=vec3(0.);float hi=0.;vec2 d=p-SU.xy;float r=length(d+vec2(rip*1.6,0.)*w);
  if(n<1.){vec3 day=texture(A,clamp(u,0.,1.)).rgb;float g=exp(-dot(d/vec2(R.x*.5,R.y*.34),d/vec2(R.x*.5,R.y*.34)));day=day*vec3(.95,.6,.7)+vec3(.10*(1.-g)-.10*g,.12*g,0.)*(1.-w*.5);
    day=mix(day,vec3(.05+.04*w,.045,.0),q*mix(.72,.94*WQ,w));day.x+=w*(.10+.14*smoothstep(0.,R.y*.8,dp))*(1.-q*WQ)+.10*(1.-w)*smoothstep(HZ,0.,p.y);
    /* light on the water, under the sun */
    float wd=SU.z*(.62+dp/R.y*.9),bn=n1(vec2(p.x*.018+T*.3,lg*.33-T*.6)),gl=w*smoothstep(.56,.70,bn)*exp(-sq(d.x/wd))*SU.w*(1.-.75*q);day=mix(day,vec3(.0,.42,.0),gl*.75);
    a=day;}
  if(n>0.){vec2 vm=vec2(lap(v).x,1.-abs(mod(v.y,2.)-1.));vec3 ng=texture(M1,vm).rgb*vec3(.60,.35,.34)+vec3(.10,0.,0.);float g=exp(-length(d)/(SU.z*2.4)),sw=n1(vec2(p.x*.0032/(1.+dp*.002)+2.,lg*.11-T*.05))+.5*n1(vec2(p.x*.008-T*.02,lg*.27+5.))-.75;ng.x+=w*(.42*sw+.22*dp/R.y)-.30*g*(1.-w);ng.z-=.16*g*(1.-w);
    float wd=SU.z*(.36+dp/R.y*.8),bn=n1(vec2(p.x*.022+T*.3,lg*.36-T*.6)),gl=w*smoothstep(.55,.70,bn)*exp(-sq(d.x/wd))*SU.w*(1.-.72*q);hi=gl;a=mix(a,ng,n);}
  a.z+=c*.08;float gap=w*smoothstep(.50,.62,n1(vec2(p.x*.006,p.y*.30+T*.35)))*smoothstep(0.,SU.z*1.1,dp)*.8;float on=clamp((SU.z-r)*D+.5,0.,1.)*(1.-gap);
  float k=dust(p);a.z=max(a.z,-k*.7);vec3 o=printed(vec4(a,k*.4),n);if(n>0.)o=mix(mix(o,shade(indigo(p,.86+.34*exp(-abs(p.y-HZ)/150.)),n),q*n*WQ),IK[9]*.92,hi*.62*n);vec4 h=screen(vec4(.18,.2,.1,.0));vec3 sd=mix(SUN*(1.02-.16*h.y-.05*smoothstep(.4,1.,r/SU.z)),IK[9]*(1.-.10*h.y-.10*smoothstep(.3,1.,r/SU.z)),n);
  o+=mix(vec3(.10,.055,.0),vec3(.05,.055,.06),n)*exp(-max(r-SU.z,0.)/(SU.z*.45))*(1.-w)*(1.-on);return mix(o,sd*mix(1.,.92,w),on);}` },

  /* a table of the sky with turning discs of paper: WH the wheel: x, y, radius, angle; WI the window: its radius, the angle of its ring, where the sheet with the words begins, 1 if that is a height */
  folio: { ink: 'vellum', maps: ['dragon'], glsl: `
uniform sampler2D A;uniform vec4 WH,WI,T1,T2;
float drop(float e,float w){return exp(-max(e,0.)/w);}
vec3 paint(vec2 p){
  float n=night(p),c=corner(p);vec2 d=p-WH.xy;float r=length(d),s=WI.w>.5?p.y-WI.z:p.x-WI.z;
  float m=fb(p*.0042+3.),m2=fb(p*.021+9.),fi=n1(vec2(p.x*.7+n1(p*.03)*18.,p.y*.045));vec3 v=vec3(0.,.05+.10*smoothstep(.35,.75,m)+.05*m2+.018*fi,.012*fi+.05*smoothstep(.62,.8,m2)*.4);v.y+=c*.12;v.z+=c*.05;
  vec3 pap=lay(screen(vec4(v,0.)).xyz,0);vec3 o=pap;
  /* the wheel */
  float e=r-WH.z;o*=1.-.42*drop(e,16.)*step(0.,e)-.0;
  if(e<1.){vec2 t=turned(d,WH.w)/WH.z;vec3 k=texture(A,.5+t*.5/1.01).rgb;vec4 h=screen(vec4(.3));k=pow(k,vec3(1.04,1.02,1.))*(1.04-.10*h.y);o=mix(o,k,clamp(-e*D+.5,0.,1.));}
  /* the ring on it, and the window in the ring */
  float rr=WI.x*1.17,f=r-rr;if(e<0.)o*=1.-.5*drop(f,9.)*step(0.,f);
  if(f<1.){vec2 t=turned(d,WI.y);vec3 k=lay(screen(vec4(v*vec3(1.,.6,1.)+vec3(0.,.02+.05*fb(t*.02),0.),0.)).xyz,0);float g=r-WI.x;k*=1.-.30*drop(-g,7.)*step(g,0.);o=mix(o,k,clamp(-f*D+.5,0.,1.));}
  /* two small discs of their own over the big one: the title is on one, the three signs on the other */
  for(int i=0;i<2;i++){vec4 z=i==0?T1:T2;if(z.z<1.)continue;float g=distance(p,z.xy)-z.z;o*=1.-.5*drop(g,8.)*step(0.,g);if(g<1.)o=mix(o,lay(screen(vec4(v*vec3(1.,.75,1.)+vec3(0.,.014,0.),0.)).xyz,0),clamp(-g*D+.5,0.,1.));}
  /* the sheet with the words lies over half of it */
  o*=1.-.46*drop(-s,26.)*step(s,0.);if(s>-1.){vec3 k=pap*(1.-.10*exp(-max(s,0.)/60.));o=mix(o,k,clamp(s*D+.5,0.,1.));}
  if(n>0.){float lum=dot(o,vec3(.3,.56,.14)),k=smoothstep(.70,.18,lum);vec4 h=screen(vec4(.35,.3,.3,0.));vec3 b=vec3(.050,.098,.225)*(.86+.28*h.x)*(1.-.30*c)*mix(.62,1.12,smoothstep(.45,.95,lum));b=mix(b,vec3(.78,.83,.88),k*.92);float dd=smoothstep(.02,.16,distance(o,vec3(lum)));b=mix(b,mix(b,vec3(.36,.47,.66),.30),dd*(1.-k));o=mix(shade(o,n),b,n);}
  float k=dust(p);return mix(o,mix(IK[3]*.0+vec3(.12),vec3(.8),n),abs(k)*.30);}` },

  /* the inside of the sky: by day the sky as it was cut in wood, at night as it is. WH its pole and scale: x, y, radius of the ring, angle; HZ the horizon */
  sky: { ink: 'land', maps: ['home', 'chart'], glsl: LANDS + `
uniform sampler2D A,M1,SP;uniform vec4 WH;uniform vec2 HZ;
/* the milky way, where it is: how far a place is from the plane of the galaxy */
float milk(vec2 d){float r=length(d);if(r>1.97)return 0.;float de=(1.-r)*1.5707963,ra=atan(-d.y,d.x),b=asin(clamp(sin(de)*.4560+cos(de)*.8900*cos(ra-3.36604),-1.,1.))*57.29578,cl=fb(d*5.+vec2(9.,2.)),dk=fb(d*9.+vec2(1.,5.));
  return clamp(exp(-sq((b+3.*(cl-.5))/11.))*(.35+1.1*smoothstep(.3,.75,cl))-.55*exp(-sq((b-1.)/4.))*smoothstep(.42,.66,dk),0.,1.);}
vec3 paint(vec2 p){
  float n=night(p),c=corner(p),q=max(quiet(p,64.),1.-smoothstep(C.z*1.1,C.z*1.8,distance(p,C.xy)));vec2 u=(p-LA.xy)/LA.zw;float l=inland(u);vec2 d=turned(p-WH.xy,WH.w)/WH.z;float y=clamp(p.y/HZ.x,0.,1.);
  vec3 a=texture(A,lap(u)).rgb;
  if(l<1.){vec3 day=vec3(.44-.36*pow(y,1.3),.015+.16*pow(y,3.),0.);float t=0.;vec2 w=.5+d*.373134;if(n<1.&&w.x>0.&&w.y>0.&&w.x<1.&&w.y<1.){float m=texture(M1,w).r,z=q*.62+(n1(p*.09)-.5)*.34*q*(1.-q)*4.;t=1.-smoothstep(.34-z,.62-z*.86,m);}
    float f=(1.-smoothstep(.86,.985,y+(n1(p*.02)-.5)*.07));day.z+=t*.80*f;day.x+=t*.45*f;
    vec3 s=day;a=mix(s,a*mix(vec3(1.),vec3(1.2),n)+vec3(n*.25,0.,mix(.10,.2,n)),l);}
  else a=a*mix(vec3(1.05,1.05,1.15),vec3(1.2),n)+vec3(n*.25,0.,.12);
  a.x+=c*.08;a.z+=c*.05;a=mix(a,vec3(.03,.05,.0),boss(p)*.9*(1.-n));float hi=0.;if(n>0.&&l<1.)hi=texture(SP,.5+d*.25).r*(1.-q*.7)*(1.-.6*smoothstep(.8,1.,y));
  float k=dust(p);a.z=max(a.z,-k*.7);vec3 o=printed(vec4(a,k*.45),n);
  if(n>0.&&l<1.){vec3 s=indigo(p,.72+.52*pow(y,2.4))+milk(d)*vec3(.10,.12,.15)*(1.-q*.6);o=mix(o,mix(shade(s,n),IK[9],hi),(1.-l)*n);}return o*(1.-.42*boss(p)*n);}` },
};
const COMPOSE = `#version 300 es
precision highp float;in vec2 uv;out vec4 O;uniform vec2 R;uniform float D;uniform vec4 I;uniform sampler2D A,B;
void main(){ivec2 c=ivec2(gl_FragCoord.xy);if(I.w>1.5){O=vec4(texelFetch(B,c,0).rgb,1.);return;}vec3 a=texelFetch(A,c,0).rgb;if(I.w>.5){vec2 p=vec2(uv.x,1.-uv.y)*R;a=mix(a,texelFetch(B,c,0).rgb,clamp((I.z-distance(p,I.xy))*D+.5,0.,1.));}O=vec4(a,1.);}`;

function Ground(cv) {
  const G = V.gl(cv); if (!G) return null;
  const gl = G.gl, E = { G, gl, D: 1, w: 1, h: 1 }, progs = {}, maps = {}, rounds = {}, plates = {}, targets = [null, null];
  const lin = (c) => c.map((v) => Math.log(Math.pow(Math.max(v / 255, 0.01), 2.2)));
  const inks = {}; Object.keys(INK).forEach((k) => { inks[k] = new Float32Array(INK[k].flatMap((c, i) => (i % 5 === 4 ? c.map((v) => v / 255) : lin(c)))); });
  /* the grain: noise with nothing coarse in it, every value as frequent as every other */
  const grain = (() => {
    const n = 128, out = new Uint8Array(n * n * 4), rnd = U.rng(77);
    for (let ch = 0; ch < 4; ch++) {
      let a = Float32Array.from({ length: n * n }, () => rnd());
      for (let r = 0; r < 3; r++) {
        const b = new Float32Array(n * n), c = new Float32Array(n * n), at = (i) => i & (n - 1), K = [0.06, 0.24, 0.4, 0.24, 0.06];
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { let s = 0; for (let k = -2; k < 3; k++) s += a[y * n + at(x + k)] * K[k + 2]; b[y * n + x] = s; }
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { let s = 0; for (let k = -2; k < 3; k++) s += b[at(y + k) * n + x] * K[k + 2]; c[y * n + x] = a[y * n + x] - s; }
        const o = Uint32Array.from(c.keys()).sort((i, j) => c[i] - c[j]); a = new Float32Array(n * n); o.forEach((i, k) => { a[i] = k / (n * n - 1); });
      }
      for (let i = 0; i < n * n; i++) out[i * 4 + ch] = a[i] * 255;
    }
    return G.tex(n, n, { data: out, nearest: true, repeat: true });
  })();
  const line = G.tex(220, 1, { internal: gl.R16F, format: gl.RED, type: gl.FLOAT, nearest: true, data: new Float32Array(SKYLINE.map((v) => (v - 0.5) * 4)) });
  const blank = G.tex(1, 1, { data: new Uint8Array([140, 140, 140, 255]) }), dark = G.tex(1, 1, { data: new Uint8Array([0, 0, 0, 255]) });
  const put = (im, grey) => {
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    if (grey) gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, im); else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB8, gl.RGB, gl.UNSIGNED_BYTE, im);
    gl.generateMipmap(gl.TEXTURE_2D); [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(([a, v]) => gl.texParameteri(gl.TEXTURE_2D, a, v)); return t;
  };
  let off = false;
  /* fetching: a picture is asked for once, and is a texture as soon as it has come */
  const fetchInto = (box, name, url, grey) => { if (box[name]) return box[name].p; const q = box[name] = { tex: null, im: null, at: 0 }; q.p = U.image(url).then((im) => (im.decode ? im.decode().catch(() => {}).then(() => im) : im)).then((im) => { if (off || gl.isContextLost()) return; q.im = im; q.tex = put(im, grey); q.at = performance.now(); if (E.came) E.came(name); }).catch(() => { delete box[name]; }); return q.p; };
  E.want = (name) => fetchInto(maps, name, GROUND[name], name === 'corona' || name === 'chart');
  E.round = (name) => fetchInto(rounds, name, ROUND[name][0], true);
  E.need = (place) => Promise.all(PLACES[place].maps.map(E.want));
  E.has = (name) => !!(maps[name] && maps[name].tex); E.map = (name) => maps[name]; E.hasRound = (name) => !!(rounds[name] && rounds[name].tex);
  E.placed = (place) => PLACES[place].maps.every(E.has);
  const prog = (place) => progs[place] || (progs[place] = G.prog(V.VS, GLSL + PLACES[place].glsl + '\nvoid main(){O=vec4(paint(vec2(uv.x,1.-uv.y)*R),1.);}', { p: 0 }));
  const comp = G.prog(V.VS, COMPOSE, { p: 0 });
  E.resize = (w, h, D) => {
    E.w = w; E.h = h; E.D = D; const W = Math.round(w * D), H = Math.round(h * D); if (cv.width === W && cv.height === H && targets[0]) return; cv.width = W; cv.height = H; E.W = W; E.H = H;
    targets.forEach((t, i) => { if (t) { gl.deleteTexture(t.tex); gl.deleteFramebuffer(t.f); } const tex = G.tex(W, H, { nearest: true, internal: gl.RGBA8 }); targets[i] = { tex, f: G.fbo(tex), sig: '' }; });
  };
  /* a drawing as one more plate: the stars over a land ('ST'), the stars round the pole ('SP') */
  E.plate = (name, c) => { const t = plates[name] || (plates[name] = gl.createTexture()); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, c); [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(([a, v]) => gl.texParameteri(gl.TEXTURE_2D, a, v)); };
  const pitch = () => (E.D < 1.3 ? 3 : E.D < 1.8 ? 4 : 5);
  /* paints `place` into target i, if anything in `v` is not as it was. v: { night: [mode, x, y, r, soft], words: [[cx, cy, half w, half h]...], ring: [x, y, r], u: { more uniforms }, rounds: { sampler: name } } */
  E.paint = (i, place, v) => {
    const t = targets[i], sig = place + '|' + JSON.stringify(v) + '|' + E.W; if (t.sig === sig) return false; if (!E.placed(place)) return false; t.sig = sig;
    const p = prog(place).use(), u = p.u, P = PLACES[place]; gl.bindFramebuffer(gl.FRAMEBUFFER, t.f); gl.viewport(0, 0, E.W, E.H); gl.disable(gl.BLEND);
    gl.uniform2f(u.R, E.w, E.h); gl.uniform1f(u.D, E.D); gl.uniform1f(u.T, v.t || 0); gl.uniform1f(u.RP, pitch()); gl.uniform1f(u.GQ, v.grain === undefined ? 1 : v.grain); gl.uniform4f(u.C, v.ring[0], v.ring[1], v.ring[2], 0);
    gl.uniform1f(u.NM, v.night[0]); gl.uniform4f(u.NF, v.night[1], v.night[2], v.night[3], v.night[4]); const q = (v.words || []).slice(0, 16); gl.uniform1i(u.QN, q.length); if (q.length) gl.uniform4fv(u.Q, q.flat());
    gl.uniform3fv(u.IK, inks[P.ink]); if (u.IL !== null) gl.uniform3fv(u.IL, inks.land.subarray(0, 12)); G.bind(u.GR, 0, grain); let n = 1;
    P.maps.forEach((m, k) => G.bind(u[['A', 'M1', 'M2'][k]], n++, maps[m].tex)); if (u.SL !== undefined) G.bind(u.SL, n++, line);
    ['ST', 'SP'].forEach((k) => { if (u[k] !== undefined) G.bind(u[k], n++, plates[k] || dark); });
    Object.entries(v.rounds || {}).forEach(([k, m]) => { if (u[k] !== undefined) G.bind(u[k], n++, m && E.hasRound(m) ? rounds[m].tex : blank); });
    Object.entries(v.u || {}).forEach(([k, w]) => { if (Array.isArray(w)) gl['uniform' + w.length + 'f'](u[k], ...w); else gl.uniform1f(u[k], w); });
    G.full(); gl.bindFramebuffer(gl.FRAMEBUFFER, null); return true;
  };
  /* to the screen: the first (0), the first and inside the circle [x, y, r] the second (1), or the second alone (2) */
  E.show = (mode, iris) => { gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, E.W, E.H); gl.disable(gl.BLEND); const u = comp.use().u, c = iris || [0, 0, 0]; gl.uniform2f(u.R, E.w, E.h); gl.uniform1f(u.D, E.D); gl.uniform4f(u.I, c[0], c[1], c[2], mode); G.bind(u.A, 0, targets[0].tex); G.bind(u.B, 1, targets[1].tex); G.full(); };
  E.swap = () => targets.reverse();
  E.ready = (i) => !!targets[i].sig;
  E.forget = (i) => targets.forEach((t, j) => { if (t && (i === undefined || i === j)) t.sig = ''; });
  E.end = () => { off = true; G.end(); };
  return E;
}
/* where there is no webgl nothing is printed: the sheet stays bare, the instrument is drawn on it in ink, and by night the stars are on it */
let bare = false;
function Bare(cv) {
  const no = () => {}, never = () => false, x = U.ctx(cv), charts = {}; let shown = '', n = 0;
  return { D: 1, W: 0, has: never, map: no, hasRound: never, round: no, want: no, need: () => Promise.resolve(), placed: () => true, ready: () => true, paint: never, show: no, swap: no, end: no,
    resize(w, h, D) { this.D = D; this.W = Math.round(w * D); cv.width = this.W; cv.height = Math.round(h * D); shown = ''; },
    plate(name, c) { charts[name] = c; n++; },
    /* the stars over a land, or those round the pole, turned as far as they are */
    sky(name, P, turn) {
      const c = charts[name], sig = name + n + (name === 'SP' ? turn.toFixed(2) : ''); cv.style.visibility = c ? '' : 'hidden'; if (!c || sig === shown) return; shown = sig; const D = this.D; x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-over'; x.fillStyle = '#0c1636'; x.fillRect(0, 0, cv.width, cv.height); x.globalCompositeOperation = 'screen';
      if (name === 'SP') { x.setTransform(D, 0, 0, D, P.x * D, P.y * D); x.rotate(turn); x.drawImage(c, -2 * P.R, -2 * P.R, 4 * P.R, 4 * P.R); } else x.drawImage(c, 0, 0, cv.width, cv.height);
    } };
}
/* what a round thing needs to be sampled: is it a body or a field, how warm, how large its circle is in it, its proportions */
const roundK = (name) => { const r = name && ROUND[name]; return r ? [r[1] + 1, r[2], CUT[r[1]].r, CUT[r[1]].a] : [0, 0, 1, 1]; };
