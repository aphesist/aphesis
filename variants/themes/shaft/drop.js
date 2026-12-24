/* the way in: the last world is measured in blue pencil, parted along the lines, and its slabs drop down the well one after another.
   A slab is a strip of the last picture as high as the page; its upper edge has broken in six teeth, with a black face */
const Drop = {
  ms: 2800,
  make(G) {
    const gl = G.gl, HEAD = `#version 300 es
/* a: where a slab begins and how wide it is, how late it goes, how far its line leans; b, c: how deep its teeth are, and how late the slab before it goes.
   K: how far all this is, the height of the page, a pixel of it */
layout(location=0) in vec4 a;layout(location=1) in vec4 b;layout(location=2) in vec4 c;uniform vec2 Z;uniform vec4 K;
float gone(float late){return clamp((K.x-.27-late*.72)/.33,0.,1.);}
vec2 e(){return vec2(gl_VertexID&1,gl_VertexID>>1);}
void put(vec2 p){gl_Position=vec4(p/Z*vec2(2.,-2.)+vec2(-1.,1.),0.,1.);}
`;
    const slab = G.prog(HEAD + `flat out vec4 A,B,C;out vec2 p;
void main(){float t=gone(a.z);A=vec4(a.xy,floor(t*t*K.y*1.12+.5),t);B=b;C=c;p=vec2(a.x+e().x*a.y,mix(A.z,K.y,e().y));if(A.z>=K.y)p=vec2(0.);put(p);}`, `#version 300 es
precision highp float;uniform sampler2D OLD;uniform vec2 Z;uniform vec4 K;flat in vec4 A,B,C;in vec2 p;out vec4 O;
void main(){vec2 q=floor(p)-A.xz;vec4 old=texelFetch(OLD,ivec2(floor(p.x),q.y),0);if(A.w<=0.){O=vec4(old.rgb,1.);return;}
 float w=A.y/6.,h=B.x;if(q.x>=floor(w+.5))h=B.y;if(q.x>=floor(w*2.+.5))h=B.z;if(q.x>=floor(w*3.+.5))h=B.w;if(q.x>=floor(w*4.+.5))h=C.x;if(q.x>=floor(w*5.+.5))h=C.y;
 float up=clamp(q.y+1.-h,0.,1.),face=1.-clamp(q.y+1.-h-7.*K.z,0.,1.);if(q.x>=A.y-2.*K.z&&q.y+1.>C.y)face=1.;O=vec4(mix(old.rgb,vec3(.0431),face),1.)*up;}`);
    /* two lines to each cut: one straight, one that was tried again */
    const line = G.prog(HEAD + `uniform float N;flat out vec4 L;out vec2 p;
void main(){float s=clamp((K.x-a.z*.4)/.13,0.,1.);L=vec4(a.x+N*a.w,0.,a.x-N*a.w*.4,K.y*clamp(s*mix(1.02,.86,N),0.,1.));if(s<=0.||(gone(a.z)>.12&&gone(c.z)>.12)){put(vec2(0.));p=vec2(0.);return;}
 float g=2.*K.z;p=vec2(mix(min(L.x,L.z)-g,max(L.x,L.z)+g,e().x),mix(0.,L.w+g,e().y));put(p);}`, `#version 300 es
precision highp float;uniform vec4 K;uniform vec3 COL;flat in vec4 L;in vec2 p;out vec4 O;
void main(){vec2 e=L.zw-L.xy,w=p-L.xy;O=vec4(COL,1.)*clamp(.65*K.z+.5-length(w-e*clamp(dot(w,e)/max(dot(e,e),1.),0.,1.)),0.,1.);}`);
    const va = gl.createVertexArray(), b = gl.createBuffer(); let n = 0, col = [0, 0, 0];
    const from = (i) => [0, 1, 2].forEach((l) => gl.vertexAttribPointer(l, 4, gl.FLOAT, false, 48, i * 48 + l * 16));
    return {
      start(a) {
        const r = A.rng(77), d = a.dpr, cx = a.box.x + a.box.s / 2; n = Math.round(U.clamp(a.w / 58, 8, 26)); const ws = Array.from({ length: n }, () => 0.4 + r()), sum = ws.reduce((p, q) => p + q, 0), l = []; let X = 0, was = 0; col = U.rgb(PENCIL[a.S.night > 0.5 ? 1 : 0]);
        for (const v of ws) { const x0 = Math.round(X); X += v / sum * a.W; const w = Math.round(X) - x0, late = Math.abs((x0 + w / 2) / d - cx) / a.w * 0.5 + r() * 0.13, lean = (r() - 0.5) * 9 * d, t = Array.from({ length: 6 }, () => r() * r() * 34 * d); l.push(x0, w, late, lean, ...t, was, 0); was = late; }
        gl.bindVertexArray(va); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(l), gl.STATIC_DRAW); [0, 1, 2].forEach((i) => { gl.enableVertexAttribArray(i); gl.vertexAttribDivisor(i, 1); }); gl.bindVertexArray(null);
      },
      draw(a) {
        const set = (q) => { const u = q.use().u; gl.uniform2f(u.Z, a.W, a.H); gl.uniform4f(u.K, a.k, a.H, a.dpr, 0); return u; }; gl.bindVertexArray(va); gl.bindBuffer(gl.ARRAY_BUFFER, b);
        let u = set(slab); G.bind(u.OLD, 0, a.old); from(0); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n);
        gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); u = set(line); gl.uniform3fv(u.COL, col); from(1); for (let i = 0; i < 2; i++) { gl.uniform1f(u.N, i); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n - 1); } gl.disable(gl.BLEND); gl.bindVertexArray(null);
      },
    };
  },
};
