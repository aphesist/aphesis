/* ---------- the book: a manuscript that lies open and fills the wall ---------- */
/* Vellum, with a border of ivy that was painted in paris before 1349 and is here as pigment only: its picture divided by its own
   vellum, so it can lie on this one and, when the eye is closed, on vellum dyed black. The site's picture is painted on the left
   leaf in the order a workshop did it: the drawing, the ground in lapis with its hares and birds, the figure in greys, the gold. */
const PICS = `
uniform sampler2D uPic0,uPic1;
uniform vec4 uPa[2],uPb[2],uPc[2],uPd[2];   // box; how much, which way, seed, accent; gain, erosion, scatter, ceiling; where the eye goes, over, legible
float pic(int i,vec2 g,float lod){vec4 c=i==0?textureLod(uPic0,g,lod):textureLod(uPic1,g,lod);vec2 e=ss(vec2(-.004),vec2(.012),g)*ss(vec2(1.004),vec2(.988),g);return c.r*e.x*e.y;}
float picl(int i,vec2 p){vec2 s=vec2(i==0?textureSize(uPic0,0):textureSize(uPic1,0));return max(0.,log2(s.x/max(uPa[i].z,1.)*uS.x/uR.x));}   // the size to read it at
`;
const LEAVES = `
uniform float uBs,uTall,uSplit;   // how large a design pixel is on the leaves, whether they lie one over the other, where the fold is
/* how late the night comes to a place: it goes into the leaf like dye, from the fold outwards, along the hair */
float late(vec2 p){float d=uTall>.5?abs(p.y-uSplit)/uS.y*1.1:abs(p.x-uSplit)/uS.x*1.5;return d+(fb(p*.011+2.)-.2)*.62+.06;}
vec3 skin(vec2 p,out float h){
  vec2 q=p/uBs;float n=fb(q*.0052+9.),m=fb(q*.021+3.),f=vn(q*1.7)*.5+vn(q*.73+4.)*.5;
  vec3 c=vec3(.905,.822,.640)*(.90+.17*n);c=mix(c,vec3(.80,.655,.430),ss(.52,.80,m)*.42);c=mix(c,vec3(.93,.875,.735),ss(.55,.28,m)*.30);
  // follicles, in their rows
  vec2 g=q*vec2(.40,.52)*rot(.4+.5*vn(q*.004));vec2 i=floor(g),k=fract(g)-.5-(h22(i)-.5)*.7;float fo=(1.-ss(.05,.13,length(k)))*step(.48,h21(i+3.))*ss(.42,.62,vn(q*.011+8.));
  c*=1.-.13*fo-.05*(f-.5);h=.5+(n-.5)*.10+(vn(q*.016)-.5)*.050-fo*.012+(f-.5)*.007;return c;
}
/* the leaves lie in a curve: g is how far the fold is */
float curve(float g){float s=1.-(.62*exp(-g/13.)+.26*exp(-g/64.)-.05*exp(-pow((g-150.)/70.,2.)))*(uTall>.5?.35:1.);return s*s;}
vec3 ivyAt(sampler2D t,vec2 v,float l){return pow(textureLod(t,v/vec2(1440.,900.),l).rgb,vec3(2.2))*1.4;}
/* the lines that are ruled on them */
float ruled(vec2 v,bool left){float d=abs(v.x-(left?396.:1078.))-(left?318.:296.);return uTall>.5?0.:line(d*uBs,.35)*.30+line((d+5.)*uBs,.35)*.18;}
/* dyed: blue black, and the hair side shows */
vec3 dyed(vec2 k){return pow(vec3(.082,.090,.128)*(.80+.55*k.x)+vec3(.024,.018,.010)*k.y,vec3(2.2));}
`;
/* The leaves with nothing on them: that is painted once, and with them how late the night comes to every place, how high it stands, and how
   the dye took there */
const VELLUM = LEAVES + `
uniform sampler2D uIvy;
void room(vec2 p,out vec4 c,out vec4 m){
  float h;vec3 C=pow(skin(p,h),vec3(2.2));
  float sx=p.x-uSplit,g=abs(sx)/uBs;bool left=sx<0.;vec2 v=vec2(left?p.x/uBs:1440.-(uS.x-p.x)/uBs,p.y/uBs);if(uTall>.5)g=abs(p.y-uSplit)/uBs*1.6;
  // what is written on the other side shines through
  if(uTall<.5)C*=mix(vec3(1.),ivyAt(uIvy,vec2(left?720.-v.x:2160.-v.x,v.y),2.4),.17);
  C*=1.-ruled(v,left)*.55*step(12.,v.y)*step(v.y,888.);
  c=vec4(pow(C*curve(g),vec3(1./2.2)),(late(p)+.1)/1.45);m=vec4(h,fb(p*.013+(nz(p*.017).rg-.5)*1.6+(nz(p*.005+3.).rg-.5)*2.),ss(.44,.72,fb(p*.017+(nz(p*.011+6.).rg-.5)*3.)),1.);
}`;
/* A picture is worked out once as well, all but how much of it is there: what each place of it will be in the end, and when its turn
   comes in the order of the work */
const LEAF = PLATE(PICS) + LEAVES + `
uniform sampler2D uDia;layout(location=0) out highp uvec4 O;
void main(){
  vec2 p=AT;O=uvec4(0u);
  vec4 b=uPa[0];float seed=uPb[0].z*97.;vec2 g=(p-b.xy)/b.zw;if(g.x<-.16||g.y<-.16||g.x>1.16||g.y>1.16)return;
  vec2 wob=(nz(p*.085+seed).rg-.5)*3.2+(nz(p*.4).rg-.5)*1.1;vec2 gw=g+wob/b.zw;float L=picl(0,p);
  float d=pic(0,gw,L)*uPc[0].x,d2=pic(0,gw,L+1.6)*uPc[0].x,d3=pic(0,g,L+3.),d5=pic(0,g,L+4.6);
  // where the ground still holds: more where the figure is, eaten towards the edges, rubbed by hands. it goes in flakes
  vec2 e=abs(g*2.-1.);float r=pow(pow(e.x,4.)+pow(e.y,4.),.25);float n=fb(p*.017+seed),n2=vn(p*.12+seed),n3=vn(vec2(p.x*.05,p.y*.42)+seed);
  vec3 kn=textureLod(uCq,ckat(p*1.7),0.).rgb;float hold=(1.-r)*2.3+d5*2.1+(n-.5)*2.1+(kn.b-.5)*.44+(n2-.5)*.20-.32;float gr=ss(-.02,.035,hold),was=ss(-.62,-.02,hold+(n2-.5)*.3)*(1.-gr);
  float rub=ss(.60,.74,fb(p*.043+seed+5.))*.70+ss(.735,.75,kn.b*.42+n*.62)*.8;rub=clamp(rub,0.,1.);
  // the drawing, in brown ink
  vec2 s=vec2(1.15,0.)/b.zw;float gx=pic(0,gw+s,L)-pic(0,gw-s,L),gy=pic(0,gw+s.yx*vec2(1.,b.z/b.w),L)-pic(0,gw-s.yx*vec2(1.,b.z/b.w),L);float ed=ss(.07,.30,length(vec2(gx,gy)));
  // the ground: stems, hares and birds in a lighter blue on a deeper one; the paint ran together and dried at its rim
  vec2 t=p/uBs*2.05/512.+vec2(uPb[0].z*3.1,uPb[0].z*1.7);float f=textureLod(uDia,t,max(0.,log2(2.05*uS.x/uR.x/uBs))).r;f=ss(.30,.72,f);
  bool blue=mod(floor(uPb[0].z*997.),4.)<2.5;vec3 g0=blue?vec3(.045,.080,.265):vec3(.040,.135,.110),g1=blue?vec3(.105,.215,.560):vec3(.105,.300,.235);
  vec3 lap=mix(g0,g1,f)*(.76+.46*n3)*(1.+.22*(vn(p*.6)-.5));lap*=mix(.58,1.,ss(.0,.13,hold));
  // small gold quatrefoils in the ground
  vec2 qf=fract(p/uBs/34.+seed)-.5,qi=floor(p/uBs/34.+seed);float qa=ss(.115,.075,min(length(abs(qf)-vec2(.062,0.)),length(abs(qf)-vec2(0.,.062))))*step(.42,h21(qi+7.))*ss(.10,.02,d+d3);
  // the figure, in greys: washes laid wet, then fine strokes along them, and the pen again
  float l=clamp(pow(max(mix(d,d2,.42),0.),.86)*1.08,0.,1.);float fm=ss(.055,.17,d+d3*.22)*ss(-.35,.0,hold+d5);
  float ha=vn((p*rot(.55+.6*vn(p*.007)))*vec2(.85,.075)),st=ha*.5+vn(p*vec2(.16,.7)+3.)*.5,wm=vn(p*.026+seed);
  vec3 G=mix(mix(vec3(.105,.082,.115),vec3(.435,.385,.395),ss(.04,.48,l)),vec3(.965,.925,.830),ss(.40,.88,l+(st-.5)*.16));G=mix(G,G*vec3(1.06,.93,.80),ss(.5,.75,wm)*.55);
  G*=.93+.14*st;G=mix(G,vec3(.11,.070,.055),ed*.42*(1.-ss(.70,1.,l)));
  // shell gold, hatched on the lights
  float hg=ss(.60,.72,vn((p*rot(-.62))*vec2(1.15,.13)+seed))*ss(.74,.93,l)*ss(.02,.10,ed+.05);
  O=uvec4(pack4(vec4(pow(lap,vec3(1./2.2)),ed*.72*ss(.0,.3,hold+.4))),pack4(vec4(pow(G,vec3(1./2.2)),was)),pack4(vec4(gr,rub,fm,max(qa*gr*(1.-rub),hg*fm*.95))),pack4(vec4(l,n,(n*.9+n3*.5+(1.-g.y)*.35)/1.75,(n2*.35+n*.6+g.y*.25)/1.2)));
}
`;
/* and what is seen: the leaves as far as the dye has gone into them, the pictures as far as they have come, the border as far as it has
   grown, a leaf that is being turned. TALL: the leaves lie one over the other, and have no border; TURN: one of them goes over */
const OPEN = HEAD + PACK + LEAVES + `
uniform sampler2D uDa,uDb,uIvy;uniform highp usampler2D uPl0,uPl1;uniform vec4 uPo[2],uPk[2];   // the pictures: where each lies, in pixels; how much of it, its seed
uniform float uGrow,uTurn;
uniform vec4 uIv,uIl;   // the border on the right leaf: its scale, how far it is moved down, where the upright ends (0: there is none), how much of the branch shows; on the left leaf: where the sprig may begin, where the upright ends
layout(location=0) out vec4 oC;layout(location=1) out vec4 oM;
/* one picture, in the order of the work. C is what lies there, a its gold, h how far it stands up, F where the figure is; s: the leaf lies in a curve */
void paint(uvec4 w,vec4 o,float ny,float s,inout vec3 C,inout float a,inout float h,inout float F){
  vec4 x=open4(w.x),y=open4(w.y),z=open4(w.z),u=open4(w.w);float k=o.x,gr=z.x,rub=z.y;vec3 lap=pow(x.rgb,vec3(2.2)),G=pow(y.rgb,vec3(2.2)),g1=mod(floor(o.y*997.),4.)<2.5?vec3(.105,.215,.560):vec3(.105,.300,.235);
  float kd=ss(0.,.26,k-.10*u.y),kg=ss(-.04,.06,(k-.14)*3.1-u.z*1.75),kf=ss(-.05,.09,(k-.34)*2.5-u.w*1.2),ka=ss(.74,.98,k+u.y*.06);
  C=mix(C,mix(C*vec3(.42,.32,.24),mix(vec3(.20,.105,.045),vec3(.70,.74,.80),ny)*s,ny),x.a*kd);
  lap=mix(lap,lap*vec3(.92,.96,1.12)*1.1,ny);C*=mix(vec3(1.),mix(vec3(1.),pow(g1,vec3(.30)),.62),y.a*kg);C=mix(C,lap*s,gr*kg*(1.-rub*.78));h+=gr*kg*.020*(1.-rub);
  float fm=z.z*kf,go=z.w*ka;C=mix(C,G*s,fm*(1.-rub*.22));h+=fm*(.012+.022*u.x)+go*.030;a=max(a,go);F=max(F,fm);
}
/* the stem that ties the border together: it comes out of the φ and goes down the page. half blue, half gold, as they were made */
void stem(vec2 v,float ny,float s,float gw,inout vec3 C,inout float a,inout float h){
  if(v.x>156.||v.y>738.||v.y<74.)return;float t=ss(96.,190.,v.y),x=mix(47.,130.,t)+1.6*sin(v.y*.047)*t,sl=83.*6.*t*(1.-t)/94.;float d=abs(v.x-x)/sqrt(1.+min(sl*sl,1.4)),w=mix(1.2,2.5,ss(74.,130.,v.y));
  float in0=ss(w+.5,w-.5,d)*gw,ou=ss(w+1.5,w+.7,d)*gw,q=step(.5,fract(v.y/92.+.25)),hl=ss(.75,.25,abs(v.x-x+w*.32))*in0;
  C=mix(C,mix(vec3(.030,.018,.012),vec3(.10,.12,.16),ny)*s,ou*.86);C=mix(C,mix(vec3(.040,.105,.310),vec3(.06,.14,.34),ny)*s,in0*(1.-q));C=mix(C,vec3(.72,.70,.62)*s,hl*(1.-q)*.75);a=max(a*(1.-ou),in0*q);h+=in0*.03;
}
void main(){
  ivec2 at=ivec2(gl_FragCoord.xy);vec2 p=vec2(gl_FragCoord.x,uR.y-gl_FragCoord.y)*(uS.x/uR.x);vec4 A=texelFetch(uDa,at,0),B=texelFetch(uDb,at,0);
  float sx=p.x-uSplit,g=abs(sx)/uBs,h=B.r,ny=ss(-.05,.05,uN*1.55-A.a*1.45+.1),a=0.,F=0.;bool left=sx<0.;
#if TALL
  g=abs(p.y-uSplit)/uBs*1.6;
#endif
  vec2 v=vec2(left?p.x/uBs:1440.-(uS.x-p.x)/uBs,p.y/uBs),vi=v;float s=curve(g);vec3 D=(dyed(B.yz)+ruled(v,left)*.012)*s,C=mix(pow(A.rgb,vec3(2.2)),D,ny);
  ivec2 j=at-ivec2(uPo[0].xy);if(uPk[0].x>.001&&j.x>=0&&j.y>=0&&j.x<int(uPo[0].z)&&j.y<int(uPo[0].w))paint(texelFetch(uPl0,j,0),uPk[0],ny,s,C,a,h,F);
  j=at-ivec2(uPo[1].xy);if(uPk[1].x>.001&&j.x>=0&&j.y>=0&&j.x<int(uPo[1].z)&&j.y<int(uPo[1].w))paint(texelFetch(uPl1,j,0),uPk[1],ny,s,C,a,h,F);
#if !TALL
  // the border: it has grown out of the φ, and it keeps to the margins as they are
  float il=uBs,ig=1.,eg=(vn(p*.055)-.5)*28.;
  if(left){if(v.x>160.){vi.x=720.+sx/uBs;ig=step(380.,vi.x)*step(v.y,150.)*ss(uIl.x,uIl.x+18.,p.x);}else ig=ss(-13.,13.,uIl.y-p.y+eg);}
  else{il=uIv.x;vi=vec2(1440.-(uS.x-p.x)/il,(p.y-uIv.y)/il);
    if(uIv.z>0.)ig=ss(-13.,13.,uIv.z-p.y+eg)*mix(uIv.w,1.,max(ss(1270.,1300.,vi.x),step(150.,vi.y)));
    else{float li=vi.x<1349.2?152.:vi.x<1354.5?132.:vi.x<1371.?121.:136.;ig=ss(li+.8,li-.8,vi.y)*uIv.w;}
    ig*=step(860.,vi.x);}   // the twig is cut where it would turn down
  float w=length((p-vec2(46.,46.)*uBs)/uBs)+60.*(vn(p*.02)-.5),gw=ss(0.,60.,uGrow*max(1900.,length(uS)/uBs+80.)-w)*(1.-F);stem(v,ny,s,gw,C,a,h);gw*=ig;
  if(gw>0.&&vi.x>=0.&&vi.y>=0.&&vi.y<=900.){
    vec3 r=ivyAt(uIvy,vi,max(0.,log2(1.5*uS.x/uR.x/il)));float mn=min(r.r,min(r.g,r.b)),mx=max(r.r,max(r.g,r.b)),op=ss(.06,.34,1.-mn+max(mx-1.,0.)*1.4)*gw;vec3 pg=r*pow(vec3(.86,.78,.61),vec3(2.2));
    float gold=ss(.46,.34,r.b/max(r.r,.02))*ss(.52,.66,r.g/max(r.r,.02))*ss(.16,.30,r.r)*op;
    C=mix(C,mix(C*r,pg*s,ss(.25,.8,op)),op*(1.-ny));C=mix(C,mix(pg*vec3(.80,.92,1.10)*1.5+.010,vec3(.46,.52,.60)*lum(r)*.62,.50)*s,op*ny*.95);
    a=max(a*(1.-op),gold*ss(.3,.8,op));h+=op*.010+gold*.028;
  }
  // they are sewn in the middle
  float th=line(sx,.5)*step(.42,fract(p.y/uBs/58.+.18))*step(fract(p.y/uBs/58.+.18),.86);C=mix(C,pow(vec3(.62,.55,.42)*mix(1.,.6,ny),vec3(2.2)),th*.55);
#if TURN
  float an=uTurn*PI,ex=cos(an)*(uS.x-uSplit)*(1.+.10*sin(an)*sin(p.y/uS.y*2.+.4));float in0=ex>0.?step(0.,sx)*step(sx,ex):step(sx,0.)*step(ex,sx);
  float t=abs(sx)/max(abs(ex),1.),cu=.50+.50*abs(cos(an))-.34*pow(t,3.)*sin(an)+.10*sin(t*3.),out0=(sx-ex)*(ex>0.?1.:-1.);C*=1.-.42*exp(-max(out0,0.)/(26.+90.*sin(an)))*step(0.,out0)*sin(an);
  if(in0>.5){float hh;vec3 S=mix(pow(skin(p+vec2(311.,77.),hh),vec3(2.2)),D/max(s,.1),ny)*cu;C=S*(1.-.35*exp(-(1.-t)*abs(ex)/3.));a=0.;h=hh;}
#endif
#endif
  oC=vec4(pow(clamp(C,0.,1.),vec3(1./2.2)),a);if(a>.003){vec3 au=mix(vec3(.96,.74,.31),vec3(.80,.85,.92),ny);oC.rgb=mix(oC.rgb,au,a);}
  // by day some light goes with whatever is written near the edges of the page and near the fold
  vec2 co=(p/uS-.5)*vec2(1.,1.06);float wl=textureLod(uWd,p/uS,0.).r*max(ss(.14,.70,dot(co,co)*2.),min(1.,1.9*exp(-g/70.)))*(1.-ny);
  oM=vec4(h,.30*(1.-a*.6),.5+.052*wl,ss(.0,.05,a)*.33);
}
`;
/* the border lies in the margins as they are. On the right leaf it is as wide as what is free beside the words, and where that is too
   little only the branch along the top is painted, clear of the first line; it gives way when words are moved up under it. The
   uprights end above what is written at the foot */
const BORDER = (S) => {
  const bs = S.h / 900, W = V.words(), of = (k) => W.find((r) => r.k === k), t = of('text'), n = of('note'), h = of('title'), b = t && t.el.getBoundingClientRect(), free = b ? S.w - b.right : 176 * bs, up = free >= 90, top = b ? b.top + S.oy + S.scroll + 10 : 1e4;
  let s = Math.min(bs, (S.w / 2 - 12) / 562, up ? (free - 4) / 142 : 9), y = 0; if (145 * s > top) { s = Math.min(s, (top - 6) / 117); y = 6 - 28 * s; }
  return [s, y, up ? S.h + S.oy - 74 : 0, b ? U.smooth(-30, 0, b.top + S.oy + 12 - y - 145 * s) : 1, h ? h.left + h.width + 6 : 0, n && n.left < 130 * bs + 12 ? n.top - 10 : S.h * 2, 0, 0].map((v) => Math.round(v * 500) / 500);
};
ROOMS.book = {
  frag: SCENE + VELLUM,
  assets: { uIvy: [asset('ivy.webp'), { empty: [219, 219, 219, 255], mip: true }], uDia: [asset('diaper.webp'), { empty: [90, 90, 90, 255], mip: true, repeat: true }] },
  layers: Book, soft: () => 84, fps: 6,
  phi: { ink: 1 },
  light: { ab: [0.30, 0.50, 0.95], abN: [0.10, 0.12, 0.14], hz: [0.002, 0.0016, 0.0006], am: [0.86, 0.80, 0.68], amN: [0.62, 0.72, 0.92], lamp: [1.0, 0.80, 0.52], lampN: [1.0, 0.66, 0.34], li: 0.62, liN: 1.05, lr: 330, lrN: 230, vg: 0.34, vgN: 0.55, rl: 0.9, ck: 1, cs: 0.30, gn: 1, gnN: 1.1 },
};
/* The book is put together on every frame while something of it moves, and rests when nothing does */
function Book(R, st, r) {
  const S = V.S, leaves = Plates(R, 'leaf', LEAF, 0.16, true, (g, u) => { R.bind(g, 'uDia', u, r.tex.uDia.tex); R.set(g, page); }), page = {}; let base = null, leafOf = '', leafAt = -9, askedAt = -1e9, scroll = -1, border = null, tall = false, grow = 1, turn = 1; const was = { n: -1, border: null, grow: -1, turn: 1 };
  const prog = (over) => R.prog('book ' + (tall ? 'tall' : over ? 'turn' : 'open'), OPEN.replace('#define ss', '#define TALL ' + (tall ? 1 : 0) + '\n#define TURN ' + (over ? 1 : 0) + '\n#define ss')), on = () => V.pictures.filter((q) => q.kind === 'leaf').slice(-2);
  const size = () => { tall = S.phone || S.h > S.w * 1.15; page.uBs = S.h / (tall ? 1000 : 900); page.uTall = tall ? 1 : 0; page.uSplit = tall ? S.h * 0.40 : S.w / 2; }, none = [1, 0, 0, 1, 0, 0, 0, 0], edge = () => (tall ? none : BORDER(S));
  /* on a tall screen the picture ends above what is written under it */
  const lie = (b) => { if (!tall) return b; const n = V.words().find((r) => r.k === 'note'), top = b.y - 6, end = n ? n.top - 10 : b.y + b.h * 0.9, k = Math.min(1, (end - top) / b.h); return { x: b.x + b.w * (1 - k) / 2, y: top, w: b.w * k, h: b.h * k }; };
  size(); prog(false);
  return {
    ready: () => prog(false).there && leaves.ready(), warm: () => [prog(true)],
    leave(all) { base = all ? null : R.give(base); leaves.leave(); leafOf = ''; leafAt = -9; was.n = -1; was.border = null; },
    strips() {},
    read(now) { if (!tall && (S.scroll !== scroll || now - askedAt > 160)) { scroll = S.scroll; askedAt = now; border = edge(); } },
    moved(add, px) {
      const n = S.night, l = on(), top = l[l.length - 1], mark = (q) => px([Math.max(0, q.x), Math.max(0, q.y), Math.min(R.w, q.x + q.w) - Math.max(0, q.x), Math.min(R.h, q.y + q.h) - Math.max(0, q.y)]); size(); if (!border) border = edge();
      /* a leaf is turned when the picture on it changes */
      if (top && top.id + ':' + top.key !== leafOf) { if (leafOf && st.k >= 1) leafAt = S.t; leafOf = top.id + ':' + top.key; }
      const tn = STILL || V.hold ? 1 : Math.min(1, (S.t - leafAt) / 1.1); turn = tn >= 1 || tall ? 1 : A.MJ(tn); grow = STILL ? 1 : Math.min(1, st.since / 2.6);
      const all = n !== was.n || grow !== was.grow || turn !== was.turn || !was.border || border.some((v, i) => v !== was.border[i]); was.n = n; was.grow = grow; was.turn = turn; was.border = border;
      leaves.keep(l, mark); for (const p of l) { const q = leaves.of(p, lie(p.box), r.d.light.cs); if (q.k !== p.k) { q.k = p.k; mark(q); } } return all;
    },
    lay(t, l, T, anew, n, as) {
      size(); if (!base) { base = R.take('pair'); anew = 3; } if (anew > 2) { const p = R.on(r.p, base.f, T, n); R.set(p, page); R.pics(p, r.tex); R.patches(p, l); } if (!border) border = edge(); if (as) leaves.meet();
      const p = R.on(as || prog(turn < 1), t.f, T, n); R.bind(p, 'uDa', 0, base.a); R.bind(p, 'uDb', 1, base.b); R.bind(p, 'uIvy', 2, r.tex.uIvy.tex); leaves.bind(p, on(), 3); R.set(p, page); R.set(p, { uGrow: grow, uTurn: turn, uIv: border.slice(0, 4), uIl: border.slice(4) }); R.patches(p, l);
    },
  };
}
