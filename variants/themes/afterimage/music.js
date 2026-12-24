/* music: a phenakistiscope. Twelve positions of one gallop stand round a disc, and at each held frame the disc goes on by a
   twelfth of a turn, neither more nor less: so the next horse stands exactly where the last one was, and it runs. That is not
   drawn here, it is what happens. Stopped, it is a disc with twelve horses. What the disc throws on the wall runs with it, as
   bright as the sound is loud, and the time of a track is a strip of twelve frames that cool once they are over. */
const MUSIC = {
  id: 'music', uses: ['pic'], n: 0, on: 0, page: { on: false, words: [], pos: 0 },
  glsl: `
float horse(vec2 q,float n,float l){n=mod(n,12.);if(q.x<0.||q.y<0.||q.x>1.||q.y>1.)return 0.;return textureLod(X0,(vec2(mod(n,4.),floor(n/4.))+clamp(q,.01,.99))/vec2(4.,3.),l).r;}
void set(inout Film f){vec2 p=f.p;vec3 now=NOW;float q=quiet();f.light=Q3.x>.5?mix(f.light,f.light/(1.+dot(f.light,vec3(.25,.65,.10))/Q3.y)*.92,smoothstep(0.,.8,q)):f.light*(1.-.94*q);f.ghost*=1.-.9*q;
vec2 c=Q0.xy,d=p-c;float r=length(d)/Q0.w,ri=Q0.z/Q0.w,st=Q1.x,on=Q1.y,lit=.55+.45*on+LEV*1.1;const float TW=6.2831853/12.;
if(r<1.02){float al=smoothstep(1.,1.-1.5/Q0.w,r),a=atan(d.x,-d.y),z=a/TW-st*Q1.w,id=floor(z+.5),u=(z-id)*TW*r;
 /* the card */
 float gl=.5+.5*cos(a*2.-.9+st*.02);vec3 k=vec3(.040,.042,.048)*(.55+.75*fb(vec2(a*3.,r*22.)))+vec3(.055,.06,.075)*pow(gl,7.)*(.4+.6*r);
 k+=vec3(.5,.53,.6)*smoothstep(2.2/Q0.w,0.,abs(r-.985))*.6+vec3(.4,.43,.5)*(smoothstep(1.4/Q0.w,0.,abs(r-ri*1.03))+smoothstep(1.2/Q0.w,0.,abs(r-.865))*.6)*.6;
 /* the twelve, and the slots they are seen through */
 float m=(ri+.865)*.5+.012,h=(.865-ri)*.98;vec2 e=vec2(u/(h*1.62)+.5,.5-(r-m)/h);float hr=horse(e,id,.4);k+=vec3(1.05,1.09,1.16)*hr*lit*(.80+.20*step(abs(mod(id+st*Q1.w+6.,12.)-6.),.5));
 float sl=smoothstep(1.6/Q0.w,-1.6/Q0.w,max(abs(u)-.0125,abs(r-.925)-.034));k+=(vec3(1.3,1.33,1.38)*.9+now*.6)*sl*lit;k+=now*.35*exp(-max(max(abs(u)-.0125,abs(r-.925)-.034),0.)*Q0.w/(7.*UN))*lit*step(.865,r);
 /* it is lit from above: they come out of the dark, go over the top, and are gone again */
 k*=mix(1.,.035,smoothstep(.26,.60,d.y/Q0.w+.05*(1.-r)))*(1.-.95*q);
 f.light=mix(f.light,k+f.light*step(r,ri),al);f.base*=1.-al;f.ghost*=1.-al*step(ri,r);}
else f.light+=now*.10*exp(-(r-1.)*7.)*lit*(1.-q);
/* the strip of the time that has passed */
vec2 s=(p-Q2.xy)/Q2.zw;if(s.x>-.01&&s.x<1.01&&s.y>-.25&&s.y<1.25&&Q2.z>1.){float n=12.,x=s.x*n,i=floor(x),fx=fract(x),pos=Q1.z*n,hole=smoothstep(.30,.24,abs(fract(s.x*n*4.)-.5))*(smoothstep(.10,.07,abs(s.y+.09))+smoothstep(.10,.07,abs(s.y-1.09)));
 vec2 e=vec2((fx-.06)/.88,(s.y-.06)/.88);float in1=step(0.,min(min(e.x,1.-e.x),min(e.y,1.-e.y)))*step(0.,s.x)*step(s.x,1.),im=horse(vec2(e.x,(e.y-.5)*.9+.5),i,2.2),gone=clamp(pos-i,0.,1.),age=max(pos-x,0.)*.62;
 vec3 k=vec3(.02)+vec3(.55,.58,.62)*hole*.55;k+=in1*(vec3(.055,.058,.066)+im*vec3(.16,.17,.19));float past=step(x,pos);k+=in1*past*flight(age)*(.42*(1.-im)+.02)*step(.001,Q1.z);k+=vec3(1.7)*smoothstep(1.6*UN/Q2.z*n,0.,abs(x-pos))*step(.001,Q1.z);
 float al=step(-.2,s.y)*step(s.y,1.2)*step(0.,s.x)*step(s.x,1.);f.light=mix(f.light,k,al);f.base*=1.-al;}}`,
  look(S) {
    const ph = S.w < 900, np = document.getElementById('aph-np');
    this.page = {
      on: !!np && np.classList.contains('playing'), cv: places('.m-cover')[0], sk: places('.m-seek .s-track')[0], pos: this.where(V.find('.m-seek .s-fill')[0]),
      words: (ph ? written('.m-gloss,.m-title,.m-lede,.m-stats,.m-now,.m-ctl,.m-modes,.m-vol .c-lossless,.q-head,.m-views,.m-crumbs,.m-here,.m-list').concat(places('.m-search').filter(seen)) : V.words().filter((q) => q.k !== 'deck').concat(V.find('.m-caption,.m-ctl,.m-modes,.m-vol,.m-queue').map(rectOf))).filter((r) => r.width > 2 && r.top < S.h && r.top + r.height > 0).slice(0, 14).map((r) => ({ left: r.left - 10, top: r.top - 6, width: r.width + 20, height: r.height + 12 })),
    };
  },
  cue(S, st, f) {
    const { on, cv, sk, pos, words } = this.page, ph = S.w < 900, un = S.tall ? S.w / 430 : Math.min(S.h / 900, S.w / 1360), sh = sk ? Math.min(26 * un, sk.height * 0.72) : 0;
    /* the disc goes on with the held frames, by as many places as have gone by */
    if (st.frame !== this.fr) { if (on && !CALM) this.n += Math.max(1, Math.round((st.time - (this.at || st.time)) * FPS)); this.fr = st.frame; this.at = st.time; } this.on = toward(this.on, on ? 1 : 0, 0.35, f);
    const c = cv && cv.top < S.h && cv.top + cv.height > 0 && cv.height > 20 ? [cv.left + cv.width / 2, cv.top + cv.height / 2, cv.width * (ph ? 0.275 : 0.5), cv.width * (ph ? 0.515 : 0.94)] : [-9e3, -9e3, 10, 20], cover = V.pictures.find((q) => q.kind === 'cover');
    const w = ph ? Math.min(S.w * 1.05, S.vh * 0.62) : 820 * un, wall = [ph ? S.w * 0.52 : S.w * 0.36, S.oy + S.vh * (ph ? 0.835 : 0.775)], goes = this.y !== undefined && Math.abs(this.y - c[1]) > 0.2; this.y = c[1];
    return {
      unit: un, words, soft: 26, things: [], keep: 0.80 - 0.20 * this.on, habit: 0.06, letter: lightOf(clock.p).map((v) => v * 0.5 * st.lit), disc: c, run: [this.n, this.on, pos, 1], seek: sk ? [sk.left, sk.top + sk.height / 2 - sh / 2, sk.width, sh] : [0, 0, 0, 0],
      flows: goes, live: goes && 'light', still: !cover && !on && this.on < 0.003 && [this.n, st.lev.toFixed(3), clock.p, ...c, S.w, S.h].join(),
      draw(api) {
        const on = MUSIC.on, l = CALM ? 0.9 : 0.45 + Math.min(1, st.lev * 1.6);
        /* it runs, and the places it has run through are still there behind it, each in the colour of its moment; when it stands they are what never quite goes */
        const run = (x, y, z, k, dx, m) => { for (let i = m; i >= 0; i--) api.horse(MUSIC.n - i, [x - dx * z * i, y, z, z * 0.625], i ? lightOf(U.lerp(7, 0.35 + i * 0.95, on)).map((v) => v * k * U.lerp(0.30, 0.52, on) * Math.pow(0.90, i)) : [1, 1.03, 1.1].map((v) => v * k * U.lerp(0.40, 0.52 + 0.30 * l, on)), 0, false, 2.4); };
        if (ph) {   /* on one column it runs at the left of the disc, and when the disc has gone up it comes, much larger, to the foot of the page */
          const e = 1 - U.smooth(S.vh * 0.46, S.vh * 0.70, c[1] - S.oy + c[3] * 0.3), room = c[0] - c[3], z = Math.min(room * 1.08, S.vh * 0.25); if (e < 0.99 && room > 60) run(room - z * 0.44, c[1] + c[3] * 0.06, z, 1 - e, 0.10, 5); if (e > 0.01) run(wall[0], wall[1], w, e, 0.085, 5);
        } else run(wall[0], wall[1], w, 0.34 + 0.66 * on * Math.min(1, l * 1.1), 0.041, 6);
        if (cover) { const b = cover.box, z = ph ? c[2] * 1.94 : Math.min(b.w, b.h) * 0.97; api.picture(cover, [c[0], c[1], z, z], { round: true, edge: 0.02, amount: 0.95 }); }
      },
    };
  },
  /* how much of the track is over, read from the site's own line */
  where(el) { if (!el) return 0; const p = el.parentElement.getBoundingClientRect(), r = el.getBoundingClientRect(), m = /inset\([^)]*?([\d.]+)%/.exec(getComputedStyle(el).clipPath || ''); if (m) return U.clamp(1 - parseFloat(m[1]) / 100); return p.width ? U.clamp(r.width / p.width) : 0; },
  uniforms(gl, u, S, st, api, cue) { api.own(u, 0, api.HORSE()); gl.uniform4f(u.Q0, ...cue.disc); gl.uniform4f(u.Q1, ...cue.run); gl.uniform4f(u.Q2, ...cue.seek); gl.uniform4f(u.Q3, S.w < 900 ? 1 : 0, S.dark ? 0.17 : 0.135, 0, 0); },
};
