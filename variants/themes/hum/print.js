/* the second hand: not a pen but a print. Black and one red on a warm sheet, the greys only worn black; every edge is
   torn along the thing it is on, as paint comes off steel, and red moves in the blacks, slowly, as it does in a shadow
   one looks at for too long. With the eye closed the same street has only the light of a screen that was left on behind a
   window, a cold blue green, and of one street lamp; the red is far down in the shadow.
     CTR  the middle of the glow on the page (px) and its radius (css px)     CK  a clock that runs in held steps
     FOC  x: how far a door is reached for   y: how loud it is   z: where a chimney stands   w: the kind of ground
     (0 the street, 1 a dark room, 2 plain paper, 3 daylight at the end of a room)                                                                      */
/* the line. Every picture of this world hangs in wires: a wire keeps its way across the page and grows thicker where the
   picture is dark, as an engraver's line does (by night it is a line of light, and grows where the picture is bright).
     F1 F2  two ways of stringing: kind, px between wires, two numbers    P1 P2  how far each is strung, and pulled out again
              0 from side to side: they leave six insulators in bundles, spread, and come together again (a slope)
              1 a fan that leaves one place (its x y)      2 leads that hang down      3 folds, each under the other (the middle)
              4 all between the same two places, one hanging lower than the other (their heights)
              5 a loom that opens round the picture and closes again (its x y)
              6 lines in bundles, held on two poles and on every pole after those (where the two stand, across)
            y of what way() gives is how often they have doubled; under 0 there is none here
     BX LV HW  of the pictures: box | k gain erosion scatter | ceiling accent kind(0 light, 1 lines) seed
     FC  how much there is, thinnest wire (px), how far off (units), how loud (px)    FD  wander, sag, a tunnel, unrest
     TN  how a picture is read: a power, how much it is set off from what is round it, over how wide a round (doublings), larger clots of red
     HC  what is cut off a picture's edges    RG  where wires hang (px)    HO  a hole in the wall, and what is behind it: x y r on                                  */
const WIRES = `uniform sampler2D QA,QB;uniform vec4 F1,F2,P1,P2,BXA,BXB,LVA,LVB,HWA,HWB,FC,FD,RG,HO,TN;uniform float HC;
float n2(float x,float s){float i=floor(x);return mix(h1(vec2(i,s)),h1(vec2(i+1.,s)),x-i);}
/* which wire (whole numbers are wires), and how fine they have to be here for the space to be filled: a fan takes more of
   them in as it spreads, each spliced on at a place of its own */
vec2 way(vec4 f,vec2 q){vec2 S=R/D,v=q-f.zw;float s=f.y;bool ph=S.y>S.x;
 if(f.x>5.5){float L=f.w-f.z,B=ph?34.:40.,t=fract((q.x-f.z)/L)*2.-1.,e=t*t,y=q.y-FD.y*(1.-e),c=floor(y/B+.5)*B;e*=e;e*=e;e*=e;return vec2((c+(y-c)/(1.-.62*e))/s,abs(y-c)/(1.-.62*e)>B*.5?-1.:0.);}
 if(f.x<.5){float m=ph?30.:64.,t=(q.x-S.x*.5)/(S.x*.5-m),B=S.y/(ph?8.:6.),y=q.y-FD.y*(1.-t*t)-f.z*(q.x-S.x*.5),e=t*t*t*t,c=floor(y/B+.5)*B;e*=e;if(e>=1.)return vec2(0.,-1.);y=(y-c)/(1.-.96*e);return vec2((c+y)/s,abs(y)>B*.5?-1.:0.);}
 if(f.x<1.5){v.y-=FD.y*1e-5*v.x*v.x*1440./S.x;float r=length(v)+1.;return vec2((atan(v.y,v.x)/6.2832+.5)*floor(377./s),r<60.?-1.:log2(r/60.));}
 if(f.x<2.5)return vec2((q.x+FD.y*.5*sin(q.y/210.+q.x/260.)+FD.y*.3*sin(q.y/71.+q.x/37.))/s,0.);
 if(f.x<3.5)return vec2((q.y+FD.y*1e-5*v.x*v.x*1440./S.x)/s,0.);
 if(f.x<4.5){float m=ph?12.:30.,t=clamp((q.x-m)/(S.x-2.*m),0.,1.),g=pow(max(4.*t*(1.-t),0.),.8),y=q.y-mix(f.z,f.w,t)-FD.y*g,l=44.*g;if(y<0.)return vec2(y/(44.*s),5.4594);return vec2(y/(s*max(l,.5)),l<1.?-1.:log2(l));}
 float u=abs(v.x)/(BXA.z*.5),w=mix(1.,.075,smoothstep(.96,1.9,u));return vec2((v.y-FD.y*sin(q.x/S.x*3.1416))/(s*w),0.);}
/* where along its own wire a place is */
float len(vec4 f,vec2 q){vec2 S=R/D;return f.x>.5&&f.x<1.5?length(q-f.zw)/length(S)*1.1:f.x>1.5&&f.x<2.5?q.y/S.y:q.x/S.x;}
float ton(sampler2D P,vec4 X,vec4 Y,vec4 W,vec2 c,vec2 tn,float i,float sp,bool nt){
 if(Y.x<.002)return 0.;
 vec2 o=max(max(X.xy-c,c-X.xy-X.zw),0.),cu=clamp((c-X.xy)/X.zw,HC,1.-HC),nz=vec2(h1(vec2(i,W.w+3.)),n2(dot(c,tn)/60.,i));
 float L=max(0.,log2(float(textureSize(P,0).x)/X.z*sp*.56)),d=pow(textureLod(P,cu,L).r,TN.x),m=pow(textureLod(P,cu,L+TN.z).r,TN.x),er=Y.z-.45;
 /* past its edge the picture runs on along the wire for a while */
 float ax=abs(tn.x);vec2 far=X.zw*mix(vec2(.03+.12*nz.y)*(ax>.7?clamp(320./X.w,1.,2.6):1.),vec2(.06+.26*nz.x),vec2(ax,1.-ax)),ex=max(vec2(0.),1.-o/far);float x=ex.x*ex.y;x*=x*(3.-2.*x);if(TN.w>.5&&ax<.3)x*=1.-smoothstep(0.,.012,o.x/X.z);
 d=clamp((d+TN.y*(d-m))*Y.y,0.,1.);float t;
 if(W.z<.5&&!nt){vec2 z=exp2(L+3.7)*1.15/vec2(textureSize(P,0));float l=L+3.6,b=(textureLod(P,cu,l).r+textureLod(P,cu+vec2(z.x,0.),l).r+textureLod(P,cu-vec2(z.x,0.),l).r+textureLod(P,cu+vec2(0.,z.y),l).r+textureLod(P,cu-vec2(0.,z.y),l).r)*.2,q=smoothstep(.015+er*.1,.15+er*.4,b);t=q*pow(clamp(1.02-d*1.06,0.,1.),.8);}
 else t=pow(clamp((d-.05-max(0.,er)*.4)*1.15,0.,1.),.9)*(W.z<.5?smoothstep(.1,.24,d):1.);
 if(er>.01)t*=smoothstep(er*1.5-.25,er*1.5+.1,.35+.65*n2(dot(c,tn)*.02,i+9.));
 return min(t,W.x+.08)*x*smoothstep(nz.x*.55,nz.x*.55+.45,Y.x);}
/* how much of a wire is here, the tone it carries, where across it (-1..1), and what it is: 0 a wire, 1 one that carries
   current, 2 one that is lit, 3 what is sent along it, 4 a drop that hangs on it, 5 a drop on one that carries current */
vec4 strung(vec4 f,vec4 p,vec2 q,bool pic,bool nt,out float al){
 vec2 w0=way(f,q);vec4 o=vec4(0.);al=len(f,q);if(w0.y<0.)return o;float lv=floor(w0.y),u=exp2(w0.y-lv)-1.,z2=exp2(lv),F=w0.x*z2,a=way(f,q+vec2(1.,0.)).x*z2-F,b=way(f,q+vec2(0.,1.)).x*z2-F,round_=floor(377./f.y)*z2,best=0.;
 bool ph0=R.y>R.x,fan=f.x>.5&&f.x<1.5,tree=fan||(f.x>3.5&&f.x<4.5);if(fan){a-=round_*floor(a/round_+.5);b-=round_*floor(b/round_+.5);}
 if(abs(a)>1.7)a=F-way(f,q-vec2(1.,0.)).x*z2;if(abs(b)>1.7)b=F-way(f,q-vec2(0.,1.)).x*z2;
 float g=max(length(vec2(a,b)),.014),px=1./g;vec2 nn=vec2(a,b)*px,tn=vec2(-nn.y,nn.x);
 float ss=dot(q,tn),wide=tree?px*2./(1.+u):px,dense=smoothstep(2.,4.,wide),i0=floor(F);
 for(int j=0;j<2;j++){
  float i=i0+float(j),n=i,l=lv;if(f.x>4.5&&f.x<5.5&&abs(i)*f.y>BXA.w*.5+10.)continue;if(f.x>2.3&&f.x<2.5&&(abs(i*f.y-(RG.x+RG.z)*.5)-(RG.z-RG.x)*.5)/(ph0?3.:46.)+1.>h1(vec2(i*1.137,11.))*1.05)continue;if(f.x>2.3&&f.x<2.5)n=i*1.137;if(fan)n=mod(n,round_);if(tree)for(int k=0;k<7;k++){if(l<.5||mod(n,2.)>.5)break;n*=.5;l-=1.;}
  float h=h1(vec2(n+l*31.,f.x+1.)),h2=h1(vec2(n+l*17.,f.x+5.)),e=h2>.5?al:1.-al;if(fan)e=al;
  if(step(e,p.x*1.55-h*.5)*step(p.y*1.55-h*.5,e)<.5)continue;
  float off=(n2(ss/150.+h*40.,i)-.5)*FD.x+sin(ss/mix(60.,190.,h2)+h*6.)*sin(CK*(9.+h*23.))*FC.w*(.4+h)/px;if(FD.w>0.)off+=(n2(ss/26.+floor(CK*9.)*3.1,i+4.)-.5)*FD.w;
  float d=(F-i-off)*px,t=0.,room=min(wide,f.y*2.4),grown=1.,tie=0.,what=h>.976&&(!tree||l<1.5)?1.:nt&&h2>.95?2.:0.;vec2 c=q-nn*d;
  /* spliced on: it begins somewhere, now and then under a clamp */
  if(tree&&l>=lv&&lv>0.){float bu=.1+.8*h1(vec2(n+l*7.,3.)),w=(u-bu)*z2*(fan?60.:24.);if(w<0.)continue;grown=min(1.,w/14.);if(h2>.8&&w<9.)tie=2.5;}
  /* a lead that nobody has plugged in */
  if(f.x>1.5&&f.x<2.5&&h2>.86&&(!pic||abs(c.x-BXA.x-BXA.z*.5)>BXA.z*.56)){float en=.5+.45*h1(vec2(i,9.));if(al>en)continue;if(al>en-.016)tie=2.6;}
  if(pic&&!nt)t=max(ton(QA,BXA,LVA,HWA,c,tn,i,min(px,f.y*1.5),nt),ton(QB,BXB,LVB,HWB,c,tn,i,min(px,f.y*1.5),nt));
  float hf=max(max(.5*FC.y*(.5+h2)*mix(.4,1.,dense),.5*room*t*.97)*grown,tie);hf+=(n2(ss/9.,i+7.)-.5)*min(1.6,hf*.45);
  /* what is sent */
  if(what==1.&&f.x>2.3&&f.x<2.5)hf=max(hf,.75);
  if(what==1.){float pl=fract(CK*(.07+.1*h2)+h2*7.);if(abs(e-pl)<.022){hf=max(hf,1.9);what=3.;}}
  float cv=clamp((hf-abs(d))*D+.5,0.,1.)*min(1.,hf*2.2);if(px<1.6)cv=mix(min(1.,hf*(nt?.9:2.4)/px),cv,smoothstep(.7,1.6,px));if(cv>best){best=cv;o=vec4(cv,t,d/max(hf,.5),what);}
  /* by night it is not the wire that thickens: it has rained, and in each drop that hangs on it there is a light */
  if(pic&&nt){
   float ax=abs(tn.x),cc=fan?length(c-f.zw):ax>.5?c.x:c.y,de=fan?(dot(tn,c-f.zw)<0.?-1.:1.):ax>.5?tn.x:tn.y,B=f.y*(tree?1.25:.86),ph=h1(vec2(n+l*3.,8.)),id=floor(cc/B+ph);vec2 qb=c+tn*((id+.5-ph)*B-cc)/de;
   t=max(ton(QA,BXA,LVA,HWA,qb,tn,i,min(px,f.y*1.3),nt),ton(QB,BXB,LVB,HWB,qb,tn,i,min(px,f.y*1.3),nt));t*=.93+.14*h1(vec2(id+n*7.,floor(CK*5.)));if(FD.w>0.)qb.y+=FD.w*pow(fract(CK*.7+h1(vec2(id,n))),2.)*60.*step(.5,h1(vec2(id,n+3.)));
   float rb=.5*min(min(wide,f.y*2.),B*1.5)*sqrt(t)*1.03*grown,bd=rb<.3?0.:clamp((rb-length(q-qb-vec2(0.,rb*.25)))*D+.5,0.,1.)*min(1.,rb*1.3);if(bd>.04&&bd+1.>best){best=bd+1.;o=vec4(bd,t,0.,what==1.||what==3.?5.:4.);}}
 }
 return o;}
vec3 inked(vec3 col,vec4 w,vec2 q,float al,float acc,bool nt){
 if(w.x<=0.)return col;vec3 k;
 float sp=acc>0.&&!nt&&w.y>.7?step(1.-acc*3.,h1(floor(q/vec2(9.,5.))+floor(CK*7.))):0.;
 if(nt){
  if(w.w>3.5){k=mix(vec3(.3,.6,.61),vec3(.87,.97,.94),smoothstep(.12,.72,w.y));if(w.w>4.5)k=mix(vec3(.5,.03,.08),vec3(.92,.2,.27),w.y);}
  else k=w.w>2.5?vec3(.93,.3,.36):w.w>1.5?vec3(.46,.68,.66):w.w>.5?vec3(.58,.045,.1):vec3(.085,.235,.255);
 }else{
  k=w.w>.5?vec3(.47,.055,.09):vec3(.126,.108,.1);
  /* red lives where it is darkest, and moves there */
  if(w.y>.7&&w.w<.5){float r=TN.w>.5?nl(q*.0125+vec2(CK*.012,CK*-.02))*.68+nl(q*.041+4.)*.25+nl(q*.13)*.09:nl(q*.016+vec2(CK*.012,CK*-.02))*.58+nl(q*.05+4.)*.3+nl(q*.13)*.16;k=mix(k,vec3(.335,.045,.07),stp(r,TN.w>.5?.63:.6));}
  if(w.y>.3&&abs(w.z+.4)<.17)k=mix(k,k.r>.3?vec3(.6,.2,.22):vec3(.43,.355,.325),.62);if(sp>.5||w.w>2.5)k=vec3(.66,.055,.1);}
 return mix(col,k,w.x);}
vec3 wires(vec3 col,vec2 q,float z,float keep,bool nt){
 if(FC.x<.002||z<FC.z)return col;
 vec2 e=max(max(RG.xy-q,q-RG.zw),0.);float a1,a2,k=FC.x*smoothstep(.1,.7,keep);if(k<.01||max(e.x,e.y)>90.)return col;
 if(F2.x>2.3&&F2.x<2.5){if(e.y>0.)return col;}else k*=step(max(e.x,e.y)/90.,h1(floor(q/9.))+.02);
 if(P1.y<.999&&F1.x>=0.){vec4 w=strung(F1,P1,q,false,nt,a1);w.x*=k;col=inked(col,w,q,a1,0.,nt);}
 /* a loom stands in the light of the room behind it, or in front of its dark */
 if(F2.x>4.5&&LVA.x>.002){vec2 o=max(max(BXA.xy-q,q-BXA.xy-BXA.zw),0.)/BXA.zw;float hz=(1.-smoothstep(0.,.42,length(o)+(nl(q*.012)-.5)*.16))*LVA.x*k;if(F2.x>5.5)hz*=.7;col=nt?mix(col,vec3(.012,.05,.062),hz*.74):mix(col,vec3(.975,.955,.935),hz*.86);}
 if(F2.x>=0.){vec4 w=strung(F2,P2,q,true,nt,a2);w.x*=k;col=inked(col,w,q,a2,max(HWA.y,HWB.y),nt);}
 return col;}
/* going down a string of insulators: skirt under skirt, coming up out of the dark */
vec3 shaft(vec3 col,vec2 q,float k,bool nt){
 vec2 v=q-HO.xy,S=R/D;float r=length(v)+.01,a=atan(v.y,v.x),L=log(r/length(S)*2.)*2.3+9.-CK*2.6,i=floor(L),f=fract(L),h=h1(vec2(i,2.)),wob=(nl(vec2(a*3.,i))-.5)*.12;
 if(h>k*1.3)return col;f=clamp(f+wob*f*(1.-f)*4.,0.,1.);bool rd=mod(i,5.)<.5;float li=.5+.5*cos(a+2.2),deep=smoothstep(.02,.34,r/length(S));
 float t=smoothstep(.0,.16,f)*(.35+.65*li)*mix(1.,.72,smoothstep(.5,.62,f)-smoothstep(.8,.84,f))*deep;t+=(nl(vec2(a*22.,L*5.))-.5)*.2;
 vec3 c=vec3(.126,.108,.1);if(nt){c=mix(vec3(.006,.022,.03),vec3(.18,.46,.48),smoothstep(.1,.75,t));c=mix(c,rd?vec3(.86,.16,.21):vec3(.82,.95,.92),step(.9,f)*(.4+.6*li)*deep);}
 else{c=mix(c,rd?vec3(.3,.055,.075):vec3(.43,.355,.325),stp(t,.2));c=mix(c,rd?vec3(.47,.07,.105):vec3(.8,.745,.71),stp(t,.36));c=mix(c,rd?vec3(.6,.1,.135):vec3(.965,.94,.915),stp(t,.6));}
 return c;}
`;
const PRINT = `uniform vec3 CTR;uniform vec4 FOC;uniform float CK;
/* the wall: its picture and where that lies on the page (px); how far the sets are on, how much is being typed, what goes
   through all of them; and the pointer, which is a magnet */
uniform sampler2D EA;uniform vec4 EB,EP;uniform vec3 EW;
/* a street lamp by night: x y, how far it reaches, how bright; and up to what depth nothing is left out round the words */
uniform vec4 SL;uniform float KD;
float nl(vec2 p){vec2 i=floor(p),f=p-i;return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float stp(float q,float t){return smoothstep(t-.012,t+.012,q);}
${WIRES}float fk(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*nl(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.3;a*=.52;}return s;}
/* what a set shows when nobody is watching it */
float tv(vec2 u,float k,float s){
 float t=CK*.9+s*9.;vec2 q=u*2.-1.;float r=dot(q,q),v=0.;
 if(k<.5){v=h1(floor(u*vec2(84.,58.))+floor(t*9.));v=mix(v,h1(vec2(floor(u.y*58.),floor(t*7.))),.35);}
 else if(k<1.5){float w=u.x*3.1416;v=.82;float a=.74-.17*sin(w)*(1.+.05*sin(t)),b=.6-.2*sin(w*1.03+.1),c=.86-.1*sin(w);v*=smoothstep(.006,.014,abs(u.y-a))*smoothstep(.006,.014,abs(u.y-b))*smoothstep(.004,.012,abs(u.y-c));
  v*=step(.028,abs(u.x-.3+u.y*.03))*step(.5,step(.5,max(abs(u.x-.3)/.17,abs(u.y-.79)/.012)*.5));v*=step(.13+.09*n1(vec2(u.x*9.+s*3.,2.))+.03*h1(vec2(floor(u.x*22.),s)),u.y);}
 else if(k<2.5){float y=.5+.24*sin(u.x*15.+t*2.)*sin(u.x*3.1416)*(.6+.4*sin(t*.7+u.x*4.));v=.1+.9*(1.-smoothstep(.0,.035,abs(u.y-y)))+.2*step(.96,fract(u.x*8.))+.2*step(.95,fract(u.y*6.));}
 else if(k<3.5){vec2 c=u*vec2(26.,15.);vec2 i=floor(c);float w=floor(h1(vec2(i.y+floor(t*.31),s))*21.);v=step(i.x,w)*step(1.,i.x)*step(.35,h1(i+floor(t*.31)))*step(.22,fract(c.y))*step(fract(c.x),.8);v=.07+v*.86;}
 else if(k<4.5){float b=floor(u.y*17.),o=(h1(vec2(b,floor(t*1.3)))-.5)*step(.72,h1(vec2(b,floor(t*1.3)+4.)))*.3;vec2 e=vec2((u.x-.5+o)*1.3,u.y-.5);v=.06+.8*step(length(e),.34)*(.55+.45*step(e.x*.9+e.y*.4,.04))*(.75+.25*step(.3,fract(u.y*17.)));}
 else{v=.08+.9*step(max(abs(u.x-.42)/.15,abs(u.y-.6)/.2),1.)*step(.035,abs(u.x-.42))*step(.04,abs(u.y-.62));v+=.25*step(abs(u.x-.42),.16+(.4-u.y)*.4)*step(u.y,.4);}
 v*=.86+.14*step(.42,fract(u.y*46.));v*=.9+.16*sin((u.y*1.4+t*.13)*6.283);return clamp(v*(1.-r*.24),0.,1.);}
void main(){
 vec2 p=gl_FragCoord.xy,sp=vec2(p.x,R.y-p.y);bool night=NIGHT>=.42;
 float win=0.;if(WIN>.5)night=!night;
 if(WIN>.5){vec2 h=(sp-HB.xy)/HB.zw;if(any(lessThan(h,vec2(0.)))||any(greaterThan(h,vec2(1.))))discard;float m=texture(HM,h).r,g=h1(vec2(floor(sp.y/D/5.),3.));win=step(g,WK*1.08-.04);if(m<.5||win<.5)discard;}
 float keep=1.;
 if(ZN>0){float rag=(fk(sp/D*vec2(.012,.03))-.5)*54.;for(int i=0;i<14;i++){if(i>=ZN)break;vec4 z=Z[i];vec2 q=abs(sp-z.xy)-z.zw;float d=length(max(q,0.))+min(max(q.x,q.y),0.);keep=min(keep,mix(1.,smoothstep(-2.,2.,d/D+rag),ZK[i]));}}
 /* it was not printed in one go: one patch of it after the other is laid down again, a hair beside where it was. Never the whole sheet at once */
 vec2 wq=sp/D;float te=mod(floor((TK+floor(h1(floor((wq+(vec2(n1(wq*.013),n1(wq*.013+77.))-.5)*170.)/88.)+5.)*7.))/7.),5.)*.37;
 vec2 wob=(vec2(n1(wq*.03+te*7.1),n1(wq*.03+41.+te*7.1))-.5)*.9*D+(vec2(n1(wq*.31+te*3.),n1(wq*.31+19.+te*3.))-.5)*.7*D,c=p+wob;
 vec4 g=texelFetch(G0,lim(c),0);float dz=texelFetch(GZ,lim(c),0).r,z=lin(dz);bool sky=dz>.99999,in_=false;vec2 cs=sp/D;
 if(HO.w>.5){float hr=HO.z*(1.+(nl(vec2(atan(cs.y-HO.y,cs.x-HO.x)*7.,floor(CK*9.)))-.5)*.16);in_=length(cs-HO.xy)<hr;if(in_&&z>34.)sky=true;}
 float mat=floor(g.b*255.+.5);vec3 n=oct(g.rg);
 vec2 uv=sp/R,ca=(sp-CTR.xy)/D/CTR.z;
 vec4 wp=IVP*vec4(c/R*2.-1.,(sky?.9999:dz)*2.-1.,1.);vec3 P=wp.xyz/wp.w;
 float edge=max(abs(uv.x-.5),abs(uv.y-.5))*2.,r=length(ca*vec2(.86,1.));
 /* the sheet: warm paper, browner where hands have held it; or the tube, lit from its middle */
 vec3 pap=mix(vec3(.984,.969,.953),vec3(.87,.895,.89),FOC.x*.9),col;
 pap-=((n1(sp/D*vec2(.7,.1))-.5)*.5+(n1(sp/D*vec2(.12,.6)+7.)-.5)*.5)*.014;
 {float st=smoothstep(.86,1.06,edge+(fb(sp/D*.006)-.5)*.3);pap=mix(pap,pap*vec3(.94,.88,.83),st*.7);
  vec2 q=sp/D/6.;vec2 i=floor(q);float hh=h1(i);if(hh>.985){float d=length(q-i-.5-(vec2(h1(i+3.),h1(i+5.))-.5)*.6);pap=mix(pap,vec3(.45,.3,.24),(1.-smoothstep(.04,.16,d))*smoothstep(.3,1.,edge)*.7);}}
 vec3 blu=mix(vec3(.17,.43,.46),vec3(.062,.2,.235),smoothstep(0.,.62,r));blu=mix(blu,vec3(.022,.08,.105),smoothstep(.5,1.2,r));blu=mix(blu,vec3(.009,.03,.043),smoothstep(1.,1.95,r));
 vec3 K=vec3(.126,.108,.1),B=vec3(.235,.185,.165),M=vec3(.43,.355,.325),Gy=vec3(.64,.565,.525),W=vec3(.8,.745,.71),V=vec3(.905,.865,.835),R1=vec3(.315,.06,.076),R2=vec3(.5,.078,.108);
 col=night?blu:pap;
 if(in_&&sky){z=1e5;if(FD.z>.002)col=shaft(col,cs,FD.z,night);}
 else if(sky){
  vec3 dr=normalize(P-EYE);float el=dr.y/max(.05,length(dr.xz)),az=atan(dr.x,-dr.z);
  if(FOC.w<.5){
   float r1=.008+.032*fb(vec2(az*6.,1.))+.004*nl(vec2(az*110.,2.)),r2=.001+.018*fb(vec2(az*11.,5.))+.008*nl(vec2(az*160.,3.))+.009*h1(vec2(floor(az*150.),1.))*step(.55,h1(vec2(floor(az*150.),4.)));
   if(night){col=mix(col,blu*.62,step(el,r1));col=mix(col,blu*.36,step(el,r2));vec2 lq=vec2(az*150.,el*190.),li=floor(lq);float lh=h1(li+3.);if(lh>.93&&el<r2&&el>-.012)col=mix(col,lh>.985?vec3(.8,.14,.18):vec3(.72,.93,.88),step(length(lq-li-.5),.2)*step(.12,fract(lh*77.+floor(CK*1.3)*.07)));}else{col=mix(col,vec3(.915,.872,.85),step(el,r1)*.85);col=mix(col,vec3(.835,.775,.75),step(el,r2)*.85);}
   /* one chimney still works */
   float sx=az-FOC.z;if(abs(sx)<.3){float ch=step(abs(sx),.0034)*step(el,.088),a=clamp((el-.088)/.17,0.,1.),cx=a*.075+(fb(vec2(el*13.-CK*.09,4.))-.5)*.07*a,wd=.004+a*.04,sm=(1.-smoothstep(wd*.6,wd,abs(sx-cx)))*step(.088,el)*(1.-a)*step(.42+.22*a,fk(vec2(sx*42.,el*30.-CK*.3)));
    col=mix(col,night?mix(blu*.4,blu*1.5,sm*(1.-ch)):vec3(.74,.68,.665),max(ch*.9,sm*.55));}}
  else if(FOC.w<1.5)col=night?blu*.4:K;
  /* the far end of a long room: whatever is out there is mostly light */
  else if(FOC.w>2.5){float r1=.012+.03*fb(vec2(az*9.,1.))+.012*h1(vec2(floor(az*70.),1.));if(night)col=mix(vec3(.5,.84,.83),vec3(.3,.62,.64),smoothstep(-.02,.16,abs(el-.02)));else col=mix(col,vec3(.86,.8,.775),step(el,r1)*smoothstep(-.09,.02,el)*.9);}
 }else{
  vec4 fa=texelFetch(G1,lim(c),0);if(FL<.5){fa.zw=exp2((fa.zw-.5)*12.);fa.xy*=fa.zw;}
  float id=g.a*7.31+mat,rs=fract(id*13.7),mpp=z*PX*D,det=1.-smoothstep(.12,.6,mpp),big=1.-smoothstep(.5,2.6,mpp);
  float nd=dot(n,SUN),sh=nd>0.?(HO.w>.5&&z<14.?1.:shade(P,n)):0.,lit=max(0.,nd)*sh;
  float ao=0.;{float rr2=clamp(3.4/(z*PX),4.*D,40.*D),j=h1(p*.77)*6.283;for(int i=0;i<6;i++){float a=float(i)*2.399+j;vec2 o=vec2(cos(a),sin(a))*rr2*sqrt((float(i)+.6)/6.);float zi=lin(texelFetch(GZ,lim(c+o),0).r);float d=z-zi;ao+=smoothstep(.2,1.6,d)*(1.-smoothstep(7.,20.,d));}ao/=6.;}
  /* the line round a pale thing: where the next thing is behind this one, or its face turns */
  float e=0.,lw=clamp(5./pow(max(z,1.),.4),.6,1.5)*D;
  for(int i=0;i<8;i++){float a=float(i)*.7854+.39;ivec2 q=lim(c+vec2(cos(a),sin(a))*lw);vec4 gi=texelFetch(G0,q,0);float zi=lin(texelFetch(GZ,q,0).r);bool df=mat==6.?zi-z>.25&&abs(gi.a-g.a)>.002:(abs(gi.a-g.a)>.002&&dot(oct(gi.rg),n)<.98)||dot(oct(gi.rg),n)<.8||abs(zi-z)>.03*z+.2;if(df&&zi>=z-.05)e+=1.;}
  e=smoothstep(1.,3.8,e);
  /* paint comes off along a thing: long tears, small flakes, and pin holes */
  vec2 su=fa.xy+vec2(floor(id*31.),floor(id*57.));
  float tear=(fk(su*vec2(.42,.13))-.5)*big,fine=(fk(su*vec2(2.7,1.1)+40.)-.5)*det,dots=0.;{vec2 dq=su*1.9,di=floor(dq);if(h1(di+2.)>.9)dots=step(length(dq-di-.5-(vec2(h1(di+5.),h1(di+7.))-.5)*.6),.08+.13*h1(di+8.))*det;}
  float k=lit+(n.y>.6?.06:0.)-ao*.42,nar=smoothstep(.3,2.2,min(fa.z,fa.w));
  float q=0.;bool red=false;
  if(mat==3.||mat==18.){
   /* painted steel, and the poles down the street: black in the shade, then red, and grey where the red has gone */
   q=k+tear*1.05+fine*.42;float worn=fk(su*vec2(.3,.085)+vec2(3.,CK*.004))+(k-.55)*.55+fine*.3+(mat==18.?.12+smoothstep(20.,75.,P.y)*.3:0.);
   float t0=mat==18.?.34:.5;red=worn<.56;
   col=mix(K,red?R1:B,stp(q,t0));col=mix(col,red?R2:Gy,stp(q,t0+.07));col=mix(col,red?R2*1.1:W,stp(q,t0+.42)*(red?.6:1.));
   if(!red&&q>t0+.07)col=mix(col,B,dots);
  }else if(mat==2.){
   /* a cable: black, a dull light along its back where it is thick enough to have one */
   q=n.y+fine*.5;col=mix(K,M,stp(q,.66)*(1.-smoothstep(.05,.12,mpp))*step(.55,sh+.4));
  }else if(mat==4.){
   /* leaves: red where the sun gets in, black where it does not */
   float cl=fb(P.xy*.09/max(1.,mpp*3.)+P.z*.02+5.)+(h1(vec2(id*91.,3.))-.5)*.16;q=max(0.,nd)*.2+(n.y+.2)*.12+cl;
   col=mix(K,R1*1.12,stp(q,.62));col=mix(col,R2,stp(q,.72));
  }else if(mat==35.){
   /* black enamel: quiet, so that one can read on it. Along its edges it has been worn off; the crimson moves far down in it */
   float ed=min(min(fa.x,fa.z-fa.x),min(fa.y,fa.w-fa.y))+(fk(su*vec2(2.6,2.6))-.5)*.5;q=k+fine*.1;col=mix(K,mix(K,B,.62),stp(q,.3));
   float bl=fb(cs*.0052+id*3.+vec2(CK*.006,CK*-.011))+(nl(cs*.05)-.5)*.05;col=mix(col,vec3(.235,.055,.066),stp(bl,.57)*.9);col=mix(col,vec3(.33,.06,.078),stp(bl,.64)*.9);
   col=mix(col,M,stp(-ed,-.06)*stp(q,.3));col=mix(col,Gy,stp(-ed,.02)*stp(q,.3));
  }else if(mat==19.){col=vec3(.8,.735,.71);q=1.;
  }else if(mat==20.){col=K;
  }else if(mat==23.){
   /* bakelite: smooth, yellowed, its shade cut with a knife */
   q=k+fine*.12;col=mix(K,M,stp(q,.12));col=mix(col,Gy,stp(q,.2));col=mix(col,vec3(.93,.885,.83),stp(q,.42));
  }else if(mat==24.){col=night?vec3(.8,.07,.12):K;
  }else if(mat==29.){col=K;
  }else if(mat==28.){
   /* a floor that has been walked on: pale, and the light of the far end lies on it */
   float m1=fk(P.xz*vec2(.2,.06))-.5;q=k+m1*.7+fine*.2;col=mix(vec3(.66,.585,.55),vec3(.8,.745,.715),stp(q,.2));col=mix(col,vec3(.915,.88,.855),stp(q,.44));
  }else if(mat==22.){
   /* a wall inside: where the sun falls it is the sheet itself; the rest is a thin wash, rubbed */
   float m1=(fk(P.xy*.045)-.5),m2=(fk(P.xy*vec2(.5,.13)+9.)-.5);q=k+fine*.3;vec3 w1=mix(vec3(.815,.755,.725),vec3(.7,.63,.6),stp(m1+m2*.5,.07));w1=mix(w1,vec3(.6,.525,.495),stp(m1*1.2+m2*.7+edge*.1,.22));
   col=mix(w1,pap,stp(k+m2*.25,.3));float cr=abs(fk(P.xy*.075+31.)-.5);col=mix(col,vec3(.55,.47,.44),(1.-smoothstep(.002,.005,cr))*step(.66,nl(P.xy*.06+3.))*.8);
  }else if(mat==5.){
   /* roof tiles: a dull light on every ridge */
   q=k*.75+max(0.,n.y)*.34-ao*.2+tear*.3+fine*.4;col=mix(K,B,stp(q,.16));col=mix(col,M,stp(q,.27));col=mix(col,Gy,stp(q,.5));
  }else if(mat==9.){
   /* plaster, stained from above */
   float st=(fk(vec2(su.x*.3,su.y*.03))-.5)*.3*big;q=(.5+k*.6)+tear*.3+fine*.22+st-smoothstep(9.,0.,fa.y)*.3*step(6.,fa.w);col=mix(K,B,stp(q,.2));col=mix(col,M,stp(q,.34));col=mix(col,mix(M,Gy,.75),stp(q,.48));col=mix(col,W*.92,stp(q,1.02));
  }else if(mat==6.){
   /* porcelain: pale, its shade sharp, a cold light on the rim */
   q=.34+(lit+max(0.,n.y)*.25-ao*.3)*.95+tear*.25+fine*.25-max(0.,-n.y)*.45;col=mix(K,B,stp(q,.2));col=mix(col,M,stp(q,.3));col=mix(col,Gy,stp(q,.42));col=mix(col,W,stp(q,.7));col=mix(col,V,stp(q,1.02));
  }else if(mat==1.){
   /* dark iron: what light it takes is brown, and rust sits in it */
   q=k*.62+tear*.5+fine*.4;col=mix(K,B,stp(q,.3));col=mix(col,M,stp(q,.42));col=mix(col,Gy*.94,stp(q,.62));
   float ru=stp(fk(su*vec2(.7,.4)+9.),.7)*stp(q,.22);col=mix(col,R1,ru*.9);
  }else{
   /* pale metal: grey in the light, black out of it, chipped, a little rust */
   q=k+.05+tear*mix(.3,.62,nar)+fine*.38;col=mix(K,B,stp(q,.2));col=mix(col,M,stp(q,.29));col=mix(col,Gy,stp(q,.4));col=mix(col,W,stp(q,.8));
   float ru=stp(fk(su*vec2(.5,.22)+3.),.655)*stp(q,.3);col=mix(col,R1*1.1,ru);col=mix(col,B,dots*stp(q,.4));
  }
  float pale=(mat==0.||mat==5.||mat==6.||mat==9.)?1.:(mat==3.||mat==18.||mat==1.)?.6:0.;
  col=mix(col,K,e*pale*(1.-smoothstep(.2,1.4,mpp)));
  /* red in the blacks: it crawls */
  if(mat<2.||mat==3.||mat==9.||mat==18.){float bl=fb(su*vec2(.085,.04)*(mat==1.?1.2:.8)+vec2(CK*.0075,CK*.012)+3.)+fine*.22;float bk=stp(bl,mat==1.?.61:.575)*(1.-stp(q,.2))*big;col=mix(col,vec3(.27,.045,.062),bk*.9);col=mix(col,R2,bk*stp(bl,.66)*.8);}
  if(mat==7.){
   /* a tube with nothing on it but what is written there: pale by day; by night it is the light of the room. A window stands at its side, narrow, where the glass turns away: nothing is written there */
   vec2 u=fa.xy/fa.zw,h=min(u,1.-u)*fa.zw;float cr=min(fa.z,fa.w)*.085,rd=length(max(cr-h,0.))-cr,vg=pow(length((u-.5)*vec2(1.5,1.6)),2.4),ln=step(.5,fract(sp.y/D/3.));
   vec2 wq=vec2(u.x-.912+(u.y-.76)*(u.y-.76)*.5,u.y-.76+(u.x-.912)*.35);float wn=step(abs(wq.x),.02)*step(abs(wq.y),.115)*step(.0022,abs(wq.x-.003))*step(.0045,abs(wq.y-.02))*step(.0045,abs(wq.y+.052));
   if(night){col=mix(vec3(.052,.2,.21),vec3(.02,.1,.115),clamp(vg*.9,0.,1.));col*=.93+.14*ln+.03*sin((u.y*1.3+CK*.11)*6.283);col+=wn*vec3(.02,.05,.052);}
   else{col=mix(vec3(.972,.958,.925),vec3(.82,.795,.765),clamp(vg*.75,0.,1.));col*=1.-.022*ln;col=mix(col,vec3(1.,.995,.98),wn*.7);}
   col=mix(col,K*(night?.3:1.),smoothstep(-.12,.04,rd));}
  if(mat==37.){
   /* the pane of the bell at the gate: the eye of whoever looks out, in lines that swell where the engraver cut deep.
      EB: which of the eight (column, row), how high the picture is, how much it shakes. EP: how near it has come, and whether
      it has gone and only its trace is left in the glass */
   vec2 u=fa.xy/fa.zw,h=min(u,1.-u)*fa.zw,sz=fa.zw/mpp,v=u*2.-1.;float cr=min(fa.z,fa.w)*.085,rd=length(max(cr-h,0.))-cr,vg=dot(v,v),t9=floor(CK*9.),pit=clamp(sz.y/60.,3.2,6.5),ln=(1.-u.y)*sz.y/pit+sin(u.x*sz.x*.05+CK*31.)*EB.w*.7,fr=fract(ln),jr=floor(ln);
   vec2 q=vec2(u.x,.5+((jr+.5)*pit/sz.y-.5)/max(EB.z,.012));q.x+=(h1(vec2(jr,t9))-.5)*(.003+EB.w*.07+(1.-EB.z)*.12);q-=.5;q.y*=sz.y/sz.x*1.75;q=q*(1.+.045*vg)/(1.+.55*EP.x)+.5;
   vec2 at=(EB.xy+q)/vec2(4.,2.);float L=max(0.,log2(448./sz.x*pit*.42/(1.+.55*EP.x))),ins=step(0.,min(q.x,q.y))*step(max(q.x,q.y),1.),a=textureLod(EA,at,L).r*ins,m=textureLod(EA,at,L+4.).r*ins,t;
   vec2 wq=vec2(u.x-.912+(u.y-.76)*(u.y-.76)*.5,u.y-.76+(u.x-.912)*.35);float wn=step(abs(wq.x),.02)*step(abs(wq.y),.115)*step(.0022,abs(wq.x-.003))*step(.0045,abs(wq.y-.02))*step(.0045,abs(wq.y+.052));
   /* by night it is lit from the tube itself: the light is on the lid and in the white, and dies away behind it */
   if(night){float r9=length((q-vec2(.5,.53))*vec2(2.25,2.1));t=pow(1.-clamp(a*1.2,0.,1.),1.5)*exp(-r9*r9*r9)*(.55+.45*min(1.,m*3.3))*ins;}else t=clamp(pow(a,.82)*1.12+.6*(a-m),0.,1.);t*=1.-.8*EP.y;
   float cv=clamp((.1+.9*t-abs(fr-.5)*2.)*pit*.5*D+.5,0.,1.);
   if(night){vec3 gd=mix(vec3(.03,.115,.13),vec3(.012,.05,.06),clamp(vg*.55,0.,1.)),lt=mix(vec3(.12,.34,.36),vec3(.8,.97,.93),smoothstep(.05,.62,t));lt=mix(lt,vec3(.62,.09,.17),smoothstep(.7,.92,a));col=mix(gd,lt,cv*(1.-.25*vg))+wn*vec3(.02,.05,.052);}
   else{vec3 gd=mix(vec3(.965,.952,.92),vec3(.82,.795,.765),clamp(vg*.5,0.,1.)),ik=K;float rr=nl(cs*.0125+vec2(CK*.012,CK*-.02))*.68+nl(cs*.041+4.)*.32;ik=mix(ik,vec3(.36,.045,.075),stp(rr,.58)*step(.6,t));col=mix(gd,ik,cv);col=mix(col,vec3(1.,.995,.98),wn*.6*(1.-cv*.6));}
   col=mix(col,K*(night?.3:1.),smoothstep(-.12,.04,rd));}
  if(mat>=10.&&mat<17.){vec2 u=fa.xy/fa.zw,h=min(u,1.-u)*fa.zw;float kk=mat-10.,cr=min(fa.z,fa.w)*.14,rd=length(max(cr-h,0.))-cr,v=tv(u,kk,rs);
   vec3 dk=vec3(.085,.12,.13),lt=mix(vec3(.85,.87,.85),vec3(.6,.79,.77),step(.5,rs));col=mix(dk,lt,v);col=mix(col,vec3(.6,.06,.1),step(.93,rs)*.5*v);col=mix(col,K,smoothstep(-.4,.1,rd));}
  if(mat>29.5&&mat<34.5){
   /* a set of the wall. It is given the whole picture and shows the piece that lies where it stands; its lines swell where the
      chalk was thick, as wires do. Each has a time of its own, and what is near it bends it */
   vec2 u=fa.xy/fa.zw,h=min(u,1.-u)*fa.zw,sz=fa.zw/mpp,v=u*2.-1.,ct=cs-vec2(u.x-.5,.5-u.y)*sz;float cr=min(fa.z,fa.w)*.1,rd=length(max(cr-h,0.))-cr,vg=dot(v,v);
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
   float w=mat==32.?.5:.1+.9*t,cv=off?0.:clamp((w-abs(fr-.5)*2.)*pit*.5*D+.5,0.,1.)*step(.02,EW.x);
   vec2 wq=vec2(u.x-.2+s1*.1+(u.y-.8)*.12,u.y-.8+(u.x-.2)*.1);float wn=step(abs(wq.x),.05)*step(abs(wq.y),.085)*step(.006,abs(wq.x-.006))*step(.006,abs(wq.y+.012));
   if(night){
    vec3 gd=mix(vec3(.03,.115,.13),vec3(.012,.05,.06),vg*.55);if(mat==32.)gd=vec3(.016,.07,.082);vec3 ln3=mix(vec3(.12,.34,.36),vec3(.8,.97,.93),smoothstep(.05,.62,t));if(s2>.93)ln3=mix(ln3,vec3(.8,.12,.2),.8);
    col=mix(gd*(off?.7:1.),mat==32.?vec3(.05,.17,.185):ln3,cv*(1.-.3*vg));col+=wn*vec3(.02,.05,.052)+wv*vec3(.1,.2,.2)*(off?0.:1.);}
   else{
    vec3 gd=mix(vec3(.955,.945,.915),vec3(.83,.81,.78),clamp(vg*.55,0.,1.)),ik=K;if(mat==32.){gd=vec3(.126,.108,.1);ik=vec3(.17,.148,.138);}
    if(t>.62){float rr=nl(cs*.0125+vec2(CK*.012,CK*-.02)+s1*9.)*.68+nl(cs*.041+4.)*.32;ik=mix(ik,vec3(.36,.045,.075),stp(rr,.6));}
    col=mix(gd,ik,cv);if(off)col*=.93;col=mix(col,vec3(1.,.995,.98),wn*.5*(1.-cv));}
   col=mix(col,K*(night?.3:1.),smoothstep(-.1,.03,rd));}
  float glowing=0.;if(mat==7.||mat==37.||(mat>29.5&&mat<34.5))glowing=1.;
  if(mat==21.){vec2 u=fa.xy;float sl=step(.42,fract(u.y/1.15)),on=step(.42,fract(id*5.7));col=mix(K,B,sl*step(.3,lit+.3));if(night&&on>.5){float fl=.72+.28*h1(vec2(floor(CK*7.),id))*step(.5,fract(id*3.1));col=mix(vec3(.05,.16,.18),mix(vec3(.52,.88,.84),vec3(.8,.82,.77),step(.62,fract(id*11.))),(.35+.65*sl)*fl);glowing=1.;}}
  if(mat==8.){col=night?vec3(.95,.24,.27):vec3(.62,.05,.09);glowing=1.;}
  if(mat==27.){col=night?vec3(.74,.97,.93):vec3(.95,.925,.89);glowing=1.;}
  if(mat==36.){col=night?mix(vec3(.21,.44,.44),vec3(.31,.57,.55),smoothstep(.0,.9,fa.y/fa.w)):vec3(.95,.925,.89);glowing=1.;}
  float mist=1.-exp(-pow(z/FAR,HAZE));col=mix(col,mix(vec3(.86,.8,.775),pap,.35),mist*.94);
  if(mat==24.)glowing=1.;
  if(night&&glowing<.5&&mat==22.){float lp=stp(k+tear*.5,.3);col=mix(mix(vec3(.007,.024,.032),vec3(.026,.078,.094),smoothstep(.55,.8,col.g)),mix(vec3(.2,.5,.52),vec3(.075,.215,.245),smoothstep(.2,.95,r))*(.93+.07*sin(CK*9.))*mix(.5,1.,smoothstep(.45,.75,col.g)),lp);}
  else if(night&&glowing<.5){
   /* what the tube makes of it: the same tones, in blue, and the light of the middle in the air before them */
   float l=dot(col,vec3(.36,.52,.12));vec3 nc=mix(vec3(.007,.022,.03),vec3(.34,.6,.59),l*l*1.15+l*.06);
   if(mat==19.||mat==28.)nc*=.42;if(mat==35.){float a=fract(id*5.3);nc+=vec3(.026,.08,.084)*step(.4,a)*(.3+.7*exp(-pow((cs.x+cs.y*.5-R.x/D*(.25+.6*a))/110.,2.)));}if(mat==23.)nc*=.5;if(red||(mat==4.&&col.r>.3))nc=mix(nc,vec3(.2,.014,.042)*(.6+l*1.7),.72);
   col=mix(nc,blu,clamp(.16*(1.-r*.6)+mist*.8,0.,.9));}
 }
 /* what is far is not left out round the words there: it goes pale */
 if(KD>0.)keep=z<KD?1.:max(keep,night?.34:.28);
 col=mix(night?blu*(KD>0.?1.:.9):pap,col,keep);
 if(night&&SL.w>.01){vec2 v=cs-SL.xy;float d=length(v)/SL.z,co=v.y/max(length(v),1.),nn1=.86+.14*nl(cs*.013+CK*.05);col+=vec3(.42,.46,.42)*(smoothstep(.5,.9,co)*exp(-d*2.1)*.5*(sky?1.:.55)+exp(-d*10.)*.75)*SL.w*nn1;}
 if(HO.w<.5||in_)col=wires(col,cs,z,KD>0.?1.:keep,night);
 /* dust, by night: it rises */
 if(night&&WIN<.5){vec2 q=sp/D/52.+vec2(sin(CK*.24)*.1,CK*.13);vec2 i=floor(q);float hh=h1(i+2.);if(hh>.6){float d=length((q-i-.2-vec2(h1(i+3.),h1(i+5.))*.6)*52.),s=.5+h1(i+9.)*.9;col=mix(col,hh>.9?vec3(.75,.1,.15):vec3(.76,.9,.87),(1.-smoothstep(s,s+.8,d))*smoothstep(.45,1.,uv.y)*(.3+.7*step(.3,h1(i+floor(CK*5.)))));}}
 O=vec4(col,1.);
}`;

/* the last pass. By day the print is laid on its sheet: edges smoothed, ink that did not take everywhere. By night it is a
   tube: lines, a glow round what is bright, colours that do not quite meet. And between the two a set is switched:
   the picture falls into one line, the line into a point, and the other picture opens out of it, not steady at once.
     C0   the middle of the page, 0..1     CALM   1: no switching, no tearing
     TL   how much of a tube it is: less where a picture hangs in the wires, which has a grain of its own
     GO   one is being carried from one room to the next: how far (0..1), how fast (0..1), px between two wires; and what was
          up already if one turned round on the way: to 1 the part that was strung, from 1 to 2 the part let out again */
const SHEET = `uniform vec2 RI,C0;uniform float CK,CALM,TL;uniform vec4 GO;
vec3 at(vec2 q){return texture(PIC,vec2(q.x,R.y-q.y)/R).rgb;}
float lu(vec3 c){return dot(c,vec3(.3,.59,.11));}
vec3 fx(vec2 p){vec2 o=vec2(1.)*max(.75,R.x/RI.x);
 vec3 m=at(p);float M=lu(m),a=lu(at(p+vec2(-o.x,-o.y)*.5)),b=lu(at(p+vec2(o.x,-o.y)*.5)),c=lu(at(p+vec2(-o.x,o.y)*.5)),d=lu(at(p+vec2(o.x,o.y)*.5));
 float lo=min(M,min(min(a,b),min(c,d))),hi=max(M,max(max(a,b),max(c,d)));if(hi-lo<.05)return m;
 vec2 dir=vec2(-((a+b)-(c+d)),(a+c)-(b+d));float rm=1./(min(abs(dir.x),abs(dir.y))+max((a+b+c+d)*.03,.008));dir=clamp(dir*rm,-6.,6.)*o;
 vec3 A=.5*(at(p+dir*(1./3.-.5))+at(p+dir*(2./3.-.5))),Q=A*.5+.25*(at(p-dir*.5)+at(p+dir*.5));float l=lu(Q);return l<lo||l>hi?A:Q;}
/* nobody walks here: one is sent over the line. What was seen is strung, wire by wire, from the middle to the edges, thick
   where there was much of it; it goes along the wires in pieces, and out of the same wires the next room is let, wire by wire */
bool sent(vec2 p,bool night,out vec3 c){
 vec2 q=p/D,S=R/D;float k=clamp(GO.x/.24,0.,1.),a=max(k,min(GO.w,1.)),b=max(clamp((GO.x-.74)/.26,0.,1.),(GO.w-1.)*(1.-k)),v=GO.y,B=GO.z,e=q.x/S.x*2.-1.,sg=9.*(1.-e*e)*a+sin(q.x*.021+CK*41.)*1.1*v,y=(q.y-sg)/B+16.,r=floor(y),h=h1(vec2(r,11.)),far=abs(q.x/S.x-C0.x)/max(C0.x,1.-C0.x);
 if(far>a*1.6-h*.6||far<b*1.6-h1(vec2(r,12.))*.6)return false;
 float g=r;for(int i=0;i<14;i++){if(h1(vec2(g,15.))>.82)break;g-=1.;}
 vec2 u=vec2(q.x+((h1(vec2(r,13.))-.5)*.1+(h1(vec2(g,14.))-.5)*.4)*v*S.x,(r-15.5)*B+sg);u.x=S.x-abs(S.x-abs(u.x));
 vec3 s=(at(vec2(u.x-14.,u.y)*D)+at(vec2(u.x-5.,u.y)*D)+at(vec2(u.x+5.,u.y)*D)+at(vec2(u.x+14.,u.y)*D))*.25,ink,gd;float l=lu(s),w,rd=smoothstep(.12,.3,s.r-s.g);
 if(night){gd=vec3(.014,.056,.07);w=.1+(.6-.26*v)*smoothstep(.05,.62,l);ink=mix(mix(vec3(.13,.36,.38),vec3(.8,.97,.93),smoothstep(.1,.7,l)),vec3(.72,.1,.19),rd);}
 else{gd=vec3(.984,.969,.953);w=.09+(.71-.3*v)*pow(1.-l,1.2);ink=mix(vec3(.126,.11,.098),vec3(.55,.06,.11),rd);}
 /* on some of them there is current */
 if(h>.93&&fract(q.x/S.x*1.3-CK*1.7+h1(vec2(r,16.))*5.)<.22){w=max(w,.42);ink=night?vec3(.92,.29,.35):vec3(.55,.06,.11);}
 c=mix(gd,ink,clamp((w*.5-abs(fract(y)-.5))*B*D+.5,0.,1.));return true;}
vec3 post(vec2 p){
 bool night=NIGHT>=.42;vec3 way;if(GO.x>0.&&sent(p,night,way))return way;vec2 q=p/D,z=p;float lamp=0.,out1=0.;
 if(CALM<.5&&NIGHT>.001&&NIGHT<.999){
  /* open: how tall and how wide the picture is; it hangs on the middle of the page */
  float n=NIGHT,tall=n<.42?1.-smoothstep(.1,.3,n):smoothstep(.5,.66,n),wide=n<.42?1.-smoothstep(.3,.41,n):smoothstep(.43,.5,n);
  tall=max(tall,.0035);wide=max(wide,.004);vec2 c=C0*R;
  float row=floor(q.y/5.),slip=(h1(vec2(row,floor(n*90.)))-.5)*step(.6,h1(vec2(floor(q.y/34.),floor(n*46.))))*(n<.42?smoothstep(.02,.3,n)*46.:(1.-smoothstep(.62,.97,n))*70.);
  z=c+(p-c)/vec2(wide,tall);z.x+=slip*D;if(!night){}else z.y=mod(z.y+R.y*(1.-smoothstep(.6,.86,n))*.7,R.y);
  vec2 e=abs(p-c)/max(vec2(1.),vec2(wide,tall)*R*.5);out1=step(1.,max((z.x<0.||z.x>R.x)?2.:0.,abs(p.y-c.y)/(tall*R.y*max(c.y/R.y,1.-c.y/R.y))));
  lamp=(1.-smoothstep(.0,.2,tall))*1.5+(n>.42?(1.-smoothstep(.55,.8,n))*.35:0.);
 }
 vec3 c;
 if(out1>.5)return vec3(.01,.02,.026)+vec3(.05,.14,.15)*exp(-abs(p.y-C0.y*R.y)/D/26.)*smoothstep(.0,.2,min(NIGHT,1.-NIGHT));
 if(!night){
  c=fx(z);float k=1.-smoothstep(.2,.45,lu(c));
  c+=(n1(q*.9)-.5)*.022*k+(h1(p+3.)-.5)*.018;{vec2 i=floor(q/7.);float hh=h1(i);if(hh>.955){float d=length(q/7.-i-.2-.6*vec2(h1(i+3.),h1(i+8.)));c=mix(c,vec3(.8,.74,.7),k*(1.-smoothstep(.05,.05+.1*h1(i+5.),d))*.5);}}
  c=mix(c,vec3(.93,.97,.95),lamp*.8);
 }else{
  /* now and then a few lines lose their place */
  if(CALM<.5){float bt=floor(CK*8.),by=h1(vec2(floor(bt/3.),4.))*1.3-.15,bn=step(.9,h1(vec2(floor(bt/3.),9.)));z.x+=bn*exp(-pow((q.y/R.y*D-by)*34.,2.))*(h1(vec2(floor(q.y/3.),bt))-.3)*26.*D;}
  float f=1.1*D*(1.+.8*length(p/R-.5));vec3 m=fx(z);c=vec3(at(z+vec2(f,0.)).r,m.g,at(z-vec2(f,0.)).b);c=mix(m,c,.75*TL);
  vec3 g=vec3(0.);for(int i=0;i<12;i++){float a=float(i)*2.399,rr=sqrt(float(i)+.7)*4.6*D;vec3 s=at(z+vec2(cos(a),sin(a))*rr);g+=s*smoothstep(.42,.95,max(s.r,max(s.g,s.b)));}c+=g/12.*.85;
  c*=1.+(.16*step(.5,fract(q.y/3.))-.1)*TL;c*=1.+.035*sin((p.y/R.y*1.2+CK*.09)*6.283);c+=(h1(p+floor(CK*18.)*3.)-.5)*.022;
  c=mix(c,vec3(.8,.95,.92),min(1.,lamp));
 }
 return c;}`;
