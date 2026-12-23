/* the φ. It is the only thing here that is not made of pixels: liquid metal, and what it shows is the page round it.
   Its body comes from its own outline: a membrane is stretched over the shape and blown up a little (the solution of
   the simplest equation there is), which gives a tube with a round back, thick where the stroke is thick, and flowing
   together where strokes meet. The light on it is the finished page, one bit and all, bent by that body. */
const METAL = HEAD + LIB + `
uniform sampler2D U,F;uniform vec2 RS,FC;uniform vec3 BX;uniform float NN,T,N,SM,PXS;uniform vec4 RP[5];uniform vec3 UM,INV;out vec4 O;
vec4 cub(float v){vec4 n=vec4(1.,2.,3.,4.)-v,s=n*n*n;float x=s.x,y=s.y-4.*s.x,z=s.z-4.*s.y+6.*s.x;return vec4(x,y,z,6.-x-y-z)/6.;}
float hgt(vec2 uv){vec2 sz=vec2(textureSize(U,0)),st=uv*sz-.5,f=fract(st);st-=f;vec4 xc=cub(f.x),yc=cub(f.y),c=st.xxyy+vec2(-.5,1.5).xyxy,s=vec4(xc.xz+xc.yw,yc.xz+yc.yw),o=(c+vec4(xc.yw,yc.yw)/s)/sz.xxyy;
  float a=texture(U,o.xz).r,b=texture(U,o.yz).r,d=texture(U,o.xw).r,e=texture(U,o.yw).r,sx=s.x/(s.x+s.y),sy=s.z/(s.z+s.w);return mix(mix(e,d,sx),mix(b,a,sx),sy);}
float f2(vec2 p){return vn(p)*.62+vn(p*2.03+9.)*.38;}
vec3 page(vec2 p,float lod){vec2 u=p/RS;u=1.-abs(mod(u,2.)-1.);return textureLod(F,u*FC,lod).rgb;}
void main(){
  vec2 fc=PXS>1.?(floor(gl_FragCoord.xy/PXS)+.5)*PXS:gl_FragCoord.xy,q=vec2(fc.x,NN-fc.y)/NN;float px=1./float(textureSize(U,0).x);if(PXS>1.&&texture(U,q).r<=0.)q=vec2(gl_FragCoord.x,NN-gl_FragCoord.y)/NN;
  if(texture(U,q).r+texture(U,q+px*2.).r+texture(U,q-px*2.).r+texture(U,q+vec2(2.,-2.)*px).r+texture(U,q+vec2(-2.,2.)*px).r<=0.){O=vec4(0.);return;}
  float e=px*1.05,u=hgt(q);vec2 g=vec2(hgt(q+vec2(e,0.))-hgt(q-vec2(e,0.)),hgt(q+vec2(0.,e))-hgt(q-vec2(0.,e)))/2.1;
  vec3 n=normalize(vec3(-g,sqrt(max(2.*u,0.))+1e-4));float nz0=n.z;
  /* it is liquid: slow swellings, and the rings that a passing hand leaves in it */
  vec2 w=vec2(q.x,q.y*.86)*6.6+vec2(T*.05,-T*.085);float h=.03;
  vec2 a=vec2(f2(w+vec2(h,0.))-f2(w-vec2(h,0.)),f2(w+vec2(0.,h))-f2(w-vec2(0.,h)))/(2.*h)*.27*SM;
  for(int i=0;i<5;i++){vec4 r=RP[i];if(r.w<=0.)continue;vec2 d=q-r.xy;float l=length(d)+1e-4,fr=r.z*.55,k=exp(-pow((l-fr)/.075,2.))*r.w*exp(-l*2.4);a+=d/l*cos((l-fr)*74.)*k*1.5;}
  n=normalize(vec3(n.xy-a*(.16+n.z),n.z));
  vec3 r=vec3(2.*n.z*n.xy,2.*n.z*n.z-1.);
  vec2 at=BX.xy+q*BX.z,p=at+r.xy/(abs(r.z)+.16)*(BX.z*.55+60.);
  float j=max(length(dFdx(p)),length(dFdy(p)))/RS.x*FC.x*float(textureSize(F,0).x);
  vec3 c=page(p,clamp(log2(max(j,1.))+.9,.6,6.5));
  float s=r.x*.60+r.y*.80,hz=exp(-pow(r.z/.17,2.));
  /* the room by day: a pale ceiling, one black line where it meets the floor, a floor that grows lighter towards us */
  float day=s<0.?.10+.90*ss(.02,.2,-s)-.30*ss(.55,1.,-s):.03+.60*ss(.10,.42,s)+.36*ss(.5,.9,s);day*=1.-.6*hz;
  vec3 dc=clamp((c-.5)*1.28+.55,0.,1.06)*day+UM*vec3(.9,1.3,1.)*(.62*(1.-day)*(.12+.88*ss(-.15,.75,r.x*.8-r.y*.25+.25*f2(w*.6+4.)-.12)));
  float w1=dot(r,vec3(-.4512,-.7019,.5515)),w2=dot(r,vec3(.5534,.3522,.7547)),w3=dot(r,vec3(-.2236,.8944,.3913));
  dc+=.9*ss(.95,.982,w1)+.7*ss(.972,.99,w2)+.6*ss(.97,.988,w3);
  dc=mix(vec3(.045,.035,.17),dc,ss(.03,.36,nz0));
  /* by night there is nothing to show but the few bits still held, the row of light when it comes, and what is left of it */
  float ng=s<0.?.02+.30*pow(ss(.05,.9,-s),1.6):.015+.10*ss(.3,1.,s);
  vec3 nc=c*vec3(1.5,1.5,1.35)*(.35+.9*ss(-.2,.7,abs(s)))+vec3(.60,.62,.86)*ng*(1.-.8*hz);
  nc+=vec3(.86,.86,1.)*(.95*ss(.962,.986,w1)+.35*ss(.975,.992,w3))+INV*(1.05*ss(.955,.985,w2)+.30*ss(.72,.97,w2)*ss(.1,.6,s));
  nc+=vec3(.42,.42,.62)*pow(1.-nz0,3.)*.75*ss(-.3,.5,-s);
  /* small, in the corner of a dark page, there is nothing near it to be seen in: it keeps a little light of its own */
  nc+=vec3(.36,.33,.70)*(1.-SM)*ss(.10,.85,nz0);
  O=vec4(clamp(mix(dc,nc,N),0.,1.),1.);
}`;

function chrome(V, G) {
  const gl = G.gl, U = V.u, S = V.S, n = 320, prog = G.prog(FULL, METAL), u = new Float32Array(n * n), ink = new Uint8Array(n * n);
  const tex = G.tex(n, n, { internal: gl.R16F, format: gl.RED, type: gl.FLOAT, data: u });
  const cv = U.canvas(8, 8), x = U.ctx(cv), rings = []; cv.className = 'phi'; V.front.appendChild(cv);
  let shape = null, list = new Int32Array(0), size = 0, box = { x: 0, y: 0, s: 1 }, ready = false, last = [0, 0, 0];
  /* the membrane: only what is inside the φ is worked on, and it starts from where it was */
  function swell() {
    const d = V.phi.path(); if (d === shape) return false; const fresh = shape === null; shape = d;
    const m = V.phi.mask(n, d), px = U.ctx(m, { willReadFrequently: true }).getImageData(0, 0, n, n).data, l = [];
    for (let i = n + 1; i < n * n - n - 1; i++) { if (px[i * 4 + 3] > 110) l.push(i); else u[i] = 0; }
    list = Int32Array.from(l); const L = list.length;
    for (let k = fresh || !ready ? 70 : 26; k--;) for (let q = 0; q < L; q++) { const i = list[q]; u[i] += 1.8 * ((u[i - 1] + u[i + 1] + u[i - n] + u[i + n] + 1) / 4 - u[i]); }
    for (let q = 0; q < L; q++) if (u[list[q]] < 0) u[list[q]] = 0;
    gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R16F, n, n, 0, gl.RED, gl.FLOAT, u); ready = L > 0; return true;
  }
  const cut = U.canvas(1, 1), rim = U.canvas(1, 1), pale = U.canvas(1, 1), kx = U.ctx(cut), rx = U.ctx(rim), lx = U.ctx(pale); let cutOf = null;
  function cutOut() {
    cutOf = shape; cut.width = cut.height = rim.width = rim.height = pale.width = pale.height = size; const k = size / 1090, w = Math.max(1, 0.0021 * size, 0.9 * (S.dpr || 1)); kx.setTransform(k, 0, 0, k, 45 * k, 90 * k); kx.fill(new Path2D(shape || ''));
    /* the shape less itself drawn in from every side */
    rx.drawImage(cut, 0, 0); rx.globalCompositeOperation = 'destination-in'; for (let i = 0; i < 8; i++) rx.drawImage(cut, w * Math.cos(i * Math.PI / 4), w * Math.sin(i * Math.PI / 4)); rx.globalCompositeOperation = 'source-out'; rx.drawImage(cut, 0, 0);
    lx.drawImage(rim, 0, 0); lx.globalCompositeOperation = 'source-in'; const p = lx.createLinearGradient(size * 0.15, size * 0.1, size * 0.85, size * 0.95); [[0, '#e6e4ff'], [0.5, '#a49cff'], [1, '#6a5cf0']].forEach(([t, v]) => p.addColorStop(t, v)); lx.fillStyle = p; lx.fillRect(0, 0, size, size);
    const g = rx.createLinearGradient(size * 0.15, size * 0.1, size * 0.85, size * 0.95); [[0, 0.42], [0.45, 0.72], [1, 0.95]].forEach(([t, v]) => g.addColorStop(t, 'rgba(14,8,96,' + v + ')')); rx.globalCompositeOperation = 'source-in'; rx.fillStyle = g; rx.fillRect(0, 0, size, size); rx.globalCompositeOperation = 'source-over';
  }
  return {
    canvas: cv, get rippling() { return rings.length > 0; },
    /* where it stands: the canvas is sized when it comes to rest and only carried while it travels */
    place(s, dpr, rest) {
      box = s; const want = Math.max(8, Math.min(1400, Math.round(s.s * dpr))); let again = false;
      if ((rest && want !== size) || !size) { size = want; cv.width = cv.height = size; cv.style.width = cv.style.height = size / dpr + 'px'; again = true; }
      const k = s.s / (size / dpr), r = (v) => (rest ? Math.round(v * dpr) / dpr : v); cv.style.transform = 'translate(' + r(s.x) + 'px,' + r(s.y) + 'px)' + (Math.abs(k - 1) > 1e-3 ? ' scale(' + k + ')' : ''); return again;
    },
    get size() { return size; }, swell,
    touch(p, now) { const X = (p.x - box.x) / box.s, Y = (p.y - box.y) / box.s; if (X < 0.16 || X > 0.84 || Y < 0.1 || Y > 0.98 || now - last[2] < 170 || Math.hypot(X - last[0], Y - last[1]) < 0.012) return; last = [X, Y, now]; rings.push([X, Y, now]); if (rings.length > 5) rings.shift(); },
    draw(src, page, o) {
      while (rings.length && o.now - rings[0][2] > 1900) rings.shift();
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, size, size); gl.disable(gl.DEPTH_TEST); prog.use(); const q = prog.u;
      G.bind(q.U, 0, tex); G.bind(q.F, 1, page.tex); gl.uniform2f(q.RS, S.w, S.h); gl.uniform2f(q.FC, page.cw / page.w, page.ch / page.h); gl.uniform3f(q.BX, box.x, box.y, box.s); gl.uniform1f(q.NN, size); gl.uniform1f(q.PXS, o.px || 1); gl.uniform1f(q.T, o.t); gl.uniform1f(q.N, o.n); gl.uniform1f(q.SM, U.lerp(0.45, 1, U.clamp((box.s - 60) / 300)));
      const R = new Float32Array(20); rings.forEach((r, i) => { const t = (o.now - r[2]) / 1000; R.set([r[0], r[1], t, Math.max(0, 1 - t / 1.9)], i * 4); }); gl.uniform4fv(q.RP, R); gl.uniform3fv(q.UM, o.um); gl.uniform3fv(q.INV, o.inv);
      G.full(); x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'copy'; x.drawImage(src, 0, src.height - size, size, size, 0, 0, size, size);
      /* the edge is the φ's own, exact at any size, and a line tells it from the page: darker away from the light */
      if (shape !== cutOf || size !== cut.width) cutOut(); x.globalCompositeOperation = 'destination-in'; x.drawImage(cut, 0, 0); x.globalCompositeOperation = 'source-over'; if (o.n < 1) { x.globalAlpha = 1 - o.n; x.drawImage(rim, 0, 0); x.globalAlpha = 1; }
      const small = U.clamp((200 - box.s) / 90); if (o.n > 0 && small > 0) { x.globalAlpha = 0.62 * o.n * small; x.drawImage(pale, 0, 0); x.globalAlpha = 1; }
    },
  };
}
