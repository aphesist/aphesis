/* ---------- how this world takes the place of the last one ----------
   The place is connected. Leads are shot out of the φ to both sides, and where one is plugged in, what one sees loses its
   supply and is strung: it turns into wires, thick where it was dark (by night: bright where it was bright). For a moment
   the whole of the last world hangs there as a picture made of wires. Then they are let go, one here and one there, each at
   one of its two ends; they swing down with their piece of the picture still on them, and the street is behind them.

   The card draws it, on every frame: a sheet over everything on which each row of the page is still the old picture, or strung, or
   gone; over it the leads, and the wires that have been let go, each a strip of the same few triangles. Where a wire has come to is
   looked up in a table of the way it swings (SWING): so far along it, so far down.
   What is let go has no current on it any more, so the picture runs out of it while it comes down, but for one here and there, and two
   of three burn out like a filament. And the faster a wire moves, the fainter it is, as it would be to the eye. (Both keep the light quiet:
   a hundred black wires that pass a place in one second are a flicker, some ten times a second on a quick screen, where three are allowed.
   On a small page each of them covers more of it, and has to be fainter; by night, where they are thin lights on a dark page, they hardly
   have to be: FADE) */
const REWIRE = {
  ms: 3200,
  make: function* (G) {
    const gl = G.gl, DAY = { ground: '#fbf7f3', wire: '#201c19', deep: '#6d0f1b', lead: '#201c19', edge: '#fbf7f3', live: '#8d0f1c' }, NIGHT = { ground: '#04151b', wire: '#a9d3cc', deep: '#8a1a2c', lead: '#9fd0ca', edge: '#04151b', live: '#e04a5a' };
    const HEAD = `#version 300 es
precision highp float;precision highp int;
/* TONES how thick each wire is, all along it    ROWS  of each: when it is plugged in on the left and on the right, when it is let go and how long it falls | which end is held, red, its own unevenness
   P  the page (px) and points to a px    N  columns and rows of the tones, the height of a row (px), by night */
uniform highp sampler2D TONES,ROWS;uniform vec3 P;uniform vec4 N;uniform float K;uniform vec3 GROUND,WIRE,DEEP,LEAD,EDGE,LIVE;
float tone(int i,int j){return texelFetch(TONES,ivec2(min(j,int(N.x)-1),i),0).r;}
/* how much of a point is covered by a line that is d away from it and h thick to each side (points). What is thinner than a point covers as much of
   it wherever in it it lies, or its light would jump while it moves */
float inked(float d,float h){return clamp(min(d+.5,h)-max(d-.5,-h),0.,1.);}
/* red only where it is darkest, and all of those that carry current */
bool red(int i,int j,float t){float a=float(j),b=float(i);return (N.w>.5?t<.13:t>.74)&&sin(a*.21+b*.13)+sin(a*.07-b*.19)>.55;}
`;
    const SHEET = G.prog(V.VS, HEAD + `uniform sampler2D OLD;uniform float C,CALM;out vec4 O;
void main(){vec2 p=vec2(gl_FragCoord.x,P.y*P.z-gl_FragCoord.y);vec4 old=vec4(texelFetch(OLD,ivec2(p),0).rgb,1.);if(CALM>.5){O=old*(1.-K);return;}
 float s=N.z*P.z;int i=int(clamp(floor(p.y/s),0.,N.y-1.));if(p.y<floor(float(i)*s+.5))i--;else if(p.y>=floor(float(i+1)*s+.5))i++;i=clamp(i,0,int(N.y)-1);vec4 a=texelFetch(ROWS,ivec2(i,0),0);if(K>a.z){O=vec4(0.);return;}
 /* where it is plugged in, it is strung from the side towards the φ */
 vec2 l=1.-clamp((K-a.xy)/.15,0.,1.);l=vec2(C,P.x*P.z-C)*(1.-l*l);if(p.x>=floor(l.x+.5)&&p.x<P.x*P.z-floor(l.y+.5)){O=old;return;}
 vec4 b=texelFetch(ROWS,ivec2(i,1),0);float u=p.x/(P.x*P.z)*N.x,j=floor(u),y=abs(p.y-(float(i)+.5)*s);int J=int(j);float t0=tone(i,J),t1=tone(i,J+1),h=mix((.09+.4*t0)*(1.+.16*sin(j*1.7+b.z)),(.09+.4*t1)*(1.+.16*sin(j*1.7+1.7+b.z)),u-j)*s;
 O=vec4(mix(GROUND,b.y>.5||red(i,J,t0)&&red(i,J+1,t1)?DEEP:WIRE,clamp(h-y+.5,0.,1.)),1.);}`);
    /* SWING: a line of the length 1, held at one end and let go at the other: down it so far to the side, so far down (y, x), for how far it has come (its rows) */
    const HANG = `#define SECONDS ${(REWIRE.ms / 1000).toFixed(1)}
uniform highp sampler2D SWING;
vec2 swing(float g,int j){float r=clamp(g,0.,1.)*float(textureSize(SWING,0).y-1);int q=int(r);return mix(texelFetch(SWING,ivec2(j,q),0).xy,texelFetch(SWING,ivec2(j,min(q+1,textureSize(SWING,0).y-1)),0).xy,r-float(q));}
void put(vec2 p){gl_Position=vec4(p/P.xy*vec2(2.,-2.)+vec2(-1.,1.),0.,1.);}
/* FADE  how fast a wire may go across itself and still be black (px a second), and how faint it gets at most    AGO  how long before now its speed is taken from (of the whole time) */
uniform vec2 FADE;const float AGO=.004;float faint(float way){return clamp(FADE.x*AGO*SECONDS/max(way,1e-4),FADE.y,1.);}
`;
    const FALL = G.prog(HEAD + HANG + `uniform float ST;uniform int M;out float D,H,A;flat out float RED;
void main(){int i=gl_InstanceID,q=gl_VertexID/2,j=min(q*int(ST),int(N.x));vec4 a=texelFetch(ROWS,ivec2(i,0),0),b=texelFetch(ROWS,ivec2(i,1),0);float t=(K-a.z)/a.w,l=P.x+12.;D=H=A=RED=0.;if(t<=0.||t>=1.5){gl_Position=vec4(2.,2.,2.,1.);return;}
 float drop=max(0.,t-.85);vec2 at=vec2(b.x<0.?-6.:P.x+6.,(float(i)+.5)*N.z+drop*drop*P.y*6.);float e=float(j)/N.x,e0=float(max(j-int(ST),0))/N.x;if(b.x>0.){e=1.-e;e0=1.-e0;}
 float g=t/1.5,m=float(M);int u=int(min(m-1.,floor(e*m))),u0=int(min(m-1.,floor(e0*m)));vec2 s=vec2(-b.x,1.)*l,p=at+mix(swing(g,u),swing(g,u+1),e*m-float(u))*s,p0=at+mix(swing(g,u0),swing(g,u0+1),e0*m-float(u0))*s,d=j==0?vec2(1.,0.):p-p0;
 float w=float(j),T=tone(i,j),h;bool tall=P.x<P.y;float thin=i%(tall?9:6)==3?1.:clamp(1.-(tall?2.7:2.)*t,0.,1.),bare=i%3!=0?clamp(1.5-2.2*t,0.,1.):tall?.8:1.;h=(.09*min(1.,thin*2.+bare)+.4*T*thin)*N.z*(1.+.16*sin(w*1.7+b.z));
 float o=(gl_VertexID&1)==0?-1.:1.,t1=max(0.,t-AGO/a.w),drop1=max(0.,t1-.85);d=normalize(d);vec2 go=vec2(0.,(drop*drop-drop1*drop1)*P.y*6.)+(mix(swing(g,u),swing(g,u+1),e*m-float(u))-mix(swing(t1/1.5,u),swing(t1/1.5,u+1),e*m-float(u)))*s;A=faint(j==0?length(go):abs(dot(go,vec2(-d.y,d.x))));D=o*(h+1./P.z);H=h;RED=b.y>.5||red(i,j,T)&&red(i,max(j-int(ST),0),tone(i,max(j-int(ST),0)))?1.:0.;put(p+vec2(-d.y,d.x)*D);}`, HEAD + `in float D,H,A;flat in float RED;out vec4 O;void main(){O=vec4(RED>.5?DEEP:WIRE,1.)*A*inked(abs(D)*P.z,H*P.z);}`);
    /* the leads. L  of each: to which side, where to, when, how it sags    X  where they come from: the middle of the φ and its size */
    const LEADS = G.prog(HEAD + HANG + `layout(location=0) in vec4 L;uniform vec3 X;uniform int M;out vec2 D;out float A;flat out vec2 Q;
void main(){float v=sign(L.x),e=clamp((K-L.z)/.075,0.,1.),g=clamp((K-.34-float(gl_InstanceID%7)*.02)/.22,0.,1.);bool plug=gl_VertexID>M*2+1,hot=abs(L.x)>1.5;D=Q=vec2(0.);A=1.;if(e<=0.||g>=1.||(plug&&e>=1.)){gl_Position=vec4(2.,2.,2.,1.);return;}
 vec2 a=vec2(X.x+v*X.z*.014,X.y+(L.y-X.y)/P.y*X.z*.78),b=vec2(v<0.?-4.:P.x+4.,L.y),p,d;
 int j=plug?M:gl_VertexID/2;vec2 go=vec2(0.);if(g>0.){vec2 s=vec2(-v,1.)*length(b-a);p=b+swing(g,j)*s;d=j==0?swing(g,1)*s:p-b-swing(g,j-1)*s;go=p-b-swing(max(0.,g-AGO/.22),j)*s;}
 else{float n=float(M),u=float(j)/n*e,u0=float(j==0?1:j-1)/n*e;p=mix(a,b,u)+vec2(0.,L.w*4.*u*(1.-u)*(.5+.5*e));d=p-mix(a,b,u0)-vec2(0.,L.w*4.*u0*(1.-u0)*(.5+.5*e));if(j==0)d=-d;}
 d=normalize(d);vec2 n=vec2(-d.y,d.x);if(plug){int c=gl_VertexID-M*2-2;D=vec2(c<2?-10.:15.,(c&1)==0?-5.:5.);Q=vec2(2.,0.);put(p+d*D.x+n*D.y);return;}
 A=faint(abs(dot(go,n)));D=vec2(0.,(gl_VertexID&1)==0?-3.5:3.5);Q=vec2(g>0.?0.:1.,hot?1.:0.);put(p+n*D.y);}`, HEAD + `in vec2 D;in float A;flat in vec2 Q;out vec4 O;
float in1(float a,float b,float x){return clamp((min(x-a,b-x))*P.z+.5,0.,1.);}
void main(){if(Q.x>1.5){float h=in1(-4.,4.,D.y);O=vec4(LEAD,1.)*in1(-9.,6.,D.x)*h;float r=in1(-9.,-6.,D.x)*h,w=in1(6.,14.,D.x)*in1(-1.5,1.5,D.y);O=mix(O,vec4(LIVE,1.),r);O=O*(1.-w)+vec4(WIRE,1.)*w;return;}
 float y=abs(D.y),c=clamp(((Q.y>.5?1.4:1.2)-y)*P.z+.5,0.,1.),e=Q.x*clamp((2.5-y)*P.z+.5,0.,1.);O=(vec4(Q.y>.5?LIVE:LEAD,1.)*c+vec4(EDGE,1.)*e*(1.-c))*A;}`);
    /* the last picture made small: a point for each place the wires can be thick or thin */
    const SMALL = G.prog(V.VS, `#version 300 es
precision highp float;uniform sampler2D OLD;uniform vec2 M;out vec4 O;void main(){vec3 c=vec3(0.);for(int y=0;y<6;y++)for(int x=0;x<8;x++)c+=textureLod(OLD,(floor(gl_FragCoord.xy)+(vec2(float(x),float(y))+.5)/vec2(8.,6.))/M,0.).rgb;O=vec4(c/48.,1.);}`);
    /* the way of a line that is let go, by its own small steps: what is held stays, the free end comes down first */
    const swing = (m, most, power) => { const R = 96, d = new Float32Array((m + 1) * R * 2); for (let r = 0; r < R; r++) { const g = most * Math.pow(r / (R - 1), power); let X = 0, Y = 0; for (let j = 1; j <= m; j++) { const e = j / m, y = Math.min(0.9995, 2.4 * g * e * (1 + 0.5 * e)) / m; X += Math.sqrt(1 / m / m - y * y); Y += y; d[(r * (m + 1) + j) * 2] = X; d[(r * (m + 1) + j) * 2 + 1] = Y; } } return G.tex(m + 1, R, { nearest: true, internal: gl.RG32F, format: gl.RG, type: gl.FLOAT, data: d }); };
    yield G.compiled; const leadSwing = swing(26, 3, 2); yield; let fallSwing = null, fallM = 0, leadBuf = gl.createBuffer(), leadVa = gl.createVertexArray(), none = gl.createVertexArray(), M = null; for (const q of [SHEET, SMALL]) G.warm(q); G.warm(FALL, null, none); G.warm(LEADS, null, none);
    const colours = (u, c) => { for (const n of ['ground', 'wire', 'deep', 'lead', 'edge', 'live']) if (u[n.toUpperCase()]) gl.uniform3fv(u[n.toUpperCase()], U.rgb(c[n])); };
    return {
      *start(a) {
        const n = Math.min(168, Math.round(a.h / 5.6)), m = Math.min(156, Math.round(a.w / 8)), dark = !!a.dark, r = A.rng(41), cx = a.box.x + a.box.s / 2, cy = a.box.y + a.box.s / 2, s = a.h / n; if (V.calm) { M = { n, m, s, dark, cx, cy }; return; }
        /* asked for on the side, so that nobody waits for the card */
        const t0 = G.tex(m, n), f = G.fbo(t0), pb = gl.createBuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.viewport(0, 0, m, n); gl.disable(gl.BLEND); SMALL.use(); G.bind(SMALL.u.OLD, 0, a.old); gl.uniform2f(SMALL.u.M, m, n); G.full();
        gl.bindBuffer(gl.PIXEL_PACK_BUFFER, pb); gl.bufferData(gl.PIXEL_PACK_BUFFER, m * n * 4, gl.STREAM_READ); gl.readPixels(0, 0, m, n, gl.RGBA, gl.UNSIGNED_BYTE, 0); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0); gl.flush(); yield () => gl.isContextLost() || gl.clientWaitSync(sync, 0, 0) !== gl.TIMEOUT_EXPIRED; gl.deleteSync(sync);
        const px = new Uint8Array(m * n * 4); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, pb); gl.getBufferSubData(gl.PIXEL_PACK_BUFFER, 0, px); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null); gl.deleteBuffer(pb); gl.deleteFramebuffer(f); gl.deleteTexture(t0); yield;
        /* its tones, one row to a wire: spread over all there is between the two inks, and each part set off from what is round it */
        const L = new Float32Array(m * n), hist = new Float32Array(64); for (let i = 0; i < m * n; i++) { L[i] = (px[i * 4] * 0.3 + px[i * 4 + 1] * 0.59 + px[i * 4 + 2] * 0.11) / 255; hist[Math.min(63, L[i] * 64 | 0)]++; } let sum = 0; for (let i = 0; i < 64; i++) { sum += hist[i]; hist[i] = sum / (m * n); }
        const bw = Math.ceil(m / 9), bh = Math.ceil(n / 9), B = new Float32Array(bw * bh), T = new Uint8Array(m * n); for (let y = 0; y < bh; y++) for (let x = 0; x < bw; x++) { let q = 0, c = 0; for (let Y = Math.floor(y * n / bh); Y < (y + 1) * n / bh; Y++) for (let X = Math.floor(x * m / bw); X < (x + 1) * m / bw; X++) { q += L[Y * m + X] || 0; c++; } B[y * bw + x] = q / c; }
        for (let y = 0, i = 0; y < n; y++) { const v = clamp((y + 0.5) / n * bh - 0.5, 0, bh - 1), y0 = Math.floor(v), y1 = Math.min(bh - 1, y0 + 1); for (let x = 0; x < m; x++, i++) { const u = clamp((x + 0.5) / m * bw - 0.5, 0, bw - 1), x0 = Math.floor(u), x1 = Math.min(bw - 1, x0 + 1), near = lerp(lerp(B[y0 * bw + x0], B[y0 * bw + x1], u - x0), lerp(B[y1 * bw + x0], B[y1 * bw + x1], u - x0), v - y0), w = L[i] * 63, k = Math.floor(w), e = lerp(hist[k], hist[Math.min(63, k + 1)], w - k), t = dark ? clamp(e * 0.3 + L[i] * 0.7 + (L[i] - near) * 0.8) : clamp(e * 0.55 + L[i] * 0.45 + (L[i] - near) * 0.9); T[i] = Math.round(255 * (dark ? Math.pow(t, 1.7) : Math.pow(1 - t, 1.1))); } }
        yield; const R = new Float32Array(n * 8);
        /* the leads: from the φ to places on both sides */
        const per = a.w < a.h ? 14 : 18, leads = []; [-1, 1].forEach((v) => { for (let j = 0; j < per; j++) leads.push({ v, y: (j + 0.3 + r() * 0.4) / per * a.h, at: 0.01 + r() * 0.13, sag: 20 + r() * 60, red: r() > 0.82 }); });
        for (let i = 0; i < n; i++) {
          const y = (i + 0.5) * s, w = {}; [-1, 1].forEach((v) => { let best = 1e9; leads.forEach((l) => { if (l.v === v) best = Math.min(best, l.at + 0.075 + Math.abs(l.y - y) / a.h * 0.75); }); w[v] = best + r() * 0.035; });
          const o = (i * 5) % 4, out = 0.39 + 0.3 * (0.62 * [0, 2, 1, 3][o] / 3 + 0.38 * Math.abs(y - cy) / Math.max(cy, a.h - cy)) + r() * 0.03, v = r() < 0.5 ? -1 : 1, red = r() > 0.955, len = 0.2 + r() * 0.05, f = r() * 6.28; R.set([w[-1], w[1], out, len], i * 4); R.set([v, red ? 1 : 0, f, 0], (n + i) * 4);
        }
        const st = Math.max(1, Math.round(m / 70)), fm = Math.ceil(m / st); if (fm !== fallM) { if (fallSwing) gl.deleteTexture(fallSwing); fallM = fm; fallSwing = swing(fm, 1.5 * 1.5 * 2.6, 2); }
        gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); const tones = G.tex(m, n, { nearest: true, internal: gl.R8, format: gl.RED, data: T }); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
        M = { n, m, s, dark, cx, cy, st, leads: leads.length, tones, rows: G.tex(n, 2, { nearest: true, internal: gl.RGBA32F, format: gl.RGBA, type: gl.FLOAT, data: R }) };
        gl.bindVertexArray(leadVa); gl.bindBuffer(gl.ARRAY_BUFFER, leadBuf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(leads.flatMap((l) => [l.v * (l.red ? 2 : 1), l.y, l.at, l.sag])), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0); gl.vertexAttribDivisor(0, 1); gl.bindVertexArray(null);
      },
      draw(a) {
        const set = (q) => { const u = q.use().u; G.bind(u.TONES, 1, M.tones || null); G.bind(u.ROWS, 2, M.rows || null); gl.uniform3f(u.P, a.w, a.h, a.dpr); gl.uniform4f(u.N, M.m, M.n, M.s, M.dark ? 1 : 0); gl.uniform1f(u.K, a.k); colours(u, M.dark ? NIGHT : DAY); return u; };
        let u = set(SHEET); G.bind(u.OLD, 0, a.old); gl.uniform1f(u.C, Math.round(M.cx * a.dpr)); gl.uniform1f(u.CALM, V.calm ? 1 : 0); G.full(); if (V.calm) return;
        gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); const q = Math.min(1, Math.sqrt(a.w * a.h / 1.296e6)), fade = (u, fast, least) => { const c = M.dark ? 4 : 1; gl.uniform2f(u.FADE, fast * q * c * a.w, Math.min(1, least * q * q * c)); };
        if (a.k < 0.7) { u = set(LEADS); G.bind(u.SWING, 3, leadSwing); fade(u, 0.31, 0.5); gl.uniform3f(u.X, M.cx, M.cy, a.box.s); gl.uniform1i(u.M, 26); gl.bindVertexArray(leadVa); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 54, M.leads); if (a.k < 0.23) gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 54, 4, M.leads); }
        if (a.k > 0.39) { u = set(FALL); G.bind(u.SWING, 3, fallSwing); fade(u, 0.139, 0.25); gl.uniform1f(u.ST, M.st); gl.uniform1i(u.M, fallM); gl.bindVertexArray(none); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, (Math.floor(M.m / M.st) + 1) * 2, M.n); }
        gl.bindVertexArray(null); gl.disable(gl.BLEND);
      },
      end() { if (M && M.tones) { gl.deleteTexture(M.tones); gl.deleteTexture(M.rows); } M = null; },
    };
  },
};
