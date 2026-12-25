/* Shaders de la planète de l'accueil. Le mode sombre reprend la maquette à l'identique ; le mode clair (uJour = 1) est le nôtre.
   ECO (0, 1, 2) : paliers de secours quand la machine ne suit pas, même à la plus petite définition. */
export const BRUIT = `
vec4 permute(vec4 x){return mod(((x*34.0)+1.0)*x, 289.0);}
vec4 taylorInvSqrt(vec4 r){return 1.79284291400159 - 0.85373472095314 * r;}
float snoise(vec3 v){
  const vec2 C = vec2(1.0/6.0, 1.0/3.0); const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
  vec3 i = floor(v + dot(v, C.yyy)); vec3 x0 = v - i + dot(i, C.xxx);
  vec3 g = step(x0.yzx, x0.xyz); vec3 l = 1.0 - g;
  vec3 i1 = min(g.xyz, l.zxy); vec3 i2 = max(g.xyz, l.zxy);
  vec3 x1 = x0 - i1 + 1.0 * C.xxx; vec3 x2 = x0 - i2 + 2.0 * C.xxx; vec3 x3 = x0 - 1.0 + 3.0 * C.xxx;
  i = mod(i, 289.0);
  vec4 p = permute(permute(permute(i.z + vec4(0.0, i1.z, i2.z, 1.0)) + i.y + vec4(0.0, i1.y, i2.y, 1.0)) + i.x + vec4(0.0, i1.x, i2.x, 1.0));
  float n_ = 1.0/7.0; vec3 ns = n_ * D.wyz - D.xzx;
  vec4 j = p - 49.0 * floor(p * ns.z *ns.z);
  vec4 x_ = floor(j * ns.z); vec4 y_ = floor(j - 7.0 * x_);
  vec4 x = x_ *ns.x + ns.yyyy; vec4 y = y_ *ns.x + ns.yyyy; vec4 h = 1.0 - abs(x) - abs(y);
  vec4 b0 = vec4(x.xy, y.xy); vec4 b1 = vec4(x.zw, y.zw);
  vec4 s0 = floor(b0)*2.0 + 1.0; vec4 s1 = floor(b1)*2.0 + 1.0; vec4 sh = -step(h, vec4(0.0));
  vec4 a0 = b0.xzyw + s0.xzyw*sh.xxyy; vec4 a1 = b1.xzyw + s1.xzyw*sh.zzww;
  vec3 p0 = vec3(a0.xy,h.x); vec3 p1 = vec3(a0.zw,h.y); vec3 p2 = vec3(a1.xy,h.z); vec3 p3 = vec3(a1.zw,h.w);
  vec4 norm = taylorInvSqrt(vec4(dot(p0,p0), dot(p1,p1), dot(p2, p2), dot(p3,p3)));
  p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
  vec4 m = max(0.5 - vec4(dot(x0,x0), dot(x1,x1), dot(x2,x2), dot(x3,x3)), 0.0); m = m * m;
  return 42.0 * dot(m*m, vec4(dot(p0,x0), dot(p1,x1), dot(p2,x2), dot(p3,x3)));
}`;

/* ---------- Planète : ajouté après <dithering_fragment> du matériau standard ---------- */
export const PLANETE_TETE = `
uniform float time, noiseScale, speedX, speedY, speedZ, rimPower, nightLights, terrainDepth, terrainShade;
uniform float oceanGlint, oceanDeep, oceanFlow, oceanFlowSpeed, oceanFlowScale, uJour;
uniform vec3 rimColor;
uniform sampler2D nightBlendTexture;
varying vec2 vCustomUv;
${BRUIT}`;

export const PLANETE_CORPS = `#include <dithering_fragment>
vec3 normalizedNormal = normalize(vNormal);
vec3 viewDir = normalize(vViewPosition);
vec3 bumpedNormal = normalizedNormal;
#if ECO < 2
vec3 surfPos = -vViewPosition;
float terrH = dot(texture2D(map, vCustomUv).rgb, vec3(0.299, 0.587, 0.114));
vec3 sigX = dFdx(surfPos), sigY = dFdy(surfPos);
vec3 vR1 = cross(sigY, normalizedNormal), vR2 = cross(normalizedNormal, sigX);
float fDet = dot(sigX, vR1);
vec3 vGrad = sign(fDet) * (dFdx(terrH) * vR1 + dFdy(terrH) * vR2);
bumpedNormal = normalize(abs(fDet) * normalizedNormal - terrainDepth * vGrad);
#endif
float fT = time * oceanFlowSpeed * 4.0;
float fS = 4.0 * oceanFlowScale;
float flow = 0.0, shimmer = 0.0, ripple = 0.0;
#if ECO == 0
  shimmer = snoise(vec3(vCustomUv.x * noiseScale + time * speedX, vCustomUv.y * noiseScale - time * speedY, time * speedZ));
  float warp = snoise(vec3(vCustomUv.x * fS - fT * 0.5, vCustomUv.y * fS + fT * 0.4, fT * 0.5));
  flow = snoise(vec3(vCustomUv.x * fS * 2.0 + fT * 0.6 + warp, vCustomUv.y * fS * 2.0 - fT * 0.5, fT * 0.7));
  flow = warp * 0.6 + flow * 0.4;
  ripple = snoise(vec3(vCustomUv * 240.0, time * 4.0));
#endif
if (uJour < 0.5) {
  float rim = 1.0 - max(dot(viewDir, normalizedNormal), 0.0);
  rim = pow(rim, rimPower); rim = pow(rim, 1.5); rim *= 0.7;
  vec3 currentColor = gl_FragColor.rgb;
  float blueDom = currentColor.b - max(currentColor.r, currentColor.g);
  float waterMask = clamp(smoothstep(-0.005, 0.03, blueDom), 0.0, 1.0);
  gl_FragColor.rgb += waterMask * shimmer * 0.025;
  gl_FragColor.rgb += waterMask * flow * 0.12 * oceanFlow;
  gl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(0.01, 0.06, 0.16), waterMask * oceanDeep);
  vec3 finalColor = mix(gl_FragColor.rgb, rimColor, rim);
  gl_FragColor = vec4(finalColor, 1.0);
  vec3 shadeNormal = mix(bumpedNormal, normalizedNormal, waterMask);
  vec3 cityLights = texture2D(nightBlendTexture, vCustomUv).rgb * gl_FragColor.rgb * nightLights;
  vec3 viewSunDir = normalize(vec3(-0.9, 0.18, 0.4));
  float ndl = dot(normalizedNormal, viewSunDir);
  float dayAmt = smoothstep(-0.05, 0.35, ndl);
  float relief = dot(shadeNormal, viewSunDir) - ndl;
  gl_FragColor.rgb *= clamp(1.0 + relief * terrainShade * dayAmt, 0.55, 1.6);
  float nightFactor  = smoothstep(0.18, -0.30, ndl);
  float lightsFactor = smoothstep(0.30, -0.35, ndl);
  gl_FragColor.rgb = mix(gl_FragColor.rgb, gl_FragColor.rgb * 0.08, nightFactor);
  gl_FragColor.rgb += cityLights * lightsFactor;
  vec3 halfDir = normalize(viewSunDir + viewDir);
  float ndh = max(dot(normalizedNormal, halfDir) + ripple * 0.02, 0.0);
  float glint = pow(ndh, 140.0);
  gl_FragColor.rgb += glint * waterMask * dayAmt * oceanGlint * vec3(1.0, 0.97, 0.88);
} else {
  vec3 alb = texture2D(map, vCustomUv).rgb;
  vec3 c = pow(alb, vec3(0.40));
  float eau = max(smoothstep(0.005, 0.045, c.b - max(c.r, c.g)),   // mesuré après correction : les grands fonds comptent aussi
                  1.0 - smoothstep(0.08, 0.14, max(c.r, max(c.g, c.b))));   // et les pixels presque noirs de la texture
  vec3 mer = vec3(0.22, 0.50, 0.75) + (c - vec3(0.14, 0.24, 0.40)) * 0.42 + flow * 0.035 + shimmer * 0.008;
  c = mix(c * 1.06, mer, eau * 0.85);
  vec3 soleil = normalize(vec3(-0.45, 0.45, 0.78));
  float ndl = dot(normalizedNormal, soleil);
  float relief = dot(mix(bumpedNormal, normalizedNormal, eau), soleil) - ndl;
  c *= clamp(1.0 + relief * terrainShade, 0.7, 1.35) * (0.80 + 0.30 * clamp(ndl, 0.0, 1.0));
  c = mix(c, c * vec3(0.62, 0.72, 0.9), smoothstep(0.15, -0.45, ndl));
  float reflet = pow(max(dot(normalizedNormal, normalize(soleil + viewDir)) + ripple * 0.02, 0.0), 90.0);
  c += reflet * eau * oceanGlint * 0.7 * vec3(1.0, 0.97, 0.9);
  float bord = pow(1.0 - max(dot(viewDir, normalizedNormal), 0.0), 2.4);
  gl_FragColor = vec4(mix(c, vec3(0.74, 0.88, 0.99), bord * 0.92), 1.0);
}`;

/* ---------- Planète, dernier palier : même habillage, sans l'éclairage physique ni le relief (le plus lourd du matériau standard) ---------- */
export const PLANETE_ECO_V = `
varying vec2 vCustomUv; varying vec3 vNormal, vViewPosition;
void main(){
  vCustomUv = uv; vNormal = normalize(normalMatrix * normal);
  vec4 mv = modelViewMatrix * vec4(position, 1.0); vViewPosition = -mv.xyz;
  gl_Position = projectionMatrix * mv;
}`;
export const PLANETE_ECO_F = `
uniform sampler2D map; varying vec3 vNormal, vViewPosition;
${PLANETE_TETE}
void main(){
  /* ambiante 1,8 + soleil haut 0,8, comme les deux lumières de la scène */
  gl_FragColor = vec4(texture2D(map, vCustomUv).rgb * (1.8 + 0.8 * max(dot(normalize(vNormal), vec3(0.0, 0.981, 0.196)), 0.0)), 1.0);
  ${PLANETE_CORPS.replace("#include <dithering_fragment>", "")}
}`;

/* ---------- Nuages : même résultat que le matériau standard de la maquette (couleur blanche imposée), sans son éclairage ---------- */
export const NUAGE_V = `
uniform mat3 uvTransform;
varying vec2 vUv, vCloudUv; varying vec3 vN, vVue;
void main(){
  vCloudUv = uv; vUv = (uvTransform * vec3(uv, 1.0)).xy;
  vN = normalize(normalMatrix * normal);
  vec4 mv = modelViewMatrix * vec4(position, 1.0); vVue = -mv.xyz;
  gl_Position = projectionMatrix * mv;
}`;
export const NUAGE_F = `
uniform sampler2D map;
uniform float uTime, noiseScale, uSpeedX, uSpeedY, uSpeedZ, uOpacity, uPhase, uJour;
varying vec2 vUv, vCloudUv; varying vec3 vN, vVue;
${BRUIT}
void main(){
  float cloudNoise = 0.45;
  #if ECO == 0
    cloudNoise = snoise(vec3(vCloudUv.x * noiseScale + uTime * uSpeedX + uPhase, vCloudUv.y * noiseScale - uTime * uSpeedY + uPhase, uTime * uSpeedZ + uPhase));
  #endif
  float cloudNdv = max(dot(normalize(vN), normalize(vVue)), 0.0);
  float cloudEdge = pow(1.0 - cloudNdv, 3.0);
  float cloudMod = mix(cloudNoise, 1.0, cloudEdge);
  float cloudNdl = dot(normalize(vN), normalize(vec3(-0.9, 0.18, 0.4)));
  float cloudDay = mix(1.0 - smoothstep(0.30, -0.30, cloudNdl) * 0.9, 1.0, uJour);
  gl_FragColor = vec4(1.0, 1.0, 1.0, texture2D(map, vUv).a * cloudMod * uOpacity * cloudDay * mix(1.0, 2.0, uJour));
}`;

/* ---------- Halo atmosphérique ---------- */
export const HALO_V = `varying vec2 vUv; void main(){ vUv=uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }`;
export const HALO_F = `
uniform vec3 uGlow; uniform float uIntensity, uJour; varying vec2 vUv;
void main(){
  float d = length(vUv - 0.5) * 2.0;
  float a = pow(clamp(1.0 - d, 0.0, 1.0), 2.2);
  gl_FragColor = uJour < 0.5 ? vec4(uGlow * a * uIntensity, a) : vec4(uGlow, min(a * 2.1, 0.85));
}`;

/* ---------- Fond (dessiné avant tout) et voile (flammes, ajoutées par-dessus tout, comme la passe finale de la maquette) ---------- */
export const PLEIN_V = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position, 1.0); }`;
export const FOND_F = `
uniform vec3 uBg, uAjout, uHaut, uBas; uniform float uJour; varying vec2 vUv;
void main(){
  if (uJour > 0.5) { gl_FragColor = vec4(mix(uBas, uHaut, smoothstep(0.0, 0.68, vUv.y)), 1.0); return; }
  float l = length(2.0 * vUv - 1.0);
  vec3 bg = uBg * max(1.0 - 0.55 * l, 0.0) + vec3(0.012, 0.020, 0.035) * smoothstep(0.0, 1.4, l);
  gl_FragColor = vec4(max(bg - uAjout, 0.0), 1.0);
}`;
export const VOILE_F = `
uniform float iTime, uFlameAmt; uniform vec3 uFlameA, uFlameB, uAjout; varying vec2 vUv;
vec3 warp3d(vec3 pos, float t){ float curv=.8,a=1.9,b=0.7; pos*=2.;
  pos.x+=curv*sin(t+a*pos.y)+t*b; pos.y+=curv*cos(t+a*pos.x);
  pos.y+=curv*sin(t+a*pos.z)+t*b; pos.z+=curv*cos(t+a*pos.y);
  pos.z+=curv*sin(t+a*pos.x)+t*b; pos.x+=curv*cos(t+a*pos.z);
  return 0.5+0.5*cos(pos.xyz+vec3(1,2,4)); }
void main(){
  vec2 uv = 2.*vUv - 1.;
  vec3 flame = vec3(0.0);
  #if ECO == 0
    vec3 w = pow(warp3d(vec3(uv.x, sin(uv.y), uv.y), iTime*1.5), vec3(1.5));
    flame = 1.5*uFlameA*w.x; flame*=w.y; flame += uFlameB*w.z;
    flame *= smoothstep(0.25, 1., abs(uv.y));
    float md = smoothstep(-0.7, 1., -uv.y*uv.x); flame *= md*md;
  #endif
  gl_FragColor = vec4(uAjout + flame*uFlameAmt, 1.0);
}`;

/* ---------- Poussières, étoiles, repères ---------- */
export const POUSSIERE_V = `
attribute float size; attribute float seed; uniform float uTime; uniform vec2 uRes;
varying float vA;
vec3 warp(vec3 p, float t){ float c=0.9,a=1.9,b=0.02,s=0.05; p*=2.;
  p.x+=c*sin(s*t+a*p.y)+t*b; p.y+=c*cos(s*t+a*p.x); p.y+=c*sin(s*t+a*p.z)+t*b;
  p.z+=c*cos(s*t+a*p.y); p.z+=c*sin(s*t+a*p.x)+t*b; p.x+=c*cos(s*t+a*p.z);
  return cos(p+vec3(1,2,4)); }
void main(){
  vec3 v = position*4.0 + warp(position, uTime)*1.2;
  vec4 mv = modelViewMatrix * vec4(v, 1.0);
  float r = length(v); float farF = 1.0 - smoothstep(5.0, 6.5, r); float nearF = smoothstep(0.0, 0.5, -mv.z);
  vA = farF * nearF;
  gl_PointSize = size * uRes.y / 900.0 / -mv.z; gl_PointSize = max(gl_PointSize, 1.0);
  gl_Position = projectionMatrix * mv;
}`;
export const POUSSIERE_F = `
uniform vec3 uColor; varying float vA;
void main(){ vec2 p = gl_PointCoord - 0.5; float l = length(p); if (l > 0.5) discard;
  float tex = smoothstep(0.5, 0.0, l); gl_FragColor = vec4(uColor * tex, tex * vA * 0.55); }`;

export const ETOILE_V = `
attribute float seed; attribute float bright;
uniform float uTime; uniform float uSize; uniform float uFlicker; uniform vec2 uRes;
varying float vTw;
void main(){
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  float tw = 0.6 + 0.4 * sin(uTime * uFlicker + seed);
  vTw = bright * tw;
  gl_PointSize = max(uSize * uRes.y / 900.0 * (90.0 / max(-mv.z, 1.0)), 1.0);
  gl_Position = projectionMatrix * mv;
}`;
export const ETOILE_F = `
uniform vec3 uColor; varying float vTw;
void main(){
  vec2 p = gl_PointCoord - 0.5; float l = length(p); if (l > 0.5) discard;
  float core = smoothstep(0.5, 0.0, l);
  gl_FragColor = vec4(uColor, core * vTw);
}`;

export const REPERE_V = `
attribute float seed; uniform float uSize; uniform vec2 uRes;
varying float vSeed; varying float vFade;
void main(){
  vSeed = seed;
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  vec3 vn = normalize(normalMatrix * normalize(position));
  vec3 vd = normalize(-mv.xyz);
  vFade = smoothstep(0.15, 0.5, dot(vn, vd));
  gl_PointSize = max(uSize * uRes.y / 900.0 * (7.0 / max(-mv.z, 1.0)), 2.0);
  gl_Position = projectionMatrix * mv;
}`;
export const REPERE_F = `
uniform vec3 uColor; uniform float uTime, uSpeed, uJour;
varying float vSeed; varying float vFade;
void main(){
  if (vFade <= 0.001) discard;
  vec2 p = gl_PointCoord - 0.5;
  float d = length(p) * 2.0;
  if (d > 1.0) discard;
  float core = smoothstep(0.30, 0.0, d) * 1.2;
  float ph = fract(uTime * uSpeed + vSeed);
  float ring = smoothstep(0.07, 0.0, abs(d - ph)) * (1.0 - ph);
  if (uJour > 0.5) {
    /* de jour : pastille pleine cerclée de blanc, sinon l'orange se perd sur les terres claires */
    float point = smoothstep(0.34, 0.26, d), cerne = smoothstep(0.50, 0.42, d);
    ring = smoothstep(0.11, 0.0, abs(d - ph)) * (1.0 - ph);
    gl_FragColor = vec4(mix(uColor, vec3(1.0), cerne * (1.0 - point)), max(cerne, ring) * vFade);
    return;
  }
  gl_FragColor = vec4(uColor, clamp(core + ring, 0.0, 1.0) * vFade);
}`;
