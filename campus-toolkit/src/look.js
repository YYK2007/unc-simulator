// Shared campus lighting, material maps and atmospheric perspective.
//
// Colours are sRGB hex here; THREE.Color converts them to linear for the shaders, and every material ends with the
// same fog() call so nothing pops out at distance.
import * as THREE from 'three';
import {assetUrl} from './assets.js';

export const palette = {
  // buildings (extruded OSM footprints)
  wall: '#ab604a',        // walls; each building jitters its value a little around this
  wallJitter: 0.05,
  roof: '#645b58',        // flat roofs
  roofPitched: '#455061', // hipped and gabled roofs
  trim: '#f7f4ee',        // parapet / cornice band
  base: '#e6ceae',        // base course along the ground
  glass: '#455e72',       // window glass
  // ground paint
  ground: '#91b96a', grass: '#b2cd74', park: '#a0c083', wood: '#588a59', pitch: '#9cc47e',
  water: '#8fb7cc', path: '#cd8c69', road: '#82878a', steps: '#dcd8cf', paving: '#ddac93',
  // trees: crowns pick one of these, then jitter hue and value per tree
  crowns: ['#76a249', '#48814a', '#a2b646'], conifer: '#387456', trunk: '#634438',
  // the player
  body: '#7bafd4', accent: '#13294b',
  // sky and light
  skyTop: '#337cbd', skyMid: '#77b8e5', horizon: '#f8ebc9', horizonSun: '#f4efe4', sun: '#fff7e2',
  sunElevation: 43, sunAzimuth: 252,     // degrees; azimuth from north, clockwise
  sunTint: [1.0, 0.97, 0.92],             // lit = albedo * sunTint
  shadeMul: [0.32, 0.39, 0.52],
  bounce: [0.08, 0.06, 0.04],             // warm light bounced off the ground onto walls
  fog: [0.00099, 0.00006, 1 / 35, 0.92],
  fogDesat: 0.15,
};

const v3 = a => new THREE.Vector3(...a);
const lin = hex => new THREE.Color(hex);
const sunDir = () => {
  const e = THREE.MathUtils.degToRad(palette.sunElevation), a = THREE.MathUtils.degToRad(palette.sunAzimuth);
  return new THREE.Vector3(Math.sin(a) * Math.cos(e), Math.sin(e), -Math.cos(a) * Math.cos(e)); // -z is north
};

// Shared uniforms: every material spreads these in, so changing one value here changes the whole world.
const grain = new THREE.DataTexture(crypto.getRandomValues(new Uint8Array(256*256)),256,256,THREE.RedFormat);
grain.wrapS=grain.wrapT=THREE.RepeatWrapping;
grain.magFilter=THREE.LinearFilter;
grain.generateMipmaps=true;grain.minFilter=THREE.LinearMipmapLinearFilter;grain.needsUpdate=true;
export const U = {
  uTime:{value:0},uSeason:{value:1},uCar:{value:new THREE.Vector4(1e5,1e5,0,1)},
  uDepth:{value:null},uSunMatrix:{value:new THREE.Matrix4()},uGrain:{value:grain},
  uFeet:{value:new THREE.Vector3()},uClose:{value:null},uPatch:{value:new THREE.Vector2()},
  uSunDir: { value: sunDir() }, uSunTint: { value: v3(palette.sunTint) }, uShadeMul: { value: v3(palette.shadeMul) },
  uBounce: { value: v3(palette.bounce) }, uHorizon: { value: lin(palette.horizon) }, uHorizonSun: { value: lin(palette.horizonSun) },
  uFog: { value: new THREE.Vector4(...palette.fog) }, uFogDesat: { value: palette.fogDesat },
  uSkyTop: { value: lin(palette.skyTop) }, uSkyMid: { value: lin(palette.skyMid) }, uSunColor: { value: lin(palette.sun) },
};

// One shared set of seamless material scans for the whole campus. Surface
// colors are sampled in linear space, tangent normals are stored as raw data.
export function loadSurfaces(){
  const loader=new THREE.TextureLoader();
  return Promise.all(['grass','pavers','paversNormal','brick','brickNormal','stone','stoneNormal','asphalt','bark','concrete','sky','oak','twig'].map(async name=>{
    const map=await loader.loadAsync(assetUrl('textures/'+name+'.webp'));
    if(!name.endsWith('Normal'))map.colorSpace=THREE.SRGBColorSpace;
    map.wrapS=map.wrapT=THREE.RepeatWrapping;
    if(name==='sky')map.wrapT=THREE.ClampToEdgeWrapping;
    map.anisotropy=4;
    U['u'+name[0].toUpperCase()+name.slice(1)]={value:map};
  }));
}

// Broad daylight with a cool, diffuse sky and a warmer bounce off the brick.
export const LIGHT = /* glsl */`
uniform vec3 uSunDir, uSunTint, uShadeMul, uBounce;
float luma(vec3 c) { return dot(c, vec3(0.2126, 0.7152, 0.0722)); }
vec3 twoTone(vec3 albedo, vec3 n, float shadow) {
  float ndl = dot(n, uSunDir);
  vec3 sky = uShadeMul * (.87+.30*n.y) + uBounce * (1.-n.y);
  vec3 direct = uSunTint * (.87 * max(0.,ndl) + .096 * smoothstep(-.16,.24,ndl));
  return albedo*(sky+direct*shadow);
}`;

// Fog to the horizon colour: exponential distance fog plus analytic height fog, capped so far silhouettes survive.
// The fog colour is the sky's horizon colour in the view direction, so terrain melts into the sky dome (sky.js).
export const FOG = /* glsl */`
uniform vec3 uHorizon, uHorizonSun; uniform vec4 uFog; uniform float uFogDesat;
vec3 horizonColor(vec3 dir) {
  vec2 d = normalize(dir.xz + 1e-5), s = normalize(uSunDir.xz + 1e-5);
  return mix(uHorizon, uHorizonSun, pow(max(dot(d, s), 0.0), 4.0));
}
// Northern hemisphere of the Sunflowers Pure Sky scan. Align its solar
// disc with the direction used by the light and by the depth pass.
uniform sampler2D uSky;
vec3 daylight(vec3 d){
  vec2 sun=normalize(uSunDir.xz);
  float azimuth=atan(dot(d.xz,vec2(-sun.y,sun.x)),dot(d.xz,sun));
  float latitude=asin(clamp(d.y,0.,1.));
  // atan wraps at the meridian. A fixed mip prevents a bright vertical seam.
  vec3 sky=textureLod(uSky,vec2(.6001+azimuth*.159155,latitude*.63662),0.).rgb;
  float clear=1.-smoothstep(.41,.86,sky.r);
  return sky*mix(vec3(.984,.992,1.),vec3(.68,1.05,1.34),clear);
}
uniform sampler2D uDepth, uGrain;
uniform mat4 uSunMatrix;
float fleck(vec2 uv){return texture2D(uGrain,uv/256.).r;}
float shadeAt(vec3 wp){
  vec3 sc=(uSunMatrix*vec4(wp,1.)).xyz*.5+.5;
  float edge=max(abs(sc.x-.5),abs(sc.y-.5));
  if(edge>=.5)return 0.;
  float shade=0.;
  vec2 stepUV=1./vec2(textureSize(uDepth,0));
  for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){
    float d=texture2D(uDepth,sc.xy+vec2(float(i),float(j))*stepUV).r;
    shade+=smoothstep(.00035,.00093,sc.z-d);
  }
  return (1.-smoothstep(.31,.49,edge))*shade/9.;
}
vec3 fog(vec3 col, vec3 wp) {
  col*=mix(vec3(1.),vec3(.375,.47,.59),shadeAt(wp));
  vec3 v = wp - cameraPosition; float d = length(v), k = uFog.z;
  float fd = 1.0 - exp(-uFog.x * d * smoothstep(0.,145.,d));
  float hi = abs(v.y) > 0.01 ? (exp(-k * cameraPosition.y) - exp(-k * wp.y)) / (k * v.y) * d : exp(-k * cameraPosition.y) * d;
  float f = min(1.0 - (1.0 - fd) * exp(-uFog.y * max(hi, 0.0)), uFog.w);
  col = mix(col, vec3(dot(col, vec3(0.299, 0.587, 0.114))), uFogDesat * f);
  return mix(col, horizonColor(v / max(d, 1e-3)), f);
}`;

// Window transmittance and the reflected tree line change as the player walks.
// Sample one continuous horizon, even across panes in separate meshes.
export const GLASS = /* glsl */`
vec3 glazing(vec3 base, vec3 wp, vec3 n) {
  vec3 eye=normalize(cameraPosition-wp), r=reflect(-eye,n);
  vec2 q=wp.xz+r.xz*33.;
  float horizon=r.y+.023*(wp.y-cameraPosition.y);
  float leaves=.43*fleck(q*.15)+.30*fleck(q*.5)+.2*fleck(q*1.6)+.07*fleck(q*5.);
  float sky=smoothstep(.21,.27,horizon-.52*(leaves-.5));
  vec3 blue=daylight(r)*.84;
  vec3 grove=mix(vec3(.024,.06,.044),vec3(.14,.19,.069),leaves);
  vec3 reflected=mix(grove,blue,sky);
  float fresnel=.29+.57*pow(1.-clamp(dot(eye,n),0.,1.),3.);
  float blinds=.5+.5*cos(wp.y*91.);
  vec3 glass=mix(base*(.49+.13*blinds),reflected,fresnel);
  return glass+vec3(1.3,1.18,.97)*pow(max(dot(r,uSunDir),0.),180.);
}
`;

// One shared material for anything coloured per vertex (trees, the player, hand-built landmarks). Instanced meshes
// with instance colours multiply them in where the vertex attribute aTint says so. Share it: a new ShaderMaterial
// per object costs a program switch.
export function solidMaterial(architecture=true) {
  return new THREE.ShaderMaterial({
    uniforms: { ...U },
    defines:architecture?{ARCHITECTURE:1}:{},vertexColors: true,
    vertexShader: /* glsl */`
      varying vec3 vCol, vN, vWorld;
      #ifdef USE_INSTANCING_COLOR
      attribute float aTint; // how much the per-instance colour applies (trees: crown 1, trunk 0)
      #endif
      void main() {
        mat4 m = modelMatrix;
        #ifdef USE_INSTANCING
        m = m * instanceMatrix;
        #endif
        vCol = color;
        #ifdef USE_INSTANCING_COLOR
        vCol *= mix(vec3(1.0), instanceColor, aTint);
        #endif
        vec4 wp = m * vec4(position, 1.0); vWorld = wp.xyz;
        vN = normalize(mat3(m) * normal);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }`,
    fragmentShader: /* glsl */`${LIGHT}${FOG}${GLASS}
      uniform sampler2D uBrick,uBrickNormal,uStone,uStoneNormal,uConcrete;
      varying vec3 vCol, vN, vWorld;
      void main() {
        vec3 n=normalize(vN), c=vCol;
        vec3 along=vec3(n.z,0.,-n.x);
        vec2 face=abs(n.y)>.74?vWorld.xz:vec2(dot(vWorld,along),vWorld.y);
        vec3 reflected=vec3(0.);
        #ifdef ARCHITECTURE
        bool masonry=c.r>.09&&c.r>c.g*1.62&&c.r>c.b*1.7&&c.g>c.r*.126&&c.r<.73&&c.b>c.g*.25;
        bool stone=distance(c,vec3(.3005,.2384,.1746))<.002;
        if((masonry||stone)&&abs(n.y)<.25){
          vec2 uv=face/(stone?vec2(3.54,3.54):vec2(1.32,1.51));
          vec3 scan=stone?texture2D(uStone,uv).rgb:texture2D(uBrick,uv).rgb;
          vec3 relief=2.*(stone?texture2D(uStoneNormal,uv).rgb:texture2D(uBrickNormal,uv).rgb)-1.;
          c*=stone?scan*vec3(2.19,3.12,4.5):mix(vec3(.91),scan*vec3(3.17,6.52,10.3),.76);
          if(!stone){
            float lime=smoothstep(.38,.68,scan.b/max(.01,scan.r));
            c=mix(c,vec3(.555,.484,.405)*(.7+scan.g*1.1),lime*.62);
          }
          n=normalize(n+(.8*relief.x*along+vec3(0.,relief.y*.8,0.)));
        }else if(c.b>c.r*1.32 && c.g>c.r && c.r<.185 && c.b>.06 && abs(n.y)<.18){
          reflected=glazing(c,vWorld,n);c*=.15;
        }else if(c.r>.26&&c.g>.21&&abs(c.r-c.g)<.22){
          c*=.46+.54*texture2D(uConcrete,face/2.2).rgb*vec3(2.,2.09,2.87);
        }
        #endif
        c*=.90+.13*fleck(face*vec2(1.1,.22))+.07*fleck(face*80.);
        gl_FragColor = vec4(fog(twoTone(c,n,1.)+reflected,vWorld),1.);
        #include <colorspace_fragment>
      }`,
  });
}

// Paint a geometry with one colour as a vertex attribute (so differently coloured parts can be merged into one mesh).
export function paint(geo, hex) {
  const c = new THREE.Color(hex), n = geo.attributes.position.count, a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3);
  geo.setAttribute('color', new THREE.BufferAttribute(a, 3));
  return geo;
}
