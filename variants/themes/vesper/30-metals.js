/* ---------- the goldsmith: the φ, and the seven jewels of the doors ---------- */
/* The φ is leaf over red clay on a raised bed of gesso, worn at its edges, cracked where the panel moved. The jewels are one
   workshop's: chiselled plate, round wire, grains, blue enamel, blue glass. All of them are lit by the same lamp as the picture;
   each is painted into a corner of the world's canvas and copied to where it lives. In a room the φ is small and is the way home,
   so where the ground is light it is made the way the workshops made it: drawn round with ink on vellum and lime, and on the gold
   wall not laid on at all but cut, through the leaf and down to the dark, like every line there. */
const PHI = HEAD + METAL + `
uniform sampler2D uMk;uniform vec4 uBx,uPa;uniform float uQ,uLi,uLr,uCut,uInk;uniform vec3 uLc;
out vec4 O;
float bed(vec2 g){float a=textureLod(uMk,g,1.2).a,b=textureLod(uMk,g,3.4).a,c=textureLod(uMk,g,4.8).a;return a*.42+b*.36+c*.22;}
void main(){
  vec2 f=gl_FragCoord.xy/uQ;f.y=1.-f.y;vec2 p=uPa.xy+f*uPa.z,g=(p-uBx.xy)/uBx.z;float s=uBx.z,e=1.5/640.;
  float lo=max(0.,log2(640./(uQ*s/uPa.z))-.2),a=textureLod(uMk,g,lo).a;
  float h0=bed(g),hx=bed(g+vec2(e,0)),hy=bed(g+vec2(0,e)),in3=textureLod(uMk,g,3.6).a,in5=textureLod(uMk,g,5.).a;
  vec2 w=g*1090.;                                    // the φ's own units
  vec2 t=w*.98+vec2(311.,97.);vec3 k=texture(uCq,t/1024.).rgb;float kx=texture(uCq,(t+vec2(2.4,0))/1024.).g,ky=texture(uCq,(t+vec2(0,2.4))/1024.).g;
  float big=ss(90.,260.,s);                          // in the corner it is too small to show its age
  // where the leaf is gone: along the edges, in the cracks, in patches where hands or damp have been
  float n1=fb(w*.022),n2=vn(w*.19),n3=vn(w*.5+9.),old=ss(.50,.74,fb(w*.0065+4.));
  float gone=max(ss(.60,.72,(1.-in3)*1.02+n1*.30+n2*.16-.10),ss(.60,.68,n1*.62+n2*.30+old*.26-.06)*.9);gone=max(gone,ss(.45,.85,k.r)*(.35+.65*ss(.35,.6,n1+old*.3)));gone*=big;
  float chip=ss(.80,.84,n2*.55+n1*.35+(1.-in3)*.42+old*.08)*big;
  // squares of leaf, one over the edge of the next
  vec2 q=rot(.13)*w/172.;vec2 c=floor(q),r=fract(q)-.5;float th=h21(c)-.5,lap=ss(.455,.475,max(abs(r.x),abs(r.y)));
  vec3 no=vec3(-(hx-h0)*8.4,-(hy-h0)*8.4,1.);
  no.xy+=(nz(w*.05).rg-.5)*.20+(nz(w*.013+5.).rg-.5)*.20+vec2(th,h21(c+7.)-.5)*.10-vec2(kx-k.g,ky-k.g)*.20*big;no=normalize(no);
  vec3 l=vec3(uL.xy-p,uL.z);float d=length(l.xy),fl=uLi/pow(1.+d*d/(uLr*uLr),1.3);vec3 L=normalize(l);
  vec3 au=mix(vec3(1.,.66,.20),vec3(.74,.80,.88),uN);
  vec2 from=mix(vec2(.34,-.86),vec2(-.86,-.30),uN);  // where the sky is brightest
  float ph=w.x*.0062-w.y*.0086+1.9+dot(no.xy,from)*1.7+th*.85*big+(nz(w*.0052+2.).g-.5)*1.5+(uL.x-uBx.x-uBx.z*.5)*.0011;   // what it mirrors: bands of sky and dark, broken at every square
  float ev=.45+.30*sin(ph)+.12*sin(ph*2.7+1.)+.42*dot(no.xy,from)+.10*lap+.12*(k.b-.5)*big;
  vec3 G=leaf(no,l,fl,au,clamp(ev,.07,1.),uLc);
  G=mix(G,G*vec3(1.12,.92,.70),ss(.2,.8,n1)*.4);
  float df=max(dot(no,L),0.),am=mix(.50,.26,uN);
  vec3 clay=mix(vec3(.205,.080,.034),vec3(.105,.040,.021),n2)*(1.+.5*(n3-.5));clay=clay*(am*1.15+uLc*fl*df*1.7);
  vec3 ges=vec3(.74,.62,.45)*(.8+.3*n3)*(am*.85+uLc*fl*df*1.1);
  vec3 C=mix(G,clay,clamp(gone,0.,1.));C=mix(C,ges,chip*gone);C*=1.-.34*ss(.3,.9,k.r)*big;
  // the wall of the bed, turned to the lamp or away from it
  float rim=1.-ss(.36,.80,in3);C*=1.-.35*rim*(1.-clamp(df*1.2+.2,0.,1.));
  // its shadow on the picture falls away from the lamp
  vec2 sd=normalize(-l.xy+1e-3)*min(d*.05,min(9.,s*.045))/s;float sh=max(textureLod(uMk,g-sd*1.2,3.2).a*.72,textureLod(uMk,g-sd*2.1,4.6).a*.52)*(.55+.45*clamp(fl*1.4,0.,1.));
  sh=max(sh,ss(.0,.5,textureLod(uMk,g,2.2).a)*.55)*mix(.5,1.,big);
  C=pow(max(C,0.),vec3(1./2.2));
  vec2 to=l.xy/max(d,1.)*1.15/s;float ou=0.;for(int i=0;i<8;i++){float t=float(i)*.7854;ou=max(ou,textureLod(uMk,g+vec2(cos(t),sin(t))*1.05/s,lo).a);}
  if(uCut>.001){   // the wall of the cut that looks at the lamp is lit, the other one is black, and the leaf is turned in over the edge
    float e=textureLod(uMk,g+to,lo).a-textureLod(uMk,g-to,lo).a;vec3 D=mix(vec3(.100,.044,.018),vec3(.150,.070,.030),n2)*(1.-.8*max(-e,0.))+vec3(.80,.52,.20)*ss(.18,.95,e)*(.55+.45*min(fl,1.));
    C=mix(C,D,uCut);sh*=1.-uCut;
  }
  C+=(h21(gl_FragCoord.xy+3.)-.5)*.012;sh=max(sh,uInk*max(ss(.10,.80,ou)*.86,ss(.02,.6,textureLod(uMk,g+to*1.4,lo+1.5).a)*.60));
  float lip=uCut*ou*(1.-a)*(.12+.88*clamp(dot(normalize(vec2(textureLod(uMk,g+vec2(2.,0)/s,lo+.6).a-textureLod(uMk,g-vec2(2.,0)/s,lo+.6).a,textureLod(uMk,g+vec2(0,2.)/s,lo+.6).a-textureLod(uMk,g-vec2(0,2.)/s,lo+.6).a)+1e-4),normalize(-l.xy+1e-3)),0.,1.))*.55;
  O=vec4(C*a+vec3(1.,.87,.58)*lip,max(a+(1.-a)*sh*.92,a+lip));
}
`;
const JEWEL = HEAD + METAL + `
uniform vec4 uCell;           // this jewel's corner of the canvas, in pixels, and its size
uniform vec3 uAt;             // where it hangs on the stage, and how large it is
uniform int uKind;uniform float uOn,uLi,uLr,uSnd;uniform vec3 uLc;
out vec4 O;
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
  float r=length(p);plate(abs(r-40.)-6.,5.4,0.);field(r-34.4,.4);p=turn(p,uOn*.9+uT*uOn*.18);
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
  float r=length(p),a=atan(p.y,p.x)+uOn*.25+uT*uOn*.05;float n=8.,s=a/(2.*PI)*n,k=floor(s+.5);vec2 q=r*vec2(cos((s-k)*2.*PI/n),sin((s-k)*2.*PI/n));
  field(r-24.,0.);
  // straight rays and burning ones
  float x=(q.x-14.)/34.;plate(max(abs(q.y)-6.6*(1.-x),-(q.x-14.)),5.,1.);
  s-=.5;k=floor(s+.5);q=r*vec2(cos((s-k)*2.*PI/n),sin((s-k)*2.*PI/n));x=(q.x-14.)/29.;float wv=2.6*sin(x*7.+uT*3.*uOn)*x;plate(max(abs(q.y-wv)-5.2*pow(max(1.-x,0.),.8),-(q.x-14.)),4.,.4);
  plate(r-18.5,3.6,1.6);wire(r-15.6,1.,4.6);field(r-14.2,2.6);
  k=floor(a/(2.*PI)*16.+.5);float b=a-k*2.*PI/16.;bead(r*vec2(cos(b),sin(b))-vec2(12.2,0),1.55,3.);stone(p,8.6,3.6);
}
void jewel(vec2 p){H=-3.;Au=En=Ga=Ca=0.;if(uKind==0)lily(p);else if(uKind==1)door(p);else if(uKind==2)rose(p);else if(uKind==3)foil(p);else if(uKind==4)rings(p);else if(uKind==5)harp(p);else sun(p);}
void main(){
  vec2 f=(gl_FragCoord.xy-uCell.xy)/uCell.z;f.y=1.-f.y;vec2 z=(f-.5)*140.;W=140./uCell.z*1.1;     // the box of a jewel is 100, its cell 140
  float e=max(.8,W*.8);jewel(z+vec2(e,0));float hx=H;jewel(z+vec2(0,e));float hy=H;jewel(z-vec2(e,0));float gx=H;jewel(z-vec2(0,e));float gy=H;jewel(z);
  float au0=Au,en=En,ga=Ga,ca=Ca,h=H;
  vec3 n=normalize(vec3(-(hx-gx)/(2.*e),-(hy-gy)/(2.*e),1.)*vec3(1.,1.,1.15));
  vec2 p=uAt.xy+z*uAt.z/100.;vec3 l=vec3(uL.xy-p,uL.z*.72);float d=length(l.xy),fl=uLi/pow(1.+d*d/(uLr*uLr),1.2);vec3 L=normalize(l),Hf=normalize(L+vec3(0,0,1));
  vec3 au=mix(vec3(1.,.67,.215),vec3(.76,.82,.90),uN);vec2 from=mix(vec2(.30,-.90),vec2(-.88,-.32),uN);
  n.xy+=(nz(z*.45+float(uKind)*17.).rg-.5)*.12;n=normalize(n);
  float ev=.46+.60*dot(n.xy,from)+.12*(vn(z*.09+float(uKind)*5.)-.5);
  vec3 G=leaf(n,l,fl,au,clamp(ev,.05,1.),uLc);G=mix(G,G*vec3(.55,.36,.24),(1.-n.z)*ss(.3,.0,ev)*.8);G*=mix(vec3(1.02,.86,.52),vec3(1.),max(uN,clamp(fl*1.9,0.,1.)));   // gold in the shade is deeper, not greyer
  vec3 ex=mix(vec3(.0045,.0125,.062),vec3(.0045,.012,.060),uN)*(.75+.5*vn(z*.5));vec3 E=ex*(1.+uOn*.8)+uLc*fl*(pow(max(dot(n,Hf),0.),40.)*.22+.004)+au*.005;
  // cobalt glass, cut round: dark at the rim, its light on the far side from the lamp
  vec2 r2=n.xy;float in1=clamp(.38+.9*dot(r2,-normalize(l.xy+.01))+.2,0.,1.);vec3 gr=vec3(.006,.030,.20)*(.35+1.1*n.z*n.z)+vec3(.035,.20,.95)*in1*in1*(.30+fl*1.0)+vec3(.05,.22,.90)*uOn*.40;
  gr+=mix(vec3(1.,.93,.82),vec3(.8,.9,1.),uN)*pow(max(dot(n,normalize(vec3(from*.8,1.))),0.),70.)*.85+uLc*fl*pow(max(dot(n,Hf),0.),60.)*1.5;
  vec3 C=G*au0+E*en+gr*ga;C/=max(au0+en+ga,.001);
  C*=1.+uOn*.22;
  // it hangs a little before the picture
  vec2 s=normalize(-l.xy+.01)*min(d*.04,5.);jewel(z-s*1.3);float sh=Ca;float ho=0.;for(int i=0;i<6;i++){float t=float(i)*1.0472;jewel(z-s-vec2(cos(t),sin(t))*7.);ho+=Ca/6.;}
  float al=ca,be=(1.-al)*clamp(max(sh*.62,ho*.60),0.,.8);
  C=pow(max(C,0.),vec3(1./2.2));O=vec4(C*al,al+be);
}
`;
const KIND = { book: 0, descent: 1, archive: 2, wall: 3, forum: 4, music: 5, me: 6 };
function Metals(R, front, fx, st, lamp) {
  const { G, gl } = R, S = V.S, N = 640, mask = G.tex(1, 1, { mip: false }); let path = null, seen = '', wasOn = '';
  gl.bindTexture(gl.TEXTURE_2D, mask); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  const held = U.held(V.q.get('fps') ? Math.min(12, +V.q.get('fps')) : 12), move = U.held(V.q.get('fps') ? +V.q.get('fps') : 30), phiP = R.prog('phi', PHI), jewP = R.prog('jewel', JEWEL);
  const lens = () => { const n = S.night; return { uLc: U.mix([1, 0.8, 0.52], [1, 0.64, 0.3], n), uLi: lamp.i * U.lerp(1.05, 1.2, n), uLr: U.lerp(250, 200, n) * U.clamp(S.h / 900, 0.62, 1.2) }; };
  const base = (p) => { G.bind(p.u.uCq, 14, R.cracks); G.bind(p.u.uNz, 15, R.noise); R.set(p, Object.assign({ uT: st.T, uN: S.night, uU: st.u, uL: [lamp.x, lamp.y, lamp.z] }, lens())); };
  function phi() {
    const b = S.seal, d = V.phi.path(); if (!d || b.s < 4) return;
    if (d !== path) { path = d; const c = V.phi.mask(N, d); gl.bindTexture(gl.TEXTURE_2D, mask); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.generateMipmap(gl.TEXTURE_2D); }
    const pad = b.s * 0.06, size = b.s + pad * 2, dens = Math.min(S.dpr * +(V.q.get('scale') || 1), Math.min(R.w, R.h) / size), n = Math.max(8, Math.round(size * dens));
    const p = phiP.use(); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, n, n); gl.enable(gl.SCISSOR_TEST); gl.scissor(0, 0, n, n); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); base(p); G.bind(p.u.uMk, 0, mask);
    const day = (1 - S.night) * U.smooth(0.55, 1, S.u), of = (id, k) => ((ROOMS[id] || ROOMS.home).phi || {})[k] || 0, k = A.MJ(st.k), at = (q) => day * (st.from && st.k < 1 ? U.lerp(of(st.from, q), of(st.room, q), k) : of(st.room, q));
    R.set(p, { uQ: n, uBx: [b.x, b.y, b.s, 0], uPa: [b.x - pad, b.y - pad, size, 0], uCut: at('cut'), uInk: at('ink') }); G.full(); gl.disable(gl.SCISSOR_TEST);
    if (front.width !== n) { front.width = front.height = n; } else fx.clearRect(0, 0, n, n);
    fx.drawImage(R.cv, 0, R.h - n, n, n, 0, 0, n, n);
    const w = size.toFixed(2) + 'px', s = front.style; s.width = s.height = w; s.transform = 'translate(' + (b.x - pad).toFixed(2) + 'px,' + (b.y - pad).toFixed(2) + 'px)';
    if (!st.lit) { st.lit = true; document.documentElement.classList.add('v-lit'); }
  }
  function jewels() {
    const list = S.doors.map((d, i) => ({ d, i, c: d.a.querySelector('canvas.v-jewel') })).filter((q) => q.c); if (!list.length || !(S.ring || st.ringed)) return; st.ringed = S.ring;
    const px = S.phone ? 46 : 70, n = Math.round(px * 1.4 * Math.max(1, S.dpr) * (S.phone ? 1 : 1)), cols = Math.max(1, Math.floor(R.w / n)), p = jewP.use(); if (n * Math.ceil(7 / cols) > R.h) return;
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.enable(gl.SCISSOR_TEST); gl.clearColor(0, 0, 0, 0); base(p); const snd = A.Sound && A.Sound.level ? Math.min(1, (A.Sound.level().rms || 0) * 3) : 0; R.set(p, { uSnd: STILL ? 0 : snd });
    list.forEach((q, j) => { const x = (j % cols) * n, y = Math.floor(j / cols) * n; gl.viewport(x, y, n, n); gl.scissor(x, y, n, n); gl.clear(gl.COLOR_BUFFER_BIT); gl.uniform1i(p.u.uKind, KIND[q.d.id] || 0); R.set(p, { uCell: [x, y, n, 0], uAt: [q.d.x, q.d.y, px], uOn: st.focus[q.i] }); G.full(); });
    gl.disable(gl.SCISSOR_TEST);
    list.forEach((q, j) => { const x = (j % cols) * n, y = Math.floor(j / cols) * n, c = q.c, t = U.ctx(c); if (c.width !== n) c.width = c.height = n; else t.clearRect(0, 0, n, n); t.drawImage(R.cv, x, R.h - y - n, n, n, 0, 0, n, n); });
  }
  return {
    due(moved, turning, now, first) { const b = S.seal, key = b.x.toFixed(1) + ',' + b.y.toFixed(1) + ',' + b.s.toFixed(1), going = key !== seen, on = S.ring ? '1' : ''; const due = first || going || on !== wasOn || ((moved || turning) && move(now)) || (!STILL && held(now)); if (due) { seen = key; wasOn = on; } return due; },
    draw() { phi(); jewels(); },
  };
}
