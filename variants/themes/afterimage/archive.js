/* archive: the film itself. One strip runs down the page and every entry is a frame of it; behind it others hang to dry,
   turning slowly, with the plasters on them frame by frame. The strip is pulled on by scrolling and stands in the gate, where
   the lamp is. How dense a frame is says which stage it is in: nigredo is black, albedo clear, citrinitas and rubedo keep
   the two colours of the flight that those words mean. A post is the same film from closer by: its head stands in a frame of
   its stage, and the text on the dark leader that follows. */
const STAGES = ['nigredo', 'albedo', 'citrinitas', 'rubedo'];
const ARCHIVE = {
  id: 'archive',
  glsl: `
float rb(vec2 p,vec2 b,float r){vec2 d=abs(p)-b+r;return length(max(d,0.))+min(max(d.x,d.y),0.)-r;}
/* one film hanging: it turns on itself, so it is narrow where it is seen from the side */
vec4 film(vec2 p,float xc,float w,float off,float sd,float lod,float g,float row){
float y=p.y+off,tw=1.1*sin(p.y*.0013/UN+sd*5.+T*.13)+.5*sin(p.y*.0031/UN-T*.09+sd*2.),c=cos(tw),wd=max(abs(c),.05),x=(p.x-xc-16.*UN*sin(p.y*.0019/UN+sd*3.+T*.17))/(w*wd),sf=max(1.5,lod*2.2)/(w*wd);
float a=smoothstep(.5+sf,.5-sf,abs(x));if(a<=0.)return vec4(0.);if(c<0.)x=-x;
float fh=w*.545,n=floor(y/fh),v=fract(y/fh);vec2 q=vec2(x/.70+.5,(v-.04)/.92);float in1=smoothstep(0.,.03,min(min(q.x,1.-q.x),min(q.y,1.-q.y)));
float fr=mod(n+floor(sd*7.),row>2.5?12.:8.),cx=mod(fr,8.),cy=row>2.5?3.+floor(fr/8.):row;vec2 uv=(vec2(cx,cy)+clamp(q,.02,.98))/vec2(8.,5.);uv.y=1.-uv.y;
float im=textureLod(X0,uv,lod*.55).r,h=smoothstep(.055,.045,abs(abs(x)-.425))*smoothstep(.30,.24,abs(fract(y/fh*4.)-.5));
vec3 l=vec3(.80,.86,1.)*(im*in1*1.25+h*1.1+.012+.05*pow(1.-abs(c),3.));
return vec4(l*g*(.55+.45*abs(c)),a*.96);}
void lay(inout vec3 b,vec4 f){b=mix(b,f.rgb,f.a);}
void set(inout Film f){vec2 p=f.p;float xc=Q0.x,H=Q0.y,pb=Q0.z,vel=Q0.w,ax=abs(p.x-xc),scr=Q1.x,post=Q1.y,gate=Q1.z;
vec3 now=flight(PH),b=vec3(0.),li=f.light;float m1=(xc-H);
if(m1>40.*UN){float w=clamp(m1*.36,56.*UN,128.*UN);
lay(b,film(p,m1*.13,w*.62,scr*.16+90.,.31,4.,.30,1.));lay(b,film(p,R.x-m1*.10,w*.60,scr*.14+420.,.77,4.,.28,3.));
lay(b,film(p,m1*.80,w*.70,scr*.22+260.,.12,3.,.42,3.));lay(b,film(p,R.x-m1*.74,w*.72,scr*.20+30.,.55,3.,.40,0.));
lay(b,film(p,m1*.40,w,scr*.42+510.,.86,1.1,.85,0.));lay(b,film(p,R.x-m1*.42,w*1.04,scr*.38+130.,.43,1.,.85,2.));}
f.light=f.light*.8+b*(.7+.3*n1(vec2(p.y*.004/UN,T*.3)));f.base*=.7;
/* the strip */
float in0=smoothstep(H+1.,H-1.,ax),sh=smoothstep(H+70.*UN,H,ax);f.light*=1.-.75*sh;f.ghost*=1.-in0;
if(in0>0.){float lamp=.40+.75*exp(-sq((p.y-gate)/(R.y*.42))),u=H-ax;
 vec3 l=vec3(.018,.019,.022)*(.6+.8*fb(vec2(p.x*.02,p.y*.0016)/UN))+vec3(.03)*smoothstep(3.*UN,0.,u);
 /* the clear holes, with the lamp behind them; pulled, they are drawn out */
 float pt=78.*UN,yy=p.y+scr,k=mod(yy,pt)-pt*.5,sm=min(abs(vel)*.5,pt*.42),r=rb(vec2(ax-(H-pb*.53),k),vec2(25.*UN,17.*UN+sm),8.*UN);
 l+=vec3(1.25,1.28,1.32)*lamp*smoothstep(1.2,-1.2,r)*mix(1.,.45,sm/(pt*.42))+now*.55*lamp*exp(-max(r,0.)/(8.*UN));
 /* marks of the maker along the edge */
 float id=floor(yy/(3.2*UN)),bar=step(.52,h1(vec2(id,p.x<xc?1.:2.)))*step(.45,h1(vec2(floor(yy/(118.*UN)),p.x<xc?7.:5.)));l+=vec3(.42,.44,.48)*bar*smoothstep(1.,-1.,abs(u-9.*UN)-3.2*UN);
 /* the frames */
 float iw=H-pb;for(int i=0;i<14;i++){if(float(i)>=WN)break;vec4 q=W[i],d=WD[i];float cy=q.y+q.w*.5,rr=rb(vec2(p.x-xc,p.y-cy),vec2(iw,q.w*.5),9.*UN);if(rr>14.*UN)continue;
  vec2 z=vec2(ax*sign(p.x-xc)/iw,(p.y-cy)/iw);vec2 iu=(vec2(mod(d.z,8.),mod(d.z,2.)>.5?0.:1.)+clamp(vec2(.5+z.x*.5,.5+z.y*.62),.03,.97))/vec2(8.,5.);float im=textureLod(X0,vec2(iu.x,1.-iu.y),2.).r,un1=.82+.36*fb(p*.006/UN+d.z*9.),vg=1.-.22*dot(z,z);
  vec3 den=d.x<.5?vec3(.030,.031,.036)+vec3(.10,.11,.13)*im*(.35+d.y):d.x<1.5?vec3(1.18,1.22,1.27)*(1.-(.10+.30*d.y)*im):d.x<2.5?flight(.92)*vec3(1.05,.98,1.5)*(1.-(.10+.30*d.y)*im):(CLO>.5?vec3(.135,.036,.060):vec3(.300,.082,.105))*(1.+(.3+.8*d.y)*im);
  l=mix(l,den*un1*vg*(d.x<.5?1.:(.62+.42*lamp))*(1.+.16*d.y),smoothstep(1.,-1.,rr));l+=vec3(.5,.55,.65)*lamp*.10*exp(-abs(rr)/(3.*UN))*step(0.,rr);}
 l*=mix(1.,smoothstep(70.,150.,p.y-Q1.w)*smoothstep(Q2.x-58.,Q2.x-128.,p.y),Q2.y);f.light=mix(f.light,l+li*post,in0);f.base*=1.-in0;f.wear=mix(1.,1.25-.45*post,in0);f.grain=mix(1.,.75,in0);}
}`,
  cue(S, st, f) {
    const ph = S.tall, un = ph ? S.w / 430 : Math.min(S.h / 900, S.w / 1360), col = V.words()[0], post = V.find('.view.post:not(.leaving)').some((e) => e.offsetHeight > 2), c = col ? { x: col.left + col.width / 2, w: col.width } : { x: S.w / 2, w: 528 * un };
    const fr = places(post ? '.view.post:not(.leaving) .post-head' : '.view:not(.leaving) li.entry').filter(seen).slice(0, 14).map((r) => (post ? { el: r.el, left: r.left, top: r.top - 26 * un, width: r.width, height: r.height + 60 * un } : r)), pb = ph ? 41 : 92 * un, H = ph ? S.w / 2 + 31 : Math.min(c.w / 2 + 46 * un + pb, S.w / 2 + 6);   /* on a narrow page the film is wider than the page, and its holes run along the edges */
    this.pull = this.at === undefined ? 0 : S.scroll - this.at; this.at = S.scroll;
    /* what is printed on the edge beside each frame: its number, its day, and the half number where there is room for it. It
       stops above the signs in the corner */
    const all = V.find('li.entry'), low = S.oy + S.vh - 84, by = V.marks().filter((q) => q.k > 0.02 && q.left < S.w / 2 && q.top > S.vh / 2).reduce((m, q) => Math.max(m, q.left + q.width), 0);
    if (!post) fr.forEach((r) => {
      const t = r.el.querySelector('time'), n = all.length - all.indexOf(r.el), day = (t && t.textContent.trim()) || '', one = (n < 10 ? '0' : '') + n + ' ▸ ' + day, two = one + ' ▸ ' + n + 'a', s = two.length * 8.3 < r.height ? two : one; if (r.el.dataset.edge !== s) r.el.dataset.edge = s;
      const cut = r.left - 146 < by + 14 && r.top + r.height > low ? Math.round(r.top + r.height - low) + 'px' : ''; if (r.el.__cut !== cut) { r.el.__cut = cut; if (cut) r.el.style.setProperty('--cut', cut); else r.el.style.removeProperty('--cut'); }
    });
    const stage = (el) => el.dataset.stage || (el.querySelector('[data-stage]') || { dataset: {} }).dataset.stage, figs = V.pictures.filter((q) => q.kind === 'figure');
    return {
      unit: un, things: [], keep: 0.8, letter: lightOf(clock.p).map((v) => v * 0.5 * st.lit), dust: 0.8, streak: 0.5, post, titleTrail: 0.9,
      words: fr, data: fr.map((r) => [Math.max(0, STAGES.indexOf(stage(r.el))), !post && r.el.matches(':hover,:focus-within') ? 1 : 0, post ? 3 : V.find('li.entry').indexOf(r.el), 0]), strip: [c.x, H, pb, st.since < 0.4 && !HOLD ? 40 : this.pull / Math.max(1, f)],
      draw(api) { figs.forEach((q) => api.picture(S, q, [q.box.x + q.box.w / 2, q.box.y + q.box.h / 2, q.box.w, q.box.h], { edge: 0.09, amount: 1.1 })); },
    };
  },
  uniforms(gl, u, S, st, api, cue) { const r = api.reel(); if (r) { api.G.bind(u.X0, 7, r); } gl.uniform4f(u.Q0, ...cue.strip); gl.uniform4f(u.Q1, S.scroll, cue.post ? 1 : 0, S.oy + S.vh * 0.5, S.oy); gl.uniform4f(u.Q2, S.oy + S.vh, S.tall ? 0.94 : 0, 0, 0); },
  enter() { this.at = undefined; },
};
