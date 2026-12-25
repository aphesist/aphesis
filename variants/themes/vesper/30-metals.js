/* ---------- the goldsmith: the φ, and the seven jewels of the doors ---------- */
/* The φ is leaf over red clay on a raised bed of gesso, worn at its edges, cracked where the panel moved. The jewels are one
   workshop's: chiselled plate, round wire, grains, blue enamel, blue glass. All of them are lit by the same lamp as the picture.
   In a room the φ is small and is the way home, so where the ground is light it is made the way the workshops made it: drawn round
   with ink on vellum and lime, and on the gold wall not laid on at all but cut, through the leaf and down to the dark, like every
   line there.

   They stand in front of whatever the page writes, so they have a canvas of their own there and are drawn on it where they are
   seen. What is slow about them is how they are made, and that stays as it is while they hang there: it is worked out once and kept,
   as the slope and the stuff of every place. The lamp only has to pass over that, and can do so as often as the screen is drawn. */
const GILT = HEAD + PACK + METAL + `
uniform sampler2D uMk;uniform vec4 uBx,uPa;uniform float uQ,uLi,uLr,uCut,uInk;uniform vec3 uLc;   // the φ's outline, its box, the piece of the stage that is drawn, in how many pixels
float mk(vec2 g,float l){return textureLod(uMk,g,l).r;}
float fine(float s){return max(0.,log2(640./(uQ*s/uPa.z))-.2);}
float bed(vec2 g){return mk(g,1.2)*.42+mk(g,3.4)*.36+mk(g,4.8)*.22;}
/* the leaf as it lies there, whatever the lamp does: how much of it there is, where it is gone, where even the clay is chipped, the wall
   of its bed, the shade close to it, what it mirrors before it is turned to anything, a crack; its slope; three grains of the ground */
struct Leaf{float a,gone,chip,rim,dip,ph,ev,ck;vec2 no;vec3 n;};
Leaf lay(vec2 g,float s){
  Leaf b=Leaf(mk(g,fine(s)),0.,0.,0.,ss(.0,.5,mk(g,2.2))*.55,0.,0.,0.,vec2(0),vec3(0));if(b.a<=0.)return b;
  float e=1.5/640.,h0=bed(g),hx=bed(g+vec2(e,0)),hy=bed(g+vec2(0,e)),in3=mk(g,3.6);b.rim=1.-ss(.36,.80,in3);
  vec2 w=g*1090.;                                    // the φ's own units
  // squares of leaf, one over the edge of the next
  vec2 q=rot(.13)*w/172.,c=floor(q),r=fract(q)-.5;float th=h21(c)-.5,lap=ss(.455,.475,max(abs(r.x),abs(r.y)));
  float n1=fb(w*.022),n2=vn(w*.19),n3=vn(w*.5+9.);b.n=vec3(n1,n2,n3);
  vec3 no=vec3(-(hx-h0)*8.4,-(hy-h0)*8.4,1.);no.xy+=(nz(w*.05).rg-.5)*.20+(nz(w*.013+5.).rg-.5)*.20+vec2(th,h21(c+7.)-.5)*.10;
  b.ph=w.x*.0062-w.y*.0086+1.9+(nz(w*.0052+2.).g-.5)*1.5;b.ev=.10*lap;
#ifdef AGE
  float big=ss(90.,260.,s);                          // in the corner it is too small to show its age
  vec2 t=w*.98+vec2(311.,97.);float lk=log2(1068.2/(uQ*s/uPa.z));vec3 k=textureLod(uCq,t/1024.,lk).rgb;no.xy-=vec2(textureLod(uCq,(t+vec2(2.4,0))/1024.,lk).g-k.g,textureLod(uCq,(t+vec2(0,2.4))/1024.,lk).g-k.g)*.20*big;
  // where the leaf is gone: along the edges, in the cracks, in patches where hands or damp have been
  float old=ss(.50,.74,fb(w*.0065+4.));
  b.gone=max(ss(.60,.72,(1.-in3)*1.02+n1*.30+n2*.16-.10),ss(.60,.68,n1*.62+n2*.30+old*.26-.06)*.9);b.gone=max(b.gone,ss(.45,.85,k.r)*(.35+.65*ss(.35,.6,n1+old*.3)))*big;
  b.chip=ss(.80,.84,n2*.55+n1*.35+(1.-in3)*.42+old*.08)*big;b.ck=ss(.3,.9,k.r)*big;b.ph+=th*.85*big;b.ev+=.12*(k.b-.5)*big;
#endif
  b.no=normalize(no).xy;return b;
}
/* and what the lamp makes of it, with the shadow it throws */
vec4 shine(Leaf b,vec2 g,vec2 p,float s){
  float big=ss(90.,260.,s),lip=0.;vec3 l=vec3(uL.xy-p,uL.z),C=vec3(0);float d=length(l.xy),fl=uLi/pow(1.+d*d/(uLr*uLr),1.3);vec2 off=normalize(-l.xy+1e-3);
  // its shadow on the picture falls away from the lamp
  vec2 sd=off*min(d*.05,min(9.,s*.045))/s;float sh=max(mk(g-sd*1.2,3.2)*.72,mk(g-sd*2.1,4.6)*.52)*(.55+.45*clamp(fl*1.4,0.,1.));sh=max(sh,b.dip)*mix(.5,1.,big);
  if(b.a>0.){
    vec3 no=vec3(b.no,sqrt(max(1.-dot(b.no,b.no),0.))),au=mix(vec3(1.,.66,.20),vec3(.74,.80,.88),uN);
    vec2 from=mix(vec2(.34,-.86),vec2(-.86,-.30),uN);  // where the sky is brightest
    float ph=b.ph+dot(no.xy,from)*1.7+(uL.x-uBx.x-uBx.z*.5)*.0011;   // what it mirrors: bands of sky and dark, broken at every square
    float ev=.45+.30*sin(ph)+.12*sin(ph*2.7+1.)+.42*dot(no.xy,from)+b.ev;
    C=leaf(no,l,fl,au,clamp(ev,.07,1.),uLc);C=mix(C,C*vec3(1.12,.92,.70),ss(.2,.8,b.n.x)*.4);
    float df=max(dot(no,normalize(l)),0.);
#ifdef AGE
    float am=mix(.50,.26,uN);
    vec3 clay=mix(vec3(.205,.080,.034),vec3(.105,.040,.021),b.n.y)*(1.+.5*(b.n.z-.5));clay=clay*(am*1.15+uLc*fl*df*1.7);
    vec3 ges=vec3(.74,.62,.45)*(.8+.3*b.n.z)*(am*.85+uLc*fl*df*1.1);
    C=mix(C,clay,clamp(b.gone,0.,1.));C=mix(C,ges,b.chip*b.gone);C*=1.-.34*b.ck;
#endif
    // the wall of the bed, turned to the lamp or away from it
    C*=1.-.35*b.rim*(1.-clamp(df*1.2+.2,0.,1.));C=pow(max(C,0.),vec3(1./2.2));
  }
  if(uCut+uInk>.001){
    float lo=fine(s),ou=0.;vec2 to=l.xy/max(d,1.)*1.15/s;for(int i=0;i<8;i++){float t=float(i)*.7854;ou=max(ou,mk(g+vec2(cos(t),sin(t))*1.05/s,lo));}
    if(uCut>.001){   // the wall of the cut that looks at the lamp is lit, the other one is black, and the leaf is turned in over the edge
      float e=mk(g+to,lo)-mk(g-to,lo);vec3 D=mix(vec3(.100,.044,.018),vec3(.150,.070,.030),b.n.y)*(1.-.8*max(-e,0.))+vec3(.80,.52,.20)*ss(.18,.95,e)*(.55+.45*min(fl,1.));
      C=mix(C,D,uCut);sh*=1.-uCut;
      lip=uCut*ou*(1.-b.a)*(.12+.88*clamp(dot(normalize(vec2(mk(g+vec2(2.,0)/s,lo+.6)-mk(g-vec2(2.,0)/s,lo+.6),mk(g+vec2(0,2.)/s,lo+.6)-mk(g-vec2(0,2.)/s,lo+.6))+1e-4),off),0.,1.))*.55;
    }
    sh=max(sh,uInk*max(ss(.10,.80,ou)*.86,ss(.02,.6,mk(g+to*1.4,lo+1.5))*.60));
  }
  C+=(h21(gl_FragCoord.xy+3.)-.5)*.012;
  return vec4(C*b.a+vec3(1.,.87,.58)*lip,max(b.a+(1.-b.a)*sh*.92,b.a+lip));
}
vec2 at(){vec2 f=gl_FragCoord.xy/uQ;f.y=1.-f.y;return uPa.xy+f*uPa.z;}
`;
/* drawn in one go while it travels, for then its outline is another one on every frame */
const WHOLE = GILT + `
out vec4 O;
void main(){vec2 p=at(),g=(p-uBx.xy)/uBx.z;O=shine(lay(g,uBx.z),g,p,uBx.z);}
`;
/* and in two while it rests */
const LAID = GILT + `
out highp uvec4 oK;
void main(){vec2 g=(at()-uBx.xy)/uBx.z;Leaf b=lay(g,uBx.z);
  oK=uvec4(packSnorm2x16(b.no),pack4(vec4(b.a,b.gone,b.chip,b.rim)),packUnorm2x16(vec2(b.ph/40.+.5,(floor(b.dip/.55*255.+.5)+256.*floor((b.ev+.1)*850.+.5))/65535.)),pack4(vec4(b.n,b.ck)));}
`;
const LIT = GILT + `
uniform highp usampler2D uK0;out vec4 O;
void main(){uvec4 k=texelFetch(uK0,ivec2(gl_FragCoord.xy),0);vec4 y=open4(k.y),w=open4(k.w);uint z=k.z>>16;
  vec2 p=at(),g=(p-uBx.xy)/uBx.z;O=shine(Leaf(y.x,y.y,y.z,y.w,float(z&255u)/255.*.55,(float(k.z&65535u)/65535.-.5)*40.,float(z>>8)/850.-.1,w.w,unpackSnorm2x16(k.x),w.xyz),g,p,uBx.z);}
`;
/* its outline between two drawings of the film: a ribbon with the same points in both */
const RIBBON = ['#version 300 es\nlayout(location=0) in vec2 a;layout(location=1) in vec2 b;uniform float uF;void main(){gl_Position=vec4((mix(a,b,uF)*.1+vec2(45.,90.))/545.-1.,0.,1.);}', '#version 300 es\nprecision mediump float;out vec4 O;void main(){O=vec4(1);}'];
/* the jewels, worked out one at a time: their slopes and their stuff, and what they cover */
const JEWEL = HEAD + PACK + `
uniform vec4 uCell;           // this jewel's place on the sheet, in pixels, and its size
uniform float uOn,uGo,uSnd;   // how far it is reached for, for how long it has been, how loud it is
layout(location=0) out highp uvec4 oK;layout(location=1) out vec4 oC;
float H,Au,En,Ga,Ca,W;        // height, gold, enamel, glass, all of it, the width of a pixel
float cov(float d){return clamp(.5-d/W,0.,1.);}
void set(float c,float h,float au,float en,float ga){H=mix(H,h,c);Au=mix(Au,au,c);En=mix(En,en,c);Ga=mix(Ga,ga,c);Ca=max(Ca,c);}
void plate(float d,float r,float h){float c=cov(d);if(c>0.)set(c,h+min(-d,r)*.95,1.,0.,0.);}             // chiselled: it rises to a ridge
void field(float d,float h){float c=cov(d);if(c>0.)set(c,h,0.,1.,0.);}
void wire(float d,float r,float h){d=abs(d);float c=cov(d-r);if(c>0.)set(c,h+sqrt(max(r*r-d*d,0.))*1.05,1.,0.,0.);}
void bead(vec2 p,float r,float h){wire(length(p),r,h);}
void stone(vec2 p,float r,float h){float d=length(p);wire(d-r,1.7,h);float c=cov(d-r+1.);if(c>0.)set(c,h+sqrt(max(r*r*1.25-d*d,0.))*.72,0.,0.,1.);}
void inlay(float d,float h){float c=cov(d);if(c>0.)set(c,h+min(-d,3.)*.55,0.,0.,1.);}
vec2 turn(vec2 p,float a){float c=cos(a),s=sin(a);return vec2(c*p.x+s*p.y,c*p.y-s*p.x);}   // what lies at the angle a comes to lie at 0
float arc(vec2 p,float r,float a0,float a1){float a=atan(p.y,p.x),m=(a0+a1)*.5,w=(a1-a0)*.5;a=mod(a-m+PI,2.*PI)-PI;if(abs(a)<w)return abs(length(p)-r);a=m+(a>0.?w:-w);return length(p-r*vec2(cos(a),sin(a)));}
float ves(vec2 p,float w,float h){p=abs(p);float b=sqrt(max(h*h,1e-3)),R=(w*w+h*h)/(2.*w);return length(p+vec2(R-w,0.))-R;}  // an almond, half as wide as w, half as high as h
float lancet(vec2 p,float w,float h,float b){float y=p.y+h;p.x=abs(p.x);float d=y<w*1.45?length(p-vec2(-w*.62,-h+w*1.45))-w*1.62:p.x-w;return max(d,p.y-b);}
float quat(vec2 p,float r,float o){p=abs(p);if(p.y>p.x)p=p.yx;return min(length(p-vec2(o,0.))-r,max(p.x+p.y-o*1.62,-9.));}
void lily(vec2 p){
  vec2 q=vec2(abs(p.x),p.y);
  field(min(min(ves(p-vec2(0,-16),15.,31.),length(q-vec2(17.,-2.))-15.),max(q.x-9.,abs(p.y-20.)-19.)),0.);
  // side petals: they rise, turn out and come down in a point
  float d=1e3;vec2 c0=vec2(3.,14.);for(int i=1;i<=10;i++){float t=float(i)/10.;vec2 c=vec2(3.+30.*sin(t*2.35)*(.62+.50*t),14.-38.*sin(t*1.62)+36.*t*t*t);float w=8.2*sin(PI*min(1.,(t-.05)*.86+.18))+.4;d=min(d,seg(q,c0,c)-w);c0=c;}
  plate(d,6.4,1.);
  d=1e3;c0=vec2(1.5,17.);for(int i=1;i<=6;i++){float t=float(i)/6.;vec2 c=vec2(1.5+19.*t*t,17.+17.*t-12.*t*t*t);d=min(d,seg(q,c0,c)-4.6*(1.-.72*(t-.08)));c0=c;}plate(d,4.,1.);
  plate(ves(p-vec2(0,-15),12.5,34.),9.,2.);plate(ves(p-vec2(0,30),5.4,17.),5.,1.5);
  plate(max(abs(p.y-14.5)-4.4,q.x-20.),2.6,4.);bead(q-vec2(21.5,14.5),3.,3.5);stone(p-vec2(0,14.5),5.4,5.5);
}
void door(vec2 p){
  float o=lancet(p,30.,47.,42.);plate(o,4.2,0.);field(o+7.,1.);wire(o+6.6,1.35,1.6);
  // steps that go down into it
  for(int i=0;i<5;i++){float k=float(i),y=37.-k*6.8+k*k*.42,w=20.5-k*2.7;plate(max(abs(p.x)-w,abs(p.y-y)-(2.15-k*.24)),1.6,2.2-k*.25);}
  // the lamp that hangs there
  float li=seg(p,vec2(0,-36),vec2(0,-13));wire(li,.75,1.6);stone(p-vec2(0,-8.5),5.6,2.);bead(p-vec2(0,-37),2.,2.);
  plate(max(abs(p.x)-35.,abs(p.y-44.5)-3.),2.4,1.5);
}
void rose(vec2 p){
  float r=length(p);plate(abs(r-40.)-6.,5.4,0.);field(r-34.4,.4);p=turn(p,uOn*.9+uGo*.18);
  float a=atan(p.y,p.x),n=8.,k=floor(a/(2.*PI)*n+.5);vec2 q=turn(p,k*2.*PI/n),e=q.yx-vec2(0,21.6);
  plate(ves(e,9.,14.2),2.4,.6);inlay(ves(e,5.6,10.4),1.2);
  vec2 q2=turn(p,(floor(a/(2.*PI)*n)+.5)*2.*PI/n);bead(q2-vec2(30.4,0),2.7,1.4);
  k=floor(a/(2.*PI)*24.+.5);q=turn(p,k*2.*PI/24.);bead(q-vec2(40.,0),1.8,4.8);
  plate(r-11.6,3.,1.6);stone(p,6.8,3.8);
}
void foil(vec2 p){
  float o=quat(p,16.5,24.);field(o,0.);plate(abs(o+2.6)-3.2,3.,0.);wire(o+9.2,1.1,.8);
  for(int i=0;i<4;i++){vec2 q=turn(p,float(i)*PI*.5);stone(q-vec2(0,-26.),4.7,1.);bead(q-vec2(7.6,-22.),1.5,.8);bead(q-vec2(-7.6,-22.),1.5,.8);float e=ves(turn(q,PI*.25)-vec2(0,-25.),2.6,9.);plate(e,2.,1.);}
  plate(max(abs(p.x)+abs(p.y)-15.5,-99.),3.6,1.);field(abs(p.x)+abs(p.y)-10.2,2.4);
  // a light that somebody left
  float y=p.y+1.;float fl=ves(vec2(p.x+.6*sin(uT*5.+p.y*.5)*uOn,y),3.1+.5*uOn,7.4+1.6*uOn);plate(fl,3.,3.);
}
void rings(vec2 p){
  float w=4.6;vec2 a=p+vec2(15.,0),b=p-vec2(15.,0);float t=uOn*.35;
  field(length(a)-25.,0.);field(length(b)-25.,0.);
  float da=length(a)-25.,db=length(b)-25.;bool top=p.y<0.;
  if(top){plate(abs(da)-w,w,1.);wire(da,1.,5.4);plate(abs(db)-w-1.2,.1,-3.);plate(abs(db)-w,w,2.2);wire(db,1.,6.6);}
  else{plate(abs(db)-w,w,1.);wire(db,1.,5.4);plate(abs(da)-w-1.2,.1,-3.);plate(abs(da)-w,w,2.2);wire(da,1.,6.6);}
  stone(a-vec2(-25.,0),6.2,4.);stone(b-vec2(25.,0),6.2,4.);
  float s=max(abs(p.x),abs(p.y));vec2 q=abs(p);float e=(pow(q.x/10.,.6)+pow(q.y/14.,.6)-1.)*4.;plate(e,2.4,1.5);
  bead(a-vec2(-8.,0),2.,.8);bead(b-vec2(8.,0),2.,.8);
}
float neck(float t){return mix(-37.,-24.,t)+12.*sin(t*PI*1.12)*(1.-.25*t)-6.*ss(.62,1.,t);}
void harp(vec2 p){
  // pillar, box and neck of a small harp for the knee; the strings between them
  vec2 B=vec2(-17.,40.),T=vec2(-30.,-37.),Q=vec2(33.,-24.);
  float f=max(max(dot(p-B,normalize(vec2(64.,50.))),dot(p-T,normalize(vec2(-77.,13.)))-7.*sin(clamp((p.y+37.)/77.,0.,1.)*PI)),neck(clamp((p.x+30.)/63.,0.,1.))-p.y);field(f,0.);
  for(int i=0;i<6;i++){float x=-17.+float(i)*7.4,t=(x+30.)/63.,y0=neck(t),y1=mix(40.,-24.,(x+17.)/50.);
    float amp=(uSnd+uOn*.7)*1.6*sin(uT*(31.+float(i)*7.)+float(i))*sin(PI*clamp((p.y-y0)/(y1-y0),0.,1.));if(p.y>y0&&p.y<y1)wire(p.x-x-amp,1.05,.8);}
  float d=1e3,q=1e3,n=1e3;vec2 d0=B,q0=T,n0=vec2(-30.,neck(0.));for(int i=1;i<=9;i++){float t=float(i)/9.,m=t-.055;vec2 d1=mix(B,Q,t)+vec2(2.4,3.)*sin(t*PI),q1=mix(T,B,t)-vec2(8.5*sin(t*PI),0.),n1=vec2(mix(-30.,33.,t),neck(t));
    d=min(d,seg(p,d0,d1)-mix(8.8,4.4,m));q=min(q,seg(p,q0,q1)-mix(4.4,5.6,m));n=min(n,seg(p,n0,n1)-mix(5.6,4.4,sin(m*PI)));d0=d1;q0=q1;n0=n1;}
  plate(q,4.8,1.);plate(d,5.,1.6);plate(n,4.6,2.6);
  {vec2 u=normalize(Q-B);float x=dot(p-B,u),y=dot(p-B,vec2(-u.y,u.x));for(int i=1;i<6;i++)bead(vec2(x-float(i)*9.6-3.,y-1.5*sin(float(i)/6.*PI)),1.5,6.);}
  bead(p-T-vec2(-1.5,-3.),5.2,3.2);stone(p-B-vec2(1.,0.),6.6,4.4);stone(p-Q,4.8,4.4);
}
void sun(vec2 p){
  float r=length(p),a=atan(p.y,p.x)+uOn*.25+uGo*.05;float n=8.,s=a/(2.*PI)*n,k=floor(s+.5);vec2 q=r*vec2(cos((s-k)*2.*PI/n),sin((s-k)*2.*PI/n));
  field(r-24.,0.);
  // straight rays and burning ones
  float x=(q.x-14.)/34.;plate(max(abs(q.y)-6.6*(1.-x),-(q.x-14.)),5.,1.);
  s-=.5;k=floor(s+.5);q=r*vec2(cos((s-k)*2.*PI/n),sin((s-k)*2.*PI/n));x=(q.x-14.)/29.;float wv=2.6*sin(x*7.+uGo*3.)*x;plate(max(abs(q.y-wv)-5.2*pow(max(1.-x,0.),.8),-(q.x-14.)),4.,.4);
  plate(r-18.5,3.6,1.6);wire(r-15.6,1.,4.6);field(r-14.2,2.6);
  k=floor(a/(2.*PI)*16.+.5);float b=a-k*2.*PI/16.;bead(r*vec2(cos(b),sin(b))-vec2(12.2,0),1.55,3.);stone(p,8.6,3.6);
}
void jewel(vec2 p){H=-3.;Au=En=Ga=Ca=0.;SHAPE(p);}
void main(){
  vec2 f=(gl_FragCoord.xy-uCell.xy)/uCell.z;f.y=1.-f.y;vec2 z=(f-.5)*140.;W=140./uCell.z*1.1;     // the box of a jewel is 100, its cell 140
  float e=max(.8,W*.8);jewel(z+vec2(e,0));float hx=H;jewel(z+vec2(0,e));float hy=H;jewel(z-vec2(e,0));float gx=H;jewel(z-vec2(0,e));float gy=H;jewel(z);
  vec3 n=normalize(vec3(-(hx-gx)/(2.*e),-(hy-gy)/(2.*e),1.)*vec3(1.,1.,1.15));
  n.xy+=(nz(z*.45+KIND*17.).rg-.5)*.12;n=normalize(n);
  oK=uvec4(packSnorm2x16(n.xy),pack4(vec4(Au,En,Ga,Ca)),packUnorm2x16(vec2(vn(z*.09+KIND*5.),vn(z*.5))),0u);oC=vec4(Ca);
}
`;
const SHAPES = ['lily', 'door', 'rose', 'foil', 'rings', 'harp', 'sun'], KIND = { book: 0, descent: 1, archive: 2, wall: 3, forum: 4, music: 5, me: 6 };
/* the lamp goes over all seven of them at once */
const HUNG = [`#version 300 es
uniform vec4 uAt[7];          // where each hangs on the stage, how far it is reached for, whether anybody sees it
uniform vec4 uSh;             // the sheet: its size, the size of a jewel's place on it
flat out vec3 vAt;flat out vec2 vO;
void main(){${CORNER}vec4 a=uAt[i];vAt=a.xyz;vO=vec2(float(i)*(uSh.z+2.)+1.,1.);gl_Position=a.w>.5?vec4((vO+q*uSh.z)/uSh.xy*2.-1.,0.,1.):vec4(2.,2.,2.,1.);}
`, HEAD + PACK + METAL + `
uniform highp usampler2D uK0;uniform sampler2D uCv;uniform vec4 uSh;uniform float uPx,uLi,uLr;uniform vec3 uLc;
flat in vec3 vAt;flat in vec2 vO;out vec4 O;
float cv(vec2 z){vec2 f=z/140.+.5;return textureLod(uCv,(vO+vec2(f.x,1.-f.y)*uSh.z)/uSh.xy,0.).r;}
void main(){
  vec2 f=(gl_FragCoord.xy-vO)/uSh.z;f.y=1.-f.y;vec2 z=(f-.5)*140.,p=vAt.xy+z*uPx/100.;float on=vAt.z;uvec4 k=texelFetch(uK0,ivec2(gl_FragCoord.xy),0);vec4 y=open4(k.y);
  vec3 l=vec3(uL.xy-p,uL.z*.72),C=vec3(0);float d=length(l.xy);
  if(y.w>0.){
    vec2 nn=unpackSnorm2x16(k.x),w=unpackUnorm2x16(k.z);vec3 n=vec3(nn,sqrt(max(1.-dot(nn,nn),0.)));float fl=uLi/pow(1.+d*d/(uLr*uLr),1.2);vec3 Hf=normalize(normalize(l)+vec3(0,0,1));
    vec3 au=mix(vec3(1.,.67,.215),vec3(.76,.82,.90),uN);vec2 from=mix(vec2(.30,-.90),vec2(-.88,-.32),uN);
    float ev=.46+.60*dot(n.xy,from)+.12*(w.x-.5),nh=max(dot(n,Hf),0.);
    vec3 G=leaf(n,l,fl,au,clamp(ev,.05,1.),uLc);G=mix(G,G*vec3(.55,.36,.24),(1.-n.z)*ss(.3,.0,ev)*.8);G*=mix(vec3(1.02,.86,.52),vec3(1.),max(uN,clamp(fl*1.9,0.,1.)));   // gold in the shade is deeper, not greyer
    vec3 ex=mix(vec3(.0045,.0125,.062),vec3(.0045,.012,.060),uN)*(.75+.5*w.y);vec3 E=ex*(1.+on*.8)+uLc*fl*(pow(nh,40.)*.22+.004)+au*.005;
    // cobalt glass, cut round: dark at the rim, its light on the far side from the lamp
    float in1=clamp(.58+.9*dot(n.xy,-normalize(l.xy+.01)),0.,1.);vec3 gr=vec3(.006,.030,.20)*(.35+1.1*n.z*n.z)+vec3(.035,.20,.95)*in1*in1*(.30+fl*1.0)+vec3(.05,.22,.90)*on*.40;
    gr+=mix(vec3(1.,.93,.82),vec3(.8,.9,1.),uN)*pow(max(dot(n,normalize(vec3(from*.8,1.))),0.),70.)*.85+uLc*fl*pow(nh,60.)*1.5;
    C=(G*y.x+E*y.y+gr*y.z)/max(y.x+y.y+y.z,.001)*(1.+on*.22);C=pow(max(C,0.),vec3(1./2.2));
  }
  // it hangs a little before the picture
  float be=0.;if(y.w<1.){vec2 s=normalize(-l.xy+.01)*min(d*.04,5.),o=z-s;be=(1.-y.w)*clamp(max(cv(z-s*1.3)*.62,(cv(o+vec2(7.,0.))+cv(o-vec2(7.,0.))+cv(o+vec2(3.5,6.062))+cv(o-vec2(3.5,6.062))+cv(o+vec2(-3.5,6.062))+cv(o-vec2(-3.5,6.062)))*.1),0.,.8);}
  O=vec4(C*y.w,y.w+be);
}
`];
/* and everything is laid where it is seen, the φ first */
const PLACED = [`#version 300 es
uniform vec4 uTo[8],uOf[8];uniform vec2 uWh;   // where on the canvas (from its head, in pixels), how large, how much of it; where on its sheet
out vec2 vU;flat out vec4 vE;flat out vec2 vA;
void main(){${CORNER}vec4 t=uTo[i],o=uOf[i];vU=o.xy+vec2(q.x,1.-q.y)*o.zw;vE=vec4(o.xy,o.xy+o.zw);vA=vec2(t.w,float(i));vec2 c=(t.xy+q*t.z)/uWh*2.-1.;gl_Position=t.w>0.?vec4(c.x,-c.y,0.,1.):vec4(2.,2.,2.,1.);}
`, `#version 300 es
precision highp float;uniform sampler2D uPh,uJw;uniform vec4 uPx;   // the size of a pixel of either sheet
in vec2 vU;flat in vec4 vE;flat in vec2 vA;out vec4 O;
void main(){if(vA.y<.5)O=textureLod(uPh,clamp(vU,vE.xy+uPx.xy*.5,vE.zw-uPx.xy*.5),0.)*vA.x;else O=textureLod(uJw,clamp(vU,vE.xy+uPx.zw*.5,vE.zw-uPx.zw*.5),0.)*vA.x;}
`];
/* the browser's own `ease`: what stands beside the page's own words comes and goes together with them */
const EASED = (x) => { let t = x; for (let i = 0; i < 5; i++) t -= (t * (0.75 + t * (t - 0.75)) - x) / (0.75 + t * (3 * t - 1.5)); return t * (0.3 + t * (2.4 - 1.7 * t)); };
/* The φ's outline is written by the shell as two strokes of a pen, each as its one side and then the other backwards. The points that
   face each other are the edges of a ribbon: a strip of triangles for every stroke, `to` pairs long, the last one as often as it takes */
const STROKES = (d) => {
  const out = []; let l = null, v = 0, s = 1, n = -1, any = false;   /* in tenths; n: how many places behind the point */
  for (let i = 0; i <= d.length; i++) {
    const k = d.charCodeAt(i); if (k > 47 && k < 58) { v = v * 10 + k - 48; any = true; if (n >= 0) n++; continue; } if (k === 46) { n = 0; continue; }
    if (any) { l.push(s * v * (n < 1 ? 10 : n > 1 ? Math.pow(10, 1 - n) : 1)); v = 0; any = false; } s = k === 45 ? -1 : 1; n = -1; if (k === 77) out.push(l = []);
  }
  return out;
};
const STRIPS = (l, to) => {
  const o = new Int16Array(to.reduce((a, b) => a + b, 0) * 4); let j = 0;
  l.forEach((p, q) => { const m = p.length >> 2; for (let i = 0; i < to[q]; i++) { const a = Math.min(i, m - 1) * 2, b = p.length - 2 - a; o[j++] = p[a]; o[j++] = p[a + 1]; o[j++] = p[b]; o[j++] = p[b + 1]; } }); return o;
};
function Metals(R, st, lamp) {
  const S = V.S, root = document.documentElement, cv = U.canvas(1, 1); V.front.appendChild(cv); const G = V.gl(cv, { alpha: true, premultipliedAlpha: true }); if (!G) { cv.remove(); return null; }
  let over = false; cv.addEventListener('webglcontextlost', () => { if (!over) { st.lit = false; root.classList.remove('v-lit'); } });   /* then the shell's own φ is seen again */
  const gl = G.gl, set = SETS(gl), N = 640, FILM = 40, say = (s, l) => s.replace('#define ss', l + '\n#define ss');
  const P = { lay: G.prog(V.VS, say(LAID, '#define AGE')), lit: G.prog(V.VS, say(LIT, '#define AGE')), hung: Object.assign(G.prog(...HUNG), { own: { uK0: 7 } }), put: G.prog(...PLACED), make: SHAPES.map((s, k) => G.prog(V.VS, say(JEWEL, '#define SHAPE ' + s + '\n#define KIND ' + k + '.'))) };
  /* what only the φ's way asks for comes after what is seen first */
  const travel = () => { if (!P.film) Object.assign(P, { small: G.prog(V.VS, WHOLE), old: G.prog(V.VS, say(WHOLE, '#define AGE')), film: G.prog(...RIBBON) }); };
  /* every texture has a unit of its own and stays there; what is made or sent in between is done at the last one */
  const T = { mask: null, cracks: G.tex(1, 1, { data: new Uint8Array([0, 128, 128, 255]), repeat: true }), noise: G.tex(256, 256, { data: GRAIN.d, repeat: true }) }, UNIT = { uMk: 0, uCq: 1, uNz: 2, uK0: 3, uCv: 4, uPh: 5, uJw: 6 }; let tied = false, aged = 0;
  const bind = (u, t) => { gl.activeTexture(gl.TEXTURE0 + u); gl.bindTexture(gl.TEXTURE_2D, t); }, aside = () => { gl.activeTexture(gl.TEXTURE0 + 9); };
  const use = (p) => { p.use(); if (!p.met) { p.met = true; for (const n in UNIT) { const l = p.u[n]; if (l) gl.uniform1i(l, (p.own || UNIT)[n] || UNIT[n]); } } return p; };
  /* two sheets, on which the φ and the jewels are lit, and what has been worked out about them */
  let phi = null, jew = null; const front = { x: NaN, y: NaN, w: 0, h: 0, d: 1 };
  const sheet = (w, h, many) => { const lit = G.tex(w, h), kept = G.tex(w, h, { nearest: true, internal: gl.RGBA32UI, format: gl.RGBA_INTEGER, type: gl.UNSIGNED_INT }), cov = many ? G.tex(w, h, { internal: gl.R8, format: gl.RED }) : null; return { w, h, lit, kept, cov, out: G.fbo(lit), in: G.fbo(cov ? [kept, cov] : kept) }; };
  const drop = (q) => { if (q) { [q.lit, q.kept, q.cov].forEach((t) => t && gl.deleteTexture(t)); gl.deleteFramebuffer(q.out); gl.deleteFramebuffer(q.in); } };
  const dense = (size) => Math.min(S.dpr * R.scale, Math.min(R.w, R.h) / size), pixels = (s) => Math.max(8, Math.round(s * 1.12 * dense(s * 1.12))), box = () => (S.phone ? 46 : 70);
  const bed = { key: '', row: 0, n: 1 }, made = new Int32Array(7).fill(-1); let cell = 0, stale = true;
  function resize() {
    const n = Math.max(pixels(S.center.s), pixels(S.seal.s)), c = Math.round(box() * 1.4 * Math.max(1, S.dpr)); aside();
    if (!phi || phi.w !== n) { drop(phi); phi = sheet(n, n); bed.key = ''; } if (!jew || cell !== c) { drop(jew); cell = c; jew = sheet(7 * (c + 2), c + 2, true); made.fill(-1); } tied = false; stale = true;
  }
  /* ---------- its outline ---------- */
  const kept = new Map(), way = { tex: null, f: null, ms: null, va: null, buf: null, film: null, at: -1 }; let seen = '', seenAt = 0, ids = 0;
  const grey = () => { aside(); const t = G.tex(N, N, { internal: gl.R8, format: gl.RED, mip: true }); t.id = ++ids; return t; };
  /* one that stays as it is is drawn by the browser, as exactly as it can */
  const exact = (d) => {
    let t = kept.get(d); if (t) { kept.delete(d); kept.set(d, t); return t; } if (kept.size > 3) { const k = kept.keys().next().value; gl.deleteTexture(kept.get(k)); kept.delete(k); } t = grey();
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RED, gl.UNSIGNED_BYTE, V.phi.mask(N, d)); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.generateMipmap(gl.TEXTURE_2D); kept.set(d, t); return t;
  };
  /* one that is another on every frame is drawn by the card, somewhere between two drawings that it keeps */
  function ribbon(buf, a, b, f, to) {
    if (!way.tex) {
      way.tex = grey(); way.f = G.fbo(way.tex); way.ms = gl.createFramebuffer(); way.va = gl.createVertexArray(); const r = gl.createRenderbuffer(), m = gl.getInternalformatParameter(gl.RENDERBUFFER, gl.R8, gl.SAMPLES) || [0];
      gl.bindRenderbuffer(gl.RENDERBUFFER, r); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, Math.min(8, m[0] || 0), gl.R8, N, N); gl.bindFramebuffer(gl.FRAMEBUFFER, way.ms); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, r);
      gl.bindVertexArray(way.va); gl.enableVertexAttribArray(0); gl.enableVertexAttribArray(1);
    }
    gl.bindVertexArray(way.va); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.vertexAttribPointer(0, 2, gl.SHORT, false, 0, a); gl.vertexAttribPointer(1, 2, gl.SHORT, false, 0, b);
    set(use(P.film), { uF: f }); gl.disable(gl.BLEND); gl.bindFramebuffer(gl.FRAMEBUFFER, way.ms); gl.viewport(0, 0, N, N); gl.clear(gl.COLOR_BUFFER_BIT); let i = 0; for (const m of to) { gl.drawArrays(gl.TRIANGLE_STRIP, i, m * 2); i += m * 2; } gl.bindVertexArray(null);
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, way.ms); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, way.f); gl.blitFramebuffer(0, 0, N, N, 0, 0, N, N, gl.COLOR_BUFFER_BIT, gl.NEAREST); aside(); gl.bindTexture(gl.TEXTURE_2D, way.tex); gl.generateMipmap(gl.TEXTURE_2D); return way.tex;
  }
  function outline(now) {
    const u = S.u, w = way.film; if (w && u > 0 && u < 1 && !V.hold) { seen = ''; if (way.at === u) return way.tex; way.at = u; const k = u * FILM, i = Math.min(FILM - 1, Math.floor(k)); return ribbon(w.buf, i * w.size, (i + 1) * w.size, k - i, w.to); }
    const d = V.phi.path(); if (!d) return null; if (kept.has(d) || V.hold) return exact(d);
    if (d !== seen) { seen = d; seenAt = now; way.at = -1; const l = STROKES(d), to = l.map((p) => p.length >> 2); if (l.some((p) => p.length < 4 || p.length % 4)) return exact(d); if (!way.buf) way.buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, way.buf); gl.bufferData(gl.ARRAY_BUFFER, STRIPS(l, to), gl.DYNAMIC_DRAW); return ribbon(way.buf, 0, 0, 0, to); }
    return now - seenAt < 120 ? way.tex : exact(d);
  }
  /* ---------- the lamp on them ---------- */
  const lens = (p) => { const n = S.night; set(p, { uN: n, uL: [lamp.x, lamp.y, lamp.z], uLi: lamp.i * U.lerp(1.05, 1.2, n), uLr: U.lerp(250, 200, n) * U.clamp(S.h / 900, 0.62, 1.2), uLc: [1, U.lerp(0.8, 0.64, n), U.lerp(0.52, 0.3, n)] }); return p; };
  const of = (id, k) => ((ROOMS[id] || ROOMS.home).phi || {})[k] || 0;
  function leaf(t, all) {
    const b = S.seal, pad = b.s * 0.06, size = b.s * 1.12, n = Math.min(phi.w, pixels(b.s)), own = { uQ: n, uBx: [b.x, b.y, b.s, 0], uPa: [b.x - pad, b.y - pad, size, 0] }; if (T.mask !== t) { T.mask = t; bind(0, t); }
    gl.viewport(0, 0, n, n); let p = b.s > 90 ? P.old : P.small;
    if (S.u === 0 && t !== way.tex && b.s > 90) {
      /* while it rests it is worked out once, a few rows of it at a time so that no frame has to wait for that */
      const key = [t.id, n, b.s, aged].join(); if (bed.key !== key) { bed.key = key; bed.row = 0; bed.n = n; }
      if (bed.row < n) { const h = all ? n : Math.ceil(n / 10); gl.bindFramebuffer(gl.FRAMEBUFFER, phi.in); gl.enable(gl.SCISSOR_TEST); gl.scissor(0, bed.row, n, h); set(use(P.lay), own); G.full(); gl.disable(gl.SCISSOR_TEST); bed.row += h; }
      if (bed.row >= n) p = P.lit;
    }
    const day = (1 - S.night) * U.smooth(0.55, 1, S.u), k = A.MJ(st.k), at = (q) => (day ? day * (st.from && st.k < 1 ? U.lerp(of(st.from, q), of(st.room, q), k) : of(st.room, q)) : 0);
    own.uCut = at('cut'); own.uInk = at('ink'); gl.bindFramebuffer(gl.FRAMEBUFFER, phi.out); set(lens(use(p)), own); G.full(); return n;
  }
  /* how much of each jewel is seen: what the page's own rules say of the doors they hang on */
  const shown = Array.from({ length: 7 }, () => ({ v: -1, a: 0, b: 0, t: 1, ms: 500 })), was = new Float32Array(7), going = new Float32Array(7), hung = new Float32Array(28), to = new Float32Array(32), from = new Float32Array(32);
  const fade = (q, b, ms, dt) => { if (q.v < 0 || V.hold) { q.v = q.a = q.b = b; q.t = 1; } else if (q.b !== b) { q.ms = q.t < 1 && b === q.a ? ms * Math.abs(q.v - b) / Math.max(1e-3, Math.abs(q.b - b)) : ms; q.a = q.v; q.b = b; q.t = 0; } else if (q.t < 1) { q.t = Math.min(1, q.t + dt * 1000 / Math.max(1, q.ms)); q.v = q.a + (q.b - q.a) * EASED(q.t); } return q.v; };
  /* which of them stir while one reaches for them (the others lie as they were made), and which turn as they do */
  const STIRS = [0, 0, 1, 1, 0, 1, 1], TURNS = [0, 0, 1, 0, 0, 0, 1]; let tick = -1, loud = 0, stirs = false;
  function jewels(dt, all) {
    const ring = S.ring && !(V.chooser && V.chooser.on), beat = tick !== st.T; let any = false, fresh = false; stirs = false; tick = st.T; if (beat) loud = !STILL && A.Sound && A.Sound.level ? Math.min(1, (A.Sound.level().rms || 0) * 3) : 0;
    const wave = S.focus >= 0 && S.doors[0] && S.doors[0].a.parentElement.classList.contains('aph-blend');
    for (let i = 0; i < S.doors.length && i < 7; i++) {
      const d = S.doors[i], k = KIND[d.id] || 0, f = st.focus[i] < 0.002 ? 0 : st.focus[i], v = fade(shown[i], !ring ? 0 : S.focus < 0 || S.focus === i ? 1 : wave ? 0.28 : 0.62, wave ? 900 : 500, dt);
      going[i] = !f ? 0 : S.focus === i ? going[i] + dt * f : was[i] > 0 ? going[i] * Math.min(1, f / was[i]) : 0;
      if (f > 0 || shown[i].t < 1) stirs = true; if (v > 0) any = true; else if (!all) { was[i] = f; continue; }
      if (made[i] !== k || (STIRS[k] && (f !== was[i] || (beat && f > 0) || (TURNS[k] && f > 0 && !STILL) || (k === 5 && beat && (loud > 0 || made.loud))))) {
        gl.bindFramebuffer(gl.FRAMEBUFFER, jew.in); const x = i * (cell + 2) + 1, p = use(P.make[k]); gl.viewport(x, 1, cell, cell); set(p, { uCell: [x, 1, cell, 0], uOn: f, uGo: going[i], uSnd: loud, uT: st.T }); G.full(); made[i] = k; if (k === 5) made.loud = loud > 0; fresh = true;
      }
      was[i] = f; const j = i * 4, a = v > 0 ? 1 : 0; if (Math.abs(hung[j] - d.x) + Math.abs(hung[j + 1] - d.y) > 0.3 || hung[j + 2] !== f || hung[j + 3] !== a) { hung[j] = d.x; hung[j + 1] = d.y; hung[j + 2] = f; hung[j + 3] = a; fresh = true; }
    }
    return any ? (fresh ? 2 : 1) : 0;
  }
  /* the canvas is as large as what stands on it: the φ and the ring, and in a room only the φ. While that is on its way, it reaches from
     the one place to the other, and is not made anew on every frame. It lies on the screen's own pixels only if it is a whole number of
     them long and a whole number of the page's too: where one and a half make one, it grows by two of the page's at a time */
  const whole = (v, e) => { let m = 1; while (m < 16 && Math.abs(m * e - Math.round(m * e)) > 0.02) m++; return Math.ceil(v / m) * m; };
  function place(wide) {
    const b = S.seal, p = b.s * 0.06, d = Math.min(3, window.devicePixelRatio || 1), e = window.devicePixelRatio || 1; let x = b.x - p, y = b.y - p, w = b.s * 1.12, h = w;
    if (wide) {
      const c = S.center, q = c.s * 0.06, o = V.ellipse(), r = box() * 0.7 + 3, x0 = Math.max(0, Math.min(c.x - q, o.cx - o.Rx - r)), y0 = Math.max(0, Math.min(c.y - q, o.cy + S.oy - o.Ry - r)), x1 = Math.min(S.w, Math.max(c.x + c.s + q, o.cx + o.Rx + r)), y1 = Math.min(S.h, Math.max(c.y + c.s + q, o.cy + S.oy + o.Ry + r)); const f = S.u > 0 ? S.corner : b, g = f.s * 0.06;
      w = Math.max(x + w, x1, f.x + f.s + g); h = Math.max(y + h, y1, f.y + f.s + g); x = Math.min(x, x0, f.x - g); y = Math.min(y, y0, f.y - g); w -= x; h -= y;
    }
    x = Math.floor(x * e) / e; y = Math.floor(y * e) / e; w = whole(w + 1 / e, e); h = whole(h + 1 / e, e); const W = Math.round(w * d), H = Math.round(h * d); let is = false;
    if (front.w !== W || front.h !== H || front.d !== d) { cv.width = front.w = W; cv.height = front.h = H; front.d = d; cv.style.width = w + 'px'; cv.style.height = h + 'px'; is = true; }
    if (front.x !== x || front.y !== y) { front.x = x; front.y = y; cv.style.transform = 'translate(' + x + 'px,' + y + 'px)'; is = true; } return is;
  }
  const last = { x: NaN, y: NaN, i: -1, n: -1, k: -1, at: '', px: 0 }, put = new Float32Array(32);
  return {
    /* Nothing is drawn here that would be the same again, or that nobody could tell from what is there: a lamp that only drifts goes two
       pixels before the gold answers. Gives whether something is on its way */
    frame(now, dt, all) {
      const b = S.seal; if (!phi || gl.isContextLost()) return false; if (!tied) { tied = true; bind(1, T.cracks); bind(2, T.noise); bind(3, phi.kept); bind(4, jew.cov); bind(5, phi.lit); bind(6, jew.lit); bind(7, jew.kept); T.mask = null; }
      const moved = !(Math.abs(lamp.x - last.x) + Math.abs(lamp.y - last.y) <= (lamp.held ? 0.8 : 2) && Math.abs(lamp.i - last.i) < 4e-3) || S.night !== last.n, ring = jewels(dt, all || stale), at = b.x + ',' + b.y + ',' + b.s, t = b.s < 4 ? null : outline(now); let dirty = all || stale;
      if (t && (dirty || moved || at !== last.at || t !== T.mask || t === way.tex || last.k !== st.k || (bed.row < bed.n && S.u === 0))) { last.px = leaf(t, all); dirty = true; } stirs = stirs || (bed.row < bed.n && S.u === 0);
      if (ring && (dirty || moved || ring > 1)) { gl.bindFramebuffer(gl.FRAMEBUFFER, jew.out); gl.viewport(0, 0, jew.w, jew.h); const p = lens(use(P.hung)); set(p, { uSh: [jew.w, jew.h, cell, 0], uPx: box() }); gl.uniform4fv(p.u['uAt[0]'], hung); gl.drawArrays(gl.TRIANGLES, 0, 42); dirty = true; }
      if (moved) { last.x = lamp.x; last.y = lamp.y; last.i = lamp.i; last.n = S.night; } last.at = at; last.k = st.k; stale = false;
      if (place(S.u < 1 || ring > 0 || S.ring)) dirty = true;
      /* where they stand. While a door is reached for, the page lays its name on whole pixels of the screen, and its jewel with it */
      const d = front.d, z = box(), laid = S.focus >= 0 && S.ring, on = (v, half) => Math.round((Math.round(v * 10) / 10 - half) * S.px) / S.px;
      to[0] = (b.x - b.s * 0.06 - front.x) * d; to[1] = (b.y - b.s * 0.06 - front.y) * d; to[2] = b.s * 1.12 * d; to[3] = t ? 1 : 0; from[2] = from[3] = last.px / phi.w;
      for (let i = 0; i < 7; i++) { const q = S.doors[i], j = i * 4 + 4, v = ring && q ? shown[i].v : 0; to[j + 3] = v; if (!v) continue; const f = laid && q.box ? q.box : null; to[j] = ((f ? on(q.x, f[0] / 2) + f[0] / 2 : q.x) - z * 0.7 - front.x) * d; to[j + 1] = ((f ? on(q.y - S.oy, f[1] / 2) + f[1] / 2 + S.oy : q.y) - z * 0.7 - front.y) * d; to[j + 2] = z * 1.4 * d; from[j] = (i * (cell + 2) + 1) / jew.w; from[j + 1] = 1 / jew.h; from[j + 2] = cell / jew.w; from[j + 3] = cell / jew.h; }
      if (!dirty) for (let i = 0; i < 32; i++) if (to[i] !== put[i]) { dirty = true; break; } if (!dirty) return stirs; put.set(to);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, front.w, front.h); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); const p = use(P.put); set(p, { uWh: [front.w, front.h], uPx: [1 / phi.w, 1 / phi.w, 1 / jew.w, 1 / jew.h] }); gl.uniform4fv(p.u['uTo[0]'], to); gl.uniform4fv(p.u['uOf[0]'], from); gl.drawArrays(gl.TRIANGLES, 0, ring ? 48 : 6); gl.disable(gl.BLEND);
      if (!st.lit && t) { st.lit = true; root.classList.add('v-lit'); } return stirs;
    },
    resize, * cracked(d) { yield* netted(gl, 9, T.cracks, d); aged++; stale = true; },
    /* its shaders, and the outline it has now; later, while nothing moves, the film of its way to the corner */
    * make() { if (S.u > 0) travel(); yield G.compiled; for (const p of [P.lay, P.lit, P.hung, P.put, ...P.make]) { use(p); yield; } travel(); resize(); yield; if (V.phi.path()) exact(V.phi.path()); yield; },
    * later() {
      if (way.film || !V.shell) return; const l = []; for (let i = 0; i <= FILM; i++) { l.push(STROKES(V.shell.phi(i / FILM))); yield; }
      const m = [0, 1].map((q) => Math.max(...l.map((p) => (p[q] ? p[q].length >> 2 : 0)))), size = (m[0] + m[1]) * 8, buf = gl.createBuffer(); if (l.some((p) => p.length !== 2 || p.some((q) => q.length % 4 || q.length < 4))) return;
      gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, size * (FILM + 1), gl.STATIC_DRAW); for (let i = 0; i <= FILM; i++) { const q = STRIPS(l[i], m); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferSubData(gl.ARRAY_BUFFER, i * size, q); yield; } way.film = { buf, size, to: m };
      for (const u of [1, 0]) { exact(V.shell.phi(u)); yield null; }
      /* and the shaders of that way, once each: a dot on the φ's own sheet, which is drawn anew after that */
      yield G.compiled; for (const p of [P.small, P.old]) { use(p); G.warm(p, phi.out); stale = true; yield null; } ribbon(buf, 0, size, 0.5, m); seen = '';
    },
    /* for the picture of this world when it leaves: all of them once more, copied to where they hang */
    copy(x, k, now) { this.frame(now, 0, true); x.drawImage(cv, front.x * k, front.y * k, front.w / front.d * k, front.h / front.d * k); },
    end() { over = true; cv.remove(); G.end(); },
    cv,
  };
}
