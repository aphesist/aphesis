/* the music. Before there were rings and discs a memory could be a line filled with quicksilver: what had to be kept was
   sent through it as sound, read at the far end, and sent in again; it lasted for as long as it went round. Here the φ
   is where the sound goes in. Its own metal is drawn out of it into one line, which leaves the page at the upper right,
   far off and thin, and comes back along the foot of it, nearer and nearer, to the φ again. While nothing is in it it
   lies flat and heavy, and one slow swell goes through. A track that is played is written into it: the line gathers into
   drops, eight to a letter of its name, a large one for a one and a small one for a nought, and as they travel each is
   as large as the sound was when it passed through it. The metal is a mirror: at its rim the page with its words, in the
   middle the dark of the room and a window. The lit cell is how far the track has gone. A hand that crosses the line
   strikes it. Where a record has no picture a drop has fallen from the line and stands there, and shakes with the sound. */
const QUICK = HEAD + LIB + OUTS + `
uniform sampler2D RT,ENV;uniform vec2 R;uniform float LAST,CELL,TT,TK,CALM;
/* RT a row for the line going out, a row for the line coming back, a row for the drop by itself: how thick it is in every
   column, the height it lies at, how thick a drop can be there, and whether one is there, large (1) or small (.4); then a row
   for how far along the line a column is   ENV the words of the page, a quarter of their size   TK how thick the drop is
   CALM nothing is in it: by night it then holds more of its light, and longer */
vec4 at(int x,int j){return texelFetch(RT,ivec2(clamp(x,0,int(LAST)),j),0);}
const vec3 C=vec3(.269,.399,.877);const float STEP=2.12;
void main(){
  vec2 p=gl_FragCoord.xy*CELL;int x=int(gl_FragCoord.x),j=0;vec4 r=at(x,0);if(abs(p.y-r.y)>=r.x){j=1;r=at(x,1);if(abs(p.y-r.y)>=r.x){vec4 b=at(x,2);if(abs(p.y-b.y)<b.x){j=2;r=b;}}}
  float d=(p.y-r.y)/max(r.x,.01);
  if(abs(d)>=1.){
    /* its shadow on the page */
    float s=0.;for(int i=1;i<3;i++){vec4 o=at(x,i),q=at(x-int(.2*(i==2?TK:o.z)/CELL),i);if(i==2)o=q;if(q.x>0.&&p.y>q.y)s=max(s,.36*ss(1.10,.74,abs(p.y-o.y-.26*o.z)/max(q.x,1.))*ss(8.,40.,o.z));}if(s<.01)discard;
    Z=vec4(s,0.,1.05/8.,.05);K=vec4(0.,0.,0.,1.);return;}
  float rr=r.x,edge=(1.-abs(d))*rr,rim=max(1.4,rr*.020);bool line=edge<rim*max(1.,CELL);
  if(rr<7.){
    /* too thin to show anything: an edge, light, a core, light, an edge */
    float c=d>-.30&&d<.72||line?1.:0.;Z=vec4(c,line?.92:abs(d+.05)<.14?.8:0.,.2/8.,0.);K=vec4(0.,0.,.6*CALM,1.);return;}
  float g=(at(x+2,j).x-at(x-2,j).x)/(4.*CELL),w=j==2?p.x/r.z:at(x,3).x,big=ss(14.,40.,r.z);
  vec3 n=vec3(-g*.95,d,sqrt(max(0.,1.-d*d))+.02);
  /* it is liquid: slow swellings bend whatever is seen in it */
  n.xy+=big*n.z*vec2(.09*sin(w*1.9+d*1.3+TT*.31)+.05*sin(w*4.7-d*2.-TT*.23),.10*sin(w*1.5+1.+d*.8-TT*.27)+.05*sin(w*3.9+d*3.+TT*.19));
  n=normalize(n);vec3 v=2.*n.z*n-vec3(0.,0.,1.);float sn=length(n.xy),m=dot(v,C),li=-dot(n.xy,vec2(.55,.84));
  /* outside the horizon the page it lies on, upside down: far at the horizon, near at the rim */
  float th=asin(min(sn,1.)),lo=n.y<0.?.50:.98,q=clamp((th-lo)/(1.5708-lo),0.,1.),far=pow(1.-q,1.25),vert=abs(n.y)/max(sn,1e-4),top=r.y-rr,bot=r.y+rr;
  vec2 P=vec2(p.x+v.x*(40.+2.2*rr)*(.35+far),n.y<0.?top-top*far*vert:bot+(R.y-bot)*far*vert);
  float word=clamp(texture(ENV,P/R,-.6).r*1.5,0.,1.);
  float page=li>0.?max(word,.42*ss(.55,1.,q)):max(word,.30+.45*(1.-q)),room=vz(v);
  float ink=m<0.02?page:1.02-.62*room;
  float lit=m<0.02?(li>0.?max(word*.95,.10+.42*ss(.45,1.,q)):.30*ss(.4,1.,q)):.42*pow(ss(.4,1.05,room+.1),1.6);
  if(abs(m-.02)<max(.035,1.3/rr)&&li>-.2)lit=.9;
  /* in the dark of the room a window, two panes; where the metal is not a drop but a line, a streak of it that breaks and joins */
  vec2 b=n.xy+vec2(.215,.225);b.y+=.25*b.x;bool win=m>.02&&(r.w>.2?abs(b.x)<.125&&abs(b.y)<.085&&abs(b.x+.01)>.012:rr>12.&&abs(n.y+.262+.020*sin(w*1.7+.6-TT*.3)+.35*n.x)<max(.016,1.1/rr)&&sin(w*1.05+1.1+TT*.17)+.45*sin(w*2.3-TT*.11)>-.55);
  if(win){ink=0.;lit=1.;}
  /* what lies beside a drop is seen in its side: the next one, whole */
  for(int s=-1;s<2;s+=2){if(rr<16.||r.w<.5||at(x+int(float(s)*STEP*r.z/CELL),j).w<.5)continue;vec2 c=vec2((n.x*float(s)-.71)/.140,n.y/.225);float a=length(c),wd=max(.10,1.5/(rr*.2));if(a>1.+wd)continue;
    c.x*=float(s);float o=length(c-vec2(.18,.22));ink=a>1.?1.:abs(c.x+.10)<.15&&abs(c.y+.16)<.13?0.:o<.72?1.:.04;lit=ink<.5?.75:0.;win=false;}
  if(line){ink=1.;lit=.92;}
  Z=vec4(clamp(ink,0.,1.),min(1.,lit*(1.+.9*CALM)),.3/8.,0.);K=vec4(0.,win?1.:0.,.45*CALM,1.);}`.replace('void main(){', 'float vz(vec3 v){return ss(.10,.95,v.x*.42+v.y*.62+.32*(1.-v.z));}\nvoid main(){');
/* the player is listened to from the side: its sound goes its own way and is not touched */
function hearing() {
  let ctx = null, an = null, src = null, of = '', no = false, buf = null, was = 0;
  return {
    level() {
      const P = window.AphesisMusic && window.AphesisMusic.player, a = P && P.audio, on = !!(a && !a.paused && a.currentTime > 0); let v = -1;
      if (on && !no && a.captureStream) try {
        if (of !== a.currentSrc) { const st = a.captureStream(); if (st.getAudioTracks().length) { if (src) src.disconnect(); ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); an = an || ctx.createAnalyser(); an.fftSize = 1024; buf = buf || new Float32Array(1024); src = ctx.createMediaStreamSource(st); src.connect(an); of = a.currentSrc; if (ctx.state === 'suspended') ctx.resume(); } }
        if (an && of === a.currentSrc) { an.getFloatTimeDomainData(buf); let s = 0; for (let i = 0; i < buf.length; i++) s += buf[i] * buf[i]; v = Math.sqrt(s / buf.length); }
      } catch (_) { no = true; }
      const own = A.Sound ? A.Sound.level().rms : 0; was = Math.max(was * 0.82, Math.max(v, 0)); return { on, heard: v >= 0, rms: Math.max(was, on ? 0 : own) };
    },
    end() { try { if (src) src.disconnect(); if (ctx) ctx.close(); } catch (_) { /* gone already */ } ctx = an = src = null; },
  };
}
/* the site's picture for a record that has none is drawn by itself, always at this size; what has a cover is larger */
const bare = (p) => !!p.img && p.img.width === 384 && p.img.height === 384;
/* the words that are on the page now, each line of them by itself; and a small picture of them for the mirror */
function wordsOf(E, sel) {
  const { G, S, U } = E, gl = G.gl, cv = U.canvas(8, 8), x = U.ctx(cv), tex = G.tex(8, 8, {}), range = document.createRange(); let at = -1e9, key = '', lines = [];
  function read() {
    if (E.now - at < 260 && at <= E.now) return lines; at = E.now; const root = V.find(sel)[0]; lines = []; if (!root) return lines;
    const panes = [...root.querySelectorAll('.m-pane,.m-queue ol')].filter((e) => getComputedStyle(e).overflowY !== 'visible').map((e) => ({ e, r: e.getBoundingClientRect() })), walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    for (let t; (t = walk.nextNode()) && lines.length < 260;) {
      if (!t.data.trim()) continue; const el = t.parentElement; if (!el || el.closest('.sr,[hidden]')) continue; range.selectNodeContents(t);
      for (const r of range.getClientRects()) { let y0 = r.top, y1 = r.bottom; const pane = panes.find((p) => p.e.contains(el)); if (pane) { y0 = Math.max(y0, pane.r.top); y1 = Math.min(y1, pane.r.bottom); } if (r.width < 3 || y1 - y0 < 3 || y1 < 0 || y0 > S.h || r.left > S.w || r.right < 0) continue; lines.push({ x: r.left, y: y0 + S.oy, w: r.width, h: y1 - y0, t: r.height > 44 ? t.data : '', el, list: !!pane && pane.e.className === 'm-pane' }); }
    }
    root.querySelectorAll('input[type=search]').forEach((e) => { const r = e.getBoundingClientRect(); if (r.width) lines.push({ x: r.left, y: r.top + S.oy, w: Math.min(r.width, 14 + 9 * (e.value || e.placeholder || '').length), h: r.height, t: '', el: e }); });
    root.querySelectorAll('button svg,.row svg').forEach((e) => { const r = e.getBoundingClientRect(), pane = panes.find((p) => p.e.contains(e)); if (r.width > 8 && r.top < S.h && r.bottom > 0 && (!pane || (r.top + r.height / 2 > pane.r.top && r.top + r.height / 2 < pane.r.bottom))) lines.push({ x: r.left, y: r.top + S.oy, w: r.width, h: r.height, t: '', el: e, sign: true }); });
    return lines;
  }
  return {
    read,
    bind(u, unit) {
      const l = read(), pic = V.pictures.filter((p) => p.kind === 'cover'), k = [S.w, S.h, l.map((q) => [q.x | 0, q.y | 0, q.w | 0].join()).join(';'), pic.map((p) => p.id + ':' + p.version + ':' + Math.round(there(p) * 4)).join()].join('|');
      if (k !== key) {
        key = k; const w = cv.width = Math.ceil(S.w / 4), h = cv.height = Math.ceil(S.h / 4); x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = '#000'; x.fillRect(0, 0, w, h); x.setTransform(w / S.w, 0, 0, h / S.h, 0, 0); x.fillStyle = '#fff'; x.textBaseline = 'alphabetic';
        pic.forEach((p) => { if (bare(p)) return; const b = p.box; x.globalAlpha = 0.75 * there(p); try { x.drawImage(p.img, b.x, b.y, b.w, b.h); } catch (_) { /* not there yet */ } }); x.globalAlpha = 1;
        l.forEach((q) => { if (q.t) { const c = getComputedStyle(q.el); x.font = c.fontSize + ' ' + c.fontFamily; x.fillText(c.textTransform === 'lowercase' ? q.t.toLowerCase() : q.t, q.x, q.y + q.h * 0.80); } else { x.globalAlpha = q.sign ? 0.7 : 0.85; x.fillRect(q.x, q.y + q.h * 0.28, q.w, Math.max(4, q.h * 0.46)); x.globalAlpha = 1; } });
        x.fillRect(S.seal.x + S.seal.s * 0.7, S.seal.y + S.seal.s / 2 - 3, S.w, 6);
        gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, cv); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.generateMipmap(gl.TEXTURE_2D);
      }
      G.bind(u, unit, tex);
    },
  };
}
function music(E) {
  const { G, S, U } = E, gl = G.gl, prog = G.prog(FULL, QUICK), N = 2048, tex = G.tex(N, 4, { nearest: true, internal: gl.RGBA32F, format: gl.RGBA, type: gl.FLOAT }), sent = new Float32Array(16 * N), ear = hearing(), words = wordsOf(E, '.music');
  const STEP = 2.12, SPEED = 1.75, HIST = 40, hist = new Float32Array(HIST), struck = [];
  let was = 0, loud = 0, head = 0, name = '', bits = [], before = [], T = 0, front = 9, full = 0, swell = 0.55, at = null, side = 0, sideT = 0, room = -1;
  const [R0, W0, R1, Y1, W1] = Array.from({ length: 5 }, () => new Float32Array(N)), player = () => window.AphesisMusic && window.AphesisMusic.player;
  /* where the line lies. Its thickness grows by the same share for every step along the page, as a horn does; W is how far
     a place is from the φ, counted in the thickness there, so that drops keep their distance and their speed. It hangs a
     little between the right side and the left: under the words of the player, above the sentence in the corner. The
     longer the list is, the less of the foot is free, and the thinner it lies there, until all its weight is at the left */
  function lay(dt) {
    const s = S.seal, nar = S.w < 900, z = U.clamp(S.h / 900, 0.8, 1.7), f = E.fine, W = Math.min(N, E.fw), x0 = s.x + s.s * 0.785, y = s.y + s.s / 2, i0 = Math.max(0, Math.floor(x0 / f));
    const a = nar ? 3.6 : 4.6 * z, b = nar ? 7 : 13 * z, c = nar ? 8 : 15 * z, d = nar ? Math.min(56, S.h * 0.067) : 105 * z, kt = Math.log(b / a) / Math.max(1, S.w - x0), kr = Math.log(d / c) / S.w, y0 = S.h - 178 * z, xl = S.w * 0.68, sink = (119 * z) / (d - d * Math.exp(-kr * xl)), up = 31 * z;
    let low = 0, w = 0; if (!nar) words.read().forEach((q) => { if (q.list) low = Math.max(low, q.y + q.h); }); const want = nar ? 1 : U.smooth(14 * z, 200 * z, S.h - 64 * z - low); room = room < 0 || V.hold ? want : room + (want - room) * (1 - Math.exp(-dt * 2.4));
    for (let i = i0; i < W; i++) { const R = R0[i] = a * Math.exp(kt * ((i + 0.5) * f - x0)); W0[i] = w; w += f / R; } w += 1;
    for (let i = W - 1; i >= 0; i--) {
      const x = (i + 0.5) * f, R = d * Math.exp(-kr * x), q = x / (108 * z), g = Math.exp(-q * q), e = U.smooth(xl, S.w, x), r = nar ? R : U.lerp(7.5 * z + 78 * z * g, R, room);
      R1[i] = r; Y1[i] = nar ? S.h - 76 - R : U.lerp(S.h - 58 * z - 92 * z * g - 12 * z * e, y0 + sink * (d - R) - up * e, room); W1[i] = w; w += f / r;
    }
    const of = (t) => (x) => t[U.clamp(Math.floor(x / f), 0, W - 1)]; return { x0, y, i0, W, all: w, nar, lie: nar ? 2 * d + 80 : 0, R1: of(R1), y1: of(Y1), w0: of(W0), w1: of(W1) };
  }
  const heard = (s) => { const v = U.clamp(s, 0, 1.2) * 1.9 * 12, i = Math.floor(v), f = v - i, q = (n) => hist[((head - n) % HIST + HIST) % HIST]; return q(Math.min(i, HIST - 2)) * (1 - f) + q(Math.min(i + 1, HIST - 1)) * f; };
  return {
    touch: true, words: 0, close: 13,
    /* the columns of words keep the page clean round them as far down as the metal; a line of words that lies over the metal
       is cut out of it, by itself */
    quiet(add) {
      if (!at || S.route !== 'music') return; const top = (x) => at.y1(x) - at.R1(x) * 1.02;
      const block = (l, t, w, b) => { if (at.nar) { t = Math.max(t, 84); b = Math.min(b, S.h - at.lie - 14); } const h = Math.min(b, Math.min(top(l), top(l + w)) - 19) - t; if (h > 6 && w > 6) add({ left: l, top: t, width: w, height: h }, U.clamp(S.secK * 1.6), 2, 15, 4); }, cover = V.find('.m-cover')[0], cr = cover && cover.getBoundingClientRect();
      V.words().forEach((r) => {
        /* the player's picture is made of the place itself: only the words under it and beside it are kept clear */
        if (r.k === 'deck' && cr && cr.width) { const cb = cr.bottom + S.oy; block(r.left, Math.max(r.top, cb + 6), r.width, r.top + r.height); if (cr.right < r.left + r.width * 0.7) block(cr.right + 6, r.top, r.left + r.width - cr.right - 6, Math.min(cb + 6, r.top + r.height)); }
        else block(r.left, r.top, r.width, r.top + r.height);
      });
      let n = 0; words.read().forEach((q) => { if (at.nar && q.y > S.h - at.lie - 12) return; const c = U.clamp(q.x + q.w / 2, 0, S.w), y = at.y1(c), R = at.R1(Math.max(0, q.x)) * 1.05; if (n < 18 && q.y + q.h * 0.92 > Math.min(y, at.y1(q.x)) - R - 1 && q.y < y + R + 6) { n++; add({ left: q.x, top: q.y + (q.sign ? 0 : q.h * 0.12), width: q.w, height: q.h * (q.sign ? 1 : 0.80) }, U.clamp(S.secK * 1.6), 3, 11, 4); } });
    },
    draw() {
      const dt = Math.min(0.2, (E.now - was) / 1000 || 0); was = E.now; const P = player(), l = ear.level(), c = P && P.current, t = c ? [c.shown || c.title || c.name || '', c.artistName || c.artist || ''].join(' ').trim() + ' ' : '';
      at = lay(dt); if (t !== name) { if (t) { before = full > 0.3 ? bits : []; bits = bitsOf(t); front = V.hold ? 9 : 0; } name = t; }
      /* what is in it stays in it while the player rests, and does not move; without a track it runs together again */
      const want = t ? 1 : 0; full = V.hold ? want : U.clamp(full + Math.sign(want - full) * dt / (want ? 0.5 : 1.6)); front = Math.min(9, front + dt / 1.5);
      loud += (U.clamp(l.on ? (l.heard ? 0.20 + l.rms * 3.4 : 0.72 + 0.2 * Math.sin(E.t * 5.1) * Math.sin(E.t * 1.7)) : t ? 0.36 : l.rms * 6) - loud) * 0.55; head = (head + 1) % HIST; hist[head] = V.hold ? 0.8 : loud;
      if (!E.frozen && !V.hold && l.on) T += SPEED * dt; if (!E.frozen && !V.hold) swell = (swell + dt / 17) % 1; if (V.hold) T = 0.35;
      while (struck.length && E.now - struck[0].t > 2600) struck.shift();
      const f = E.fine, W = at.W, sw = at.all - 1.5 - 13 * (1 - swell) * 1.15, sa = 0.27 * U.smooth(0, 0.22, swell) * (1 - full);
      const bump = (w, s, R) => {
        /* the nearest place on either side of here, and what stands in it */
        const g = (T - w) / STEP, own = s < front || !before.length ? bits : before, n = own.length / 8 * 9, b = full * (own === bits ? 1 - U.smooth(front - 0.30, front, s) : 1), i = Math.round(g), o = g > i ? i + 1 : i - 1; let h3 = 0, on = 0; const neck = U.lerp(0.76, 0.25, b);
        if (b > 0.02 && n) for (const q of [i, o]) { const k = ((q % n) + n) % n; if (k % 9 === 8) continue; const one = own[Math.floor(k / 9) * 8 + k % 9], a = (one ? 0.50 + 0.47 * heard(s) : 0.33 + 0.08 * heard(s)) * Math.sqrt(b), e = Math.abs(g - q) * STEP / a, h = e < 1 ? a * Math.sqrt(1 - e * e) : 0, sk = 0.33 * a * Math.exp(-Math.pow(e / 1.1, 5)); h3 += h * h * h + sk * sk * sk; if (e < 1) on = Math.max(on, one ? 1 : 0.4); }
        let r = Math.cbrt(neck * neck * neck + h3); if (sa > 0.001) r += sa * Math.exp(-Math.pow((w - sw) / 1.8, 2));
        for (const q of struck) { const a = (E.now - q.t) / 1000, d = Math.abs(w - q.w) - a * 4.4; if (Math.abs(d) < 2) r += 0.30 * Math.exp(-a * 1.5) * Math.exp(-d * d * 2.2); }
        return [Math.min(r, 1.12) * R, on];
      };
      sent.fill(0); for (let i = 0; i < W; i++) {
        const x = (i + 0.5) * f; if (i >= at.i0) { const R = R0[i], v = bump(W0[i], 0.42 * (x - at.x0) / (S.w - at.x0), R), q = v[0] + 9 * Math.exp(-(x - at.x0) / 9); sent[i * 4] = q < 7 ? (Math.round(q / f - 0.5) + 0.5) * f : q; sent[i * 4 + 1] = (Math.floor(at.y / f) + 0.5) * f; sent[i * 4 + 2] = R; sent[i * 4 + 3] = v[1]; }
        const R = R1[i], v = bump(W1[i], 0.46 + 0.54 * (1 - x / S.w), R), k = (N + i) * 4; sent[k] = v[0]; sent[(3 * N + i) * 4] = W1[i]; sent[k + 1] = Y1[i]; sent[k + 2] = R; sent[k + 3] = v[1];
      }
      /* the drop by itself: it swells on the line, falls to its place, and goes back when a picture comes */
      const alone = V.pictures.find((p) => p.kind === 'cover' && bare(p)); let drop = 0;
      if (alone) {
        const b = alone.box, k = there(alone), R = drop = Math.min(b.w, b.h) * 0.40 * Math.cbrt(U.smooth(0, 0.45, k)), X = b.x + b.w / 2, y = U.lerp(at.y + R * 0.9, b.y + b.h / 2, U.smooth(0.3, 1, k)), a = 0.018 + (l.on ? 0.15 * loud : 0), s1 = Math.sin(E.t * 7.1), s2 = Math.sin(E.t * 4.7 + 1);
        for (let i = Math.max(0, Math.floor((X - R) / f)), e = Math.min(W - 1, Math.ceil((X + R) / f)); i <= e; i++) { const q = ((i + 0.5) * f - X) / R; if (q * q >= 1) continue; const c = (2 * N + i) * 4; sent[c] = R * Math.sqrt(1 - q * q) * (1 + a * (s1 * (0.5 - 1.5 * q * q) + 0.7 * s2 * q * (1 - q * q) * 2.6)); sent[c + 1] = y; sent[c + 2] = R; sent[c + 3] = 1; }
      }
      /* the hand: where it passes from one side of the metal to the other */
      const px = S.ptr.x, py = S.ptr.y, near = Math.abs(py - at.y) < Math.abs(py - at.y1(px)), over = !S.ptr.seen || (near && px < at.x0) ? 0 : (near ? 1 : 3) * (py > (near ? at.y : at.y1(px)) ? 1 : -1);
      if (side && over === -side && E.now - sideT > 160) { struck.push({ w: near ? at.w0(px) : at.w1(px), t: E.now }); if (struck.length > 5) struck.shift(); sideT = E.now; } side = over;
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, N, 4, 0, gl.RGBA, gl.FLOAT, sent);
      V.pictures.filter((p) => p.kind === 'cover' && !bare(p)).forEach((p) => E.relief(p, { yaw: 0.09 * Math.sin(Math.floor(E.t * 1.05) * 0.5), pitch: -0.03, depth: 0.24, z: 60, reach: 0.85, outward: 2.4, pad: 0.42 }));
      const u = (prog.use(), prog.u); gl.disable(gl.DEPTH_TEST); G.bind(u.RT, 0, tex); words.bind(u.ENV, 1); gl.uniform2f(u.R, S.w, S.h); gl.uniform1f(u.CELL, f); gl.uniform1f(u.TT, V.hold ? 0 : E.t); gl.uniform1f(u.TK, drop); gl.uniform1f(u.CALM, 1 - full); gl.uniform1f(u.LAST, W - 1); G.full(); gl.enable(gl.DEPTH_TEST);
    },
    marks(m) {
      const c = E.cell, P = player(), a = P && P.audio, d = a && isFinite(a.duration) ? a.duration : 0; if (S.route !== 'music' || !d || !P.current || !at) return;
      m.lit((at.x0 + 10 + (S.w - at.x0 - 22) * U.clamp(a.currentTime / d)) / c, at.y / c, S.phone ? 5 : 7);
    },
    end() { ear.end(); },
  };
}
