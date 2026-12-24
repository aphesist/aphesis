/* the way in: a beam goes through, one straight line of light from edge to edge, then a round hole is bored outward from the φ, and what
   stood there is driven off in blocks. A block is one rectangle: a piece of the last world, the black line round it and its shadow. They
   are laid over one another as they were driven off, those that went first lowest */
const Bore = {
  ms: 2700,
  make(G) {
    const gl = G.gl, q = G.prog(`#version 300 es
/* a: where a block stood; b: which way it goes, how late, how far. K: how wide the hole is by now, how long a block takes, a unit of the page, a pixel of it */
layout(location=0) in vec4 a;layout(location=1) in vec4 b;uniform vec2 Z;uniform vec4 K;uniform float GO;flat out vec4 A,B;flat out float C;out vec2 p;
void main(){vec2 e=vec2(gl_VertexID&1,gl_VertexID>>1);A=B=a;C=0.;p=a.xy+e*a.zw;
 if(GO>.5){float t=(K.x-b.z)/K.y,s=1.-t*t;B.zw=floor(a.zw*s+.5);B.xy=floor(a.xy+b.xy*t*K.z*(1.1+3.2*b.w)+(a.zw-B.zw)*.5+.5);C=floor(min(1.,t*4.)*9.*K.w*s+.5);p=min(B.z,B.w)<2.?vec2(0.):mix(B.xy-K.w,B.xy+B.zw+max(C,K.w),e);}
 gl_Position=vec4(p/Z*vec2(2.,-2.)+vec2(-1.,1.),0.,1.);}`, `#version 300 es
precision highp float;uniform sampler2D OLD;uniform vec2 Z;uniform vec4 K;flat in vec4 A,B;flat in float C;in vec2 p;out vec4 O;
void main(){vec2 q=p-B.xy,e=max(-q,q-B.zw),z=max(C-q,q-C-B.zw),u=(A.xy+q/B.zw*A.zw)/Z;float o=max(e.x,e.y);if(o>K.w&&max(z.x,z.y)>0.)discard;
 O=vec4(o>0.||u.x<0.||u.y<0.||u.x>1.||u.y>1.?vec3(.0392):textureLod(OLD,u,0.).rgb,1.);}`), va = gl.createVertexArray(), b = gl.createBuffer();
    let late = null, n = 0, far = 1, u = 1, cy = 0;
    const from = (i, m) => { [0, 1].forEach((l) => gl.vertexAttribPointer(l, 4, gl.FLOAT, false, 32, i * 32 + l * 16)); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, m); };
    const bar = (x, y, w, h, c) => { gl.scissor(x, y, w, h); gl.clearColor(c, c, c, 1); gl.clear(gl.COLOR_BUFFER_BIT); };
    return {
      start(a) {
        const r = A.rng(19), d = a.dpr, { W, H } = a, cx = (a.box.x + a.box.s / 2) * d, l = []; cy = (a.box.y + a.box.s * 0.5) * d; far = Math.hypot(Math.max(cx, W - cx), Math.max(cy, H - cy)); u = Math.max(W, H) / 24;
        for (let y = 0; y < H;) {
          const h = Math.round(u * (0.3 + r() * 1.15));
          for (let X = -Math.round(r() * u); X < W;) { const w = Math.round(u * (0.45 + r() * 2.3)), mx = X + w / 2 - cx, my = y + h / 2 - cy, s = Math.hypot(mx, my) || 1, at = s * (0.93 + r() * 0.16), v = r(); l.push([X, y, w, h, mx / s, my / s, at, v]); X += w; }
          y += h;
        }
        l.sort((p, q) => p[6] - q[6]); n = l.length; late = l.map((p) => p[6]);
        gl.bindVertexArray(va); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(l.flat()), gl.STATIC_DRAW); [0, 1].forEach((i) => { gl.enableVertexAttribArray(i); gl.vertexAttribDivisor(i, 1); }); gl.bindVertexArray(null);
      },
      draw(a) {
        const { W, H, k, dpr: d } = a, R = far * 1.5 * Math.pow(Math.max(0, k - 0.1) / 0.9, 1.55), s = q.use().u; let i = 0, j = 0; while (j < n && late[j] < R) j++; while (i < j && R - late[i] >= far * 0.36) i++;
        G.bind(s.OLD, 0, a.old); gl.uniform2f(s.Z, W, H); gl.uniform4f(s.K, R, far * 0.36, u, d); gl.bindVertexArray(va); gl.bindBuffer(gl.ARRAY_BUFFER, b);
        gl.uniform1f(s.GO, 0); if (j < n) from(j, n - j); gl.uniform1f(s.GO, 1); if (i < j) from(i, j - i); gl.bindVertexArray(null); if (k >= 0.2) return;
        const t = Math.max(3 * d, Math.round((k < 0.12 ? 5 : 13) * d)), l = Math.round(W * U.clamp(k / 0.05)), y = Math.round(H - cy), t2 = Math.round(t * 0.55);
        gl.enable(gl.SCISSOR_TEST); bar(0, y - t, l, 2 * t, 0.0392); bar(0, y - t2, l, 2 * t2, 1); gl.disable(gl.SCISSOR_TEST);
      },
    };
  },
};
