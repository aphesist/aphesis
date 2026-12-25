/* coming: how this world takes the place of another. The letter goes off, once; and what is left of the last world is what the
   eye has kept of it. It is there in its opposite colours, its three layers no longer on one another, it slides with the look
   (an afterimage is in the eye, not on the page), goes through the flight of colours, the faint parts first, and comes apart
   into single grains, with the new film already behind it. The flash is drawn in front of everything, on the picture of the last
   world (the veil); then that picture is put away, and the rest happens in the film itself (`was`), which has it as well. */
const Coming = {
  flashF: `
in vec2 uv; out vec4 o; uniform sampler2D I; uniform vec2 R; uniform vec4 AT; uniform vec3 COL; uniform float K;
/* how it falls off, from the letter outwards */
float fall(float x){return x<.16?mix(1.,.86,x/.16):x<.34?mix(.86,.58,(x-.16)/.18):x<.55?mix(.58,.28,(x-.34)/.21):x<.78?mix(.28,.08,(x-.55)/.23):mix(.08,0.,min((x-.78)/.22,1.));}
void main(){vec2 q=vec2(uv.x,1.-uv.y);o=vec4(min(textureLod(I,q,0.).rgb+COL*AT.w*fall(length(q*R-AT.xy)/AT.z),1.),1.)*K;}`,
  /* what the last world leaves in the film. OA: how far it has gone, and how far it has slid; OB where the flash was. Its drifts are
     the same all the way, and are worked out before */
  driftF: `
in vec2 uv; out vec4 o; uniform vec2 R; uniform float UN; void main(){vec2 p=vec2(uv.x,1.-uv.y)*R;o=vec4(fb(p*.0075/UN+4.),fb(p*.035/UN+9.),fb(p*.035/UN+31.),1.);}`,
  was: `
uniform sampler2D OLD,DRIFT; uniform vec4 OA; uniform vec2 OB;
void was(inout Film f){vec2 p=f.p;vec3 nn=texelFetch(DRIFT,HERE,0).rgb;float u=OA.x,n=nn.r,n2=nn.g,far=length(p-OB)/length(R),sp=(4.+30.*u)*UN;
/* it is in the eye: it slides, runs a little, and its three layers part */
vec2 q=p-OA.yz-(nn.gb-.5)*UN*(4.+70.*u*u);
vec3 o=vec3(textureLod(OLD,un(q-vec2(sp,-sp*.35)),1.).r,textureLod(OLD,un(q),1.).g,textureLod(OLD,un(q+vec2(sp,sp*.2)),1.).b);
float l=dot(o,vec3(.30,.55,.15)),e=sat(abs(l-dot(textureLod(OLD,un(q),5.).rgb,vec3(.30,.55,.15)))*2.1);
/* first its opposite, at the same brightness; then the colours an eye goes through, in drifts, and what was faint is further on */
vec3 op=max(vec3(2.05*l)-o,0.)*1.05,c=mix(op,flight(.25+u*4.9+(1.-l)*1.5+(n-.5)*2.7+far*.7)*(.22+l+.5*e)*l*1.4,smoothstep(.0,.20,u+(n2-.5)*.12));
/* each grain goes at its own moment: the faint ones first, and from the letter outwards; the lines last of all */
float h=(textureLod(GRAIN,(p*DPX/1.2+17.)/512.,0.).a-.5)*1.7+(textureLod(GRAIN,(p*DPX/2.9+91.)/512.,0.).a-.5)*1.1,d=(.10+.32*l+.42*n+.20*far+.12*(n2-.5)+.26*e)*.90,a=smoothstep(.035,-.035,u-d-h*.30)*smoothstep(.05,.20,l);
c*=a*(1.12-.45*u)*(1.-.8*quiet());
f.light=f.light*mix(.08,1.,smoothstep(0.,.5,u+.3*(1.-a)))*(1.-.88*a*sat(l*1.4)*(1.-.7*u))+c;f.ghost*=smoothstep(.2,.8,u);
/* the flash itself, going */
f.light+=mix(vec3(1.),vec3(.80,1.,.62),sat(u*14.))*3.4*exp(-u*30.)*(1.2-far*.5);}`,
  /* `sheet` the film that is there to be handed the picture; `on` while it lasts; `film` what the film needs to know of it */
  ms: 3200, sheet: null, on: false, lit: false, film: null,
  /* the veil's part, in a context of its own (V.veil in core/plate.js) */
  make(G) {
    const p = G.prog(V.VS, FILM.common + this.flashF);
    return {
      *start(a) {
        this.gone = false; Coming.on = true; Coming.lit = false; Coming.film = null; if (CALM || !Coming.sheet) return;
        const { G, gl } = Coming.sheet, o = a.still, k = Math.min(1, 1440 / Math.max(o.width, o.height)), w = Math.max(2, Math.round(o.width * k)), h = Math.max(2, Math.round(o.height * k)), c = U.canvas(w, h); U.ctx(c).drawImage(o, 0, 0, w, h); yield 0;
        if (gl.isContextLost()) return; Coming.film = { tex: G.tex(w, h, { src: c, mip: true }), k: 0, u: 0, open: false, seen: false, at: [a.S.ptr.x, a.S.ptr.y], go: [0, 0] };
      },
      draw(a) {
        const gl = G.gl, m = Coming.film, b = a.S.seal, shut = a.S.night > 0.5; if (m) m.k = a.k; if (this.gone) return; let e = 0;   /* (the film goes on by that k when the flash has long gone) */
        if (m) {
          /* a slow machine is still making the new sheet: the flash waits for it, so that it is seen, and does not go before the new sheet has the old one on it */
          const f = U.clamp(Math.min(a.k / 0.13, V.hold ? 1 : (a.n + 1) / 10)); if (f >= 1) { m.open = true; if (m.seen) { this.gone = true; V.veil.cv.style.display = 'none'; Coming.words(); return; } } e = f * f * (3 - 2 * f);
        }
        const u = p.use().u; G.bind(u.I, 0, a.old); gl.uniform2f(u.R, a.w, a.h); gl.uniform4f(u.AT, b.x + b.s / 2, b.y + b.s * 0.46, U.lerp(b.s * 0.62, Math.hypot(a.w, a.h) * 1.05, e), m ? U.lerp(0.55, 1, e) : 0);
        /* through a closed lid it is warm. Nothing flashes for whoever asked for stillness */
        gl.uniform3f(u.COL, 1, (shut ? 196 : 253) / 255, (shut ? 142 : 246) / 255); gl.uniform1f(u.K, m ? 1 : 1 - a.k); G.full();
      },
      end() { Coming.end(); },
    };
  },
  /* the film's part: what `was` asks for */
  put(gl, u, S, f, drift) {
    const m = this.film; m.seen = true; m.u = U.clamp((m.k - 0.13) / 0.87); const t = [(S.ptr.seen ? (S.ptr.x - m.at[0]) * 0.30 : 0) + 26 * m.u, (S.ptr.seen ? (S.ptr.y - m.at[1]) * 0.30 : 0) - 15 * m.u]; m.go = m.go.map((v, i) => U.lerp(v, t[i], 1 - Math.pow(0.5, f)));
    this.sheet.G.bind(u.OLD, 7, m.tex); this.sheet.G.bind(u.DRIFT, 8, drift); gl.uniform4f(u.OA, m.u, m.go[0], m.go[1], 1); gl.uniform2f(u.OB, S.seal.x + S.seal.s / 2, S.seal.y + S.seal.s * 0.46);
  },
  /* and what is written is not there before the light has gone: dark letters would stand on it */
  words() { ['aph-host', 'aph-ring', 'aph-np', 'aph-passage', 'aph-controls'].forEach((id) => { const e = document.getElementById(id); if (e) e.animate([{ opacity: 0 }, { opacity: 1 }], { id: 'v-own', duration: 340, easing: 'cubic-bezier(.6,0,.8,.6)' }); }); },
  end() { if (this.film && this.sheet && !this.sheet.gl.isContextLost()) this.sheet.gl.deleteTexture(this.film.tex); this.film = null; this.on = false; },
};
