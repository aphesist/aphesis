/* matter: what the screens are made of besides the plasters. Pictures that arrive as single hits of light, a skin of emulsion
   that has come off its paper, a reel of small frames taken of the plasters, and the past places of a title. */
Object.assign(FILM, {
  /* a picture as light that is still arriving. In each held frame a place is hit or not, by chance, and more often where the
     picture is bright; the sheet adds the hits up. When there are few of them each is a bright grain; when there are many the
     picture is smooth. PA: gain, erosion, scatter, ceiling. PB: how far it has come, seed, frame, accent. PC: round, legible, edge, seen */
  picF: `
in vec2 q; out vec4 o; uniform sampler2D I; uniform vec4 PA,PB,PC; uniform vec2 SZ; uniform vec3 COL,NOW;
void main(){float ms=min(SZ.x,SZ.y),k=PB.x;vec2 c=floor(gl_FragCoord.xy/1.34+vec2(PB.y*37.,PB.y*91.));
float a=h1(c*.731+PB.y),b=h1(c.yx*.517+PB.y+3.);vec2 j=vec2(cos(a*6.283),sin(a*6.283))*b*b*PA.z*(.005+.26*(1.-k))*ms/SZ;
float v=texture(I,q+j).r*PA.x,m=texture(I,q+j,2.5).r*PA.x,rl=v-textureLod(I,q+j,3.2).r*PA.x;v=clamp(v+.5*rl,0.,1.2)*(.50+.50*clamp(.62+2.6*rl,0.,1.6))*(1.-.18*m*m);
/* it has no edge: the light simply did not fall further than this */
vec2 e=min(q,1.-q)*SZ;float w=(fb(q*SZ*.011+PB.y*3.)-.5)*.34*ms,fe=PC.x>.5?smoothstep(.5,.475,length(q-.5)):smoothstep(0.,PC.z*ms,min(e.x,e.y)+w-.02*ms);
float n=fb(q*SZ*.017+PB.y*7.),er=max(0.,PA.y-.3)*(.30+.85*n)+PA.y*.05+(1.-k)*.55*n;v=max(0.,mix(v,m,.06)-er)/max(1.-er*.72,.2);v=min(v,PA.w)*fe;
float up=k*sqrt(k),amp=mix(9.,1.45,smoothstep(0.,.92,k)),p=clamp(v*up/amp*1.12,0.,.94),t=step(h1(c+vec2(PB.z*17.13,PB.z*5.77)),p);
vec3 col=mix(COL,NOW*1.25,PB.w*smoothstep(.55,.95,m));o=vec4(col*(t*amp*(1.-.42*PC.y)+v*up*(.16+.5*PC.y))*PC.w,0.);}`,

  /* the skin: a net of points thrown over the place of the picture. At rest it lies almost flat, with one slow wave going
     through it and its edges turning over; crumpled, or where the water is stirred, the folds are so steep that they overlap */
  skinV: `#version 300 es
precision highp float;
uniform vec4 AT,ST; uniform vec2 R; uniform float N,T,CR,SEED; out vec2 q; out vec3 P;
void main(){int n=int(N)+1;q=vec2(float(gl_VertexID%n),float(gl_VertexID/n))/N;
vec2 u=q-.5,ab=smoothstep(vec2(.33),vec2(.5),abs(u)),w0=AT.xy+u*AT.zw-ST.xy;float ed=max(ab.x,ab.y),st=ST.w*exp(-dot(w0,w0)/(ST.z*ST.z));
float cr=clamp(CR+.20*ed*ed*(.65+.35*sin(T*.31+SEED*7.+u.x*5.-u.y*4.))+.42*st,0.,1.1);
float z=0.;vec2 d=vec2(0.);
for(int i=0;i<7;i++){float fi=float(i),a=fi*2.399+SEED*4.1,f=(4.5+fi*2.7),A=cr*.105/(1.+fi*.22);vec2 g=vec2(cos(a),sin(a));float s=dot(u,g)*f*2.+T*(.42+.13*fi)+fi*1.7+SEED*9.+1.3*sin(dot(u,g.yx)*5.+fi+T*.21);d-=g*A*cos(s)*1.15;z+=A*sin(s)*1.6;}
vec2 g0=normalize(vec2(.86,.36+.3*sin(SEED*3.)));float s0=dot(u,g0)*7.2-T*.33+SEED*5.+.8*sin(dot(u,g0.yx)*3.1+T*.17);z+=.026*sin(s0);d-=g0*.0085*cos(s0);
u*=1.-CR*.46;float an=CR*.9+.010*sin(T*.4);u=mat2(cos(an),sin(an),-sin(an),cos(an))*u;
vec2 s=AT.xy+(u+d)*AT.zw+vec2(0.,CR*AT.w*.10);P=vec3(s,z*min(AT.z,AT.w));vec2 v=s/R*2.-1.;gl_Position=vec4(v.x,-v.y,0.,1.);}`,
  /* what the picture is in itself, whichever way its skin is folded, asked once: how far a point is from where it tore (it was held
     there), how eaten it is, how its edges take the light, and how rough the tear */
  reliefF: `
in vec2 uv; out vec4 o; uniform sampler2D I; uniform vec4 PA,PB; uniform vec2 SZ;
void main(){vec2 q=vec2(uv.x,1.-uv.y),e=min(q,1.-q)*SZ,t1=1.6/SZ;float ms=min(SZ.x,SZ.y),w=(fb(q*SZ*.013+PB.y*3.)-.40)*.17*ms+(n1(q*SZ*.09)-.5)*5.;
vec2 gd=vec2(texture(I,q+vec2(t1.x,0.)).r-texture(I,q-vec2(t1.x,0.)).r,texture(I,q+vec2(0.,t1.y)).r-texture(I,q-vec2(0.,t1.y)).r);
o=vec4(min(e.x,e.y)-max(w,0.),fb(q*SZ*.017+PB.y*7.),clamp(1.+dot(gd,vec2(.62,.78))*1.5,.35,1.9),n1(q*SZ*.05));}`,
  skinF: `
in vec2 q; in vec3 P; out vec4 o; uniform sampler2D I,X; uniform vec4 PA,PB; uniform vec2 SZ; uniform vec3 COL,NOW;
void main(){vec3 dx=dFdx(P),dy=dFdy(P),n=normalize(cross(dx,dy)+vec3(0.,0.,1e-6));if(n.z<0.)n=-n;
vec4 r=textureLod(X,vec2(q.x,1.-q.y),0.);float m=r.x,g=r.y,k=PB.x,v=texture(I,q).r*PA.x,lo=textureLod(I,q,3.5).r*PA.x,er=max(0.,PA.y-.3)*(.30+.85*g)+PA.y*.05+(1.-k)*.62*g;if(m<0.)discard;v=max(0.,v-er)/max(1.-er*.72,.2);v=min(v,PA.w);
/* the picture is a relief in the gelatine: its edges take the light, and what is even goes grey */
v=clamp(v+.55*(v-lo),0.,1.2)*(.52+.48*clamp(.72+2.2*(v-lo),0.,1.5))*r.z;
float gr=h1(floor(q*SZ*.8)+PB.y),gz=h1(floor(q*SZ*.8)+PB.z);v*=.86+.22*gr+.10*gz;v=mix(v,v*smoothstep(gr*.9,gr*.9+.25,k*1.25),1.-k*k);
float edge=smoothstep(5.,0.,m)*(.35+.65*r.w),fold=pow(1.-n.z,1.35),sp=pow(max(dot(n,normalize(vec3(-.42,-.55,.72))),0.),26.);
float veil=.016+.05*fold+.22*sp*(.3+fold)+.16*edge;
vec3 c=mix(COL,NOW*1.2,PB.w*smoothstep(.6,1.,v))*v*(.78+.5*max(dot(n,normalize(vec3(-.4,-.5,.8))),0.))+vec3(.86,.93,1.05)*veil*(.35+.65*smoothstep(0.,.3,k));
o=vec4(c*smoothstep(0.,.10,k),0.);}`,
});

/* where things of the screen on show stand, in stage pixels */
const rectOf = (el) => { const r = el.getBoundingClientRect(); return { el, left: r.left, top: r.top + S.oy, width: r.width, height: r.height }; };
const places = (sel) => V.find(sel).map(rectOf).filter((r) => r.width > 2 && r.height > 2);
/* the same, but only as wide as what is written in them */
const written = (sel) => V.find(sel).map((el) => { const g = document.createRange(); g.selectNodeContents(el); const r = g.getBoundingClientRect(); return { el, left: r.left, top: r.top + S.oy, width: r.width, height: r.height }; }).filter((r) => r.width > 2 && r.height > 2 && seen(r));
const seen = (r) => r.top < S.h && r.top + r.height > 0 && r.left < S.w && r.left + r.width > 0;
/* a value that goes on by a part `k` of what is left with every held frame, for `f` of them (a part of one, or several) */
const toward = (v, w, k, f) => (HOLD ? w : v + (w - v) * (1 - Math.pow(1 - k, f)));

/* the title of a screen, for the outlines it leaves: the same letters once more, as a field of distances. `read` asks the page where
   it stands and what it says (before anything is written), `at` says where it is and which way it leaves its traces */
function Title(G, shop) {
  const gl = G.gl; let key = '', tex = null, is = null, was = null, tr = [0, 0], now = null, el = null, found = -1e9, font = false, ended = false;
  return {
    get tex() { return tex; },
    read(route) {
      const n = performance.now(); if (!route || !(font || (font = document.fonts.check('40px "v-title"')))) { now = el = null; return; }
      if (!el || !el.isConnected || n - found > 200 || el.closest('.leaving, [hidden]')) { found = n; el = V.find('.title, h1 .w, .post-title, .m-title').find((e) => e.offsetWidth > 2 && !e.closest('.leaving, [hidden]')) || null; } if (!el) { now = null; return; }
      const g = document.createRange(); g.selectNodeContents(el); const q0 = g.getClientRects(), b = q0[0]; if (!b || b.width < 4 || q0.length > 1) { now = null; return; }
      const cs = getComputedStyle(el), z = parseFloat(cs.fontSize), pad = z * 0.12, text = el.textContent.trim().toLowerCase(), k2 = [text, z, cs.fontStretch, cs.letterSpacing, Math.round(b.width)].join('|'); now = { z, key: k2, at: { left: b.left - pad, top: b.top - pad + S.oy, width: b.width + 2 * pad, height: b.height + 2 * pad } };
      if (k2 === key) return; key = k2; const q = Math.min(1, 150 / b.height), w = Math.ceil((b.width + 2 * pad) * q), h = Math.ceil((b.height + 2 * pad) * q), x = U.ctx(U.canvas(w, h), { willReadFrequently: true });
      x.font = '400 ' + z * q + 'px "v-title"'; const st = parseFloat(cs.fontStretch); if ('fontStretch' in x) x.fontStretch = st < 80 ? 'condensed' : st < 95 ? 'semi-condensed' : 'normal'; if ('letterSpacing' in x) x.letterSpacing = (parseFloat(cs.letterSpacing) || 0) * q + 'px';
      x.fillStyle = '#fff'; x.fillText(text, pad * q, pad * q + x.measureText(text).fontBoundingBoxAscent); const px = x.getImageData(0, 0, w, h).data, m = new Uint8Array(w * h); for (let i = 0; i < m.length; i++) m[i] = px[i * 4 + 3];
      shop.do('name', m, w, h).then((d) => { if (ended || k2 !== key || gl.isContextLost()) return; if (tex) gl.deleteTexture(tex); tex = G.tex(w, h, { data: d, internal: gl.R16F, format: gl.RED, type: gl.FLOAT }); is = k2; });
    },
    at(S, f, since) {
      if (!now || now.key !== is) { was = null; return null; } const { at, z } = now, vy = was === null || !f ? 0 : (at.top - was) / f; was = at.top;
      const come = HOLD ? 0 : Math.pow(1 - U.clamp(since / 1.1), 2), tx = -z * (0.34 + 2.4 * come), ty = CALM ? 0 : U.clamp(-vy * 2.4, -S.h * 0.4, S.h * 0.4), e = Math.abs(vy) > 1 ? 0.8 : 0.28;
      tr[0] = come ? tx : toward(tr[0], tx, 0.28, f); tr[1] = toward(tr[1], ty, e, f); return { at, tr, going: come > 0 || Math.abs(ty - tr[1]) > 0.3 };
    },
    end() { ended = true; if (tex) gl.deleteTexture(tex); tex = null; key = ''; },
  };
}
