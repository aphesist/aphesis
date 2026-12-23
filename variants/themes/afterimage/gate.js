/* gate: the inside of an eye. Its vessels go round the one place that has none, where it looks, and all of it is dim with
   the purple that light takes away; where light fell last it is still bleached: a window, with the letter standing in it, and
   its sun on a wall, upside down as every picture in an eye is. (In 1878 a physiologist fixed the last thing a rabbit had
   seen in its retina, a window with its cross, in alum. He called it an optogram.) The light comes in between two lids, with
   the red of light through skin at their edges and lashes too near to be sharp. The line to type on is where they meet. Each
   letter is a small flash and leaves a mark, which goes through the colours while the next are typed. When the lids shut, what
   was seen stands on them as its opposite and fades. A wrong word is a blow: they are shut at once, and one sees the rings and
   sparks an eye makes by itself when it is pressed. The words that come second are typed with the eye shut, on what is left of
   the window. Closed, it is the negative, and that is the colour an eye really has inside. */
const GATE = {
  id: 'gate', o: 0, l: 1, sag: 1,
  /* how far each drawing of the site's own eye opens the upper lid, and how low the lower one lies */
  lid: { open: [1, 1], wide: [1.17, 1.10], half: [0.44, 1], squint: [0.50, 0.70], closed: [0, 0.94] },
  look: { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1], 'up-left': [-0.75, -0.75], 'up-right': [0.75, -0.75], 'down-left': [-0.75, 0.75], 'down-right': [0.75, 0.75] },
  glsl: `
/* a window with an arch, one bar down it and two across: less than nothing in a pane. Its half width is 1, up is up */
float panes(vec2 v){float o=v.y<.9?max(abs(v.x)-1.,-1.55-v.y):length(vec2(v.x,v.y-.9))-1.;return max(o,-min(abs(v.x)-.05,min(abs(v.y-.9)-.045,abs(v.y+.32)-.06)));}
/* where the edges of the two lids are at x, the upper and the lower: they meet in the corners, and on the line */
vec2 edge(float x){float e=clamp((x-Q2.x)/Q2.z,-1.,1.);e+=.11*(1.-e*e);float s=pow(max(1.-e*e,0.)+1e-4,.62),l=Q2.y+Q3.y*s;return vec2(mix(l,Q2.y-Q3.x*s,Q3.z),l);}
/* a row of lashes, hanging from the upper lid (1) or standing on the lower (-1), out of focus: how much they cover, and where across the nearest of them this is */
vec2 lash(vec2 p,float up){float st=(up>0.?37.:58.)*UN,i0=floor(p.x/st),c=0.,m=0.,at=0.;for(int j=-4;j<=4;j++){float i=i0+float(j),r=h1(vec2(i,up*3.+5.)),r2=h1(vec2(i,up*7.+9.)),bx=(i+.5+(r-.5)*.9)*st;vec2 ed=edge(bx);
float L=(up>0.?172.:74.)*UN*(.50+.70*r2)*Q3.w,s=(p.y-(up>0.?ed.x:ed.y))*up/L;if(s<-.06||s>1.)continue;
float fan=(bx-Q2.x)/Q2.z*1.35+(r2-.5)*.55,sl=fan*(.5+.9*s),d=(p.x-bx-L*fan*s*(.5+.45*s))/sqrt(1.+sl*sl),w=mix(5.6,1.,s)*UN,b=mix(4.5,15.,s)*UN,a=smoothstep(w+b,w-b*.6,abs(d))*(1.-smoothstep(.35,1.,s))*mix(.97,.62,s);if(a>m){m=a;at=d/(w+b);}c=1.-(1.-c)*(1.-a);}return vec2(c,at);}
void set(inout Film f){vec2 p=f.p,q=(p-Q0.xy)/Q0.z,tq=q+vec2(.60,.515);vec3 now=flight(PH);float ec=length(q),g=fb(p*.012/UN),g2=fb(p*.06/UN+5.),N=step(.5,CLO);
/* the vessels, and what runs in them */
float od=length((tq-vec2(.285,.49))*vec2(1.12,1.)),come=1.-smoothstep(Q1.x-.12,Q1.x,od),v=texture(X0,tq).r*step(abs(tq.x-.5),.499)*step(abs(tq.y-.5),.499),s=textureLod(X0,tq,3.4).r*step(abs(tq.x-.5),.499)*step(abs(tq.y-.5),.499);
float beat=.78+.36*exp(-sq((fract(od*.9-T*.42)-.5)/.12));
/* the room, as it fell in: turned over both ways and bent, sharp only where the eye looks; it moves when the eye does */
vec2 q1=q-WD[0].xy,q0=q-WD[1].xy;float bent=1.+1.5*dot(q,q);vec2 m=vec2(-q1.x,q1.y)*bent;float sf=(.035+3.2*ec*ec+.05*g2)*WD[0].w,pa=panes((m-vec2(0.,-.047))/.094)+(g2-.5)*.10;
float win=1.-smoothstep(-sf,sf,pa),soft=1.-smoothstep(-.30,.42,pa);
vec2 z=m-vec2(-.330,.020);z.y+=z.x*.52;float sun=1.-smoothstep(-.20,.26,panes(z/vec2(.092,.088)));
float side=smoothstep(-.196,-.204,m.x)*(1.-smoothstep(.0,.01,abs(m.y-.01)-.215-.62*(-m.x-.2)));
vec2 e=(vec2(.5-q1.x/.185,.46-(q1.y+.005)/.185)+.25)/1.5;float d=e.x>0.&&e.y>0.&&e.x<1.&&e.y<1.?texture(PHI,e).r:.5,o=1.-smoothstep(-.012,.014,d+(g2-.5)*.022);
float bl=clamp(max(win*(.93-.10*g)*(1.-.94*o),max(sun*.46,side*.13)+.05*g*g)*WD[0].z,0.,1.);
/* what the light did not reach is still purple; what it reached has none left */
vec3 pur=vec3(.098,.014,.070)*(.50+.95*g)*(.75+.5*g2),pale=mix(vec3(.56,.54,.50),now*.85+.10,.42);
vec3 k=mix(pur,pale*max(WD[0].z,1.),bl);k*=1.-.80*smoothstep(.15,.85,v)*(.35+.65*bl);
k+=vec3(.90,.93,1.02)*(v*v*.80*beat+s*.13)*come*(1.-.92*bl)*(1.10-.95*ec);
k+=now*.55*exp(-abs(d)*70.)*win;
/* where it was a moment ago it is still, in the colour of that moment */
if(WD[1].w>.01){vec2 m0=vec2(-q0.x,q0.y)*bent;k=mix(k,flight(WD[1].z)*.62,(1.-smoothstep(-sf*1.5,sf*1.5,panes((m0-vec2(0.,-.047))/.094)))*(1.-bl)*WD[1].w);}
/* where they all come in it does not see */
k+=vec3(.74,.76,.82)*((1.-smoothstep(.026,.044,od))*(.40+.45*smoothstep(.004,.026,od))*(1.-.7*v)+.16*exp(-od*20.))*(.4+.6*come);
/* the dimmer pit in the middle, and the end of the light */
k*=1.-.35*exp(-sq(ec/.055))*(1.-bl);k*=1.05-.80*smoothstep(.22,.78,ec+(g-.5)*.10);
/* on the negative all that is between the lids is a little dense, or the lids would not be seen */
k+=N*vec3(.33,.28,.23)*(.7+.6*g);
/* the lids. t: how deep in the flesh, in points; below nothing it is the gap */
vec2 ed=edge(p.x),dd=(edge(p.x+3.*UN)-edge(p.x-3.*UN))/(6.*UN);float du=(ed.x-p.y)/sqrt(1.+dd.x*dd.x)/UN,dl=(p.y-ed.y)/sqrt(1.+dd.y*dd.y)/UN,t=max(max(du,dl),0.),low=step(du,dl),gap=1.-smoothstep(-5.,3.,max(du,dl)),shut=1.-smoothstep(.02,.30,Q3.z);
k*=(.30+.70*smoothstep(0.,110.,-du))*(.55+.45*smoothstep(0.,60.,-dl));
float near=exp(-sq((p.x-Q0.x)/(Q2.z*.44))),cr=fb(vec2(p.x*.0065/UN+low*9.,t*.045+2.)),cr2=n1(vec2(p.x*.05/UN,t*.35));
vec2 vu=vec2(.5+(p.x-Q2.x)/(Q2.z*2.2),low>.5?.09+t/900.:.92-t/1000.);float ve=textureLod(X0,vu,1.4).r,vb=textureLod(X0,.22+.56*abs(fract(vu*vec2(1.9,1.7)+vec2(.13,.31))*2.-1.),1.2).r,thin=exp(-t/34.),deep=exp(-t/210.);
float gx=(p.x-Q2.x)/(36.*UN)+2.4*(n1(vec2(p.x*.0052/UN,low*9.))-.5)+.42*(n1(vec2(p.x*.018/UN,t*.021))-.5),gi=floor(gx),gr=h1(vec2(gi,low*3.+1.)),gw=.20+.14*fract(gr*7.3)+.05*sin(t*.19+gr*20.)+.16*(n1(vec2(t*.10,gi*3.))-.5),gd=smoothstep(gw+.13,gw-.13,abs(fract(gx)-.5-.10*sin(t*.02+gr*6.)))*smoothstep(9.+22.*gr,26.+30.*gr,t)*(1.-smoothstep(mix(40.,26.,low)+130.*gr,mix(100.,70.,low)+190.*gr,t))*(.35+.65*fract(gr*3.1));
vec3 fl=vec3(.020,.007,.025)*(.5+1.1*cr)+(vec3(.66,.052,.036)*thin*(.30+.90*near)+vec3(.175,.012,.050)*deep*(.45+.85*near))*(.45+.95*cr)*(.86+.28*cr2);
/* veins: dark where light comes through, and a little red further in */
fl*=(1.-.40*gd)*(1.-min(.74*ve+.50*vb,.85)*(thin*.75+deep*.6));fl+=vec3(.150,.014,.044)*(ve*.9+vb*.55)*(1.-thin)*(.30+.70*near)*(.30+.70*exp(-t/420.));
/* shut, they let the light through everywhere, and on them stands what was seen, as its opposite */
float fade=exp(-sq(length((p-Q0.xy)/vec2(Q2.z,R.y))/.50));fl+=vec3(.31,.028,.024)*shut*(.10+.90*fade)*(.45+.95*cr)*(1.-.38*gd)*(1.-min(.62*ve+.55*vb,.8));
float op=max(win*(1.-.94*o),sun*.40)*Q1.z*(1.-.25*g2);vec3 oc=flight(Q1.w);
fl=mix(fl,fl*.14+oc*.21,op);fl+=oc*.42*exp(-abs(pa)*17.)*(.55+.9*g2)*Q1.z*(1.-o);
/* the wet edge: a line of light on each, and on the line that is typed on it stays */
float wet=.40+.95*n1(vec2(p.x*.075/UN,3.+low*5.)),lit=.22+1.05*near,here=exp(-sq((p.x-Q2.x)/(230.*UN)))*low;fl+=vec3(1.12,.74,.64)*(1.-smoothstep(.4,3.0+here*1.4,abs(t-1.8)))*wet*lit*mix(.62,1.+here*.9,low)+vec3(.9,.42,.34)*here*.22*exp(-t/7.);
fl+=vec3(.34,.060,.066)*low*(1.-smoothstep(9.,15.,t))*lit*.8;
fl=mix(fl,fl*vec3(.62,.80,.85)+vec3(.30,.26,.22)*(ve*.95+vb*.55)*(.30+.70*near)*(.25+.75*exp(-t/360.))*(1.-.5*shut)+vec3(.075,.065,.06)*gd,N);
/* lashes, and what light does at the edge of a thing that is too near */
vec2 la=du<8.&&du>-210.?lash(p,1.):vec2(0.),lb=dl<8.&&dl>-92.?lash(p,-1.):vec2(0.);
float far=soft*WD[0].z*gap;k=k*(1.-.93*la.x)*(1.-.80*lb.x)+(band(.5+.46*la.y)*la.x*(1.-la.x)*.95+band(.5-.46*lb.y)*lb.x*(1.-lb.x)*.6)*far*(1.-N*.6)+vec3(.30,.040,.060)*(la.x*(1.-la.x)+lb.x*(1.-lb.x))*(.3+near)*(1.-soft)*.8;
fl*=1.-.55*max(la.x*step(du,8.),lb.x)*step(0.,max(du,dl));
k=mix(fl,k,gap);
/* struck, it sees what is not there: a board of light and dark fields that opens, ring after ring (Purkinje pressed his own
   eye and drew them), and sparks */
if(Q2.w>=0.&&Q2.w<2.4){float h=Q2.w;vec2 w=(p-Q0.xy)/UN;float r=length(w)+1.,wa=fb(w*.008+vec2(3.,h*.7))-.5,lr=log(r/34.)*3.-h*2.+wa*.9,on=exp(-h*1.4)*smoothstep(0.,.06,h)*smoothstep(16.,90.,r)*exp(-r/620.)*(.35+1.1*n1(w/r*2.1+vec2(9.,lr*.4)));
vec3 sp=flight(.9+2.4*h+r/440.+.8*wa)*smoothstep(-.05,.30,sin(lr*3.14159)*sin((atan(w.y,w.x)+wa*.25)*8.+h*.5))*on*.92*(.40+1.05*g2);
for(int i=0;i<30;i++){float s1=h1(vec2(float(i),3.7)),s2=h1(vec2(float(i),8.1)),s3=h1(vec2(float(i),5.3)),b=max(h-s3*.22,0.),an=s1*6.2832+.9*b*(s3-.5),r1=40.+(260.+500.*s2)*(1.-exp(-b*2.6))*.62,ln=8.+120.*exp(-b*3.4)*min(b*12.,1.);vec2 dr=vec2(cos(an),sin(an)),q2=w-dr*r1;float al=clamp(dot(q2,dr),-ln,0.),ds=length(q2-dr*al);
sp+=flight(.2+s3*2.2+b*2.4)*(exp(-ds*ds/(s2<.4?18.:7.))*1.6+.22*exp(-ds/14.))*exp(-b*1.9)*min(b*20.,1.)*pow(max(1.+al/ln,0.),1.5);}k+=sp*Q0.w;}
/* each letter: a flash on the line, and the mark it leaves, which slides away and changes */
for(int i=2;i<14;i++){vec4 w=WD[i];if(w.w<=0.)continue;float a=w.z,s1=fract(w.w*7.31),s2=fract(w.w*3.77);vec2 c=w.xy+vec2((s1-.5)*190.,-(34.+120.*s2))*UN*(1.-exp(-a/1.9));float r=length(p-c)/UN;if(r>230.)continue;float hot=exp(-a*8.);
k+=(vec3(1.5)*(exp(-r*r/60.)*1.5+.35*exp(-r/15.))+vec3(.95,.13,.07)*.75*exp(-r/52.))*hot;
float rad=8.5+6.*min(a*.4,1.),rr=r+(fb(p*.07/UN+w.w*50.)-.5)*11.,b=(1.-smoothstep(rad-2.,rad+2.5,rr))*(.40+.60*smoothstep(rad*.25,rad*.95,rr))*smoothstep(0.,.10,a)*smoothstep(9.,5.,a);vec3 mc=flight(a*.92);k=mix(k,mc*.88,b*.92)+mc*.16*exp(-r/24.)*smoothstep(0.,.10,a)*smoothstep(9.,4.,a);}
f.light=f.light*mix(1.,gap,.8)+k*Q0.w;f.base*=.5;f.ghost*=.35;f.ghost+=N*vec3(.9)*op*shut*Q0.w;f.light*=1.-.90*quiet(p,mix(22.,34.,N)*UN)*Q1.y;}`,
  /* grown, not drawn: each vessel goes on from where it is, turning about the place that has none, and gives off smaller ones */
  tree(api) {
    if (this.tx) return this.tx; const N = 1280, c = U.canvas(N, N), x = U.ctx(c), z = N / 1024; let a = 5, n = 0; const r = () => (a = (Math.imul(a, 1664525) + 1013904223) >>> 0) / 4294967296, O = [0.285, 0.49], M = [0.60, 0.515], todo = [];
    x.fillStyle = '#000'; x.fillRect(0, 0, N, N); x.lineCap = 'round';
    [[-1.25, 8.5, 1], [1.22, 8, 1], [-1.02, 6, 1.15], [1, 5.8, 1.15], [-2, 5, -0.22], [2.05, 5.2, -0.22], [-2.45, 4, -0.12], [2.6, 3.8, -0.12], [-0.3, 2.3, 0], [0.35, 2.1, 0], [3.1, 2.8, 0]].forEach(([an, w, t]) => todo.push([O[0] + Math.cos(an) * 0.012, O[1] + Math.sin(an) * 0.012, an, w, t, 0, 0.13]));
    while (todo.length && n < 12000) {
      let [X, Y, an, w, t, deep, wob] = todo.shift(), left = 0.03 + r() * 0.06; const ds = 0.0075;
      while (w > 0.5) {
        n++; const X2 = X + Math.cos(an) * ds, Y2 = Y + Math.sin(an) * ds; if ((X2 - 0.5) ** 2 + (Y2 - 0.5) ** 2 > 0.235 || (X2 - M[0]) ** 2 + (Y2 - M[1]) ** 2 < (0.045 + 0.02 * r()) ** 2) break;
        const g = Math.round(105 + 140 * Math.min(1, w / 6)); x.strokeStyle = 'rgb(' + g + ',' + g + ',' + g + ')'; x.lineWidth = Math.max(1, w * z); x.beginPath(); x.moveTo(X * N, Y * N); x.lineTo(X2 * N, Y2 * N); x.stroke(); X = X2; Y = Y2;
        const da = ((Math.atan2(M[1] - Y, M[0] - X) - an + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI; an += t * da * 0.03 + (r() - 0.5) * wob; w *= [0.994, 0.984, 0.976, 0.965][Math.min(3, deep)]; left -= ds;
        if (left < 0) { const s = r() > 0.5 ? 1 : -1, b = 0.45 + 0.55 * r(); if (deep < 4) todo.push([X, Y, an + s * b, w * (0.45 + 0.33 * r()), deep ? 0 : t * 0.2, deep + 1, wob * 1.35]); an -= s * b * 0.16; w *= 0.94; left = (0.04 + r() * 0.055) * [1, 0.95, 1.1, 1.4][Math.min(3, deep)]; }
      }
    }
    return (this.tx = api.G.tex(N, N, { src: c, mip: true }));
  },
  /* what has been typed on the line: a flash for each letter that was not there before */
  typed(line, S) {
    const e = V.find('.gate-line:not([hidden])')[0]; this.marks = (this.marks || []).filter((m) => S.t - m[2] < 9); if (!e || !line) return null; const end = e.querySelector('.marks,.mirror'), r = end.getBoundingClientRect(), n = e.id === 'one' ? end.childElementCount : end.textContent.length, was = this.who === e.id ? this.n || 0 : 0;
    if (n > was) for (let i = Math.max(was, n - 3); i < n; i++) this.marks.push([r.right - (n - i - 0.5) * r.width / n, line.top + line.height - 22, S.t - (n - 1 - i) * 0.05, 0.05 + rnd(n * 3.7 + i + S.t) * 0.95]);
    /* nothing there any more: what is left of them goes sooner */
    if (!n && was) this.marks.forEach((m) => { m[2] -= 4.2; }); this.marks = this.marks.slice(-12); this.n = n; this.who = e.id; return n ? { left: r.left - 8, top: r.top - 4, width: r.width + 26, height: r.height + 8 } : null;
  },
  cue(S, st, f) {
    const ph = S.tall, un = ph ? S.w / 430 : Math.min(S.h / 900, S.w / 1360), w = V.words(), eye = w.find((q) => q.k === 'eye'), desk = w.filter((q) => q.k === 'column'), line = w.find((q) => q.k === 'line'), quick = HOLD, blow = V.gate.wrong(), el = V.find('#eye')[0], far = desk.length && !eye;
    if (eye) this.at = [eye.left + eye.width / 2, eye.top + eye.height / 2]; const at = far || !this.at ? [S.w / 2, S.oy + S.vh * 0.46] : this.at;
    /* the site's eye says what the lids do and where they look; when it has gone they stay shut */
    const say = V.q.get('lid') || (!eye || (CALM && blow) ? 'closed' : HOLD ? 'open' : V.gate.blink()), gz = V.q.get('gaze') || (eye && V.gate.wide()) || 'centre', dir = this.look[gz] || [0, 0], pt = eye ? V.gate.gaze() : [0, 0, 0, 0]; if (!eye) this.woke = 0; else if (!this.woke) this.woke = S.t;
    if (blow && !this.blow && !quick) { this.hit = S.t; this.o = 0; } this.blow = blow; const hq = V.q.get('hit'), hit = hq !== null ? +hq : CALM ? (blow ? 0.5 : -1) : this.hit === undefined ? -1 : S.t - this.hit;
    let [o, l] = this.lid[say] || [0, 0.94]; if (say === 'drawing') { const k = U.clamp((S.t - this.woke) / 2); o = k < 0.22 ? U.smooth(0, 0.22, k) * 0.3 : k < 0.36 ? 0.3 - 0.26 * U.smooth(0.22, 0.32, k) : 0.04 + 0.96 * U.smooth(0.36, 0.95, k); l = 0.94 + 0.06 * k; }
    if (o > 0.2) { o *= 1 - 0.13 * dir[1]; l *= 1 + 0.04 * dir[1]; } this.o = quick ? o : U.lerp(this.o, o, 1 - Math.pow(o < this.o ? 0.12 : 0.36, f)); this.l = quick ? l : U.lerp(this.l, l, 1 - Math.pow(0.35, f)); if (this.o < 0.012) this.o = 0;
    /* shut: since when */
    const shut = o < 0.1 && say !== 'drawing'; if (shut && !this.shut) this.since = S.t; this.shut = shut; const old = this.since === undefined ? 99 : S.t - this.since; if (!shut && this.op === 1 && !quick) this.old = [this.g[0] - 0.013, this.g[1] + 0.009, S.t]; this.op = shut ? 1 : (this.op || 0) * (quick ? 0 : Math.pow(0.84, f));
    /* the eye turns: the window goes with the room, and stays behind for a while */
    const g = [dir[0] * 0.030 + pt[2] * 0.016, dir[1] * 0.024 + pt[3] * 0.012], cur = this.g || g; if (gz !== this.gz && Math.hypot(g[0] - cur[0], g[1] - cur[1]) > 0.004) { this.old = [cur[0], cur[1], S.t]; this.gz = gz; } this.g = quick ? g : [0, 1].map((i) => U.lerp(cur[i], g[i], 1 - Math.pow(0.2, f)));
    const pu = { narrow: [0.74, 0.7], dilated: [1.3, 2.3] }[gz] || [1, 1]; this.pu = this.pu ? this.pu.map((v, i) => U.lerp(v, pu[i], quick ? 1 : 1 - Math.pow(0.55, f))) : pu; const og = this.old || [0, 0, -99], oa = S.t - og[2];
    const seam = line ? line.top + line.height - 7 : S.oy + S.vh * 0.52; this.seam = this.seam === undefined || quick || Math.abs(this.seam - seam) < 12 ? seam : U.lerp(this.seam, seam, 1 - Math.pow(0.6, f)); const typed = this.typed(line, S), y0 = Math.min(at[1] + (ph ? 26 : 44) * un, this.seam - 60 * un), Hu = y0 - S.oy - (ph ? 128 : 92) * un, Hl = this.seam - y0;
    return { unit: un, things: [], keep: 0.8, letter: lightOf(clock.p).map((v) => v * 0.5 * st.lit), dust: 0.7, words: far ? desk : [typed || { left: -99, top: -99, width: 1, height: 1 }],
      data: [[...this.g, this.pu[0], this.pu[1]], [og[0], og[1], 0.9 + oa * 1.7, quick ? 0 : 0.85 * Math.exp(-oa / 1.1)], ...Array.from({ length: 12 }, (_, i) => { const m = (this.marks || [])[i]; return m ? [m[0], m[1], Math.max(0, S.t - m[2]), m[3]] : [0, 0, 0, 0]; })],
      retina: [at[0], at[1], (ph ? 1020 : 1400) * un, far ? 0.4 : 1], dye: [quick ? 9 : 0.04 + st.since * 0.42, far ? 1 : S.dark ? 0.9 : 0.55, this.op * (1 - 0.35 * U.clamp(old / 30)) * (hit < 0 ? 1 : U.smooth(0.25, 1.5, hit)), Math.min(7, 1.75 + old * 0.5)],
      lids: far ? [[S.w / 2, S.oy + S.vh / 2, S.w * 3, -1], [S.h * 2, S.h * 2, 1, 0]] : [[S.w / 2, y0, S.w * (ph ? 0.80 : 0.60), hit], [Hu, Hl * this.l, this.o, 1]] };
  },
  uniforms(gl, u, S, st, api, cue) { api.G.bind(u.X0, 7, this.tree(api)); gl.uniform4f(u.Q0, ...cue.retina); gl.uniform4f(u.Q1, ...cue.dye); gl.uniform4f(u.Q2, ...cue.lids[0]); gl.uniform4f(u.Q3, ...cue.lids[1]); },
  enter() { this.o = 0; this.l = 0.94; this.woke = 0; this.marks = []; this.n = 0; this.op = 0; this.since = undefined; this.seam = undefined; this.hit = undefined; this.old = null; this.g = null; this.gz = 'centre'; },
  leave() { this.tx = null; },
};
