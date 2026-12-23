/* the forum. What is said here is punched into one closed tape, eight places and a row of small ones across it, a letter to
   every row, and the tape is tied in a knot, so that nobody can say where it begins. It runs through the page, a row at a
   time. A thread that is pointed at is read: light comes through its holes. What answers something is joined to it, as
   on a board, by a track that runs beside the page from the one to the other. A picture that is opened pulls the knot
   wide and stands in it; the tape that runs round it is then punched with the picture, a byte to every place of it. */
const TAPE_V = HEAD + LIB + SPACE + `
layout(location=0) in vec2 at;uniform vec4 KC;uniform vec4 KS;uniform float WIDE,TT;
out vec3 vN;out vec2 vU;out float vS;
/* KC the middle of the knot, its turn on the page   KS how large it is: across, down, towards us; how much it leans */
vec3 line(float t){vec3 p=vec3(sin(t)+2.*sin(2.*t),cos(t)-2.*cos(2.*t),-sin(3.*t)*1.0);float c=cos(KC.w),s=sin(KC.w);p.xy=vec2(c*p.x-s*p.y,s*p.x+c*p.y);p.y+=.10*sin(t*2.+TT*.21);p.x+=.08*sin(t*3.-TT*.17);return p*KS.xyz;}
vec3 tape(vec2 q){float t=q.x*6.28318;vec3 p=line(t),d=normalize(line(t+.012)-line(t-.012)),n=normalize(cross(vec3(.10,.16,1.),d)),b=cross(d,n);float w=.95*sin(t*2.+.6)+.62*sin(t*3.+1.9+TT*.14)+.22*sin(t*7.+TT*.3);
  vec3 a=cos(w)*n+sin(w)*b,o=cross(d,a);float v=(q.y-.5);return p+a*v*WIDE+o*WIDE*.10*(1.-4.*v*v)+vec3(KC.xyz);}
void main(){vec2 e=vec2(.0007,.03);vec3 p=tape(at),a=tape(at+vec2(e.x,0.))-tape(at-vec2(e.x,0.)),b=tape(at+vec2(0.,e.y))-tape(at-vec2(0.,e.y));vN=cross(a,b);vU=at;vS=1500./(1500.-p.z);gl_Position=seen(p);}`;
const TAPE_F = HEAD + LIB + LIGHT + OUTS + `
in vec3 vN;in vec2 vU;in float vS;uniform sampler2D DT;uniform float ROWS,RUN,FADE;uniform vec3 SEL;
void main(){vec2 l=light(vN);float row=vU.x*ROWS+RUN,k=floor(row),lane=vU.y*10.2-.6,i=floor(lane);vec2 f=vec2(fract(row),fract(lane))-.5;
  int at=int(mod(k,ROWS));float on=step(SEL.x,float(at))*step(float(at),SEL.y),hole=0.,r=max(abs(f.x),abs(f.y))*.55+length(f)*.45;
  /* eight places, and between the third and the fourth the small ones that carry it */
  int j=int(i);float bit=0.,big=.36;if(j==4){bit=1.;big=.17;}else if(j>=0&&j<9){int q=j<4?j:j-1;int c=int(texelFetch(DT,ivec2(at%64,at/64),0).r*255.+.5);bit=float((c>>(7-q))&1);}
  hole=bit*step(r,big);float lip=bit*step(r,big+.10)*(1.-hole),edge=ss(.0,.018,min(vU.y,1.-vU.y));
  float far=ss(1.02,.74,vS),lv=1.06+1.2*far,face=step(0.,vN.z);
  if(hole>.5){if(on>.5&&j!=4){Z=vec4(.99,1.,lv/8.*.7,0.);K=vec4(0.,1.,0.,1.);return;}discard;}
  /* one side is ultramarine and only thins where the light falls straight on it; the other is bare, and shaded */
  float lt=ss(.30,.98,1.-l.x),ink=mix(ss(.35,1.,l.x)*.62,mix(1.,.34,lt),face);ink=mix(ink,.99,on);ink=mix(ink,mix(1.,ink,face),lip*(1.-on));ink=max(ink,(1.-edge)*.98);
  Z=vec4(clamp(ink,0.,1.)*FADE,clamp(mix(.08+.5*l.y,.42+.56*lt,face)+.4*lip*face+.3*on+(1.-edge)*.5,0.,1.)*FADE,lv/8.,.12*far);K=vec4((1.-face)*(1.-edge)*.9,0.,0.,1.);}`;
function forum(E) {
  const { G, S, U } = E, gl = G.gl, prog = G.prog(TAPE_V, TAPE_F), mesh = grid(gl, 760, 12), ROWS = 384, tex = G.tex(64, 6, { nearest: true, internal: gl.R8, format: gl.RED });
  const heads = beside(E, '#scroller:not(.away) #forum', '.composer:not([hidden]),ol.threads,ol.posts'); let key = '', list = [], sel = -1, k = 0, was = 0, lit = [0, -1], run = 0, wires = [], open = 0, seen = null, held = 1, col = null;
  function punch() {
    const rows = V.find('.threads a.row'), posts = V.find('.posts article.post'), L = posts.length ? posts : rows, q = L.length + (L[0] ? L[0].textContent.slice(0, 40) : ''); if (q === key || !L.length) return; key = q; sel = -1; k = 0;
    const t = L.map((el) => { const b = el.querySelector('.body') || el.querySelector('.first') || el; return { el, b: UTF.encode(b.textContent.replace(/\s+/g, ' ').trim() + '  ') }; }), all = t.reduce((n, v) => n + v.b.length, 0), d = new Uint8Array(ROWS); let at = 0;
    list = t.map((v, i) => { const n = i === t.length - 1 ? ROWS - at : Math.max(6, Math.round(ROWS * v.b.length / all)), o = { el: v.el, a: at, b: at + n - 1 }; for (let j = 0; j < n && at + j < ROWS; j++) d[at + j] = v.b[j % v.b.length]; at += n; return o; });
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, 64, 6, 0, gl.RED, gl.UNSIGNED_BYTE, d);
  }
  /* the picture as the tape would keep it: how light it is at three hundred and eighty-four places, row by row */
  function punchPicture(p) {
    const k = p.id + ':' + p.version; if (k === key) return; key = k; const c = U.canvas(24, 16), x = U.ctx(c), d = new Uint8Array(ROWS); try { x.drawImage(p.img, 0, 0, 24, 16); const q = x.getImageData(0, 0, 24, 16).data; for (let i = 0; i < ROWS; i++) d[i] = q[i * 4]; } catch (_) { return; }
    list = []; sel = -1; gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, 64, 6, 0, gl.RED, gl.UNSIGNED_BYTE, d);
  }
  /* what answers what: from every reference to the post it names */
  function board() {
    wires = []; if (S.phone) return; const refs = V.find('.posts a.ref'); if (!refs.length) return; const lanes = [];
    refs.forEach((r) => { const a = r.closest('.post'), n = r.dataset.ref, b = V.find('#p-' + n)[0]; if (!a || !b || a === b) return; const p = r.getBoundingClientRect(), q = b.getBoundingClientRect(), c = a.getBoundingClientRect(), y0 = p.top + p.height / 2, y1 = q.top + 38; if (Math.max(y0, y1) < -40 || Math.min(y0, y1) > S.h + 40) return; const lo = Math.min(y0, y1), hi = Math.max(y0, y1); let i = 0; while ((lanes[i] || []).some(([u, v]) => u < hi + 12 && v > lo - 12)) i++; (lanes[i] = lanes[i] || []).push([lo, hi]); wires.push({ x: c.right, y0: y0 + S.oy, y1: y1 + S.oy, i, on: r.matches(':hover') || a.classList.contains('hit') || b.classList.contains('hit') || a.matches(':hover') }); });
  }
  return {
    /* the place of the thread is given back to the tape a little after the words have gone, and taken again when they come */
    often: 5200,
    get words() { return held > 0.99 && !S.phone ? 40 : 0; }, get close() { return S.phone ? 13 : 34; },
    quiet(add) { if (S.phone) { if (held > 0.01) heads(add, 22, held); V.words().forEach((r) => { if (r.k !== 'column') add(r, U.clamp(S.secK * 1.6), 2, 40, 6); }); return; } if (held > 0.99) return; if (col && held > 0.01) add(col, held, 2, 40, 6); V.words().forEach((r) => { if (r.k !== 'column') add(r, U.clamp(S.secK * 1.6), 2, 40, 6); }); },
    draw() {
      const dt = Math.min(0.2, (E.now - was) / 1000 || 0); was = E.now; const pic = V.pictures.find((p) => p.kind === 'viewer') || null, away = !!V.find('#scroller.away').length, c0 = V.words().find((r) => r.k === 'column'); if (c0) col = c0;
      if (pic && pic.img && pic.going >= 0) punchPicture(pic); else if (!away) punch(); if (away || pic) wires = []; else board();
      open = V.hold ? (away ? 1 : 0) : U.clamp(open + (away ? dt / 1.9 : -dt / 1.2)); held = V.hold ? (away ? 0 : 1) : U.clamp(held + (away ? -dt / 0.7 : dt / 0.5));
      const over = list.findIndex((q) => q.el.isConnected && (q.el.matches(':hover') || q.el.matches(':focus-visible') || q.el.classList.contains('hit'))); if (over >= 0 && over !== sel) { sel = over; k = 0; } k = V.hold ? (over >= 0 ? 1 : 0) : U.clamp(k + (over >= 0 ? dt / 0.7 : -dt / 0.4)); if (over < 0 && k <= 0) sel = -1;
      if (sel >= 0 && list[sel]) { const q = list[sel], n = q.b - q.a + 1; lit = [q.a, q.a + Math.ceil(n * k) - 1]; } else lit = [0, -1]; const reading = pic && pic.going > 0 ? 1 - Math.abs(2 * there(pic) - 1) : 0; if (!E.frozen) run += dt * (3.4 + 30 * reading); if (reading > 0.05) { const a = Math.floor(ROWS * there(pic)); lit = [a, a + 9]; }
      const u = (prog.use(), prog.u), ph = S.phone || S.tall, w = S.w, h = S.h, z = ph ? h / 900 : Math.max(w / 1440, h / 1000), o = U.MJ(open), wide = 1 + (ph ? 0.95 : 0.78) * o;
      gl.uniform2f(u.R, w, h); gl.uniform3fv(u.SUN, E.sun); gl.uniform1f(u.TT, E.t); G.bind(u.DT, 0, tex); /* on a phone the knot stands beside the head of the page, and the tape comes out again under the list; only a picture pulls it round the whole */
      const sm = S.phone ? 1 - o : 0, f = w / 390, mx = (a, b) => U.lerp(a, b * f, sm), sway = 0.05 * Math.sin(E.t * 0.13), wd = mx((ph ? 92 : 150) * z * (1 + 0.12 * o), 84), foot = footOf(S);
      gl.uniform4f(u.KC, mx(w * 0.5, 170) + (S.ptr.sx / w - 0.5) * -26, mx(h * 0.5, 236) + (S.ptr.sy / h - 0.5) * -18 - S.scroll * 0.035 * (1 - o), -40 - 60 * o, U.lerp(ph ? 1.35 : 0.42, 0.58, sm) + sway); gl.uniform4f(u.KS, mx((ph ? 92 : 238) * z * wide, 92), mx((ph ? 150 : 176) * z * wide * (1 + 0.14 * o), 96), mx((ph ? 120 : 190) * z, 90), 0); gl.uniform1f(u.WIDE, wd); gl.uniform1f(u.ROWS, ROWS); gl.uniform1f(u.RUN, V.hold ? 0 : Math.floor(run)); gl.uniform1f(u.FADE, 1); gl.uniform3f(u.SEL, lit[0], lit[1], 0); mesh.draw();
      if (foot && o < 0.5) { gl.enable(gl.SCISSOR_TEST); gl.scissor(0, Math.round((h - foot - 26) / E.fine), E.fw, E.fh); gl.uniform4f(u.KC, 230 * f, h - 284 * f + 200 * o, -40, 2.9 + sway); gl.uniform4f(u.KS, 150 * f, 70 * f, 90 * f, 0); gl.uniform1f(u.WIDE, 78 * f); mesh.draw(); gl.disable(gl.SCISSOR_TEST); }
      if (pic) E.relief(pic, { yaw: 0.06 * Math.sin(Math.floor(E.t) * 0.5) + (S.ptr.sx / w - 0.5) * 0.08, pitch: -0.02, depth: 0.22, z: 40, reach: 0.95, outward: 2.6, pad: 0.5, over: 1, loose: 1 });
    },
    marks(m) {
      const c = E.cell; if (S.route !== 'forum') return;
      wires.forEach((w) => { const x = w.x / c + 7, X = x + 9 + w.i * 5, y0 = Math.round(w.y0 / c), y1 = Math.round(w.y1 / c), s = Math.sign(y1 - y0) || 1, b = Math.min(6, Math.floor(Math.abs(y1 - y0) / 2)), col = w.on ? 'blue' : 'black', t = w.on ? 2 : 1; m.line(col, x, y0, X - b, y0, t); m.line(col, X - b, y0, X, y0 + b * s, t); m.line(col, X, y0 + b * s, X, y1 - b * s, t); m.line(col, X, y1 - b * s, X - b, y1, t); m.line(col, X - b, y1, x, y1, t); m.r(col, x - 3, y1 - 2, 5, 5); m.r('paper', x - 2, y1 - 1, 3, 3); m.r(col, x - 2, y0 - 1, 3, 3);
        if (w.on) { const L = (X - x) * 2 + Math.abs(y1 - y0), f = (E.step * 5) % Math.max(1, L); let d = f, a = X - x, px, py; if (d < a) { px = x + d; py = y0; } else if (d < a + Math.abs(y1 - y0)) { px = X; py = y0 + (d - a) * s; } else { px = X - (d - a - Math.abs(y1 - y0)); py = y1; } m.lit(px, py, 3); } });
      /* on the list: a thread carries as many contacts as it has answers */
      V.find('.threads a.row').forEach((r, i) => { const q = r.getBoundingClientRect(), t = r.querySelector('.meta'), n = t ? Math.min(14, parseInt(t.textContent, 10) || 0) : 0; if (!n || q.bottom < 0 || q.top > S.h) return; const w = t.getBoundingClientRect(); if (S.phone && (w.top < 118 || w.bottom > S.h - (footOf(S) || 60) - 24)) return; const on = sel === i, x = Math.round(q.right / c) - 5, y = Math.round((w.top + w.height / 2 + S.oy) / c) - 3; for (let j = 0; j < n; j++) { const X = x - j * 7, Y = y; if (X * c < q.left + q.width * 0.55) break; m.r(on ? 'blue' : 'black', X, Y, 5, 5); if (on) m.r('lit', X + 1, Y + 1, 3, 3); else m.r('paper', X + 1, Y + 1, 3, 3); } });
    },
  };
}
