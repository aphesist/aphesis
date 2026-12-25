/* archive: the film itself. One strip runs down the page and every entry is a frame of it; behind it others hang to dry,
   turning slowly, with the plasters on them frame by frame. The strip is pulled on by scrolling and stands in the gate, where
   the lamp is. How dense a frame is says which stage it is in: nigredo is black, albedo clear, citrinitas and rubedo keep
   the two colours of the flight that those words mean. A post is the same film from closer by: its head stands in a frame of
   its stage, and the text on the dark leader that follows. */
const STAGES = ['nigredo', 'albedo', 'citrinitas', 'rubedo'];
/* the six that hang: which side, how far out, how wide, how much of the scrolling they take part in and from where; what tells one from
   another, how far behind the sharp plane, how bright, and which row of the reel is on it */
const HUNG = [[0, 0.13, 0.62, 0.16, 90, 0.31, 4, 0.30, 1], [1, 0.10, 0.60, 0.14, 420, 0.77, 4, 0.28, 3], [0, 0.80, 0.70, 0.22, 260, 0.12, 3, 0.42, 3], [1, 0.74, 0.72, 0.20, 30, 0.55, 3, 0.40, 0], [0, 0.40, 1, 0.42, 510, 0.86, 1.1, 0.85, 0], [1, 0.42, 1.04, 0.38, 130, 0.43, 1, 0.85, 2]];
const ARCHIVE = {
  id: 'archive', uses: ['pic'], page: { post: false, fr: [], all: 0, x: 0, w: 0, low: 0 },
  kit: () => ({
    /* one film hanging: it turns on itself, so it is narrow where it is seen from the side */
    film: [`#version 300 es
precision highp float; uniform vec4 A[6],B[6]; uniform vec2 R; uniform float UN,T; out vec4 q; flat out vec4 b; flat out float w;
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n1(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
void main(){vec4 a=A[gl_InstanceID];b=B[gl_InstanceID];w=a.y;float y=R.y*float(gl_VertexID>>1)/80.,sd=a.w,c=cos(1.1*sin(y*.0013/UN+sd*5.+T*.13)+.5*sin(y*.0031/UN-T*.09+sd*2.)),W=w*max(abs(c),.05),x=(float(gl_VertexID&1)*2.-1.)*(.5+max(1.5,b.x*2.2)/W);
q=vec4(x,y+a.z,c,.7+.3*n1(vec2(y*.004/UN,T*.3)));vec2 s=vec2(a.x+16.*UN*sin(y*.0019/UN+sd*3.+T*.17)+x*W,y)/R*2.-1.;gl_Position=vec4(s.x,-s.y,0.,1.);}`, `
in vec4 q; flat in vec4 b; flat in float w; out vec4 o; uniform sampler2D X0;
void main(){float x=q.z<0.?-q.x:q.x,c=abs(q.z),lod=b.x,sf=max(1.5,lod*2.2)/(w*max(c,.05)),fh=w*.545,n=floor(q.y/fh),v=fract(q.y/fh);vec2 e=vec2(x/.70+.5,(v-.04)/.92);float in1=smoothstep(0.,.03,min(min(e.x,1.-e.x),min(e.y,1.-e.y)));
float fr=mod(n+b.w,b.z>2.5?12.:8.),cx=mod(fr,8.),cy=b.z>2.5?3.+floor(fr/8.):b.z;vec2 u=(vec2(cx,cy)+clamp(e,.02,.98))/vec2(8.,5.);u.y=1.-u.y;
float im=textureLod(X0,u,lod*.55).r,h=smoothstep(.055,.045,abs(abs(x)-.425))*smoothstep(.30,.24,abs(fract(q.y/fh*4.)-.5));
o=vec4(vec3(.80,.86,1.)*(im*in1*1.25+h*1.1+.012+.05*pow(1.-c,3.))*b.y*(.55+.45*c)*q.w,smoothstep(.5+sf,.5-sf,abs(x))*.96);}`],
    /* an entry on the strip: how dense it is, what is on it, and the light that comes round its edge */
    entry: [FILM.boxV, 'uniform vec4 Q0,Q1,Q2;uniform vec2 R;' + ARCHIVE.gate + `
in vec2 p; out vec4 o; uniform sampler2D X0; uniform vec4 W,D; uniform float UN,CLO;
void main(){float iw=Q0.y-Q0.z,cy=W.y+W.w*.5,x=p.x-Q0.x,rr=rb(vec2(x,p.y-cy),vec2(iw,W.w*.5),9.*UN),lp=lamp(p),m=smoothstep(1.,-1.,rr);
 vec2 z=vec2(x,p.y-cy)/iw,iu=(vec2(mod(D.z,8.),mod(D.z,2.)>.5?0.:1.)+clamp(vec2(.5+z.x*.5,.5+z.y*.62),.03,.97))/vec2(8.,5.);float im=textureLod(X0,vec2(iu.x,1.-iu.y),2.).r,un1=.82+.36*fb(p*.006/UN+D.z*9.),vg=1.-.22*dot(z,z);
 vec3 den=D.x<.5?vec3(.030,.031,.036)+vec3(.10,.11,.13)*im*(.35+D.y):D.x<1.5?vec3(1.18,1.22,1.27)*(1.-(.10+.30*D.y)*im):D.x<2.5?flight(.92)*vec3(1.05,.98,1.5)*(1.-(.10+.30*D.y)*im):(CLO>.5?vec3(.082,.022,.036):vec3(.300,.082,.105))*(1.+(.3+.8*D.y)*im);
 o=vec4((den*un1*vg*(D.x<.5?1.:(.62+.42*lp))*(1.+.16*D.y)*m+vec3(.5,.55,.65)*lp*.10*exp(-abs(rr)/(3.*UN))*step(0.,rr))*ends(p),m);}`],
  }),
  /* where the lamp is, and how the film goes into the dark at both ends of a narrow page */
  gate: `
float rb(vec2 p,vec2 b,float r){vec2 d=abs(p)-b+r;return length(max(d,0.))+min(max(d.x,d.y),0.)-r;}
float lamp(vec2 p){return .40+.75*exp(-sq((p.y-Q1.z)/(R.y*.42)));}
float ends(vec2 p){return mix(1.,smoothstep(70.,150.,p.y-Q1.w)*smoothstep(Q2.x-58.,Q2.x-128.,p.y),Q2.y);}`,
  made: [
    { id: 'films', form: 'lean', when: (S, st, c) => c.strip[0] - c.strip[1] > 40 * c.unit, key: (S, st, c, api) => [!!api.reel(), st.time, S.scroll, c.strip[0], c.strip[1], S.w, S.h].join(),
      draw(api, S, st, c) {
        const { gl } = api, r = api.reel(), un = c.unit, m1 = c.strip[0] - c.strip[1], w = U.clamp(m1 * 0.36, 56 * un, 128 * un), a = [], b = []; gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); if (!r) return;
        HUNG.forEach(([side, at, wide, part, from, sd, lod, g, row]) => { a.push(side ? S.w - m1 * at : m1 * at, w * wide, S.scroll * part + from, sd); b.push(lod, g, row, Math.floor(sd * 7)); });
        const u = api.use('film'); api.G.bind(u.X0, 0, r); gl.uniform4fv(u['A[0]'], a); gl.uniform4fv(u['B[0]'], b); gl.uniform2f(u.R, S.w, S.h); gl.uniform1f(u.UN, un); gl.uniform1f(u.T, st.time); gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); api.strip(162, 6); gl.disable(gl.BLEND);
      } },
    /* the strip, as far as it reaches; and over it its frames */
    { id: 'strip', form: 'deep', box: (S, st, c) => [c.strip[0] - c.strip[1] - 2, 0, c.strip[0] + c.strip[1] + 2, S.h], key: (S, st, c, api) => [!!api.reel(), S.scroll, c.strip.map((v) => v.toFixed(2)), clock.p, c.post, ...c.frames.map((r) => [r.top.toFixed(1), r.height, r.data])].join(),
      get glsl() { return ARCHIVE.gate + `
/* the clear holes, with the lamp behind them; pulled, they are drawn out */
vec4 made(vec2 p){float ax=abs(p.x-Q0.x),H=Q0.y,pb=Q0.z,vel=Q0.w,lp=lamp(p),u=H-ax,yy=p.y+Q1.x;
 vec3 l=vec3(.018,.019,.022)*(.6+.8*fb(vec2(p.x*.02,p.y*.0016)/UN))+vec3(.03)*smoothstep(3.*UN,0.,u);
 float pt=78.*UN,k=mod(yy,pt)-pt*.5,sm=min(abs(vel)*.5,pt*.42),r=rb(vec2(ax-(H-pb*.53),k),vec2(25.*UN,17.*UN+sm),8.*UN);
 l+=vec3(1.25,1.28,1.32)*lp*smoothstep(1.2,-1.2,r)*mix(1.,.45,sm/(pt*.42))+NOW*.55*lp*exp(-max(r,0.)/(8.*UN));
 /* marks of the maker along the edge */
 float id=floor(yy/(3.2*UN)),bar=step(.52,h1(vec2(id,p.x<Q0.x?1.:2.)))*step(.45,h1(vec2(floor(yy/(118.*UN)),p.x<Q0.x?7.:5.)));l+=vec3(.42,.44,.48)*bar*smoothstep(1.,-1.,abs(u-9.*UN)-3.2*UN);
 return vec4(l*ends(p),1.);}`; },
      put(gl, u, S, st, c) { ARCHIVE.where(gl, u, S, c); },
      draw(api, S, st, c) {
        const { gl } = api, r = api.reel(); if (!r || !c.frames.length) return; const u = api.use('entry'), un = c.unit; ARCHIVE.where(gl, u, S, c); api.G.bind(u.X0, 0, r); gl.uniform1f(u.UN, un); gl.uniform1f(u.CLO, st.closed ? 1 : 0); gl.uniform1f(u.S, 14 * un); gl.uniform2f(u.R, S.w, S.h);
        gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); c.frames.forEach((f) => { gl.uniform4f(u.B, c.strip[0] - c.strip[1] + c.strip[2], f.top, 2 * (c.strip[1] - c.strip[2]), f.height); gl.uniform4f(u.W, f.left, f.top, f.width, f.height); gl.uniform4f(u.D, ...f.data, 0); api.quad(); }); gl.disable(gl.BLEND);
      } },
  ],
  where(gl, u, S, c) { gl.uniform4f(u.Q0, ...c.strip); gl.uniform4f(u.Q1, S.scroll, c.post ? 1 : 0, S.oy + S.vh * 0.5, S.oy); gl.uniform4f(u.Q2, S.oy + S.vh, S.tall ? 0.94 : 0, 0, 0); },
  glsl: `
void set(inout Film f){vec2 p=f.p;float H=Q0.y,ax=abs(p.x-Q0.x),post=Q1.y;vec3 li=f.light;
f.light=f.light*.8+LAY0.rgb;f.base*=.7;
float in0=smoothstep(H+1.,H-1.,ax),sh=smoothstep(H+70.*UN,H,ax);f.light*=1.-.75*sh;f.ghost*=1.-in0;
if(in0>0.){f.light=mix(f.light,LAY1.rgb+li*post,in0);f.base*=1.-in0;f.wear=mix(1.,1.25-.45*post,in0);f.grain=mix(1.,.75,in0);}
}`,
  look(S, st) {
    const post = V.find('.view.post:not(.leaving)').some((e) => e.offsetHeight > 2); if (post !== this.page.post && this.at !== undefined) st.leaves(0.7); const col = said('archive')[0], all = V.find('.view:not(.leaving) li.entry'), stage = (el) => el.dataset.stage || (el.querySelector('[data-stage]') || { dataset: {} }).dataset.stage;
    const fr = (post ? V.find('.view.post:not(.leaving) .post-head') : all).map((el, i) => Object.assign(rectOf(el), { i })).filter((r) => r.width > 2 && r.height > 2 && seen(r)).slice(0, 14);
    fr.forEach((r) => { r.n = all.length - r.i; r.stage = Math.max(0, STAGES.indexOf(stage(r.el))); const t = !post && r.el.querySelector('time'); r.day = (t && t.textContent.trim()) || ''; });
    this.page = { post, fr, x: col ? col.left + col.width / 2 : S.w / 2, w: col ? col.width : 0, by: V.marks().filter((q) => q.k > 0.02 && q.left < S.w / 2 && q.top > S.vh / 2).reduce((m, q) => Math.max(m, q.left + q.width), 0) };
  },
  cue(S, st, f) {
    const { post, fr, x, w, by } = this.page, ph = S.tall, un = ph ? S.w / 430 : Math.min(S.h / 900, S.w / 1360), pb = ph ? 41 : 92 * un, H = ph ? S.w / 2 + 31 : Math.min((w || 495) / 2 + 46 * un + pb, S.w / 2 + 6), low = S.oy + S.vh - 84;   /* on a narrow page the film is wider than the page, and its holes run along the edges. The strip is there before the column it carries, and as wide as for that one: 495 on every wide page */
    this.pull = this.at === undefined ? 0 : toward(this.pull || 0, (S.scroll - this.at) / Math.max(f, 0.05), 0.75, f); this.at = S.scroll;
    /* it comes at such a speed that its holes are one line of light, and runs down until each of them stands */
    const run = HOLD ? 0 : 40 * (1 - U.smooth(0.4, 0.95, st.since));
    /* what is printed on the edge beside each frame: its number, its day, and the half number where there is room for it. It
       stops above the signs in the corner */
    if (!post) fr.forEach((r) => {
      const one = (r.n < 10 ? '0' : '') + r.n + ' ▸ ' + r.day, two = one + ' ▸ ' + r.n + 'a', s = two.length * 8.3 < r.height ? two : one; if (r.el.dataset.edge !== s) r.el.dataset.edge = s;
      const cut = r.left - 146 < by + 14 && r.top + r.height > low ? Math.round(r.top + r.height - low) + 'px' : ''; if (r.el.__cut !== cut) { r.el.__cut = cut; if (cut) r.el.style.setProperty('--cut', cut); else r.el.style.removeProperty('--cut'); }
    });
    const figs = V.pictures.filter((q) => q.kind === 'figure'), goes = Math.abs(this.pull) > 0.5;
    return {
      unit: un, things: [], keep: 0.8, letter: lightOf(clock.p).map((v) => v * 0.5 * st.lit), dust: 0.8, streak: 0.5, post, titleTrail: 0.76, words: [{ left: x - H + pb, top: S.oy - 40, width: 2 * (H - pb), height: S.vh + 90, soft: 40 }], flows: goes, live: goes && (figs.length ? 'light' : true),
      frames: fr.map((r) => (post ? { left: r.left, top: r.top - 26 * un, width: r.width, height: r.height + 60 * un, data: [r.stage, 0, 3] } : { left: r.left, top: r.top, width: r.width, height: r.height, data: [r.stage, r.el.matches(':hover,:focus-within') ? 1 : 0, r.i] })), strip: [x, H, pb, Math.abs(this.pull) > run ? this.pull : run],
      draw: figs.length > 0 && ((api) => figs.forEach((q) => api.picture(q, [q.box.x + q.box.w / 2, q.box.y + q.box.h / 2, q.box.w, q.box.h], { edge: 0.09, amount: 1.1 }))),
    };
  },
  uniforms(gl, u, S, st, api, cue) { this.where(gl, u, S, cue); },
  enter() { this.at = undefined; this.pull = 0; },
};
