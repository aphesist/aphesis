/* film: a sheet that keeps light. Everything the world shows is first light (L), then what the sheet has kept of it (E, which
   forgets slowly), then what the eye has grown used to (A, slower still), and a picture burnt in by a flash (Z). What is there
   now is silver; what the eye still has of a thing that is gone goes through the flight of colours (flight.js), and none of
   that is drawn: it comes out of the difference between those sheets.

     P   the plasters as they were last taken; they are taken again only when they have moved   rgb, and in a the lamp beside them, by itself
     W   the lamp in the hand, where it falls on them
     L   the light of one moment: plasters, pictures, what a screen adds (without them, P does)
     E   the exposure                                                                           rgb, and in a what the lamp in the hand has painted
     A   the eye's habit
     S   what is soft: the light that spreads in the sheet (halation, fog)                      rgb, and in a how used the eye is to each place
     Z   the last flash: how bright each place was when it went off

   What does not change while a page stands as it is, is worked out once and kept too: the coating with its dust and scratches,
   and where it has to stay dark for the words. */
/* chance and slow wandering along one line of time */
const rnd = (x) => U.hash(x, 0.37), drift = (x) => U.noise(x, 0.37);
const FILM = {
  common: `#version 300 es
precision highp float; precision highp sampler2D;
#define HERE ivec2(gl_FragCoord.xy)
#define sat(x) clamp(x,0.,1.)
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n1(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*n1(p);p=mat2(.8,.6,-.6,.8)*p*2.03+7.1;a*=.5;}return s;}
/* light through moving water: it gathers where the surface folds it onto itself. Seven waves, each written out */
float water(vec2 p,float t){vec3 h=vec3(0.);float s;${Array.from({ length: 7 }, (_, i) => { const k = 1.19 ** i, a = 0.4 + 2.4 * i, x = Math.cos(a) * k, y = Math.sin(a) * k, n = (v) => v.toFixed(7), c = 0.62 / (k * k); return `s=sin(dot(p,vec2(${n(x)},${n(y)}))+t*${n(0.7 + 0.35 * k)}+${n(a * 3)});h+=vec3(${n(x * x * c)},${n(x * y * c)},${n(y * y * c)})*s;`; }).join('')}
float j=abs((1.+h.x*1.15)*(1.+h.z*1.15)-h.y*h.y*1.32);return clamp(.16/(j+.045)-.16,0.,3.);}
float hi(vec3 c){return max(c.r,max(c.g,c.b));}
float sq(float x){return x*x;}
vec3 sq3(vec3 v){return v*v;}
`,
  /* the plasters */
  meshV: `#version 300 es
layout(location=0) in vec3 p; layout(location=1) in vec4 n;
uniform mat3 M; uniform vec3 LO,C; uniform float SZ,S,PS; uniform vec2 AT,R,J;
out vec3 N,P; out vec2 K; out vec3 O;
vec3 oct(vec2 e){vec3 v=vec3(e,1.-abs(e.x)-abs(e.y));if(v.z<0.)v.xy=(1.-abs(v.yx))*vec2(v.x>=0.?1.:-1.,v.y>=0.?1.:-1.);return normalize(v);}
void main(){O=p*SZ+LO;vec3 w=M*(O-C);float q=1./(1.-w.z*PS);vec2 s=AT+vec2(w.x,-w.y)*S*q;
N=M*oct(n.xy*255./127.-128./127.);P=vec3(s.x,-s.y,w.z*S*q);K=n.zw;vec2 c=(s+J)/R*2.-1.;gl_Position=vec4(c.x,-c.y,-w.z/24.,1.);}`,
  meshF: `
in vec3 N,P,O; in vec2 K; out vec4 o;
uniform vec3 RD,RC,QD,QC,FD,FC,LP; uniform float LR,LI,CW; uniform vec4 CUT; uniform vec2 GAIN;
void main(){vec3 n=normalize(N);if(!gl_FrontFacing)n=-n;
float ao=K.x,al=mix(.75,K.y*2.,.55),e=pow(1.-clamp(n.z,0.,1.),2.2);
vec3 c=RC*max(dot(n,RD),0.)*(.22+1.9*e)*pow(ao,.8);
c+=QC*max(dot(n,QD),0.)*(.22+1.9*e)*pow(ao,.8);
c+=FC*pow(max(dot(n,FD)*.8+.2,0.),1.6)*pow(ao,1.9);
vec3 l=LP-P;float r=length(l);
o=vec4(c,max(dot(n,l/r),0.)*pow(LI/r,LR)*mix(ao,1.,.15))*al*GAIN.x*smoothstep(0.,CW,dot(O,CUT.xyz)-CUT.w);if(!gl_FrontFacing)o*=.12;}`,
  /* the lamp in the hand on them, and nothing else */
  glowF: `
in vec3 N,P,O; in vec2 K; out vec4 o; uniform vec4 LAMP,CUT; uniform float CW;
void main(){vec3 n=normalize(N),q=vec3(LAMP.x-P.x,-LAMP.y-P.y,LAMP.z);if(!gl_FrontFacing)n=-n;
o=vec4(max(dot(n,normalize(q)),0.)*exp(-dot(q.xy,q.xy)/(LAMP.z*LAMP.z*2.6))*pow(K.x,1.4)*mix(.75,K.y*2.,.55)*smoothstep(0.,CW,dot(O,CUT.xyz)-CUT.w));if(!gl_FrontFacing)o*=.12;}`,
  /* the same as a shadow: only where it is */
  maskF: `
in vec3 N,P,O; in vec2 K; out vec4 o; uniform vec4 CUT; uniform vec3 COL; uniform float CW;
void main(){o=vec4(COL*smoothstep(0.,CW*.7,dot(O,CUT.xyz)-CUT.w),0.);}`,
  /* the same, as thickness: solid, what lies between the first skin and the last (x); hollow, a wall of one thickness, longer
     to go through where it is seen from the side (y) */
  thickF: `
in vec3 N,P,O; in vec2 K; out vec4 o; uniform vec4 CUT; uniform vec2 GAIN; uniform float S,CW;
void main(){float z=P.z/S,c=smoothstep(0.,CW,dot(O,CUT.xyz)-CUT.w),e=abs(normalize(N).z);o=vec4((gl_FrontFacing?z:-z)*GAIN.x*c+GAIN.y*c/max(e,.075),0.,0.,0.);}`,
  /* rods and bones as thickness, round, a bone hollow: each a stroke between two points in the plaster's own space */
  rodV: `#version 300 es
layout(location=0) in vec4 a; layout(location=1) in vec4 b; layout(location=2) in vec2 k;
uniform mat3 M; uniform vec3 C; uniform float S,PS; uniform vec2 AT,R; out vec2 u; out vec3 w; out vec2 vK; out float vS;
vec3 pr(vec3 o){vec3 v=M*(o-C);float g=1./(1.-v.z*PS);return vec3(AT+vec2(v.x,-v.y)*S*g,S*g);}
void main(){vec2 q=vec2(float(gl_VertexID&1)*2.-1.,float(gl_VertexID>>1)*2.-1.);vec3 A=pr(a.xyz),B=pr(b.xyz);vec2 d=B.xy-A.xy;float l=max(length(d),.01);d/=l;vec2 m=vec2(-d.y,d.x);float ra=a.w*A.z,rb=b.w*B.z,mx=max(ra,rb)*1.05;
vec2 s=mix(A.xy,B.xy,q.y*.5+.5)+d*q.y*mx+m*q.x*mx;u=vec2(q.x*mx,dot(s-A.xy,d));w=vec3(l,ra,rb);vec2 c=s/R*2.-1.;gl_Position=vec4(c.x,-c.y,0.,1.);vK=k;vS=S;}`,
  rodF: `
in vec2 u; in vec3 w; in vec2 vK; in float vS; out vec4 o; uniform float WG;
void main(){float l=w.x,t=clamp(u.y/l,0.,1.),r=mix(w.y,w.z,t);if(vK.x>.5)r*=mix(1.,.60,smoothstep(0.,.27,t)*smoothstep(1.,.73,t));
float e=max(max(-u.y,u.y-l),0.),d=length(vec2(u.x,e));if(d>r)discard;float h=2.*sqrt(max(r*r-d*d,0.));
if(vK.x>.5){float i=r*.66*smoothstep(.02,.24,t)*smoothstep(.98,.76,t);h-=.66*2.*sqrt(max(i*i-d*d,0.));h*=.86+.28*n1(u*.5/max(vS/60.,.3));}
o=vec4(0.,h/vS*vK.y*WG,0.,0.);}`,
  /* the light of one moment, `shed`: it is there already (0); or it comes from the plasters as they were taken, the lamp beside them
     at what it is worth now (1); or from a ray that goes through them, and what lets it through stays dark (2). One that trembles is not taken
     again for that: in TB, the part of the sheet it is on, it is looked up TS further on, between the points, without its edges getting softer */
  shed: (src) => 'uniform sampler2D I;uniform vec4 C;\n' + (src ? `uniform vec4 TB;uniform vec2 TS;
vec4 taken(){if(TS==vec2(0.)||gl_FragCoord.x<TB.x||gl_FragCoord.y<TB.y||gl_FragCoord.x>TB.z||gl_FragCoord.y>TB.w)return texelFetch(I,HERE,0);
vec2 z=vec2(textureSize(I,0)),q=gl_FragCoord.xy-TS,i=floor(q-.5)+.5,f=q-i,a=f*(-.5+f*(1.-.5*f)),b=1.+f*f*(-2.5+1.5*f),c=f*(.5+f*(2.-1.5*f)),d=f*f*(-.5+.5*f),m=b+c,u=(i+c/m)/z,v=(i-1.)/z,w=(i+2.)/z;
return max((textureLod(I,vec2(u.x,v.y),0.)*m.x*a.y+(textureLod(I,vec2(v.x,u.y),0.)*a.x+textureLod(I,u,0.)*m.x+textureLod(I,vec2(w.x,u.y),0.)*d.x)*m.y+textureLod(I,vec2(u.x,w.y),0.)*m.x*d.y)/(m.x*(a.y+d.y)+(a.x+m.x+d.x)*m.y),0.);}
` : '') + [`vec3 shed(){return texelFetch(I,HERE,0).rgb;}`, `vec3 shed(){vec4 t=taken();return (t.rgb+t.a*C.rgb)*C.w;}`,
    `uniform vec3 C0,C1;uniform vec4 PTR;uniform vec2 R,Q;
vec3 shed(){vec2 t=taken().rg,d=vec2(gl_FragCoord.x,Q.y-gl_FragCoord.y)*R/Q-PTR.xy;float p=1.-exp(-t.x*.20),q=1.-exp(-t.y*1.35);
return (C0*p*(.35+.65*p)+C1*q*(.5+.5*q))*(1.+1.3*PTR.w*exp(-dot(d,d)/(PTR.z*PTR.z*3.)))*C.w;}`][src],
  lightF: 'out vec4 o;void main(){o=vec4(shed(),0.);}',
  /* what the sheet keeps of it. K: how much of what it had, how much of what was painted, what the lamp in the hand adds, and whether anything is kept at all */
  keepF: `
out vec4 o; uniform sampler2D E0,W; uniform vec4 K; uniform float LW;
void main(){vec4 e=texelFetch(E0,HERE,0);float a=e.a*K.y;if(LW>0.)a+=texelFetch(W,HERE,0).r*LW*K.z;o=vec4(max(mix(shed(),e.rgb*K.w,K.x),vec3(0.)),min(a,3.));}`,
  /* a cell of a sheet of pictures, laid on as light */
  sprV: `#version 300 es
uniform vec4 AT; uniform vec2 R; uniform float ROT; out vec2 q;
void main(){vec2 c=vec2(float(gl_VertexID&1),float(gl_VertexID>>1));q=c;vec2 h=(c-.5)*AT.zw;float a=cos(ROT),b=sin(ROT);vec2 s=(AT.xy+vec2(h.x*a-h.y*b,h.x*b+h.y*a))/R*2.-1.;gl_Position=vec4(s.x,-s.y,0.,1.);}`,
  sprF: `
in vec2 q; out vec4 o; uniform sampler2D I; uniform vec4 CELL; uniform vec3 COL; uniform float FLIP,OV;
void main(){vec2 p=q;if(FLIP>.5)p.x=1.-p.x;float v=texture(I,CELL.xy+p*CELL.zw).r;o=vec4(COL*v,min(v*OV,1.));}`,
  /* the letter as light; its square is a little larger than the box of the φ */
  phiF: `
in vec2 q; out vec4 o; uniform sampler2D PHI; uniform vec4 AT; uniform vec3 COL; uniform float MIXU;
void main(){vec2 s=textureLod(PHI,(q*1.4+.05)/1.5,0.).rg;o=vec4(COL*smoothstep(1.,-1.,mix(s.r,s.g,MIXU)*AT.z/1.4),0.);}`,
  /* the lamp in the hand draws a line from where it was to where it is. What one frame adds begins softly and ends softly, and the
     next begins as this one ends: together they are one even line, however many frames there are */
  streakV: `#version 300 es
uniform vec4 PT; uniform vec2 R; uniform float M; out vec2 p;
void main(){p=mix(min(PT.xy,PT.zw)-M,max(PT.xy,PT.zw)+M,vec2(float(gl_VertexID&1),float(gl_VertexID>>1)));vec2 c=p/R*2.-1.;gl_Position=vec4(c.x,-c.y,0.,1.);}`,
  streakF: `
in vec2 p; out vec4 o; uniform vec4 PT; uniform vec2 PW;
float part(float u,float l,float s){vec2 v=clamp(vec2(u,u-l)/(s*2.5),-1.,1.);v*=1.5-.5*v*v;return .5*(v.x-v.y);}
void main(){vec2 b=PT.zw-PT.xy,q=p-PT.xy;float l=length(b);b/=max(l,1e-3);float u=dot(q,b),d=abs(q.x*b.y-q.y*b.x);
o=vec4(0.,0.,0.,PW.y*(exp(-d*d/(PW.x*PW.x))*part(u,l,PW.x)+.05*exp(-d/(PW.x*7.))*part(u,l,PW.x*7.)));}`,
  habitF: `
in vec2 uv; out vec4 o; uniform sampler2D E,A0; uniform float K;
void main(){vec4 e=texture(E,uv);o=vec4(mix(texelFetch(A0,HERE,0).rgb,min(e.rgb+vec3(e.a*.7),vec3(1.6)),K),1.);}`,
  /* one sheet on another, OFF where its corner lies there */
  addF: `
out vec4 o; uniform sampler2D I; uniform ivec2 OFF; void main(){o=texelFetch(I,HERE-OFF,0);}`,
  /* a flash goes off: how bright everything is, once */
  burnF: `
out vec4 o; uniform sampler2D I; uniform float K;
void main(){o=vec4(1.-exp(-hi(texelFetch(I,HERE,0).rgb)*K),0.,0.,1.);}`,
  /* the picture of the place one has left, as it goes from the eye: K how far, NG whether it is a negative */
  lastF: `
out vec4 o; uniform sampler2D I; uniform float K,NG;
void main(){vec3 c=texelFetch(I,HERE,0).rgb;float l=.66*mix(hi(c),1.-hi(c),NG);o=vec4(c,1.-smoothstep(l,l+.34,K));}`,
  /* how light spreads: down to smaller sheets and back; and the two of them that are seen, in their colours */
  downF: `
in vec2 uv; out vec4 o; uniform sampler2D I; uniform vec2 PX; uniform float FIRST;
vec3 g(vec2 q){vec4 c=texture(I,q);return c.rgb+vec3(c.a*FIRST);}
void main(){vec3 c=g(uv)*4.;c+=g(uv+PX*vec2(-1,-1));c+=g(uv+PX*vec2(1,-1));c+=g(uv+PX*vec2(-1,1));c+=g(uv+PX);o=vec4(c/8.,1.);}`,
  upF: `
in vec2 uv; out vec4 o; uniform sampler2D I,J; uniform vec2 PX; uniform float K;
void main(){vec3 c=vec3(0.);c+=texture(I,uv+PX*vec2(-2,0)).rgb;c+=texture(I,uv+PX*vec2(2,0)).rgb;c+=texture(I,uv+PX*vec2(0,-2)).rgb;c+=texture(I,uv+PX*vec2(0,2)).rgb;
c+=2.*(texture(I,uv+PX*vec2(-1,1)).rgb+texture(I,uv+PX*vec2(1,1)).rgb+texture(I,uv+PX*vec2(1,-1)).rgb+texture(I,uv+PX*vec2(-1,-1)).rgb);
o=vec4(texelFetch(J,HERE,0).rgb*(1.-K)+c/12.*K,1.);}`,
  haloF: `
in vec2 uv; out vec4 o; uniform sampler2D B,F; void main(){o=vec4(texture(B,uv).rgb*vec3(.16,.20,.34)+texture(F,uv).rgb*vec3(.20,.24,.46),0.);}`,
  /* how used the eye is to a place, whatever the colour was */
  usedF: `
out vec4 o; uniform sampler2D A; void main(){o=vec4(0.,0.,0.,hi(texelFetch(A,HERE,0).rgb));}`,
  /* the coating: how uneven it is (rg), the dust on it (b), and the lines where it is gone (a). Those are elsewhere now and again, and
     then nothing but them is drawn (0) */
  coatF: (all) => `
in vec2 uv; out vec4 o; uniform sampler2D WEAR; uniform vec2 R,SH; uniform float UN;
void main(){vec2 p=vec2(uv.x,1.-uv.y)*R,wp=p/UN/1024.;float s=texture(WEAR,vec2(fract(wp.x*.71+SH.x)*.5+.5,fract(wp.y*.71+SH.y))).r,s2=texture(WEAR,vec2(fract(wp.y*.64+.37)*.5+.5,fract(wp.x*.64+.11))).r,m=0.,m2=0.,w=0.;
${all ? 'm=fb(p*.0042/UN+3.1);m2=fb(p*.017/UN+9.);w=texture(WEAR,vec2(fract(wp.x*.93)*.5,fract(wp.y*.93))).r;' : ''}
o=vec4(m,m2,pow(w,1.35)*(.55+.75*m)/1.3,(s*.8+s2*.42)/1.22);}`,
  /* the places that stay dark: r the words of a screen, g the site's own signs (the senses, the passage, the name of a door, the player). Behind words they have
     corners, as lines of writing have; a sign has a round one, as a light that got in has. In b both of them, so wide on any page that no edge is seen */
  boxV: `#version 300 es
uniform vec4 B; uniform vec2 R; uniform float S; out vec2 p;
void main(){float w=max(S*2.6,70.);p=mix(B.xy-w,B.xy+B.zw+w,vec2(float(gl_VertexID&1),float(gl_VertexID>>1)));vec2 q=p/R*2.-1.;gl_Position=vec4(q.x,-q.y,0.,1.);}`,
  boxF: `
in vec2 p; out vec4 o; uniform vec4 B; uniform vec2 COL; uniform float S;
float far(vec2 q){vec2 h=B.zw*.5;float r=COL.y>0.?min(h.x,h.y):0.;q=abs(q-B.xy-h)-h+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
void main(){vec2 n=vec2(fb(p*.031),fb(p*.031+17.))-.5;o=vec4(COL*smoothstep(S,-S,far(p+n*S*(COL.y>0.?1.1:1.5))),max(COL.x,COL.y)*smoothstep(max(S*2.6,70.),-S*.6,far(p)),0.);}`,
  /* the mask of a colour negative, lit from behind; it is also what a closed lid lets through. Slow blots drift in it */
  negF: `
in vec2 uv; out vec4 o; uniform vec2 R; uniform float UN,T;
void main(){vec2 p=vec2(uv.x,1.-uv.y)*R;float b1=fb(p*.0019/UN+vec2(T*.021,-T*.013)),b2=fb(p*.0031/UN-vec2(T*.017,T*.011)+b1*1.7);vec2 q=p/R-vec2(.5,.48);float l=1.10-.62*dot(q,q)-.24*smoothstep(.46,.74,b1)-.20*smoothstep(.52,.78,b2);
o=vec4(vec3(.715,.330,.118)*l*mix(vec3(1.),vec3(1.05,.93,.72),smoothstep(.35,.7,b2)),1.);}`,
  /* the past places of the letter, each in the colour the letter had there: nineteen times its outline. Only the strips are drawn in which the
     outline can be, along short pieces of it (s, from and to), and wider where it is on its way (v, how fast, and OFF, how long it has been); what
     the line looks like is asked at every point. Each of the nineteen goes in a wave of its own, which is undone here to find where its strips must
     lie; and each has a depth of its own, so that two strips of one of them, where they meet, count once */
  trailV: `#version 300 es
precision highp float; layout(location=0) in vec4 s; layout(location=1) in float v; uniform vec4 TRC[19]; uniform vec3 BOX; uniform vec2 R,TRL; uniform float UN,T,WIDE,OFF; flat out vec4 col;
vec2 wave(vec2 w,float k){return vec2(sin(w.y*.021/UN+k*9.+T*.6),cos(w.x*.017/UN+k*7.))*k*2.6*UN;}
vec2 put(vec2 b,float k){vec2 w=BOX.xy+BOX.z*b,q=w-wave(w,k);q=w-wave(q,k);return q+TRL*k*1.14;}
void main(){col=TRC[gl_InstanceID];col.rgb*=pow(1.-col.w,.75);vec2 a=put(s.xy,col.w),b=put(s.zw,col.w),d=(b-a)/max(length(b-a),1e-3),c=vec2(float(gl_VertexID&1),float(gl_VertexID>>1&1))*2.-1.;
vec2 q=((c.x<0.?a:b)+(d*c.x+vec2(-d.y,d.x)*c.y)*(WIDE+v*OFF))/R*2.-1.;gl_Position=vec4(q.x,-q.y,.9-.1*float(gl_InstanceID),1.);}`,
  trailF: `
flat in vec4 col; out vec4 o; uniform sampler2D PHI; uniform vec3 BOX; uniform vec2 R,Q,TRL; uniform float UN,T,LINE,MIXU;
void main(){float k=col.w;vec2 w=vec2(gl_FragCoord.x,Q.y-gl_FragCoord.y)*R/Q-TRL*k*1.14;w+=vec2(sin(w.y*.021/UN+k*9.+T*.6),cos(w.x*.017/UN+k*7.))*k*2.6*UN;
vec2 s=textureLod(PHI,((w-BOX.xy)/BOX.z+.25)/1.5,0.).rg;float d=abs(mix(s.r,s.g,MIXU))*BOX.z;o=vec4(col.rgb*smoothstep(LINE,LINE*.25,d)*(.55+.45*n1(w*.05+k*31.)),0.);}`,
  /* and those of the title of a screen */
  nameV: `#version 300 es
precision highp float; uniform vec4 TRC[13],TB; uniform vec2 R,TT; flat out vec4 col; out vec2 q;
void main(){col=TRC[gl_InstanceID];q=vec2(float(gl_VertexID&1),float(gl_VertexID>>1));vec2 s=(TB.xy+TT*col.w+q*TB.zw)/R*2.-1.;gl_Position=vec4(s.x,-s.y,0.,1.);}`,
  nameF: `
flat in vec4 col; in vec2 q; out vec4 o; uniform sampler2D TWD; uniform vec4 TB; uniform float LINE;
void main(){o=vec4(col.rgb*smoothstep(LINE,LINE*.25,abs(textureLod(TWD,q,0.).r)*TB.w)*pow(1.-col.w,.8),0.);}`,
};
