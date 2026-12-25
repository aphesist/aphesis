/* the front: in this world a picture is something the building does. A wall of a hundred and twenty floors: where the picture
   is light the slabs are deep and lean out of the wall, where it is dark they are thin and the void between them opens, so
   that from here there is a face, and from nearer there would only be architecture. By night the same floors are dark and
   the windows that are lit make it. Floors are laid in lengths: they slide in from both sides when the picture comes, and
   give out one by one where it ends, so it has no edge and no ground of its own.
   Of two pictures the second is built the other way, its floors upright; and the serpent of the first chamber is the green
   line that runs through the whole city, come round on itself. */
const FLOORS = `
float wh(float a,float b){return h1(vec2(a*1.37+.31,b*2.11+.17));}
float ln(float d,float w){return smoothstep(.55/D,-.55/D,d-w);}
/* the wall is towers side by side, each built in blocks of its own heights. id; how far to the left and right joint, to the
   top and bottom of the block */
vec4 blk(vec2 w,out vec2 id){
 float U0=150.,x=w.x/U0+3.7,j=floor(x),a=j+(wh(j,1.)-.5)*.74,b=j+1.+(wh(j+1.,1.)-.5)*.74;
 if(x<a){j-=1.;b=a;a=j+(wh(j,1.)-.5)*.74;}else if(x>b){j+=1.;a=b;b=j+1.+(wh(j+1.,1.)-.5)*.74;}
 float s=mix(.3,.7,wh(j,2.)),m=mix(a,b,s);id.x=j*2.;if(wh(j,3.)>.42){if(x<m)b=m;else{a=m;id.x+=1.;}}
 float S0=mix(60.,210.,pow(wh(id.x,4.),1.4)),y=w.y/S0+wh(id.x,5.)*9.,r=floor(y),c=r+(wh(r,id.x+6.)-.5)*.6,d=r+1.+(wh(r+1.,id.x+6.)-.5)*.6;
 if(y<c){r-=1.;d=c;c=r+(wh(r,id.x+6.)-.5)*.6;}else if(y>d){r+=1.;c=d;d=r+1.+(wh(r+1.,id.x+6.)-.5)*.6;}
 id.y=r;return vec4((x-a)*U0,(b-x)*U0,(y-c)*S0,(d-y)*S0);}
/* is the wall there at all in a block, whether or not the picture is; and while that comes or goes, how many of the block's floors are laid: each
   block begins at a time of its own, and nothing of its size is there at once */
float mine(vec2 q,vec2 id,vec4 b){float k=max(go_(),1e-3);return step(wh(id.x,id.y+23.)*.9+.06,near(q+vec2(b.y-b.x,b.w-b.z)*.5)/k*3.4)*clamp((k-.5*wh(id.x+3.,id.y))*2.,0.,1.);}
/* where a point of the page would be if the wall were flat */
vec2 flatly(vec2 q,vec2 vp,float lean){vec2 w=vp+(q-vp)/(1.+bulge(q)*lean);return vp+(q-vp)/(1.+bulge(w)*lean);}
/* where the i-th floor would be over X if the wall were flat, and how far it leans out there (.z) */
vec3 flat_(float X,float i,float h,vec2 vp,float lean){vec2 w=vec2(X,(i+.5)*h);float H=bulge(w)*lean;w.x=vp.x+(X-vp.x)/(1.+H);H=bulge(w)*lean;w.x=vp.x+(X-vp.x)/(1.+H);return vec3(w,H);}
/* and where that brings it: each block has its floors at heights of its own */
float raised(vec3 w,float h,vec2 vp,vec2 id){return vp.y+(w.y+(wh(id.x,id.y+40.)-.5)*h*.7-vp.y)*(1.+w.z);}
/* A floor, as it is over one point of the page, all the way from its top to its bottom. a: how far it is from where it would be, how far it
   sags, how thick it is, whether it is there. b: in its front the joint of two lengths, and how far one is from the middle of an
   opening; a column under it; a green lamp. c: how far from the middle of a window, how lit that is, whether it is one of the picture's */
struct Floor{vec4 a,b;vec3 c;};
Floor lay(float X,float i,float h,vec2 vp,vec3 w,vec2 id,float own){
 float y=raised(w,h,vp,id);
 /* a floor is laid in lengths; each may be missing, or still on its way */
 float L=mix(16.,74.,wh(i,2.)),sx=w.x/L+wh(i,8.)*9.,s=floor(sx),sr=wh(s,i),e1=min(fract(sx),1.-fract(sx))*L;
 vec2 pt=pic(vec2(w.x,w.y+(wh(id.x,id.y+40.)-.5)*h*.7),sr,i);float am=mix(.1,.5,wh(id.x*1.7,id.y+9.));
 vec2 sg=sign_(w.xy,i);if(sg.x>=0.)pt=vec2(sg.x,smoothstep(.3,.75,go_()));pt.y=step(.05+sr*.8,pt.y);
 float t=max(mix(am,pt.x,pt.y),sg.y*.34),wob=(n1(vec2(X*.045,i*3.7+T*2.))-.5)*.9+(n1(vec2(X*.21,i*5.3))-.5)*.5;
 float th=h*(.07+.9*t)+wob*(.3+.55*t),wx=w.x/4.6,wc=floor(wx);
 Floor f=Floor(vec4(y-w.y,wob*.35,th,max(pt.y,step(wh(i*1.7+id.y,id.x+57.)*.98+.01,own))*room(vec2(w.x,y),sr)),vec4(0.,2.,0.,max(sg.y,step(1.-RD*pt.y*step(.08,pt.x)*step(pt.x,.42)-.0014*(1.-pt.y),wh(s,i+61.)))),vec3(2.4,0.,pt.y));
 /* on the front, by day: where two lengths meet, small openings, and what stands under it */
 if(NIGHT<1.)f.b.xyz=vec3(ln(e1,.42)*step(.3,sr)*step(2.6,th)*(1.-.6*pt.y),step(.72,wh(wc,i+90.))*step(.62+.3*pt.y,wh(s,i+31.))*step(h*.6,th)>.5?abs(fract(wx)-.5)*4.6-.8:2.,ln(abs(fract(w.x/3.4)-.5)*3.4,.6)*.55*(1.-.55*pt.y));
 /* by night the same floors are dark and somebody is in: a window is as wide as the picture is light there. A lamp burns by day as well */
 if(NIGHT>0.||f.b.w>0.){float gx=w.x/4.4,gc=floor(gx),r2=wh(gc,i+17.),bl=step(.985,wh(gc+floor(T*1.3+r2*9.)*3.,i)),lw=t*step(.05+r2*.16,t)*(1.-bl)*step(r2,.955+.045*pt.y);f.c.xy=vec2(abs(fract(gx)-.5)*4.4-1.9*sqrt(lw),lw);}
 return f;}
/* what one sees of it at a height. .x how much paper by day, .y how much light by night, .z green, .w how far one is from its middle */
vec4 face(Floor f,float qy,float i,float h,vec2 vp){
 float y=(i+.5)*h+f.a.x,dy=qy-y-f.a.y,th=f.a.z,o=ln(abs(dy),th*.5),dep=(y-vp.y)*.0125,lw=f.c.y;
 /* the underside of the slab, or its top, whichever is seen from here */
 float so=dep>0.?step(th*.5,-dy)*step(-dy,th*.5+dep):step(th*.5,dy)*step(dy,th*.5-dep);
 float win=ln(max(f.c.x,abs(dy)-h*.33*min(1.,.5+lw)),0.)*step(.04,lw);
 return vec4(max(so*f.b.z,o*(1.-max(f.b.x,ln(max(f.b.y,abs(dy)-th*.2),0.))*.92)),max(win*mix(.55,1.,lw)*mix(.5,1.,f.c.z),ln(abs(dy-h*.47),.3)*.16),step(abs(dy),h*.52)*f.b.w*max(o,win),abs(dy));}
/* What stands still behind the floors: in the void columns (.x); blocks that are not floors but ribs, or a shaft of pipes (.y; kind: 1 or 2);
   the shadow of a tower that stands before its neighbour (.z), and the joints between the blocks (.w) */
vec4 behind(vec2 q,vec2 id,vec4 b,out float kind){
 float kd=wh(id.x*1.3,id.y+11.),c=0.;kind=kd<.2?1.:kd<.36?2.:0.;
 if(kind==1.){float u=q.x/mix(3.6,6.,wh(id.y,id.x)),wv=(n1(vec2(q.y*.03,floor(u)*3.))-.5)*.18;c=ln((abs(fract(u)-.5)+wv-mix(.14,.34,wh(id.x,id.y)))*4.,0.);}
 else if(kind==2.){float u=q.x/11.+id.x*.37,f=fract(u),n=floor(u),w=mix(.12,.4,wh(n,id.y));c=ln((abs(f-.5)-w)*11.,0.)*(1.-ln(abs(f-.5-w*.45)*11.,.45))*(1.-ln(abs(fract((q.y+wh(n,3.)*60.)/46.)-.5)*46.,1.1));}
 return vec4(ln(abs(fract(q.x/12.)-.5)*12.,.42)*.3*step(.35,wh(floor(q.x/12.),id.x+id.y*7.)),c,
  ln(b.x,max(0.,wh(id.x-1.,70.)-wh(id.x,70.))*26.)*ln(abs(fract((q.x+q.y)/3.2)-.5)*3.2,1.15)*.95,max(ln(b.x,.8),ln(b.z,.7)*.9));}
/* what the wall is at q: .x how much paper by day, .y how much light by night, .z green, .w how much of a wall there is */
vec4 wall(vec2 q,float h,vec2 vp,float lean){
 vec4 w=vec4(0.),s;float best=1e3,kind;
#ifdef LAID
 if(any(lessThan(q,REACH.xy))||any(greaterThan(q,REACH.zw)))return w;
 ivec2 iq=ivec2(gl_FragCoord.xy);vec4 those=texelFetch(NEAR,iq>>2,0);if(those.g<=0.)return w;
 s=texelFetch(BEHIND,iq,0);float row=floor(texelFetch(BLOCK,iq,0).r*255.+.5);kind=floor(row/64.);row-=kind*64.;
 float base=floor((q.y+textureLod(NEAR,gl_FragCoord.xy/(4.*vec2(textureSize(NEAR,0))),0.).r)/h);
#else
 vec2 id;vec4 b=blk(q,id);s=behind(q,id,b,kind);float own=mine(q,id,b);float base=floor(flatly(q,vp,lean).y/h);
#endif
 for(int k=-3;k<=3;k++){
  float i=base+float(k),y=q.y-(i+.5)*h;Floor f;
#ifdef LAID
  if(i<those.b)continue;if(i>those.a)break;
  ivec2 at=ivec2(iq.x,int(i)+4);f.a=texelFetch(FA,at,0);if(abs(y-f.a.x)>h*2.1)continue;
  bool past=floor(f.a.w)!=row;if(past)f.a=texelFetch(JA,at,0);if(abs(y-f.a.x)>h*1.3)continue;f.a.w=stands(f.a);
  f.b=past?texelFetch(JB,at,0):texelFetch(FB,at,0);f.b.y=f.b.y*3.-1.;f.c=vec3(2.4,0.,0.);if(NIGHT>0.||f.b.w>0.)f.c=(past?texelFetch(JC,at,0):texelFetch(FC,at,0)).rgb*vec3(4.4,1.2,1.)-vec3(2.,0.,0.);
#else
  vec3 o=flat_(q.x,i,h,vp,lean);if(abs(q.y-raised(o,h,vp,id))>h*1.3)continue;f=lay(q.x,i,h,vp,o,id,own);
#endif
  vec4 g=face(f,q.y,i,h,vp);w.xyz=max(w.xyz,g.xyz);if(g.w<best){best=g.w;w.w=f.a.w;}
 }
#ifdef LAID
 if(w.w<=0.)return w;
#endif
 /* in the void also a few windows with someone in */
 float fl=floor(q.y/h);w.x=max(w.x,max(s.x,step(.99,wh(floor(q.x/5.),fl+7.))*ln(max(abs(fract(q.x/5.)-.5)*5.-1.2,abs(fract(q.y/h)-.5)*h-1.5),0.)));
 if(kind>0.||s.z>0.||s.w>0.){float shw=shown(q),jn=s.w*(1.-.35*shw);if(kind>0.&&shw<.5){w.x=s.y;w.y=s.y*(kind<1.5?.14:.2);}w.x*=(1.-s.z*(1.-.8*shw))*(1.-jn);w.y*=1.-jn;}
 return vec4(clamp(w.x,0.,1.),clamp(w.y,0.,1.),w.zw);
}
`;
const UPRIGHT = `
/* the second picture is built the other way: its floors stand upright */
vec4 fins(vec2 q,float h,vec2 vp,float lean){
 float c=0.,nt=0.,sh=0.,best=1e3;vec2 wq=vp+(q-vp)/(1.+min(1.,over(q,3.2))*lean*1.2);wq=vp+(q-vp)/(1.+min(1.,over(wq,3.2))*lean*1.2);float j0=floor(wq.x/h);
 for(int k=-3;k<=3;k++){float j=j0+float(k);vec2 w=vec2((j+.5)*h,q.y);float H=min(1.,over(w,3.2))*lean*1.2;w.y=vp.y+(q.y-vp.y)/(1.+H);H=min(1.,over(w,3.2))*lean*1.2;w.y=vp.y+(q.y-vp.y)/(1.+H);
  float x=vp.x+(w.x-vp.x)*(1.+H);if(abs(q.x-x)>h*1.3)continue;
  float L=mix(22.,96.,wh(j,2.)),sy=w.y/L+wh(j,8.)*9.,s=floor(sy),sr=wh(s,j+300.),e1=min(fract(sy),1.-fract(sy))*L;
  float m=over(w,.4),bb=over(w,3.6),t=clamp(m+(m-bb)*1.15,0.,1.);t*=mix(1.12,.92,t);
  vec2 u=w-PB[1].xy,v=PB[1].xy+PB[1].zw-w;float e=min(min(u.x,v.x),min(u.y,v.y)*1.6),on=step(.05+sr*.8,smoothstep(.02,.13,max(over(w,5.4),over(w,6.2)*.62)))*step(sr*70.,e)*room(w,sr);
  float wob=(n1(vec2(q.y*.045,j*3.7+T*2.))-.5)*.9+(n1(vec2(q.y*.21,j*5.3))-.5)*.5,th=h*(.07+.9*t)+wob*(.3+.55*t),dx=q.x-x-wob*.35,f=ln(abs(dx),th*.5);
  c=max(c,f*(1.-ln(e1,.42)*step(.3,sr)*step(2.6,th)*.7));if(abs(dx)<best){best=abs(dx);sh=on;}
  float gy=w.y/4.4,r2=wh(floor(gy),j+17.),bl=step(.985,wh(floor(gy)+floor(T*1.3+r2*9.)*3.,j)),lw=t*step(.05+r2*.16,t)*(1.-bl);
  nt=max(nt,ln(max(abs(fract(gy)-.5)*4.4-1.9*sqrt(lw),abs(dx)-h*.33*min(1.,.5+lw)),0.)*step(.04,lw)*mix(.55,1.,lw));}
 return vec4(c,nt,0.,sh);}
`;
const PIPE = `
/* the green line that runs through the whole city, the one that shows the way out, comes round on itself: a pipe in rings, bent on the ellipse EL (its middle,
   its half axes, in pixels), there wherever the picture says there is a serpent. .x green, .y paper, .w where it is */
vec4 pipe(vec2 q){
 mat2 tl=mat2(.9992,-.04,.04,.9992);vec2 z=(q-EL.xy)*tl,P,Q;float a=atan(z.y/EL.w,z.x/EL.z);
 for(int i=0;i<5;i++){P=EL.zw*vec2(cos(a),sin(a));Q=EL.zw*vec2(-sin(a),cos(a));a+=.92*dot(z-P,Q)/dot(Q,Q);}
 P=EL.zw*vec2(cos(a),sin(a));Q=EL.zw*vec2(-sin(a),cos(a));vec2 nn=normalize(vec2(Q.y,-Q.x));float d=dot(z-P,nn),nr=step(length(z-P),40.);
 float N=150.,s=a*N/6.2832,px=length(Q)*6.2832/N,back=smoothstep(.12,-.2,sin(a)),fl=step(.72,wh(floor(s/7.),2.))*step(5.,mod(s,7.)),rad=mix(11.,6.5,back)*(1.+.24*fl),tube=step(.26,over(EL.xy+tl*P,1.))*nr;
 float m=over(q,.6),own=max(ln(abs(d),rad)*tube,smoothstep(.45,.6,m)),edge=own;
 for(int i=0;i<8;i++){float b=float(i)*.7854;vec2 o=vec2(cos(b),sin(b))*2.6;edge=max(edge,max(step(abs(d+dot(o*tl,nn)),rad)*tube,step(.5,over(q+o,.6))));}
 if(edge<.01)return vec4(0.);
 float u=d/rad,isT=ln(abs(d),rad)*tube,rib=max(ln(abs(fract(s)-.5)*px,.4)*step(3.,px),max(ln(abs(mod(s,7.)-5.)*px,.5),ln(min(mod(s,7.),7.-mod(s,7.))*px,.5))*step(.72,wh(floor(s/7.),2.))),sd=smoothstep(-.05,.9,u)+back*.4,hat=ln(abs(fract(s*4.)-.5)*px/4.,.2*px/4.+.3*sd*px/4.)*step(.12,sd)*step(wh(floor(s*4.),7.)*.5,sd);
 float r=own*(1.-max(rib*.95,hat)*isT)*(1.-ln(abs(u-.96),.13)*isT);
 return vec4(r,ln(abs(u+.5),.12)*isT*step(.35,wh(floor(s),4.))*(1.-back),0.,edge);}
`;
const WALK = `
/* somebody is crossing, on a walk hung in front of all this. .x ink, .y paper round it */
vec2 walk(vec2 q,float y0){
 float x=q.x-R.x/D*.5,y=q.y-y0-x*x*.00006-x*.012,c=0.;
 c=max(ln(abs(y),.75),ln(abs(y+7.),.4));c=max(c,ln(abs(fract(q.x/13.)-.5)*13.,.35)*step(-7.,y)*step(y,0.));c=max(c,ln(abs(y-4.5-3.*abs(fract(q.x/26.)-.5)),.3));
 float X=mod(T*3.1+WK*R.x/D,R.x/D+80.)-40.-R.x/D*.5,yy=X*X*.00006+X*.012+y0;vec2 b=q-vec2(X+R.x/D*.5,yy);float st=sin(floor(T*5.)*1.57)*2.2;
 float man=max(ln(max(abs(b.x-.2)-1.5,abs(b.y+9.2)-3.1),0.),ln(length(b-vec2(.6,-14.2)),1.5));man=max(man,max(ln(abs(b.x-st*(b.y+6.)/6.)-.15,.75),ln(abs(b.x+st*(b.y+6.)/6.)-.15,.75))*step(-6.2,b.y)*step(b.y,-.4));
 float halo=max(ln(abs(y),2.6),max(ln(abs(y+7.),1.6),ln(max(abs(b.x)-3.4,abs(b.y+8.)-8.6),0.)));
 return vec2(max(c,man),halo);}
`;
/* what the floors ask of a picture: how lit a place is, how far the wall leans out there, how near the picture is */
const STAGE = `precision highp float;uniform vec2 R,PV;uniform vec4 PB[2],PA[2],EL,CZ,REACH,SG,SH;uniform float D,T,NIGHT,FH,LN,WK,RD;uniform sampler2D PT0,PT1,FA,FB,FC,JA,JB,JC,BEHIND,BLOCK,THERE,NEAR;
uniform vec3 PAPER,INKC,ACC,NPAPER,NINK,NACC;
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n1(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float wh(float a,float b);float go_();
float tx(int n,vec2 w,float lod){vec2 u=(w-PB[n].xy)/PB[n].zw,e=min(u,1.-u);if(min(e.x,e.y)<=0.)return 0.;float m=n==0?textureLod(PT0,u,lod).r:textureLod(PT1,u,lod).r;return m*smoothstep(0.,.012,min(e.x,e.y));}
float bulge(vec2 w){return min(1.,tx(0,w,3.2)*PA[0].y)*PA[0].x;}
float near(vec2 w){return min(1.,tx(0,w,5.4)*PA[0].y*1.6)*PA[0].x;}
float over(vec2 w,float lod){float k=PA[1].x,r=wh(floor(w.x/9.),3.);w.y+=(1.-smoothstep(r*.6,r*.6+.4,k))*(r-.4)*900.;return min(1.,tx(1,w,lod)*PA[1].y)*smoothstep(0.,.5,k);}
float room(vec2 w,float r){vec2 e=abs(w-CZ.xy)-CZ.zw;return step(r*46.,max(e.x*.6,e.y*2.));}
vec2 pic(vec2 w,float r,float i){
 float k=PA[0].x,go=smoothstep(r*.62,r*.62+.38,k);w.x+=(1.-go)*(r-.5)*520.;
 float m=tx(0,w,.4),b=tx(0,w,3.6),l=clamp((m+(m-b)*1.15)*PA[0].y,0.,1.);l*=mix(1.12,.92,l);
 /* the section lets the picture come apart: lengths go dark, and others are pushed along */
 if(PA[0].z>0.)l*=1.-.9*step(1.-PA[0].z,wh(floor(w.x/37.),i+5.));
 vec2 u=w-PB[0].xy,v=PB[0].xy+PB[0].zw-w;float e=min(min(u.x,v.x),min(u.y,v.y)*1.6);l*=mix(.1,1.,smoothstep(0.,PB[0].w*.17,v.y));
 return vec2(l,go*smoothstep(.03,.2,near(w)+m*.5)*step(r*92.,e));}
/* is the picture there: what pic says of a length in the middle of all */
float shown(vec2 w){
 vec2 u=w-PB[0].xy,v=PB[0].xy+PB[0].zw-w;float go=smoothstep(.31,.69,PA[0].x);if(go<.45||min(min(u.x,v.x),min(u.y,v.y)*1.6)<46.)return 0.;
 float a=near(w);if(a<.2)a+=tx(0,w,.4)*.5;return step(.45,go*smoothstep(.03,.2,a));}
float go_(){return PA[0].x;}
/* What one has to touch is a sign of this city. SH.x 1, the tablet: a board (SG its corners) on which lines are lit one after another; SH.y how much of
   it is written, and a mark waits where that goes on. 2, the flask: a lamp (SG.xy its middle, .z its size) whose light lies on
   the floors round it (SH.y), and runs out over them in a ring at every blow (SH.z how far, SH.w how strong it is by then).
   .x how deep a floor is there (below nothing: as the picture has it), .y how green */
vec2 sign_(vec2 w,float i){
 if(SH.x<.5)return vec2(-1.,0.);
 if(SH.x<1.5){
  vec2 a=w-SG.xy,b=SG.zw-w;float e=min(a.x,b.x),n=floor(a.y/FH),N=floor((SG.w-SG.y)/FH);if(e<0.||n<0.||n>=N)return vec2(-1.,0.);
  if(n<1.||n>N-2.||e<5.)return vec2(1.,0.);if(n<2.||n>N-3.||e<13.)return vec2(0.);
  float W=SG.z-SG.x-26.,x=a.x-13.,at=SH.y*floor((N-3.)*.5)-floor((n-2.)*.5),c=floor(x/4.6);
  if(at>=0.&&at<1.&&abs(x-at*W-4.5)<4.5)return vec2(.95,step(fract(T*.75),.6));
  if(mod(n,2.)>.5)return vec2(0.);
  return x<at*W?vec2(.42+.5*wh(c,n*3.+1.),1.)*step(.17,wh(c,n+7.)):vec2(0.);}
 float r=length(w-SG.xy)/SG.z,g=SH.y*exp(1.-r)+SH.w*exp(-pow((r-SH.z)*.8,2.));
 return r<1.?vec2(1.):vec2(-1.,step(wh(floor(w.x/(6.+15.*wh(i,3.))),i+29.),g));}
/* does the floor stand there? (A: with the row of its block, and a half if it does) */
float stands(vec4 a){return fract(a.w)*2.;}
`;
/* The wall is drawn in steps. What stands still behind the floors is the same for every picture, and is drawn once for a size of the
   page. Then each floor is laid, for every point across the page: one row of a few small pictures (FA, FB, FC), and where it goes from
   one block to the next, and is another floor on the far side of the joint, a second one (JA, JB, JC). Then it is asked for each small
   square of the page how far the wall leans out there, whether there is anything in it, and which floors come as far as that (NEAR).
   And then each point of the page only has to find the floors that pass it */
const BEHIND_MAIN = `layout(location=0) out vec4 O;layout(location=1) out vec4 B;
void main(){vec2 q=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y)/D,id;float kind;vec4 b=blk(q,id);O=behind(q,id,b,kind);B=vec4((id.y+1.+64.*kind)/255.,0.,0.,1.);}
`;
const LAY_MAIN = `layout(location=0) out vec4 A;layout(location=1) out vec4 B;layout(location=2) out vec4 C;
void main(){
#ifdef PAST
 if(texelFetch(FC,ivec2(gl_FragCoord.xy),0).a<.5)discard;
#endif
 float i=floor(gl_FragCoord.y)-4.,X=gl_FragCoord.x/D;vec2 vp=R/D*(vec2(.5,.62)+PV),id;vec3 w=flat_(X,i,FH,vp,LN);
 vec2 q=vec2(X,vp.y+(w.y-vp.y)*(1.+w.z));vec4 b=blk(q,id);float d=min(b.z,b.w);
#ifdef PAST
 q.y+=b.z<b.w?-d-.5:d+.5;b=blk(q,id);
#endif
 /* outside the picture, as far as its lengths come from, there is nothing but the blocks that are its own, and near nothing nothing is asked for */
 float own=mine(q,id,b);vec2 e=min(vec2(X,w.y)-PB[0].xy,PB[0].xy+PB[0].zw-vec2(X,w.y));Floor f=Floor(vec4(0.),vec4(0.),vec3(0.));
 if(own>0.||(e.x>-1.-260.*(1.-smoothstep(.62,1.,PA[0].x))&&e.y>-6.*FH))f=lay(X,i,FH,vp,w,id,own);
 A=vec4(f.a.xyz,id.y+1.+.5*f.a.w);B=vec4(f.b.x,(f.b.y+1.)/3.,f.b.z,f.b.w);C=vec4((f.c.x+2.)/4.4,f.c.y/1.2,f.c.z,d>FH*2.6?0.:1.);}
`;
const THERE_MAIN = `out vec4 O;
void main(){ivec2 c=ivec2(gl_FragCoord.xy)*ivec2(4,1);vec3 o=vec3(0.,1e3,-1e3);
 for(int i=0;i<4;i++){ivec2 p=c+ivec2(i,0);vec4 a=texelFetch(FA,p,0);o=vec3(max(o.x,stands(a)),min(o.y,a.x),max(o.z,a.x));if(texelFetch(FC,p,0).a>.5){a=texelFetch(JA,p,0);o=vec3(max(o.x,stands(a)),min(o.y,a.x),max(o.z,a.x));}}
 O=vec4(o,1.);}
`;
const NEAR_MAIN = `out vec4 O;
void main(){vec2 q=vec2(gl_FragCoord.x*4.,R.y-gl_FragCoord.y*4.)/D,w=flatly(q,R/D*(vec2(.5,.62)+PV),LN);float i0=floor(w.y/FH),far=FH*1.3+2.5/D,on=0.,a=1e3,b=-1e3;
 for(int k=-6;k<=6;k++){float i=i0+float(k),y=q.y-(i+.5)*FH;vec4 t=texelFetch(THERE,ivec2(gl_FragCoord.x,i+4.),0);if(y<t.g-far||y>t.b+far)continue;a=min(a,i);b=max(b,i);on=max(on,t.r);}
 O=vec4(w.y-q.y,on,a,b);}
`;
const STAGE_MAIN = `out vec4 O;
void main(){vec2 q=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y)/D,vp=R/D*(vec2(.5,.62)+PV);
 vec4 w=wall(q,FH,vp,LN);
 float nt=NIGHT<=0.?0.:NIGHT>=1.?1.:smoothstep(-.02,.02,NIGHT-.03-.94*wh(floor(q.x/64.),floor(q.y/30.)));
 vec3 col=mix(mix(INKC,mix(PAPER,ACC,w.z),w.x),mix(NPAPER,mix(NINK,NACC,w.z),w.y),nt);float al=w.w;
#ifdef UPRIGHT
 vec4 f=fins(q,FH,vp,LN);col=mix(col,mix(mix(INKC,PAPER,f.x),mix(NPAPER,NINK,f.y),nt),f.w);al=max(al,f.w);
#endif
#ifdef RING
 vec4 f=pipe(q);col=mix(col,mix(mix(mix(INKC,ACC,f.x),PAPER,f.y),mix(mix(NPAPER,NACC,f.x),NINK,f.y*.8),nt),f.w);al=max(al,f.w);
#endif
#ifdef CROSSED
 vec2 g=walk(q,PB[0].y+PB[0].w*.86);col=mix(col,mix(PAPER,NPAPER,nt),g.y);col=mix(col,mix(INKC,NINK,nt),g.x);al=max(al,max(g.x,g.y));
#endif
 O=vec4(col+(h1(q*D+T)-.5)*.03,al);}
`;
/* the same floors in the flow of a page, on a canvas of their own (the archive's figures, a cover) */
const PAGE = `
const float RD=.02;const vec4 CZ=vec4(0.);
float wh(float a,float b);
float room(vec2 w,float r){return 1.;}
float near(vec2 w){return min(1.,wide(w*D)*1.6)*K;}
float bulge(vec2 w){return min(1.,wide(w*D))*K;}
vec2 pic(vec2 w,float r,float i){
 float go=smoothstep(r*.62,r*.62+.38,K);w.x+=(1.-go)*(r-.5)*260.;
 float m=map(w*D),b=wide(w*D),l=clamp(m+(m-b)*mix(.8,.45,LG),0.,1.);l*=mix(1.12,.92,l);
 vec2 u=at(w*D),z=R*(1.-M)/D,e=min(u,1.-u)*z;
 return vec2(l,go*smoothstep(.02,.16,near(w)+m*.6)*step(r*mix(46.,16.,LG),min(e.x,e.y*1.6)));}
float shown(vec2 w){return step(.45,pic(w,.5,0.).y);}
float go_(){return K;}
vec2 sign_(vec2 w,float i){return vec2(-1.,0.);}
`;
const PAGE_MAIN = `
vec4 plate(vec2 p){vec2 q=p/D,z=R/D;float h=clamp(z.y*(1.-M)/108.,3.1,5.6);
 vec4 w=wall(q,h,z*vec2(.5,.62)+(P/D-z*.5)*.12*step(0.,P.x)*step(P.x,R.x),.05);float nt=step(wh(floor(q.x/40.),floor(q.y/24.))*.94+.03,NIGHT);
 vec3 day=mix(INK,ACC,w.z*step(.4,w.x)),ngt=mix(vec3(.94,.925,.885),ACC,w.z);
 return vec4(mix(day,ngt,nt),w.w*mix(max(1.-w.x,w.z),w.y,nt));}
`;
const Front = (() => {
  let G = null, gl = null, floats = false, P = {}, lean = 0.055, page = null, layer = null, floors = null, near = null, none = null, sets = [], fast = [], slow = [];
  const HALO = [227, 43, 184, 33];   /* the ring over her head, in the pixels of the picture */
  /* the tablet on its stand, from edge to edge, and the flask, in parts of the picture: as a wide page has it, and as a narrow one */
  const SIGNS = { tablet: [0.71, 0.527, 0.954, 0.71], alchemist: [0.692, 0.565, 0.032, 0], alchemist_: [0.704, 0.645, 0.044, 0] }, sign = { of: null, kind: 0, blows: 0, at: -1e9, k: 0, how: [0, 0, 0, 0], held: false };
  const { clamp } = U, whole = (q) => q.kind === 'chamber' || q.kind === 'viewer', beat = U.held(9);
  /* the wall alone, for a picture on a page; with somebody crossing in front of it; and with a second picture before it. A card that cannot
     keep numbers finer than a colour lays each floor where it is seen (without LAID), as the pictures in the text do */
  const text = (defs, ...l) => '#version 300 es\n' + defs.concat(floats ? 'LAID' : []).map((q) => '#define ' + q + '\n').join('') + STAGE + FLOORS + l.join('');
  const TEXT = { behind: () => text([], BEHIND_MAIN), lay: () => text([], LAY_MAIN), past: () => text(['PAST'], LAY_MAIN), there: () => text([], THERE_MAIN), near: () => text([], NEAR_MAIN), leaf: () => text([], STAGE_MAIN), room: () => text(['CROSSED'], WALK, STAGE_MAIN), two: () => text(['CROSSED', 'UPRIGHT'], WALK, UPRIGHT, STAGE_MAIN), ring: () => text(['CROSSED', 'RING'], WALK, PIPE, STAGE_MAIN) };
  const prog = (n) => P[n] || (P[n] = G.prog(V.VS, TEXT[n]()));
  const target = (w, h, ...l) => { const t = l.map((k) => G.tex(w, h, { nearest: true, ...k })); return { w, h, t, f: G.fbo(t) }; }, drop = (o) => { if (o) { o.t.forEach((t) => gl.deleteTexture(t)); gl.deleteFramebuffer(o.f); } };
  const into = (o, n) => { gl.bindFramebuffer(gl.FRAMEBUFFER, o.f); gl.viewport(0, 0, o.w, o.h); gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST); return prog(n).use().u; };
  /* the sheet the pictures are kept on, and what stands behind the floors: once for a size of the page */
  function fit({ D, W, H }) {
    if (layer && layer.w === W && layer.h === H && layer.D === D) return; drop(layer); drop(page); layer = target(W, H, {}); layer.D = D; page = null; fast = []; if (!floats) return;
    page = target(W, H, {}, { internal: gl.R8, format: gl.RED }); const u = into(page, 'behind'); gl.disable(gl.SCISSOR_TEST); gl.uniform2f(u.R, W, H); gl.uniform1f(u.D, D); G.full();
  }
  /* as many floors as fit on the page at that height of one, and a few beyond it; and the small squares */
  function lines({ D, W, H }, h) {
    const n = Math.ceil(H / D / h) + 10, w = Math.ceil(W / 4), y = Math.ceil(H / 4); if (floors && floors.w === W && floors.h >= n && near.h === y) return n; if (floors) [floors, floors.past, floors.there, near].forEach(drop);
    const row = () => target(W, n, { internal: gl.RGBA16F, type: gl.HALF_FLOAT }, {}, {}); floors = row(); floors.past = row(); floors.there = target(w, n, { internal: gl.RGBA16F, type: gl.HALF_FLOAT }); near = target(w, y, { nearest: false, internal: gl.RGBA16F, type: gl.HALF_FLOAT }); return n;
  }
  /* what has become of the sign by now: each blow is counted off what the section has got to; the unseen hand of the hint only makes it glimmer */
  function signs(S, q) {
    const n = q.ch === 'tablet' ? 6 : 7, g = q.going < 0 ? sign.k : (S.gesture || 0), blows = Math.ceil(g * n - 0.03), hand = !!(S.ghost && S.ghost.down); if (sign.of !== q) Object.assign(sign, { of: q, blows: 0, at: -1e9 });
    if (blows > sign.blows) { sign.at = S.now; sign.full = 1; } else if (hand && !sign.held) { sign.at = S.now; sign.full = 0.5; } sign.blows = blows; sign.held = hand; sign.k = g; const age = clamp((S.now - sign.at) / 1100);
    sign.how = q.ch === 'tablet' ? [1, g, 0, 0] : [2, 0.3 + 0.5 * g, 1 + 11 * (1 - (1 - age) ** 2), sign.full * (1 - age) || 0]; sign.busy = age < 1 || (g > 0 && g < 1 && Math.abs(g * n - Math.round(g * n)) > 0.004); return sign;
  }
  const SIGNED = { tablet: 1, alchemist: 1 };
  function build(S, set, { D, W, H }) {
    const [a, b] = set, room = whole(a), B = a.box, h = clamp(B.h / 122, room ? 4 : 3.6, 6.2), pv = [(S.ptr.sx / S.w - 0.5) * 0.8, (S.ptr.sy / S.h - 0.5) * 0.6], k = cityLook(), note = V.words().find((r) => r.k === 'note');
    const x0 = room ? 0 : Math.max(0, Math.floor((B.x - 110) * D)), x1 = room ? W : Math.min(W, Math.ceil((B.x + B.w + 110) * D)), y0 = room ? 0 : Math.max(0, Math.floor(H - (B.y + B.h + 150) * D)), y1 = room ? H : Math.min(H, Math.ceil(H - (B.y - 150) * D)); if (x1 <= x0 || y1 <= y0) return;
    const tell = (u) => {
      [['PAPER', k.paper], ['INKC', k.ink], ['ACC', k.accent], ['NPAPER', k.nightPaper], ['NINK', k.nightInk], ['NACC', k.nightAccent]].forEach(([n, c]) => gl.uniform3fv(u[n], c));
      gl.uniform2f(u.R, W, H); gl.uniform1f(u.D, D); gl.uniform1f(u.T, Math.floor(S.t * 4.5) / 4.5); gl.uniform1f(u.NIGHT, S.night); gl.uniform1f(u.LN, lean); gl.uniform2f(u.PV, ...pv); gl.uniform1f(u.FH, h); gl.uniform1f(u.WK, (a.key % 97) / 97); gl.uniform1f(u.RD, a.accent * 0.7);
      gl.uniform4f(u.CZ, ...(note ? [note.left + note.width / 2, note.top + note.height / 2, note.width / 2 + 12, note.height / 2 + 8] : [-9e3, -9e3, 1, 1])); gl.uniform4f(u.REACH, B.x - 270, B.y - 230, B.x + B.w + 270, B.y + B.h + 230);
      [a, b].forEach((q, i) => { const f = q ? q.box : { x: 0, y: 0, w: 1, h: 1 }; if (q) G.picture(q, i, { mono: true }); gl.uniform1i(u['PT' + i], q ? i : 0); gl.uniform4f(u['PB[' + i + ']'], f.x, f.y, f.w, f.h); gl.uniform4f(u['PA[' + i + ']'], q ? q.k : 0, q ? q.gain : 0, q ? clamp((q.erosion - 0.5) * 0.9) : 0, q ? q.scatter : 0); });
      const at = SIGNED[a.ch] && (SIGNS[a.ch + (S.tall ? '_' : '')] || SIGNS[a.ch]); gl.uniform4f(u.SH, ...(at ? sign.how : [0, 0, 0, 0])); if (at) gl.uniform4f(u.SG, B.x + at[0] * B.w, B.y + at[1] * B.h, ...(a.ch === 'tablet' ? [B.x + at[2] * B.w, B.y + at[3] * B.h] : [at[2] * B.w, 0]));
      const s = b && b.ring ? b.box.w / (b.img.naturalWidth || b.img.width) : 0; gl.uniform4f(u.EL, s ? b.box.x + HALO[0] * s : 0, s ? b.box.y + HALO[1] * s : 0, HALO[2] * s || 1, HALO[3] * s || 1);
    };
    gl.enable(gl.SCISSOR_TEST);
    if (floats) {   /* the floors that can be seen there: the wall leans out from one point, by less than a tenth */
      const rows = lines({ D, W, H }, h), vy = H / D * (0.62 + pv[1]), row = (y, e) => clamp(Math.floor((y - Math.abs(y - vy) * 0.1 * -e) / h) + e * 7 + 4, 0, rows), r0 = row(S.h - y1 / D, -1), r1 = row(S.h - y0 / D, 1), a0 = x0 >> 2, a1 = (x1 + 3) >> 2, [A, B, C] = floors.t, J = floors.past.t[0];
      for (const [o, n, l, X0, Y0, X1, Y1] of [[floors, 'lay', [], x0, r0, x1, r1], [floors.past, 'past', [['FC', C]], x0, r0, x1, r1], [floors.there, 'there', [['FA', A], ['FC', C], ['JA', J]], a0, r0, a1, r1], [near, 'near', [['THERE', floors.there.t[0]]], a0, y0 >> 2, a1, (y1 + 3) >> 2]]) { const u = into(o, n); gl.scissor(X0, Y0, X1 - X0, Y1 - Y0); tell(u); l.forEach(([k, t], i) => G.bind(u[k], i + 2, t)); G.full(); }
    }
    const u = into(layer, !room ? 'leaf' : !b ? 'room' : b.ring ? 'ring' : 'two'); gl.scissor(x0, y0, x1 - x0, y1 - y0); tell(u); if (floats) [['BEHIND', page.t[0]], ['BLOCK', page.t[1]], ['NEAR', near.t[0]], ['FA', floors.t[0]], ['FB', floors.t[1]], ['FC', floors.t[2]], ['JA', floors.past.t[0]], ['JB', floors.past.t[1]], ['JC', floors.past.t[2]]].forEach(([n, t], i) => G.bind(u[n], i + 2, t));
    gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA); G.full(); gl.disable(gl.BLEND); gl.disable(gl.SCISSOR_TEST);
  }
  const other = (a, b) => a.length !== b.length || a.some((v, i) => Math.abs(v - b[i]) > 0.05);
  return {
    setup(g, f) { G = g; gl = g.gl; floats = f; P = {}; page = layer = floors = near = null; none = G.tex(1, 1); sets = []; fast = []; },
    /* everything that is needed once a picture comes (w: the world, whose sheet may have another size by then) */
    *later(w) {
      Object.keys(TEXT).filter((n) => floats || !['behind', 'lay', 'past', 'there', 'near'].includes(n)).forEach(prog); yield G.compiled; fit(w.sheet); yield 0;
      if (floats) lines(w.sheet, 4); for (const n in P) if (n !== 'behind') { for (let i = 0; i < 11; i++) { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, none); } G.warm(prog(n), n === 'lay' || n === 'past' ? floors.f : n === 'there' ? floors.there.f : n === 'near' ? near.f : null); yield 0; }
    },
    /* The pictures as they are now, on their sheet: drawn again on every frame on which one comes or goes, or the wall leans another
       way, and nine times a second for what only stirs in it. True if the page has to be shown anew */
    stir(S, size) {
      const all = V.pictures.filter((q) => q.k > 0.002), rooms = all.filter(whole).slice(0, 2), had = sets.length; sets = all.filter((q) => q.kind === 'leaf').map((q) => [q]); if (rooms.length) sets.push(rooms); if (rooms[1] && S.chamber === 'ouroboros') rooms[1].ring = true; for (const q of rooms) if (q.kind === 'chamber' && !q.ch) q.ch = S.chamber; const lit = rooms[0] && SIGNED[rooms[0].ch] ? signs(S, rooms[0]) : null; if (!sets.length) { fast = []; return had > 0; }
      lean += ((S.ptr.down || (S.ghost && S.ghost.down) ? 0.085 : 0.055) - lean) * (1 - Math.exp(-S.dt * 2.6)); const due = beat(S.now), note = V.words().find((r) => r.k === 'note');
      const f = [size.W, size.H, size.D * 1e3, S.night * 50, lean * 600, S.ptr.sx * lean, S.ptr.sy * lean, note ? note.left + note.top : 0], s = [Math.floor(S.t * 4.5)]; if (lit) f.push(lit.busy ? S.now : lit.k * 400); for (const q of all) { f.push(q.id * 1e3, q.k * 500, q.box.x, q.box.y, q.box.w, q.box.h); s.push(q.version, q.gain * 50, q.erosion * 50, q.scatter * 50, q.accent * 50); }
      if (!other(f, fast) && !(due && other(s, slow))) return false; fit(size); fast = f; slow = s; gl.bindFramebuffer(gl.FRAMEBUFFER, layer.f); gl.disable(gl.SCISSOR_TEST); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); for (const q of sets) build(S, q, size); return true;
    },
    /* and how that lies over the drawing */
    LAY: 'uniform sampler2D WALL;uniform float THERE;vec3 lay(vec2 p,vec4 c,float z){if(THERE<.5)return c.rgb;vec4 w=texelFetch(WALL,ivec2(gl_FragCoord.xy),0);return w.rgb+c.rgb*(1.-w.a);}',
    laid(gl, u, S, D, G_, f, left) { const is = sets.length && layer && !left; gl.uniform1f(u.THERE, is ? 1 : 0); G.bind(u.WALL, 7, is ? layer.t[0] : none); },
    /* a picture opened in the forum is built by the same wall; when it is closed one is on the bridge again at once */
    place: (S) => ((S.route === 'descent' && (S.chamber || V.pictures.some((q) => q.kind === 'chamber'))) || V.pictures.some((q) => q.kind === 'viewer' && q.going >= 0) ? 'front' : null),
  };
})();
