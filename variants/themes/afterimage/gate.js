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
  id: 'gate', every: 0, o: 0, l: 1, line: null,
  /* how far each drawing of the site's own eye opens the upper lid, and how low the lower one lies */
  lid: { open: [1, 1], wide: [1.17, 1.10], half: [0.44, 1], squint: [0.50, 0.70], closed: [0, 0.94] },
  gazes: { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1], 'up-left': [-0.75, -0.75], 'up-right': [0.75, -0.75], 'down-left': [-0.75, 0.75], 'down-right': [0.75, 0.75] },
  /* where the edges of the two lids are at x, the upper and the lower: they meet in the corners, and on the line. And how deep in the
     flesh a place is, in points: x under the upper lid, y under the lower; below nothing it is the gap */
  lids: `
vec2 edge(float x){float e=clamp((x-Q2.x)/Q2.z,-1.,1.);e+=.11*(1.-e*e);float s=pow(max(1.-e*e,0.)+1e-4,.62),l=Q2.y+Q3.y*s;return vec2(mix(l,Q2.y-Q3.x*s,Q3.z),l);}
vec2 deep(vec2 p){vec2 ed=edge(p.x),dd=(edge(p.x+3.*UN)-edge(p.x-3.*UN))/(6.*UN);return vec2(ed.x-p.y,p.y-ed.y)/sqrt(1.+dd*dd)/UN;}
`,
  /* the flesh is worked out as if the lids were laid out flat, across as on the page and down by how deep it is, the upper one in the
     upper half: so it can go with them when they move. x across, t how deep, low which of the two */
  flat: (how) => `
vec4 made(vec2 p){float low=step(R.y*.5,p.y),t=abs(p.y-R.y*.5)*1.4/UN,near=exp(-sq((p.x-Q0.x)/(Q2.z*.44))),cr=fb(vec2(p.x*.0065/UN+low*9.,t*.045+2.)),cr2=n1(vec2(p.x*.05/UN,t*.35));
vec2 vu=vec2(.5+(p.x-Q2.x)/(Q2.z*2.2),low>.5?.09+t/900.:.92-t/1000.);float ve=textureLod(X0,vu,1.4).r,vb=textureLod(X0,.22+.56*abs(fract(vu*vec2(1.9,1.7)+vec2(.13,.31))*2.-1.),1.2).r,thin=exp(-t/34.),deep=exp(-t/210.);
float gx=(p.x-Q2.x)/(36.*UN)+2.4*(n1(vec2(p.x*.0052/UN,low*9.))-.5)+.42*(n1(vec2(p.x*.018/UN,t*.021))-.5),gi=floor(gx),gr=h1(vec2(gi,low*3.+1.)),gw=.20+.14*fract(gr*7.3)+.05*sin(t*.19+gr*20.)+.16*(n1(vec2(t*.10,gi*3.))-.5),gd=smoothstep(gw+.13,gw-.13,abs(fract(gx)-.5-.10*sin(t*.02+gr*6.)))*smoothstep(9.+22.*gr,26.+30.*gr,t)*(1.-smoothstep(mix(40.,26.,low)+130.*gr,mix(100.,70.,low)+190.*gr,t))*(.35+.65*fract(gr*3.1));
` + (how ? `return vec4((ve*.95+vb*.55)*(.30+.70*near)*(.25+.75*exp(-t/360.))/1.5,gd,0.,1.);}` : `
vec3 fl=vec3(.020,.007,.025)*(.5+1.1*cr)+(vec3(.66,.052,.036)*thin*(.30+.90*near)+vec3(.175,.012,.050)*deep*(.45+.85*near))*(.45+.95*cr)*(.86+.28*cr2);
/* veins: dark where light comes through, and a little red further in */
fl*=(1.-.40*gd)*(1.-min(.74*ve+.50*vb,.85)*(thin*.75+deep*.6));fl+=vec3(.150,.014,.044)*(ve*.9+vb*.55)*(1.-thin)*(.30+.70*near)*(.30+.70*exp(-t/420.));
/* and how much light it lets through when they are shut */
return vec4(sqrt(fl/1.5),(.45+.95*cr)*(1.-.38*gd)*(1.-min(.62*ve+.55*vb,.8))/1.4);}`),
  put(gl, u, S, st, c, api) { api.G.bind(u.X0, 0, GATE.tree(api)); gl.uniform4f(u.Q0, ...c.retina); gl.uniform4f(u.Q2, ...c.lids[0]); gl.uniform4f(u.Q3, ...c.lids[1]); },
  get made() {
    const put = GATE.put, at = (S, st, c) => [...c.retina, c.lids[0][0], c.lids[0][2]].map((v) => v.toFixed(2)).join(), shows = (S, st, c) => c.lids[1][3] > 0;
    return GATE.layers || (GATE.layers = [
      /* how uneven the room is (rg); the vessels, and what lies round them (ba) */
      { id: 'ground', key: at, put, glsl: `
vec4 made(vec2 p){vec2 tq=(p-Q0.xy)/Q0.z+vec2(.60,.515),w=abs(tq-.5);float on=step(max(w.x,w.y),.499),lod=max(0.,log2(1280./(Q0.z*Q.x/R.x)));return vec4(fb(p*.012/UN),fb(p*.06/UN+5.),textureLod(X0,tq,lod).r*on,textureLod(X0,tq,3.4).r*on);}` },
      { id: 'flesh', key: at, put, when: shows, glsl: GATE.flat(0) },
      /* a row of lashes hangs from the upper lid (1) and one stands on the lower (-1), out of focus: how much they cover, and where across the nearest
         of them this is. What is kept is what light does at the edge of a thing that is too near (rgb), and how much light they leave (a) */
      { id: 'lashes', at: 'd', put, when: shows, key: (S, st, c) => c.lids[0].slice(0, 3).concat(c.lids[1]).map((v) => v.toFixed(3)).join(), glsl: GATE.lids + FILM.band + `
vec2 lash(vec2 p,float up){float st=(up>0.?37.:58.)*UN,i0=floor(p.x/st),c=0.,m=0.,at=0.;for(int j=-4;j<=4;j++){float i=i0+float(j),r=h1(vec2(i,up*3.+5.)),r2=h1(vec2(i,up*7.+9.)),bx=(i+.5+(r-.5)*.9)*st;vec2 ed=edge(bx);
float L=(up>0.?172.:74.)*UN*(.50+.70*r2)*Q3.w,s=(p.y-(up>0.?ed.x:ed.y))*up/L;if(s<-.06||s>1.)continue;
float fan=(bx-Q2.x)/Q2.z*1.35+(r2-.5)*.55,sl=fan*(.5+.9*s),d=(p.x-bx-L*fan*s*(.5+.45*s))/sqrt(1.+sl*sl),w=mix(5.6,1.,s)*UN,b=mix(4.5,15.,s)*UN,a=smoothstep(w+b,w-b*.6,abs(d))*(1.-smoothstep(.35,1.,s))*mix(.97,.62,s);if(a>m){m=a;at=d/(w+b);}c=1.-(1.-c)*(1.-a);}return vec2(c,at);}
vec4 made(vec2 p){vec2 e=deep(p),a=e.x<8.&&e.x>-210.?lash(p,1.):vec2(0.),b=e.y<8.&&e.y>-92.?lash(p,-1.):vec2(0.);
return vec4((band(.5+.46*a.y)*a.x*(1.-a.x)*.95+band(.5-.46*b.y)*b.x*(1.-b.x)*.6)*1.8,(1.-.93*a.x)*(1.-.80*b.x));}` },
      { id: 'folds', form: 'pair', key: at, put, when: (S, st, c) => st.closed && shows(S, st, c), glsl: GATE.flat(1) },
      /* what comes and goes: what an eye sees that has been struck, and the mark of each letter */
      { id: 'marks', form: 'deep', when: (S, st, c) => c.marks.length > 0 || c.struck, key: (S) => S.t, box: (S, st, c) => (c.struck ? [0, 0, S.w, S.h] : c.near), draw(api, S, st, c) {
        const { gl } = api, on = (k) => { const u = api.use(k); gl.uniform2f(u.R, S.w, S.h); gl.uniform1f(u.UN, c.unit); gl.uniform4f(u.Q0, ...c.retina); gl.uniform1f(u.H, c.lids[0][3]); return u; }; gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
        if (c.struck) { on('rings'); api.G.full(); on('spark'); api.strip(4, 30); } if (c.marks.length) { gl.uniform4fv(on('mark').WD, c.marks.flat()); api.strip(4, c.marks.length); } gl.disable(gl.BLEND);
      } },
    ]);
  },
  kit: () => ({
    /* struck, it sees what is not there: a board of light and dark fields that opens, ring after ring (Purkinje pressed his own eye and drew
       them), and sparks */
    rings: [V.VS, `
in vec2 uv; out vec4 o; uniform vec2 R; uniform vec4 Q0; uniform float UN,H;
void main(){vec2 p=vec2(uv.x,1.-uv.y)*R,w=(p-Q0.xy)/UN;float h=H,r=length(w)+1.,wa=fb(w*.008+vec2(3.,h*.7))-.5,lr=log(r/34.)*3.-h*2.+wa*.9,on=exp(-h*1.4)*smoothstep(0.,.06,h)*smoothstep(16.,90.,r)*exp(-r/620.)*(.35+1.1*n1(w/r*2.1+vec2(9.,lr*.4)));
o=vec4(flight(.9+2.4*h+r/440.+.8*wa)*smoothstep(-.05,.30,sin(lr*3.14159)*sin((atan(w.y,w.x)+wa*.25)*8.+h*.5))*on*.92*(.40+1.05*fb(p*.06/UN+5.))*Q0.w,0.);}`],
    spark: [`#version 300 es
precision highp float; uniform vec2 R; uniform vec4 Q0; uniform float UN,H; out vec2 q; flat out vec4 s; flat out float ln;
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
void main(){float i=float(gl_InstanceID),s1=h1(vec2(i,3.7)),s2=h1(vec2(i,8.1)),s3=h1(vec2(i,5.3)),b=max(H-s3*.22,0.),an=s1*6.2832+.9*b*(s3-.5),r1=40.+(260.+500.*s2)*(1.-exp(-b*2.6))*.62;ln=8.+120.*exp(-b*3.4)*min(b*12.,1.);s=vec4(s2,s3,b,exp(-b*1.9)*min(b*20.,1.));
q=vec2(mix(-ln-90.,90.,float(gl_VertexID&1)),float(gl_VertexID>>1)*180.-90.);vec2 d=vec2(cos(an),sin(an)),v=(Q0.xy+(d*(r1+q.x)+vec2(-d.y,d.x)*q.y)*UN)/R*2.-1.;gl_Position=vec4(v.x,-v.y,0.,1.);}`, `
in vec2 q; flat in vec4 s; flat in float ln; out vec4 o; uniform vec4 Q0;
void main(){float al=clamp(q.x,-ln,0.),ds=length(vec2(q.x-al,q.y));o=vec4(flight(.2+s.y*2.2+s.z*2.4)*(exp(-ds*ds/(s.x<.4?18.:7.))*1.6+.22*exp(-ds/14.))*s.w*pow(max(1.+al/ln,0.),1.5)*Q0.w,0.);}`],
    /* each letter: a flash on the line, and the mark it leaves, which slides away and changes */
    mark: [`#version 300 es
precision highp float; uniform vec4 WD[12]; uniform vec2 R; uniform float UN; out vec4 q; flat out vec4 w;
void main(){w=WD[gl_InstanceID];float a=w.z;vec2 c=w.xy+vec2((fract(w.w*7.31)-.5)*190.,-(34.+120.*fract(w.w*3.77)))*UN*(1.-exp(-a/1.9));q.xy=(vec2(float(gl_VertexID&1),float(gl_VertexID>>1))*2.-1.)*(a<.9?230.:140.);q.zw=c+q.xy*UN;vec2 v=q.zw/R*2.-1.;gl_Position=vec4(v.x,-v.y,0.,1.);}`, `
in vec4 q; flat in vec4 w; out vec4 o; uniform float UN; uniform vec4 Q0;
void main(){float a=w.z,r=length(q.xy);if(r>230.)discard;vec3 k=(vec3(1.5)*(exp(-r*r/60.)*1.5+.35*exp(-r/15.))+vec3(.95,.13,.07)*.75*exp(-r/52.))*exp(-a*8.);
float rad=8.5+6.*min(a*.4,1.),b=0.,in0=smoothstep(0.,.10,a);if(r<30.){float rr=r+(fb(q.zw*.07/UN+w.w*50.)-.5)*11.;b=(1.-smoothstep(rad-2.,rad+2.5,rr))*(.40+.60*smoothstep(rad*.25,rad*.95,rr))*in0*smoothstep(9.,5.,a)*.92;}vec3 mc=flight(a*.92);
o=vec4((k*(1.-b)+mc*(.88*b+.16*exp(-r/24.)*in0*smoothstep(9.,4.,a)))*Q0.w,b);}`],
  }),
  get glsl() { return `
uniform vec4 WD[2];
/* a window with an arch, one bar down it and two across: less than nothing in a pane. Its half width is 1, up is up */
float panes(vec2 v){float o=v.y<.9?max(abs(v.x)-1.,-1.55-v.y):length(vec2(v.x,v.y-.9))-1.;return max(o,-min(abs(v.x)-.05,min(abs(v.y-.9)-.045,abs(v.y+.32)-.06)));}
` + GATE.lids + `
void set(inout Film f){vec2 p=f.p,q=(p-Q0.xy)/Q0.z,e=deep(p);vec3 now=NOW,k=vec3(0.),fl=vec3(0.),oc=flight(Q1.w);vec4 a=LAY0,l=Q3.w>0.?laySoft(M2,LP[2],uv):vec4(0.,0.,0.,1.);const float N=float(SHUT);
float ec=length(q),g=a.r,g2=a.g,m=max(e.x,e.y),t=max(m,0.),low=step(e.x,e.y),gap=1.-smoothstep(-5.,3.,m),shut=1.-smoothstep(.02,.30,Q3.z),near=exp(-sq((p.x-Q0.x)/(Q2.z*.44))),win=0.,sun=0.,pa=9.,o=0.,ph=.5,op=0.,x=min((1.-l.a)/(low>.5?.80:.93),1.);
/* the room, as it fell in: turned over both ways and bent, sharp only where the eye looks; it moves when the eye does */
vec2 q1=q-WD[0].xy,v1;float bent=1.+1.5*dot(q,q),sf=(.035+3.2*ec*ec+.05*g2)*WD[0].w;v1=vec2(-q1.x,q1.y)*bent;
if(gap>0.||Q1.z>0.){pa=panes((v1-vec2(0.,-.047))/.094)+(g2-.5)*.10;win=1.-smoothstep(-sf,sf,pa);
vec2 z=v1-vec2(-.330,.020);z.y+=z.x*.52;sun=1.-smoothstep(-.20,.26,panes(z/vec2(.092,.088)));
vec2 h=(vec2(.5-q1.x/.185,.46-(q1.y+.005)/.185)+.25)/1.5;if(h.x>0.&&h.y>0.&&h.x<1.&&h.y<1.)ph=textureLod(X0,h,0.).r;o=1.-smoothstep(-.012,.014,ph+(g2-.5)*.022);
op=max(win*(1.-.94*o),sun*.40)*Q1.z*(1.-.25*g2);}
if(gap>0.){vec2 tq=q+vec2(.60,.515);float v=a.b,s=a.a,od=length((tq-vec2(.285,.49))*vec2(1.12,1.)),come=1.-smoothstep(Q1.x-.12,Q1.x,od),beat=.78+.36*exp(-sq((fract(od*.9-T*.42)-.5)/.12)),soft=1.-smoothstep(-.30,.42,pa);
float side=smoothstep(-.196,-.204,v1.x)*(1.-smoothstep(.0,.01,abs(v1.y-.01)-.215-.62*(-v1.x-.2))),bl=clamp(max(win*(.93-.10*g)*(1.-.94*o),max(sun*.46,side*.13)+.05*g*g)*WD[0].z,0.,1.);
/* what the light did not reach is still purple; what it reached has none left */
vec3 pur=vec3(.098,.014,.070)*(.50+.95*g)*(.75+.5*g2),pale=mix(vec3(.56,.54,.50),now*.85+.10,.42);
k=mix(pur,pale*max(WD[0].z,1.),bl);k*=1.-.80*smoothstep(.15,.85,v)*(.35+.65*bl);
/* the vessels, and what runs in them */
k+=vec3(.90,.93,1.02)*(v*v*.80*beat+s*.13)*come*(1.-.92*bl)*(1.10-.95*ec);
k+=now*.55*exp(-abs(ph)*70.)*win;
/* where it was a moment ago it is still, in the colour of that moment */
if(WD[1].w>.01){vec2 q0=q-WD[1].xy,m0=vec2(-q0.x,q0.y)*bent;k=mix(k,flight(WD[1].z)*.62,(1.-smoothstep(-sf*1.5,sf*1.5,panes((m0-vec2(0.,-.047))/.094)))*(1.-bl)*WD[1].w);}
/* where they all come in it does not see */
k+=vec3(.74,.76,.82)*((1.-smoothstep(.026,.044,od))*(.40+.45*smoothstep(.004,.026,od))*(1.-.7*v)+.16*exp(-od*20.))*(.4+.6*come);
/* the dimmer pit in the middle, and the end of the light */
k*=1.-.35*exp(-sq(ec/.055))*(1.-bl);k*=1.05-.80*smoothstep(.22,.78,ec+(g-.5)*.10);
/* on the negative all that is between the lids is a little dense, or the lids would not be seen */
k+=N*vec3(.33,.28,.23)*(.7+.6*g);
k*=(.30+.70*smoothstep(0.,110.,-e.x))*(.55+.45*smoothstep(0.,60.,-e.y));
k=k*l.a+l.rgb/1.8*soft*WD[0].z*gap*(1.-N*.6)+vec3(.30,.040,.060)*x*(1.-x)*(.3+near)*(1.-soft)*.8;}
if(gap<1.){vec2 u=vec2(p.x/R.x,.5-(low>.5?1.:-1.)*clamp(t*UN/(1.4*R.y),.7/R.y,.5));vec4 s=textureLod(M1,u,0.);fl=s.rgb*s.rgb*1.5;
/* shut, they let the light through everywhere, and on them stands what was seen, as its opposite */
if(shut>0.)fl+=vec3(.31,.028,.024)*shut*(.10+.90*exp(-sq(length((p-Q0.xy)/vec2(Q2.z,R.y))/.50)))*s.a*1.4;
fl=mix(fl,fl*.14+oc*.21,op);fl+=oc*.42*exp(-abs(pa)*17.)*(.55+.9*g2)*Q1.z*(1.-o);
/* the wet edge: a line of light on each, and on the line that is typed on it stays */
if(t<60.){float wet=.40+.95*n1(vec2(p.x*.075/UN,3.+low*5.)),lit=.22+1.05*near,here=exp(-sq((p.x-Q2.x)/(230.*UN)))*low;fl+=vec3(1.12,.74,.64)*(1.-smoothstep(.4,3.0+here*1.4,abs(t-1.8)))*wet*lit*mix(.62,1.+here*.9,low)+vec3(.9,.42,.34)*here*.22*exp(-t/7.);
fl+=vec3(.34,.060,.066)*low*(1.-smoothstep(9.,15.,t))*lit*.8;}
#if SHUT==1
vec2 w=textureLod(M3,u,0.).rg;fl=fl*vec3(.62,.80,.85)+vec3(.30,.26,.22)*w.r*1.5*(1.-.5*shut)+vec3(.075,.065,.06)*w.g;
#endif
if(m>=0.)fl*=1.-.55*x;}
k=mix(fl,k,gap);vec4 w=lay(M4,LP[4]);k=k*(1.-w.a)*Q0.w+w.rgb;
f.light=f.light*mix(1.,gap,.8)+k;f.base*=.5;f.ghost*=.35;f.ghost+=N*vec3(.9)*op*shut*Q0.w;f.light*=1.-.90*quiet()*Q1.y;}`; },
  /* grown, not drawn: each vessel goes on from where it is, turning about the place that has none, and gives off smaller ones. That takes
     a while, and is done before, bit by bit; whoever comes sooner waits for what is left of it */
  * grow(api) {
    const N = 1280, c = U.canvas(N, N), x = U.ctx(c), z = N / 1024; let a = 5, n = 0; const r = () => (a = (Math.imul(a, 1664525) + 1013904223) >>> 0) / 4294967296, O = [0.285, 0.49], M = [0.60, 0.515], todo = [];
    x.fillStyle = '#000'; x.fillRect(0, 0, N, N); x.lineCap = 'round';
    [[-1.25, 8.5, 1], [1.22, 8, 1], [-1.02, 6, 1.15], [1, 5.8, 1.15], [-2, 5, -0.22], [2.05, 5.2, -0.22], [-2.45, 4, -0.12], [2.6, 3.8, -0.12], [-0.3, 2.3, 0], [0.35, 2.1, 0], [3.1, 2.8, 0]].forEach(([an, w, t]) => todo.push([O[0] + Math.cos(an) * 0.012, O[1] + Math.sin(an) * 0.012, an, w, t, 0, 0.13]));
    while (todo.length && n < 12000) {
      let [X, Y, an, w, t, deep, wob] = todo.shift(), left = 0.03 + r() * 0.06; const ds = 0.0075;
      while (w > 0.5) {
        n++; const X2 = X + Math.cos(an) * ds, Y2 = Y + Math.sin(an) * ds; if ((X2 - 0.5) ** 2 + (Y2 - 0.5) ** 2 > 0.235 || (X2 - M[0]) ** 2 + (Y2 - M[1]) ** 2 < (0.045 + 0.02 * r()) ** 2) break;
        const g = Math.round(105 + 140 * Math.min(1, w / 6)); x.strokeStyle = 'rgb(' + g + ',' + g + ',' + g + ')'; x.lineWidth = Math.max(1, w * z); x.beginPath(); x.moveTo(X * N, Y * N); x.lineTo(X2 * N, Y2 * N); x.stroke(); X = X2; Y = Y2;
        const da = ((Math.atan2(M[1] - Y, M[0] - X) - an + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI; an += t * da * 0.03 + (r() - 0.5) * wob; w *= [0.994, 0.984, 0.976, 0.965][Math.min(3, deep)]; left -= ds;
        if (left < 0) { const s = r() > 0.5 ? 1 : -1, b = 0.45 + 0.55 * r(); if (deep < 4) todo.push([X, Y, an + s * b, w * (0.45 + 0.33 * r()), deep ? 0 : t * 0.2, deep + 1, wob * 1.35]); an -= s * b * 0.16; w *= 0.94; left = (0.04 + r() * 0.055) * [1, 0.95, 1.1, 1.4][Math.min(3, deep)]; }
        if (n % 300 === 0) yield;
      }
    }
    yield; this.tx = api.G.tex(N, N, { src: c, mip: true });
  },
  tree(api) { if (!this.tx) { const g = this.growing || this.grow(api); while (!g.next().done); } return this.tx; },
  * later(api) { if (this.tx) return; this.growing = this.grow(api); while (!this.tx && !this.growing.next().done) yield 0; this.growing = null; },
  /* what stands on the line, asked before anything is written */
  look() { const e = V.find('.gate-line:not([hidden])')[0], end = e && e.querySelector('.marks,.mirror'), r = end && end.getBoundingClientRect(); this.line = r ? { id: e.id, n: e.id === 'one' ? end.childElementCount : end.textContent.length, left: r.left, right: r.right, top: r.top, width: r.width, height: r.height } : null; },
  /* a flash for each letter that was not there before */
  typed(line, S) {
    const r = this.line; this.marks = (this.marks || []).filter((m) => S.t - m[2] < 9); if (!r || !line) return null; const n = r.n, was = this.who === r.id ? this.n || 0 : 0;
    if (n > was) for (let i = Math.max(was, n - 3); i < n; i++) this.marks.push([r.right - (n - i - 0.5) * r.width / n, line.top + line.height - 22, S.t - (n - 1 - i) * 0.05, 0.05 + rnd(n * 3.7 + i + S.t) * 0.95]);
    /* nothing there any more: what is left of them goes sooner */
    if (!n && was) this.marks.forEach((m) => { m[2] -= 4.2; }); this.marks = this.marks.slice(-12); this.n = n; this.who = r.id; return n ? { left: r.left - 8, top: r.top - 4, width: r.width + 26, height: r.height + 8 } : null;
  },
  cue(S, st, f) {
    const ph = S.tall, un = ph ? S.w / 430 : Math.min(S.h / 900, S.w / 1360), w = said('gate'), eye = w.find((q) => q.k === 'eye'), desk = w.filter((q) => q.k === 'column'), line = w.find((q) => q.k === 'line'), quick = stands(), blow = V.gate.wrong(), far = desk.length && !eye;
    if (eye) this.at = [eye.left + eye.width / 2, eye.top + eye.height / 2]; const at = far || !this.at ? [S.w / 2, S.oy + S.vh * 0.46] : this.at;
    /* the site's eye says what the lids do and where they look; when it has gone they stay shut */
    const say = V.q.get('lid') || (!eye || (CALM && blow) ? 'closed' : quick ? 'open' : V.gate.blink()), gz = V.q.get('gaze') || (eye && V.gate.wide()) || 'centre', dir = this.gazes[gz] || [0, 0], pt = eye ? V.gate.gaze() : [0, 0, 0, 0]; if (!eye) this.woke = 0; else if (!this.woke) this.woke = S.t;
    if (blow && !this.blow && !quick) { this.hit = S.t; this.o = 0; } this.blow = blow; const hq = V.q.get('hit'), hit = hq !== null ? +hq : CALM ? (blow ? 0.5 : -1) : this.hit === undefined ? -1 : S.t - this.hit;
    let [o, l] = this.lid[say] || [0, 0.94]; if (say === 'drawing') { const k = U.clamp((S.t - this.woke) / 2); o = k < 0.22 ? U.smooth(0, 0.22, k) * 0.3 : k < 0.36 ? 0.3 - 0.26 * U.smooth(0.22, 0.32, k) : 0.04 + 0.96 * U.smooth(0.36, 0.95, k); l = 0.94 + 0.06 * k; }
    if (o > 0.2) { o *= 1 - 0.13 * dir[1]; l *= 1 + 0.04 * dir[1]; } this.o = quick ? o : U.lerp(this.o, o, 1 - Math.pow(o < this.o ? 0.12 : 0.36, f)); this.l = quick ? l : U.lerp(this.l, l, 1 - Math.pow(0.35, f)); if (this.o < 0.012) this.o = 0; let goes = say === 'drawing' || Math.abs(this.o - o) > 0.002 || Math.abs(this.l - l) > 0.004;
    /* shut: since when */
    const shut = o < 0.1 && say !== 'drawing'; if (shut && !this.shut) this.since = S.t; this.shut = shut; const old = this.since === undefined ? 99 : S.t - this.since; if (!shut && this.op === 1 && !quick) this.old = [this.g[0] - 0.013, this.g[1] + 0.009, S.t]; this.op = shut ? 1 : (this.op || 0) * (quick ? 0 : Math.pow(0.84, f)); if (this.op < 0.002) this.op = 0;
    /* the eye turns: the window goes with the room, and stays behind for a while */
    const g = [dir[0] * 0.030 + pt[2] * 0.016, dir[1] * 0.024 + pt[3] * 0.012], cur = this.g || g; if (gz !== this.gz && Math.hypot(g[0] - cur[0], g[1] - cur[1]) > 0.004) { this.old = [cur[0], cur[1], S.t]; this.gz = gz; } this.g = quick ? g : [0, 1].map((i) => U.lerp(cur[i], g[i], 1 - Math.pow(0.2, f)));
    const pu = { narrow: [0.74, 0.7], dilated: [1.3, 2.3] }[gz] || [1, 1]; this.pu = this.pu ? this.pu.map((v, i) => U.lerp(v, pu[i], quick ? 1 : 1 - Math.pow(0.55, f))) : pu; const og = this.old || [0, 0, -99], oa = S.t - og[2];
    const seam = line ? line.top + line.height - 7 : S.oy + S.vh * 0.52; this.seam = this.seam === undefined || quick || Math.abs(this.seam - seam) < 12 ? seam : U.lerp(this.seam, seam, 1 - Math.pow(0.6, f)); const typed = this.typed(line, S), y0 = Math.min(at[1] + (ph ? 26 : 44) * un, this.seam - 60 * un), Hu = y0 - S.oy - (ph ? 128 : 92) * un, Hl = this.seam - y0;
    const marks = this.marks.map((m) => [m[0], m[1], Math.max(0, S.t - m[2]), m[3]]), struck = hit >= 0 && hit < 2.4, y = line ? line.top + line.height : S.vh / 2;
    goes = goes || Math.hypot(g[0] - this.g[0], g[1] - this.g[1]) > 1e-4 || Math.abs(this.pu[1] - pu[1]) > 0.01 || this.seam !== seam || (this.op > 0 && !shut) || oa < 1.6 || (struck && hq === null) || marks.some((m) => m[2] < 5) || st.since < 2.6;
    return { unit: un, things: [], keep: 0.8, letter: lightOf(clock.p).map((v) => v * 0.5 * st.lit), dust: 0.7, words: far ? desk : [typed || { left: -99, top: -99, width: 1, height: 1 }], soft: st.closed ? 34 : 22, live: goes && !CALM, struck, marks, near: [0, y - 420 * un, S.w, y + 230 * un],
      room: [...this.g, this.pu[0], this.pu[1], og[0], og[1], 0.9 + oa * 1.7, quick ? 0 : 0.85 * Math.exp(-oa / 1.1)], retina: [at[0], at[1], (ph ? 1020 : 1400) * un, far ? 0.4 : 1], dye: [quick ? 9 : 0.04 + st.since * 0.42, far ? 1 : S.dark ? 0.9 : 0.55, this.op * (1 - 0.35 * U.clamp(old / 30)) * (hit < 0 ? 1 : U.smooth(0.25, 1.5, hit)), Math.min(7, 1.75 + old * 0.5)],
      lids: far ? [[S.w / 2, S.oy + S.vh / 2, S.w * 3, -1], [S.h * 2, S.h * 2, 1, 0]] : [[S.w / 2, y0, S.w * (ph ? 0.80 : 0.60), hit], [Hu, Hl * this.l, this.o, 1]] };
  },
  uniforms(gl, u, S, st, api, cue) { api.own(u, 0, api.phi); gl.uniform4fv(u.WD, cue.room); gl.uniform4f(u.Q0, ...cue.retina); gl.uniform4f(u.Q1, ...cue.dye); gl.uniform4f(u.Q2, ...cue.lids[0]); gl.uniform4f(u.Q3, ...cue.lids[1]); },
  enter() { this.o = 0; this.l = 0.94; this.woke = 0; this.marks = []; this.n = 0; this.op = 0; this.since = undefined; this.seam = undefined; this.hit = undefined; this.old = null; this.g = null; this.gz = 'centre'; },
  leave() { this.tx = this.growing = null; },
};
