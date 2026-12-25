import{m as qe}from"./commun-GXI5Y7BK.js";import{a as xe,c as Q,e as L}from"./commun-URRXLMAL.js";import{m as R}from"./commun-642U7NGE.js";import"./commun-3I6VS67R.js";qe();var we=`.heatwave-container {
  position: relative;
  width: 100%;
  height: 100%;
  overflow: hidden;
}

.heatwave-canvas {
  position: absolute;
  inset: 0;
  display: block;
  width: 100%;
  height: 100%;
}
`;var z=8,V=3,be=2400,N=3.4,ye=2.8,Se=["#4a3a9c","#8eb2ea","#6e8c3c","#d6f2ef","#f2d48c"],Je=`#version 300 es
void main() {
  vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`,Ze=`#version 300 es
precision highp float;

uniform vec2 uRes;
uniform float uTime;
uniform vec3 uColors[${z}];
uniform float uColorCount;
uniform vec4 uBackground;
uniform vec2 uOrigin;
uniform float uScale;
uniform float uAngle;
uniform float uSpacing;
uniform float uSpread;
uniform float uStretch;
uniform float uSharpness;
uniform float uHeat;
uniform float uFill;
uniform float uHaze;
uniform float uGrain;
uniform float uSeed;
uniform float uShimmer;
uniform float uFlow;
uniform vec4 uCursor;
uniform vec2 uDrag;
uniform vec2 uWaves[${V}];
uniform vec2 uIntro;
uniform float uFade;
uniform float uOpacity;
out vec4 outColor;

uint hashu(uint x) {
  x ^= x >> 16u; x *= 0x7feb352du;
  x ^= x >> 15u; x *= 0x846ca68bu;
  x ^= x >> 16u; return x;
}
float hash12(vec2 p) {
  ivec2 c = ivec2(floor(p));
  uint h = hashu(uint(c.x) * 0x9e3779b9u ^ hashu(uint(c.y) + 0x7f4a7c15u));
  return float(h) / 4294967295.0;
}
float speckle(vec2 p) {
  ivec2 c = ivec2(floor(p));
  uint h = hashu(uint(c.x) * 0x9e3779b9u ^ hashu(uint(c.y) + 0x7f4a7c15u + uint(uSeed) * 0x632be5abu));
  return float(h) / 4294967295.0;
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = hash12(i);
  float b = hash12(i + vec2(1.0, 0.0));
  float c = hash12(i + vec2(0.0, 1.0));
  float d = hash12(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

vec4 ramp(float v) {
  float x = clamp(v, 0.0, 1.0) * uColorCount;
  vec3 c = vec3(0.0);
  float keep = 1.0;
  for (int i = 0; i < ${z}; i++) {
    if (float(i) >= uColorCount) break;
    float w = smoothstep(float(i), float(i) + 1.0, x);
    c = mix(c, uColors[i], w);
    keep *= 1.0 - w;
  }
  return vec4(c, 1.0 - keep);
}

float feather(float x, float w) {
  if (w <= 0.0) return 1.0;
  float t = clamp(min(x, 1.0 - x) / w, 0.0, 1.0);
  return t * t * t * (t * (t * 6.0 - 15.0) + 10.0);
}

void main() {
  vec2 R  = max(uRes, vec2(1.0));
  vec2 uv = gl_FragCoord.xy / R;
  float t = uTime;

  vec2 P = (uv - uOrigin) * vec2(R.x / R.y, 1.0) * uScale;
  vec2 toCursor = P - uCursor.xy;
  float spot = dot(toCursor, toCursor);
  float near = exp(-spot / 0.035);
  P -= toCursor * uCursor.w * near + uDrag * exp(-spot / 0.07);
  if (uShimmer > 0.0) {
    vec2 drift = vec2(0.0, -uFlow);
    float n1 = noise(P * vec2(6.0, 4.0) + drift) + 0.5 * noise(P * vec2(13.0, 9.0) + drift * 1.7 + 17.0);
    float n2 = noise(P * vec2(5.0, 7.0) + drift * 1.3 + 31.0);
    P += uShimmer * vec2(0.02 * (n1 - 0.75), 0.01 * (n2 - 0.5));
  }
  float ca = cos(uAngle);
  float sa = sin(uAngle);
  P = vec2(ca * P.x - sa * P.y, sa * P.x + ca * P.y);
  vec2 Q = P * vec2(uStretch, 1.0);
  float r  = length(Q);
  float th = atan(Q.x, Q.y);

  float rise = pow(max(r, 1e-4), 0.65) * 6.5;
  float u = rise / uSpacing - t * 0.15;
  float f = fract(u);

  float sp = f < 0.6 ? 0.5 * f / 0.6 : 0.5 + 0.5 * (f - 0.6) / 0.4;

  float ang  = exp(-pow(abs(th) / (0.68 * uSpread), 2.4));
  float wave = pow(sin(3.14159265 * sp), (1.6 + 2.6 * (1.0 - ang)) * uSharpness);

  float amp = 0.55 + 0.10 * smoothstep(0.14, 0.28, r)
                   + 0.10 * smoothstep(0.28, 0.43, r)
                   + 0.13 * smoothstep(0.43, 0.63, r)
                   + 0.12 * smoothstep(0.63, 0.85, r);
  float core = smoothstep(0.02, 0.12, r);
  amp *= core;

  float floorv = uFill * smoothstep(0.45, 0.85, r);
  float v = amp * ang * mix(wave, 1.0, floorv);
  v += uHaze * exp(-pow(th / uSpread, 2.0)) * smoothstep(0.03, 0.3, r);
  v *= uHeat;

  for (int k = 0; k < ${V}; k++) {
    vec2 pulse = uWaves[k];
    if (pulse.y <= 0.0) continue;
    float band = rise - pulse.x;
    v += pulse.y * exp(-band * band / 0.2) * ang * core * mix(0.35, 1.0, wave);
  }
  v *= 1.0 + uCursor.z * near;
  v += uCursor.z * near * 0.05 * ang;
  v *= 1.0 - smoothstep(uIntro.x - 1.1, uIntro.x, rise);
  v += uIntro.y * exp(-pow((rise - uIntro.x + 0.45) / 0.4, 2.0)) * ang * core * mix(0.3, 1.0, wave) * 0.5;

  vec4 ink = ramp(v);
  ink *= feather(uv.x, uFade * 0.34) * feather(uv.y, uFade * 0.44);
  float speck = (speckle(gl_FragCoord.xy) - 0.5) * uGrain + (hash12(gl_FragCoord.xy) - 0.5) / 255.0;
  if (uBackground.a > 0.5) {
    vec3 col = ink.rgb + uBackground.rgb * (1.0 - ink.a) + speck;
    outColor = vec4(clamp(col, 0.0, 1.0), 1.0) * uOpacity;
    return;
  }
  vec3 col = ink.rgb + speck * ink.a;
  outColor = vec4(clamp(col, 0.0, ink.a), ink.a) * uOpacity;
}`,je=["uRes","uTime","uColors","uColorCount","uBackground","uOrigin","uScale","uAngle","uSpacing","uSpread","uStretch","uSharpness","uHeat","uFill","uHaze","uGrain","uSeed","uShimmer","uFlow","uCursor","uDrag","uWaves","uIntro","uFade","uOpacity"],et=["bottom","top","left","right","center"],h=(r,l,m)=>Math.min(m,Math.max(l,r)),d=(r,l)=>{let m=Number(r);return Number.isFinite(m)?m:l},Ce=(r,l,m)=>{let c=r.createShader(l);return c?(r.shaderSource(c,m),r.compileShader(c),!r.getShaderParameter(c,r.COMPILE_STATUS)&&!r.isContextLost()&&console.error(r.getShaderInfoLog(c)),c):null},tt=r=>{let l=Ce(r,r.VERTEX_SHADER,Je),m=Ce(r,r.FRAGMENT_SHADER,Ze),c=l&&m?r.createProgram():null;if(!l||!m||!c)return l&&r.deleteShader(l),m&&r.deleteShader(m),null;if(r.attachShader(c,l),r.attachShader(c,m),r.linkProgram(c),r.deleteShader(l),r.deleteShader(m),!r.getProgramParameter(c,r.LINK_STATUS))return r.isContextLost()||console.error(r.getProgramInfoLog(c)),r.deleteProgram(c),null;let A={};for(let F of je)A[F]=r.getUniformLocation(c,F);return{program:c,uniforms:A}},ot=(r,l)=>r==="top"?{x:.5,y:.92,angle:Math.PI,scale:1}:r==="left"?{x:.08,y:.5,angle:Math.PI/2,scale:1/l}:r==="right"?{x:.92,y:.5,angle:-Math.PI/2,scale:1/l}:r==="center"?{x:.5,y:.5,angle:0,scale:1.84}:{x:.5,y:.08,angle:0,scale:1},rt=({colors:r=Se,backgroundColor:l="transparent",source:m="bottom",tilt:c=0,spacing:A=1,spread:F=1,stretch:ke=1,sharpness:Ee=1,heat:Pe=1,fill:Re=.3,haze:Le=.25,shimmer:Ae=0,speed:Fe=1,grain:Ie=.25,fade:He=0,opacity:Oe=1,intro:De=!0,mouseInteraction:Te=!0,mouseStrength:_e=1,clickWave:We=!0,paused:Ge=!1,dpr:Ne,className:q="",...ze})=>{let Y=L(null),J=L(null),U=L(null),[Ve,Ue]=xe(0),Z={colors:(Array.isArray(r)&&r.length?r:Se).slice(0,z).map(String),backgroundColor:String(l||"transparent"),source:et.includes(m)?m:"bottom",tilt:h(d(c,0),-180,180),spacing:h(d(A,1),.2,4),spread:h(d(F,1),.1,6),stretch:h(d(ke,1),.25,4),sharpness:h(d(Ee,1),.1,6),heat:h(d(Pe,1),0,4),fill:h(d(Re,.3),0,1),haze:h(d(Le,.25),0,1),shimmer:h(d(Ae,0),0,2),speed:h(d(Fe,1),-10,10),grain:h(d(Ie,.25),0,1),fade:h(d(He,0),0,1),opacity:h(d(Oe,1),0,1),intro:De,mouseInteraction:Te,mouseStrength:h(d(_e,1),0,3),clickWave:We,paused:Ge,dpr:Ne},x=L(Z);return x.current=Z,Q(()=>{U.current?.()}),Q(()=>{let C=Y.current,p=J.current;if(!C||!p)return;let n=p.getContext("webgl2",{alpha:!0,premultipliedAlpha:!0,antialias:!1,depth:!1,stencil:!1,powerPreference:"default"});if(!n)return;let I=tt(n);if(!I)return;let j=n.createVertexArray(),B=document.createElement("canvas");B.width=1,B.height=1;let M=B.getContext("2d",{willReadFrequently:!0}),H=window.matchMedia?.("(prefers-reduced-motion: reduce)").matches??!1,X=new Float32Array(z*3),O=new Float32Array(V*2),g=[0,0,0,0],t={time:0,flow:0,clock:0,frame:0,surge:0,intro:x.current.intro&&!H&&!x.current.paused?0:N+1,width:1,height:1,paletteKey:"",backgroundKey:"",colorCount:1,pointer:{x:0,y:0,inside:!1,placed:!1},cursor:{x:.5,y:.5,glow:0,energy:0},trail:{x:.5,y:.5},drag:{x:0,y:0},waves:[]},v=0,k=0,D=!0,$=!0,T=!1,ee=o=>{if(!M||!o)return[0,0,0,0];let a=/^[0-9a-f]{3,8}$/i.test(o)?`#${o}`:o;M.clearRect(0,0,1,1),M.fillStyle="rgba(0, 0, 0, 0)",M.fillStyle=a,M.fillRect(0,0,1,1);let[i,s,u,e]=M.getImageData(0,0,1,1).data;return[i/255,s/255,u/255,e/255]},Be=o=>{let a=o.colors.join("|");if(a!==t.paletteKey&&(t.paletteKey=a,X.fill(0),o.colors.forEach((i,s)=>X.set(ee(i).slice(0,3),s*3)),t.colorCount=o.colors.length),o.backgroundColor!==t.backgroundKey){t.backgroundKey=o.backgroundColor;let[i,s,u,e]=ee(o.backgroundColor);g[0]=i,g[1]=s,g[2]=u,g[3]=e>.5?1:0}},K=()=>{if(T)return;let o=x.current;Be(o);let a=p.width,i=p.height,s=t.width/t.height,u=ot(o.source,s),e=I.uniforms;n.bindFramebuffer(n.FRAMEBUFFER,null),n.viewport(0,0,a,i),n.disable(n.BLEND),n.useProgram(I.program),n.bindVertexArray(j),n.uniform2f(e.uRes,a,i),n.uniform1f(e.uTime,t.time),n.uniform3fv(e.uColors,X),n.uniform1f(e.uColorCount,t.colorCount),n.uniform4f(e.uBackground,g[0],g[1],g[2],g[3]),n.uniform2f(e.uOrigin,u.x,u.y),n.uniform1f(e.uScale,u.scale),n.uniform1f(e.uAngle,u.angle+o.tilt*Math.PI/180),n.uniform1f(e.uSpacing,o.spacing),n.uniform1f(e.uSpread,o.spread),n.uniform1f(e.uStretch,.68/o.stretch),n.uniform1f(e.uSharpness,o.sharpness),n.uniform1f(e.uHeat,o.heat),n.uniform1f(e.uFill,o.fill),n.uniform1f(e.uHaze,o.haze*.1),n.uniform1f(e.uGrain,o.grain),n.uniform1f(e.uSeed,t.frame),n.uniform1f(e.uShimmer,o.shimmer),n.uniform1f(e.uFlow,t.flow);let{cursor:f}=t,b=f.glow*Math.min(.3,.1*o.mouseStrength),E=f.glow*o.mouseStrength*(.28+.5*f.energy);n.uniform4f(e.uCursor,(f.x-u.x)*s*u.scale,(f.y-u.y)*u.scale,E,b),n.uniform2f(e.uDrag,t.drag.x*s*u.scale,t.drag.y*u.scale),O.fill(0),t.waves.forEach((S,P)=>{let W=t.clock-S.start,G=h(1-W/ye,0,1);O[P*2]=-.4+W*3.8,O[P*2+1]=.7*Math.pow(G,1.6)*S.strength}),n.uniform2fv(e.uWaves,O);let y=h(t.intro/N,0,1),_=1-(1-y)*(1-y);n.uniform2f(e.uIntro,y>=1?1e3:-.6+_*10.6,y>=1?0:1-_),n.uniform1f(e.uFade,o.fade),n.uniform1f(e.uOpacity,o.opacity),n.drawArrays(n.TRIANGLES,0,3),n.bindVertexArray(null)},te=()=>{let o=x.current,a=Math.max(1,C.clientWidth),i=Math.max(1,C.clientHeight),s=Math.min(o.dpr||window.devicePixelRatio||1,2),u=Math.max(a,i)*s,e=u>be?s*be/u:s,f=Math.max(1,Math.round(a*e)),b=Math.max(1,Math.round(i*e));(p.width!==f||p.height!==b)&&(p.width=f,p.height=b),t.width=a,t.height=i,K()},oe=o=>{if(v=0,!$||!D||document.hidden||T)return;let a=x.current,i=k?Math.min(.05,(o-k)/1e3):0;k=o;let s=!a.paused&&!H,{pointer:u,cursor:e,trail:f,drag:b}=t;s?(t.clock+=i,t.frame=(t.frame+1)%4096,t.intro+=i,t.surge*=Math.exp(-i/.6),t.time+=i*a.speed*(1+t.surge*2.5),t.flow+=i*(.7+Math.abs(a.speed)*.3),t.waves=t.waves.filter(S=>t.clock-S.start<ye)):t.intro<N&&(t.intro=N+1);let E=a.mouseInteraction&&u.inside&&!H,y=E?1:0;if(i>0){if(E){let Xe=u.x/t.width,$e=1-u.y/t.height,pe=1-Math.exp(-i/.06),ge=(Xe-e.x)*pe,ve=($e-e.y)*pe;e.x+=ge,e.y+=ve;let Ke=t.width/t.height,Qe=Math.hypot(ge*Ke,ve)/i;e.energy+=(Math.min(1,Qe*.8)-e.energy)*(1-Math.exp(-i/.25))}else e.energy*=Math.exp(-i/.4);let S=1-Math.exp(-i/.22);f.x+=(e.x-f.x)*S,f.y+=(e.y-f.y)*S;let P=.035*Math.min(a.mouseStrength,2)*e.glow,W=t.width/t.height,G=(e.x-f.x)*.7,me=(e.y-f.y)*.7,he=Math.hypot(G*W,me),de=he>P?P/he:1;b.x=G*de,b.y=me*de,e.glow+=(y-e.glow)*(1-Math.exp(-i/(E?.3:.55)))}K();let _=Math.hypot(e.x-f.x,e.y-f.y)>5e-4||e.energy>.002||Math.abs(y-e.glow)>.002;s||_?v=requestAnimationFrame(oe):k=0},w=()=>{!v&&$&&D&&!document.hidden&&!T&&(v=requestAnimationFrame(oe))},re=o=>{let a=C.getBoundingClientRect(),i=o.clientX-a.left,s=o.clientY-a.top;return{x:i,y:s,inside:i>=0&&s>=0&&i<=a.width&&s<=a.height}},ne=o=>{let a=re(o),{pointer:i,cursor:s,trail:u}=t;a.inside&&!i.placed&&s.glow<.05&&(s.x=a.x/Math.max(t.width,1),s.y=1-a.y/Math.max(t.height,1),u.x=s.x,u.y=s.y),i.x=a.x,i.y=a.y,i.inside=a.inside,i.placed=a.inside,w()},ae=o=>{let a=x.current;if(!(!a.mouseInteraction||!a.clickWave||o.button!==0||H||a.paused||o.target instanceof Element&&o.target.closest('a, button, input, textarea, select, label, [role="button"]')||!re(o).inside)){for(t.surge=Math.min(1.5,t.surge+1),t.waves.push({start:t.clock,strength:Math.min(1.5,.5+.5*a.mouseStrength)});t.waves.length>V;)t.waves.shift();w()}},ie=()=>{t.pointer.inside=!1,t.pointer.placed=!1,w()},se=()=>{k=0,w()},ue=o=>{o.preventDefault(),T=!0,cancelAnimationFrame(v),v=0},ce=()=>Ue(o=>o+1),le=new ResizeObserver(te);le.observe(C);let fe=new IntersectionObserver(o=>{D=o.some(a=>a.isIntersecting),D&&(k=0,w())});return fe.observe(C),window.addEventListener("pointermove",ne,{passive:!0}),window.addEventListener("pointerdown",ae),document.documentElement.addEventListener("pointerleave",ie),document.addEventListener("visibilitychange",se),p.addEventListener("webglcontextlost",ue),p.addEventListener("webglcontextrestored",ce),te(),w(),U.current=()=>{v||K(),w()},()=>{$=!1,cancelAnimationFrame(v),U.current=null,le.disconnect(),fe.disconnect(),window.removeEventListener("pointermove",ne),window.removeEventListener("pointerdown",ae),document.documentElement.removeEventListener("pointerleave",ie),document.removeEventListener("visibilitychange",se),p.removeEventListener("webglcontextlost",ue),p.removeEventListener("webglcontextrestored",ce),n.isContextLost()||(n.deleteVertexArray(j),n.deleteProgram(I.program))}},[Ve]),R("div",{ref:Y,className:`heatwave-container${q?` ${q}`:""}`,...ze,children:R("canvas",{ref:J,className:"heatwave-canvas","aria-hidden":"true"})})},Me=rt;var ft={famille:"fond",lueur:!0,css:we,vue:r=>R(Me,{colors:[r.nuance,r.trait,r.nuance],grain:.1,speed:.5,lightMode:r.clair})};export{ft as default};
