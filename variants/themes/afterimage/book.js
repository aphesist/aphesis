/* book: the bath. A print has lain in the water for too long and its picture has let go of the paper: the emulsion floats,
   a skin with the image in it, folding and opening, and the sheet it came off lies beside it, back upwards, with what is
   known about the picture typed on it. Turning the leaf crumples one skin and lets the next one open. */
const BOOK = {
  id: 'book',
  glsl: `
float rb(vec2 p,vec2 b,float r){vec2 d=abs(p)-b+r;return length(max(d,0.))+min(max(d.x,d.y),0.)-r;}
void set(inout Film f){vec2 p=f.p,w=p/UN;vec3 now=flight(PH);
/* the water, and the lamp over it */
float sr=Q3.w*exp(-dot(p-Q3.xy,p-Q3.xy)/(Q3.z*Q3.z*1.6)),ca=water(w*.0165+sr*.5*vec2(sin(length(p-Q3.xy)/UN*.11-T*6.)),T*1.1)*(1.+1.6*sr),cb=water(w*.029+vec2(9.,3.),T*1.45),dp=fb(w*.0024+vec2(T*.012,-T*.007));
vec2 lp=vec2(Q2.x,Q2.y);float lg=exp(-dot((p-lp)/(R.xy*vec2(.42,.62)),(p-lp)/(R.xy*vec2(.42,.62))));
vec3 wa=(vec3(.40,.50,.70)*(ca*.115+ca*cb*.055)+vec3(.10,.14,.24)*.10*dp)*(.22+1.05*lg)*(.35+.95*smoothstep(.28,.72,dp))+now*(.030+.05*ca)*lg*smoothstep(.35,.75,dp);
float sk=hi(texture(E,un(p)).rgb);wa*=1.-.86*quiet(p,26.*UN);f.light+=wa*(1.-.80*smoothstep(.02,.30,sk));f.base=f.base*.5+vec3(.002,.004,.010);
/* the sheet: photographic paper, back upwards */
vec4 b=Q1;if(b.z>1.){vec2 h=b.zw*.5,d=p-b.xy-h;float a=Q2.z;d=vec2(d.x*cos(a)-d.y*sin(a),d.x*sin(a)+d.y*cos(a));vec2 q=d/h;
 vec2 bw=vec2(5.*sin(q.y*2.1+.6)+2.4*sin(q.y*5.3+T*.35),4.*sin(q.x*1.7+1.)+2.*sin(q.x*6.1+T*.3))*UN;float cl=smoothstep(1.50,2.05,q.x-q.y)*26.*UN;float e=rb(d+bw+vec2(cl*.7,-cl*.7),h,4.*UN);
 float in0=smoothstep(1.,-1.,e);f.light*=1.-.68*exp(-max(e-2.*UN,0.)/(30.*UN))*step(0.,e+3.);
 if(e<1.5){float fi=fb(d*.42/UN)*.6+fb(d*.05/UN)*.5,sh=1.10-.40*smoothstep(-1.1,1.7,q.x*.62+q.y*.86)-.10*smoothstep(.6,1.,-q.x);
  vec3 k=vec3(1.00,1.035,1.09)*sh*(.93+.13*fi);
  /* it is wet from one side: darker there, and the light of the water runs over it */
  float wt=smoothstep(.30,.62,fb(d*.0075/UN+2.)*.75+(-q.x*.55-q.y*-.25)*.42-.02);k*=1.-.26*wt*(1.-Q2.w*.5);k+=vec3(.30,.36,.46)*ca*.10*(.4+wt);
  /* the maker's mark, all over the back */
  vec2 g=d/UN;g=vec2(g.x*.866+g.y*.5,-g.x*.5+g.y*.866)/vec2(152.,104.);g.x+=.5*mod(floor(g.y),2.);vec2 gf=fract(g)-.5;vec2 fq=(gf*vec2(152.,104.)/64.+vec2(.5,.46)+.25)/1.5;float ph=fq.x>0.&&fq.y>0.&&fq.x<1.&&fq.y<1.?texture(PHI,fq).r:.5;k*=1.-.075*smoothstep(.012,-.012,ph);
  /* where it is to be cut */
  vec2 m=abs(d)-(h-vec2(30.,30.)*UN);float cm=smoothstep(.9*UN,0.,abs(m.x))*step(-22.*UN,m.y)*step(m.y,14.*UN)*step(3.*UN,abs(m.y))+smoothstep(.9*UN,0.,abs(m.y))*step(-22.*UN,m.x)*step(m.x,14.*UN)*step(3.*UN,abs(m.x));k*=1.-.80*min(cm,1.);
  /* its edges, and the corner that has come up */
  k*=1.-.22*smoothstep(12.*UN,0.,-e);k+=vec3(.25)*smoothstep(3.*UN,0.,abs(e+2.*UN));float cu=q.x-q.y;k*=1.-.35*smoothstep(1.46,1.62,cu)*smoothstep(1.78,1.62,cu);k+=vec3(.30,.32,.36)*smoothstep(1.66,1.78,cu);
  f.light=mix(f.light,k,in0);f.base*=1.-in0;f.ghost*=1.-in0;f.wear=mix(1.,.35,in0);f.grain=mix(1.,.55,in0);}}}`,
  cue(S, st, f, api) {
    const ph = S.tall, un = ph ? S.w / 430 : Math.min(S.h / 900, S.w / 1360), leaf = V.find('#leaf')[0], r = leaf && rectOf(leaf), foot = ph && V.find('#foot').map(rectOf)[0], pics = V.pictures.filter((q) => q.kind === 'leaf'), now = lightOf(clock.p), t = st.time, no = V.find('#closed')[0], shut = !!no && !no.hidden;   /* a closed book has no leaf to measure: on a phone the paper then lies under the two words that say so */
    const sheet = !r ? [0, 0, 0, 0] : ph && shut ? [10, S.oy + S.vh * 0.44 + 52, S.w - 20, S.vh * 0.36] : ph ? [10, r.top - 8, S.w - 20, (foot ? foot.top + foot.height + 12 : S.h - 92 * un) - r.top + 8] : [S.w / 2 + 24 * un, S.oy + 46 * un, Math.min(S.w / 2 - 92 * un, 640 * un), S.vh - 122 * un];
    /* the hand of whoever is here stirs it, and it takes a while to lie still again */
    const p = S.ptr, a = this.p || (this.p = [p.x, p.y]), v = p.seen && !HOLD ? Math.hypot(p.x - a[0], p.y - a[1]) : 0; this.p = [p.x, p.y]; this.k = Math.min(1, (this.k || 0) * Math.pow(0.93, f) + Math.min(0.35, v / (420 * un))); if (v > 2) this.s = [p.x, p.y]; const stir = [...(this.s || [0, 0]), 130 * un, this.k];
    pics.forEach((q) => { if (q.going < 0 && !q.cut && !HOLD) { q.cut = true; api.burnIn(S, 1.0, 2.6, true); } if (q.going > 0) q.cut = false; });
    /* the hand that lets a print down into the water, and takes it out again; what lights it is the water */
    const here = pics.reduce((a, q) => Math.max(a, q.going < 0 ? q.k * 0.4 : q.k), 0); this.low = HOLD ? 1 : U.lerp(this.low || 0, here, 1 - Math.pow(0.80, f)); const sway = Math.sin(Math.floor(t * 3) * 0.12);
    return {
      unit: un, keep: 0.72, habit: 0.05, dust: 0.75, letter: now.map((v) => v * 0.5 * st.lit), words: V.words().filter((q) => q.k === 'title' || q.k === 'note'), sheet, lampAt: [ph ? S.w * 0.4 : S.w * 0.27, S.oy + S.vh * (ph ? 0.2 : 0.42), ph ? 0 : -0.006, ph ? 1 : 0],
      stir, things: ph ? [] : [{ of: 'hand', yaw: 90, pitch: 146 + 5 * sway, roll: 236 + 1.5 * sway, x: S.w / 2 + 52 * un, y: S.oy - (52 + 170 * (1 - this.low)) * un, s: 66 * un, gain: 0.9 }],
      lamp: { rim: [-0.75, -0.30, -0.22], rimC: [1.25, 1.36, 1.58], fill: [-0.35, -0.55, 0.75], fillC: [0.12, 0.145, 0.19], at: [S.w * 0.3, S.oy + S.vh * 0.55, 200 * un], atC: now.map((v) => v * 0.14), reach: 230 * un },
      solid(api) { pics.forEach((q) => { const b = q.box, z = ph ? 1.10 : 1.13, fold = q.going < 0 ? Math.pow(1 - q.k, 0.8) * 0.95 : Math.pow(1 - q.k, 1.7); api.skin(S, q, [b.x + b.w / 2 + 5 * un * Math.sin(t * 0.5), b.y + b.h / 2 + 6 * un * Math.sin(t * 0.37 + 1), b.w * z, b.h * z], fold, stir); }); },
    };
  },
  uniforms(gl, u, S, st, api, cue) { gl.uniform4f(u.Q1, ...cue.sheet); gl.uniform4f(u.Q2, ...cue.lampAt); gl.uniform4f(u.Q3, ...cue.stir); },
};
