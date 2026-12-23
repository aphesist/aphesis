/* the gate. To whoever has no key a memory is noise, every bit of it as likely as any other. This page is that noise, and
   there is something in it all the same: its rows run one way, and within one figure they run the other. Held still the
   figure cannot be found; moving it stands there. The eye and its line have the middle to themselves. */
const NOISE = HEAD + LIB + OUTS + `
uniform vec2 R;uniform float CELL,STEP;uniform vec4 FIG;
/* FIG the figure's middle, its half height, how far the page is given over to the desk */
float figure(vec2 p){vec2 q=(p-FIG.xy)/FIG.z;float ring=abs(length(q*vec2(1.12,1.32))-.70),stem=max(abs(q.x)-.085,abs(q.y)-1.);return step(min(ring-.115,stem),0.);}
void main(){
  vec2 p=gl_FragCoord.xy*CELL;vec2 e=(p-R*.5)/(min(R.x,R.y)*.5);float d=length(e*vec2(.80,1.)),far=ss(.70,2.1,d);
  float in_=figure(p);int go=int(STEP)*(in_>.5?1:-1);ivec2 c=ivec2(gl_FragCoord.xy)>>1;c>>=1;int r=c.y;ivec2 at=ivec2(c.x+go,r);
  float many=.50*ss(.56,1.30,d)*(1.-.97*FIG.w*(1.-ss(.75,1.25,abs(e.x)*min(R.x,R.y)/R.x)));
  float on=step(hi(at),many);if(on<.5)discard;
  Z=vec4(.995,.30+.65*hi(at+77),(1.05+1.*far)/8.,.04*far);K=vec4(step(.93,hi(at+191)),0.,0.,1.);}`;
function gate(E) {
  const { G, S, U } = E, gl = G.gl, prog = G.prog(FULL, NOISE); let step = 0, desk = 0;
  return {
    /* before the eye the page keeps itself clear; once the desk is there, its words are as anywhere else */
    get words() { return desk > 0.5 ? 44 : 0; },
    quiet(add) { if (desk < 0.5) V.find('.gate-line').forEach((e) => { const r = e.getBoundingClientRect(); if (r.width) add({ left: r.left, top: r.top + S.oy, width: r.width, height: r.height }, 1, 10, 70, 6); }); },
    draw() {
      const u = (prog.use(), prog.u), m = Math.min(S.w, S.h); if (!E.frozen && E.step % 2 === 0) step++; const open = V.find('#deskIn').some((e) => e.offsetWidth > 0) ? 1 : 0; desk = V.hold ? open : U.clamp(desk + (open - desk) * 0.12);
      gl.disable(gl.DEPTH_TEST); gl.uniform2f(u.R, S.w, S.h); gl.uniform1f(u.CELL, E.fine); gl.uniform1f(u.STEP, step); gl.uniform4f(u.FIG, S.w / 2, S.h / 2, m * 0.49, desk); G.full(); gl.enable(gl.DEPTH_TEST);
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
