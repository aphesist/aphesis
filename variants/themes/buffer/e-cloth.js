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
vec3 sheet(vec2 q){
  float t=clamp(q.x,0.,1.)*5.;int i=min(int(t),4);float f=t-float(i);vec3 pa,ta,pb,tb;
  rail(A[max(i-1,0)],A[i],A[i+1],A[min(i+2,5)],f,pa,ta);rail(B[max(i-1,0)],B[i],B[i+1],B[min(i+2,5)],f,pb,tb);
  vec3 p=mix(pa,pb,q.y),n=normalize(cross(mix(ta,tb,q.y),pb-pa));
  float s=TS.y,T=TS.x,h=6.2832*(q.y*W.x+W.z*sin(q.x*4.1+s+T*.23)+.05*sin(q.x*11.+q.y*5.+s-T*.4)),k=W.y*(.2+.8*ss(0.,.3,q.y))*(.84+.16*sin(q.x*3.+s+T*.17));
  p+=n*((sin(h)+.30*sin(2.*h+1.1)+.10*sin(3.*h+.4))*k+W.w*sin(q.x*6.+q.y*1.4+T*.45+s));
  /* a door that is reached for draws them towards it */
  vec2 d=PULL.xy-p.xy;float l=length(d);p.xy+=d*PULL.z*exp(-l*l/(R.y*R.y*.26));p.z+=PULL.z*150.*exp(-l*l/(R.y*R.y*.10));
  return p;}
void main(){vec2 e=vec2(.004,.006);vec3 p=sheet(at),a=sheet(at+vec2(e.x,0.))-sheet(at-vec2(e.x,0.)),b=sheet(at+vec2(0.,e.y))-sheet(at-vec2(0.,e.y));vN=cross(a,b);vU=at;vZ=p.z;gl_Position=seen(p);}`;
const OUTS = 'layout(location=0) out vec4 Z;layout(location=1) out vec4 K;\n';
/* light on a surface with normal n: x how much ink it needs by day, y how much it shines by night */
const LIGHT = `
uniform vec3 SUN;
vec2 light(vec3 n){n=normalize(n);if(n.z<0.)n=-n;float d=dot(n,SUN),rim=1.-abs(n.z);
  float ink=clamp((1.-ss(-.08,.9,d))*.84+pow(rim,2.7)*.95,0.,1.);
  float lit=clamp(.05+.80*pow(ss(-.04,1.,d),1.6)+pow(rim,3.4)*.55,0.,1.);return vec2(ink,lit);}
`;
const CLOTH_F = HEAD + LIB + LIGHT + OUTS + `
in vec3 vN;in vec2 vU;in float vZ;uniform vec3 TS;uniform vec2 RIM;uniform float FADE;
void main(){vec2 l=light(vN);float n=fbm(vec2(vU.x*22.+TS.y*3.,vU.y*7.-TS.x*.05)),v=vU.y+.44*(n-.5);
  float c=(1.-ss(RIM.x,RIM.y,v))*ss(0.,.012,vU.y)*ss(0.,.05,vU.x)*ss(0.,.05,1.-vU.x);if(c<.004)discard;
  float far=ss(.46,1.,vU.y+.12*(n-.5));
  Z=vec4(l.x*c*FADE,l.y*c*FADE,(1.25+3.8*far)/8.,ss(.12,1.,vU.y));K=vec4(.012,0.,0.,1.);}`;

/* a grid of (nu+1) x (nv+1) points as triangles, in 0..1 */
function grid(gl, nu, nv) {
  const p = new Float32Array((nu + 1) * (nv + 1) * 2), ix = new Uint16Array(nu * nv * 6); let k = 0;
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { p[k++] = i / nu; p[k++] = j / nv; } k = 0;
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + nu + 1; ix[k++] = a; ix[k++] = b; ix[k++] = a + 1; ix[k++] = a + 1; ix[k++] = b; ix[k++] = b + 1; }
  const o = gl.createVertexArray(); gl.bindVertexArray(o);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, p, gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, ix, gl.STATIC_DRAW); gl.bindVertexArray(null);
  return { draw(times) { gl.bindVertexArray(o); if (times) gl.drawElementsInstanced(gl.TRIANGLES, ix.length, gl.UNSIGNED_SHORT, 0, times); else gl.drawElements(gl.TRIANGLES, ix.length, gl.UNSIGNED_SHORT, 0); gl.bindVertexArray(null); } };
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
  const { G, S, U } = E, gl = G.gl, prog = G.prog(CLOTH_V, CLOTH_F), mesh = grid(gl, 190, 84);
  return function (o) {
    o = o || {}; const L = S.phone || S.tall ? RAILS.phone : RAILS.desk, kx = S.w / L.w, ky = S.h / L.h, kz = Math.min(kx, ky) * 0.5 + 0.5 * Math.max(kx, ky);
    prog.use(); const q = prog.u; gl.uniform2f(q.R, S.w, S.h); gl.uniform3fv(q.SUN, E.sun);
    const f = S.focus >= 0 ? S.doors[S.focus] : null; gl.uniform3f(q.PULL, f ? f.x : 0, f ? f.y : 0, f ? 0.34 * S.focusK * (S.u < 0.5 ? 1 : 0) : 0);
    gl.uniform2f(q.RIM, 0.45, 1.0); gl.uniform1f(q.FADE, o.fade === undefined ? 1 : o.fade);
    L.sheets.forEach((h) => {
      const put = (p) => { const a = new Float32Array(18); p.forEach((v, i) => { const t = E.t * 0.23 + i * 1.3 + h.s; a[i * 3] = (v[0] + 16 * Math.sin(t)) * kx; a[i * 3 + 1] = (v[1] + 22 * Math.sin(t * 0.83 + 1)) * ky; a[i * 3 + 2] = (v[2] + 24 * Math.sin(t * 0.7 + 2)) * kz; }); return a; };
      gl.uniform3fv(q.A, put(h.a)); gl.uniform3fv(q.B, put(h.b)); gl.uniform4f(q.W, h.w[0], h.w[1] * kz, h.w[2], h.w[3] * kz); gl.uniform3f(q.TS, E.t, h.s, 0); mesh.draw();
    });
  };
}
