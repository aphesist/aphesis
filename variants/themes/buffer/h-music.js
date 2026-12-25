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
uniform sampler2D RT,ENV;uniform vec2 R;uniform float LAST,CELL,LOW,TT,TK,CALM;
/* RT a row for the line going out, a row for the line coming back, a row for the drop by itself: how thick it is in every
   column, the height it lies at, how thick a drop can be there, and whether one is there, large (1) or small (.4); then a row
   for how far along the line a column is   ENV the words of the page, a quarter of their size   TK how thick the drop is
   CALM nothing is in it: by night it then holds more of its light, and longer   CELL how wide a column is, LOW how many of them one of these texels takes */
vec4 at(int x,int j){return texelFetch(RT,ivec2(clamp(x,0,int(LAST)),j),0);}
const vec3 C=vec3(.269,.399,.877);const float STEP=2.12;
void main(){
  vec2 g_=gl_FragCoord.xy*LOW,p=g_*CELL;int x=int(g_.x),j=0;vec4 r=at(x,0);if(abs(p.y-r.y)>=r.x){j=1;r=at(x,1);if(abs(p.y-r.y)>=r.x){vec4 b=at(x,2);if(abs(p.y-b.y)<b.x){j=2;r=b;}}}
  float d=(p.y-r.y)/max(r.x,.01);
  if(abs(d)>=1.){
    /* its shadow on the page */
    float s=0.;for(int i=1;i<3;i++){vec4 o=at(x,i),q=at(x-int(.2*(i==2?TK:o.z)/CELL),i);if(i==2)o=q;if(q.x>0.&&p.y>q.y)s=max(s,.36*ss(1.10,.74,abs(p.y-o.y-.26*o.z)/max(q.x,1.))*ss(8.,40.,o.z));}if(s<.01)discard;
    Z=vec4(s,0.,1.05/8.,.05);K=vec4(0.,0.,0.,1.);return;}
  float rr=r.x,edge=(1.-abs(d))*rr,rim=max(1.4,rr*.020);bool line=edge<rim*max(1.,CELL*LOW);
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
  const { G, S, U } = E, gl = G.gl, cv = U.canvas(8, 8), x = U.ctx(cv), tex = G.tex(8, 8, {}), range = document.createRange(); let at = -1e9, key = '', of = '', lines = [], other = true, n = 0, root = null;
  /* whether they may have moved: what is written, how it is dressed and how far a column is scrolled. As long as they are not on the page at all (coming straight from another section) they are
     looked for again, or the metal would lie over them for a second and a half and then make room for all of them at once */
  const see = () => { other = true; }, seen = new MutationObserver(see);
  function read(now) {
    if (now - at < 260 || !(other || !root || !root.isConnected || S.secK < 1 || now - at > 1500)) return; at = now; other = false; const e = V.find(sel)[0]; if (e !== root) { end(); root = e; if (root) { seen.observe(root, { subtree: true, childList: true, characterData: true, attributes: true }); root.addEventListener('scroll', see, { capture: true, passive: true }); } } lines = []; n++; if (!root) return;
    const panes = [...root.querySelectorAll('.m-pane,.m-queue ol')].filter((e) => getComputedStyle(e).overflowY !== 'visible').map((e) => ({ e, r: e.getBoundingClientRect() })), walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    for (let t; (t = walk.nextNode()) && lines.length < 260;) {
      if (!t.data.trim()) continue; const el = t.parentElement; if (!el || el.closest('.sr,[hidden]')) continue; range.selectNodeContents(t);
      for (const r of range.getClientRects()) { let y0 = r.top, y1 = r.bottom; const pane = panes.find((p) => p.e.contains(el)); if (pane) { y0 = Math.max(y0, pane.r.top); y1 = Math.min(y1, pane.r.bottom); } if (r.width < 3 || y1 - y0 < 3 || y1 < 0 || y0 > S.h || r.left > S.w || r.right < 0) continue; lines.push({ x: r.left, y: y0 + S.oy, w: r.width, h: y1 - y0, t: r.height > 44 ? t.data : '', el, list: !!pane && pane.e.className === 'm-pane' }); }
    }
    root.querySelectorAll('input[type=search]').forEach((e) => { const r = e.getBoundingClientRect(); if (r.width) lines.push({ x: r.left, y: r.top + S.oy, w: Math.min(r.width, 14 + 9 * (e.value || e.placeholder || '').length), h: r.height, t: '', el: e }); });
    root.querySelectorAll('button svg,.row svg').forEach((e) => { const r = e.getBoundingClientRect(), pane = panes.find((p) => p.e.contains(e)); if (r.width > 8 && r.top < S.h && r.bottom > 0 && (!pane || (r.top + r.height / 2 > pane.r.top && r.top + r.height / 2 < pane.r.bottom))) lines.push({ x: r.left, y: r.top + S.oy, w: r.width, h: r.height, t: '', el: e, sign: true }); });
  }
  const end = () => { seen.disconnect(); if (root) root.removeEventListener('scroll', see, { capture: true }); };
  return {
    read, end, get lines() { return lines; }, get n() { return n; },
    bind(u, unit) {
      const l = lines, pic = V.pictures.filter((p) => p.kind === 'cover'), now = [S.w, S.h, pic.map((p) => p.id + ':' + p.version + ':' + Math.round(there(p) * 4)).join()].join('|'), k = of === n + now ? key : now + l.map((q) => [q.x | 0, q.y | 0, q.w | 0].join()).join(';'); of = n + now;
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
  let was = 0, tick = -1, loud = 0, on = false, head = 0, late = 0, even = 0, name = '', bits = [], before = [], T = 0, front = 9, full = 0, swell = 0.55, at = null, side = 0, sideT = 0, room = -1, want = 1, low = 0, cover = null, done = '', down = 1;
  const [R0, W0, R1, Y1, W1] = Array.from({ length: 5 }, () => new Float32Array(N)), player = () => window.AphesisMusic && window.AphesisMusic.player, covers = () => V.pictures.filter((p) => p.kind === 'cover');
  /* where the line lies. Its thickness grows by the same share for every step along the page, as a horn does; W is how far
     a place is from the φ, counted in the thickness there, so that drops keep their distance and their speed. It hangs a
     little between the right side and the left: under the words of the player, above the sentence in the corner. The
     longer the list is, the less of the foot is free, and the thinner it lies there, until all its weight is at the left */
  function lay(dt) {
    const s = S.seal, nar = S.w < 900, z = U.clamp(S.h / 900, 0.8, 1.7), f = E.fine, W = Math.min(N, E.fw), x0 = s.x + s.s * 0.785, y = s.y + s.s / 2, i0 = Math.max(0, Math.floor(x0 / f)); want = nar ? 1 : U.smooth(14 * z, 200 * z, S.h - 64 * z - low);
    room = room < 0 || V.hold || Math.abs(want - room) < 1e-4 ? want : room + (want - room) * (1 - Math.exp(-dt * 2.4)); if (at && at.of === [x0, y, room, E.size].join()) return at;
    const a = nar ? 3.6 : 4.6 * z, b = nar ? 7 : 13 * z, c = nar ? 8 : 15 * z, d = nar ? Math.min(56, S.h * 0.067) : 105 * z, kt = Math.log(b / a) / Math.max(1, S.w - x0), kr = Math.log(d / c) / S.w, y0 = S.h - 178 * z, xl = S.w * 0.68, sink = (119 * z) / (d - d * Math.exp(-kr * xl)), up = 31 * z; let w = 0;
    for (let i = i0; i < W; i++) { const R = R0[i] = a * Math.exp(kt * ((i + 0.5) * f - x0)); W0[i] = w; w += f / R; } w += 1;
    for (let i = W - 1; i >= 0; i--) {
      const x = (i + 0.5) * f, R = d * Math.exp(-kr * x), q = x / (108 * z), g = Math.exp(-q * q), e = U.smooth(xl, S.w, x), r = nar ? R : U.lerp(7.5 * z + 78 * z * g, R, room);
      R1[i] = r; Y1[i] = nar ? S.h - 76 - R : U.lerp(S.h - 58 * z - 92 * z * g - 12 * z * e, y0 + sink * (d - R) - up * e, room); W1[i] = w; w += f / r;
    }
    const of = (t) => (x) => t[U.clamp(Math.floor(x / f), 0, W - 1)]; return { of: [x0, y, room, E.size].join(), x0, y, i0, W, all: w, nar, lie: nar ? 2 * d + 80 : 0, R1: of(R1), y1: of(Y1), w0: of(W0), w1: of(W1) };
  }
  /* how loud it was when what is now at s went in: a value is kept with every held drawing, and between two of them all have gone on by a part of a place */
  const past = (n) => hist[((head - n) % HIST + HIST) % HIST], heard = (s) => { const v = Math.max(0, U.clamp(s, 0, 1.2) * 1.9 * 12 - late), i = Math.floor(v), f = v - i; return past(Math.min(i, HIST - 2)) * (1 - f) + past(Math.min(i + 1, HIST - 1)) * f; };
  /* how thick it is at w, where it can be R thick, into place k: a neck, and in it the nearest drop on either side; then the swell that goes through it, and what a hand has struck */
  function bump(w, s, R, k, sw, sa) {
    const g = (T - w) / STEP, own = s < front || !before.length ? bits : before, n = own.length / 8 * 9, b = full * (own === bits ? 1 - U.smooth(front - 0.30, front, s) : 1), i = Math.round(g), neck = U.lerp(0.76, 0.25, b); let h3 = 0, one = 0;
    if (b > 0.02 && n) for (let j = 0; j < 2; j++) {
      const q = j ? (g > i ? i + 1 : i - 1) : i, c = ((q % n) + n) % n; if (c % 9 === 8) continue; const big = own[Math.floor(c / 9) * 8 + c % 9], a = (big ? 0.50 + 0.47 * heard(s) : 0.33 + 0.08 * heard(s)) * Math.sqrt(b), e = Math.abs(g - q) * STEP / a;
      if (e < 1) { const h = a * Math.sqrt(1 - e * e); h3 += h * h * h; one = Math.max(one, big ? 1 : 0.4); } if (e < 1.95) { const h = 0.33 * a * Math.exp(-Math.pow(e / 1.1, 5)); h3 += h * h * h; }
    }
    let r = Math.cbrt(neck * neck * neck + h3); if (sa > 0.001 && Math.abs(w - sw) < 11) r += sa * Math.exp(-Math.pow((w - sw) / 1.8, 2));
    for (const q of struck) { const a = (E.now - q.t) / 1000, d = Math.abs(w - q.w) - a * 4.4; if (Math.abs(d) < 2) r += 0.30 * Math.exp(-a * 1.5) * Math.exp(-d * d * 2.2); }
    sent[k] = Math.min(r, 1.12) * R; sent[k + 3] = one;
  }
  return {
    touch: true, words: 0, close: 13,
    progs: [prog],
    read(now) {
      const n = words.n; words.read(now); if (n === words.n) return; low = 0; if (S.w >= 900) words.lines.forEach((q) => { if (q.list) low = Math.max(low, q.y + q.h); });
      const c = V.find('.m-cover')[0], r = c && c.getBoundingClientRect(); cover = r && r.width ? { right: r.right, bottom: r.bottom + S.oy } : null;
    },
    /* it goes on while something is played, or on its way in or out, and as long as a blow is felt in it */
    live() { const P = player(), a = P && P.audio; return !!(a && !a.paused && a.currentTime > 0) || struck.length > 0 || (P && P.current ? full < 1 || front < 9 : full > 0) || Math.abs(want - room) >= 1e-4; },
    key: (s) => [E.common(s), words.n, S.seal.x, S.seal.y].join(),
    /* the columns of words keep the page clean round them as far down as the metal; a line of words that lies over the metal
       is cut out of it, by itself */
    quiet(add) {
      if (!at) return; const top = (x) => at.y1(x) - at.R1(x) * 1.02;
      const block = (l, t, w, b) => { if (at.nar) { t = Math.max(t, 84); b = Math.min(b, S.h - at.lie - 14); } const h = Math.min(b, Math.min(top(l), top(l + w)) - 19) - t; if (h > 6 && w > 6) add({ left: l, top: t, width: w, height: h }, U.clamp(S.secK * 1.6), 2, 15, 4); };
      V.words().forEach((r) => {
        /* the player's picture is made of the place itself: only the words under it and beside it are kept clear */
        if (r.k === 'deck' && cover) { const cb = cover.bottom, cr = cover.right; block(r.left, Math.max(r.top, cb + 6), r.width, r.top + r.height); if (cr < r.left + r.width * 0.7) block(cr + 6, r.top, r.left + r.width - cr - 6, Math.min(cb + 6, r.top + r.height)); }
        else block(r.left, r.top, r.width, r.top + r.height);
      });
      let n = 0; words.lines.forEach((q) => { if (at.nar && q.y > S.h - at.lie - 12) return; const c = U.clamp(q.x + q.w / 2, 0, S.w), y = at.y1(c), R = at.R1(Math.max(0, q.x)) * 1.05; if (n < 18 && q.y + q.h * 0.92 > Math.min(y, at.y1(q.x)) - R - 1 && q.y < y + R + 6) { n++; add({ left: q.x, top: q.y + (q.sign ? 0 : q.h * 0.12), width: q.w, height: q.h * (q.sign ? 1 : 0.80) }, U.clamp(S.secK * 1.6), 3, 11, 4); } });
    },
    draw() {
      const dt = Math.min(0.2, (E.now - was) / 1000 || 0), held = E.frozen || E.step !== tick, P = player(), c = P && P.current, t = c ? [c.shown || c.title || c.name || '', c.artistName || c.artist || ''].join(' ').trim() + ' ' : ''; was = E.now; tick = E.step; late = E.run - E.step;
      at = lay(dt); if (t !== name) { if (t) { before = full > 0.3 ? bits : []; bits = bitsOf(t); front = V.hold ? 9 : 0; } name = t; }
      /* what is in it stays in it while the player rests, and does not move; without a track it runs together again */
      const to = t ? 1 : 0; full = V.hold ? to : U.clamp(full + Math.sign(to - full) * dt / (to ? 0.5 : 1.6)); front = Math.min(9, front + dt / 1.5);
      if (held) { const l = ear.level(), v = U.clamp((on = l.on) ? (l.heard ? 0.20 + l.rms * 3.4 : 0.72 + 0.2 * Math.sin(E.t * 5.1) * Math.sin(E.t * 1.7)) : t ? 0.36 : l.rms * 6); loud = Math.abs(v - loud) < 1e-6 ? v : loud + (v - loud) * 0.55; const h = V.hold ? 0.8 : loud; even = Math.fround(h) === hist[head] ? even + 1 : 0; head = (head + 1) % HIST; hist[head] = h; }
      if (!E.frozen && !V.hold && on) T += SPEED * dt; if (!E.frozen && !V.hold) swell = (swell + dt / 17) % 1; if (V.hold) T = 0.35;
      while (struck.length && E.now - struck[0].t > 2600) struck.shift();
      const f = E.fine, W = at.W, sw = at.all - 1.5 - 13 * (1 - swell) * 1.15, sa = 0.27 * U.smooth(0, 0.22, swell) * (1 - full), alone = V.pictures.find((p) => p.kind === 'cover' && bare(p)); let drop = 0;
      /* the drop by itself: it swells on the line, falls to its place, and goes back when a picture comes. Whoever leaves the room leaves it where it is, and there it falls apart: on its way back
         it would go under the words */
      const put = () => {
        if (S.route === 'music') down = there(alone); const b = alone.box, k = down, R = drop = Math.min(b.w, b.h) * 0.40 * Math.cbrt(U.smooth(0, 0.45, k)), X = b.x + b.w / 2, y = U.lerp(at.y + R * 0.9, b.y + b.h / 2, U.smooth(0.3, 1, k)), a = 0.018 + (on ? 0.15 * loud : 0), s1 = Math.sin(E.t * 7.1), s2 = Math.sin(E.t * 4.7 + 1);
        for (let i = Math.max(0, Math.floor((X - R) / f)), e = Math.min(W - 1, Math.ceil((X + R) / f)); i <= e; i++) { const q = ((i + 0.5) * f - X) / R; if (q * q >= 1) continue; const c = (2 * N + i) * 4; sent[c] = R * Math.sqrt(1 - q * q) * (1 + a * (s1 * (0.5 - 1.5 * q * q) + 0.7 * s2 * q * (1 - q * q) * 2.6)); sent[c + 1] = y; sent[c + 2] = R; sent[c + 3] = 1; }
      };
      sent.fill(0, 8 * N, 12 * N); if (alone) put(); const same = [at.of, name, T, full, front, sa > 0.001 ? sw : '', full > 0.02 && even < HIST ? [head, late] : '', struck.length ? E.now : ''].join();
      if (same !== done) {
        done = same; sent.fill(0, 0, 8 * N); for (let i = 0; i < W; i++) {
          const x = (i + 0.5) * f, k = (N + i) * 4; if (i >= at.i0) { const R = R0[i], c = i * 4; bump(W0[i], 0.42 * (x - at.x0) / (S.w - at.x0), R, c, sw, sa); const q = sent[c] + (x - at.x0 < 400 ? 9 * Math.exp(-(x - at.x0) / 9) : 0); sent[c] = q < 7 ? (Math.round(q / f - 0.5) + 0.5) * f : q; sent[c + 1] = (Math.floor(at.y / f) + 0.5) * f; sent[c + 2] = R; }
          bump(W1[i], 0.46 + 0.54 * (1 - x / S.w), R1[i], k, sw, sa); sent[(3 * N + i) * 4] = W1[i]; sent[k + 1] = Y1[i]; sent[k + 2] = R1[i];
        }
      }
      /* the hand: where it passes from one side of the metal to the other */
      const px = S.ptr.x, py = S.ptr.y, near = Math.abs(py - at.y) < Math.abs(py - at.y1(px)), over = !S.ptr.seen || (near && px < at.x0) ? 0 : (near ? 1 : 3) * (py > (near ? at.y : at.y1(px)) ? 1 : -1);
      if (side && over === -side && E.now - sideT > 160) { struck.push({ w: near ? at.w0(px) : at.w1(px), t: E.now }); if (struck.length > 5) struck.shift(); sideT = E.now; } side = over;
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex); gl.pixelStorei(gl.UNPACK_ROW_LENGTH, N); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, W, 4, gl.RGBA, gl.FLOAT, sent); gl.pixelStorei(gl.UNPACK_ROW_LENGTH, 0);
      covers().forEach((p) => { if (!bare(p)) E.relief(p, { yaw: 0.09 * Math.sin(Math.floor(E.t * 1.05) * 0.5), pitch: -0.03, depth: 0.24, z: 60, reach: 0.85, outward: 2.4, pad: 0.42 }); });
      const u = (prog.use(), prog.u); gl.disable(gl.DEPTH_TEST); G.bind(u.RT, 0, tex); words.bind(u.ENV, 1); gl.uniform2f(u.R, S.w, S.h); gl.uniform1f(u.CELL, f); gl.uniform1f(u.LOW, 1 << E.low); gl.uniform1f(u.TT, V.hold ? 0 : E.t); gl.uniform1f(u.TK, drop); gl.uniform1f(u.CALM, 1 - full); gl.uniform1f(u.LAST, W - 1); G.full(); gl.enable(gl.DEPTH_TEST);
    },
    marks(m) {
      const c = E.cell, P = player(), a = P && P.audio, d = a && isFinite(a.duration) ? a.duration : 0; if (!d || !P.current || !at) return;
      m.lit((at.x0 + 10 + (S.w - at.x0 - 22) * U.clamp(a.currentTime / d)) / c, at.y / c, S.phone ? 5 : 7);
    },
    end() { ear.end(); words.end(); },
  };
}
