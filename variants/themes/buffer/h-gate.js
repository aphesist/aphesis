/* the gate. To whoever has no key a memory is noise, every bit of it as likely as any other. This page is that noise from
   edge to edge, and somebody looks out of it: its rows draw back, and what they leave free has the shape of an eye. The
   rows are its lids; each comes and goes in its own time. What looks is a ring buffer, seen from the front: eight tracks
   that turn, a head that writes (its cell is lit) and one that goes round and reads. A letter that is typed is written
   into the next sector, never which letter, only that there was one. A word that is wrong is flushed from the head round;
   the right one fills the ring. The pupil is where nothing is stored. There is another figure in the noise: its rows run
   one way, and within that figure they run the other. Held still it cannot be found; moving it stands there. */
const NOISE = HEAD + LIB + OUTS + `
uniform float CELL,STEP,ROWH,DESK;uniform vec2 R;uniform vec3 EYE;uniform vec2 ROW[72];uniform vec4 IR,RING,FL;
/* EYE the middle of the eye, half its breadth   ROW for every row of blocks how far it leaves the eye open: the upper lid (0 shut, 1 open), the lower
   IR where the ring stands from the middle, its outer edge, the pupil's   RING how far it has turned, how many sectors are written, the first of them, how
   many bits are missing   FL how far it is flushed (-1 not at all), whether the cell to be written is lit, where the head that reads stands   DESK the page is given over */
float up(float u){return pow(max(0.,1.-u*u),1.10);}
float lo(float u){return pow(max(0.,1.-u*u),1.24);}
float box(vec2 p,vec2 s){vec2 d=abs(p)-s;return max(d.x,d.y);}
void main(){
  vec2 p=gl_FragCoord.xy*CELL,e=p-EYE.xy;float W=EYE.z,k=W/390.,B=4.*CELL;ivec2 f=ivec2(gl_FragCoord.xy);
  int row=int(floor(p.y/ROWH)),r=clamp(row-int(floor(EYE.y/ROWH))+40,0,71);vec2 L=ROW[r];
  /* the lids are cut by whole blocks, and now and then one of their rows has slipped */
  float h=hj(ivec3(row,int(STEP*.34),17)),sl=h>.93?3.*B:h>.80?B:h<.05?-3.*B:h<.16?-B:0.,X=(floor(p.x/B)+.5)*B-EYE.x+sl,Y=(float(row)+.5)*ROWH-EYE.y,u=abs(X)/W;
  float yl=L.y*.33*W*lo(u),yu=mix(yl,-.50*W*up(u),L.x);
  if(!(u<1.&&Y>yu&&Y<yl)){
    /* the noise. Close to the eye it is fine, and coarser the further away; along the lids it lies thick, and over the upper one there is a fold */
    float c1=max(1.-u*u,0.),du=yu-Y,dl=Y-yl,tu=k*(7.+19.*c1),tl=k*(3.+6.*c1),edge=ss(1.10,.97,u);
    float line=edge*max(step(0.,du)*ss(tu+13.*k,tu,du),step(0.,dl)*step(0.,yl-yu+1.)*ss(tl+9.*k,tl,dl));
    float fo=k*(44.+30.*c1)*(.35+.65*min(L.x,1.)),fold=ss(12.*k,5.*k,abs(du-fo))*ss(.96,.74,u)*step(.2,L.x),lid=step(0.,du)*step(du,fo)*ss(1.,.8,u);
    float d=length(e/vec2(W*1.22,W*.86)),far=ss(1.,2.5,d);int lv=int(floor(far*2.1+.85*hj(ivec3(f>>4,5))*ss(1.,1.3,d)));
    /* the other figure: a ring round the eye, and a stem through all of the page */
    vec2 q=e/k;float ring=abs(length(q/vec2(486.,318.))-1.)*400.,stem=max(abs(q.x)-38.,abs(q.y-24.)-430.);
    int go=(int(STEP)*(min(ring-44.,stem)<0.?1:-1))>>lv;ivec2 c=(f>>2)>>lv,at=ivec2(c.x+go,c.y+977*lv);
    float many=mix(.47+.17*lid,.36,far);many=mix(many,.05,fold);many=mix(many,.975,line);many*=1.-.97*DESK*(1.-ss(.75,1.25,abs(e.x)*2./R.x*1.2));
    if(hi(at)>many)discard;
    float g=hi(at+77);Z=vec4(.995,mix(.30+.65*g,.96,line),(1.05+far)/8.,.04*far);K=vec4(step(mix(.93,.42,line),hi(at+191)),0.,.72*line,1.);return;}
  /* the white of it is the page; in its corners, and where the lid throws its shadow, a little is written */
  float top=e.y-yu,side=ss(.60,1.02,length(e/vec2(W,W*.46))),ink=max(.40*ss(40.*k,0.,top),.46*side),lit=.035+.30*side;vec4 K_=vec4(0.,0.,.5,1.);
  vec2 q=e-IR.xy;float rr=length(q),px=max(CELL,k);
  if(rr<IR.z+11.*k){
    float a=atan(q.y,q.x)*32./6.28318,s=mod(a+RING.x,32.),i=floor(s),fs=s-i,tw=(IR.z-IR.w)/8.,tk=(IR.z-rr)/tw,ft=fract(tk),arc=rr*.19635;int t=int(floor(tk)),I=int(i);
    if(rr<IR.w){
      /* nothing is here */
      ink=1.;lit=0.;K_=vec4(1.,0.,1.,1.);float g=box(q-vec2(.40,-.36)*IR.w,vec2(6.5*k));if(g<0.){lit=1.;K_=vec4(0.,1.,1.,1.);}else if(box(q-vec2(-.34,.38)*IR.w,vec2(3.*k))<0.){ink=0.;lit=.9;K_=vec4(0.,0.,1.,1.);}
    }else if(rr<IR.z){
      /* what was in it before: long runs and short ones */
      float n=hi(ivec2(I,t*5+1)),cut=n<.34?1.:n<.64?2.:4.,co=floor(fs*cut),fc=fract(fs*cut),bit=step(.32,hi(ivec2(I*5+int(co),t*7+3)));bit*=step(RING.w,hi(ivec2(I*3+int(co),t+61)));
      float gap=min(min(fc,1.-fc)*arc/cut,min(ft,1.-ft)*tw),dark=.62*ss(74.*k,0.,top),in_=step(1.1*px,gap);
      ink=max(bit*in_,.10+dark);lit=bit*in_*.86;K_=vec4(0.,0.,1.,1.);
      /* the sector that is being read */
      if(mod(a-FL.z,32.)<1.){ink=max(bit*in_,.12);K_.r=1.;lit=bit*in_;}
      float was=mod(i-RING.z+64.,32.);bool full=was<RING.y-.01,next=FL.y>.5&&abs(was-mod(RING.y,32.))<.5&&RING.y<31.5;
      if(full||next){
        float c3=floor(fs*3.),f3=fract(fs*3.),g3=min(min(f3,1.-f3)*arc/3.,min(ft,1.-ft)*tw),b=full?step(.46,hi(ivec2(I*3+int(c3),t+140))):1.;
        ink=1.;lit=.62;float on=b*step(1.3*px,g3);K_=vec4(0.,on,1.,1.);lit=max(lit,on);if(min(fs,1.-fs)*arc<1.*px){ink=0.;lit=0.;}
      }
      if(FL.x>=0.){float de=mod(RING.x-(a+RING.x)+64.,32.);if(de<FL.x){if(de>FL.x-1.8){ink=1.;lit=1.;K_=vec4(0.,step(1.2*px,min(ft,1.-ft)*tw),1.,1.);}else{ink=.05+dark;lit=.04;K_=vec4(0.,0.,1.,1.);}}}
      if(rr-IR.w<2.*px||IR.z-rr<2.*px){ink=1.;lit=.9;K_=vec4(1.,0.,1.,1.);}
    }else{float o=(rr-IR.z)/(11.*k);if(o<.28){ink=1.;lit=.95;K_=vec4(.75,0.,1.,1.);}else{ink=max(ink,.62*(1.-o));lit=max(lit,.4*(1.-o));}}
  }
  /* the two heads, at the outer edge */
  float w=box(q-vec2(IR.z+9.*k,0.),vec2(13.,11.)*k);if(w<2.*px){ink=0.;lit=0.;K_=vec4(0.,0.,1.,1.);if(w<0.){ink=1.;lit=.95;K_=vec4(1.,0.,1.,1.);if(box(q-vec2(IR.z+9.*k,0.),vec2(5.*k))<0.){lit=1.;K_=vec4(0.,1.,1.,1.);}}}
  float ra=(FL.z+.5)/32.*6.28318;vec2 rd=q-(IR.z+8.*k)*vec2(cos(ra),sin(ra));float v=box(rd,vec2(8.*k));if(v<2.*px&&w>2.*px){ink=0.;lit=0.;K_=vec4(0.,0.,1.,1.);if(v<0.&&v>-5.*k){ink=1.;lit=.95;K_=vec4(1.,0.,1.,1.);}}
  Z=vec4(clamp(ink,0.,1.),clamp(lit,0.,1.),.25/8.,0.);K=K_;}`;
function gate(E) {
  const { G, S, U } = E, gl = G.gl, prog = G.prog(FULL, NOISE), N = 72, rows = new Float32Array(2 * N), root = document.documentElement;
  /* what the site's eye does, told in lids: the upper one, the lower one; and where it looks */
  const LIDS = { open: [1, 1], half: [0.46, 1], squint: [0.5, 0.46], wide: [1.3, 1.22], closed: [0, 0.7] }, LOOK = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1], 'up-left': [-0.75, -0.75], 'up-right': [0.75, -0.75], 'down-left': [-0.75, 0.75], 'down-right': [0.75, 0.75] };
  let step = 0, desk = 0, was = 0, at = null, age = 0, look = [0, 0], pupil = 1, turn = 5.5, first = 0, shown = 0, bare = 0, flush = -1, wrong = 0;
  return {
    /* before the eye the page keeps itself clear; once the desk is there, its words are as anywhere else */
    get words() { return desk > 0.5 ? 44 : 0; },
    quiet(add) { if (desk < 0.5) V.find('.gate-line').forEach((e) => { const r = e.getBoundingClientRect(); if (r.width) add({ left: r.left - 10, top: r.top + S.oy, width: r.width + 20, height: r.height }, 1, 6, 22, 5); }); },
    draw() {
      const now = V.hold || E.frozen, dt = Math.min(0.3, (E.now - was) / 1000 || 0); was = E.now; if (!E.frozen && E.step % 2 === 0) step++; const open = V.find('#deskIn').some((e) => e.offsetWidth > 0) ? 1 : 0; desk = V.hold ? open : U.clamp(desk + (open - desk) * 0.12);
      const el = V.find('#eye')[0], r = el && el.getBoundingClientRect(), there = !!r && r.width > 10, d = there ? el.dataset : {}, door = root.dataset.gate; if (there) at = [r.left + r.width / 2, r.top + S.oy + r.height / 2, r.width * 0.7]; else if (!at) at = [S.w / 2, S.h * 0.455, U.clamp(Math.min(S.w, S.h) * 0.62, 200, 860) * 0.7];
      const W = at[2], aim = !there ? LIDS.closed : E.frozen || !d.blink || d.blink === 'drawing' ? LIDS.open : LIDS[d.blink] || LIDS.open; age = there ? age + dt : 0;
      /* a blink runs through the rows at once; when the eye comes for the first time, and when it goes, they take their time */
      const p = now ? 1 : !there ? 0.24 : age < 1.8 ? 0.16 : 0.74; for (let i = 0; i < N; i++) if (pick(E.step * 7 + i, 71) < p) { rows[2 * i] = aim[0]; rows[2 * i + 1] = aim[1]; }
      const g = E.frozen ? [0, 0] : LOOK[d.gaze] || [0, 0], ease = now ? 1 : 0.6, wide = d.gaze === 'narrow' ? 0.64 : d.gaze === 'dilated' || d.blink === 'wide' ? 1.5 : 1; look = look.map((v, i) => v + (g[i] * [0.185, 0.078][i] * W - v) * ease); pupil += (wide - pupil) * (now ? 1 : 0.45);
      /* the word: a sector for a letter; the ring stands still at the next one while it is being written */
      const line = V.find('#one')[0], grains = line && line.querySelector('.marks'), n = door === 'opening' ? 32 : Math.min(30, grains ? grains.childElementCount : 0), on = !!line && line.contains(line.getRootNode().activeElement);
      if (line && line.dataset.tremble === '1' && !wrong && shown) wrong = 1; if (wrong) { wrong++; if (wrong > 4 && aim[0] > 0.3) flush = now ? 40 : Math.max(0, flush) + 2.9; if (flush > 34) { wrong = 0; flush = -1; shown = 0; bare = 1; } }
      else if (shown !== n) { if (!shown) first = Math.floor(turn); shown = now ? n : n > shown ? Math.min(n, shown + (n > 30 ? 4 : 1)) : shown - 1; }
      bare = now ? 0 : Math.max(0, bare - 0.06); if (shown && !wrong) turn += (first + shown + 0.5 - turn) * (now ? 1 : 0.5); else if (!now) turn += dt * 0.5; const mod = (v) => ((v % 32) + 32) % 32;
      const u = (prog.use(), prog.u), rh = 4 * E.fine * Math.max(1, Math.ceil(W * 0.0175 / (4 * E.fine)));
      gl.disable(gl.DEPTH_TEST); gl.uniform2f(u.R, S.w, S.h); gl.uniform1f(u.CELL, E.fine); gl.uniform1f(u.STEP, step); gl.uniform1f(u.ROWH, rh); gl.uniform1f(u.DESK, desk); gl.uniform3f(u.EYE, at[0], at[1], W); gl.uniform2fv(u.ROW, rows);
      gl.uniform4f(u.IR, Math.round(look[0]), Math.round(look[1]), W * 0.385, W * 0.138 * pupil); gl.uniform4f(u.RING, mod(turn), shown, mod(shown ? first : Math.floor(turn)), bare); gl.uniform4f(u.FL, flush, on && !wrong && (E.frozen || Math.floor(E.step / 6) % 2 === 0) ? 1 : 0, E.frozen ? 13 : mod(13 - Math.floor(E.step / 6)), 0); G.full(); gl.enable(gl.DEPTH_TEST);
    },
    /* the line to write on: the corners of a frame, and between them a row of bits that is noise like the page. Each
       letter that is written settles eight of them, from the middle outwards */
    marks(m) {
      if (S.route !== 'gate' || desk > 0.5) return; const c = E.cell;
      V.find('.gate-line').forEach((e) => {
        const r = e.getBoundingClientRect(); if (r.width < 20 || r.height < 10) return; const x0 = Math.round(r.left / c) - 5, x1 = Math.round(r.right / c) + 5, y0 = Math.round((r.top + S.oy) / c), y1 = Math.round((r.bottom + S.oy) / c), on = e.contains(e.getRootNode().activeElement), k = on ? 'blue' : 'black', q = on ? 6 : 4;
        [[x0, 1], [x1, -1]].forEach(([x, s]) => { [[y0, 1], [y1, -1]].forEach(([y, t]) => { m.r(k, s > 0 ? x : x - q, t > 0 ? y : y - 1, q, 1); m.r(k, s > 0 ? x : x - 1, t > 0 ? y : y - q, 1, q); }); });
        const grains = e.querySelector('.marks'), mirror = e.querySelector('.mirror'), n = grains ? grains.childElementCount : mirror ? mirror.textContent.length : 0, mid = Math.floor((x1 - x0 - 12) / 4), y = y1 - 4;
        for (let i = -mid; i <= mid; i++) { const x = Math.round((x0 + x1) / 2) + i * 2, set = Math.abs(i + 0.5) < n * 4, up = !E.frozen && pick(i, Math.floor(E.step / 5) + 40) > 0.5 ? 1 : 0; if (set) m.r('blue', x, y - 1, 2, 2); else m.r(on ? 'blue' : 'black', x, y - up, 1, 1); }
      });
    },
  };
}
