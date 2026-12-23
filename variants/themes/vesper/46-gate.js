/* ---------- the gate: the back of the painting ---------- */
/* One has gone round it. It hangs between us and the evening, and some of the evening comes through the cloth: the lake the wrong
   way round, the shadow of the φ, the cracks as threads of light. Somebody has rubbed an eye into the ground from this side, so
   thin that the sun stands in it, and it looks back; it lies in the water as well, and the line under it is the far shore. What
   is typed are pinholes. By night it is the moon that comes through, and the wood is found by the candle. */
const EYES = { cv: null, tex: null, key: '', at: 0 };
const SEEN = (s) => V.find(s).filter((e) => e.getClientRects().length)[0];
const EYEKEY = () => { let k = ''; for (const q of V.find('#eye svg path')) { const d = q.getAttribute('d') || ''; k += d.length + d.slice(-16); } return k; };
/* the eye as it stands now (red) and the φ that hangs before it (green), which is seen from behind like all the rest, in one square picture */
const EYEMAP = (st, E, side, fs, key) => {
  const c = EYES.cv, x = U.ctx(c), N = c.width, k = N / side, gl = st.R.gl, svg = SEEN('#eye svg');
  x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; x.fillStyle = '#000'; x.fillRect(0, 0, N, N);
  if (svg && svg.viewBox.baseVal && svg.viewBox.baseVal.width) { const v = svg.viewBox.baseVal, z = E[2] / v.width * k; x.setTransform(z, 0, 0, z, N / 2 - (v.x + v.width / 2) * z, N / 2 - (v.y + v.height / 2) * z); x.fillStyle = '#f00'; for (const q of svg.querySelectorAll('path')) { x.globalAlpha = +(q.getAttribute('opacity') || 1); x.fill(new Path2D(q.getAttribute('d') || '')); } }
  const f = fs * k / 1090; x.setTransform(-f, 0, 0, f, N / 2 + 500 * f, N / 2 - 455 * f); x.globalAlpha = 1; x.globalCompositeOperation = 'lighter'; x.fillStyle = '#0f0'; x.fill(new Path2D(V.phi.open || V.phi.path()));
  gl.activeTexture(gl.TEXTURE0 + 12); gl.bindTexture(gl.TEXTURE_2D, EYES.tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.generateMipmap(gl.TEXTURE_2D); EYES.key = key;
};
/* what travels on the back of a picture, on one sheet: a label with the plan of the seven and of one that is on no plan, a strip
   somebody has torn, a stamp with a boat, and the mark that was burnt into the wood */
const PAPERS = () => {
  const c = U.canvas(640, 320), x = U.ctx(c), r = A.rng(77), TAU = Math.PI * 2; x.lineCap = x.lineJoin = 'round';
  const torn = (X, Y, w, h, k) => { const P = [], side = (x0, y0, x1, y1) => { const n = Math.round(Math.hypot(x1 - x0, y1 - y0) / 4); for (let i = 0; i < n; i++) P.push([x0 + (x1 - x0) * i / n + (r() - 0.5) * k, y0 + (y1 - y0) * i / n + (r() - 0.5) * k]); }; side(X, Y, X + w, Y); side(X + w, Y, X + w, Y + h * 0.7); side(X + w, Y + h * 0.7, X + w - 22, Y + h); side(X + w - 22, Y + h, X, Y + h); side(X, Y + h, X, Y); x.beginPath(); P.forEach((q, i) => (i ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1]))); x.closePath(); };
  const paper = (X, Y, w, h, k, col) => { x.save(); torn(X, Y, w, h, k); x.fillStyle = col; x.fill(); x.clip(); for (let i = 0; i < 260; i++) { x.globalAlpha = 0.05 + 0.10 * r(); x.fillStyle = r() < 0.6 ? '#4a3116' : '#e8d3a2'; const s = 1 + 26 * r() * r(); x.beginPath(); x.ellipse(X + r() * w, Y + r() * h, s, s * (0.2 + 0.6 * r()), r() * 3, 0, 7); x.fill(); } x.globalAlpha = 1; x.restore(); };
  /* a hand that wrote quickly: loops that lean, some tall, and gaps between the words */
  const hand = (X0, Y0, W, s, w) => { let X = X0, ph = r() * TAU, left = 3 + r() * 5 | 0, am = 1, dn = 0, px = null, py = 0; while (X < X0 + W) { for (let i = 0; i < 12; i++) { ph += TAU / 12; X += s * 0.083; const y = Y0 - s * (0.5 + 0.5 * Math.sin(ph)) * am + (Math.sin(ph) < -0.2 ? dn * s : 0), q = X + s * 0.40 * Math.cos(ph) + (Y0 - y) * 0.42; if (px !== null) { x.lineWidth = w * (0.55 + 0.75 * Math.max(0, Math.min(1, (y - py) / s * 2.4 + 0.3))); x.beginPath(); x.moveTo(px, py); x.lineTo(q, y); x.stroke(); } px = q; py = y; } am = [1, 1.05, 0.9, 2.1, 1, 1.9, 0.95][r() * 7 | 0]; dn = r() < 0.14 ? 0.9 : 0; if (--left < 1) { px = null; X += s * 0.8; left = 3 + r() * 6 | 0; am = r() < 0.4 ? 2 : 1; } } };
  paper(14, 14, 292, 132, 3, '#b39a68'); x.strokeStyle = '#3a2210'; x.globalAlpha = 0.8; x.lineWidth = 1.5; x.strokeRect(26, 26, 266, 106); x.lineWidth = 0.8; x.strokeRect(31, 31, 256, 96); x.globalAlpha = 0.9;
  x.lineWidth = 1; x.beginPath(); x.ellipse(82, 80, 33, 31, 0, 0, 7); x.stroke(); x.fillStyle = '#331c0c'; for (let i = 0; i < 7; i++) { const a = (i + 0.5) / 7 * TAU; x.beginPath(); x.arc(82 + 33 * Math.sin(a), 80 - 31 * Math.cos(a), 3.6, 0, 7); x.fill(); } x.beginPath(); x.moveTo(82, 73); x.lineTo(88, 80); x.lineTo(82, 87); x.lineTo(76, 80); x.fill();
  x.strokeStyle = '#2f1a0b'; hand(138, 62, 128, 9.5, 2); hand(134, 88, 138, 9.5, 2); hand(146, 113, 84, 9.5, 2); x.globalAlpha = 1;
  paper(344, 40, 246, 74, 7, '#9c8458'); x.globalAlpha = 0.85; x.strokeStyle = '#35200f'; hand(366, 88, 150, 15, 2.6); x.globalAlpha = 0.55; x.beginPath(); x.ellipse(560, 62, 12, 9, 0.4, 0, 7); x.strokeStyle = '#4b2d12'; x.lineWidth = 3; x.stroke(); x.globalAlpha = 1;
  x.save(); x.translate(160, 240); x.strokeStyle = x.fillStyle = '#10204f'; x.lineWidth = 3.2; x.beginPath(); x.arc(0, 0, 66, 0, 7); x.stroke(); x.lineWidth = 1.4; x.beginPath(); x.arc(0, 0, 47, 0, 7); x.stroke();
  for (let i = 0; i < 34; i++) { x.save(); x.rotate(i / 34 * TAU); x.translate(0, -56.5); x.lineWidth = 2; if (i % 9 !== 4) { x.beginPath(); const u = r(); x.moveTo(-2.6, 5); x.lineTo(-2.6, -5); if (u < 0.3) x.lineTo(2.6, -5); if (u < 0.6) { x.moveTo(-2.6, 0); x.lineTo(2.6, 0); } if (u > 0.4) { x.moveTo(2.6, 5); x.lineTo(2.6, -5); } x.stroke(); } x.restore(); }
  x.beginPath(); x.moveTo(-33, 8); x.quadraticCurveTo(-26, 21, -4, 21); x.quadraticCurveTo(24, 21, 35, 4); x.quadraticCurveTo(10, 14, -33, 8); x.fill(); x.fillRect(-7, -17, 7.5, 28); x.beginPath(); x.arc(-3.2, -21, 4.6, 0, 7); x.fill(); x.lineWidth = 2; for (const y of [27, 32]) { x.beginPath(); x.moveTo(-30 + (y - 27) * 2, y); x.quadraticCurveTo(-10, y - 4, 4, y); x.quadraticCurveTo(18, y + 3, 30 - (y - 27) * 2, y); x.stroke(); }
  x.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 420; i++) { x.globalAlpha = 0.25 + 0.6 * r(); x.beginPath(); x.arc((r() - 0.5) * 150, (r() - 0.5) * 150, 0.6 + 4.4 * r() * r() * r(), 0, 7); x.fill(); } x.restore();
  { const k = 118 / 1090; x.save(); x.translate(480 - 500 * k, 240 - 455 * k); x.scale(k, k); x.fillStyle = '#000'; const p = new Path2D(V.phi.open || V.phi.path()); x.fill(p); x.globalAlpha = 0.4; x.lineWidth = 34; x.strokeStyle = '#000'; x.stroke(p); x.restore(); }
  return c;
};
ROOMS.gate = {
  frag: LAKE + WOOD + `
uniform sampler2D uEy,uPp;
uniform vec4 uSt[4];           // the papers: where, how large, how crooked
uniform vec4 uEb,uHo,uBr,uUp;  // the square of that picture; the eye's middle, the far shore, how near we stand; what the frame leaves open: left, right, head, foot; the two uprights, half their width, the scale of things near
uniform vec3 uWx;              // the seal: where, how large
uniform float uFs,uDesk;       // how large the φ is; whether the desk is open
vec3 lin(vec3 c){return pow(c,vec3(2.2));}
vec2 ey(vec2 p,float l){vec2 u=(p-uEb.xy)/uEb.zw,e=min(u,1.-u);float k=min(e.x,e.y);return k<0.?vec2(0):textureLod(uEy,u,l).rg*ss(0.,.12,k);}
void room(vec2 p,out vec4 c,out vec4 m){
  float px=uS.x/uR.x,sk=uUp.w,wd=textureLod(uTr,p/uS,0.).g*uDesk,h=.5,gl=0.;
  // the evening on the other side, the wrong way round
  vec2 b=vec2(uC.x-(p.x-uHo.x)/uHo.w,uC.y+(p.y-uHo.y)/uHo.w),q2;vec3 P=b.y<uHz?sky(b,q2):lake(b,gl);vec4 N=near(b),B=boat(des(b));
  vec3 T=lin(P);T=mix(T,T*.05+lin(N.rgb)*.10,N.a);T=mix(T,T*.05,B.a);
  float vg=ss(1.12,.10,length((p-uHo.xy)/uS*vec2(1.45,1.10)));T=mix(vec3(lum(T)),T,.72)*mix(vec3(1.34,.78,.32),vec3(.62,.82,1.14),uN)*(.08+.62*vg);
  // where the sun goes down, or the moon stands
  float so=length((b-mix(vec2(uC.x+50.*uU,uHz-4.*uU),vec2(uC.x-283.*uU,uHz-126.*uU),uN))/uU);T+=mix(vec3(1.,.54,.15),vec3(.52,.70,1.),uN)*(exp(-so/58.)*.62+exp(-so/190.)*.26)*(1.-.9*N.a)*(1.-.9*B.a);
  T*=1.-.66*ey(p,2.2).g;
  // the eye: what it throws on the cloth round it, and into the lake
  vec3 ec=mix(vec3(1.,.60,.20),vec3(.60,.78,1.08),uN);vec2 e0=ey(p,0.);float ha=ey(p,2.8).r*.30+ey(p,4.2).r*.55+ey(p,5.6).r*.80,d=(p.y-uHo.z)/sk,ro=0.;
  if(d>0.){vec2 w=vec2((p.x-uHo.x)/sk+720.,0.);float a=dab(w,d,2.0,54.,3.,.7),bb=dab(w,d,3.6,26.,37.,1.),n=a*.62+bb*.42;vec2 r=vec2(p.x+(bb*10.+a*7.)*(.6+d*.02)*sk,uHo.z-(d/.58+n*(5.+d*.22))*sk);
    float f=ey(r,1.6).r*.9+ey(r,3.4).r*.9+ey(r,5.).r*.5;ro=ss(.10,.42,f*(.72+n*1.5))*exp(-d/240.)*ss(0.,5.,d);}
  // the cloth: threads, thick ones among them, and the light that finds the way between; the ground on its other side was put on with a broad brush
  vec2 th=(p+vec2(vn(p*vec2(.021,.009)),vn(p*vec2(.008,.023)+5.))*15.)/vec2(2.9,3.1);float tx=vn(vec2(floor(th.x)*7.3,p.y*.010)),ty=vn(vec2(p.x*.009,floor(th.y)*5.1+9.)),fi=ss(1.45,.75,px),ax=abs(fract(th.x)-.5)*2.,ay=abs(fract(th.y)-.5)*2.,ov=mod(floor(th.x)+floor(th.y),2.);
  float gap=ss(.72-.34*tx,1.,ax)*ss(.72-.34*ty,1.,ay)*ss(.30,.95,h21(floor(th+.5))),thr=mix(1.-ax*ax,1.-ay*ay,ov),slub=ss(.70,.82,tx)+ss(.72,.84,ty),pr=fb(rot(.35)*p*vec2(.007,.05)),we=(.50+.92*pr)*(1.-.20*slub)*(1.+fi*(gap*2.0-.24*thr));
  float cr=texture(uCq,ckat(p)).r*ss(.40,.66,fb(p*.0052+21.));
  vec3 L=T*we+ec*(ha*.36*we+ro*(.50+.45*we))+(T*1.9+ec*ha)*cr*.72+ec*e0.r*.50*(.7+.6*gap*fi);L*=1.-.84*wd;
  vec3 K=vec3(.112,.074,.041)*(.50+.62*pr)*(1.-.25*slub)*(.86+.28*thr*fi)*(1.-.30*ss(.48,.66,fb(p*.0045+40.)));h+=fi*(thr-.5)*.020+(pr-.5)*.02;
  // the wood that keeps it stretched
  float oc=1.,al=0.,hw=.5;vec3 W=vec3(0),Lr=vec3(0),glow=T*1.2+ec*ha*.42;
  for(int i=0;i<6;i++){bool v=i<4;float w=96.*sk,c0=i==0?uUp.x:i==1?uUp.y:i==2?uBr.x-w:i==3?uBr.y+w:i==4?uBr.z-w:uBr.w+w;if(i<2)w=uUp.z;if(w<1.)continue;
    float u=(v?p.x:p.y)-c0,s=v?p.y:p.x,k=float(i)+3.,e=w-abs(u+(vn(vec2(s*.012,k*3.))-.5)*2.4*sk);oc*=1.-.50*ss(-38.*sk,0.,e);if(e<-1.)continue;
    float hh,A=ss(-.6*px,.6*px,e),ri=ss(12.*sk,0.,e);vec3 G=wood(vec2(u,s)/max(sk,.7),k,hh)*1.55*(1.-.55*ss(2.2,.4,e));
    W=mix(W,G,A);Lr=mix(Lr,glow*ri*ri*(.30+.75*vn(vec2(s*.045,k*9.))),A);al=max(al,A);hw=mix(hw,.62+(hh-.5)*.040-.07*ri,A);}
  vec2 mid=vec2(uUp.x+uUp.y,uBr.z+uBr.w)*.5,hf=vec2((uUp.y-uUp.x)*.5-uUp.z,(uBr.w-uBr.z)*.5),kk=abs(p-mid)-hf,sg=sign(p-mid);
  if(uUp.z>1.){
    // wedges in the corners, driven in from behind
    for(int j=0;j<2;j++){vec2 t=j==0?kk.yx:kk;float id=sg.x+2.*sg.y+9.*float(j),ln=(46.+22.*h11(id))*sk,e=min(min(-t.y,t.y+(14.+t.x/ln*8.)*sk),min(t.x+ln,-t.x));if(e<-1.||h11(id*3.1)<.22)continue;
      float hh;vec3 G=wood(vec2(t.y,t.x)/sk+9.,20.+id,hh)*2.1*(1.-.5*ss(2.,.3,e));float A=ss(-.6*px,.6*px,e);W=mix(W,G,A);Lr=mix(Lr,glow*ss(5.*sk,0.,e)*.5,A);al=max(al,A);hw=mix(hw,.70+(hh-.5)*.03,A);}
    vec2 n=vec2(abs(abs(p.x-mid.x)-(hf.x+uUp.z))-uUp.z*.46,abs(p.y-mid.y)-hf.y-28.*sk);n.y=abs(n.y);float nd=length(n)/sk,A=ss(3.9,3.1,nd);   // iron
    W=mix(W*(1.-.5*ss(8.,3.5,nd)),vec3(.030,.027,.025),A);hw=mix(hw,.68-.02*nd,A);}
  // the seal over the joint
  {vec2 q=(p-uWx.xy)/max(uWx.z,.01);float r=length(q),a=atan(q.y,q.x),e=26.+7.*(vn(vec2(cos(a)*1.7+8.,sin(a)*1.7+3.))-.5)-r;if(uWx.z>0.&&e>-6.){W*=1.-.6*ss(-6.,0.,e);float A=ss(-.6,.6,e),f=ey(uHo.xy+vec2(-q.x,q.y)*uFs/38.,3.).g,g0=ss(18.6,17.6,r);
      W=mix(W,mix(vec3(.022,.075,.052),vec3(.045,.130,.088),ss(16.,24.,r))*(.8+.4*vn(q*.3)),A);Lr=mix(Lr,glow*ss(7.,0.,e)*ss(-.3,.8,q.y/26.)*.55+vec3(.03,.075,.055)*f*g0,A);al=max(al,A);hw=mix(hw,.66+.09*ss(0.,7.,e)-.07*g0+.075*f*g0,A);}}
  // what has been stuck on it, stamped and burnt in on the way: the first two are paper, the third is ink, the last is a brand
  vec4 ink=vec4(0);for(int i=0;i<4;i++){vec4 o=uSt[i];if(o.z<=0.)continue;vec2 q=rot(o.w)*(p-o.xy)/o.z,u=q/vec2(160.,80.)+.5;if(min(min(u.x,1.-u.x),min(u.y,1.-u.y))<0.)continue;
    vec4 t=textureLod(uPp,(u+vec2(mod(float(i),2.),floor(float(i)*.5)))*.5,max(0.,log2(2.*px/o.z)));if(i<2){float sd=textureLod(uPp,(u-vec2(.006,.020)+vec2(float(i),0.))*.5,2.).a;W*=1.-.55*sd*(1.-t.a);W=mix(W,lin(t.rgb)*(.8+.4*vn(q*.2)),t.a);Lr*=1.-t.a;hw=mix(hw,.640+(vn(q*.10)-.5)*.02,t.a);}
    else if(i==2)ink=t;else{W*=1.-.86*t.a;hw-=.05*t.a;}}
  K=mix(K,K*vec3(.30,.36,.62),ink.a*(1.-al));L*=mix(vec3(1.),vec3(.16,.24,.62),ink.a*(1.-al)*.92);
  // in chalk: it is the eighth
  if(uDesk<.5){vec2 q=(p-vec2(uHo.x,mix(uBr.w,uS.y,.50)))/sk;if(abs(q.x)<30.&&abs(q.y)<16.){float f=min(min(seg(q,vec2(-20.,-9.),vec2(-14.,9.5)),seg(q,vec2(-14.,9.5),vec2(-7.,-10.))),min(min(seg(q,vec2(-1.,-9.),vec2(-1.6,9.)),seg(q,vec2(7.,-10.),vec2(6.2,9.))),seg(q,vec2(14.6,-8.6),vec2(14.,10.))));W=mix(W,vec3(.46,.43,.37),(1.-ss(.7,1.9,f))*ss(.30,.62,vn(p*.62)*.6+vn(p*.16)*.4)*.75);}}
  // dust on everything that faces up
  float du=(ss(13.*sk,0.,p.y-uBr.w)*step(uBr.w,p.y)+ss(34.*sk,0.,uBr.w-p.y)*step(p.y,uBr.w)*(1.-al)*.7)*ss(.30,.66,fb(p*vec2(.021,.05)+3.));W=mix(W,vec3(.150,.132,.110),du*.55);K=mix(K,vec3(.110,.096,.078),du*.5);L*=1.-.45*du;
  K=mix(K*oc,W,al);L=mix(L*mix(1.,oc,.6),Lr*(1.-.6*wd),al);h=mix(h,hw,al);
  float Lm=max(L.r,max(L.g,L.b)),s=Lm/(Lm+lum(K)*.55+1e-4);vec3 C=mix(K*(1.-.35*wd),L/.99,s);c=vec4(pow(clamp(C,0.,1.),vec3(1./2.2)),0.);m=vec4(h,.05,.5+.225*s,0.);
}`,
  assets: (R) => { const c = EYES.cv || (EYES.cv = U.canvas(384, 384)), x = U.ctx(c); x.fillStyle = '#000'; x.fillRect(0, 0, 384, 384); EYES.tex = R.G.tex(384, 384, { src: c, mip: true }); EYES.key = '-'; return { uSky: R.pic(asset('dusk.webp')), uMoon: R.pic(asset('moon.webp')), uNear: R.pic(asset('near.webp'), { empty: [0, 0, 0, 0], mip: true }), uBoat: R.pic(asset('boat.webp'), { empty: [0, 0, 0, 0], mip: true }), uEy: { tex: EYES.tex }, uPp: { tex: R.G.tex(640, 320, { src: PAPERS(), mip: true }) } }; },
  values(st, p) {
    const S = st.S, ph = S.phone || S.w < 760, lk = lakeValues(st, S), e = SEEN('#eye'), l = SEEN('.gate-line'), desk = !!SEEN('#desk'), b = e && e.getBoundingClientRect(), r = l && l.getBoundingClientRect(), size = S.w + 'x' + S.h;
    if (st.gS !== size) { st.gS = size; st.gE = st.gL = null; } if (b && b.width > 40) st.gE = [b.left + b.width / 2, b.top + b.height / 2 + S.oy, b.width]; if (r && r.width > 40) st.gL = r.bottom - 7 + S.oy;
    const w0 = Math.min(860, Math.max(200, 0.62 * Math.min(S.w, S.h))), E = st.gE || [S.w / 2, S.h * 0.46 + S.oy, w0], L = st.gL || E[1] + w0 * 0.41, near0 = Math.max(0.6, (L - E[1]) / (lk.uHz - st.c.y)), side = E[2] * 1.7, fs = 558 * st.u * near0, sk = ph ? 0.66 : Math.max(0.8, S.h / 900), H = S.h + S.oy;
    const key = EYEKEY() + Math.round(side) + (V.phi.open ? 1 : 0); if (key !== EYES.key) EYEMAP(st, E, side, fs, key);
    const br = ph ? [13, S.w - 13, 92, H - 74] : [98, S.w - 58 * sk, 96, H - 74], off = E[2] / 2 + 92 * sk;
    const at = ph ? [S.w - 88, 47, 0.98, 0.024, 0, 0, 0, 0, S.w * 0.80, H - 190, 0.8, -0.25, 0, 0, 0, 0] : [E[0] + off * 0.50, 47, 1.0, 0.024, E[0] + off * 0.66, (br[3] + H) / 2 + 1, 0.86, -0.02, (E[0] + off + br[1]) / 2 + 8, 176 * sk, 1.12 * sk, -0.22, E[0] - off, H - 172 * sk, 0.86 * sk, 0.04]; st.R.gl.uniform4fv(p.u['uSt[0]'], new Float32Array(at));
    return Object.assign(lk, { uFind: 0.5, uEb: [E[0] - side / 2, E[1] - side / 2, side, side], uHo: [E[0], E[1], L, near0], uBr: br, uUp: [E[0] - off, E[0] + off, ph || desk ? 0 : 31 * sk, sk], uFs: fs, uDesk: desk ? 1 : 0, uWx: ph ? [S.w - 13, 132, 0] : [E[0] + off, 96, sk] });
  },
  fps: 8, live: (st) => { const n = performance.now(); if (n - EYES.at < 60) return false; EYES.at = n; const k = EYEKEY(); return !!k && !EYES.key.startsWith(k); },
  light: { ab: [0.2, 0.3, 0.5], hz: [0.0012, 0.0008, 0.0004], hzN: [0.0006, 0.0009, 0.0014], am: [0.30, 0.25, 0.20], amN: [0.13, 0.17, 0.25], lamp: [1, 0.78, 0.48], lampN: [1, 0.64, 0.31], li: 0.95, liN: 1.0, lr: 185, lrN: 170, vg: 0.42, vgN: 0.5, rl: 1.2, ck: 0, cs: 0.55, gn: 1.0 },
};
