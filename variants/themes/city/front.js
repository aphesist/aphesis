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
/* what the wall is at q: .x how much paper by day, .y how much light by night, .z green, .w how much of a wall there is */
vec4 wall(vec2 q,float h,vec2 vp,float lean){
 float c=0.,nt=0.,grn=0.,sh=0.;vec2 id;vec4 b0=blk(q,id);
 vec2 mid=q+vec2(b0.y-b0.x,b0.w-b0.z)*.5;float nb=near(mid),own=step(wh(id.x,id.y+23.)*.9+.06,nb*3.4),kd=wh(id.x*1.3,id.y+11.);
 vec2 wq=vp+(q-vp)/(1.+bulge(q)*lean);wq=vp+(q-vp)/(1.+bulge(wq)*lean);float base=floor(wq.y/h),best=1e3;
 for(int k=-3;k<=3;k++){
  float i=base+float(k);
  /* where this floor would be if the wall were flat, then how far it leans out here */
  vec2 w=vec2(q.x,(i+.5)*h);float H=bulge(w)*lean;w.x=vp.x+(q.x-vp.x)/(1.+H);H=bulge(w)*lean;w.x=vp.x+(q.x-vp.x)/(1.+H);
  float y0=w.y+(wh(id.x,id.y+40.)-.5)*h*.7,y=vp.y+(y0-vp.y)*(1.+H);
  if(abs(q.y-y)>h*1.3)continue;
  /* a floor is laid in lengths; each may be missing, or still on its way */
  float L=mix(16.,74.,wh(i,2.)),sx=w.x/L+wh(i,8.)*9.,s=floor(sx),sr=wh(s,i),e1=min(fract(sx),1.-fract(sx))*L;
  vec2 pt=pic(vec2(w.x,y0),sr,i);float am=mix(.1,.5,wh(id.x*1.7,id.y+9.));
  pt.y=step(.05+sr*.8,pt.y);
  float t=mix(am,pt.x,pt.y),wob=(n1(vec2(q.x*.045,i*3.7+T*2.))-.5)*.9+(n1(vec2(q.x*.21,i*5.3))-.5)*.5;
  float th=h*(.07+.9*t)+wob*(.3+.55*t),dy=q.y-y-wob*.35,f=ln(abs(dy),th*.5),on=max(pt.y,own)*room(vec2(w.x,y),sr);
  /* the underside of the slab, or its top, whichever is seen from here */
  float dep=(y-vp.y)*.0125,so=dep>0.?step(th*.5,-dy)*step(-dy,th*.5+dep):step(th*.5,dy)*step(dy,th*.5-dep);
  float cc=so*ln(abs(fract(w.x/3.4)-.5)*3.4,.6)*.55*(1.-.55*pt.y);
  /* on the front: where two lengths meet, and small openings */
  float cut=ln(e1,.42)*step(.3,sr)*step(2.6,th)*(1.-.6*pt.y),wx=w.x/4.6,wc=floor(wx);
  float op=step(.72,wh(wc,i+90.))*step(.62+.3*pt.y,wh(s,i+31.))*ln(max(abs(fract(wx)-.5)*4.6-.8,abs(dy)-th*.2),0.)*step(h*.6,th);
  cc=max(cc,f*(1.-max(cut,op)*.92));float in1=step(abs(dy),h*.52);
  c=max(c,cc);if(abs(dy)<best){best=abs(dy);sh=on;}
  /* by night the same floors are dark and somebody is in: a window is as wide as the picture is light there */
  float gx=w.x/4.4,gc=floor(gx),r2=wh(gc,i+17.),bl=step(.985,wh(gc+floor(T*1.3+r2*9.)*3.,i)),lw=t*step(.05+r2*.16,t)*(1.-bl)*step(r2,.955+.045*pt.y);
  float win=ln(max(abs(fract(gx)-.5)*4.4-1.9*sqrt(lw),abs(dy)-h*.33*min(1.,.5+lw)),0.)*step(.04,lw);
  nt=max(nt,win*mix(.55,1.,lw)*mix(.5,1.,pt.y));nt=max(nt,ln(abs(dy-h*.47),.3)*.16);
  grn=max(grn,in1*step(1.-RD*pt.y*step(.08,pt.x)*step(pt.x,.42)-.0014*(1.-pt.y),wh(s,i+61.))*max(f,win));
 }
 /* in the void: columns, and a few windows with someone in */
 float fl=floor(q.y/h);
 c=max(c,ln(abs(fract(q.x/12.)-.5)*12.,.42)*.3*step(.35,wh(floor(q.x/12.),id.x+id.y*7.)));
 c=max(c,step(.99,wh(floor(q.x/5.),fl+7.))*ln(max(abs(fract(q.x/5.)-.5)*5.-1.2,abs(fract(q.y/h)-.5)*h-1.5),0.));
 /* some of the blocks round the picture are not floors: ribs, or a shaft of pipes */
 float shw=step(.45,pic(q,.5,fl).y);
 if(kd<.2&&shw<.5){float u=q.x/mix(3.6,6.,wh(id.y,id.x)),wv=(n1(vec2(q.y*.03,floor(u)*3.))-.5)*.18;c=ln((abs(fract(u)-.5)+wv-mix(.14,.34,wh(id.x,id.y)))*4.,0.);nt=c*.14;}
 else if(kd<.36&&shw<.5){float u=q.x/11.+id.x*.37,f=fract(u),n=floor(u),w=mix(.12,.4,wh(n,id.y));c=ln((abs(f-.5)-w)*11.,0.)*(1.-ln(abs(f-.5-w*.45)*11.,.45))*(1.-ln(abs(fract((q.y+wh(n,3.)*60.)/46.)-.5)*46.,1.1));nt=c*.2;}
 /* the joints between the blocks, and the shadow of a tower that stands before its neighbour */
 float dp=wh(id.x,70.),dl=wh(id.x-1.,70.),so2=ln(b0.x,max(0.,dl-dp)*26.)*(1.-.8*shw);
 c*=1.-so2*ln(abs(fract((q.x+q.y)/3.2)-.5)*3.2,1.15)*.95;float jn=max(ln(b0.x,.8),ln(b0.z,.7)*.9)*(1.-.35*shw);c*=1.-jn;nt*=1.-jn;
 return vec4(clamp(c,0.,1.),clamp(nt,0.,1.),grn,sh);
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
const STAGE = `#version 300 es
precision highp float;out vec4 O;uniform vec2 R,PV;uniform vec4 PB[2],PA[2],EL,CZ;uniform float D,T,NIGHT,FH,LN,TWO,RING,WK,RD;uniform sampler2D PT0,PT1;
uniform vec3 PAPER,INKC,ACC,NPAPER,NINK,NACC;
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n1(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float wh(float a,float b);
float tx(int n,vec2 w,float lod){vec2 u=(w-PB[n].xy)/PB[n].zw,e=min(u,1.-u);float m=n==0?textureLod(PT0,u,lod).r:textureLod(PT1,u,lod).r;return m*smoothstep(0.,.012,min(e.x,e.y));}
float bulge(vec2 w){return min(1.,tx(0,w,3.2)*PA[0].y)*PA[0].x;}
float near(vec2 w){return min(1.,tx(0,w,5.4)*PA[0].y*1.6)*PA[0].x;}
float over(vec2 w,float lod){float k=PA[1].x,r=wh(floor(w.x/9.),3.);w.y+=(1.-smoothstep(r*.6,r*.6+.4,k))*(r-.4)*900.;return min(1.,tx(1,w,lod)*PA[1].y)*smoothstep(0.,.5,k);}
float room(vec2 w,float r){vec2 e=abs(w-CZ.xy)-CZ.zw;return step(r*46.,max(e.x*.6,e.y*2.));}
vec2 pic(vec2 w,float r,float i){
 float k=PA[0].x,go=smoothstep(r*.62,r*.62+.38,k);w.x+=(1.-go)*(r-.5)*520.;
 float m=tx(0,w,.4),b=tx(0,w,3.6),l=clamp((m+(m-b)*1.15)*PA[0].y,0.,1.);l*=mix(1.12,.92,l);
 /* the section lets the picture come apart: lengths go dark, and others are pushed along */
 l*=1.-.9*step(1.-PA[0].z,wh(floor(w.x/37.),i+5.));
 vec2 u=w-PB[0].xy,v=PB[0].xy+PB[0].zw-w;float e=min(min(u.x,v.x),min(u.y,v.y)*1.6);l*=mix(.1,1.,smoothstep(0.,PB[0].w*.17,v.y));
 return vec2(l,go*smoothstep(.03,.2,near(w)+m*.5)*step(r*92.,e));}
`;
const STAGE_MAIN = `
void main(){vec2 q=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y)/D,vp=R/D*(vec2(.5,.62)+PV);
 vec4 w=wall(q,FH,vp,LN),f=TWO<.5?vec4(0.):RING>.5?pipe(q):fins(q,FH,vp,LN);
 float nt=smoothstep(-.02,.02,NIGHT-.03-.94*wh(floor(q.x/64.),floor(q.y/30.)));
 vec3 day=mix(INKC,mix(PAPER,ACC,w.z),w.x),ngt=mix(NPAPER,mix(NINK,NACC,w.z),w.y);
 vec3 fd=RING>.5?mix(mix(INKC,ACC,f.x),PAPER,f.y):mix(INKC,PAPER,f.x),fn=RING>.5?mix(mix(NPAPER,NACC,f.x),NINK,f.y*.8):mix(NPAPER,NINK,f.y);
 vec3 col=mix(mix(day,ngt,nt),mix(fd,fn,nt),f.w);float al=max(w.w,f.w);
 if(WK>=0.){vec2 g=walk(q,PB[0].y+PB[0].w*.86);col=mix(col,mix(PAPER,NPAPER,nt),g.y);col=mix(col,mix(INKC,NINK,nt),g.x);al=max(al,max(g.x,g.y));}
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
`;
const PAGE_MAIN = `
vec4 plate(vec2 p){vec2 q=p/D,z=R/D;float h=clamp(z.y*(1.-M)/108.,3.1,5.6);
 vec4 w=wall(q,h,z*vec2(.5,.62)+(P/D-z*.5)*.12*step(0.,P.x)*step(P.x,R.x),.05);float nt=step(wh(floor(q.x/40.),floor(q.y/24.))*.94+.03,NIGHT);
 vec3 day=mix(INK,ACC,w.z*step(.4,w.x)),ngt=mix(vec3(.94,.925,.885),ACC,w.z);
 return vec4(mix(day,ngt,nt),w.w*mix(max(1.-w.x,w.z),w.y,nt));}
`;
const Front = (() => {
  let P = null, G0 = null, lean = 0.05;
  const HALO = [227, 43, 184, 33];   /* the ring over her head, in the pixels of the picture */
  const whole = (q) => q.kind === 'chamber' || q.kind === 'viewer';
  function draw(S, { G, gl, D, W, H }) {
    if (G !== G0) { P = null; G0 = G; }
    const all = V.pictures.filter((q) => q.k > 0.002), rooms = all.filter(whole).slice(0, 2), sets = all.filter((q) => q.kind === 'leaf').map((q) => [q]);
    if (rooms.length) sets.push(rooms); if (!P && (sets.length || S.route === 'descent' || S.route === 'book')) P = G.prog(V.VS, STAGE + FLOORS + UPRIGHT + STAGE_MAIN); if (!sets.length || !P) return;
    lean = U.lerp(lean, S.ptr.down ? 0.085 : 0.055, 0.2); const k = cityLook(), u = P.use().u, note = V.words().find((r) => r.k === 'note'), T = Math.floor(S.t * 4.5) / 4.5;
    [['PAPER', k.paper], ['INKC', k.ink], ['ACC', k.accent], ['NPAPER', k.nightPaper], ['NINK', k.nightInk], ['NACC', k.nightAccent]].forEach(([n, c]) => gl.uniform3fv(u[n], c));
    gl.uniform2f(u.R, W, H); gl.uniform1f(u.D, D); gl.uniform1f(u.T, T); gl.uniform1f(u.NIGHT, S.night); gl.uniform1f(u.LN, lean); gl.uniform2f(u.PV, (S.ptr.sx / S.w - 0.5) * 0.8, (S.ptr.sy / S.h - 0.5) * 0.6);
    gl.uniform4f(u.CZ, ...(note ? [note.left + note.width / 2, note.top + note.height / 2, note.width / 2 + 12, note.height / 2 + 8] : [-9e3, -9e3, 1, 1]));
    gl.viewport(0, 0, W, H); gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.enable(gl.SCISSOR_TEST);
    for (const set of sets) {
      const a = set[0], b = set[1], room = whole(a), B = a.box; if (b && S.chamber === 'ouroboros') b.ring = true;
      if (room) gl.scissor(0, 0, W, H); else gl.scissor(Math.floor((B.x - 110) * D), Math.floor(H - (B.y + B.h + 150) * D), Math.ceil((B.w + 220) * D), Math.ceil((B.h + 300) * D));
      [a, b].forEach((q, i) => { if (q) { gl.uniform1i(u['PT' + i], i); G.picture(q, i); } else { gl.uniform1i(u['PT' + i], 0); } const f = q ? q.box : { x: 0, y: 0, w: 1, h: 1 }; gl.uniform4f(u['PB[' + i + ']'], f.x, f.y, f.w, f.h); gl.uniform4f(u['PA[' + i + ']'], q ? q.k : 0, q ? q.gain : 0, q ? U.clamp((q.erosion - 0.5) * 0.9) : 0, q ? q.scatter : 0); });
      const s = b && b.ring ? b.box.w / (b.img.naturalWidth || b.img.width) : 0; gl.uniform4f(u.EL, s ? b.box.x + HALO[0] * s : 0, s ? b.box.y + HALO[1] * s : 0, HALO[2] * s || 1, HALO[3] * s || 1);
      gl.uniform1f(u.TWO, b ? 1 : 0); gl.uniform1f(u.RING, b && b.ring ? 1 : 0); gl.uniform1f(u.FH, U.clamp(B.h / 122, room ? 4 : 3.6, 6.2)); gl.uniform1f(u.WK, room ? (a.key % 97) / 97 : -1); gl.uniform1f(u.RD, a.accent * 0.7);
      G.full();
    }
    gl.disable(gl.BLEND); gl.disable(gl.SCISSOR_TEST);
  }
  /* a picture opened in the forum is built by the same wall; when it is closed one is on the bridge again at once */
  return { draw, place: (S) => ((S.route === 'descent' && (S.chamber || V.pictures.some((q) => q.kind === 'chamber'))) || V.pictures.some((q) => q.kind === 'viewer' && q.going >= 0) ? 'front' : null) };
})();
