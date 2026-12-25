/* ---------- the forum: a harbour after sunset ---------- */
/* People have come out in boats to talk. Every thread is a boat, with a light on it for every answer; the lights lie broken on the
   water under it. Big boats are moored at the sides, and it goes on down for as long as there are threads. Whoever opens one steps
   aboard: the boat is seen from above, its boards run down the page, along its rail hangs a lantern for every letter, and the
   letters lie on the boards. Each is closed with wax, with the sign of who wrote it pressed into it. A picture in a letter is
   shown the way it can be on a boat at night: on a sail, with a lantern behind it. */
const STRO = LAKE.slice(LAKE.indexOf('float dab('), LAKE.indexOf('vec3 lake(')).replace('float dab(', 'float stro(').replace('d/165.', 'min(d,330.)/165.');
const WOOD = `vec3 wood(vec2 v,float k,out float hh){
  float s=h11(k*7.3+1.7);vec2 g=vec2(v.x*.085+vn(vec2(v.x*.03,v.y*.004)+k*5.)*2.2,v.y*.0052+s*40.);float a=vn(g*vec2(3.1,1.)),b=vn(g*vec2(9.,2.1)+7.),c=vn(vec2(v.x*1.1,v.y*.028)+k*3.);
  vec2 kn=vec2(v.x-(h11(k+4.)-.5)*50.,mod(v.y+s*700.,640.)-320.);float r=length(kn*vec2(1.,.34));a=mix(a,.5+.5*sin(r*1.5+vn(kn*.1)*3.),ss(22.,5.,r)*.7);float t=a*.46+b*.32+c*.22;t-=.3*ss(6.,2.,r);hh=t;
  return mix(vec3(.020,.0118,.0062),vec3(.118,.068,.033),clamp(t,0.,1.))*(.70+.62*s);
}
`;   // oak, v across and along the board in css pixels, k which board; hh how high
const SKIFFS = [[41, 359], [5, 395], [55, 345], [47, 353], [2, 398]];   // where each boat begins and ends in its cell of 400 x 136; its water line is at 110
/* the harbour itself. Its horizon stands wherever the words have carried it, and it is painted from there, down and up */
const HARBOUR = STRO + `
uniform sampler2D uVe,uMo,uSk;
uniform vec4 uHb,uMs;                   // the picture's scale, its horizon, how far below its place in the design it is looked at, how far one has stepped aboard; the moored boats: their two places and scales
uniform vec4 uRo[12],uRl[12];           // the boats: middle, water line, scale (below 0: turned round), which; lights, reached for, seed, sail
const vec3 LI=vec3(1.,.56,.19);
vec3 air(vec2 g){
  vec3 s=pow(textureLod(uVe,vec2(clamp(.02+g.x/1440.*.655,.003,.997),clamp(.985-(330.-g.y)/430.*.80,.003,.997)),0.).rgb,vec3(2.2));float y=clamp((330.-g.y)/330.,0.,1.4),L=lum(s);
  vec3 e=s*mix(vec3(.46,.44,.46),vec3(.27,.30,.40),min(y,1.))*1.15;
  float r=exp(-pow((g.x-1190.)/310.,2.)),l=exp(-pow((g.x-130.)/240.,2.));
  e+=(vec3(1.,.43,.105)*(exp(-y*5.)*r*.60+exp(-y*17.)*(.10+.20*l))+vec3(.52,.15,.075)*exp(-y*2.4)*r*.17)*(.70+L*2.4);
  vec3 n=vec3(L)*vec3(.24,.31,.44)+vec3(.0035,.0055,.0105);vec2 m=g-vec2(214.,136.);float md=length(m);
  n+=vec3(.30,.34,.41)*(exp(-md*.032)*.50+exp(-md*.008)*.10)*(.55+L*3.);
  // the moon: round, its rim a little worn, its seas faintly on it
  if(md<24.){float sea=ss(.44,.66,fb(m*.075+vec2(4.3,1.2)))*.30+ss(.5,.75,fb(m*.16+9.))*.12,lb=sqrt(max(1.-md*md/330.,0.));n=mix(n,vec3(.86,.865,.80)*(1.-sea)*(.80+.24*lb),ss(18.3,16.9,md+(fb(m*.9)-.5)*1.1));}
  return mix(e,n,uN);
}
/* the other shore, low, with its windows */
vec4 shore(vec2 g,out float w){
  float i=floor(g.x/11.),h=5.+8.*fb(vec2(g.x*.017,3.))+5.*step(.58,h11(i*3.7))*h11(i+2.)+9.*ss(560.,250.,g.x)+7.*ss(900.,1100.,g.x);float k=floor(g.x/17.),q=h21(vec2(k,4.));
  vec2 o=vec2((k+.2+.6*h11(k))*17.,327.-h11(k+9.)*h*.45);w=step(.60,q)*exp(-dot(g-o,g-o)/1.5);
  return vec4(mix(vec3(.030,.030,.030),vec3(.0075,.010,.016),uN),ss(h+1.2,h-1.2,330.-g.y)*step(g.y,331.));
}
/* the boats at the sides: painted by day; what is left of the day falls on them, and their own lanterns */
vec4 moored(vec2 p,out float w){
  w=0.;bool lf=p.x<uS.x*.5;float s=lf?uMs.y:uMs.w;if(s<=0.)return vec4(0);
  vec2 a=vec2(lf?27.+(p.x-uMs.x)/s:1470.-(uMs.z-p.x)/s,750.+(p.y-uHb.y)/s);if(a.y>1098.||(lf?a.x<27.||a.x>426.:a.x<1001.||a.x>1475.))return vec4(0);
  a.y=max(a.y,402.);a.x=min(a.x,1474.);vec4 c=textureLod(uMo,vec2(((lf?a.x-27.:a.x-600.)*1.2)/1051.,(a.y-400.)/700.),max(0.,log2(1.2/s*uS.x/uR.x)));c.rgb=pow(c.rgb,vec3(2.2));
  float ga=0.;vec2 q[8]=vec2[8](vec2(122.,806.),vec2(243.,826.),vec2(332.,861.),vec2(357.,922.),vec2(1129.,896.),vec2(1233.,906.),vec2(1303.,846.),vec2(1406.,842.));
  for(int i=0;i<8;i++){vec2 d=a-q[i];float r=dot(d,d),f=.92+.10*sin(uT*4.3+float(i)*2.3);ga+=f*(exp(-r/700.)*.9+exp(-r/5200.)*.42);w=max(w,ss(5.2,3.2,length(d*vec2(1.,.72)))*f);}
  float hi=ss(1010.,740.,a.y);vec3 am=mix(mix(vec3(.17,.20,.25),vec3(.30,.27,.26),hi),mix(vec3(.045,.062,.10),vec3(.075,.10,.16),hi),uN);
  c.rgb=c.rgb*(am+LI*ga*2.5)+vec3(.0025,.003,.004)+LI*ga*.010;return c;
}
vec4 skiff(vec2 z,float k,float l){vec2 t=z+vec2(200.,110.);if(t.x<1.||t.x>399.||t.y<1.||t.y>134.)return vec4(0);vec4 c=textureLod(uSk,vec2(t.x/400.,(t.y+k*136.)/680.),l);c.rgb=pow(c.rgb,vec3(2.2));return c;}
/* the water: strokes that hold what stands above them, upside down, and lose it */
vec3 water(vec2 p,vec2 g,float cm,out float st){
  float d=max(g.y-330.,0.),a=stro(g,d,2.2,60.,1.,.5),b=stro(g,d,3.5,33.,31.,.7),c=stro(g,d,1.3,118.,63.,.3);
  float n=(a*.62+b*.42)*(1.-cm*.7),dd=min(d,420.),sx=(b*.8+c)*(2.+dd*.06);st=n;
  vec2 r=vec2(g.x+sx,min(330.-(min(d,560.)*.55+n*(3.+dd*.16)),329.5));vec3 C=air(r);
  if(d*1.3+n*4.<38.){float w;vec4 S=shore(vec2(g.x+sx*.4,330.-d*1.3-n*4.),w);C=mix(C,S.rgb,S.a*.85);}
  if(d<120.){float k=floor(g.x/17.);for(int j=-1;j<=1;j++){float i=k+float(j),h=h21(vec2(i,4.));if(h<.60)continue;float x=(i+.2+.6*h11(i))*17.;C+=LI*.55*ss(2.6,0.,abs(g.x-x+c*7.+b*3.))*exp(-d/(13.+18.*h11(i+3.)))*ss(-.12,.16,b+a*.5);}}
  // the moored boats, turned over at their own water line
  {bool lf=p.x<uS.x*.5;float s=lf?uMs.y:uMs.w,yl=uHb.y+(lf?256.:296.)*s;vec2 m=vec2(p.x+sx*uHb.x*.8,2.*yl-p.y-n*9.*uHb.x);if(m.y<yl+10.*s&&p.y<yl+760.*s){float w2;vec4 M=moored(m,w2);C=mix(C,M.rgb*.75,M.a*.88*ss(-44.*s,-22.*s,p.y-yl)*(1.-ss(150.*s,620.*s,p.y-yl+b*40.*s)));C+=LI*w2*.5;}}
  // deeper towards us
  C*=mix(.82,.42,ss(0.,460.,d))*(1.+(a*.20+c*.16)*(1.-cm*.6));C=C*.94+mix(vec3(.0075,.0140,.0150),vec3(.0022,.0042,.0082),uN)*(.8+.6*n);
  // what is left of the sun, or the moon, runs down it
  float gx=mix(1190.,214.,uN),ro=exp(-pow((g.x-gx+c*26.)/(20.+dd*.20),2.))*ss(.06,.32,a+b*.5);C+=mix(vec3(1.,.42,.12)*.30*exp(-d/210.),vec3(.52,.58,.64)*.34*exp(-d/520.),uN)*ro*(1.-cm*.8);
  return max(C,0.);
}
/* lights along a boat: how bright it is here, and the lights themselves */
float lights(vec2 z,float L,float n,float se,float s0,out float body){
  float m=min(n,11.),g=0.,dx=m>1.5?1.56*L/(m-1.):1e4,k0=m>1.5?floor((z.x+.78*L)/dx+.5):0.;body=0.;
  for(int j=-1;j<=1;j++){float k=k0+float(j);if(k<0.||k>m-.5)continue;float x=(m>1.5?-.78*L+k*dx:-.70*L),y=-(15.+15.*x*x/(L*L)+7.*h11(k*3.1+se*50.))*s0;vec2 d=z-vec2(x,y);float f=.94+.07*sin(uT*4.+k*2.1+se*40.),r=dot(d,d);g+=f*(exp(-r/(60.*s0))*.85+exp(-r/(620.*s0*s0))*.34);body=max(body,ss(3.1,1.7,length(d*vec2(1.,.80))/s0)*f);}
  if(n>11.5){float m2=min(n-11.,12.);dx=1.36*L/max(m2-1.,1.);k0=floor((z.x+.68*L)/dx+.5);for(int j=-1;j<=1;j++){float k=k0+float(j);if(k<0.||k>m2-.5)continue;float x=m2>1.5?-.68*L+k*dx:0.,y=-(66.-25.*x*x/(L*L*.46))*s0;vec2 d=z-vec2(x,y);float r=dot(d,d),f=.94+.07*sin(uT*3.6+k*1.7+se*31.);g+=f*(exp(-r/(48.*s0))*.75+exp(-r/(560.*s0*s0))*.26);body=max(body,ss(2.8,1.5,length(d*vec2(1.,.80))/s0)*f);}}
  return g;
}
/* the same lights on the water under it */
float glints(vec2 z,float L,float n,float s0,float a,float b,float c){
  float m=min(n,11.),dx=m>1.5?1.56*L/(m-1.):1e4,x0=z.x+(c*9.+b*5.)*(.4+z.y*.03),k0=m>1.5?floor((x0+.78*L)/dx+.5):0.,g=0.;
  for(int j=-1;j<=1;j++){float k=k0+float(j);if(k<0.||k>m-.5)continue;float x=m>1.5?-.78*L+k*dx:-.70*L;g+=ss(3.4+z.y*.05,.4,abs(x0-x));}
  return min(g,1.4)*exp(-z.y/(26.*s0))*ss(-.16,.20,b+a*.6)*ss(0.,5.,z.y);
}
/* the strokes that what floats on them breaks up in: worked out where there is something */
vec3 su=vec3(9.);
void strokes(vec2 g){if(su.x<8.)return;float dg=max(g.y-330.,0.);su=vec3(stro(g,dg,3.0,46.,5.,.9),stro(g,dg,5.2,24.,35.,1.1),stro(g,dg,2.,90.,67.,.5));}
void room(vec2 p,out vec4 c,out vec4 m){
  float w0=textureLod(uWd,p/uS,0.).r,wd=w0;if(w0>0.&&w0<1.)wd=clamp(w0+(fb((p+vec2(0.,uHb.z))*vec2(.0052,.0105)+3.)-.5)*3.2*w0*(1.-w0),0.,1.);wd*=1.-uHb.w*.6;   // it is darker behind the words, the way a cloud or a shadow on the water is
  vec2 g=vec2(720.+(p.x-uS.x*.5)/uHb.x,330.+(p.y-uHb.y)/uHb.x);vec3 C;float h=.5,va=.50,em=0.,ck=.45,st=0.,cv=uHb.x;
  if(p.y<uHb.y){C=air(g);float w;vec4 S=shore(g,w);C=mix(C,S.rgb,S.a);C+=LI*w*.95;em+=w*.3;va=.62;C*=1.-.22*wd;}
  else{C=water(p,g,wd,st);h+=st*.10;va=.34;ck=.18;C*=1.-.40*wd;}
  {float w;vec4 M=moored(p,w);w*=1.-.94*w0;M.rgb*=1.-.62*w0;C=mix(C,M.rgb,M.a);h=mix(h,.5+(lum(M.rgb)-.02)*.2,M.a);ck=mix(ck,.5,M.a);C=mix(C,vec3(1.,.80,.44),w);em=max(em,w*.8);}
  // others, further down, who are only passing
  if(uHb.w<.98&&uS.x*.5-360.>=150.&&p.y>uHb.y+290.*cv){float ro=235.*cv,j0=floor((p.y-uHb.y-290.*cv)/ro),fr=uS.x*.5-360.;for(int s=0;s<2;s++){float j=j0+float(s);bool lf=p.x<uS.x*.5;float sd=j*2.+(lf?0.:1.),o1=h11(sd*3.1+2.),o2=h11(sd*5.3+7.);if(o2<.22)continue;float x=lf?mix(70.,fr-40.,o1):uS.x-mix(70.,fr-40.,o1);x+=sin(uT*.021+sd)*26.;
      vec2 z=p-vec2(x,uHb.y+290.*cv+(j+.05+.6*o2)*ro);float sc=.40+.12*o1,k=floor(o2*4.99),fl=o1>.5?1.:-1.;z.y-=sin(uT*.6+sd);float L=150.*sc;if(abs(z.x)>L+70.||z.y<-90.||z.y>220.)continue;strokes(g);vec4 B=skiff(vec2(z.x*fl,z.y)/sc,k,max(0.,log2(1./sc*uS.x/uR.x))),B2=skiff(vec2((z.x+su.y*6.)*fl,-z.y*1.15-su.x*5.)/sc,k,1.);float n=1.+floor(h11(sd+9.)*2.6),bd,s0=sc/.6,gg=lights(z,L,n,o1,s0,bd);
      if(z.y>-2.)C=mix(C,B2.rgb*vec3(.10,.12,.15),B2.a*.7*exp(-max(z.y,0.)/26.));C+=LI*glints(z,L,n,s0,su.x,su.y,su.z)*.42*step(0.,z.y);C=mix(C,B.rgb*(mix(vec3(.14,.17,.22),vec3(.05,.07,.12),uN)+LI*gg*1.7),B.a);C+=LI*gg*.05;C=mix(C,vec3(1.,.82,.48),bd);em=max(em,bd*.7);}}
  // the threads
  if(uHb.w<.98)for(int i=0;i<12;i++){vec4 R=uRo[i],Q=uRl[i];if(R.z==0.)break;vec2 z=p-R.xy;float sc=abs(R.z),L=(R.w<.5?159.:R.w<1.5?195.:R.w<2.5?145.:R.w<3.5?153.:198.)*sc,s0=sc/.6;if(abs(z.x)>L+46.||z.y<-118.||z.y>66.)continue;strokes(g);
    z.x-=5.*Q.y;z.y-=sin(uT*.7+Q.z*6.3)*1.2;float tl=sin(uT*.5+Q.z*17.)*.010,bd=0.,n=Q.x;z=vec2(z.x-z.y*tl,z.y+z.x*tl);vec2 zb=vec2(z.x*sign(R.z),z.y)/sc;float ll=max(0.,log2(1./sc*uS.x/uR.x));
    vec4 B2=skiff(vec2((z.x+su.y*7.)*sign(R.z),-z.y*1.12-su.x*6.)/sc,R.w,ll+1.);if(z.y>-3.)C=mix(C,B2.rgb*vec3(.13,.15,.18),B2.a*.75*exp(-max(z.y,0.)/30.));
    float on=1.+.9*Q.y,gg=n>.5?lights(z,L,n,Q.z,s0,bd)*on:0.;if(z.y>0.&&n>.5)C+=C*LI*gg*1.2+LI*glints(z,L,n,s0,su.x,su.y,su.z)*.62*on;
    if(Q.w>1.){ // a picture came with it: it carries a sail
      float yy=(-z.y-20.*s0)/Q.w,hw=mix(.56,.44,yy)*Q.w+7.*sin(clamp(yy,0.,1.)*PI),x=z.x-6.-yy*5.,bi=min(min(yy,1.-yy)*Q.w,hw-abs(x))+(vn(z*.2+Q.z*9.)-.5)*1.6,sa=ss(-.8,.8,bi),we=vn(z*vec2(.12,1.5))*.5+vn(z*vec2(1.5,.12))*.5,pa=ss(1.2,.3,abs(mod(x+200.,15.)-7.5));
      float my=step(-Q.w-32.*s0,z.y)*step(z.y,-6.);C=mix(C,vec3(.020,.013,.008)+LI*gg*.03,ss(1.8,1.,abs(z.x-4.+z.y*.03))*my);
      vec3 cl=mix(vec3(.060,.036,.018),vec3(.020,.022,.028),uN)*(.75+.5*we)*(1.-.35*pa)*(.8+.35*sin(x*.11+yy*2.));cl+=LI*vec3(1.,.9,.8)*.060*exp(-max(yy,0.)*2.6)*on*(n>.5?1.:.35);C=mix(C,cl,sa);h=mix(h,.52,sa);ck*=1.-sa;va=mix(va,.4,sa);C=mix(C,vec3(.05,.03,.014),ss(1.8,.9,abs(z.y+20.*s0+Q.w))*step(abs(x),hw+7.));}
    vec4 B=skiff(zb,R.w,ll);C=mix(C,B.rgb*(mix(vec3(.24,.26,.30),vec3(.08,.105,.16),uN)+LI*vec3(1.,1.05,1.1)*gg*1.9),B.a);h=mix(h,.52+lum(B.rgb)*.05,B.a);C+=LI*gg*.035;C=mix(C,vec3(1.,.83,.50),bd);em=max(em,bd*.8);}
  c=vec4(pow(clamp(C,0.,1.),vec3(1./2.2)),0.);m=vec4(h,va,.5+.5*clamp(em*.6,0.,.7),ck);
}`;
/* and what is over it: the boat one has stepped into, with what has been laid down there, and the sail a picture is held up on. The harbour lies
   behind them as it has been painted; without either it is only handed on, with the sheet a new thread is written on */
const DECKS = (deck, sail) => HEAD + '#define DECK ' + deck + '\n#define SAIL ' + sail + (sail ? PICS : '') + BOTH + (deck ? WOOD : '') + `
uniform sampler2D uSg;
uniform vec4 uHu;                       // the hull: middle, half width, stern, bow
uniform vec4 uLe[10],uLf[10],uLn[12];   // the letters; their seals: place, cell, wax; the lanterns on the rail: place, how bright
uniform float uRb,uYo,uAb;              // where a rib lies: between the lines, never under one; how far the boat has still to come, how far one has stepped aboard
uniform float uDim;                     // 1 while a picture is held up on the sail
layout(location=0) out vec4 oC;layout(location=1) out vec4 oM;
const vec3 LI=vec3(1.,.56,.19);
/* one letter: laid paper, folded once or twice, with its shadow. q is on the stage, dir the way the light comes from */
void letter(int i,vec2 q,vec2 dir,float wd,inout vec3 S,inout float paper,inout float hb,inout float va,inout float ck){
  vec4 r=uLe[i];if(r.z<2.)return;vec2 a=q-r.xy,b=r.zw-a;if(min(min(a.x,b.x),min(a.y,b.y))<-60.)return;float se=uLf[i].z*3.7+float(i)*1.3+floor(r.w)*.013;
  a.x+=(a.y/r.w-.5)*(h11(se)-.5)*7.;b.x=r.z-a.x;float ee=min(min(a.x,b.x),min(a.y,b.y))+(vn(a*.09+se)-.5)*3.4+(vn(a*.42+se)-.5)*1.5;
  vec2 o=vec2(4.,9.)-dir*3.,a2=a-o,b2=r.zw-a2;float sd=length(max(max(-a2,-b2),0.));if(paper<.5)S*=1.-.62*ss(26.,0.,sd)*(1.-ss(-.5,.5,ee));if(ee<-1.)return;
  float A=ss(-.7,.7,ee),y3=r.w>150.?r.w/3.:r.w*.5,fy=abs(a.y-y3*floor(a.y/y3+.5)),fo=step(9.,min(a.y,b.y))*ss(1.7,.2,fy),fx=ss(1.5,.2,abs(a.x-r.z*.5)),n=fb(a*.013+se),n2=vn(a*vec2(.9,.06)+se)*.5+vn(a*vec2(.06,.9)+se)*.5;
  vec3 P=vec3(.70,.585,.385)*(.82+.30*n)*(.93+.14*n2);P*=1.-.30*ss(9.,0.,ee)-.14*ss(34.,0.,ee);P*=1.-(.24*fo*(.4+.6*vn(a*.2))+.16*fx)*(1.-.6*wd);P=mix(P,vec3(.42,.27,.12),ss(.66,.74,fb(a*.02+se*2.))*.20*(1.-wd));P=mix(P,vec3(lum(P))*vec3(.93,.98,1.02),uN*.82);
  float sg=sign(fract(a.y/y3)-.5);S=mix(S,P*(.93+.10*sg*ss(0.,30.,fy)),A);paper=max(paper,A);hb=mix(hb,.535+(n2-.5)*.012-.020*fo-.012*fx+.018*ss(14.,0.,ee)*vn(a*.03+se),A);va=mix(va,.16,A);ck*=1.-A;
}
#if DECK
/* aboard: boards, ribs, a rail with lanterns, and what has been laid down there */
void aboard(vec2 p,inout vec3 C,inout float h,inout float va,inout float em,inout float ck,float wd){
  vec2 pq=p-vec2(0.,uYo),q=vec2(pq.x-uHu.x,pq.y);float W=uHu.y,t=max((q.y-uHu.w)/560.,0.),w=W*(t<1.?sqrt(1.-t*t):0.)*(1.-.05*exp(-max(q.y-uHu.z,0.)/150.)),e=w-abs(q.x)+(vn(vec2(q.y*.02,3.))-.5)*2.,top=q.y-uHu.z;
  if(t>=1.)return;float ed=min(e,top);
  // the light of the rail
  float gl=0.;vec2 dir=vec2(0);for(int i=0;i<12;i++){vec4 l=uLn[i];if(l.z<=0.)break;vec2 d=pq-l.xy;float r=dot(d,d),a=l.z*(exp(-r/1500.)*.8+1.05/(1.+r/15000.));gl+=a;dir+=normalize(d+.01)*a;}
  if(ed<0.){C*=1.-.75*ss(-40.,0.,ed);C+=C*LI*gl*1.4+LI*gl*.004;float rf=0.;if(vn(vec2(p.x*.045,p.y*.42-uT*.4))>=.46){vec2 n=vec2(vn(vec2(p.x*.03,p.y*.24+uT))-.5,vn(vec2(p.x*.09,p.y*.05))-.5)*vec2(22.,10.);for(int i=0;i<12;i++){vec4 l=uLn[i];if(l.z<=0.)break;vec2 d=pq-l.xy+n;d.x=abs(d.x)-20.;rf+=ss(16.,2.,abs(d.y))*exp(-abs(d.x)/34.);}}C+=LI*rf*.26;return;}
  vec3 S;float hh,hb=.5,u=q.x*W/max(w,60.),pw=W>300.?98.:74.,k=floor(u/pw+.5),f=u-k*pw;
  S=wood(vec2(f,q.y),k,hh);hb+=(hh-.5)*.030;float sm=ss(1.4,.4,abs(abs(f)-pw*.5)-1.);S*=1.-.85*sm;hb-=sm*.03;S*=1.-.35*ss(9.,0.,pw*.5-abs(f));
  float ry=mod(q.y-uRb+123.,246.)-123.,ra=abs(ry);if(ra<40.){float h2;vec3 R=wood(vec2(ry,q.x*1.1),floor((q.y-uRb+123.)/246.)+40.,h2);float rb=ss(16.5,15.,ra);S*=1.-.62*ss(40.,14.,ry)*ss(12.,17.,ry)*step(0.,ry);R*=1.25*(1.-.4*ss(11.,16.,ra));S=mix(S,R,rb);hb=mix(hb,.575+(h2-.5)*.03-.03*ss(10.,16.,ra),rb);
    float nl=length(vec2(abs(f)-pw*.26,ra-7.));S=mix(S,vec3(.012,.010,.009),ss(3.1,2.,nl)*rb);hb+=.03*ss(3.4,1.,nl)*rb;}
  if(e<34.){float h2;vec3 R=wood(vec2(e,q.y),70.+sign(q.x),h2)*1.5;float rb=ss(25.5,24.,e);S*=1.-.7*ss(60.,24.,e)*(1.-rb);R*=.62+.5*ss(0.,9.,e)*ss(25.,16.,e);S=mix(S,R,rb);hb=mix(hb,.5+.13*sqrt(clamp(1.-pow((e-12.5)/13.,2.),0.,1.))+(h2-.5)*.03,rb);}else S*=1.-.6*ss(92.,26.,e);
  if(top<44.){float h2;vec3 R=wood(vec2(top,q.x),93.,h2)*1.35;float rb=ss(31.,29.,top);S*=1.-.7*ss(70.,30.,top)*(1.-rb);S=mix(S,R,rb);hb=mix(hb,.60+(h2-.5)*.03,rb);}
  float paper=0.;va=.62;ck=.12;for(int i=0;i<10;i++)letter(i,pq,dir,wd,S,paper,hb,va,ck);
  vec3 amb=mix(vec3(.60,.64,.74),vec3(.24,.31,.46),uN);S*=mix(amb,vec3(.415,.455,.535),paper*uN)*mix(1.,mix(.74,1.,uN),paper)+LI*vec3(1.,1.12,1.45)*gl*mix(1.,.40,paper)*mix(1.,.8,uN);
  // wax, and the sign in it
  for(int i=0;i<10;i++){vec4 z=uLf[i];if(uLe[i].z<2.||z.z<0.)continue;vec2 d=pq-z.xy;float R=z.w>99.?21.:29.,an=atan(d.y,d.x+.001),r=length(d)*28./R+(vn(vec2(cos(an),sin(an))*2.1+z.z*3.)-.5)*9.+(vn(vec2(cos(an),sin(an))*5.+z.z)-.5)*3.;if(r>36.)continue;
    float col=mod(z.w,100.);vec3 wx=col<.5?vec3(.62,.36,.07):col<1.5?vec3(.020,.060,.36):col<2.5?vec3(.030,.135,.075):col<3.5?vec3(.040,.030,.024):vec3(.50,.21,.034);
    S*=1.-.5*ss(35.,26.,r);vec2 c=clamp(d/R*.60+.5,.03,.97),cl=vec2(mod(z.z,8.),floor(z.z/8.)),uvs=(cl+c)/vec2(8.,4.);float e2=.96/R;
    float s0=textureLod(uSg,uvs,.6).r,sx=textureLod(uSg,uvs+vec2(e2/8.,0),.6).r,sy=textureLod(uSg,uvs+vec2(0,e2/4.),.6).r,bo=ss(20.5,18.,r),rim=ss(16.,21.,r)*ss(28.5,24.,r);
    vec2 gd=(vec2(sx,sy)-s0)*2.2+normalize(d+.01)*(ss(17.,20.5,r)*ss(24.,20.5,r)*-.9+ss(23.,28.,r)*.9);vec3 n=normalize(vec3(gd,1.)),l=normalize(vec3(-normalize(dir+.01)*.6+vec2(-.2,-.4),.9));float df=max(dot(n,l),0.),sp=pow(max(dot(n,normalize(l+vec3(0,0,1))),0.),26.);
    vec3 wa=wx*(.22*amb+(.55+.5*gl)*df*mix(vec3(1.),LI*1.6,.5))*(1.-.45*s0*bo)+mix(vec3(1.,.86,.62),vec3(.8,.9,1.),uN)*sp*.30*(.5+.5*gl);float A=ss(28.5,27.,r);S=mix(S,wa,A);hb=mix(hb,.56+.03*rim-.02*s0*bo,A);va*=1.-A;ck*=1.-A;}
  // the lanterns themselves
  for(int i=0;i<12;i++){vec4 l=uLn[i];if(l.z<=0.)break;vec2 d=pq-l.xy;float r=length(d);if(r>15.)continue;float pa=ss(.10,.2,abs(fract(atan(d.y,d.x+.001)/PI*2.+.25)-.5)),ring=ss(12.4,11.4,r),gs=ss(5.,6.4,r)*ss(11.2,9.8,r);S=mix(S,mix(vec3(.05,.030,.012),LI*vec3(1.,1.1,1.3)*1.2,gs*(.35+.65*pa)),ring);S=mix(S,vec3(.30,.17,.055)*(.4+.6*ss(-5.,5.,-d.y-d.x)),ss(5.6,4.6,r));em=max(em,gs*.8);hb=mix(hb,.66,ring);}
  // on a phone the coaming of the hatch crosses the foot of the screen, and the letters go down under it: the eye, the hand and the passage stand on its wood
  if(uS.x<760.){float b=p.y-uS.y+72.+(vn(vec2(q.x*.021,9.))-.5)*2.;if(b<1.)S*=1.-.80*ss(-46.,0.,b)*ss(-46.,0.,b);if(b>-1.){float h2;vec3 R=wood(vec2(b,q.x),97.,h2)*1.32;float rb=ss(-.7,.7,b);R*=(amb+LI*vec3(1.,1.12,1.45)*gl*.55)*(.62+.38*ss(26.,2.,b))*(1.+.9*ss(4.5,1.,b));S=mix(S,R,rb);hb=mix(hb,.60+(h2-.5)*.03+.03*ss(6.,0.,b),rb);em*=1.-rb;va=mix(va,.45,rb);}}
  float in1=ss(-.7,.7,ed);C=mix(C,S,in1);h=mix(h,hb,in1);va*=in1;
}
#endif
void main(){
  vec2 p=vec2(gl_FragCoord.x,uR.y-gl_FragCoord.y)*(uS.x/uR.x);vec4 c,m;both(ivec2(gl_FragCoord.xy),c,m);vec3 C=c.rgb;float h=m.r,va=m.g,em=(m.b-.5)*2./.6,ck=m.a,w0=textureLod(uWd,p/uS,0.).r;
#if DECK
  aboard(p,C,h,va,em,ck,w0);
#else
  if(uLe[0].z>=2.){float pa=0.;vec3 S=C;letter(0,p,vec2(0.,-.6),w0,S,pa,h,va,ck);C=mix(S,S*mix(vec3(.48,.44,.42),vec3(.40,.435,.50),uN),pa);}   // a new one is written on a sheet that lies on the water
#endif
#if SAIL
  // a picture is held up: the harbour goes dark, a sail is let down, and there is a lantern behind it
  float k=uDim;C*=1.-.88*k;em*=1.-.9*k;
    for(int i=0;i<2;i++){vec4 b=uPa[i];float kk=uPb[i].x;if(b.z<2.||kk<.002)continue;
      float U=max(uU,.7),x0=b.x-44.*U,x1=b.x+b.z+44.*U,y0=b.y-46.*U,y1=b.y+b.w+44.*U,dn=ss(0.,1.,kk*1.25),Hs=(y1-y0)*max(dn,.02),pw=118.*U,s=(p.x-.5*(x0+x1))/pw,vx=clamp((p.x-x0)/(x1-x0),0.,1.),vy=clamp((p.y-y0)/Hs,0.,1.),tie=.5-.5*cos(s*6.2832);
      // it is tied to its yard and sags between the ties; the sides are hollow, the foot is round, and a rope is sewn along all of it
      float hol=24.*U*sin(vy*PI),e=min(min(p.x-x0-hol,x1-hol-p.x),min(p.y-y0-9.*U*tie,y0+Hs+15.*U*sin(vx*PI)-p.y))+(vn(p*.05)-.5)*2.5*U,A=ss(-1.,1.,e);
      vec2 lp=b.xy+b.zw*vec2(mix(.5,uPd[i].x,.35),.56),lm=(p-lp)/(b.zw*vec2(.60,.74)+60.*U);float la=exp(-dot(lm,lm)*1.75)*(.97+.04*sin(uT*4.));
      if(A>0.){
        vec2 f=(nz(p*.012+uT*.05).rg-.5)*3./b.zw,u=(p-b.xy)/b.zw,qe=min(u,1.-u)*b.zw/U;float qq=min(qe.x,qe.y),l=picl(i,p),d=pic(i,u+f,l)*uPc[i].x,d2=pic(i,u+f,l+2.2);d=clamp(d2+(d-d2)*1.4,0.,1.1);
        // towards its edges the paint has come off in flakes, and the lantern does not reach
        float we=(vn(p*vec2(.35,1.6))+vn(p*vec2(1.6,.35)))*.5,wr=qq-8.-150.*max(fb(p*.010/U+vec2(3.,9.))-.30,0.)-(vn(p*.055/U)-.5)*34.-(vn(p*.16/U)-.5)*15.-(we-.5)*8.,pt=ss(0.,7.,wr)*(.35+.65*ss(0.,130.,qq));
        float se=ss(1.6,.6,abs(abs(fract(s+.5)-.5)*pw/U-4.))*.55+ss(5.,3.5,abs(fract(s+.5)-.5)*pw/U)*.22,fo=sin(s*3.1416+vn(vec2(p.x*.004,p.y*.0035)/U)*5.)*.5+.5,tf=exp(-max(p.y-y0,0.)/(52.*U))*cos(s*6.2832);
        vec3 cl=mix(vec3(1.,.60,.22),vec3(.72,.82,1.),uN*.35)*(.055+.95*pow(max(d,0.),1.2)*pt)*(.10+1.12*la)*(.80+.40*we)*(.84+.26*fo)*(1.+.30*tf);cl*=mix(vec3(1.),vec3(1.,.86,.62),clamp(1.-d*pt,0.,1.));cl*=1.-.50*se;
        cl+=LI*exp(-dot(p-lp,p-lp)/(2600.*U*U))*.06*(1.-d);
        float rp=ss(6.*U,5.*U,e);cl=mix(cl,LI*vec3(.55,.62,.8)*(.05+.35*la)*(.55+.45*sin((p.x+p.y)*1.25/U)),rp);C=mix(C,cl,A*ss(0.,.25,kk));em=mix(em,.25*d*pt,A);h=mix(h,.5+.03*fo-.012*se+.03*rp,A);ck*=1.-A;va=mix(va,.10,A);}
      // the yard, the bands that hold the cloth to it, and what it hangs from
      float yy=y0-5.*U-4.*U*sin(vx*PI),th=mix(5.,8.,sin(vx*PI))*U,yv=(p.y-yy)/th,on=step(x0-54.*U,p.x)*step(p.x,x1+54.*U),K=ss(0.,.2,kk),cx=.5*(x0+x1),hr=min(abs(p.x-cx-sign(p.x-cx)*max(0.,(p.y-yy+110.*U))*.9),p.y<yy-110.*U?abs(p.x-cx):1e3);
      C=mix(C,LI*vec3(.16,.17,.2)*(.5+.4*sin((p.x*1.7+p.y)*1.4/U)),ss(1.7*U,.8*U,hr)*step(p.y,yy)*K);
      float yo=ss(1.05,.92,abs(yv))*on;C=mix(C,vec3(.115,.066,.030)*(.30+.55*max(1.-abs(yv+.25),0.)+.5*vn(vec2(p.x*.02,p.y*.9)/U))+LI*.05*la*max(yv,0.),yo*K);h=mix(h,.62,yo*K);
      float bd=ss(3.6*U,2.8*U,abs(fract(s+.5)-.5)*pw)*ss(1.5,1.3,abs(yv+(-.15)))*step(abs(p.x-cx),(x1-x0)*.5);C=mix(C,vec3(.33,.22,.11)*(.35+.65*max(1.-abs(yv+.2),0.))*(.8+.3*sin(p.y*2./U)),bd*K);}
#endif
  oC=vec4(pow(clamp(C,0.,1.),vec3(1./2.2)),0.);oM=vec4(h,va,.5+.5*clamp(em*.6,0.,.7),ck);
}
`;
ROOMS.forum = {
  frag: SCENE + HARBOUR,
  assets: { uVe: [asset('veil.webp'), { empty: [44, 60, 64, 255] }], uMo: [asset('moored.webp'), { empty: [0, 0, 0, 0], mip: true }], uSk: [asset('skiffs.webp'), { empty: [0, 0, 0, 0], mip: true }] },
  layers: Quay, pictures: ['viewer'], fps: 8, soft: (S) => (S.phone || ABOARD.on ? 34 : 260),
  light: { ab: [0.20, 0.34, 0.62], abN: [0.16, 0.15, 0.12], hz: [0.0022, 0.0020, 0.0012], hzN: [0.0008, 0.0012, 0.0020], am: [1, 0.98, 0.94], amN: [0.94, 1.0, 1.10], lamp: [1, 0.78, 0.50], lampN: [1, 0.66, 0.34], li: 0.42, liN: 0.60, lr: 200, lrN: 165, vg: 0.36, vgN: 0.42, rl: 1.8, ck: 0.7, cs: 0.72, gn: 1.0 },
};
/* The harbour is kept, and goes up with the words and when one steps aboard: it is moved by whole pixels, and what comes in at its foot is
   painted. The boat is cheap enough to be drawn wherever and whenever it is to be seen */
const ABOARD = { on: 0 };
function Quay(R, st, r) {
  const S = V.S, gl = R.gl, bank = Both(R, st, shade), over = (deck, sail) => R.prog('deck ' + deck + sail, DECKS(deck, sail)), signs = SIGILS(R), was = {}, ro = new Float32Array(48), rl = new Float32Array(48), le = new Float32Array(40), lf = new Float32Array(40), ln = new Float32Array(48), were = new Float32Array(80), px = () => S.h / R.h;
  let page = null, askedAt = -1e9, step = 0, home = 0, from = 0, y = 0, part = NaN, again = false, v = null, dim = 0, boats = [];
  /* what is left of its place beyond whole pixels: it goes up by whole ones from there */
  const rest = () => { const at = (home + S.oy) / px(); return (at - Math.floor(at)) * px(); };
  /* what is asked of the page. Everything is kept as it lies on it, so that it can be told where it is when one has read on */
  function read(now) {
    const on = V.find('.posts')[0] ? 1 : 0; ABOARD.on = on; if (page && on === page.on && now - askedAt < 110) return; askedAt = now; const ph = S.phone || S.w < 720, Y = S.scroll, at = (e) => { const b = e.getBoundingClientRect(); return { l: b.left, r: b.right, t: b.top + Y, b: b.bottom + Y, w: b.width, h: b.height }; }, o = { on, ph, letters: [], rows: null };
    const cm = V.find('.composer').find((e) => e.offsetHeight > 20), c = cm && at(cm), sheet = () => { if (c) o.letters.push({ l: c.l, t: c.t - 10, w: c.w, h: c.h + 20, seal: null }); };
    if (!on) {
      const top = V.find('.board-top')[0], q = top && at(top); if (q && q.w) o.top = q.t - (ph ? 10 : 14); sheet(); o.rows = [];
      for (const e of V.find('.threads .row')) {
        const b = at(e); if (b.b - Y < -S.h || b.t - Y > S.h * 2) continue; const q = BOAT(e), th = e.querySelector('.thumb'), tx = e.querySelector('.txt').getBoundingClientRect().left, L = Math.min(97, (tx - 12) / 2 - (ph ? 2 : 0)), s = SKIFFS[q.kind], im = th && th.firstElementChild && th.firstElementChild.tagName.toLowerCase() === 'svg', h = im ? th.offsetHeight : 0; q.to = e.matches(':hover,:focus-visible') ? 1 : 0;
        o.rows.push({ q, t: b.t, b: b.b, x: tx - 12 - L, y: b.t + b.h / 2 + (im ? h * 0.36 : 21), k: L * 2 / (s[1] - s[0]) * (q.kind === 2 ? 0.86 : 1) * (q.flip ? -1 : 1), sail: im ? Math.max(ph ? 54 : 62, h * 0.92) : 0 });
      }
    } else {
      const col = V.find('#forum')[0], b = col ? at(col) : { l: S.w / 2 - 320, w: 640 }, head = V.find('#head')[0], tl = V.find('.tools')[0], cu = V.find('.crumbs')[0]; o.cx = b.l + b.w / 2; o.half = ph ? S.w / 2 + 13 : b.w / 2 + 96; o.stern = head ? at(head).t - (ph ? 40 : 118) : -200 + Y; o.rib = tl && cu ? (at(tl).b + at(cu).t) / 2 + 1 : o.stern + 273;
      V.find('.posts .post').forEach((e, i) => { const b = at(e), s = e.querySelector('.sigil,.owner-eye'), q = s ? WAX(s) : null, z = q && at(s); o.letters.push({ l: b.l, t: b.t, w: b.w, h: b.h, lamp: [o.cx + (i % 2 ? 1 : -1) * (o.half - 13), b.t + Math.min(64, b.h * 0.5), (i + 1) * 0.37 % 1], seal: q && [z.l + z.w / 2, z.t + z.h / 2, q.cell, ph ? 100 + q.wax : q.wax] }); }); sheet(); o.bow = c ? c.b + 130 : null;
    }
    if (o.rows) boats = o.rows; page = o;
  }
  /* where the board begins, and with it the water: known before the page is there, for the harbour is passing already when one comes from another screen */
  const board = () => (S.w > 820 && S.h > 520 ? 320.2 + (Math.min(1440, S.w) - 900) * 0.0754 : 343.2 + Math.max(0, S.w - 780) * 0.075) - (page.ph ? 10 : 14);
  const lanes = () => boats.filter((b) => b.b - (page.on ? from : S.scroll) > -70 && b.t - (page.on ? from : S.scroll) < S.h + 90).slice(0, 12);
  function plan(dt) {
    if (!page) read(st.now || 0); const { on, ph } = page, now = V.hold || STILL || st.since < 0.3, cv = Math.max(S.w / 1440, S.h / 900), Y = S.scroll, H = S.h; step = now ? on : step + Math.sign(on - step) * Math.min(Math.abs(on - step), dt * 0.9); const ab = A.MJ(step), low = ab * H * 0.92;
    if (!home) home = board(); if (!on) { from = Y; if (page.top !== undefined) home = page.top; } if (Number.isNaN(part)) part = rest(); y = part + Math.round((home - (on ? from + Y : Y) + S.oy - low - part) / px()) * px(); ro.fill(0); rl.fill(0);
    /* the letters come up with the deck they lie on, and go down with it as they last lay there: the page has none any more by then */
    const sinks = !on && ab > 0.01 && !!v; if (!sinks) { le.fill(0); lf.fill(0); ln.fill(0); }
    lanes().forEach((b, i) => { b.q.h = now ? b.q.to : Math.abs(b.q.to - b.q.h) < 0.01 ? b.q.to : b.q.h + (b.q.to - b.q.h) * (1 - Math.exp(-dt * 7)); ro.set([b.x, b.y - home + y, b.k, b.q.kind], i * 4); rl.set([Math.min(b.q.n, 23), b.q.h, b.q.seed, b.sail], i * 4); });
    let j = 0, k = 0; for (const q of sinks || (on && ab <= 0.01) ? [] : page.letters) {
      const t = q.t - Y + S.oy; if (j < 10 && t + q.h > -80 && t < H + 80) { le.set([q.l - (ph ? 4 : 30), t, q.w + (ph ? 8 : 60), q.h], j * 4); if (q.seal) lf.set([q.seal[0], q.seal[1] - Y + S.oy, q.seal[2], q.seal[3]], j * 4); else lf[j * 4 + 2] = -1; j++; }
      if (q.lamp && k < 12 && t + q.h > -160 && t < H + 160) { const w = q.lamp[2]; ln.set([q.lamp[0], q.lamp[1] - Y + S.oy, 0.95 + 0.05 * Math.sin(st.T * 3.7 + w * 17) + 0.03 * Math.sin(st.T * 9 + w * 7), w], k * 4); k++; }
    }
    dim = V.pictures.reduce((a, q) => (q.kind === 'viewer' ? Math.max(a, q.k) : a), 0);
    v = { uHb: [ph ? cv * 0.8 : cv, y, low, ab], uMs: [ph ? -36 : -84 * cv, ph ? cv * 0.36 : cv * 0.99, ph ? S.w + 26 : S.w + 20 * cv, ph ? cv * 0.40 : cv * 0.99], 'uRo[0]': ro, 'uRl[0]': rl, 'uLe[0]': le, 'uLf[0]': lf, 'uLn[0]': ln, uAb: ab, uYo: (1 - ab) * H * 1.06, uDim: dim, uHu: on ? [page.cx, page.half, page.stern - Y + S.oy, page.bow === null ? H * 2 + S.oy : page.bow - Y + S.oy] : v ? v.uHu : [S.w / 2, 416, 0, H * 2], uRb: on ? page.rib - Y + S.oy : v ? v.uRb : 0 }; return v;
  }
  function shade(t, l, T, n) { const p = R.on(r.p, t.f, T, n); R.pics(p, r.tex); R.set(p, v); R.patches(p, l); }
  /* where the harbour is seen beside the boat, or all of it: oblongs of pixels. wet: only the water, for nothing else in it moves */
  const seen = (wet) => { const l = [], [cx, half, stern, bow] = v.uHu, o = v.uYo, top = wet ? Math.max(0, y - 1) : 0; if (step < 1) R.rect(l, 0, top, S.w, S.h); else { R.rect(l, 0, top, cx - half + 8, S.h); R.rect(l, cx + half - 8, top, S.w, S.h); if (stern + o > 0) R.rect(l, 0, top, S.w, stern + o + 4); if (bow + o < S.h) R.rect(l, 0, Math.max(top, bow + o - 4), S.w, S.h); } return l; };
  const sail = () => (dim > 0.002 ? 1 : 0), deck = () => (step > 0 && v.uAb > 0.01 ? 1 : 0);
  return {
    read, ready: () => over(0, 0).there && over(1, 0).there, warm: () => [over(1, 0), over(0, 1), over(1, 1)],
    leave(all) { bank.leave(all); page = v = null; boats = []; askedAt = -1e9; dim = 0; part = NaN; again = false; for (const k in was) delete was[k]; },
    /* the water; and all of it once more when the words have come to stand elsewhere by less than a pixel */
    strips(add) { again = Math.abs(rest() - part) > 0.01; if (again) { part = rest(); plan(0); } add(0, again || deck() || sail() ? 0 : y - 1, S.w, S.h); },
    moved(add) {
      const n = bank.turn(S.night), y0 = y, sails = sail(), k0 = dim, h = boats.map((b) => b.q.h); were.set(le); were.set(lf, 40); plan(st.dt); let all = n !== was.n || v.uAb !== was.ab || dim !== k0 || sails !== sail(); was.n = n; was.ab = v.uAb;
      const up = Math.round((y0 - y) / px()); if (up) { bank.slide(up, st.T); all = true; } if (deck() && S.scroll !== was.y || le.some((q, i) => q !== were[i]) || lf.some((q, i) => q !== were[i + 40]) || SG.fresh) { all = true; if (SG.fresh) SG.press(gl); } was.y = S.scroll;
      const l = []; boats.forEach((b, i) => { if (b.q.h !== h[i]) { const L = 260 * Math.abs(b.k), Y = b.y - home + y; R.rect(l, b.x - L, Y - 118, b.x + L, Y + 66); add(b.x - L, Y - 118, b.x + L, Y + 66); } }); if (l.length) bank.lay(l, st.T, n); return all;
    },
    lay(t, l, T, anew, n, as) {
      if (!bank.there()) plan(0); if (anew) bank.lay(anew > 2 && !deck() ? l : R.both(l, seen(anew < 2 && !again)), T, n);
      const s = sail(), p = R.on(as || over(deck(), s), t.f, T, bank.n), u = bank.bind(p); R.bind(p, 'uSg', u, signs.tex); if (s) R.plates(p, r.d, u + 1); R.set(p, v); R.patches(p, l);
    },
  };
}
/* which boat a thread is, by its own address: always the same one */
const BOATS = new WeakMap(), BOAT = (e) => { let q = BOATS.get(e); const m = e.querySelector('.meta'), n = m ? parseInt((/(\d[\d.,]*)\s*repl/.exec(m.textContent) || [0, '0'])[1].replace(/\D/g, ''), 10) : 0; if (!q) { let h = 7; for (const c of e.getAttribute('href') || '') h = (h * 31 + c.charCodeAt(0)) >>> 0; q = { kind: h % 5, flip: (h >> 4) & 1, seed: (h % 997) / 997, h: 0 }; BOATS.set(e, q); } q.n = n; return q; };
/* the signs of those who write, drawn once each into a sheet of 8 x 4, to be pressed into the wax */
const SG = { map: new Map(), tex: null, fresh: null,
  /* those that have come since are pressed into the sheet, each into its own place */
  press(gl) { gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, SG.tex); for (const [cell, c] of SG.fresh) gl.texSubImage2D(gl.TEXTURE_2D, 0, (cell % 8) * 128, (cell >> 3) * 128, 128, 128, gl.RED, gl.UNSIGNED_BYTE, c); gl.generateMipmap(gl.TEXTURE_2D); SG.fresh = null; } };
const SIGILS = (R) => { SG.map.clear(); SG.fresh = null; R.gl.activeTexture(R.gl.TEXTURE0); SG.tex = R.G.tex(1024, 512, { data: new Uint8Array(1024 * 512), internal: R.gl.R8, format: R.gl.RED, mip: true }); return SG; };
const WAX = (e) => {
  const own = e.classList.contains('owner-eye'), s = e.querySelector('svg'); if (!s) return null; const key = own ? 'own' : (e.getAttribute('aria-label') || '') + s.innerHTML.length; let q = SG.map.get(key);
  if (!q) { let h = 5; for (const c of key) h = (h * 33 + c.charCodeAt(0)) >>> 0; q = { cell: SG.map.size % 32, wax: own ? 0 : 1 + h % 4 }; SG.map.set(key, q); const c = s.cloneNode(true), t = own ? 62 : 104; c.setAttribute('xmlns', 'http://www.w3.org/2000/svg'); c.setAttribute('width', '104'); c.setAttribute('height', t); c.setAttribute('style', 'color:#fff');
    const im = new Image(); im.onload = () => { const k = U.canvas(128, 128), x = U.ctx(k); x.fillStyle = '#000'; x.fillRect(0, 0, 128, 128); x.drawImage(im, 12, 64 - t / 2, 104, t); (SG.fresh = SG.fresh || []).push([q.cell, k]); }; im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(c)); }
  return q;
};
