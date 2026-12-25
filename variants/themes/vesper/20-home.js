/* ---------- home: the lake at the end of the day ---------- */
/* the design is 1440 x 900 with the horizon at 612 and the φ's middle at (720, 450). The headland holds on to the left edge of
   the screen, the ruin to the right one, the sky fills what there is; the water is painted here, by strokes. */
const LAKE = `
uniform sampler2D uSky,uMoon,uNear,uBoat;
uniform float uHz,uNl,uFt;      // the horizon on the stage, the scale of what stands near, and how far below its middle a door has its foot
uniform vec2 uNx;               // where the headland and the ruin stand
uniform vec4 uBt;               // the boat: where on the lake (design), its scale, which way
uniform float uFind;           // how far the candle finds
uniform vec2 uMp;              // where the moon stands in its picture; on a tall screen it is high up, over its road on the water
uniform vec4 uBc;               // what the one who stands in it wears; 0 when nobody does
float hz(){return uHz;}
vec2 des(vec2 p){return vec2(720.+(p.x-uC.x)/uU,612.+(p.y-uHz)/uU);}      // stage to design
/* night comes by strokes, from the ruin's side to the moon's */
#ifdef BARE
uniform float uDk;             // the lake alone is painted twice, whole by day and whole by night, and put together where it is gilded
float dusk(vec2 q){return uDk;}
#else
float dusk(vec2 q){
  float r=vn(q*vec2(.012,.09))*.5+vn(q*vec2(.05,.4)+7.)*.3,k=ss(-.02,.02,uN*1.9-(1.-clamp(q.x/1440.,0.,1.))*.75-r*.9-.06);
  vec2 l=vec2(720.+(uL.x-uC.x)/uU,612.+(uL.y-uHz)/uU);return k*mix(1.,ss(.50,1.12,length(q-l)/uFind+(r-.4)*.62),k*.86);   // where the candle is, it is still evening
}
#endif
vec3 silver(vec3 c){float l=lum(c);return vec3(.30,.345,.42)*pow(l,1.12)*2.+vec3(.012,.017,.026);}
float sks(){return max(max(uU,uS.x/1440.),uHz/606.);}      // the sky is larger than the rest where the screen asks for it
vec2 moonAt(){return vec2(uC.x+(uMp.x-720.)*sks(),uHz+(uMp.y-612.)*sks());}
vec3 sky(vec2 p,out vec2 q){
  float s=sks();q=vec2(720.+(p.x-uC.x)/s,612.+(p.y-uHz)/s);vec2 t=vec2(clamp(q.x/1440.,.001,.999),clamp(q.y/618.,.002,.992));
#ifdef BARE
  if(uDk<.5)return textureLod(uSky,t,0.).rgb;
#endif
  vec3 M=textureLod(uMoon,t,0.).rgb*1.06;float md=length((q-uMp)*vec2(1.,1.04)),hi=step(uMp.y,300.),ve=hi*ss(.44,.66,vn(q*vec2(.021,.15)+vec2(2.7,5.1)));M*=1.+hi*exp(-md*.013)*1.5;M=mix(M,vec3(.98,.95,.84),(1.-ss(12.5,14.5,md+(vn(q*.3)-.5)*1.4))*(.95-.40*ve))+vec3(.26,.24,.19)*exp(-md*.040)*(1.-.45*ve);
  return mix(textureLod(uSky,t,0.).rgb,M,dusk(q));
}
vec4 near(vec2 p){   // headland and ruin, straight colour and alpha
  vec2 l=vec2((p.x-uNx.x)/uNl,612.+(p.y-uHz)/uNl),r=vec2(1440.-(uNx.y-p.x)/uNl,l.y);vec2 t;
  if(l.y>767.||l.y<1.)return vec4(0);
  if(l.x>=0.&&l.x<423.)t=vec2(l.x*1.33333/1184.,l.y/768.);else if(l.x<0.&&p.x<uC.x)t=vec2(0.,l.y/768.);
  else if(r.x>977.)t=vec2((565.+(min(r.x,1439.5)-976.)*1.33333)/1184.,l.y/768.);else return vec4(0);
  vec4 c=textureGrad(uNear,t,vec2(uS.x/uR.x/uNl*1.33333/1184.,0),vec2(0,uS.x/uR.x/uNl/768.));vec2 q=des(p);c.rgb=mix(c.rgb,silver(c.rgb),dusk(q));return c;
}
vec4 boat(vec2 q){   // q in the design, over the lake
  vec2 b=(q-uBt.xy)/uBt.z;if(uBt.w<0.)b.x=-b.x;b+=vec2(112.,150.);if(b.x<1.||b.y<1.||b.x>272.||b.y>192.)return vec4(0);
  vec4 c=textureLod(uBoat,b/vec2(273.,193.),max(0.,log2(uS.x/uR.x/(uU*uBt.z))));
  // who stands in it: black, white, yellow, and at last blue
  float l=lum(c.rgb),who=ss(75.,78.,b.x)*(1.-ss(104.,107.,b.x))*(1.-ss(126.,133.,b.y));
  c.rgb=mix(c.rgb,mix(vec3(.05,.045,.06),uBc.rgb,ss(.05,.95,l))*(.35+.9*l),who*uBc.a);
  c.rgb=mix(c.rgb,silver(c.rgb)*1.15,dusk(q));return c;
}
float ashore;                   // how much of what the water shows stands on the shore
const vec3 SUN=vec3(.93,.72,.42),MOON=vec3(.74,.77,.78),DEEP=vec3(.0168,.0184,.0136),DARK=vec3(.0032,.0045,.0064);   // what lies on it, and its own colour by day and by night
float moonlit(float d){return .78*(.35+.65*ss(2.,40.,d));}   // how much of the water the moon takes on its road
/* a dab of the brush: rows that grow towards us, in each row strokes that end softly; each stroke changes in its own time, by a cut */
float dab(vec2 q,float d,float rows,float len,float seed,float rate){
  float v=pow(d+.6,.62)*rows+(vn(vec2(q.x*.021,d*.03)+seed)-.5)*1.5,j=floor(v);
  float L=len*(.34+d/165.),x=q.x/L+h11(j*7.13+seed)*97.+uT*.016*(h11(j*3.1+seed)-.35),i=floor(x),f=x-i;
  vec2 a=vec2(i,j)+seed,b=vec2(i-1.,j)+seed;
  float A=h21(a+floor(uT*rate+h21(a*1.7)*9.)*.37),B=h21(b+floor(uT*rate+h21(b*1.7)*9.)*.37);
  return mix(B,A,ss(0.,.24,f))-.5;
}
vec2 stroke;                    // how the water is moved here, across and up
vec3 lake(vec2 p,out float gl){
  vec2 q=des(p);float d=max(q.y-612.,0.);
  float a=dab(q,d,2.2,64.,1.,.5),b=dab(q,d,3.6,34.,31.,.7),c=dab(q,d,1.35,120.,63.,.3);float n=a*.62+b*.42;
  float amp=(3.+d*.20),sx=(b*.8+c)*(2.+d*.07);stroke=vec2(b*.8+c,n);
  vec2 r=vec2(p.x+sx*uU,uHz-(d*.94+n*amp)*uU),q2;r.y=min(r.y,uHz-.5);
  vec3 C=sky(r,q2);
  // what stands on the shore, turned over at its own water line
  float yl=uHz+50.*uNl,yr=uHz+128.*uNl;vec2 rn=vec2(p.x+sx*uU,0.);
  rn.y=2.*(p.x<uC.x?yl:yr)-p.y-n*amp*uU;vec4 N=near(rn);N.a*=ss(-2.,10.,p.y-(p.x<uC.x?yl-22.*uNl:yr-54.*uNl));
  C=mix(C,N.rgb,N.a);ashore=N.a;
  float by=uBt.y+18.*uBt.z*1.;vec2 bq=vec2(q.x+sx*.9,2.*by-q.y-n*amp*.8);vec4 B=boat(bq);C=mix(C,B.rgb*.9,B.a*.9*step(by-6.*uBt.z,q.y));
  // deeper towards us; every stroke a little lighter or darker than its neighbour
  float dk=mix(.90,.50,ss(0.,290.,d));C*=dk*(1.+a*.16+c*.12);C=C*.90+mix(DEEP,DARK,dusk(q));
  // the last light, and the moon's road
  float day=1.-dusk(q);float w1=16.+d*.34,sun=exp(-pow((q.x-770.+c*30.)/w1,2.))*ss(.10,.34,a+b*.4)*exp(-d/170.);
  C=mix(C,SUN,sun*.62*day);
  float w2=9.+d*.20,moon=exp(-pow((q.x-des(moonAt()).x-1.+c*22.)/w2,2.))*ss(.04,.30,a+b*.5);C=mix(C,MOON,moon*(1.-day)*moonlit(d));
  gl=max(sun*day,moon*(1.-day));
  // foam where something stands in it
  return C;
}
`;
/* what is drawn on the picture in gold: the φ's nimbus, ruled and punched the way it was done on gold grounds, and the ring
   the doors turn on, with a star between every two */
const NIMBUS = `
uniform vec4 uRing;          // the ellipse: middle and radii
uniform float uRk,uNk;       // how much of the ring, of the nimbus, is there
uniform vec2 uArc[7];        // the seven stretches of it, as angles
uniform vec4 uDo[7];         // the doors: place, reached for, its number
float star(vec2 p,float r){p=abs(p);float a=max(p.x,p.y),b=min(p.x,p.y);return 1.-ss(-.5,.5,(pow(p.x/r,.55)+pow(p.y/r,.55)-1.)*r*.42);}
/* returns how much gold, and how far it stands up (it is laid on a bed of size) */
vec2 gilt(vec2 p){
  float g=0.,h=0.;vec2 v=(p-uC.xy);float u=uC.z/558.,r=length(v)/u,a=atan(v.x,-v.y);
  if(uNk>.01&&r<330.&&r>240.){
    float wob=(vn(vec2(a*9.,1.))-.5)*.9;
    g=max(g,line((r-267.+wob)*u,.75));g=max(g,line((r-261.5+wob)*u,.38)*.8);
    // punched beads between them and the rays
    float n=360.,s=a/(2.*PI)*n,i=floor(s);vec2 b=vec2((fract(s)-.5)*2.*PI*r/n,r-271.6);g=max(g,(1.-ss(.55,1.35,length(b)))*.75);
    // rays, cut by hand: every fifteenth long, every third middling
    n=240.;s=a/(2.*PI)*n+.5;i=mod(floor(s),n);float j=h11(i*3.7+2.),L=mod(i,10.)<.5?39.:mod(i,5.)<.5?25.:mod(i,5.)<1.5||mod(i,5.)>3.5?6.+3.*j:11.+6.*j;
    float off=(fract(s)-.5-(j-.5)*.16)*2.*PI*r/n,x=(r-275.)/L;
    float ray=(1.-ss(.18,1.05,abs(off)*u*(.8+x*.9)))*step(0.,x)*step(x,1.)*(.95-.35*x);g=max(g,ray);
    g*=uNk;
  }
  if(uRk>.01){
    vec2 e=(p-uRing.xy)/uRing.zw;float f=length(e),t=atan(e.y,e.x);vec2 gr=e/uRing.zw/max(f,1e-4);float di=(f-1.)/max(length(gr),1e-5);
    if(abs(di)<16.){
      for(int i=0;i<7;i++){vec2 A=uArc[i];if(A.y<=A.x)continue;float c=(A.x+A.y)*.5,w=(A.y-A.x)*.5,x=mod(t-c+PI,2.*PI)-PI,sp=length(vec2(sin(t)*uRing.z,cos(t)*uRing.w));
        if(abs(x)<w+.06){float en=(w-abs(x))*sp;   // css pixels to the end of the stretch
          float ln=line(di,.62)*step(0.,en)*step(9.,abs(x)*sp);g=max(g,ln*uRk*.92);
          g=max(g,(1.-ss(1.1,2.1,length(vec2(en,di))))*uRk);
          vec2 sq=vec2(x*sp,di);g=max(g,star(sq*rot(0.),7.5)*uRk);
        }
      }
    }
  }
  return vec2(clamp(g,0.,1.),g);
}
`;
/* what stirs in the picture when a door is reached for, and what lies under the paint */
const STIR = `
vec3 au0(vec2 q){return mix(vec3(.96,.76,.36),vec3(.80,.86,.94),dusk(q));}
/* a scroll of ivy that grows along the ring from the book */
float ivy(vec2 p,vec2 o,float k,out float berry){
  berry=0.;vec2 e0=(o-uRing.xy)/uRing.zw,e=(p-uRing.xy)/uRing.zw;float f=length(e);vec2 gr=e/uRing.zw/max(f,1e-4);float di=(f-1.)/max(length(gr),1e-5);
  float a0=atan(e0.y,e0.x),a=atan(e.y,e.x),x=mod(a-a0+PI,2.*PI)-PI;x*=length(vec2(sin(a0)*uRing.z,cos(a0)*uRing.w));
  float ax=abs(x),K=k*215.;if(ax>K+14.||abs(di)>40.||ax<34.)return 0.;
  float sd=x>0.?1.:-1.,w=9.*sin(ax*.062)*ss(30.,70.,ax);float g=line((di-w*sd)*.86,.95)*step(ax,K);
  float n=26.,j=floor(ax/n),up=mod(j,2.)<.5?1.:-1.;
  for(int i=-1;i<=1;i++){float q=j+float(i),u2=mod(q,2.)<.5?1.:-1.,X=(q+.5)*n,Y=9.*sin(X*.062)*ss(30.,70.,X),gr2=ss(X,X+34.,K);if(X<40.||gr2<=0.)continue;
    vec2 l=vec2(ax-X-5.,di*sd-Y-u2*15.);l.y*=u2;l=rot(-.5+h11(q)*.6)*l/gr2;            // a leaf with three points
    float tw=line(seg(vec2(ax,di*sd),vec2(X-6.,Y),vec2(X+4.,Y+u2*9.)),.7)*step(X-6.,K);g=max(g,tw*.9);
    float r=length(l),t=atan(l.x,l.y),lf=r-(6.4+3.1*cos(t*3.)+1.*cos(t*5.+.4));float c=1.-ss(-.6,.6,lf);g=max(g,c*gr2);
    float b=1.-ss(1.6,2.8,length(vec2(ax-X-n*.5,di*sd-Y+u2*9.)));berry=max(berry,b*gr2);}
  return g;
}
/* What the door lets out onto the water: a stair, and at its end somebody with a lamp. Every step is a few strokes of the lake's own brush, narrower than the last
   and nearer to it; it begins at the foot of the door, wherever the ring has carried that, and never above the water */
vec4 below(vec2 p,vec2 o,float k){
  float side=ss(120.,300.,abs(o.x-uC.x)/uU),y0=max(uHz+(o.x<uC.x?mix(46.,54.,side):mix(46.,128.,side))*uNl,o.y+uFt+9.*uU),H=min(172.,(uS.y-y0)/uU-6.);
  vec2 q=(p-vec2(o.x,y0))/uU,l=des(p);if(H<36.||q.y<-10.||q.y>H+26.||abs(q.x)>112.)return vec4(0);
  float d=max(l.y-612.,0.),a=dab(l,d,3.4,30.,11.,1.1),b=dab(l,d,2.1,54.,5.,.7),n=a*.62+b*.5,Q=q.y+n*4.;
  const float N=9.;float z=clamp(Q/H,0.,1.),s=pow(z,1.22)*N,i=min(floor(s),N-1.),f=s-i,e=(i+.5)/N,w=mix(43.,8.,pow(e,.82)),on=ss(e*.72,e*.72+.28,k);
  // the tread is lit, what rises to the next one is not; at its ends whole strokes stay away
  float t=ss(-.02,.10,f)*(1.-ss(.36,.66,f+a*.34)),x=abs(q.x+b*7.),m=t*(1.-ss(w*.74,w*1.06,x+(a-.12)*w*.62));
  m*=on*(.62+.38*e)*(.86+.5*n)*step(Q,H);
  float lamp=length(vec2(q.x+n*5.,(q.y-H*.985)*1.35)),g=ss(.72,1.,k)*(exp(-lamp*.085)*.62+exp(-lamp*.026)*.20),g0=on*exp(-pow(x/(w*1.25),2.))*.20*(1.-.55*z)*ss(-10.,8.,Q);
  vec3 c=mix(vec3(1.,.82,.50),vec3(.98,.58,.21),ss(0.,.85,e))*(.80+.36*n);g*=.80+.75*n;
  float A=1.-(1.-m*.88)*(1.-g)*(1.-g0);return A<.004?vec4(0):vec4((c*m*.88+vec3(1.,.80,.47)*g+vec3(.86,.46,.16)*g0)/(m*.88+g+g0),A);
}
/* glass we do not see: it turns, and its colours fall on what is painted here. c is the glass, a how much gets through */
vec3 pane(float id){float r=h11(id*7.31+3.);vec3 c=r<.46?vec3(.030,.12,.66):r<.60?vec3(.07,.34,.70):r<.74?vec3(.05,.42,.25):r<.90?vec3(.93,.60,.13):r<.96?vec3(.92,.90,.80):vec3(.62,.04,.05);return c*(.72+.5*h11(id*3.3+9.));}   // chartres: blue first, then green and amber, and hardly any ruby
vec4 thrown(vec2 p,vec2 o,float k){
  vec2 q=(p-mix(o,uC.xy,.22))/uU;q=vec2(q.x*.92+q.y*.26,q.y*1.16);float r=length(q)/238.;if(r>1.08)return vec4(0);
  q+=(nz(p*.045).rg-.5)*5.;r=length(q)/238.;float t=floor(uT*4.)*.012,a=atan(q.y,q.x)+t,n,s,i,L=.012+.012*r;vec3 c=vec3(0);float g=0.;
  #define SEC(N) n=N;s=a/(2.*PI)*n;i=floor(s);float w=(abs(fract(s)-.5));
  {SEC(12.) vec2 f=vec2((fract(s)-.5)*2.*PI*r/n,r-.63);float e=length(f*vec2(1.,.46))-.094;float in0=1.-ss(-L,L,e);float cut=min(abs(f.x+.0),min(abs(r-.55),abs(r-.72)));in0*=ss(.004,.016,cut);if(in0>g){g=in0;c=pane(i*4.+step(0.,f.x)+2.*step(.55,r)+3.*step(.72,r));}}
  {SEC(24.) vec2 f=vec2((fract(s)-.5)*2.*PI*r/n,r-.93);float e=length(f)-.056;float in0=1.-ss(-L,L,e);if(in0>g){g=in0;c=pane(i+61.);}}
  {SEC(6.) vec2 f=vec2((fract(s)-.5)*2.*PI*r/n,r-.29);float e=length(f)-.105,in0=1.-ss(-L,L,e);in0*=ss(.004,.014,min(abs(f.x-f.y),abs(f.x+f.y)));if(in0>g){g=in0;c=pane(i+91.+7.*step(f.x,f.y)+13.*step(-f.x,f.y));}}
  {float in0=1.-ss(-L,L,r-.12);in0*=ss(.004,.012,abs(r-.055));if(in0>g){g=in0;c=r<.055?vec3(.95,.92,.82):vec3(.03,.13,.70);}}
  c*=.62+.55*vn(q*.16+t*9.)+.25*vn(q*.6);return vec4(c,g*ss(k*1.35,k*1.35-.3,r)*(.62+.42*vn(p*.011+2.)));
}
/* the painting has come off here, and there is gold behind it, with something scratched in it */
float bare(vec2 p,vec2 o,float k,out float mark){
  vec2 g=ckat(p);float id=textureLod(uCq,g,0.).b,r=length((p-o)*vec2(.82,1.))/uU;float t=k*(1.25)-r/215.-id*.42;mark=0.;if(t<0.)return 0.;
  vec2 q=(p-o)/uU*rot(-.05);float j=floor(q.y/24.+.5),y=q.y-j*24.;if(abs(j)<5.){float x=q.x+4.*sin(q.x*.31+j*2.),w=(vn(vec2(x*.23,j*5.))-.5)*11.*(.35+.65*step(.45,vn(vec2(x*.09,j+4.))))+3.4*sin(x*.78+3.*vn(vec2(x*.05,j)))*(.3+.9*vn(vec2(x*.11,j*7.)));mark=line((y-w)*uU*.72,.42)*step(.33,vn(vec2(q.x*.052,j*9.+3.)))*step(abs(q.x+26.*(h11(j)-.5)),92.+44.*h11(j+3.));}
  return 1.;
}
/* lights on the lake, one after another */
float lamps(vec2 p,vec2 q,float k,out vec3 c){
  float s=0.;c=vec3(1.,.66,.27);for(int i=0;i<11;i++){float f=float(i),on=ss(f*.062,f*.062+.22,k);if(on<=0.)continue;vec2 o=vec2(292.+f*76.+30.*(h11(f*3.7)-.5),622.+74.*pow(h11(f*7.3+1.),1.7));o.x+=sin(uT*.07+f)*3.;float z=.62+(o.y-612.)/52.;
    vec2 d=(q-o)/z;float w=dab(q,q.y-612.,3.4,26.,f,.9);on*=.86+.14*sin(floor(uT*8.)*2.1+f*3.);
    s+=on*(exp(-dot(d,d)*.30)*1.5+.20*exp(-length(d)*.16));
    if(d.y>1.){d.x+=w*3.5;s+=on*exp(-d.x*d.x*.16)*exp(-d.y*.040)*ss(-.10,.20,w)*.75;}
  }return s;
}
/* strings, from the head of the picture to its foot, that somebody has just let go */
float chords(vec2 p,vec2 o,float k,out float n7){
  n7=-1.;float g=0.,x0=min(uC.x-uC.z*.86,o.x-46.*uU),L=max(uS.x-2.*x0,1.),n=13.,u=(p.x-x0)/L*(n-1.),i=floor(u+.5);if(i<0.||i>n-1.)return 0.;
  float on=ss(i*.05,i*.05+.3,k),amp=(1.-ss(.0,1.,k*.8))*0.+2.6*on*(.35+.65*abs(sin(uT*1.1+i*1.7)));
  float d=p.x-(x0+i*L/(n-1.))-amp*sin(floor(uT*12.)*2.4+i)*sin(PI*clamp(p.y/uS.y,0.,1.)*(1.+mod(i,3.)));n7=mod(i,7.);return line(d,.66+.34*step(n7,.5))*ss(on*1.1,on*1.1-.12,p.y/uS.y)*(.78+.22*step(n7,.5));
}
`;
/* the lake with nothing on it, by day or by night. In the places nothing else is kept in stands what has to be known when the two are put
   together: how the water is moved, what of the picture stands before it, and whether it shows the shore */
const SHORE = '#define BARE\n' + LAKE + `
void room(vec2 p,out vec4 c,out vec4 m){
  vec2 q=des(p),q2;float gl=0.;vec3 C;stroke=vec2(0);ashore=0.;if(p.y<uHz)C=sky(p,q2);else C=lake(p,gl);
  vec4 N=near(p),B=boat(q);C=mix(C,N.rgb,N.a);C=mix(C,B.rgb,B.a);
  c=vec4(C,uDk>.5?stroke.y/1.04+.5:stroke.x/1.8+.5);m=vec4(1.-(1.-N.a)*(1.-B.a),(.92+.35*fb(q*.0042+3.))/1.3,.5+gl*.05,ashore);
}`;
/* and what comes over it: the evening that stays round the candle, the gold, whatever stirs, and what only the lamp finds. S0 to S6 say which
   of the seven do */
const GOLD = HEAD + LAKE + NIMBUS + STIR + `
uniform sampler2D uDa,uDb,uNa,uNb;
layout(location=0) out vec4 oC;layout(location=1) out vec4 oM;
void main(){
  ivec2 at=ivec2(gl_FragCoord.xy);vec2 p=vec2(gl_FragCoord.x,uR.y-gl_FragCoord.y)*(uS.x/uR.x),q=des(p);vec4 A,B;float gl;
  if(uN<=0.){A=texelFetch(uDa,at,0);B=texelFetch(uDb,at,0);gl=(B.z-.5)*20.;}
  else{   // what the water shows is as dark as the place it comes from; its own colour, and the light that lies on it, as the water is: so that is taken off, and laid on again
    vec4 A0=texelFetch(uDa,at,0);A=texelFetch(uNa,at,0);B=texelFetch(uNb,at,0);float d=max(q.y-612.,0.),s=sks(),here=dusk(q),k,a=(texelFetch(uDb,at,0).z-.5)*20.,b=(B.z-.5)*20.,sun=a*.62*(1.-B.x),moon=b*moonlit(d)*(1.-B.x);
    vec2 r=p,o=vec2((A0.a-.5)*1.8*(2.+d*.07),(A.a-.5)*1.04*(3.+d*.20))*uU;if(d>0.)r=vec2(p.x+o.x,min(uHz-d*.94*uU-o.y,uHz-.5));
    k=dusk(vec2(720.+(r.x-uC.x)/s,612.+(r.y-uHz)/s));if(d>0.&&B.w>0.)k=mix(k,dusk(des(vec2(r.x,2.*uHz+(p.x<uC.x?100.:256.)*uNl-p.y-o.y))),B.w);k=mix(k,here,B.x);
    vec3 W=mix((A0.rgb-SUN*sun)/(1.-sun),(A.rgb-MOON*moon)/(1.-moon),k);if(d>0.)W+=(DARK-DEEP)*(here-k)*(1.-B.x);A.rgb=mix(mix(W,SUN,sun*(1.-here)),MOON,moon*here);gl=max(a*(1.-here),b*here);
  }
  vec3 C=A.rgb;float cov=B.x,em=0.,up=0.,v=B.y*1.3;
#if SHORE   // something stirs that is behind whatever stands on the shore
  if(cov<1.){
    if(S6){   // me: the sun again, at the foot of the φ
      float sun=uDo[6].z;vec2 s=q-vec2(766.,606.);float r=length(s),a=atan(s.x,-s.y);float ray=pow(max(0.,vn(vec2(a*7.+3.,floor(uT*4.)*.13))),2.)*exp(-r*.0042);
      if(p.y<uHz){float d=1.-ss(24.,26.,r+(vn(p*.2)-.5)*2.);C=mix(C,vec3(1.,.80,.44),d*sun);float w=sun*(exp(-r*.012)*.55+ray*.5);C+=C*w*1.3+vec3(.62,.34,.12)*w*.42;em+=d*sun*.42+w*.10;}
      else{float w=dab(q,q.y-612.,3.2,44.,3.,.8),wd=18.+(q.y-612.)*.36;float road=exp(-pow((s.x+w*26.)/wd,2.))*ss(-.18,.16,w)*sun;C=mix(C,vec3(1.,.74,.40),road*.86);em+=road*.35;}
    }
    if(S4){vec3 lc;float l=lamps(p,q,uDo[4].z,lc);C+=lc*min(l,1.4);em+=min(l,1.)*.42;}
    if(S1&&p.y>uHz){vec4 b=below(p,uDo[1].xy,uDo[1].z);C=mix(C,b.rgb,b.a);em+=b.a*b.r*.34;}
    C=mix(C,A.rgb,cov);em*=1.-cov;
  }
#endif
  if(S2){vec4 b=thrown(p,uDo[2].xy,uDo[2].z);float l=lum(C);vec3 lit=(C*.8+l*.75+.03)*(mix(b.rgb,vec3(lum(b.rgb)),.10)*1.75+.07);C=mix(C*(1.-.22*uDo[2].z*(1.-b.a)*ss(1.1,.7,length((p-uDo[2].xy)/uU)/238.)),lit,b.a);em+=b.a*.085*ss(.05,.5,l);}
  vec2 g=gilt(p);vec3 au=au0(q);
  if(S0){float b;float i=ivy(p,uDo[0].xy,uDo[0].z,b);g=max(g,vec2(i));if(b>.01){C=mix(C,vec3(.05,.16,.62),b*(1.-g.x));up+=b*.10;}}
  if(S5){float n7,s=chords(p,uDo[5].xy,uDo[5].z,n7);if(n7==3.){C=mix(C,vec3(.06,.18,.62),s);up+=s*.06;}else{g=max(g,vec2(s));em+=s*.12;}}   // the f strings of a harp are blue
  if(S3){float k,b=bare(p,uDo[3].xy,uDo[3].z,k);if(b>.5){float red=ss(.665,.72,fb(p*.028)*.80+vn(p*.3)*.24);C=mix(au*vec3(1.,.92,.80),vec3(.30,.135,.065),max(red,k*.9));g=max(g*.0,vec2(1.-max(red,k*.9)));up-=.075+k*.05;v*=.3;}}
  // under the paint: the squares it was drawn up with. Where light lies on the water they would take some of that away, and may do so only where the lamp finds them
  vec2 r=(p-vec2(uC.x,uHz))/uU,sq=abs(fract((r+vec2(vn(r.yy*.02+12.24),vn(r.xx*.02+14.4))*1.6)/54.+.5)-.5)*54.*uU;float hg=max(line(sq.x,.5),line(sq.y,.5))*.17*(.4+.9*vn(p*.21));if(gl>.03&&length(p-uL.xy)>330.*uU)hg=0.;
  oC=clamp(vec4(mix(C,au,g.x*step(0.,up+.07)),g.x),0.,1.);
  oM=clamp(vec4(.5+g.x*.05*step(0.,up+.07)+up,v*(1.-g.x*.7),.5+(em+gl*.10*(1.-g.x)-hg*(1.-g.x)*(1.-clamp(em*4.,0.,1.)))*.5,1.),0.,1.);
}`;
ROOMS.home = {
  frag: SCENE + SHORE,
  assets: { uSky: [asset('dusk.webp')], uMoon: [asset('moon.webp')], uNear: [asset('near.webp'), { empty: [0, 0, 0, 0], mip: true }], uBoat: [asset('boat.webp'), { empty: [0, 0, 0, 0], mip: true }], uBird: [asset('bird.webp'), { empty: [0, 0, 0, 255], mono: true }] },
  layers: Lake, fps: 8, said: false,
  light: { ab: [0.50, 0.90, 1.80], abN: [0.30, 0.42, 0.66], hz: [0.0075, 0.0058, 0.0024], hzN: [0.0030, 0.0040, 0.0052], am: [0.98, 0.94, 0.86], amN: [0.92, 0.98, 1.08], lamp: [1.0, 0.80, 0.52], lampN: [1.0, 0.66, 0.33], vg: 0.62, rl: 3.2, ck: 1, cs: 0.36, gn: 1.0, gnN: 1.15 },
};
/* The lake is painted whole, by day and by night, and stays; of the water a stroke here and there is laid anew eight times a second. Over it
   comes the gold. That is only done where something of it has changed: at the ends of the ring's seven stretches and at their stars, which
   go round with the doors; round the candle, by night; where something stirs because a door is reached for */
function Lake(R, st, r) {
  const S = V.S, P = {}, ends = [0, 1, 2, 3, 4, 5, 6], stirs = () => ends.filter((i) => st.focus[i] > 0.004), key = (l) => (l.length > 1 ? 'all' : l.length ? 's' + l[0] : 'none');
  /* one for the gold alone, one for each thing that stirs, and one for whenever one of them goes as another one comes */
  const gold = (k) => P[k] || (P[k] = R.prog('gold ' + k, GOLD.replace('#define ss', ends.map((i) => '#define S' + i + ' ' + (k === 'all' ? '(uDo[' + i + '].z>.004)' : k === 's' + i ? 'true' : 'false')).join('\n') + '\n#define SHORE ' + (k === 'all' || k === 's1' || k === 's4' || k === 's6' ? 1 : 0) + '\n#define ss')));
  let day = null, night = null, dark = null, vals = null, valsAt = -1; const was = { rk: -1, nk: -1, n: -1, a: new Float32Array(14).fill(9), f: new Float32Array(7), lamp: null, T: -1 };
  const values = () => { if (!vals || valsAt !== st.now) { valsAt = st.now; vals = lakeValues(st, S); } return vals; }, u = (x) => x * st.u, dx = (x) => st.c.x + (x - 720) * st.u, dy = (y) => values().uHz + (y - 612) * st.u;
  gold('none');
  function shore(t, n, T, l) { if (!l.length) return; const p = R.on(r.p, t.f, T, n); R.set(p, values()); R.set(p, { uDk: n }); R.pics(p, r.tex); R.patches(p, l); }
  /* the ends of the ring's stretches and their stars, as they were and as they are, whenever they have gone a quarter of a pixel */
  function ring(add, all) {
    const e = V.ellipse(), cy = e.cy + S.oy, at = (a) => [e.cx + e.Rx * Math.cos(a), cy + e.Ry * Math.sin(a)], spot = (a, b, r) => { const [x, y] = at(a), [X, Y] = at(b); add(Math.min(x, X) - r, Math.min(y, Y) - r, Math.max(x, X) + r, Math.max(y, Y) + r); };
    let far = 0; for (let i = 0; i < 14; i++) far = Math.max(far, Math.abs(st.arcs[i] - was.a[i])); all = all || far * e.Rx > 20; if (!all && (was.rk <= 0.01 || far * e.Rx < 0.25)) return;
    if (all) for (let i = 0; i < 16; i++) spot(i / 8 * Math.PI, (i + 1) / 8 * Math.PI, 13);
    else for (let i = 0; i < 14; i += 2) { const a = was.a[i], b = was.a[i + 1], c = st.arcs[i], d = st.arcs[i + 1]; spot((a + b) / 2, (c + d) / 2, 11); spot(a, c, 4); spot(b, d, 4); } was.a.set(st.arcs);
  }
  /* what each of the seven touches */
  const STIRRED = [
    (o, e, add) => { const a = Math.atan2((o.y - e.cy - S.oy) / e.Ry, (o.x - e.cx) / e.Rx), w = 232 / Math.hypot(Math.sin(a) * e.Rx, Math.cos(a) * e.Ry); let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (let i = -6; i <= 6; i++) { const x = e.cx + e.Rx * Math.cos(a + w * i / 6), y = e.cy + S.oy + e.Ry * Math.sin(a + w * i / 6); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } add(x0 - 46, y0 - 46, x1 + 46, y1 + 46); },
    (o, e, add) => { const v = values(), y = Math.max(v.uHz + 46 * v.uNl, o.y + v.uFt + u(9)); add(o.x - u(113), y - u(12), o.x + u(113), Math.max(v.uHz + 128 * v.uNl, y) + u(200)); },
    (o, e, add) => { const x = o.x + (st.c.x - o.x) * 0.22, y = o.y + (st.c.y - o.y) * 0.22; add(Math.min(x - u(350), o.x - u(264)), Math.min(y - u(230), o.y - u(264)), Math.max(x + u(350), o.x + u(264)), Math.max(y + u(230), o.y + u(264))); },
    (o, e, add) => { add(o.x - u(332), o.y - u(273), o.x + u(332), o.y + u(273)); },
    (o, e, add) => { add(dx(215), dy(560), dx(1150), S.h); },
    (o, e, add) => { const x0 = Math.min(st.c.x - st.c.s * 0.86, o.x - u(46)), w = Math.max(S.w - 2 * x0, 1) / 12; for (let i = 0; i < 13; i++) add(x0 + i * w - 6, 0, x0 + i * w + 6, S.h); },
    (o, e, add) => { add(0, 0, S.w, S.h); },
  ];
  /* the candle's evening: where the sky has it, where the water shows it, and where it falls on what stands there */
  const spot = () => { const v = values(), l = st.lamp, s = Math.max(st.u, S.w / 1440, v.uHz / 606), r = v.uFind * 1.37, ly = (l.y - v.uHz) / st.u; return { x: l.x, y: l.y, sx: st.c.x + (l.x - st.c.x) / st.u * s, sy: v.uHz + ly * s, my: v.uHz - ly * s / 0.94, r: r * s, q: u(r) }; };
  const evening = (l, add) => { const h = values().uHz; add(l.sx - l.r, l.sy - l.r, l.sx + l.r, Math.min(h, l.sy + l.r)); add(l.sx - l.r - 60, Math.max(h - 1, l.my - l.r * 1.1 - 40), l.sx + l.r + 60, l.my + l.r * 1.1 + 40); add(l.x - l.q, l.y - l.q, l.x + l.q, l.y + l.q); };
  return {
    drifts: true, ready: () => gold('none').there, warm: () => ends.map((i) => gold('s' + i)).concat(gold('all')),
    leave(all) { if (all) day = night = null; day = R.give(day); night = R.give(night); dark = null; was.lamp = null; was.n = -1; vals = null; },
    /* the bird under the paint that is nearest to the lamp */
    under() {
      const v = values(), l = [720 + (st.lamp.x - st.c.x) / st.u, 612 + (st.lamp.y - v.uHz) / st.u], Q = [[262, 404], [352, 150], [640, 84], [1010, 232]]; let best = 1e9, b = null;
      for (let i = 0; i < 12; i++) { const t = (i + 0.4) / 12, c = 1 - t, w = [c * c * c, 3 * c * c * t, 3 * c * t * t, t * t * t], x = w[0] * Q[0][0] + w[1] * Q[1][0] + w[2] * Q[2][0] + w[3] * Q[3][0], y = w[0] * Q[0][1] + w[1] * Q[1][1] + w[2] * Q[2][1] + w[3] * Q[3][1], d = Math.hypot(l[0] - x, l[1] - y); if (d < best) { best = d; b = [x, y, i]; } }
      return [dx(b[0]), dy(b[1]), b[2], U.smooth(150, 60, best)];
    },
    bird: () => r.tex.uBird.tex,
    /* the water, and the boat that rides on it */
    strips(add) { const v = values(), b = v.uBt; add(0, v.uHz - 1, S.w, S.h); add(dx(b[0] - 170 * b[2]), dy(b[1] - 152 * b[2]), dx(b[0] + 170 * b[2]), v.uHz); },
    moved(add) {
      const n = S.night, e = V.ellipse(), T = st.T;
      /* the night is painted when the eye begins to close, and comes when all of it is there */
      if (n > 0 && !night) { night = R.take('pair'); dark = R.task([[0, 0, R.w, R.h]], 110); } if (dark) { shore(night, 1, T, R.share(dark)); if (!dark.over) return false; dark = null; }
      if (n !== was.n) { was.n = n; was.lamp = n > 0 ? spot() : null; return true; }
      if (st.nimK !== was.nk) { was.nk = st.nimK; add(st.c.x - u(332), st.c.y - u(332), st.c.x + u(332), st.c.y + u(332)); } const rk = st.ringK !== was.rk; was.rk = st.ringK; ring(add, rk);
      if (n > 0) { const l = spot(), o = was.lamp, d = Math.abs(o.x - l.x) + Math.abs(o.y - l.y); if (d > 0.4) { const a = [], b = []; evening(l, (...q) => a.push(q)); evening(o, (...q) => b.push(q)); was.lamp = l; a.forEach((q, i) => { const w = b[i]; if (d < l.q / 2) add(Math.min(q[0], w[0]), Math.min(q[1], w[1]), Math.max(q[2], w[2]), Math.max(q[3], w[3])); else { add(...q); add(...w); } }); } }
      for (const i of ends) { const f = st.focus[i], o = S.doors[i], live = f > 0.004; if ((live || was.f[i] > 0.004) && o && (Math.abs(f - was.f[i]) > 1e-3 || T !== was.T || !live)) { STIRRED[i](o, e, add); was.f[i] = live ? f : 0; } } was.T = T; return false;
    },
    lay(t, l, T, anew, n, as) {
      /* by night the day goes on only where it is seen, round the candle */
      if (!day) day = R.take('pair'); if (anew && (n < 1 || anew > 2)) shore(day, 0, T, l); else if (anew) { const e = []; evening(spot(), (...q) => R.rect(e, ...q)); shore(day, 0, T, R.both(l, e)); }
      if (dark) n = 0; else if (n > 0) { if (!night) night = R.take('pair'); if (anew) shore(night, 1, T, l); } else night = R.give(night);
      const g = as || gold(key(stirs())), p = R.on(g.there ? g : gold('none'), t.f, T, n); R.set(p, values()); st.shared(p); R.bind(p, 'uDa', 0, day.a); R.bind(p, 'uDb', 1, day.b); R.bind(p, 'uNa', 2, (night || day).a); R.bind(p, 'uNb', 3, (night || day).b); R.patches(p, l);
    },
  };
}
/* where everything is on this stage */
function lakeValues(st, S) {
  const u = st.u, tall = S.h > S.w * 1.15, cx = st.c.x, hz = tall ? st.c.y + st.c.s * 0.62 : st.c.y + 162 * u;
  const nl = u * (tall ? 1.5 : U.clamp((S.w / 2) / (720 * u), 1, 1.28)), inner = (tall ? 178 : 196) * u;   /* the φ's own room */
  const L = Math.min(0, cx - inner - 332 * nl), W = Math.max(S.w, cx + inner + 372 * nl);
  /* the boat takes thirty minutes from the landing to the isle, and as long to come back for the next */
  const t = (Date.now() / 1800000) % 2, back = t > 1, k = back ? 2 - t : t, e = k;
  const x = U.lerp(1035, 372, e), y = 668 + 70 * Math.sin(Math.PI * Math.min(1, e * 1.02)) ** 0.9 * (0.82 + 0.18 * e) + 6 * e, sc = (y - 612) / 168 * 0.72;
  const f = [[0.05, 0.05, 0.07], [0.95, 0.92, 0.84], [0.97, 0.74, 0.22], [0.10, 0.24, 0.78]], at = k < 0.08 ? 0 : k < 0.22 ? 1 : k < 0.36 ? 2 : 3;
  const ms = Math.max(u, S.w / 1440, hz / 606), mp = tall ? [720 - 283 * u / ms, 612 + (S.h * 0.152 + S.oy - hz) / ms] : [437, 486];
  const foot = S.doors[1] && S.doors[1].box ? S.doors[1].box[1] / 2 : 35;
  return { uMp: mp, uHz: hz, uNl: nl, uFt: foot, uNx: [L, W], uBt: [x, y, sc, back ? -1 : 1], uBc: [...f[at], back ? 0 : 0.92], uFind: 215 * (tall ? 0.9 : 1) };
}
