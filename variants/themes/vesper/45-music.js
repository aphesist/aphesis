/* ---------- music: the last of the sun, seen through the strings of a harp ---------- */
/* Somebody has stood a harp before an open sea, so near that only its gilded pillar and its strings are in the picture. The sun
   goes down behind them. It is laid in leaf, as the painters of altars laid it, and the record is tooled into it with punches:
   the disc is the cover. Round it stand a hundred and thirty-two rays, scratched into the sky; as a track goes on they are
   gilded one after the other. Strings swing when they sound, and when a hand goes across them. By night it is the moon, in
   silver. The first sky is Kensett's, the pillar is one that Erard made. */
ROOMS.music = {
  frag: PICS + STRO + `
uniform sampler2D uSe,uCp;
uniform vec4 uSun,uMu,uHp;   // the disc: middle, radius, how loud it is; how far the track is, how far the evening is, how gilded the rays are, the horizon; the strings: the first, their distance, the pillar's axis, its scale
uniform vec4 uSc;            // the picture's scale: across, up into the sky, down over the sea; how wide the last string stands
uniform vec4 uSt[12];        // how far each of 48 strings swings
uniform vec4 uDk,uCa;         // where the player's words begin and end, and the line under the cover
uniform vec4 uRw[2];         // the row that sounds and the row reached for: left, right, their line, how much
const vec3 LO=vec3(1.,.56,.17);
vec3 lin(vec3 c){return pow(c,vec3(2.2));}
vec3 gilt(float x){return mix(vec3(.050,.019,.004),mix(vec3(.66,.330,.045),vec3(1.14,.80,.29),ss(.55,1.10,x)),ss(0.,.60,x));}
vec3 silv(float x){return mix(vec3(.012,.016,.024),mix(vec3(.27,.32,.39),vec3(.86,.93,1.),ss(.55,1.15,x)),ss(0.,.62,x));}
void room(vec2 p,out vec4 c,out vec4 m){
  float hz=uMu.w,px=uS.x/uR.x,wd=textureLod(uTr,p/uS,0.).g,h=.5,va=.40,em=0.,ck=.40,ga=0.,Rs=uSun.z;vec2 q=p-uSun.xy;float r=length(q),cx=uSc.x,nar=step(uHp.w,.7),gx=mix(cx,min(cx,1.),nar),fa=mix(440.,150.,nar);   // on a narrow page words stand beside the sun: there its glow (gx, fa) keeps nearer to it
 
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
  float pA=0.;      // how much of the pillar is here: the strings go behind it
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
      pA=A;vec3 S=mix(K,N,uN)*(1.-.62*wd)*(1.-.80*tu);C=mix(C,S,A);ga=mix(ga,.60*(1.-.7*wd)*(1.-.6*tu),A);h=mix(h,.60+ridge*.5+.05*sqrt(max(1.-nx*nx,0.)),A);em=mix(em,.10*f*sd,A);ck=mix(ck,.35,A);va=mix(va,.16,A);}
  }
  // ---- the strings: thin ones far off, wound ones by the pillar; every seventh is blue, every seventh copper
  float le=p.y/uS.y-.5,sp=uHp.y*(1.+.075*le),i=floor((p.x-uHp.x+38.*uHp.y*.075*le)/sp+.5);
  if(i>=0.&&i<48.&&p.x<(uHp.w>0.?uHp.z:1e4)){
    int ii=int(i);float xi=uHp.x-38.*uHp.y*.075*le+i*sp,f=i/uSc.w,Am=uSt[ii/4][ii%4],w=mix(.85,2.9,pow(clamp(f,0.,1.),1.5))*max(uHp.y/29.,.72),env=Am*.40*uHp.y*sin(PI*clamp((p.y+.10*uS.y)/(uS.y*1.2),0.,1.)),pos=env*sin(uT*(31.+i*3.3)+i*2.1),d=p.x-xi,aa=.6*px;
    float cv=ss(w*.5+aa,max(w*.5-aa,0.),abs(d-pos)),bl=env>.35?ss(env+.8*px,max(env-.8*px,0.),abs(d))*clamp(w*.36/(env*sqrt(max(1.-d*d/(env*env),.05))),0.,.75):0.;float dk=ss(uDk.y-26.,uDk.y+10.,p.y)*ss(uDk.x-14.,uDk.x,p.x)*ss(uDk.w+34.,uDk.w,p.y),A=max(cv*(env>.35?.80:1.),bl)*(1.-.84*wd)*(1.-dk)*(1.-pA);
    if(A>.003){
      float kd=mod(i,7.);vec3 b=kd==3.?vec3(.055,.15,.80):kd==0.?vec3(.62,.25,.085):f>.80?vec3(.42,.39,.35):vec3(.55,.43,.27);if(uN>0.)b=mix(b,mix(vec3(lum(b)),b,kd==3.?.8:.35)*vec3(.8,.92,1.12),uN);
      if(f>.80)b*=.84+.22*step(.5,fract(p.y/3.2))*ss(1.2,.6,px);   // the wire they are wound with
      float sx=exp(-abs(xi-uSun.x)/(560.*cx)),sy=.10+.90*exp(-pow((p.y-uSun.y)/(150.*cx),2.)),sd=ss(-w*.6,w*.6,(d-pos)*sign(uSun.x-xi+.1));
      vec3 K=b*(.16+.30*sx)+mix(LO*vec3(1.1,1.35,1.9),vec3(.72,.84,1.),uN)*sx*sy*(.35+.65*sd)*mix(1.05,.62,uN)*(1.+1.4*Am);
      // the lamp finds each of them at its own height
      vec2 z=vec2(xi-uL.x,p.y-uL.y);K+=vec3(1.,.78,.46)*exp(-z.x*z.x/52000.)*exp(-z.y*z.y/2600.)*.75;K+=LO*vec3(1.,1.2,1.5)*Am*.30;
      C=mix(C,K,A);h=mix(h,.60,A);ga*=1.-A;em=mix(em,.10*Am+.05*sx*sy,A);ck*=1.-A;}
  }
  c=vec4(pow(clamp(C,0.,1.),vec3(1./2.2)),ga);m=vec4(h,va,.5+.5*clamp(em,0.,.7),ck);
}`,
  assets: (R) => ({ uSe: R.pic(asset('sea.webp'), { empty: [120, 70, 20, 255] }), uCp: R.pic(asset('capital.webp'), { empty: [0, 0, 0, 0], mip: true }) }),
  pictures: ['cover'],
  values(st, p) {
    const S = st.S, ph = S.phone || S.w < 900, cv = Math.max(S.h / 900, 0.8), co = V.find('.m-cover')[0], r = co && co.getBoundingClientRect(), dt = Math.min(0.25, S.t - (st.mT === undefined ? S.t : st.mT)); st.mT = S.t; const gl = st.R.gl, now = V.hold || STILL;
    if (r && r.width > 20) st.mD = [r.left + r.width / 2, r.top + r.height / 2 + S.oy, Math.min(r.width, r.height) * 0.405];
    const D = st.mD || [S.w * 0.78, S.h * 0.3, 128 * cv], pl = window.AphesisMusic && AphesisMusic.player, on = !!(pl && pl.playing), T = pl && pl.current ? pl.time : 0, du = pl && pl.current ? pl.duration : 0, lv = on ? 0.32 + 0.68 * Math.min(1, A.Sound.level().rms * 5) : 0;
    const k = Math.min(1, dt * 3); st.mP = now ? (pl && pl.current ? 1 : 0.55) : (st.mP === undefined ? 0.55 : st.mP + ((pl && pl.current ? 1 : 0.55) - st.mP) * k); st.mL = (st.mL || 0) + ((on ? lv : 0) - (st.mL || 0)) * (now ? 1 : k);
    /* the strings: the first, how far apart, how many there is room for */
    const dk = V.find('.m-deck')[0], dr = dk && !ph && dk.getBoundingClientRect();
    const sc = ph ? 0.62 : cv, ax = ph ? S.w + 22 : Math.max(S.w - 56 * cv, dr && dr.width > 20 ? dr.right + 12 + 47.5 * cv : 0),   // the pillar stands beyond the end of the player, and off the page if it must
      gap = ph ? Math.max(14.5, (S.w - 20) / 47) : 29 * cv, nS = Math.min(47, Math.floor((ax - 60 * sc) / gap)), x0 = ax - 62 * sc - nS * gap, a = st.mS || (st.mS = new Float32Array(48));
    for (let i = 0; i < 48; i++) a[i] *= Math.exp(-dt * (1.9 - i * 0.022));
    if (on && !now) { const id = (pl.current && pl.current.i) || 0, tempo = 1.25 + 0.5 * U.hash(id, 3), s = Math.floor(T * tempo * 2); if (s !== st.mB) { st.mB = s; const arp = [0, 2, 4, 7, 9, 7, 4, 2], b = 0.5 + 0.34 * Math.sin(s * 0.093 + id), i = Math.round(b * nS + arp[s % 8] - 4); if (U.hash(s, id) > 0.22 && a[i] !== undefined) a[i] = Math.max(a[i], 0.45 + 0.5 * U.hash(s, id + 7)); if (s % 8 === 0) a[Math.min(47, Math.max(0, Math.round(nS - 2 - 5 * U.hash(s, id + 2))))] = 0.95; } }
    /* a hand that goes across them */
    const P = S.ptr; if (P.seen && !now) { const x1 = st.mX === undefined ? P.x : st.mX, v = Math.abs(P.x - x1) / Math.max(dt, 0.03); if (Math.abs(P.x - x1) > 0.5 && dt > 0) { const lo = Math.min(P.x, x1), hi = Math.max(P.x, x1); for (let i = 0; i <= nS; i++) { const x = x0 + i * gap; if (x > lo && x <= hi) a[i] = Math.max(a[i], Math.min(0.95, 0.22 + v / 2200)); } } st.mX = P.x; }
    if (now) for (let i = 0; i < 48; i++) a[i] = on && U.hash(i, 5) > 0.8 ? 0.7 : 0;
    const cb = r && r.width > 20 ? r.bottom + 8 + S.oy : 0, qe = dr && V.find('.m-queue')[0], qr = qe && qe.getBoundingClientRect(), ce = V.find('.m-caption')[0], cr = ce && ce.textContent.trim() && ce.getClientRects().length ? (() => { const g = document.createRange(); g.selectNodeContents(ce); return g.getBoundingClientRect(); })() : null;
    st.mV = on || a.some((v) => v > 0.03); gl.uniform4fv(p.u['uSt[0]'], a);
    const rw = new Float32Array(8), row = (e, i, g) => { if (!e) return; const b = e.getBoundingClientRect(), pa = e.closest('.m-pane'), q = pa && pa.getBoundingClientRect(); if (q && (b.bottom < q.top + 6 || b.bottom > q.bottom + 8)) return; rw.set([b.left - 6, b.right, b.bottom - 3 + S.oy, g], i * 4); };
    row(V.find('.m-list .row.on')[0], 0, 1); row(V.find('.m-list .row:hover')[0], 1, 0.55); gl.uniform4fv(p.u['uRw[0]'], rw);
    const cx = ph ? (S.w - D[0]) / 318 : Math.max(D[0] / 1112, S.w / 1440, Math.min((S.w - D[0]) / 318, 1.35)), hz = D[1] + D[2] + 47 * cx; st.sM = D[1];
    return { uSun: [D[0], D[1], D[2], st.mL * (on ? 1 : 0)], uMu: [du ? T / du : 1, du ? T / du : 0.3, st.mP, hz], uHp: [x0, gap, ax, sc], uDk: dr && cb ? [dr.left, cb, dr.right, Math.max(cb, Math.min(qr ? qr.bottom + S.oy : dr.bottom + S.oy, S.h - 60))] : [0, 1e5, 0, -1e5], uCa: cr && cr.width > 4 ? [cr.left, cr.top + S.oy, cr.width, cr.height] : [0, 0, 0, 0], uSc: [cx, (hz - D[1]) / 175, Math.max((S.h + S.oy - hz) / 461, ph ? 0.9 : 0.5), nS] };
  },
  soft: (S) => (S.phone ? 42 : 60),
  follow: (st) => { const c = V.find('.m-cover')[0], y = c ? c.getBoundingClientRect().top : 0, m = y !== st.mY; st.mY = y; return m && st.S.phone; },
  fps: 7, live: (st) => { const P = st.S.ptr, h = V.find('.m-list .row:hover')[0], c = h !== st.mH || (P.seen && Math.abs(P.x - (st.mX || 0)) > 2); st.mH = h; return c || st.mV || (st.lamp.v || 0) > 30; },
  phi: { ink: 0.5 },
  light: { ab: [0.18, 0.30, 0.55], abN: [0.16, 0.15, 0.12], hz: [0.0030, 0.0018, 0.0008], hzN: [0.0008, 0.0012, 0.0020], am: [1, 0.97, 0.92], amN: [0.94, 1.0, 1.08], lamp: [1, 0.80, 0.52], lampN: [1, 0.66, 0.34], li: 0.46, liN: 0.58, lr: 200, lrN: 165, vg: 0.30, vgN: 0.40, rl: 2.0, ck: 0.8, cs: 0.8, gn: 1.0 },
};
