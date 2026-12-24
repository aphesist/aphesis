/* how this world comes in: the sheet is thrown over whatever was there before. Its hem comes down first, the air under it goes out slowly; what it lies on has left its mark on it, as everything does that lies
   under a cloth for long enough; then the mark goes, and what has been put away is put away. It is drawn in front of the new world by the graphics card (V.veil in core/plate.js), in the same grain and at the same
   places as the world itself, so that at the end, when the grains fall out one after the other, only the folds change */
const FALLS_VS = HEAD + `layout(location=0) in vec2 at;uniform vec4 A;uniform vec2 S;out vec3 vP,vN;out float vH;
/* at: across, and from the hem up. A: how far it has come down, how far it has settled, the time, 1 for a page that is higher than wide; S: half the page across and up */
vec3 place(vec2 q){float x=q.x*2.-1.,late=.10*sin(q.x*5.1+.7)+.05*sin(q.x*11.3+2.1),b=smoothstep(0.,1.,A.x*1.75-q.y*.62-late*.8),r=1.-A.y;
  float y=mix(1.28+.5*q.y,-1.22+2.46*q.y,b),up=sin(3.14159*b)*.42*(1.-.4*q.y);
  float w=sin(q.x*7.3-A.z*3.1+q.y*5.)*.075+sin(q.x*3.1+q.y*9.7-A.z*4.4+1.3)*.085+sin(q.x*15.+q.y*3.2+A.z*2.2)*.022;
  float air=.20*r*r*max(0.,cos(x*1.45))*max(0.,cos((q.y-.45)*2.6))*b;
  /* what stays: long shallow folds, running down from where it was held */
  float f=(.034*sin(q.x*19.+sin(q.y*4.+1.)*1.6+sin(q.x*5.)*2.4)*(.35+.65*q.y)+.015*sin(q.x*43.+q.y*7.+sin(q.x*9.)*2.))*(.55+.45*sin(q.x*7.+2.));
  return vec3(x*S.x*1.12,y*S.y,up+w*(r*.9+.06)*mix(1.35,.8,b)+air+f*(.45+.55*b));}
void main(){vec3 p=place(at),a=place(at+vec2(.004,0.))-place(at-vec2(.004,0.)),b=place(at+vec2(0.,.006))-place(at-vec2(0.,.006));vN=normalize(cross(a,b));vP=p;vH=p.z;gl_Position=vec4(p.x/S.x,p.y/S.y,-p.z*.4,1.-p.z*.30);}`;
const FALLS_FS = HEAD + `in vec3 vP,vN;in float vH;uniform sampler2D OLD,G;uniform vec2 R,GR,S;uniform vec4 A;uniform float NIGHT,MARK,GO,LOD;uniform vec3 PAPER,INK,HALF,PIT,MOON,LIT,LAMP;out vec4 O;
void main(){vec2 p=gl_FragCoord.xy,u=p/R;float g=texture(G,p*GR.x).r*.992+.004,g2=texture(G,(p+vec2(171.,313.)*GR.y)*GR.x).r,g3=texture(G,(p+vec2(77.,411.)*GR.y)*GR.x).r;
  /* the grains fall out, where it is thin first */
  if(GO>0.){float z=smoothstep(0.,1.,GO*1.9-.45*(1.-u.y)-.45*texture(G,p*GR.x*.021).r);if(g3<z)discard;}
  vec3 n=normalize(vN);n*=sign(n.z);float k=max(0.,dot(n,normalize(vec3(-.62,.44,.64)))),r=1.-max(0.,n.z),deep=smoothstep(-.13,.05,vH);
  /* what it lies on: whatever stood out from its ground */
  vec2 q=vec2(u.x,1.-u.y)+n.xy*.02;float m=0.;if(MARK>0.){vec3 c=textureLod(OLD,q,LOD).rgb,c0=textureLod(OLD,vec2(.5),20.).rgb;const vec3 Y=vec3(.30,.55,.15);m=smoothstep(.05,.42,abs(dot(c-c0,Y)))*MARK;}
  if(NIGHT<.5){float d=(.05+1.22*pow(k,1.25))*(.42+.58*deep)+.10*r;d*=1.-.94*m;d=smoothstep(.03,.95,d);O=vec4(d>g?PAPER:g2<smoothstep(.12,.62,d)?HALF:INK,1.);}
  else{vec3 l=LAMP-vP;float d2=dot(l,l);l/=sqrt(d2);float c=max(0.,dot(n,l)*.9+.1),lit=(c*.62/(d2+.16))*(.25+.75*deep)*(1.-.82*m),moon=.05+.12*k*deep+m*.40;lit=lit/(1.+.32*lit);lit=smoothstep(.015,1.02,lit);float a=lit+moon;O=vec4(a>g?(g2<lit/(lit+moon*1.2+1e-4)?LIT:MOON):PIT,1.);}}`;
/* the last world, and on it the shadow of what is coming, in the grain of what is coming */
const UNDER_FS = HEAD + `uniform sampler2D OLD,G;uniform vec2 R,GR;uniform vec4 A;uniform float NIGHT;uniform vec3 INK,PIT;out vec4 O;
void main(){vec2 p=gl_FragCoord.xy,u=p/R;vec4 c=texture(OLD,vec2(u.x,1.-u.y));float late=.10*sin(u.x*5.1+.7)+.05*sin(u.x*11.3+2.1),b=smoothstep(0.,1.,A.x*1.75-late*.8),y=mix(1.28,-1.22,b)*.5+.5,s=(1.-smoothstep(-.02,.34,y-u.y-.02))*smoothstep(0.,.14,A.x);O=vec4(texture(G,p*GR.x).r<s*.96?(NIGHT>.5?PIT:INK):c.rgb,1.);}`;
const FALLS = { ms: 3000, seal: true, *make(G) {
  const gl = G.gl, dust = grain(G, V.S.px > 1.2); yield; const P = G.prog(FALLS_VS, FALLS_FS), U0 = G.prog(FULL_VS, UNDER_FS); yield G.compiled; const GR = dust.make(); yield 0;
  const X = 132, Y = 84, va = gl.createVertexArray(), a = new Float32Array(X * Y * 2), e = new Uint16Array((X - 1) * (Y - 1) * 6); for (let y = 0, i = 0; y < Y; y++) for (let x = 0; x < X; x++) { a[i++] = x / (X - 1); a[i++] = y / (Y - 1); } for (let y = 0, i = 0; y < Y - 1; y++) for (let x = 0; x < X - 1; x++) { const o = y * X + x; e[i++] = o; e[i++] = o + 1; e[i++] = o + X; e[i++] = o + 1; e[i++] = o + X + 1; e[i++] = o + X; }
  gl.bindVertexArray(va); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, a, gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, e, gl.STATIC_DRAW); gl.bindVertexArray(null);
  const col = Object.fromEntries(Object.entries(TONE).map(([k, v]) => [k, new Float32Array(U.rgb(v))])), sm = U.smooth;
  return {
    start(a) { gl.bindTexture(gl.TEXTURE_2D, a.old); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.generateMipmap(gl.TEXTURE_2D); },
    draw(a) {
      const t = a.k, down = Math.min(1, t / 0.40), rest = sm(0.30, 0.74, t), d = a.dpr, put = (u) => { G.bind(u.OLD, 0, a.old); G.bind(u.G, 1, GR); gl.uniform2f(u.R, a.W, a.H); gl.uniform2f(u.GR, 1 / (GRAIN * d), d); gl.uniform1f(u.NIGHT, a.dark ? 1 : 0); gl.uniform4f(u.A, 1 - Math.pow(1 - down, 1.7), rest, a.t / 1000, a.h > a.w ? 1 : 0); for (const k in col) if (u[k]) gl.uniform3fv(u[k], col[k]); };
      if (down < 1) { put(U0.use().u); G.full(); }
      const u = P.use().u, m = a.h; put(u); gl.uniform2f(u.S, a.w / m, 1); gl.uniform1f(u.MARK, sm(0.24, 0.36, t) * (1 - sm(0.46, 0.86, t))); gl.uniform1f(u.LOD, 1.2 + 4.5 * sm(0.42, 0.9, t)); gl.uniform1f(u.GO, t < 0.56 ? 0 : (t - 0.56) / 0.44); const c = a.box; gl.uniform3f(u.LAMP, (c.x - c.s * 0.05 - a.w / 2) / (a.h / 2), 1 - (c.y + c.s * 0.30) / (a.h / 2), 0.40);
      gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.clear(gl.DEPTH_BUFFER_BIT); gl.bindVertexArray(va); gl.drawElements(gl.TRIANGLES, e.length, gl.UNSIGNED_SHORT, 0); gl.bindVertexArray(null); gl.disable(gl.DEPTH_TEST);
    },
    end() {},
  };
} };
