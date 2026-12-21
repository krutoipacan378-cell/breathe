const NOISE = `
precision highp float;
varying vec2 v;
uniform float uT;
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
const mat2 R=mat2(.8,.6,-.6,.8);
float fbm3(vec2 p){float s=.53*noise(p);p=R*p*2.03;s+=.3*noise(p);p=R*p*2.01;return s+.17*noise(p);}
float fbm4(vec2 p){float s=.5*noise(p);p=R*p*2.03;s+=.27*noise(p);p=R*p*2.01;s+=.15*noise(p);p=R*p*2.02;return s+.08*noise(p);}
`

/** Небо: складчатые завесы сияния и облака. Яркость ограничена, чтобы текст поверх читался. */
export const SKY = `${NOISE}
uniform vec2 uRes;
uniform float uDawn,uCloud,uTintK,uLevel,uIntro,uDeep;
uniform vec3 uTint;
// Одна завеса: мягкая нижняя кромка, длинные лучи вверх.
vec2 veil(vec2 q,float base,float slope,float seed,float t){
  float fold=(noise(vec2(q.x*1.15+seed,t*.05+seed))-.5)*.5+(noise(vec2(q.x*2.9-t*.035,seed+t*.03))-.5)*.16;
  float d=q.y-base-slope*q.x-fold;
  float x=q.x+fold*1.4;
  float rays=.42+.58*noise(vec2(x*8.-t*.05,seed+t*.09))*(.55+.75*noise(vec2(x*21.+t*.07,seed*3.+t*.13)));
  float body=smoothstep(-.05,.06,d)*exp(-max(d,0.)*(3.1-rays));
  return vec2(body*rays*smoothstep(.12,.6,noise(vec2(q.x*.9+seed*2.,t*.04))+.16),clamp(d*2.3,0.,1.));
}
void main(){
  vec2 uv=v*.5+.5;float a=uRes.x/uRes.y;
  vec2 q=vec2((uv.x-.5)*clamp(a,.72,1.9)+.5,uv.y);
  float t=uT;
  float g=clamp(1.-uv.y+(uv.x-.5)*.22,0.,1.);
  vec3 night=g<.52?mix(vec3(.028,.04,.125),vec3(.098,.07,.245),g/.52):mix(vec3(.098,.07,.245),vec3(.03,.145,.2),(g-.52)/.48);
  vec3 dawn=g<.52?mix(vec3(.87,.89,.97),vec3(.965,.9,.935),g/.52):mix(vec3(.965,.9,.935),vec3(.86,.93,.945),(g-.52)/.48);

  // Первый вдох: завесы поднимаются снизу и разгораются.
  float rise=(1.-uIntro)*.45;
  vec2 v1=veil(q,.56+rise,.26,1.7,t),v2=veil(q,.74+rise,-.2,6.3,t*1.1),v3=veil(q,.2+rise,.16,11.9,t*.8);
  float hush=(1.-.62*uCloud)*(.82+.18*uLevel)*uIntro*(1.-.35*uDeep);
  vec3 teal=mix(vec3(.1,.72,.62),uTint,uTintK),violet=mix(vec3(.36,.27,.86),uTint,uTintK*.3),rose=mix(vec3(.82,.32,.66),uTint,uTintK*.6);
  night+=hush*(v1.x*1.05*mix(teal,violet,v1.y)+v2.x*.7*mix(violet,rose,v2.y)+v3.x*.5*mix(mix(teal,vec3(.16,.42,.9),.5),violet,v3.y));
  vec3 pt=mix(vec3(.6,.89,.87),uTint,uTintK*.35),pv=mix(vec3(.77,.74,.97),uTint,uTintK*.2),pr=vec3(1.,.8,.82);
  dawn=mix(dawn,mix(pt,pv,v1.y),min(1.,v1.x*1.25)*hush);
  dawn=mix(dawn,mix(pr,vec3(1.,.95,.88),v2.y),min(1.,v2.x*1.25)*hush);
  dawn=mix(dawn,mix(pv,pr,v3.y),v3.x*.8*hush);

  // Облака: дымка есть всегда, в «Улёте» она собирается и закрывает небо.
  vec2 c=q*vec2(1.7,2.7)+vec2(t*.018,-t*.004);
  vec2 w=vec2(fbm3(c*.8+t*.01),fbm3(c*.8+7.3-t*.012));
  float f=fbm4(c+w*.6);
  float lit=f-fbm4(c+w*.6+vec2(-.12,.34));
  float cover=smoothstep(.56-.4*uCloud,.82-.2*uCloud,f+.08*uLevel*uCloud)*(.18+.8*uCloud);
  float shade=clamp(.5+lit*2.2,0.,1.);
  night=mix(night,mix(vec3(.1,.12,.31),mix(vec3(.36,.43,.76),vec3(.5,.42,.74),uv.x),shade),cover);
  dawn=mix(dawn,mix(vec3(.83,.83,.95),mix(vec3(1.,.985,.99),vec3(1.,.92,.92),uv.x*.5),shade),cover);

  night*=mix(.55,1.,uIntro)*(1.-.18*uDeep);
  dawn=mix(mix(dawn,vec3(.97,.96,.99),.5),dawn,uIntro);
  float L=dot(pow(night,vec3(2.2)),vec3(.2126,.7152,.0722))+1e-5;
  float k=L/.078;k*=k;k*=k;
  night*=pow(1./pow(1.+k,.25),1./2.2);
  vec3 col=mix(night,dawn,uDawn);
  col+=(hash(gl_FragCoord.xy+fract(t))-.5)/170.;
  gl_FragColor=vec4(col,1.);
}`

/** Во сколько раз холст орба больше самого орба: место для дымки и клочьев. */
export const ORB_EXTENT = 1.7

const ORB_HEAD = `${NOISE}
uniform vec3 uCore,uMid,uGlow;
uniform float uLean,uLevel,uDawn,uPixel;
uniform vec2 uPoint;
`

/** Шёлковая сфера: складки ткани внутри, перелив по краю, дымка вокруг. */
export const SPHERE = `${ORB_HEAD}
void main(){
  vec2 p=v*${ORB_EXTENT.toFixed(2)};float r=length(p);
  if(r>1.69){gl_FragColor=vec4(0.);return;}
  float t=uT;
  vec2 dir=p/max(r,.001);
  float wisp=fbm3(dir*1.5+vec2(t*.05,-t*.04)+r*.7);
  float haze=exp(-max(r-1.,0.)*5.2)*(.1+.85*wisp)*(.5+.3*uLevel)*smoothstep(1.69,1.2,r);
  vec3 halo=mix(uGlow,uMid,.45);
  vec3 col=halo;
  float inside=1.-smoothstep(1.-2.2*uPixel,1.,r);
  if(inside>0.){
    float z=sqrt(max(0.,1.-r*r));
    vec2 s=p*1.55/(.62+z);
    vec2 w=vec2(fbm3(s*.75+vec2(t*.055,-t*.03)),fbm3(s*.75+vec2(4.7-t*.04,t*.05)));
    vec2 q=s+(w-.5)*1.25;
    float silk=noise(q*vec2(.7,1.1)+t*.03)*.7+noise(q*vec2(1.3,2.)-t*.025)*.3;
    float a=q.y*2.+q.x*.9+silk*4.2+w.x*2.;
    float fold=.5+.5*sin(a*1.3);
    float sheen=pow(.5+.5*sin(a*1.3+.8),4.);
    vec3 deep=mix(uGlow,uMid,uDawn*.45)*mix(.86,.97,uDawn);
    col=mix(deep,uMid,smoothstep(-.25,.95,fold*.5+silk*.55));
    vec2 lp=p-vec2(uLean*.36+uPoint.x*.32,.16-uPoint.y*.26);
    float heart=exp(-dot(lp,lp)*2.3);
    col=mix(col,uCore,heart*(.56+.24*fold));
    col=mix(col,uCore,sheen*.3*(.35+.65*z));
    col=mix(col,deep,smoothstep(.45,1.15,r-.3*p.y-.12)*.62);
    float rim=pow(1.-z,2.1);
    vec3 irid=.5+.5*cos(6.2832*(vec3(0.,.33,.67)+silk*.9+dir.x*.18-dir.y*.22+t*.012));
    col=mix(col,mix(uMid,irid,.62)*.55+uCore*.45,rim*(.28+.4*smoothstep(-.7,.9,p.y)));
    col+=uCore*pow(rim,3.)*smoothstep(-.1,1.,dir.y+.25*dir.x)*.28;
    vec2 hp=(p-vec2(-.34+uPoint.x*.22,.52-uPoint.y*.18))*mat2(.83,.56,-.56,.83)*vec2(2.1,4.2);
    col+=vec3(.11)*exp(-dot(hp,hp));
  }
  float alpha=mix(haze,1.,inside);
  col=min(mix(halo,col,inside),1.);
  gl_FragColor=vec4(col*alpha,alpha);
}`

/** Облако ваты: девять мягких комков, край тает, клочья медленно отплывают, свет падает сверху. */
export const CLOUD = `${ORB_HEAD}
float lump(vec2 p){vec2 a=vec2(noise(p),noise(R*p*2.1+3.7));a=a*2.-1.;a=sqrt(a*a+.05);return a.x*.72+a.y*.28;}
// Высота ваты над плоскостью: плавный максимум комков и мелкая пушистость.
float wool(vec2 p){
  float s=exp(11.*(.4-dot(p,p)));
  for(int i=0;i<8;i++){
    float f=float(i);
    float a=f*.7854+.35+.28*sin(uT*.07+f*2.3);
    vec2 c=vec2(cos(a)*.66,sin(a)*.5+.03*sin(uT*.11+f));
    float size=.37+.07*sin(f*2.6+uT*.08);
    s+=exp(11.*(size*size-dot(p-c,p-c)));
  }
  return log(s)/11.+(lump(p*1.9+vec2(uT*.03,-uT*.015))-.4)*.13;
}
void main(){
  vec2 p=v*${ORB_EXTENT.toFixed(2)};float r=length(p);
  if(r>1.69){gl_FragColor=vec4(0.);return;}
  vec2 sway=vec2(noise(p*1.1+uT*.05),noise(p*1.1+9.-uT*.05))-.5;
  vec2 q=p*1.02+sway*.16;
  float h=wool(q);
  float light=.5+(h-wool(q+vec2(-.07,.13)))*.95+(h-wool(q+vec2(-.17,.32)))*.62;
  vec2 lp=p-vec2(uLean*.4+uPoint.x*.3,.12-uPoint.y*.24);
  light+=exp(-dot(lp,lp)*1.8)*.16;
  light=clamp(light,0.,1.);
  vec3 shadow=mix(uMid,uGlow,mix(.42,.1,uDawn)),soft=mix(uMid,uCore,.5),top=mix(uCore,vec3(1.),.5);
  vec3 col=mix(shadow,soft,smoothstep(.1,.6,light));
  col=mix(col,top,smoothstep(.45,.95,light)*.95);
  float body=smoothstep(-.3,.2,h);
  float wisps=smoothstep(.42,.85,fbm3(vec2(q.x*1.1-uT*.03,q.y*2.1)+4.)+.3-.22*r)*.34;
  float alpha=max(body*body*(3.-2.*body)*.97,wisps)*smoothstep(1.66,1.,r);
  col=mix(soft,col,smoothstep(.1,.95,body));
  gl_FragColor=vec4(col*alpha,alpha);
}`
