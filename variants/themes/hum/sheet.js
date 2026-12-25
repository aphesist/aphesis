/* the sheet: all that was printed put on it, as it lies now, and then the look at it. Both are drawn whenever anything moves */

/* LAY  what belongs to the page is taken from the page (the paper, the margins round the words, the wires, the light of a lamp, the dust),
   what stands in the street from the last print of it, wherever that lies by now. It is the kit's `lay`: p a point of the page, c the
   print's colour there, FROM where in the print that is.
     PIC  the print: colour and how much of the ground shows (PIECE)    GD  the bare sheet    WIRES  the wires, if any hang (WIRED: 1, or 2 if they
          hang in front of everything; HUNG: how far they have been scrolled up since they were strung)
     DARK  1 by night    SEC  a clock that runs evenly    CTR  the middle of the glow on the page (px) and its radius (css px)
     FOC  how far a door is reached for    SL  a street lamp by night: x y, how far it reaches, how bright    PALE  1: what is far is not left
          out round the words, it goes pale
     HO  a hole in the wall, and what is behind it: x y r on; TUN: how far one is on the way down
     Z ZK ZN  where the words stand, and how far each of them is there    RAG  how ragged the edge is round them (once for a size)
   What is seen through the φ (HOLE) has neither words nor wires nor dust */
const RAG = `${COMMON}out vec4 O;void main(){float v=fk(vec2(gl_FragCoord.x,R.y-gl_FragCoord.y)/D*vec2(.012,.03))*32767.,h=floor(v/256.);O=vec4(h/255.,(v-h*256.)/255.,0.,1.);}`;
const LAY = `uniform sampler2D GD,WIRES,RAG;uniform vec3 CTR;uniform vec4 HO,SL;uniform float DARK,CK,SEC,FOC,PALE,TUN,WIRED,HUNG;
${COMMON.slice(COMMON.indexOf('float nl('), COMMON.indexOf('float n1('))}${COMMON.slice(COMMON.indexOf('float stp('), COMMON.indexOf('vec3 oct('))}${COMMON.slice(COMMON.indexOf('vec3 tube('))}
vec3 paper(vec4 g){vec3 c=mix(vec3(.984,.969,.953),vec3(.87,.895,.89),FOC*.9)-(g.r-.5)*.014;c=mix(c,c*vec3(.94,.88,.83),g.g*.7);return mix(c,vec3(.45,.3,.24),g.b);}
#ifndef HOLE
/* going down a string of insulators: skirt under skirt, coming up out of the dark. One after the other they come, and go, line by line, five px each
   (as what a door leads to: see THROUGH) */
vec3 shaft(vec3 col,vec2 q,float k){
 vec2 v=q-HO.xy,S=R/D;float r=length(v)+.01,a=atan(v.y,v.x),L=log(r/length(S)*2.)*2.3+9.-SEC*2.6,i=floor(L),f=fract(L),h=h1(vec2(i,2.)),wob=(nl(vec2(a*3.,i))-.5)*.12;
 if(h*.8+h1(vec2(floor(q.y/5.),i))*.5>k*1.3)return col;f=clamp(f+wob*f*(1.-f)*4.,0.,1.);bool rd=mod(i,5.)<.5;float li=.5+.5*cos(a+2.2),deep=smoothstep(.02,.34,r/length(S));
 float t=smoothstep(.0,.16,f)*(.35+.65*li)*mix(1.,.72,smoothstep(.5,.62,f)-smoothstep(.8,.84,f))*deep;t+=(nl(vec2(a*22.,L*5.))-.5)*.2;
 if(DARK>.5){vec3 c=mix(vec3(.006,.022,.03),vec3(.18,.46,.48),smoothstep(.1,.75,t));return mix(c,rd?vec3(.86,.16,.21):vec3(.82,.95,.92),step(.9,f)*(.4+.6*li)*deep);}
 vec3 c=mix(vec3(.126,.108,.1),rd?vec3(.3,.055,.075):vec3(.43,.355,.325),stp(t,.2));c=mix(c,rd?vec3(.47,.07,.105):vec3(.8,.745,.71),stp(t,.36));return mix(c,rd?vec3(.6,.1,.135):vec3(.965,.94,.915),stp(t,.6));}
#endif
vec3 lay(vec2 sp,vec4 h,float z){
 ivec2 ip=ivec2(gl_FragCoord.xy);vec2 cs=sp/D;int b=int(texelFetch(PIC,ivec2(FROM),0).a*255.+.5),far=b&3,of=b>>3;vec3 G,C;bool dark=DARK>.5,in_=false;
 if(dark){G=tube(length((sp-CTR.xy)/D/CTR.z*vec2(.86,1.)));C=of==29?h.rgb*(.93+.07*sin(CK*9.)):of==31?G:h.rgb;}
 else{G=paper(texelFetch(GD,ip,0));C=of==31?G:h.rgb+(G-vec3(.984,.969,.953))*(float(of)/30.);}
#ifndef HOLE
 if(HO.w>.5){in_=length(cs-HO.xy)<HO.z*(1.+(nl(vec2(atan(cs.y-HO.y,cs.x-HO.x)*7.,floor(CK*9.)))-.5)*.16);if(in_&&far>1){far=3;C=TUN>.002?shaft(G,cs,TUN):G;}}
 float keep=1.;
 if(ZN>0){vec4 e=texelFetch(RAG,ip,0);float rag=((floor(e.r*255.+.5)*256.+e.g*255.)/32767.-.5)*54.;for(int i=0;i<14;i++){if(i>=ZN)break;vec4 q=Z[i];vec2 d=abs(sp-q.xy)-q.zw;keep=min(keep,mix(1.,smoothstep(-2.,2.,(length(max(d,0.))+min(max(d.x,d.y),0.))/D+rag),ZK[i]));}}
 if(dark){
  if(PALE>.5)keep=far<2?1.:max(keep,.34);C=mix(G*(PALE>.5?1.:.9),C,keep);
  if(SL.w>.01){vec2 v=cs-SL.xy;float d=length(v)/SL.z,co=v.y/max(length(v),1.);C+=vec3(.42,.46,.42)*(smoothstep(.5,.9,co)*exp(-d*2.1)*.5*(far>2?1.:.55)+exp(-d*10.)*.75)*SL.w*(.86+.14*nl(cs*.013+CK*.05));}
 }else{if(PALE>.5)keep=far<2?1.:max(keep,.28);C=mix(G,C,keep);}
 if(WIRED>.5&&(WIRED>1.5||far>0)&&(HO.w<.5||in_)){vec4 a=texelFetch(WIRES,ivec2(ip.x,ip.y-int(HUNG)),0)*(PALE>.5?1.:smoothstep(.1,.7,keep));C=C*(1.-a.a)+a.rgb;}
 /* dust: it rises */
 if(dark){vec2 q=cs/52.+vec2(sin(CK*.24)*.1,CK*.13),i=floor(q);float hh=h1(i+2.);if(hh>.6){float d=length((q-i-.2-vec2(h1(i+3.),h1(i+5.))*.6)*52.),s=.5+h1(i+9.)*.9;C=mix(C,hh>.9?vec3(.75,.1,.15):vec3(.76,.9,.87),(1.-smoothstep(s,s+.8,d))*smoothstep(.45,1.,sp.y/R.y)*(.3+.7*step(.3,h1(i+floor(CK*5.)))));}}
#endif
 return C;}`;
/* what a door leads to is let in through the φ's two counters line by line, five px each */
const THROUGH = `float through(vec2 p){return step(h1(vec2(floor(p.y/D/5.),3.)),WK*1.08-.04);}`;

/* The look at it. By day the print is laid on its sheet: edges smoothed, ink that did not take everywhere. By night it is a tube:
   lines, a glow round what is bright, colours that do not quite meet. And between the two a set is switched: the picture falls into
   one line, the line into a point, and the other picture opens out of it, not steady at once.
   GRAIN  what is always at the same place of the page, once for a size: how the ink took, its dust, and light specks where it did not take
   GLOW   the light round what is bright, half as fine as the page
   SHEET  one program by day, one by night (DARK), and of each one for the time in which the eye turns (TURN)
     PIC  the picture    R D  the page in points, points to a px    P  points of the picture to one of the page
     C0   the middle of the page, 0..1     CALM   1: no tearing    N  how far it is night
     TL   how much of a tube it is: less where a picture hangs in the wires, which has a grain of its own */
const LOOKS = `${COMMON.replace('precision highp sampler2DShadow;', '')}uniform sampler2D PIC;uniform float P;
vec3 at(vec2 q){return textureLod(PIC,vec2(q.x,R.y-q.y)/R,0.).rgb;}
float lu(vec3 c){return dot(c,vec3(.3,.59,.11));}
`;
const GRAIN = `${COMMON}out vec4 O;
void main(){vec2 p=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y),q=p/D,i=floor(q/7.);float hh=h1(i),d=length(q/7.-i-.2-.6*vec2(h1(i+3.),h1(i+8.)));
 O=vec4(n1(q*.9),h1(p+3.),hh>.955?1.-smoothstep(.05,.05+.1*h1(i+5.),d):0.,1.);}`;
const GLOW = `${LOOKS}out vec4 O;
void main(){vec2 p=vec2(gl_FragCoord.x*2.,R.y-gl_FragCoord.y*2.);vec3 g=vec3(0.);for(int i=0;i<12;i++){float a=float(i)*2.399,r=sqrt(float(i)+.7)*4.6*D;vec3 s=at(p+vec2(cos(a),sin(a))*r);g+=s*smoothstep(.42,.95,max(s.r,max(s.g,s.b)));}O=vec4(g/12.*.85,1.);}`;
const SHEET = `${LOOKS}uniform sampler2D GR,GLOW;uniform vec2 C0;uniform float CALM,TL,N;out vec4 O;
vec3 fx(vec2 p){vec2 o=vec2(1.)*max(.75,P);
 vec3 m=at(p);float M=lu(m),a=lu(at(p+vec2(-o.x,-o.y)*.5)),b=lu(at(p+vec2(o.x,-o.y)*.5)),c=lu(at(p+vec2(-o.x,o.y)*.5)),d=lu(at(p+vec2(o.x,o.y)*.5));
 float lo=min(M,min(min(a,b),min(c,d))),hi=max(M,max(max(a,b),max(c,d)));if(hi-lo<.05)return m;
 vec2 dir=vec2(-((a+b)-(c+d)),(a+c)-(b+d));float rm=1./(min(abs(dir.x),abs(dir.y))+max((a+b+c+d)*.03,.008));dir=clamp(dir*rm,-6.,6.)*o;
 vec3 A=.5*(at(p+dir*(1./3.-.5))+at(p+dir*(2./3.-.5))),Q=A*.5+.25*(at(p-dir*.5)+at(p+dir*.5));float l=lu(Q);return l<lo||l>hi?A:Q;}
void main(){
 vec2 p=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y),q=p/D,z=p;float lamp=0.;vec3 c;
#ifdef TURN
 {/* open: how tall and how wide the picture is; it hangs on the middle of the page */
  float n=N,tall=n<.42?1.-smoothstep(.1,.3,n):smoothstep(.5,.66,n),wide=n<.42?1.-smoothstep(.3,.41,n):smoothstep(.43,.5,n);
  tall=max(tall,.0035);wide=max(wide,.004);vec2 m=C0*R;
  float row=floor(q.y/5.),beat=floor(n*46.),slip=(h1(vec2(row,beat))-.5)*step(.6,h1(vec2(floor(q.y/34.),beat)))*(n<.42?smoothstep(.02,.3,n)*46.:(1.-smoothstep(.62,.97,n))*70.);
  z=m+(p-m)/vec2(wide,tall);z.x+=slip*D;
#ifdef DARK
  z.y=mod(z.y+R.y*(1.-smoothstep(.6,.86,n))*.7,R.y);
#endif
  if(z.x<0.||z.x>R.x||abs(p.y-m.y)/(tall*R.y*max(m.y/R.y,1.-m.y/R.y))>=1.){O=vec4(vec3(.01,.02,.026)+vec3(.05,.14,.15)*exp(-abs(p.y-m.y)/D/26.)*smoothstep(.0,.2,min(n,1.-n)),1.);return;}
  lamp=(1.-smoothstep(.0,.2,tall))*1.5+(n>.42?(1.-smoothstep(.55,.8,n))*.35:0.);
 }
#endif
#ifdef DARK
 /* now and then a few lines lose their place */
 if(CALM<.5){float bt=floor(CK*8.),by=h1(vec2(floor(bt/3.),4.))*1.3-.15,bn=step(.9,h1(vec2(floor(bt/3.),9.)));if(bn>0.)z.x+=exp(-pow((q.y/R.y*D-by)*34.,2.))*(h1(vec2(floor(q.y/3.),bt))-.3)*26.*D;}
 float f=1.1*D*(1.+.8*length(p/R-.5));vec3 m=fx(z);c=mix(m,vec3(at(z+vec2(f,0.)).r,m.g,at(z-vec2(f,0.)).b),.75*TL)+textureLod(GLOW,vec2(z.x,R.y-z.y)/R,0.).rgb;
 c*=1.+(.16*step(.5,fract(q.y/3.))-.1)*TL;c*=1.+.035*sin((p.y/R.y*1.2+CK*.09)*6.283);c+=(h1(p+floor(CK*18.)*3.)-.5)*.022;
 c=mix(c,vec3(.8,.95,.92),min(1.,lamp));
#else
 c=fx(z);float k=1.-smoothstep(.2,.45,lu(c));vec3 g=texelFetch(GR,ivec2(gl_FragCoord.xy),0).rgb;c+=((g.r-.5)*.022+(g.g-.5)*.018)*k;c=mix(c,vec3(.8,.74,.7),k*g.b*.5);
 c=mix(c,vec3(.93,.97,.95),lamp*.8);
#endif
 O=vec4(c,1.);}`;

/* Nobody walks here: one is sent over the line. What was seen is strung, wire by wire, from the middle to the edges, thick where there was
   much of it; it goes along the wires in pieces, and out of the same wires the next room is let, wire by wire.
     GO    how far (0..1), how fast (0..1), px between two wires; and what was up already if one turned round on the way: to 1 the part that
           was strung, from 1 to 2 the part let out again
     WAS SW  the room one comes from, and how far the next one has come instead of it: from one end or the other of each wire, one wire after another, with the current
           running before it in some
     DICE  for each wire: when it is strung (above .93 it carries current), when it is let out, how far the piece of the picture in it goes, where its current is
   Where nothing is strung yet, or any more, the page is left as it is */
const SENT = `${LOOKS}uniform highp sampler2D DICE;uniform sampler2D WAS;uniform vec2 C0;uniform vec4 GO;uniform float SW;out vec4 O;
vec3 of(bool nw,vec2 q){return nw?at(q):textureLod(WAS,vec2(q.x,R.y-q.y)/R,0.).rgb;}
void main(){
 vec2 p=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y),q=p/D,S=R/D;float k=clamp(GO.x/.24,0.,1.),a=max(k,min(GO.w,1.)),b=max(clamp((GO.x-.74)/.26,0.,1.),(GO.w-1.)*(1.-k)),v=GO.y,B=GO.z,e=q.x/S.x*2.-1.,sg=9.*(1.-e*e)*a+sin(q.x*.021+CK*41.)*1.1*v,y=(q.y-sg)/B+16.,r=floor(y),far=abs(q.x/S.x-C0.x)/max(C0.x,1.-C0.x);
 vec4 h=texelFetch(DICE,ivec2(int(r),0),0);if(far>a*1.6-h.r*.6||far<b*1.6-h.g*.6)discard;
 vec2 u=vec2(q.x+h.b*v*S.x,(r-15.5)*B+sg);u.x=S.x-abs(S.x-abs(u.x));
 float to=(h.b>0.?q.x/S.x:1.-q.x/S.x)-SW*1.7+h.g*.7;bool nw=to<0.;
 vec3 s=(of(nw,vec2(u.x-14.,u.y)*D)+of(nw,vec2(u.x-5.,u.y)*D)+of(nw,vec2(u.x+5.,u.y)*D)+of(nw,vec2(u.x+14.,u.y)*D))*.25,ink,gd;float l=lu(s),w,rd=smoothstep(.12,.3,s.r-s.g);
#ifdef DARK
 gd=vec3(.014,.056,.07);w=.1+(.6-.26*v)*smoothstep(.05,.62,l);ink=mix(mix(vec3(.13,.36,.38),vec3(.8,.97,.93),smoothstep(.1,.7,l)),vec3(.72,.1,.19),rd);
 const vec3 hot=vec3(.92,.29,.35);
#else
 gd=vec3(.984,.969,.953);w=.09+(.71-.3*v)*pow(1.-l,1.2);ink=mix(vec3(.126,.11,.098),vec3(.55,.06,.11),rd);
 const vec3 hot=vec3(.55,.06,.11);
#endif
 if(h.r>.93&&fract(q.x/S.x*1.3-CK*1.7+h.a)<.22||h.r<.16&&SW<1.&&to<0.&&to>-.09){w=max(w,.42);ink=hot;}
 /* (how much of the point the wire covers, which for one that is thinner must not depend on where in it it lies: they all tremble) */
 float d=abs(fract(y)-.5)*B*D,m=w*.5*B*D;O=vec4(mix(gd,ink,clamp(min(d+.5,m)-max(d-.5,-m),0.,1.)),1.);}`;
