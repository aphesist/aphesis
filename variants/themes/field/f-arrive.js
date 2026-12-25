/* How the meadow takes the place of another world: it grows through its picture. The φ greens over; moss settles on
   whatever had an edge there; at the φ's foot and all along the bottom single blades come up in front of the old picture,
   short ones first and then taller than the screen; each one that stands has torn it, and through the tear one sees the
   real meadow; the wind goes through once and opens the tears. What was left between them goes off as seeds, each with a
   sliver of the old world hanging under it, toward the light. By night a firefly goes ahead.
   Where everything stands is said once, when it begins; what it does then the card works out from how far it is (P.w). */
const GROWN = (() => {
  const V3 = `#version 300 es
precision highp float; precision highp sampler2D;
uniform vec4 P;   // the page in the screen's pixels, how large everything is, and how far it is
vec4 at(vec2 p){ return vec4(p.x / P.x * 2. - 1., 1. - p.y / P.y * 2., 0., 1.); }
`, F3 = `#version 300 es
precision highp float; precision highp sampler2D;
uniform vec4 P; out vec4 o;
float edge(float d){ return d / max(length(vec2(dFdx(d), dFdy(d))), 1e-4); }   // how far it is to where d is nothing, in pixels
`;
  const PAGE = V.VS, OLD = F3 + `in vec2 uv; uniform sampler2D uOld; void main(){ o = textureLod(uOld, vec2(uv.x, 1. - uv.y), 0.); }`;
  const CUT = F3 + `in vec2 uv; uniform sampler2D uTorn; uniform float uGone; void main(){ o = vec4(1. - (1. - textureLod(uTorn, uv, 0.).r) * (1. - uGone)); }`;
  /* the φ of the old world: the dark goes up in it from its foot, as damp does in a wall (uG.z), and close behind comes what grows there (uG.x), at each place in its own time (uWhen); uG.y: by night */
  const VS_PHI = V3 + `uniform vec3 uBox; out vec2 q; void main(){ q = vec2(gl_VertexID & 1, gl_VertexID >> 1); gl_Position = at(uBox.xy + q * uBox.z); }`;
  const FS_PHI = F3 + `in vec2 q; uniform sampler2D uMask, uPhi, uWhen; uniform vec3 uDeep, uG; uniform mat3 uDim;
void main(){ float w = texture(uWhen, q).r, damp = smoothstep(0., .34, uG.z * 1.44 - min(w, 1.1)); vec3 c = texture(uPhi, q).rgb; c = mix(c, clamp(uDim * c, 0., 1.), uG.y); o = vec4(mix(uDeep, c, clamp((uG.x - w) / max(fwidth(w), 1e-4) + .5, 0., 1.)), 1.) * texture(uMask, q).a * damp; }`;
  /* strokes with round ends: q along it and across, uC its colour */
  const FS_STROKE = F3 + `in vec2 q; flat in vec2 vL; uniform vec4 uC; void main(){ float a = clamp(vL.y + .5 - length(vec2(q.x - clamp(q.x, 0., vL.x), q.y)), 0., 1.) * uC.a; o = vec4(uC.rgb * a, a); }`;
  /* the moss: uL which tone it is, how many strokes each tuft has of it, and how wide they are */
  const VS_MOSS = V3 + `layout(location=0) in vec4 aM; layout(location=1) in float aR; uniform vec3 uL; out vec2 q; flat out vec2 vL;
void main(){
  float i = float(gl_InstanceID % int(uL.y)), g = smoothstep(aM.z + uL.x * .02, aM.z + .11 + uL.x * .03, P.w), t = -1.57 + (i - (uL.y - 1.) * .5) * .46 + (aR - .5) * 1.3, l = aM.w * g * (.6 + .7 * fract(i * .37 + aR)), w = uL.z * P.z * .5;
  vec2 c = vec2(gl_VertexID & 1, gl_VertexID >> 1), d = vec2(cos(t), sin(t)); vL = vec2(l, w); q = vec2(mix(-w - 1., l + w + 1., c.x), (c.y * 2. - 1.) * (w + 1.));
  gl_Position = g <= 0. ? vec4(2., 2., 2., 1.) : at(aM.xy + vec2((i - uL.y * .5) * 1.5 * P.z, 0.) + d * q.x + vec2(-d.y, d.x) * q.y);
}`;
  /* one blade, or the tear it has made: from its foot to its tip, w wide at each side, f of its length; ragged as torn paper is (uRag: a
     row for each blade, its two sides by turns). The ones before the φ (slit) stay as narrow as grass, so that it is always seen between
     them. RISE: those on their way up, else those that stand. RIM: what is torn is cut out again afterwards, so of a wide one only the two
     sides are painted, each as far in as the tear surely reaches (uIn). vE: how far it is to its two edges, and from its middle to the side in the light */
  const VS_BLADE = V3 + `layout(location=0) in vec4 aB; layout(location=1) in vec4 aC; layout(location=2) in vec4 aD; uniform sampler2D uRag; uniform vec2 uLip; uniform vec3 uTone[12]; uniform float uIn;
out vec3 vE; out vec2 vT; out float vY; flat out vec3 a0, a1, a2, b0, b1, b2; flat out vec3 vS;
float wide(float v){ float i = 1. - v; return aD.y > .5 ? pow(max(sin(3.14159 * (.03 + .97 * v)), 0.), .85) : (.62 + .95 * v * i) * pow(i, .55) * 1.1; }
void main(){
  float k = P.w, u = P.z, g = (k - aC.z) / .115, slit = aD.y, w, w0, rag, f; vS = vec3(0.);
#ifdef RISE
  bool there = g > 0. && g < 1.; f = g * g * (3. - 2. * g); w = w0 = aB.w; rag = 0.;
#else
  bool there = g >= 1.; float t1 = clamp((k - aC.z - .115) / .20, 0., 1.); w0 = aB.w + aC.x * pow(t1, 1.7); w = w0 + (4. + 7. * aC.w) * u * mix(1., .36, slit) * uLip.x; rag = (2. + 9. * t1) * u * mix(1., .14, slit); f = 1. + .02 * uLip.x;
#endif
  if (!there) { gl_Position = vec4(2., 2., 2., 1.); return; }
  float gx = (aB.x + aC.y * aB.z * .5) / P.x - mix(-.25, 1.25, (k - .30) / .42), gust = exp(-gx * gx * 9.) * smoothstep(.28, .36, k) * (1. - smoothstep(.66, .76, k)), t = aC.y + gust * .42 + sin(k * 26. + aC.w * 9.) * .018, L = aB.z * f, c = cos(t), s = sin(t);
#ifdef RIM
  bool right = gl_VertexID > 34; int n = right ? max(gl_VertexID, 36) - 36 : min(gl_VertexID, 33), j = n >> 1;
#else
  bool right = (gl_VertexID & 1) > 0; int j = gl_VertexID >> 1;
#endif
  float v = float(j) / 16., i = 1. - v, p = wide(v);
  vec2 m = i * i * aB.xy + 2. * i * v * (aB.xy + vec2(s * L * .28, -L * .6)) + v * v * (aB.xy + vec2(s, -c) * L), r = max(vec2(w * p) + (p > .02 ? rag * vec2(texelFetch(uRag, ivec2(j * 2, int(aD.w)), 0).r, texelFetch(uRag, ivec2(j * 2 + 1, int(aD.w)), 0).r) : vec2(0.)), 0.);
  float e = right ? r.y + 1.5 : -r.x - 1.5;
#ifdef RIM
  if (((n & 1) > 0) != right) {
    float a = slit > .5 ? 0. : 1e5; for (int o = max(j - 1, 0); o <= min(j + 1, 16); o++) { float b = wide(float(o) / 16.); a = min(a, w0 * b + (b > .02 ? rag * texelFetch(uRag, ivec2(o * 2 + int(right), int(aD.w)), 0).r : 0.)); }
    a = max(a - uIn - .05 * abs(s) * aB.z * uLip.x * v * v, 0.); e = right ? a : -a;
  }
#endif
  vec2 q = vec2(m.x + e, m.y); vE = vec3(e + r.x, r.y - e, aC.w > .5 ? e : -e); vY = (aB.y - q.y) / L;
  /* the brush lies along the blade */
  vec2 d = q - aB.xy, z = max(vec2(.35, .6) * u, vec2((uLip.y >= 0. ? 14. * u : w) / 18., (uLip.y >= 0. ? aB.z : L) / 300.)); vT = vec2(c * d.x + s * d.y, s * d.x - c * d.y) / z;
  int sun = aD.z > .5 ? 1 : 0, o1 = uLip.y >= 0. ? int(uLip.y) : (aD.x > .5 ? 1 : 0) + sun, o2 = (aD.x > .5 ? 2 : 1) + sun; vS = vec3(o1, o2, sun > 0 ? .30 : .75);
  a0 = uTone[o1 * 3]; a1 = uTone[o1 * 3 + 1]; a2 = uTone[o1 * 3 + 2]; b0 = uTone[o2 * 3]; b1 = uTone[o2 * 3 + 1]; b2 = uTone[o2 * 3 + 2]; gl_Position = at(q);
}`;
  const BLADE = F3 + `in vec3 vE; in vec2 vT; in float vY; flat in vec3 a0, a1, a2, b0, b1, b2; flat in vec3 vS; uniform sampler2D uBrush; uniform vec3 uDeep, uRim, uLight;
float on(){ return clamp(min(edge(vE.x), edge(vE.y)) + .5, 0., 1.); }
/* four brushes side by side, each in shares of its three tones */
vec3 brush(float i, vec3 p, vec3 q, vec3 r, vec2 dx, vec2 dy){ vec3 w = textureGrad(uBrush, vec2((clamp(fract(vT.x / 64.) * 64., .5, 63.5) + i * 64.) / 256., vT.y / 256.), dx, dy).rgb; return w.r * p + w.g * q + w.b * r; }
`;
  const FS_TORN = BLADE + `void main(){ o = vec4(on()); }`, FS_LIP = BLADE + `void main(){ o = vec4(brush(vS.x, a0, a1, a2, dFdx(vT) / 256., dFdy(vT) / 256.), 1.) * on(); }`;
  /* where the meadow is already there a blade has its light, and one sees through it */
  const FS_AIR = BLADE + `void main(){ float t = clamp((1. - gl_FragCoord.y / P.y - .4) / .16, 0., 1.); o = vec4(mix(uRim, uLight, t), 1.) * mix(.34, .40, t) * on(); }`;
  /* before what is still the old picture it is of paint: a side in the light and one out of it, dark at its foot and light at its tip */
  const FS_PAINT = BLADE + `void main(){
  vec2 dx = dFdx(vT) / 256., dy = dFdy(vT) / 256.; vec3 c = mix(brush(vS.x, a0, a1, a2, dx, dy), brush(vS.y, b0, b1, b2, dx, dy), clamp(edge(vE.z) + .5, 0., 1.));
  c = mix(mix(c, uDeep, vS.z * clamp(1. - vY / .45, 0., 1.)), uRim, .55 * clamp((vY - .7) / .3, 0., 1.)); o = vec4(c, 1.) * on();
}`;
  /* the seeds, on their way to where the light is (uTo). way: where one is, how it is turned, how large; false: not now */
  const WAY = `layout(location=0) in vec4 aS; layout(location=1) in vec4 aT; uniform vec2 uTo; vec2 X; float R, Z, T, turn;
bool way(){
  float u = P.z, t = T = (P.w - aS.w) / .27; if (t <= 0. || t >= 1.) return false; float e = t * t * (.55 + .45 * t); Z = (1. - .8 * e) * smoothstep(0., .06, t); R = aS.z * Z; turn = sin(t * 5. + aT.x) * .6;
  X = mix(aS.xy, uTo, e) + vec2(sin(t * 7. + aT.x) * 34. * u * t + 120. * u * t * (1. - t), -sin(t * 3.14159) * 130. * u * (.4 + aT.y)); return R >= 1.5;
}
vec2 turned(vec2 p, float a){ return vec2(cos(a) * p.x - sin(a) * p.y, sin(a) * p.x + cos(a) * p.y); }
`;
  /* their hairs: the stalk and thirteen rays, each bent (uL: how wide, and at least how wide) */
  const VS_HAIR = V3 + WAY + `uniform sampler2D uRag; uniform vec2 uL; out vec2 q; flat out vec2 vL;
void main(){
  if (!way()) { gl_Position = vec4(2., 2., 2., 1.); return; }
  int n = gl_InstanceID % 14, j = gl_VertexID >> 1; float w = max(uL.y, uL.x * P.z * Z) * .5, v = float(j) / 6., y = -R * 2.5, i = float(n - 7), a = -1.57 + i * .225, l = R * (1.45 - .035 * abs(i)) * (.92 + .16 * texelFetch(uRag, ivec2(max(n - 1, 0), int(aT.w)), 0).r); vec2 e = vec2(cos(a), sin(a)) * l, p, d;
  if (n == 0) { p = vec2(0., mix(-R * .6, y, v)); d = vec2(0., -1.); } else { vec2 b = vec2(e.x * .55, e.y * .72); p = vec2(0., y) + 2. * v * (1. - v) * b + v * v * e; d = normalize((1. - v) * b + v * (e - b)); }
  q = vec2(0., (float(gl_VertexID & 1) * 2. - 1.) * (w + 1.)); vL = vec2(0., w); gl_Position = at(X + turned(p + vec2(-d.y, d.x) * q.y, turn));
}`;
  const VS_SLIVER = V3 + WAY + `out vec2 q, vP; flat out vec2 vR; void main(){
  if (!way()) { gl_Position = vec4(2., 2., 2., 1.); return; }
  q = vec2(mix(-.42, .42, float(gl_VertexID & 1)), mix(-1.2, 1.75, float(gl_VertexID >> 1))) * (R + 2.); vR = vec2(R, max(1., 1.8 * P.z * Z)); float s = aS.z * 3.2;
  vP = (clamp(aS.xy - s * .5, vec2(0.), P.xy - s) + (turned(q, -aT.z * (1. - T)) / (R * 3.2) + .5) * s) / P.xy; gl_Position = at(X + turned(q, turn));
}`;
  const FS_SLIVER = F3 + `in vec2 q, vP; flat in vec2 vR; uniform sampler2D uOld; uniform vec3 uDeep;
void main(){ vec2 p = q / vR.x; float v = clamp((sqrt(max(4.41 + 1.4 * (p.y + .95), 0.)) - 2.1) / .7, 0., 1.), d = min(edge((1.04 * v * (1. - v) - abs(p.x)) * vR.x), min(p.y + .95, 1.5 - p.y) * vR.x), in1 = clamp(d + .5, 0., 1.), rim = clamp(vR.y * .5 + d + .5, 0., 1.) * .8; o = vec4(uDeep, 1.) * rim * (1. - in1) + textureLod(uOld, vP, 0.) * in1; }`;
  /* the one that goes ahead */
  const VS_LAMP = V3 + `uniform vec3 uAt; out vec2 q; void main(){ q = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2. - 1.; gl_Position = at(uAt.xy + q * uAt.z); }`;
  const FS_LAMP = F3 + `in vec2 q; void main(){ float r = length(q); vec4 a = vec4(246., 255., 214., 255.) / 255., b = vec4(206., 255., 140., 242.) / 255., c = vec4(150., 240., 90., 81.6) / 255., d = vec4(120., 220., 80., 0.) / 255., s = r < .07 ? mix(a, b, r / .07) : r < .2 ? mix(b, c, (r - .07) / .13) : mix(c, d, min((r - .2) / .8, 1.)); o = vec4(s.rgb * s.a, s.a); }`;
  const RISE = (src) => src.replace('es\n', 'es\n#define RISE\n'), RIM = (src) => src.replace('es\n', 'es\n#define RIM\n');
  return { old: [PAGE, OLD], cut: [PAGE, CUT], phi: [VS_PHI, FS_PHI], moss: [VS_MOSS, FS_STROKE], torn: [VS_BLADE, FS_TORN], lip: [RIM(VS_BLADE), FS_LIP], air: [RISE(VS_BLADE), FS_AIR], paint: [RISE(VS_BLADE), FS_PAINT], hair: [VS_HAIR, FS_STROKE], sliver: [VS_SLIVER, FS_SLIVER], lamp: [VS_LAMP, FS_LAMP] };
})();

function* Overgrown(G) {
  const gl = G.gl, { smooth, mix, clamp, hash, vn } = M, kit = {}; for (const n in GROWN) kit[n] = G.prog(...GROWN[n]); yield;
  const FL = gl.FLOAT, AB = gl.ARRAY_BUFFER, buffer = () => gl.createBuffer(), array = (b, list) => { const v = gl.createVertexArray(); gl.bindVertexArray(v); gl.bindBuffer(AB, b); for (const [i, n, stride, at, each] of list) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, FL, false, stride * 4, at * 4); gl.vertexAttribDivisor(i, each); } gl.bindVertexArray(null); return v; };
  const B = { moss: buffer(), blade: buffer(), scrap: buffer() }, none = gl.createVertexArray(), VA = { moss: array(B.moss, [[0, 4, 5, 0, 1], [1, 1, 5, 4, 1]]), blade: array(B.blade, [[0, 4, 12, 0, 1], [1, 4, 12, 4, 1], [2, 4, 12, 8, 1]]), hair: array(B.scrap, [[0, 4, 8, 0, 14], [1, 4, 8, 4, 14]]), scrap: array(B.scrap, [[0, 4, 8, 0, 1], [1, 4, 8, 4, 1]]) };
  const texture = (w, h, o) => { gl.activeTexture(gl.TEXTURE0); return G.tex(w, h, o); };
  /* the brush: four strips of long strokes in one tone and its neighbours (red, green, blue: how much of each), laid along every blade */
  const R0 = M.rng(41), strip = U.canvas(256, 256), g = U.ctx(strip, { willReadFrequently: true });
  for (let n = 0; n < 4; n++) {
    g.save(); g.beginPath(); g.rect(n * 64, 0, 64, 256); g.clip(); g.translate(n * 64, 0); g.fillStyle = '#f00'; g.fillRect(0, 0, 64, 256);
    for (let i = 0; i < 120; i++) {
      const X = R0() * 64, Y = R0() * 256, l = 50 + 130 * R0(), w = 1 + 4.5 * R0(), z = R0(); g.fillStyle = (z < 0.55 ? 'rgba(0,255,0,' : 'rgba(0,0,255,') + (0.18 + 0.42 * R0()) + ')';
      for (const ox of [-64, 0, 64]) for (const oy of [-256, 0, 256]) { const e = R0() - 0.5, x = X + ox, y = Y + oy; if (x > 70 || x < -6 || y > 256 || y + l < 0) continue; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + w, y + l / 2, x + e, y + l); g.quadraticCurveTo(x - w, y + l / 2, x, y); g.fill(); } if (i % 12 === 11) yield;
    } g.restore();
  }
  const T = { brush: texture(0, 0, { src: strip, mip: true, repeat: true }) }; yield;
  /* when the green comes to each place of the φ: it spreads in rounds, from its foot up */
  { const n = 96, a = new Float32Array(n * n).fill(2), C = Array.from({ length: 150 }, (_, i) => { const Y = 1000 - hash(i, 2) * 1090; return [hash(i, 1) * 1100 - 50, Y, 0.55 * (1000 - Y) / 1090]; });
    for (let j = 0; j < n; j++) { const y = (j + 0.5) / n * 1090 - 90; for (const [X, Y, t] of C) { const e = y - Y; if (Math.abs(e) >= 170) continue; for (let i = 0; i < n; i++) { const x = (i + 0.5) / n * 1090 - 45 - X, d = x * x + e * e; if (d < 28900) { const v = t + 0.45 * (0.5 - Math.sin(Math.asin(1 - 2 * Math.sqrt(d) / 170) / 3)), o = j * n + i; if (v < a[o]) a[o] = v; } } } if (j % 8 === 7) yield; }
    T.when = texture(n, n, { internal: gl.R16F, format: gl.RED, type: FL, data: a }); }
  { const im = yield U.bitmap(asset('phi.webp')); T.phi = texture(0, 0, { src: im, mip: true }); } yield;
  let run = null; const DIM = [0.45, 0.8, 38];
  /* saturate, brightness and hue-rotate, as a css filter would do them, in one matrix */
  const dim = (([s, b, h]) => { const q = h / 57.29578, c = Math.cos(q), e = Math.sin(q), L = [0.213, 0.715, 0.072], sat = [0, 1, 2].map((i) => L.map((v, j) => v * (1 - s) + (i === j ? s : 0))), hue = [[0.213 + c * 0.787 - e * 0.213, 0.715 - c * 0.715 - e * 0.715, 0.072 - c * 0.072 + e * 0.928], [0.213 - c * 0.213 + e * 0.143, 0.715 + c * 0.285 + e * 0.140, 0.072 - c * 0.072 - e * 0.283], [0.213 - c * 0.213 - e * 0.787, 0.715 - c * 0.715 + e * 0.715, 0.072 + c * 0.928 + e * 0.072]], m = new Float32Array(9); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) m[j * 3 + i] = b * (hue[i][0] * sat[0][j] + hue[i][1] * sat[1][j] + hue[i][2] * sat[2][j]); return m; })(DIM);

  function* start(a) {
    const { W, H, dpr: d, S } = a, n = S.night, R = M.rng(41); for (let i = 0; i < 7200; i++) R();   /* the brush has had the first of these dice */
    const tone = (p, q) => p.map((v, i) => Math.round(mix(v, q[i], n))), mix3 = (p, q, t) => p.map((v, i) => Math.round(mix(v, q[i], t))), deep = tone([20, 50, 20], [5, 20, 25]), mid = tone([58, 110, 38], [15, 48, 52]), light = tone([126, 172, 68], [58, 108, 110]), rim = tone([226, 238, 168], [186, 220, 212]), one = (c) => c.map((v) => v / 255);
    const home = S.u < 0.5, q = home ? a.box : S.seal, small = home ? 1 : clamp(q.s / 150, 0.3, 1), fx = (q.x + q.s * 0.5) * d, fy = (q.y + q.s * 0.87) * d, u = Math.min(W, H) / 900, far = Math.hypot(Math.max(fx, W - fx), Math.max(fy, H - fy));
    /* the old picture, small, as numbers: they are fetched without waiting for the card */
    const w = W >= H ? 190 : 100, h = Math.round(w * H / W), little = texture(w, h), f = G.fbo(little), px = new Uint8Array(w * h * 4), pack = gl.createBuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.viewport(0, 0, w, h); gl.disable(gl.BLEND); G.bind(kit.old.use().u.uOld, 0, a.old); G.full();
    gl.bindBuffer(gl.PIXEL_PACK_BUFFER, pack); gl.bufferData(gl.PIXEL_PACK_BUFFER, px.length, gl.STREAM_READ); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, 0); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null); gl.bindFramebuffer(gl.FRAMEBUFFER, null); const done = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0); gl.flush(); const N = Math.max(62, Math.round(W / d / 11)), blades = [], scraps = [];
    for (let i = 0; i < 30; i++) { const s = (R() - 0.5) * 2; blades.push({ x: fx + s * q.s * 0.25 * d, y: fy + (Math.abs(R()) * 34 + 8) * d * small, h: (120 + 220 * R()) * (1.1 - 0.4 * Math.abs(s)) * u * small, w: (2.2 + 2.4 * R()) * u * small, wide: (1.2 + 2.6 * R()) * u * small, lean: s * 0.40 + (R() - 0.5) * 0.24, b: 0.004 + 0.07 * Math.abs(s) + 0.05 * R(), r: R(), t: i % 3, slit: 1 }); }
    for (let i = 0; i < N; i++) { const o = (i + R() * 0.6) / N, X = ((i * 0.61803) % 1) * 1.12 * W - 0.06 * W, h1 = H * (0.13 + 1.34 * Math.pow(o, 1.15)) * (0.84 + 0.32 * R()); blades.push({ x: X, y: H + 14 * d, h: h1, w: (5 + 15 * o + 6 * R()) * u, wide: W / 14 * (0.62 + 0.75 * o) + 20 * u, lean: (R() - 0.5) * 0.44 * (1.15 - 0.5 * o), b: 0.03 + 0.56 * o + 0.12 * Math.abs(X - fx) / W + 0.05 * R(), r: R(), t: (R() * 3) | 0, slit: 0 }); }
    const rag = new Float32Array(34 * (blades.length + 130)); for (let i = 0; i < blades.length; i++) { const b = blades[i]; for (let j = 0; j < 34; j++) { const v = (j >> 1) / 16 * b.h / u, s = j & 1 ? 1 : -1; rag[i * 34 + j] = vn(v * 0.03 + b.r * 40, s * 7 + b.r * 9) - 0.5 + (vn(v * 0.11 + b.r * 70, s * 5) - 0.5) * 0.45; } if (i % 40 === 39) yield; }
    yield () => gl.isContextLost() || gl.getSyncParameter(done, gl.SYNC_STATUS) === gl.SIGNALED; gl.bindBuffer(gl.PIXEL_PACK_BUFFER, pack); gl.getBufferSubData(gl.PIXEL_PACK_BUFFER, 0, px); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null); gl.deleteBuffer(pack); gl.deleteSync(done); gl.deleteFramebuffer(f); gl.deleteTexture(little); yield;
    /* where it has edges, moss: the nine hundred strongest */
    const l = new Float32Array(w * h), e = new Float32Array(w * h), many = new Uint32Array(1200), all = []; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const o = ((h - 1 - j) * w + i) * 4; l[j * w + i] = px[o] * 0.3 + px[o + 1] * 0.59 + px[o + 2] * 0.11; }
    for (let j = 1; j < h - 1; j++) for (let i = 1; i < w - 1; i++) { const o = j * w + i, v = Math.abs(l[o + 1] - l[o - 1]) + Math.abs(l[o + w] - l[o - w]); if (v > 34) many[(e[o] = v * (0.4 + 0.6 * R())) | 0]++; } yield;
    let least = many.length - 1; for (let s = 0; least > 0 && (s += many[least]) < 900;) least--; for (let o = 0; o < e.length; o++) if (e[o] > 0 && e[o] >= least) all.push(o); all.sort((s, t) => e[t] - e[s]); if (all.length > 900) all.length = 900;
    /* how light the old picture is where a blade will stand: before a light one it is a blade in the sun, before a dark one it is dark itself */
    const lin = (v) => Math.pow(v / 255, 2.2), stand = new Float32Array(blades.length * 12); blades.forEach((b, n1) => { let s = 0, c = 0; for (let v = 0.15; v < 1; v += 0.12) { const i = Math.round((b.x + Math.sin(b.lean) * b.h * v) / W * w), j = Math.round((b.y - b.h * v) / H * h); if (i >= 0 && j >= 0 && i < w && j < h) { s += lin(l[j * w + i]); c++; } } stand.set([b.x, b.y, b.h, b.w, b.wide, b.lean, b.b, b.r, b.t, b.slit, c ? smooth(0.22, 0.46, s / c) : 0, n1], n1 * 12); });
    const moss = new Float32Array(all.length * 5); all.forEach((o, n1) => { const X = (o % w + R()) / w * W, Y = (Math.floor(o / w) + R()) / h * H; moss.set([X, Y, 0.02 + 0.46 * Math.hypot(X - fx, Y - fy) / far + 0.05 * R(), (3.5 + 9 * R() * R()) * u, R()], n1 * 5); }); yield;
    for (let i = 0; i < 130; i++) { const o = Math.pow(R(), 0.8), X = R() * W, s = [X, H * (1 - o), (9 + 15 * R()) * u, 0.08 + 0.62 * o + 0.10 * Math.abs(X - fx) / W + 0.06 * R(), R() * 6.28, R(), (R() - 0.5) * 2.4, blades.length + i]; scraps.push(...s); for (let j = 0; j < 13; j++) rag[(blades.length + i) * 34 + j] = hash(j, s[5] * 99 | 0); }
    for (const [b, v] of [[B.blade, stand], [B.moss, moss], [B.scrap, new Float32Array(scraps)]]) { gl.bindBuffer(AB, b); gl.bufferData(AB, v, gl.STATIC_DRAW); }
    /* what is torn stays torn, however the blade that tore it sways afterwards: it is gathered in a picture of its own */
    const less = 1 / Math.max(1, d * 0.75), tw = Math.max(1, Math.round(W * less)), th = Math.max(1, Math.round(H * less)), torn = texture(tw, th, { internal: gl.R8, format: gl.RED }), hole = G.fbo(torn); gl.bindFramebuffer(gl.FRAMEBUFFER, hole); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.bindFramebuffer(gl.FRAMEBUFFER, null); yield;
    const paint = [deep, mid, tone([12, 34, 16], [3, 12, 18]), mid, light, deep, light, rim, mid, mix3(light, rim, 0.55), rim, light];
    run = { u, n, fx, fy, home, box: [a.box.x * d, a.box.y * d, a.box.s * d], blades: blades.length, moss: all.length, deep: one(deep), mid: one(mid), light: one(light), rim: one(rim), tones: new Float32Array(paint.flatMap(one)), to: [W * 0.24, H * (n > 0.5 ? 0.30 : 0.50)], tw, th, torn, hole, rag: texture(34, blades.length + 130, { internal: gl.R32F, format: gl.RED, type: FL, nearest: true, data: rag }), mask: home ? texture(0, 0, { src: V.phi.mask(Math.min(1400, Math.round(a.box.s * d))) }) : null };
  }

  function draw(a) {
    const r = run; if (!r) return; const { W, H, k } = a, { u, n } = r, on = (q) => { q.use(); gl.uniform4f(q.u.P, W, H, u, k); return q.u; }, over = () => gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA), strips = (v, corners, many) => { gl.bindVertexArray(v); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, corners, many); }, quad = () => { gl.bindVertexArray(none); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); };
    const blades = (name, lip, paint) => { const s = on(kit[name]); G.bind(s.uRag, 0, r.rag); gl.uniform2f(s.uLip, lip, paint); if (name === 'lip') gl.uniform1f(s.uIn, 1 + 2 * W / r.tw); if (name === 'lip' || name === 'paint') { G.bind(s.uBrush, 1, T.brush); gl.uniform3fv(s.uTone, r.tones); } if (name === 'air' || name === 'paint') { gl.uniform3fv(s.uRim, r.rim); if (name === 'air') gl.uniform3fv(s.uLight, r.light); else gl.uniform3fv(s.uDeep, r.deep); } strips(VA.blade, name === 'lip' ? 70 : 34, r.blades); };
    { const s = on(kit.old); G.bind(s.uOld, 0, a.old); G.full(); } gl.enable(gl.BLEND); over();
    if (r.home) { const s = on(kit.phi); G.bind(s.uMask, 0, r.mask); G.bind(s.uPhi, 1, T.phi); G.bind(s.uWhen, 2, T.when); gl.uniform3fv(s.uBox, r.box); gl.uniform3fv(s.uDeep, r.deep); gl.uniform3f(s.uG, smooth(0.02, 0.20, k), n > 0.5 ? 1 : 0, smooth(0, 0.14, k)); gl.uniformMatrix3fv(s.uDim, false, dim); quad(); }
    if (r.moss) { const s = on(kit.moss); gl.bindVertexArray(VA.moss); [[r.deep, 5, 3.2], [r.mid, 5, 2.4], [r.light, 3, 1.5]].forEach(([c, nb, w], i) => { gl.uniform3f(s.uL, i, nb, w); gl.uniform4f(s.uC, c[0], c[1], c[2], 1); gl.vertexAttribDivisor(0, nb); gl.vertexAttribDivisor(1, nb); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, r.moss * nb); }); }
    /* the tears: what stands has opened the picture, and it opens further; along each side of a tear the blade is still there */
    blades('lip', 1, 0); blades('lip', 0.5, 2);
    gl.bindFramebuffer(gl.FRAMEBUFFER, r.hole); gl.viewport(0, 0, r.tw, r.th); blades('torn', 0, 0); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H);
    gl.blendFunc(gl.ZERO, gl.ONE_MINUS_SRC_ALPHA); { const s = on(kit.cut); G.bind(s.uTorn, 0, r.torn); gl.uniform1f(s.uGone, smooth(0.90, 0.97, k)); G.full(); }
    /* the blades on their way up: their light behind what is there, their paint upon it */
    gl.blendFunc(gl.ONE_MINUS_DST_ALPHA, gl.ONE); blades('air', 0, -1); gl.blendFuncSeparate(gl.DST_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE); blades('paint', 0, -1); over();
    /* the seeds, each with its sliver of what was there */
    { const s = on(kit.hair); G.bind(s.uRag, 0, r.rag); gl.uniform2fv(s.uTo, r.to); gl.uniform2f(s.uL, 2.6, 1.5); gl.uniform4f(s.uC, ...r.deep, 0.42); strips(VA.hair, 14, 130 * 14); gl.uniform2f(s.uL, 1.05, 0.7); gl.uniform4fv(s.uC, n > 0.5 ? [0.839, 0.910, 0.894, 0.95] : [0.992, 0.992, 0.965, 1]); strips(VA.hair, 14, 130 * 14); }
    { const s = on(kit.sliver); G.bind(s.uOld, 0, a.old); gl.uniform2fv(s.uTo, r.to); gl.uniform3fv(s.uDeep, r.deep); strips(VA.scrap, 4, 130); }
    if (n > 0.3 && k < 0.9) { const t = k / 0.9, s = on(kit.lamp); gl.blendFunc(gl.ONE, gl.ONE); gl.uniform3f(s.uAt, mix(r.fx, r.to[0], smooth(0.5, 1, t)) + Math.sin(t * 9.5) * W * 0.36 * Math.sin(Math.PI * Math.min(1, t * 1.05)), mix(r.fy, r.to[1], Math.pow(t, 0.8)) + Math.cos(t * 7) * 46 * u, 74 * u); quad(); }
    gl.disable(gl.BLEND); gl.bindVertexArray(null);
  }
  function end() { if (!run) return; for (const t of [run.torn, run.rag, run.mask]) if (t) gl.deleteTexture(t); gl.deleteFramebuffer(run.hole); run = null; }
  return { start, draw, end };
}
