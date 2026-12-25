/* ---------- the wall: the paint has come off, and people have written on the gold ---------- */
/* The ground of an old panel, larger than the screen: leaf over umber clay, a halo punched and scored into it, angels left at its
   sides. The figures it was made for are gone; where they stood is bare gesso. Their picture is still in it, and comes up for a
   while where the lamp goes by. Lines are scratched into all of it. At the foot burns a candle for every line that is there. */
/* Most of it only changes when words do, and is worked out then: the ground with the picture in it as faint as it is where no lamp has
   been and as plain as where one has, and of every place what the lamp, the night and the candles ask */
const PANEL = HEAD + `
uniform sampler2D uGo,uGn;
const vec2 UV=1./vec2(1440.,900.);
layout(location=0) out vec4 o0;layout(location=1) out vec4 o1;layout(location=2) out vec4 o2;layout(location=3) out vec4 o3;
void main(){
  vec2 p=vec2(gl_FragCoord.x,uR.y-gl_FragCoord.y)*(uS.x/uR.x);float cv=max(uS.x/1440.,uS.y/900.),px=uS.x/uR.x/cv;vec2 g=(p-uS*.5)/cv+vec2(720.,450.);float lo=max(0.,log2(1.2*px));
  // where words are: a place with no edge of its own, that wanders like damp does
  float w0=textureLod(uWd,(p+(nz(g*.0062).rg-.5)*vec2(90.,34.)*cv)/uS,0.).r,wd=ss(.10,.92,w0+(fb(g*.019+9.)-.5)*1.25*ss(0.,.22,w0)*ss(1.,.45,w0)),wb=0.;
  for(int i=0;i<8;i++){float a=float(i)*.7854;wb+=textureLod(uWd,(p+vec2(cos(a)*78.,sin(a)*46.)*cv)/uS,0.).r*.125;}wb=ss(.04,.86,wb+(fb(g*.012+3.)-.5)*.30*ss(0.,.15,wb));   // the same with nothing left of its shape
  vec2 u=g*UV;vec3 G=pow(textureLod(uGo,u,lo).rgb,vec3(2.2));float L=lum(G);
  float f=textureLod(uGn,u,0.).r,fw=textureLod(uGn,u,5.6).r,n=fb(g*.019),n2=vn(g*.16),n3=vn(g*.55);vec3 kn=textureLod(uCq,ckat(p*1.25),0.).rgb;
  // the figures: come off in islands, a few still hold along the outline and low down
  float left0=ss(-.015,.02,kn.b*.52+n*.62-mix(.60,.985,ss(.44,.80,fw))-wd*.4+.05*ss(560.,900.,g.y)),gs=ss(.40,.56,f+(n2-.5)*.22)*(1.-left0);
  vec3 ge=vec3(.665,.555,.385)*(.80+.34*n)*(1.+.20*(vn(g*vec2(.9,.055)+n)-.5)+.16*(vn(g*vec2(.05,.8))-.5));
  vec3 clay=mix(vec3(.225,.105,.045),vec3(.140,.062,.027),n2)*(.8+.5*n3);
  float bo=ss(.585,.66,fb(g*.034+5.)*.8+kn.b*.2);ge=mix(ge,clay*1.7+.04,bo*.62*(1.-wd));
  float sc=ss(.72,.80,vn(g*rot(.35)*vec2(.014,.62)+7.))*ss(.45,.7,n)+ss(.75,.82,vn(g*rot(-1.05)*vec2(.018,.7)+17.))*.7;ge*=1.+.16*sc;
  // under it the picture, brushwork first
  float e=1.6;float dx=lum(pow(textureLod(uGo,u+vec2(e,0)*UV,lo+.6).rgb,vec3(2.2)))-lum(pow(textureLod(uGo,u-vec2(e,0)*UV,lo+.6).rgb,vec3(2.2))),dy=lum(pow(textureLod(uGo,u+vec2(0,e)*UV,lo+.6).rgb,vec3(2.2)))-lum(pow(textureLod(uGo,u-vec2(0,e)*UV,lo+.6).rgb,vec3(2.2)));
  float dr=ss(.02,.14,length(vec2(dx,dy))),k=n2*.4+n*.7-.2,hold=(1.-wd*.72)*(1.-bo*.5);vec2 gh=vec2(.20,.86)*hold,by=gh*vec2(ss(.18,.5,k),ss(.18,.5,k+.45))*.86;vec3 un=G*1.18+vec3(.030,.022,.012);
  vec3 g0=mix(ge*(1.-dr*(.26+.34*gh.x)),un,by.x),g1=mix(ge*(1.-dr*(.26+.34*gh.y)),un,by.y);
  // the gold: paler where it was burnished, gone here and there down to the clay
  float au=ss(.12,.34,(G.r-G.b)/max(G.r,.01))*ss(.13,.27,L),wr=ss(.655,.70,n*.74+kn.b*.27+.05*n3-wd*.42);
  vec3 C=mix(G,clay,wr*.88),C0=mix(C,g0,gs),C1=mix(C,g1,gs);au*=(1.-wr)*(1.-gs);
  float rim=ss(.0,.5,f)*ss(1.,.5,f)*(1.-left0)*step(.42,n2)*.75;vec3 rc=vec3(.80,.70,.52)*(.7+.5*n3);C0=mix(C0,rc,rim);C1=mix(C1,rc,rim);
  // the moon comes in at a window with a post and bars, and lies askew over it. The leaf goes black where it is touched: their words stand in the tarnish
  vec2 q=rot(-.30)*(g-vec2(690.,380.));q+=(nz(g*.008).rg-.5)*16.;float so=16.+.05*abs(q.y+300.),bm=ss(212.+so,212.-so,abs(q.x))*ss(8.-so*.5,8.+so*.55,abs(q.x))*ss(5.-so*.4,5.+so*.5,abs(mod(q.y+150.,300.)-150.));
  float mo=mix(.40,1.22,bm)*(1.-mix(wd*.80,wb*.42,gs)*(.90+.16*(n2-.5))),h=.5+(L-.4)*.055*(1.-gs)*(1.-wd*.6)-gs*.018-wr*.012+(n3-.5)*.006;
  o0=vec4(pow(C0,vec3(1./2.2)),(k+.2)/1.1);o1=vec4(h,au,gs,1.);o2=vec4(pow(C1,vec3(1./2.2)),fb(g*.023));o3=vec4(wb,wd,mo/1.3,1.);
}
`;
/* and what is seen of it, with the candles: that is put together wherever it moves */
const CANDLES = HEAD + `
uniform sampler2D uA0,uA1,uA2,uA3,uCa;uniform vec4 uCd;uniform float uBu;   // candles: how high each still is; how many, the first, the last, how near each other; how many burn
layout(location=0) out vec4 oC;layout(location=1) out vec4 oM;
void main(){
  ivec2 at=ivec2(gl_FragCoord.xy);vec2 p=vec2(gl_FragCoord.x,uR.y-gl_FragCoord.y)*(uS.x/uR.x);vec4 a0=texelFetch(uA0,at,0),a1=texelFetch(uA1,at,0),a2=texelFetch(uA2,at,0),a3=texelFetch(uA3,at,0);
  float k=a0.a*1.1-.2,h=a2.r,au=a2.g,gs=a2.b,wb=a3.r,wd=a3.g,em=0.,tr=ss(.10,.75,clean(p)+(a1.a-.5)*.35);
  // how much the lamp has brought up here
  vec3 C=pow(a0.rgb,vec3(2.2));if(tr>0.&&gs>0.){float f0=.20*ss(.18,.5,k);C=mix(C,pow(a1.rgb,vec3(2.2)),clamp((mix(.20,.86,tr)*ss(.18,.5,k+.45*tr)-f0)/max(.86*ss(.18,.5,k+.45)-f0,1e-3),0.,1.));}
  // by day the words are scratched into the gold itself: what is dark there has been rubbed up to gold again
  float dk=wd*(1.-gs)*ss(.44,.13,lum(C))*.86*(1.-uN);if(dk>0.)C=mix(C,vec3(.66,.365,.110)*(.86+.28*vn(((p-uS*.5)/max(uS.x/1440.,uS.y/900.)+vec2(720.,450.))*.55)),dk);au=mix(au,1.-gs,dk);au*=1.-mix(wb*.36,wd*.78,uN);
  // by night the leaf is silver and the bare ground deep blue
  vec3 Cg=C;if(uN>0.){float L1=lum(C);C=mix(C,mix(vec3(pow(L1,1.30))*vec3(.66,.79,1.02),mix(vec3(L1),C,.30)*vec3(.150,.205,.345),gs)*a3.b*1.3,uN);}
  // the foot: a rail with spikes, and what burns on it
  float rl=uS.y-9.*uU;float nc=uCd.x;
  if(nc>.5&&p.y>uS.y-250.*uU){
    float k0=floor((p.x-uCd.y)/uCd.w+.5),s=0.;
    for(int j=-4;j<=4;j++){float k=k0+float(j);if(k<0.||k>nc-.5)continue;float hh=texelFetch(uCa,ivec2(int(k),0),0).r;if(hh<=0.)continue;float li=ss(0.,9.,hh);vec2 q=vec2(uCd.y+k*uCd.w+(h11(k*3.3)-.5)*uCd.w*.42,rl-hh*uU-7.*uU);float fl=(.93+.07*sin(uT*5.+k*2.4)+.05*sin(uT*11.+k))*li;float d=length((p-q)*vec2(1.,.78))/uU;s+=fl*(exp(-d/26.)*.55+exp(-d/92.)*.20*ss(uS.y-250.*uU,uS.y-150.*uU,p.y));
      vec2 z=(p-q)/uU;if(z.y<-9.||abs(z.x)>14.)continue;float a=.10*sin(uT*3.1+k*1.7);z.x+=z.y*a*.35;vec2 f=li<1.?(z-vec2(0.,7.))/max(li,.05)+vec2(0.,7.):z;   // one that has just been lit, or goes out, has a small flame on its wick
      float w=3.1*sqrt(max(0.,1.-pow(abs(f.y-1.)/8.6,1.6)))*(f.y<1.?mix(.35,1.,ss(-8.,2.,f.y)):1.);float F=ss(w+.6,w-.8,abs(f.x))*step(-7.8,f.y)*step(f.y,8.8);
      // the wax, thin at the top and lit from inside; it has run
      float wx=5.4+1.2*h11(k+5.),yb=z.y-6.5,run=1.5*ss(.45,.8,vn(vec2(z.x*.5+k*9.,k)))*ss(20.,6.,yb);float B=ss(wx+run*.5+.5,wx+run*.5-.5,abs(z.x))*step(-run*.6,yb)*step(p.y,rl+1.);vec3 wc=vec3(.80,.60,.34)*(.30+.55*exp(-max(yb,0.)/9.)+.12*ss(wx,0.,abs(z.x-1.2)));
      C=mix(C,wc,B);au*=1.-B;em=mix(em,.30*exp(-max(yb,0.)/8.),B);h=mix(h,.5+.05*(1.-pow(abs(z.x)/wx,2.)),B);
      float sp=ss(1.3,.5,abs(z.x))*step(5.5,z.y)*step(yb,1.2);C=mix(C,vec3(.03,.015,.008),sp*(1.-B*.5));
      vec3 fc=mix(vec3(1.,.50,.10),vec3(1.,.90,.62),ss(1.,.1,length(f*vec2(.42,.15)-vec2(0.,.12))));fc=mix(fc,vec3(.16,.28,.80),ss(4.,8.5,f.y)*.6);C=mix(C,fc,F);em=max(em,F*.95);au*=1.-F;}
    vec3 gl=vec3(1.,.56,.19)*s;float ra=26.*uU*min(1.,uBu),bar=ss(2.7*uU,1.9*uU,abs(p.y-rl-2.*uU))*step(uCd.y-ra,p.x)*step(p.x,uCd.z+ra);C=mix(C,vec3(.030,.022,.017)+gl*.10,bar);au*=1.-bar;h=mix(h,.53,bar);
    C+=(mix(C*.85,Cg*2.1,uN)*gl+gl*.012)*(1.-.50*wb*uN);
  }
  // by night the candles are the only warm thing, and what they reach is gold again
  if(uN>0.&&nc>.5){float d=length((p-vec2(clamp(p.x,uCd.y,uCd.z),rl-34.*uU))*vec2(.80,1.))/uU,k=min(1.,uBu/4.)*(.96+.025*sin(uT*4.3)+.015*sin(uT*9.7));C+=Cg*vec3(1.,.52,.19)*(exp(-d/84.)*.30+exp(-d/320.)*.12)*k*uN*(1.-.72*wb);}
  oC=vec4(pow(clamp(C,0.,1.),vec3(1./2.2)),au*.96);
  vec2 co=(p/uS-.5)*vec2(1.,1.06);em=max(em,.06*wd*(1.-uN)*ss(.30,.9,dot(co,co)*2.));   // the leaf keeps its light under what is written in a corner
  oM=vec4(h,mix(.42,.30,gs)*(1.-wd*.5),.5+.5*clamp(em,0.,1.),mix(.34,.60,gs)*(1.-.6*wd));
}
`;
ROOMS.wall = {
  frag: PANEL,
  assets: { uGo: [asset('gold.webp'), { empty: [196, 146, 74, 255], mip: true }], uGn: [asset('gone.webp'), { empty: [0, 0, 0, 255], mip: true }] },
  layers: Wall,
  words: () => LINES.l.map((e) => { const o = e.el.parentNode.style.opacity; return { left: e.r.left, top: e.r.top + V.S.oy, width: e.r.width, height: e.r.height, k: o === '' ? 1 : +o }; }),
  soft: () => 40, fps: 8,
  phi: { cut: 1 },
  light: { ab: [0.12, 0.20, 0.36], abN: [0.10, 0.12, 0.14], hz: [0.002, 0.0014, 0.0005], am: [0.92, 0.86, 0.74], amN: [0.40, 0.50, 0.68], lamp: [1, 0.80, 0.50], lampN: [1.0, 0.60, 0.26], li: 0.62, liN: 1.05, lr: 270, lrN: 205, vg: 0.40, vgN: 0.62, rl: 2.6, ck: 0.8, cs: 0.62, gn: 1 },
};
/* the lines that are written on it, and where: asked of the page a few times a second */
const LINES = { l: [], n: 0 };
function Wall(R, st, r) {
  const S = V.S, gl = R.gl, seen = R.prog('candles', CANDLES), high = new Float32Array(40), row = [0, 0, 0, 1], was = { n: -1, trail: -1 }; let lit = 0, base = null, more = null, both = null, askedAt = -1e9, litAt = -1e9, tex = null;
  /* a candle for every line on the wall: one that is new burns up from nothing, one whose line is gone burns down, and the others go along the rail to make room */
  function burn(dt) {
    const P = S.phone, n = Math.min(40, LINES.n), x0 = P ? S.w * 0.34 : S.w * 0.17, x1 = P ? S.w * 0.72 : S.w * 0.83, w = Math.min((x1 - x0) / Math.max(1, n - 1), P ? 26 : 78), a = (S.w - w * (n - 1)) / 2, still = V.hold || STILL, by = (v) => 1 - Math.exp(-dt * v), k = by(1.21), go = still || !row[0] ? 1 : by(3.2); let on = false;
    if (n) [a, a + w * (n - 1), w].forEach((to, i) => { const d = to - row[i + 1]; if (!d) return; on = true; row[i + 1] = go === 1 || Math.abs(d) < 0.1 ? to : row[i + 1] + d * go; }); row[0] = lit = 0;
    for (let i = 0; i < 40; i++) { const to = i < n ? (P ? 12 : 17) + (P ? 12 : 26) * U.hash(i * 7.3, 2) : 0, d = to - high[i]; if (d) { on = true; high[i] = still || Math.abs(d) < 0.05 ? to : high[i] + d * k; } if (high[i] > 0) { row[0] = i + 1; lit += U.smooth(0, 9, high[i]); } }
    if (on || !tex) { gl.activeTexture(gl.TEXTURE0); if (!tex) tex = R.G.tex(40, 1, { nearest: true, internal: gl.R32F, format: gl.RED, type: gl.FLOAT, data: high }); else { gl.bindTexture(gl.TEXTURE_2D, tex); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 40, 1, gl.RED, gl.FLOAT, high); } } return on;
  }
  const foot = (add) => add(0, S.h - (S.night > 0 ? 300 : 250) * st.u, S.w, S.h);
  return {
    quick: true, ready: () => seen.there,
    leave(all) { if (all) base = more = null; base = R.give(base); more = R.give(more); if (both) { gl.deleteFramebuffer(both); both = null; } was.n = -1; high.fill(0); row[0] = 0; },
    read(now) { if (now - askedAt < 120) return; askedAt = now; const l = V.find('#lines .line-text'); LINES.n = V.find('#lines .line').length; LINES.l = l.map((el) => ({ el, r: el.getBoundingClientRect() })); },
    /* the candles, and wherever the lamp has been: that goes back to what it was, slowly */
    strips(add) { if (LINES.n) foot(add); R.trodden(add); },
    moved(add) {
      const now = st.now, la = st.lamp, n = S.night; if (burn(st.dt)) foot(add);
      /* every scratch has an edge that catches the lamp: the one away from it */
      if (now - litAt > 120) { litAt = now; for (const { el, r } of LINES.l) { const dx = r.left + r.width / 2 - la.x, dy = r.top + r.height / 2 - la.y, d = Math.hypot(dx, dy) || 1, k = (dx / d).toFixed(1) + (dy / d).toFixed(1) + Math.round(d / 40); if (el._lit !== k) { el._lit = k; el.style.setProperty('--sx', (dx / d * 1.1).toFixed(2) + 'px'); el.style.setProperty('--sy', (dy / d * 1.1).toFixed(2) + 'px'); el.style.setProperty('--sa', (0.42 + 0.5 * Math.exp(-d / 240)).toFixed(2)); } } }
      if (n !== was.n) { was.n = n; return true; } if (st.trail !== was.trail) { was.trail = st.trail; const q = st.trod; add(q[0], q[1], q[2], q[3]); } return false;
    },
    lay(t, l, T, anew, n) {
      if (!base) { base = R.take('pair'); more = R.take('pair'); both = R.G.fbo([base.a, base.b, more.a, more.b]); anew = 3; } if (!tex) burn(0);
      if (anew > 1) { const p = R.on(r.p, both, T, n); R.pics(p, r.tex); R.patches(p, l); }
      const p = R.on(seen, t.f, T, n); R.bind(p, 'uA0', 0, base.a); R.bind(p, 'uA1', 1, more.a); R.bind(p, 'uA2', 2, base.b); R.bind(p, 'uA3', 3, more.b); R.bind(p, 'uCa', 4, tex); R.set(p, { uCd: row, uBu: lit }); R.patches(p, l);
    },
  };
}
