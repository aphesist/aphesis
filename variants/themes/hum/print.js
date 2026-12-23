/* the second hand: not a pen but a print. Four flat colours (paper, a warm grey, black, red), their edges torn by the
   surface they are on; red blotches move in the blacks, slowly, as they do in a shadow one looks at for too long.
   With the eye closed the same plate is seen on a screen: everything is blue, and what was black is only darker. */
const PRINT = `uniform vec3 CTR;uniform vec4 FOC;uniform sampler2D TX;
float stp(float q,float t){return smoothstep(t-.014,t+.014,q);}
/* what a set shows when nobody is watching it */
float tv(vec2 u,float k,float s){
 float t=T*2.7+s*9.;vec2 q=u*2.-1.;float r=dot(q,q),v=0.;
 if(k<.5){v=h1(floor(u*vec2(84.,58.))+floor(t*9.));v=mix(v,h1(vec2(floor(u.y*58.),floor(t*7.))),.35);}
 else if(k<1.5){float w=u.x*3.1416;v=.82-.3*u.y*0.;float a=.74-.17*sin(w)*(1.+.05*sin(t)),b=.6-.2*sin(w*1.03+.1),c=.86-.1*sin(w);v*=smoothstep(.006,.014,abs(u.y-a))*smoothstep(.006,.014,abs(u.y-b))*smoothstep(.004,.012,abs(u.y-c));
  v*=step(.028,abs(u.x-.3+u.y*.03))*step(.5,step(.5,max(abs(u.x-.3)/.17,abs(u.y-.79)/.012)*.5));v*=step(.13+.09*n1(vec2(u.x*9.+s*3.,2.))+.03*h1(vec2(floor(u.x*22.),s)),u.y);}
 else if(k<2.5){float y=.5+.24*sin(u.x*15.+t*2.)*sin(u.x*3.1416)*(.6+.4*sin(t*.7+u.x*4.));v=.1+.9*(1.-smoothstep(.0,.035,abs(u.y-y)))+.2*step(.96,fract(u.x*8.))+.2*step(.95,fract(u.y*6.));}
 else if(k<3.5){vec2 c=u*vec2(26.,15.);vec2 i=floor(c);float w=floor(h1(vec2(i.y+floor(t*.31),s))*21.);v=step(i.x,w)*step(1.,i.x)*step(.35,h1(i+floor(t*.31)))*step(.22,fract(c.y))*step(fract(c.x),.8);v=.07+v*.86;}
 else if(k<4.5){float b=floor(u.y*17.),o=(h1(vec2(b,floor(t*1.3)))-.5)*step(.72,h1(vec2(b,floor(t*1.3)+4.)))*.3;vec2 e=vec2((u.x-.5+o)*1.3,u.y-.5);v=.06+.8*step(length(e),.34)*(.55+.45*step(e.x*.9+e.y*.4,.04))*(.75+.25*step(.3,fract(u.y*17.)));}
 else{v=.08+.9*step(max(abs(u.x-.42)/.15,abs(u.y-.6)/.2),1.)*step(.035,abs(u.x-.42))*step(.04,abs(u.y-.62));v+=.25*step(abs(u.x-.42),.16+(.4-u.y)*.4)*step(u.y,.4);}
 v*=.86+.14*step(.42,fract(u.y*46.));v*=.9+.16*sin((u.y*1.4+t*.13)*6.283);return clamp(v*(1.-r*.24),0.,1.);}
void main(){
 vec2 p=gl_FragCoord.xy,sp=vec2(p.x,R.y-p.y);
 /* between day and night the picture is changed line by line, and a line that is being changed slips */
 float row=floor(sp.y/D/7.),rr=n1(vec2(row*.19,3.))*.62+h1(vec2(row,7.))*.38,nk=NIGHT*1.16-.08,turn=step(rr,nk);
 if(NIGHT>.001&&NIGHT<.999)p.x+=step(abs(rr-nk),.075)*(h1(vec2(row,floor(T*40.)))-.5)*110.*D;else turn=step(.5,NIGHT);
 float win=0.;
 if(WIN>.5){vec2 h=(sp-HB.xy)/HB.zw;if(any(lessThan(h,vec2(0.)))||any(greaterThan(h,vec2(1.))))discard;float m=texture(HM,h).r;float g=h1(vec2(floor(sp.y/D/5.),3.));win=step(g,WK*1.08-.04);if(m<.5||win<.5)discard;}
 float keep=1.;
 if(ZN>0){float rag=(fb(sp/D*.018)-.47)*60.;for(int i=0;i<14;i++){if(i>=ZN)break;vec4 z=Z[i];vec2 q=abs(sp-z.xy)-z.zw;float d=length(max(q,0.))+min(max(q.x,q.y),0.);keep=min(keep,mix(1.,smoothstep(-4.,4.,d/D+rag),ZK[i]));}}
 vec2 wob=(vec2(n1(sp/D*.03+T*7.1),n1(sp/D*.03+41.+T*7.1))-.5)*1.2*D+(vec2(n1(sp/D*.31+T*3.),n1(sp/D*.31+19.+T*3.))-.5)*.9*D,c=p+wob;
 vec4 g=texelFetch(G0,lim(c),0);float dz=texelFetch(GZ,lim(c),0).r,z=lin(dz);bool sky=dz>.99999;
 float mat=floor(g.b*255.+.5);vec3 n=oct(g.rg);
 vec2 uv=sp/R,ca=(sp-CTR.xy)/D/CTR.z;
 vec4 wp=IVP*vec4(c/R*2.-1.,(sky?.9999:dz)*2.-1.,1.);vec3 P=wp.xyz/wp.w;
 float edge=max(abs(uv.x-.5),abs(uv.y-.5))*2.;
 /* the sheet, by day and by night */
 float fib=(n1(sp/D*vec2(.7,.1))-.5)*.5+(n1(sp/D*vec2(.12,.6)+7.)-.5)*.5+(h1(p)-.5)*.4;
 vec3 pap=mix(vec3(.988,.973,.951),vec3(.87,.892,.93),FOC.x);pap-=fib*.016;
 {float st=smoothstep(.8,1.04,edge+(fb(sp/D*.006)-.5)*.34);pap=mix(pap,pap*vec3(.93,.87,.82),st*.6);vec2 q=sp/D/5.;vec2 i=floor(q);float hh=h1(i);if(hh>.988){float d=length(q-i-.5-(vec2(h1(i+3.),h1(i+5.))-.5)*.6);pap=mix(pap,vec3(.45,.3,.24),(1.-smoothstep(.08,.2,d))*smoothstep(.35,1.,edge)*.7);}}
 float r=length(ca*vec2(.86,1.));
 vec3 blu=mix(vec3(.21,.33,.79),vec3(.055,.085,.31),smoothstep(0.,.95,r));blu=mix(blu,vec3(.022,.03,.13),smoothstep(.7,1.75,r));
 blu*=.93+.09*step(.5,fract(sp.y/D/3.));blu+=(h1(p+floor(T*50.))-.5)*.02;blu*=1.+.05*sin((sp.y/R.y+T*.21)*6.283);
 vec3 day=pap,ngt=blu;
 if(sky){
  vec3 dr=normalize(P-EYE);float el=dr.y/max(.05,length(dr.xz)),az=atan(dr.x,-dr.z);
  if(FAR>200.){float r1=.03+.075*fb(vec2(az*5.,1.)),r2=.012+.05*fb(vec2(az*9.,5.))+.012*h1(vec2(floor(az*130.),1.));
   day=mix(day,vec3(.905,.868,.848),step(el,r1)*.8);day=mix(day,vec3(.8,.752,.735),step(el,r2)*.8);ngt=mix(ngt,vec3(.05,.08,.3),step(el,r1)*.6);ngt=mix(ngt,vec3(.032,.05,.2),step(el,r2)*.7);
   /* one chimney still works */
   float sx=az-FOC.z,sy=el;if(abs(sx)<.3){float ch=step(abs(sx),.0032)*step(sy,.085);float a=clamp((sy-.085)/.2,0.,1.),cx=a*.1+(fb(vec2(sy*11.-T*.6,4.))-.5)*.09*a,wd=.004+a*.055;float sm=(1.-smoothstep(wd*.5,wd,abs(sx-cx)))*step(.085,sy)*(1.-a)*step(.44+.2*a,fb(vec2(sx*50.,sy*36.-T*1.6)));day=mix(day,vec3(.74,.69,.68),max(ch,sm*.7));ngt=mix(ngt,vec3(.03,.045,.18),max(ch,sm*.5));}}
 }else{
  vec4 fa=texelFetch(G1,lim(c),0);if(FL<.5){fa.zw=exp2((fa.zw-.5)*12.);fa.xy*=fa.zw;}
  float id=g.a*7.31+mat,rs=fract(id*13.7),mpp=z*PX,det=1.-smoothstep(.1,.55,mpp*D*1.4);
  float nl=dot(n,SUN),sh=nl>0.?shade(P,n):0.,lit=max(0.,nl)*sh;
  float ao=0.;{float rr2=clamp(3.4/(z*PX),4.*D,40.*D),j=h1(p*.77)*6.283;for(int i=0;i<6;i++){float a=float(i)*2.399+j;vec2 o=vec2(cos(a),sin(a))*rr2*sqrt((float(i)+.6)/6.);float zi=lin(texelFetch(GZ,lim(c+o),0).r);float d=z-zi;ao+=smoothstep(.2,1.6,d)*(1.-smoothstep(7.,20.,d));}ao/=6.;}
  /* the line round a pale thing */
  float e=0.;float lw=clamp(5.5/pow(max(z,1.),.4),.6,1.7)*D;
  for(int i=0;i<8;i++){float a=float(i)*.7854+.39;ivec2 q=lim(c+vec2(cos(a),sin(a))*lw);vec4 gi=texelFetch(G0,q,0);float zi=lin(texelFetch(GZ,q,0).r);bool df=(abs(gi.a-g.a)>.002&&dot(oct(gi.rg),n)<.98)||dot(oct(gi.rg),n)<.8||abs(zi-z)>.03*z+.2;if(df&&zi>=z-.05)e+=1.;}
  e=smoothstep(.6,3.4,e);
  vec2 su=fa.xy+vec2(floor(id*31.),floor(id*57.));
  float nz=((fb(su*vec2(.23,.1))-.5)*.62+(n1(su*vec2(1.9,.3))-.5)*.3+(n1(su*vec2(.4,2.6)+9.)-.5)*.16)*det+(n1(sp/D*.42)-.5)*.1;
  float alb=mat==0.?.72:mat==1.?.24:mat==2.?.02:mat==3.?.5:mat==4.?.4:mat==5.?.5:mat==6.?1.:mat==9.?.62:.3;
  float q=alb*(.2+1.12*lit)-ao*.34+nz*(mat==2.?.0:.5)+(n.y>.6?.1:0.);
  if(mat==2.)q=(n.y>.72&&z<150.)?.3:.05;
  /* faces: seams of plates, ribs of tiles, slats */
  if(det>.02){
   if(mat==5.){float k=abs(fract(fa.y/2.7)-.5);q-=.5*smoothstep(.4,.48,k)*det;}
   if(mat==9.&&fa.w>4.)q-=.4*smoothstep(.46,.49,abs(fract(fa.y/7.5+rs)-.5))*det;
   if((mat==0.||mat==1.)&&min(fa.z,fa.w)>5.){vec2 b=min(fa.xy,fa.zw-fa.xy);q-=.35*(1.-smoothstep(.1,.24,abs(min(b.x,b.y)-.6)))*det;}
  }
  vec3 K=vec3(.133,.11,.114),M=vec3(.4,.342,.33),Gy=vec3(.715,.655,.625),W=vec3(.945,.915,.875);
  vec3 kN=vec3(.02,.028,.115),mN=vec3(.045,.07,.27),gN=vec3(.095,.15,.47),wN=vec3(.25,.37,.8);
  day=mix(K,M,stp(q,.2));day=mix(day,Gy,stp(q,.43));day=mix(day,W,stp(q,.74));
  ngt=mix(kN,mN,stp(q,.26));ngt=mix(ngt,gN,stp(q,.6));ngt=mix(ngt,wN,stp(q,.98));
  /* red in the blacks */
  if(mat!=2.&&mat!=4.&&mat<7.||mat==9.){vec2 b=su*vec2(.085,.04)*(mat==1.?1.:.8)+vec2(T*.021,T*.033);float bl=fb(b+3.)+.12*(n1(su*vec2(.9,.3))-.5)*det;float k=stp(bl,.545)*(1.-stp(q,.2));day=mix(day,vec3(.53,.135,.115),k);day=mix(day,vec3(.68,.16,.125),k*stp(bl,.63));ngt=mix(ngt,vec3(.19,.05,.21),k*.8);}
  if(mat==3.){day=mix(vec3(.2,.07,.07),vec3(.55,.09,.07),stp(q,.08));day=mix(day,vec3(.76,.1,.063),stp(q,.24));day=mix(day,vec3(.88,.32,.24),stp(q,.78));ngt=mix(vec3(.2,.03,.13),vec3(.62,.07,.12),stp(q,.24));}
  if(mat==4.){float k=step(.45,fract(id*17.3));float lt=stp(lit+nz*.4,.3);day=mix(K,mix(vec3(.5,.12,.1),vec3(.66,.17,.14),lt),k);ngt=mix(kN,vec3(.12,.05,.2),k*.8);}
  if(mat==2.){day=mix(K,M,stp(q,.2));ngt=mix(vec3(.012,.016,.075),vec3(.07,.11,.38),stp(q,.2));}
  if(mat==0.||mat==3.||mat==5.||mat==6.||mat==9.){float k=e*(1.-stp(q,.2)*0.)*step(.2,q);day=mix(day,K,k);ngt=mix(ngt,kN,k);}
  if(mat==1.){day=mix(day,M,e*.8*step(q,.2)*step(.35,rs)*det);ngt=mix(ngt,mN,e*step(q,.26));}
  /* glass */
  if(mat==7.){vec2 u=fa.xy/fa.zw,h=min(u,1.-u)*fa.zw;float rd=length(max(4.2-h,0.))-4.2,vg=pow(length((u-.5)*vec2(1.5,1.6)),2.4);day=mix(vec3(.965,.95,.91),vec3(.83,.815,.79),clamp(vg*.7,0.,1.));day*=1.-.035*step(.5,fract(sp.y/D/3.));day=mix(day,K,smoothstep(-.7,.1,rd));
   ngt=mix(vec3(.075,.12,.45),vec3(.03,.045,.2),clamp(vg*1.1,0.,1.));ngt*=.9+.12*step(.5,fract(sp.y/D/3.));ngt=mix(ngt,vec3(.01,.014,.06),smoothstep(-.7,.1,rd));}
  if(mat>=10.){vec2 u=fa.xy/fa.zw,h=min(u,1.-u)*fa.zw;float k=mat-10.,cr=min(fa.z,fa.w)*.14,rd=length(max(cr-h,0.))-cr,v=tv(u,k,rs);
   vec3 dk=vec3(.12,.13,.2),lt=mix(vec3(.84,.86,.87),vec3(.62,.7,.86),step(.5,rs));day=mix(dk,lt,v);day=mix(day,vec3(.76,.1,.063),step(.93,rs)*.5*v);day=mix(day,K,smoothstep(-.4,.1,rd));
   ngt=mix(vec3(.02,.035,.17),rs<.72?vec3(.45,.66,1.):vec3(.35,.93,.95),v*v*1.05);ngt=mix(ngt,vec3(.01,.012,.05),smoothstep(-.4,.1,rd));}
  if(mat==8.){day=vec3(.76,.1,.063);ngt=mix(vec3(1.,.25,.15),vec3(1.,.72,.62),step(.5,fract(T*.9+rs))*.4);}
  float mist=1.-exp(-pow(z/FAR,HAZE));day=mix(day,mix(vec3(.86,.815,.8),pap,.25),mist*.92);if(mat!=8.)ngt=mix(ngt,mix(blu,vec3(.05,.08,.29),.5),mist*.8);
  day+=(h1(p*.7+3.)-.5)*.03;
  /* the glow that comes from the φ is caught on whatever faces it */
  ngt+=vec3(.05,.09,.3)*max(0.,1.-r*.8)*.35*(mat<7.?1.:0.)*max(0.,lit*.6+.2);
 }
 day=mix(pap,day,keep);ngt=mix(blu*.9,ngt,keep);
 /* dust, by night: it rises */
 if(turn>.5){vec2 q=sp/D/46.+vec2(sin(T*.7)*.05,T*.24);vec2 i=floor(q);float hh=h1(i+2.);if(hh>.62){float d=length((q-i-.2-vec2(h1(i+3.),h1(i+5.))*.6)*46.),s=.7+h1(i+9.)*1.1;ngt=mix(ngt,hh>.78?vec3(.95,.25,.2):vec3(.75,.84,1.),(1.-smoothstep(s,s+.8,d))*smoothstep(.15,.95,uv.y)*(.25+.75*step(.3,h1(i+floor(T*9.)))));}}
 O=vec4(mix(day,ngt,turn),1.);
}`;
