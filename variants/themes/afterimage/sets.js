/* sets: what stands before the sheet on each screen, and how it is lit. `cue(S, st, f)` gives, for one frame of the sheet,
   the plasters and their poses, the lamps, the colour of the letter's light, and how long the sheet keeps. */
const DOORS = ['book', 'descent', 'archive', 'wall', 'forum', 'music', 'me'];
/* the two plasters: the middle they turn round, the plane where each is let go (it is broken off, and we do not see where) */
const MID = { head: [3.4, 36.4, -42.2], hand: [0, 0, 0] };
const CUT = { head: [0, 1, 0, 28.1], hand: [0, 0, 1, -5.9] }, SPAN = { head: 3.4, hand: 3.6 };
/* what a ray finds in them: bones in the hand (1 hollow), iron in the head (0 solid): from, to, thickness at both, kind, weight */
const INSIDE = {
  hand: [
    [[-0.55, -0.4, -6.4], [-0.15, 0.95, 0.12], 0.30, 0.42, 1, 1], [[0.78, -0.5, -6.4], [0.98, 0.98, -0.1], 0.30, 0.27, 1, 1],
    [[-0.40, 1.02, 0.52], [-0.24, 1.06, 0.62], 0.25, 0.23, 0, 0.6], [[0.05, 1.14, 0.48], [0.14, 1.14, 0.58], 0.24, 0.24, 0, 0.6], [[0.48, 1.12, 0.46], [0.55, 1.1, 0.56], 0.22, 0.22, 0, 0.6], [[0.86, 0.98, 0.46], [0.88, 0.95, 0.6], 0.18, 0.2, 0, 0.6],
    [[-0.56, 0.94, 0.98], [-0.5, 0.94, 1.06], 0.22, 0.2, 0, 0.6], [[-0.14, 1.08, 0.96], [-0.1, 1.08, 1.08], 0.24, 0.22, 0, 0.6], [[0.3, 1.06, 0.94], [0.34, 1.04, 1.04], 0.23, 0.2, 0, 0.6], [[0.7, 0.95, 0.94], [0.74, 0.92, 1.02], 0.2, 0.2, 0, 0.6],
    [[-0.5, 0.98, 1.34], [-0.86, 0.72, 3.34], 0.21, 0.25, 1, 1], [[-0.1, 1.08, 1.36], [-0.16, 0.86, 3.42], 0.21, 0.25, 1, 1], [[0.3, 1.03, 1.34], [0.54, 0.72, 3.26], 0.19, 0.23, 1, 1], [[0.64, 0.9, 1.3], [1.14, 0.48, 2.98], 0.18, 0.21, 1, 1], [[-0.7, 0.72, 1.0], [-1.2, 0.08, 2.2], 0.22, 0.25, 1, 1],
    [[-0.88, 0.66, 3.62], [-0.9, 0.46, 4.5], 0.2, 0.15, 1, 1], [[-0.16, 0.8, 3.7], [-0.15, 0.4, 5.02], 0.21, 0.16, 1, 1], [[-0.15, 0.34, 5.18], [-0.16, 0.2, 5.6], 0.16, 0.12, 1, 1],
    [[0.58, 0.62, 3.54], [0.63, 0.2, 4.74], 0.19, 0.15, 1, 1], [[0.58, 0.12, 4.92], [0.43, -0.2, 5.56], 0.155, 0.12, 1, 1], [[0.39, -0.3, 5.69], [0.27, -0.6, 6.12], 0.12, 0.08, 1, 1],
    [[1.2, 0.42, 3.24], [1.35, 0.03, 4.16], 0.17, 0.135, 1, 1], [[1.33, -0.03, 4.33], [1.16, -0.24, 4.83], 0.135, 0.11, 1, 1], [[1.1, -0.29, 4.95], [0.97, -0.41, 5.24], 0.11, 0.07, 1, 1],
    [[-1.23, 0, 2.36], [-1.3, -0.26, 2.95], 0.21, 0.17, 1, 1],
    [[0.9, -0.2, -6.4], [0.4, 0.5, -2.9], 0.055, 0.045, 0, 6],
  ],
  head: [
    [[1.4, 24, -42.4], [3.3, 38.9, -42.5], 0.17, 0.15, 0, 5], [[3.3, 38.9, -42.5], [3.9, 40.2, -43.4], 0.15, 0.1, 0, 5], [[-0.6, 38.4, -42.4], [6.9, 39.0, -42.2], 0.07, 0.07, 0, 6],
    [[1.6, 30.9, -40.2], [3.3, 31.7, -43.9], 0.07, 0.07, 0, 6], [[0.4, 29.2, -39.5], [2.6, 30.4, -46], 0.09, 0.09, 0, 6],
    [[5.7, 40.6, -44.2], [4.9, 39.8, -43.8], 0.09, 0.02, 0, 7], [[2.0, 41.1, -40.8], [2.4, 40.2, -41.2], 0.09, 0.02, 0, 7], [[0.2, 39.2, -39.2], [0.8, 38.9, -39.8], 0.09, 0.02, 0, 7],
  ],
};
/* a move made in n frames of 1/12 s from one value to another, starting at t0 */
const step = (t, t0, n, e) => { const k = U.clamp(Math.floor((t - t0) * 12) / n); return (e || ((x) => 1 - (1 - x) * (1 - x)))(k); };

const SETS = {
  '': {
    id: 'home',
    /* a door that is reached for changes the sheet in its own way, and has a program of its own for it (music needs none: a horse runs) */
    kinds: [0, 1, 2, 3, 4, 5, 7], bends: [1, 3], kind(S, st) { const k = st.fk > 0 ? DOORS.indexOf(st.door) + 1 : 0; return k === 6 ? 0 : k; }, runs: (st) => st.door === 'book',
    /* light got into the camera once, at the left edge: a blue that was never in front of it */
    made: [{ id: 'leak', glsl: `
vec4 made(vec2 p){vec2 q=p/R;float n=fb(p*.0055/UN+vec2(3.,8.)),n2=fb(p*.021/UN),n3=n1(p*.11/UN);float bz=q.x+(n-.5)*.46+(n2-.5)*.10,b=smoothstep(.50,-.06,bz)*(.22+.78*smoothstep(.10,.95,q.y+(n2-.5)*.3));
float tide=smoothstep(.012,.0,abs(bz-.27))*.30+smoothstep(.020,.0,abs(bz-.12))*.22;
vec3 blue=(vec3(.008,.040,.225)*b*(.35+.75*n2+.25*n3)+vec3(.02,.05,.16)*tide*b)*.72;
float g=smoothstep(.0,.018,abs(q.x-.004-(n-.5)*.02));blue+=vec3(.10,.16,.34)*(1.-g)*.5*smoothstep(.3,.9,n2+q.y*.3);return vec4(sqrt(blue),1.);}` }],
    glsl: `
vec2 bend(vec2 p){
/* print: the sheet lies in its bath */
#if KIND==1
 vec2 q=p/UN;p+=DK*UN*9.*vec2(sin(q.y*.021+T*1.3+3.*n1(q*.006+T*.2)),cos(q.x*.017-T*1.1+4.*n1(q*.007-T*.17)));
#endif
/* film: pulled on by one frame */
#if KIND==3
 p.y=mod(p.y+R.y*(1.-DK)*.999,R.y);
#endif
return p;}
void set(inout Film f){vec2 p=f.p,q=p/R;f.base+=sq3(texelFetch(M0,HERE,0).rgb)*(1.-f.lid);
/* on a wide page only the outermost corner of the breast under the head would be seen, a wedge of light beneath the passage: it has gone out down there */
if(R.x*1.15>R.y){vec2 e=max(1.-(R-p)/(vec2(120.,80.)*UN),0.);float lo=1.-smoothstep(0.,.3,e.x*e.y);f.light*=lo;f.ghost*=lo;}
#if KIND>0
vec2 c=BOX.xy+BOX.z*vec2(.5,.46),d=p-c;float r=length(d),an=atan(d.y,d.x),k=DK;vec3 now=NOW;
#endif
#if KIND==1
 float ca=water(p/UN*.026,T*1.6);
 float l=dot(f.light,vec3(.35,.4,.25));f.light=mix(f.light,vec3(.92,.96,1.)*(l*1.25+ca*.15)+now*(.05+.10*smoothstep(-.2,1.,q.y)+ca*.06),k);f.base*=1.-.7*k;f.ghost*=1.-.6*k;
#elif KIND==2
 const float N=9.;float ra=mix(length(R)*.62,BOX.z*.57,k*k*(3.-2.*k)),t0=(1.-k)*1.5+.2;if(r>ra){float y=acos(clamp(ra/r,0.,1.)),z=(an-y+t0)/6.28318*N,fz=fract(z),w=r*6.28318/N*fz*(ra/r);
 float sh=smoothstep(0.,150.*UN,w),br=.5+.5*n1(vec2(an*40.+floor(z)*9.,r*.012/UN));
 vec3 st=vec3(.030,.031,.034)*(.4+1.1*sh)*br+vec3(.50,.52,.56)*smoothstep(1.6*UN,.0,abs(w-1.6*UN))*.55*smoothstep(ra*2.6,ra,r)+now*.75*exp(-(r-ra)/(90.*UN))*(.25+.75*(1.-sh));
 f.light=st;f.base*=.35;f.ghost*=.2;f.wear=.7;}else f.light+=now*.6*smoothstep(ra-16.*UN,ra,r)*.5;
#elif KIND==3
 /* (a hole that one of the site's signs stands on is not there) */
 float m=64.*UN,px=min(p.x,R.x-p.x);float y=p.y+R.y*(1.-k);vec2 h=vec2(px-m*.5,mod(y,76.*UN)-38.*UN);float lit=1.-smoothstep(.02,.2,textureLod(DARK,un(vec2(p.x<R.x*.5?m*.5:R.x-m*.5,p.y-h.y)),0.).g),rr=length(max(abs(h)-vec2(12.,17.)*UN,0.))-5.*UN;
 float edge=smoothstep(m+1.,m-1.,px),line=smoothstep(9.*UN,7.*UN,min(mod(y,R.y),R.y-mod(y,R.y)));
 f.light=mix(f.light,vec3(0.),max(edge,line)*k);f.base=mix(f.base,vec3(.008,.008,.012),edge*k);
 f.light+=k*edge*lit*(vec3(1.75,1.78,1.8)*smoothstep(1.,-1.,rr)+now*exp(-max(rr,0.)/(9.*UN))*.8);
 float bar=step(.5,h1(vec2(floor(y/(5.*UN)),px<0.?1.:2.)))*smoothstep(1.,-1.,abs(px-6.*UN)-3.*UN);f.light+=k*edge*bar*vec3(.5,.52,.56);
#elif KIND==4
/* the three layers of the sheet, not quite on one another */
 vec2 a=vec2(-19.,5.)*UN*k;const vec3 lw=vec3(.4,.4,.2);float l0=dot(lightAt(p-a),lw),l1=dot(f.light,lw),l2=dot(lightAt(p+a*1.2),lw);
 vec3 s=vec3(.95,.10,.42)*l0+vec3(.30,.95,.10)*l1+vec3(.05,.22,1.25)*l2;f.light=mix(f.light,s*1.25,k);
 /* it falls across the closed eyes, and is only there where it falls on something */
 vec2 w=(p-vec2(R.x-392.*UN,R.y*.5+58.*UN))/UN;w=vec2(w.x*.97-w.y*.24,w.x*.24+w.y*.97);float u=w.x/470.,v=w.y/(50.+26.*u);f.light=mix(f.light,f.light*.45+band(u)*(l1*2.6+.05),k*smoothstep(1.1,.8,abs(v))*step(0.,u)*step(u,1.));
#elif KIND==5
 vec3 o=lightAt(vec2(R.x-p.x,p.y));f.light=f.light+(hi(o)*now*.9+o*.25)*k;
#elif KIND==7
 float ri=BOX.z*.60,w=1.1*UN;float a=smoothstep(w,0.,abs(r-ri));a+=smoothstep(w,0.,abs(d.x))*step(ri*.94,r)*step(r,ri*1.5)+smoothstep(w,0.,abs(d.y))*step(ri*.94,r)*step(r,ri*1.5);
 float ti=abs(fract(an/6.28318*72.)-.5);a+=smoothstep(.04,.0,.5-ti)*step(ri*1.012,r)*step(r,ri*1.032);vec2 e=min(p,R-p);float m=44.*UN;a+=(smoothstep(w,0.,abs(e.x-m))*step(m,e.y)*step(e.y,m*2.6)+smoothstep(w,0.,abs(e.y-m))*step(m,e.x)*step(e.x,m*2.6));
 f.light+=k*a*.8;
#endif
}`,
    cue(S, st) {
      const ph = S.tall, un = ph ? S.vh / 844 * 0.8 : Math.min(S.h / 900, S.w / 1360), t = st.time, c = S.center, cx = c.x + c.s / 2, cy = c.y + c.s * 0.46, at = (k) => (st.door === k ? st.fk : 0);
      /* the head sleeps, and turns a little in its sleep, frame by frame, so that its edge is left standing in the air behind it */
      const a = t % 13, tw = step(a, 6, 11, (x) => x) - step(a, 9.6, 22), lk = at('me'), fl = (0.86 + 0.14 * drift(t * 3.1) + st.lev * 0.5) * (st.closed ? 0.8 : 1);
      /* the hand goes out to the fire, stays, trembles, and gives up */
      const b = (t + 9.2) % 15, g = step(b, 2.4, 9) - step(b, 7.2, 26, (x) => x * x * (3 - 2 * x)), q = Math.floor(t * 4), sh = (0.35 + g) * 1.6;
      const head = { of: 'head', yaw: 128 - tw * 13 + 74 * lk, pitch: 6 + tw * 3 - 2 * lk, roll: 4 + tw * 2 - 4 * lk, x: ph ? S.w + 34 * un : S.w + (128 - 330 * lk) * un, y: S.oy + (ph ? 330 : 428) * un, s: 92 * un };
      const hand = { of: 'hand', yaw: 92 - 14 * g, pitch: 122 - 34 * g, roll: 20 + 10 * g, x: (ph ? 10 : 108 + 132 * g) * un, y: S.oy + S.vh - (ph ? 170 : 150 + 96 * g) * un, shake: [(rnd(q) - 0.5) * sh, (rnd(q + 9) - 0.5) * sh], s: (ph ? 50 : 62) * un, gain: ph ? 0.8 : 1 };
      const mus = at('music'), dim = 1 - 0.75 * mus, now = lightOf(clock.p), glow = clock.p > 6 ? 1.25 : 1, goes = (k) => k > 0.002 && k < 0.998;
      return {
        unit: un, things: [head, hand], keep: 0.90, letter: st.closed ? [0.95 * fl, 0.95 * fl, 0.95 * fl] : now.map((v) => v * 0.80 * fl), flows: goes(mus), live: goes(lk) || goes(mus) ? 'light' : st.door === 'book' && st.fk > 0.002, runs: st.door === 'book',
        lamp: { rim: [-0.86, 0.28, -0.42], rimC: [2.02, 2.08, 2.18].map((v) => v * dim), fill: [0.3, 0.5, 0.8], fillC: [0.044, 0.05, 0.062].map((v) => v * dim), at: [cx + 40 * un, cy, 150 * un], atC: now.map((v) => v * 1.15 * glow * fl * st.lit * dim), reach: 262 * un },
        /* it gallops behind the letter, before all the places it has just been in */
        draw: mus > 0.02 && ((api) => { const w = 900 * un, n = Math.floor(t * 12); for (let i = 5; i >= 0; i--) api.horse(n - i, [cx + (60 - 62 * i * mus) * un, cy + 40 * un, w, w * 0.625], (i ? lightOf(0.35 + i * 0.95).map((v) => v * 0.62 * Math.pow(0.9, i)) : [1.15, 1.18, 1.24]).map((v) => v * mus), 0, false, 2.4 * mus); }),
      };
    },
  },
};
