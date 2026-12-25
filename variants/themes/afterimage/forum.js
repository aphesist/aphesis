/* forum: a thaumatrope, a card on two cords with a head on each side. One is turned to you and is silver; the other you only
   remember, and it has the colour of a memory of that age. When the card is spun the two are in one another and neither can
   be had without the other, which is a conversation. In a thread one has come so close that the card's edge is out of sight:
   they have turned round and face each other over what is being said, once for every post, and the longer ago it was said the
   further the colour of that exposure has gone. A picture somebody posted, when it is opened, is such a card again: it hangs on
   its cords from the two mouths and turns so fast that it stands still. */
const FORUM = {
  id: 'forum', uses: ['pic'], side: 0, page: { thread: false, posts: 0, words: null },
  /* the card with the two; with a picture on it, which turns; and on a narrow page, with what they leave on the eye */
  kinds: [0, 1, 2], kind: (S, st, c) => (c.air[0] > 0 ? 1 : c.foot[0] > 0 ? 2 : 0),
  /* how uneven the dark round the words is (rg), and the paper of the card, as it lies when it is turned to you (b) */
  made: [{ id: 'paper', key: (S, st, c) => [c.card[0], c.card[1]].map((v) => v.toFixed(1)).join(), glsl: `
vec4 made(vec2 p){vec2 d=p-Q0.xy;return vec4(fb(p*.012/UN+3.),fb(p*vec2(.05,.006)/UN+9.),(fb(d*vec2(.045,.5)/UN)+fb(d*.02/UN))*.5,1.);}`, put(gl, u, S, st, c) { gl.uniform4f(u.Q0, ...c.card); } }],
  glsl: `
vec2 bend(vec2 p){return vec2(p.x,Q0.y+(p.y-Q0.y)/max(abs(Q0.w),.045));}
/* the cord, two strands wound round one another: tighter when the card has been turned */
vec3 strand(vec2 q,float tw){float u=q.x/UN,A=mix(15.,3.1,smoothstep(-8.,46.,u))*smoothstep(-22.,-6.,u),w=.115+.05*Q1.z,a=u*w+tw,y=A*sin(a),sl=A*cos(a)*w,d=abs(q.y/UN-y)/sqrt(1.+sl*sl),z=.5+.5*cos(a);return vec3(.86,.89,.95)*smoothstep(1.9,.7,d)*(.16+.60*z)*(.7+.3*sin(u*1.9+a*2.))*step(-20.,u);}
vec3 cord(vec2 q,float tw){return strand(q,tw)+strand(q,tw+3.14159);}
void set(inout Film f){vec2 p=f.p;vec3 air=LAY0.rgb,now=NOW,by=vec3(0.),be=vec3(0.);
float q=smoothstep(.0,.80,textureLod(DARK,un(p+vec2((air.r-.5)*150.+(air.g-.5)*90.,(air.r-.5)*60.*Q1.w)*UN*(1.-.78*Q1.w)),0.).r);
#if KIND==1
/* the card of a picture: what is beside it stays where it is, and all the places it goes through as it turns are in the air */
be=lightAt(p)*Q2.x;for(int i=0;i<5;i++){float c=cos((float(i)+Q2.y)*.314);vec2 b=vec2(p.x-Q0.x,(p.y-Q0.y)/max(c,.02));float r=length(b),g2=length(vec2(b.x,b.y/max(c,.02)))/max(r,1.);by+=vec3(.55,.58,.66)*smoothstep(1.5,0.,abs(r-Q0.z)/g2)*(.10+.16*c)*Q2.x;}
#endif
float co=max(abs(Q0.w),.045),si=sqrt(max(1.-co*co,0.))*sign(Q0.w+1e-4),Rd=Q0.z;vec2 d=vec2(p.x-Q0.x,(p.y-Q0.y)/co);float r=length(d),gr0=length(vec2(d.x,d.y/co))/max(r,1.),e=(r-Rd)/gr0;
/* its edge has a thickness, seen while it turns */
vec2 d2=vec2(p.x-Q0.x,(p.y-Q0.y-12.*UN*si)/co);float r2=length(d2),e2=(r2-Rd)/(length(vec2(d2.x,d2.y/co))/max(r2,1.)),in0=smoothstep(1.,-1.,e),th=smoothstep(1.,-1.,e2)*(1.-in0);
float lt=.5+.5*dot(d/max(r,1.),vec2(-.6,-.8)),shade=1.-.55*smoothstep(70.*UN,0.,abs(e))*step(0.,e);
vec3 card=vec3(0.);if(in0>0.){float fi=1.2*textureLod(M0,1.-abs(mod(un(bend(p)),2.)-1.),0.).b;
card=vec3(.024,.025,.029)*(.5+.95*fi)+vec3(.050,.053,.064)*pow(max(0.,1.-abs(dot(d/Rd,vec2(.62,.78))+.30-1.6*si)),5.);
/* a line pressed into it all round, and the rim where the light catches it */
card+=vec3(.34,.36,.41)*(smoothstep(1.5,0.,abs(e+17.*UN))*.42+smoothstep(1.2,0.,abs(e+22.*UN))*.22)*(.25+.75*lt)+vec3(.62,.65,.72)*smoothstep(2.6*UN,0.,abs(e+1.4*UN))*(.16+.84*lt*lt);
/* the holes the cords go through */
vec2 hl=vec2(abs(d.x)-(Rd-46.*UN),d.y*co);float ho=length(hl/vec2(1.,co))-9.*UN;card=mix(card,vec3(.002),smoothstep(1.,-1.,ho));card+=vec3(.5,.52,.58)*smoothstep(1.8,0.,abs(ho-1.5*UN))*.55;}
/* what has been laid on the sheet itself, the past places of the letter, goes on beside the card */
vec3 back=max(f.light-f.seen,0.);f.light=mix((back+by)*shade+be,f.light+card+by*.5,in0);f.light=mix(f.light,vec3(.30,.32,.36)*(.35+.65*lt),th);f.base*=mix(shade,.35,in0);f.ghost*=in0;
f.light+=now*.05*exp(-max(e,0.)/(90.*UN))*(1.-in0)*(1.-Q1.w);
if(abs(p.y-Q0.y)<26.*UN&&abs(p.x-Q0.x)>Rd-70.*UN){float sx=p.x<Q0.x?-1.:1.;vec3 c=cord(vec2((p.x-Q0.x)*sx-(Rd-46.*UN),p.y-Q0.y),Q1.y*sx);f.light=mix(f.light,c,step(.02,hi(c))*step(abs(p.x-Q0.x),Q2.z));}
#if KIND==2
/* what they leave on the eye, further down, and the cord between their mouths */
vec2 v=(p-vec2(R.x*.5,Q3.y))/vec2(R.x*.34,Q3.x*.40);float dd=dot(v,v);if(dd<9.){float l=clamp(hi(lightAt(p-vec2(0.,Q3.x)))*2.6,0.,1.),g3=exp(-dd)*(.72+.5*fb(p*.02/UN));f.light+=mix(flight(min(Q2.y+.2,7.))*.40,vec3(.36,.50,.09),smoothstep(-.55,.55,v.x+(air.r-.5)*.6))*g3*(1.-l)*Q3.z;}
vec2 c=vec2(p.x-(R.x*.5-Q3.w),p.y-Q2.w-9.*sin(3.14159*clamp((p.x-R.x*.5+Q3.w)/(2.*Q3.w),0.,1.)));if(c.x>0.&&c.x<2.*Q3.w&&abs(c.y)<26.*UN){vec3 cd=cord(vec2(c.x+60.*UN,c.y),Q1.y);f.light=mix(f.light,cd,step(.02,hi(cd))*Q3.z);}
#endif
f.light=mix(f.light,Q1.x>.1?calm(f.light,Q1.x):f.light/(1.+hi(f.light)/Q1.x)*.9,q);f.ghost*=1.-.94*q;f.wear=mix(1.,.75,in0);}`,
  spin(t, n, len) { this.go = { t, n, len, s: this.side }; },
  look(S) { this.page = { posts: V.find('.posts .post').length, words: S.tall && S.w <= 820 ? written('h1 .gloss,h1 .w').map((r) => ({ left: r.left - 9, top: r.top - 6, width: r.width + 18, height: r.height + 12 })).concat(column('.lede,.tools button')) : null }; },
  cue(S, st, f, api) {
    const ph = S.tall && S.w <= 820, un = ph ? S.vh / 844 * 0.62 : Math.min(S.h / 900, S.w / 1360), t = st.time, T = CALM ? t : S.t, col = said('forum')[0] || { left: S.w / 2 - 320 * un, width: 640 * un, top: 0, height: S.h }, thread = document.documentElement.classList.contains('is-thread'), pw = Math.min(S.w / 390, S.vh / 760), L = col.left, Rr = L + col.width, hd = [], quiet = stands();
    const y = S.oy + S.vh * (ph ? 0.475 : 0.5), Y = (v) => S.oy + v * pw, silver = [1, 1.02, 1.07], posts = this.page.posts;
    /* it is spun when one comes in, when a thread is opened, and now and then, but not beside somebody who is just going through the page */
    if (S.scroll !== this.at) { this.at = S.scroll; this.next = Math.max(this.next, T + 8); }
    if (thread !== this.was) { if (this.was !== undefined && !quiet) { api.leaves(0.7); this.spin(T, 2, 1.1); } this.was = thread; }
    if (!quiet && T > this.next) { this.spin(T, 3, 2.1); this.next = T + 38; clock.flash(S.t, 0.5); }
    let a = 0; if (this.go) { const k = U.clamp((T - this.go.t) / this.go.len); a = (1 - Math.pow(1 - k, 2.1)) * this.go.n * Math.PI; this.side = (this.go.s + Math.floor(a / Math.PI + 0.5)) % 2; if (k >= 1) { this.go = null; a = 0; } }
    const spun = this.go ? 1 : 0, by = thread ? 1 : 0; this.wound = toward(this.wound || 0, spun, 0.2, f); this.turns = (this.turns || 0) + (spun ? 0.9 : CALM ? 0 : 0.012) * f; const sway = 0.045 * Math.sin(Math.floor(t * 4) * 0.19), mem = lightOf(Math.max(0.6, clock.p)).map((v) => v * 1.05 + 0.05);
    this.near = this.near === undefined ? by : toward(this.near, by, 0.4, f); const cx = L + col.width / 2, Rd = Math.max(U.lerp(ph ? 690 : 560, ph ? 1400 : 1080, this.near) * un, col.width / 2 + 120 * un);   /* the cords never cross the column */
    /* a picture opened: as large as the page lets it be, and turning */
    const pic = V.pictures.find((q) => q.kind === 'viewer'), open = !!pic && pic.going >= 0, b = pic && pic.box, R1 = ph ? S.w * 0.46 : Math.min(S.vh * 0.43, S.w * 0.29), px = b ? b.x + b.w / 2 : S.w / 2, py = b ? b.y + b.h / 2 : y;
    if (open !== !!this.open) { this.open = open; if (!quiet) { api.leaves(0.7); api.burnIn(1.0, 2.6); this.spin(T, open ? 3 : 2, open ? 1.7 : 1.1); }   /* never more than three half turns in a second: each of them is a flash */ st.clear = 1; }
    if (pic) { const w0 = 1.93 * R1 / Math.hypot(b.w, b.h); this.pic = [px, py, b.w * w0, b.h * w0]; }
    if (open && !ph) {
      /* they stand so near that the iron in them would be bars across the corners of the page, the letter's as well: here a ray hardly finds it */
      const s = 80 * un, n = Math.max(2, Math.min(4, posts));
      for (let i = 0; i < n; i++) { const old = n - 1 - i, d = i % 2 ? 1 : -1, k = old >> 1, c = old ? lightOf(0.5 + old * 0.95) : silver; hd.push({ of: 'head', yaw: (d < 0 ? 315 : 135) - d * k * 3, pitch: -4, roll: -d * (18 - k * 8), x: px + d * (R1 + 78 * un + 3.9 * s + k * 18 * un), y: py - 1.55 * s + k * 14 * un, s, iron: 0.2, col: c.map((v) => v * (old ? 0.8 : 0.9)), side: d }); }
    } else if (open) { /* on a narrow page there is only the card */ } else if (ph) {
      /* a narrow page has no room beside the words, so the two stand at its head, nose to nose across the title, and the dark
         between them is a vase as much as they are faces. Further down the eye still has them, turned over: the vase is light
         there, and they are what is not. In a thread one has come close, at the right edge, as often as it has spoken */
      const nod = 1.6 * Math.sin(Math.floor(t * 2) * 0.23), still1 = (i) => rnd(Math.floor(t * 0.33 + i * 0.37) + i * 31) - 0.5;
      if (!thread) { const s1 = 78 * pw; [1, -1].forEach((d, i) => hd.push({ of: 'head', yaw: (d > 0 ? 315 : 135) - d * nod, pitch: -4, roll: d * (8 + nod * 0.4), x: S.w / 2 - d * (10 * pw + 4.93 * s1), y: Y(100), s: s1, col: this.side === i ? mem : silver, side: d })); }
      else { const n = Math.max(2, Math.min(7, posts)); for (let i = 0; i < n; i++) { const old = n - 1 - i, up = (i + n) % 2, k = old >> 1, c = old ? lightOf(0.5 + old * 0.95).map((v) => v * 0.95 / (1 + k * 0.12)) : silver, e = still1(i) * 3;
        hd.push(up ? { of: 'head', yaw: 135 + e, pitch: -4, roll: -10 + k * 8 + e * 0.4, x: S.w + (192 + k * 25) * pw, y: Y(118 + k * 8), s: 84 * pw, col: c, side: -1 } : { of: 'head', yaw: 315 + e, pitch: -4, roll: 12 + k * 8 - e * 0.4, x: (-78 + k * 27) * pw, y: S.oy + S.vh - (244 - k * 22) * pw, s: 60 * pw, col: c.map((v) => v * 0.8), side: 1 }); } }
    } else if (!thread) {
      const s = 80 * un, nod = 3 * Math.sin(Math.floor(t * 2) * 0.23), face = [this.side === 0, this.side === 1], off = 100 * un;
      hd.push({ of: 'head', yaw: 135 + nod, pitch: -4, roll: -13 + nod * 0.5, x: cx - off, y: y + 6 * un, s, iron: 0.2, col: face[0] ? silver : mem, side: -1 }, { of: 'head', yaw: 315 - nod, pitch: -4, roll: 15 - nod * 0.5, x: cx + off, y: y + 22 * un, s, iron: 0.2, col: face[1] ? silver : mem, side: 1 });   /* (their iron stands behind the column, and when that goes it would outlast them) */
    } else {
      const s = 84 * un, still1 = (i) => rnd(Math.floor(t * 0.33 + i * 0.37) + i * 31) - 0.5, n = Math.max(2, Math.min(7, posts)), gap = 34 * un;
      for (let i = 0; i < n; i++) { const old = n - 1 - i, d = i % 2 ? 1 : -1, c = old ? lightOf(0.5 + old * 0.95) : silver, k = (n - 1 - i) >> 1; hd.push({ of: 'head', yaw: (d < 0 ? 315 : 135) - d * k * 3 + still1(i) * 4, pitch: -4 + still1(i + 9) * 4, roll: -d * (19 - k * 9 + still1(i + 5) * 4), x: d < 0 ? L - gap - 5.0 * s - k * 20 * un : Rr + gap + 5.0 * s + k * 20 * un, y: y + (46 + k * 16) * un, s: s * (1 - k * 0.012), col: c.map((v) => v * (old ? 0.92 / (1 + k * 0.18) : 1)), side: d }); }
    }
    return {
      unit: un, words: open ? said('forum').filter((q) => q.k === 'note').map((q) => ({ left: q.left - 34, top: q.top - 18, width: q.width + 68, height: q.height + 36 })) : ph ? this.page.words || [] : [{ left: L - 38 * un, top: S.oy - 40, width: col.width + 76 * un, height: S.vh + 90 }], soft: open ? 44 : ph ? 26 : 78, things: hd, double: true, keep: 0.86, letter: lightOf(clock.p).map((v) => v * 0.5 * st.lit), titleTrail: open ? 0 : 0.9,
      card: open ? [px, py, R1, spun ? Math.cos(a) : 1] : [cx, y, Rd, Math.cos(a + sway)], cord: [this.turns, 0, open ? 1 : this.wound, ph || open ? 1 : 0], air: open ? [pic.k, quiet ? 0.4 : st.frame * 0.37 % 1, ph ? 1e5 : R1 + 66 * un, 0] : [0, clock.p, 1e5, ph ? Y(276) : 0], lim: ph ? (S.dark ? 0.17 : 0.135) : 0.045, foot: ph && !open && !thread ? [S.vh * 0.545, Y(230) + S.vh * 0.545, 1 - this.wound, 72 * pw] : [0, 0, 0, 0],
      live: spun > 0 || Math.abs(this.near - by) > 0.002 || this.wound > 0.01, draw: open && ((api) => api.picture(pic, FORUM.pic, { edge: 0.075, amount: 1.15 })),
      lamp: { rim: [0, 0, 1], rimC: [0, 0, 0], fill: [0, 0.4, 1], fillC: [0, 0, 0], at: [S.w / 2, S.h / 2, 300], atC: [0, 0, 0], reach: 100 },
      /* each is lit from its own side */
      light: (b) => ph ? { rim: [b.side * 0.92, 0.16, -0.26], rimC: b.col.map((v) => v * 2.1), rim2: [-b.side * 0.7, -0.2, 0.25], rim2C: b.col.map((v) => v * 0.16), fill: [b.side * 0.5, 0.5, 0.7], fillC: b.col.map((v) => v * 0.11) } : ({ rim: [thread ? -b.side * 0.92 : b.side * 0.92, 0.16, -0.26], rimC: b.col.map((v) => v * 2.1), rim2: [b.side * 0.7, -0.2, 0.25], rim2C: b.col.map((v) => v * 0.16), fill: [b.side * 0.5, 0.5, 0.7], fillC: b.col.map((v) => v * 0.075) }),
    };
  },
  uniforms(gl, u, S, st, api, cue) { gl.uniform4f(u.Q0, ...cue.card); gl.uniform4f(u.Q1, cue.lim, cue.cord[0], cue.cord[2], cue.cord[3]); gl.uniform4f(u.Q2, ...cue.air); gl.uniform4f(u.Q3, ...cue.foot); },
  enter(api, st, S) { this.was = undefined; this.near = undefined; this.side = 0; const t = CALM ? st.time : S.t; this.next = t + 38; if (!stands()) this.spin(t, 3, 1.9); },
  /* under a post that answers, the ghost of what it answers; and everything said has the colour of its age */
  after(S, st) {
    if (st.frame % 5 !== 1) return;
    V.find('.post .body:not([data-ghost])').forEach((e) => {
      const r = e.querySelector('a.ref'), q = r && V.find('#p-' + r.textContent.replace(/\D/g, ''))[0], b = q && q.querySelector('.body'); if (!b) { e.dataset.ghost = ''; return; }
      const c = b.cloneNode(true); c.querySelectorAll('a.ref').forEach((x) => x.remove()); const t = c.textContent.replace(/\s+/g, ' ').trim(); e.dataset.ghost = t.length > 120 ? t.slice(0, 118).replace(/\s\S*$/, '') + ' …' : t; e.__of = q;
    });
    aged('.row .meta, .post .pm', S); V.find('.post .body').forEach((e) => { const p = e.__of && e.__of.querySelector('.pm'); const v = p ? p.style.getPropertyValue('--age') : ''; if (v && e.__was !== v) { e.__was = v; e.style.setProperty('--was', v); } });
  },
};
/* text that says how long ago something was takes the colour of that age: `4 h`, `12 d`, `3 w`, or a date */
function ageOf(s) { const m = /(\d+)\s*(min|mo|[smhdwy])\b/.exec(s); if (m) return +m[1] * ({ s: 1 / 86400, m: 1 / 1440, min: 1 / 1440, h: 1 / 24, d: 1, w: 7, mo: 30, y: 365 })[m[2]]; if (/now/.test(s)) return 0; const d = Date.parse(s); return isNaN(d) ? null : Math.max(0, (Date.now() - d) / 864e5); }
function aged(sel, S) {
  const shut = S.night > 0.5; V.find(sel).forEach((e) => {
    const s = e.textContent, k = s + (shut ? 'x' : ''); if (e.__aged === k) return; e.__aged = k; const t = e.querySelector('time[datetime]'), d = t ? Math.max(0, (Date.now() - Date.parse(t.getAttribute('datetime'))) / 864e5) : ageOf(s); if (d === null || isNaN(d)) return;
    e.style.setProperty('--age', U.css(colourOf(coolness(d), 2, shut)));
  });
}
