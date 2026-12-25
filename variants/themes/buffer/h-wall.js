/* the wall. Its lines are kept in a net of wires, with a small ring hung on every crossing; a ring that leans one way is a
   one, the other way a nought, eight above one another to a letter. The net begins under the hand, where a ring is as
   large as a coin, and goes back until it is dust. The nearest rows are the ones that are read: whichever line is pointed
   at is set into them, letter by letter, and so is every letter that is typed. In between, now and then, two wires carry
   half a current each, and where they cross one ring is asked what it is. */
const NET = `
uniform vec3 O,EX,EY,EN;uniform vec4 GD;uniform float TT;
/* GD spacing, radius of a ring, its thickness, how far the two wires lie apart */
vec3 knot(float i,float j){return O+(i*EX+j*EY)*GD.x+EN*(7.*sin(i*.31+j*.17+TT*.35)+5.*sin(j*.42-i*.11+TT*.22))*GD.x/60.;}
`;
const CORE_V = HEAD + LIB + SPACE + NET + `
layout(location=0) in vec2 at;layout(location=1) in uint ID;uniform sampler2D DT;uniform int NI,TILE;
out vec3 vN;out vec4 vI;
void main(){int id=int(ID),i=id%NI,j=id/NI;vec4 d=texelFetch(DT,ivec2(i,j),0);vec3 c=knot(float(i),float(j)),p,n;
  if(TILE==1){p=c+((at.x-.5)*EX+(at.y-.5)*EY)*GD.x*1.002-EN*GD.y*1.25;n=EN;}
  else{float al=at.x*6.28318,be=at.y*6.28318,w=.7854-d.r*1.5708;vec3 A=cos(w)*EX+sin(w)*EY,B=-sin(w)*EX+cos(w)*EY,r=cos(al)*EN+sin(al)*B;float sq=1./max(abs(cos(be)),abs(sin(be)));sq=mix(1.,sq,.55);
    p=c+r*(GD.y+GD.z*cos(be)*sq)+A*GD.z*1.35*sin(be)*sq;n=r*cos(be)+A*sin(be);}
  vN=n;gl_Position=seen(p);vI=vec4(1500./(1500.-p.z),d.g,d.b,hi(ivec2(i,j)));}`;
const WIRE_V = HEAD + LIB + SPACE + NET + `
layout(location=0) in vec2 at;uniform int ALONG;uniform vec2 NN,HOT;
out vec3 vN;out vec4 vI;
void main(){float k=float(gl_InstanceID),u=mix(-9.,(ALONG==0?NN.x:NN.y)+8.,at.x),b=(at.y*2.-1.)*1.5708;vec3 o=ALONG==0?EY:EX,c=ALONG==0?knot(u,k):knot(k,u);float hot=ALONG==0?step(abs(k-HOT.y),.1):step(abs(k-HOT.x),.1);
  vec3 n=cos(b)*EN+sin(b)*o,p=c+EN*(ALONG==0?GD.w:-GD.w)+n*GD.z*.26*(1.+1.1*hot);vN=n;gl_Position=seen(p);vI=vec4(1500./(1500.-p.z),hot,u,-1.);}`;
const CORE_F = HEAD + LIB + LIGHT + OUTS + `
in vec3 vN;in vec4 vI;uniform int WHAT;uniform float FADE,TT;
void main(){vec2 l=light(vN,3);float s=vI.x,far=ss(1.10,.42,s),lv=1.1+3.7*far,c=FADE*(1.-.93*ss(.98,.50,s));if(s>3.6||s<=0.)discard;
  if(WHAT==2){Z=vec4(.99,.40,.12+lv/8.*.6,.1*far);K=vec4(0.,0.,0.,1.);return;}
  if(WHAT==1){float run=step(.42,fract(vI.z*.5-TT*2.2));Z=vec4(mix(.35+.65*l.x,run,vI.y)*c,mix(.10+.5*l.y,run,vI.y)*c,lv/8.,.5*far);K=vec4(vI.y>.5?0.:.9,0.,0.,1.);return;}
  if(vI.y>.5){Z=vec4(.99,1.,lv/8.*.8,0.);K=vec4(0.,1.-.86*l.x,0.,1.);return;}
  Z=vec4(clamp(l.x*1.02+.04,0.,1.)*c,clamp(l.y*1.15+.03,0.,1.)*c,lv/8.,.62*far);K=vec4(.05,vI.z,0.,1.);}`;
function wall(E) {
  const { G, S, U } = E, gl = G.gl, core = G.prog(CORE_V, CORE_F), wire = G.prog(WIRE_V, CORE_F), NI = 62, NJ = 40, N = NI * NJ, torus = grid(gl, 15, 7, N), strip = grid(gl, 60, 4), tile = grid(gl, 1, 1, N), tex = G.tex(NI, NJ, { nearest: true }), data = new Uint8Array(N * 4), ang = new Float32Array(N), hold = new Uint8Array(N), lit = new Uint8Array(N), seen = new Uint16Array(N);
  core.va = tile.va; wire.va = strip.va; let key = '', said = '', reg = '', want = '', typed = '', tell = false, head = 0, hot = [-9, -9], hotT = 0, asked = 0, was = 0, tick = -1, lines = [], first = true, turning = true; const due = asks(S);
  /* letter k of band b */
  const set = (b, k, ch, on) => { for (let q = 0; q < 8; q++) { const at = (b * 8 + 7 - q) * NI + k, w = ch ? (ch >> (7 - q)) & 1 : 0; if (at >= N || k >= NI) continue; if (hold[at] !== w) { hold[at] = w; turning = true; } lit[at] = on ? 1 : 0; } };
  function store(L) {
    const k = L.length + (L[0] ? L[0].textContent : ''); if (k === key) return; key = k; const b = UTF.encode(L.map((e) => e.textContent.trim()).join(' / ')); for (let i = 0; i < NI * 4; i++) set(1 + Math.floor(i / NI), i % NI, b[i % Math.max(1, b.length)], false);
    if (!said && L[0]) said = L[0].textContent.trim();
  }
  /* the letters of the nearest rows go in one after the other, one for each held drawing */
  function letters() {
    if (want !== reg) { const a = UTF.encode(reg), b = UTF.encode(want); let i = 0; while (i < a.length && i < b.length && a[i] === b[i]) i++; head = typed ? Math.min(head, i) : 0; reg = want; }
    const R = UTF.encode(reg); for (let q = 0; q < (V.hold ? NI : typed ? 3 : 1) && head < NI; q++) { set(0, head, R[head] || 0, tell && head < R.length); head++; } if (!tell) for (let k = 0; k < NI; k++) set(0, k, k < head ? R[k] : 0, false);
  }
  return {
    words: 34, live: () => turning || head < NI || want !== reg,
    progs: [core, wire],
    read(now) {
      if (!due(now)) return; const L = V.find('#lines li.line .line-text'), box = V.find('#line')[0], over = V.find('#lines li.line').find((e) => e.classList.contains('fwd') || e.matches(':hover')); store(L);
      /* what stands in the nearest rows */
      typed = box && box.value ? box.value : ''; want = typed || (over ? over.textContent.trim() : said); tell = !!(typed || over);
      /* (how far a line has come out of the fog is said by the item it stands in: its place is cleared as it comes, and given back as it goes) */
      lines = L.slice(0, 14).map((e) => { const r = e.getBoundingClientRect(), o = e.parentNode.style.opacity; return { left: r.left, top: r.top + S.oy, width: r.width, height: r.height, k: r.width > 4 && r.bottom > 0 && r.top < S.h ? U.clamp(+getComputedStyle(e).opacity * (o === '' ? 1 : +o) * 3) : 0 }; }).filter((r) => r.k > 0);
    },
    quiet(add) { lines.forEach((r) => add(r, r.k * U.clamp(S.secK * 1.6), 5, 46, 7)); },
    draw() {
      const dt = Math.min(0.2, (E.now - was) / 1000 || 0); was = E.now; if (tick !== E.step || E.frozen) { tick = E.step; letters(); }
      /* half a current in each of two wires */
      hotT -= dt; if (hotT <= 0 && !E.frozen) { hotT = 2.6 + 2.2 * pick(E.step, 3); hot = [Math.floor(pick(E.step, 1) * 13), Math.floor(8 + pick(E.step, 2) * 14)]; } asked = hotT > 1.1 ? 1 : 0;
      if (turning) { turning = false; const k = first || V.hold ? 1 : part(0.42, dt); first = false; for (let i = 0; i < N; i++) { const w = hold[i]; if (ang[i] === w) continue; ang[i] += (w - ang[i]) * k; if (Math.abs(w - ang[i]) < 0.04) ang[i] = w; else turning = true; } }
      const mark = asked ? hot[1] * NI + hot[0] : -1; let n = 0, differ = false; for (let i = 0; i < N; i++) { const a = ang[i] * 255, l = lit[i] || i === mark ? 255 : 0; if (data[i * 4] !== (a | 0) || data[i * 4 + 1] !== l) { data[i * 4] = a; data[i * 4 + 1] = l; differ = true; } if (l && i < NI * 32) seen[n++] = i; }
      if (differ) { gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, NI, NJ, gl.RGBA, gl.UNSIGNED_BYTE, data); }
      const ph = S.phone || S.tall, y = (ph ? 30 : 37) * Math.PI / 180 + (E.lean[0] / S.w - 0.5) * 0.07 + 0.012 * Math.sin(E.t * 0.2), f = (ph ? 40 : 33) * Math.PI / 180 + (E.lean[1] / S.h - 0.5) * 0.06, k = ph ? 0.62 : Math.max(0.8, S.h / 900), g = 62 * k, X = [Math.cos(y), 0, -Math.sin(y)], Y = [-Math.sin(f) * Math.sin(y), -Math.cos(f), -Math.sin(f) * Math.cos(y)], O = [ph ? S.w * 0.16 : S.w * 0.5 - 345 * k, ph ? S.h * 0.74 : S.h * 0.5 + 250 * k, ph ? 470 : 720];
      const put = (u, w) => { gl.uniform2f(u.R, S.w, S.h); gl.uniform3fv(u.SUN, E.sun); gl.uniform1f(u.TT, E.t); gl.uniform1f(u.FADE, 1); gl.uniform3fv(u.EX, X); gl.uniform3fv(u.EY, Y); gl.uniform3f(u.EN, Math.cos(f) * Math.sin(y), -Math.sin(f), Math.cos(f) * Math.cos(y)); gl.uniform3fv(u.O, O); gl.uniform4f(u.GD, g, g * 0.40, g * 0.125, g * 0.05); gl.uniform1i(u.WHAT, w); };
      let u = (wire.use(), wire.u); put(u, 1); gl.uniform2f(u.NN, NI, NJ); gl.uniform2f(u.HOT, asked ? hot[0] : -9, asked ? hot[1] : -9); gl.uniform1i(u.ALONG, 0); strip.draw(NJ); gl.uniform1i(u.ALONG, 1); strip.draw(NI);
      u = (core.use(), core.u); put(u, 2); G.bind(u.DT, 0, tex); gl.uniform1i(u.NI, NI); gl.uniform1i(u.TILE, 1); tile.only(seen, n); put(u, 0); gl.uniform1i(u.TILE, 0);
      /* the rings that can be seen from here: most of the net lies beside the page */
      const e = g * 0.85, far = e / 1500; n = 0; for (let j = 0, i = 0; j < NJ; j++) for (let q = 0; q < NI; q++, i++) { const w = 1 - (O[2] + (q * X[2] + j * Y[2]) * g) / 1500 + far; if (w > 0.27 && Math.abs(O[0] + (q * X[0] + j * Y[0]) * g - S.w / 2) - e < S.w / 2 * w && Math.abs(O[1] + j * Y[1] * g - S.h / 2) - e < S.h / 2 * w) seen[n++] = i; }
      torus.only(seen, n);
    },
  };
}
