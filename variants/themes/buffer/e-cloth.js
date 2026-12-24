/* the surfaces. A sheet is stretched between two rails (six points each), swings in large folds and is lit from one side.
   It is whole where it is near, and towards its far rim it is forgotten: fewer bits, and larger ones. */
const SPACE = `
uniform vec2 R;
/* the stage seen from a little way off: x and y in its own pixels, z towards us */
vec4 seen(vec3 p){vec2 c=R*.5,q=p.xy-c;float w=(1500.-p.z)/1500.;return vec4((c*w+q)/R*2.-w,-p.z/3000.*w,w);}
`;
const CLOTH_V = HEAD + LIB + SPACE + `
layout(location=0) in vec2 at;uniform vec3 A[6],B[6];uniform vec4 W;uniform vec3 TS;uniform vec3 PULL;
out vec3 vN;out vec2 vU;out float vZ;
void rail(vec3 a,vec3 b,vec3 c,vec3 d,float f,out vec3 p,out vec3 t){vec3 k0=2.*b,k1=c-a,k2=2.*a-5.*b+4.*c-d,k3=3.*b-a-3.*c+d;p=.5*(k0+f*(k1+f*(k2+f*k3)));t=.5*(k1+f*(2.*k2+3.*f*k3));}
/* what is the same all along a line from the one rail to the other: where it begins and ends, which way the rails run there, and two of its waves */
struct Line{float x;vec3 pa,ta,pb,tb;vec2 w;};
Line over(float x){Line o;float t=clamp(x,0.,1.)*5.,s=TS.y,T=TS.x;int i=min(int(t),4);float f=t-float(i);o.x=x;
  rail(A[max(i-1,0)],A[i],A[i+1],A[min(i+2,5)],f,o.pa,o.ta);rail(B[max(i-1,0)],B[i],B[i+1],B[min(i+2,5)],f,o.pb,o.tb);o.w=vec2(sin(x*4.1+s+T*.23),sin(x*3.+s+T*.17));return o;}
vec3 sheet(Line o,float y){
  vec3 p=mix(o.pa,o.pb,y),n=normalize(cross(mix(o.ta,o.tb,y),o.pb-o.pa));
  float s=TS.y,T=TS.x,h=6.2832*(y*W.x+W.z*o.w.x+.05*sin(o.x*11.+y*5.+s-T*.4)),k=W.y*(.2+.8*ss(0.,.3,y))*(.84+.16*o.w.y);
  p+=n*((sin(h)+.30*sin(2.*h+1.1)+.10*sin(3.*h+.4))*k+W.w*sin(o.x*6.+y*1.4+T*.45+s));
  /* a door that is reached for draws them towards it */
  if(PULL.z>0.){vec2 d=PULL.xy-p.xy;float l=length(d);p.xy+=d*PULL.z*exp(-l*l/(R.y*R.y*.26));p.z+=PULL.z*150.*exp(-l*l/(R.y*R.y*.10));}
  return p;}
void main(){vec2 e=vec2(.004,.006);Line o=over(at.x);vec3 p=sheet(o,at.y),a=sheet(over(at.x+e.x),at.y)-sheet(over(at.x-e.x),at.y),b=sheet(o,at.y+e.y)-sheet(o,at.y-e.y);vN=cross(a,b);vU=at;vZ=p.z;gl_Position=seen(p);}`;
const OUTS = 'layout(location=0) out vec4 Z;layout(location=1) out vec4 K;\n';
/* light on a surface with normal n: x how much ink it needs by day, y how much it shines by night. What needs no more than the one or the other says which: hour 1 it is day, 2 night, 3 both */
const LIGHT = `
uniform vec3 SUN;uniform int HOUR;
vec2 light(vec3 n,int hour){n=normalize(n);if(n.z<0.)n=-n;float d=dot(n,SUN),rim=1.-abs(n.z);vec2 o=vec2(0.);
  if(hour!=2)o.x=clamp((1.-ss(-.08,.9,d))*.84+pow(rim,2.7)*.95,0.,1.);
  if(hour!=1)o.y=clamp(.05+.80*pow(ss(-.04,1.,d),1.6)+pow(rim,3.4)*.55,0.,1.);return o;}
`;
const CLOTH_F = HEAD + LIB + LIGHT + OUTS + `
in vec3 vN;in vec2 vU;in float vZ;uniform vec3 TS;uniform vec2 RIM;uniform float FADE;
/* near its near rail it is whole, whatever the noise is there: it is not asked for */
void main(){vec2 l=light(vN,HOUR);float n=vU.y<.2575?.5:fbm(vec2(vU.x*22.+TS.y*3.,vU.y*7.-TS.x*.05)),v=vU.y+.44*(n-.5);
  float c=(1.-ss(RIM.x,RIM.y,v))*ss(0.,.012,vU.y)*ss(0.,.05,vU.x)*ss(0.,.05,1.-vU.x);if(c<.004)discard;
  float far=ss(.46,1.,vU.y+.12*(n-.5));
  Z=vec4(l.x*c*FADE,l.y*c*FADE,(1.25+3.8*far)/8.,ss(.12,1.,vU.y));K=vec4(.012,0.,0.,1.);}`;

/* a grid of (nu+1) x (nv+1) points as triangles, in 0..1, laid in lanes so narrow that a point is still known when the next row comes to it.
   many: it is drawn that often at most, and each time only those are asked for that are listed */
function grid(gl, nu, nv, many) {
  const p = new Float32Array((nu + 1) * (nv + 1) * 2), ix = new Uint16Array(nu * nv * 6); let k = 0;
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { p[k++] = i / nu; p[k++] = j / nv; } k = 0;
  for (let l = 0; l < nu; l += 12) for (let j = 0; j < nv; j++) for (let i = l; i < Math.min(nu, l + 12); i++) { const a = j * (nu + 1) + i, b = a + nu + 1; ix[k++] = a; ix[k++] = b; ix[k++] = a + 1; ix[k++] = a + 1; ix[k++] = b; ix[k++] = b + 1; }
  const o = gl.createVertexArray(); gl.bindVertexArray(o);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, p, gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, ix, gl.STATIC_DRAW);
  const list = many && gl.createBuffer(); if (many) { gl.bindBuffer(gl.ARRAY_BUFFER, list); gl.bufferData(gl.ARRAY_BUFFER, many * 2, gl.DYNAMIC_DRAW); gl.enableVertexAttribArray(1); gl.vertexAttribIPointer(1, 1, gl.UNSIGNED_SHORT, 0, 0); gl.vertexAttribDivisor(1, 1); } gl.bindVertexArray(null);
  return { va: o, only(who, n) { if (!n) return; gl.bindBuffer(gl.ARRAY_BUFFER, list); gl.bufferSubData(gl.ARRAY_BUFFER, 0, who, 0, n); this.draw(n); }, draw(times) { gl.bindVertexArray(o); if (times) gl.drawElementsInstanced(gl.TRIANGLES, ix.length, gl.UNSIGNED_SHORT, 0, times); else gl.drawElements(gl.TRIANGLES, ix.length, gl.UNSIGNED_SHORT, 0); gl.bindVertexArray(null); } };
}

/* rails for a stage of 1440 by 900 and for a phone of 390 by 844; each is stretched to the stage it stands on */
const RAILS = {
  desk: { w: 1440, h: 900, sheets: [
    { a: [[-160, 760, 120], [40, 500, 190], [170, 700, 230], [240, 640, 190], [300, 330, 120], [430, -120, 30]], b: [[-120, 1300, -260], [170, 1060, -240], [330, 1120, -220], [430, 940, -240], [600, 420, -300], [840, -60, -380]], w: [2.3, 92, 0.4, 46], s: 0 },
    { a: [[1600, 250, 60], [1440, 560, 140], [1330, 480, 200], [1240, 330, 210], [1170, 640, 170], [1040, 1020, 60]], b: [[1560, -80, -340], [1360, 20, -320], [1250, 60, -300], [1120, 120, -280], [940, 560, -250], [720, 1080, -260]], w: [2.4, 88, 0.42, 44], s: 2.1 },
  ] },
  phone: { w: 390, h: 844, sheets: [
    { a: [[-90, 330, 60], [10, 214, 90], [70, 250, 110], [110, 150, 90], [130, 40, 60], [170, -90, 10]], b: [[-70, 470, -120], [40, 360, -130], [110, 330, -130], [170, 220, -140], [220, 80, -150], [310, -80, -170]], w: [2.0, 34, 0.4, 16], s: 0 },
    { a: [[470, 520, 30], [400, 640, 60], [350, 610, 90], [310, 640, 90], [290, 760, 70], [250, 930, 20]], b: [[440, 400, -150], [360, 470, -150], [300, 500, -140], [240, 560, -130], [180, 740, -120], [90, 930, -130]], w: [2.0, 32, 0.4, 15], s: 2.1 },
  ] },
};
function cloth(E) {
  const { G, S } = E, gl = G.gl, prog = G.prog(CLOTH_V, CLOTH_F), mesh = grid(gl, 190, 84); prog.va = mesh.va;
  const drape = () => {
    const L = S.phone || S.tall ? RAILS.phone : RAILS.desk, kx = S.w / L.w, ky = S.h / L.h, kz = Math.min(kx, ky) * 0.5 + 0.5 * Math.max(kx, ky);
    prog.use(); const q = prog.u; gl.uniform2f(q.R, S.w, S.h); gl.uniform3fv(q.SUN, E.sun); gl.uniform1i(q.HOUR, E.hour);
    const f = S.focus >= 0 ? S.doors[S.focus] : null; gl.uniform3f(q.PULL, f ? f.x : 0, f ? f.y : 0, f ? 0.34 * S.focusK * (S.u < 0.5 ? 1 : 0) : 0);
    gl.uniform2f(q.RIM, 0.45, 1.0); gl.uniform1f(q.FADE, 1);
    L.sheets.forEach((h) => {
      const put = (p) => { const a = new Float32Array(18); p.forEach((v, i) => { const t = E.t * 0.23 + i * 1.3 + h.s; a[i * 3] = (v[0] + 16 * Math.sin(t)) * kx; a[i * 3 + 1] = (v[1] + 22 * Math.sin(t * 0.83 + 1)) * ky; a[i * 3 + 2] = (v[2] + 24 * Math.sin(t * 0.7 + 2)) * kz; }); return a; };
      gl.uniform3fv(q.A, put(h.a)); gl.uniform3fv(q.B, put(h.b)); gl.uniform4f(q.W, h.w[0], h.w[1] * kz, h.w[2], h.w[3] * kz); gl.uniform3f(q.TS, E.t, h.s, 0); mesh.draw();
    });
  };
  drape.progs = [prog]; return drape;
}
