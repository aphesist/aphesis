/* The painter's programs. The field is the garden of me.aphes.ist and these are its own: tufts of strokes, soft marks,
   a sky, a ground worked out for each pixel, every depth painted small for its focus and laid back up, and a print over
   all of it (brush patches, glow, rays, mist, film, canvas). Their numbers are the garden's. What is added: every colour
   comes from outside (the meadow has a night), the grass can be looked at from above and from below, and there are
   programs for what grows only here: plants, the φ, leaves and stems, sheets of paper, pictures sown in grass, sparks. */
const GLSL = (() => {
  const V3 = `#version 300 es
precision highp float;
uniform vec2 uView; uniform float uSc;
vec4 clip(vec2 p){ return vec4(p.x / uView.x * 2. - 1., 1. - p.y / uView.y * 2., 0., 1.); }
uint ih(uint x){ x ^= x >> 16; x *= 0x7feb352du; x ^= x >> 15; x *= 0x846ca68bu; x ^= x >> 16; return x; }
float rn(uint s, uint k){ return float(ih(s + k * 0x9e3779b9u) >> 8) / 16777216.; }
`;
  const F3 = `#version 300 es
precision highp float;
out vec4 o;
float h(vec2 p){ p = fract(p*vec2(123.34,456.21)); p += dot(p, p+45.32); return fract(p.x*p.y); }
float n2(vec2 p){ vec2 i=floor(p), f=fract(p); vec2 u=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),u.x), mix(h(i+vec2(0,1)),h(i+vec2(1,1)),u.x), u.y); }
`;
  const VS_QUAD = `#version 300 es
void main(){ vec2 q = vec2(float(gl_VertexID & 1), float(gl_VertexID >> 1)); gl_Position = vec4(q * 2. - 1., 0., 1.); }`;
  const VS_FULL = `#version 300 es
out vec2 v; void main(){ vec2 q = vec2(float(gl_VertexID & 1), float(gl_VertexID >> 1)); v = q; gl_Position = vec4(q * 2. - 1., 0., 1.); }`;
  /* moonlight on any colour: what is left of it is its lightness and a little of its hue */
  const MOON = `uniform float uNight; uniform vec3 uMoon[3];
vec3 moon(vec3 c){ if (uNight <= 0.) return c; float l = dot(c, vec3(.299,.587,.114)); vec3 n = l < .5 ? mix(uMoon[0], uMoon[1], l * 2.) : mix(uMoon[1], uMoon[2], l * 2. - 1.); return mix(c, n * .8 + c * vec3(.16,.2,.22), uNight); }
`;

  /* a tuft: up to nine blades, each a quadratic stroke of even width, its colour from how lit the tuft is, its tip
     lighter. aU: where up is on the screen there (0,-1 seen level), and the light a firefly throws on it */
  const VS_BLADE = V3 + `
layout(location=0) in vec4 aA; layout(location=1) in vec4 aB; layout(location=2) in vec4 aS;
uniform float uLw, uFog, uFlat; uniform vec3 uPa[5]; uniform vec3 uSpark;
out vec3 vC; out vec4 vT; out vec2 vD; out float vK;
void main(){
  int b = gl_VertexID / 14, j = gl_VertexID - b * 14, i = j >> 1;
  int n = int(clamp(floor(aA.w / 6.5 + .5), 2., 9.));
  if (b >= n) { gl_Position = vec4(2., 2., 2., 1.); vC = vec3(0.); vT = vec4(0.); vD = vec2(0.); vK = 0.; return; }
  uint s = ih(uint(aS.x) * 9u + uint(b) * 7919u + 1u);
  vec2 U = aS.yz; float ul = length(U); vec2 X = ul > 1e-3 ? vec2(-U.y, U.x) / ul : vec2(cos(aS.x), sin(aS.x));
  vec2 B = aA.xy + vec2((rn(s, 1u) - .5) * aA.w * 1.6, (rn(s, 2u) - .35) * aA.w * uFlat);
  float hp = aB.x * aA.z * (.5 + .65 * rn(s, 3u));
  float a = .14 + (rn(s, 4u) - .5) * .7 + aB.z * (1. + .5 * rn(s, 5u)) + aB.w;
  vec2 T = B + X * sin(a) * hp + U * cos(a) * hp, C = B + X * (sin(a) * hp * .28) + U * (hp * .62);
  float t = float(i) / 6.;
  vec2 P = mix(mix(B, C, t), mix(C, T, t), t), g = mix(C - B, T - C, t) + vec2(1e-5, 0.);
  vec2 nr = normalize(vec2(-g.y, g.x));
  // its own width, near or far, narrowing to a point toward the tip (which only shows on the blades close to the lens)
  float hw = max(uLw, min(.0036 * aA.z, uLw * 3.)) * uSc * .5 * (1. - .4 * t * t), ew = max(hw, .7) + .6, sd = (j & 1) == 0 ? -1. : 1.;
  gl_Position = clip(P * uSc + nr * sd * ew);
  vD = vec2(sd * ew, hw); vK = t;
  float l = (clamp(floor(aB.y * 6. + (rn(s, 6u) - .5) * 1.6), 0., 5.) + .5) / 6.;
  vec3 sp = uSpark * aS.w * (.35 + .65 * t);
  vC = mix(l < .5 ? mix(uPa[0], uPa[1], l * 2.) : mix(uPa[1], uPa[2], l * 2. - 1.), uPa[4], uFog) + sp;
  vT = vec4(mix(mix(uPa[2], uPa[3], l), uPa[4], uFog * .8) + sp, .5 + .4 * l);
}`;
  const FS_BLADE = F3 + `
in vec3 vC; in vec4 vT; in vec2 vD; in float vK;
uniform float uTip;
void main(){
  float d = abs(vD.x), hw = vD.y, tw = hw * .8;
  float a = clamp(min(hw + .5 - d, 2. * hw), 0., 1.);
  float at = uTip * vT.a * smoothstep(.62, .74, vK) * clamp(min(tw + .5 - d, 2. * tw), 0., 1.);
  o = vec4(vT.rgb * at + vC * a * (1. - at), at + a * (1. - at));
}`;
  /* a mark of the pen: a stroke with round ends, or a disc, solid or fading out from its middle */
  const VS_PRIM = V3 + `
layout(location=0) in vec4 aP; layout(location=1) in vec4 aC; layout(location=2) in vec4 aE;
out vec2 vL; flat out vec4 vS; flat out vec4 vC; flat out vec4 vE;
void main(){
  vec2 q = vec2(float(gl_VertexID & 1), float(gl_VertexID >> 1)) * 2. - 1., p;
  vC = aC; vE = aE;
  if (aE.w < .5) {
    vec2 a = aP.xy * uSc, ax = aP.zw * uSc - a; float L = length(ax);
    vec2 u = L > 1e-4 ? ax / L : vec2(1., 0.), n = vec2(-u.y, u.x);
    float hw = aE.x * uSc * .5, ew = max(hw, .7) + .7;
    p = a + ax * .5 + u * q.x * (L * .5 + ew) + n * q.y * ew;
    vL = p - a; vS = vec4(ax, hw, 0.);
  } else {
    vec2 c = aP.xy * uSc; float r = aP.z * uSc, ew = max(r, .7) + .7;
    p = c + q * ew; vL = p - c; vS = vec4(r, 0., 0., 0.);
  }
  gl_Position = clip(p);
}`;
  const FS_PRIM = F3 + `
in vec2 vL; flat in vec4 vS; flat in vec4 vC; flat in vec4 vE;
void main(){
  float a;
  if (vE.w < .5) {
    float h = clamp(dot(vL, vS.xy) / max(dot(vS.xy, vS.xy), 1e-6), 0., 1.), d = length(vL - vS.xy * h);
    a = clamp(min(vS.z + .5 - d, 2. * vS.z), 0., 1.) * vC.a;
  } else {
    float r = vS.x, d = length(vL), t = d / max(r, 1e-4), s = vE.z;
    float pr = s >= .999 ? mix(vC.a, vE.y, min(t, 1.)) : t < s ? mix(vC.a, vE.y, t / max(s, 1e-4)) : mix(vE.y, 0., clamp((t - s) / max(1. - s, 1e-4), 0., 1.));
    a = pr * clamp(r + .5 - d, 0., 1.) * min(1., 3.14 * r * r);
  }
  o = vec4(vC.rgb * a, a * (1. - vE.x * step(.5, vE.w)));   // a disc with an x of its own adds its light instead of covering
}`;
  const VS_LAND = V3 + `layout(location=0) in vec2 aV; layout(location=1) in vec3 aC; out vec3 vC;
void main(){ gl_Position = clip(aV * uSc); vC = aC; }`;
  const FS_LAND = F3 + `in vec3 vC; void main(){ o = vec4(vC, 1.); }`;

  /* a stem, a leaf or a root: a quadratic stroke whose width runs from one end to the other (aE.x: 0 a stem, 1 a leaf,
     widest at its middle), lit on one side, with its rib */
  const VS_RIBBON = V3 + `
layout(location=0) in vec4 aP; layout(location=1) in vec4 aQ; layout(location=2) in vec4 aC; layout(location=3) in vec4 aD; layout(location=4) in vec4 aE;
out vec2 vD; out vec4 vC; out vec4 vR; flat out vec4 vE; out float vK;
void main(){
  float t = float(gl_VertexID >> 1) / 15., sd = (gl_VertexID & 1) == 0 ? -1. : 1.;
  vec2 A = aP.xy, C = aP.zw, B = aQ.xy;
  vec2 P = mix(mix(A, C, t), mix(C, B, t), t), g = mix(C - A, B - C, t) + vec2(1e-5, 0.);
  vec2 nr = normalize(vec2(-g.y, g.x));
  float w = mix(aQ.z, aQ.w, t); if (aE.x > .5) w = aQ.z * pow(max(sin(3.1416 * pow(t, aE.y)), 0.), aE.w > 0. ? aE.w : .8) + .02 * aQ.z;
  float hw = w * uSc * .5, ew = max(hw, .7) + .7;
  gl_Position = clip(P * uSc + nr * sd * ew);
  vD = vec2(sd * ew, hw); vC = mix(aC, vec4(aD.rgb, aC.a), t * step(aE.x, .5) ); vR = aD; vE = aE; vK = t;
}`;
  const FS_RIBBON = F3 + `in vec2 vD; in vec4 vC; in vec4 vR; flat in vec4 vE; in float vK;
void main(){
  float hw = vD.y, d = abs(vD.x), a = clamp(min(hw + .5 - d, 2. * hw), 0., 1.) * vC.a, u = clamp(vD.x / max(hw, .3), -1., 1.);
  vec3 c = vC.rgb;
  if (vE.x > .5) {   // a leaf: one half in the light, the rib, veins running out along it
    float lit = smoothstep(-.25, .3, u * vE.z), vein = .5 + .5 * sin((abs(u) * 5. - vK * 26.) * 1.4), rib = 1. - smoothstep(.0, .09, abs(u) - .02);
    c = mix(vC.rgb, vR.rgb, lit * .75 * (.75 + .25 * vein)); c = mix(c, vR.rgb * 1.12, rib * .7);
  } else c = mix(c, vR.rgb, .5 * smoothstep(.1, 1., u * vE.z) * vR.a);
  o = vec4(c * a, a);
}`;

  /* a plant drawn by hand (assets/flora.webp): a strip that bends with the wind from its foot up */
  const VS_FLORA = V3 + `
layout(location=0) in vec4 aP; layout(location=1) in vec4 aQ; layout(location=2) in vec4 aR; layout(location=3) in vec4 aE;
out vec2 vU; flat out vec4 vE; flat out float vW; out float vT; out vec2 vS;
void main(){
  vW = aE.w; float t = float(gl_VertexID >> 1) / 11., sd = (gl_VertexID & 1) == 0 ? -1. : 1.;
  vec2 U = aP.zw, n = normalize(vec2(-U.y, U.x) + vec2(1e-6, 0.)); float L = length(U);
  float k = aQ.y;                                                  // how far its top is carried aside, in lengths of itself
  vec2 p = aP.xy + U * (t - .5 * k * k * t * t) + n * k * L * t * t, g = U * (1. - k * k * t) + n * 2. * k * L * t;
  vec2 m = normalize(vec2(-g.y, g.x) + vec2(1e-6, 0.));
  vS = p + m * sd * aQ.x; gl_Position = clip(vS * uSc);
  vU = vec2(mix(aR.x, aR.z, aQ.z > 0. ? sd * .5 + .5 : .5 - sd * .5), mix(aR.w, aR.y, t)); vE = vec4(aE.xyz, aQ.w); vT = t;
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
float m(vec2 u, float l){ return textureLod(uM, u, l).a; }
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

  /* a picture sown in grass. Two sowings on one bank: the dark grass that is everywhere (uPass 0), and over it, only where
     the light of the picture fell, the pale blades that make the figure (1): long, pointed, each with a light side and a
     dark one, so that at the edge of a figure one sees them one by one. The wind goes through both */
  const VS_BANK = V3 + `
uniform sampler2D uI, uJ; uniform vec4 uAt, uFit, uFit2; uniform vec3 uGrow, uTwo, uRamp[5]; uniform float uTime, uBlade, uCols, uGain, uCeil, uLoose, uDown, uFlow, uPass, uSharp, uGam;
out vec3 vC; out vec2 vD; out float vK; out float vAl;
float hf(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float nz(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(hf(i), hf(i+vec2(1,0)), f.x), mix(hf(i+vec2(0,1)), hf(i+vec2(1,1)), f.x), f.y); }
// the picture, and more of what is small in it: what it differs by from blurred copies of itself, added back; what is brightest is
// held back a little, so that a face or a shoulder keeps its own shading
float one(sampler2D t, vec4 f, float gain, float down, vec2 p){ vec2 u = (p - f.xy) / f.zw, e = min(u, 1. - u), c = clamp(u, 0., 1.); float ed = min(e.x * max(1., f.z / f.w), e.y), a = textureLod(t, c, .4).r, b = textureLod(t, c, 3.6).r, d = textureLod(t, c, 5.2).r;
  a += ((a - b) * 1.1 + (a - d) * .7) * uSharp * smoothstep(.015, .22, d); a = max((a * gain - down) / (1. - down), 0.); if (a > .56) a = .56 + .44 * (1. - exp((.56 - a) / .5)); return a * smoothstep(.0, .09, ed - .10 * nz(p * .84 / uBlade) + .012); }
float pic(vec2 p){ float a = one(uI, uFit, uGain, uDown, p); if (uTwo.z > 0.) { float b = one(uJ, uFit2, uTwo.x, uTwo.y, p) * uTwo.z; a = mix(a, b, smoothstep(.06, .2, b)); } return a; }
float mass(vec2 p){ vec2 u = (p - uFit.xy) / uFit.zw, v = (p - uFit2.xy) / uFit2.zw; float a = textureLod(uI, clamp(u, 0., 1.), 5.).r * step(0., min(min(u.x, u.y), min(1. - u.x, 1. - u.y))); if (uTwo.z > 0.) a = max(a, textureLod(uJ, clamp(v, 0., 1.), 5.).r * step(0., min(min(v.x, v.y), min(1. - v.x, 1. - v.y)))); return a; }
void main(){
  int col = int(uCols), id = gl_InstanceID, j = gl_VertexID, i = j >> 1; uint s = ih(uint(id) * 31u + 7u + uint(uPass) * 1013u);
  float cx = float(id % col), cy = float(id / col), cell = uAt.z / uCols, t = float(i) / 5.;
  vec2 B = uAt.xy + (vec2(cx, cy * .5) + vec2(rn(s, 1u), rn(s, 2u) * .8) * 1.5 - .25) * cell;
  float gr = nz(B * .16 / uBlade + 4.) * .30 + nz(B.yx * .43 / uBlade) * .22 + rn(s, 3u) * .2, up = clamp(uGrow.x * 1.75 - gr, 0., 1.); up = up * up * (3. - 2. * up);
  float big = mass(B), near = mix(.84, 1.24, clamp((B.y - uAt.y) / uAt.w, 0., 1.)) * (uPass < .5 ? 1.25 : mix(1.3, .82, smoothstep(.06, .36, big))), hp = uBlade * near * (.62 + .75 * rn(s, 4u));
  float w = nz(vec2(B.x * .029 / uBlade - uTime * .42, B.y * .024 / uBlade + uTime * .06)), w2 = nz(vec2(B.x * .11 / uBlade - uTime * .9, B.y * .09 / uBlade));
  float a = .06 + (rn(s, 5u) - .5) * .80 + (w - .42) * 1.25 * uFlow + (w2 - .5) * .4 + (rn(s, 9u) - .5) * uLoose * 2.;
  vec2 dir = vec2(sin(a), -cos(a)), T = B + dir * hp, kb2 = vec2(pic(mix(B, T, .3)), pic(mix(B, T, .72))); float kb = (kb2.x + kb2.y) * .5, on = uPass < .5 ? 1. : smoothstep(.08, .2, max(kb, kb2.y * .8) * uGrow.y + (rn(s, 13u) - .5) * .06);
  if (on * up < .02) { gl_Position = vec4(2., 2., 2., 1.); vC = vec3(0.); vD = vec2(0.); vK = 0.; vAl = 0.; return; }
  up *= mix(.4, 1., on); T = B + dir * hp * up; vec2 C = B + vec2(sin(a) * .28, -.62) * hp * up, P = mix(mix(B, C, t), mix(C, T, t), t), g = mix(C - B, T - C, t) + vec2(1e-5, 0.), nr = normalize(vec2(-g.y, g.x));
  float hw = uBlade * near * mix(.075, .105, uPass) * (.7 + .6 * rn(s, 6u)) * uSc * .5 * (uPass < .5 ? 1. - .62 * t * t : (.55 + 1.25 * t) * (1. - t * t * t * .97)), ew = max(hw, .5) + .6, sd = (j & 1) == 0 ? -1. : 1.;
  P += (vec2(rn(s, 11u), rn(s, 12u)) - .5) * uLoose * uBlade * 1.3;
  gl_Position = clip(P * uSc + nr * sd * ew); vD = vec2(sd * ew, hw); vK = t;
  float jit = rn(s, 7u) - .5, pt = nz(B * .15 / uBlade) - .5, k; vec3 c;
  if (uPass < .5) { c = mix(uRamp[0], uRamp[1], clamp(.42 + pt * .8 + jit * .9, 0., 1.)) * (1. - .45 * smoothstep(.05, .3, kb * uGrow.y)); k = 0.; }
  else {
    // inside the figure the light lies on every part of a blade; at its outer edge a blade is all of one or all of the other
    k = pic(P); k = mix(k, kb, smoothstep(.34, .12, big) * .85) * uGrow.y; k = min(k, uCeil + .25 * k); k = pow(clamp(k, 0., 1.), uGam); k = clamp(k + jit * .24 * (.3 + k), 0., 1.);
    c = k < .28 ? mix(uRamp[1] * 1.1, uRamp[2] * .86, k / .28) : k < .55 ? mix(uRamp[2] * .86, uRamp[2] * 1.12, (k - .28) / .27) : k < .78 ? mix(uRamp[2] * 1.12, uRamp[3], (k - .55) / .23) : mix(uRamp[3], uRamp[4], (k - .78) / .22);
  }
  c *= mix(uPass < .5 ? .55 : .70, 1.12, t); c *= 1. + (w - .47) * .62 * uFlow * (.6 + .3 * k) + jit * .2;   // a wave of wind is a wave of light
  vC = c; vAl = smoothstep(0., .1, up) * uGrow.z;
}`;
  const FS_BANK = F3 + `in vec3 vC; in vec2 vD; in float vK; in float vAl; uniform float uPass;
void main(){ float a = clamp(min(vD.y + .5 - abs(vD.x), 2. * vD.y), 0., 1.) * vAl, u = clamp(vD.x / max(vD.y, .4), -1., 1.); o = vec4(vC * (1. - uPass * .34 * smoothstep(-.1, .7, u) + uPass * .06 * smoothstep(-.2, -.9, u)) * a, a); }`;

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
     green is gone, where it could not the green stayed. uKind: 0 a broad leaf, 1 a petal of the poppy, 2 a leaf whose
     veins run its whole length, 3 a drop of dew. Its own outline and its own veins are the only edge there is */
  const VS_PRINT = V3 + `uniform vec4 uBox; uniform vec3 uPin; uniform float uMore; out vec2 vP;
void main(){ vec2 q = (vec2(float(gl_VertexID & 1), float(gl_VertexID >> 1)) * 2. - 1.) * (uBox.zw + uMore); vP = q;
  vec2 d = uBox.xy + q - uPin.xy; float c = cos(uPin.z), s = sin(uPin.z); gl_Position = clip((uPin.xy + vec2(d.x * c - d.y * s, d.x * s + d.y * c)) * uSc); }`;
  const FS_PRINT = F3 + `
in vec2 vP; uniform sampler2D uI; uniform vec4 uBox, uFit; uniform vec3 uTone[4]; uniform vec3 uVein, uSide; uniform vec3 uFall; uniform vec4 uBack; uniform vec2 uHush[4]; uniform float uKind, uAxis, uK, uGain, uCeil, uSeed, uRest, uA, uHas, uTime, uPx;
float pic(vec2 p, float l){ vec2 u = (p - uFit.xy) / uFit.zw, e = min(u, 1. - u); return min(1., textureLod(uI, clamp(u, 0., 1.), l).r * uGain) * smoothstep(0., .03, min(e.x, e.y)); }
vec3 tone(float k){ return k < .34 ? mix(uTone[0], uTone[1], k / .34) : k < .68 ? mix(uTone[1], uTone[2], (k - .34) / .34) : mix(uTone[2], uTone[3], (k - .68) / .32); }
void main(){
  vec2 b = uBox.zw; float ca = cos(uAxis), sa = sin(uAxis); vec2 a = vec2(vP.x * ca + vP.y * sa, -vP.x * sa + vP.y * ca);   // along: -y is the tip
  float L = b.y, W = b.x, t = clamp(.5 - a.y / (2. * L), 0., 1.), over = abs(a.y) - L, x = a.x, wob = n2(vec2(t * 7. + uSeed, sign(x) * 3.)) - .5, f, d, vein = 0., rib, cell = 0.; float px = uPx;
  if (uKind < .5) {
    f = 2.32 * pow(max(t, 1e-4), .50) * pow(max(1. - t, 1e-4), .75); f = min(1., f * (1. + wob * .10)); float tooth = fract(t * 46. + sign(x) * .3); f -= (.030 * tooth + .012 * n2(vec2(t * 190., 2.))) * smoothstep(.02, .1, t) * smoothstep(0., .1, 1. - t);
    d = abs(x) - f * W; float s = (t * 2. * L - abs(x) * .66 + abs(x) * abs(x) * .55 / W) / (L * .155) + uSeed, q = abs(fract(s) - .5) * L * .155, out1 = abs(x) / (f * W + 1.);
    vein = smoothstep(px * mix(2.1, .9, out1), 0., q - px * .35) * (1. - .55 * out1); rib = smoothstep(px * mix(5.2, 1.1, t), 0., abs(x) - px * .4); cell = q / (L * .0775);
    vec2 g = vec2(s * 3.4, abs(x) / L * 26.); float net = abs(n2(g * 1.5 + uSeed) - .5) * 2.; vein = max(vein, (1. - smoothstep(.0, .13, net)) * .30);
  } else if (uKind < 1.5) {
    float r = clamp(t, 0., 1.), u = x / W; f = .10 * (1. - r) + pow(sin(1.5708 * pow(min(1., r * 1.12), .82)), .80); f *= 1. + .045 * (n2(vec2(r * 5. + uSeed, sign(x) * 2.)) - .5) + .018 * (n2(vec2(r * 19., uSeed + sign(x))) - .5);
    float top = 1. - .20 * pow(abs(u), 2.6) - .05 * n2(vec2(u * 3. + uSeed, 1.)) - .030 * n2(vec2(u * 11., 4.)) - .012 * n2(vec2(u * 34., 7.));
    d = max(abs(x) - f * W, (r - top) * 2. * L); float an = x / (f * W + 1.), fan = abs(fract(an * 15. + n2(vec2(an * 6., r * 3.)) * .8 + uSeed) - .5), cr = n2(vec2(an * 26. + uSeed, r * 5.)) - .5; vein = (1. - smoothstep(.03, .20, fan)) * .5 * smoothstep(0., .3, r); rib = 0.; cell = .5 + cr * 1.1;
  } else if (uKind < 2.5) {
    f = pow(max(sin(3.1416 * pow(t, .86)), 0.), .62) * (1. + wob * .05); d = abs(x) - f * W; float an = x / (f * W + 1.), ln = abs(fract(an * 9.5 + .5) - .5); vein = (1. - smoothstep(.02, .17, ln)) * .6; rib = smoothstep(px * 2.6, 0., abs(x) - px * .5); cell = ln * 2.;
  } else { vec2 e = vP / b; float r = length(e * vec2(1., 1. + .06 * e.y)); r *= 1. + .02 * sin(atan(e.y, e.x) * 3. + uSeed); d = (r - 1.) * min(b.x, b.y); rib = 0.; }
  if (uKind < 2.5) d = max(d, over);
  float al = clamp(.5 - d / 1.2, 0., 1.); if (al < .003) discard;
  if (uKind > 2.5) {   // the drop: a lens. What lies behind it stands on its head in it, and the picture lies inside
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
  float lay = uKind > 1.5 ? .022 : .05; k = mix(k0, lay + (1. - lay) * k + (k0 - uRest) * .45, come * uHas) + back * (1. - .7 * vein) * (1. - .5 * rib);
  vec3 c = tone(clamp(k, 0., 1.)); c = mix(c, uVein, vein * mix(.34, .10, smoothstep(.5, 1., k))); c = mix(c, uTone[2], (vein * .34 + (cell - .5) * .10) * smoothstep(.60, .95, k) * uHas); c = mix(c, uVein, rib * .62); c *= 1. - .20 * smoothstep(0., 1., rib) * step(0., x) * .5;
  float rim = smoothstep(-px * 7., 0., d); c = mix(c, uSide, rim * .5); c *= .93 + .16 * lit;
  // what lives on it has eaten a little of its edge
  if (uKind < .5) { float bs = L / 330., in1 = -d / bs, bite = n2(vP * .045 / bs + uSeed * 7.), eat = smoothstep(.70, .73, bite) * smoothstep(30., 12., in1); al *= 1. - eat; c = mix(c, uSide * .7, smoothstep(.63, .70, bite) * smoothstep(38., 14., in1) * .8); }
  o = vec4(c * al, al) * uA;
}`;

  /* the sky: the gradient up from the horizon, broad level clouds, the sun lost in the mist, a band of mist on the
     horizon. The colours: uK the gradient, uCc the clouds, uS the sun's four stops, uM the mist */
  /* a leaf seen from near by, from its stalk to its tip (forum, music): uBox where it leaves the stem, how long, half as wide;
     uHow: how it is turned, how far its stalk comes up from below and its tip hangs, how strong its shadow is. Its edge is
     whole but for what has been eaten of it. uGlow: a light under it, from the stalk's end, how far, how bright */
  const VS_LEAF = V3 + `uniform vec4 uBox, uHow; uniform float uPx; out vec2 vP;
void main(){ vec2 q = vec2(float(gl_VertexID & 1), float(gl_VertexID >> 1)); float pad = 34. * uPx, more = abs(uHow.y) + abs(uHow.z); vP = vec2(mix(-pad, uBox.z + pad, q.x), mix(-1., 1., q.y) * (uBox.w + pad + more)); float c = cos(uHow.x), s = sin(uHow.x); gl_Position = clip((uBox.xy + vec2(vP.x * c - vP.y * s, vP.x * s + vP.y * c)) * uSc); }`;
  const FS_LEAF = F3 + `
in vec2 vP; uniform vec4 uBox, uHow, uGlow, uKind; uniform vec3 uTone[4]; uniform vec3 uVein, uDry, uGlowC; uniform float uPx, uSeed, uRest, uA, uNight;
vec3 tone(float k){ return k < .34 ? mix(uTone[0], uTone[1], k / .34) : k < .68 ? mix(uTone[1], uTone[2], (k - .34) / .34) : mix(uTone[2], uTone[3], (k - .68) / .32); }
float form(float t, float sd){ float u = clamp((t - .035) / .965, 0., 1.), w = uKind.x * sqrt(u), f = w / pow(1. + w * w * w * w, .25) * pow(max(0., 1. - pow(u, uKind.y)), 1.15); return f * (1. + .07 * (n2(vec2(t * 6. + uSeed, sd * 3.)) - .5) + .020 * (n2(vec2(t * 33., uSeed + sd)) - .5)); }
float outline(vec2 p, out float y, out float t){
  t = p.x / uBox.z; float a = 1. - smoothstep(0., .17, t), b = max(0., (t - .68) / .32); y = p.y - uHow.y * a * a - uHow.z * b * b; float sd = y < 0. ? -1. : 1., W = uBox.w, f = form(t, sd), g = (form(t + .004, sd) - form(t - .004, sd)) * W / (.008 * uBox.z), stalk = uPx * mix(3.0, 2.0, clamp(t / .06, 0., 1.));
  return max((abs(y) - max(f * W, t < .10 ? stalk : 0.)) / sqrt(1. + g * g), max(-p.x - stalk, p.x - uBox.z));
}
float eaten(vec2 p){
  float d = 1e3; for (int i = 0; i < 3; i++) { float fi = float(i), sd = h(vec2(uSeed * 1.7, fi + .3)) < .5 ? -1. : 1., tb = mix(.17, .94, h(vec2(uSeed + 3.1, fi + .7))), r = uPx * uKind.z * mix(3.5, 10., h(vec2(uSeed + 5.3, fi + .1))); if (fi > uKind.z * 3.5 - 1.) break; vec2 c = vec2(tb * uBox.z, sd * uBox.w * form(tb, sd));
    for (int j = 0; j < 3; j++) { float fj = float(j) - 1.; d = min(d, length(p - c - vec2(fj * r * 1.2, -sd * r * .30 * (1. - abs(fj)))) - r * (1. - .28 * abs(fj) * h(vec2(fj, uSeed)))); } }
  for (int i = 0; i < 2; i++) { float fi = float(i), sd = h(vec2(uSeed + 8.2, fi)) < .5 ? -1. : 1., tb = mix(.30, .90, h(vec2(uSeed + 9.4, fi))); vec2 c = vec2(tb * uBox.z, sd * uBox.w * form(tb, sd) * .74), e = p - c; float w = atan(e.y, e.x); d = min(d, length(e * vec2(.82, 1.15)) - uPx * uKind.z * mix(2.2, 4.6, h(vec2(uSeed + 2.6, fi))) * (1. + .22 * sin(w * 2. + uSeed) + .12 * sin(w * 3. + fi))); }
  return d;
}
void main(){
  float y, t, y2, t2, d = outline(vP, y, t), W = uBox.w, c0 = cos(uHow.x), s0 = sin(uHow.x), sd = y < 0. ? -1. : 1., ax = abs(y); vec2 li = vec2(-.35 * c0 - .94 * s0, .35 * s0 - .94 * c0), so = vec2(4. * c0 + 13. * s0, -4. * s0 + 13. * c0) * uPx;
  float sh = uHow.w * .46 * smoothstep(17. * uPx, -9. * uPx, outline(vP - so, y2, t2)), bite = uKind.z > 0. ? eaten(vec2(vP.x, y)) : 1e3, d1 = max(d, -bite), al = clamp(.5 - d1, 0., 1.);
  if (al + sh < .003) discard; vec3 c = vec3(0.);
  if (al > 0.) {
    float up = sd * li.y, fw = max(form(t, sd) * W, 1.), r = ax / fw, sp = uKind.w * uPx, s = (vP.x - ax * 1.05 - ax * ax * .45 / W) / sp + uSeed, u = fract(s), q = abs(u - .5) * sp * .66, body = smoothstep(.02, .07, t);
    float vein = (1. - smoothstep(.1 * uPx, mix(1.7, .9, r) * uPx, q)) * mix(1., .35, r) * body, rk = mix(2.7, .7, t) * uPx, rib = 1. - smoothstep(rk - .5 * uPx, rk + .7 * uPx, ax);
    vec2 a = vec2(s * 5.3, ax / (6.5 * uPx) + 7. * sd); float net = (1. - smoothstep(.0, .16, abs(n2(a) - .5))) * .5 + (1. - smoothstep(.0, .14, abs(n2(a * 2.3 + 5.) - .5))) * .5;
    // each field between two veins is a little cushion; the half turned to the light is lighter, and shines where it curves
    float k = uRest + up * .075 * smoothstep(0., .3, r) + .055 * sin(u * 6.2832) * body * (1. - .5 * r) + (n2(vP * vec2(.012, .05) / uPx + uSeed) - .5) * .11 + (t - .5) * .06;
    k += .13 * exp(-pow((r - .52) / .26, 2.)) * smoothstep(-.2, .8, up) * (.35 + .65 * n2(vec2(t * 5. + uSeed * 2., 1.))) - .16 * exp(-ax / (4.5 * uPx)) * step(0., -up) - .07 * smoothstep(.6, 1., r) * smoothstep(.3, -.3, up);
    c = tone(clamp(k, 0., 1.)); c = mix(c, uVein, net * .07 * body); c = mix(c, uVein, vein * .36); c = mix(c, uVein, rib * .72); c *= 1. - .26 * (1. - smoothstep(0., 1.5 * uPx, abs(ax - rk - .9 * uPx))) * step(0., -up) * body;
    float rim = smoothstep(-2.6 * uPx, -.7 * uPx, d1); c = mix(c, uTone[3], rim * .62 * smoothstep(0., .5, up)); c = mix(c, uTone[0], smoothstep(-6. * uPx, 0., d1) * .42 * smoothstep(.1, -.4, up)); c = mix(c, uDry, smoothstep(2.6 * uPx, .4 * uPx, bite) * .8);
    if (uGlow.w > 0.) { vec2 e = (vec2(vP.x, y) - uGlow.xy) / uGlow.z; c += uGlowC * uGlow.w * exp(-dot(e, e) * 1.6) * (1. - .7 * max(vein, rib)) * (1. - .35 * net); }
  }
  o = vec4(c * al + vec3(.02, .07, .03) * (1. - .6 * uNight) * sh * (1. - al), al + sh * (1. - al)) * uA;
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
uniform vec4 uB, uT; uniform vec3 uRow; out vec3 vN; out vec4 vU;
vec3 at(float w, float v){
  float s = min(v / .72, 1.), t = max(0., (v - .72) / .28), r, y;
  if (s < .52) { float b = s / .52 * 1.5708; r = .445 * pow(max(sin(b), 0.), .94); y = .45 * (1. - cos(b)); } else { float e = (s - .52) / .48; r = .445 - .085 * e * e * (3. - 2. * e) + .012 * e * e * e * e; y = .45 + .42 * e; }
  float th = 2.75 * t; r += .098 * (1. - cos(th)); y += .098 * sin(th); w *= mix(1., sqrt(max(0., 1. - pow(t, 1.7))) * .92, smoothstep(0., .22, t));
  float a = (uRow.x + .5 + w) * 1.0471976 + uT.z; r *= 1. + .022 * sin(a * 3. + uT.w) + .030 * cos(a * 2. + uT.w * 3.) * s; return vec3(r * sin(a), y, r * cos(a));
}
vec3 turned(vec3 p){ float c = cos(uT.y), s = sin(uT.y); p = vec3(p.x, p.y * c - p.z * s, p.z * c + p.y * s); c = cos(uT.x); s = sin(uT.x); return vec3(p.x * c + p.y * s, p.y * c - p.x * s, p.z); }
void main(){
  float w = float(gl_VertexID >> 1) / 8. - .5, v = clamp((float(gl_InstanceID) + uRow.y + float(gl_VertexID & 1)) / 25., .004, .999), e = .012;
  vec3 p = at(w, v), dw = at(w + e, v) - at(w - e, v), dv = at(w, min(v + e, .9995)) - at(w, max(v - e, .001)); vec3 n = cross(dv, dw);
  vN = turned(normalize(n + vec3(0., -1e-7, 0.))); vU = vec4(w, max(0., (v - .72) / .28), p.y, atan(p.x, p.z)); gl_Position = clip((uB.xy + uB.z * turned(p).xy) * uSc);
}`;
  const FS_BELL = F3 + MOON + `
in vec3 vN; in vec4 vU; uniform vec4 uB, uT; uniform vec3 uRow; uniform vec4 uL; uniform vec3 uLamp, uIn, uFogC; uniform float uFace, uGlow, uFog;
void main(){
  vec3 n = normalize(vN), l = normalize(uL.xyz); float f = n.z, fw = max(fwidth(vN.z), 1e-3), a = uFace > 0. ? clamp(f / fw + .5, 0., 1.) : uFace < 0. ? clamp(.5 - f / fw, 0., 1.) : 1.; bool in_ = f < 0.; if (in_) n = -n;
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
  /* inside a daisy that has shut (gate): two rings of rays with the light outside them, their feet round the edge of the page
     and their tips together over one's head. Where two lie over one another less light comes through. uC the place they meet at and
     how large a pixel of the drawing is; uHow how far they are open, how tight they are held, how much of what is outside can be seen;
     uTyped how many of the rays have been touched; uFly a light in here with one; uK the light outside, near the sun and away from
     it, a ray, its foot, and the blush of its tip */
  const FS_DAISY = F3 + `
uniform vec2 uRes, uSun, uPage; uniform vec3 uC; uniform vec4 uHow; uniform vec4 uFly; uniform vec3 uK[5]; uniform vec3 uFlyC; uniform float uPx, uA, uTime, uTyped, uNight; uniform vec4 uEye, uGaze; uniform vec3 uBoil; uniform vec3 uGold[3];
const float N = 13., TAU = 6.2831853;
// what stands out there in the light, seen as a shadow on the rays: grass, and a dandelion that has gone to seed
float outside(vec2 g){
  float sh = 0., u = uC.z, up = (uPage.y - g.y) / uPage.y; for (int i = 0; i < 9; i++) { float f = float(i), len = .42 + .80 * h(vec2(f, 5.)), x = uPage.x * (f + .1 + .8 * h(vec2(f, 1.))) / 9. + (h(vec2(f, 3.)) - .5) * up * up * uPage.y * .8 + (sin(uTime * .8 + f * 1.7) * 8. + sin(uTime * .31 + f) * 18.) * up * up, w = (7. + 15. * h(vec2(f, 7.))) * u * pow(clamp(1. - up / len, 0., 1.), .6), s = (4. + 20. * h(vec2(f, 9.))) * u; sh = max(sh, smoothstep(w + s, w - s, abs(g.x - x)) * step(up, len) * (1. - .5 * s / (24. * u))); }
  vec2 c = vec2(uPage.x * .155 + sin(uTime * .5) * 7. * u, uPage.y * .36 + sin(uTime * .37) * 3. * u), d = g - c; float r = length(d) / (92. * u), a = atan(d.y, d.x), hair = .5 + .5 * sin(a * 46. + sin(a * 7.) * 2.); sh = max(sh, smoothstep(1.06, .90, r) * (.26 + .30 * hair * smoothstep(.2, .9, r)) + smoothstep(.15, .07, r) * .6);
  float st = g.x - c.x + (g.y - c.y) * .10 + 14. * u * sin((g.y - c.y) / uPage.y * 2.6); return max(sh, smoothstep(5.5 * u, 2. * u, abs(st)) * step(c.y, g.y) * .75);
}
void main(){
  vec2 g = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y) / uPx, q = (g - uC.xy) / uC.z; float r = length(q), a = atan(q.y, q.x), open = uHow.x, px = uPx * uC.z;
  vec2 sd = (g - uSun) / vec2(uPage.x * .46, uPage.y * .62); float sun = exp(-dot(sd, sd)), li = mix(.74, 1.03, sun) * (1. - .34 * outside(g + 5. * vec2(n2(g * .02), n2(g * .02 + 7.))) * mix(1., .45, uNight)) * (1. - .20 * smoothstep(480., 960., r));
  vec2 gq = q + vec2(0., 135. * uHow.w); vec3 c = mix(uK[1], uK[0], clamp(pow(sun, 1. + 1.6 * uHow.w * uNight) * 1.1 + exp(-dot(gq, gq) / (30000. - 13000. * uHow.w)) * .8, 0., 1.)); float al = uHow.z, lid = 0.;
  for (int w = 0; w < 2; w++) for (int j = 0; j < 13; j++) {
    float fw = float(w), id = float(j) + fw * 40., h1 = h(vec2(id, 11.)), h2 = h(vec2(id, 23.)), h3 = h(vec2(id, 37.)), h4 = h(vec2(id, 53.)), th = (float(j) + fw * .5 + (h1 - .5) * .34) / N * TAU + .11, rank = mod(float(j) * 5. + 3., N), hit = fw > .5 ? clamp(uTyped - rank, 0., 1.) : 0.;
    float da = mod(a - th - (.46 * exp(-r / 170.) + .05) * (1. - min(open, 1.)) + 3.14159, TAU) - 3.14159; if (abs(da) > 1.5) continue;
    vec2 e = vec2(cos(th), sin(th)), hb = vec2(e.x > 0. ? uPage.x - uC.x : uC.x, e.y > 0. ? uPage.y - uC.y : uC.y) / uC.z; float edge = min(hb.x / max(abs(e.x), 1e-3), hb.y / max(abs(e.y), 1e-3)), tip = mix(mix(4. + 92. * h2, 26. + 118. * h2, fw) + 46. * hit - 34. * uHow.y, edge * (.93 + .14 * h2) + 300. * max(0., open - 1.), min(open, 1.));
    float along = r * cos(da), across = r * sin(da) + 12. * sin(along / 160. + h4 * 6.28) * smoothstep(40., 260., along), L = along - tip; if (L < -1.) continue;
    float W = (60. + 15. * h3) * sqrt(1. + r * r / 155000.) * (1. + .22 * open) * (1. + .06 * uHow.y); L -= 9. * (1. - abs(cos(across / W * 4.4))) * smoothstep(70., 0., L); W *= pow(clamp(L / 105., 0., 1.), .44) * (1. - .06 * smoothstep(100., 420., L)); float d = abs(across) - W;
    c *= 1. - .17 * exp(-max(d, 0.) / 9.) * smoothstep(-2., 40., L); float k = clamp(.5 - d * px / 1.3, 0., 1.); if (k <= 0.) continue;
    float v = clamp(across / max(W, 1.), -1., 1.), fold = .050 * cos(v * 7.4 + h1) - .055 * v * (h3 > .5 ? 1. : -1.), fib = n2(vec2(v * 21. + id * 3., along / 90.)) - .5, vn = abs(fract(v * 3.2 + .5 + .10 * n2(vec2(along / 80., id))) - .5), vein = (1. - smoothstep(.015, .10, vn)) * (1. - .8 * v * v) * smoothstep(0., 60., L);
    vec3 t = mix(uK[2], uK[3], smoothstep(230., 820., along + 90. * (h3 - .5)) * .92); t = mix(t, uK[4], smoothstep(190., 0., L) * (.10 + .75 * h4 * h4) * (.30 + .70 * v * v));
    float own = li * mix(1., .80, min(lid, 3.) / 3.) * (.96 + .08 * h2) + fold + fib * .055 - vein * .060 + hit * .13; vec3 b = mix(c * t * .94, t * own, .74); b *= 1. - .16 * smoothstep(-5., 0., d) * step(.5, lid); b += (uK[0] - b) * .34 * smoothstep(3.4, .6, abs(d + 2.4)) * (1. - .55 * uNight) * smoothstep(0., 30., L);
    c = mix(c, b, k); al = max(al, k); lid += k;
  }
  // the eye: two rays that lie across one another and draw apart, and behind them another daisy, looking in: its disc is the
  // iris, and in the middle of it, where the florets have not opened, it is dark. uEye how far up the upper one is drawn and how far
  // down the lower (in 24ths of the eye's box, as all of this), how much of it is there, how wide the dark is; uGaze where the disc is,
  // and the dark in it; uBoil the held drawing, how large a 24th is, how strongly it glows
  if (uEye.z > .001) {
    vec2 p = q / uBoil.y, wb = vec2(n2(vec2(p.x * .55, 3. + uBoil.x)), n2(vec2(p.x * .55 + 9., 5. + uBoil.x))) - .5; float ax = abs(p.x), mid = 1. - p.x * p.x / 60.8, past = max(0., ax - 7.8), out_ = .47 * past + .5 * (1. - exp(-past / 1.2)), up = ax < 7.8 ? uEye.x * mid : out_, lo = ax < 7.8 ? uEye.y * mid : -out_, gone = 1. - uEye.z; up += wb.x * .34 - gone * 6. + .05 * p.x; lo += wb.y * .34 + gone * 6. + .05 * p.x;
    float turn = smoothstep(6.2, 9.6, ax), slope = mix(abs(uEye.x) * ax / 30.4, .47, turn), sl2 = mix(abs(uEye.y) * ax / 30.4, .47, turn), dU = (p.y - up) / sqrt(1. + slope * slope), dL = (lo - p.y) / sqrt(1. + sl2 * sl2), pu = px * uBoil.y;
    if (dU > -.2 && dL > -.2 && ax < 8.2) {
      vec2 e = p - uGaze.xy; float er = length(e), ea = atan(e.y, e.x), R = 3.35; float kn = ea / TAU * 19. + .3 * sin(ea * 3.), kf = fract(kn) - .5, kf2 = fract(kn + .5) - .5, len = smoothstep(R * .9, R * 1.6, er);
      float s1 = 1. - smoothstep(.36, .50, abs(kf)), s2 = 1. - smoothstep(.36, .5, abs(kf2)), wv = .90 + .10 * cos(kf * 19.) - .07 * (1. - s1); vec3 w = uK[2] * wv * mix(.66, .92, len) * (.93 + .10 * h(vec2(floor(kn), 4.))); w = mix(w, w * vec3(.90, .96, .80), .5 * (1. - s1) * s2);
      if (er < R * 1.06) {
        const float C = .353; float n0 = floor(er * er / (C * C)), best = 9., bn = 0.; vec2 bv = vec2(0.); for (int i = -20; i <= 20; i++) { float n = n0 + float(i); if (n < 0. || n > 90.) continue; float t = n * 2.3999632 + .4, rn = C * sqrt(n + .3); vec2 dv = e - rn * vec2(cos(t), sin(t)); float dd = dot(dv, dv); if (dd < best) { best = dd; bn = n; bv = dv; } }
        float d1 = sqrt(best) / C, rn = C * sqrt(bn + .3), t = bn * 2.3999632 + .4; vec2 fc = rn * vec2(cos(t), sin(t)); float bulge = clamp(1. - d1 * d1 * 1.15, 0., 1.), lit = .60 + .30 * bulge + .34 * dot(bv / C, vec2(.55, -.72)), dark = smoothstep(uEye.w + .22, uEye.w - .22, length(fc - uGaze.zw) + (h(vec2(bn, 8.)) - .5) * .42), openF = smoothstep(.45, .85, rn / R);
        vec3 f = mix(uGold[1], uGold[0], openF) * (lit + .06 * h(vec2(bn, 2.))); f *= 1. - .55 * openF * smoothstep(.34, .12, d1); f = mix(f, uGold[2] * (.5 + 1.0 * bulge), dark * .94); f += uFlyC * uBoil.z * (1. - .86 * dark) * (.35 + .65 * bulge) * (.6 + .4 * h(vec2(bn, 5.)));
        w *= 1. - .34 * exp(-max(er - R, 0.) / .30); w = mix(w, f, clamp((R - er + .12 * sin(ea * 26.)) * pu / 1.2, 0., 1.));
      } else w *= 1. - .34 * exp(-(er - R) / .30);
      w += uFlyC * uBoil.z * .34 * exp(-max(0., er - R) / 1.6) * step(R, er);
      w *= 1. - .62 * exp(-max(dU, 0.) / .62) - .30 * exp(-max(dL, 0.) / .40); w *= 1. - .22 * smoothstep(5., 8., ax); c = mix(c, w, uEye.z * smoothstep(-.2, 0., min(dU, dL))); al = max(al, uEye.z);
    }
    // the lids are rays like the others: the lower one first
    for (int i = 0; i < 2; i++) {
      float d0 = i == 0 ? -dL : -dU, T = (i == 0 ? 3.9 : 4.7) * sqrt(max(0., 1. - pow(ax / 12.6, 2.6))), dd = max(-d0, d0 - T), seed = i == 0 ? 71. : 73.; if (T <= 0.) continue;
      c *= 1. - uEye.z * .26 * exp(-max(dd, 0.) / .55) * step(T * .5, d0); float k = clamp(.5 - dd * pu / 1.3, 0., 1.) * uEye.z; if (k <= 0.) continue;
      float v = clamp(d0 / T, 0., 1.) * 2. - 1., al2 = p.x * (i == 0 ? -1. : 1.) + 12.6, fib = n2(vec2(v * 19. + seed, al2 * .30)) - .5, vf = abs(fract(v * 3.1 + .5 + .1 * n2(vec2(al2 * .4, seed))) - .5), vein = (1. - smoothstep(.015, .10, vf)) * (1. - .8 * v * v), curl = smoothstep(-.55, -1., v);
      vec3 t = mix(uK[2], uK[3], smoothstep(15., 0., al2) * .55); t = mix(t, uK[4], smoothstep(17., 25., al2) * .55 * (.4 + .6 * v * v)); float own = li * .93 + .06 * cos(v * 5.2) + fib * .055 - vein * .06 + curl * .07 - (i == 0 ? .05 : 0.);
      vec3 b = mix(c * t * .94, t * own, .88); b += (uK[0] - b) * .42 * smoothstep(.15, .02, abs(dd + .11)) * (1. - .5 * uNight); b += uFlyC * uBoil.z * .30 * smoothstep(1.6, 0., d0) * max(mid, 0.); c = mix(c, b, k); al = max(al, k);
    }
  }
  c += (uK[4] * .30 + vec3(.20, .15, .0)) * exp(-(uPage.y - g.y) / (150. * uC.z)) * (1. - uNight) * .34 * min(1., lid);   // the gold below throws some of its colour up
  if (uFly.w > 0.) { float f = length(g - uFly.xy) / uFly.z; c += uFlyC * uFly.w * exp(-f * f * 1.5) * min(1., lid) * (.45 + .75 * dot(c, vec3(1.))); }
  o = vec4(c * al, al) * uA;
}`;
  const FS_SKY = F3 + `
uniform vec2 uRes, uHz, uN, uSun; uniform float uUp, uF, uRoll, uSunR; uniform vec4 uCl[12]; uniform vec3 uK[5]; uniform vec4 uCc; uniform vec4 uS[4]; uniform vec4 uM; uniform vec4 uDisc; uniform vec3 uDiscC;
void main(){
  vec2 p = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y);
  float t = clamp(dot(p - uHz, uN) / uUp, 0., 1.);
  vec3 c = t < .1 ? mix(uK[0], uK[1], t / .1) : t < .3 ? mix(uK[1], uK[2], (t - .1) / .2) : t < .6 ? mix(uK[2], uK[3], (t - .3) / .3) : mix(uK[3], uK[4], (t - .6) / .4);
  float cr = cos(uRoll), sr = sin(uRoll);
  if (uDisc.w > 0.) {   // the moon itself, before the haze in front of it
    vec2 d = (p - uDisc.xy) / uDisc.z; float r = length(d), m = smoothstep(1.03, .95, r), sea = n2(d * 2.1 + 4.) * .6 + n2(d * 5. + 1.) * .4;
    c = mix(c, uDiscC * (1. - .2 * smoothstep(.42, .7, sea)) * (1. - .16 * r * r), m * uDisc.w);
  }
  for (int i = 0; i < 12; i++) {
    vec4 k = uCl[i];
    if (k.z <= 0.) continue;
    vec2 d = p - k.xy, g = vec2(d.x * cr + d.y * sr, (-d.x * sr + d.y * cr) * k.z / k.w);
    c = mix(c, uCc.rgb, uCc.a * max(0., 1. - length(g) / k.z));
  }
  if (uSunR > 0.) {
    // over the moon its own light is even: the hottest part of a sun would be a second, whiter spot on it
    float s = max(length(p - uSun), uDisc.z * 1.05 * step(.001, uDisc.w) * uDisc.w) / uSunR; vec4 a;
    if (s < .05) a = mix(uS[0], uS[1], s / .05);
    else if (s < .16) a = mix(uS[1], uS[2], (s - .05) / .11);
    else if (s < .45) a = mix(uS[2], uS[3], (s - .16) / .29);
    else a = mix(uS[3], vec4(uS[3].rgb, 0.), clamp((s - .45) / .55, 0., 1.));
    c = mix(c, a.rgb, a.a);
  }
  float u = (dot(p - uHz, uN) / uF + .05) / .21;
  c = mix(c, uM.rgb, u < 0. || u > 1. ? 0. : u < .3 ? uM.a * u / .3 : uM.a * (1. - (u - .3) / .7));
  // the disc has a clean edge: the brush would make steps of it
  o = vec4(c, 1. - uDisc.w * smoothstep(1.16, 1.08, length(p - uDisc.xy) / max(uDisc.z, 1e-3)));
}`;
  /* the near ground, worked out for each pixel: where its ray first meets the ground (traced over a small map of the
     land's height, bumps and all, which matter to a camera a hand above them), and how far off that is, coloured as the
     land bands are. Only nearer than uMax, fading out toward it, where the far bands take over */
  const FS_GROUND = F3 + `uniform vec2 uRes, uC, uRot; uniform float uF, uMax; uniform vec3 uFw, uRt, uUp, uCam, uHm; uniform sampler2D uG; uniform vec3 uPa[5]; uniform vec3 uFarC; uniform vec2 uFg; uniform vec4 uHole; uniform vec3 uEarth;
float hgt(vec2 p){ return texture(uG, (p - uHm.xy) / uHm.z).r; }
void main(){
  vec2 q = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y) - uC;
  vec2 c = vec2(q.x * uRot.x + q.y * uRot.y, -q.x * uRot.y + q.y * uRot.x) / uF;
  vec3 d = uFw + uRt * c.x - uUp * c.y;
  if (d.y > .02) discard;
  float sp = 0., fp = uCam.y - hgt(uCam.xz), t = -1.;
  for (int i = 1; i <= 44; i++) {
    float s = .03 * pow(uMax / .03, float(i) / 44.);
    vec3 p = uCam + d * s;
    float f = p.y - hgt(p.xz);
    if (f < 0.) { t = sp + (s - sp) * fp / (fp - f); break; }
    sp = s; fp = f;
  }
  if (t <= 0. || t >= uMax) discard;
  vec3 b = t < 6. ? mix(uPa[0], uPa[1], t / 6.) : mix(uPa[1], uFarC, clamp((t - 6.) / 20., 0., 1.));
  if (uHole.w > 0.) {   // the burrow: bare earth trodden round it, then nothing
    vec3 w = uCam + d * t; float r = length(w.xz - uHole.xy), n = n2(w.xz * 90.) * .6 + n2(w.xz * 260.) * .4;
    vec3 e = uEarth * (.55 + .75 * n); b = mix(b, e, uHole.w * smoothstep(uHole.z * 2.3, uHole.z * 1.15, r + (n - .5) * uHole.z * .5));
    b = mix(b, uEarth * .07, uHole.w * smoothstep(uHole.z * 1.06, uHole.z * .8, r + (n - .5) * uHole.z * .22));
  }
  vec3 col = mix(b, uPa[4], uFg.x * (1. - exp(-t / uFg.y)));
  float a = smoothstep(uMax, uMax * .75, t);
  o = vec4(col * a, a);
}`;
  /* mist lying over the far meadow where it meets the sky */
  const FS_GRAD = F3 + `uniform vec2 uRes; uniform float uY0, uY1; uniform vec4 uM;
void main(){
  float t = (uRes.y - gl_FragCoord.y - uY0) / (uY1 - uY0), a = t < 0. || t > 1. ? 0. : t < .45 ? uM.a * t / .45 : uM.a * (1. - (t - .45) / .55);
  o = vec4(uM.rgb * a, a);
}`;
  /* a slice painted small, laid back up where it belongs, with a cubic B-spline (four bilinear taps): a soft, round blur */
  const VS_BLIT = `#version 300 es
uniform vec2 uView; uniform vec4 uQ; out vec2 v;
void main(){ vec2 q = vec2(float(gl_VertexID & 1), float(gl_VertexID >> 1)); v = q;
  vec2 p = vec2(mix(uQ.x, uQ.z, q.x), mix(uQ.w, uQ.y, q.y));
  gl_Position = vec4(p.x / uView.x * 2. - 1., 1. - p.y / uView.y * 2., 0., 1.); }`;
  const FS_BLIT = `#version 300 es
precision highp float; out vec4 o; uniform sampler2D uT; uniform vec4 uR; in vec2 v;
void main(){
  vec2 ts = vec2(textureSize(uT, 0)), lo = vec2(.5), hi = uR.zw * ts - .5;
  vec2 p = mix(uR.xy, uR.zw, v) * ts - .5, i = floor(p), f = p - i, f2 = f * f, f3 = f2 * f;
  vec2 w0 = (1. - 3. * f + 3. * f2 - f3) / 6., w1 = (4. - 6. * f2 + 3. * f3) / 6., w2 = (1. + 3. * f + 3. * f2 - 3. * f3) / 6., w3 = f3 / 6.;
  vec2 g0 = w0 + w1, g1 = w2 + w3;
  vec2 h0 = clamp(i - .5 + w1 / g0, lo, hi) / ts, h1 = clamp(i + 1.5 + w3 / g1, lo, hi) / ts;
  o = (g0.y * (g0.x * texture(uT, vec2(h0.x, h0.y)) + g1.x * texture(uT, vec2(h1.x, h0.y)))
    + g1.y * (g0.x * texture(uT, vec2(h0.x, h1.y)) + g1.x * texture(uT, vec2(h1.x, h1.y))));
}`;
  /* the painting and its details averaged into a small light buffer, for the glow, the rays and the veil */
  const FS_LIGHT = F3 + `in vec2 v; uniform sampler2D uS, uD; uniform vec2 uTex;
void main(){
  vec3 a = vec3(0.);
  for (int j=0;j<4;j++) for (int i=0;i<4;i++){
    vec2 q = (vec2(float(i), float(j))-1.5)*uTex*2.5;
    vec4 d = texture(uD, v+q); a += texture(uS, v+q).rgb * (1. - d.a) + d.rgb;
  }
  o = vec4(a/16., 1.);
}`;
  /* the print */
  const FS_MAIN = F3 + `in vec2 v;
uniform sampler2D uS, uD, uB, uV;
uniform vec2 uTex, uRes, uSun;
uniform float uSeed, uK, uExp, uRays, uTime, uIdle, uHz, uNight, uBlur;
uniform vec3 uGlowC, uMistC, uWashC, uShadeC, uLift; uniform vec4 uGl; uniform float uMistA, uMote;
void main(){
  vec2 p = v;
  // brush patches: a smooth Kuwahara (four quadrants, weighted by how even each is)
  vec3 m0=vec3(0.), m1=vec3(0.), m2=vec3(0.), m3=vec3(0.), q0=vec3(0.), q1=vec3(0.), q2=vec3(0.), q3=vec3(0.);
  vec2 w = (vec2(n2(p*uRes*0.02), n2(p*uRes*0.02+7.3))-0.5)*uTex*1.5;
  for (int j=0;j<4;j++) for (int i=0;i<4;i++){
    vec2 q = vec2(float(i), float(j))*uTex*uK;
    vec3 a = texture(uS, p+w+vec2(-q.x,-q.y)).rgb; m0+=a; q0+=a*a;
    vec3 b = texture(uS, p+w+vec2( q.x,-q.y)).rgb; m1+=b; q1+=b*b;
    vec3 c = texture(uS, p+w+vec2(-q.x, q.y)).rgb; m2+=c; q2+=c*c;
    vec3 d = texture(uS, p+w+vec2( q.x, q.y)).rgb; m3+=d; q3+=d*d;
  }
  m0/=16.; m1/=16.; m2/=16.; m3/=16.;
  // by night everything is darker, and as even as it looks there: the patches are weighed against that
  float s0=dot(q0/16.-m0*m0,vec3(1.))*uGl.w, s1=dot(q1/16.-m1*m1,vec3(1.))*uGl.w, s2=dot(q2/16.-m2*m2,vec3(1.))*uGl.w, s3=dot(q3/16.-m3*m3,vec3(1.))*uGl.w;
  float w0=1./(1.+pow(s0*900.,4.)), w1=1./(1.+pow(s1*900.,4.)), w2=1./(1.+pow(s2*900.,4.)), w3=1./(1.+pow(s3*900.,4.));
  vec3 col = (m0*w0+m1*w1+m2*w2+m3*w3)/(w0+w1+w2+w3);
  // what came to the painting already painted (the φ, a plant in focus) shows as a hole in its alpha: no second brush there
  vec4 c0 = texture(uS, p), c1 = texture(uS, p + uTex*vec2(.75,.35)), c2 = texture(uS, p + uTex*vec2(-.35,.75)), c3 = texture(uS, p + uTex*vec2(-.75,-.35)), c4 = texture(uS, p + uTex*vec2(.35,-.75));
  vec4 fine = c0*.36 + (c1+c2+c3+c4)*.16; col = mix(col, fine.rgb, smoothstep(.02, .45, 1. - fine.a));
  // the details, laid on after the brush, their edges dragged a little like dry paint
  vec2 dd = (vec2(n2(p*uRes*0.5), n2(p*uRes*0.5+5.2))-0.5)*uTex*1.5;
  vec4 e = texture(uD, p+dd)*0.65 + texture(uD, p-dd*0.6+vec2(uTex.x*0.5,0.))*0.35;
  float ea = clamp(e.a*1.1, 0., 1.);
  col = col*(1.-ea) + e.rgb*(ea/max(e.a, 1e-3));
  // glow: what is bright bleeds into what is around it
  vec2 gt = uTex*10.;
  vec3 g = texture(uB, p).rgb*0.4 + (texture(uB, p+vec2(gt.x,0.)).rgb + texture(uB, p-vec2(gt.x,0.)).rgb + texture(uB, p+vec2(0.,gt.y)).rgb + texture(uB, p-vec2(0.,gt.y)).rgb)*0.15;
  vec3 bl = max(g-uGl.x, 0.)*uGl.y;
  col += bl*bl*uGlowC*0.75 + g*0.035;
  // light through the mist, from the low sun
  if (uRays > 0.001) {
    vec2 st = (uSun - p)/14.; vec2 q = p; float acc = 0.;
    for (int i=0;i<14;i++){ q += st; float b2 = dot(texture(uB, q).rgb, vec3(.333)); acc += max(b2-uGl.x, 0.)*(1.-float(i)/14.); }
    col += acc*uRays*uGl.z*mix(vec3(1.,.95,.8), vec3(.7,.9,1.), uNight)*0.3;
  }
  // mist drifting slowly along the horizon
  float mist = n2(vec2(v.x * 3. - uTime * 0.013, v.y * 8.)) * n2(vec2(v.x * 1.4 + uTime * 0.008, v.y * 3.5 + 3.));
  float band = exp(-(v.y - uHz) * (v.y - uHz) * 60.);
  col = mix(col, uMistC, mist * band * uMistA);
  // light caught by seeds and dust drifting in the air
  float mo = 0.;
  for (int i = 0; i < 9; i++) {
    float fi = float(i);
    vec2 sp = vec2(h(vec2(fi, 1.3)), h(vec2(fi, 7.1)));
    vec2 mp = fract(sp + vec2(uTime * (0.005 + 0.004 * sp.y), sin(uTime * 0.31 + fi) * 0.012 + uTime * 0.0025));
    float rr = 0.8 + 1.7 * h(vec2(fi, 3.3));
    mo += smoothstep(rr + 1.2, rr * 0.25, length((v - mp) * uRes)) * (0.2 + 0.3 * h(vec2(fi, 5.7)));
  }
  col += mo * uMote * vec3(1., .99, .95);
  // the veil: where words are written the painting goes out of focus, as if the eye had moved from it to them, and a
  // little of the mist lies over it (or shade, where the words are light). Its wash is uneven, like thinned paint, and
  // drifts with the air. The veil's own texture: r mist, g shade, b how much of it is paint and how much only blur
  vec3 vv = texture(uV, v).rgb; float vt = max(vv.r, vv.g), wa = vv.b / max(vt, .02); wa = clamp(wa, 0., 1.);
  if (vt > 0.004) {
    vec2 nq = v * uRes * 0.016 + vec2(uTime * 0.035, uTime * 0.011);
    float fo = smoothstep(0.04, 0.9, vt * (0.5 + 1.0 * (n2(nq) * 0.62 + n2(nq * 2.9 + 4.1) * 0.38)));
    vec2 bt = uTex * 7.;
    vec3 soft = (texture(uB, p).rgb * 2. + texture(uB, p + vec2(bt.x, 0.)).rgb + texture(uB, p - vec2(bt.x, 0.)).rgb
      + texture(uB, p + vec2(0., bt.y)).rgb + texture(uB, p - vec2(0., bt.y)).rgb) / 6.;
    col = mix(col, mix(soft, mix(uWashC, uShadeC, vv.g / max(vv.r + vv.g, .02)), wa), fo * mix(.72, .98, wa));
  }
  if (uBlur > 0.) {
    vec2 bo = uTex * 11.;
    vec3 soft = (texture(uB, p).rgb * 2. + texture(uB, p + vec2(bo.x, 0.)).rgb + texture(uB, p - vec2(bo.x, 0.)).rgb
      + texture(uB, p + vec2(0., bo.y)).rgb + texture(uB, p - vec2(0., bo.y)).rgb) / 6.;
    col = mix(col, soft, smoothstep(0., 1., uBlur));
  }
  col *= uExp * (1. + 0.012 * sin(uTime * 0.5) * uIdle);
  // the film: a soft shoulder, lifted shadows, colours washed a little toward the haze
  col = (1.-exp(-col*1.4))/(1.-exp(-1.4));
  float l = dot(col, vec3(.299,.587,.114));
  col = mix(vec3(l), col, 0.95);
  col = col*0.95 + uLift;
  col += (vec3(.025,.012,-.02)*smoothstep(.55,1.,l) + vec3(-.012,.0,.014)*(1.-smoothstep(0.,.45,l))) * (1. - .7 * uNight);
  // canvas tooth and grain
  col *= 1. + (n2(p*uRes*vec2(0.9,0.35))-0.5)*0.035;
  col += (h(gl_FragCoord.xy + uSeed)-0.5)*0.05*(1.-l*0.6)*(1. - .35 * uNight);
  vec2 c = v-0.5; col *= 1. - 0.32*dot(c,c);
  col *= 1. - 0.07*smoothstep(0.72, 1., v.y) - 0.17*smoothstep(0.3, 0., v.y);   // graduated: the top of the sky, the foot
  o = vec4(col, 1.);
}`;
  /* lights laid on the finished print: fireflies, stars, dew. They only add */
  const VS_SPARK = V3 + `
layout(location=0) in vec4 aP; layout(location=1) in vec4 aC; out vec2 vQ; flat out vec4 vC; flat out float vR;
void main(){ vec2 q = vec2(float(gl_VertexID & 1), float(gl_VertexID >> 1)) * 2. - 1.; float r = max(aP.z, 2.); vQ = q * r; vC = aC; vR = aP.w; gl_Position = clip(aP.xy + q * r); }`;
  const FS_SPARK = F3 + `in vec2 vQ; flat in vec4 vC; flat in float vR; uniform float uR;
void main(){ float d = length(vQ), core = smoothstep(vR + .7, vR - .7, d), R = max(vR * 9., 6.), g = exp(-d * d / (R * R * .22)) * .42 + exp(-d / (R * .5)) * .22 * smoothstep(R * 1.6, R * .4, d);
  o = vec4((vC.rgb * g + mix(vC.rgb, vec3(1.), .55) * core) * vC.a, 0.); }`;
  return { VS_LEAF, FS_LEAF, FS_FOLIO, FS_DAISY, VS_BELL, FS_BELL, VS_QUAD, VS_FULL, VS_BLADE, FS_BLADE, VS_PRIM, FS_PRIM, VS_LAND, FS_LAND, VS_RIBBON, FS_RIBBON, VS_FLORA, FS_FLORA, VS_SEAL, FS_SEAL, VS_SHEET, FS_SHEET, VS_BANK, FS_BANK, FS_EARTH, VS_PRINT, FS_PRINT, FS_SKY, FS_GROUND, FS_GRAD, VS_BLIT, FS_BLIT, FS_LIGHT, FS_MAIN, VS_SPARK, FS_SPARK };
})();
