/* ---------- the descent: a church under water, and a light that falls through a window nobody sees ---------- */
/* At the end of the nave a door stands open on the evening. One goes down the steps, through it, and is in the same church
   again, further under. There the chamber's picture is light: it comes through coloured glass somewhere above, falls through the
   air, lies on pillars and altars, bent by them, and breaks on the water. Every chamber stands deeper in it, and darker. */
/* where the water stands, and the church over it */
const CHURCH = `
uniform sampler2D uCh;uniform vec4 uVw;uniform vec2 uGo;uniform vec3 uDr;   // the view: a point of the painting, how near, which way round; how far the water has risen, the darkness; the door: its light, how near one is, reached for
uniform vec3 uFl[9];
float ywat(float x){float y=822.;y=mix(y,790.,ss(388.,412.,x));y=mix(y,745.,ss(493.,517.,x));y=mix(y,714.,ss(607.,617.,x));y=mix(y,738.,ss(828.,838.,x));y=mix(y,762.,ss(879.,891.,x));y=mix(y,772.,ss(990.,1010.,x));y=mix(y,806.,ss(1108.,1136.,x));return y-uGo.x*(.7+.7*(y-714.)/108.);}
vec3 church(vec2 v,float l){return pow(textureLod(uCh,clamp(v/vec2(1440.,900.),.001,.999),l).rgb,vec3(2.2));}
float nave(vec2 v){float x=(v.x-722.)/111.,top=8.+122.*(1.-sqrt(max(0.,1.-x*x)));return ss(111.,106.,abs(v.x-722.))*ss(top-3.,top+5.,v.y);}
`;
/* what is asked of the picture that comes through the glass. Where its border lies is no line, and is worked out once for every place it
   has (uMk, over the picture itself) */
const CAST = PICS + `
uniform vec3 uPi;   // how little light still counts as the figure, how much of its broad modelling is brought out, how much of the border is left away
uniform vec4 uPj;uniform vec2 uPq;     // what of the picture is only its printed frame; how fast it begins at the top, how raggedly it ends
uniform sampler2D uMk;uniform float uWr,uMg;   // how wide the room is, in pixels; how far what is worked out for all of it goes beyond its edge
vec2 SZ;void sizes(){for(int i=0;i<2;i++)SZ[i]=log2(float(i==0?textureSize(uPic0,0).x:textureSize(uPic1,0).x)/max(uPa[i].z,1.)*uS.x/uWr);}   // which size of each picture is as fine as the room
/* how far inside its picture a place lies, in design pixels; the border is not a line */
float inside(int i,vec2 p){vec2 a=p-uPa[i].xy-uPj.xy*uPa[i].zw,b=uPa[i].xy+(1.-uPj.zw)*uPa[i].zw-p;return min(min(a.x,b.x),min(a.y*uPq.x,b.y))/uU-uPi.z-(uPq.y>0.?uPq.y*ss(.38,.72,vn(p*.0105/uU+3.3)*.7+vn(p*.034/uU+8.)*.3):0.);}
/* how much of the pictures falls on this place, l sizes softer */
float fall(vec2 p,float l){float s=0.;for(int i=0;i<2;i++){if(uPa[i].z<2.||uPb[i].x<.001)continue;vec2 g=(p-uPa[i].xy)/uPa[i].zw,e=min(g,1.-g);if(min(e.x,e.y)<-.004)continue;vec2 k=textureLod(uMk,g,0.).rg;float a=max(pic(i,g,max(0.,SZ[i])+l)-.055,0.)*1.06*uPb[i].x*(i==0?k.x:k.y);s=s+a*(1.-s*.6);}return s;}
float soft(vec2 p,float r,float l){vec2 d=vec2(r,0.)*uU;return (fall(p,l)*2.+fall(p+d,l)+fall(p-d,l)+fall(p+d.yx,l)+fall(p-d.yx,l))/6.;}
`;
const BORDERS = HEAD + CAST + `out vec4 O;float at(int i,vec2 g){if(uPa[i].z<2.)return 0.;vec2 p=uPa[i].xy+g*uPa[i].zw;return ss(4.,34.,inside(i,p)+(vn(p*.023/uU+float(i)*9.)-.5)*44.);}void main(){vec2 g=gl_FragCoord.xy/uR;O=vec4(at(0,g),at(1,g),0.,1.);}
`;
/* How bright it is all over is asked at so many places that whatever is soft in it is worked out for the whole room beforehand, as finely
   as it needs it: where a figure ends, with how fast it does, and its broad light (a quarter as fine as the picture); what a pane has of
   what is behind it, and what shows in the air on the way there, for the first and for the last of the places it is looked for at (an
   eighth) */
const RIMS = HEAD + CAST + `out highp uvec4 O;void main(){sizes();vec2 k=(uS+2.*uMg)/uR,p=gl_FragCoord.xy*k-uMg;float D=soft(p,9.,2.6);O=uvec4(clamp(vec4(D/1.5,length(vec2(dFdx(D),dFdy(D))/k)*4.,fall(p,3.6)/1.5,0.),0.,1.)*65535.+.5);}
`;
const BROAD = HEAD + CAST + `
layout(location=0) out vec4 o0;layout(location=1) out vec4 o1;layout(location=2) out vec4 o2;
vec3 tint(float t){return mix(vec3(.03,.14,.75),vec3(1.,.72,.32),ss(.12,.55,t));}
vec3 air(vec2 p,float j0){vec2 S0=vec2(uS.x*.84,-uS.y*.62);vec3 R=vec3(0);for(int j=0;j<7;j++){float a=fall(p-(S0-p)*(float(j)+j0)*.062,5.2)*(1.-float(j)/7.5);R+=tint(a)*a;}return sqrt(clamp(R/6.,0.,1.));}
void main(){sizes();vec2 p=gl_FragCoord.xy/uR*(uS+2.*uMg)-uMg;o0=sqrt(clamp(vec4(soft(p,16.,4.4),soft(p,60.,5.),soft(p,40.,5.4),fall(p,4.4)/1.5),0.,1.));o1=vec4(air(p,0.),sqrt(clamp(fall(p,5.4)/1.5,0.,1.)));o2=vec4(air(p,.7),1.);}
`;
const CHAMBER = CAST + `
uniform highp usampler2D uEd;uniform sampler2D uSf,uAi,uAj;
vec3 edge(vec2 p){ivec2 z=textureSize(uEd,0);vec2 q=clamp((p+uMg)/(uS+2.*uMg)*vec2(z)-.5,vec2(0),vec2(z)-1.001),f=fract(q);ivec2 i=ivec2(q);return mix(mix(vec3(texelFetch(uEd,i,0).rgb),vec3(texelFetch(uEd,i+ivec2(1,0),0).rgb),f.x),mix(vec3(texelFetch(uEd,i+ivec2(0,1),0).rgb),vec3(texelFetch(uEd,i+1,0).rgb),f.x),f.y)/65535.*vec3(1.5,.25,1.5);}
/* how fast it ends here; and where what one looks at jumps, along the edge of a stone and of the water, the lead runs along the jump */
float rim(vec3 e){float f=length(vec2(dFdx(e.x),dFdy(e.x)))*uR.x/uS.x;return max(f>e.y*1.6+.002?f:e.y,.0004);}
vec2 loose(vec2 p){float sc=max(uPc[0].z,uPc[1].z);return sc>.42?p+(nz(p*.03/uU+uT*.3).rg-.5)*(sc-.42)*uU*26.:p;}   // what is loosened wavers
vec4 broad(sampler2D t,vec2 p){vec4 v=textureLod(t,(p+uMg)/(uS+2.*uMg),0.);return v*v;}
/* panes: the nearest and how far it is to the next */
float panes(vec2 p,vec2 z,float se,out vec2 id,out vec2 cp){
  vec2 q=(p+(nz(p*.006/uU+se).rg-.5)*46.*uU)/uU/z,ic=floor(q),f=q-ic,bo=vec2(0);float d1=9.,d2=9.;id=ic;
  for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 o=vec2(x,y),r=o+.16+.68*h22(ic+o+se)-f;float d=dot(r,r);if(d<d1){d2=d1;d1=d;id=ic+o;bo=r;}else if(d<d2)d2=d;}
  cp=p+bo*uU*z;return (sqrt(d2)-sqrt(d1))*z.x;
}
/* the serpent over her head: a ring (its middle, its two radii; 0: there is none) of small panes that point the way it goes, and how many of them go to a pixel */
uniform vec4 uEl;uniform float uEn;
vec2 along(vec2 p,out vec2 nr){   // how far round the ring a place lies, and how far from the middle of the band; nr: away from there
  vec2 r=uEl.zw,e=(p-uEl.xy)*mat2(.9992,-.04,.04,.9992);float a=atan(e.y/r.y,e.x/r.x);for(int i=0;i<4;i++){vec2 q=r*vec2(cos(a),sin(a)),d=r*vec2(-sin(a),cos(a));a+=clamp(dot(e-q,d)/dot(d,d),-.25,.25);}
  float L=0.;for(int i=0;i<16;i++)L+=length(r*vec2(sin((float(i)+.5)*a/16.),cos((float(i)+.5)*a/16.)));
  vec2 o=normalize(vec2(cos(a),sin(a))/r);nr=mat2(.9992,-.04,.04,.9992)*o;return vec2(L*a/16.,dot(e-r*vec2(cos(a),sin(a)),o));
}
/* the glass it came through. A figure is one piece of pale glass, or a few large ones, with its features painted on in brown black, and
   the lead runs round it; what is behind it is set together from small panes, blue first. Towards the border they thin out */
vec3 glass(vec2 p,vec3 De,float fw,out float I){
  I=0.;if(max(uPb[0].x,uPb[1].x)<.002)return vec3(0);
  float pr=max(uPb[0].x,uPb[1].x),er=max(uPc[0].y,uPc[1].y),ac=max(uPb[0].w,uPb[1].w),ga=max(uPc[0].x,uPc[1].x),se=floor(uPb[0].z*61.);
  float D=De.x,t0=uPi.x,ct=(D-t0)/fw/uU;bool fig=D>t0;vec2 id,cp;
  float ed=panes(p,fig?vec2(178.,196.):vec2(56.,64.),se,id,cp),h=h21(id+se+1.),h2=h21(id*1.7+se+9.),h3=h21(id*2.3+se+17.);
  float lead,turn;vec3 c;
  float dc=length((cp-uS*.5)/uS),sn=0.;
  if(fig){
    float d=fall(p,.0),d1=fall(p,1.7),lo=De.z,de=ss(.02,.12,abs(d1-lo));   // fine drawing, broad light, how much there is to see here
    float hd=1.-ss(.05,.16,broad(uSf,p-vec2(0.,128.*uU)).a*1.5);                   // the top of a figure: there a face is, or a hand
    float fo=1e3;for(int i=0;i<2;i++)if(uPa[i].z>2.&&uPb[i].x>.001){fo=min(fo,length((p-uPa[i].xy-uPd[i].xy*uPa[i].zw)/uU));hd*=step(-.1*uS.y,uPa[i].y);}   // (what is larger than the wall has no top)
    turn=ss(0.,.30,pr*1.5-h2*.35-.25-dc*.2);
    float l=clamp(d+(d-d1)*1.15+(d1-lo)*(.30+uPi.y)+(uPi.y>0.?(lo-broad(uAi,p).a*1.5)*uPi.y*1.3:0.)-.01,0.,1.2);float T=pow(l,1.22)*(.62+.36*ga);
    // the trace line, and the marks of a dry brush where it is dark
    T*=1.-.42*ss(.03,.11,d1-d);vec2 ht=p/uU+(nz(p*.05/uU).rg-.5)*3.;T*=1.-.24*ss(-.05,.14,.72-l-vn(ht*rot(.62)*vec2(.36,.030)))*ss(.02,.12,l);
    c=h<.30?vec3(1.,.70,.27):h<.52?vec3(.98,.88,.66):h<.70?vec3(.58,.86,.46):h<.84?vec3(.60,.78,1.):vec3(1.,.56,.17);
    c=mix(c,vec3(1.,.88,.66),max(max(ss(220.,120.,fo),hd),ss(.50,.95,l)*.45));
    c=mix(vec3(.42,.19,.060),c,ss(.08,.60,l));                                    // the paint on it is brown, and thin where it is wiped
    c=mix(c,vec3(1.,.66,.20),clamp(ac,0.,1.)*.6*step(.5,h2));
    lead=(1.-.72*ss(3.4,1.2,ed)*(1.-de)*(1.-hd)*ss(190.,270.,fo))*(1.-.90*ss(4.6,1.8,abs(ct)));I=(.035+T*1.18)*lead*turn;
    if(uEl.z>0.&&(sn=ss(.07,.20,pic(1,(p-uPa[1].xy)/uPa[1].zw,max(0.,SZ[1])))*uPb[1].x)>0.){
      vec2 nr,e=along(p,nr);float w=uEl.z/184.,k=e.x*uEn+abs(e.y)*uEn*.9,f=fract(k),n=mod(floor(k),5.),b=e.y/(5.6*w),out0=ss(1.15,1.5,abs(b));
      // where the band is wide on both sides of its middle, there is the head: one piece of gold
      vec2 m=p-nr*e.y;float hd=ss(.20,.38,min(pic(1,(m+nr*7.9*w-uPa[1].xy)/uPa[1].zw,max(0.,SZ[1])),pic(1,(m-nr*7.9*w-uPa[1].xy)/uPa[1].zw,max(0.,SZ[1]))))*ss(.965,.93,abs(nr.x)),gd=max(hd,out0);
      vec3 cs=mod(floor(k),15.)<.5?vec3(.80,.035,.035):n<.5||n>3.5?vec3(.014,.27,.10):n<1.5?vec3(.90,.52,.08):n<2.5?vec3(.05,.46,.19):vec3(.10,.50,.40);cs=mix(cs,vec3(.98,.60,.13),gd);
      float ln=ss(2.3,.7,min(f,1.-f)/uEn*.74/uU)*(1.-gd);c=mix(c,cs,sn);I=mix(I,(.22+.62*(1.-.60*min(1.,b*b)*(1.-hd))*ss(.0,.75,l))*(1.-.88*ln)*(.70+.60*h11(floor(k)*(1.-gd)+7.))*(.78+.44*vn(e.xy*vec2(.05,.16)/w))*turn,sn);}
  }else{
    vec4 sf=broad(uSf,cp);float T=sf.x,out0=-1e3;for(int i=0;i<2;i++)if(uPa[i].z>2.&&uPb[i].x>.001)out0=max(out0,inside(i,cp));
    float near=ss(-70.,150.,out0+(h2-.5)*230.)*mix(.55,1.,ss(.0,.06,sf.y));
    turn=ss(0.,.16,pr*1.75-h2*.62-.30*dc-.10)*near;
    c=h<.40?vec3(.016,.075,.56):h<.72?vec3(.028,.165,.88):h<.82?vec3(.10,.09,.60):h<.92?vec3(.030,.34,.62):vec3(.030,.34,.19);
    c=mix(c,h<.6?vec3(.05,.34,.95):vec3(.85,.46,.09),ss(.05,.13,T)*step(.62,h3)*.8);if(h3>.988)c=vec3(.74,.035,.05);
    lead=(1.-.80*ss(3.6,1.2,ed))*(1.-.86*ss(4.2,1.6,abs(ct)));I=(.120+.12*h2+.05*vn(p*.05/uU))*mix(.72,1.,ss(.0,.10,sf.z))*lead*turn;
  }
  I*=fig?1.-.66*ss(.48,.86,er)*(1.-sn):1.-step(1.-max(er-.47,0.)*1.2,h3);   // what the gesture loosens goes out, pane by pane; a figure as a whole
  if(uN>0.){ // by night the moon is behind it, and one candle that somebody carries along the other side
    float sp=exp(-dot(p-uL.xy,p-uL.xy)/(uU*uU*62000.));vec3 mo=mix(vec3(.50,.63,.95),vec3(.78,.86,1.),ss(.2,.9,I));vec3 cn=mix(mix(mo,c,.13+.5*sn)*.66,c*vec3(1.25,.92,.62)*1.25,sp);c=mix(c,cn,uN);}
  return c;
}
`;
const CRYPT = (chamber) => SCENE + '#define CHAMBER ' + chamber + CHURCH + (chamber ? CHAMBER : '') + `
void room(vec2 p,out vec4 c,out vec4 m){
#if CHAMBER
  sizes();
#endif
  vec2 mid=uS*.5;float cv=max(uS.x/1440.,uS.y/900.);vec2 v0=uVw.xy+vec2((p.x-mid.x)*uVw.w,p.y-mid.y)/(cv*uVw.z),v=v0;
  float yw=ywat(v.x)+(vn(vec2(v.x*.06,uT*.8))-.5)*2.4,dep=v.y-yw,wet=ss(-.6,1.2,dep);vec2 off=vec2(0);
  float str=0.;
  if(dep>0.){ // what stands above the water stands in it upside down
    float far=clamp(dep/150.,0.,1.);vec2 r=vec2((vn(vec2(v.x*.011+uT*.12,v.y*.16-uT*.55))-.5)*(7.+dep*.34)+(vn(vec2(v.x*.05,v.y*.42+uT*.9))-.5)*(3.+dep*.05),(vn(vec2(v.x*.02-uT*.2,v.y*.10+uT*.4))-.5)*(5.+dep*.26));
    v=vec2(v.x+r.x,2.*yw-v.y+r.y-dep*.12*far);off=vec2(r.x*uVw.w,(v.y-v0.y))*cv*uVw.z;str=ss(.60,.74,vn(vec2(v0.x*.016+uT*.10,v0.y*.20-uT*.5))*.62+vn(vec2(v0.x*.05,v0.y*.5))*.38);
  }
  vec3 A=church(v,0.);float L=lum(A),Lb=lum(church(v,5.)),rel=clamp(L/(Lb+.012),.25,2.4);
  float nv=nave(v),hz=ss(.40,.05,abs(v.x-722.)/900.);
  // the far end is open: evening, or the moon
  vec3 dl=mix(vec3(1.,.60,.205),vec3(.42,.60,.92),uN);const float ch=float(CHAMBER);
  vec3 N=dl*(.020+pow(L*1.9,1.25)*2.3+.42*exp(-pow((v.y-560.)/210.,2.))*(.55+.45*rel))*uDr.x;
  float gl=exp(-length((v-vec2(722.,520.))*vec2(1.,.52))/235.);
  vec3 C=A*mix(vec3(1.02,.92,.80),vec3(.70,.82,1.02),uN)*mix(.95,.50,ch);
  C+=dl*gl*uDr.x*(.018+L*1.5)*(1.-nv);C=mix(C,N+A*.35,nv*(1.-ch));C=mix(C,A*mix(vec3(.55,.62,.62),vec3(.45,.55,.75),uN),nv*ch);
  // gold: the cabinet, the candlesticks, frames
  float au=ss(.30,.55,(A.r-A.b)/max(A.r,.02))*ss(.055,.20,L)*ss(862.,872.,v.x)*ss(200.,260.,v.y);
  // light through glass
  float em=0.,I=0.;
#if CHAMBER
    // each stone turns it a little: the near wall, the piers, the round pillars, the altar
    float px=v.x<320.?26.:v.x<400.?15.:v.x<505.?8.+6.*sin(v.x*.16):v.x<612.?4.*sin(v.x*.14):v.x<833.?0.:v.x<1000.?-7.:0.;
    if(v.x>=1000.&&v.x<1122.){float u=clamp((v.x-1061.)/61.,-1.,1.);px=-12.-20.*(1.-sqrt(1.-u*u*.98))*sign(u);}else if(v.x>=1122.){px=-20.;if(v.y<205.&&v.x>1160.&&v.x<1336.){float u=clamp((v.x-1248.)/88.,-1.,1.);px=-26.*(1.-sqrt(1.-u*u*.98))*sign(u)-10.;}}
    vec2 pq=p+vec2(px*uVw.w,px*-.42)*uU+vec2(rel-1.,1.-rel)*1.8*uU,p1=loose(pq+off),p2=loose(pq+vec2(off.x*.8,0.));vec3 e1=edge(p1),e2=edge(p2);float w1=rim(e1),w2=rim(e2);
    vec3 G=glass(p1,e1,w1,I);float dir=0.;
    if(dep>0.){float I2;vec3 G2=glass(p2,e2,w2,I2);dir=.62;G=(G*I*.72+G2*I2*dir)/max(I*.72+I2*dir,.001);I=I*.72+I2*dir;}
    float re=(.60+.24*rel+.50*sqrt(L))*mix(1.,.80,nv);C+=G*I*re*.80;em=I*re;
    // and shows itself in the air on its way
    C+=mix(broad(uAi,p).rgb,broad(uAj,p).rgb,h21(gl_FragCoord.xy))*.132*(1.-wet*.6)*mix(vec3(1.),vec3(.7,.85,1.15),uN);
#endif
  // the water: darker than what it shows, with light on its strokes
  C=mix(C,C*mix(vec3(.74,.72,.62),vec3(.52,.64,.78),uN)*(1.-.0012*max(dep,0.))+vec3(.0022,.0026,.0020),wet);
  C+=wet*str*(dl*uDr.x*(1.-ch)*exp(-abs(v0.x-722.)/(70.+max(dep,0.)*1.5))*.36+lum(C)*.55*(dl*.4+.6));
  C*=1.-.42*ss(-15.,-1.,dep)*(1.-wet)*(1.-nv*.6);if(abs(dep+.4)<1.7)C+=ss(1.7,.2,abs(dep+.4))*ss(.60,.72,vn(vec2(v0.x*.045,uT*.5+3.))*.7+vn(vec2(v0.x*.21,uT))*.3)*(lum(C)*1.1+dl*gl*.10*uDr.x);
  float h=.5+(rel-1.)*.012*(1.-wet)+str*wet*.05,va=mix(.62,.28,wet);
  // the steps one stands on; the lower ones are under water. the feet of everybody who went down have hollowed them
  float dry=0.;
#if !CHAMBER
  if(v0.y>786.){
    vec2 s=v0-vec2(720.,0.);float k0=uGo.x*2.2,by=s.x*s.x*.000028+5.5*exp(-s.x*s.x/46000.);vec3 C0=C;
    for(int i=0;i<4;i++){
      float near=float(i),yy=float[4](799.,821.,849.,886.)[i]+k0+by+(vn(vec2(v0.x*.018,near*7.))-.5)*2.6+(vn(vec2(v0.x*.13,near*5.+2.))-.5)*1.1,e0=v0.y-yy,aa=ss(-.7,.7,e0);if(aa<=0.)continue;
      float hgt=near<.5?22.:near<1.5?28.:38.,t=clamp(e0/hgt,0.,1.);bool under=near<1.5;vec2 sw=under?vec2((vn(vec2(v0.x*.03,v0.y*.2-uT))-.5)*9.,0.):vec2(0);
      vec3 st=church(vec2(70.+mod(v0.x*.41+sw.x+near*61.,226.),500.+near*70.+t*22.),1.2)*mix(vec3(3.3,2.9,2.4),vec3(1.75,2.05,2.60),uN);float wn=fb(vec2(v0.x*.02+near*9.,t*1.6+near)),gr=vn(vec2(v0.x*.30,v0.y*.9+near*31.));
      // slabs, laid side by side, that lean towards the door
      float sx=(s.x*(1.-.13*t)+sw.x)/(168.+22.*near)+near*.37,jo=ss(1.5,.3,abs(fract(sx)-.5)*(168.+22.*near)+.5*(gr-.5)),sl=h11(floor(sx+.5)+near*13.);
      float edge=ss(3.4,.3,e0)*ss(.25,.55,wn+.25),lg=exp(-abs(s.x)/420.);
      vec3 S=st*(.10+.16*wn)*(1.-.45*t)*(.78+.40*sl)*(.88+.24*gr)+dl*uDr.x*lg*(edge*.60+.20*(1.-t)*(1.-t))*(.45+.8*wn)*(.8+.4*sl);
      S+=dl*uDr.x*.055*exp(-s.x*s.x/9800.)*(1.-.4*t)*(.4+1.2*wn);   // damp, and so the door lies on them too
      S*=1.-.62*jo;S*=1.-.80*ss(.78,1.,t)*step(near,2.5);
      if(under){float cl=near<.5?.24:.55;C=mix(C,mix(C0,S*vec3(.55,.62,.50)+C0*.35,cl),aa);}else{C=mix(C,S,aa);dry=max(dry,aa);h=mix(h,.5+edge*.08+(wn-.5)*.05+(gr-.5)*.02-jo*.03,aa);va=mix(va,.4,aa);au*=1.-aa;str*=1.-aa;}
    }
  }
  // lights that were left on the water: one for every chamber behind
  for(int i=0;i<9;i++){vec3 q=uFl[i];if(q.z<=0.)break;vec2 z=v0-q.xy;float s=q.z;if(abs(z.x)>240.*s||z.y<-240.*s)continue;z.x+=sin(uT*.9+q.x)*1.2;float fw=2.5*s,fh=8.*s;vec2 f=z+vec2(sin(uT*7.+q.x)*.5*ss(0.,-fh,z.y),fh*.9);
    float fl=ss(1.,.35,length(f/vec2(fw*(1.+.4*f.y/fh),fh)));float cup=ss(1.,.7,length((z-vec2(0,2.*s))/vec2(7.*s,2.6*s)));float rf=ss(1.,.1,abs(z.x+(vn(vec2(z.y*.3,uT*2.))-.5)*9.*s)/(3.5*s+z.y*.05))*step(2.,z.y)*exp(-z.y/(34.*s));
    vec3 w=vec3(1.,.62,.22);C+=w*(exp(-length(z*vec2(1.,1.4)+vec2(0,fh))/(26.*s))*.10*(.5+rel)+rf*.30*(1.-dry));C=mix(C,vec3(.10,.055,.025),cup*.9);C=mix(C,vec3(1.,.86,.52),fl);em=max(em,fl);}
#endif
  float wd=textureLod(uWd,p/uS,0.).r;C*=1.-wd*mix(.54,.72,ch);em*=1.-wd*.8;
  C*=uGo.y;em*=uGo.y;
  vec3 K=pow(clamp(C,0.,1.),vec3(1./2.2));c=vec4(K,au*.9*(1.-wet)*uGo.y);if(c.a>.01)c.rgb=mix(c.rgb,mix(vec3(.96,.74,.34),vec3(.8,.85,.92),uN),c.a);
  m=vec4(h,va*(1.-.8*ss(.0,.5,em)),.5+.5*clamp(em*.27+nv*(1.-ch)*uDr.x*.30*(1.-wet*.4),0.,1.),(1.-wet)*.55*(1.-dry));
}`;
ROOMS.descent = {
  frag: CRYPT(0),
  assets: { uCh: [asset('church.webp'), { empty: [16, 13, 10, 255], mip: true }] },
  layers: Crypt, pictures: ['chamber'], soft: () => 64, fps: 8,
  /* where one looks in each chamber: a place in the painting, how near, which way round */
  views: [[720, 450, 1, 1], [610, 430, 1.18, -1], [905, 470, 1.28, 1], [560, 452, 1.26, 1], [820, 440, 1.16, -1], [720, 470, 1.4, 1], [930, 480, 1.34, -1], [600, 440, 1.1, 1], [720, 470, 1.55, 1]],
  light: { ab: [0.34, 0.52, 0.86], abN: [0.30, 0.28, 0.24], hz: [0.0035, 0.0026, 0.0012], hzN: [0.0010, 0.0014, 0.0022], am: [1, 0.97, 0.92], amN: [0.86, 0.94, 1.08], li: 0.62, liN: 0.86, lr: 210, lrN: 175, vg: 0.52, vgN: 0.55, rl: 2.2, ck: 1, cs: 0.72, gn: 1 },
};
/* The water and what floats on it is all that stirs before the door. In a chamber the light of the picture wavers with it, as much as the
   picture is loosened: that is painted whole, as often as the water */
function Crypt(R, st, r) {
  const S = V.S, gl = R.gl, D = document.documentElement.dataset, still = () => V.hold || STILL, chamber = R.prog('chamber', CRYPT(1)), small = [['borders', BORDERS, 2], ['rims', RIMS, 4], ['broad', BROAD, 8]].map(([k, fs, n]) => ({ p: R.prog(k, fs), n, t: null, key: '' })), flames = new Float32Array(27), was = {}, FL = [[640, 742, 0.62], [806, 750, 0.66], [566, 775, 0.9], [886, 783, 0.95], [694, 768, 0.8], [980, 806, 1.15], [470, 804, 1.1], [772, 797, 1.05]];
  let open = null, inn = 0, rise = 0, hover = 0, at = 0, who = '', v = null;
  const near = (a, b, d) => (still() ? b : a + Math.sign(b - a) * Math.min(Math.abs(b - a), d)), lit = () => V.pictures.filter((q) => q.kind === 'chamber' && q.k > 0.001).slice(-2);
  function plan(dt) {
    const step = D.step || 'door', next = Math.min(8, +D.next || 0), into = step === 'gathering' || step === 'chamber' || step === 'closing' || step === 'away' ? 1 : 0; if (open === null) { open = step === 'opening' ? 1 : 0; inn = into; rise = next + into * 0.5; at = next; }
    /* (one goes on through the door until it is dark: only then is it the chamber that is seen) */
    const goes = step === 'opening' || (into && inn < 0.5); open = near(open, goes ? 1 : 0, dt * (goes ? 0.62 : 9)); inn = near(inn, into, dt * 0.8); rise = near(rise, next + into * 0.5, dt * 0.6); hover = near(hover, S.ptr.seen && Math.hypot(S.ptr.x - S.w / 2, S.ptr.y - S.h / 2) < Math.min(130, S.w * 0.2) && step === 'door' ? 1 : 0, dt * 2.5);
    const c = inn > 0.5; if (c && into) at = next; const w = c ? r.d.views[at] : [720, 450, 1, 1], z = A.MJ(open), seven = c && at === 7;
    /* the camera goes in through the door: towards a point in the light */
    const zoom = c ? w[2] * (1.10 - 0.10 * A.MJ(U.clamp((inn - 0.5) * 2))) : Math.exp(z * 1.35), cx = c ? w[0] : 720 + 2 * z, cy = c ? w[1] : U.lerp(450, 470, z), hw = 720 / zoom, hh = 450 / zoom, n = c ? 0 : next; flames.fill(0); for (let i = 0; i < n; i++) flames.set(FL[i], i * 3);
    /* (the snake keeps its scales until it is gone, also when one has left the chamber already) */
    who = S.chamber || who; const sn = c && who === 'ouroboros' && lit()[1], sk = sn ? sn.box.w / (sn.img.naturalWidth || sn.img.width) : 0, [ra, rb] = [184 * sk, 33 * sk], all = Math.PI * (3 * (ra + rb) - Math.sqrt((3 * ra + rb) * (ra + 3 * rb)));
    return v = { chamber: c, uEl: sn ? [sn.box.x + 227 * sk, sn.box.y + 43 * sk, ra, rb] : [0, 0, 0, 0], uEn: sn ? Math.max(1, Math.round(all / (8.4 * sk) / 15)) * 15 / all : 1, uVw: [U.clamp(cx, Math.min(720, hw), Math.max(720, 1440 - hw)), U.clamp(cy, Math.min(450, hh), Math.max(450, 900 - hh)), zoom, w[3]], uGo: [rise * 8.5, (c ? U.smooth(0, 1, (inn - 0.5) * 2.4) : 1 - U.smooth(0, 1, inn * 2.2)) * (1 - 0.045 * next)], uDr: [(1 - 0.05 * next) * (0.92 + 0.35 * hover + 2.6 * z * z), z, hover], 'uFl[0]': flames, uPi: c && at === 5 ? [0.045, 0.9, 0] : [0.135, 0, 0], uPj: seven ? [0.038, 0.050, 0.042, 0] : [0, 0, 0, 0], uPq: seven ? [1.35, 58] : [3.6, 0] };
  }
  /* what of the pictures is asked for all over: when they have changed, and where their border lies only when their place has */
  const told = (l, all) => l.map((q) => [q.id, q.version, q.k, q.box.x, q.box.y, q.box.w, q.box.h, all ? Math.round(q.gain * 60) + ',' + Math.round(q.erosion * 60) + ',' + Math.round(q.scatter * 60) + ',' + Math.round(q.accent * 60) : ''].join()).join(';');
  const drop = (m) => { if (m.t) { m.t.forEach((t) => gl.deleteTexture(t)); gl.deleteFramebuffer(m.f); } m.t = null; };
  function casts(dot) {
    const l = lit(), place = l.map((q) => [q.id, q.box.x, q.box.y, q.box.w, q.box.h].join()).join(';') + v.uPi + v.uPj + v.uPq + R.w, light = place + told(l); v.uMg = 128 * Math.max(0.6, st.u);
    small.forEach((m, i) => {
      const key = i ? light : place, c = i ? 1 + 2 * v.uMg / S.w : 1, d = i ? 1 + 2 * v.uMg / S.h : 1, w = Math.ceil(R.w / m.n * c), h = Math.ceil(R.h / m.n * d); if (m.key === key) return; m.key = dot ? '' : key;
      if (!m.t || m.w !== w || m.h !== h) { drop(m); gl.activeTexture(gl.TEXTURE0); m.w = w; m.h = h; m.t = i === 1 ? [R.G.tex(w, h, { nearest: true, internal: gl.RGBA16UI, format: gl.RGBA_INTEGER, type: gl.UNSIGNED_SHORT })] : Array.from({ length: i + 1 }, () => R.G.tex(w, h)); m.f = R.G.fbo(m.t); }
      const p = R.on(m.p, m.f); gl.viewport(0, 0, w, h); R.plates(p, r.d, 0); if (i) R.bind(p, 'uMk', 2, small[0].t[0]); R.set(p, v); R.set(p, { uR: [w, h], uWr: R.w }); R.patches(p, dot || [[0, 0, w, h]]);
    });
  }
  const line = () => S.h / 2 + S.oy / 2 + (697 - rise * 6 - v.uVw[1]) * Math.max(S.w / 1440, S.h / 900) * v.uVw[2];
  return {
    ready: () => chamber.there && small.every((m) => m.p.there), warm: () => [chamber],
    leave() { small.forEach((m) => { drop(m); m.key = ''; }); open = null; v = null; hover = 0; for (const k in was) delete was[k]; },
    strips(add) {
      if (v.chamber && lit().some((q) => q.scatter > 0.42)) { add(0, 0, S.w, S.h); return; } add(0, line(), S.w, S.h); const k = Math.max(S.w / 1440, S.h / 900) * v.uVw[2];
      for (let i = 0; i < 27 && flames[i + 2]; i += 3) { const x = S.w / 2 + (flames[i] - v.uVw[0]) * k, y = S.h / 2 + (flames[i + 1] - v.uVw[1]) * k, q = 60 * k * flames[i + 2]; add(x - q, y - q, x + q, y); }
    },
    moved(add) {
      plan(st.dt); const l = lit(), key = [v.chamber, ...v.uVw, ...v.uGo, ...v.uDr, S.night].join(), seen = v.chamber ? told(l, true) : '', all = key !== was.key || seen !== was.seen, L = st.lamp; was.key = key; was.seen = seen; if (all) was.lamp = [L.x, L.y];
      /* by night somebody carries a candle along the other side of the glass */
      if (!all && v.chamber && S.night > 0 && l.length && L.v > 45) { const o = was.lamp || [L.x, L.y], q = 560 * st.u; add(Math.min(o[0], L.x) - q, Math.min(o[1], L.y) - q, Math.max(o[0], L.x) + q, Math.max(o[1], L.y) + q); was.lamp = [L.x, L.y]; } return all;
    },
    lay(t, l, T, anew, n, as) {
      if (!v) plan(0); const c = v.chamber || !!as; if (c) casts(as && l); const p = R.on(c ? chamber : r.p, t.f, T, n); let u = R.pics(p, r.tex); if (c) { u = R.plates(p, r.d, u); R.bind(p, 'uMk', u, small[0].t[0]); R.bind(p, 'uEd', u + 1, small[1].t[0]); ['uSf', 'uAi', 'uAj'].forEach((k, i) => R.bind(p, k, u + 2 + i, small[2].t[i])); R.set(p, { uWr: R.w }); } R.set(p, v); R.patches(p, l);
    },
  };
}
