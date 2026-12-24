/* the gate. To whoever has no key a memory is noise, every bit of it as likely as any other. This page is that noise from
   edge to edge, and somebody looks out of it: its rows draw back, and what they leave free has the shape of an eye. The
   rows are its lids; each comes and goes in its own time. What looks is a ring buffer, seen from the front: tracks that
   turn, a head that writes (its cell is lit) and one that goes round and reads. A letter that is typed is written into
   the next sector: never which letter, only that there was one. A word that is wrong is flushed from the head round; the
   right one fills the ring. The pupil is where nothing is stored. There is another figure in the noise: its rows run one
   way, and within that figure they run the other. Held still it cannot be found; moving it stands there. */
const NOISE = HEAD + LIB + OUTS + `
uniform float CELL,LOW,STEP,ROWH,DESK;uniform vec2 R;uniform vec4 EYE,IR,RING,FL;uniform vec3 ROW[72];
/* EYE the middle of the eye, half its breadth, how high it is at most   ROW for every row of blocks how far it leaves the eye open (the upper lid: 0 shut,
   1 open; the lower), and whether it knows of an eye   IR where the ring stands from the middle, its outer edge, the pupil's   RING how far it has turned,
   how many sectors are written, the first of them, how many bits are missing   FL how far it is flushed (-1 not at all), whether the cell to be written is
   lit, where the head that reads stands   DESK the page is given over   LOW how many half steps one of these texels is wide */
float box(vec2 p,vec2 s){vec2 d=abs(p)-s;return max(d.x,d.y);}
void main(){
  vec2 g=gl_FragCoord.xy*LOW,p=g*CELL,e=p-EYE.xy;float W=EYE.z,k=W/390.,B=4.*CELL;ivec2 f=ivec2(g);
  int row=int(floor(p.y/ROWH));vec3 L=ROW[clamp(row-int(floor(EYE.y/ROWH))+40,0,71)];vec2 b=(floor(p/B)+.5)*B-EYE.xy;
  /* the lids are cut by whole blocks, and now and then one of their rows has slipped. The inner corner is on the left; the upper lid is highest near it,
     the lower one hangs lowest towards the outer corner, and that corner stands a little higher */
  float h=hj(ivec3(row,int(STEP*.34),17)),sl=h>.93?3.*B:h>.80?B:h<.05?-3.*B:h<.16?-B:0.,X=(b.x+sl)/W,Y=(float(row)+.5)*ROWH-EYE.y,c1=max(0.,1.-X*X);
  float base=W*(-.040*X-.32*max(X-1.,0.)+.10*max(-1.-X,0.)),vu=X+.13*c1,vl=X-.16*c1,cu=pow(max(0.,1.-vu*vu),1.06),cl=pow(max(0.,1.-vl*vl),1.22);
  float yl=base+L.y*.325*W*cl,yu=mix(yl,base-.50*W*cu,L.x),nook=abs(Y-base-.012*W);bool duct=X<-.93&&X>-1.105&&nook<.017*W&&L.x>.3;
  if(!(abs(X)<1.&&Y>yu&&Y<yl)&&!duct){
    /* the noise. Close to the eye it is fine, and coarser the further away; along the lids it lies thick, and over the upper one there is a fold */
    float du=yu-Y,dl=Y-yl,tu=k*(8.+20.*cu),tl=k*(3.+7.*cl),edge=(X>0.?ss(1.21,1.07,X):ss(1.17,1.06,-X))*L.z;
    float line=edge*max(step(0.,du)*ss(tu+13.*k,tu,du),step(0.,dl)*step(0.,yl-yu+1.)*ss(tl+9.*k,tl,dl));if(X<-.9&&X>-1.16)line=max(line,edge*ss(.034*W,.022*W,nook));
    float fo=k*(44.+30.*cu)*(.35+.65*min(L.x,1.)),fold=ss(12.*k,5.*k,abs(du-fo))*ss(.98,.80,abs(X+.03))*step(.2,L.x)*L.z,lid=step(0.,du)*step(du,fo)*ss(1.,.8,abs(X))*L.z;
    vec2 b4=(floor(p/(4.*B))+.5)*4.*B-EYE.xy;float d=length(b4/vec2(W*1.22,max(W*.86,R.y*.30))),far=ss(1.,2.5,d);int lv=int(floor(far*2.1+.85*hj(ivec3(f>>4,5))*ss(1.,1.3,d)));
    /* the other figure: a ring round the eye, and a stem through all of the page */
    vec2 q=b/k;float ring=abs(length(q/vec2(486.,318.))-1.)*400.,stem=max(abs(q.x)-38.,abs(q.y-24.)-430.);
    int go=(int(STEP)*(min(ring-44.,stem)<0.?1:-1))>>lv;ivec2 c=(f>>2)>>lv,at=ivec2(c.x+go,c.y+977*lv);
    float many=mix(.47+.17*lid,.36,far);many=mix(many,.05,fold);many=mix(many,.975,line);
    /* the page is given over. What was noise is put in order, each row in its own time: all that was set in it lies at its two ends, and what that leaves
       free is an eye, wide open, seen from inside. Now and then a bit that had been left behind sets out for its end */
    if(hj(ivec3(row,7,41))<DESK*1.03-.02){
      bool right=p.x>R.x*.5;float u=right?R.x-p.x:p.x,v=abs(p.y/R.y*2.-1.);int o=right?1:0,cu=int(floor(u/B));
      float r=hj(ivec3(row,o,53)),run=floor((R.x*(.012+.225*pow(v,2.3))+min(R.x*.075,96.)*r*r*(.35+.65*v)+B)/B),half_=floor(R.x*.5/B);
      float g=hj(ivec3(row,o,61)),T=fract(STEP*(.0035+.003*g)+g*7.),way=floor(mix(half_*(.25+.75*hj(ivec3(row,o,67))),run,min(1.,T*1.6)));
      bool in_=float(cu)<run,out_=!in_&&g<.30&&T<.625&&float(cu)==way,last=in_&&float(cu)>=run-1.&&g>.55;
      if(!in_&&!out_)discard;if(p.y-float(row)*ROWH<CELL)discard;
      bool lemon=out_&&g<.035;Z=vec4(.995,lemon?1.:.55+.40*hj(ivec3(row,cu,71)),.3/8.,0.);K=vec4(last||(out_&&g>.2)?1.:0.,lemon?1.:0.,.8,1.);return;}
    if(hi(at)>many)discard;
    float g=hi(at+ivec2(0,77));Z=vec4(.995,mix(.30+.65*g,.96,line),(2.05+float(lv))/8.,.04*far);K=vec4(step(mix(.93,.42,line),hi(at+ivec2(0,191))),0.,.72*line,1.);return;}
  /* the white of it is the page; in its corners, and where the lid throws its shadow, a little is written */
  float top=e.y-yu,side=ss(.62,1.02,length(e/vec2(W,EYE.w))),ink=max(.42*ss(40.*k,0.,top),.46*side),lit=.035+.30*side;vec4 K_=vec4(0.,0.,.5,1.);if(duct){ink=0.;lit=0.;}
  vec2 q=e-IR.xy;float rr=length(q),px=max(CELL,k),gw=max(.55*CELL,1.1*k),T=W<240.?6.:8.;
  if(rr<IR.z+11.*k){
    float a=atan(q.y,q.x)*32./6.28318,s=mod(a+RING.x,32.),i=floor(s),fs=s-i,tw=(IR.z-IR.w)/T,tk=(IR.z-rr)/tw,ft=fract(tk),arc=rr*.19635,across=min(ft,1.-ft)*tw;int t=int(floor(tk)),I=int(i);
    if(rr<IR.w){
      /* nothing is here */
      ink=1.;lit=0.;K_=vec4(1.,0.,1.,1.);if(box(q-vec2(.40,-.36)*IR.w,vec2(6.5*k))<0.){lit=1.;K_=vec4(0.,1.,1.,1.);}else if(box(q-vec2(-.34,.38)*IR.w,vec2(3.*px))<0.){ink=0.;lit=.9;K_=vec4(0.,0.,1.,1.);}
    }else if(rr<IR.z){
      /* what was in it before: long runs and short ones */
      float n=hi(ivec2(I,t*5+1)),cut=n<.34?1.:n<.64||arc<26.?2.:4.,co=floor(fs*cut),fc=fract(fs*cut),bit=step(.32,hi(ivec2(I*5+int(co),t*7+3)))*step(RING.w,hi(ivec2(I*3+int(co),t+61)));
      float in_=step(gw,min(min(fc,1.-fc)*arc/cut,across)),dark=.62*ss(74.*k,0.,top);ink=max(bit*in_,.10+dark);lit=bit*in_*.86;K_=vec4(0.,0.,1.,1.);
      /* the sector that is being read */
      if(mod(a-FL.z,32.)<1.){ink=max(bit*in_,.12);lit=bit*in_;K_.r=1.;}
      /* what is written now, and the cell that is next */
      float was=mod(i-RING.z+64.,32.);bool full=was<RING.y-.01;
      if(full||(FL.y>.5&&RING.y<31.5&&abs(was-RING.y)<.5)){
        float C=arc<15.?2.:3.,c3=floor(fs*C),f3=fract(fs*C),on=(full?step(.46,hi(ivec2(I*3+int(c3),t+140))):1.)*step(gw*1.15,min(min(f3,1.-f3)*arc/C,across));
        ink=1.;lit=max(.62,on);K_=vec4(0.,on,1.,1.);if(min(fs,1.-fs)*arc<gw*.9){ink=0.;lit=0.;}
      }
      if(FL.x>=0.){float de=mod(RING.x-s+64.,32.);if(de<FL.x){if(de>FL.x-1.8){ink=1.;lit=1.;K_=vec4(0.,step(gw,across),1.,1.);}else{ink=.05+dark;lit=.04;K_=vec4(0.,0.,1.,1.);}}}
      if(rr-IR.w<2.*px||IR.z-rr<2.*px){ink=1.;lit=.9;K_=vec4(1.,0.,1.,1.);}
    }else{float o=(rr-IR.z)/(11.*k);if(o<.28){ink=1.;lit=.95;K_=vec4(.75,0.,1.,1.);}else{ink=max(ink,.62*(1.-o));lit=max(lit,.4*(1.-o));}}
  }
  /* the two heads, at the outer edge */
  float ra=(FL.z+.5)*.19635,w=box(q-vec2(IR.z+9.*k,0.),vec2(13.,11.)*k),v=box(q-(IR.z+8.*k)*vec2(cos(ra),sin(ra)),vec2(8.*k));
  if(w<2.*px){ink=0.;lit=0.;K_=vec4(0.,0.,1.,1.);if(w<0.){ink=1.;lit=.95;K_.r=1.;if(box(q-vec2(IR.z+9.*k,0.),vec2(5.*k))<0.){lit=1.;K_=vec4(0.,1.,1.,1.);}}}
  else if(v<2.*px){ink=0.;lit=0.;K_=vec4(0.,0.,1.,1.);if(v<0.&&v>-5.*k){ink=1.;lit=.95;K_.r=1.;}}
  /* in all of this page the eye is what does not slip */
  Z=vec4(clamp(ink,0.,1.),clamp(lit,0.,1.),.25/8.,0.);K=vec4(K_.rgb,.5);}`;
function gate(E) {
  const { G, S, U } = E, gl = G.gl, prog = G.prog(FULL, NOISE), N = 72, rows = new Float32Array(3 * N), mod = (v) => ((v % 32) + 32) % 32, due = asks(S);
  let step = 0, desk = 0, was = 0, tick = -1, age = 0, high = 1, look = [0, 0], pupil = 1, turn = 5.5, first = 0, shown = 0, bare = 0, flush = -1, wrong = 0, moving = false, lines = [];
  return {
    progs: [prog],
    live: () => moving, key: (s) => [E.common(s), V.gate.step(), V.gate.letters(), V.gate.there(), V.gate.wide()].join(),
    /* the lines to write on: where they are, whether one of them is being written on, and how many letters stand on it */
    read(now) {
      if (due(now)) lines = V.find('.gate-line').map((e) => { const r = e.getBoundingClientRect(), a = e.querySelector('.marks'), b = e.querySelector('.mirror'); return { left: r.left, top: r.top + S.oy, width: r.width, height: r.height, on: e.contains(e.getRootNode().activeElement), n: a ? a.childElementCount : b ? b.textContent.length : 0 }; });
    },
    /* before the eye the page keeps itself clear; once the desk is there, its words are as anywhere else */
    get words() { return desk > 0.5 ? 44 : 0; },
    quiet(add) { if (desk < 0.5) lines.forEach((r) => { if (r.width) add({ left: r.left - 10, top: r.top, width: r.width + 20, height: r.height }, 1, 6, 22, 5); }); },
    draw() {
      const now = V.hold || E.frozen, dt = Math.min(0.3, (E.now - was) / 1000 || 0), held = E.frozen || E.step !== tick, at = V.gate.at(), W = at.a, st = V.gate.step(), here = V.gate.there() && (st === 'one' || st === 'opening'); was = E.now; tick = E.step; age = here ? age + dt : 0; moving = false;
      /* v goes towards q, with every held drawing a share of the way; e is so near that it has come */
      const go = (v, q, a, e) => { if (now || Math.abs(q - v) < e) return q; moving = true; return v + (q - v) * part(a, dt); };
      if (!E.frozen && held && E.step % 2 === 0) step++; desk = go(desk, st === 'desk' ? 1 : 0, 0.12, 1e-3);
      /* the lids. A blink runs through the rows at once; when the eye comes for the first time, and when it goes, they take their time */
      const to = !here ? [0, 0.7] : E.frozen ? [1, 1] : V.gate.lids(), lid = to[0] < 0.01 ? [0, 0.7] : to, p = now ? 1 : !here ? 0.24 : age < 2.6 ? 0.17 : 0.74;
      if (held) for (let i = 0; i < N; i++) if (pick(i + 100, E.step) < p) { rows[3 * i] = lid[0]; rows[3 * i + 1] = lid[1]; rows[3 * i + 2] = here ? 1 : 0; } high = go(high, Math.max(1, lid[0]), 0.5, 1e-3);
      /* where it looks, and how wide its pupil is */
      const g = E.frozen ? [0, 0, 0, 0] : V.gate.gaze(), q = [U.clamp(g[0] * 0.19 + g[2] * 0.22, -0.32, 0.32) * W, U.clamp(g[1] * 0.08 + g[3] * 0.10, -0.12, 0.13) * W], how = V.gate.wide(), wide = how === 'narrow' ? 0.64 : how === 'dilated' || st === 'opening' ? 1.5 : 1;
      look = look.map((v, i) => go(v, q[i], 0.6, 0.25)); pupil = go(pupil, wide, 0.45, 2e-3);
      /* the word: a sector for a letter; the ring stands still at the next one while it is being written */
      const line = V.find('#one')[0], n = st === 'opening' ? 32 : st === 'one' ? Math.min(30, V.gate.letters()) : 0, on = !!line && line.contains(line.getRootNode().activeElement);
      if (V.gate.wrong() && !wrong && shown) wrong = 1;
      if (wrong) { if (held) wrong++; if (wrong > 4 && lid[0] > 0.3) { flush = now ? 40 : Math.max(0, flush) + 34.8 * dt; moving = true; } if (flush > 34) { wrong = 0; flush = -1; shown = 0; bare = 1; } }
      else if (held && shown !== n) { if (!shown) first = Math.floor(turn); shown = now ? n : n > shown ? Math.min(n, shown + (n > 30 ? 4 : 1)) : shown - 1; }
      if (bare > 0) { bare = now ? 0 : Math.max(0, bare - 0.72 * dt); moving = moving || bare > 0; } if (shown && !wrong) turn = go(turn, first + shown + 0.5, 0.5, 2e-3); else if (!now) turn += dt * 0.5;
      const u = (prog.use(), prog.u), rh = 4 * E.fine * Math.max(1, Math.ceil(W * 0.0175 / (4 * E.fine))), beat = Math.floor(E.step / 6);
      gl.disable(gl.DEPTH_TEST); gl.uniform2f(u.R, S.w, S.h); gl.uniform1f(u.CELL, E.fine); gl.uniform1f(u.LOW, 1 << E.low); gl.uniform1f(u.STEP, step); gl.uniform1f(u.ROWH, rh); gl.uniform1f(u.DESK, desk); gl.uniform4f(u.EYE, at.cx, at.cy, W, W * 0.46 * high); gl.uniform3fv(u.ROW, rows);
      gl.uniform4f(u.IR, Math.round(look[0]), Math.round(look[1]), W * 0.385, W * 0.138 * pupil); gl.uniform4f(u.RING, mod(turn), shown, mod(shown ? first : Math.floor(turn)), bare); gl.uniform4f(u.FL, flush, on && !wrong && (E.frozen || beat % 2 === 0) ? 1 : 0, E.frozen ? 13 : mod(13 - beat), 0); G.full(); gl.enable(gl.DEPTH_TEST);
    },
    /* a line to write on: the corners of a frame, and between them a row of bits that is noise like the page. Each
       letter that is written settles eight of them, from the middle outwards */
    marks(m) {
      if (S.route !== 'gate' || desk > 0.5) return; const c = E.cell;
      lines.forEach((r) => {
        if (r.width < 20 || r.height < 10) return; const x0 = Math.round(r.left / c) - 5, x1 = Math.round((r.left + r.width) / c) + 5, y0 = Math.round(r.top / c), y1 = Math.round((r.top + r.height) / c), k = r.on ? 'blue' : 'black', q = r.on ? 6 : 4;
        [[x0, 1], [x1, -1]].forEach(([x, s]) => { [[y0, 1], [y1, -1]].forEach(([y, t]) => { m.r(k, s > 0 ? x : x - q, t > 0 ? y : y - 1, q, 1); m.r(k, s > 0 ? x : x - 1, t > 0 ? y : y - q, 1, q); }); });
        const mid = Math.floor((x1 - x0 - 12) / 4), y = y1 - 4;
        for (let i = -mid; i <= mid; i++) { const x = Math.round((x0 + x1) / 2) + i * 2, set = Math.abs(i + 0.5) < r.n * 4, up = !E.frozen && pick(i, Math.floor(E.step / 5) + 40) > 0.5 ? 1 : 0; if (set) m.r('blue', x, y - 1, 2, 2); else m.r(k, x, y - up, 1, 1); }
      });
    },
  };
}
