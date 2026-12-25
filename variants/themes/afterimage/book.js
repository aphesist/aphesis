/* book: the bath. A print has lain in the water for too long and its picture has let go of the paper: the emulsion floats,
   a skin with the image in it, folding and opening, and the sheet it came off lies beside it, back upwards, with what is
   known about the picture typed on it. Turning the leaf crumples one skin and lets the next one open. */
const BOOK = {
  id: 'book', uses: ['relief', 'skin'], page: { r: null, foot: null, shut: false },
  made: [
    /* the paper, as far as it lies still: how light it is (rgb), and how much of the light in the water runs over it (a). It is wet from one
       side, the maker's mark is all over its back, and it is marked where it is to be cut */
    { id: 'paper', when: (S, st, c) => c.sheet[2] > 1, box: (S, st, c) => [c.sheet[0] - 14 * c.unit, c.sheet[1] - 14 * c.unit, c.sheet[0] + c.sheet[2] + 14 * c.unit, c.sheet[1] + c.sheet[3] + 14 * c.unit], key: (S, st, c) => [c.sheet.map((v) => v.toFixed(2)), c.lie, S.tall].join(),
      glsl: `
vec4 made(vec2 p){vec2 h=Q1.zw*.5,d=p-Q1.xy-h;d=vec2(d.x*Q2.x-d.y*Q2.y,d.x*Q2.y+d.y*Q2.x);vec2 q=d/h;
 float fi=fb(d*.42/UN)*.6+fb(d*.05/UN)*.5,sh=1.10-.40*smoothstep(-1.1,1.7,q.x*.62+q.y*.86)-.10*smoothstep(.6,1.,-q.x);vec3 k=vec3(1.00,1.035,1.09)*sh*(.93+.13*fi);
 float wt=smoothstep(.30,.62,fb(d*.0075/UN+2.)*.75+(-q.x*.55-q.y*-.25)*.42-.02);k*=1.-.26*wt*(1.-Q2.z*.5);
 vec2 g=d/UN;g=vec2(g.x*.866+g.y*.5,-g.x*.5+g.y*.866)/vec2(152.,104.);g.x+=.5*mod(floor(g.y),2.);vec2 gf=fract(g)-.5;vec2 fq=(gf*vec2(152.,104.)/64.+vec2(.5,.46)+.25)/1.5;float ph=fq.x>0.&&fq.y>0.&&fq.x<1.&&fq.y<1.?textureLod(PHI,fq,0.).r:.5;
 vec2 m=abs(d)-(h-vec2(30.,30.)*UN);float cm=smoothstep(.9*UN,0.,abs(m.x))*step(-22.*UN,m.y)*step(m.y,14.*UN)*step(3.*UN,abs(m.y))+smoothstep(.9*UN,0.,abs(m.y))*step(-22.*UN,m.x)*step(m.x,14.*UN)*step(3.*UN,abs(m.x)),z=(1.-.075*smoothstep(.012,-.012,ph))*(1.-.80*min(cm,1.));
 return vec4(k*z*.75,(.4+wt)*z*.7);}`,
      put(gl, u, S, st, c, api) { api.G.bind(u.PHI, 0, api.phi); gl.uniform4f(u.Q1, ...c.sheet); gl.uniform4f(u.Q2, ...c.lie, S.tall ? 1 : 0, 0); } },
    /* the water where it is deep and where it is not, drifting, and how the lamp over it falls off: soft, so it can be small */
    { id: 'depth', at: 0.25, key: (S, st, c) => [st.time, c.lampAt].join(), glsl: `
vec4 made(vec2 p){float dp=fb(p/UN*.0024+vec2(T*.012,-T*.007));vec2 l=(p-Q2.xy)/(R*vec2(.42,.62));float lg=exp(-dot(l,l));return vec4((.22+1.05*lg)*(.35+.95*smoothstep(.28,.72,dp))*.6,dp,lg*smoothstep(.35,.75,dp),1.);}`,
      put(gl, u, S, st, c) { gl.uniform4f(u.Q2, ...c.lampAt, 0, 0); } },
  ],
  glsl: `
float rb(vec2 p,vec2 b,float r){vec2 d=abs(p)-b+r;return length(max(d,0.))+min(max(d.x,d.y),0.)-r;}
void set(inout Film f){vec2 p=f.p,w=p/UN,s=w*.0165;float sr=0.,e=1e4,in0=0.;vec4 b=Q1;vec2 h=b.zw*.5,d=p-b.xy-h,q=vec2(0.);
/* the sheet: photographic paper, back upwards, and its edge gives a little. It is dark only right behind a sign, not wherever the dark round one reaches */
float dp=1.-Q2.z;if(b.z>1.){d=vec2(d.x*Q2.x-d.y*Q2.y,d.x*Q2.y+d.y*Q2.x);d.y-=34.*UN*dp;d*=1.+.12*dp;q=d/h;vec2 g=abs(d)-h;if(max(g.x,g.y)<180.*UN){vec2 bw=(1.+5.*dp)*vec2(5.*sin(q.y*2.1+.6)+2.4*sin(q.y*5.3+T*.35),4.*sin(q.x*1.7+1.)+2.*sin(q.x*6.1+T*.3))*UN;float cl=smoothstep(1.50,2.05,q.x-q.y)*26.*UN;e=rb(d+bw+vec2(cl*.7,-cl*.7),h,4.*UN);float so=1.+70.*UN*dp;in0=smoothstep(so,-so,e)*smoothstep(0.,.5,Q2.z);}}
/* the water, and the lamp over it */
if(Q3.w>.002){vec2 g=p-Q3.xy;sr=Q3.w*exp(-dot(g,g)/(Q3.z*Q3.z*1.6));s+=sr*.5*sin(length(g)/UN*.11-T*6.);}
float ca=water(s,T*1.1)*(1.+1.6*sr);
if(in0<1.){float cb=water(w*.029+vec2(9.,3.),T*1.45),sk=hi(textureLod(X0,uv,0.).rgb);vec3 l=textureLod(M1,uv,0.).rgb;
 vec3 wa=(vec3(.40,.50,.70)*(ca*.115+ca*cb*.055)+vec3(.10,.14,.24)*.10*l.g)*l.r/.6+NOW*(.030+.05*ca)*l.b;
 f.light=f.light*(1.-.85*quiet())+wa*(1.-.86*quiet())*(1.-.80*smoothstep(.02,.30,sk));f.base=f.base*.5+vec3(.002,.004,.010);f.light*=1.-.68*exp(-max(e-2.*UN,0.)/(30.*UN))*step(0.,e+3.);}
if(e<1.5+70.*UN*dp){dim.g=mix(dim.g,smoothstep(.70,1.,dim.g),in0);vec4 l=LAY0;vec3 k=l.rgb/.75+vec3(.30,.36,.46)*ca*.10*l.a/.7;k*=mix(vec3(1.),vec3(.14,.24,.46)*(1.+2.*ca),dp);
 /* its edges, and the corner that has come up */
 k*=1.-.22*smoothstep(12.*UN,0.,-e);k+=vec3(.25)*smoothstep(3.*UN,0.,abs(e+2.*UN));float cu=q.x-q.y;k*=1.-.35*smoothstep(1.46,1.62,cu)*smoothstep(1.78,1.62,cu);k+=vec3(.30,.32,.36)*smoothstep(1.66,1.78,cu);
 f.light=mix(f.light,k,in0);f.base*=1.-in0;f.ghost*=1.-in0;f.wear=mix(1.,.35,in0);f.grain=mix(1.,.55,in0);}}`,
  look(S) { const leaf = V.find('#leaf')[0], no = V.find('#closed')[0]; this.page = { r: leaf && rectOf(leaf), foot: S.tall && V.find('#foot').map(rectOf)[0], shut: !!no && !no.hidden }; },
  cue(S, st, f, api) {
    const { r, foot, shut } = this.page, ph = S.tall, un = ph ? S.w / 430 : Math.min(S.h / 900, S.w / 1360), pics = V.pictures.filter((q) => q.kind === 'leaf'), now = lightOf(clock.p);   /* a closed book has no leaf to measure: on a phone the paper then lies under the two words that say so */
    const sheet = !r ? [0, 0, 0, 0] : ph && shut ? [10, S.oy + S.vh * 0.44 + 52, S.w - 20, S.vh * 0.36] : ph ? [10, r.top - 8, S.w - 20, (foot ? foot.top + foot.height + 12 : S.h - 92 * un) - r.top + 8] : [S.w / 2 + 24 * un, S.oy + 46 * un, Math.min(S.w / 2 - 92 * un, 640 * un), S.vh - 122 * un];
    /* it comes up from the bottom of the bath */
    this.up = sheet[2] > 1 ? (stands() || V.fresh ? 1 : Math.min(1, (this.up || 0) + f / 17)) : 0; const up = 1 - Math.pow(1 - this.up, 3);
    /* the hand of whoever is here stirs it, and it takes a while to lie still again */
    const p = S.ptr, a = this.p || (this.p = [p.x, p.y]), v = p.seen && !HOLD ? Math.hypot(p.x - a[0], p.y - a[1]) : 0; this.p = [p.x, p.y]; this.k = Math.min(1, (this.k || 0) * Math.pow(0.93, f) + Math.min(0.35 * f, v / (420 * un))); if (this.k < 0.004) this.k = 0; if (v > 2 * f) this.s = [p.x, p.y]; const stir = [...(this.s || [0, 0]), 130 * un, this.k];
    pics.forEach((q) => { if (q.going < 0 && !q.cut && !HOLD) { q.cut = true; api.burnIn(1.0, 2.6); } if (q.going > 0) q.cut = false; });
    /* the hand that lets a print down into the water, and takes it out again; what lights it is the water */
    const here = pics.reduce((a, q) => Math.max(a, q.going < 0 ? q.k * 0.4 : q.k), 0), low = this.low || 0; this.low = toward(low, here, 0.20, f); const goes = Math.abs(this.low - here) > 0.003 || this.up < 1 || this.k > 0.02 || pics.some((q) => q.going), t = goes && !CALM ? S.t : st.time, sway = Math.sin(Math.floor(st.time * 3) * 0.12);
    return {
      unit: un, keep: 0.72, habit: 0.05, dust: 0.75, soft: 26, letter: now.map((v) => v * 0.5 * st.lit), up, words: said('book').filter((q) => q.k === 'title' || q.k === 'note').map((r) => ({ left: r.left - 14, top: r.top - 10, width: r.width + 28, height: r.height + 20 })), sheet, lampAt: [ph ? S.w * 0.4 : S.w * 0.27, S.oy + S.vh * (ph ? 0.2 : 0.42)], lie: ph ? [1, 0] : [Math.cos(0.006), -Math.sin(0.006)], flows: goes, live: goes && 'light', runs: goes,
      stir, things: ph ? [] : [{ of: 'hand', yaw: 90, pitch: 146 + 5 * sway, roll: 236 + 1.5 * sway, x: S.w / 2 + 52 * un, y: S.oy - (52 + 170 * (1 - this.low)) * un, s: 66 * un, gain: 0.9 }],
      lamp: { rim: [-0.75, -0.30, -0.22], rimC: [1.25, 1.36, 1.58], fill: [-0.35, -0.55, 0.75], fillC: [0.12, 0.145, 0.19], at: [S.w * 0.3, S.oy + S.vh * 0.55, 200 * un], atC: now.map((v) => v * 0.14), reach: 230 * un },
      solid(api) { pics.forEach((q) => { const b = q.box, z = ph ? 1.10 : 1.13, fold = q.going < 0 ? Math.pow(1 - q.k, 0.8) * 0.95 : Math.pow(1 - q.k, 1.7); api.skin(q, [b.x + b.w / 2 + 5 * un * Math.sin(t * 0.5), b.y + b.h / 2 + 6 * un * Math.sin(t * 0.37 + 1), b.w * z, b.h * z], fold, stir, t); }); },
    };
  },
  uniforms(gl, u, S, st, api, cue) { api.own(u, 0, api.sheet('E0').t); gl.uniform4f(u.Q1, ...cue.sheet); gl.uniform4f(u.Q2, ...cue.lie, cue.up, 0); gl.uniform4f(u.Q3, ...cue.stir); },
};
