/* What the graphics card is told. First the tone of everything, as a photograph would have it: how light it is by day, how much of the visitor's lamp falls on it, and how much of the faint light that is
   everywhere by night; beside it, how the cloth is turned at each point, because what is thrown or printed on it bends with its folds. Then the print: that tone against the grain, once, with two inks */
const HEAD = '#version 300 es\nprecision highp float;precision highp int;precision highp sampler2D;precision highp sampler2DShadow;\n';
const NOISE = 'float h(ivec2 p){uint v=uint(p.x*7349+p.y*9151+77);v=v*747796405u+2891336453u;v=((v>>((v>>28u)+4u))^v)*277803737u;return float((v>>22u)^v)/4294967296.;}\n';
/* what stands out behind the cloth: for each its middle on the cloth (across, up), its size, how much it is there; its cell in the picture of heights; its turn, and where the cloth lies flat over it */
const RELIEF = (n) => !n ? '' : `
uniform sampler2D REL;uniform vec4 RB[${n}],RC[${n}],RT[${n}];
bool rel(vec3 p,int i,out vec4 e,out float k){vec2 q=(p.xz-RB[i].xy)/RB[i].z;q=vec2(q.x*RT[i].x+q.y*RT[i].y,q.x*RT[i].y-q.y*RT[i].x)+.5;k=RB[i].w;if(k<=0.||any(lessThan(q,vec2(0.)))||any(greaterThan(q,vec2(1.))))return false;e=textureLod(REL,RC[i].xy+q*RC[i].zw,0.);
  e.xy=vec2(e.x*RT[i].x+e.y*RT[i].y,e.x*RT[i].y-e.y*RT[i].x);return true;}
vec3 lift(vec3 p){vec4 e;float k;for(int i=0;i<${n};i++)if(rel(p,i,e,k)){p.y=mix(p.y,RT[i].z,e.w*.85*k*RT[i].w)-e.z*RB[i].z*k;}return p;}`;

/* the threads: where each point is, which way it looks and what it sees (sky, window), on the one thing and on the next.
   MIX    how far it is from the one to the other
   FLY    the sheet is in the air: x how far it has been pulled off, y how far it has come down, z the time, w which corner goes first
   GUST   a breath of air that goes through it: x how strong, y where its front is, z how fast it beats, w the time. It takes along whatever hangs in the same place, however many folds of it lie one over the other
          there, so that they do not come through each other. ROOM how much room the sheet takes (a-sheet.js)
   SWELL  what is under it breathes: x how deep, y from what height on, z over how much of it, w its middle (across)
   ROW    people who stand side by side: where the first of them is and how close they stand; SAY how far each of them has come (then MIX does not count)
   HOLE   a hole in the floor (its middle, how wide, how round its edge is): what goes from one shape to the next goes along the floor, over that edge and down, and never through the boards
   aloft  how far this very point of it is in the air: what light falls on it goes by that (SHEET_FS) */
const CLOTH = (n) => `
layout(location=0) in vec2 at;layout(location=1) in vec3 pa;layout(location=2) in vec4 na;layout(location=3) in vec4 la;layout(location=4) in vec3 pb;layout(location=5) in vec4 nb;layout(location=6) in vec4 lb;
uniform mat4 M,AIR;uniform float MIX,SAY[7];uniform vec2 ROW;uniform vec4 GUST,FLY,ROOM,HOLE,SWELL;float aloft=0.;` + RELIEF(n) + `
vec3 way(vec3 a){float r=length(a.xy-HOLE.xy);bool o=(r>HOLE.z&&a.z>-HOLE.w)||a.z>0.;return vec3(min(r,HOLE.z),o?max(r-HOLE.z,0.):a.z,o?a.z:0.);}
vec3 glide(vec3 a,vec3 b,float k){vec3 u=mix(way(a),way(b),k);vec2 d=normalize(mix(normalize(a.xy-HOLE.xy+1e-6),normalize(b.xy-HOLE.xy+1e-6),k)+1e-6);float r=u.x+max(u.y,0.),z=u.z+min(u.y,0.),e=max(0.,HOLE.z+HOLE.w-r);if(r>HOLE.z)z=max(z,sqrt(max(0.,HOLE.w*HOLE.w-e*e))-HOLE.w+.004);return vec3(HOLE.xy+d*r,z);}
void cloth(out vec3 p,out vec3 n,out vec3 l){float k=MIX;if(ROW.y>0.){float f=clamp((pa.x-ROW.x)*ROW.y,0.,5.999);int i=int(f);k=mix(SAY[i],SAY[i+1],smoothstep(.2,.8,f-float(i)));}p=HOLE.z>0.&&k>0.?glide(pa,pb,k):mix(pa,pb,k);n=mix(na.xyz,nb.xyz,k);l=mix(la.xyz,lb.xyz,k);
  /* (what lies hidden in a fold comes out of it for a moment on the way, and so it is not wholly dark) */
  if(HOLE.z>0.)l=max(l,vec3(1.9,2.1,1.9)*k*(1.-k)*smoothstep(HOLE.z,HOLE.z+.5,length(p.xy-HOLE.xy)));
 
  if(SWELL.x>0.)p+=SWELL.x*smoothstep(SWELL.y,SWELL.y+SWELL.z,p.z)*vec3((p.x-SWELL.w)*.42,min(0.,p.y)*.30,.62);
  if(GUST.x>0.){vec2 g=vec2(p.x-ROOM.x,ROOM.y-p.z)/ROOM.zw;float s=g.x*.8+g.y*.45,w=smoothstep(.34,0.,abs(s-GUST.y)),z=min(1.,ROOM.z/8.5),a=w*w*GUST.x*z*smoothstep(.0,.5,g.y),f=(s*17.-GUST.w*GUST.z)+g.y*3.;p.y-=a*sin(f);n=normalize(n);float e=a*cos(f)*-n.y*1.5;n-=vec3(e*13.6/ROOM.z,0.,-e*10.7/ROOM.w);}
  if(FLY.x>0.){  float o=mix(at.x,1.-at.x,FLY.w)*.45+at.y*.55,a=smoothstep(0.,1.,FLY.x*1.7-o*.7),b=smoothstep(0.,1.,FLY.y*1.7-(1.-o)*.7),T=FLY.z;vec2 q=(at-.5)*vec2(1.,-1.);
  float f1=q.x*7.+q.y*4.-T*7.,f2=q.x*3.-q.y*9.-T*5.3+1.7,f3=q.x*15.+q.y*6.-T*9.;vec3 g=vec3(q*2.,sin(f1)*.16+sin(f2)*.13+sin(f3)*.035);
  vec2 d=vec2(cos(f1)*1.12+cos(f2)*.39+cos(f3)*.52,cos(f1)*.64-cos(f2)*1.17+cos(f3)*.21)*.5;
  vec3 c=(AIR*vec4(g,1.)).xyz,cn=-normalize(AIR[2].xyz*-1.+(AIR[0].xyz*d.x+AIR[1].xyz*d.y)*.9/max(length(AIR[0].xyz),.01)*length(AIR[2].xyz));
  /* what lies hidden in a fold stays behind it while the sheet comes to rest, and is not dark before it lies there. (The root, for on its last bit of way it is slow, and would turn
     dark in one moment. What hangs down through a hole in the floor is dark: no light comes to it until it is out again) */
  float w=a*(1.-b),in_=1.-smoothstep(.12,.55,l.r),deep=HOLE.z>0.?1.-smoothstep(-.3,-.02,p.z):0.;aloft=w;p=mix(p,c,w)+normalize(AIR[2].xyz)*in_*w*(1.-w)*2.4;n=mix(normalize(n),cn,w);l=mix(l,vec3(.62,.74,.6),mix(mix(smoothstep(0.,.36,w),smoothstep(0.,.3,sqrt(w)),in_),smoothstep(.45,.9,w),deep));}}`;
const SHEET_VS = (n) => HEAD + CLOTH(n) + 'out vec3 vP,vN,vL;out float vA;void main(){vec3 p,n;cloth(p,n,vL);' + (n ? 'p=lift(p);' : '') + 'vP=p;vN=n;vA=aloft;gl_Position=M*vec4(p,1.);}';
const DEEP_VS = (n) => HEAD + CLOTH(n) + 'void main(){vec3 p,n,l;cloth(p,n,l);' + (n ? 'p=lift(p);' : '') + 'gl_Position=M*vec4(p,1.);}';
const DEEP_FS = HEAD + 'void main(){}';

/* the lamp, and what stands in its way: six looks into its own picture of the depths, turned by chance, so that a shadow is soft */
const LAMP = NOISE + `uniform mat4 LM;uniform sampler2DShadow SM;uniform vec3 LAMP;uniform float POW;
float shade(vec4 q,float wide){if(q.w<=0.)return 0.;vec3 s=q.xyz/q.w*.5+.5;float a=0.,r=6.2832*h(ivec2(gl_FragCoord.xy));for(int i=0;i<6;i++){float t=r+float(i)*2.4,l=sqrt((float(i)+.5)/6.)*wide;a+=textureLod(SM,vec3(s.xy+l*vec2(cos(t),sin(t)),s.z-.0006),0.);}return a/6.;}`;
const OUTS = 'layout(location=0) out vec4 O;layout(location=1) out vec4 Q;';
/* In a chamber of the descent the cloth lies flat round what is under it: FLD is where, a middle and how far it reaches across and down (points of the page; nothing: no chamber). It goes out softly and is round at its corners */
const FIELD = 'uniform vec4 FLD;float inside(vec2 c){if(FLD.z<=0.)return 0.;vec2 q=abs(c-FLD.xy)/FLD.zw;return 1.-smoothstep(.52,1.02,pow(dot(q*q,q),.3333));}\n';
/* A picture is something that has lain under the sheet for years: what is bright in it is near, and the cloth has sunk in round it. Its heights are read at three sizes (the mass of a body, a limb, a fold of skin), its
   slopes are added to those of the cloth, what lies low between two high places sees less of the sky, and whatever light there is throws its shadow.
   PA, PB the pictures; B. where each lies on the page; K. how much it is there, how high it stands (in points of the page), how fine; WR how far each is worn at its border; PGE the page and how it is measured here, and
   how flat the cloth lies in a chamber; RR UU the page's right and up in the house; DNT where the cloth gives way: a place, how far round it, how deep, and DW how wide (a finger that presses, or a blow that runs out in a ring) */
const FORMS = `
uniform sampler2D PA,PB;uniform vec4 BA,BB,KA,KB,PGE,DNT;uniform vec3 RR,UU;uniform vec2 WR;uniform float DW;
float hi(sampler2D s,vec2 q,float l){return textureLod(s,q,l).r;}
float form(sampler2D s,vec4 b,vec4 k,float wr,vec2 c,vec3 to,vec3 la,inout vec3 n,inout vec3 L,inout vec2 sh){if(k.x<=0.)return 0.;vec2 q=(c-b.xy)/b.zw,e=min(q,1.-q)*b.zw;float in_=smoothstep(-6.,wr,min(e.x,e.y))*k.x;if(in_<=0.)return 0.;
  float t=log2(float(textureSize(s,0).x)/b.z)+k.z,z=exp2(k.z),l3=max(0.,t+4.9),l0=max(0.,t+3.7),l1=max(0.,t+2.3),l2=max(0.,t+.7);vec2 g=vec2(0.),x=vec2(z,0.)/b.zw,y=vec2(0.,z)/b.zw;
  g+=.50*vec2(hi(s,q+x*22.,l3)-hi(s,q-x*22.,l3),hi(s,q+y*22.,l3)-hi(s,q-y*22.,l3))/44.;g+=.31*vec2(hi(s,q+x*9.,l0)-hi(s,q-x*9.,l0),hi(s,q+y*9.,l0)-hi(s,q-y*9.,l0))/18.;
  g+=.14*vec2(hi(s,q+x*4.,l1)-hi(s,q-x*4.,l1),hi(s,q+y*4.,l1)-hi(s,q-y*4.,l1))/8.;g+=.05*vec2(hi(s,q+x*1.6,l2)-hi(s,q-x*1.6,l2),hi(s,q+y*1.6,l2)-hi(s,q-y*1.6,l2))/3.2;
  float a3=hi(s,q,l3+.8),a0=hi(s,q,l0+1.),a1=hi(s,q,l1),h=.5*hi(s,q,l3)+.3*hi(s,q,l0)+.2*a1,f=in_*smoothstep(.02,.24,a0);g*=k.y*in_/z;
  n=normalize(mix(n,to,f*.86)-RR*g.x+UU*g.y);float low=1.-in_*clamp((a3-a1)*1.5+(a0-a1)*.8,0.,.66);L*=low;sh.y*=low;
  /* its own shadow, looked for a little way towards each light: the window's, and the lamp's where there is one (LIGHTS) */
  for(int j=0;j<LIGHTS;j++){vec3 w=j==0?WAY:la;vec2 r=vec2(dot(w,RR),-dot(w,UU));float u0=max(.2,dot(w,to)),m=length(r),o=0.;if(m<.02)continue;r/=m;u0/=m;for(int i=1;i<7;i++){float u=(float(i)*float(i)*.8+2.6*float(i))*z;vec2 v=q+r*u/b.zw;o=max(o,(.5*hi(s,v,l3)+.3*hi(s,v,l0)+.2*hi(s,v,l1)-h)*k.y-u*u0);}float a=1.-smoothstep(0.,k.y*.22,o)*in_*k.w;if(j==0)sh.x*=a;else sh.y*=a;}
  return f;}`;
/* the cloth. n: how many things stand out behind it; lamp: whether there is one; pic: whether pictures lie under it. PALE: from what height on down to what height it goes out, into the light by day and into the dark by night, and how far.
   In the air it is lit from where one stands, and by no room (SUN: where from, and how far the whole room has been left; SKY: which way is up there). Each thread has the one light or the other as it leaves its place and as it
   comes to rest, or as the whole does if that is sooner up and later down: a room's own light (from above, from behind) would leave what has just been taken up black from end to end. And
   while it turns over on its way (vA between nothing and all) the side that is below has some of that light as well, or it goes by as one black band */
const SHEET_FS = (n, lamp, pic) => HEAD + 'in vec3 vP,vN,vL;in float vA;uniform vec3 EYE,WIN,LOOK,PALE,SKY;uniform vec4 SUN;' + OUTS + (lamp ? LAMP : '') + RELIEF(n) + (pic ? 'const int LIGHTS=' + (lamp ? 2 : 1) + ';vec3 WAY;' + FIELD + FORMS : '') + `
void main(){vec3 v=normalize(EYE-vP),n=normalize(vN)*(gl_FrontFacing?1.:-1.);vec3 L=vL;float f=0.;vec2 sh=vec2(1.);` + (n ? `vec4 e;float k0;for(int i=0;i<${n};i++)if(rel(vP,i,e,k0)){float s=e.w*k0*RT[i].w;n=normalize(mix(n,vec3(0.,-1.,0.),s*.88));float t=max(.25,-n.y);n=normalize(vec3(n.x-e.x*k0*t,n.y,n.z-e.y*k0*t));L=mix(L,vec3(.30,.92,.4),s*.8);f=max(f,s);}` : '') + (pic ? `WAY=normalize(WIN-vP);{vec3 la=` + (lamp ? 'normalize(LAMP-vP)' : 'WAY') + `;vec2 c=vec2(gl_FragCoord.x,PGE.y-gl_FragCoord.y)*PGE.z;float fd=inside(c)*PGE.w;n=normalize(mix(n,v,fd));L=mix(L,vec3(.56,.96,.54),fd);
  f=max(f,.6*max(form(PA,BA,KA,WR.x,c,v,la,n,L,sh),form(PB,BB,KB,WR.y,c,v,la,n,L,sh)));if(DNT.w!=0.){vec2 w=c-DNT.xy;float d=length(w),e=(d-DNT.z)/DW;n=normalize(n+(RR*w.x-UU*w.y)/max(d,1.)*DNT.w*e*exp(-e*e));}}` : '') + `
  float air=1.-(1.-SUN.w)*(1.-smoothstep(0.,.36,vA)),k=max(0.,dot(n,normalize(WIN-vP))*.82+.18);if(air>0.){float d=dot(n,normalize(SUN.xyz-vP));k=mix(k,mix(.18+.82*max(d,-.62*d),max(0.,d*.82+.18),smoothstep(.7,1.,vA)),air);}k*=sh.x;
  float r=pow(1.-max(0.,dot(n,v)),3.),up=dot(n,mix(vec3(0.,0.,1.),SKY,air)),day=.06+.92*L.g*k+.40*L.r*(.55+.45*up)+.10*r*L.r,dark=.035*L.r*(.5+.5*up)+.05*L.g*k+f*.42*pow(max(0.,dot(n,vec3(.755,-.423,.503))),1.6),lit=0.;` + (lamp ? `
  vec3 l=LAMP-vP;float d2=dot(l,l);l=normalize(l);float c=max(0.,dot(n,l)*.9+.1);if(c>0.)c*=shade(LM*vec4(vP+n*.012,1.),.008)*sh.y;lit=(c*1.55/(d2+.18)+.25*r*c/(d2+.3))*POW;` : '') + `
  vec2 o=mix(LOOK.xy,vec2(1.,0.),air);day=day*o.x+o.y;if(PALE.z>0.){float g=PALE.z*(1.-air)*smoothstep(PALE.x,PALE.y,vP.z);day=mix(max(day,0.),.95,g);lit*=1.-g;dark*=1.-g;}O=vec4(day*LOOK.z,lit*.5*LOOK.z,dark*2.*LOOK.z,min(1.,f*1.667));Q=vec4(n.xz*.5+.5,1.,1.);}`;
/* what it lies on: the floor and the wall behind are one paper; what is seen on it is the shadow, and that it goes over an edge where there is a hole.
   ON: how much of the shadow there is. It is deepest where the sheet covers it; as soon as that is taken up some light comes in below, or this would lie bare for a moment as one flat black */
const FLOOR_VS = HEAD + 'layout(location=0) in vec2 at;uniform mat4 M;uniform float Z;out vec3 vP;void main(){vP=vec3((at*2.-1.)*40.,Z);gl_Position=M*vec4(vP,1.);}';
const FLOOR_FS = (lamp) => HEAD + 'in vec3 vP;uniform sampler2D F;uniform vec4 FA,HOLE;uniform float ON,DIM;' + OUTS + (lamp ? LAMP : '') + `
void main(){if(distance(vP.xy,HOLE.xy)<HOLE.z+HOLE.w)discard;vec2 u=(vP.xy-FA.xy)/FA.z*.5+.5,f=textureLod(F,clamp(u,0.,1.),0.).rg;f=mix(f,vec2(.98,1.),smoothstep(.40,.5,max(abs(u.x-.5),abs(u.y-.5))));float day=mix(1.,max(smoothstep(.0,1.,.08+.42*f.x+.52*f.y),.25*smoothstep(0.,.04,1.-ON)),ON),lit=0.;` + (lamp ? `
  vec3 l=LAMP-vP;float d2=dot(l,l);lit=normalize(l).z*shade(LM*vec4(vP.xy,vP.z+.01,1.),.010)*1.25/(d2+.2)*POW*smoothstep(FA.w,FA.w+1.1,vP.y);` : '') + 'if(HOLE.z>0.){float e=smoothstep(HOLE.z+HOLE.w-.03,HOLE.z+HOLE.w+.44,distance(vP.xy,HOLE.xy));day*=e;lit*=e;}O=vec4(day*DIM,lit*.5*DIM,.06*DIM*f.x*ON*(1.-smoothstep(.30,1.05,length(u-.5))),1.);Q=vec4(.5,.5,0.,1.);}';

/* the print. SHADOWS: the seven things somebody holds up behind the cloth; PRINTS: what has come through the cloth from the pictures that lie under it, and the name of the room, which is a shadow as the
   doors are. All of it bends with the folds. A picture has one colour, what is seen of it; one that is drawn here (k-below.js) has two more: ink that lies on the cloth, and paper that is clean.
   In a chamber of the descent (FLD, see above) the cloth has taken the dark round what lies under it, as a shroud does, and has stayed light where it touched. STN: how dark it is round the figures (x) and in their own shadows (y), and what the small light does (w);
   SEE is the light that goes with the gesture: its middle, how far it is full, and how dark it is outside of it; LGT a small light: where, how wide, how strong. It is behind the cloth and comes through where nothing lies on it (STN.w = 0), or before it and falls on what does (1); WR how far a picture is worn at its border; FREE 1 for one that has its own place among the words: there the cloth is calm, and it is seen all the same, and goes out softly where they do
   GO moves the grain with a page that is scrolled; SEAM is a mouth that has been sewn up (the gate): left, right, height, how many stitches; SG how far it gapes in
   its middle, how it is curved, how thick the thread is, how it trembles; ST how far each stitch is undone; SK how much of it all is there */
const STITCHES = 13;
const PRINT_FS = (shadows, prints, seam) => HEAD + `uniform sampler2D T,N,G;uniform vec2 R,GR,GO;uniform float NIGHT;uniform vec3 PAPER,INK,HALF,PIT,MOON,LIT;uniform vec4 FOOT,EDGE;uniform sampler2D W;uniform vec2 WK;layout(location=0) out vec4 O;
/* how light the cloth is round about here (x: by day, half of the lamp's light: y), before any grain: whatever is a shadow on light cloth is, where the cloth is dark, what the dark leaves out */
vec2 around(vec2 u,vec2 t){vec2 a=vec2(9.*GR.y)/R;return .2*(t+texture(T,u+vec2(a.x,0.)).rg+texture(T,u-vec2(a.x,0.)).rg+texture(T,u+vec2(0.,a.y)).rg+texture(T,u-vec2(0.,a.y)).rg);}
/* EDGE: the shadow of four fingers that hold the sheet by the edge of the page: where that edge is, the middle of the hand, how far they have taken hold, how they lean when the page is drawn along */
float held(vec2 c){float X=EDGE.x-c.x,s=0.;for(int i=0;i<4;i++){float f=float(i)-1.5,len=(i==0?17.:i==1?25.:i==2?23.:15.)*EDGE.z-5.;vec2 q=vec2(X,c.y-EDGE.y-f*12.8-f*X*.07-X*EDGE.w-sin(X*.13+f)*.9);float a=clamp(q.x,-20.,len),r=mix(5.9,4.4,clamp(a/max(len,1.),0.,1.)),d=length(vec2(q.x-a,q.y))-r;s=max(s,max(1.-smoothstep(-1.3,1.2,d),.42*exp(-max(d,0.)*.34))*smoothstep(-9.,0.,len));}return s;}` + (shadows ? `
uniform sampler2D SIL;uniform int SN;uniform vec4 SA[8],SB[8],SC[8];` : '') + (prints ? `
uniform sampler2D PA,PB,TT;uniform vec4 BA,BB,KA,KB,CA,CB,TB,TK,STN,SEE,LGT;uniform vec2 WR,FREE;uniform float TL,RIM;` + FIELD + `
/* (a picture that goes on to its edge is worn there, at its corners more than along its sides and nowhere quite alike: what is faint in it is gone first) */
float worn(vec2 e,float wr,vec2 c){vec2 z=max(1.5*wr-e,0.);float d=1.5*wr-length(z)+.16*wr*(sin(c.x*.023+1.7*sin(c.y*.011))+sin(c.y*.031+1.3*sin(c.x*.017)));return 1.1*pow(1.-clamp(d/wr,0.,1.),1.6);}
vec3 mark(sampler2D s,vec4 b,vec4 k,float wr,vec4 c,vec2 p,vec2 n){if(k.x<=0.||p.x<c.x||p.y<c.y||p.x>c.z||p.y>c.w)return vec3(0.);vec2 q=(p-b.xy)/b.zw+n*k.w;if(any(lessThan(q,vec2(0.)))||any(greaterThan(q,vec2(1.))))return vec3(0.);vec2 e=min(q,1.-q)*b.zw;vec3 t=textureLod(s,q,max(0.,log2(float(textureSize(s,0).x)/(b.z*GR.y)))).rgb;return vec3(smoothstep(k.y,k.y+k.z,t.r-worn(e,wr,p)),t.gb)*k.x;}
/* what lies on the cloth and is scrolled over it takes its own grain along, by whole points: through one that stood still its dots would flicker */
bool within(vec2 c,vec4 b){return all(greaterThan(c,b.xy))&&all(lessThan(c,b.xy+b.zw));}
vec2 own(vec4 b){return gl_FragCoord.xy-floor(vec2(b.x,R.y/GR.y-b.y)*GR.y+.5);}` : '') + (seam ? `
uniform vec4 SEAM,SG;uniform float SK,ST[${STITCHES}];
/* x: the thread, y: what is open between the lips, z: how the cloth is drawn together by it. A running stitch, as a hem has it: the thread lies on the cloth for a while and is under it for a while, and round every
   place where it goes in the cloth is gathered in small creases */
vec4 sewn(vec2 c,vec2 n){float w=SEAM.y-SEAM.x,x=(c.x-SEAM.x)/w;if(x<-.06||x>1.06)return vec4(0.);float k=2.*x-1.,y0=SEAM.z+SG.y*(1.-k*k)-2.2*exp(-k*k*60.)*sign(SG.y+.01),y=c.y+n.y*5.-y0;if(abs(y)>SG.x+64.)return vec4(0.);
  float m=SEAM.w,dx=w/m,j=x*m-.5,open=0.,th=0.,pu=0.,ho=0.;for(int i=-2;i<=2;i++){float q=floor(j)+float(i);if(q<0.||q>=m)continue;float d=j-q;open=max(open,ST[int(q)]*exp(-d*d*.62));}float gap=SG.x*open*pow(max(0.,1.-k*k),.55),lip=max(0.,gap-1.);for(int i=-1;i<=2;i++){float q=floor(j)+float(i);if(q<0.||q>=m)continue;int id=int(q);float s=ST[id],d=j-q;
    float r=fract(sin(q*12.9898+4.1)*43758.5453)-.5,r2=fract(sin(q*78.233+1.7)*24634.6345)-.5,hl=dx*(.31+.05*r2),px=(d-.04*r)*dx,a=px/hl,yy=y-r*1.8-px*r2*.13+(1.-s)*SG.w*sin(q*2.1+px*.3);
    /* undone, it is drawn up into a loop, and then out */
    float up=(1.-a*a)*(1.4+34.*s*(1.-s)),sl=2.*a/hl*(1.4+34.*s*(1.-s)),dd=abs(yy+up)/sqrt(1.+sl*sl),vis=(1.-smoothstep(.94,1.,abs(a)))*step(a,1.02-2.1*smoothstep(.3,1.,s));
    th=max(th,vis*(1.-smoothstep(1.*SG.z,1.*SG.z+1.1,dd)));
    for(int z=-1;z<=1;z+=2){float e=float(z),hx=px-e*hl,rr=length(vec2(hx,yy+e*lip)),yo=abs(yy)-lip;ho=max(ho,1.-smoothstep(1.3*SG.z,1.3*SG.z+1.2,rr));if(yo<0.)continue;yo*=sign(yy);float f1=fract(sin((q*2.+e)*31.7)*917.3)-.5,sd=sign(yy)*.5+.5,ln=11.+22.*fract(f1*7.3+sd*.37),lean=hx-yo*(f1*.5+k*.24*sign(yo))-sin(yo*.16+q)*1.2;pu=max(pu,exp(-lean*lean/(1.1+abs(yo)*.05))*(1.-smoothstep(ln*.15,ln,abs(yo)))*(1.-s*.8));}}
  float edge=texture(G,vec2(c.x*.0021,.37)).r-.5,ga=1.-smoothstep(-.6,1.8,abs(y)-gap-edge*min(5.,gap*.5));
  float crease=(1.-smoothstep(.5,2.6,abs(y)))*.8*(1.-smoothstep(.9,1.05,abs(k)));return vec4(th,max(ga*step(.4,gap),crease*(1.-step(.4,gap))),pu*(1.-smoothstep(.98,1.04,abs(k))),ho);}` : '') + `
void main(){vec2 p=gl_FragCoord.xy,u=p/R;vec4 t=texture(T,u),e=texture(N,u);vec2 n=(e.xy*2.-1.)*e.z;vec2 c=vec2(p.x,R.y-p.y)/GR.y;p+=GO;
  float day=t.r,lit=t.g*2.,moon=t.b*.5,bare=lit;
  /* where words are the cloth is calm. It is no patch that is laid over it: the light shades go first, and a deep fold reaches in among the words until it is quite close to them. By night it is the lamp's light that goes */
  float w0=texture(W,u+n*.012).r,dk=smoothstep(.12,.9,1.-day),w=smoothstep(.46*dk,.56+.38*dk,w0),w1=smoothstep(.02,.88,w0);day=mix(day,max(day,.99),w*WK.x);lit*=1.-w1*WK.y;moon*=1.-w1*WK.y;` + (prints ? `
  vec3 m1=mark(PA,BA,KA,WR.x,CA,c,n),m2=mark(PB,BB,KB,WR.y,CB,c,n);vec2 mf=mix(vec2(1.-smoothstep(.80,.97,w0)*max(WK.x,WK.y)),smoothstep(0.,40.,min(c.y-vec2(CA.y,CB.y),vec2(CA.w,CB.w)-c.y)),FREE);float m=max(m1.x*mf.x,m2.x*mf.y);
  if(FLD.z>0.){
    /* what is light in the picture stays the cloth's own, what is dark in it is ink; k: the same by night, when the cloth all round is not lit as it is elsewhere either: the lamp is there for what lies under it */
    float f=inside(c)*(1.-w1*max(WK.x,WK.y)),fd=f*STN.z,k=fd*(1.-smoothstep(0.,.7,m)),out_=1.-f*SEE.w*smoothstep(1.,1.7,distance(c,SEE.xy)/SEE.z),l=LGT.w*exp(-dot(c-LGT.xy,c-LGT.xy)/(LGT.z*LGT.z)),clean=m2.z,ink=1.-smoothstep(.2,.62,m2.y);
    day*=(1.-mix(STN.x,STN.y,t.a)*fd*(1.-m)*max(0.,1.-l*(1.-.65*STN.w)))*out_;day=mix(day,1.,min(1.,max(clean,l*mix(1.-.75*m,.3*(1.-m),STN.w))))*ink;
    lit=mix(lit*(1.-.45*STN.z)*(1.-.55*k),bare*(.16+m),fd*smoothstep(0.,.4,m))*out_;moon=(moon*(1.-.7*k)+fd*m*(.12+.52*t.r))*(.45+.55*out_);lit=(lit+(l*mix(1.-.6*m,.2+.8*m,STN.w)+clean*.8)*(1.-.5*lit))*ink;moon*=ink;
  }else{day*=1.-m*.96;moon+=m*.5;lit=mix(lit,bare*1.9,m);if(KB.x>0.&&within(c,BB))p=own(BB);if(KA.x>0.&&within(c,BA))p=own(BA);}
  if(TK.x>0.){vec2 q=(c-TB.xy+n*vec2(-6.,9.)*TK.z)/TB.zw;if(all(greaterThan(q,vec2(0.)))&&all(lessThan(q,vec2(1.)))){float s=textureLod(TT,q,TK.y).r,o=RIM>0.?smoothstep(.03,.15,textureLod(TT,q,TK.y+RIM).r)*TK.x:0.;s=(RIM>0.?smoothstep(.24,.24+2.*TK.w,s):smoothstep(.5-TK.w,.5+TK.w,s))*TK.x;
  if(s+o>0.){if(s>.5)p=own(TB);vec2 b=around(u,t.rg);b=vec2(mix(b.x,max(b.x,.99),w*WK.x),b.y*(1.-w1*WK.y));
  /* a small name stands on anything, on light cloth and on dark: it is always the opposite of what it stands on, and round every letter the cloth is for a few points (RIM) wholly what it is there for the most part */
  if(RIM>0.){vec2 l=smoothstep(vec2(.34,.12),vec2(.44,.20),b);day=mix(mix(day,l.x,o),.98*(1.-l.x),s);lit=mix(mix(lit,1.3*l.y,o),1.2*(1.-l.y),s);moon=mix(moon*(1.-o),.1*(1.-l.y),s);}
  /* a large one is a shadow on what is light; and what stands before something black is what the black leaves out. By night it shines where the lamp does not; and where the lamp does (TL < 0: over the open cloth) it is a shadow as by day */
  else{day=mix(day,.98*(1.-smoothstep(.34,.44,b.x)),s);float a=TL<0.?1.-smoothstep(.225,.237,b.y):1.;moon=mix(moon,.24*a,s);lit=mix(lit,TL<0.?-TL*a:TL+bare,s);}}}}` : '') + `
  /* the foot of the cloth is in the dark: the site's own signs stand there. It comes up from the lower edge of the page and goes down there again (FOOT.z), and is never a pale strip across it */
  float fo=1.-smoothstep(mix(-80.,FOOT.x,FOOT.z),mix(-20.,FOOT.y,FOOT.z),R.y/GR.y-c.y+n.x*14.);day*=1.-fo;lit*=1.-fo*.9;moon*=1.-fo;` + (shadows ? `
  /* for each: its middle and its size on the page, its turn; its cell; how sharp, how dark, and how far the dark spreads round its name when it comes near (po).
     They are counterchanged, as on a coat of arms: over a fold that is in the dark the same shape is light that comes through, and at the edge of the fold it changes half way.
     (By night, where the lamp just reaches the cloth, the shape is the lighter for it, or the two would be one grey) */
  float s=0.,po=0.;for(int i=0;i<SN;i++){vec2 q=c-SA[i].xy;if(SC[i].z>0.){vec2 a=(q-SC[i].xy)/vec2(SC[i].z,SC[i].w);po=max(po,(1.-smoothstep(.25,1.,dot(a,a)))*SB[i].w);}q=q/SA[i].z+n*vec2(-.055,.080)*SB[i].x;q=vec2(q.x*cos(SA[i].w)+q.y*sin(SA[i].w),q.y*cos(SA[i].w)-q.x*sin(SA[i].w))+.5;if(all(greaterThan(q,vec2(.01)))&&all(lessThan(q,vec2(.99)))){float j=float(i);s=max(s,smoothstep(.12,.62,textureLod(SIL,(vec2(mod(j,4.),floor(j/4.))+q)/vec2(4.,2.),SB[i].y).r)*SB[i].z);}}
  day*=1.-po;moon*=1.-po;lit*=1.-.96*po;if(s>0.){vec2 b=around(u,t.rg)*(1.-po)*(1.-fo);float o=1.-smoothstep(.43,.47,b.x),l=1.-smoothstep(.225,.245,b.y);day=mix(day,.82*o,s);moon=mix(moon,.3*l,s);lit=mix(lit,.02+(.52+1.4*b.y)*l,s);}` : '') + (seam ? `
  if(SEAM.w>0.){vec4 s=sewn(c,n)*SK;day*=(1.-.62*s.z)*(1.-s.y);lit*=(1.-s.y)*(1.-.55*s.z);moon*=1.-s.y;float on=s.y>.5||day<.3?.98:0.;day*=1.-s.w;lit*=1.-s.w;moon*=1.-s.w;day=mix(day,on,s.x);lit=mix(lit,.75+bare*.6,s.x);}` : '') + `
  if(EDGE.z>0.&&EDGE.x-c.x<42.&&abs(c.y-EDGE.y)<52.){float h=held(c);day*=1.-h*.97;lit=mix(lit,.34,h*.8);moon=mix(moon,.22,h);}
  /* a print: what is nearly white is white, and what is nearly black is black */
  float g=texture(G,p*GR.x).r*.992+.004,g2=texture(G,(p+vec2(171.,313.)*GR.y)*GR.x).r,d=smoothstep(.03,.95,day);vec3 A=d>g?PAPER:(g2<smoothstep(.12,.62,d)?HALF:INK);if(NIGHT>0.){lit=lit/(1.+.32*lit);lit=smoothstep(.015,1.02,lit);float a=max(0.,lit+moon-.009);vec3 B=a>g?(g2<lit/(lit+moon*1.2+1e-4)?LIT:MOON):PIT;
    /* night does not fall evenly: it comes out of the folds. And a grain of the day is left here and there in the dark, but never where words are */
    float z=NIGHT>=1.?1.:smoothstep(0.,1.,NIGHT*2.1-d*.75-.12);A=texture(G,(p+vec2(77.,411.)*GR.y)*GR.x).r*(1.-.004*w1*WK.y)<z?B:A;}
  O=vec4(A,1.);}`;
const FULL_VS = HEAD + 'layout(location=0) in vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
