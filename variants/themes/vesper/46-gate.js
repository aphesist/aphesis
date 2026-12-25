/* ---------- the gate: the back of the painting ---------- */
/* One has gone round it. It hangs between us and the evening, and some of the evening comes through the cloth: the lake the wrong
   way round, the shadow of the φ, the cracks as threads of light. Somebody has rubbed an eye into the ground from this side, so
   thin that the sun stands in it, and it looks back; it lies in the water as well, and the line under it is the far shore. What
   is typed are pinholes. By night it is the moon that comes through, and the wood is found by the candle. */
/* the eye as it stands now (its lids red, what is between them blue) and the φ that hangs before it (green), which is seen from
   behind like all the rest, in one square picture. The φ is drawn once for every size of it */
const SEEN = (s) => V.find(s).filter((e) => e.getClientRects().length)[0];
const EYEKEY = () => { let k = ''; for (const q of V.find('#eye svg path')) { const d = q.getAttribute('d') || ''; k += d.length + d.slice(-16); } return k; };
const EYEMAP = (cv, before, width, side, fs) => {
  const x = U.ctx(cv), b = U.ctx(before), N = cv.width, k = N / side, svg = SEEN('#eye svg'), key = fs + ',' + side + (V.phi.open ? 1 : 0);
  if (before.key !== key) { before.key = key; const f = fs * k / 1090; b.setTransform(1, 0, 0, 1, 0, 0); b.fillStyle = '#000'; b.fillRect(0, 0, N, N); b.setTransform(-f, 0, 0, f, N / 2 + 500 * f, N / 2 - 455 * f); b.fillStyle = '#0f0'; b.fill(new Path2D(V.phi.open || V.phi.path())); }
  x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; x.fillStyle = '#000'; x.fillRect(0, 0, N, N);
  if (svg && svg.viewBox.baseVal && svg.viewBox.baseVal.width) { const v = svg.viewBox.baseVal, z = width / v.width * k; x.setTransform(z, 0, 0, z, N / 2 - (v.x + v.width / 2) * z, N / 2 - (v.y + v.height / 2) * z); for (const q of svg.querySelectorAll('path')) { x.fillStyle = q.getAttribute('class') === 'lids' ? '#f00' : '#00f'; x.globalAlpha = +(q.getAttribute('opacity') || 1); x.fill(new Path2D(q.getAttribute('d') || '')); } }
  x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'lighter'; x.drawImage(before, 0, 0);
};
/* the iris has been pricked, as a drawing is before it is pounced on a wall. where the eye looks, how wide it stands open and how wide
   its lids are, in the units its icon is drawn in: the upper lid's middle and height, the lower lid's, half their width */
const LOOK = { left: [-2.3, 0], right: [2.3, 0], up: [0, -1.5], down: [0, 1.5], 'up-left': [-1.75, -1.15], 'up-right': [1.75, -1.15], 'down-left': [-1.75, 1.15], 'down-right': [1.75, 1.15] };
const LID = { open: [3.5, 7, -3.5, 7, 9], wide: [3.6, 8.8, -3.6, 7.9, 9.4], half: [3.5, 3.4, -3.5, 7, 9], squint: [3.5, 5, -3.5, 4.9, 9] };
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
/* where everything is, for each of the three that make this picture */
const GATE = `
uniform sampler2D uEy;
uniform vec4 uEb,uHo,uBr,uUp;  // the square of that picture; the eye's middle, the far shore, how near we stand; what the frame leaves open: left, right, head, foot; the two uprights, half their width, the scale of things near
vec3 lin(vec3 c){return pow(c,vec3(2.2));}
vec3 ey(vec2 p,float l){vec2 u=(p-uEb.xy)/uEb.zw,e=min(u,1.-u);float k=min(e.x,e.y);return k<0.?vec3(0):textureLod(uEy,u,l).rgb*ss(0.,.12,k);}
float eb(vec2 p,float l){vec3 e=ey(p,l);return e.r+e.b;}
`;
/* the evening on the other side, the wrong way round, as it comes through: how bright, and how much of it no headland and no boat keeps
   off; and the eye as it lies in the water */
const BEHIND = '#define BARE\n' + LAKE + GATE + `
void room(vec2 p,out vec4 c,out vec4 m){
  float sk=uUp.w,gl=0.,ro=0.,d=(p.y-uHo.z)/sk;vec2 b=vec2(uC.x-(p.x-uHo.x)/uHo.w,uC.y+(p.y-uHo.y)/uHo.w),q2;vec3 P=b.y<uHz?sky(b,q2):lake(b,gl);vec4 N=near(b),B=boat(des(b));
  vec3 T=lin(P);T=mix(T,T*.05+lin(N.rgb)*.10,N.a);T=mix(T,T*.05,B.a);T=mix(vec3(lum(T)),T,.72)*(.08+.62*ss(1.12,.10,length((p-uHo.xy)/uS*vec2(1.45,1.10))));
  if(d>0.){vec2 w=vec2((p.x-uHo.x)/sk+720.,0.);float a=dab(w,d,2.0,54.,3.,.7),bb=dab(w,d,3.6,26.,37.,1.),n=a*.62+bb*.42;vec2 r=vec2(p.x+(bb*10.+a*7.)*(.6+d*.02)*sk,uHo.z-(d/.58+n*(5.+d*.22))*sk);
    float f=eb(r,1.6)*.9+eb(r,3.4)*.9+eb(r,5.)*.5;ro=ss(.10,.42,f*(.72+n*1.5))*exp(-d/240.)*ss(0.,5.,d);}
  c=vec4(pow(clamp(T,0.,1.),vec3(1./2.2)),(1.-.9*N.a)*(1.-.9*B.a));m=vec4(ro,0.,0.,0.);
}`;
/* what does not change: the cloth, the wood it is stretched on, and all that has been stuck on it, stamped and burnt in. Not how that
   looks, but its own colour, how high it stands, how well the light comes through, by how many ways, and what of it falls on the wood */
const STRETCHED = HEAD + PACK + GATE + WOOD + `
uniform sampler2D uPp;
uniform vec4 uSt[4];           // the papers: where, how large, how crooked
uniform vec3 uWx;              // the seal: where, how large
uniform float uFs,uDesk;       // how large the φ is; whether the desk is open
layout(location=0) out highp uvec4 O;
void main(){
  vec2 p=vec2(gl_FragCoord.x,uR.y-gl_FragCoord.y)*(uS.x/uR.x);float px=uS.x/uR.x,sk=uUp.w,h=.5;
  // the cloth: threads, thick ones among them, and the light that finds the way between; the ground on its other side was put on with a broad brush
  vec2 th=(p+vec2(vn(p*vec2(.021,.009)),vn(p*vec2(.008,.023)+5.))*15.)/vec2(2.9,3.1);float tx=vn(vec2(floor(th.x)*7.3,p.y*.010)),ty=vn(vec2(p.x*.009,floor(th.y)*5.1+9.)),fi=ss(1.45,.75,px),ax=abs(fract(th.x)-.5)*2.,ay=abs(fract(th.y)-.5)*2.,ov=mod(floor(th.x)+floor(th.y),2.);
  float gap=ss(.72-.34*tx,1.,ax)*ss(.72-.34*ty,1.,ay)*ss(.30,.95,h21(floor(th+.5))),thr=mix(1.-ax*ax,1.-ay*ay,ov),slub=ss(.70,.82,tx)+ss(.72,.84,ty),pr=fb(rot(.35)*p*vec2(.007,.05)),we=(.50+.92*pr)*(1.-.20*slub)*(1.+fi*(gap*2.0-.24*thr));
  float cr=texture(uCq,ckat(p)).r*ss(.40,.66,fb(p*.0052+21.));
  vec3 K=vec3(.112,.074,.041)*(.50+.62*pr)*(1.-.25*slub)*(.86+.28*thr*fi)*(1.-.30*ss(.48,.66,fb(p*.0045+40.)));h+=fi*(thr-.5)*.020+(pr-.5)*.02;
  // the wood that keeps it stretched
  float oc=1.,al=0.,hw=.5;vec3 W=vec3(0);vec2 Lr=vec2(0);
  for(int i=0;i<6;i++){bool v=i<4;float w=96.*sk,c0=i==0?uUp.x:i==1?uUp.y:i==2?uBr.x-w:i==3?uBr.y+w:i==4?uBr.z-w:uBr.w+w;if(i<2)w=uUp.z;if(w<1.)continue;
    float u=(v?p.x:p.y)-c0,s=v?p.y:p.x,k=float(i)+3.,e=w-abs(u+(vn(vec2(s*.012,k*3.))-.5)*2.4*sk);oc*=1.-.50*ss(-38.*sk,0.,e);if(e<-1.)continue;
    float hh,A=ss(-.6*px,.6*px,e),ri=ss(12.*sk,0.,e);vec3 G=wood(vec2(u,s)/max(sk,.7),k,hh)*1.55*(1.-.55*ss(2.2,.4,e));
    W=mix(W,G,A);Lr=mix(Lr,vec2(ri*ri*(.30+.75*vn(vec2(s*.045,k*9.))),0.),A);al=max(al,A);hw=mix(hw,.62+(hh-.5)*.040-.07*ri,A);}
  vec2 mid=vec2(uUp.x+uUp.y,uBr.z+uBr.w)*.5,hf=vec2((uUp.y-uUp.x)*.5-uUp.z,(uBr.w-uBr.z)*.5),kk=abs(p-mid)-hf,sg=sign(p-mid);
  if(uUp.z>1.){
    // wedges in the corners, driven in from behind
    for(int j=0;j<2;j++){vec2 t=j==0?kk.yx:kk;float id=sg.x+2.*sg.y+9.*float(j),ln=(46.+22.*h11(id))*sk,e=min(min(-t.y,t.y+(14.+t.x/ln*8.)*sk),min(t.x+ln,-t.x));if(e<-1.||h11(id*3.1)<.22)continue;
      float hh;vec3 G=wood(vec2(t.y,t.x)/sk+9.,20.+id,hh)*2.1*(1.-.5*ss(2.,.3,e));float A=ss(-.6*px,.6*px,e);W=mix(W,G,A);Lr=mix(Lr,vec2(ss(5.*sk,0.,e)*.5,0.),A);al=max(al,A);hw=mix(hw,.70+(hh-.5)*.03,A);}
    vec2 n=vec2(abs(abs(p.x-mid.x)-(hf.x+uUp.z))-uUp.z*.46,abs(p.y-mid.y)-hf.y-28.*sk);n.y=abs(n.y);float nd=length(n)/sk,A=ss(3.9,3.1,nd);   // iron
    W=mix(W*(1.-.5*ss(8.,3.5,nd)),vec3(.030,.027,.025),A);hw=mix(hw,.68-.02*nd,A);}
  // the seal over the joint
  {vec2 q=(p-uWx.xy)/max(uWx.z,.01);float r=length(q),a=atan(q.y,q.x),e=26.+7.*(vn(vec2(cos(a)*1.7+8.,sin(a)*1.7+3.))-.5)-r;if(uWx.z>0.&&e>-6.){W*=1.-.6*ss(-6.,0.,e);float A=ss(-.6,.6,e),f=ey(uHo.xy+vec2(-q.x,q.y)*uFs/38.,3.).g,g0=ss(18.6,17.6,r);
      W=mix(W,mix(vec3(.022,.075,.052),vec3(.045,.130,.088),ss(16.,24.,r))*(.8+.4*vn(q*.3)),A);Lr=mix(Lr,vec2(ss(7.,0.,e)*ss(-.3,.8,q.y/26.)*.55,f*g0),A);al=max(al,A);hw=mix(hw,.66+.09*ss(0.,7.,e)-.07*g0+.075*f*g0,A);}}
  // what has been stuck on it, stamped and burnt in on the way: the first two are paper, the third is ink, the last is a brand
  vec4 ink=vec4(0);for(int i=0;i<4;i++){vec4 o=uSt[i];if(o.z<=0.)continue;vec2 q=rot(o.w)*(p-o.xy)/o.z,u=q/vec2(160.,80.)+.5;if(min(min(u.x,1.-u.x),min(u.y,1.-u.y))<0.)continue;
    vec4 t=textureLod(uPp,(u+vec2(mod(float(i),2.),floor(float(i)*.5)))*.5,max(0.,log2(2.*px/o.z)));if(i<2){float sd=textureLod(uPp,(u-vec2(.006,.020)+vec2(float(i),0.))*.5,2.).a;W*=1.-.55*sd*(1.-t.a);K*=1.-.45*sd*(1.-t.a);W=mix(W,lin(t.rgb)*(.8+.4*vn(q*.2)),t.a);al=max(al,t.a);Lr*=1.-t.a;hw=mix(hw,.640+(vn(q*.10)-.5)*.02,t.a);}
    else if(i==2)ink=t;else{W*=1.-.86*t.a;hw-=.05*t.a;}}
  // in chalk: it is the eighth (on a phone on the cloth: the wood at the head belongs to what is playing)
  if(uDesk<.5){vec2 q=(p-(uS.x<760.?vec2(uS.x-74.,uBr.z+44.):vec2(uHo.x,mix(uBr.w,uS.y,.50))))/sk;if(abs(q.x)<30.&&abs(q.y)<16.){float f=min(min(seg(q,vec2(-20.,-9.),vec2(-14.,9.5)),seg(q,vec2(-14.,9.5),vec2(-7.,-10.))),min(min(seg(q,vec2(-1.,-9.),vec2(-1.6,9.)),seg(q,vec2(7.,-10.),vec2(6.2,9.))),seg(q,vec2(14.6,-8.6),vec2(14.,10.))));float ck=(1.-ss(.7,1.9,f))*ss(.30,.62,vn(p*.62)*.6+vn(p*.16)*.4);W=mix(W,vec3(.46,.43,.37),ck*.75);K=mix(K,vec3(.40,.36,.29),ck*.62);}}
  // dust on everything that faces up
  K=mix(K,K*vec3(.30,.36,.62),ink.a*(1.-al));
  float du=(ss(13.*sk,0.,p.y-uBr.w)*step(uBr.w,p.y)+ss(34.*sk,0.,uBr.w-p.y)*step(p.y,uBr.w)*(1.-al)*.7)*ss(.30,.66,fb(p*vec2(.021,.05)+3.));W=mix(W,vec3(.150,.132,.110),du*.55);K=mix(K,vec3(.110,.096,.078),du*.5);
  K=mix(K*oc,W,al);h=mix(h,hw,al);
  O=uvec4(pack4(vec4(pow(clamp(K,0.,1.),vec3(1./2.2)),0.)),packUnorm2x16(vec2(we*.25,(1.-.45*du)*mix(1.,oc,.6)*(1.-al))),pack4(vec4(cr,gap*fi,ink.a*(1.-al),al)),pack4(vec4(Lr*al/vec2(1.1,1.),0.,0.))|(uint(clamp(h,0.,1.)*65535.)<<16));
}
`;
/* and how it looks: the light behind it, the eye that has been rubbed into the ground, the holes */
const THROUGH = LAKE.slice(0, LAKE.indexOf('vec3 silver(')).replace('#ifdef BARE', '#if 0') + 'float sks(){return max(max(uU,uS.x/1440.),uHz/606.);}\nvec2 moonAt(){return vec2(uC.x+(uMp.x-720.)*sks(),uHz+(uMp.y-612.)*sks());}\n' + GATE + `
uniform sampler2D uA0,uB0,uA1,uB1;uniform float uM,uDesk;uniform highp usampler2D uK;
uniform vec4 uIr,uLd,uPk;      // the iris: where, how large its unit is, its pupil; the lids; half their width, how many holes in a ring, how many have been made, which of three drawings
layout(location=0) out vec4 oC;layout(location=1) out vec4 oM;
// the holes: rings that draw together towards the pupil, until so many have run into one another that the paper is gone. what is
// open, how bright, what gets through the oiled paper round a hole, and the burr
vec4 prick(vec2 p,float px,out float sm){
  sm=0.;if(uIr.z<=0.)return vec4(0);vec2 w=(p-uHo.xy)/uIr.z,q=(p-uIr.xy)/uIr.z;float r=length(q),e=w.x/uPk.x;if(abs(e)>=1.||r>4.6)return vec4(0);
  float sq=sqrt(1.-e*e),in0=min(w.y-(uLd.x-uLd.y*sq),(uLd.z+uLd.w*sq)-w.y),lid=ss(.34,.58,in0),n=uPk.y,k=6.28318/n*.90,a=atan(q.y,q.x)/6.28318*n,i0=floor(log(max(r,.05)/3.1)/k+.5),z=clamp(uIr.z/21.,.62,1.3);
  sm=ss(4.5,1.9,r+(fb(p*.05)-.5)*1.7)*ss(-.2,.7,in0);vec4 o=vec4(0,0,0,0);
  for(int i=-1;i<2;i++){float R=i0+float(i),of=.5*mod(R,2.);if(R>.5)continue;for(int j=-1;j<2;j++){float J=floor(a-of+.5)+float(j);vec2 id=vec2(R+71.,mod(J,n)),h=h22(id*1.7+3.)-.5;float t=h21(id*1.3+9.),rr=3.1*exp((R+h.x*.24)*k),an=(J+of+h.y*.42)/n*6.28318;
    if(t<mix(.03,.24,ss(1.5,2.6,rr)*step(R,-.5))||h21(id+31.)>uPk.z*1.5-.5*rr/3.1)continue;
    float s=h21(id*2.1+17.),sz=max(mix(.72,1.95,s*sqrt(s))*z,.55*px),d=length((q-rr*vec2(cos(an),sin(an)))*uIr.z*vec2(1.,1.+.35*(t-.5)))-sz,li=(.58+.42*s)*(.80+.20*h21(id+uPk.w*13.7));
    float c=ss(.5*px,-.5*px,d);if(c>o.x)o.xy=vec2(c,li);o.z+=exp(-max(d,0.)/(1.5*z))*li*.42;o.w=max(o.w,ss(1.7*z,.4,abs(d-.7*z))*(1.-c));}}
  float an=atan(q.y,q.x),pu=uIr.w*(1.+.10*(vn(vec2(cos(an),sin(an))*2.6+31.)-.5)+.05*(vn(vec2(cos(an),sin(an))*9.+7.)-.5))*ss(.0,.45,uPk.z),hp=ss(.5*px,-.5*px,(r-pu)*uIr.z);
  if(hp>.5||hp>o.x)o.xy=vec2(max(hp,o.x),2.);o.z+=exp(-max((r-pu)*uIr.z,0.)/(7.*z))*.55;return o*lid;}
void main(){
  ivec2 i=ivec2(gl_FragCoord.xy);vec2 p=vec2(gl_FragCoord.x,uR.y-gl_FragCoord.y)*(uS.x/uR.x),b=vec2(uC.x-(p.x-uHo.x)/uHo.w,uC.y+(p.y-uHo.y)/uHo.w);float px=uS.x/uR.x,wd=textureLod(uWd,p/uS,0.).r*uDesk,ro=0.;
  uvec4 w=texelFetch(uK,i,0);vec4 k=open4(w.x),t=open4(w.z),r=open4(w.w),a;vec2 f=unpackUnorm2x16(w.y);vec3 K=lin(k.rgb);float h=float(w.w>>16)/65535.,we=f.x*4.,cr=t.x,gf=t.y,al=t.w;
  // night comes to it by strokes, as it does to the lake
  if(uM<=0.){a=texelFetch(uA0,i,0);ro=texelFetch(uB0,i,0).r;a.rgb=lin(a.rgb);}else if(uM>=1.){a=texelFetch(uA1,i,0);ro=texelFetch(uB1,i,0).r;a.rgb=lin(a.rgb);}
  else{float n=dusk(des(b));vec4 y=texelFetch(uA0,i,0),z=texelFetch(uA1,i,0);a=vec4(mix(lin(y.rgb),lin(z.rgb),n),mix(y.a,z.a,n));ro=mix(texelFetch(uB0,i,0).r,texelFetch(uB1,i,0).r,uM);}
  vec3 T=a.rgb*mix(vec3(1.34,.78,.32),vec3(.62,.82,1.14),uN);
  // where the sun goes down, or the moon stands
  float so=length((b-mix(vec2(uC.x+50.*uU,uHz-4.*uU),moonAt(),uN))/uU);T+=mix(vec3(1.,.54,.15),vec3(.52,.70,1.),uN)*(exp(-so/58.)*.62+exp(-so/190.)*.26)*a.a;
  T*=1.-.66*ey(p,2.2).g;
  // the eye: what it throws on the cloth round it, and into the lake
  vec3 ec=mix(vec3(1.,.60,.20),vec3(.60,.78,1.08),uN);float e0=ey(p,0.).r,ha=eb(p,2.8)*.30+eb(p,4.2)*.55+eb(p,5.6)*.80;
  vec3 L=T*we+ec*(ha*.36*we+ro*(.50+.45*we))+(T*1.9+ec*ha)*cr*.72+ec*e0*.50*(.7+.6*gf);L*=1.-.84*wd;
  float sm;vec4 pk=prick(p,px,sm);if(sm>0.||pk.z>0.){L*=1.-.66*sm*(.62+.5*fb(rot(.35)*p*vec2(.007,.05)));L+=ec*pk.z*.52;K*=1.-.55*sm*(1.-al);h+=(pk.w*.035-pk.x*.05)*(1.-al);}
  L=L*mix(vec3(1.),vec3(.16,.24,.62),t.z*.92)*f.y+((T*1.2+ec*ha*.42)*r.x*1.1+vec3(.03,.075,.055)*r.y)*(1.-.6*wd);
  // what stands behind the holes is far away: it follows the glance only half, and it is there whole when the eye opens wide
  if(pk.x>0.){float d=length((p-mix(uHo.xy,uIr.xy,.5))/uIr.z),dk=ss(1.93,1.86,d),mm=ss(.36,.70,fb((p-uHo.xy)/uIr.z*.62+17.));
    vec2 v=(p-uHo.xy)/uIr.z;float br=ss(.50,.66,vn(vec2(v.x*.42+3.,v.y*2.6+vn(vec2(v.x*1.3,4.))*.9+uT*.01)))*ss(-1.7,1.2,v.y);
    vec3 sun=mix(mix(vec3(1.,.86,.50),vec3(1.,.56,.17),ss(.3,1.9,d)+.25*ss(-.4,1.9,v.y)),vec3(.66,.24,.055),br*.80),moon=vec3(.86,.94,1.)*(1.-.34*mm)*(1.-.25*ss(1.2,1.9,d)),be=mix(vec3(.86,.40,.10),vec3(.13,.20,.38),uN);
    vec3 X=pk.y>1.5?mix(be,mix(sun,moon,uN),dk):mix(vec3(1.,.80,.44),vec3(.74,.86,1.),uN)*pk.y;L=mix(L,X,pk.x);K=mix(K,vec3(0),pk.x);}
  float Lm=max(L.r,max(L.g,L.b)),s=Lm/(Lm+lum(K)*.55+1e-4);vec3 C=mix(K*(1.-.35*wd),L/.99,s);oC=vec4(pow(clamp(C,0.,1.),vec3(1./2.2)),0.);oM=vec4(h,.05,.5+.225*s,0.);
}
`;
ROOMS.gate = {
  frag: SCENE + BEHIND,
  assets: { uSky: [asset('dusk.webp')], uMoon: [asset('moon.webp')], uNear: [asset('near.webp'), { empty: [0, 0, 0, 0], mip: true }], uBoat: [asset('boat.webp'), { empty: [0, 0, 0, 0], mip: true }] },
  layers: Verso, fps: 8,
  light: { ab: [0.2, 0.3, 0.5], hz: [0.0012, 0.0008, 0.0004], hzN: [0.0006, 0.0009, 0.0014], am: [0.30, 0.25, 0.20], amN: [0.13, 0.17, 0.25], lamp: [1, 0.78, 0.48], lampN: [1, 0.64, 0.31], li: 0.95, liN: 1.0, lr: 185, lrN: 170, vg: 0.42, vgN: 0.5, rl: 1.2, ck: 0, cs: 0.55, gn: 1.0 },
};
/* What stands is worked out once for every place the page puts it; the water, and the eye when it moves, are painted, and all of it is put
   together again where one of them has changed */
function Verso(R, st, r) {
  const S = V.S, gl = R.gl, bank = Both(R, st, shade), through = R.prog('through', HEAD + PACK + THROUGH), cloth = R.prog('stretched', STRETCHED), eye = U.canvas(384, 384), before = U.canvas(384, 384), was = {};
  let ey = null, pp = null, kept = null, job = null, eyeOf = '', eyeAt = -1e9, askedAt = -1e9, E = null, L = 0, sized = '', desk = false, look = {}, here = 0, v = null;
  function read(now) {
    if (S.w + 'x' + S.h !== sized) { sized = S.w + 'x' + S.h; E = null; L = 0; askedAt = -1e9; } if (now - eyeAt < 60) return; eyeAt = now; was.key = EYEKEY(); const e = SEEN('#eye'), d = (e && e.dataset) || {}; look = { gaze: d.gaze, blink: d.blink, frame: +d.frame || 0, on: !!e, made: 1 };
    if (d.blink === 'drawing') { const q = V.find('#eye svg .iris')[0]; look.dots = ((q && q.getAttribute('d')) || '').split('M').length - 1; } if (now - askedAt < 110) return; askedAt = now; const l = SEEN('.gate-line'), b = e && e.getBoundingClientRect(), q = l && l.getBoundingClientRect(); desk = !!SEEN('#desk');
    if (b && b.width > 40) { const n = [b.left + b.width / 2, b.top + b.height / 2 + S.oy, b.width]; if (!E || n.some((x, i) => Math.abs(x - E[i]) > 0.6)) E = n; } if (q && q.width > 40 && Math.abs(q.bottom - 7 + S.oy - L) > 0.6) L = q.bottom - 7 + S.oy;
  }
  function plan(dt) {
    /* (on a phone the wood at the head belongs to what is playing: the label is on the cloth there, and gone where the desk writes) */
    if (eyeAt < 0) read(st.now || 0); const ph = S.phone || S.w < 760, lk = lakeValues(st, S), w0 = Math.min(860, Math.max(200, 0.62 * Math.min(S.w, S.h))), e = E || [S.w / 2, S.h * 0.46 + S.oy, w0], l = L || e[1] + w0 * 0.41, near = Math.max(0.6, (l - e[1]) / (lk.uHz - st.c.y)), side = e[2] * 1.7, sk = ph ? 0.66 : Math.max(0.8, S.h / 900), H = S.h + S.oy, ms = Math.max(st.u, S.w / 1440, lk.uHz / 606);
    const br = ph ? [13, S.w - 13, 92, H - 74] : [98, S.w - 58 * sk, 96, H - 74], off = e[2] / 2 + 92 * sk, u = e[2] / 24, g = LOOK[look.gaze] || [0, 0], lid = LID[look.blink] || LID.open, all = Math.PI * 9.6 / Math.pow(Math.max(2, Math.round(e[2] / 150)) * 1.5 / u, 2) * 0.34; here = V.hold ? +look.on : U.clamp(here + (look.on ? 1 : -1) * dt * 4);
    v = Object.assign(lk, {
      uMp: S.h > S.w * 1.15 ? [720 - 283 * st.u / ms, 612 - 126 * st.u / ms] : [437, 486], uFind: 0.5, uEb: [e[0] - side / 2, e[1] - side / 2, side, side], uHo: [e[0], e[1], l, near], uBr: br, uUp: [e[0] - off, e[0] + off, ph || desk ? 0 : 31 * sk, sk], uFs: 558 * st.u * near, uDesk: desk ? 1 : 0,
      uIr: [e[0] + g[0] * u, e[1] + g[1] * u, look.blink === 'closed' || !here ? 0 : u, look.gaze === 'narrow' ? 0.72 : look.gaze === 'dilated' ? 2.15 : 1.22], uLd: lid.slice(0, 4), uPk: [lid[4], Math.round(U.clamp(e[2] / 9.3, 36, 62)), (look.dots === undefined ? 1 : U.clamp(look.dots / all)) * here, look.frame], uWx: ph ? [S.w - 13, 132, 0] : [e[0] + off, 96, sk],
      'uSt[0]': ph ? [102, 150, desk ? 0 : 0.98, -0.04, 0, 0, 0, 0, S.w * 0.80, H - 190, 0.8, -0.25, 0, 0, 0, 0] : [e[0] + off * 0.50, 47, 1.0, 0.024, e[0] + off * 0.66, (br[3] + H) / 2 + 1, 0.86, -0.02, (e[0] + off + br[1]) / 2 + 8, 176 * sk, 1.12 * sk, -0.22, e[0] - off, H - 172 * sk, 0.86 * sk, 0.04],
    }); return v;
  }
  /* the eye is drawn when it has moved */
  function drawn() {
    const key = was.key + Math.round(v.uEb[2]) + (V.phi.open ? 1 : 0); if (key === eyeOf) return false; eyeOf = key; EYEMAP(eye, before, v.uEb[2] / 1.7, v.uEb[2], v.uFs); gl.activeTexture(gl.TEXTURE0);
    if (!ey) ey = R.G.tex(384, 384, { src: eye, mip: true }); else { gl.bindTexture(gl.TEXTURE_2D, ey); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, eye); gl.generateMipmap(gl.TEXTURE_2D); } return true;
  }
  function shade(t, l, T, n) { const p = R.on(r.p, t.f, T, n), u = R.pics(p, r.tex); R.bind(p, 'uEy', u, ey); R.set(p, v); R.set(p, { uDk: n }); R.patches(p, l); }
  function stretch(l, T) {
    if (!pp) { gl.activeTexture(gl.TEXTURE0); pp = R.G.tex(640, 320, { src: PAPERS(), mip: true }); } if (!kept) { gl.activeTexture(gl.TEXTURE0); const t = R.G.tex(R.w, R.h, { nearest: true, internal: gl.RGBA32UI, format: gl.RGBA_INTEGER, type: gl.UNSIGNED_INT }); kept = { t, f: R.G.fbo(t) }; }
    const p = R.on(cloth, kept.f, T); R.bind(p, 'uEy', 0, ey); R.bind(p, 'uPp', 1, pp); R.set(p, v); R.patches(p, l);
  }
  const place = () => [...v.uHo, v.uEb[2], ...v.uUp, ...v.uBr, v.uDesk].join(), iris = (add) => { const k = v.uIr[2] * 4.7; if (k) add(v.uIr[0] - k, v.uIr[1] - k, v.uIr[0] + k, v.uIr[1] + k); }, forget = () => { if (kept) { gl.deleteTexture(kept.t); gl.deleteFramebuffer(kept.f); kept = null; } };
  return {
    read, ready: () => through.there && cloth.there,
    leave(all) { bank.leave(all); forget(); v = null; job = null; here = 0; eyeOf = ''; eyeAt = askedAt = -1e9; for (const k in was) delete was[k]; },
    strips(add) { add(0, v.uHo[2] - 1, S.w, S.h); const k = v.uIr[2] * v.uIr[3] * 1.2; if (k) add(v.uIr[0] - k, v.uIr[1] - k, v.uIr[0] + k, v.uIr[1] + k); },
    moved(add) {
      const n = bank.turn(S.night), at = v && v.uPk.join() + v.uIr.join(), h = S.h, l = []; plan(st.dt); let all = n !== was.n; was.n = n; if (place() !== was.at) { was.at = place(); job = R.task([[0, 0, R.w, R.h]], 60); } if (at !== v.uPk.join() + v.uIr.join()) iris(add);
      if (drawn()) { const [x, y, w] = v.uEb, k = 80 * v.uUp[3]; add(x, y, x + w, y + w); add(x - k, v.uHo[2] - 1, x + w + k, h); R.rect(l, x - k, v.uHo[2] - 1, x + w + k, h); bank.lay(l, st.T, n); }
      if (job) { const q = R.share(job); if (q.length) { stretch(q, st.T); bank.lay(q, st.T, n); } if (job.over) { job = null; all = true; } } return all;
    },
    lay(t, l, T, anew, n) {
      if (!v) { plan(0); was.at = place(); } drawn(); if (anew > 2) stretch(l, T); if (anew && anew !== 2) bank.lay(l, T, n);
      const p = R.on(through, t.f, T, bank.n), u = bank.bind(p); R.bind(p, 'uK', u, kept.t); R.bind(p, 'uEy', u + 1, ey); R.set(p, v); R.patches(p, l);
    },
  };
}
