/* the line. Every picture of this world hangs in wires: a wire keeps its way across the page and grows thicker where the
   picture is dark, as an engraver's line does (by night it is a line of light, and grows where the picture is bright).
     F    a way of stringing: kind, px between wires, two numbers    P  how far it is strung, and pulled out again
              0 from side to side: they leave insulators in bundles, spread, and come together again (a slope, how many bundles)
              1 a fan that leaves one place (its x y)      2 leads that hang down      3 the same, cut to the width of a sleeve
              4 all between the same two places, one hanging lower than the other (their heights)
              5 a loom that opens round the picture and closes again (its x y)
              6 lines in bundles, held on two poles and on every pole after those (where the two stand, across)
            y of what way() gives is how often they have doubled; under 0 there is none here
     BX LV HW  of the pictures: box | k gain erosion scatter | ceiling accent kind(0 by its shadows, .3 only by those close to its light, 1 lines) seed
     FC  thinnest wire (px), how loud (px)    FD  wander, sag, a tunnel, unrest
     TN  how a picture is read: a power, how much it is set off from what is round it, over how wide a round (doublings), larger clots of red
     HC  what is cut off a picture's edges    RG  where wires hang (px)

   Nothing here is worked out anew for each drawing that can be kept:
     FIELD   for every point of the page: which wire runs by it, how far off, and which way. Once for a way of stringing and a size (not
             for the loom, which goes with its picture when that is scrolled, and is quickly worked out)
     TONES   a row for each wire, a column for each px of its way: how dark the pictures are there, how far it strays, how uneven it is.
             A picture is so read once along every wire, and not for every point of the page
     OWN     what a wire is by itself (its dice), a column for each time they have doubled
     STRUNG  puts these together: the wires as they are now, on a sheet of their own
   Each knows only one way of stringing (WAY), so each is a small program */
const WAYS = `uniform vec4 F,FD;uniform float WIDE;
vec2 page(){return R/D;}
/* how wide the middle of a fan is, that nothing hangs in; how high a bundle is (F.w says how many there are) */
float hub(){vec2 S=page();return S.y>S.x?34.:60.;}
float sheaf(){vec2 S=page();return S.y/(F.w>0.?F.w:S.y>S.x?8.:6.);}
#if WAY==0
vec2 way(vec2 q){vec2 S=page();bool ph=S.y>S.x;float m=ph?30.:64.,t=(q.x-S.x*.5)/(S.x*.5-m),B=sheaf(),y=q.y-FD.y*(1.-t*t)-F.z*(q.x-S.x*.5),e=t*t*t*t,c=floor(y/B+.5)*B;e*=e;if(e>=1.)return vec2(0.,-1.);y=(y-c)/(1.-.96*e);return vec2((c+y)/F.y,abs(y)>B*.5?-1.:0.);}
#elif WAY==1
float deep(vec2 q){vec2 v=q-F.zw;v.y-=FD.y*1e-5*v.x*v.x*1440./page().x;float r=length(v)+1.;return r<hub()?-1.:log2(r/hub());}
vec2 way(vec2 q){vec2 v=q-F.zw;v.y-=FD.y*1e-5*v.x*v.x*1440./page().x;return vec2((atan(v.y,v.x)/6.2832+.5)*floor(6.2832*hub()/F.y),deep(q));}
#elif WAY==2||WAY==3
vec2 way(vec2 q){return vec2((q.x+FD.y*.5*sin(q.y/210.+q.x/260.)+FD.y*.3*sin(q.y/71.+q.x/37.))/F.y,0.);}
#elif WAY==4
float hung(float x){vec2 S=page();float m=S.y>S.x?12.:30.,t=clamp((x-m)/(S.x-2.*m),0.,1.);return pow(max(4.*t*(1.-t),0.),.8);}
float under(vec2 q,float g){vec2 S=page();float m=S.y>S.x?12.:30.,t=clamp((q.x-m)/(S.x-2.*m),0.,1.);return q.y-mix(F.z,F.w,t)-FD.y*g;}
float deep(vec2 q){float g=hung(q.x),l=44.*g;return under(q,g)<0.?5.4594:l<1.?-1.:log2(l);}
vec2 way(vec2 q){float g=hung(q.x),y=under(q,g);return vec2(y/(y<0.?44.*F.y:F.y*max(44.*g,.5)),deep(q));}
#elif WAY==5
float loom(float x){return F.y*mix(1.,.075,smoothstep(.96,1.9,abs(x-F.z)/(WIDE*.5)));}
vec2 way(vec2 q){return vec2((q.y-F.w-FD.y*sin(q.x/page().x*3.1416))/loom(q.x),0.);}
#else
vec2 way(vec2 q){vec2 S=page();float L=F.w-F.z,B=S.y>S.x?34.:40.,t=fract((q.x-F.z)/L)*2.-1.,e=t*t,y=q.y-FD.y*(1.-e),c=floor(y/B+.5)*B;e*=e;e*=e;e*=e;return vec2((c+(y-c)/(1.-.62*e))/F.y,abs(y-c)/(1.-.62*e)>B*.5?-1.:0.);}
#endif
/* which way the wires run at q, and how wide they are apart there: across them, a wire to each length of px (w: way(q)) */
vec2 across(vec2 q,vec2 w,out float px){float z=exp2(floor(w.y)),g=w.x*z,a=way(q+vec2(1.,0.)).x*z-g,b=way(q+vec2(0.,1.)).x*z-g;
#if WAY==1
 float all=floor(6.2832*hub()/F.y)*z;a-=all*floor(a/all+.5);b-=all*floor(b/all+.5);
#endif
 if(abs(a)>1.7)a=g-way(q-vec2(1.,0.)).x*z;if(abs(b)>1.7)b=g-way(q-vec2(0.,1.)).x*z;px=1./max(length(vec2(a,b)),.014);return vec2(a,b)*px;}
`;
/* two numbers in one: the wire a point lies at, as it is; and how wide they are apart with the direction across them. 0: no wire here */
const FIELD = `${COMMON}${WAYS}out uvec2 O;
void main(){vec2 q=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y)/D,w=way(q);O=uvec2(0u);if(w.y<0.)return;float px;vec2 n=across(q,w,px);uvec2 e=uvec2((n*.5+.5)*255.+.5);O=uvec2(floatBitsToUint(w.x*exp2(floor(w.y))),packHalf2x16(vec2(px,0.))|e.x<<16|e.y<<24);}`;

/* the table. TB: the first wire in it, the first px, px to a column. at(): the place on wire i that is x along */
const TONES = `${COMMON}uniform sampler2D QA,QB,OWN;uniform vec4 BXA,BXB,LVA,LVB,HWA,HWB,TN;uniform vec3 TB;uniform float HC;out vec4 O;
${WAYS}float n2(float x,float s){float i=floor(x);return mix(h1(vec2(i,s)),h1(vec2(i+1.,s)),x-i);}
vec2 at(float i,float x){vec2 S=page();bool ph=S.y>S.x;
#if WAY==0
 float m=ph?30.:64.,t=(x-S.x*.5)/(S.x*.5-m),B=sheaf(),e=t*t*t*t,c=floor(i*F.y/B+.5)*B;e*=e;return vec2(x,c+(i*F.y-c)*(1.-.96*min(e,1.))+FD.y*(1.-t*t)+F.z*(x-S.x*.5));
#elif WAY==1
 float a=(i/(floor(6.2832*hub()/F.y)*exp2(floor(log2((x+1.)/hub()))))-.5)*6.2832;vec2 v=vec2(cos(a),sin(a))*x;v.y+=FD.y*1e-5*v.x*v.x*1440./S.x;return v+F.zw;
#elif WAY==2||WAY==3
 vec2 q=vec2(i*F.y,x);for(int j=0;j<5;j++)q.x=i*F.y-FD.y*.5*sin(x/210.+q.x/260.)-FD.y*.3*sin(x/71.+q.x/37.);return q;
#elif WAY==4
 float m=ph?12.:30.,t=clamp((x-m)/(S.x-2.*m),0.,1.),g=hung(x),l=44.*g;return vec2(x,(i<0.?i/32.*44.*F.y:i/exp2(floor(log2(max(l,1.))))*F.y*max(l,.5))+mix(F.z,F.w,t)+FD.y*g);
#elif WAY==5
 return vec2(x,i*loom(x)+F.w+FD.y*sin(x/S.x*3.1416));
#else
 float B=ph?34.:40.,t=fract((x-F.z)/(F.w-F.z))*2.-1.,e=t*t,c=floor(i*F.y/B+.5)*B,s=FD.y*(1.-e);e*=e;e*=e;e*=e;return vec2(x,c+(i*F.y-c)*(1.-.62*e)+s);
#endif
}
float ton(sampler2D P,vec4 X,vec4 Y,vec4 W,vec2 c,vec2 tn,float i,float sp){
 if(Y.x<.002)return 0.;
 vec2 o=max(max(X.xy-c,c-X.xy-X.zw),0.),cu=clamp((c-X.xy)/X.zw,HC,1.-HC),nz=vec2(h1(vec2(i,W.w+3.)),n2(dot(c,tn)/60.,i));
 float L=max(0.,log2(float(textureSize(P,0).x)/X.z*sp*.56)),d=pow(textureLod(P,cu,L).r,TN.x),m=pow(textureLod(P,cu,L+TN.z).r,TN.x),er=Y.z-.45;
 /* past its edge the picture runs on along the wire for a while */
 float ax=abs(tn.x);vec2 far=X.zw*mix(vec2(.03+.12*nz.y)*(ax>.7?clamp(320./X.w,1.,2.6):1.),vec2(.06+.26*nz.x),vec2(ax,1.-ax)),ex=max(vec2(0.),1.-o/far);float x=ex.x*ex.y;x*=x*(3.-2.*x);if(TN.w>.5&&ax<.3)x*=1.-smoothstep(0.,.012,o.x/X.z);
 d=clamp((d+TN.y*(d-m))*Y.y,0.,1.);float t;
#ifndef DARK
 if(W.z<.5){vec2 z=exp2(L+3.7)*1.15/vec2(textureSize(P,0));float l=L+3.6,b=(textureLod(P,cu,l).r+textureLod(P,cu+vec2(z.x,0.),l).r+textureLod(P,cu-vec2(z.x,0.),l).r+textureLod(P,cu+vec2(0.,z.y),l).r+textureLod(P,cu-vec2(0.,z.y),l).r)*.2,q=smoothstep(.015+er*.1+W.z*.22,.15+er*.4+W.z*.5,b);t=q*pow(clamp(1.02-d*1.06,0.,1.),.8);}
 else
#endif
 t=pow(clamp((d-.05-max(0.,er)*.4)*1.15,0.,1.),.9)*(W.z<.5?smoothstep(.1,.24,d):1.);
 if(er>.01)t*=smoothstep(er*1.5-.25,er*1.5+.1,.35+.65*n2(dot(c,tn)*.02,i+9.));
 return min(t,W.x+.08)*x;}
void main(){
 ivec2 ip=ivec2(gl_FragCoord.xy);float i=float(ip.y)+TB.x,x=gl_FragCoord.x*TB.z+TB.y,px;vec2 c=at(i,x),w=way(c);O=vec4(0.);if(w.y<0.)return;vec2 nn=across(c,w,px),tn=vec2(-nn.y,nn.x);
 /* no wire keeps quite to its way */
 float s=dot(c,tn),st=n2(s/150.+fract(texelFetch(OWN,ivec2(int(w.y),ip.y),0).x)*40.,i);c+=nn*(st-.5)*FD.x*px;
#ifdef DARK
 px=min(px,F.y*1.3);
#else
 px=min(px,F.y*1.5);
#endif
 O=vec4(ton(QA,BXA,LVA,HWA,c,tn,i,px),ton(QB,BXB,LVB,HWB,c,tn,i,px),st,n2(s/9.,i+7.));}`;

/* the wires themselves. What comes out is laid over what is there: its colour with the wire already taken into it, and how much of the
   ground it covers. PICS: a picture hangs in them. TURN: only the patches of the sheet whose turn it is (see GROUND in print.js); under 0
   all of it */
const STRUNG = `${COMMON}precision highp usampler2D;uniform usampler2D FIELD;uniform sampler2D TT,GD;uniform highp sampler2D OWN;uniform vec4 P,FC,RG,BXA,LVA,LVB,HWA,HWB,TN;uniform vec3 TB;uniform vec2 EDGE[8];uniform float TURN;out vec4 O;
${WAYS}float n2(float x,float s){float i=floor(x);return mix(h1(vec2(i,s)),h1(vec2(i+1.,s)),x-i);}
/* how far along its wire a point is */
#if WAY==1
float along(vec2 c){c-=F.zw;return length(c-vec2(0.,FD.y*1e-5*c.x*c.x*1440./page().x));}
#elif WAY==2||WAY==3
float along(vec2 c){return c.y;}
#else
float along(vec2 c){return c.x;}
#endif
/* What the table says of wire j at x. Where they double, a row goes on as another wire: from one side of that (EDGE: the first and the last
   column of each doubling) nothing is taken from the other */
vec4 row(int j,float x,int lv){vec2 s=vec2(textureSize(TT,0));x=(x-TB.y)/TB.z;
#if WAY==1
 x=clamp(x,EDGE[lv].x,EDGE[lv].y);
#elif WAY==4
 if(float(j)+TB.x>.5)x=x<s.x*.5?clamp(x,EDGE[lv].x,EDGE[lv].y):clamp(x,s.x-EDGE[lv].y,s.x-EDGE[lv].x);
#endif
 return textureLod(TT,vec2(x,float(j)+.5)/s,0.);}
#ifdef PICS
/* how far each picture has come: not everywhere at once */
float come(vec2 t,float i){vec2 k=vec2(LVA.x,LVB.x);if(all(greaterThan(k,vec2(.999))))return max(t.x,t.y);vec2 n=.55*vec2(h1(vec2(i,HWA.w+3.)),h1(vec2(i,HWB.w+3.)));t*=smoothstep(n,n+.45,k)*step(.002,k);return max(t.x,t.y);}
#endif
void main(){
 ivec2 ip=ivec2(gl_FragCoord.xy);if(TURN>=0.&&floor(texelFetch(GD,ip,0).a*255.+.5)!=TURN)discard;
 vec2 q=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y)/D,S=page(),e0=max(max(RG.xy-q,q-RG.zw),0.);O=vec4(0.);float off0=max(e0.x,e0.y);if(off0>90.)return;
#if WAY==3
 if(e0.y>0.)return;
#else
 if(off0>0.&&off0/90.>h1(floor(q/9.))+.02)return;
#endif
 /* a loom stands in the light of the room behind it, or in front of its dark */
#if defined(PICS)&&WAY>4
 if(LVA.x>.002){vec2 o=max(max(BXA.xy-q,q-BXA.xy-BXA.zw),0.)/BXA.zw;float hz=(1.-smoothstep(0.,.42,length(o)+(nl(q*.012)-.5)*.16))*LVA.x;
#if WAY>5
  hz*=.7;
#endif
#ifdef DARK
  O=vec4(.012,.05,.062,1.)*hz*.74;}
#else
  O=vec4(.975,.955,.935,1.)*hz*.86;}
#endif
#endif
 float G,px,lv=0.,u=0.,z2=1.,best=0.;vec2 nn;
#if WAY==5
 {vec2 a=way(q);G=a.x;nn=across(q,a,px);}
#else
 {uvec2 f=texelFetch(FIELD,ip,0).xy;if(f.y==0u)return;G=uintBitsToFloat(f.x);px=unpackHalf2x16(f.y).x;nn=vec2(uvec2(f.y>>16,f.y>>24)&255u)/255.*2.-1.;}
#endif
 vec2 tn=vec2(-nn.y,nn.x);
#if WAY==1
 float al=length(q-F.zw)/length(S)*1.1;
#elif WAY==2||WAY==3
 float al=q.y/S.y;
#else
 float al=q.x/S.x;
#endif
#if WAY==1||WAY==4
 u=deep(q);lv=floor(u);u=exp2(u-lv)-1.;z2=exp2(lv);float wide=px*2./(1.+u);
#else
 float wide=px;
#endif
 float ss=dot(q,tn),thin=.5*FC.x*mix(.4,1.,smoothstep(2.,4.,wide)),room=min(wide,F.y*2.4),i0=floor(G);
 /* how much of a wire is here, the tone it carries, where across it (-1..1), and what it is: 0 a wire, 1 one that carries
    current, 2 one that is lit, 3 what is sent along it, 4 a drop that hangs on it, 5 a drop on one that carries current */
 vec4 w=vec4(0.);
 for(int j=0;j<2;j++){
  float i=i0+float(j);int r=int(i-TB.x);vec4 own=texelFetch(OWN,ivec2(int(lv),r),0);if(own.x<0.)continue;
#if WAY==5
  if(abs(i)*F.y>BXA.w*.5+10.)continue;
#endif
  float h=fract(own.x),h2=own.y,e=WAY==1||h2>.5?al:1.-al;if(step(e,P.x*1.55-h*.5)*step(P.y*1.55-h*.5,e)<.5)continue;
  vec4 T=row(r,along(q-nn*(G-i)*px),int(lv));float off=(T.b-.5)*FD.x;if(FC.y>0.)off+=sin(ss/mix(60.,190.,h2)+h*6.)*sin(CK*(9.+h*23.))*FC.y*(.4+h)/px;if(FD.w>0.)off+=(n2(ss/26.+floor(CK*9.)*3.1,i+4.)-.5)*FD.w;
  float d=(G-i-off)*px,t=0.,grown=1.,tie=0.,what=own.x>=2.?1.:0.;
#ifdef DARK
  if(what<.5&&h2>.95)what=2.;
#endif
  /* spliced on: it begins somewhere, now and then under a clamp */
#if WAY==1||WAY==4
  if(fract(own.w)*16.>=lv&&lv>0.){float y=(u-.1-.8*own.z)*z2*(WAY==1?hub():24.);if(y<0.)continue;grown=min(1.,y/14.);if(h2>.8&&y<9.)tie=2.5;}
#endif
  /* a lead that nobody has plugged in */
#if WAY==2||WAY==3
#ifdef PICS
  if(h2>.86&&abs(q.x-nn.x*d-BXA.x-BXA.z*.5)>BXA.z*.56)
#else
  if(h2>.86)
#endif
  {float en=.5+.45*own.z;if(al>en)continue;if(al>en-.016)tie=2.6;}
#endif
#if defined(PICS)&&!defined(DARK)
  t=come(T.rg,i);
#endif
  float hf=max(max(thin*(.5+h2),.5*room*t*.97)*grown,tie);hf+=(T.a-.5)*min(1.6,hf*.45);
  /* what is sent */
  if(what==1.){
#if WAY==3
   hf=max(hf,.75);
#endif
   float pl=fract(CK*(.07+.1*h2)+h2*7.);if(abs(e-pl)<.022){hf=max(hf,1.9);what=3.;}}
  float cv=clamp((hf-abs(d))*D+.5,0.,1.)*min(1.,hf*2.2);
#ifdef DARK
  if(wide<1.6)cv=mix(min(1.,hf*.9/wide),cv,smoothstep(.7,1.6,wide));
#else
  if(wide<1.6)cv=mix(min(1.,hf*2.4/wide),cv,smoothstep(.7,1.6,wide));
#endif
  if(cv>best){best=cv;w=vec4(cv,t,d/max(hf,.5),what);}
#if defined(PICS)&&defined(DARK)
  /* by night it is not the wire that thickens: it has rained, and in each drop that hangs on it there is a light */
  {vec2 c=q-nn*d;float ax=abs(tn.x),cc=WAY==1?length(c-F.zw):ax>.5?c.x:c.y,de=WAY==1?(dot(tn,c-F.zw)<0.?-1.:1.):ax>.5?tn.x:tn.y,tree=WAY==1||WAY==4?1.:0.,n=mix(own.w,floor(own.w),tree),B=F.y*(tree>.5?1.25:.86),ph=h1(vec2(n+fract(own.w)*48.*tree,8.)),id=floor(cc/B+ph);vec2 qb=c+tn*((id+.5-ph)*B-cc)/de;
   t=come(row(r,along(qb),int(lv)).rg,i);t*=.93+.14*h1(vec2(id+n*7.,floor(CK*5.)));if(FD.w>0.)qb.y+=FD.w*pow(fract(CK*.7+h1(vec2(id,n))),2.)*60.*step(.5,h1(vec2(id,n+3.)));
   float rb=.5*min(min(wide,F.y*2.),B*1.5)*sqrt(t)*1.03*grown,bd=rb<.3?0.:clamp((rb-length(q-qb-vec2(0.,rb*.25)))*D+.5,0.,1.)*min(1.,rb*1.3);if(bd>.04&&bd+1.>best){best=bd+1.;w=vec4(bd,t,0.,what==1.||what==3.?5.:4.);}}
#endif
 }
 if(w.x<=0.)return;vec3 k;
#ifdef DARK
 if(w.w>3.5){k=mix(vec3(.3,.6,.61),vec3(.87,.97,.94),smoothstep(.12,.72,w.y));if(w.w>4.5)k=mix(vec3(.5,.03,.08),vec3(.92,.2,.27),w.y);}
 else k=w.w>2.5?vec3(.93,.3,.36):w.w>1.5?vec3(.46,.68,.66):w.w>.5?vec3(.58,.045,.1):vec3(.085,.235,.255);
#else
 k=w.w>.5?vec3(.47,.055,.09):vec3(.126,.108,.1);
 /* red lives where it is darkest, and moves there */
 if(w.y>.7&&w.w<.5){float r=TN.w>.5?nl(q*.0125+vec2(CK*.012,CK*-.02))*.68+nl(q*.041+4.)*.25+nl(q*.13)*.09:nl(q*.016+vec2(CK*.012,CK*-.02))*.58+nl(q*.05+4.)*.3+nl(q*.13)*.16;k=mix(k,vec3(.335,.045,.07),stp(r,TN.w>.5?.63:.6));}
 if(w.y>.3&&abs(w.z+.4)<.17)k=mix(k,k.r>.3?vec3(.6,.2,.22):vec3(.43,.355,.325),.62);
#ifdef PICS
 float acc=max(HWA.y,HWB.y);if(acc>0.&&w.y>.7&&1.-acc*3.<=h1(floor(q/vec2(9.,5.))+floor(CK*7.)))k=vec3(.66,.055,.1);
#endif
 if(w.w>2.5)k=vec3(.66,.055,.1);
#endif
 O=vec4(k*w.x+O.rgb*(1.-w.x),w.x+O.a*(1.-w.x));}`;

/* the dice as the card throws them, for what is worked out here: numbers of 32 bits, step by step */
const dice = (() => { const f = Math.fround, fr = (x) => f(x - Math.floor(x)), A = f(123.34), B = f(456.21), C = f(45.32); return (x, y) => { let a = fr(f(f(x) * A)), b = fr(f(f(y) * B)); const d = f(f(a * f(a + C)) + f(b * f(b + C))); a = f(a + d); b = f(b + d); return fr(f(a * b)); }; })();
/* Which wires there are on the page, how long they are, and what each is by itself. An entry of `own`: its die, with 2 more if it carries
   current (under 0: it does not hang here); a second die; where it is spliced on, or where it ends; which it was before they doubled, and
   (a sixteenth of it, behind the point) how often they had doubled by then. edge: from where to where in a row they have doubled so often,
   and no more; for those that hang between two places as far as the middle, behind which all is the other way round */
const hub = (S) => (S.h > S.w ? 34 : 60), sheaf = (f, S) => S.h / (f[3] || (S.h > S.w ? 8 : 6)), round = (s, S) => Math.floor(6.2832 * hub(S) / s);
function strands(f, L, S) {
  const k = Math.fround(f[0]), s = f[1], w = S.w, h = S.h, ph = h > w, sag = Math.abs(L.FD[1]), kind = k > 2 && k < 3 ? 3 : k, tree = k === 1 || k === 4, all = round(s, S), mid = hub(S); let i0 = 0, i1 = 0, n = w, q = 1, lv = 1;
  if (k === 0) { const B = sheaf(f, S), a = Math.abs(f[2]) * w / 2; i0 = (-sag - a - B) / s; i1 = (h + a + B) / s; }
  else if (k === 1) { const r = Math.max(...[[0, 0], [w, 0], [0, h], [w, h]].map(([x, y]) => Math.hypot(x - f[2], y - f[3]))) + sag * 2 + 2; lv = 1 + Math.max(0, Math.floor(Math.log2(r / mid))); i1 = all * Math.pow(2, lv - 1) + 2; n = r; q = 2; }
  else if (kind === 2) { i0 = -sag / s; i1 = (w + sag) / s; n = h; }
  else if (kind === 3) { i0 = (Math.max(0, L.RG[0] - 90) - sag) / s; i1 = (Math.min(w, L.RG[2] + 90) + sag) / s; n = h; }
  else if (k === 4) { lv = 6; i0 = -(Math.max(f[2], f[3]) + sag) / (44 * s) * 32; i1 = (h - Math.min(f[2], f[3], 0)) / s; }
  else if (k === 5) { i1 = (L.BXA[3] / 2 + 10) / s; i0 = -i1; }
  else { i0 = (-sag - 40) / s; i1 = (h + 40) / s; }
  i0 = Math.floor(i0) - 1; const rows = Math.ceil(i1) + 2 - i0, own = new Float32Array(rows * lv * 4), hot = [];
  for (let r = 0, o = 0; r < rows; r++) for (let v = 0; v < lv; v++, o += 4) {
    const i = i0 + r; let c = kind === 3 ? Math.fround(i * Math.fround(1.137)) : i, l = v; if (k === 1) c -= all * Math.pow(2, v) * Math.floor(c / (all * Math.pow(2, v))); if (tree) for (let j = 0; j < 7 && l > 0 && c % 2 === 0; j++) { c /= 2; l--; }
    const a = dice(c + l * 31, k + 1), b = dice(c + l * 17, k + 5), on = a > 0.976 && (!tree || l < 1.5), gone = kind === 3 && (Math.abs(i * s - (L.RG[0] + L.RG[2]) * 0.5) - (L.RG[2] - L.RG[0]) * 0.5) / (ph ? 3 : 46) + 1 > dice(c, 11) * 1.05;
    own[o] = gone ? -1 : a + (on ? 2 : 0); own[o + 1] = b; own[o + 2] = tree ? dice(c + l * 7, 3) : dice(i, 9); own[o + 3] = c + l / 16; if (on && !gone) hot.push([i, v, b]);
  }
  const edge = new Float32Array(16), m = ph ? 12 : 30, from = (v) => (k === 1 ? mid * 2 ** v - 1 : 2 ** v < 44 ? m + (1 - Math.sqrt(1 - (2 ** v / 44) ** 1.25)) / 2 * (w - 2 * m) : w / 2) / q;
  if (tree) for (let v = 0; v < 8; v++) { const a = edge[v * 2] = Math.ceil(from(v) - 0.49) + 0.5; edge[v * 2 + 1] = Math.max(a, Math.floor(from(v + 1) - 0.51) + 0.5); }
  return { tb: [i0, 0, q], w: Math.ceil(n / q), h: rows, lv, own, hot, edge };
}
/* the place on wire i that is x along: at() once more, for what has to be drawn again where something runs along a wire */
function place(f, L, S, i, x) {
  const [k, s, a, b] = f, w = S.w, h = S.h, ph = h > w, sag = L.FD[1], y = i * s;
  if (k === 0) { const t = (x - w / 2) / (w / 2 - (ph ? 30 : 64)), B = sheaf(f, S), c = Math.floor(y / B + 0.5) * B; return [x, c + (y - c) * (1 - 0.96 * Math.min(Math.pow(t, 8), 1)) + sag * (1 - t * t) + a * (x - w / 2)]; }
  if (k === 1) { const n = (i / (round(s, S) * Math.pow(2, Math.floor(Math.log2((x + 1) / hub(S))))) - 0.5) * 6.2832, X = Math.cos(n) * x; return [X + a, Math.sin(n) * x + sag * 1e-5 * X * X * 1440 / w + b]; }
  if (k < 3) { let X = y; for (let j = 0; j < 5; j++) X = y - sag * 0.5 * Math.sin(x / 210 + X / 260) - sag * 0.3 * Math.sin(x / 71 + X / 37); return [X, x]; }
  if (k === 4) { const m = ph ? 12 : 30, t = clamp((x - m) / (w - 2 * m)), g = Math.pow(4 * t * (1 - t), 0.8), l = 44 * g; return [x, (i < 0 ? i / 32 * 44 * s : y / Math.pow(2, Math.floor(Math.log2(Math.max(l, 1)))) * Math.max(l, 0.5)) + lerp(a, b, t) + sag * g]; }
  if (k === 5) return [x, y * lerp(1, 0.075, U.smooth(0.96, 1.9, Math.abs(x - a) / (L.BXA[2] * 0.5))) + b + sag * Math.sin(x / w * 3.1416)];
  const B = ph ? 34 : 40, r = (x - a) / (b - a), t = (r - Math.floor(r)) * 2 - 1, c = Math.floor(y / B + 0.5) * B; return [x, c + (y - c) * (1 - 0.62 * Math.pow(t, 16)) + sag * (1 - t * t)];
}
