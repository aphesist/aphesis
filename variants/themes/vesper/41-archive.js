/* ---------- the archive: a column written on a column ---------- */
/* The great white pillar of a church, as wide as the page, with its leaves above and its foot below; the words are on its plaster.
   The church behind it goes by more slowly. High up, where one never sees it, is a rose window: its panes fall on the stone,
   turn while one reads down, and take the colour of what is reached for: each of the four stages is a glass. What a text shows as
   a figure was painted on the pillar, on the wet plaster, and has come off here and there. */
const GLASSES = { nigredo: [0.27, 0.20, 0.31], albedo: [0.90, 0.97, 1.0], citrinitas: [1.0, 0.60, 0.10], rubedo: [0.80, 0.055, 0.09] };
/* where the words of a page really stand, one rectangle for every run of text: measured now and then, and carried along with the page */
const RUNS = { col: null, key: '', at: -1e9, l: [], now: [], y: 0, of: 0 };
const COLUMN = () => V.find('.view:not([hidden]):not(.leaving) .col').find((e) => e.offsetWidth > 60);
const runs = () => {
  const col = COLUMN(); if (!col) return []; const b = col.getBoundingClientRect(), key = Math.round(b.width) + ',' + Math.round(b.height), n = performance.now();
  if (RUNS.col !== col || RUNS.key !== key || n - RUNS.at > 1500) {
    RUNS.col = col; RUNS.key = key; RUNS.at = n; RUNS.l = []; const w = document.createTreeWalker(col, NodeFilter.SHOW_TEXT), g = document.createRange();
    while (w.nextNode()) { const t = w.currentNode; if (!t.data.trim()) continue; g.selectNodeContents(t); const q = g.getBoundingClientRect(), small = t.parentElement.closest('.entry-meta') ? 1 : 0; if (q.width > 3) RUNS.l.push([q.left - b.left - 4 - small * 4, q.top - b.top + 1, q.width + 8 + small * 26, q.height - 2]); }
  }
  return RUNS.l.map((q) => ({ left: b.left + q[0], top: b.top + q[1] + V.S.oy, width: q[2], height: q[3] })).filter((r) => r.top < V.S.h + 40 && r.top + r.height > -40);
};
/* the pillar, with what has been left of its colour: that goes up and down with the words */
const PILLAR = `
uniform sampler2D uPl,uCa,uFo;uniform vec4 uCo;   // the pillar: left, right, where its top and its foot are on the screen
vec3 plaster(vec2 q,float l){vec2 w=(nz(q*.004).rg-.5)*40.;vec2 t=(q+w)/vec2(358.,930.);vec2 i=floor(t),f=t-i;f=mix(f,1.-f,mod(i,2.));vec3 a=textureLod(uPl,f,l).rgb*255./120.;return a;}
void room(vec2 p,out vec4 c,out vec4 m){
  float x0=uCo.x,x1=uCo.y,W=x1-x0,pxl=uS.x/uR.x,h=.5,sil=ss(-.8,.8,min(p.x-x0,x1-p.x)),un=W/378.,ux=(p.x-x0)/un;c=vec4(0.);m=vec4(.5,0.,0.,0.);
  vec2 cu=vec2((ux+119.)/600.,(p.y-uCo.z)/un/298.),fu=vec2((ux+112.)/600.,(p.y-uCo.w)/un/437.);if(cu.x<0.||cu.x>1.)return;
  vec3 S=vec3(0);float sx=clamp(ux/378.,.012,.988);vec3 ro=pow(mix(textureLod(uCa,vec2((sx*378.+119.)/600.,.975),3.).rgb,textureLod(uFo,vec2((sx*378.+112.)/600.,.02),3.).rgb,ss(.15,.95,(p.y-uCo.z)/max(uCo.w-uCo.z,1.))),vec3(2.2));
  vec3 pt=plaster(vec2(p.x-x0,p.y-uCo.z),max(0.,log2(pxl)));float cy=sin(PI*sx);
  S=ro*pt*mix(1.,1.10,cy);h+=(lum(pt)-1.)*.05;
  if(cu.y>0.&&cu.y<.985){vec4 q=textureLod(uCa,cu,max(0.,log2(960./(600.*un)*pxl)));sil=mix(q.a,sil,ss(.90,.95,cu.y));S=mix(pow(q.rgb/max(q.a,.02),vec3(2.2)),S,ss(.915,.985,cu.y));}
  else if(cu.y<=0.)sil=0.;
  if(fu.y>0.){float fy=min(fu.y,.90);vec4 q=textureLod(uFo,vec2(fu.x,fy),max(0.,log2(960./(600.*un)*pxl)));sil=mix(sil,q.a,ss(.0,.02,fu.y));S=mix(S,pow(q.rgb/max(q.a,.02),vec3(2.2)),ss(.004,.05,fu.y));}
  // where there are words it is freshly limed: lighter, and quieter
  float calm=ss(0.,46.,min(p.x-x0,x1-p.x));
  if(uN<.5){S=pow(S*2.25,vec3(.80))*vec3(1.06,1.0,.90);S=mix(S,vec3(.70,.645,.520)*mix(vec3(1.),pt,.75)*(.90+.12*cy),calm*.82*ss(.73,.95,cu.y)*(1.-ss(-.02,.04,fu.y)));}
  else{S=pow(S,vec3(1.1))*vec3(.080,.112,.185)*1.5;S=mix(S,vec3(.0125,.0165,.0265)*pt*(.8+.4*cy),calm*.85*ss(.80,1.02,cu.y)*(1.-ss(-.02,.04,fu.y)));}
  c=vec4(pow(clamp(S,0.,1.),vec3(1./2.2)),sil);m.r=h;
}`;
/* the window: it is drawn once for each of the two places it throws its light to, as sharp as it is there. Its colours are as bright as 1.25 */
const ROSE = HEAD + `
uniform float uBl;out vec4 O;
/* the rose: twelve petals, twelve rounds, a foil of six; colour of the pane, and how much light comes through (the tracery is dark) */
vec4 rose(vec2 q,float b){
  float r=length(q);float a=atan(q.y,q.x),w=PI/6.,k=floor(a/w+.5),l=a-k*w;vec2 e=r*vec2(cos(l),sin(l));float k2=floor(a/w)+.5,l2=a-k2*w;vec2 e2=r*vec2(cos(l2),sin(l2));
  float hw=e.x*.2679-.020;float pe=max(abs(e.y)-min(hw,.158),max(.345-r,length(vec2(max(e.x-.640,0.),e.y))-.158));      // petals
  float ro=length(e2-vec2(.868,0.))-.108,k3=floor(a/(PI/3.)+.5),l3=a-k3*PI/3.;vec2 e3=r*vec2(cos(l3),sin(l3));float fo=min(length(e3-vec2(.185,0.))-.088,r-.088),tr=max(length(e-vec2(.892,0.))-.052,r-.965);
  float d=min(min(pe,ro),min(fo,tr)),li=ss(b,-b,d);
  // the panes in each: a lattice of lead, a medallion in the petal
  float id=pe<0.?k:ro<0.?k2+20.:fo<0.?k3+40.:60.+k;vec2 g=pe<0.?e*vec2(15.,17.):ro<0.?(e2-vec2(.868,0.))*20.:e3*17.;g=rot(.785)*g;vec2 gi=floor(g),gf=fract(g)-.5;float le=ss(.5,.5-.10-b*6.,max(abs(gf.x),abs(gf.y)));float h=h21(gi+id*3.1),h2=h11(id*7.7+2.);
  vec3 c=mix(vec3(.012,.060,.62),vec3(.030,.22,1.),h);
  if(pe<0.){float me=length(e-vec2(.565,0.));if(me<.105)c=mix(vec3(1.,.55,.09),vec3(1.,.80,.34),h);else if(abs(me-.118)<.014)c=vec3(.85,.93,1.);else if(e.x<.44)c=mix(vec3(.02,.40,.22),vec3(.05,.55,.26),h);if(abs(e.y)>min(hw,.158)-.020)c=vec3(.95,.62,.16);}
  else if(ro<0.){float ce=length(e2-vec2(.868,0.));c=ce<.045?(mod(k2+.5,2.)<1.?vec3(1.,.66,.16):vec3(.70,.05,.09)):mod(k2+.5,2.)<1.?mix(vec3(.015,.10,.72),vec3(.03,.26,1.),h):mix(vec3(.02,.36,.20),vec3(.06,.52,.30),h);}
  else if(fo<0.)c=r<.088?vec3(1.,.82,.42):mix(vec3(1.,.52,.08),vec3(.03,.20,.95),step(.5,fract(k3*.5+.25)));
  return vec4(c*(.72+.5*h),li*le);
}
void main(){vec4 g=rose((gl_FragCoord.xy/uR-.5)*vec2(2.14,-2.14),uBl);O=vec4(g.rgb/1.25,g.a);}
`;
/* a figure, painted on the plaster: all of it but how much of it is there yet */
const FRESCO = PLATE(PICS) + `
layout(location=0) out highp uvec2 O;
void main(){
  vec2 p=AT;O=uvec2(0u);
  vec4 b=uPa[0];vec2 u=(p-b.xy)/b.zw;if(u.x<-.1||u.y<-.1||u.x>1.1||u.y>1.1)return;float se=uPb[0].z*83.;
  vec2 wo=(nz(p*.09+se).rg-.5)*2.6/b.zw;float L=picl(0,p),d=pic(0,u+wo,L)*uPc[0].x,d2=pic(0,u+wo,L+2.),d5=pic(0,u,L+4.6);vec2 e=abs(u*2.-1.);float r=pow(pow(e.x,4.)+pow(e.y,4.),.25);
  vec3 kn=textureLod(uCq,ckat(p*1.4),0.).rgb;float n=fb(p*.016+se),hold=(1.-r)*2.4+d5*1.7+(n-.5)*2.+(kn.b-.5)*.5-.30,lost=ss(.62,.66,kn.b*.40+n*.66);
  float st=vn(p*rot(.5)*vec2(.05,.5)+se)*.6+vn(p*vec2(.3,.7))*.4,l=clamp(d2+(d-d2)*1.7,0.,1.1);vec3 bl=mix(vec3(.085,.105,.130),vec3(.075,.150,.235),st),oc=mix(vec3(.10,.048,.018),vec3(.62,.36,.12),ss(.05,.5,l));oc=mix(oc,vec3(.93,.82,.60),ss(.42,.92,l+(st-.5)*.2));oc*=1.-.55*ss(.012,.07,d2-d);
  float fm=ss(.06,.17,d+d5*.15);vec3 P=mix(bl*(.75+.5*st),oc*(.86+.28*st),fm);
  O=uvec2(pack4(vec4(pow(clamp(P,0.,1.),vec3(1./2.2)),(1.-lost*.86)*(.90-.25*step(.82,st)))),pack4(vec4(ss(-.03,.05,hold),n,lost,0.)));
}
`;
/* and what is seen: the church that goes by behind the pillar, the light of the windows on both, what is painted there */
const NAVE = HEAD + PACK + BOTH + `
uniform sampler2D uAi,uR0,uR1;uniform highp usampler2D uPl0,uPl1;uniform vec4 uPo[2],uPk[2];   // figures: where each lies, in pixels; how much of it
uniform vec4 uCo,uHv,uGl;uniform vec3 uHc;uniform float uSc,uPar,uTu,uLe;
uniform vec4 uNp;        // on a phone, by day: what is playing stands on the head of the pillar (its middle, half its size)
uniform vec2 uKo;        // by day: whether the marks on the left and the passage on the right stand on the pillar
uniform vec4 uWc;uniform vec3 uRs;uniform float uWo;      // the column of words: middle, half its size; where the moon puts the window on a narrow wall, and whether it does; how far the page has gone since the words were looked for
layout(location=0) out vec4 oC;layout(location=1) out vec4 oM;
void fresco(uvec2 w,float k,inout vec3 C,inout float h,inout float em){
  vec4 x=open4(w.x),y=open4(w.y);float gr=y.x*ss(-.05,.1,k*1.6-y.y*.6-.25);vec3 P=pow(x.rgb,vec3(2.2));C=mix(C,mix(P,P*vec3(.16,.21,.33)*1.5,uN),gr*x.a);h-=gr*y.z*.02;em*=1.-gr;
}
void main(){
  ivec2 at=ivec2(gl_FragCoord.xy);vec2 p=vec2(gl_FragCoord.x,uR.y-gl_FragCoord.y)*(uS.x/uR.x);float x0=uCo.x,x1=uCo.y,W=x1-x0,pxl=uS.x/uR.x,em=0.;vec4 a,b;both(at,a,b);
  float sil=a.a,h=b.r,w0=textureLod(uWd,(p+vec2(0.,uWo))/uS,0.).r;vec3 C=vec3(0),S=a.rgb;
  // the church behind
  if(sil<1.){
    bool lf=p.x<(x0+x1)*.5;float ax=lf?430.-(x0-p.x)/uSc:430.+(p.x-x1)/uSc;float ay=(p.y+uPar)/uSc;vec2 t=vec2(clamp(ax,lf?1.:431.,lf?429.:859.)/860.,ay/2470.);
    C=pow(textureLod(uAi,t,max(0.,log2(1.2/uSc*pxl))).rgb,vec3(2.2));float dx=lf?x0-p.x:p.x-x1;
    C*=mix(vec3(.92,.84,.70),vec3(.066,.092,.150)*1.25,uN);C*=1.-.72*w0;C*=1.-.55*exp(-max(dx,0.)/(lf?80.:26.))*step(0.,dx);
  }
  float wd=max(w0,ss(26.,0.,length(max(abs(p-uWc.xy)-uWc.zw,0.)))*(1.-uN));   // by day the light keeps off the whole column, the moon only off the words
  // in a narrow window the marks and the passage stand on the pillar, not beside it: there the light of the windows ends above the floor
  float ko=0.;if(uKo.x+uKo.y>0.&&uN<1.){float hh=max(max(uKo.x*clamp((345.-p.x)/180.,0.,1.),uKo.y*clamp((p.x-uS.x+440.)/195.,0.,1.25)),uKo.x*uKo.y),u=clamp((p.x-x0)/W,.012,.988)*2.-1.,ye=uS.y+46.-hh*150.+10.*(1.-u*u)+(fb(p*.014+5.)-.5)*26.;
    ko=ss(ye-20.,ye+34.,p.y)*(1.-uN);S*=mix(vec3(1.),vec3(.150,.128,.098),ko);}
  // (and what is playing has fresh lime under it, as the words of the column have)
  if(uNp.z>0.&&uN<1.)S=mix(S,vec3(.70,.645,.520)*(.84+.34*lum(S)),.80*(1.-uN)*ss(58.,2.,length(max(abs(p-uNp.xy)-uNp.zw,0.))+(fb(p*.03+2.)-.5)*22.));
  C=mix(C,S,sil);
  // through the rose. it lies askew on the stone, turns with the reading, is bent round the pillar and pale under words
  for(int i=0;i<2;i++){
    vec2 ce=i==0?vec2(x1+76.*uSc,uS.y*(.42+.06*sin(uTu*.7))):vec2(x0-150.*uSc,uS.y*.80-uPar*.10);float R=(i==0?318.:205.)*uSc,sl=i==0?uRs.z*uN:0.;if(i==0)ce=mix(ce,uRs.xy,sl);vec2 q=p-ce;if(abs(q.x)>R*1.35||abs(q.y)>R*1.75)continue;
    if(sil>.5){float u=clamp((p.x-x0)/W*2.-1.,-1.,1.);q.x+=(1.-sqrt(1.-u*u*.96))*R*.16*sign(u)*-1.;q.y+=(1.-sqrt(1.-u*u*.96))*R*.34;}else{q.y+=i==0?R*.10:0.;q.x-=i==0?R*.05:0.;}
    q+=(nz(p*.02).rg-.5)*5.*uSc;q=vec2(q.x*1.10+q.y*mix(.26,.58,sl),q.y*mix(.80,.70,sl)-q.x*mix(.05,.14,sl))/R;q=rot(uTu*(i==0?1.:-.8)+float(i)*.6)*q;if(dot(q,q)>1.1236)continue;
    vec2 t=q*vec2(1.,-1.)/2.14+.5;vec4 g0=i==0?textureLod(uR0,t,0.):textureLod(uR1,t,0.);if(g0.a<=0.)continue;g0.rgb*=1.25;float st=uGl.a*step(.25,h21(floor(q*9.)+3.));vec3 gc=mix(g0.rgb,uGl.rgb*(.7+.5*lum(g0.rgb)),st);
    float A0=(1.-.75*ko)*g0.a*uLe*(i==0?1.:.62)*mix(1.,mix(.12,.035,uN),wd)*mix(.9,1.,h21(floor(q*14.)));vec3 stn=mix(C,vec3(lum(C)),.35);
    vec3 lit=mix(gc*(.25+1.55*lum(stn))*1.05,mix(vec3(lum(gc)*1.4),gc,.34)*vec3(.42,.56,.86)*(.10+lum(stn)*9.),uN);
    C=mix(C,mix(C*.42,C*.80,uN)+lit,A0);em=max(em,A0*lum(lit)*.5);
  }
  // the pane that lies beside what is reached for
  if(uHv.w>.01){vec2 q=(p-uHv.xy)/vec2(20.,30.)/1.05;q.y+=q.x*.25;float d=abs(q.x)+abs(q.y);if(d<1.06){float A0=ss(1.06,.86,d)*uHv.w;float ld=ss(.03,.09,abs(q.x*.8-q.y*.4))*ss(.03,.09,abs(q.x*.8+q.y*.5-.05));vec3 lt=uHc*(.4+.9*lum(C))*(.8+.3*vn(p*.08));C=mix(C,mix(C*.4,C*.7,uN)+lt*mix(1.,.5,uN),A0*(.35+.65*ld));em=max(em,A0*.25);}}
  // what is painted on the plaster
  ivec2 j=at-ivec2(uPo[0].xy);if(uPk[0].x>.002&&j.x>=0&&j.y>=0&&j.x<int(uPo[0].z)&&j.y<int(uPo[0].w))fresco(texelFetch(uPl0,j,0).rg,uPk[0].x,C,h,em);
  j=at-ivec2(uPo[1].xy);if(uPk[1].x>.002&&j.x>=0&&j.y>=0&&j.x<int(uPo[1].z)&&j.y<int(uPo[1].w))fresco(texelFetch(uPl1,j,0).rg,uPk[1].x,C,h,em);
  oC=vec4(pow(clamp(C,0.,1.),vec3(1./2.2)),0.);oM=vec4(h,.35,.5+.5*clamp(em*.22,0.,.4),mix(.35,.55*sil,sil)*(1.-.75*wd));
}
`;
ROOMS.archive = {
  frag: SCENE + PILLAR,
  assets: { uPl: [asset('plaster.webp'), { empty: [120, 120, 120, 255], mip: true }], uCa: [asset('cap.webp'), { empty: [110, 108, 90, 255], mip: true, pre: true }], uFo: [asset('foot.webp'), { empty: [150, 142, 112, 255], mip: true, pre: true }], uAi: [asset('aisle.webp'), { empty: [120, 112, 92, 255], mip: true }] },
  layers: Nave, words() { RUNS.of = RUNS.y; return RUNS.now; }, own: true, soft: (S, r) => (r.name ? 120 : 26),   // the shade in the corners has no edge
  fps: 4,
  phi: { ink: 0.9 },
  light: { ab: [0.10, 0.17, 0.30], abN: [0.06, 0.06, 0.05], hz: [0.004, 0.003, 0.001], hzN: [0.0006, 0.0009, 0.0016], am: [1, 0.965, 0.90], amN: [0.95, 1.0, 1.10], lamp: [1, 0.86, 0.62], lampN: [1.0, 0.66, 0.34], li: 0.16, liN: 0.50, lr: 260, lrN: 190, vg: 0.30, vgN: 0.45, rl: 1.4, ck: 0.8, cs: 0.55, gn: 1.06, gnN: 1.15 },
};
/* where the pillar stands, from what has been measured of the page: the column's own edges, how high the page is, how far it has gone */
const NAVEPLAN = (S, page, y) => {
  const w = S.w, phone = S.phone || w < 760, L = page.L, R2 = page.R, pad = phone ? 0 : Math.min(62, w * 0.05), x0 = phone ? -w * 0.05 : L - pad, x1 = phone ? w * 1.05 : R2 + pad, un = (x1 - x0) / 378, sc = Math.max(1, Math.max(x0, w - x1, 1) / 428, S.h / 1300);
  return { uCo: [x0, x1, 136 - 262 * un - y + S.oy, page.total - 96 - y + S.oy], uSc: sc, uPar: 60 * sc + y * 0.34, uKo: phone ? [0, 0] : [U.smooth(192, 150, x0), U.smooth(w - 275, w - 235, x1)], uWc: [(L + R2) / 2, (page.top + page.bottom) / 2 + page.y - y + S.oy, (R2 - L) / 2, (page.bottom - page.top) / 2], uRs: [w * 0.60, S.h * 0.66, phone ? 1 : 0] };
};
/* As long as the page is not there (one comes from another screen, and the pillar is passing already) the column is where it will be: in the
   middle, 33em wide, from the top on. It is as long as it was the last time, and before that longer than one can see */
let NAVELONG = 0;
const NAVEPAGE = (S) => {
  const v = COLUMN() || V.find('.col').find((e) => e.offsetWidth > 60), sc = V.find('#scroller')[0], r = v && v.getBoundingClientRect(), c = v && getComputedStyle(v), half = Math.min(S.w / 2 - 20, 272.2); if (v) NAVELONG = sc ? sc.scrollHeight : S.h; const total = NAVELONG || S.h + 200;
  return { L: r ? r.left + (parseFloat(c.paddingLeft) || 0) : S.w / 2 - half, R: r ? r.right - (parseFloat(c.paddingRight) || 0) : S.w / 2 + half, top: r ? r.top : 0, bottom: r ? r.bottom : total, total, y: S.scroll };
};
/* On every frame while one reads on: the pillar is moved, and only what comes in at its end is painted. At rest the windows turn, slowly */
function Nave(R, st, r) {
  const S = V.S, gl = R.gl, nave = R.prog('nave', NAVE), glass = R.prog('rose', ROSE), bank = Both(R, st, shade), figures = Plates(R, 'fresco', FRESCO, 0.1, false), was = {}, on = () => V.pictures.filter((q) => q.kind === 'figure').slice(-2);
  let page = null, askedAt = -1e9, y = 0, turned = null, tint = 0, pane = 0, reach = {}, colour = [1, 1, 1], ray = [1, 0.7, 0.2], paneAt = [0, 0], v = null, roses = null, rosesOf = '';
  const stage = (e) => e && (e.dataset.stage || ((e.querySelector('[data-stage]') || e.closest('[data-stage]') || {}).dataset || {}).stage), px = () => S.h / R.h, drop = (q) => { gl.deleteTexture(q.t); gl.deleteFramebuffer(q.f); };
  function read(now) {
    if (page && now - askedAt < 110) return; askedAt = now; page = NAVEPAGE(S); RUNS.now = runs(); RUNS.y = S.scroll;
    /* what is reached for: a stage in the list of four, or an entry */
    const hs = V.find('.stages li:hover, .stages button:hover, .stages a:hover')[0], he = V.find('a.entry-link:hover, a.entry-link:focus-visible')[0], po = V.find('.view:not([hidden]):not(.leaving) .post-stage .stage-icon')[0], q = he && he.getBoundingClientRect(); reach = { glass: GLASSES[stage(hs) || (po && po.dataset.stage) || ''], list: !!hs, pane: he ? GLASSES[stage(he)] || [1, 0.7, 0.2] : null, at: q ? q.top + q.height / 2 + S.oy : 0 };
  }
  function plan(dt) {
    if (!page) read(st.now || 0); const still = V.hold || STILL, ease = (a, b, k) => (still || Math.abs(a - b) < 0.004 ? b : a + (b - a) * (1 - Math.exp(-dt * k))); y = Math.round(S.scroll / px()) * px(); v = NAVEPLAN(S, page, y); if (turned === null || V.hold) turned = y; turned = Math.abs(y - turned) < 0.5 ? y : turned + (y - turned) * (1 - Math.exp(-dt * 17));
    if (reach.glass) colour = reach.glass; tint = ease(tint, reach.glass ? (reach.list ? 0.92 : 0.55) : 0, 4); if (reach.pane) { ray = reach.pane; paneAt = [v.uCo[1] - (S.phone || S.w < 760 ? S.w * 0.09 : 30), reach.at]; } pane = ease(pane, reach.pane ? 1 : 0, 6);
    v.uTu = 0.32 + turned * 0.00135; v.uLe = U.smooth(0.1, 1.8, still ? 9 : st.since); v.uGl = [...colour, tint]; v.uHv = [...paneAt, 0, pane]; v.uHc = ray; return v;
  }
  function shade(t, l, T, n) { const p = R.on(r.p, t.f, T, n); R.pics(p, r.tex); R.set(p, v); R.patches(p, l); }
  /* the two windows, as large as they are on this screen */
  function windows() {
    const k = [318, 205].map((s) => Math.min(1536, Math.ceil(s * v.uSc * 2.14 * 1.25 / px()))), key = k.join(); if (key === rosesOf || !glass.there) return; rosesOf = key; if (roses) roses.forEach(drop);
    roses = k.map((n, i) => { gl.activeTexture(gl.TEXTURE0); const t = R.G.tex(n, n), f = R.G.fbo(t), p = R.on(glass, f); gl.viewport(0, 0, n, n); R.set(p, { uR: [n, n], uBl: i ? 0.030 : 0.016 }); R.patches(p, [[0, 0, n, n]]); return { t, f }; });
  }
  const plays = () => { const m = (S.phone || S.w < 760) && S.night < 1 ? V.marks().find((q) => q.name === 'player') : null; return m ? [m.left + m.width / 2, m.top + m.height / 2, m.width / 2, m.height / 2] : [0, 0, 0, 0]; };
  const beams = (add) => { const c = v.uSc, [x0, x1] = v.uCo, k = v.uRs[2] * S.night, cx = U.lerp(x1 + 76 * c, v.uRs[0], k), cy = U.lerp(S.h * 0.42, v.uRs[1], k); add(cx - 318 * c * 1.3, cy - 318 * c * 1.75 - S.h * 0.06, cx + 318 * c * 1.3, cy + 318 * c * 1.55 + S.h * 0.06); const X = x0 - 150 * c, Y = S.h * 0.8 - v.uPar * 0.1; if (X + 205 * c * 1.2 > 0) add(X - 205 * c * 1.2, Y - 205 * c * 1.65, X + 205 * c * 1.2, Y + 205 * c * 1.45); };
  return {
    read, ready: () => nave.there && figures.ready() && glass.there, warm: () => [nave],
    leave(all) { bank.leave(all); figures.leave(); page = v = turned = null; askedAt = -1e9; tint = pane = 0; for (const k in was) delete was[k]; },
    strips(add) { beams(add); },
    moved(add, pix) {
      const o = was.at, n = bank.turn(S.night), at = plan(st.dt), key = [at.uCo[0], at.uCo[1], page.total, at.uSc].join(), whole = [[0, 0, R.w, R.h]]; let all = n !== was.n; was.n = n; windows();
      if (key !== was.key) { bank.lay(whole, st.T, S.night); was.key = key; all = true; }
      else if (y !== was.y) { bank.slide(Math.round((y - was.y) / px()), st.T); all = true; } was.y = y;
      const light = [at.uTu, at.uLe, ...at.uGl].join(); if (light !== was.light) { was.light = light; beams(add); } if (pane !== was.pane || pane && paneAt[1] !== o) { was.pane = pane; was.at = paneAt[1]; for (const t of [o, paneAt[1]]) if (t !== undefined) add(paneAt[0] - 24, t - 40, paneAt[0] + 24, t + 40); }
      /* a figure goes with the pillar it is painted on */
      const l = on(), mark = (f) => { const x = Math.max(0, f.x), y = Math.max(0, f.y), w = Math.min(R.w, f.x + f.w) - x, h = Math.min(R.h, f.y + f.h) - y; if (w > 0 && h > 0) pix([x, y, w, h]); }; figures.keep(l, mark); for (const q of l) { const f = figures.of(q, q.box, r.d.light.cs, Math.round(y / px())); if (f.k !== q.k) { f.k = q.k; mark(f); } } return all;
    },
    lay(t, l, T, anew, n, as) {
      if (as) figures.meet(); if (!bank.there()) { plan(0); was.key = [v.uCo[0], v.uCo[1], page.total, v.uSc].join(); was.y = y; } if (anew > 2) bank.lay(l, T, n); windows();
      const p = R.on(nave, t.f, T, bank.n), u = bank.bind(p); R.bind(p, 'uAi', u, r.tex.uAi.tex); for (const i of [0, 1]) R.bind(p, 'uR' + i, u + 1 + i, roses ? roses[i].t : null); figures.bind(p, on(), u + 3);
      R.set(p, v); R.set(p, { uTu: v.uTu + (STILL ? 0 : S.t * 0.006), uWo: S.scroll - RUNS.of, uNp: plays() }); R.patches(p, l);
    },
  };
}
/* the four glasses as they stand beside the words: a roundel in lead, five panes */
const ROUNDEL = (() => {
  const css = (a, k) => '#' + a.map((v) => Math.round(Math.pow(Math.min(1, v * k), 1 / 2.2) * 255).toString(16).padStart(2, '0')).join(''); let o = '';
  for (const s in GLASSES) {
    const g = GLASSES[s], T = [0.62, 1.05, 0.78, 1.25, 0.9], k = s === 'nigredo' ? 0.55 : 1, P = ['M14 3A11 11 0 0 1 25 14L18.6 14A4.6 4.6 0 0 0 14 9.4z', 'M25 14A11 11 0 0 1 14 25L14 18.6A4.6 4.6 0 0 0 18.6 14z', 'M14 25A11 11 0 0 1 3 14L9.4 14A4.6 4.6 0 0 0 14 18.6z', 'M3 14A11 11 0 0 1 14 3L14 9.4A4.6 4.6 0 0 0 9.4 14z'];
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 28 28"><defs><radialGradient id="l" cx=".36" cy=".3" r=".75"><stop offset="0" stop-color="#fff" stop-opacity=".62"/><stop offset=".5" stop-color="#fff" stop-opacity=".06"/><stop offset="1" stop-color="#000" stop-opacity=".38"/></radialGradient></defs><g transform="rotate(38 14 14)">${P.map((d, i) => `<path d="${d}" fill="${css(g, T[i] * k)}"/>`).join('')}<circle cx="14" cy="14" r="4.6" fill="${css(s === 'rubedo' ? [1, 0.66, 0.2] : g, 1.4 * k)}"/><path d="M14 3v6.4M14 18.6V25M3 14h6.4M18.6 14H25" stroke="#1a130a" stroke-width="1.5"/><circle cx="14" cy="14" r="4.6" fill="none" stroke="#1a130a" stroke-width="1.5"/></g><circle cx="14" cy="14" r="11" fill="url(#l)"/><circle cx="14" cy="14" r="11.6" fill="none" stroke="#1a130a" stroke-width="2.1"/><circle cx="13.6" cy="13.6" r="11.6" fill="none" stroke="#8d8063" stroke-width=".5" opacity=".7"/></svg>`;
    o += `:root[data-variant="vesper"] .stage-icon[data-stage="${s}"]{background:url("data:image/svg+xml,${encodeURIComponent(svg)}") center/100% no-repeat}`;
  }
  return o + ':root[data-variant="vesper"] .stage-icon svg{opacity:0}';
})();
