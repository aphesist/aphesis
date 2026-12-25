/* The painter's programs. The field is the garden of me.aphes.ist and these are its own: tufts of strokes, soft marks,
   a sky, a ground, every depth painted small for its focus and laid back up, and a print over
   all of it (brush patches, glow, rays, mist, film, canvas). Their numbers are the garden's. What is added: every colour
   comes from outside (the meadow has a night), the grass can be looked at from above and from below, and there are
   programs for what grows only here: plants, the φ, leaves and stems, sheets of paper, pictures sown in grass, sparks.
   In loops and branches a picture is read with texelFetch or textureLod, never with texture(): that one needs its
   neighbours' answers, and some compilers then work everything out for every pixel. */
const GLSL = (() => {
  const V3 = `#version 300 es
precision highp float;
uniform vec2 uView; uniform float uSc;
vec4 clip(vec2 p){ return vec4(p.x / uView.x * 2. - 1., 1. - p.y / uView.y * 2., 0., 1.); }
`;
  const NOISE = `float h(vec2 p){ p = fract(p*vec2(123.34,456.21)); p += dot(p, p+45.32); return fract(p.x*p.y); }
float n2(vec2 p){ vec2 i=floor(p), f=fract(p); vec2 u=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),u.x), mix(h(i+vec2(0,1)),h(i+vec2(1,1)),u.x), u.y); }
`;
  const F3 = `#version 300 es
precision highp float; precision highp sampler2D;
out vec4 o;
` + NOISE;
  const VS_QUAD = `#version 300 es
void main(){ vec2 q = vec2(float(gl_VertexID & 1), float(gl_VertexID >> 1)); gl_Position = vec4(q * 2. - 1., 0., 1.); }`;
  const VS_FULL = `#version 300 es
out vec2 v; void main(){ vec2 q = vec2(float(gl_VertexID & 1), float(gl_VertexID >> 1)); v = q; gl_Position = vec4(q * 2. - 1., 0., 1.); }`;
  /* moonlight on any colour: what is left of it is its lightness and a little of its hue */
  const MOON = `uniform float uNight; uniform vec3 uMoon[3];
vec3 moon(vec3 c){ if (uNight <= 0.) return c; float l = dot(c, vec3(.299,.587,.114)); vec3 n = l < .5 ? mix(uMoon[0], uMoon[1], l * 2.) : mix(uMoon[1], uMoon[2], l * 2. - 1.); return mix(c, n * .8 + c * vec3(.16,.2,.22), uNight); }
`;

  /* What is drawn many times is not sent corner by corner: it lies in textures of numbers, and each corner looks up what it belongs
     to from its own number. All the pieces are drawn in one go, and which corners make their triangles is a list that never changes */
  const PULL = `precision highp int; precision highp sampler2D; precision highp usampler2D;
ivec2 at(int i, int k){ return ivec2((i & 255) * k, i >> 8); }
`;
  const HASH = `uint ih(uint x){ x ^= x >> 16; x *= 0x7feb352du; x ^= x >> 15; x *= 0x846ca68bu; x ^= x >> 16; return x; }
float rn(uint s, uint k){ return float(ih(s + k * 0x9e3779b9u) >> 8) / 16777216.; }
`;
  /* where a place in the meadow is on the picture: uEye the camera and how long its lens is, uMid the middle of the picture and how it is
     rolled, uFw, uRt, uUp where it looks. z: how far off */
  const EYE = `uniform vec4 uEye, uMid; uniform vec3 uFw, uRt, uUp;
vec2 seen(vec3 d, float z){ vec2 q = vec2(dot(d, uRt), -dot(d, uUp)) * uEye.w / z; return uMid.xy + vec2(q.x * uMid.z - q.y * uMid.w, q.x * uMid.w + q.y * uMid.z); }
`;
  /* The grass. A tuft is up to nine blades, each a quadratic stroke of even width, its colour from how lit the tuft is, its tip
     lighter. Where the tufts stand is known to the card once and for all (uSoil, three texels each: where, and how far it spreads; how
     tall, how lit, how it leans, its number; where up is for it). For each picture `grow` works out, once for every blade that is
     seen (uWho: its tuft, its field, which blade; in the order they are painted), where it stands now: in the wind, in the gusts that
     cross the field, under the hand, beside what it makes room for, in the light of the fireflies (these are in STIR). What it
     finds is kept in two small textures, a texel for a blade, and the strokes are drawn from there; a card that cannot draw into
     such textures works it out at every corner instead (DIRECT) */
  const GROW = HASH + EYE + `
uniform usampler2D uWho; uniform sampler2D uSoil; uniform vec3 uAir; uniform float uGrown[8];   // uAir: the wind's time, how steeply one looks, how flat a tuft is spread
#ifdef STIR
uniform vec4 uHand, uPart, uGust[36], uFire[32]; uniform int uGusts, uFires;   // the hand: x, y, how wide, how strong; what is made room for: x, z, how much, and how fast the hand moves
#endif
float sm(float a, float b, float v){ float t = clamp((v - a) / (b - a), 0., 1.); return t * t * (3. - 2. * t); }
float hs(int x, int y){ uint h = uint(x) * 374761393u + uint(y) * 668265263u; h = (h ^ (h >> 13)) * 1274126177u; return float(h ^ (h >> 16)) / 4294967296.; }
float vn(vec2 p){ vec2 i = floor(p), f = p - i, u = f * f * (3. - 2. * f); int x = int(i.x), y = int(i.y); return mix(mix(hs(x, y), hs(x + 1, y), u.x), mix(hs(x, y + 1), hs(x + 1, y + 1), u.x), u.y); }
void grow(uint e, out vec4 oA, out vec4 oB){
  int id = int(e >> 8), b = int(e & 15u); ivec2 q = at(id, 3); vec4 a = texelFetch(uSoil, q, 0), c = texelFetch(uSoil, q + ivec2(1, 0), 0), u = texelFetch(uSoil, q + ivec2(2, 0), 0);
  vec3 d = a.xyz - uEye.xyz; float z = dot(d, uFw), S = uEye.w / z, h = c.x * uGrown[int((e >> 4) & 7u)], st = uAir.y, lit = c.y, more = c.z, fire = 0.; vec2 P = seen(d, z), U = vec2(0., -1.);
  if (st > 0.) { vec3 g = d + u.xyz * h; float z2 = dot(g, uFw); if (z2 >= .03) { vec2 k = (seen(g, z2) - P) / max(1e-4, h * S); U = vec2(k.x * st, mix(-1., k.y, st)); } }
  float w = .45 * sin(uAir.x * 1.15 + a.x * .9 + a.z * .35) + 1.1 * (vn(vec2(a.x * .32 - uAir.x * .5, a.z * .32)) - .5), lean = w * .22;
#ifdef STIR
  if (uPart.z > 0.) {
    vec2 to = uPart.xy - uEye.xz, r = a.xz - uEye.xz, o = a.xz - uPart.xy; float l = length(to); to /= l; float k = dot(r, to) / l, off = r.x * to.y - r.y * to.x, wide = mix(.06, .19, clamp(k, 0., 1.)), dr = length(o);
    float fc = k > .35 && k < 1.02 ? sm(wide * 2.2, wide, abs(off)) * sm(.35, .78, k) : 0., fr = sm(.42, .12, dr), f = fc, dx = (to.y * uRt.x - to.x * uRt.z) * (off >= 0. ? 1. : -1.);
    if (fr > fc && dr > 1e-4) { f = fr; dx = dot(o, uRt.xz) / dr; }
    if (f > 0.) { f *= uPart.z; dx = clamp(dx * 1.6, -1., 1.); more += dx * f * 1.3; h *= 1. - f * (.3 + .25 * (1. - abs(dx))); }
  }
  if (uHand.w > .01) { float top = P.y + U.y * h * S, dx = P.x + U.x * h * S * .5 - uHand.x, r = uHand.z; if (uHand.y > top - r * .35 && uHand.y < P.y + r * .9 && abs(dx) < r * 2.4) { float f = exp(-dx * dx / (r * r * .8)) * sm(top - r * .35, top + r * .2, uHand.y) * uHand.w; more += (dx < 0. ? -1. : 1.) * f * 1.05 + uPart.w * f; h *= 1. - f * .3; } }
  for (int i = 0; i < 12; i++) {   // a front travelling from g.xy along g.zw, or away from it on all sides (its last number is nothing then)
    if (i >= uGusts) break; vec4 g = uGust[i * 3], t = uGust[i * 3 + 1], v = uGust[i * 3 + 2]; vec2 o = a.xz - g.xy; bool ring = v.w == 0.; float s = ring ? length(o) : dot(o, g.zw), n = o.y * g.z - o.x * g.w, m = s - t.x * t.y; if (s < -.4) continue;
    float side = ring ? 1. / (1. + .16 * s) : v.x > 0. ? exp(-n * n / (v.x * v.x * (.3 + max(0., s)))) : 1., k = t.w * exp(-m * m / ((m > 0. ? .10 : .9) * t.z)) * side * (.45 + .9 * vn(vec2(a.x * 1.3 + v.z, a.z * 1.3 - t.x * .8))) * sm(0., .3, t.x) * sm(v.y, v.y - .7, t.x);
    lean += .55 * k * (ring ? dot(o, uRt.xz) / (s + .3) * .7 : v.w); lit += .34 * k;
  }
  if (uFires > 0) { vec3 o = vec3(a.x, a.y + h * .6, a.z); float s = 0.; for (int i = 0; i < 32; i++) { if (i >= uFires) break; vec3 g = o - uFire[i].xyz; float k = dot(g, g); if (k < .12) s += uFire[i].w * exp(-k * 42.); } fire = .85 * (1. - exp(-s * 1.1)); }
#endif
  float px = a.w * S * .75, l = length(U); vec2 X = l > 1e-3 ? vec2(-U.y, U.x) / l : vec2(cos(c.w), sin(c.w)); uint s = ih(uint(c.w) * 9u + uint(b) * 7919u + 1u);
  vec2 B = P + vec2((rn(s, 1u) - .5) * px * 1.6, (rn(s, 2u) - .35) * px * uAir.z); float hp = h * S * (.5 + .65 * rn(s, 3u)), n = .14 + (rn(s, 4u) - .5) * .7 + lean * (1. + .5 * rn(s, 5u)) + more, sn = sin(n);
  oA = vec4(B, B + X * sn * hp + U * cos(n) * hp); oB = vec4(B + X * (sn * hp * .28) + U * (hp * .62), .0036 * S, clamp(floor(clamp(lit, 0., 1.) * 6. + (rn(s, 6u) - .5) * 1.6), 0., 5.) + fire);
}
`;
  const FS_GROW = `#version 300 es
precision highp float; ` + PULL + `layout(location=0) out vec4 oA; layout(location=1) out vec4 oB;
` + GROW + `void main(){ grow(texelFetch(uWho, ivec2(gl_FragCoord.xy), 0).r, oA, oB); }`;
  /* uS: how wide a blade is at least, how much haze is in front of it, of how many pieces it is (three at the most: eight corners); uTip: whether its tip shows (only close to the lens) */
  const VS_BLADE = V3 + PULL + `
#ifdef DIRECT
` + GROW + `#else
uniform sampler2D uGa, uGb;
#endif
uniform vec3 uS; uniform int uFirst; uniform vec3 uPa[5]; out vec4 vD; flat out vec4 vC; flat out vec4 vT;
void main(){
  int j = gl_VertexID & 7; ivec2 q = at((gl_VertexID >> 3) + uFirst, 1); vec4 a, c;
#ifdef DIRECT
  grow(texelFetch(uWho, q, 0).r, a, c);
#else
  a = texelFetch(uGa, q, 0); c = texelFetch(uGb, q, 0);
#endif
  float t = float(j >> 1) / uS.z; vec2 P = mix(mix(a.xy, c.xy, t), mix(c.xy, a.zw, t), t), g = mix(c.xy - a.xy, a.zw - c.xy, t) + vec2(1e-5, 0.), nr = normalize(vec2(-g.y, g.x));
  // its own width, near or far, narrowing to a point toward the tip. A piece is straight and as wide as it takes for the bow the blade makes in it
  float hw = max(uS.x, min(c.z, uS.x * 3.)) * uSc * .5, bow = dot(2. * c.xy - a.xy - a.zw, nr) * uSc / (uS.z * uS.z), sd = (j & 1) == 0 ? -1. : 1., ew = hw * (1. - .4 * t * t) + .55 + max(0., sd * bow) * .25, l = (floor(c.w) + .5) / 6.;
  gl_Position = clip(P * uSc + nr * sd * ew); vD = vec4(sd * ew, float(j >> 1), bow, hw);
  vC = vec4(mix(l < .5 ? mix(uPa[0], uPa[1], l * 2.) : mix(uPa[1], uPa[2], l * 2. - 1.), uPa[4], uS.y), fract(c.w)); vT = vec4(mix(mix(uPa[2], uPa[3], l), uPa[4], uS.y * .8), .5 + .4 * l);
}`;
  const FS_BLADE = F3 + `
flat in vec4 vC; flat in vec4 vT; in vec4 vD; uniform vec3 uS; uniform float uTip;
void main(){
  float s = fract(vD.y), vK = vD.y / uS.z, d = abs(vD.x - vD.z * s * (1. - s)), hw = vD.w * (1. - .4 * vK * vK), tw = hw * .8, a = clamp(min(hw + .5 - d, 2. * hw), 0., 1.), at = uTip * vT.a * smoothstep(.62, .74, vK) * clamp(min(tw + .5 - d, 2. * tw), 0., 1.);
  vec3 f = vec3(.5, .62, .2) * vC.a * (.35 + .65 * vK);   // what a firefly throws on it, most on its tip
  o = vec4((vT.rgb + f) * at + (vC.rgb + f) * a * (1. - at), at + a * (1. - at));
}`;
  /* a mark of the pen: a stroke with round ends, or a disc, solid or fading out from its middle */
  const MARK = `out vec2 vL; flat out vec4 vS; flat out vec4 vC; flat out vec4 vE;
void none(){ gl_Position = vec4(2., 2., 2., 1.); vL = vec2(0.); vS = vC = vE = vec4(0.); }
void stroke(int j, vec2 a, vec2 b, float w){ vec2 q = vec2(float(j & 1), float(j >> 1)) * 2. - 1.; a *= uSc; vec2 ax = b * uSc - a; float L = length(ax), hw = w * uSc * .5, ew = max(hw, .7) + .7; vec2 u = L > 1e-4 ? ax / L : vec2(1., 0.), n = vec2(-u.y, u.x), p = a + ax * .5 + u * q.x * (L * .5 + ew) + n * q.y * ew; vL = p - a; vS = vec4(ax, hw, 0.); gl_Position = clip(p); }
void disc(int j, vec2 c, float r){ vec2 q = vec2(float(j & 1), float(j >> 1)) * 2. - 1.; c *= uSc; r *= uSc; q *= max(r, .7) + .7; vL = q; vS = vec4(r, 0., 0., 0.); gl_Position = clip(c + q); }
`;
  const DOT = `in vec2 vL; flat in vec4 vS; flat in vec4 vC; flat in vec4 vE;
vec4 mark(){
  float a;
  if (vE.w < .5) {
    float h = clamp(dot(vL, vS.xy) / max(dot(vS.xy, vS.xy), 1e-6), 0., 1.), d = length(vL - vS.xy * h);
    a = clamp(min(vS.z + .5 - d, 2. * vS.z), 0., 1.) * vC.a;
  } else {
    float r = vS.x, d = length(vL), t = d / max(r, 1e-4), s = vE.z;
    float pr = s >= .999 ? mix(vC.a, vE.y, min(t, 1.)) : t < s ? mix(vC.a, vE.y, t / max(s, 1e-4)) : mix(vE.y, 0., clamp((t - s) / max(1. - s, 1e-4), 0., 1.));
    a = pr * clamp(r + .5 - d, 0., 1.) * min(1., 3.14 * r * r);
  }
  return vec4(vC.rgb * a, a * (1. - vE.x * step(.5, vE.w)));   // a disc with an x of its own adds its light instead of covering
}
`;
  const FS_DOT = F3 + DOT + `void main(){ o = mark(); }`;
  /* what grows too far off to be tufts: a stroke each, lying on the land (uFar: where; ten times which of six tones it has, and half its
     length). Drawn a slice at a time (uZ: from where to where, how wide the strokes are) */
  const VS_FAR = V3 + PULL + EYE + MARK + `uniform sampler2D uFar; uniform vec3 uZ, uTone[6];
void main(){
  int j = gl_VertexID & 3; vec4 a = texelFetch(uFar, at(gl_VertexID >> 2, 1), 0); vec3 d = a.xyz - uEye.xyz; float z = dot(d, uFw), k = floor(a.w * .1), h = (a.w - k * 10.) * uEye.w / z; if (z < uZ.x || z >= uZ.y) { none(); return; }
  vec2 p = seen(d, z); vC = vec4(uTone[int(k)], 1.); vE = vec4(uZ.z, 0., 0., 0.); stroke(j, p - vec2(h, 0.), p + vec2(h, -h * .08), uZ.z);
}`;
  /* the land: bands, each from its ridge (uRidge, two places in each) down to where the next one covers it */
  const VS_LAND = V3 + `uniform vec4 uRidge[16]; uniform float uDown;
void main(){ int i = gl_VertexID >> 1; vec4 r = uRidge[i >> 1]; vec2 p = (i & 1) == 0 ? r.xy : r.zw; if ((gl_VertexID & 1) == 1) p.y = max(uDown, p.y); gl_Position = clip(p * uSc); }`;
  const FS_LAND = F3 + `uniform vec3 uC; void main(){ o = vec4(uC, 1.); }`;

  /* All that the pen puts down is one program, so that marks which lie over each other in turns are still a single drawing: dots and
     straight strokes (aE.x 2: aQ says how wide, how strong at the rim, where it begins to fade, and 1 for a dot), and stems, leaves and
     roots: a quadratic stroke whose width runs from one end to the other (aE.x: 0 a stem, 1 a leaf, widest at its middle), lit on one
     side, with its rib. By night it is all in moonlight. A mark is five texels of uMk, and has up to thirty-two corners */
  const VS_PEN = V3 + PULL + MOON + MARK + `uniform sampler2D uMk; out vec3 vD; flat out vec4 vR; flat out int vDot;
void main(){
  int j = gl_VertexID & 31; ivec2 q = at(gl_VertexID >> 5, 5), e = ivec2(1, 0); vec4 aP = texelFetch(uMk, q, 0), aQ = texelFetch(uMk, q + e, 0), aC = texelFetch(uMk, q + e * 2, 0), aD = texelFetch(uMk, q + e * 3, 0), aE = texelFetch(uMk, q + e * 4, 0);
  vDot = aE.x > 1.5 ? 1 : 0; vC = vec4(moon(aC.rgb), aC.a); vD = vec3(0.);
  if (vDot > 0) { vR = vec4(0.); vE = aQ; if (aQ.w < .5) stroke(j, aP.xy, aP.zw, aQ.x); else disc(j, aP.xy, aP.z); return; }
  float t = float(j >> 1) / 15., sd = (j & 1) == 0 ? -1. : 1.;
  vec2 A = aP.xy, C = aP.zw, B = aQ.xy;
  vec2 P = mix(mix(A, C, t), mix(C, B, t), t), g = mix(C - A, B - C, t) + vec2(1e-5, 0.);
  vec2 nr = normalize(vec2(-g.y, g.x));
  float w = mix(aQ.z, aQ.w, t); if (aE.x > .5) w = aQ.z * pow(max(sin(3.1416 * pow(t, aE.y)), 0.), aE.w > 0. ? aE.w : .8) + .02 * aQ.z;
  float hw = w * uSc * .5, ew = max(hw, .7) + .7;
  gl_Position = clip(P * uSc + nr * sd * ew);
  vD = vec3(sd * ew, hw, t); vR = vec4(moon(aD.rgb), aD.a); vE = aE; vL = vec2(0.); vS = vec4(0.);
}`;
  const FS_PEN = F3 + DOT + `in vec3 vD; flat in vec4 vR; flat in int vDot;
void main(){
  if (vDot > 0) { o = mark(); return; }
  float hw = vD.y, d = abs(vD.x), a = clamp(min(hw + .5 - d, 2. * hw), 0., 1.) * vC.a, u = clamp(vD.x / max(hw, .3), -1., 1.);
  vec3 c = vC.rgb;
  if (vE.x > .5) {   // a leaf: one half in the light, the rib, veins running out along it
    float lit = smoothstep(-.25, .3, u * vE.z), vein = .5 + .5 * sin((abs(u) * 5. - vD.z * 26.) * 1.4), rib = 1. - smoothstep(.0, .09, abs(u) - .02);
    c = mix(c, vR.rgb, lit * .75 * (.75 + .25 * vein)); c = mix(c, vR.rgb * 1.12, rib * .7);
  } else { c = mix(c, vR.rgb, vD.z); c = mix(c, vR.rgb, .5 * smoothstep(.1, 1., u * vE.z) * vR.a); }
  o = vec4(c * a, a);
}`;

  /* a head of seeds is a ball: every seed on it stands the way it grows, its stalk from the middle outward and at its end a small
     umbrella of hairs turned the same way, so that those at the rim are fans and those in front are stars. uSeeds: two texels for each
     seed, where on the ball it sits and its dice, its turn and when it flies. uHow: from which of them on, how many hairs, whether
     those behind are meant (1) or those in front, how far the wind has come; uAt: the middle of the head, how large it is, the finest line */
  const VS_HEAD = V3 + PULL + MOON + MARK + `uniform sampler2D uSeeds; uniform vec4 uHow, uAt, uMid; uniform vec3 uFw, uRt, uUp, uDim; uniform float uA;
void main(){
  int hairs = int(uHow.y), q = gl_VertexID >> 2, i = q / (hairs + 1), m = q - i * (hairs + 1), j = gl_VertexID & 3; ivec2 at0 = at(i + int(uHow.x), 2); vec4 d = texelFetch(uSeeds, at0, 0), e = texelFetch(uSeeds, at0 + ivec2(1, 0), 0);
  vec2 g = vec2(dot(d.xyz, uRt), -dot(d.xyz, uUp)); vec3 s = vec3(g.x * uMid.z - g.y * uMid.w, g.x * uMid.w + g.y * uMid.z, dot(d.xyz, uFw)); bool back = s.z > .12; if (e.y < uHow.w || back != (uHow.z > .5)) { none(); return; }
  float l = max(length(s.xy), 1e-3), h = fract(d.w * 7.3), r0 = .72 + .10 * h, rho = .075 + .045 * h, rim = 1. - abs(s.z), R = uAt.z; vec2 t = vec2(-s.y, s.x) / l, u = -s.z * s.xy / l, a = uAt.xy + s.xy * R * r0;
  float li = clamp(.56 - .31 * s.x - .30 * s.y - .25 * s.z, 0., 1.) * (back ? .85 : 1.), al = (back ? .20 + .16 * rim : .24 + .34 * rim) * uA; vC = vec4(moon(mix(uDim, vec3(1., 1., .97255), li)), al); vE = vec4(0.);
  if (m == 0) { vC.a *= .62; stroke(j, uAt.xy + s.xy * R * .10, a, max(uAt.w, R * .020)); return; }
  float k = float(m - 1), b = k / float(hairs) * 6.283 + e.x, v = .62 + .62 * fract(d.w * 13. + k * .618), o = rho * (.55 + .6 * v);
  stroke(j, a, uAt.xy + (s.xy * (r0 + (.17 + .07 * d.w) * v) + t * cos(b) * o + u * sin(b) * o) * R, max(uAt.w, R * .013));
}`;
  /* a seed in the air: a dark body, a fan of white hairs, darker against a bright sky (aQ.y); out of focus, or too small for that, a
     round light. aP: where it hangs, how large, how it is turned; aQ: how much of it is there */
  const VS_SEED = V3 + MOON + MARK + `layout(location=0) in vec4 aP; layout(location=1) in vec4 aQ;
void main(){
  int m = gl_VertexID / 6, j = clamp(gl_VertexID - m * 6 - 1, 0, 3); float s = aP.z, k = aQ.y; vec3 c = moon(mix(vec3(252., 252., 246.), vec3(92., 112., 88.), k) / 255.); vE = vec4(0.);
  if (s < 1.6) { if (m > 0) { none(); return; } vC = vec4(c, .75 * aQ.x); vE = vec4(0., vC.a, 1., 1.); disc(j, aP.xy, .65); return; }
  if (m == 0) { vC = vec4(moon(mix(vec3(160., 150., 112.), vec3(84., 88., 60.), k) / 255.), .85 * aQ.x); stroke(j, aP.xy, aP.xy + vec2(sin(aP.w), cos(aP.w)) * s * .95, max(.6, s * .08)); return; }
  float i = float(m - 5), b = aP.w + 3.14159265 + i * .27; vC = vec4(c, .8 * aQ.x); stroke(j, aP.xy, aP.xy + vec2(sin(b), cos(b)) * s * (.62 - .03 * abs(i)), max(.5, s * .04));
}`;
  /* the moss on the φ, two texels of uHair and twelve corners each: aP where on its outline it grows and which way out, aQ its dice (how long, how it leans, when it moves, how
     thick the moss is there). uAt: where the φ is and how large, uAir: the time, the gust, the finest line, how much of it is there,
     uM the φ as it stands now: while it is still being drawn there is moss only on what is there */
  const VS_MOSS = V3 + PULL + MOON + `uniform vec4 uAt, uAir; uniform vec3 uTwo[2]; uniform sampler2D uHair, uM; out vec2 vD; flat out vec4 vC;
void main(){
  int j = gl_VertexID & 15; ivec2 q = at(gl_VertexID >> 4, 2); vec4 aP = texelFetch(uHair, q, 0), aQ = texelFetch(uHair, q + ivec2(1, 0), 0);
  vec2 n = aP.zw; float up = max(0., -n.y), len = (7. + 22. * aQ.x) * (.30 + .85 * up + .25 * max(0., -n.x)) * (.35 + .95 * aQ.w), s = sin(uAir.x * 1.5 + aQ.z) * .10 + uAir.y * .45 + (aQ.y - .5) * 1.1, t = float(j >> 1) / 5., sd = (j & 1) == 0 ? -1. : 1.;
  vec2 a = vec2(n.x * .85 - n.y * s, n.y * .85 + n.x * s - .30) * len, A = uAt.xy + (aP.xy - n * 9.) * uAt.z, C = uAt.xy + (aP.xy + a * vec2(.35, .5)) * uAt.z, B = uAt.xy + (aP.xy + a + vec2(0., len * .10)) * uAt.z, p = mix(mix(A, C, t), mix(C, B, t), t), g = mix(C - A, B - C, t) + vec2(1e-5, 0.);
  float hw = mix(uAir.z * (.8 + .7 * aQ.y), uAir.z * .5, t) * uSc * .5, ew = max(hw, .7) + .7; gl_Position = clip(p * uSc + normalize(vec2(-g.y, g.x)) * sd * ew); vD = vec2(sd * ew, hw);
  vC = vec4(moon(mix(uTwo[0], uTwo[1], clamp(.30 - .62 * (n.x * .80 + n.y * .55) + (aQ.y - .5) * .45, 0., 1.))), uAir.w * (1. - smoothstep(560., 640., aP.y)) * .92 * smoothstep(.1, .4, textureLod(uM, (aP.xy - n * 6. + vec2(45., 90.)) / 1090., 1.).r));
}`;
  const FS_MOSS = F3 + `in vec2 vD; flat in vec4 vC; void main(){ float a = clamp(min(vD.y + .5 - abs(vD.x), 2. * vD.y), 0., 1.) * vC.a; o = vec4(vC.rgb * a, a); }`;

  /* a plant drawn by hand (assets/flora.webp): a strip that bends with the wind from its foot up */
  const VS_FLORA = V3 + `
layout(location=0) in vec4 aP; layout(location=1) in vec4 aQ; layout(location=2) in vec4 aR; layout(location=3) in vec4 aE;
out vec2 vU; flat out vec4 vE; flat out float vW; out float vT; out vec2 vS;
uniform sampler2D uWide;
vec2 at(float t, float sd){
  vec2 U = aP.zw, n = normalize(vec2(-U.y, U.x) + vec2(1e-6, 0.)); float L = length(U), k = aQ.y;   // k: how far its top is carried aside, in lengths of itself
  vec2 p = aP.xy + U * (t - .5 * k * k * t * t) + n * k * L * t * t, g = U * (1. - k * k * t) + n * 2. * k * L * t; return p + normalize(vec2(-g.y, g.x) + vec2(1e-6, 0.)) * sd * aQ.x;
}
// It is cut out along its own outline (uWide), with room for two pixels of the picture; what is very small is not worth it. The strip has eleven pieces of
// two triangles, and what is cut out turns where those meet, or a plant that bends would lie a little differently
vec2 wide(int i){
  int who = int(abs(aQ.z) + .5) - 2; if (who < 0 || length(aP.zw) * uSc < 60.) return vec2(0., 1.);
  float e = 1.25 / (aQ.x * uSc); vec2 w = texelFetch(uWide, ivec2(i, who), 0).xy; w = vec2(max(w.x - e, 0.), min(w.y + e, 1.)); return aQ.z > 0. ? w : 1. - w.yx;
}
void main(){
  int i = gl_VertexID >> 2, r = gl_VertexID & 1; float s = wide(i)[r], t = float(i) / 11.; vS = at(t, s * 2. - 1.);
  if ((gl_VertexID & 2) == 2) { float f = (1. - s) / max(1. + wide(i + 1)[r] - s, 1e-3); vS = mix(at(t, 1.), at(t + 1. / 11., -1.), f); s = 1. - f; t += f / 11.; }
  gl_Position = clip(vS * uSc); vU = vec2(mix(aR.x, aR.z, aQ.z > 0. ? s : 1. - s), mix(aR.w, aR.y, t)); vE = vec4(aE.xyz, aQ.w); vW = aE.w; vT = t;
}`;
  const FS_FLORA = F3 + MOON + `
in vec2 vU; flat in vec4 vE; flat in float vW; in float vT; in vec2 vS; uniform sampler2D uA; uniform vec3 uFogC; uniform vec4 uClip;
void main(){
  vec4 c = texture(uA, vU); if (c.a < .004) discard;
  if (vE.x < 0.) {   // only its shadow, on what it lies on (uClip). By night that is a sheet of blueprint, and stayed white where the plant lay
    if (uClip.z > 0. && (vS.x < uClip.x || vS.y < uClip.y || vS.x > uClip.x + uClip.z || vS.y > uClip.y + uClip.w)) discard;
    float a = c.a * vE.w * mix(1., 2.1, uNight); a = min(a, .9); o = vec4(mix(vec3(.05, .09, .03), vec3(.80, .89, .93), uNight) * a, a); return;
  }
  vec3 raw = c.rgb / max(c.a, 1e-3), k = mix(moon(raw), raw, vW) * vE.x; k = mix(k, uFogC, vE.y); k *= 1. - vE.z * smoothstep(.45, 0., vT);
  float a = c.a * vE.w; o = vec4(k * a, a);
}`;

  /* the φ, standing in the grass: its outline is the one the page draws, its paint is assets/phi.webp, and the light
     comes over the edge that faces the sun (or the moon) */
  const VS_SEAL = V3 + `uniform vec4 uBox; out vec2 vU;
void main(){ vec2 q = vec2(float(gl_VertexID & 1), float(gl_VertexID >> 1)); vU = q; gl_Position = clip((uBox.xy + uBox.zw * q) * uSc); }`;
  const FS_SEAL = F3 + MOON + `
in vec2 vU; uniform sampler2D uM, uT; uniform vec2 uL; uniform float uFogA, uK, uFoot; uniform vec3 uFogC, uRim, uDeep;
float m(vec2 u, float l){ return textureLod(uM, u, l).r; }
void main(){
  vec2 u = vU, w = (vec2(n2(u*46.), n2(u*46.+9.)) - .5) * .010;
  float a = smoothstep(.36, .64, m(u + w, .6)); if (a < .01) discard;
  vec3 c = moon(texture(uT, u).rgb);
  // the light: a thin bright edge toward the sun, a wider soft one inside it, and shade on the far side
  float r1 = clamp((m(u, 1.) - m(u + uL * .010, 1.4)) * 1.5, 0., 1.), r2 = clamp(m(u, 2.) - m(u + uL * .026, 2.8), 0., 1.), sh = clamp(m(u, 2.) - m(u - uL * .034, 3.2), 0., 1.);
  float br = .35 + .95 * n2(u * vec2(38., 64.) + 3.), hi = smoothstep(.72, .30, u.y);
  c *= mix(.90, 1., uNight) * (1. - .52 * sh * br);
  c = mix(c, uRim, clamp((r1 * .86 + r2 * .26) * br * mix(.35, 1., hi), 0., .9));
  c = mix(c, uDeep, uFoot * smoothstep(.40, .80, u.y) * .74);
  c = mix(c, uFogC, uFogA);
  o = vec4(c * a, a) * uK;
}`;

  /* a sheet of paper lying in the grass, or a card: soft edges, fibres, the shade it throws */
  const VS_SHEET = V3 + `uniform vec4 uBox; uniform vec2 uTurn; uniform float uGrow; out vec2 vP;
void main(){ vec2 q = (vec2(float(gl_VertexID & 1), float(gl_VertexID >> 1)) - .5) * (uBox.zw + uGrow * 2.); vP = q;
  gl_Position = clip((uBox.xy + vec2(q.x * uTurn.x - q.y * uTurn.y, q.x * uTurn.y + q.y * uTurn.x)) * uSc); }`;
  const FS_SHEET = F3 + `
in vec2 vP; uniform vec4 uBox; uniform float uGrow, uA, uSeedP, uInk; uniform vec3 uPaper, uPaper2, uShade; uniform vec2 uDrop;
float box(vec2 p, vec2 b){ vec2 q = abs(p) - b; return length(max(q, 0.)) + min(max(q.x, q.y), 0.); }
void main(){
  vec2 b = uBox.zw * .5; float e = (n2(vP * .11 + uSeedP) - .5) * 3.4 + (n2(vP * .5) - .5) * 1.2;
  float d = box(vP, b - 2.) + e, s = box(vP - uDrop, b - 2.);
  float a = clamp(.5 - d, 0., 1.), sh = exp(-max(s, 0.) / (uGrow * .34)) * .62 * step(-uGrow, s);
  float f = n2(vP * vec2(.021, .017) + uSeedP) * .6 + n2(vP * vec2(.09, .4)) * .25 + n2(vP * .9) * .15, edge = smoothstep(-26., 0., d);
  vec3 c = mix(uPaper, uPaper2, clamp(f * .75 + edge * .55 - .18, 0., 1.));
  if (uInk > 0.) {   // the sheet that was brushed with the blue: its strokes stop short of the edge
    float words = smoothstep(70., 25., vP.x + b.x), br = d + mix(9., 3., words) + ((n2(vec2(vP.x * .018, vP.y * .3)) - .5) * 11. + (n2(vP * vec2(.3, .02)) - .5) * 7.) * mix(1., .45, words);   // less far on the side where the numbers of the index stand
    c = mix(c, uShade * (.8 + .45 * n2(vP * vec2(.012, .07) + 3.)), uInk * smoothstep(2., -5., br));
  }
  o = vec4(c * a + vec3(0.), a + (1. - a) * sh * (1. - uInk * .3)) * uA;
}`;

  /* a picture sown in grass. Two sowings on one bank: the dark grass that is everywhere (uPass 0), and over it, only where the light of
     the picture fell, the pale blades that make the figure (1): long, pointed, each with a light side and a dark one. How much light a
     blade had is told at every point of it, so that the picture is as fine as if it had been laid on the bank, and the blades are what it
     is laid on; only at the edge of a figure some of them keep the tone of their foot and stand out into the dark, one by one. The wind goes
     through both */
  const SOWN = `uniform sampler2D uI, uJ; uniform vec4 uFit, uFit2, uTone; uniform vec4 uEdge; uniform vec3 uGrow; uniform float uBlade, uTwo, uLod, uPass, uRough; float own, torn;   // own: a blade's own mind, -.5 to .5; torn: how far the grass is trodden down hereabouts, 0 to 1
// the picture at p, between its own black and white, the half-lights lying as uTone.z says, with more of what is small in it (uTone.w): what it differs by from
// blurred copies of itself, added back. What is brightest is held back a little, so that a face or a shoulder keeps its own shading. The picture has no border:
// towards it (uEdge: at the top and the sides, at the foot; in its heights) one blade after the other is left out, each where it likes. r: what the picture
// cuts through at its two sides, or at the right one alone, ends in patches there, so much deeper, and not along a line
float one(sampler2D t, vec4 f, vec2 p, vec2 r){
  vec2 u = (p - f.xy) / f.zw, e = min(u, 1. - u), c = clamp(u, 0., 1.); vec2 s = vec2(e.x, 1. - u.x) * max(1., f.z / f.w) / uEdge.x - r * torn; float ed = min(min(s.x, s.y), min(u.y / uEdge.x, (1. - u.y) / uEdge.y)), a = textureLod(t, c, uLod).r, b = textureLod(t, c, uLod + 3.4).r, d = textureLod(t, c, uLod + 5.).r;
  a += ((a - b) * 1.1 + (a - d) * .7) * uTone.w * smoothstep(.015, .22, d); a = max((a - uTone.x) / (uTone.y - uTone.x), 0.); if (a > .6) a = 1. - .4 * exp((.6 - a) / .4);
  return pow(a, uTone.z) * smoothstep(0., 1., ed + own);
}
float pic(vec2 p){ float a = one(uI, uFit, p, vec2(uEdge.z, 0.)); return uTwo > 0. ? max(a, one(uJ, uFit2, p, vec2(0., uEdge.w)) * uTwo) : a; }
`;
  const VS_BANK = V3 + HASH + `precision highp sampler2D;
float hf(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float rag(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(hf(i), hf(i+vec2(1,0)), f.x), mix(hf(i+vec2(0,1)), hf(i+vec2(1,1)), f.x), f.y); }
` + SOWN + `
uniform vec4 uAt, uLamp, uBlow, uHand; uniform vec3 uRamp[5]; uniform float uTime, uCols, uLoose, uFlow, uDim, uFray, uSpan;   // uSpan: how long the dark grass is, for what goes through both
out vec4 vC; out vec2 vD; out vec2 vP; out vec2 vAl;
// how much light there is about p, roughly: l says how far about it, b how broadly that ends at the border of the picture (far about, every blade asks at a place of its own, or the few numbers there are would show as squares)
float mass(sampler2D t, vec4 f, vec2 p, float l, float b){ vec2 u = (p - f.xy) / f.zw, e = min(u, 1. - u); return textureLod(t, clamp(u, 0., 1.), uLod + l).r * smoothstep(-.03, b, min(e.x, e.y)); }
float about(vec2 p, float l, float b){ float a = mass(uI, uFit, p, l, b); return uTwo > 0. ? max(a, mass(uJ, uFit2, p, l, b) * uTwo) : a; }
void main(){
  int col = int(uCols), id = gl_InstanceID, j = gl_VertexID, i = j >> 1; uint s = ih(uint(id) * 31u + 7u + uint(uPass) * 1013u);
  float cell = uAt.z / uCols, t = float(i) / 5.; vec2 B = uAt.xy + (vec2(float(id % col), float(id / col) * .5) + vec2(rn(s, 1u), rn(s, 2u) * .8) * 1.5 - .25) * cell;
  float some = about(B, 1.8, uPass < .5 ? .16 : .01), big = about(B + (vec2(rn(s, 15u), rn(s, 16u)) - .5) * 36., 5., .18), on = uPass < .5 ? 1. : smoothstep(.02, .09, some - uTone.x * .55 + (rn(s, 13u) - .5) * .04) * uGrow.y;
  float gr = rag(B * .16 / uBlade + 4.) * .30 + rag(B.yx * .43 / uBlade) * .22 + rn(s, 3u) * .2, up = clamp(uGrow.x * 1.75 - gr, 0., 1.); up = up * up * (3. - 2. * up);
  if (on * up < .02) { gl_Position = vec4(2., 2., 2., 1.); vC = vec4(0.); vD = vP = vAl = vec2(0.); return; }
  float near = mix(.84, 1.24, clamp(B.y / uView.y, 0., 1.)) * (uPass < .5 ? 1.25 : mix(1.3, .82, smoothstep(.06, .36, big))), hp = uBlade * near * (.62 + .75 * rn(s, 4u));
  float w = rag(vec2(B.x * .029 / uSpan - uTime * .42, B.y * .024 / uSpan + uTime * .06)), w2 = rag(vec2(B.x * .11 / uSpan - uTime * .9, B.y * .09 / uSpan));
  float a = .06 + (rn(s, 5u) - .5) * .80 + (w - .42) * 1.25 * uFlow + (w2 - .5) * .4 + (rn(s, 9u) - .5) * uLoose * 2.;
  // a blow: a ring that runs outward through the grass from where it fell, and throws the blades away from there as it passes
  vec2 q = B - uBlow.xy; float bd = length(q) + 1e-3, ring = uBlow.w * exp(-pow((bd - uBlow.z) / (uSpan * 1.9), 2.));
  vec2 h = B - uHand.xy; float hd = length(h) + 1e-3; vec2 dir = normalize(vec2(sin(a), -cos(a)) + q / bd * ring * 2.2 + h / hd * uHand.w * exp(-hd * hd / (uHand.z * uHand.z)) * 1.5);   // (and a hand parts it)
  up *= mix(.4, 1., on); vec2 T = B + dir * hp * up, C = B + vec2(dir.x * .28, dir.y * .62) * hp * up, P = mix(mix(B, C, t), mix(C, T, t), t), g = mix(C - B, T - C, t) + vec2(1e-5, 0.), nr = normalize(vec2(-g.y, g.x));
  float hw = max(uBlade, cell * 5.) * near * mix(.075, .105, uPass) * (.7 + .6 * rn(s, 6u)) * uSc * .5 * (uPass < .5 ? 1. - .62 * t * t : (.55 + 1.25 * t) * (1. - t * t * t * .97)), ew = max(hw, .5) + .6, sd = (j & 1) == 0 ? -1. : 1.;
  P += (vec2(rn(s, 11u), rn(s, 12u)) - .5) * uLoose * uBlade * 1.3;
  gl_Position = clip(P * uSc + nr * sd * ew); vD = vec2(sd * ew, hw); vP = P;
  // the light that stands on the picture: full about uLamp and uDim elsewhere
  float jit = own = rn(s, 7u) - .5; torn = uEdge.z + uEdge.w > 0. ? clamp(rag(B * .34 / uSpan + 7.) * 1.2 + rag(B * .95 / uSpan) * .5 - .35, 0., 1.) : 0.; float pt = rag(B * .15 / uBlade) - .5, lamp = uLamp.w * exp(-dot(P - uLamp.xy, P - uLamp.xy) / (uLamp.z * uLamp.z)), wave = (w - .47) * uFlow;
  float lum = min(1., uDim + (1. - uDim) * lamp + ring * .5) * uGrow.y, most = 0.;
  if (uPass < .5 && some > .3) most = smoothstep(.34, .7, min(some, about(B + dir * hp * .9, 1.8, .01))) * lum;   // most: the dark blades that lie wholly under what is bright are paler too, or they would show between the others
  if (uPass < .5) vC = vec4(mix(mix(uRamp[0], uRamp[1], clamp(.30 + pt * .6 + jit * .8, 0., 1.)) * (1. - .42 * smoothstep(.03, .30, some * uGrow.y)), uRamp[2], most * .8) * (1. - .22 * smoothstep(.0, .12, big) * uGrow.y * (1. - most)) * mix(.55 + .3 * most, 1.12, t) * (1. + wave * .30 + jit * .2 + ring * .5 + lamp * .18), 0.);
  else vC = vec4(rn(s, 14u) < uFray ? pic(B) * smoothstep(.34, .12, big) : -1., jit, lum, mix(1., mix(.78, 1.10, t) * (1. + jit * .14), uRough) * (1. + wave * .24 + ring * .3 + lamp * .10));
  vAl = vec2(smoothstep(0., .1, up) * uGrow.z, torn);
}`;
  const FS_BANK = F3 + SOWN + `in vec4 vC; in vec2 vD; in vec2 vP; in vec2 vAl; uniform vec3 uRamp[5];
void main(){
  float a = clamp(min(vD.y + .5 - abs(vD.x), 2. * vD.y), 0., 1.) * vAl.x, u = clamp(vD.x / max(vD.y, .4), -1., 1.); vec3 c = vC.rgb;
  if (uPass > .5) {
    own = vC.y; torn = vAl.y; float k = max(pic(vP), vC.x) * vC.z; a *= smoothstep(.01, .10, k); k = clamp(k + own * uRough * (.065 + k * .195), 0., 1.);
    c = k < .22 ? mix(uRamp[0], uRamp[1], k / .22) : k < .5 ? mix(uRamp[1], uRamp[2], (k - .22) / .28) : k < .76 ? mix(uRamp[2], uRamp[3], (k - .5) / .26) : mix(uRamp[3], uRamp[4], (k - .76) / .24);
    c *= vC.w * (1. + uRough * (.06 * smoothstep(-.2, -.9, u) - .26 * smoothstep(-.1, .7, u)));
  }
  o = vec4(c * a, a);
}`;

  /* the burrow, as it is: a round shaft uR metres wide at each side and uEnd deep, seen from uH above its rim (less than
     nothing once one is in it). Its wall goes by, with roots and stones in it, and at its end is bare earth */
  const FS_EARTH = F3 + `
uniform vec2 uRes, uC, uRot; uniform float uF, uR, uH, uEnd, uA, uLight; uniform vec3 uEarth, uPale;
float cell(vec2 p){ vec2 i = floor(p), f = fract(p); float a = 9., b = 9.; for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 g = vec2(float(x), float(y)), q = g + vec2(h(i + g), h(i + g + 17.)) - f; float d = dot(q, q); if (d < a) { b = a; a = d; } else if (d < b) b = d; } return sqrt(b) - sqrt(a); }
vec3 soil(vec2 p){
  float a = cell(p * 5. + n2(p * 3.) * .8), b = cell(p * 15. + 4.), n = n2(p * 2.3) * .6 + n2(p * 9.) * .4, g = n2(p * 52.);
  vec3 c = uEarth * (.26 + .40 * n) * (.62 + .60 * smoothstep(.0, .5, a)) * (.8 + .32 * smoothstep(0., .5, b)) * (.78 + .44 * g);
  c = mix(c, uPale * (.40 + .3 * n), smoothstep(.86, .90, n2(p * 19. + 31.)) * .5);
  vec2 w = p + vec2(n2(p * 1.9 + 5.), n2(p * 1.9 + 9.)) * .7; float r = abs(n2(w * vec2(1.7, .8) + 40.) - .5), r2 = abs(n2(w * vec2(3.6, 1.6) + 70.) - .5);
  return mix(c, uPale * .66, smoothstep(.013, .004, r) * .7 + smoothstep(.012, .003, r2) * .34);
}
void main(){
  vec2 p = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y) - uC; p = vec2(p.x * uRot.x + p.y * uRot.y, -p.x * uRot.y + p.y * uRot.x); float r = length(p); vec2 q = p / max(r, 1e-3);
  float rag = (n2(q * 3. + 1.) - .5) * .20 + (n2(q * 11. + 5.) - .5) * .08, R = uR * (1. + rag), D = R * uF / max(r, .5) - uH;   // how deep the wall is that one sees there
  float in0 = smoothstep(-.012, .012, D); if (in0 * uA < .004) discard;
  vec3 c;
  if (D < uEnd) {
    vec2 w = q * 2.2; float z = D * 5., n = n2(w * 3. + vec2(z * 1.3, -z)) * .55 + n2(w * 8. + vec2(-z * 2.7, z * 3.1)) * .45, k = exp(-max(D, 0.) * 2.7) , near = exp(-max(D + uH, 0.) * 2.2) * step(uH, .3);
    c = uEarth * (.20 + 1.1 * n) * (.03 + 1.05 * k * k + .42 * near * uLight);
    float rt = abs(n2(w * 1.8 + vec2(n2(w * 1.1 + z * .24) * 2.4, z * .17)) - .5), r2 = abs(n2(w * 4.2 + vec2(z * .2, n2(w * 2. - z * .3) * 1.8)) - .5);
    c = mix(c, uPale * (.05 + .8 * k + .5 * near * uLight), smoothstep(.030, .006, rt) * .8 + smoothstep(.022, .004, r2) * .4);
    c *= .75 + .5 * dot(q, vec2(.45, .75)) * k;                                                        // the light falls in from the upper left
  } else { vec2 e = p * (uH + uEnd) / uF; float l = smoothstep(uR * 1.05, uR * .2, length(e)); c = soil(e * 15.) * (.10 + .9 * uLight) * mix(.45, 1.12, l); }
  o = vec4(c * in0 * uA, in0 * uA);
}`;

  /* a picture that is a part of a plant. The light had it for some hours through the negative: where it could pass the
     green is gone, where it could not the green stayed. KIND, said when it is compiled: 0 a broad leaf, 1 a petal of the poppy, 2 a leaf whose
     veins run its whole length, 3 a drop of dew. Its own outline and its own veins are the only edge there is */
  const VS_PRINT = V3 + `uniform vec4 uBox; uniform vec3 uPin; uniform float uMore; out vec2 vP;
void main(){ vec2 q = (vec2(float(gl_VertexID & 1), float(gl_VertexID >> 1)) * 2. - 1.) * (uBox.zw + uMore); vP = q;
  vec2 d = uBox.xy + q - uPin.xy; float c = cos(uPin.z), s = sin(uPin.z); gl_Position = clip((uPin.xy + vec2(d.x * c - d.y * s, d.x * s + d.y * c)) * uSc); }`;
  const FS_PRINT = F3 + `
in vec2 vP; uniform sampler2D uI; uniform vec4 uBox, uFit; uniform vec3 uTone[4]; uniform vec3 uVein, uSide; uniform vec3 uFall; uniform vec4 uBack; uniform vec2 uHush[4]; uniform float uAxis, uK, uGain, uCeil, uSeed, uRest, uA, uHas, uTime, uPx;
float pic(vec2 p, float l){ vec2 u = (p - uFit.xy) / uFit.zw, e = min(u, 1. - u); return min(1., textureLod(uI, clamp(u, 0., 1.), l).r * uGain) * smoothstep(0., .03, min(e.x, e.y)); }
vec3 tone(float k){ return k < .34 ? mix(uTone[0], uTone[1], k / .34) : k < .68 ? mix(uTone[1], uTone[2], (k - .34) / .34) : mix(uTone[2], uTone[3], (k - .68) / .32); }
void main(){
  vec2 b = uBox.zw; float ca = cos(uAxis), sa = sin(uAxis); vec2 a = vec2(vP.x * ca + vP.y * sa, -vP.x * sa + vP.y * ca);   // along: -y is the tip
  float L = b.y, W = b.x, t = clamp(.5 - a.y / (2. * L), 0., 1.), over = abs(a.y) - L, x = a.x, wob = n2(vec2(t * 7. + uSeed, sign(x) * 3.)) - .5, f, d, vein = 0., rib, cell = 0.; float px = uPx;
  if (KIND < .5) {
    f = 2.32 * pow(max(t, 1e-4), .50) * pow(max(1. - t, 1e-4), .75); f = min(1., f * (1. + wob * .10)); float tooth = fract(t * 46. + sign(x) * .3); f -= (.030 * tooth + .012 * n2(vec2(t * 190., 2.))) * smoothstep(.02, .1, t) * smoothstep(0., .1, 1. - t);
    d = abs(x) - f * W; float s = (t * 2. * L - abs(x) * .66 + abs(x) * abs(x) * .55 / W) / (L * .155) + uSeed, q = abs(fract(s) - .5) * L * .155, out1 = abs(x) / (f * W + 1.);
    vein = smoothstep(px * mix(2.1, .9, out1), 0., q - px * .35) * (1. - .55 * out1); rib = smoothstep(px * mix(5.2, 1.1, t), 0., abs(x) - px * .4); cell = q / (L * .0775);
    vec2 g = vec2(s * 3.4, abs(x) / L * 26.); float net = abs(n2(g * 1.5 + uSeed) - .5) * 2.; vein = max(vein, (1. - smoothstep(.0, .13, net)) * .30);
  } else if (KIND < 1.5) {
    float r = clamp(t, 0., 1.), u = x / W; f = .10 * (1. - r) + pow(sin(1.5708 * pow(min(1., r * 1.12), .82)), .80); f *= 1. + .045 * (n2(vec2(r * 5. + uSeed, sign(x) * 2.)) - .5) + .018 * (n2(vec2(r * 19., uSeed + sign(x))) - .5);
    float top = 1. - .20 * pow(abs(u), 2.6) - .05 * n2(vec2(u * 3. + uSeed, 1.)) - .030 * n2(vec2(u * 11., 4.)) - .012 * n2(vec2(u * 34., 7.));
    d = max(abs(x) - f * W, (r - top) * 2. * L); float an = x / (f * W + 1.), fan = abs(fract(an * 15. + n2(vec2(an * 6., r * 3.)) * .8 + uSeed) - .5), cr = n2(vec2(an * 26. + uSeed, r * 5.)) - .5; vein = (1. - smoothstep(.03, .20, fan)) * .5 * smoothstep(0., .3, r); rib = 0.; cell = .5 + cr * 1.1;
  } else if (KIND < 2.5) {
    f = pow(max(sin(3.1416 * pow(t, .86)), 0.), .62) * (1. + wob * .05); d = abs(x) - f * W; float an = x / (f * W + 1.), ln = abs(fract(an * 9.5 + .5) - .5); vein = (1. - smoothstep(.02, .17, ln)) * .6; rib = smoothstep(px * 2.6, 0., abs(x) - px * .5); cell = ln * 2.;
  } else { vec2 e = vP / b; float r = length(e * vec2(1., 1. + .06 * e.y)); r *= 1. + .02 * sin(atan(e.y, e.x) * 3. + uSeed); d = (r - 1.) * min(b.x, b.y); rib = 0.; }
  if (KIND < 2.5) d = max(d, over);
  float al = clamp(.5 - d / 1.2, 0., 1.); if (al < .003) discard;
  if (KIND > 2.5) {   // the drop: a lens. What lies behind it stands on its head in it, and the picture lies inside
    vec2 e = vP / b; float r = clamp(length(e), 0., 1.), z = sqrt(max(0., 1. - r * r)); vec2 q = e * (1. - .22 * z) ; float k = pic(q * b * 1.04, 0.) * uHas, h0 = -e.y * .5 + .5;
    vec3 back = mix(uTone[0], uTone[1], smoothstep(.15, .8, 1. - h0 + (n2(e * vec2(9., 2.) + uSeed) - .5) * .35)); if (uAxis > 5.) {   // on a leaf: its rib and its veins, the wrong way up, and the more bent the nearer the edge
      vec2 le = -e * mix(2.5, 1.15, z); float rx = le.x - (uAxis - 10.), ly = le.y * 2.6 + abs(rx) * .30 + .06 * sin(le.x * 5. + uSeed), vl = (1. - smoothstep(.014, .040, abs(rx))) + (1. - smoothstep(.010, .035, abs(fract(ly) - .5) / 2.6)) * .55; back = mix(back, uTone[1], .30 * smoothstep(0., .5, fract(ly) - .5) * z); back = mix(back, uVein, min(vl, 1.) * .34 * z); }
    vec3 c = mix(back, tone(min(k, uCeil + .25)), smoothstep(.03, .3, k) * uK);
    c += uVein * (.50 * pow(r, 7.) * smoothstep(-.2, .9, e.y) + .18 * pow(r, 3.) * smoothstep(.1, .9, e.y)); c *= 1. - .62 * smoothstep(.70, 1., r) * smoothstep(.5, -.7, e.y);
    float sp = smoothstep(.105, .04, length((e - vec2(-.40, -.50)) * vec2(.8, 1.5))) + .5 * smoothstep(.05, .02, length(e - vec2(-.20, -.63))); c += vec3(1.) * sp; o = vec4(c * al, al) * uA; return;
  }
  float k0 = uRest + (cell - .5) * .07 + (n2(vP * .035 / px + uSeed) - .5) * .13 + (n2(vP * vec2(.16, .10) / px) - .5) * .06, lit = .5 - .5 * (vP.x * .7 + vP.y * .7) / (W + L);
  k0 += (lit - .5) * .16; float fall = uFall.z > 0. ? 1. - smoothstep(uFall.y, uFall.x, t + (n2(vP * .012 / px + 5.) - .5) * .07) : 0., back = uBack.w * exp(-dot(vP - uBack.xy, vP - uBack.xy) / (uBack.z * uBack.z + 1.)); k0 -= uFall.z * fall; vein *= 1. - .62 * fall; rib *= 1. - .66 * fall; for (int i = 0; i < 4; i++) rib *= 1. - .88 * smoothstep(uHush[i].x - 14. * px, uHush[i].x, vP.y) * smoothstep(uHush[i].y + 14. * px, uHush[i].y, vP.y);   // the light behind it does not reach all the way down
  // the print comes up from the veins outward, patch by patch; it goes the same way
  float patchy = n2(vP * .018 / px + uSeed * 3.) * .62 + n2(vP * .07 / px) * .22 + cell * .16, come = smoothstep(0., .22, uK * 1.24 - patchy), k = pic(vP, 0.); k = mix(k, k * k * (3. - 2. * k), .45); k = min(k, uCeil + .24 * k);
  float lay = KIND > 1.5 ? .022 : .05; k = mix(k0, lay + (1. - lay) * k + (k0 - uRest) * .45, come * uHas) + back * (1. - .7 * vein) * (1. - .5 * rib);
  vec3 c = tone(clamp(k, 0., 1.)); c = mix(c, uVein, vein * mix(.34, .10, smoothstep(.5, 1., k))); c = mix(c, uTone[2], (vein * .34 + (cell - .5) * .10) * smoothstep(.60, .95, k) * uHas); c = mix(c, uVein, rib * .62); c *= 1. - .20 * smoothstep(0., 1., rib) * step(0., x) * .5;
  float rim = smoothstep(-px * 7., 0., d); c = mix(c, uSide, rim * .5); c *= .93 + .16 * lit;
  // what lives on it has eaten a little of its edge
  if (KIND < .5) { float bs = L / 330., in1 = -d / bs, bite = n2(vP * .045 / bs + uSeed * 7.), eat = smoothstep(.70, .73, bite) * smoothstep(30., 12., in1); al *= 1. - eat; c = mix(c, uSide * .7, smoothstep(.63, .70, bite) * smoothstep(38., 14., in1) * .8); }
  o = vec4(c * al, al) * uA;
}`;

  /* a leaf seen from near by, from its stalk to its tip (forum, music): uBox where it leaves the stem, how long, half as wide;
     uHow: how it is turned, how far its stalk comes up from below and its tip hangs, how strong its shadow is. Its edge is
     whole but for what has been eaten of it. uGlow: a light under it, from the stalk's end, how far, how bright.
     How far its halves reach from the rib is the same as long as it lives, and is written down once for each leaf, all along it, in a row
     of uForm (FS_FORM: the lower half, the upper one, and how steep both are). A card that cannot draw into such a texture works it out at
     every pixel (DIRECT) */
  const FORM = `uniform vec4 uKind; uniform float uSeed;
float form(float t, float sd){ float u = clamp((t - .035) / .965, 0., 1.), w = uKind.x * sqrt(u), f = w / pow(1. + w * w * w * w, .25) * pow(max(0., 1. - pow(u, uKind.y)), 1.15); return f * (1. + .07 * (n2(vec2(t * 6. + uSeed, sd * 3.)) - .5) + .020 * (n2(vec2(t * 33., uSeed + sd)) - .5)); }
`;
  const FS_FORM = F3 + FORM + `void main(){ float t = (floor(gl_FragCoord.x) - 8.) / 1007.; o = vec4(form(t, 1.), form(t, -1.), form(t + .004, 1.) - form(t - .004, 1.), form(t + .004, -1.) - form(t - .004, -1.)); }`;
  const REACH = FORM + `
#ifdef DIRECT
vec2 reach(float t, float sd){ return vec2(form(t, sd), form(t + .004, sd) - form(t - .004, sd)); }
#else
uniform highp sampler2D uForm; uniform highp int uRow;
vec2 reach(float t, float sd){ float x = clamp(t * 1007. + 8., 0., 1023.), i = floor(x); ivec2 q = ivec2(int(i), uRow); vec4 a = mix(texelFetch(uForm, q, 0), texelFetch(uForm, ivec2(min(q.x + 1, 1023), q.y), 0), x - i); return sd < 0. ? a.yw : a.xz; }
#endif
`;
  /* It is laid on in two strips that follow its edge, each a little wider than what there is to paint: first what it throws on the things below
     (SHADE), then the leaf. While it is only half there its shadow must not be seen through it (THIN). vP: from the stalk's end, along
     the leaf and across, for the shadow as if it lay under the leaf; vSun: how far it is thrown, and how the light falls on the two halves. vBite: where
     something has eaten of it, three times at its edge (with how much on which side) and twice through it: where, how large (0: not at all);
     vRag: how ragged that is */
  const VS_LEAF = V3 + NOISE + REACH + `uniform vec4 uBox, uHow; uniform float uPx; out vec2 vP; flat out vec4 vBite[5]; flat out vec3 vSun; flat out vec2 vRag;
void main(){
  float c = cos(uHow.x), s = sin(uHow.x), sd = (gl_VertexID & 1) == 0 ? -1. : 1., wide = 0.; vec2 off = vec2(0.); vSun = vec3(vec2(4. * c + 13. * s, -4. * s + 13. * c) * uPx, .35 * s - .94 * c);
#ifdef SHADE
  float soft = 17. * uPx; off = vSun.xy;
#else
  float soft = .5;
#endif
  float x0 = -3. * uPx - soft, by = (uBox.z + soft - x0) / 48., x = x0 + by * float(gl_VertexID >> 1), t = x / uBox.z, a = 1. - smoothstep(0., .17, t), b = max(0., (t - .68) / .32);
  for (int i = -3; i <= 3; i++) { vec2 r = reach((x + by * float(i) / 3.) / uBox.z, sd); float g = r.y * uBox.w / (.008 * uBox.z); wide = max(wide, max(r.x * uBox.w, 3. * uPx) + soft * sqrt(1. + g * g)); }
  vP = vec2(x, sd * min(wide + 1.5, uBox.w + 34. * uPx + abs(uHow.y) + abs(uHow.z)) + uHow.y * a * a + uHow.z * b * b); vec2 p = vP + off; gl_Position = clip((uBox.xy + vec2(p.x * c - p.y * s, p.x * s + p.y * c)) * uSc);
  vRag = 1. - .28 * vec2(h(vec2(-1., uSeed)), h(vec2(1., uSeed)));
  for (int i = 0; i < 3; i++) { float k = float(i), sd = h(vec2(uSeed * 1.7, k + .3)) < .5 ? -1. : 1., t = mix(.17, .94, h(vec2(uSeed + 3.1, k + .7))); vBite[i] = vec4(t * uBox.z, sd * uBox.w * form(t, sd), k > uKind.z * 3.5 - 1. ? 0. : uPx * uKind.z * mix(3.5, 10., h(vec2(uSeed + 5.3, k + .1))), sd); }
  for (int i = 3; i < 5; i++) { float k = float(i - 3), sd = h(vec2(uSeed + 8.2, k)) < .5 ? -1. : 1., t = mix(.30, .90, h(vec2(uSeed + 9.4, k))); vBite[i] = vec4(t * uBox.z, sd * uBox.w * form(t, sd) * .74, uPx * uKind.z * mix(2.2, 4.6, h(vec2(uSeed + 2.6, k))), k); }
}`;
  const FS_LEAF = F3 + REACH + `
in vec2 vP; flat in vec4 vBite[5]; flat in vec3 vSun; flat in vec2 vRag; uniform vec4 uBox, uHow, uGlow; uniform vec3 uTone[4]; uniform vec3 uVein, uDry, uGlowC; uniform float uPx, uRest, uA, uNight;
vec3 tone(float k){ return k < .34 ? mix(uTone[0], uTone[1], k / .34) : k < .68 ? mix(uTone[1], uTone[2], (k - .34) / .34) : mix(uTone[2], uTone[3], (k - .68) / .32); }
float outline(vec2 p, out float y, out float t, out float f){
  t = p.x / uBox.z; float a = 1. - smoothstep(0., .17, t), b = max(0., (t - .68) / .32); y = p.y - uHow.y * a * a - uHow.z * b * b; vec2 r = reach(t, y < 0. ? -1. : 1.); float W = uBox.w, g = r.y * W / (.008 * uBox.z), stalk = uPx * mix(3.0, 2.0, clamp(t / .06, 0., 1.)); f = r.x;
  return max((abs(y) - max(f * W, t < .10 ? stalk : 0.)) / sqrt(1. + g * g), max(-p.x - stalk, p.x - uBox.z));
}
float eaten(vec2 p){   // only what is near counts
  float d = 1e3;
  for (int i = 0; i < 3; i++) { vec4 b = vBite[i]; float r = b.z; vec2 e = p - b.xy; if (r > 0. && length(e) < r * 2.3 + 7. * uPx) d = min(d, min(length(e + vec2(0., b.w * r * .30)) - r, min(length(e + vec2(r * 1.2, 0.)) - r * vRag.x, length(e - vec2(r * 1.2, 0.)) - r * vRag.y))); }
  for (int i = 3; i < 5; i++) { vec4 b = vBite[i]; vec2 e = p - b.xy; if (length(e) < b.z * 1.7 + 8. * uPx) { float w = atan(e.y, e.x); d = min(d, length(e * vec2(.82, 1.15)) - b.z * (1. + .22 * sin(w * 2. + uSeed) + .12 * sin(w * 3. + b.w))); } }
  return d;
}
void main(){
  float y, t, f, d = outline(vP, y, t, f);
#ifdef SHADE
  float sh = uHow.w * .46 * smoothstep(17. * uPx, -9. * uPx, d);
#ifdef THIN
  vec2 p = vP + vSun.xy; d = outline(p, y, t, f); d = clamp(.5 - max(d, uKind.z > 0. ? -eaten(vec2(p.x, y)) : -1e3), 0., 1.); sh *= (1. - d) / max(1. - d * uA, 1e-3);
#endif
  if (sh < .003) discard; o = vec4(vec3(.02, .07, .03) * (1. - .6 * uNight), 1.) * sh * uA;
#else
  float W = uBox.w, sd = y < 0. ? -1. : 1., ax = abs(y), bite = uKind.z > 0. ? eaten(vec2(vP.x, y)) : 1e3, d1 = max(d, -bite), al = clamp(.5 - d1, 0., 1.); if (al < .003) discard; vec3 c;
  float up = sd * vSun.z, fw = max(f * W, 1.), r = ax / fw, sp = uKind.w * uPx, s = (vP.x - ax * 1.05 - ax * ax * .45 / W) / sp + uSeed, u = fract(s), q = abs(u - .5) * sp * .66, body = smoothstep(.02, .07, t);
  float vein = (1. - smoothstep(.1 * uPx, mix(1.7, .9, r) * uPx, q)) * mix(1., .35, r) * body, rk = mix(2.7, .7, t) * uPx, rib = 1. - smoothstep(rk - .5 * uPx, rk + .7 * uPx, ax);
  vec2 a = vec2(s * 5.3, ax / (6.5 * uPx) + 7. * sd); float net = (1. - smoothstep(.0, .16, abs(n2(a) - .5))) * .5 + (1. - smoothstep(.0, .14, abs(n2(a * 2.3 + 5.) - .5))) * .5;
  float mid = (r - .52) / .26;   // each field between two veins is a little cushion; the half turned to the light is lighter, and shines where it curves
  float k = uRest + up * .075 * smoothstep(0., .3, r) + .055 * sin(u * 6.2832) * body * (1. - .5 * r) + (n2(vP * vec2(.012, .05) / uPx + uSeed) - .5) * .11 + (t - .5) * .06;
  k += .13 * exp(-mid * mid) * smoothstep(-.2, .8, up) * (.35 + .65 * n2(vec2(t * 5. + uSeed * 2., 1.))) - .16 * exp(-ax / (4.5 * uPx)) * step(0., -up) - .07 * smoothstep(.6, 1., r) * smoothstep(.3, -.3, up);
  c = tone(clamp(k, 0., 1.)); c = mix(c, uVein, net * .07 * body); c = mix(c, uVein, vein * .36); c = mix(c, uVein, rib * .72); c *= 1. - .26 * (1. - smoothstep(0., 1.5 * uPx, abs(ax - rk - .9 * uPx))) * step(0., -up) * body;
  float rim = smoothstep(-2.6 * uPx, -.7 * uPx, d1); c = mix(c, uTone[3], rim * .62 * smoothstep(0., .5, up)); c = mix(c, uTone[0], smoothstep(-6. * uPx, 0., d1) * .42 * smoothstep(.1, -.4, up)); c = mix(c, uDry, smoothstep(2.6 * uPx, .4 * uPx, bite) * .8);
  if (uGlow.w > 0.) { vec2 e = (vec2(vP.x, y) - uGlow.xy) / uGlow.z; c += uGlowC * uGlow.w * exp(-dot(e, e) * 1.6) * (1. - .7 * max(vein, rib)) * (1. - .35 * net); }
  o = vec4(c, 1.) * al * uA;
#endif
}`;
  /* the face of one leaf, seen from as near as an insect does: the rib down one side of what is read, a side vein between
     every two things that are said (uV: where it leaves the rib, on which half, how strong), a net of smaller ones with a
     cushion in every mesh, two round shoulders at its stalk, a toothed edge, and what it throws on the things below. uL: x
     of the rib, its top, how long, how wide a half is, in the page's pixels. uGlow: what shines through it from underneath.
     uHole: where something has eaten through it */
  const FS_FOLIO = F3 + `
uniform vec2 uRes; uniform vec4 uL; uniform vec4 uV[16]; uniform vec4 uHole[4]; uniform vec3 uTone[4]; uniform vec3 uVein, uGlowC, uDry; uniform float uN, uPx, uA, uTime, uBase, uSeed, uNight; uniform vec4 uGlow[4];
vec4 vor(vec2 p){ vec2 i = floor(p), f = fract(p), m = vec2(0.); float a = 9., b = 9.; for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 g = vec2(float(x), float(y)), r = g + vec2(h(i + g), h(i + g + 37.3)) * .8 + .1 - f; float d = dot(r, r); if (d < a) { b = a; a = d; m = r; } else if (d < b) b = d; } return vec4(m, sqrt(a), sqrt(b)); }
vec3 tone(float k){ return k < .34 ? mix(uTone[0], uTone[1], k / .34) : k < .68 ? mix(uTone[1], uTone[2], (k - .34) / .34) : mix(uTone[2], uTone[3], (k - .68) / .32); }
void main(){
  vec2 g = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y) / uPx, q = g - uL.xy; q.x += 5. * sin(q.y / 210. + uSeed) + 2. * sin(q.y / 71.); float side = q.x < 0. ? -1. : 1., ax = abs(q.x);
  float W = uL.w * (1. + .10 * (n2(vec2(q.y / 190., side * 3. + uSeed)) - .5)) * pow(clamp((uL.z - q.y) / 560., .001, 1.), .62), d = ax - W, s = q.y;
  if (q.y < 170.) { vec2 e = vec2(ax / W, (170. - q.y) / (204. + 14. * n2(vec2(ax / 120., side)))); float r = pow(pow(e.x, 2.7) + pow(e.y, 2.7), 1. / 2.7); vec2 gr = vec2(pow(e.x, 1.7) / W, pow(e.y, 1.7) / 204.) * pow(max(r, 1e-3), -1.7); d = (r - 1.) / max(length(gr), 1e-5); s = q.y + ax - W; }
  s += 13. * n2(vec2(s / 47., side + uSeed)); float tn = floor(s / 29.), tf = fract(s / 29.), tooth = tf < .70 ? sin(pow(tf / .70, 1.15) * 1.5708) : .5 + .5 * cos((tf - .70) / .30 * 3.1416); d += (3.5 + 5. * h(vec2(tn, side + uSeed))) * (1. - tooth) * smoothstep(40., 150., ax);
  d = max(d, mix(12., -90., smoothstep(0., 120., ax)) - q.y); if (d > 90.) discard;
  float hole = 1e3; for (int i = 0; i < 4; i++) { vec4 H = uHole[i]; if (H.z <= 0.) continue; vec2 e = q - H.xy; float w = atan(e.y, e.x); hole = min(hole, length(e) - H.z * (1. + .16 * sin(w * 2. + H.w) + .10 * sin(w * 3. + H.w * 2.) + .05 * sin(w * 7. + H.w))); }
  float dd = max(d, -hole), vein = 0., near = 1e3, reach = clamp(ax / max(W, 1.), 0., 1.), far = max(0., ax - .80 * W) / (.20 * W);
  for (int i = 0; i < 16; i++) { if (float(i) >= uN) break; vec4 v = uV[i]; if (v.y * side < 0.) continue; float y = v.x + 17. * (1. - exp(-ax / 55.)) + ax * .026 + 8. * (n2(vec2(ax / 95., v.x * .013 + 2.)) - .5) + 40. * far * far, dy = q.y - y, tk = mix(2.7, .45, reach) + 2.4 * exp(-ax / 16.); vein = max(vein, (1. - smoothstep(tk - .6, tk + .9, abs(dy))) * v.z * (1. - .35 * reach)); if (abs(dy) < abs(near)) near = dy; }
  float rk = mix(6.2, 1.5, clamp(q.y / uL.z, 0., 1.)), rib = 1. - smoothstep(rk - .7, rk + .9, ax);
  vec2 wq = q + 9. * vec2(n2(q * .031), n2(q * .031 + 9.)); vec4 c1 = vor(wq * vec2(.019, .031) + uSeed), c2 = vor(wq * vec2(.068, .084) + uSeed * 3.); float net1 = 1. - smoothstep(.01, .065, c1.w - c1.z), net2 = 1. - smoothstep(.02, .20, c2.w - c2.z);
  // light from above and a little from the left: every mesh is a cushion, every vein lies in a fold
  vec2 li = vec2(-.42, -.90); float k = uBase + (n2(q * .0045 + 3.) - .5) * .18 + (n2(q * .021) - .5) * .05 - dot(c1.xy, li) * .085 - dot(c2.xy, li) * .060 - net2 * .022 - (near > 0. ? .13 * exp(-near / 15.) : -.08 * exp(near / 12.)) - side * .11 * exp(-ax / 16.);
  // the shadows of what stands between it and the light go over it
  float along = dot(g, vec2(.83, -.55)) + 34. * sin(uTime * .33) + 11. * sin(uTime * .9 + g.y * .006), sh = smoothstep(.52, .74, n2(vec2(along * .0074, 3. + g.y * .0007 + uTime * .012))); k -= .12 * sh;
  vec3 c = tone(clamp(k, 0., 1.)); c = mix(c, uVein, net2 * .035 + net1 * .085); c = mix(c, uVein, vein * .62); c = mix(c, uVein, rib * .86); c = mix(c, uVein * 1.05, (1. - smoothstep(0., 2.6, abs(q.x + rk * .35))) * .4); c *= 1. - .34 * (1. - smoothstep(0., 2.4, abs(ax - rk - 1.4))) * step(0., side);
  c *= 1. - .26 * smoothstep(-80., 0., d); c = mix(c, uVein, smoothstep(-5.5, -1.2, d) * .46); c = mix(c, uDry, max(smoothstep(6., .8, hole) * .85, smoothstep(-8., -1., d) * smoothstep(.45, .72, tf) * .45));
  for (int i = 0; i < 4; i++) { vec4 G = uGlow[i]; if (G.w <= 0.) continue; float r = length(g - G.xy) / G.z; c += uGlowC * G.w * exp(-r * r * 1.7) * (1. - .80 * max(vein, rib)) * (1. - .45 * net1) * (1. - .35 * net2); }
  float a = clamp(.5 - dd * uPx / 1.2, 0., 1.), sa = .46 * exp(-max(d, 0.) / 17.) * (1. - a) * smoothstep(-1.5, 0., d) + smoothstep(1., -4., hole) * step(d, 0.) * (1. - a) * .55;
  o = vec4(c * a + vec3(.03, .07, .03) * (1. - uNight * .6) * sa, a + sa) * uA;
}`;
  /* one bell of the lily of the valley (music): a round wall with six tips that roll back at its mouth, worked out in the round, so
     that it can swing any way and be looked into from below. One strip for each row of each of its six sides (uRow: which side, the
     first row). uB where it hangs from, how long it is, how much of it is there; uT how it swings aside, how far its mouth is turned to
     us, how it is turned about itself, which one it is; uL where the light comes from, how much there is, the lamp in it by night */
  const VS_BELL = V3 + `
uniform vec4 uB, uT; uniform ivec3 uRows; out vec3 vN; out vec4 vU; flat out float vF; float side = 0.;
vec3 at(float w, float v){
  float s = min(v / .72, 1.), t = max(0., (v - .72) / .28), r, y;
  if (s < .52) { float b = s / .52 * 1.5708; r = .445 * pow(max(sin(b), 0.), .94); y = .45 * (1. - cos(b)); } else { float e = (s - .52) / .48; r = .445 - .085 * e * e * (3. - 2. * e) + .012 * e * e * e * e; y = .45 + .42 * e; }
  float th = 2.75 * t; r += .098 * (1. - cos(th)); y += .098 * sin(th); w *= mix(1., sqrt(max(0., 1. - pow(t, 1.7))) * .92, smoothstep(0., .22, t));
  float a = (side + .5 + w) * 1.0471976 + uT.z; r *= 1. + .022 * sin(a * 3. + uT.w) + .030 * cos(a * 2. + uT.w * 3.) * s; return vec3(r * sin(a), y, r * cos(a));
}
vec3 turned(vec3 p){ float c = cos(uT.y), s = sin(uT.y); p = vec3(p.x, p.y * c - p.z * s, p.z * c + p.y * s); c = cos(uT.x); s = sin(uT.x); return vec3(p.x * c + p.y * s, p.y * c - p.x * s, p.z); }
// a net of nine corners across and nineteen down for the wall of each of the six petals, nine and eight for its tip; the farthest petal is
// always the first. In the list of corners come six tips, the walls, and six tips again: the far half is the last of those and the walls, seen
// from within; the near half the walls, seen from without, and the first of these. uRows: the petals in their order, three bits each; how many have the far side; which half
void main(){
  int i = gl_VertexID, k, row; if (i < 432) { k = i / 72; row = 18 + (i - k * 72) / 9; k += uRows.y - 6; vF = 0.; } else if (i < 1458) { i -= 432; k = i / 171; row = (i - k * 171) / 9; vF = uRows.z > 0 ? 1. : -1.; } else { i -= 1458; k = i / 72; row = 18 + (i - k * 72) / 9; k += uRows.y; vF = 0.; }
  side = float((uRows.x >> (k * 3)) & 7);
  float w = float(i % 9) / 8. - .5, v = clamp(float(row) / 25., .004, .999), e = .012;
  vec3 p = at(w, v), dw = at(w + e, v) - at(w - e, v), dv = at(w, min(v + e, .9995)) - at(w, max(v - e, .001)); vec3 n = cross(dv, dw);
  vN = turned(normalize(n + vec3(0., -1e-7, 0.))); vU = vec4(w, max(0., (v - .72) / .28), p.y, atan(p.x, p.z)); gl_Position = clip((uB.xy + uB.z * turned(p).xy) * uSc);
}`;
  const FS_BELL = F3 + MOON + `
in vec3 vN; in vec4 vU; flat in float vF; uniform vec4 uB, uT, uL; uniform vec3 uLamp, uIn, uFogC; uniform float uGlow, uFog;
void main(){
  vec3 n = normalize(vN), l = normalize(uL.xyz); float f = n.z, fw = max(fwidth(vN.z), 1e-3), a = vF > 0. ? clamp(f / fw + .5, 0., 1.) : vF < 0. ? clamp(.5 - f / fw, 0., 1.) : 1.; bool in_ = f < 0.; if (in_) n = -n;
  if (vU.y > .12) a *= clamp(min((.5 - abs(vU.x)) / max(fwidth(vU.x), 1e-4), (1. - vU.y) / max(fwidth(vU.y), 1e-4)), 0., 1.);
  if (a < .003) discard;
  float y = vU.z, rib = 1. - smoothstep(.0, .055, abs(vU.x)), seam = smoothstep(.40, .5, abs(vU.x)) * smoothstep(.38, .86, y) * step(vU.y, .02), fib = n2(vec2(vU.w * 17. + uT.w, y * 3.2)) - .5, lim = 1. - n.z;
  // light that falls on it, and light that comes through it from behind
  float on = clamp(dot(n, vec3(l.xy, abs(l.z))) * .5 + .5, 0., 1.), thro = pow(clamp(dot(-n, l) * .5 + .5, 0., 1.), 1.5), k = in_ ? .60 + .34 * thro + .16 * smoothstep(.45, .95, y) : .50 + .42 * on * on + .26 * thro;
  k += fib * .05 - rib * (in_ ? .05 : .035) - seam * .10 + vU.y * .10; k -= .16 * lim * lim * (in_ ? .4 : 1.);
  vec3 c = mix(vec3(.60, .68, .50), vec3(1.0, 1.0, .955), clamp((k - .42) / .50, 0., 1.)); c *= .78 + .26 * clamp(k, 0., 1.2); c = mix(c, c * vec3(.74, .88, .50), smoothstep(.30, .0, y) * (in_ ? .3 : .75)); if (in_) c = mix(c, uIn, .30 + .35 * smoothstep(.8, .2, y));
  c = moon(c * uL.w); c += (uNight > 0. ? vec3(.62, .80, .86) : vec3(1., .99, .86)) * pow(lim, 2.4) * clamp(dot(n.xy, l.xy) * 1.4, 0., 1.) * mix(.22, .46, uNight);
  // the lamp: brightest at the mouth, and every rib is a shadow in front of it
  float g = uGlow * (in_ ? 1.05 : (.16 + .84 * smoothstep(.12, .92, y)) * (.42 + .58 * n.z) * (1. - .30 * rib) * (1. - .28 * seam)) * (1. - .55 * vU.y); c = mix(c, uLamp, clamp(g, 0., 1.) * .86);
  c = mix(c, uFogC, uFog); a *= uB.w; o = vec4(c * a, a);
}`;
  /* the dice of n2 at whole places, thrown once into a texture (uDice): between them the card mixes by itself, so that this noise is one
     look into it. Beyond its edge it begins again */
  const FS_DICE = F3 + `void main(){ vec2 p = floor(gl_FragCoord.xy) - 32.; o = vec4(h(p), h(p + 37.3), 0., 1.); }`;
  const DICE = `uniform sampler2D uDice;
float n3(vec2 p){ vec2 i = floor(p), f = p - i; return textureLod(uDice, (i + f * f * (3. - 2. * f) + 32.5) / vec2(2048., 128.), 0.).r; }
`;
  /* what stands out there in the light, seen as a shadow on the rays: nine blades of grass, and a dandelion that has gone to seed (its stalk, its
     head). Each is a strip that runs with it, and where two lie over each other the darker one counts. vA: where its foot is, how far its
     tip lies to the side of that, how wide it is, how long; vB: how soft it is, and how dark */
  const OUTSIDE = `uniform vec2 uPage; uniform vec3 uC; uniform float uTime;
float head(vec2 d, float r){ float hair = .5 + .5 * sin(atan(d.y, d.x) * 46. + sin(atan(d.y, d.x) * 7.) * 2.); return smoothstep(1.06, .90, r) * (.26 + .30 * hair * smoothstep(.2, .9, r)) + smoothstep(.15, .07, r) * .6; }
`;
  const VS_OUTSIDE = V3 + NOISE + OUTSIDE + `out vec2 vG; flat out vec4 vA; flat out vec2 vB; flat out int vK;
void main(){
  float f = float(gl_InstanceID), t = float(gl_VertexID >> 1) / 16., u = uC.z, x, y, w; vec2 c = vec2(uPage.x * .155 + sin(uTime * .5) * 7. * u, uPage.y * .36 + sin(uTime * .37) * 3. * u); vK = gl_InstanceID; vA = vec4(c, 0., 0.); vB = vec2(0.);
  if (vK < 9) {
    vA = vec4(uPage.x * (f + .1 + .8 * h(vec2(f, 1.))) / 9., (h(vec2(f, 3.)) - .5) * uPage.y * .8 + sin(uTime * .8 + f * 1.7) * 8. + sin(uTime * .31 + f) * 18., (7. + 15. * h(vec2(f, 7.))) * u, .42 + .80 * h(vec2(f, 5.)));
    float s = 4. + 20. * h(vec2(f, 9.)), up = vA.w * t; vB = vec2(s * u, 1. - .5 * s / 24.); x = vA.x + vA.y * up * up; w = vA.z * pow(1. - t, .6) + vB.x + 2.; y = uPage.y * (1. - up) - (t == 1. ? 2. : 0.);
  } else if (vK < 10) { float d = (uPage.y + 6. - c.y) * t; x = c.x - d * .10 - 14. * u * sin(d / uPage.y * 2.6); y = c.y + d; w = 5.5 * u + 2.; } else { x = c.x; y = c.y + (t * 2. - 1.) * 99. * u; w = 99. * u; }
  vG = vec2(x + ((gl_VertexID & 1) == 0 ? -w : w), y); gl_Position = clip(vG * uSc);
}`;
  const FS_OUTSIDE = F3 + OUTSIDE + `in vec2 vG; flat in vec4 vA; flat in vec2 vB; flat in int vK;
void main(){
  float u = uC.z, up = (uPage.y - vG.y) / uPage.y, sh; vec2 d = vG - vA.xy;
  if (vK < 9) { float w = vA.z * pow(clamp(1. - up / vA.w, 0., 1.), .6), s = vB.x; sh = smoothstep(w + s, w - s, abs(vG.x - vA.x - vA.y * up * up)) * step(up, vA.w) * vB.y; }
  else if (vK < 10) sh = smoothstep(5.5 * u, 2. * u, abs(d.x + d.y * .10 + 14. * u * sin(d.y / uPage.y * 2.6))) * step(0., d.y) * .75;
  else sh = head(d, length(d) / (92. * u));
  o = vec4(sh);
}`;
  /* inside a daisy that has shut (gate): two rings of rays with the light outside them, their feet round the edge of the page
     and their tips together over one's head. Where two lie over one another less light comes through. uC the place they meet at and
     how large a pixel of the drawing is; uHow how far they are open, how tight they are held, how much of what is outside can be seen;
     uFly a light in here with one; uK the light outside, near the sun and away from it, a ray, its foot, and the blush of its tip.
     uRay: what is the same all over a ray, two texels one above the other for each, the outer ring first: which way it lies, where its tip is, how wide it
     is, how far it has been touched; and its dice */
  const FS_DAISY = F3 + DICE + `
uniform vec2 uRes, uSun, uPage; uniform vec3 uC; uniform vec4 uHow; uniform vec4 uFly; uniform vec3 uK[5]; uniform vec3 uFlyC; uniform float uPx, uA, uNight; uniform sampler2D uRay, uOut;
#ifdef EYE
uniform vec4 uEye, uGaze; uniform vec3 uBoil; uniform vec3 uGold[3];
#endif
const float N = 13., TAU = 6.2831853;
void main(){
  vec2 g = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y) / uPx, q = (g - uC.xy) / uC.z; float r = length(q), a = atan(q.y, q.x), open = uHow.x, px = uPx * uC.z;
  vec2 sd = (g - uSun) / vec2(uPage.x * .46, uPage.y * .62), far = (g + 5. * vec2(n3(g * .02), n3(g * .02 + 7.))) * uPx / uRes; float sun = exp(-dot(sd, sd)), li = mix(.74, 1.03, sun) * (1. - .34 * textureLod(uOut, vec2(far.x, 1. - far.y), 0.).r * mix(1., .45, uNight)) * (1. - .20 * smoothstep(480., 960., r));
  vec2 gq = q + vec2(0., 135. * uHow.w); vec3 c = mix(uK[1], uK[0], clamp(pow(sun, 1. + 1.6 * uHow.w * uNight) * 1.1 + exp(-dot(gq, gq) / (30000. - 13000. * uHow.w)) * .8, 0., 1.)); float al = uHow.z, lid = 0.;
  // only the few rays of each ring that can reach this far to the side are looked at, in the order they lie in: from the first on, those that come round from the last after the others
  float shut = 1. - min(open, 1.), at = a - (.46 * exp(-r / 170.) + .05) * shut, wide = sqrt(1. + r * r / 155000.) * (1. + .22 * open) * (1. + .06 * uHow.y), s = min(asin(min((75. * wide + 68.) / max(r, 1.), 1.)), 1.5) / TAU * N + .18;
  for (int w = 0; w < 2; w++) {
    float m = (at - .11) / TAU * N - float(w) * .5; int lo = int(ceil(m - s)), n = int(floor(m + s)) - lo + 1, first = lo < 0 && lo + n > 0 ? -lo : 0;
    for (int i = 0; i < 7; i++) {
      if (i >= n) break; int k0 = first + i, j; if (k0 >= n) k0 -= n; k0 += lo; j = k0 < 0 ? k0 + 13 : k0; vec4 R = texelFetch(uRay, ivec2(j, w * 2), 0); float da = at - R.x + (k0 < 0 ? TAU : 0.); if (abs(da) > 1.5) continue;
      vec4 H = texelFetch(uRay, ivec2(j, w * 2 + 1), 0); float id = float(j) + float(w) * 40., along = r * cos(da), across = r * sin(da) + 12. * sin(along / 160. + H.w * 6.28) * smoothstep(40., 260., along), L = along - R.y; if (L < -1.) continue;
      float W = R.z * wide; L -= 9. * (1. - abs(cos(across / W * 4.4))) * smoothstep(70., 0., L); W *= pow(clamp(L / 105., 0., 1.), .44) * (1. - .06 * smoothstep(100., 420., L)); float d = abs(across) - W;
      c *= 1. - .17 * exp(-max(d, 0.) / 9.) * smoothstep(-2., 40., L); float k = clamp(.5 - d * px / 1.3, 0., 1.); if (k <= 0.) continue;
      float v = clamp(across / max(W, 1.), -1., 1.), fold = .050 * cos(v * 7.4 + H.x) - .055 * v * (H.z > .5 ? 1. : -1.), fib = n3(vec2(v * 21. + id * 3., along / 90.)) - .5, vn = abs(fract(v * 3.2 + .5 + .10 * n3(vec2(along / 80., id))) - .5), vein = (1. - smoothstep(.015, .10, vn)) * (1. - .8 * v * v) * smoothstep(0., 60., L);
      vec3 t = mix(uK[2], uK[3], smoothstep(230., 820., along + 90. * (H.z - .5)) * .92); t = mix(t, uK[4], smoothstep(190., 0., L) * (.10 + .75 * H.w * H.w) * (.30 + .70 * v * v));
      float own = li * mix(1., .80, min(lid, 3.) / 3.) * (.96 + .08 * H.y) + fold + fib * .055 - vein * .060 + R.w * .13; vec3 b = mix(c * t * .94, t * own, .74); b *= 1. - .16 * smoothstep(-5., 0., d) * step(.5, lid); b += (uK[0] - b) * .34 * smoothstep(3.4, .6, abs(d + 2.4)) * (1. - .55 * uNight) * smoothstep(0., 30., L);
      c = mix(c, b, k); al = max(al, k); lid += k;
    }
  }
#ifdef EYE
  // the eye: two rays that lie across one another and draw apart, and behind them another daisy, looking in: its disc is the
  // iris, and in the middle of it, where the florets have not opened, it is dark. uEye how far up the upper one is drawn and how far
  // down the lower (in 24ths of the eye's box, as all of this), how much of it is there, how wide the dark is; uGaze where the disc is,
  // and the dark in it; uBoil the held drawing, how large a 24th is, how strongly it glows
  {
    vec2 p = q / uBoil.y, wb = vec2(n2(vec2(p.x * .55, 3. + uBoil.x)), n2(vec2(p.x * .55 + 9., 5. + uBoil.x))) - .5; float ax = abs(p.x), mid = 1. - p.x * p.x / 60.8, past = max(0., ax - 7.8), out_ = .47 * past + .5 * (1. - exp(-past / 1.2)), up = ax < 7.8 ? uEye.x * mid : out_, lo = ax < 7.8 ? uEye.y * mid : -out_, gone = 1. - uEye.z; up += wb.x * .34 - gone * 6. + .05 * p.x; lo += wb.y * .34 + gone * 6. + .05 * p.x;
    float turn = smoothstep(6.2, 9.6, ax), slope = mix(abs(uEye.x) * ax / 30.4, .47, turn), sl2 = mix(abs(uEye.y) * ax / 30.4, .47, turn), dU = (p.y - up) / sqrt(1. + slope * slope), dL = (lo - p.y) / sqrt(1. + sl2 * sl2), pu = px * uBoil.y;
    if (dU > -.2 && dL > -.2 && ax < 12.) {   // as far as the two cross: that is farther out the more they are drawn apart
      vec2 e = p - uGaze.xy; float er = length(e), ea = atan(e.y, e.x), R = 3.35; float kn = ea / TAU * 19. + .3 * sin(ea * 3.), kf = fract(kn) - .5, kf2 = fract(kn + .5) - .5, len = smoothstep(R * .9, R * 1.6, er);
      float s1 = 1. - smoothstep(.36, .50, abs(kf)), s2 = 1. - smoothstep(.36, .5, abs(kf2)), wv = .90 + .10 * cos(kf * 19.) - .07 * (1. - s1); vec3 w = uK[2] * wv * mix(.66, .92, len) * (.93 + .10 * h(vec2(floor(kn), 4.))); w = mix(w, w * vec3(.90, .96, .80), .5 * (1. - s1) * s2);
      if (er < R * 1.06) {
        const float C = .353; float n0 = floor(er * er / (C * C)), best = 9., bn = 0.; vec2 bv = vec2(0.); for (int i = -20; i <= 20; i++) { float n = n0 + float(i); if (n < 0. || n > 90.) continue; float t = n * 2.3999632 + .4, rn = C * sqrt(n + .3); vec2 dv = e - rn * vec2(cos(t), sin(t)); float dd = dot(dv, dv); if (dd < best) { best = dd; bn = n; bv = dv; } }
        float d1 = sqrt(best) / C, rn = C * sqrt(bn + .3), t = bn * 2.3999632 + .4; vec2 fc = rn * vec2(cos(t), sin(t)); float bulge = clamp(1. - d1 * d1 * 1.15, 0., 1.), lit = .60 + .30 * bulge + .34 * dot(bv / C, vec2(.55, -.72)), dark = smoothstep(uEye.w + .22, uEye.w - .22, length(fc - uGaze.zw) + (h(vec2(bn, 8.)) - .5) * .42), openF = smoothstep(.45, .85, rn / R);
        vec3 f = mix(uGold[1], uGold[0], openF) * (lit + .06 * h(vec2(bn, 2.))); f *= 1. - .55 * openF * smoothstep(.34, .12, d1); f = mix(f, uGold[2] * (.5 + 1.0 * bulge), dark * .94); f += uFlyC * uBoil.z * (1. - .86 * dark) * (.35 + .65 * bulge) * (.6 + .4 * h(vec2(bn, 5.)));
        w *= 1. - .34 * exp(-max(er - R, 0.) / .30); w = mix(w, f, clamp((R - er + .12 * sin(ea * 26.)) * pu / 1.2, 0., 1.));
      } else w *= 1. - .34 * exp(-(er - R) / .30);
      w += uFlyC * uBoil.z * .34 * exp(-max(0., er - R) / 1.6) * step(R, er);
      w *= 1. - .62 * exp(-max(dU, 0.) / .62) - .30 * exp(-max(dL, 0.) / .40); w *= 1. - .22 * smoothstep(5., 8., ax); c = mix(c, w, uEye.z * smoothstep(-.2, 0., min(dU, dL)) * smoothstep(12., 9., ax)); al = max(al, uEye.z); lid = max(lid, uEye.z);   // the light in here falls on the eye as it does on the rays, also where none is behind it
    }
    // the lids are rays like the others: the lower one first
    for (int i = 0; i < 2; i++) {
      float d0 = i == 0 ? -dL : -dU, T = (i == 0 ? 3.9 : 4.7) * sqrt(max(0., 1. - pow(ax / 12.6, 2.6))), dd = max(-d0, d0 - T), seed = i == 0 ? 71. : 73.; if (T <= 0.) continue;
      c *= 1. - uEye.z * .26 * exp(-max(dd, 0.) / .55) * step(T * .5, d0); float k = clamp(.5 - dd * pu / 1.3, 0., 1.) * uEye.z; if (k <= 0.) continue;
      float v = clamp(d0 / T, 0., 1.) * 2. - 1., al2 = p.x * (i == 0 ? -1. : 1.) + 12.6, fib = n2(vec2(v * 19. + seed, al2 * .30)) - .5, vf = abs(fract(v * 3.1 + .5 + .1 * n2(vec2(al2 * .4, seed))) - .5), vein = (1. - smoothstep(.015, .10, vf)) * (1. - .8 * v * v), curl = smoothstep(-.55, -1., v);
      vec3 t = mix(uK[2], uK[3], smoothstep(15., 0., al2) * .55); t = mix(t, uK[4], smoothstep(17., 25., al2) * .55 * (.4 + .6 * v * v)); float own = li * .93 + .06 * cos(v * 5.2) + fib * .055 - vein * .06 + curl * .07 - (i == 0 ? .05 : 0.);
      vec3 b = mix(c * t * .94, t * own, .88); b += (uK[0] - b) * .42 * smoothstep(.15, .02, abs(dd + .11)) * (1. - .5 * uNight); b += uFlyC * uBoil.z * .30 * smoothstep(1.6, 0., d0) * max(mid, 0.); c = mix(c, b, k); al = max(al, k); lid = max(lid, k);
    }
  }
#endif
  c += (uK[4] * .30 + vec3(.20, .15, .0)) * exp(-(uPage.y - g.y) / (150. * uC.z)) * (1. - uNight) * .34 * min(1., lid);   // the gold below throws some of its colour up
  if (uFly.w > 0.) { float f = length(g - uFly.xy) / uFly.z; c += uFlyC * uFly.w * exp(-f * f * 1.5) * min(1., lid) * (.45 + .75 * dot(c, vec3(1.))); }
  o = vec4(c * al, al) * uA;
}`;
  /* the sky: the gradient up from the horizon, broad level clouds, the sun lost in the mist, a band of mist on the
     horizon. The colours: uK the gradient, uCc the clouds, uS the sun's four stops, uM the mist. The gradient goes up in
     straight pieces, and so does the mist: the corners of ten lines along the horizon carry both (vC). Whatever is up there
     is worked out as it is seen through the sun's light and the mist, so each cloud can be laid on by itself where it is
     (CLOUD), and only about the moon is everything done at once (MOON) */
  const SKY = `uniform vec2 uHz, uN; uniform float uF, uRoll; uniform vec4 uCl[12], uM;
float mist(float d){ float u = (d + .05) / .21; return uM.a * (u < 0. || u > 1. ? 0. : u < .3 ? u / .3 : 1. - (u - .3) / .7); }   // d: how far over the horizon, in lengths of the lens
`;
  const VS_SKY = V3 + SKY + `uniform vec3 uK[5];
#ifdef CLOUD
flat out vec4 vK;
void main(){
  vec4 k = vK = uCl[gl_VertexID >> 2]; vec2 g = (vec2(gl_VertexID & 1, gl_VertexID >> 1 & 1) * 2. - 1.) * k.zw, r = vec2(cos(uRoll), sin(uRoll));
  gl_Position = k.z > 0. ? clip(k.xy + vec2(g.x * r.x - g.y * r.y, g.x * r.y + g.y * r.x)) : vec4(2., 2., 2., 1.);
}
#else
out vec4 vC;
void main(){
  const float TURNS[8] = float[8](-.05, 0., .013, .09, .16, .27, .54, .9);   // where one or the other of them turns
  int i = gl_VertexID >> 1; vec2 c = uView * .5; float m = dot(c - uHz, uN) / uF, all = uView.x + uView.y, far = abs(m) + all / uF, d = i == 0 ? -far : i == 9 ? far : TURNS[i - 1], t = clamp(d / .9, 0., 1.);
  vC = vec4(t < .1 ? mix(uK[0], uK[1], t / .1) : t < .3 ? mix(uK[1], uK[2], (t - .1) / .2) : t < .6 ? mix(uK[2], uK[3], (t - .3) / .3) : mix(uK[3], uK[4], (t - .6) / .4), mist(d));
  gl_Position = clip(c + uN * (d - m) * uF + vec2(-uN.y, uN.x) * (float(gl_VertexID & 1) * 2. - 1.) * all);
}
#endif`;
  const FS_SKY = F3 + SKY + `uniform vec2 uRes, uSun; uniform float uSunR; uniform vec4 uS[4], uCc, uDisc; uniform vec3 uDiscC;
/* c as it is seen there, with so much mist before it. Over the moon its own light is even: the hottest part of a sun would be a second, whiter spot on it */
vec3 through(vec3 c, vec2 p, float m){
  float s = max(length(p - uSun), uDisc.z * 1.05 * uDisc.w) / max(uSunR, 1e-3);
  vec4 a = s < .05 ? mix(uS[0], uS[1], s / .05) : s < .16 ? mix(uS[1], uS[2], (s - .05) / .11) : s < .45 ? mix(uS[2], uS[3], (s - .16) / .29) : mix(uS[3], vec4(uS[3].rgb, 0.), clamp((s - .45) / .55, 0., 1.));
  return mix(mix(c, a.rgb, a.a), uM.rgb, m);
}
float cloud(vec2 p, vec4 k){ vec2 d = p - k.xy, r = vec2(cos(uRoll), sin(uRoll)); return uCc.a * smoothstep(1., 0., length(vec2(d.x * r.x + d.y * r.y, (-d.x * r.y + d.y * r.x) * k.z / k.w)) / k.z); }   // round on top: a ridge along the middle of a flat one is a scratch in a night's sky
#ifdef CLOUD
flat in vec4 vK; void main(){ vec2 p = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y); o = vec4(through(uCc.rgb, p, mist(dot(p - uHz, uN) / uF)), 1.) * cloud(p, vK); }
#else
in vec4 vC;
void main(){
  vec2 p = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y); vec3 c = vC.rgb; float a = 1.;
#ifdef MOON
  vec2 d = (p - uDisc.xy) / uDisc.z; float r = length(d), sea = n2(d * 2.1 + 4.) * .6 + n2(d * 5. + 1.) * .4;
  c = mix(c, uDiscC * (1. - .2 * smoothstep(.42, .7, sea)) * (1. - .16 * r * r), smoothstep(1.03, .95, r) * uDisc.w); a -= uDisc.w * smoothstep(1.16, 1.08, r);   // it has a clean edge: the brush would make steps of it
  for (int i = 0; i < 12; i++) if (uCl[i].z > 0.) c = mix(c, uCc.rgb, cloud(p, uCl[i]));
#endif
  o = vec4(through(c, p, vC.a), a);
}
#endif`;
  /* the near ground: a net of rings about the camera, laid over a small map of the land's height (bumps and all, which matter to
     a camera a hand above them), each ring a little wider than the last, painted from the widest one inward, so that what is
     nearer covers what is behind it; coloured by how far off it is, as the land bands are. Only nearer than uMax, fading out
     toward it, where the far bands take over. uNet: which way it opens, how far to either side, and how much wider each ring is */
  const VS_GROUND = V3 + EYE + `uniform highp sampler2D uG; uniform vec3 uHm, uNet; out float vH;
void main(){
  int i = gl_VertexID / 65; float a = uNet.x + uNet.y * (float(gl_VertexID - i * 65) / 32. - 1.), r = i > 0 ? .03 * exp(uNet.z * float(i - 1)) : 0.; vec2 p = vec2(sin(a), cos(a)) * r;
  vH = textureLod(uG, (uEye.xz + p - uHm.xy) / uHm.z, 0.).r - uEye.y; vec3 d = vec3(p.x, vH, p.y); float z = dot(d, uFw); vec2 q = seen(d, 1.) + uMid.xy * (z - 1.); gl_Position = vec4(q / uView * 2. - z, 0., z) * vec4(1., -1., 1., 1.);
}`;
  const FS_GROUND = F3 + `in float vH; uniform vec2 uFg; uniform float uMax; uniform vec3 uPa[5], uFarC;
void main(){
  float t = 1. / gl_FragCoord.w; if (vH > .02 * t) discard;   // over the horizon it is the land bands' again
  vec3 b = t < 6. ? mix(uPa[0], uPa[1], t / 6.) : mix(uPa[1], uFarC, clamp((t - 6.) / 20., 0., 1.));
  float a = smoothstep(uMax, uMax * .75, t); o = vec4(mix(b, uPa[4], uFg.x * (1. - exp(-t / uFg.y))) * a, a);
}`;
  /* mist lying over the far meadow where it meets the sky */
  const FS_GRAD = F3 + `uniform vec2 uRes; uniform float uY0, uY1; uniform vec4 uM;
void main(){
  float t = (uRes.y - gl_FragCoord.y - uY0) / (uY1 - uY0), a = t < 0. || t > 1. ? 0. : t < .45 ? uM.a * t / .45 : uM.a * (1. - (t - .45) / .55);
  o = vec4(uM.rgb * a, a);
}`;
  /* A slice painted small, laid back up where it belongs, with a cubic B-spline: a soft, round blur. It is done in two steps, since most of the work
     is then done in the small picture's few rows: first those are drawn out as wide as the picture (ACROSS), then up. In either
     direction two bilinear looks do for four. uQ: how large a pixel of the picture is in the small one, how far its foot is moved, how much of
     the texture it takes */
  const FS_BLIT = F3 + `uniform sampler2D uT; uniform vec3 uQ;
void main(){
  vec2 ts = vec2(textureSize(uT, 0)), at = gl_FragCoord.xy / ts;
#ifdef ACROSS
  float p = gl_FragCoord.x * uQ.x - .5, n = ts.x;
#else
  float p = gl_FragCoord.y * uQ.x + uQ.y - .5, n = ts.y;
#endif
  float i = floor(p), f = p - i, f2 = f * f, f3 = f2 * f, w1 = (4. - 6. * f2 + 3. * f3) / 6., w3 = f3 / 6., g1 = (1. + 3. * f + 3. * f2 - 3. * f3) / 6. + w3, g0 = 1. - g1, h0 = clamp(i - .5 + w1 / g0, .5, uQ.z - .5) / n, h1 = clamp(i + 1.5 + w3 / g1, .5, uQ.z - .5) / n;
#ifdef ACROSS
  o = g0 * textureLod(uT, vec2(h0, at.y), 0.) + g1 * textureLod(uT, vec2(h1, at.y), 0.);
#else
  o = g0 * textureLod(uT, vec2(at.x, h0), 0.) + g1 * textureLod(uT, vec2(at.x, h1), 0.);
#endif
}`;
  /* the painting and its details averaged into a small light buffer, for the glow, the rays and the veil */
  const FS_LIGHT = F3 + `in vec2 v; uniform sampler2D uS, uD; uniform vec2 uTex;
void main(){
  vec3 a = vec3(0.);
  for (int j=0;j<4;j++) for (int i=0;i<4;i++){
    vec2 q = v + (vec2(float(i), float(j))-1.5)*uTex*2.5;
    vec4 d = textureLod(uD, q, 0.); a += textureLod(uS, q, 0.).rgb * (1. - d.a) + d.rgb;
  }
  o = vec4(a/16., 1.);
}`;

  /* The print. Its brush is a smooth Kuwahara: four quadrants of 4 by 4 places about a pixel, weighted by how even each is. The
     four are the same square, moved: so for every pixel the mean of one square and how even it is are worked out once, first
     along x (where the brush is pulled aside a little, uP), then along y (ALONG), and the print looks at four of these. They lie whole
     pixels apart, so each begins a little beside its pixel (uStep.z), all four as far from it. In alpha: how uneven, as a root, so
     that it bears being kept small. On a small picture the places are less than a pixel apart, and the four along y lie between
     four rows, which are read as they are (ROWS) */
  const FS_EVEN = F3 + `uniform sampler2D uS, uP; uniform vec3 uStep;
#ifdef ROWS
vec4 row(int k){ return texelFetch(uS, ivec2(int(gl_FragCoord.x), min(int(gl_FragCoord.y) + k, textureSize(uS, 0).y - 1)), 0); }
#endif
void main(){
#ifdef ROWS
  vec4 r1 = row(1), r2 = row(2), a = mix(row(0), r1, uStep.z), b = mix(r1, r2, uStep.z + uStep.y - 1.), c = mix(r1, r2, uStep.z + uStep.y * 2. - 1.), d = mix(r2, row(3), uStep.z + uStep.y * 3. - 2.);
#else
  vec2 r = 1. / vec2(textureSize(uS, 0)), q = uStep.xy * r, p = (gl_FragCoord.xy + sign(uStep.xy) * uStep.z) * r;
#ifndef ALONG
  p += (texelFetch(uP, ivec2(gl_FragCoord.xy), 0).xy - .5) * r * 1.5;
#endif
  vec4 a = textureLod(uS, p, 0.), b = textureLod(uS, p + q, 0.), c = textureLod(uS, p + q * 2., 0.), d = textureLod(uS, p + q * 3., 0.);
#endif
  vec3 m = (a.rgb + b.rgb + c.rgb + d.rgb) * .25; float s = max(dot(a.rgb * a.rgb + b.rgb * b.rgb + c.rgb * c.rgb + d.rgb * d.rgb, vec3(.25)) - dot(m, m), 0.);
#ifdef ALONG
  s += (a.a * a.a + b.a * b.a + c.a * c.a + d.a * d.a) / 64.;
#endif
  o = vec4(m, 4. * sqrt(s));
}`;
  /* what the paper gives to it, which never changes: how far the brush is pulled aside, and the tooth of the canvas; and how the
     edges of details are dragged over it (DRAG) */
  const FS_PAPER = F3 + `void main(){ vec2 p = gl_FragCoord.xy;
#ifdef DRAG
  o = vec4(n2(p * .5), n2(p * .5 + 5.2), 0., 1.);
#else
  o = vec4(n2(p * .02), n2(p * .02 + 7.3), n2(p * vec2(.9, .35)), 1.);
#endif
}`;
  /* how much light comes from the way to the sun (or the moon): fourteen looks at the light on the way there, the nearer the more. Nothing in it is
     smaller than what is looked at, so it is worked out as small as that is; in eighths, to have room */
  const FS_RAYS = F3 + `in vec2 v; uniform sampler2D uB; uniform vec2 uSun; uniform float uFrom;
void main(){
  vec2 st = (uSun - v) / 14., q = v; float a = 0.;
  for (int i = 0; i < 14; i++) { q += st; a += max(dot(textureLod(uB, q, 0.).rgb, vec3(.333)) - uFrom, 0.) * (1. - float(i) / 14.); }
  o = vec4(a / 8.);
}`;
  /* The air in front of the picture, painted small, since all of it is soft: what is bright bleeds into what is around it, light comes
     through the mist from the low sun, mist drifts along the horizon, and where words are written the painting goes out of
     focus, as if the eye had moved from it to them, and a little of the mist lies over it (or shade, where the words are light): a wash
     that is uneven, like thinned paint, and drifts with the air. The veil's own texture (uV): r mist, g shade, b how much of
     it is paint and how much only blur. Of the picture alpha is left, and rgb is laid over it */
  const FS_HAZE = F3 + `in vec2 v; uniform sampler2D uB, uV, uE; uniform vec2 uTex, uRes; uniform float uExp, uRays, uTime, uHz, uNight, uBlur, uMistA; uniform vec3 uGlowC, uMistC, uWashC, uShadeC; uniform vec4 uGl;
vec3 at(vec2 p){ return textureLod(uB, p, 0.).rgb; }
vec3 about(vec2 d){ return at(v + vec2(d.x, 0.)) + at(v - vec2(d.x, 0.)) + at(v + vec2(0., d.y)) + at(v - vec2(0., d.y)); }
void main(){
  vec3 m = at(v), g = m * .4 + about(uTex * 10.) * .15, bl = max(g - uGl.x, 0.) * uGl.y, c = bl * bl * uGlowC * .75 + g * .035; float a = 1.;
  c += textureLod(uE, v, 0.).r * 8. * uRays * uGl.z * mix(vec3(1., .95, .8), vec3(.7, .9, 1.), uNight) * .3;
  float k = n2(vec2(v.x * 3. - uTime * .013, v.y * 8.)) * n2(vec2(v.x * 1.4 + uTime * .008, v.y * 3.5 + 3.)) * exp(-(v.y - uHz) * (v.y - uHz) * 60.) * uMistA; c = mix(c, uMistC, k); a *= 1. - k;
  vec3 vv = textureLod(uV, v, 0.).rgb; float vt = max(vv.r, vv.g), wa = clamp(vv.b / max(vt, .02), 0., 1.);
  if (vt > .004) {
    vec2 nq = v * uRes * .016 + vec2(uTime * .035, uTime * .011); k = smoothstep(.04, .9, vt * (.5 + n2(nq) * .62 + n2(nq * 2.9 + 4.1) * .38)) * mix(.72, .98, wa);
    c = mix(c, mix((m * 2. + about(uTex * 7.)) / 6., mix(uWashC, uShadeC, vv.g / max(vv.r + vv.g, .02)), wa), k); a *= 1. - k;
  }
  k = smoothstep(0., 1., uBlur); c = mix(c, (m * 2. + about(uTex * 11.)) / 6., k); a *= 1. - k;
  o = vec4(c * uExp, a * uExp);
}`;
  /* the film: a soft shoulder, lifted shadows, colours washed a little toward the haze; and the way back, to what was in front of it.
     edge: how the print darkens toward its corners, and is graduated at the top of the sky and at its foot */
  const FILM = `uniform float uNight; uniform vec3 uLift; const vec3 LUM = vec3(.299, .587, .114);
vec3 tint(float l){ return (vec3(.025, .012, -.02) * smoothstep(.55, 1., l) + vec3(-.012, .0, .014) * (1. - smoothstep(0., .45, l))) * (1. - .7 * uNight); }
vec3 film(vec3 c){ c = (1. - exp(-c * 1.4)) / (1. - exp(-1.4)); float l = dot(c, LUM); return mix(vec3(l), c, .95) * .95 + uLift + tint(l); }
vec3 back(vec3 f){ f -= uLift; float l = dot(f, LUM) / .95; l -= dot(tint(l), LUM) / .95; f = ((f - tint(l)) / .95 - l * .05) / .95; return -log(max(1. - f * (1. - exp(-1.4)), .02)) / 1.4; }
float edge(vec2 v){ vec2 c = v - .5; return (1. - .32 * dot(c, c)) * (1. - .07 * smoothstep(.72, 1., v.y) - .17 * (1. - smoothstep(0., .3, v.y))); }
`;
  /* all of it but the grain. What is only needed in places: HOLES: what came to the painting already painted (the φ, a plant in focus)
     shows as a hole in its alpha: no second brush there; BARE: there is nothing else, and no brush at all. DETAILS: they are laid on after the brush, their
     edges dragged a little like dry paint. MOTES: light is caught by dust drifting in the air (uMote: where, how large, how bright) */
  const FS_PRINTED = F3 + FILM + `uniform sampler2D uB, uP, uH; uniform vec2 uTex; uniform float uK, uEven;
uniform sampler2D uS, uD, uN; uniform vec4 uMote[9];
vec3 brush(ivec2 i){   // by night everything is darker, and as even as it looks there: the patches are weighed against that (uEven)
  ivec2 j = max(i - int(uK * 3. + .5), 0); vec4 a = texelFetch(uB, j, 0), b = texelFetch(uB, ivec2(i.x, j.y), 0), c = texelFetch(uB, ivec2(j.x, i.y), 0), d = texelFetch(uB, i, 0), k = vec4(a.a, b.a, c.a, d.a); k *= k * uEven; k *= k; k = 1. / (1. + k * k);
  return (a.rgb * k.x + b.rgb * k.y + c.rgb * k.z + d.rgb * k.w) / dot(k, vec4(1.));
}
void main(){
  vec2 v = gl_FragCoord.xy * uTex; ivec2 i = ivec2(gl_FragCoord.xy); vec4 pa = texelFetch(uP, i, 0), z = textureLod(uH, v, 0.);
#ifndef HOLES
  vec3 col = brush(i);
#else
  vec4 f = textureLod(uS, v, 0.) * .36 + (textureLod(uS, v + uTex * vec2(.75, .35), 0.) + textureLod(uS, v + uTex * vec2(-.35, .75), 0.) + textureLod(uS, v - uTex * vec2(.75, .35), 0.) + textureLod(uS, v + uTex * vec2(.35, -.75), 0.)) * .16; vec3 col = f.rgb;
#ifndef BARE
  col = mix(brush(i), col, smoothstep(.02, .45, 1. - f.a));
#endif
#endif
#ifdef DETAILS
  vec2 dd = (texelFetch(uN, i, 0).xy - .5) * uTex * 1.5; vec4 e = textureLod(uD, v + dd, 0.) * .65 + textureLod(uD, v - dd * .6 + vec2(uTex.x * .5, 0.), 0.) * .35; float ea = clamp(e.a * 1.1, 0., 1.); col = col * (1. - ea) + e.rgb * (ea / max(e.a, 1e-3));
#endif
#ifdef MOTES
  float mo = 0.; for (int i = 0; i < 9; i++) mo += smoothstep(uMote[i].z + 1.2, uMote[i].z * .25, length(gl_FragCoord.xy - uMote[i].xy)) * uMote[i].w; col += mo * vec3(1., .99, .95);
#endif
  o = vec4(film(col * z.a + z.rgb) * (1. + (pa.z - .5) * .035) * edge(v), 1.);
}`;
  /* What is shown on every frame of the screen: the last picture on its way into the next one (uMix), and the grain. LIVE: where
     something is in the air it is laid on here (uL), as it would have been under the film: behind the same mist, with the same edge.
     BRUSH: the same for what the brush goes over: the four patches are asked again there, of it and the painting behind it (uS) together */
  const FS_SHOWN = F3 + FILM + `uniform sampler2D uA, uB; uniform vec2 uTex; uniform float uMix, uSeed;
#if defined(LIVE) || defined(BRUSH)
uniform sampler2D uL, uH, uP, uN;
#endif
#ifdef BRUSH
uniform sampler2D uS; uniform float uK, uEven;
#endif
void main(){
  ivec2 i = ivec2(gl_FragCoord.xy); vec2 v = gl_FragCoord.xy * uTex; vec3 c = mix(texelFetch(uA, i, 0).rgb, texelFetch(uB, i, 0).rgb, uMix); float g = edge(v);
#ifdef LIVE
  vec2 dd = (texelFetch(uN, i, 0).xy - .5) * uTex * 1.5; vec4 e = textureLod(uL, v + dd, 0.) * .65 + textureLod(uL, v - dd * .6 + vec2(uTex.x * .5, 0.), 0.) * .35; float ea = clamp(e.a * 1.1, 0., 1.);
  if (ea > .003) { vec4 z = textureLod(uH, v, 0.); float t = g * (1. + (texelFetch(uP, i, 0).z - .5) * .035); c = film(back(c / t) * (1. - ea) + e.rgb * (ea / max(e.a, 1e-3)) * z.a + z.rgb * ea) * t; }
#endif
#ifdef BRUSH
  vec4 pa = texelFetch(uP, i, 0); ivec2 last = textureSize(uL, 0) - 1; vec3 col = vec3(0.); float w = 0., on = 0.;
  for (int q = 0; q < 4; q++) {
    vec3 m = vec3(0.), n = vec3(0.);
    for (int y = 0; y < 4; y++) for (int x = 0; x < 4; x++) {
      ivec2 p = clamp(i + ivec2(floor(vec2(x - 3 * (q & 1), y - 3 * (q >> 1)) * uK + (pa.xy - .5) * 1.5 + .5)), ivec2(0), last);
      vec4 e = texelFetch(uL, p, 0); vec3 s = texelFetch(uS, p, 0).rgb * (1. - e.a) + e.rgb; m += s; n += s * s; on = max(on, e.a);
    }
    m /= 16.; float k = 16. * max(dot(n, vec3(1. / 16.)) - dot(m, m), 0.) * uEven; k *= k; k = 1. / (1. + k * k); col += m * k; w += k;
  }
  if (on > .003) { vec4 z = textureLod(uH, v, 0.); c = mix(c, film(col / w * z.a + z.rgb) * (1. + (pa.z - .5) * .035) * g, smoothstep(0., .12, on)); }
#endif
  c += (h(gl_FragCoord.xy + uSeed) - .5) * .05 * (1. - (dot(c, LUM) / g - dot(uLift, LUM)) * .6316) * (1. - .35 * uNight) * g;
  o = vec4(c, 1.);
}`;
  /* pieces of the picture, for what is not wanted everywhere */
  const VS_TILE = `#version 300 es
layout(location=0) in vec2 p; uniform vec2 uView;
void main(){ gl_Position = vec4(p.x / uView.x * 2. - 1., 1. - p.y / uView.y * 2., 0., 1.); }`;
  /* lights laid on the finished print: fireflies, stars, dew. They only add */
  const VS_SPARK = V3 + `
layout(location=0) in vec4 aP; layout(location=1) in vec4 aC; out vec2 vQ; flat out vec4 vC; flat out float vR;
void main(){ vec2 q = vec2(float(gl_VertexID & 1), float(gl_VertexID >> 1)) * 2. - 1.; float r = max(aP.z, 2.); vQ = q * r; vC = aC; vR = aP.w; gl_Position = clip(aP.xy + q * r); }`;
  const FS_SPARK = F3 + `in vec2 vQ; flat in vec4 vC; flat in float vR;
void main(){ float d = length(vQ), core = smoothstep(vR + .7, vR - .7, d), R = max(vR * 9., 6.), g = exp(-d * d / (R * R * .22)) * .42 + exp(-d / (R * .5)) * .22 * smoothstep(R * 1.6, R * .4, d);
  o = vec4((vC.rgb * g + mix(vC.rgb, vec3(1.), .55) * core) * vC.a, 0.); }`;
  return { VS_QUAD, VS_FULL, FS_GROW, VS_BLADE, FS_BLADE, FS_DOT, VS_FAR, VS_LAND, FS_LAND, VS_PEN, FS_PEN, VS_HEAD, VS_SEED, VS_MOSS, FS_MOSS, VS_FLORA, FS_FLORA, VS_SEAL, FS_SEAL, VS_SHEET, FS_SHEET, VS_BANK, FS_BANK, FS_EARTH, VS_PRINT, FS_PRINT, FS_FORM, VS_LEAF, FS_LEAF, FS_FOLIO, VS_BELL, FS_BELL, FS_DICE, VS_OUTSIDE, FS_OUTSIDE, FS_DAISY, VS_SKY, FS_SKY, VS_GROUND, FS_GROUND, FS_GRAD, FS_BLIT, FS_LIGHT, FS_EVEN, FS_PAPER, FS_RAYS, FS_HAZE, FS_PRINTED, FS_SHOWN, VS_TILE, VS_SPARK, FS_SPARK };
})();
