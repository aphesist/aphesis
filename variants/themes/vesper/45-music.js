/* ---------- music: the last of the sun, seen through the strings of a harp ---------- */
/* Somebody has stood a harp before an open sea, so near that only its gilded pillar and its strings are in the picture. The sun
   goes down behind them. It is laid in leaf, as the painters of altars laid it, and the record is tooled into it with punches:
   the disc is the cover. Round it stand a hundred and thirty-two rays, scratched into the sky; as a track goes on they are
   gilded one after the other. Strings swing when they sound, and when a hand goes across them. By night it is the moon, in
   silver. The first sky is Kensett's, the pillar is one that Erard made. */
/* what is behind the strings: the sky with the sun in it, the sea, the pillar */
const SHORELINE = PICS + STRO + `
uniform sampler2D uSe,uCp;
uniform vec4 uSun,uMu,uHp;   // the disc: middle, radius, how loud it is; how far the track is, how far the evening is, how gilded the rays are, the horizon; the strings: the first, their distance, the pillar's axis, its scale
uniform vec4 uSc;            // the picture's scale: across, up into the sky, down over the sea; how wide the last string stands
uniform vec4 uCa;            // the line under the cover
uniform vec4 uRw[2];         // the row that sounds and the row reached for: left, right, their line, how much
const vec3 LO=vec3(1.,.56,.17);
vec3 lin(vec3 c){return pow(c,vec3(2.2));}
vec3 gilt(float x){return mix(vec3(.050,.019,.004),mix(vec3(.66,.330,.045),vec3(1.14,.80,.29),ss(.55,1.10,x)),ss(0.,.60,x));}
vec3 silv(float x){return mix(vec3(.012,.016,.024),mix(vec3(.27,.32,.39),vec3(.86,.93,1.),ss(.55,1.15,x)),ss(0.,.62,x));}
void room(vec2 p,out vec4 c,out vec4 m){
  float hz=uMu.w,px=uS.x/uR.x,wd=textureLod(uWd,p/uS,0.).r,h=.5,va=.40,em=0.,ck=.40,ga=0.,Rs=uSun.z;vec2 q=p-uSun.xy;float r=length(q),cx=uSc.x,nar=step(uHp.w,.7),gx=mix(cx,min(cx,1.),nar),fa=mix(440.,150.,nar);   // on a narrow page words stand beside the sun: there its glow (gx, fa) keeps nearer to it
  vec2 g=vec2(1120.+q.x/cx,0.);vec3 C;
  if(p.y<hz){
    // the sky: by day a furnace, that has gone out already where one stands; by night what is left of it
    g.y=440.-(hz-p.y)/uSc.y;vec3 s=lin(textureLod(uSe,clamp(g/vec2(1440.,904.),vec2(.012,.004),vec2(.996,.996)),0.).rgb);float L=lum(s),k=r/gx,go=uMu.y;
    vec3 D=s*mix(vec3(1.06,1.,.92),vec3(1.05,.80,.66),go)*(.085+.15*nar*ss(190.,540.,k)+(1.16-.34*go)*exp(-pow(k/fa,1.25)));D+=LO*vec3(1.,.95,.7)*exp(-max(k-Rs/gx,0.)/mix(62.,42.,nar))*.30;
    vec3 N=(L*vec3(.30,.40,.62)*.50+vec3(.0022,.0036,.0075))*(.42+1.5*exp(-k/260.));N+=vec3(.42,.50,.62)*exp(-max(k-Rs/gx,0.)/54.)*.10;
    C=mix(D,N,uN);C*=1.-(.40+.04*nar)*wd;h+=(L-.2)*.05;
  }else{
    // the sea: the painter's own waves, shifted a little, by cuts
    float d=(p.y-hz)/uSc.z,a=stro(vec2(g.x,d),d,2.4,52.,1.,.6),b=stro(vec2(g.x,d),d,4.2,26.,31.,.9),e=stro(vec2(g.x,d),d,1.4,104.,63.,.35),n=(a*.6+b*.4)*(1.-.5*wd);
    float yy=d<300.?d:460.-abs(mod(d-300.,320.)-160.);
    vec3 s=lin(textureLod(uSe,clamp(vec2(g.x+(b*4.+a*3.)*(.2+d*.010),440.8+yy+n*(1.+d*.014))/vec2(1440.,904.),vec2(.012,.004),vec2(.996,.996)),0.).rgb);float L=lum(s),k=length(vec2(q.x,(p.y-hz)*.62))/gx,go=uMu.y;
    vec3 D=s*mix(vec3(1.05,1.,.95),vec3(.98,.82,.74),go)*(.17+(.98-.26*go)*exp(-pow(k/mix(420.,235.,nar),1.2)))*(1.+n*.5),N=(L*vec3(.26,.37,.55)*.62+vec3(.0016,.0030,.0062))*(.40+1.1*exp(-k/330.))*(1.+n*.6);
    C=mix(D,N,uN);C*=1.-(.52+.06*nar)*wd;h+=n*.05+(L-.1)*.10;va=.30;ck=.24;
    // the road that leads to the sun is laid in dabs of shell gold
    float rw=Rs/cx*.16+d*.23,ro=ss(.12,.30,b*.8+e*.55)*exp(-pow((g.x-1120.+e*22.)/rw,2.))*ss(0.,5.,d)*(1.-.80*wd)*(1.-.55*ss(120.,420.,d));
    // and a light runs along the row that sounds
    for(int i=0;i<2;i++){vec4 w=uRw[i];if(w.w<.01)continue;float y=p.y-w.z,li=ss(-.10,.14,b+a*.6)*exp(-y*y/9.)*ss(w.x-10.,w.x+70.,p.x)*ss(w.y+10.,w.y-160.,p.x)*w.w;ro=max(ro,li*.75);}
    vec3 au=mix(gilt(.52+n*.7),silv(.52+n*.7),uN);C=mix(C,au,ro*.90);ga=ro*.8;h+=ro*.03;em=ro*.05;ck*=1.-ro;
  }
  // ---- the sun
  float sh=0.;if(uCa.z>0.){vec2 o=max(max(uCa.xy-p,p-uCa.xy-uCa.zw),0.);o*=vec2(.34,1.);sh=exp(-dot(o,o)/620.);C*=1.-.46*sh;ga*=1.-sh;}
  float an=fract(atan(q.x,-q.y)/6.2831853+1.),ro0=Rs*1.052;
  if(r<Rs*2.3){
    float N=132.,sc=max(Rs/128.,.55);
    // rays: scratched all round, gilded as far as the track has come; louder is longer
    float t=an*N,k=floor(t),x=(t-k-.5)/N*6.2831853*r,hs=h11(k*3.7),big=step(.5,1.-min(mod(k,11.),1.)),ln=Rs*(.19+.12*hs+.30*big)+Rs*uSun.w*(.16+.42*h11(k*1.9+floor(uT*6.)*7.)),e=(r-ro0-4.*sc)/max(ln,1.),on=ss(0.,.012,uMu.x-an)*uMu.z;
    float ray=step(0.,e)*ss(1.,.88,e)*ss((1.75-1.35*e)*sc*(1.+.45*big)+px*.5,max((1.75-1.35*e)*sc*(1.+.45*big)-px*.5,0.),abs(x));
    ray*=1.-.92*sh;vec3 au=mix(gilt(.80+.2*hs),silv(.80+.2*hs),uN);C=mix(C,mix(C*.66,au,.44+.56*on),ray*(1.-.8*wd));ga=max(ga,ray*(.25+.7*on));h-=ray*.018*(1.-on);em=max(em,ray*on*.20*(1.-.5*uN));
    if(r<ro0+3.*sc){
      float A=ss(ro0+.6*px,ro0-.6*px,r),nn=fb(q*.028/sc+3.),sq=0.;
      // leaf in its squares, worn to the red ground here and there
      vec2 lf=rot(.21)*q/(46.*sc),fr=abs(fract(lf+(nz(q*.02).rg-.5)*.12)-.5);sq=ss(.482,.497,max(fr.x,fr.y));float tone=.66+.16*(nn-.5)+.07*(h21(floor(lf))-.5)+.10*sq;
      // the record, tooled into it: burnished where the figure is, punched with rings where it is not
      float D=0.,Dx=0.,Dy=0.;for(int i=0;i<2;i++){vec4 b=uPa[i];float kk=uPb[i].x;if(b.z<2.||kk<.002)continue;vec2 u=(p-b.xy)/b.zw;float l=picl(i,p)+.4;vec2 o=vec2(1.6*sc)/b.zw;float d=pic(i,u,l)*uPc[i].x,di=ss(vn(q*.11/sc+uPb[i].z*40.)*.7,vn(q*.11/sc+uPb[i].z*40.)*.7+.3,kk*1.02);D+=d*di;Dx+=(pic(i,u+vec2(o.x,0.),l)-pic(i,u-vec2(o.x,0.),l))*di;Dy+=(pic(i,u+vec2(0.,o.y),l)-pic(i,u-vec2(0.,o.y),l))*di;}
      D=clamp(D,0.,1.);float in1=ss(Rs*.955,Rs*.925,r);D*=in1;Dx*=in1;Dy*=in1;
      float pg=5.4*sc;vec2 hx=vec2(q.x/pg,q.y/(pg*.866));float od=mod(floor(hx.y),2.)*.5;vec2 hc=vec2(fract(hx.x+od)-.5,fract(hx.y)-.5)*vec2(pg,pg*.866);float pr=length(hc),pun=ss(.9*sc,.25*sc,abs(pr-1.45*sc))*(1.-ss(.10,.55,D))*in1;
      float rim=ss(1.6*sc,.5*sc,abs(r-Rs*.945))+ss(1.6*sc,.5*sc,abs(r-Rs*1.035)),bt=(an*110.-floor(an*110.)-.5)/110.*6.2831853*r,bd=length(vec2(bt,r-Rs*.99)),bead=ss(3.3*sc,2.3*sc,bd);
      float x1=tone-.30*pun-.22*(1.-ss(.05,.60,D))*in1+pow(D,.8)*(.17-.17*dot(q,vec2(.45,.9))/Rs+.10*sin(length(q-vec2(-.5,-.9)*Rs)/Rs*9.))+(-Dx*.42-Dy*.55)*1.15-.34*rim+bead*(.20)-.18*ss(4.4*sc,3.2*sc,bd)*(1.-bead);
      float wear=ss(.655,.74,fb(q*.060/sc+11.)+.10*sq-.20*D),lg=mix(1.06-.26*r/Rs,.92-.10*r/Rs,uN);
      vec3 S=mix(gilt(x1*1.12*lg),silv(x1*1.06*lg),uN);S=mix(S,mix(vec3(.115,.046,.015),vec3(.030,.034,.044),uN),wear*.62);
      C=mix(C,S,A);ga=mix(ga,.34*(1.-wear*.8),A);h=mix(h,.53+D*.030-pun*.020+bead*.045-rim*.03,A);em=mix(em,mix(.10,.075,uN)*(1.-wear)*clamp(x1,0.,1.),A);ck=mix(ck,.55,A);va=mix(va,.12,A);}
  }
  // ---- the pillar
  if(uHp.w>0.){
    float s=uHp.w,u=(p.x-uHp.z)/s,v=p.y/s+16.,A=0.;vec3 T=vec3(0);float ridge=0.,nx=0.,tu=0.;
    if(abs(u)<124.&&v<488.){vec4 t=textureLod(uCp,vec2((u+125.)/250.,v/500.),max(0.,log2(1.25/s*px)));T=lin(t.rgb);A=t.a;tu=1.-ss(.30,1.,textureLod(uCp,vec2((u+121.5)/250.,v/500.),2.8).a);tu*=tu;{float hx=max(T.r,max(T.g,T.b));float l=lum(T);T=mix(T,vec3(1.,mix(.54,.80,ss(.08,.42,l)),mix(.07,.26,ss(.10,.60,l)))*l*1.16,mix(.85,.25,ss(.40,.85,1.-min(T.r,min(T.g,T.b))/max(hx,.004))));}   // where the photograph reflects a grey room, gold
      nx=clamp(u/mix(92.,54.,ss(0.,440.,v)),-1.,1.);ridge=lum(T)*.25;}
    float sh=ss(484.,487.,v);if(sh>0.){float hw=47.5,x=u/hw,a1=asin(clamp(x,-.999,.999)),ft=a1*9.,fl=cos(ft*2.),rg=ss(505.,503.,v)+ss(1.6,.6,abs(v-512.));   // the shaft: flutes with a flat edge between them
      float cc=ss(-.25,.55,fl),slope=-sin(ft*2.)*step(-.25,fl);nx=x;float lit=clamp(.40-.62*x+.46*slope*cc,0.,1.);vec3 G=mix(vec3(.040,.017,.004),vec3(.60,.35,.075),lit);G+=vec3(1.,.80,.42)*pow(clamp(.5-.55*x+.5*slope,0.,1.),7.)*.8;
      G*=.82+.36*fb(vec2(u*.10,v*.012)+5.);G=mix(G,vec3(.13,.050,.018)*(.3+lit),ss(.62,.72,fb(vec2(u*.16,v*.0065)+15.)+.13*(1.-cc))*.7);
      if(rg>0.){float rl=clamp(.55-.6*x,0.,1.);G=mix(G,mix(vec3(.05,.02,.005),vec3(.72,.44,.11),rl)+vec3(1.,.8,.4)*pow(rl,6.)*.5,min(rg,1.));}
      float As=ss(hw+px/s,hw-px/s,abs(u));T=mix(T,G,sh);A=mix(A,As,sh);tu*=1.-sh;ridge=mix(ridge,cc*-.05+rg*.05,sh);}
    if(A>.003){
      // the sun stands at its left, low; the farther down, the less of it comes; by night the moon does
      float f=exp(-length(q)/(560.*cx)),dn=1.-.72*ss(uSun.y+Rs*1.6,uS.y*.94,p.y),sd=clamp(.62-.62*nx,.04,1.2);
      vec3 K=T*(vec3(.060,.050,.045)+LO*vec3(1.35,1.45,1.6)*sd*f*1.75)*dn;K+=LO*pow(clamp(-nx,0.,1.),9.)*f*.50*dn;
      vec3 N=vec3(lum(T))*vec3(.60,.72,.92)*(vec3(.10)+vec3(.95)*sd*f)*dn;N+=vec3(.6,.74,.95)*pow(clamp(-nx,0.,1.),9.)*f*.20*dn;
      vec3 S=mix(K,N,uN)*(1.-.62*wd)*(1.-.80*tu);C=mix(C,S,A);ga=mix(ga,.60*(1.-.7*wd)*(1.-.6*tu),A);h=mix(h,.60+ridge*.5+.05*sqrt(max(1.-nx*nx,0.)),A);em=mix(em,.10*f*sd,A);ck=mix(ck,.35,A);va=mix(va,.16,A);}
  }
  c=vec4(pow(clamp(C,0.,1.),vec3(1./2.2)),ga);m=vec4(h,va,.5+.5*clamp(em,0.,.7),ck);
}`;
/* and the strings: thin ones far off, wound ones by the pillar; every seventh is blue, every seventh copper */
const HARP = HEAD + BOTH + `
uniform sampler2D uSw,uCp;uniform float uPh;   // how far each of 48 strings swings, and when
uniform vec4 uSun,uHp,uSc,uDk;                 // as above; where the player's words begin and end
layout(location=0) out vec4 oC;layout(location=1) out vec4 oM;
const vec3 LO=vec3(1.,.56,.17);
/* how much of the pillar is here: they go behind it */
float pillar(vec2 p,float px){
  if(uHp.w<=0.)return 0.;float s=uHp.w,u=(p.x-uHp.z)/s,v=p.y/s+16.,A=0.;if(abs(u)<124.&&v<488.)A=textureLod(uCp,vec2((u+125.)/250.,v/500.),max(0.,log2(1.25/s*px))).a;
  return mix(A,ss(47.5+px/s,47.5-px/s,abs(u)),ss(484.,487.,v));
}
void main(){
  vec2 p=vec2(gl_FragCoord.x,uR.y-gl_FragCoord.y)*(uS.x/uR.x);float px=uS.x/uR.x,cx=uSc.x;vec4 c,m;both(ivec2(gl_FragCoord.xy),c,m);
  float le=p.y/uS.y-.5,sp=uHp.y*(1.+.075*le),i=floor((p.x-uHp.x+38.*uHp.y*.075*le)/sp+.5);
  if(i>=0.&&i<48.&&p.x<(uHp.w>0.?uHp.z:1e4)){int ii=int(i);float xi=uHp.x-38.*uHp.y*.075*le+i*sp,f=i/uSc.w,Am=texelFetch(uSw,ivec2(ii,0),0).r,w=mix(.85,2.9,pow(clamp(f,0.,1.),1.5))*max(uHp.y/29.,.72),env=Am*.40*uHp.y*sin(PI*clamp((p.y+.10*uS.y)/(uS.y*1.2),0.,1.)),pos=env*sin(uPh*(31.+i*3.3)+i*2.1),d=p.x-xi,aa=.6*px;
    float cv=ss(w*.5+aa,max(w*.5-aa,0.),abs(d-pos)),bl=env>.35?ss(env+.8*px,max(env-.8*px,0.),abs(d))*clamp(w*.36/(env*sqrt(max(1.-d*d/(env*env),.05))),0.,.75):0.;float dk=ss(uDk.y-26.,uDk.y+10.,p.y)*ss(uDk.x-14.,uDk.x,p.x)*ss(uDk.w+34.,uDk.w,p.y),A=max(cv*(env>.35?.80:1.),bl)*(1.-dk);
    if(A>.003){
      A*=(1.-.84*textureLod(uWd,p/uS,0.).r)*(1.-pillar(p,px));
      float kd=mod(i,7.);vec3 b=kd==3.?vec3(.055,.15,.80):kd==0.?vec3(.62,.25,.085):f>.80?vec3(.42,.39,.35):vec3(.55,.43,.27);if(uN>0.)b=mix(b,mix(vec3(lum(b)),b,kd==3.?.8:.35)*vec3(.8,.92,1.12),uN);
      if(f>.80)b*=.84+.22*step(.5,fract(p.y/3.2))*ss(1.2,.6,px);   // the wire they are wound with
      float sx=exp(-abs(xi-uSun.x)/(560.*cx)),sy=.10+.90*exp(-pow((p.y-uSun.y)/(150.*cx),2.)),sd=ss(-w*.6,w*.6,(d-pos)*sign(uSun.x-xi+.1));
      vec3 K=b*(.16+.30*sx)+mix(LO*vec3(1.1,1.35,1.9),vec3(.72,.84,1.),uN)*sx*sy*(.35+.65*sd)*mix(1.05,.62,uN)*(1.+1.4*Am);
      // the lamp finds each of them at its own height
      vec2 z=vec2(xi-uL.x,p.y-uL.y);K+=vec3(1.,.78,.46)*exp(-z.x*z.x/52000.)*exp(-z.y*z.y/2600.)*.75;K+=LO*vec3(1.,1.2,1.5)*Am*.30;
      c=vec4(clamp(mix(c.rgb,K,A),0.,1.),c.a*(1.-A));m=vec4(mix(m.r,.60,A),m.g,.5+.5*clamp(mix(m.b*2.-1.,.10*Am+.05*sx*sy,A),0.,.7),m.a*(1.-A));}
  }
  oC=vec4(pow(c.rgb,vec3(1./2.2)),c.a);oM=m;
}
`;
ROOMS.music = {
  frag: SCENE + SHORELINE,
  assets: { uSe: [asset('sea.webp'), { empty: [120, 70, 20, 255] }], uCp: [asset('capital.webp'), { empty: [0, 0, 0, 0], mip: true }] },
  pictures: ['cover'],
  layers: Harp, soft: (S) => (S.phone ? 42 : 60), fps: 7,
  phi: { ink: 0.5 },
  light: { ab: [0.18, 0.30, 0.55], abN: [0.16, 0.15, 0.12], hz: [0.0030, 0.0018, 0.0008], hzN: [0.0008, 0.0012, 0.0020], am: [1, 0.97, 0.92], amN: [0.94, 1.0, 1.08], lamp: [1, 0.80, 0.52], lampN: [1, 0.66, 0.34], li: 0.46, liN: 0.58, lr: 200, lrN: 165, vg: 0.30, vgN: 0.40, rl: 2.0, ck: 0.8, cs: 0.8, gn: 1.0 },
};
/* Behind the strings little moves: the sea, some rows on every frame; the rays, as long as it is loud. They themselves are drawn over it
   when they sound, where the lamp finds them and where a hand goes across */
function Harp(R, st, r) {
  const S = V.S, gl = R.gl, harp = R.prog('harp', HARP), swing = new Float32Array(48), rows = new Float32Array(8), bank = Both(R, st, shade), was = {};
  let page = {}, askedAt = -1e9, scroll = 0, tex = null, disc = null, vals = null, phase = 0, tickAt = -1e9, tickT = 0, gild = 0.55, loud = 0, beat = 0, far = 1, again = false, moist = true;
  /* what is asked of the page: the cover, the player, the line under the cover, the row that sounds and the one reached for */
  const rect = (sel) => { const e = V.find(sel)[0], b = e && e.getBoundingClientRect(); return b && b.width > 4 ? b : null; };
  function read(now) {
    if (now - askedAt < 110 && S.scroll === scroll) return; askedAt = now; scroll = S.scroll; const ph = S.phone || S.w < 900, dk = ph ? null : V.find('.m-deck')[0], ce = V.find('.m-caption')[0]; let c = null; if (ce && ce.textContent.trim() && ce.getClientRects().length) { const g = document.createRange(); g.selectNodeContents(ce); c = g.getBoundingClientRect(); }
    page = { cover: rect('.m-cover'), deck: dk && dk.getBoundingClientRect(), queue: ph ? null : rect('.m-queue'), line: c && c.width > 4 ? c : null }; rows.fill(0);
    [['.m-list .row.on', 1], ['.m-list .row:hover', 0.55]].forEach(([sel, g], i) => { const e = V.find(sel)[0]; if (!e) return; const b = e.getBoundingClientRect(), pane = e.closest('.m-pane'), q = pane && pane.getBoundingClientRect(); if (q && (b.bottom < q.top + 6 || b.bottom > q.bottom + 8)) return; rows.set([b.left - 6, b.right, b.bottom - 3 + S.oy, g], i * 4); });
  }
  /* where everything stands: to the nearest pixel, for on a phone the cover takes all of it up and down with the words */
  function plan() {
    const ph = S.phone || S.w < 900, cv = Math.max(S.h / 900, 0.8), c = page.cover, d = page.deck, q = page.queue, l = page.line, px = S.h / R.h; if (c && c.width > 20) disc = [c.left + c.width / 2, c.top + c.height / 2 + S.oy, Math.min(c.width, c.height) * 0.405];
    /* (until the cover and the player are on the page they stand where it will have them: in the column beside the list, and on a narrow page over it. This picture is on its way before they are there) */
    const mid = Math.min(S.w / 2 + 425, S.w - 217), wide = U.clamp(S.vh - 580, 200, 330), D = disc ? disc.slice() : ph ? [76, 336.5 + S.oy, 112 * 0.405] : [mid, 96 + wide / 2 + S.oy, wide * 0.405]; if (ph && scroll) D[1] = was.y0 + Math.round((D[1] - was.y0) / px) * px; else was.y0 = D[1];
    /* the strings: the first, how far apart, how many there is room for. The pillar stands beyond the end of the player, and off the page if it must */
    const sc = ph ? 0.62 : cv, ax = ph ? S.w + 22 : Math.max(S.w - 56 * cv, (d && d.width > 20 ? d.right : mid + 165) + 12 + 47.5 * cv), gap = ph ? Math.max(14.5, (S.w - 20) / 47) : 29 * cv, n = Math.min(47, Math.floor((ax - 60 * sc) / gap)), x0 = ax - 62 * sc - n * gap;
    const cb = c && c.width > 20 ? c.bottom + 8 + S.oy : 0, cx = ph ? (S.w - D[0]) / 318 : Math.max(D[0] / 1112, S.w / 1440, Math.min((S.w - D[0]) / 318, 1.35)), hz = D[1] + D[2] + 47 * cx;
    return vals = { uSun: [D[0], D[1], D[2], loud], uMu: [far, far < 1 ? far : was.cur ? 1 : 0.3, gild, hz], uHp: [x0, gap, ax, sc], uDk: d && cb ? [d.left, cb, d.right, Math.max(cb, Math.min(q ? q.bottom + S.oy : d.bottom + S.oy, S.h - 60))] : [0, 1e5, 0, -1e5], uCa: l ? [l.left, l.top + S.oy, l.width, l.height] : [0, 0, 0, 0], uSc: [cx, (hz - D[1]) / 175, Math.max((S.h + S.oy - hz) / 461, ph ? 0.9 : 0.5), n] };
  }
  /* how it sounds: asked as often as the strings are drawn. Gives whether any of them is to be seen moving */
  function tick(now) {
    if (now - tickAt < 1000 / r.fps - 4) return false; const dt = Math.min(0.25, Math.max(0, S.t - tickT)), k = Math.min(1, dt * 3), still = V.hold || STILL, moves = swing.some((v) => v > 0.02); tickAt = now; tickT = S.t; phase = st.T;
    const pl = window.AphesisMusic && AphesisMusic.player, cur = pl && pl.current, on = !!(pl && pl.playing), T = cur ? pl.time : 0, du = cur ? pl.duration : 0, to = cur ? 1 : 0.55, lv = on ? 0.32 + 0.68 * Math.min(1, A.Sound.level().rms * 5) : 0; gild = still || Math.abs(gild - to) < 0.004 ? to : gild + (to - gild) * k; loud = on ? (still ? lv : loud + (lv - loud) * k) : 0; was.cur = !!du;
    far = du ? Math.round(T / du * 240) / 240 : 1; for (let i = 0; i < 48; i++) swing[i] = still ? (on && U.hash(i, 5) > 0.8 ? 0.7 : 0) : swing[i] * Math.exp(-dt * (1.9 - i * 0.022));
    if (on && !still) { const id = cur.i || 0, tempo = 1.25 + 0.5 * U.hash(id, 3), s = Math.floor(T * tempo * 2), n = vals ? vals.uSc[3] : 47; if (s !== beat) { beat = s; const arp = [0, 2, 4, 7, 9, 7, 4, 2], b = 0.5 + 0.34 * Math.sin(s * 0.093 + id), i = Math.round(b * n + arp[s % 8] - 4); if (U.hash(s, id) > 0.22 && swing[i] !== undefined) swing[i] = Math.max(swing[i], 0.45 + 0.5 * U.hash(s, id + 7)); if (s % 8 === 0) swing[Math.min(47, Math.max(0, Math.round(n - 2 - 5 * U.hash(s, id + 2))))] = 0.95; } }
    moist = true; return on || moves;
  }
  /* a hand that goes across them: which of them, from where to where */
  function hand() {
    const p = S.ptr, x1 = was.x === undefined ? p.x : was.x, [x0, gap] = vals.uHp, n = vals.uSc[3], lo = Math.min(p.x, x1), hi = Math.max(p.x, x1), v = (hi - lo) / Math.max(st.dt, 0.008); if (!p.seen || STILL || V.hold) return null; was.x = p.x; let a = 1e9, b = -1e9;
    if (hi - lo > 0.2) for (let i = Math.max(0, Math.floor((lo - x0) / gap)); i <= n && x0 + i * gap <= hi; i++) { const x = x0 + i * gap; if (x > lo) { swing[i] = Math.max(swing[i], Math.min(0.95, 0.22 + v / 2200)); a = Math.min(a, x); b = Math.max(b, x); moist = true; } } return b < a ? null : [a - gap, b + gap];
  }
  function shade(t, l, T, n) { const p = R.on(r.p, t.f, T, n), u = R.pics(p, r.tex); R.plates(p, r.d, u); R.set(p, vals); R.set(p, { 'uRw[0]': rows }); R.patches(p, l); }
  /* where what is behind them stands, and how far the track has gone, in words that can be compared with those it was painted by */
  const stands = () => { const v = vals; return [v.uSun[0], v.uSun[2], ...v.uHp, v.uSc[0], v.uSc[3], v.uCa[0], v.uCa[2], v.uMu[0], v.uMu[1], Math.round(gild * 90)].join(); };
  const sun = (add, k) => { const D = vals.uSun; add(D[0] - D[2] * k, D[1] - D[2] * k, D[0] + D[2] * k, D[1] + D[2] * k); }, line = (add, w) => { for (const i of [0, 4]) if (w[i + 3] > 0) add(w[i] - 12, w[i + 2] - 12, w[i + 1] + 12, w[i + 2] + 12); };
  return {
    read, ready: () => harp.there,
    leave(all) { bank.leave(all); if (all) tex = null; vals = disc = null; page = {}; askedAt = tickAt = -1e9; tickT = S.t; swing.fill(0); again = false; for (const k in was) delete was[k]; },
    strips(add) { if (again) { again = false; add(0, 0, S.w, S.h); return; } add(0, vals.uMu[3] - 1, S.w, S.h); if (loud > 0.01) sun(add, 2.3); },
    moved(add) {
      const sounds = tick(st.now), o = vals, v = plan(), L = st.lamp, n = bank.turn(S.night), at = stands(), l = [], put = (...q) => { R.rect(l, ...q); add(...q); }; let all = n !== was.n; was.n = n;
      /* what is behind them is painted anew by and by when something of it stands elsewhere, or the track has gone on; on a phone it goes up and down with the words */
      if (at !== was.at) { again = true; was.at = at; }
      else if (o.uSun[1] !== v.uSun[1]) { const up = Math.round((o.uSun[1] - v.uSun[1]) * R.h / S.h), a = up * S.h / R.h; bank.slide(up, st.T); put(0, Math.min(v.uMu[3], o.uMu[3] - a) - 2, S.w, S.h); all = true; }
      if (was.rows && rows.some((x, i) => x !== was.rows[i])) { line(put, was.rows); line(put, rows); } was.rows = rows.slice();
      const k = V.pictures.reduce((a, q) => a + (q.kind === 'cover' ? q.id * 7 + q.k + q.version : 0), 0); if (k !== was.k) { was.k = k; sun(put, 1.06); } if (l.length && bank.there()) bank.lay(l, st.T, S.night);
      /* the strings: all of them when they sound, those a hand has touched at once, and wherever the lamp finds them */
      const [x0, gap] = v.uHp, x1 = x0 + v.uSc[3] * gap, h = hand(); if (sounds) add(x0 - gap * 2, 0, x1 + gap * 2, S.h); else if (h) add(h[0], 0, h[1], S.h);
      if (!was.lamp || Math.abs(L.x - was.lamp[0]) + Math.abs(L.y - was.lamp[1]) > (L.v > 30 ? 0.3 : 3)) { for (const q of [was.lamp, [L.x, L.y]]) if (q) add(Math.max(x0 - gap, q[0] - 520), q[1] - 125, Math.min(x1 + gap, q[0] + 520), q[1] + 125); was.lamp = [L.x, L.y]; } return all;
    },
    lay(t, l, T, anew, n) {
      if (!vals) { plan(); was.at = stands(); } if (anew || !bank.there()) bank.lay(l, T, n); if (moist || !tex) { moist = false; gl.activeTexture(gl.TEXTURE0); if (!tex) tex = R.G.tex(48, 1, { nearest: true, internal: gl.R32F, format: gl.RED, type: gl.FLOAT, data: swing }); else { gl.bindTexture(gl.TEXTURE_2D, tex); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 48, 1, gl.RED, gl.FLOAT, swing); } }
      const p = R.on(harp, t.f, T, bank.n), u = bank.bind(p); R.bind(p, 'uSw', u, tex); R.bind(p, 'uCp', u + 1, r.tex.uCp.tex); R.set(p, vals); R.set(p, { uPh: phase }); R.patches(p, l);
    },
  };
}
