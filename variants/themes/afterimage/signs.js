/* signs: in each chamber the one thing the gesture acts on, where the picture alone does not say it. They are light on the same
   sheet, so they leave the same colours behind; what is only meant to be seen beside a figure is laid down before it, and the
   figure keeps its own place dark (hush, in matter.js). */
/* what is written on the tablet in the pavement at siena (lactantius, after the asclepius), in its own eight lines: where they begin in the picture and how far they
   are apart, and how wide each of them is */
const STONE = { x: 352, y: 263.6, w: 102, h: 8.77, lines: [['DEVS OMNIVM CREATOR', 101], ['SECVM DEVM FECIT', 93], ['VISIBILEM ET HVNC', 96], ['FECIT PRIMVM ET SOLVM', 102], ['QVO OBLECTATVS EST ET', 101], ['VALDE AMAVIT PROPRIVM', 102], ['FILIVM QVI APPELLATVR', 99], ['SANCTVM VERBVM', 85]] };
const SIGNS = {
  kit: () => ({
    serpent: [`#version 300 es
precision highp float; uniform vec4 RG; uniform vec3 AR; uniform vec2 R; uniform float B; out vec3 k;
vec2 at(float a){vec2 e=vec2(cos(a)*RG.z,sin(a)*RG.w);float c=cos(AR.z),s=sin(AR.z);return RG.xy+vec2(e.x*c-e.y*s,e.x*s+e.y*c);}
void main(){float t=float(gl_VertexID>>1)/220.,a=mix(AR.x,AR.y,t),y=float(gl_VertexID&1)*2.-1.,l=a-AR.x,w=B*(.80+.24*sin(a))*(.10+.90*smoothstep(0.,1.5,l))*(1.-.26*exp(-(AR.y-a)*(AR.y-a)*90.));
vec2 d=normalize(at(a+.004)-at(a-.004)),p=at(a)+vec2(-d.y,d.x)*y*w;k=vec3(l*(RG.z*.64+RG.w)/B,y,w);vec2 v=p/R*2.-1.;gl_Position=vec4(v.x,-v.y,0.,1.);}`, `
in vec3 k; out vec4 o; uniform vec2 LT;
/* its back is a row of dark diamonds, and it is round: the light runs along the side that is turned up */
void main(){float y=k.y,e=sqrt(max(1.-y*y,0.)),u=abs(fract(k.x/5.4)-.5)*2.,d=smoothstep(.14,-.12,abs(y)-.86*(1.-u*1.16)),s=.82+.18*sin(k.x*4.6+y*2.)*sin(y*8.+k.x*.7);
float v=(.34+.60*e)*(1.-.84*d)*s+.26*smoothstep(.62,.9,abs(y));v*=.82+.36*h1(floor(gl_FragCoord.xy/1.34)+LT.y);
o=vec4(vec3(.94,.97,1.02)*v*1.75,1.)*smoothstep(1.,1.-1.6/max(k.z,1.),abs(y))*LT.x;}`],
    /* its head from the side: two jaws that open on a hinge, an eye with a stripe behind it, and now and then the tongue */
    jaws: [FILM.sprV, `
in vec2 q; out vec4 o; uniform vec3 HD,NOW; uniform vec2 LT;
const vec2 A[8]=vec2[8](vec2(-3.,-.42),vec2(-.9,-1.24),vec2(1.3,-1.56),vec2(3.6,-1.06),vec2(4.7,-.58),vec2(4.6,-.34),vec2(.9,-.16),vec2(-3.,.2));
const vec2 L[7]=vec2[7](vec2(-3.,-.2),vec2(.9,.36),vec2(4.,.46),vec2(4.1,.56),vec2(2.3,.98),vec2(-.4,1.06),vec2(-3.,.42));
float side(vec2 p,vec2 a,vec2 b,inout float s){vec2 e=b-a,w=p-a,v=w-e*sat(dot(w,e)/dot(e,e));bvec3 c=bvec3(p.y>=a.y,p.y<b.y,e.x*w.y>e.y*w.x);if(all(c)||all(not(c)))s=-s;return dot(v,v);}
float up(vec2 p){float d=1e3,s=1.;for(int i=0;i<8;i++)d=min(d,side(p,A[i],A[(i+7)%8],s));return s*sqrt(d);}
float low(vec2 p){float d=1e3,s=1.;for(int i=0;i<7;i++)d=min(d,side(p,L[i],L[(i+6)%7],s));return s*sqrt(d);}
vec2 bent(vec2 p,float a){p-=vec2(.4,.1);a*=smoothstep(-1.2,1.4,p.x);return mat2(cos(a),sin(a),-sin(a),cos(a))*p+vec2(.4,.1);}
float seg(vec2 p,vec2 a,vec2 b){vec2 e=b-a,w=p-a;return length(w-e*sat(dot(w,e)/dot(e,e)));}
void main(){vec2 p=(q-.5)*vec2(17.,12.)+vec2(3.,0.);float px=1.4/HD.x;vec2 a=bent(p,HD.y*.62),b=bent(p,-HD.y*.55);float u=up(a)-.34,l=low(b)-.30,in0=smoothstep(px,-px,min(u,l));
float v=mix(.60,.92,smoothstep(.9,-1.7,a.y));if(l<u)v=.60;v+=.26*smoothstep(.30,.0,abs(min(u,l)+.12));v*=1.-.85*smoothstep(.16+px,.0,abs(u))*step(l,.05)*step(0.,p.x+.2);
vec2 y=a-vec2(1.75,-1.02);float ry=length(y);v*=1.-.7*smoothstep(.30,.08,seg(a,vec2(.9,-.98),vec2(-1.5,-.74)))*step(u,0.);v=mix(v,1.25,smoothstep(.80,.66,ry));v=mix(v,.0,smoothstep(.56,.44,ry));v=mix(v,1.3,smoothstep(.22,.10,length(y-vec2(.14,-.16))));v*=1.-.8*smoothstep(.22,.1,length(a-vec2(4.35,-.86)));
float t=HD.z*4.6,f=t>.1?min(seg(p,vec2(2.,.1),vec2(3.4+t,.05)),min(seg(p,vec2(3.4+t,.05),vec2(4.5+t,-.62)),seg(p,vec2(3.4+t,.05),vec2(4.5+t,.62)))):9.;f=smoothstep(.17+px,.17-px,f)*(1.-in0);
o=vec4((vec3(.94,.97,1.02)*v*1.75*(.84+.32*h1(floor(gl_FragCoord.xy/1.34)+LT.y))*in0+(NOW*1.3+.25)*f)*LT.x,max(in0,f)*LT.x);}`],
    /* what is missing of its ring: a row of small lamps on the way it has to go, and a light that runs along them from its head to its tail */
    lamps: [FILM.sprV, `
in vec2 q; out vec4 o; uniform vec4 RG; uniform vec3 AR; uniform vec2 SZ,LT; uniform vec3 NOW; uniform float B;
void main(){vec2 p=(q-.5)*SZ;const float D=6.2831853/104.;float i=floor(atan(p.y/RG.w,p.x/RG.z)/D+.5)*D;vec2 c=vec2(cos(i)*RG.z,sin(i)*RG.w);
float to=mod(i-AR.y,6.2831853),gap=mod(AR.x-AR.y,6.2831853),z=B*(.115+.045*sin(i)),r=length(p-c),on=smoothstep(.02,.12,to)*smoothstep(0.,.05,gap-to),run=mod(LT.y*2.1,gap+2.2),l=step(to,run)*exp((to-run)*3.2);
o=vec4((vec3(.16,.12,1.15)*.62+(NOW+.35)*1.6*l)*(smoothstep(z+.9,z-.6,r)+.10*exp(-r/(z*2.6)))*on*LT.x,0.);}`],
    /* between two fingers: the light that crosses. A thread of it, and beads that go along it from the right to the left */
    thread: [FILM.sprV, `
in vec2 q; out vec4 o; uniform vec3 GP,NOW; uniform vec2 SZ,LT;
void main(){vec2 p=(q-.5)*SZ;float g=GP.y,h=max(GP.x,1.),u=p.x/h,in0=smoothstep(1.,.86,abs(u)),e=sqrt(max(1.-u*u,0.)),y=(n1(vec2(p.x*.055+LT.y*5.,LT.y*2.7))-.5)*e*min(h,60.)*(.10+.42*g),d=abs(p.y-y),z=GP.z;
float t=(exp(-d*d/(z*z))+.10*exp(-d/(z*5.)))*in0*(.30+1.1*g),b=0.;for(int i=0;i<3;i++){float w=1.-2.*fract(LT.y*(.22+.5*g)+float(i)/3.);b+=exp(-(sq((u-w)*h)+d*d)/(z*z*5.))*sqrt(max(1.-w*w,0.));}
float r=length(p),s=exp(-r*r/(z*z*(4.+5.*g)))+.24*exp(-r/(z*(4.+3.*g)));
o=vec4((vec3(1.5)*(t*.7+b+s)+NOW*(t*.5+b*.6+s*1.2))*LT.x,0.);}`],
    /* what is cut into a stone: dark, as far as it has been struck, and what was struck just now still glows. The lines stand one under the other, all as high */
    cut: [FILM.sprV, `
in vec2 q; out vec4 o; uniform sampler2D X0; uniform vec3 ON; uniform vec3 NOW;
void main(){float i=q.y*8.,to=ON.x*8.3-floor(i)-q.x,c=texture(X0,q).r*smoothstep(0.,.05,to);o=vec4((NOW+.35)*1.5*c*ON.y*exp(-max(to,0.)*3.5),.94*c)*ON.z;}`],
    /* a blow: light that comes from a place and goes over in its colours */
    flare: [FILM.sprV, `
in vec2 q; out vec4 o; uniform vec4 FL; uniform vec3 COL;
void main(){vec2 p=(q-.5)*2.;float r=length(p),a=atan(p.y,p.x),n=.6+.8*n1(vec2(a*5.+FL.w,FL.w*3.));o=vec4(COL*((exp(-r*r*7.)*.9+exp(-r*r*2.4)*.35)*FL.x+exp(-sq((r-FL.y)/.055))*FL.z*n)*smoothstep(1.,.72,r),0.);}`],
  }),
  /* the serpent that has not yet got its tail: `ring` the middle and the half axes of its ring, `tail` and `head` how far round they are (from the right, and
     down), `b` half as thick as it is, `k` how far it has come, `t` the time */
  serpent({ gl, use, quad, strip, over, stage }, { ring, tilt, tail, head, b, k, t, open, tongue }) {
    const [x, y, rx, ry] = ring, [w, h] = stage, at = (a) => { const p = Math.cos(a) * rx, q = Math.sin(a) * ry, c = Math.cos(tilt), s = Math.sin(tilt); return [x + p * c - q * s, y + p * s + q * c]; };
    const seed = Math.floor(t * FPS) % 61, set = (u) => { gl.uniform4f(u.RG, x, y, rx, ry); gl.uniform3f(u.AR, tail, head, tilt); gl.uniform2f(u.R, w, h); gl.uniform1f(u.B, b); gl.uniform2f(u.LT, k, seed); }; let u;
    if (tail + Math.PI * 2 - head > 0.12) { u = use('lamps'); set(u); const size = [2 * rx + 12 * b, 2 * ry + 12 * b]; gl.uniform4f(u.AT, x, y, ...size); gl.uniform2f(u.SZ, ...size); gl.uniform1f(u.ROT, tilt); gl.uniform2f(u.LT, k, CALM ? 0 : t); gl.uniform3fv(u.NOW, lightOf(clock.p)); over(() => quad()); }
    u = use('serpent'); set(u); over(() => strip(442, 1));
    /* its head lies along the ring, and is shorter where the ring turns away from us */
    const p = at(head), q = at(head + 0.05), a = Math.atan2(q[1] - p[1], q[0] - p[0]), n = b * (0.86 + 0.24 * Math.sin(head)); u = use('jaws'); set(u); gl.uniform4f(u.AT, p[0] + Math.cos(a) * 3 * n, p[1] + Math.sin(a) * 3 * n, 17 * n, 12 * n); gl.uniform1f(u.ROT, a); gl.uniform3f(u.HD, n, open, tongue); gl.uniform3fv(u.NOW, lightOf(clock.p)); over(() => quad());
  },
  /* the light between two fingers: where its middle is, how far it is to each of them, how near they have come (0 to 1) */
  thread({ gl, use, quad, over, stage }, { x, y, far, z, g, k, t }) {
    const u = use('thread'), size = [2 * far + 60 * z, 90 * z]; gl.uniform4f(u.AT, x, y, ...size); gl.uniform1f(u.ROT, 0); gl.uniform2f(u.R, ...stage); gl.uniform2f(u.SZ, ...size); gl.uniform3f(u.GP, far, g, z); gl.uniform2f(u.LT, k, t); gl.uniform3fv(u.NOW, lightOf(clock.p)); over(() => quad());
  },
  /* the writing on the tablet, as far as `g` says; `fresh` how lately it was struck. The picture is too coarse for its letters, so they are written once more, each line
     where it is in the stone */
  cut(api, { box, g, fresh, k }) {
    const { gl, G, use, quad, over, stage } = api, tx = g > 0 && this.stone(api); if (!tx) return; const u = use('cut'), z = box.w / 480, w = STONE.w * z, h = STONE.h * 8 * z; G.bind(u.X0, 0, tx); gl.uniform4f(u.AT, box.x + STONE.x * z + w / 2, box.y + STONE.y * z + h / 2, w, h);
    gl.uniform1f(u.ROT, 0); gl.uniform2f(u.R, ...stage); gl.uniform3f(u.ON, g, fresh, k); gl.uniform3fv(u.NOW, lightOf(clock.p)); over(() => quad());
  },
  stone({ G }) {
    if (this.tx || !document.fonts.check('40px "v-text"')) return this.tx; const m = 6, w = STONE.w * m, h = Math.round(STONE.h * 8 * m), c = U.canvas(w, h), x = U.ctx(c); x.fillStyle = '#000'; x.fillRect(0, 0, w, h); x.fillStyle = x.strokeStyle = '#fff'; x.textAlign = 'center'; x.font = `400 ${8.6 * m}px "v-text"`; x.lineWidth = 0.5 * m;
    STONE.lines.forEach(([s, wide], i) => [...s].forEach((l, j) => { const X = (j + 0.5) * wide * m / s.length, Y = (i + 0.82) * STONE.h * m; x.fillText(l, X, Y); x.strokeText(l, X, Y); })); return (this.tx = G.tex(w, h, { src: c, mip: true }));
  },
  /* a blow at a place, `age` seconds after it: how wide it gets, and how much of it is a glow and how much a ring that runs outward */
  flare({ gl, use, quad, over, stage }, { x, y, r, age, glow, ring, last }) {
    const e = U.clamp(age / last); if (e >= 1) return; const u = use('flare'), c = lightOf(6.4 * Math.pow(e, 0.8)), z = Math.pow(1 - e, 1.4); gl.uniform4f(u.AT, x, y, 2 * r, 2 * r); gl.uniform1f(u.ROT, 0); gl.uniform2f(u.R, ...stage); gl.uniform3fv(u.COL, c); gl.uniform4f(u.FL, glow * z, 0.12 + 0.72 * (1 - Math.pow(1 - e, 2.2)), ring * z, Math.floor(age * FPS)); over(() => quad());
  },
};
