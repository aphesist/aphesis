/* From room to room. What one stands before is a wall of shutters, as at the gate: each of its leaves has a motor of its own. The upper ones are drawn up
   and the lower ones let down, those near the sign first; and behind them is the next room. A leaf has a black end, and what hung on it still hangs. */
const PARTS = {
  ms: 780, cut: (a, b) => (a === 'front' || b === 'front' || a === 'gate' || b === 'gate' ? 0 : b === 'home' && a !== 'descent' ? 0.1 : 0.03),
  glsl: `
float leaf(float i,float w){return (i+(h1(vec2(i,3.7))-.5)*.62)*w;}
vec4 part(vec2 p,float k){
 float n=max(5.,floor(R.x/D/118.+.5)),w=R.x/n,i=floor(p.x/w+.5);if(p.x<leaf(i,w))i-=1.;else if(p.x>=leaf(i+1.,w))i+=1.;
 float a=leaf(i,w),b=leaf(i+1.,w),r=h1(vec2(i,11.3)),s=h1(vec2(i,27.1)),c=R.y*(.5+.3*(s-.5)),far=abs((a+b)*.5-FROMX)/R.x,rim=96.*D;
 vec2 u=clamp((k-vec2(.3,.34)*far-vec2(.1*r,.1*fract(r*7.3)))/.6,0.,1.);u=u*u*(1.7-.7*u);
 float up=u.x*(c+rim),lo=u.y*(R.y-c+rim),y0=c-up,y1=c+lo,by=min(p.x-a,b-p.x);vec3 dark=mix(INKC,NPAPER,NIGHT),line=mix(INKC,NINK,NIGHT);
 vec2 on=clamp(vec2(up,lo)/(7.*D),0.,1.);
 if(p.y<y0){float d=y0-p.y;vec3 q=was(vec2(p.x,p.y+up)).rgb;
  if(d<(4.+7.*s)*D*on.x)q=d<1.3*D*on.x?line:dark;if(by<.75*D*on.x)q=line;return vec4(q,1.);}
 if(p.y>y1){float d=p.y-y1;vec3 q=was(vec2(p.x,p.y-lo)).rgb;
  if(d<(3.+5.*r)*D*on.y)q=d<1.3*D*on.y?line:dark;if(by<.75*D*on.y)q=line;return vec4(q,1.);}
 /* what hangs from the upper one */
 float d=p.y-y0;for(int j=0;j<3;j++){float g=h1(vec2(i,50.+float(j)));if(g<.35)continue;float x=mix(a,b,.14+.33*float(j)+.08*g),l=(16.+74.*g*g)*D*min(1.,up/(60.*D));
  if(abs(p.x-x)<(.55+.5*g)*D&&d<l)return vec4(line,1.);if(g>.8&&abs(p.x-x)<2.6*D&&d>l&&d<l+7.*D*on.x)return vec4(line,1.);}
 /* and the shadow of it on what stands behind */
 float sh=(1.-smoothstep(0.,30.*D,d))*on.x;if(sh>0.&&fract((p.x+p.y)/(3.6*D))<.62*sh)return vec4(dark,1.);
 return vec4(0.);}`,
};
