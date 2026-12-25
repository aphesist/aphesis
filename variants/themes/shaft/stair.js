/* the stair: in this world a picture is one line. Whoever looks down the well sees a single stair going round and round, and
   where the picture is light its treads are wide, where it is dark there is nearly nothing between them and the drop. The
   whole of a figure unrolls that way from one place. That is the bottom of the well, and it is put where something is to be
   done: at a hub, in a flask, in the gap between two hands. The turns run slowly outward, because we are still falling; the
   picture falls with us and stays.
   It is the lesson of an engraving of 1649, made with one line that begins at the middle and is never lifted. */
const STAIR = `
/* the well seen from above: how far a point is from the axis, and which way, for an eye that is not on the axis */
vec3 well(vec2 q,vec4 c){vec2 v=q-c.xy;float a=dot(c.zw,v),k=1.-dot(c.zw,c.zw),r=(a+sqrt(a*a+k*dot(v,v)))/k;vec2 u=v+c.zw*r;return vec3(u/max(length(u),1e-3),r);}
/* one stair, going down: .x white of the treads, .y ink on them, .z how much of the ground it covers, .w the pencil.
   All of it is planned in blue from the middle outward, on a wall painted over for it, and then inked the same way; when
   it goes the ink is lifted first. GO is how far a flight has got: at 0 it is only pencil */
vec4 stair(int n,vec2 q,vec4 c,float flow,out float ton,out vec4 st,out float nt){
 vec3 g=well(q,c);float r=g.z,th=atan(g.y,g.x)/6.2831853+.5,b=bulge(n,q),ds=min(LN*r,15.)*b,rr=max(r-ds,.01);
 float t=log(1.+WIDER*rr/P0)/WIDER-th-flow,i=floor(t),f=t-i,sp=P0+WIDER*rr;
 float rc=P0*(exp(WIDER*(i+.5+th+flow))-1.)/WIDER,rs=max(rc,0.)+ds;vec2 w=c.xy-c.zw*rs+g.xy*rs;
 float oc=floor(log2(max(rc,5.)/9.)*2.)*.5,N=max(7.,floor(6.2831853*9.*exp2(oc)*1.19/ST)),s=th*N,j=floor(s),e=s-j,al=6.2831853*max(rc,1.)/N;
 /* a flight is some sixteen steps. They are counted along the whole of the stair and not in each turn: or all of them would end at the same place, on a line from the axis to the left */
 float y0=(i+th)*N/16.,c0=floor(y0),fl=mod(c0-step(fract(y0),h1(vec2(mod(c0,911.),9.1))*.8),911.),sr=h1(vec2(fl*1.7+float(n)*31.,3.7));
 vec2 p=pic(n,mix(w,q,.36),sr,fl);float l=p.x;ton=l;st=vec4(i,j,sr,sp);nt=0.;if(p.y<=0.)return vec4(0.);
 float px=1./D,wd=mix(.07,.945,l),d=1.-f,in_=1.-smoothstep(wd-px/sp*.9,wd+px/sp*.35,d);
 float x=min(e,1.-e)*al,ln=(1.-smoothstep(.12,.12+px*1.3,x))*mix(1.,.3,smoothstep(.5,.95,l))*step(h1(vec2(j,i)),mix(1.1,.5,smoothstep(.55,.95,l)));
 float sh=(1.-smoothstep(0.,mix(1.15,.02,smoothstep(.1,.9,l)),e))*step(.3,h1(vec2(j*3.,i)))*.9;                       /* each step in the shade of the one above */
 float rail=(wd*sp>4.4?1.-smoothstep(px*.45,px*1.5,abs(d-wd+1.5/sp)*sp):0.)*mix(.9,.35,l);
 float land=step(.9,h1(vec2(fl,5.)))*step(.35,l);ln*=1.-land*.85;sh*=1.-land;
 float ink=max(max(ln,rail),sh);
 /* the side of the stair, below the tread: its balusters, only just */
 float bal=(1.-smoothstep(px*.3,px*1.1,abs(fract(s*2.)-.5)*al*.5))*step(wd,d)*step(d,wd+.34)*smoothstep(.08,.35,l)*.75;
 /* by night nothing is lit but the edge of each step, and it is as broad as the picture is light there */
 if(NIGHT>0.){float r2=h1(vec2(j*1.3,i)),tk=al*.44*pow(l,.8)*step(.05+r2*.12,l)*step(r2,.955+.045*l),y=abs(d-.5)-mix(.24,.455,l);
  nt=(1.-smoothstep(tk-px*.5,tk+px*.6,abs(e-.5)*al))*(1.-smoothstep(-px/sp*.5,px/sp*.8,y))*step(.02,tk)*mix(.62,1.,l)*(1.-.4*step(.988,h1(vec2(j,i+floor(T*1.1+r2*7.)*3.))));
  nt=max(nt,(1.-smoothstep(px*.3,px*1.1,abs(d-.02)*sp))*.2*smoothstep(.0,.2,l));}
 /* and the dark it stands in, that ends where a flight ends */
 float gd=step(.05+h1(vec2(fl*1.9,.7))*.1,near(n,w)+l*.7);
 if(GO<.02){float a=h1(vec2(fl*2.3,1.9)),o=max(1.-smoothstep(px*.45,px*1.4,abs(d-wd)*sp),(1.-smoothstep(px*.45,px*1.4,(1.-d)*sp))*step(a,.8));
  o=max(o,(1.-smoothstep(px*.4,px*1.3,x))*in_*step(h1(vec2(j*.7,i+3.)),.25+l*.6));o=max(o,(1.-smoothstep(px*.4,px*1.3,abs(fract((d*.8+s*1.3)*1.5)-.5)*sp*.8))*step(l,.42)*step(.06,l)*.75);
  o*=.62+.38*a;nt=o*.95;return vec4(mix(1.,o,SHEET),0.,p.y,o);}
 return vec4(max(in_*(1.-ink),bal),max(in_*ink,gd),p.y,step(h1(vec2(3.3,fl))+.001,RD*8.*smoothstep(.3,.12,l))*in_);}
`;
/* what the stair asks of a picture: how lit a place is, and whether the flight that passes there was ever built */
const WELL = `#version 300 es
precision highp float;out vec4 O;uniform vec2 R;uniform vec4 PB[2],PA[2],CA[2],CZ[8],SLAB,HIM,LIT,DARK,FLARE;uniform float SF,RIM,D,T,NIGHT,P0,WIDER,ST,LN,FLOW,TWO,RD,TOLD;uniform int ZN;uniform sampler2D PT0,PT1,CUT,MAN;
uniform vec3 PAPER,INKC,ACC,NPAPER,NINK,NACC;const float SHEET=0.;const vec3 WHITE=vec3(.97,.965,.94);float GO=1.;
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n1(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
/* (RIM: how much of its edge is not looked at. Some of the site's plates have the white of their paper round them; what is beside it goes on there instead) */
float tx(int n,vec2 w,float lod){vec2 u=(w-PB[n].xy)/PB[n].zw,e=min(u,1.-u);if(min(e.x,e.y)<=-.09)return 0.;u=clamp(u,RIM,1.-RIM);float m=n==0?textureLod(PT0,u,lod).r:textureLod(PT1,u,lod).r;return m*smoothstep(-.09,-.05,min(e.x,e.y));}
float bulge(int n,vec2 w){return min(1.,tx(n,w,4.)*PA[n].y)*PA[n].x;}
/* What a picture is about lies in an ellipse (LIT), and in another one it is dark as in a room, without a hole (DARK): how far out of one a place is, 1 on its rim */
float off(vec2 w,vec4 e){return e.z>0.?length((w-e.xy)/e.zw):0.;}
float near(int n,vec2 w){return max(min(1.,tx(n,w,5.2)*PA[n].y*1.6),DARK.z>0.?.4*(1.-smoothstep(.75,1.25,off(w,DARK))):0.);}
/* the words of the page, the mark and the tools keep their places */
float room(vec2 w,float r){float k=1.;for(int i=0;i<8;i++){if(i>=ZN)break;vec2 z=abs(w-CZ[i].xy)-CZ[i].zw;k=min(k,step(r*46.,max(z.x*.7,z.y*1.5)));}return k;}
vec2 pic(int n,vec2 w,float r,float i){
 float k=PA[n].x,o=clamp(length(w-CA[n].xy)/max(PB[n].z,PB[n].w)*1.2+(r-.5)*.24,0.,1.),go=smoothstep(.4+o*.4,.6+o*.4,k),m=tx(n,w,SF),b=tx(n,w,3.6),l=pow(clamp((m+(m-b)*1.1)*PA[n].y,0.,1.),1.+PA[n].w);l*=mix(1.14,.95,l);
 l*=1.-.9*step(1.-PA[n].z,h1(vec2(i,r*91.)));float y=near(n,w);m=min(y+m*.35,y*1.4);
 /* outside of that the light is held back, so that nothing there is as bright as the figure */
 l/=1.+1.6*smoothstep(.8,1.2,off(w,LIT))*l;
 /* who kneels there is laid over it as he was printed or painted, and with a dark line round him */
 if(HIM.z>0.){vec2 v=(w-HIM.xy)/HIM.zw;if(min(min(v.x,v.y),min(1.-v.x,1.-v.y))>0.){vec4 c=textureLod(MAN,v,0.);l=mix(l,min(1.,c.r*PA[n].y),c.a);m=max(m,c.a);}}
 /* a blow on the flask: for a moment its light goes further. FLARE: from where, how far, and how strong it still is */
 if(FLARE.w>0.){float f=max(0.,1.-length(w-FLARE.xy)/FLARE.z);f*=f*FLARE.w;l=min(1.,l*(1.+2.4*f)+.16*f);}
 GO=go;vec2 u=w-PB[n].xy,v=PB[n].xy+PB[n].zw-w;float e=min(min(u.x,v.x),min(u.y,v.y)*1.4);
 return vec2(l*(go<.02?1.:mix(.35,1.,go)),step(o*.4+.005,k)*step(r*.08+.17,m)*step(r*150.-48.,e)*room(w,r));}
`;
const WELL_MAIN = `
/* The tablet is the one flat stone in all this, and what stands on it is to be read: written in pencil first, and cut a little further with every
   blow. CUT: the stone, white, and the letters in it; TOLD: how far they are cut, 0..1 of their eight lines */
vec4 slab(vec2 q,vec2 b){float m=textureLod(CUT,b,0.).r,ln=(b.y-.106)/.0944,at=(floor(ln)+(b.x-.07)/.87)/8.,in_=step(.075,b.x)*step(b.x,.93)*step(.1,b.y)*step(b.y,.87);
 float cut=mix(1.,smoothstep(TOLD+.012,TOLD-.012,at),in_),ink=1.-smoothstep(.27,.45,m),worn=smoothstep(.3,.8,m+(n1(q*.35)-.5)*.2),turn=step(h1(floor(q/9.))*.94+.03,NIGHT);
 vec3 st=mix(mix(PAPER*.93,WHITE,worn),mix(NINK*.8,NINK,worn),turn);
 return vec4(mix(st,mix(mix(st,mix(ACC,NACC*.45,turn),.5),mix(INKC,NPAPER,turn),cut),ink),step(h1(floor(q/6.)+4.)*.96+.02,smoothstep(.06,.5,PA[0].x)));}
void main(){vec2 q=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y)/D;
 if(SLAB.z>0.){vec2 b=(q-SLAB.xy)/SLAB.zw;if(min(min(b.x,b.y),min(1.-b.x,1.-b.y))>0.){O=slab(q,b);if(O.a>0.)return;}}
 q+=(vec2(n1(q*.06+T*7.1),n1(q*.06+31.+T*7.1))-.5)*1.1;
 float l,m=0.,g,g2;vec4 s,s2;vec4 a=stair(0,q,CA[0],FLOW,l,s,g);float go=GO;if(TWO>.5){vec4 b=stair(1,q,CA[1],FLOW,m,s2,g2);if(max(b.x,b.y)*b.z>.02){a=b;l=m;s=s2;g=g2;go=GO;}}if(a.z<=0.)discard;
 /* what is only planned is a drawing on toned paper all the same: white where the light falls, a wash of the pencil where it does not */
 float n=n1(q*.9)-.5,v=smoothstep(.06,.62,l+n*.1);bool plan=go<.02;if(plan){a.w*=mix(.8,.42,v);g*=mix(.18,.85,v);}vec3 tr=plan?mix(PAPER*vec3(.68,.725,.765),WHITE,v):mix(PAPER*.9,WHITE,smoothstep(.22,.6,l+n*.3)),col=mix(INKC,mix(tr,ACC,a.w),a.x);
 float turn=smoothstep(-.02,.02,NIGHT-.03-.94*h1(vec2(s.x,floor(s.y/9.))));
 col=mix(col,mix(plan?mix(NPAPER,NACC*.34,v):NPAPER,mix(NINK,NACC,plan?1.:a.w),g),turn);
 O=vec4(col+(h1(q*D+T)-.5)*.04,max(max(a.x,a.y),turn*g)*a.z);}
`;
/* What the pencil draws over the pictures, and nothing else in them has a colour: the serpent on its ring, the mark between two hands, what flies from
   a blow. KIND says which */
const MARK = `#version 300 es
precision highp float;out vec4 O;uniform vec2 R;uniform float D,T,NIGHT,PRESENT;uniform int KIND;uniform vec3 PAPER,INKC,ACC,NPAPER,NINK,NACC;
uniform vec4 A1,A2,NECK,EYES[2],CHEEK;uniform float ARC[33];uniform vec2 HEAD[24],TONGUE[4];
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
vec3 P,B,I,L,K;   /* the paper, the pencil, the ink and the white of the eye that is on show; and how dark a thing may be there without being a hole in the night */
float px;void on(vec3 c,float a){O=vec4(c*a+O.rgb*(1.-a),a+O.a*(1.-a));}
float under(float d,float w){return 1.-smoothstep(w-px*.6,w+px*.6,d);}   /* nearer than w */
float seg(vec2 p,vec2 a,vec2 b){vec2 e=b-a,w=p-a;return length(w-e*clamp(dot(w,e)/max(dot(e,e),1e-4),0.,1.));}
float poly(vec2 p){float d=1e9,s=1.;for(int i=0,j=23;i<24;j=i,i++){vec2 e=HEAD[j]-HEAD[i],w=p-HEAD[i],b=w-e*clamp(dot(w,e)/max(dot(e,e),1e-5),0.,1.);d=min(d,dot(b,b));bvec3 c=bvec3(p.y>=HEAD[i].y,p.y<HEAD[j].y,e.x*w.y>e.y*w.x);if(all(c)||all(not(c)))s=-s;}return s*sqrt(d);}
/* the point of an ellipse that is nearest, as the cosine and the sine of its angle */
vec2 foot(vec2 p,vec2 r){vec2 q=abs(p),t=vec2(.7071);for(int i=0;i<4;i++){vec2 e=vec2(r.x*r.x-r.y*r.y,r.y*r.y-r.x*r.x)*t*t*t/r,a=r*t-e,b=q-e;t=clamp((b*length(a)/max(length(b),1e-4)+e)/r,0.,1.);t/=length(t);}return t*vec2(p.x<0.?-1.:1.,p.y<0.?-1.:1.);}
float along(float u){float x=clamp(u,0.,.9999)*32.;int i=int(x);return mix(ARC[i],ARC[i+1],x-float(i));}
/* A1: the ring, its middle and half axes. A2: at which angle the tail is, how much of the ring it fills, half of how thick it is, how far it is there.
   It is seen a little from above, as the ring is: its back is always on the upper side */
void serpent(vec2 q){
 vec2 v=q-A1.xy,cs=foot(v,A1.zw),w=v-cs*A1.zw,nr=normalize(cs*A1.wz);float d=length(w),h=dot(w,nr),u=fract((atan(cs.y,cs.x)-A2.x)/6.2831853),s=along(u),all=ARC[32],W=A2.z*mix(.86,1.14,.5+.5*cs.y)*pow(clamp(s/(along(A2.y)*.45),0.,1.),.58);bool body=u<A2.y;
 /* what is still missing of the ring is measured out */
 if(!body){float st=all/60.,k=floor(s/st+.5);on(P,.85*(1.-smoothstep(4.,9.,d)));on(B,max(under(d,.9),under(abs(s-k*st),.6)*step(1.,h)*under(h,mod(k,5.)<.5?12.:6.5)));}
 else if(d<W+8.){
  float g=asin(clamp(h/max(W,.1),-1.,1.))-asin(clamp(-nr.y*.8,-1.,1.)),aw=.7*px/max(W,1.),z=abs(fract(s/(A2.z*3.4))-.5)*4.-1.,sp=max(A2.z*.5,5.5);vec2 e=vec2(s/sp+g*1.35,s/sp-g*1.35);e=abs(fract(e)-.5);
  on(P,1.-smoothstep(W+2.,W+6.5,d));on(B,under(d,W));if(d<W){
   on(I,.5*(1.-smoothstep(.05,.05+1.4*px/sp,min(e.x,e.y))));                     /* scales */
   on(K,1.-smoothstep(-aw,aw,abs(g-.36*z)-.27));                                /* the band down its back, of an adder */
   float by=smoothstep(1.25-aw,1.25+aw,abs(g));on(L,by);on(I,by*.8*under(abs(fract(s/(A2.z*.42))-.5)*A2.z*.42,.55));   /* the plates of its belly */
   on(I,1.-under(d,W-max(1.3,W*.1)));}}
 vec2 e=q-NECK.xy;float x=dot(e,NECK.zw),H=length(HEAD[8]-NECK.xy);if(dot(e,e)<H*H*2.4){
  float dp=poly(q),t=min(seg(q,TONGUE[0],TONGUE[1]),min(seg(q,TONGUE[1],TONGUE[2]),seg(q,TONGUE[1],TONGUE[3])));
  on(P,(1.-smoothstep(2.,6.5,min(dp,t)))*step(0.,x));on(I,under(t,.9));on(B,under(dp,0.));if(dp<0.){on(I,1.-smoothstep(.07,.09,x/H));on(L,smoothstep(.07,.09,x/H)*(1.-smoothstep(.15,.17,x/H)));on(I,under(seg(q,CHEEK.xy,CHEEK.zw),H*.028));on(I,under(-dp,max(1.4,H*.03))*step(H*.06,x));}
  for(int i=0;i<2;i++)if(EYES[i].z>.3){float r=length(q-EYES[i].xy);on(I,under(r,EYES[i].z+1.2));on(L,under(r,EYES[i].z));on(I,under(abs(dot(q-EYES[i].xy,NECK.zw)),EYES[i].z*.24)*under(r,EYES[i].z));}}
 O*=step(h1(floor(q/6.)+7.)*.96+.02,A2.w);}
/* strokes that fly from a blow, from the edge of an ellipse outward; t: how far it is over */
void burst(vec2 v,vec2 r,float t){float a=(atan(v.y/r.y,v.x/r.x)/6.2831853+.5)*19.,i=floor(a),z=h1(vec2(i,3.1)),e=length(v/r),w=abs(a-i-.3-.4*z)/19.*6.2831853*length(v),r0=1.06+t*(.24+.3*z),r1=r0+(.12+.4*h1(vec2(i,8.7)))*(1.-t);if(t<1.)on(B,under(w,1.5*(1.-t)+.3)*step(r0,e)*step(e,r1));}
/* Two plates that are out of register, and the mark that shows it. A1: the two fingertips. A2: how long it has been held, 0..1, and how far what passes from one to the other has got */
void hands(vec2 q){
 vec2 ab=A1.zw-A1.xy,v=q-(A1.xy+A1.zw)*.5;float l=length(ab);vec2 f=ab/max(l,1.),n=vec2(-f.y,f.x);float x=dot(v,f),y=dot(v,n),r=clamp(l*.16,0.,12.),e=l*.5-7.,d=length(v);
 if(r>2.){
  on(P,.9*(1.-smoothstep(3.,8.,min(seg(v,-f*e,f*e),min(abs(d-r),seg(v,-n*(r+9.),n*(r+9.)))))));
  on(B,max(under(abs(y),.8)*under(abs(x),e)*step(r+3.,abs(x))*step(fract((x+A2.y)/12.),.6),under(min(seg(v,f*e-(f+n)*6.,f*e+(f+n)*6.),seg(v,-f*e-(f+n)*6.,-f*e+(f+n)*6.)),.8)));
  on(B,max(under(abs(d-r),.8),max(under(abs(x),.8)*under(abs(y),r+9.),under(abs(y),.8)*under(abs(x),r+9.))));on(B,under(d,r*sqrt(A2.x)));}
 O*=step(h1(floor(q/6.)+7.)*.96+.02,PRESENT);}
void main(){vec2 q=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y)/D;px=1./D;O=vec4(0.);float turn=step(h1(floor(q/7.)+3.)*.94+.03,NIGHT);P=mix(PAPER*.93,NPAPER,turn);B=mix(ACC,NACC,turn);I=mix(INKC,NPAPER,turn);L=mix(vec3(.97,.965,.94),NINK,turn);K=mix(INKC,mix(NPAPER,NACC,.36),turn);
 if(KIND==0)serpent(q);else if(KIND==1)hands(q);else burst(q-A1.xy,A1.zw,A2.x);if(O.a<=0.)discard;}
`;
/* the same stair in the flow of a page, on a canvas of its own: white and ink on the sheet, and nothing round it */
const PAGE = `
const float WIDER=.002,LN=.05,RD=.01,SHEET=1.;float P0=4.,ST=6.,GO=1.;
float bulge(int n,vec2 w){return min(1.,wide(w*D))*K;}
float near(int n,vec2 w){return min(1.,wide(w*D)*1.6);}
vec2 pic(int n,vec2 w,float r,float i){
 vec2 u=at(w*D),z=R*(1.-M)/D,e=min(u,1.-u)*z;w+=(clamp(u,.03,.97)-u)*z;   /* (the edge is not looked at, as in the well) */
 float o=clamp(length((u-EY)*z)/max(z.x,z.y)*1.2+(r-.5)*.24,0.,1.),go=smoothstep(.4+o*.4,.6+o*.4,K),m=map(w*D),b=wide(w*D),l=clamp((m+(m-b)*mix(.7,.4,LG))*mix(1.05,1.15,LG),0.,1.);l*=mix(1.14,.95,l);
 GO=go;
 return vec2(l*(go<.02?1.:mix(.35,1.,go)),step(o*.4+.005,K)*step(r*mix(.2,.1,LG)+.015,near(n,w)+m*.4)*step(r*mix(62.,24.,LG)-6.,min(e.x,e.y*1.3)));}
`;
const PAGE_MAIN = `
vec4 plate(vec2 p){vec2 q=p/D,z=R*(1.-M)/D;P0=clamp(min(z.x,z.y)/122.,2.7,4.4);ST=P0*1.52;
 q+=(vec2(n1(q*.06+T*7.1),n1(q*.06+31.+T*7.1))-.5)*.9;
 vec2 o=(P/D-z*.5)/max(z.x,z.y)*step(0.,P.x)*step(P.x,R.x)*step(0.,P.y)*step(P.y,R.y),c=R/D*.5+(EY-.5)*vec2(min(z.x,z.y*IA.x/IA.y),min(z.y,z.x*IA.y/IA.x));
 float l,g;vec4 s;vec4 a=stair(0,q,vec4(c,o*.34),T*.3,l,s,g);
 float turn=step(h1(vec2(s.x,floor(s.y/9.)))*.94+.03,NIGHT);vec3 wt=mix(vec3(.86,.855,.835),vec3(.985,.98,.955),smoothstep(.2,.6,l));
 vec3 day=mix(vec3(.043,.039,.047),mix(wt,ACC,a.w),a.x),ngt=mix(vec3(.027,.027,.031),mix(vec3(.87,.86,.82),ACC,a.w),g);
 return vec4(mix(day,ngt,turn),max(max(a.x,a.y)*(1.-turn*.35),turn*g)*a.z);}
`;
const Well = (() => {
  let G = null, gl = null, P = null, M = null, layer = null, none = null, cut = {}, fall = 0, speed = 0, flow = 0, shown = false, fast = [], slow = [];
  /* How each picture is taken; where there are two values the second is for the site's crop for a screen that stands.
       at     where the bottom of the well is: in what the gesture is about, and never in a face. The turns of the stair go out from there, and so does the ink
       reach  how far the ink has got before anything is done, and when all of it is: the rest still stands in pencil. (What the serpent gains the woman loses)
       gain   how light it is, before and after, where the site's own measure is not that of a stair
       lit    what of it has to be seen before anything else: the middle and the half axes of an ellipse. Outside of it the light is held back
       dark   where nothing of the page is seen through it, however little there is: an ellipse too
       fine   how small the steps are, for what is small in it
       hard   how much the half-tones it comes with are held back
       close  how much larger it is laid than the site lays it, and which place of it stays where it was
       tall   the same on a narrow screen, where that place is at the left edge
       who    where in it he is who was cut from it once more (see carve) */
  const TAKE = {
    ouroboros: { at: [[0.355, 0.119], [0.483, 0.098]], reach: [1, 0.38], gain: [1.2, 1.2] }, hands: { at: [[0.5, 0.5]] }, scholar: { at: [[0.44, 0.27]], reach: [0.6, 1], gain: [0.95, 1.4], fine: 0.88, tall: [1, 0.13] },
    tablet: { at: [[0.84, 0.63]], reach: [0.52, 1], fine: 0.78 }, fortune: { at: [[0.5, 0.516]], reach: [0.76, 1], lit: [[0.5, 0.516, 0.4, 0.42]], dark: [[0.5, 0.516, 0.42, 0.44]] }, veil: { at: [[0.5, 0.17]], reach: [0.86, 1], dark: [[0.52, 0.48, 0.3, 0.4]] },
    alchemist: { at: [[0.672, 0.571], [0.686, 0.649]], reach: [0.66, 1], gain: [1.15, 1.05], fine: 0.76, hard: 0.6, tall: [1.45, 0.27], lit: [[0.57, 0.72, 0.27, 0.36], [0.585, 0.78, 0.27, 0.3]], dark: [[0.57, 0.72, 0.44, 0.59], [0.585, 0.78, 0.44, 0.5]], close: [1.26, 0.62, 0.95], who: [[0.31712, 0.36585, 0.57082, 0.65854], [0.34483, 0.49057, 0.54767, 0.50943]] }, sky: { at: [[0.1, 0.42]], fine: 0.7, tall: [1.7, 0.015], lit: [[0.2, 0.55, 0.42, 0.62]], dark: [[0.63, 0.4, 0.32, 0.36]], who: [[0.03125, 0.57143, 0.44196, 0.42857]] }, ending: { at: [[0.5, 0.5]] },
  };
  const TOP = -836, T = Math.PI * 2;
  const beat = U.held(9), quick = U.held(14), planned = U.mover(0, 900), shut = U.mover(0, 420), whole = (q) => q.kind === 'chamber' || q.kind === 'viewer', rooms = () => V.pictures.filter((q) => whole(q) && q.k > 0.002), wide = (q) => q.img.naturalWidth || q.img.width, high = (q) => q.img.naturalHeight || q.img.height;
  /* a picture opened in the forum is down there too: one lets go of the rail, and is back on the gallery when it is closed */
  const seen = () => V.pictures.some((q) => q.kind === 'viewer' && q.going >= 0), down = (S) => S.route === 'descent' || seen(), place = (S) => ((S.route === 'descent' && (S.chamber || rooms().length)) || seen() ? 'front' : null);
  let aim = [0.5, 0.5], from = [0.5, 0.5], at = '', tm = 1, of = '', had = 0, blow = -9, lent = 0, was = 0, carved = null;
  /* What is written on the stone, and who kneels before the flask and at the edge of the sky, is too small in the site's pictures, or too dark or too light, to be told from them. All three
     are cut from the same originals, and fetched as soon as somebody stands at the door */
  const carve = () => carved || (carved = ((g) => Promise.all([['stone', asset('tablet.webp')], ['alchemist', asset('alchemist.webp')], ['sky', asset('man.webp')]].map(([k, src]) => U.bitmap(src).then((im) => { if (g !== G || gl.isContextLost()) return; cut[k] = G.tex(0, 0, { src: im, mip: true }); fast = []; }, () => {}))))(G));
  const lies = (q) => { const b = q.box, { tall, close } = how(q), up = V.S.phone && V.S.h >= V.S.w, l = up ? tall : close; if (!l) return b; const w = b.w * l[0], h = b.h * l[0]; return up ? { x: -l[1] * w, y: b.y + (b.h - h) / 2, w, h } : { x: b.x + (b.w - w) * l[1], y: b.y + (b.h - h) * l[2], w, h }; },
    /* (the plates of the book are small: by night, when only the steps are lit, one sees who is in them once their half-tones are held back) */
    how = (q) => TAKE[q.ch] || (q.kind === 'leaf' ? { hard: 0.7 * V.S.night } : {}), goes = (q, r) => U.lerp(...r, q.led || 0),
    /* where a point of a picture is on the page */
    point = (q, u, v) => { const b = lies(q); return [b.x + b.w * u, b.y + b.h * v]; }, cropped = (q, l) => l && (l[wide(q) < 1.1 * high(q) ? 1 : 0] || l[0]), focus = (q) => (q.kind === 'viewer' ? q.focus : cropped(q, how(q).at));
  const spot = (S) => { const q = V.pictures.find((p) => whole(p) && p.going >= 0), f = q && focus(q); if (!f) return null; const [x, y] = point(q, ...f); return [x / S.w, y / S.h]; };
  /* the ring that is over her head and the serpent lies on: its middle, and how far it is to its side and up. The hand of the hint goes round it a little further out, so that it covers nothing of it */
  const ring = (q) => { const s = q.box.w / wide(q); return [q.box.x + 227 * s, q.box.y + 43 * s, 184 * s, 33 * s * (V.S.phone ? 1.6 : 1.15)]; }, asked = (q, u, v) => { if (q.ch !== 'ouroboros') return point(q, u, v); const [x, y, a, b] = ring(q); return [x, y, a + 30, b + 30]; };
  const inked = (q) => { const r = how(q).reach; return q.k * (r ? U.clamp(goes(q, r) + 0.06 * lent) : 1); };
  const program = () => { P = P || G.prog(V.VS, WELL + STAIR + WELL_MAIN); M = M || G.prog(V.VS, MARK); }, other = (a, b) => a.length !== b.length || a.some((v, i) => Math.abs(v - b[i]) > 0.05);
  const fit = ({ W, H }) => { if (layer && layer.w === W && layer.h === H) return; if (layer) { gl.deleteTexture(layer.t); gl.deleteFramebuffer(layer.f); } const t = G.tex(W, H, { nearest: true }); layer = { w: W, h: H, t, f: G.fbo(t) }; fast = []; };

  /* The head of the serpent, once round from the top of its neck over the snout and back under the jaw: from the side, and from above, where it goes away from us or comes. Its length is 1 */
  const SIDE = [0, 0.18, 0.1, 0.2, 0.21, 0.285, 0.33, 0.335, 0.47, 0.33, 0.6, 0.285, 0.76, 0.215, 0.91, 0.155, 1, 0.075, 0.995, 0.005, 0.9, -0.02, 0.72, -0.02, 0.5, -0.045, 0.3, -0.075, 0.5, -0.085, 0.72, -0.065, 0.88, -0.05, 0.925, -0.085, 0.86, -0.14, 0.68, -0.19, 0.48, -0.225, 0.3, -0.245, 0.13, -0.205, 0, -0.18];
  const ABOVE = [0, 0.18, 0.1, 0.185, 0.22, 0.28, 0.34, 0.335, 0.48, 0.325, 0.62, 0.265, 0.76, 0.2, 0.9, 0.135, 1, 0, 0.985, -0.055, 0.95, -0.1, 0.9, -0.135, 0.83, -0.17, 0.76, -0.2, 0.69, -0.235, 0.62, -0.265, 0.55, -0.3, 0.48, -0.325, 0.41, -0.335, 0.34, -0.335, 0.28, -0.32, 0.22, -0.28, 0.1, -0.185, 0, -0.18];
  /* Its tail stays where one sees it best, in front; the head goes round after it, and at the end has it */
  function serpent(S, q, t, u) {
    const o = ring(q), c = o.slice(0, 2), r = o.slice(2), w = U.clamp(r[0] * 0.038, 7.5, 16), g = q.led || 0, a0 = T / 4 + 0.03 * Math.sin(t * 1.3), on = (a) => [c[0] + r[0] * Math.cos(a), c[1] + r[1] * Math.sin(a)], arc = [0];
    for (let i = 0; i < 32; i++) { let l = arc[i]; for (let j = 0; j < 4; j++) { const a = on(a0 + (i + j / 4) / 32 * T), b = on(a0 + (i + (j + 1) / 4) / 32 * T); l += Math.hypot(b[0] - a[0], b[1] - a[1]); } arc.push(l); }
    const u1 = U.lerp(0.42, 1 - 2.7 * w / (T * r[0]), g) + (0.004 * Math.sin(t * 0.9) + 0.03 * lent) * (1 - g), a = a0 + u1 * T, [x, y] = on(a), v = [-r[0] * Math.sin(a), r[1] * Math.cos(a)], l = Math.hypot(...v), d = [v[0] / l, v[1] / l];
    /* (its back is always up; the ring lies flat, so what points away from us is short) */
    const up = d[0] < 0 ? -1 : 1, m = U.smooth(0.3, 0.75, Math.abs(d[0])), B = 5.55 * w * (1 + 0.14 * Math.sin(a)), A = B * U.lerp(1, 1 / Math.hypot(d[0], d[1] * r[0] / r[1]), 0.55), to = (X, Y) => [x + d[0] * X * A + d[1] * up * Y * B, y + d[1] * X * A - d[0] * up * Y * B];
    const open = (0.13 + 0.05 * Math.sin(t * 1.7) * (1 - g) + 0.6 * U.smooth(0.8, 0.97, g)) * (1 - 0.85 * shut.v) * m, head = [];
    for (let i = 0; i < 24; i++) { const X = U.lerp(ABOVE[i * 2], SIDE[i * 2], m) - 0.3, Y = U.lerp(ABOVE[i * 2 + 1], SIDE[i * 2 + 1], m) + 0.075, o = open * (i > 3 && i < 13 ? 0.35 : i > 13 && i < 21 ? -0.65 : 0); head.push(...to(0.3 + X * Math.cos(o) - Y * Math.sin(o), X * Math.sin(o) + Y * Math.cos(o) - 0.075)); }
    const f = g > 0.86 ? 0 : 0.55 + 0.45 * Math.abs(Math.sin(t * 2.1)), k = -0.02 * m; gl.uniform4f(u.A1, ...c, ...r); gl.uniform4f(u.A2, a0, u1, w, U.smooth(0.04, 0.7, q.k)); gl.uniform1fv(u.ARC, arc); gl.uniform4f(u.NECK, x, y, ...d); gl.uniform2fv(u.HEAD, head);
    gl.uniform2fv(u.TONGUE, [...to(0.88, 0.02 * m), ...to(0.94 + 0.24 * f, k), ...to(0.94 + 0.42 * f, k + 0.09 * f), ...to(0.94 + 0.42 * f, k - 0.09 * f)]); gl.uniform4f(u.CHEEK, ...to(0.45, 0.1 * m), ...to(0.06, 0.05 * m));
    gl.uniform4fv(u.EYES, [...to(0.6, U.lerp(0.2, 0.135, m)), B * U.lerp(0.05, 0.078, m), 0, ...to(0.6, -0.2), B * 0.05 * (1 - m), 0]); return [c[0] - r[0] - B, c[1] - r[1] - B, c[0] + r[0] + B, c[1] + r[1] + B];
  }
  /* the tips of the two fingers: a hair beside the middle of either half, the gap being the middle of both */
  const fingers = (l) => l.slice(0, 2).flatMap((q, i) => { const k = q.box.w / wide(q), e = (i ? 1 : -1) * k; return [q.box.x + q.box.w / 2 + e * (wide(q) > 700 ? 1 : 4.1), q.box.y + q.box.h / 2 - e * (wide(q) > 700 ? 0.9 : 3.7)]; });
  /* the stone that is written on, and where a blow lands: its middle and how far it is to its edge */
  const part = (q, u, v, w, h) => { const b = lies(q); return [b.x + b.w * u, b.y + b.h * v, b.w * w, b.h * h]; }, stone = (q) => part(q, 0.717, 0.534, 0.247, 0.192);
  function struck(l) {
    const q = l[0]; if (q.ch === 'tablet') { const [x, y, w, h] = stone(q); return [x + w / 2, y + h / 2, w / 2 + 8, h / 2 + 8]; }
    if (q.ch === 'alchemist') { const k = 34 * lies(q).w / wide(q); return [...point(q, ...focus(q)), k, k]; }
    const [x, y, a, b] = ring(q); return q.ch === 'hands' ? [...fingers(l).slice(0, 2), 24, 24] : [x, y + b, a / 6 + 24, a / 8 + 14];
  }
  return {
    place, asked,
    /* falling: slowly while there is something to look at, and fast from one thing to the next */
    step(S, dt) {
      const l = rooms(), root = S.chamber && V.find('.chamber-root')[0], done = (root && +root.dataset.progress) || 0; if (!down(S) && !l.length) fall = 0; if (S.route === 'descent' && G) carve();
      l.forEach((q) => { if (q.kind !== 'chamber') return; q.ch = q.ch || S.chamber; if (q.ch === S.chamber && q.going >= 0) q.led = S.gesture; }); planned.at(place(S) ? 1 : 0, dt); lent = U.lerp(lent, S.ghost && S.ghost.down ? 1 : 0, Math.min(1, dt * 4));
      /* a blow: the stone's and the flask's fall one by one; two hands touch, and jaws close, once */
      const hit = /tablet|alchemist/.test(S.chamber) ? done : /hands|ouroboros/.test(S.chamber) && S.gesture > 0.999 ? 1 : 0; if (of !== S.chamber) { of = S.chamber; had = hit; } if (hit > had) blow = S.t; had = hit; shut.at(S.chamber === 'ouroboros' && hit ? 1 : 0, dt);
      const k = l.length ? Math.min(...l.map((q) => q.k)) : 1, want = !down(S) ? 0 : 0.35 + 34 * Math.pow(U.clamp(1 - k), 1.5); speed = U.lerp(speed, want, Math.min(1, dt * 5)); fall += speed * dt; flow += (0.3 + speed * 0.16) * dt;
      const p = spot(S), is = S.chamber || (S.route === 'forum' ? 'viewer' : ''); if (p) { if (at !== is) { at = is; from = aim.slice(); tm = V.hold || V.fresh ? 1 : 0; } tm = Math.min(1, tm + dt / 2.2); const e = U.MJ(tm); aim = [0, 1].map((i) => U.lerp(from[i], p[i], e)); }
    },
    /* the well repeats: how much of it has gone by for good */
    turns: () => fall - fall % PIT,
    pose(wide) { const y = TOP - (fall % PIT); return { eye: [0, y, 0], look: [0, y - 100, 0], fov: wide ? 0.98 : 1.16, shift: [aim[0] * 2 - 1, 1 - aim[1] * 2], laps: Math.floor(fall / PIT), lap: [0, PIT, 0] }; },
    /* somebody, further down than we are, and what fell with them */
    down(q, S, p) {
      const t = Math.floor(S.t * 9) / 9, y = p.eye[1] - 46 - Math.sin(t * 0.21) * 3, x = p.eye[0] - 12.4 + Math.sin(t * 0.13) * 1.2, z = p.eye[2] + 5.6 + Math.cos(t * 0.17), a = t * 0.16 + 0.7, k = 1.5, at = (u, v, h) => [x + (Math.cos(a) * u - Math.sin(a) * v) * k, y + (h || 0) * k, z + (Math.sin(a) * u + Math.cos(a) * v) * k], b = (c, d, w) => q.beam(at(...c), at(...d), w * k, w * k, S.night > 0.5 ? 9 : 6, 0.4), f = Math.sin(t * 1.1) * 0.12;
      b([0, -0.42], [0, 0.3], 0.36); b([0, 0.42, 0.05], [0, 0.66, 0.05], 0.22); b([0.16, 0.26], [0.78, 0.5 + f, 0.25], 0.12); b([-0.16, 0.26], [-0.8, 0.42 - f, 0.2], 0.12); b([0.1, -0.4], [0.42, -1.2 + f, 0.2], 0.15); b([-0.1, -0.4], [-0.3, -1.26 - f, 0.3], 0.15);
      for (let i = 0; i < 9; i++) { const r = A.rng(70 + i * 7), d = 22 + r() * 40, e = r() * 6.28, m = 11 + r() * 9, w = t * (r() - 0.5) * 0.5 + r() * 6, h = 0.12 + r() * 0.5; q.box(p.eye[0] + Math.cos(e) * m * d / 40, p.eye[1] - d - Math.sin(t * 0.3 + i) * 1.5, p.eye[2] + Math.sin(e) * m * d / 40, h, h * 0.4, h * (1 + r() * 4), i % 3 ? 1 : 0, [Math.sin(w / 2) * 0.5, Math.sin(w / 2) * 0.86, 0, Math.cos(w / 2)], 0.3 + i * 0.01); }
    },
    /* ---------- the stair, on a sheet of its own ---------- */
    setup(g) { G = g; gl = g.gl; P = M = layer = carved = null; cut = {}; none = G.tex(1, 1); fast = []; },
    *later(w) { program(); yield carve(); yield G.compiled; fit(w.sheet); G.warm(P); yield 0; G.warm(M); yield 0; },
    /* It is drawn again on every frame on which a picture comes or goes, the well leans another way or one falls fast, and nine times a second for
       what only runs on slowly in it (a little oftener while somebody does something to it). True if the page has to be shown anew */
    stir(S, { D, W, H, view }) {
      const l = rooms().slice(0, 2), leaves = V.pictures.filter((q) => q.kind === 'leaf' && q.k > 0.002), had = shown, snake = l[1] && l[1].ch === 'ouroboros' ? l.pop() : null; shown = l.length + leaves.length > 0; if (!shown) { fast = []; return had; }
      const F = S.h / 2 / Math.tan(view.pose.fov / 2), m = view.vp, ey = view.pose.eye[1], see = (y) => { const c = [0, 1, 3].map((i) => m[4 + i] * y + m[12 + i]); return [(c[0] / c[2] * 0.5 + 0.5) * S.w, (0.5 - c[1] / c[2] * 0.5) * S.h]; }, c0 = see(ey - 1e5), c1 = see(ey - 40), off = [0, 1].map((i) => U.clamp((c0[i] - c1[i]) / (30 * F / 40), -0.6, 0.6));
      const t = Math.floor(S.t * 4.5) / 4.5, led = l.length ? l[0].led || 0 : 0, hit = U.clamp((S.t - blow) / 0.7), now = Math.abs(led - was) > 1e-3 || hit < 1 || (shut.v > 0 && shut.v < 1), due = (now ? quick : beat)(S.now), z = V.words().concat(Paper.marks()).slice(0, 8).flatMap((q) => [q.left + q.width / 2, q.top + q.height / 2, q.width / 2 + 10, q.height / 2 + 8]);
      const f = [W, H, D * 1e3, S.night * 50, flow, ...z, ...(l.length ? [c0[0] / 4, c0[1] / 4, off[0] * 40, off[1] * 40] : []), ...(leaves.length ? [S.ptr.sx / S.w * 12, S.ptr.sy / S.h * 12] : [])], s = [t, S.t, led * 400, hit * 20, shut.v * 20, lent * 20]; for (const q of l.concat(snake || [], leaves)) { f.push(q.id * 1e3, q.k * 500, q.box.x, q.box.y, q.box.w, q.box.h); s.push(q.version, q.gain * 50, q.erosion * 50); }
      if (!other(f, fast) && !(due && other(s, slow))) return false; fit({ W, H }); fast = f; slow = s; was = led; program();
      /* (least: how close the turns of a stair may lie on a sheet as fine as this one) */
      const k = LOOK, least = U.clamp(4.4 / D, 2.2, 2.9), begin = (q) => { const u = q.use().u; [['PAPER', k.paper], ['INKC', k.ink], ['ACC', k.accent], ['NPAPER', k.nightPaper], ['NINK', k.nightInk], ['NACC', k.nightAccent]].forEach(([n, c]) => gl.uniform3fv(u[n], c)); gl.uniform2f(u.R, W, H); gl.uniform1f(u.D, D); gl.uniform1f(u.T, t % 9); gl.uniform1f(u.NIGHT, S.night); return u; };
      const only = (x0, y0, x1, y1) => { const X = Math.max(0, Math.floor(x0 * D)), Y = Math.max(0, Math.floor(H - y1 * D)); gl.scissor(X, Y, Math.max(0, Math.min(W, Math.ceil(x1 * D)) - X), Math.max(0, Math.min(H, Math.ceil(H - y0 * D)) - Y)); };
      gl.bindFramebuffer(gl.FRAMEBUFFER, layer.f); gl.viewport(0, 0, W, H); gl.disable(gl.SCISSOR_TEST); gl.disable(gl.DEPTH_TEST); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      let u = begin(P); gl.uniform1f(u.WIDER, 0.002); gl.uniform1f(u.LN, 0.06); gl.uniform1f(u.RD, 0.01); gl.uniform1i(u.ZN, z.length / 4); if (z.length) gl.uniform4fv(u.CZ, z); G.bind(u.CUT, 2, cut.stone || none); const plain = () => { ['SLAB', 'HIM', 'LIT', 'DARK', 'FLARE'].forEach((k) => gl.uniform4f(u[k], 0, 0, 0, 0)); }; plain();
      const lay = (set, eyes, lean, pitch, run, soft) => {
        [0, 1].forEach((i) => { const q = set[i], b = q ? lies(q) : { x: 0, y: 0, w: 1, h: 1 }, e = eyes[i] || eyes[0], { gain, hard } = q ? how(q) : {}; if (q) G.picture(q, i, { mono: true }); gl.uniform1i(u['PT' + i], q ? i : 0);
          gl.uniform4f(u['PB[' + i + ']'], b.x, b.y, b.w, b.h); gl.uniform4f(u['PA[' + i + ']'], q ? inked(q) : 0, gain ? goes(q, gain) : q ? q.gain : 0, q && !gain ? U.clamp((q.erosion - 0.5) * 0.9) : 0, hard || 0); gl.uniform4f(u['CA[' + i + ']'], e[0], e[1], lean[0], lean[1]); });
        gl.uniform1f(u.P0, pitch); gl.uniform1f(u.ST, pitch * 1.52); gl.uniform1f(u.TWO, set[1] ? 1 : 0); gl.uniform1f(u.FLOW, run % 4096); gl.uniform1f(u.SF, soft); gl.uniform1f(u.RIM, set[0].kind === 'chamber' ? 0 : 0.03); G.full();
      };
      if (l.length) {
        const q = l[0], b = l[1] && l[1].box, g = lies(q), r = how(q), who = cropped(q, r.who), him = who && cut[q.ch];
        [[u.LIT, r.lit], [u.DARK, r.dark]].forEach(([to, e]) => { if (e) { const [x, y, w, h] = cropped(q, e); gl.uniform4f(to, ...point(q, x, y), g.w * w, g.h * h); } });
        G.bind(u.MAN, 3, him || none); if (him) gl.uniform4f(u.HIM, ...part(q, ...who));
        if (hit < 1 && q.ch === 'alchemist') gl.uniform4f(u.FLARE, ...point(q, ...focus(q)), g.h * U.lerp(0.4, 0.7, hit), Math.pow(1 - hit, 1.4));
        if (cut.stone && q.ch === 'tablet') { const j = hit < 0.5 ? (0.5 - hit) * 11 : 0, n = A.rng(Math.floor(S.t * 14) + 3), [x, y, w, h] = stone(q); gl.uniform4f(u.SLAB, x + (n() - 0.5) * j, y + (n() - 0.5) * j, w, h); gl.uniform1f(u.TOLD, U.lerp(0.125, 1.01, led)); }
        lay(l, [c0, b ? [b.x + b.w * 0.515, b.y + b.h * 0.503] : c0], off, Math.max(least, (S.phone ? 3.2 : 4.6) * (r.fine || 1)), flow, 0.5); plain();
      }
      /* on the page of the book: a well of its own, that leans as one leans over it */
      const lean = [(S.ptr.sx / S.w - 0.5) * 0.3 + Math.sin(S.t * 0.11) * 0.03, (S.ptr.sy / S.h - 0.5) * 0.3]; gl.enable(gl.SCISSOR_TEST);
      leaves.forEach((q) => { const f = q.focus, b = q.box, x = Math.max(48, b.w * 0.09), y = Math.max(48, b.h * 0.09); only(b.x - x, b.y - y, b.x + b.w + x, b.y + b.h + y); lay([q], [[b.x + b.w * f[0], b.y + b.h * f[1]]], lean, U.clamp(Math.min(b.w, b.h) / 128, least, 4.4), S.t * 0.35 + (1 - q.k) * 14, 1.15); });
      /* over the pictures the pencil: what somebody has to do something about */
      const hands = l[1] && l[0].ch === 'hands'; if (snake || hands || (hit < 1 && l.length)) {
        u = begin(M); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.uniform1f(u.PRESENT, U.smooth(0.3, 0.9, l[0].k));
        if (snake) { gl.uniform1i(u.KIND, 0); only(...serpent(S, snake, t, u)); G.full(); }
        if (hands) { const p = fingers(l), x = (p[0] + p[2]) / 2, y = (p[1] + p[3]) / 2, r = Math.abs(p[2] - p[0]) / 2 + 24; gl.uniform1i(u.KIND, 1); gl.uniform4f(u.A1, ...p); gl.uniform4f(u.A2, U.clamp(led + 0.3 * lent), Math.floor(S.t * 9) * (2 + 3 * led) % 12, 0, 0); only(x - r, y - r, x + r, y + r); G.full(); }
        if (hit < 1) { const [x, y, a, b] = struck(l); gl.uniform1i(u.KIND, 2); gl.uniform4f(u.A1, x, y, a, b); gl.uniform4f(u.A2, hit, 0, 0, 0); only(x - a * 2.4, y - b * 2.4, x + a * 2.4, y + b * 2.4); G.full(); }
      }
      gl.disable(gl.SCISSOR_TEST); gl.disable(gl.BLEND); return true;
    },
    /* and how that lies over the drawing. While somebody stands before a picture what is behind it stays as it was planned, so that nothing in it is as loud as the picture: its edges in
       pencil, its masses a little darker than the paper, and no ink. LAID: whether there is a picture, PLANNED: how far the ink has gone from the rest. GRAIN are the sheet's own
       noises, that say at which place of it the eye has already turned */
    LAY: `uniform sampler2D WALL,GRAIN;uniform float LAID,PLANNED;
vec3 lay(vec2 p,vec4 c,float z){vec3 s=c.rgb;
 if(PLANNED>0.){float y=dot(s,vec3(.3,.59,.11)),e=smoothstep(.42,.58,NIGHT*1.3+(texelFetch(GRAIN,ivec2(gl_FragCoord.xy),0).b-.5)*.6-.15);
  s=mix(s,mix(mix(PAPER*mix(.77,.88,smoothstep(.05,.85,y)),mix(PAPER*.8,ACC,.7),clamp((abs(dFdx(y))+abs(dFdy(y)))*.7,0.,.46)),NPAPER+NACC*.42*smoothstep(.03,.8,y),e),PLANNED);}
 if(LAID<.5)return s;vec4 w=texelFetch(WALL,ivec2(gl_FragCoord.xy),0);return w.rgb+s*(1.-w.a);}`,
    laid(gl, u) { const is = shown && layer; gl.uniform1f(u.LAID, is ? 1 : 0); gl.uniform1f(u.PLANNED, planned.v); gl.uniform1i(u.GRAIN, 5); G.bind(u.WALL, 7, is ? layer.t : none); },
  };
})();
