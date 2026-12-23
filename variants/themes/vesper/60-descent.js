/* ---------- the descent: a church under water, and a light that falls through a window nobody sees ---------- */
/* At the end of the nave a door stands open on the evening. One goes down the steps, through it, and is in the same church
   again, further under. There the chamber's picture is light: it comes through coloured glass somewhere above, falls through the
   air, lies on pillars and altars, bent by them, and breaks on the water. Every chamber stands deeper in it, and darker. */
ROOMS.descent = {
  frag: PICS + `
uniform sampler2D uCh;uniform vec4 uVw,uGo;uniform vec3 uDr;   // the view: a point of the painting, how near, which way round; how far the water has risen, the darkness, in a chamber or not, the gesture; the door: its light, how near one is, reached for
uniform vec3 uFl[9];uniform vec3 uPi;   // how little light still counts as the figure, how much of its broad modelling is brought out, how much of the border is left away
uniform vec4 uPj;uniform vec2 uPq;     // what of the picture is only its printed frame; how fast it begins at the top, how raggedly it ends
float ywat(float x){float y=822.;y=mix(y,790.,ss(388.,412.,x));y=mix(y,745.,ss(493.,517.,x));y=mix(y,714.,ss(607.,617.,x));y=mix(y,738.,ss(828.,838.,x));y=mix(y,762.,ss(879.,891.,x));y=mix(y,772.,ss(990.,1010.,x));y=mix(y,806.,ss(1108.,1136.,x));return y-uGo.x*(.7+.7*(y-714.)/108.);}
vec3 church(vec2 v,float l){return pow(textureLod(uCh,clamp(v/vec2(1440.,900.),.001,.999),l).rgb,vec3(2.2));}
float nave(vec2 v){float x=(v.x-722.)/111.,top=8.+122.*(1.-sqrt(max(0.,1.-x*x)));return ss(111.,106.,abs(v.x-722.))*ss(top-3.,top+5.,v.y);}
/* how far inside its picture a place lies, in design pixels; the border is not a line */
float inside(int i,vec2 p){vec2 a=p-uPa[i].xy-uPj.xy*uPa[i].zw,b=uPa[i].xy+(1.-uPj.zw)*uPa[i].zw-p;return min(min(a.x,b.x),min(a.y*uPq.x,b.y))/uU-uPi.z-(uPq.y>0.?uPq.y*ss(.38,.72,vn(p*.0105/uU+3.3)*.7+vn(p*.034/uU+8.)*.3):0.);}
/* how much of the pictures falls on this place, l sizes softer */
float fall(vec2 p,float l){float s=0.;for(int i=0;i<2;i++){if(uPa[i].z<2.||uPb[i].x<.001)continue;vec2 g=(p-uPa[i].xy)/uPa[i].zw;float a=max(pic(i,g,picl(i,p)+l)-.055,0.)*1.06*uPb[i].x;a*=ss(4.,34.,inside(i,p)+(vn(p*.023/uU+float(i)*9.)-.5)*44.);s=s+a*(1.-s*.6);}return s;}
float soft(vec2 p,float r,float l){vec2 d=vec2(r,0.)*uU;return (fall(p,l)*2.+fall(p+d,l)+fall(p-d,l)+fall(p+d.yx,l)+fall(p-d.yx,l))/6.;}
/* panes: the nearest and how far it is to the next */
float panes(vec2 p,vec2 z,float se,out vec2 id,out vec2 cp){
  vec2 q=(p+(nz(p*.006/uU+se).rg-.5)*46.*uU)/uU/z,ic=floor(q),f=q-ic,bo=vec2(0);float d1=9.,d2=9.;id=ic;
  for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 o=vec2(x,y),r=o+.16+.68*h22(ic+o+se)-f;float d=dot(r,r);if(d<d1){d2=d1;d1=d;id=ic+o;bo=r;}else if(d<d2)d2=d;}
  cp=p+bo*uU*z;return (sqrt(d2)-sqrt(d1))*z.x;
}
/* the glass it came through. A figure is one piece of pale glass, or a few large ones, with its features painted on in brown black, and
   the lead runs round it; what is behind it is set together from small panes, blue first. Towards the border they thin out */
vec3 glass(vec2 p,out float I){
  I=0.;if(max(uPb[0].x,uPb[1].x)<.002)return vec3(0);
  float pr=max(uPb[0].x,uPb[1].x),er=max(uPc[0].y,uPc[1].y),sc=max(uPc[0].z,uPc[1].z),ac=max(uPb[0].w,uPb[1].w),ga=max(uPc[0].x,uPc[1].x),se=floor(uPb[0].z*61.);
  p+=(nz(p*.03/uU+uT*.3).rg-.5)*max(sc-.42,0.)*uU*26.;
  float D=soft(p,9.,2.6),t0=uPi.x,fw=max(length(vec2(dFdx(D),dFdy(D)))*uR.x/uS.x/1.,.0004),ct=(D-t0)/fw/uU;bool fig=D>t0;vec2 id,cp;
  float ed=fig?panes(p,vec2(178.,196.),se,id,cp):panes(p,vec2(56.,64.),se,id,cp),h=h21(id+se+1.),h2=h21(id*1.7+se+9.),h3=h21(id*2.3+se+17.);
  float lead,turn;vec3 c;
  float dc=length((cp-uS*.5)/uS);
  if(fig){
    float d=fall(p,.0),d1=fall(p,1.7),lo=fall(p,3.6),de=ss(.02,.12,abs(d1-lo));   // fine drawing, broad light, how much there is to see here
    float hd=1.-ss(.05,.16,fall(p-vec2(0.,128.*uU),4.4));                          // the top of a figure: there a face is, or a hand
    float fo=1e3;for(int i=0;i<2;i++)if(uPa[i].z>2.&&uPb[i].x>.001){fo=min(fo,length((p-uPa[i].xy-uPd[i].xy*uPa[i].zw)/uU));hd*=step(-.1*uS.y,uPa[i].y);}   // (what is larger than the wall has no top)
    turn=ss(0.,.30,pr*1.5-h2*.35-.25-dc*.2);
    float l=clamp(d+(d-d1)*1.15+(d1-lo)*(.30+uPi.y)+(uPi.y>0.?(lo-fall(p,5.4))*uPi.y*1.3:0.)-.01,0.,1.2);float T=pow(l,1.22)*(.62+.36*ga);
    // the trace line, and the marks of a dry brush where it is dark
    T*=1.-.42*ss(.03,.11,d1-d);vec2 ht=p/uU+(nz(p*.05/uU).rg-.5)*3.;T*=1.-.24*ss(-.05,.14,.72-l-vn(ht*rot(.62)*vec2(.36,.030)))*ss(.02,.12,l);
    c=h<.30?vec3(1.,.70,.27):h<.52?vec3(.98,.88,.66):h<.70?vec3(.58,.86,.46):h<.84?vec3(.60,.78,1.):vec3(1.,.56,.17);
    c=mix(c,vec3(1.,.88,.66),max(max(ss(220.,120.,fo),hd),ss(.50,.95,l)*.45));
    c=mix(vec3(.42,.19,.060),c,ss(.08,.60,l));                                    // the paint on it is brown, and thin where it is wiped
    c=mix(c,vec3(1.,.66,.20),clamp(ac,0.,1.)*.6*step(.5,h2));
    lead=(1.-.72*ss(3.4,1.2,ed)*(1.-de)*(1.-hd)*ss(190.,270.,fo))*(1.-.90*ss(4.6,1.8,abs(ct)));I=(.035+T*1.18)*lead*turn;
  }else{
    float T=soft(cp,16.,4.4),out0=-1e3;for(int i=0;i<2;i++)if(uPa[i].z>2.&&uPb[i].x>.001)out0=max(out0,inside(i,cp));
    float near=ss(-70.,150.,out0+(h2-.5)*230.)*mix(.55,1.,ss(.0,.06,soft(cp,60.,5.)));
    turn=ss(0.,.16,pr*1.75-h2*.62-.30*dc-.10)*near;
    c=h<.40?vec3(.016,.075,.56):h<.72?vec3(.028,.165,.88):h<.82?vec3(.10,.09,.60):h<.92?vec3(.030,.34,.62):vec3(.030,.34,.19);
    c=mix(c,h<.6?vec3(.05,.34,.95):vec3(.85,.46,.09),ss(.05,.13,T)*step(.62,h3)*.8);if(h3>.988)c=vec3(.74,.035,.05);
    lead=(1.-.80*ss(3.6,1.2,ed))*(1.-.86*ss(4.2,1.6,abs(ct)));I=(.120+.12*h2+.05*vn(p*.05/uU))*mix(.72,1.,ss(.0,.10,soft(cp,40.,5.4)))*lead*turn;
  }
  I*=1.-step(1.-max(er-(fig?.62:.47),0.)*1.2,h3);                                              // what the gesture loosens goes out
  if(uN>0.){ // by night the moon is behind it, and one candle that somebody carries along the other side
    float sp=exp(-dot(p-uL.xy,p-uL.xy)/(uU*uU*62000.));vec3 mo=mix(vec3(.50,.63,.95),vec3(.78,.86,1.),ss(.2,.9,I));vec3 cn=mix(mix(mo,c,.13)*.66,c*vec3(1.25,.92,.62)*1.25,sp);c=mix(c,cn,uN);}
  return c;
}
vec3 tint(float t){return mix(vec3(.03,.14,.75),vec3(1.,.72,.32),ss(.12,.55,t));}
void room(vec2 p,out vec4 c,out vec4 m){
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
  vec3 dl=mix(vec3(1.,.60,.205),vec3(.42,.60,.92),uN);float ch=uGo.z;
  vec3 N=dl*(.020+pow(L*1.9,1.25)*2.3+.42*exp(-pow((v.y-560.)/210.,2.))*(.55+.45*rel))*uDr.x;
  float gl=exp(-length((v-vec2(722.,520.))*vec2(1.,.52))/235.);
  vec3 C=A*mix(vec3(1.02,.92,.80),vec3(.70,.82,1.02),uN)*mix(.95,.50,ch);
  C+=dl*gl*uDr.x*(.018+L*1.5)*(1.-nv);C=mix(C,N+A*.35,nv*(1.-ch));C=mix(C,A*mix(vec3(.55,.62,.62),vec3(.45,.55,.75),uN),nv*ch);
  // gold: the cabinet, the candlesticks, frames
  float au=ss(.30,.55,(A.r-A.b)/max(A.r,.02))*ss(.055,.20,L)*ss(862.,872.,v.x)*ss(200.,260.,v.y);
  // light through glass
  float em=0.,I=0.,ry=0.;
  if(ch>.01){
    // each stone turns it a little: the near wall, the piers, the round pillars, the altar
    float px=v.x<320.?26.:v.x<400.?15.:v.x<505.?8.+6.*sin(v.x*.16):v.x<612.?4.*sin(v.x*.14):v.x<833.?0.:v.x<1000.?-7.:0.;
    if(v.x>=1000.&&v.x<1122.){float u=clamp((v.x-1061.)/61.,-1.,1.);px=-12.-20.*(1.-sqrt(1.-u*u*.98))*sign(u);}else if(v.x>=1122.){px=-20.;if(v.y<205.&&v.x>1160.&&v.x<1336.){float u=clamp((v.x-1248.)/88.,-1.,1.);px=-26.*(1.-sqrt(1.-u*u*.98))*sign(u)-10.;}}
    vec2 pq=p+vec2(px*uVw.w,px*-.42)*uU+vec2(rel-1.,1.-rel)*1.8*uU;vec2 pr=pq+off;
    vec3 G=glass(pr,I);float dir=0.;
    if(dep>0.){float I2;vec3 G2=glass(pq+vec2(off.x*.8,0.),I2);dir=.62;G=(G*I*.72+G2*I2*dir)/max(I*.72+I2*dir,.001);I=I*.72+I2*dir;}
    float re=(.60+.24*rel+.50*sqrt(L))*mix(1.,.80,nv);C+=G*I*re*.80;em=I*re;
    // and shows itself in the air on its way
    vec2 S0=vec2(uS.x*.84,-uS.y*.62);vec3 R=vec3(0);float j0=h21(gl_FragCoord.xy)*.7;for(int j=0;j<7;j++){float t=(float(j)+j0)*.062;float a=fall(p+(S0-p)*-t,5.2)*(1.-float(j)/7.5);R+=tint(a)*a;}
    R*=.022*(1.-wet*.6);C+=R*mix(vec3(1.),vec3(.7,.85,1.15),uN);
  }
  // the water: darker than what it shows, with light on its strokes
  C=mix(C,C*mix(vec3(.74,.72,.62),vec3(.52,.64,.78),uN)*(1.-.0012*max(dep,0.))+vec3(.0022,.0026,.0020),wet);
  C+=wet*str*(dl*uDr.x*(1.-ch)*exp(-abs(v0.x-722.)/(70.+max(dep,0.)*1.5))*.36+lum(C)*.55*(dl*.4+.6));
  C*=1.-.42*ss(-15.,-1.,dep)*(1.-wet)*(1.-nv*.6);C+=ss(1.7,.2,abs(dep+.4))*ss(.60,.72,vn(vec2(v0.x*.045,uT*.5+3.))*.7+vn(vec2(v0.x*.21,uT))*.3)*(lum(C)*1.1+dl*gl*.10*uDr.x);
  float h=.5+(rel-1.)*.012*(1.-wet)+str*wet*.05,va=mix(.62,.28,wet);
  // the steps one stands on; the lower ones are under water. the feet of everybody who went down have hollowed them
  float dry=0.;if(ch<.5&&v0.y>786.){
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
  for(int i=0;i<9;i++){vec3 q=uFl[i];if(q.z<=0.)continue;vec2 z=v0-q.xy;float s=q.z;z.x+=sin(uT*.9+q.x)*1.2;float fw=2.5*s,fh=8.*s;vec2 f=z+vec2(sin(uT*7.+q.x)*.5*ss(0.,-fh,z.y),fh*.9);
    float fl=ss(1.,.35,length(f/vec2(fw*(1.+.4*f.y/fh),fh)));float cup=ss(1.,.7,length((z-vec2(0,2.*s))/vec2(7.*s,2.6*s)));float rf=ss(1.,.1,abs(z.x+(vn(vec2(z.y*.3,uT*2.))-.5)*9.*s)/(3.5*s+z.y*.05))*step(2.,z.y)*exp(-z.y/(34.*s));
    vec3 w=vec3(1.,.62,.22);C+=w*(exp(-length(z*vec2(1.,1.4)+vec2(0,fh))/(26.*s))*.10*(.5+rel)+rf*.30*(1.-dry));C=mix(C,vec3(.10,.055,.025),cup*.9);C=mix(C,vec3(1.,.86,.52),fl);em=max(em,fl);}
  float wd=textureLod(uTr,p/uS,0.).g;C*=1.-wd*mix(.30,.72,ch);em*=1.-wd*.8;
  C*=uGo.y;em*=uGo.y;
  vec3 K=pow(clamp(C,0.,1.),vec3(1./2.2));c=vec4(K,au*.9*(1.-wet)*uGo.y);if(c.a>.01)c.rgb=mix(c.rgb,mix(vec3(.96,.74,.34),vec3(.8,.85,.92),uN),c.a);
  m=vec4(h,va*(1.-.8*ss(.0,.5,em)),.5+.5*clamp(em*.27+nv*(1.-ch)*uDr.x*.30*(1.-wet*.4),0.,1.),(1.-wet)*.55*(1.-dry));
}`,
  assets: (R) => ({ uCh: R.pic(asset('church.webp'), { empty: [16, 13, 10, 255], mip: true }) }),
  pictures: ['chamber'],
  /* where one looks in each chamber: a place in the painting, how near, which way round */
  views: [[720, 450, 1, 1], [610, 430, 1.18, -1], [905, 470, 1.28, 1], [560, 452, 1.26, 1], [820, 440, 1.16, -1], [720, 470, 1.4, 1], [930, 480, 1.34, -1], [600, 440, 1.1, 1], [720, 470, 1.55, 1]],
  values(st, p) {
    const S = st.S, D = document.documentElement.dataset, step = D.step || 'door', next = Math.min(8, +D.next || 0), dt = Math.min(0.25, S.t - (st.dT === undefined ? S.t : st.dT)); st.dT = S.t; const now = V.hold || STILL;
    const to = (k, v, sp) => { const o = st[k]; st[k] = o === undefined || now ? v : o + Math.sign(v - o) * Math.min(Math.abs(v - o), dt * sp); return st[k]; };
    const inn = step === 'gathering' || step === 'chamber' || step === 'closing' || step === 'away' ? 1 : 0;
    const open = to('dOp', step === 'opening' ? 1 : 0, step === 'opening' ? 0.62 : 9), ch = to('dCh', inn, 0.8), rise = to('dRise', next + inn * 0.5, 0.6);
    const chamber = ch > 0.5, w = chamber ? this.views[st.dAt === undefined || inn ? (st.dAt = next) : st.dAt] : [720, 450, 1, 1], z = A.MJ(open);
    /* the camera goes in through the door: towards a point in the light */
    const zoom = chamber ? w[2] * (1.10 - 0.10 * A.MJ(U.clamp((ch - 0.5) * 2))) : Math.exp(z * 1.35), cx = chamber ? w[0] : 720 + 2 * z, cy = chamber ? w[1] : U.lerp(450, 470, z), hw = 720 / zoom, hh = 450 / zoom;
    const door = S.ptr.seen && Math.hypot(S.ptr.x - S.w / 2, S.ptr.y - S.h / 2) < Math.min(130, S.w * 0.2) && step === 'door' ? 1 : 0, hov = to('dHov', door, 2.5);
    const n = chamber ? 0 : next, g = p && p.u['uFl[0]'];
    if (g) { const f = new Float32Array(27), P = [[640, 742, 0.62], [806, 750, 0.66], [566, 775, 0.9], [886, 783, 0.95], [694, 768, 0.8], [980, 806, 1.15], [470, 804, 1.1], [772, 797, 1.05]]; for (let i = 0; i < n; i++) f.set([P[i][0], P[i][1], P[i][2]], i * 3); st.R.gl.uniform3fv(g, f); }
    return { uVw: [U.clamp(cx, Math.min(720, hw), Math.max(720, 1440 - hw)), U.clamp(cy, Math.min(450, hh), Math.max(450, 900 - hh)), zoom, w[3]], uGo: [rise * 8.5, (chamber ? U.smooth(0, 1, (ch - 0.5) * 2.4) : 1 - U.smooth(0, 1, ch * 2.2)) * (1 - 0.045 * next), chamber ? 1 : 0, S.gesture], uPi: chamber && st.dAt === 5 ? [0.045, 0.9, 0] : chamber && st.dAt === 7 ? [0.135, 0, 0] : [0.135, 0, 0], uPj: chamber && st.dAt === 7 ? [0.038, 0.050, 0.042, 0] : [0, 0, 0, 0], uPq: chamber && st.dAt === 7 ? [1.35, 58] : [3.6, 0], uDr: [(1 - 0.05 * next) * (0.92 + 0.35 * hov + 2.6 * z * z), z, hov] };
  },
  soft: () => 64,
  fps: 8, live: (st) => { const D = document.documentElement.dataset; return D.step !== 'door' && D.step !== 'chamber' || (st.dCh > 0 && st.dCh < 1) || V.pictures.some((q) => q.going) || st.since < 1; },
  light: { ab: [0.34, 0.52, 0.86], abN: [0.30, 0.28, 0.24], hz: [0.0035, 0.0026, 0.0012], hzN: [0.0010, 0.0014, 0.0022], am: [1, 0.97, 0.92], amN: [0.86, 0.94, 1.08], li: 0.62, liN: 0.86, lr: 210, lrN: 175, vg: 0.52, vgN: 0.55, rl: 2.2, ck: 1, cs: 0.72, gn: 1 },
};
