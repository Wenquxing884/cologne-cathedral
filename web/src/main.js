import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { GTAOPass } from 'three/examples/jsm/postprocessing/GTAOPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { Reflector } from 'three/examples/jsm/objects/Reflector.js';
import { CathedralAudioEngine } from './audio.js';

/**
 * 1:1 Scale Cologne Cathedral (Kölner Dom) + Full Cologne Cityscape & Rhine River Panorama
 * All static architecture, bridge, train, ships, Old Town, Köln Hbf, Museum Ludwig, trees,
 * lamps & interiors are modeled in Blender 5.3.0 and exported via Draco glTF (.glb).
 * Three.js enhances with:
 *   - Animated GLSL Shimmering Rhine River Water & Procedural Sky Clouds
 *   - Live ICE 3 High-Speed Train crossing Hohenzollern Bridge + 3 Cruising Rhine River Ships
 *   - Circling White Birds around the 157m Twin Spires & Flickering Interior Altar/Votive Candles
 *   - Procedural Outdoor/Indoor PMREM IBL, 4K Shadows, High-Threshold Selective HDR Bloom
 *   - Seamless Plaza -> 8 Steps -> Open Bronze West Portal -> 43.35m Vaulted Nave Walk-In
 *   - Zero-Asset Web Audio Spatial Soundscape (Rhine breeze, 24-ton Dicker Pitter Bell, Pipe Organ!)
 */

// === DOM REFERENCES ===
const container = document.getElementById('canvas-container');
const loadingOverlay = document.getElementById('loading-overlay');
const progressBar = document.getElementById('progress-bar');
const loadingStatus = document.getElementById('loading-status');
const labelsLayer = document.getElementById('labels-layer');
const controlPanel = document.getElementById('control-panel');
const panelExterior = document.getElementById('panel-exterior');
const panelInterior = document.getElementById('panel-interior');
const btnModeExt = document.getElementById('btn-mode-exterior');
const btnModeInt = document.getElementById('btn-mode-interior');
const btnToggleRain = document.getElementById('btn-toggle-rain');
const btnRingBell = document.getElementById('btn-ring-bell');
const btnToggleAudio = document.getElementById('btn-toggle-audio');
const btnToggleAo = document.getElementById('btn-toggle-ao');
const btnToggleBloom = document.getElementById('btn-toggle-bloom');
const btnToggleLabels = document.getElementById('btn-toggle-labels');
const btnToggleHud = document.getElementById('btn-toggle-hud');
const btnPointerLock = document.getElementById('btn-pointer-lock');
const btnAutoWalkIn = document.getElementById('btn-auto-walkin');
const walkSpeedInput = document.getElementById('walk-speed');
const walkSpeedVal = document.getElementById('walk-speed-val');
const sunHourInput = document.getElementById('sun-hour');
const sunHourVal = document.getElementById('sun-hour-val');
const crosshair = document.getElementById('crosshair');
const toastEl = document.getElementById('toast');

const teleAlt = document.getElementById('tele-alt');
const teleFps = document.getElementById('tele-fps');
const teleCalls = document.getElementById('tele-calls');
const teleTris = document.getElementById('tele-tris');

const audioEngine = new CathedralAudioEngine();

// === THREE.JS CORE RENDERER & COMPOSER ===
const renderer = new THREE.WebGLRenderer({
  antialias: true,
  powerPreference: 'high-performance',
});
// Crisp HiDPI sharpness capped at 1.35x DPR (retains Retina crispness while keeping laptop GPUs silky smooth!)
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.35));
renderer.setSize(window.innerWidth, window.innerHeight);
const MAX_ANISOTROPY = Math.min(16, renderer.capabilities.getMaxAnisotropy());
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.02;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
// Huge GPU win: Cathedral & City shadows only re-render when sun angle/mode changes (not 144x/sec)!
renderer.shadowMap.autoUpdate = false;
renderer.shadowMap.needsUpdate = true;
renderer.outputColorSpace = THREE.SRGBColorSpace;
container.appendChild(renderer.domElement);

const scene = new THREE.Scene();
// Start with near=1.0 in Exterior 360° mode (7x better Z-buffer precision across 2800m plaza -> zero ground flicker!);
// switches automatically to near=0.18 in First-Person Walk-In mode!
const camera = new THREE.PerspectiveCamera(46, window.innerWidth / window.innerHeight, 1.0, 2800);

// High-Threshold Selective HDR Bloom with WebGL2 4x MSAA Offscreen RenderTarget
// (preserves crisp hardware MSAA on dense sub-pixel Gothic spire filigree!)
const initialDpr = renderer.getPixelRatio();
const composerRT = new THREE.WebGLRenderTarget(
  Math.max(1, Math.floor(window.innerWidth * initialDpr)),
  Math.max(1, Math.floor(window.innerHeight * initialDpr)),
  {
    type: THREE.HalfFloatType,
    samples: renderer.capabilities.isWebGL2 ? 4 : 0,
  }
);
composerRT.texture.name = 'EffectComposer.msaaRT';
const composer = new EffectComposer(renderer, composerRT);
composer.setPixelRatio(initialDpr);
composer.setSize(window.innerWidth, window.innerHeight);

const renderPass = new RenderPass(scene, camera);
let lastSceneCalls = 0;
let lastSceneTris = 0;
const statsCapturePass = {
  enabled: true,
  needsSwap: false,
  clear: false,
  setSize() {},
  render(r) {
    lastSceneCalls = r.info.render.calls;
    lastSceneTris = r.info.render.triangles;
  },
};
const gtaoW = Math.max(1, Math.floor(window.innerWidth));
const gtaoH = Math.max(1, Math.floor(window.innerHeight));
const halfW = Math.max(1, Math.floor(window.innerWidth * 0.5));
const halfH = Math.max(1, Math.floor(window.innerHeight * 0.5));

// UE5-Style Full-Resolution Real-Time Contact Occlusion (GTAO): crisp micro-occlusion on all Gothic stonework & 3D reliefs!
const gtaoPass = new GTAOPass(
  scene,
  camera,
  gtaoW,
  gtaoH,
  undefined,
  { radius: 1.05, distanceExponent: 1.55, thickness: 1.35, distanceFallOff: 0.94, scale: 0.96, samples: 16, screenSpaceRadius: false },
  { lumaPhi: 12, depthPhi: 3.2, normalPhi: 6.0, radius: 6, radiusExponent: 2, rings: 3, samples: 12 }
);
gtaoPass.blendIntensity = 0.62;
gtaoPass.output = GTAOPass.OUTPUT.Default;

// UE5 Cinematic Selective HDR Bloom (warm stone rim-glow + radiant stained glass!)
const bloomPass = new UnrealBloomPass(
  new THREE.Vector2(halfW, halfH),
  0.22,
  0.46,
  1.18
);

// UE5-Style Filmic Lens + TSR Contrast-Adaptive Micro-Sharpening (CAS) + Volumetric Screen-Space Sun Glow!
const FilmicGradeShader = {
  name: 'FilmicGradeShader',
  uniforms: {
    tDiffuse: { value: null },
    uResolution: { value: new THREE.Vector2(window.innerWidth, window.innerHeight) },
    uVignette: { value: 0.11 },
    uSharpen: { value: 0.24 },
    uSunScreen: { value: new THREE.Vector2(0.5, 0.5) },
    uSunColor: { value: new THREE.Color(0xffb86c) },
    uSunShaft: { value: 0.0 },
  },
  vertexShader: /* glsl */`
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: /* glsl */`
    uniform sampler2D tDiffuse;
    uniform vec2 uResolution;
    uniform float uVignette;
    uniform float uSharpen;
    uniform vec2 uSunScreen;
    uniform vec3 uSunColor;
    uniform float uSunShaft;
    varying vec2 vUv;
    void main() {
      vec2 px = 1.0 / max(uResolution, vec2(1.0));
      vec4 tex = texture2D(tDiffuse, vUv);
      vec3 c = max(tex.rgb, vec3(0.0));
      // UE5 TSR-style Contrast-Adaptive Micro-Sharpening (enhances Gothic carvings & 140k statue folds cleanly!)
      vec3 n = max(texture2D(tDiffuse, vUv + vec2(0.0, px.y)).rgb, vec3(0.0));
      vec3 s = max(texture2D(tDiffuse, vUv - vec2(0.0, px.y)).rgb, vec3(0.0));
      vec3 e = max(texture2D(tDiffuse, vUv + vec2(px.x, 0.0)).rgb, vec3(0.0));
      vec3 w = max(texture2D(tDiffuse, vUv - vec2(px.x, 0.0)).rgb, vec3(0.0));
      vec3 blur = (n + s + e + w) * 0.25;
      vec3 minNb = min(c, min(min(n, s), min(e, w)));
      vec3 maxNb = max(c, max(max(n, s), max(e, w)));
      vec3 detail = clamp(c + (c - blur) * uSharpen, minNb * 0.92, maxNb * 1.06);
      vec3 col = mix(c, detail, 0.85);

      // Subtle UE5 volumetric atmospheric sun-scattering halo & radial god-ray wash behind spires
      if (uSunShaft > 0.002) {
        vec2 aspect = vec2(uResolution.x / max(uResolution.y, 1.0), 1.0);
        float sd = length((vUv - uSunScreen) * aspect);
        float sunGlow = exp(-sd * 2.4) * 0.22 + exp(-sd * 7.5) * 0.16;
        // 4-tap radial light-shaft scatter toward sun position
        vec2 stepUv = (uSunScreen - vUv) * 0.055;
        vec3 shaft = vec3(0.0);
        for (int i = 1; i <= 4; i++) {
          vec3 sp = max(texture2D(tDiffuse, clamp(vUv + stepUv * float(i), vec2(0.0), vec2(1.0))).rgb, vec3(0.0));
          float sl = dot(sp, vec3(0.2126, 0.7152, 0.0722));
          shaft += sp * smoothstep(0.95, 2.2, sl) * (0.28 / float(i));
        }
        col += (uSunColor * sunGlow + shaft * 0.35) * uSunShaft;
      }

      vec2 d = vUv - vec2(0.5);
      float r2 = dot(d, d);
      float vig = 1.0 - clamp(r2 * 1.68, 0.0, 1.0) * uVignette;
      float lum = dot(col, vec3(0.2126, 0.7152, 0.0722));
      // UE5 AgX-inspired cinema split toning (cool deep stone shadows + warm sunlit limestone highlights)
      vec3 coolShadow = vec3(0.95, 0.98, 1.04);
      vec3 warmHi = vec3(1.03, 1.00, 0.97);
      col *= mix(coolShadow, warmHi, smoothstep(0.04, 0.95, lum)) * vig;
      gl_FragColor = vec4(col, tex.a);
    }
  `,
};
const filmicGradePass = new ShaderPass(FilmicGradeShader);
const outputPass = new OutputPass();

composer.addPass(renderPass);
composer.addPass(statsCapturePass);
composer.addPass(gtaoPass);
composer.addPass(bloomPass);
composer.addPass(filmicGradePass);
composer.addPass(outputPass);
// Re-apply target sizes AFTER composer.addPass (EffectComposer.addPass otherwise forces full DPR!)
gtaoPass.setSize(gtaoW, gtaoH);
bloomPass.setSize(halfW, halfH);

let usePostBloom = true;
let useGTAO = true;

// === PROCEDURAL ATMOSPHERIC SKY DOME WITH ANIMATED SOFT VOLUMETRIC CLOUDS (0 extra Draw Calls!) ===
function createSkyDome() {
  const skyGeo = new THREE.SphereGeometry(1450, 36, 24);
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      topColor: { value: new THREE.Color(0x215294) },
      midColor: { value: new THREE.Color(0x6c9fd4) },
      horizonColor: { value: new THREE.Color(0xdbe8f5) },
      bottomColor: { value: new THREE.Color(0x525a66) },
      sunDir: { value: new THREE.Vector3(-0.65, 0.45, 0.60).normalize() },
      sunColor: { value: new THREE.Color(0xfff1ce) },
      mieStrength: { value: 0.35 },
      uTime: { value: 0.0 },
      uNightFactor: { value: 0.0 },
    },
    vertexShader: `
      varying vec3 vSkyDir;
      void main() {
        vSkyDir = position;
        // Center sky dome on active camera & clamp far-plane z so indoor camera.far=450m NEVER clips sky black!
        vec4 wp = vec4(position + cameraPosition, 1.0);
        vec4 clipPos = projectionMatrix * viewMatrix * wp;
        gl_Position = vec4(clipPos.xy, clipPos.w * 0.99999, clipPos.w);
      }
    `,
    fragmentShader: `
      uniform vec3 topColor;
      uniform vec3 midColor;
      uniform vec3 horizonColor;
      uniform vec3 bottomColor;
      uniform vec3 sunDir;
      uniform vec3 sunColor;
      uniform float mieStrength;
      uniform float uTime;
      uniform float uNightFactor;
      varying vec3 vSkyDir;

      float hash21(vec2 p) {
        p = fract(p * vec2(123.34, 456.21));
        p += dot(p, p + 45.32);
        return fract(p.x * p.y);
      }
      float vnoise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hash21(i), hash21(i + vec2(1.0, 0.0)), u.x),
          mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), u.x),
          u.y
        );
      }
      float fbm4(vec2 p) {
        float v = 0.0;
        float a = 0.52;
        for (int i = 0; i < 4; i++) {
          v += a * vnoise(p);
          p = p * 2.07 + vec2(13.7, 7.3);
          a *= 0.5;
        }
        return v;
      }

      void main() {
        vec3 dir = normalize(vSkyDir);
        vec3 sDir = normalize(sunDir);
        float h = dir.y;
        vec3 col;
        if (h >= 0.0) {
          vec3 lowMix = mix(horizonColor, midColor, smoothstep(0.0, 0.28, h));
          col = mix(lowMix, topColor, smoothstep(0.18, 0.85, h));
        } else {
          col = mix(horizonColor, bottomColor, pow(-h, 0.45));
        }

        // Physical Rayleigh + Mie horizon atmospheric scatter halo
        float sunAmt = max(dot(dir, sDir), 0.0);
        float horizonGlow = exp(-max(h, 0.0) * 6.5) * (0.20 + 0.80 * pow(sunAmt, 2.2));
        col = mix(col, mix(horizonColor, sunColor, 0.45), horizonGlow * (0.34 - 0.22 * uNightFactor));

        // Dual-layer European clouds: high wispy cirrus + directional lit volumetric cumulus!
        if (h > 0.015) {
          vec2 cirrusUv = (dir.xz / (h + 0.22)) * 1.45 + vec2(uTime * 0.0028, uTime * 0.0012);
          float cir = fbm4(vec2(cirrusUv.x * 0.65, cirrusUv.y * 2.4));
          float cirMask = smoothstep(0.56, 0.84, cir) * smoothstep(0.03, 0.24, h) * (1.0 - smoothstep(0.70, 0.98, h) * 0.5) * 0.24;
          vec3 cirCol = mix(mix(vec3(0.96, 0.98, 1.0), sunColor * 1.12, 0.42), vec3(0.14, 0.20, 0.30), uNightFactor * 0.88);
          col = mix(col, cirCol, cirMask * (1.0 - 0.55 * uNightFactor));

          vec2 cloudUv = (dir.xz / (h + 0.16)) * 0.62 + vec2(uTime * 0.0055, uTime * 0.0022);
          float c = fbm4(cloudUv);
          float cloudMask = smoothstep(0.49, 0.79, c) * smoothstep(0.02, 0.17, h) * (1.0 - smoothstep(0.68, 0.98, h) * 0.42);
          if (cloudMask > 0.005) {
            // 1-tap directional sunward finite difference for realistic cumulus silver lining & cool undersides
            vec2 sunStep = normalize(sDir.xz + vec2(1e-4, 0.0)) * 0.075;
            float cSun = fbm4(cloudUv + sunStep);
            float selfShade = clamp(0.52 + (c - cSun) * 3.8 + sDir.y * 0.15, 0.18, 1.0);
            vec3 shadeCol = mix(midColor * 0.72 + vec3(0.20), vec3(0.10, 0.14, 0.24), uNightFactor);
            vec3 litCol = mix(vec3(0.98, 0.99, 1.0), sunColor * 1.18, clamp(mieStrength * 0.88, 0.0, 1.0));
            litCol += sunColor * pow(sunAmt, 10.0) * (1.0 - cloudMask * 0.5) * 0.48 * (1.0 - uNightFactor);
            vec3 cloudCol = mix(shadeCol, litCol, selfShade);
            cloudCol = mix(cloudCol, vec3(0.14, 0.20, 0.32), uNightFactor * 0.86);
            col = mix(col, cloudCol, cloudMask * (0.68 - 0.40 * uNightFactor));
          }
        }

        col += sunColor * (pow(sunAmt, 8.0) * mieStrength * 0.42 + pow(sunAmt, 36.0) * 0.30 + pow(sunAmt, 520.0) * 1.7);
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  const mesh = new THREE.Mesh(skyGeo, skyMat);
  mesh.frustumCulled = false;
  return mesh;
}

const skyDome = createSkyDome();
scene.add(skyDome);

// === REAL-TIME PLANAR-REFLECTIVE RHINE RIVER WATER WITH KELVIN SHIP WAKES & CURRENT FOAM ===
// Features:
//  - True 512x512 planar reflection of the 157m Cathedral, Hohenzollern Bridge, ICE/Regio Trains, Fischmarkt & 3 Ships!
//  - Real multi-directional flowing river ripples (South -> North along -Z) breaking reflections naturally
//  - Analytical V-shaped Kelvin bow waves, turbulent white stern propeller trails & hull foam behind ALL 3 moving ships!
//  - Bridge-pier cutwater current eddies & gentle riverbank shoreline lap
//  - Laptop-safe: skips interior & sub-pixel statue filigree in mirror pass; frame-interleaves with rainMirror!
const rhineWaterUniforms = {
  color: { value: new THREE.Color(0xcde0ee) },
  tDiffuse: { value: null },
  textureMatrix: { value: null },
  uTime: { value: 0.0 },
  uSunDir: { value: new THREE.Vector3(-0.65, 0.45, 0.60).normalize() },
  uSunColor: { value: new THREE.Color(0xfff1ce) },
  uSkyHorizon: { value: new THREE.Color(0xdbe8f5) },
  uSkyTop: { value: new THREE.Color(0x215294) },
  uNightFactor: { value: 0.0 },
  uFogColor: { value: new THREE.Color(0xdbe8f5) },
  uFogDensity: { value: 0.00058 },
  uBoat0: { value: new THREE.Vector4(292.0, 140.0, -1.0, 48.0) },
  uBoat1: { value: new THREE.Vector4(428.0, -120.0, 1.0, 56.0) },
  uBoat2: { value: new THREE.Vector4(358.0, 320.0, -1.0, 40.0) },
};

const RhineMirrorWaterShader = {
  name: 'RhineMirrorWaterShader',
  uniforms: rhineWaterUniforms,
  vertexShader: /* glsl */`
    uniform mat4 textureMatrix;
    varying vec4 vUv;
    varying vec3 vWorldPos;
    void main() {
      vec4 wp = modelMatrix * vec4(position, 1.0);
      vWorldPos = wp.xyz;
      vUv = textureMatrix * vec4(position, 1.0);
      gl_Position = projectionMatrix * viewMatrix * wp;
    }
  `,
  fragmentShader: /* glsl */`
    uniform vec3 color;
    uniform sampler2D tDiffuse;
    uniform float uTime;
    uniform vec3 uSunDir;
    uniform vec3 uSunColor;
    uniform vec3 uSkyHorizon;
    uniform vec3 uSkyTop;
    uniform float uNightFactor;
    uniform vec3 uFogColor;
    uniform float uFogDensity;
    uniform vec4 uBoat0;
    uniform vec4 uBoat1;
    uniform vec4 uBoat2;
    varying vec4 vUv;
    varying vec3 vWorldPos;

    float hash21(vec2 p) {
      p = fract(p * vec2(127.1, 311.7));
      p += dot(p, p + 34.53);
      return fract(p.x * p.y);
    }
    float vnoise(vec2 p) {
      vec2 i = floor(p);
      vec2 f = fract(p);
      vec2 u = f * f * (3.0 - 2.0 * f);
      return mix(
        mix(hash21(i), hash21(i + vec2(1.0, 0.0)), u.x),
        mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), u.x),
        u.y
      );
    }
    float fbm(vec2 p) {
      float v = 0.0;
      float a = 0.52;
      for (int i = 0; i < 3; i++) {
        v += a * vnoise(p);
        p = p * 2.05 + vec2(13.1, 7.7);
        a *= 0.5;
      }
      return v;
    }

    // Flowing multi-octave Rhine River surface ripples (natural current drifting South -> North along -Z!)
    vec2 riverRippleGrad(vec2 p, float t) {
      vec2 flow1 = p * 0.19 + vec2(t * 0.12, t * 0.52);
      vec2 flow2 = p * 0.43 + vec2(-t * 0.16, t * 0.85);
      float w1 = sin(flow1.x * 2.1 + flow1.y * 1.4 + t * 0.7) * 0.36;
      float w2 = cos(flow1.x * 3.5 - flow1.y * 2.9 + t * 1.1) * 0.24;
      float w3 = sin(flow2.x * 2.8 + flow2.y * 2.4 + t * 1.8) * 0.16;
      float w4 = cos(p.x * 1.65 - p.y * 1.35 + t * 2.6) * 0.08;
      float gx = (w1 * 0.40 + w2 * 0.65 + w3 * 0.80 + w4 * 1.10) * 0.11;
      float gz = (w1 * 0.26 - w2 * 0.55 + w3 * 0.70 - w4 * 0.90) * 0.11;
      return vec2(gx, gz);
    }

    // Realistic V-shaped Kelvin ship wake + churning white stern propeller foam + hull collar!
    // Returns vec3(normalDeltaX, normalDeltaZ, foamAmount)
    vec3 evalShipWake(vec2 wp, vec4 boat, float t, float foamNoise) {
      float dir = boat.z;       // -1 = heading North (-Z), +1 = heading South (+Z)
      float len = boat.w;
      float hl = len * 0.5;
      float bowZ = boat.y + dir * hl;
      float behindBow = (bowZ - wp.y) * dir;
      if (behindBow < -4.0 || behindBow > 145.0) return vec3(0.0);

      float dx = wp.x - boat.x;
      float ax = abs(dx);
      if (ax > 56.0) return vec3(0.0);

      // Authentic Kelvin 19.5-deg V-wave cone expanding from bow!
      float coneW = 4.4 + max(0.0, behindBow) * 0.34;
      float distToEdge = abs(ax - coneW);
      float vEnv = exp(-distToEdge * 0.34) * smoothstep(-2.0, 5.0, behindBow) * exp(-max(0.0, behindBow) * 0.011);
      float vPhase = (ax - coneW) * 1.55 - behindBow * 0.18 + t * 2.8;
      float vWave = cos(vPhase) * vEnv;
      // Secondary inner diverging ripple
      float vWave2 = cos(vPhase * 1.6 + 1.1) * exp(-abs(ax - coneW * 0.76) * 0.45) * smoothstep(4.0, 14.0, behindBow) * exp(-behindBow * 0.014);

      float sgnX = (dx >= 0.0) ? 1.0 : -1.0;
      vec2 nDelta = vec2(sgnX * (vWave * 0.36 + vWave2 * 0.20), -dir * (vWave * 0.14 + vWave2 * 0.08));

      // Crest foam along bow V-shoulders
      float vFoam = smoothstep(0.32, 0.88, sin(vPhase) * 0.5 + 0.5) * vEnv * (0.48 + 0.52 * foamNoise) * 0.72;

      // Turbulent white propeller wash trailing behind stern!
      float behindStern = behindBow - len * 0.88;
      float sternMask = smoothstep(-3.0, 4.0, behindStern) * exp(-max(0.0, behindStern) * 0.018);
      float trailW = 3.2 + max(0.0, behindStern) * 0.09;
      float sternCore = exp(-pow(ax / trailW, 2.0)) * sternMask;
      float sternFoam = sternCore * smoothstep(0.22, 0.76, foamNoise + 0.25 * sternCore) * 0.92;

      // Crisp bright bow-cut water collar along front hull flanks
      float hullFoam = exp(-abs(ax - 4.8) * 1.2) * smoothstep(-1.5, 2.0, behindBow) * (1.0 - smoothstep(10.0, 26.0, behindBow)) * 0.78;

      return vec3(nDelta, clamp(vFoam + sternFoam + hullFoam, 0.0, 1.0));
    }

    void main() {
      vec3 V = normalize(cameraPosition - vWorldPos);
      vec2 baseGrad = riverRippleGrad(vWorldPos.xz, uTime);
      float fNoise = fbm(vWorldPos.xz * 0.18 + vec2(0.0, uTime * 0.65));

      // Accumulate live Kelvin V-wakes & bubbly foam from all 3 cruising Rhine ships!
      vec3 w0 = evalShipWake(vWorldPos.xz, uBoat0, uTime, fNoise);
      vec3 w1 = evalShipWake(vWorldPos.xz, uBoat1, uTime, fNoise);
      vec3 w2 = evalShipWake(vWorldPos.xz, uBoat2, uTime, fNoise);
      vec2 wakeGrad = w0.xy + w1.xy + w2.xy;
      float foam = clamp(w0.z + w1.z + w2.z, 0.0, 1.0);

      // Subtle swirling foam eddies downstream (North, -Z) of both Hohenzollern Bridge stone piers (X=314, 416, Z=-22)!
      for (int i = 0; i < 2; i++) {
        float px = (i == 0) ? 314.0 : 416.0;
        float dzPier = -22.0 - vWorldPos.z; // positive North/downstream of bridge pier
        float dxPier = abs(vWorldPos.x - px);
        if (dzPier > -18.0 && dzPier < 48.0 && dxPier < 16.0) {
          float pierMask = smoothstep(-18.0, -8.0, dzPier) * exp(-max(0.0, dzPier + 10.0) * 0.042) * exp(-pow(dxPier / (4.4 + max(0.0, dzPier) * 0.08), 2.0));
          foam = max(foam, pierMask * smoothstep(0.28, 0.75, fNoise) * 0.65);
          wakeGrad += vec2((vWorldPos.x - px) * 0.025, 0.04) * pierMask;
        }
      }

      // Gentle lapping foam right against West (X=215) & East (X=515) stone riverbanks!
      float bankDist = min(abs(vWorldPos.x - 215.0), abs(vWorldPos.x - 515.0));
      float bankLap = exp(-bankDist * 0.72) * (0.45 + 0.55 * sin(vWorldPos.z * 0.35 + uTime * 2.2) * fNoise);
      foam = clamp(foam + bankLap * 0.45, 0.0, 1.0);

      vec2 totalGrad = baseGrad + wakeGrad;
      vec3 N = normalize(vec3(-totalGrad.x, 1.0, -totalGrad.y));

      // Distort planar reflection UV with flowing river ripples & ship wake waves!
      vec4 projUv = vUv;
      projUv.xy += totalGrad * 0.052 * projUv.w;
      vec3 planarRefl = texture2DProj(tDiffuse, projUv).rgb;

      // Realistic European river optics: physical Fresnel (clear Cathedral/Bridge reflections at grazing angles,
      // deep translucent emerald-slate Rhine river water when looking downward!)
      float NdotV = max(dot(V, N), 0.0);
      float fresnel = clamp(0.10 + 0.90 * pow(1.0 - NdotV, 3.6), 0.0, 1.0);

      vec3 deepRhine = mix(vec3(0.032, 0.115, 0.135), vec3(0.012, 0.026, 0.052), uNightFactor);
      // Slight greenish shallow shelf variation near the stone riverbanks
      deepRhine = mix(deepRhine, deepRhine * vec3(1.15, 1.32, 1.10), exp(-bankDist * 0.06) * 0.5);

      vec3 reflCol = planarRefl * mix(vec3(0.92, 0.96, 1.0), vec3(0.86, 0.90, 0.98), uNightFactor);
      vec3 col = mix(deepRhine, reflCol, clamp(fresnel * 0.92 + 0.08, 0.0, 0.96));

      // Sparkling solar/lunar glitter ribbon dancing across flowing ripples & Kelvin wake crests!
      vec3 L = normalize(uSunDir);
      vec3 H = normalize(L + V);
      float specSharp = pow(max(dot(N, H), 0.0), 190.0) * (2.1 - 1.2 * uNightFactor);
      float specBroad = pow(max(dot(N, H), 0.0), 22.0) * 0.24 * (1.0 - 0.65 * uNightFactor);
      col += uSunColor * (specSharp + specBroad);

      // Blend crisp aerated white ship-wake & shoreline foam over water!
      vec3 foamCol = mix(vec3(0.88, 0.93, 0.96), vec3(0.32, 0.38, 0.48), uNightFactor * 0.82);
      col = mix(col, foamCol, foam * 0.85);

      // Exponential distance fog matching scene.fog seamlessly!
      float dist = length(cameraPosition - vWorldPos);
      float fogF = 1.0 - exp(-pow(dist * uFogDensity, 2.0));
      col = mix(col, uFogColor, clamp(fogF, 0.0, 1.0));

      gl_FragColor = vec4(col, 1.0);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }
  `,
};

const rhineReflector = new Reflector(new THREE.PlaneGeometry(300, 1160), {
  textureWidth: 512,
  textureHeight: 512,
  multisample: 0,
  clipBias: 0.006,
  color: 0xcde0ee,
  shader: RhineMirrorWaterShader,
});
rhineReflector.rotation.x = -Math.PI / 2;
rhineReflector.position.set(365.0, -6.20, 0.0);
// Pure Standalone Cologne Cathedral Showcase Mode: disable Rhine River mirror pass (zero wasted GPU!)
rhineReflector.visible = false;
scene.add(rhineReflector);

// UE5 Architectural Infinite Horizon Basalt/Limestone Courtyard Apron beneath the Cathedral Domplatte Plinth!
function createCathedralHorizonApron() {
  const geo = new THREE.CircleGeometry(1280, 72);
  geo.rotateX(-Math.PI / 2);
  const mat = new THREE.ShaderMaterial({
    transparent: false,
    depthWrite: true,
    uniforms: {
      uInnerColor: { value: new THREE.Color(0x524d47) },
      uOuterColor: { value: new THREE.Color(0x3a3734) },
      uFogColor:   { value: new THREE.Color(0xdbe8f5) },
      uNightFactor:{ value: 0.0 },
    },
    vertexShader: /* glsl */`
      varying vec3 vWorldPos;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */`
      uniform vec3 uInnerColor;
      uniform vec3 uOuterColor;
      uniform vec3 uFogColor;
      uniform float uNightFactor;
      varying vec3 vWorldPos;
      float hash2(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
      }
      void main() {
        float dist = length(vWorldPos.xz);
        // Subtle 2m architectural stone paving grid near Domplatte fading cleanly into UE5 horizon mist
        vec2 tile = floor(vWorldPos.xz * 0.45);
        vec2 f = fract(vWorldPos.xz * 0.45);
        float seam = smoothstep(0.0, 0.035, f.x) * smoothstep(0.0, 0.035, f.y)
                   * smoothstep(0.0, 0.035, 1.0 - f.x) * smoothstep(0.0, 0.035, 1.0 - f.y);
        float tv = 0.94 + 0.12 * hash2(tile);
        float gridFade = 1.0 - smoothstep(65.0, 260.0, dist);
        vec3 base = mix(uOuterColor, uInnerColor * tv * mix(0.86, 1.0, seam), gridFade);
        base *= mix(1.0, 0.18, uNightFactor);
        float fogT = smoothstep(140.0, 920.0, dist);
        vec3 col = mix(base, uFogColor, fogT);
        gl_FragColor = vec4(col, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(0.0, -1.62, 0.0);
  mesh.receiveShadow = true;
  return mesh;
}
const horizonApron = createCathedralHorizonApron();
scene.add(horizonApron);

let mirrorFrameCounter = 0;
const _origRhineBeforeRender = rhineReflector.onBeforeRender;
rhineReflector.onBeforeRender = function () {
  return; // Disabled in Pure Cathedral UE5 Showcase Mode!
};

// === PROCEDURAL PMREM IBL ENVIRONMENT MAPS ===
const pmremGen = new THREE.PMREMGenerator(renderer);
pmremGen.compileEquirectangularShader();

let extEnvRT = null;
let intEnvRT = null;
const envSphereGeo = new THREE.SphereGeometry(50, 24, 16);

function bakeExteriorEnvMap() {
  const envScene = new THREE.Scene();
  envScene.add(new THREE.Mesh(envSphereGeo, skyDome.material));
  // Physically grounded lower hemisphere: Domplatte granite, warm brick city rim & Rhine glint bounce!
  const skyU = skyDome.material.uniforms;
  const nightF = skyU.uNightFactor.value;
  const bounceCol = new THREE.Color(0x4f4940).lerp(skyU.horizonColor.value, 0.24).multiplyScalar(1.0 - 0.72 * nightF);
  const gndDisc = new THREE.Mesh(
    new THREE.CircleGeometry(46, 24),
    new THREE.MeshBasicMaterial({ color: bounceCol, side: THREE.DoubleSide })
  );
  gndDisc.rotation.x = -Math.PI / 2;
  gndDisc.position.y = -3.5;
  envScene.add(gndDisc);

  const rhineStrip = new THREE.Mesh(
    new THREE.PlaneGeometry(36, 70),
    new THREE.MeshBasicMaterial({
      color: skyU.horizonColor.value.clone().lerp(new THREE.Color(0x4a7594), 0.45).multiplyScalar(1.0 - 0.65 * nightF),
      side: THREE.DoubleSide,
    })
  );
  rhineStrip.rotation.x = -Math.PI / 2;
  rhineStrip.position.set(16, -3.2, 0);
  envScene.add(rhineStrip);

  const nextRT = pmremGen.fromScene(envScene, 0.025);
  if (extEnvRT) extEnvRT.dispose();
  extEnvRT = nextRT;
}

function bakeInteriorEnvMap() {
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x16110e);
  const mkPanel = (color, intensity, pos, size, rot = [0, 0, 0]) => {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(size[0], size[1]),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(intensity), side: THREE.DoubleSide })
    );
    m.position.set(...pos);
    m.rotation.set(...rot);
    envScene.add(m);
  };
  // Deep shadowed vault zenith & warm sandstone nave bounce
  mkPanel(0x28211b, 0.85, [0, 14, 0], [32, 32], [Math.PI / 2, 0, 0]);
  mkPanel(0x524536, 0.75, [0, -11, 0], [30, 30], [-Math.PI / 2, 0, 0]);
  // Cool North & West Clerestory daylight + multi-lancet Kings & Richter stained-glass jewel bounce
  mkPanel(0x98b9dc, 1.35, [0, 7.5, -13], [22, 6], [0, 0, 0]);
  mkPanel(0x3a6fe0, 2.0, [-5, 3.0, -13], [5, 11], [0, 0, 0]);
  mkPanel(0xd4465a, 1.9, [5, 3.0, -13], [5, 11], [0, 0, 0]);
  mkPanel(0xffbe6a, 2.3, [-6, 3.5, 13], [5, 11], [0, Math.PI, 0]);
  mkPanel(0xd8324c, 2.1, [0, 4.0, 13], [4, 11], [0, Math.PI, 0]);
  mkPanel(0x2e64eb, 2.0, [6, 3.5, 13], [4, 11], [0, Math.PI, 0]);
  // East High Choir Apse golden radiance & West Portal sunlit doorway fill
  mkPanel(0xffd27a, 2.25, [13, 3.5, 0], [11, 13], [0, -Math.PI / 2, 0]);
  mkPanel(0xffe0b2, 1.85, [-13, 4.0, 0], [11, 13], [0, Math.PI / 2, 0]);
  intEnvRT = pmremGen.fromScene(envScene, 0.04);
}
bakeInteriorEnvMap();

// === LIGHTING RIGS ===
const extLights = new THREE.Group();
const intLights = new THREE.Group();
scene.add(extLights);
scene.add(intLights);

// Exterior Sunlight (Adaptive Texel-Snapped 4K Focus Shadow Map!)
const hemiExt = new THREE.HemisphereLight(0xd4e9ff, 0x52493d, 0.85);
extLights.add(hemiExt);

const currentSunDir = new THREE.Vector3(-0.65, 0.45, 0.60).normalize();
const sunLight = new THREE.DirectionalLight(0xfff1d6, 3.1);
sunLight.position.set(-145, 130, 125);
sunLight.castShadow = true;
sunLight.shadow.mapSize.set(4096, 4096);
sunLight.shadow.camera.near = 20;
sunLight.shadow.camera.far = 520;
const dShadow = 98;
sunLight.shadow.camera.left = -dShadow;
sunLight.shadow.camera.right = dShadow;
sunLight.shadow.camera.top = dShadow;
sunLight.shadow.camera.bottom = -dShadow;
sunLight.shadow.bias = -0.00014;
sunLight.shadow.normalBias = 0.024;
sunLight.shadow.radius = 2.0;
extLights.add(sunLight);
extLights.add(sunLight.target);

const lastShadowAnchor = new THREE.Vector3(9999, 9999, 9999);
let lastShadowHalf = -1;
const _shadowFwd = new THREE.Vector3();
const _shadowAnchor = new THREE.Vector3();
const _shadowRight = new THREE.Vector3();
const _shadowUp = new THREE.Vector3();
const _shadowWorldUp = new THREE.Vector3(0, 1, 0);

function updateAdaptiveSunShadow(force = false) {
  let targetHalf = 98.0;
  let moveThresh = 6.5;
  if (currentMode === 'exterior') {
    const orbitDist = camera.position.distanceTo(orbit.target);
    if (orbitDist > 68.0) {
      _shadowAnchor.set(0.0, 35.0, 0.0);
      targetHalf = 98.0;
    } else {
      _shadowAnchor.copy(orbit.target);
      targetHalf = Math.max(20.0, Math.min(58.0, orbitDist * 1.05));
    }
  } else if (indoorBlend > 0.45) {
    // Indoors: anchor shadow frustum strictly on player position (NEVER look direction!) with wide hysteresis
    // so rotating/panning the camera NEVER re-snaps outdoor shadows across interior walls!
    _shadowAnchor.copy(camera.position);
    targetHalf = 48.0;
    moveThresh = 14.0;
  } else {
    _shadowFwd.set(0, 0, -1).applyQuaternion(camera.quaternion);
    _shadowAnchor.copy(camera.position).addScaledVector(_shadowFwd, 12.0);
    targetHalf = 36.0;
  }
  sunLight.shadow.normalBias = indoorBlend > 0.45 ? 0.048 : 0.024;

  if (!force && Math.abs(targetHalf - lastShadowHalf) <= 4.0 && _shadowAnchor.distanceTo(lastShadowAnchor) <= moveThresh) {
    return;
  }

  // Texel-snap anchor in directional light basis to eliminate shadow edge shimmer while moving!
  const texelStep = (2.0 * targetHalf) / 4096.0;
  _shadowRight.crossVectors(_shadowWorldUp, currentSunDir);
  if (_shadowRight.lengthSq() < 1e-5) _shadowRight.set(1, 0, 0);
  else _shadowRight.normalize();
  _shadowUp.crossVectors(currentSunDir, _shadowRight).normalize();

  const uProj = Math.round(_shadowAnchor.dot(_shadowRight) / texelStep) * texelStep;
  const vProj = Math.round(_shadowAnchor.dot(_shadowUp) / texelStep) * texelStep;
  const nProj = _shadowAnchor.dot(currentSunDir);
  sunLight.target.position
    .set(0, 0, 0)
    .addScaledVector(_shadowRight, uProj)
    .addScaledVector(_shadowUp, vProj)
    .addScaledVector(currentSunDir, nProj);
  sunLight.target.updateMatrixWorld();

  sunLight.position.copy(sunLight.target.position).addScaledVector(currentSunDir, 220.0);
  sunLight.updateMatrixWorld();

  sunLight.shadow.camera.left = -targetHalf;
  sunLight.shadow.camera.right = targetHalf;
  sunLight.shadow.camera.top = targetHalf;
  sunLight.shadow.camera.bottom = -targetHalf;
  sunLight.shadow.camera.updateProjectionMatrix();

  lastShadowAnchor.copy(_shadowAnchor);
  lastShadowHalf = targetHalf;
  renderer.shadowMap.needsUpdate = true;
}

const fillLight = new THREE.DirectionalLight(0x8cb8e8, 0.58);
fillLight.position.set(130, 65, -110);
extLights.add(fillLight);

// UE5 Lumen-Style Multi-Bounce Indirect Limestone Fill (illuminates undersides of Gothic canopies, arches & 3D reliefs!)
const lumenBounceLight = new THREE.DirectionalLight(0xffd2a0, 0.42);
lumenBounceLight.position.set(90, -45, -80);
extLights.add(lumenBounceLight);

// Consolidated 6 Broad Night Architectural Floodlights (cuts night PBR light cost by >50%!)
const nightUplights = [];
const uplightCoords = [
  [-74, 10, -20], [-74, 10, 20], [-54, 105, 0],
  [0, 14, 44], [64, 14, 0], [365, 24, -22],
];
for (const [ux, uy, uz] of uplightCoords) {
  const pl = new THREE.PointLight(0xffb45c, 0, 210, 1.25);
  pl.position.set(ux, uy, uz);
  extLights.add(pl);
  nightUplights.push(pl);
}

// Interior High-Contrast Gothic Chiaroscuro Lighting
// Optimized to 4 strategic broad-radius PointLights (ultra-fast per-pixel PBR shading on laptops!)
const hemiInt = new THREE.HemisphereLight(0xe8cfa8, 0x1d1714, 0.34);
intLights.add(hemiInt);

const intLightSpecs = [
  { pos: [-42.0, 15.0, 0.0],   color: 0xffcb7e, baseInt: 140, dist: 76 }, // West Portal, Klarenaltar & Front Nave
  { pos: [-2.0,  22.0, 6.0],   color: 0xffd292, baseInt: 190, dist: 88 }, // Central Nave, Pulpit, Crossing Altar & Richter
  { pos: [34.2,   8.0, 0.0],   color: 0xffc452, baseInt: 180, dist: 56 }, // High Altar, 24K Golden Shrine & Apse
  { pos: [4.2,   14.5, -25.0], color: 0xffc876, baseInt: 120, dist: 64 }, // North Transept Klais Organ, Agilolphus & Gero Cross (clear of Rückpositiv gold!)
  { pos: [30.5,   8.0, 17.5],  color: 0xffcf80, baseInt: 135, dist: 48 }, // South Lady Chapel (Lochner Dombild, Milan Madonna, St. Christopher)
  { pos: [57.0,   9.0, 0.0],   color: 0xffcb7a, baseInt: 145, dist: 52 }, // East Apse 7 Radiating Chapels & Archbishop Tombs
  { pos: [-53.0, 56.5, 17.0],  color: 0xffcf88, baseInt: 110, dist: 32 }, // V11 53m South Tower Bell Chamber (24t St. Petersglocke!)
];
const intPointLights = intLightSpecs.map((cfg) => {
  const pl = new THREE.PointLight(cfg.color, cfg.baseInt, cfg.dist, 1.48);
  pl.position.set(...cfg.pos);
  intLights.add(pl);
  return { light: pl, spec: cfg, baseInt: cfg.baseInt };
});

// Reuse East Apse light (hidden behind Cathedral walls inside South Tower stair) as live stair lantern (keeps 7 PointLights!)
function syncTowerStairLantern(intFactor = 0.55 + 0.45 * indoorBlend) {
  const item = intPointLights[5];
  if (!item) return;
  const pl = item.light;
  if (currentMode === 'interior' && fpState.level === 'south_stair_stone') {
    pl.intensity = 22.0;
    pl.distance = 14.0;
    pl.decay = 1.6;
    pl.position.set(fpState.pos.x, fpState.pos.y + 0.65, fpState.pos.z);
  } else {
    pl.intensity = item.baseInt * intFactor;
    pl.distance = item.spec.dist;
    pl.decay = 1.48;
    pl.position.set(...item.spec.pos);
  }
}

// === DYNAMIC EFFECTS: VOLUMETRIC GOD RAYS, FLOOR POOLS, DUST MOTES, FLICKERING CANDLES, CIRCLING BIRDS ===
const godRayUniforms = { uTime: { value: 0 }, uOpacity: { value: 0.13 } };

function createVolumetricGodRayMaterial() {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    uniforms: godRayUniforms,
    vertexShader: `
      varying vec2 vUv;
      varying vec3 vWorldPos;
      void main() {
        vUv = uv;
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform float uOpacity;
      varying vec2 vUv;
      varying vec3 vWorldPos;
      void main() {
        float edgeFade = pow(sin(clamp(vUv.x, 0.0, 1.0) * 3.14159265), 2.1);
        float verticalFade = smoothstep(0.0, 0.30, vUv.y) * smoothstep(1.0, 0.72, vUv.y);
        float shimmer = 0.82 + 0.18 * sin(vUv.x * 9.0 + uTime * 0.45 + vWorldPos.x * 0.25)
                             * cos(vUv.y * 5.0 - uTime * 0.30);
        vec3 warmGold = vec3(1.0, 0.86, 0.58);
        vec3 richterTint = mix(
          vec3(1.0, 0.42, 0.38),
          mix(vec3(1.0, 0.80, 0.30), vec3(0.38, 0.62, 1.0), smoothstep(-3.0, 3.0, vWorldPos.x)),
          0.5 + 0.5 * sin(vWorldPos.x * 0.85 + vUv.x * 4.0)
        );
        float isRichter = smoothstep(11.0, 17.0, vWorldPos.z);
        vec3 col = mix(warmGold, richterTint, isRichter * 0.78);
        gl_FragColor = vec4(col, edgeFade * verticalFade * shimmer * uOpacity);
      }
    `,
  });
}

function createStainedGlassFloorPools() {
  const group = new THREE.Group();
  const makePoolTex = (colors) => {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d');
    const grad = ctx.createRadialGradient(128, 128, 10, 128, 128, 124);
    grad.addColorStop(0.0, colors[0]);
    grad.addColorStop(0.45, colors[1]);
    grad.addColorStop(1.0, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  };
  const goldPoolTex = makePoolTex(['rgba(255,205,115,0.28)', 'rgba(255,145,65,0.10)']);
  const richterPoolTex = makePoolTex(['rgba(255,88,118,0.34)', 'rgba(72,138,255,0.16)']);

  for (const x of [-33.5, -26.0, -18.5, -11.0, 11.0, 18.5]) {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(8.2, 10.8),
      new THREE.MeshBasicMaterial({
        map: goldPoolTex, transparent: true, depthWrite: false,
        blending: THREE.AdditiveBlending, opacity: 0.24,
      })
    );
    m.rotation.x = -Math.PI / 2;
    m.position.set(x, x > 8 ? 0.58 : 0.03, -4.6);
    group.add(m);
  }
  for (const [rx, rz, sz] of [[-2.6, 15.5, 9.0], [0.0, 16.5, 11.0], [2.6, 15.5, 9.0]]) {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(sz, sz * 1.15),
      new THREE.MeshBasicMaterial({
        map: richterPoolTex, transparent: true, depthWrite: false,
        blending: THREE.AdditiveBlending, opacity: 0.30,
      })
    );
    m.rotation.x = -Math.PI / 2;
    m.position.set(rx, 0.03, rz);
    group.add(m);
  }
  return group;
}
intLights.add(createStainedGlassFloorPools());

function createFloatingDustMotes() {
  const count = 600;
  const positions = new Float32Array(count * 3);
  const phases = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    positions[i * 3 + 0] = -52 + Math.random() * 98;
    positions[i * 3 + 1] = 1.2 + Math.random() * 34.0;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 28.0;
    phases[i] = Math.random() * Math.PI * 2;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { uTime: { value: 0 }, uAlpha: { value: 0.36 } },
    vertexShader: `
      attribute float aPhase;
      uniform float uTime;
      varying float vTwinkle;
      void main() {
        vec3 p = position;
        p.y += sin(uTime * 0.25 + aPhase) * 0.55;
        p.x += cos(uTime * 0.18 + aPhase * 1.3) * 0.45;
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_PointSize = clamp(24.0 / max(-mv.z, 1.0), 1.5, 4.5);
        vTwinkle = 0.55 + 0.45 * sin(uTime * 0.9 + aPhase * 2.1);
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: `
      uniform float uAlpha;
      varying float vTwinkle;
      void main() {
        float d = length(gl_PointCoord - vec2(0.5));
        float soft = smoothstep(0.5, 0.05, d);
        gl_FragColor = vec4(1.0, 0.90, 0.68, soft * vTwinkle * uAlpha);
      }
    `,
  });
  return new THREE.Points(geo, mat);
}
const dustMotes = createFloatingDustMotes();
intLights.add(dustMotes);

// Flickering Warm Altar & Votive Candle Flames (1 Draw Call!)
function createCandleFlames() {
  const pts = [];
  // 6 High Altar candles (Blender X=30.9, Y=±0.7..1.9, Z=1.10+2.75=3.85 -> Three.js (30.9, 3.85, -Y))
  for (const cy of [-1.9, -1.3, -0.7, 0.7, 1.3, 1.9]) {
    pts.push([30.9, 3.84, -cy]);
  }
  // 4 Votive Candle Stands (5 candles each = 20 flames!)
  for (const [vx, vy] of [[-11.5, -5.2], [-11.5, 5.2], [5.2, -5.6], [5.2, 5.6]]) {
    for (let ci = -2; ci <= 2; ci++) {
      pts.push([vx + ci * 0.24, 1.46, -vy]);
    }
  }
  // V9 Crossing Mass Altar (4), Lochner Lady Chapel (4), Klarenaltar (4), Agilolphusaltar (4) & 7 Apse Chapel Altars (14)!
  for (const cy of [-1.18, -0.614, 0.614, 1.18]) pts.push([0.22, 2.46, -cy]);
  for (const cy of [-1.12, -0.582, 0.582, 1.12]) pts.push([36.36, 2.32, -(-18.8 + cy)]);
  for (const cx of [-1.56, -0.811, 0.811, 1.56]) pts.push([-33.5 + cx, 2.28, -(20.91)]);
  for (const cy of [-1.75, -0.910, 0.910, 1.75]) pts.push([13.21, 2.30, -(28.2 + cy)]);
  for (let i = 0; i < 7; i++) {
    const am = -Math.PI * 0.5 + (i + 0.5) * (Math.PI / 7);
    const tx = -Math.sin(am);
    const ty = Math.cos(am);
    const bx = 44.75 + 20.36 * Math.cos(am);
    const by = 20.36 * Math.sin(am);
    for (const off of [-0.92, 0.92]) {
      pts.push([bx + tx * off, 2.21, -(by + ty * off)]);
    }
  }
  const positions = new Float32Array(pts.length * 3);
  const phases = new Float32Array(pts.length);
  pts.forEach((p, i) => {
    positions[i * 3 + 0] = p[0];
    positions[i * 3 + 1] = p[1];
    positions[i * 3 + 2] = p[2];
    phases[i] = i * 1.37;
  });
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { uTime: { value: 0 } },
    vertexShader: `
      attribute float aPhase;
      uniform float uTime;
      varying float vFlicker;
      void main() {
        vec3 p = position;
        float fl = 0.78 + 0.22 * sin(uTime * 8.5 + aPhase * 3.1) * cos(uTime * 13.0 + aPhase);
        p.y += (fl - 0.8) * 0.05;
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_PointSize = clamp((130.0 * fl) / max(-mv.z, 1.0), 4.0, 26.0);
        vFlicker = fl;
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: `
      varying float vFlicker;
      void main() {
        vec2 uv = gl_PointCoord - vec2(0.5);
        float d = length(vec2(uv.x * 1.35, uv.y));
        float core = smoothstep(0.45, 0.0, d);
        vec3 col = mix(vec3(1.0, 0.42, 0.08), vec3(1.0, 0.94, 0.72), core);
        gl_FragColor = vec4(col * 1.45, core * vFlicker);
      }
    `,
  });
  return new THREE.Points(geo, mat);
}
const candleFlames = createCandleFlames();
intLights.add(candleFlames);

// Circling White Doves / Gulls around the 157m Spires & Rhine River (1 InstancedMesh = 1 Draw Call!)
const BIRD_COUNT = 20;
const birdGeo = new THREE.ConeGeometry(0.42, 1.45, 3);
birdGeo.scale(2.8, 1.0, 0.22); // Crisp stylized gliding bird wingspan
birdGeo.rotateX(Math.PI / 2);
const birdMat = new THREE.MeshStandardMaterial({ color: 0xf4f1eb, roughness: 0.7 });
const birdsMesh = new THREE.InstancedMesh(birdGeo, birdMat, BIRD_COUNT);
const birdData = Array.from({ length: BIRD_COUNT }, (_, i) => ({
  cx: i < 12 ? -45 + (i % 3) * 18 : 290 + (i % 4) * 45,
  cy: i < 12 ? 78 + (i % 5) * 14 : 26 + (i % 4) * 10,
  cz: i < 12 ? (i % 2 === 0 ? -12 : 12) : -90 + (i % 5) * 45,
  r: 22 + (i % 5) * 9,
  speed: (0.14 + (i % 4) * 0.04) * (i % 2 === 0 ? 1 : -1),
  phase: i * 0.95,
}));
extLights.add(birdsMesh);
const _birdDummy = new THREE.Object3D();

function updateBirds(t) {
  for (let i = 0; i < BIRD_COUNT; i++) {
    const b = birdData[i];
    const ang = b.phase + t * b.speed;
    const x = b.cx + Math.cos(ang) * b.r;
    const z = b.cz + Math.sin(ang) * b.r;
    const y = b.cy + Math.sin(t * 1.3 + b.phase) * 2.4;
    _birdDummy.position.set(x, y, z);
    _birdDummy.rotation.set(0, -ang + (b.speed > 0 ? 0 : Math.PI), Math.sin(t * 7.5 + b.phase) * 0.28);
    _birdDummy.updateMatrix();
    birdsMesh.setMatrixAt(i, _birdDummy.matrix);
  }
  birdsMesh.instanceMatrix.needsUpdate = true;
}

// === ORBIT CONTROLS (EXTERIOR 360° — supports 2.6m macro zoom right up to statue faces & props!) ===
const orbit = new OrbitControls(camera, renderer.domElement);
orbit.enableDamping = true;
orbit.dampingFactor = 0.06;
orbit.minDistance = 2.6;
orbit.maxDistance = 760;
orbit.maxPolarAngle = Math.PI * 0.495;

// === ASSET LOADERS (Local Offline Draco Decoder) ===
const dracoLoader = new DRACOLoader();
dracoLoader.setDecoderPath('./draco/');
const gltfLoader = new GLTFLoader();
gltfLoader.setDRACOLoader(dracoLoader);

// === SCENE STATE ===
let currentMode = 'exterior';
let exteriorRoot = null;
let cityscapeRoot = null;
let interiorRoot = null;
let collisionMeshes = [];
let collisionGrid = null; // Exact 0.25m Blender-sliced obstacle bitmap (O(1) lookup, 100% solid walls/statues/buttresses!)
const COLL_X_MIN = -290.0;
const COLL_Y_MIN = -168.0;
const COLL_CELL = 0.25;
let COLL_W = 2048;
let COLL_H = 1808;

function loadCollisionBitmap(url) {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      COLL_W = img.width;
      COLL_H = img.height;
      const cv = document.createElement('canvas');
      cv.width = COLL_W;
      cv.height = COLL_H;
      const ctx = cv.getContext('2d', { willReadFrequently: true });
      ctx.drawImage(img, 0, 0);
      const data = ctx.getImageData(0, 0, COLL_W, COLL_H).data;
      const bits = new Uint8Array(COLL_W * COLL_H);
      for (let i = 0, p = 0; i < bits.length; i++, p += 4) {
        bits[i] = data[p] > 127 ? 1 : 0;
      }
      collisionGrid = bits;
      resolve(true);
    };
    img.onerror = () => resolve(false);
    img.src = url;
  });
}

function isGridBlocked(x, z, r = 0.34) {
  if (!collisionGrid) return false;
  // Check center + 8 evenly-spaced perimeter points around player shoulder circle (O(1), < 0.001ms!)
  const offs = [
    [0, 0], [r, 0], [-r, 0], [0, r], [0, -r],
    [r * 0.72, r * 0.72], [-r * 0.72, r * 0.72], [r * 0.72, -r * 0.72], [-r * 0.72, -r * 0.72],
  ];
  for (let i = 0; i < offs.length; i++) {
    const px = x + offs[i][0];
    const pz = z + offs[i][1];
    const gx = Math.floor((px - COLL_X_MIN) / COLL_CELL);
    const gyBl = Math.floor((-pz - COLL_Y_MIN) / COLL_CELL);
    if (gx < 0 || gx >= COLL_W || gyBl < 0 || gyBl >= COLL_H) return true;
    const pngRow = (COLL_H - 1) - gyBl;
    if (collisionGrid[pngRow * COLL_W + gx]) return true;
  }
  return false;
}
let interiorLoadingPromise = null;
let showLabels = true;
let activeTime = 'afternoon';
let currentSunHour = 15.5;
let indoorBlend = 0.0;

// References inside cityscape.glb for live animation & day/night glow!
let animIceTrain = null;
let animRegioTrain = null;
let animDickerPitterBell = null;
let bellSwingEnergy = 0.0;
let bellSwingPhase = 0.0;
const animRhineBoats = [];
const cityWindowMats = [];
const cityLampGlobeMats = [];
const extStainedGlassMats = [];

let flyAnim = null;
let autoWalkAnim = null;

const fpState = {
  pos: new THREE.Vector3(-88.0, 0.45, 0.0),
  level: 'ground',       // 'ground' | 'spiral_stair' | 'triforium' | 'south_stair_stone' | 'bell_chamber' | 'tower_transfer_70m' | 'south_stair_steel' | 'tower_platform'
  stairTheta: Math.PI * 0.5,
  towerStoneTheta: -Math.PI * 0.5,
  towerSteelTheta: -Math.PI * 0.25,
  stairEntryDir: 1,
  stairManualLookTimer: 0,
  stairBlendT: 1.0,
  stairEntryStartPos: new THREE.Vector3(),
  yaw: -Math.PI * 0.5,
  pitch: 0.20,
  targetYaw: -Math.PI * 0.5,
  targetPitch: 0.20,
  speed: 5.5,
  eyeHeight: 1.65,
  radius: 0.36, // Realistic human shoulder half-width: walks smoothly BETWEEN individual pew rows!
  isPointerLocked: false,
  isDragging: false,
  lastPointerX: 0,
  lastPointerY: 0,
  keys: { forward: false, backward: false, left: false, right: false, sprint: false },
};
let isRaining = false;
const wetPlazaMats = [];
const extHighPolyMeshes = [];       // Skipped inside 512x512 rippling rain-puddle mirror pass (-40% mirror GPU cost!)
const deepInteriorMeshes = [];      // Skipped while standing outside looking at Cathedral (100% hidden behind stone walls!)
const gtaoExcludeMeshes = [];       // Transparent volumetric clouds/rays/glass skipped inside GTAO normal pass!
const raycaster = new THREE.Raycaster();

// === PRESETS (INCLUDING 3 AUTHENTIC WEST PORTALS, 2 MACRO STATUE CLOSE-UPS, RHINE POSTCARD & 97.25m!) ===
const EXT_PRESETS = {
  hero:          { pos: [-210, 98, 178],     target: [-6, 66, 0],         fov: 46 },
  postcard:      { pos: [545, 34, 155],      target: [55, 50, -8],        fov: 38 },
  portal_main:   { pos: [-96.5, 11.2, 4.5],  target: [-64.5, 13.0, 0],     fov: 46 },
  portal_magi:   { pos: [-84.5, 7.2, -11.5], target: [-64.5, 8.8, -13.15], fov: 46 },
  portal_peter:  { pos: [-84.5, 7.2, 15.2],  target: [-64.5, 8.8, 13.15],  fov: 46 },
  macro_madonna: { pos: [-72.2, 4.45, -1.5], target: [-65.0, 4.15, 0.9],   fov: 38 }, // Macro close-up: Madonna & Child centered cleanly left of HUD!
  macro_peter:   { pos: [-74.8, 3.20, 16.2], target: [-64.8, 5.60, 13.15], fov: 44 }, // Exact reference-photo dramatic angle: inward Apostles, round columns & archivolt figures!
  portal_south:  { pos: [-8.5, 6.8, 59.5],   target: [0.0, 9.2, 37.2],    fov: 54 }, // 1:1 South Portal (Südportal): True-3D Passion Relief, 13 Statues & Richter Window!
  portal_north:  { pos: [8.5, 6.8, -59.5],   target: [0.0, 9.2, -37.2],   fov: 54 }, // 1:1 North Portal (Nordportal): Original True-3D Coronation Relief, 13 Statues & Archivolts!
  apse_ext:      { pos: [118, 28, -42],      target: [48, 22, 0],         fov: 48 }, // 1:1 East Choir Apse & 7 Radiating Chapels Flying Buttresses!
  tower97:       { pos: [-41.0, 96.8, 17.0], target: [260, 18, -12],      fov: 54 },
  west:          { pos: [-204, 58, 10],      target: [-53, 84, 0],        fov: 50 },
  west_detail:   { pos: [-110, 26, 2],       target: [-64.5, 38, 0],      fov: 48 },
  spire_top:     { pos: [-114, 150, 74],     target: [-28, 132, 4],       fov: 46 },
  aerial:        { pos: [-155, 245, 245],    target: [75, 18, 0],         fov: 44 },
};

const INT_PRESETS = {
  plaza_entry:     { pos: [-88.0, 0.45, 0.0],    yaw: -Math.PI * 0.5,  pitch: 0.20, label: '西大门外广场 · 走上台阶绕过圣母抱子中柱步入敞开的中央主门！' },
  portal:          { pos: [-54.0, 1.65, 0.0],    yaw: -Math.PI * 0.5,  pitch: 0.15, label: '西主门内 · 左右双侧为卡拉拉大理石圣水盆，正望 100m 哥特中殿轴线！' },
  bavaria:         { pos: [-26.0, 1.65, 9.0],    yaw: Math.PI,         pitch: 0.42, label: '🎨 南侧廊 · 1848年巴伐利亚五扇全套叙事彩窗（施洗约翰·三博士朝拜·哀悼基督·五旬节·圣司提反）' },
  nave:            { pos: [-30.0, 1.65, 2.2],    yaw: -Math.PI * 0.42, pitch: 0.28, label: '中殿 · 抬头可见北侧燕巢管风琴与 43.35m 哥特肋拱' },
  klarenaltar:     { pos: [-33.5, 1.65, -17.2],  yaw: 0.0,             pitch: 0.14, label: '📜 北外侧廊 · 1350年《克拉拉祭坛》5.6m 宽12幅金箔双翼多联画，两侧紧邻哥特橡木三联忏悔室！' },
  pulpit_chris:    { pos: [-12.2, 1.65, -1.1],   yaw: -Math.PI * 0.36, pitch: 0.20, label: '⛪ 1522年精雕哥特橡木布道坛（含螺旋木梯与尖塔回声华盖）与正中 1960年交叉厅青铜弥撒祭坛！' },
  crossing:        { pos: [-4.0, 1.65, 0.0],     yaw: -Math.PI * 0.5,  pitch: 0.34, label: '十字交叉厅 · 正前方为 1960年弥撒祭坛与青铜读经台，仰望 43.35m 肋拱与唱诗班席' },
  richter:         { pos: [0.0, 1.65, -8.0],     yaw: Math.PI,         pitch: 0.34, label: '南耳堂 · 2007年格哈德·里希特像素彩窗（72种中世纪玻璃色 + 真实镜像对称列阵！）' },
  north_organ:     { pos: [5.2, 1.65, -28.2],    yaw: -Math.PI * 0.5,  pitch: 0.28, label: '🎹 北耳堂 · 上方为 1948年克莱斯悬挑主大管风琴（5300根音管），下方为 1520年安特卫普橡木浮雕《阿吉洛尔夫祭坛》！' },
  st_chris_murals: { pos: [8.5, 1.65, 11.6],     yaw: -Math.PI * 0.62, pitch: 0.18, label: '🗿 1470年 3.8米高巨型《圣克里斯托弗背负幼年基督》石雕（持黄金十字圣球），左侧绵延 1340年唱诗班隔墙壁画！' },
  lady_chapel:     { pos: [26.2, 1.65, 19.0],    yaw: -Math.PI * 0.48, pitch: 0.10, label: '🖼️ 南圣母礼拜堂 · 正中为 1442年斯特凡·洛赫纳《城市守护神三联画》(Dombild)，左侧石柱前为 1290年《米兰圣母像》！' },
  apse_chapels:    { pos: [54.5, 1.65, -8.2],    yaw: -Math.PI * 0.34, pitch: 0.02, label: '⚱️ 东端回廊七座放射礼拜堂 · 近赏 1261年大教堂奠基人霍赫施塔登青铜卧像墓与 1300年海因斯贝格科隆城墙塔楼墓！' },
  altar:           { pos: [25.2, 2.20, 1.2],     yaw: -Math.PI * 0.44, pitch: -0.02, label: '✨ 1322年高祭坛 · 4.6m整块比利时黑大理石台面 + 白色卡拉拉大理石哥特壁龛（圣母加冕与十二使徒）！' },
  shrine:          { pos: [35.4, 2.75, 1.6],     yaw: -Math.PI * 0.38, pitch: 0.04, label: '👑 1:1 黄金三王圣龛（2.22×1.12×1.54m）· 三重石棺巴西利卡造型、蓝宝珐琅镶边、正立面三博士朝拜与两侧24先知使徒！' },
  gero:            { pos: [11.8, 1.65, -13.2],   yaw: 0.0,             pitch: 0.26, level: 'ground',         label: '✝️ 北侧廊十字礼拜堂 · 公元970年盖罗橡木十字架（阿尔卑斯山以北最古大型受难像）与 1683年巴洛克24道金芒祭坛！' },
  spiral_entry:      { pos: [-39.8, 1.65, 14.2],   yaw: Math.PI,         pitch: 0.12, level: 'ground',              label: '🌀 南侧廊螺旋石梯入口 · 向前步入哥特尖拱门即可沿 112 级螺旋石阶亲自盘旋登上 20.2m 三层拱廊！' },
  triforium:         { pos: [-7.22, 21.85, 22.0],  yaw: Math.PI * 0.88,  pitch: 0.04, level: 'triforium',           label: '🏛️ 20.2m 高空三层拱廊 (Triforium) · 可自由沿回廊步行至里希特彩窗正下方阳台、平视燕巢管风琴与俯瞰 43m 中殿！' },
  south_tower_entry: { pos: [-46.30, -0.85 + 1.65, 29.20], yaw: 0.0,   pitch: 0.14, level: 'ground',              label: '🏰 南塔登顶入口 (Eingang Turmbesteigung) · 直行步上花岗岩台阶进门，可亲脚爬完 533 级石梯与镂空铁梯直上 97.25m！（按住 Shift 可快速攀登）' },
  bell_chamber:      { pos: [-47.2, 52.83, 17.0],  yaw: Math.PI * 0.5,   pitch: 0.24, level: 'bell_chamber',        label: '🔔 南塔 53m 大钟室 · 可观 24 吨“厚彼得”青铜巨钟，或走回东南角石梯口左侧继续上爬至 70m 与 97.25m 塔顶！' },
  tower_steel_stair: { pos: [-48.20, 71.45, 21.65], yaw: Math.PI * 0.25, pitch: 0.30, level: 'tower_transfer_70m',  label: '⏫ 70m 八角露天镂空铁梯连廊 · 前行接入中央铁旋梯攀登第 387–533 级，穿出采光八角顶直上 97.25m 观景台！' },
  tower_platform:    { pos: [-43.16, 97.70, 17.0], yaw: -Math.PI * 0.44, pitch: -0.08, level: 'tower_platform',     label: '🗼 南塔 97.25m 露天观景台 · 用 WASD 可绕八角石栏 360° 步行，亦可经东侧尖拱门沿天桥与铁梯下楼返回！' },
  rhine_walk:      { pos: [210.5, -2.55, 38.0],  yaw: -Math.PI * 0.30, pitch: 0.06, level: 'ground',         label: '东侧莱茵河畔步道 · 近观霍亨索伦桥、ICE高铁与莱茵河游船！' },
};

const EXT_LABELS = [
  { text: '北塔尖顶 · 157.38 m', pos: new THREE.Vector3(-53.0, 156.5, -17.0), skyline: true },
  { text: '南塔观景台 · 97.25 m', pos: new THREE.Vector3(-62.5, 96.5, 25.0), skyline: true },
  { text: '中央铁塔 · 109.12 m', pos: new THREE.Vector3(0.0, 108.5, 0.0), skyline: true },
  { text: '中央主门 · 宽9.3m / 山墙28.8m（敞开可步入）', pos: new THREE.Vector3(-67.0, 14.5, 0.0), minDist: 34 },
  // Close-up West Portal Iconography Labels (auto-revealed within 30-36m of the 3 West Portals!)
  { text: '圣母抱子中柱像 (Trumeau)', pos: new THREE.Vector3(-65.7, 3.05, 0.0), maxDist: 30, portalZone: 'main' },
  { text: '左5+2像：外墙亚当·诺亚(方舟) / 斜框摩西(十诫)·大卫(竖琴)·以利亚·约阿希姆·施洗约翰', pos: new THREE.Vector3(-67.2, 5.2, -5.8), maxDist: 30, portalZone: 'main' },
  { text: '右5+2像：斜框约瑟(百合)·圣安娜·以利沙·所罗门·撒母耳 / 外墙亚伯拉罕·夏娃', pos: new THREE.Vector3(-67.2, 5.2, 5.8), maxDist: 30, portalZone: 'main' },
  { text: '外侧四皇帝：君士坦丁·查理曼·亨利二世·圣斯蒂芬', pos: new THREE.Vector3(-71.0, 5.6, -8.6), maxDist: 30, portalZone: 'main' },
  { text: '四层楣心浮雕：堕落 → 方舟/十诫/金牛犊 → 报喜/诞生 → 论道/受洗', pos: new THREE.Vector3(-64.8, 13.8, 0.0), maxDist: 30, portalZone: 'main' },
  { text: '山墙：基督坐像(Α·Ω书) · 四大先知 · 外缘八位天使', pos: new THREE.Vector3(-66.5, 22.8, 0.0), maxDist: 36, portalZone: 'main' },
  { text: '左门·三王门：亚伯/示巴女王/三博士 · 上层三博士朝拜 / 下层见希律王', pos: new THREE.Vector3(-66.2, 9.8, -13.15), maxDist: 30, portalZone: 'magi' },
  { text: '右门·彼得门(1370帕勒工坊)：彼得钥匙·安德烈X十字·保罗剑·多马角尺·巴多罗买刀', pos: new THREE.Vector3(-66.4, 5.2, 13.15), maxDist: 30, portalZone: 'peter' },
  { text: '彼得门楣心墙：彼得倒钉十字架 & 保罗殉道', pos: new THREE.Vector3(-64.8, 9.6, 13.15), maxDist: 30, portalZone: 'peter' },
  { text: '南耳堂正门 (Südportal) · 受难楣心浮雕与门柱群像', pos: new THREE.Vector3(0.0, 12.0, 39.0), maxDist: 52 },
  { text: '南塔登顶入口 (533级直上97.25m)', pos: new THREE.Vector3(-46.3, 3.2, 27.6), maxDist: 44 },
  { text: '北耳堂正门 · 圣母加冕真 3D 浮雕 & 13 圣像', pos: new THREE.Vector3(0.0, 12.2, -38.8), maxDist: 52 },
  { text: '东端七座放射礼拜堂与飞扶壁群', pos: new THREE.Vector3(64.0, 22.0, 0.0), skyline: true },
];

const INT_LABELS = [
  { text: '中殿四分肋架拱顶 · 43.35 m', pos: new THREE.Vector3(-18.0, 42.5, 0.0) },
  { text: '1848年巴伐利亚五扇全套彩窗 (Bayernfenster)', pos: new THREE.Vector3(-26.0, 13.5, 22.4) },
  { text: '1508年北侧廊五扇文艺复兴彩窗与《克拉拉祭坛》', pos: new THREE.Vector3(-33.5, 5.2, -21.2), maxDist: 32 },
  { text: '哥特橡木三联忏悔室 (Beichtstühle)', pos: new THREE.Vector3(-25.8, 3.8, -21.5), maxDist: 26 },
  { text: '燕巢管风琴 (Schwalbennestorgel)', pos: new THREE.Vector3(-26.0, 23.0, -5.8) },
  { text: '1522年精雕哥特橡木布道坛 (Kanzel)', pos: new THREE.Vector3(-8.75, 6.2, -5.45), maxDist: 34 },
  { text: '1960年交叉厅弥撒祭坛与青铜读经台', pos: new THREE.Vector3(0.0, 2.7, 0.0), maxDist: 28 },
  { text: '2007年里希特南耳堂彩窗（72色镜像像素）', pos: new THREE.Vector3(0.0, 31.0, 34.8) },
  { text: '1948年克莱斯北耳堂主大管风琴（5300音管）', pos: new THREE.Vector3(12.2, 16.5, -28.2), maxDist: 45 },
  { text: '1520年安特卫普橡木浮雕《阿吉洛尔夫祭坛》', pos: new THREE.Vector3(13.5, 5.4, -28.2), maxDist: 28 },
  { text: '1470年 3.8m巨型《圣克里斯托弗》石雕', pos: new THREE.Vector3(13.45, 5.8, 14.35), maxDist: 30 },
  { text: '1340年南唱诗班隔墙壁画（圣母生平·三博士·圣菲利克斯）', pos: new THREE.Vector3(26.0, 4.4, 7.6), maxDist: 32 },
  { text: '1340年北唱诗班隔墙壁画（圣彼得·教宗西尔维斯特·海伦娜）', pos: new THREE.Vector3(26.0, 4.4, -7.6), maxDist: 32 },
  { text: '1290年《米兰圣母像》(Mailänder Madonna)', pos: new THREE.Vector3(29.75, 4.8, 16.45), maxDist: 26 },
  { text: '1442年斯特凡·洛赫纳《城市守护神三联画》(Dombild)', pos: new THREE.Vector3(36.8, 5.0, 18.8), maxDist: 32 },
  { text: '1261年大教堂奠基人霍赫施塔登青铜卧像墓', pos: new THREE.Vector3(60.56, 2.5, -7.61), maxDist: 24 },
  { text: '1300年海因斯贝格大主教“科隆城墙塔楼墓”', pos: new THREE.Vector3(55.69, 2.5, -13.72), maxDist: 24 },
  { text: '公元970年盖罗十字架与1683巴洛克金芒祭坛', pos: new THREE.Vector3(11.8, 5.2, -19.2) },
  { text: '1308年哥特橡木唱诗班席 (Chorgestühl)', pos: new THREE.Vector3(18.0, 4.6, -5.4) },
  { text: '1322年黑白大理石高祭坛（圣母加冕+十二使徒）', pos: new THREE.Vector3(30.5, 4.9, -2.4) },
  { text: '1:1 黄金三王圣龛（2.22×1.12×1.54m）', pos: new THREE.Vector3(39.0, 5.2, 0.0) },
  { text: '1865年米尔德《末日审判》西正立面大彩窗', pos: new THREE.Vector3(-61.0, 34.0, 0.0), maxDist: 75 },
  { text: '1260年大教堂最古《旧约新约圣经窗》', pos: new THREE.Vector3(67.2, 11.2, 0.0), maxDist: 34 },
  { text: '14世纪唱诗班高窗“四十八位君王” (Königsfenster)', pos: new THREE.Vector3(50.0, 34.0, 0.0) },
  { text: '🌀 螺旋石梯入口 · 通往 20.2m 三层拱廊', pos: new THREE.Vector3(-39.8, 3.6, 16.6), maxDist: 28 },
  { text: '🏰 南塔登顶入口 (1→533级直达97.25m)', pos: new THREE.Vector3(-46.3, 3.2, 27.6), maxDist: 38 },
  { text: '🔔 24吨“厚彼得”圣彼得青铜大钟 (1923 · Ø3.22m)', pos: new THREE.Vector3(-53.0, 56.5, 17.0), maxDist: 24 },
  { text: '🌀 53m 大钟室楼梯口（左进↑70m / 右进↓地面）', pos: new THREE.Vector3(-46.3, 53.5, 22.0), maxDist: 16 },
  { text: '⏫ 70m 八角铁梯连廊 (第387→533级直达塔顶)', pos: new THREE.Vector3(-50.0, 71.5, 20.0), maxDist: 22 },
];

let labelNodes = [];
let activeLabelMode = 'exterior';

function rebuildLabelNodes(which) {
  activeLabelMode = which;
  labelsLayer.innerHTML = '';
  const list = which === 'exterior' ? EXT_LABELS : INT_LABELS;
  labelNodes = list.map((item) => {
    const el = document.createElement('div');
    el.className = 'dim-pin';
    el.textContent = item.text;
    labelsLayer.appendChild(el);
    return {
      el,
      pos: item.pos,
      minDist: item.minDist ?? (item.maxDist ? 3.5 : 8.5),
      maxDist: item.maxDist ?? Infinity,
      skyline: !!item.skyline,
      portalZone: item.portalZone || null,
    };
  });
}

function showToast(msg, duration = 3200) {
  toastEl.textContent = msg;
  toastEl.classList.remove('hidden');
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => toastEl.classList.add('hidden'), duration);
}

let baseHemiExtInt = 0.85;
let baseFillLightInt = 0.58;

// === TOGGLEABLE RAINY DAY SYSTEM: PLANAR MIRROR PUDDLES + ANIMATED RIPPLES + FALLING RAIN ===
// Default OFF = 0.00 ms overhead! When ON: 512x512 planar mirror skips interior meshes for laptop-safe 80-120+ FPS!
const RainPuddleShader = {
  name: 'RainPuddleMirrorShader',
  uniforms: {
    color: { value: new THREE.Color(0xb8c8d8) },
    tDiffuse: { value: null },
    textureMatrix: { value: null },
    uTime: { value: 0.0 },
    uNightFactor: { value: 0.0 },
  },
  vertexShader: /* glsl */`
    uniform mat4 textureMatrix;
    varying vec4 vUv;
    varying vec3 vWorldPos;
    void main() {
      vec4 wp = modelMatrix * vec4(position, 1.0);
      vWorldPos = wp.xyz;
      vUv = textureMatrix * vec4(position, 1.0);
      gl_Position = projectionMatrix * viewMatrix * wp;
    }
  `,
  fragmentShader: /* glsl */`
    uniform vec3 color;
    uniform sampler2D tDiffuse;
    uniform float uTime;
    uniform float uNightFactor;
    varying vec4 vUv;
    varying vec3 vWorldPos;

    float hash21(vec2 p) {
      p = fract(p * vec2(127.1, 311.7));
      p += dot(p, p + 34.53);
      return fract(p.x * p.y);
    }
    float vnoise(vec2 p) {
      vec2 i = floor(p);
      vec2 f = fract(p);
      vec2 u = f * f * (3.0 - 2.0 * f);
      return mix(
        mix(hash21(i), hash21(i + vec2(1.0, 0.0)), u.x),
        mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), u.x),
        u.y
      );
    }
    float fbm(vec2 p) {
      float v = 0.0;
      float a = 0.52;
      for (int i = 0; i < 3; i++) {
        v += a * vnoise(p);
        p = p * 2.04 + vec2(17.3, 9.1);
        a *= 0.5;
      }
      return v;
    }
    // Expanding concentric raindrop ripples across puddle mirror!
    vec2 rainRippleGrad(vec2 wp, float t) {
      vec2 grad = vec2(0.0);
      for (int layer = 0; layer < 2; layer++) {
        float sc = (layer == 0) ? 0.55 : 0.92;
        vec2 cell = floor(wp * sc);
        vec2 f = fract(wp * sc) - 0.5;
        float rnd = hash21(cell + float(layer) * 41.7);
        float phase = fract(t * (0.72 + rnd * 0.45) + rnd * 6.28);
        vec2 center = (vec2(hash21(cell + 3.1), hash21(cell + 8.7)) - 0.5) * 0.46;
        vec2 d = f - center;
        float dist = length(d);
        float ring = sin((dist - phase * 0.48) * 34.0) * exp(-abs(dist - phase * 0.48) * 14.0) * (1.0 - phase);
        grad += normalize(d + vec2(1e-4)) * ring;
      }
      return grad;
    }

    void main() {
      // Strictly keep inside the dry Cathedral & raised West/South/North Portal Steps completely puddle-free!
      bool inCathedral = (vWorldPos.x > -65.2 && vWorldPos.x < 74.5 && abs(vWorldPos.z) < 38.2);
      bool onSteps = (vWorldPos.x > -76.6 && vWorldPos.x <= -64.5 && abs(vWorldPos.z) < 28.0) ||
                     (abs(vWorldPos.x) < 15.0 && abs(vWorldPos.z) > 36.5 && abs(vWorldPos.z) < 48.2);
      if (inCathedral || onSteps) discard;

      // Soft outer edge fade so puddle plane blends invisibly into distant city ground
      float edgeX = smoothstep(-238.0, -210.0, vWorldPos.x) * (1.0 - smoothstep(122.0, 132.0, vWorldPos.x));
      float edgeZ = 1.0 - smoothstep(125.0, 152.0, abs(vWorldPos.z));
      float domainMask = edgeX * edgeZ;
      if (domainMask < 0.01) discard;

      // Organic connected Domplatte puddles (extra generous dramatic mirrors right in front of the West Twin Spires!)
      float n = fbm(vWorldPos.xz * 0.055 + vec2(3.1, -1.7));
      float plazaBoost = exp(-pow((vWorldPos.x + 104.0) / 48.0, 2.0)) * exp(-pow(vWorldPos.z / 54.0, 2.0)) * 0.14;
      float puddle = smoothstep(0.41, 0.58, n + plazaBoost);
      float wetFilm = smoothstep(0.28, 0.46, n + plazaBoost) * 0.34;
      float poolStrength = max(puddle, wetFilm) * domainMask;
      if (poolStrength < 0.015) discard;

      // Animated raindrop ripple distortion on reflection UVs
      vec2 rip = rainRippleGrad(vWorldPos.xz, uTime);
      vec4 projUv = vUv;
      projUv.xy += rip * (0.013 * puddle + 0.003) * projUv.w;
      vec3 refl = texture2DProj(tDiffuse, projUv).rgb;

      // Physically realistic grazing-angle Fresnel liquid mirror!
      vec3 V = normalize(cameraPosition - vWorldPos);
      vec3 N = normalize(vec3(rip.x * 0.08 * puddle, 1.0, rip.y * 0.08 * puddle));
      float fresnel = clamp(0.46 + 0.54 * pow(1.0 - max(dot(V, N), 0.0), 2.8), 0.0, 1.0);

      vec3 waterTint = mix(vec3(0.08, 0.11, 0.14), vec3(0.03, 0.05, 0.09), uNightFactor);
      vec3 reflCol = refl * color * mix(1.0, 0.72, uNightFactor);
      vec3 finalCol = mix(waterTint, reflCol, mix(0.68, 0.94, fresnel));
      // Crisp micro-specular glints on raindrop ripple rings (dampened at night to prevent glare blow-out)
      finalCol += vec3(0.75, 0.84, 0.95) * pow(max(0.0, length(rip) * 0.55), 2.5) * puddle * (0.28 - 0.16 * uNightFactor);
      finalCol = min(finalCol, vec3(1.15));

      float alpha = clamp(poolStrength * mix(0.62, 0.94, fresnel), 0.0, 0.95);
      gl_FragColor = vec4(finalCol, alpha);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }
  `,
};

const rainMirror = new Reflector(new THREE.PlaneGeometry(375, 310), {
  textureWidth: 512,
  textureHeight: 512,
  multisample: 0,
  clipBias: 0.003,
  color: 0xd4e2f0,
  shader: RainPuddleShader,
});
rainMirror.rotation.x = -Math.PI / 2;
// 4.8cm above plaza (-1.20) + negative polygonOffset -> 100% zero Z-fighting ground flicker even from 600m panorama!
rainMirror.position.set(-52.0, -1.152, 0.0);
rainMirror.material.transparent = true;
rainMirror.material.depthWrite = false;
rainMirror.material.polygonOffset = true;
rainMirror.material.polygonOffsetFactor = -4;
rainMirror.material.polygonOffsetUnits = -4;
rainMirror.renderOrder = 4;
rainMirror.visible = false;
scene.add(rainMirror);

// Laptop-safe mirror pass wrapper: skip 432k interior tris, rain streaks, rhineReflector & sub-pixel statue filigree!
const _origMirrorBeforeRender = rainMirror.onBeforeRender;
rainMirror.onBeforeRender = function (r, sc, cam, geo, mat, grp) {
  if (!isRaining || indoorBlend > 0.94) return;
  // Interleave with rhineReflector (even frames = rainMirror, odd frames = rhineReflector) -> zero dual-mirror lag!
  if (mirrorFrameCounter % 2 !== 0) return;
  const prevInt = interiorRoot ? interiorRoot.visible : false;
  const prevRain = rainStreaks.visible;
  const prevIntLights = intLights.visible;
  const prevRhine = rhineReflector.visible;
  if (interiorRoot) interiorRoot.visible = false;
  rainStreaks.visible = false;
  intLights.visible = false;
  rhineReflector.visible = false;
  for (const m of extHighPolyMeshes) m.visible = false;
  _origMirrorBeforeRender.call(this, r, sc, cam, geo, mat, grp);
  for (const m of extHighPolyMeshes) m.visible = true;
  if (interiorRoot) interiorRoot.visible = prevInt;
  rainStreaks.visible = prevRain;
  intLights.visible = prevIntLights;
  rhineReflector.visible = prevRhine;
};

// 2,200 Falling 3D Rain Streaks (1 Draw Call, GPU-animated around camera, auto-clipped outside dry cathedral!)
const rainStreakUniforms = {
  uTime: { value: 0.0 },
  uCamPos: { value: new THREE.Vector3() },
  uOpacity: { value: 0.36 },
};
function createFallingRainStreaks() {
  const COUNT = 2200;
  const pos = new Float32Array(COUNT * 2 * 3);
  const meta = new Float32Array(COUNT * 2 * 3); // (isTail, speed, phase)
  const boxW = 46.0;
  const boxH = 26.0;
  for (let i = 0; i < COUNT; i++) {
    const rx = (Math.random() - 0.5) * boxW;
    const ry = Math.random() * boxH;
    const rz = (Math.random() - 0.5) * boxW;
    const spd = 17.5 + Math.random() * 8.5;
    const ph = Math.random() * boxH;
    for (let k = 0; k < 2; k++) {
      const idx = (i * 2 + k) * 3;
      pos[idx + 0] = rx;
      pos[idx + 1] = ry;
      pos[idx + 2] = rz;
      meta[idx + 0] = k; // 0 = drop bottom, 1 = streak top
      meta[idx + 1] = spd;
      meta[idx + 2] = ph;
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('aMeta', new THREE.BufferAttribute(meta, 3));
  const mat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: rainStreakUniforms,
    vertexShader: /* glsl */`
      attribute vec3 aMeta;
      uniform float uTime;
      uniform vec3 uCamPos;
      varying float vAlpha;
      void main() {
        const float BOX_W = 46.0;
        const float BOX_H = 26.0;
        float isTop = aMeta.x;
        float spd = aMeta.y;
        float ph = aMeta.z;
        // Wrap seamlessly around camera in world space!
        vec3 base = position;
        base.x = mod(base.x - uCamPos.x + BOX_W * 0.5, BOX_W) - BOX_W * 0.5 + uCamPos.x;
        base.z = mod(base.z - uCamPos.z + BOX_W * 0.5, BOX_W) - BOX_W * 0.5 + uCamPos.z;
        base.y = mod(base.y - uTime * spd - ph, BOX_H) + max(-1.2, uCamPos.y - 6.0);
        // Slanted windblown Cologne rainfall streak (length ~0.72m)
        vec3 wp = base + vec3(0.09, 0.72, 0.05) * isTop;
        // Never rain inside the dry Cathedral footprint OR twin West Towers up to Bell Chamber (76.5m)!
        bool inside = (wp.x > -64.6 && wp.x < 72.0 && abs(wp.z) < 36.2 && wp.y < 46.0)
                   || (wp.x > -64.6 && wp.x < -41.4 && abs(wp.z) > 7.0 && abs(wp.z) < 27.0 && wp.y < 76.5);
        vAlpha = inside ? 0.0 : mix(0.95, 0.18, isTop);
        gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.0);
      }
    `,
    fragmentShader: /* glsl */`
      uniform float uOpacity;
      varying float vAlpha;
      void main() {
        if (vAlpha < 0.02) discard;
        gl_FragColor = vec4(0.78, 0.86, 0.96, vAlpha * uOpacity);
      }
    `,
  });
  const lines = new THREE.LineSegments(geo, mat);
  lines.frustumCulled = false;
  lines.visible = false;
  lines.renderOrder = 12;
  return lines;
}
const rainStreaks = createFallingRainStreaks();
scene.add(rainStreaks);

// Keep GTAO normal G-buffer strictly limited to opaque solid geometry (no recursive mirrors or sky/cloud/foliage/glass corruption!)
const SOUTH_PORTAL_PT = new THREE.Vector3(0.0, 6.0, 38.0);
const _origGtaoOverride = gtaoPass.overrideVisibility.bind(gtaoPass);
gtaoPass.overrideVisibility = function () {
  _origGtaoOverride();
  const cache = this._visibilityCache;
  const hide = (obj) => {
    if (!obj) return;
    if (!cache.has(obj)) cache.set(obj, obj.visible);
    obj.visible = false;
  };
  hide(skyDome);
  hide(rhineReflector);
  hide(rainMirror);
  hide(rainStreaks);
  hide(dustMotes);
  hide(candleFlames);
  if (
    camera.position.distanceTo(WEST_PORTAL_PT) > 36.0 &&
    camera.position.distanceTo(SOUTH_PORTAL_PT) > 36.0
  ) {
    for (const m of extHighPolyMeshes) hide(m);
  }
  if (indoorBlend > 0.55) hide(cityscapeRoot);
  for (const m of gtaoExcludeMeshes) hide(m);
};

function setRainMode(enabled) {
  isRaining = !!enabled;
  btnToggleRain.classList.toggle('active', isRaining);
  btnToggleRain.textContent = isRaining ? '🌧️ 雨天镜面·开' : '🌧️ 雨天积水';
  rainMirror.visible = isRaining;
  rainStreaks.visible = isRaining;
  // Darken & gloss wet granite plaza slabs realistically when raining!
  for (const rec of wetPlazaMats) {
    if (isRaining) {
      rec.mat.roughness = 0.22;
      rec.mat.envMapIntensity = 1.9;
      rec.mat.color.copy(rec.origColor).multiplyScalar(0.62);
    } else {
      rec.mat.roughness = rec.origRoughness;
      rec.mat.envMapIntensity = rec.origEnvInt;
      rec.mat.color.copy(rec.origColor);
    }
  }
  audioEngine.setRaining(isRaining);
  applySunHour(currentSunHour, true);
  showToast(
    isRaining
      ? '🌧️ 已开启科隆雨天与镜面积水倒影（配合 🌙 夜景或门外广场视角更具大片质感！）'
      : '☀️ 已恢复晴朗天气（镜面积水渲染已完全关闭）',
    3800
  );
}

// === CONTINUOUS SOLAR LIGHTING ENGINE (Syncs Sky, Clouds, Rain, Rhine Water, City Windows & Street Lamps!) ===
function applySunHour(hour, rebakeEnv = true) {
  currentSunHour = hour;
  const h = Math.floor(hour);
  const m = Math.round((hour - h) * 60);
  sunHourVal.textContent = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
  sunHourInput.value = hour;

  const dayT = Math.max(0, Math.min(1, (hour - 6.5) / 13.0));
  const isNight = hour >= 19.75;
  const elev = isNight ? 0.12 : Math.max(0.06, Math.sin(dayT * Math.PI) * 0.92);
  const azim = Math.PI * (0.12 + dayT * 0.86);

  const sunDir = new THREE.Vector3(
    Math.cos(azim) * Math.cos(elev),
    Math.sin(elev),
    Math.sin(azim) * Math.cos(elev)
  ).normalize();

  const u = skyDome.material.uniforms;
  u.sunDir.value.copy(sunDir);

  let nightFactor = 0.0;
  if (isNight) {
    nightFactor = 1.0;
    u.topColor.value.setHex(0x050914);
    u.midColor.value.setHex(0x0c1428);
    u.horizonColor.value.setHex(0x18233d);
    u.bottomColor.value.setHex(0x07090f);
    u.sunColor.value.setHex(0x88aae8);
    u.mieStrength.value = 0.12;
    sunLight.color.setHex(0x7ca2dc);
    sunLight.intensity = 0.45;
    currentSunDir.set(110, 145, -110).normalize();
    hemiExt.color.setHex(0x2d406b);
    hemiExt.groundColor.setHex(0x12100e);
    baseHemiExtInt = 0.45;
    baseFillLightInt = 0.14;
    hemiExt.intensity = baseHemiExtInt;
    fillLight.intensity = baseFillLightInt;
    nightUplights.forEach((l) => { l.intensity = 300; l.visible = true; });
  } else {
    const warm = Math.pow(1.0 - Math.min(1.0, elev / 0.58), 2.0);
    nightFactor = Math.max(0, (warm - 0.55) / 0.45) * 0.55;
    u.topColor.value.setHex(0x1f5399).lerp(new THREE.Color(0x1b244c), warm * 0.85);
    u.midColor.value.setHex(0x6b9ed4).lerp(new THREE.Color(0x9b5a68), warm * 0.82);
    u.horizonColor.value.setHex(0xdbe8f5).lerp(new THREE.Color(0xf29356), warm * 0.92);
    u.bottomColor.value.setHex(0x666e7b).lerp(new THREE.Color(0x3a2d33), warm * 0.85);
    u.sunColor.value.setHex(0xfff1cf).lerp(new THREE.Color(0xff9c48), warm);
    u.mieStrength.value = 0.30 + warm * 0.65;

    currentSunDir.copy(sunDir);
    sunLight.color.setHex(0xfff1d4).lerp(new THREE.Color(0xff8e3c), warm * 0.88);
    sunLight.intensity = 2.95 + warm * 0.55;
    hemiExt.color.setHex(0xd4e9ff).lerp(new THREE.Color(0xffbe8c), warm * 0.75);
    hemiExt.groundColor.setHex(0x52493d).lerp(new THREE.Color(0x312529), warm * 0.7);
    baseHemiExtInt = 0.88 - warm * 0.25;
    baseFillLightInt = 0.60 - warm * 0.28;
    hemiExt.intensity = baseHemiExtInt;
    fillLight.intensity = baseFillLightInt;
    const duskInt = warm > 0.55 ? (warm - 0.55) * 340 : 0;
    nightUplights.forEach((l) => { l.intensity = duskInt; l.visible = (duskInt > 1.0); });
  }
  if (isRaining) {
    // Moody overcast silver-slate rainy Cologne sky (preserves dramatic golden lights in Night Rain mode!)
    const rainMix = isNight ? 0.45 : 0.72;
    u.topColor.value.lerp(new THREE.Color(isNight ? 0x09111f : 0x3b495c), rainMix);
    u.midColor.value.lerp(new THREE.Color(isNight ? 0x121d32 : 0x5c6d80), rainMix);
    u.horizonColor.value.lerp(new THREE.Color(isNight ? 0x1a2842 : 0x8998a8), rainMix);
    u.mieStrength.value *= 0.22;
    sunLight.intensity *= isNight ? 0.85 : 0.42;
    baseHemiExtInt *= isNight ? 1.05 : 0.88;
    hemiExt.intensity = baseHemiExtInt;
    if (!isNight) {
      nightUplights.forEach((l) => { l.intensity = Math.max(l.intensity, 180); l.visible = true; });
    } else {
      nightUplights.forEach((l) => { l.intensity *= 0.72; });
    }
  }
  u.uNightFactor.value = nightFactor;
  rainMirror.material.uniforms.uNightFactor.value = nightFactor;
  // UE5 Gothic Morning Mist preset overlay (atmospheric silver-blue haze & soft sun shafts!)
  if (activeTime === 'mist' && !isNight) {
    u.topColor.value.lerp(new THREE.Color(0x5d7a9c), 0.55);
    u.midColor.value.lerp(new THREE.Color(0x9cb3c9), 0.62);
    u.horizonColor.value.lerp(new THREE.Color(0xd2dde8), 0.72);
    sunLight.intensity *= 0.78;
    u.mieStrength.value = 0.72;
  }
  // Sync UE5 Lumen-style warm stone indirect ground-bounce fill & infinite horizon stone apron!
  lumenBounceLight.position.set(-currentSunDir.x * 110, -48, -currentSunDir.z * 110);
  if (isNight) {
    lumenBounceLight.color.setHex(0x3a5284);
    lumenBounceLight.intensity = 0.22;
  } else {
    const warmAmt = Math.pow(1.0 - Math.min(1.0, elev / 0.58), 2.0);
    lumenBounceLight.color.setHex(0xffe0b8).lerp(new THREE.Color(0xff9e54), warmAmt * 0.85);
    lumenBounceLight.intensity = 0.48 + warmAmt * 0.34;
  }
  horizonApron.material.uniforms.uFogColor.value.copy(u.horizonColor.value);
  horizonApron.material.uniforms.uNightFactor.value = nightFactor;
  filmicGradePass.uniforms.uSunColor.value.copy(u.sunColor.value);
  updateAdaptiveSunShadow(true);
  rhineReflector.userData._hasRendered = false;

  // Sync Rhine River Real-Time Mirror Water Shader with current sun & sky!
  const rwU = rhineReflector.material.uniforms;
  rwU.uSunDir.value.copy(sunDir);
  rwU.uSunColor.value.copy(u.sunColor.value);
  rwU.uSkyHorizon.value.copy(u.horizonColor.value);
  rwU.uSkyTop.value.copy(u.topColor.value);
  rwU.uNightFactor.value = nightFactor;

  // Sync Cathedral Stained Glass + Cologne City Night Windows + Glowing Street Lamps!
  const glassGlow = isNight ? 2.1 : (elev < 0.26 ? 0.55 : 0.08);
  for (const m of extStainedGlassMats) m.emissiveIntensity = glassGlow;
  const winGlow = isNight ? 2.3 : (nightFactor > 0.1 ? nightFactor * 1.4 : 0.06);
  for (const m of cityWindowMats) m.emissiveIntensity = winGlow;
  const lampGlow = isNight ? 2.8 : (nightFactor > 0.1 ? nightFactor * 1.8 : 0.18);
  for (const m of cityLampGlobeMats) m.emissiveIntensity = lampGlow;

  if (rebakeEnv) {
    bakeExteriorEnvMap();
    if (indoorBlend < 0.5) scene.environment = extEnvRT.texture;
  }
  updateAtmosphericBlend(true);
}

function setExteriorPresetLighting(preset) {
  activeTime = preset;
  document.querySelectorAll('.light-btn').forEach((b) => {
    b.classList.toggle('active', b.dataset.time === preset);
  });
  const hourMap = { morning: 8.5, mist: 7.75, afternoon: 15.5, sunset: 17.85, night: 20.5 };
  applySunHour(hourMap[preset] ?? 17.85, true);
}

// === SEAMLESS BIDIRECTIONAL OUTDOOR <-> INDOOR LIGHTING & SPATIAL AUDIO BLEND ===
// True unified world: exterior, cityscape, skyDome AND interior stay continuously visible so
// you can look IN through the open 9.3m West Portal from outside AND look OUT to the sunlit plaza
// & Cologne sky from inside — with ZERO pop-in/out and ZERO per-frame shadow re-renders!
const outdoorFogCol = new THREE.Color();
const indoorFogCol = new THREE.Color(0x221c19);
const blendedFogCol = new THREE.Color();

// Smart Zero-Pop Occlusion: keeps bidirectional see-through 100% intact while skipping hidden back-facing geometry!
const WEST_PORTAL_PT = new THREE.Vector3(-64.5, 4.0, 0.0);
function updateSmartVisibility() {
  if (currentMode === 'exterior') {
    if (exteriorRoot) exteriorRoot.visible = true;
    if (cityscapeRoot) cityscapeRoot.visible = true;
    // Only render interior when close enough (<135m) to actually peer into the open 9.3m West Portal!
    if (interiorRoot) {
      const distPortal = camera.position.distanceTo(WEST_PORTAL_PT);
      const showInt = distPortal < 135.0;
      interiorRoot.visible = showInt;
      if (showInt) {
        const showDeepExt = distPortal < 48.0;
        for (const m of deepInteriorMeshes) m.visible = showDeepExt;
      }
    }
    return;
  }

  // First-Person Mode:
  if (interiorRoot) interiorRoot.visible = true;
  const isTowerHigh = (
    fpState.level === 'bell_chamber' ||
    fpState.level === 'tower_platform' ||
    fpState.level === 'south_stair_stone' ||
    fpState.level === 'tower_transfer_70m' ||
    fpState.level === 'south_stair_steel'
  );
  // Pre-enable deep interior art/altars/choir/god-rays whenever standing on the West Plaza/steps facing the open portal!
  const camLookX = -Math.sin(fpState.yaw);
  const lookingIntoWestPortal = (
    fpState.pos.x > -98.0 && fpState.pos.x <= -61.0 &&
    Math.abs(fpState.pos.z) < 22.0 &&
    camLookX > 0.10
  );
  const showDeepInt = (indoorBlend > 0.02 || isTowerHigh || lookingIntoWestPortal);
  for (const m of deepInteriorMeshes) m.visible = showDeepInt;

  // On ALL South Tower climb levels (0->53m->70m->97.25m), ALWAYS render Exterior + Cityscape + Rhine panorama!
  if (isTowerHigh) {
    if (exteriorRoot) exteriorRoot.visible = true;
    if (cityscapeRoot) cityscapeRoot.visible = true;
    return;
  }

  // Deep inside Cathedral where open West Main Portal (X=-64.5, |Z|<=4.6) cannot be seen:
  //   (1) looking East away from West Portal (camLookX > 0.25), OR
  //   (2) deep inside outer Transept / Side-Aisle chapels behind pier arcades (|Z| > 13.5), OR
  //   (3) behind the East Apse radiating sanctuary wall (X > 46.5).
  // Along the entire 110m Nave <-> Crossing <-> High Choir central axis looking West, keep Exterior + Cityscape visible
  // so the West Portal tympanum, bronze doors, plaza & Old Town houses never vanish into blank sky!
  const portalOccluded = (
    indoorBlend > 0.85 &&
    ((fpState.pos.x > -48.0 && camLookX > 0.25) ||
     (fpState.pos.x > -34.0 && Math.abs(fpState.pos.z) > 13.5) ||
     (fpState.pos.x > 46.5))
  );
  if (exteriorRoot) exteriorRoot.visible = !portalOccluded;
  if (cityscapeRoot) cityscapeRoot.visible = !portalOccluded;
}

// Exact 1:1 Latin-Cross Cathedral Interior Footprint (prevents outdoor South/North flanks from falsely triggering indoor mode!)
function isPointInsideCathedral(x, z) {
  // 1. Open Central West Portal Vestibule Tunnel (X: -64.6..-61.5, |Z| <= 3.25)
  if (x >= -64.6 && x <= -61.5 && Math.abs(z) <= 3.25) return true;
  // 2. Main Nave, Westwork & Choir (X: -61.8..+44.75, |Z| <= 22.6)
  if (x >= -61.8 && x <= 44.75 && Math.abs(z) <= 22.6) return true;
  // 3. North & South Transept Arms (X: -15.4..+15.4, |Z| <= 35.6)
  if (x >= -15.4 && x <= 15.4 && Math.abs(z) <= 35.6) return true;
  // 4. Semicircular East Choir Apse & Ambulatory (center X=44.75, R=22.8)
  if (x >= 44.75 && Math.hypot(x - 44.75, z) <= 22.8) return true;
  return false;
}

// Solid exterior masonry & flying-buttress collider (prevents walking into hollow wall shells or solid buttress piers!)
function hitsExteriorCathedralShell(x, z, r = 0.36) {
  const az = Math.abs(z);
  // Carve real walkable Gothic ground doorway into South Tower climb entrance (X ~ -46.30, Z > 22.0)
  if (z > 22.0 && z < 28.5 && Math.abs(x - (-46.30)) < 0.85) return false;
  // Closed West Tower facades & splayed jamb walls flanking the authentic 6.4m Central Main Portal (|Z| > 3.15)
  if (x >= -65.0 - r && x <= -41.0 + r && az >= 3.15 - r && az <= 28.4 + r) return true;
  // Nave & Choir exterior outer aisle walls (X in [-41.5..+44.75], |Z| <= 24.4)
  if (x >= -41.5 - r && x <= 44.75 + r && az <= 24.4 + r) return true;
  // Nave & Choir exterior outer flying buttress piers along |Z| in [24.2..28.8]
  if (az >= 24.0 - r && az <= 29.0 + r) {
    for (const bx of [-37.25, -29.75, -22.25, 22.25, 29.75, 37.25, 44.75]) {
      if (Math.abs(x - bx) <= 1.35 + r) return true;
    }
  }
  // North & South Transept exterior walls & buttress turrets (X in [-16.6..+16.6], |Z| <= 38.2)
  if (Math.abs(x) <= 16.6 + r && az <= 38.2 + r) return true;
  if (az >= 37.5 - r && az <= 43.3 + r) {
    for (const bx of [-15.5, -7.4, 7.4, 15.5]) {
      if (Math.abs(x - bx) <= 1.45 + r) return true;
    }
  }
  // Semicircular East Choir Apse radiating chapels & radial flying buttress piers (center X=44.75, R <= 29.6)
  if (x >= 44.0 && Math.hypot(x - 44.75, z) <= 26.2 + r) return true;
  return false;
}

function updateAtmosphericBlend(force = false) {
  let targetBlend = 0.0;
  if (currentMode === 'interior') {
    if (fpState.level === 'tower_platform' || fpState.level === 'south_stair_steel' || fpState.level === 'tower_transfer_70m') {
      targetBlend = 0.08; // High-altitude sunlit Octagon & 97.25m outdoor platform
    } else if (fpState.level === 'bell_chamber') {
      targetBlend = 0.38; // Open-louver sunlit 53m South Tower Bell Chamber!
    } else if (fpState.level === 'south_stair_stone') {
      targetBlend = 0.72; // Enclosed medieval stone turret bathed in slit daylight & bell arches
    } else if (fpState.level === 'triforium' || fpState.level === 'spiral_stair') {
      targetBlend = 1.0;
    } else {
      const x = fpState.pos.x;
      const z = fpState.pos.z;
      if (isPointInsideCathedral(x, z)) {
        // Smoothly ramp from 0.0 at open West Portal outer threshold (-64.6) to 1.0 inside Nave (-58.0)
        targetBlend = Math.max(0, Math.min(1, (x - (-64.6)) / 6.6));
      }
    }
  }

  if (!force && Math.abs(targetBlend - indoorBlend) < 0.002) {
    updateSmartVisibility();
    return;
  }
  indoorBlend = targetBlend;
  updateSmartVisibility();

  extLights.visible = true;
  skyDome.visible = true;
  birdsMesh.visible = true;

  // Keep directional sunLight at full daylight so the plaza outside the open portal gleams brightly,
  // while gently dimming shadowless outdoor fill lights indoors so Gothic chiaroscuro stays rich!
  hemiExt.intensity = baseHemiExtInt * (1.0 - 0.68 * indoorBlend);
  fillLight.intensity = baseFillLightInt * (1.0 - 0.78 * indoorBlend);

  // Switch active PMREM IBL seamlessly at doorway threshold (no shadow re-render!)
  const desiredEnv = indoorBlend >= 0.45 ? intEnvRT.texture : extEnvRT.texture;
  if (scene.environment !== desiredEnv) scene.environment = desiredEnv;
  scene.environmentIntensity = 0.74 - indoorBlend * 0.22;

  // Only enable the interior PointLights in First-Person mode (0 extra PointLight cost in Exterior 360°!)
  intLights.visible = (currentMode === 'interior');
  const intFactor = 0.55 + 0.45 * indoorBlend;
  for (let i = 0; i < intPointLights.length; i++) intPointLights[i].light.intensity = intPointLights[i].baseInt * intFactor;
  syncTowerStairLantern(intFactor);
  hemiInt.intensity = 0.14 + 0.18 * indoorBlend;
  godRayUniforms.uOpacity.value = 0.04 + 0.095 * indoorBlend;
  dustMotes.material.uniforms.uAlpha.value = 0.36 * indoorBlend;

  outdoorFogCol.copy(skyDome.material.uniforms.horizonColor.value);
  blendedFogCol.copy(outdoorFogCol).lerp(indoorFogCol, indoorBlend);
  const outDensity = currentSunHour >= 19.75 ? 0.00095 : 0.00058;
  const density = outDensity + (0.0022 - outDensity) * indoorBlend;
  if (!scene.fog) {
    scene.fog = new THREE.FogExp2(blendedFogCol.getHex(), density);
  } else {
    scene.fog.color.copy(blendedFogCol);
    scene.fog.density = density;
  }
  rhineReflector.material.uniforms.uFogColor.value.copy(blendedFogCol);
  rhineReflector.material.uniforms.uFogDensity.value = density;

  const baseExp = currentSunHour >= 19.75 ? 1.12 : 1.02;
  renderer.toneMappingExposure = baseExp - indoorBlend * 0.08;

  // Smoothly cross-fade Rhine breeze <-> Gothic Pipe Organ spatial audio!
  audioEngine.setIndoorBlend(indoorBlend);

  if (currentMode === 'interior') {
    const desiredLabelMode = indoorBlend >= 0.5 ? 'interior' : 'exterior';
    if (activeLabelMode !== desiredLabelMode) rebuildLabelNodes(desiredLabelMode);
  }
}

// === WORLD-SPACE MACRO WEATHERING & CLOSE-UP MICRO-DETAIL SHADERS ===
const PR_NOISE_GLSL = /* glsl */`
float prHash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}
float prNoise2(vec2 x) {
  vec2 i = floor(x);
  vec2 f = fract(x);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(prHash12(i + vec2(0.0, 0.0)), prHash12(i + vec2(1.0, 0.0)), f.x),
    mix(prHash12(i + vec2(0.0, 1.0)), prHash12(i + vec2(1.0, 1.0)), f.x),
    f.y
  );
}
float prHash13(vec3 p) {
  p = fract(p * 0.1031);
  p += dot(p, p.zyx + 31.32);
  return fract((p.x + p.y) * p.z);
}
float prNoise3(vec3 x) {
  vec3 i = floor(x);
  vec3 f = fract(x);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(mix(prHash13(i + vec3(0,0,0)), prHash13(i + vec3(1,0,0)), f.x),
        mix(prHash13(i + vec3(0,1,0)), prHash13(i + vec3(1,1,0)), f.x), f.y),
    mix(mix(prHash13(i + vec3(0,0,1)), prHash13(i + vec3(1,0,1)), f.x),
        mix(prHash13(i + vec3(0,1,1)), prHash13(i + vec3(1,1,1)), f.x), f.y),
    f.z
  );
}
`;

const PR_SNIPPETS = {
  ext_stone: {
    color: /* glsl */`
      float prTon = mix(0.87, 1.13, 0.62 * prMacro + 0.38 * prMed);
      float prRainCol = prNoise2(vec2(prWp.x * 0.48 + prWp.z * 0.37, prWp.y * 0.055));
      float prDrip = smoothstep(0.46, 0.80, prRainCol) * prVertWall;
      float prLedge = smoothstep(0.55, 0.92, prN.y) * smoothstep(0.35, 0.72, prMed);
      float prDamp = (1.0 - smoothstep(-1.2, 4.5, prWp.y)) * (0.72 + 0.28 * prMed);
      float prWind = smoothstep(62.0, 128.0, prWp.y);
      float prGrain = (0.60 * prDetail + 0.40 * prMicro - 0.5) * 0.09 * prClose;
      diffuseColor.rgb *= prTon * (1.0 - 0.16 * prDrip - 0.14 * prLedge - 0.18 * prDamp) * (1.0 + prGrain);
      diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(0.95, 0.99, 1.07) * 1.06, prWind * 0.42);
    `,
    rough: /* glsl */`
      float prDampR = (1.0 - smoothstep(-1.2, 3.0, prWp.y)) * (0.72 + 0.28 * prMed);
      float prLedgeR = smoothstep(0.55, 0.92, prN.y) * smoothstep(0.35, 0.72, prMed);
      roughnessFactor = clamp(roughnessFactor + (prMacro - 0.5) * 0.14 - 0.16 * prDampR + 0.06 * prLedgeR + (prMicro - 0.5) * 0.10 * prCloseR, 0.22, 0.98);
    `,
  },
  hero_stone: {
    color: /* glsl */`
      // Authentic 140-year Cologne Cathedral weathered Savonnieres limestone micro-grain & subtle atmospheric patina
      float prHeroClose = 1.0 - smoothstep(1.8, 14.0, prDist);
      float prGrain1 = (prHeroClose > 0.002 && prDetailAA > 0.002) ? mix(0.5, prNoise3(prWp * 36.0 + vec3(3.1, 7.4, 1.9)), prDetailAA) : 0.5;
      float prGrain2 = (prHeroClose > 0.002 && prMicroAA > 0.002) ? mix(0.5, prNoise3(prWp * 115.0 + vec3(11.2, 4.7, 8.3)), prMicroAA) : 0.5;
      float prPore = smoothstep(0.74, 0.93, prGrain2) * prMicroAA;
      float prMineral = (0.55 * prDetail + 0.45 * prGrain1 - 0.5) * 0.16 * prHeroClose;
      float prMicroSpeck = (prGrain2 - 0.5) * 0.14 * prHeroClose * prMicroAA;
      float prDustLedge = smoothstep(0.60, 0.94, prN.y) * (0.45 + 0.55 * prDetail);
      diffuseColor.rgb *= (1.0 + prMineral + prMicroSpeck - 0.14 * prPore * prHeroClose);
      diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(0.82, 0.83, 0.85), prDustLedge * 0.32);
      // Tactile 3D oolitic limestone chisel & mineral micro-bump up close (zero UV seams, zero shimmer!)
      if (prHeroClose > 0.01 && prMicroAA > 0.01) {
        float prEps = 0.0040;
        float prGx = prNoise3((prWp + vec3(prEps, 0.0, 0.0)) * 62.0) - prNoise3((prWp - vec3(prEps, 0.0, 0.0)) * 62.0);
        float prGy = prNoise3((prWp + vec3(0.0, prEps, 0.0)) * 62.0) - prNoise3((prWp - vec3(0.0, prEps, 0.0)) * 62.0);
        float prGz = prNoise3((prWp + vec3(0.0, 0.0, prEps)) * 62.0) - prNoise3((prWp - vec3(0.0, 0.0, prEps)) * 62.0);
        vec3 prG = vec3(prGx, prGy, prGz);
        prG -= prN * dot(prG, prN);
        prPlazaBump = prG * 0.28 * prHeroClose * prMicroAA;
      }
    `,
    rough: /* glsl */`
      // Porous antique limestone: soot-filled crevices & dusty ledges matte (0.95), rain-worn ridges subtly satin (0.74)
      float prHeroCloseR = 1.0 - smoothstep(1.5, 10.0, prDist);
      float prDustR = smoothstep(0.55, 0.92, prN.y) * 0.07;
      float prCavR = clamp(1.0 - dot(diffuseColor.rgb, vec3(0.333)) * 2.6, 0.0, 1.0) * 0.13;
      roughnessFactor = clamp(roughnessFactor + prDustR + prCavR + (prDetail - 0.5) * 0.10 + (prMicro - 0.5) * 0.09 * prHeroCloseR, 0.68, 0.97);
    `,
    normal: /* glsl */`
      vec3 prHeroBumpV = (viewMatrix * vec4(prPlazaBump, 0.0)).xyz;
      normal = normalize(normal + prHeroBumpV);
    `,
  },
  int_stone: {
    color: /* glsl */`
      float prCloseS = 1.0 - smoothstep(2.0, 11.0, prDist);
      float prFloorAge = (1.0 - smoothstep(-0.4, 2.2, prWp.y)) * 0.11;
      float prVaultAge = smoothstep(32.0, 43.0, prWp.y) * 0.08;
      diffuseColor.rgb *= mix(0.92, 1.08, 0.58 * prMacro + 0.42 * prMed) * (1.0 - prFloorAge - prVaultAge)
        * (1.0 + (0.60 * prDetail + 0.40 * prMicro - 0.5) * 0.07 * prCloseS);
    `,
    rough: /* glsl */`
      float prFloorAgeR = (1.0 - smoothstep(-0.4, 2.2, prWp.y)) * 0.06;
      roughnessFactor = clamp(roughnessFactor + (prMed - 0.5) * 0.12 - prFloorAgeR + (prMicro - 0.5) * 0.09 * prCloseR, 0.24, 0.98);
    `,
  },
  stair_stone: {
    color: /* glsl */`
      float prCloseSt = 1.0 - smoothstep(1.8, 10.5, prDist);
      diffuseColor.rgb *= mix(0.91, 1.09, 0.52 * prMacro + 0.48 * prMed)
        * (1.0 + (0.60 * prDetail + 0.40 * prMicro - 0.5) * 0.08 * prCloseSt);
    `,
    rough: /* glsl */`
      roughnessFactor = clamp(roughnessFactor + (prMed - 0.5) * 0.13 + (prMicro - 0.5) * 0.10 * prCloseR, 0.24, 0.98);
    `,
  },
  plaza: {
    color: /* glsl */`
      bool prIsHoriz = (abs(prN.y) > 0.65);
      vec2 prUvRaw = prIsHoriz ? prWp.xz : vec2(prWp.x + prWp.z, prWp.y);
      vec2 prSlabSz = prIsHoriz ? vec2(0.76, 0.44) : vec2(0.84, 0.24);
      vec2 prP = prUvRaw / prSlabSz;
      vec2 prFw = max(fwidth(prP), vec2(0.0008));
      float prFwMax = max(prFw.x, prFw.y);
      float prChipFade = 1.0 - smoothstep(0.02, 0.14, prFwMax);
      float prGridFade = 1.0 - smoothstep(0.10, 0.38, prFwMax);
      float prCellFade = 1.0 - smoothstep(0.25, 0.75, prFwMax);
      float prTexFade = 1.0 - smoothstep(0.035, 0.24, prFwMax);

      float prRow = floor(prP.y);
      float prStagger = mod(prRow, 2.0) * 0.50 + mod(prRow, 3.0) * 0.17;
      vec2 prCellUv = prP + vec2(prStagger, 0.0);
      vec2 prCellId = floor(prCellUv);
      vec2 prF = fract(prCellUv);

      float prChip = (prChipFade > 0.002) ? (prNoise2(prUvRaw * 16.0) - 0.5) * 0.022 * prChipFade : 0.0;
      float prDistU = min(prF.x, 1.0 - prF.x) + prChip;
      float prDistV = min(prF.y, 1.0 - prF.y) - prChip * 0.85;
      vec2 prHalfJoint = vec2(0.0065, 0.0110);
      float prMaskU = smoothstep(prHalfJoint.x - prFw.x * 0.75, prHalfJoint.x + prFw.x * 0.75, prDistU);
      float prMaskV = smoothstep(prHalfJoint.y - prFw.y * 0.75, prHalfJoint.y + prFw.y * 0.75, prDistV);
      float prSlabMask = prMaskU * prMaskV;

      float prBevU = smoothstep(prHalfJoint.x, prHalfJoint.x + 0.026, prDistU);
      float prBevV = smoothstep(prHalfJoint.y, prHalfJoint.y + 0.045, prDistV);

      float prSlabRnd = prHash12(prCellId + vec2(11.3, 47.9));
      float prSlabType = prHash12(prCellId * 2.13 + vec2(31.7, 7.3));
      float prSlabWarm = prHash12(prCellId * 1.37 + vec2(5.1, 19.7)) - 0.5;
      float prSpeck1 = 0.5;
      float prSpeck2 = 0.5;
      float prBumpX = 0.5;
      float prBumpY = 0.5;
      if (prTexFade > 0.002) {
        prSpeck1 = prNoise2(prUvRaw * 38.0);
        prSpeck2 = prNoise2(prUvRaw * 115.0);
        prBumpX = prNoise2((prUvRaw + vec2(0.012, 0.0)) * 38.0);
        prBumpY = prNoise2((prUvRaw + vec2(0.0, 0.012)) * 38.0);
      }
      float prQuartz = (prSpeck1 * 0.52 + prSpeck2 * 0.48 - 0.5) * 0.28 * prTexFade;

      vec3 prBasalt = vec3(0.082, 0.084, 0.089);
      vec3 prGranite = vec3(0.128, 0.125, 0.122);
      vec3 prWarmGran = vec3(0.162, 0.146, 0.132);
      vec3 prCellCol = (prSlabType < 0.30) ? prBasalt : ((prSlabType < 0.82) ? prGranite : prWarmGran);
      vec3 prStoneCol = mix(vec3(0.122, 0.120, 0.118), prCellCol, prCellFade);
      prStoneCol *= mix(0.86, 1.14, prSlabRnd * prCellFade + 0.5 * (1.0 - prCellFade));
      prStoneCol *= vec3(1.0 + prSlabWarm * 0.08 * prCellFade, 1.0 + prSlabWarm * 0.02 * prCellFade, 1.0 - prSlabWarm * 0.07 * prCellFade);
      prStoneCol *= mix(0.84, 1.16, 0.55 * prMacro + 0.45 * prMed);
      prStoneCol *= (1.0 + prQuartz);
      prStoneCol *= mix(1.0, mix(0.32, 1.0, prSlabMask), prGridFade);
      diffuseColor.rgb *= prStoneCol;

      float prSignU = (prF.x < 0.5) ? -1.0 : 1.0;
      float prSignV = (prF.y < 0.5) ? -1.0 : 1.0;
      vec2 prGrad2 = vec2(
        (1.0 - prBevU) * prMaskU * prSignU * 0.24 * prGridFade + (prSpeck1 - prBumpX) * 0.16 * prTexFade,
        (1.0 - prBevV) * prMaskV * prSignV * 0.24 * prGridFade + (prSpeck1 - prBumpY) * 0.16 * prTexFade
      );
      prPlazaBump = prIsHoriz ? vec3(prGrad2.x, 0.0, prGrad2.y) : vec3(prGrad2.x * 0.7, prGrad2.y, prGrad2.x * 0.7);
    `,
    rough: /* glsl */`
      float prWetScale = clamp((roughnessFactor - 0.20) / 0.66, 0.15, 1.0);
      roughnessFactor = clamp(
        roughnessFactor + (
          (1.0 - prSlabMask) * prGridFade * 0.14 +
          (prMacro - 0.5) * 0.14 +
          (prSlabRnd - 0.5) * 0.10 * prCellFade +
          (prSpeck2 - 0.5) * 0.12 * prTexFade
        ) * prWetScale,
        0.16, 0.98
      );
    `,
    normal: /* glsl */`
      vec3 prViewBump = (viewMatrix * vec4(prPlazaBump, 0.0)).xyz;
      normal = normalize(normal + prViewBump * (1.0 - smoothstep(18.0, 65.0, prDist)));
    `,
  },
  steel: {
    color: /* glsl */`
      float prCloseM = 1.0 - smoothstep(1.5, 8.0, prDist);
      float prRust = smoothstep(0.56, 0.84, prMed) * 0.24;
      diffuseColor.rgb *= mix(0.88, 1.12, 0.50 * prMacro + 0.50 * prMed)
        * (1.0 + (prMicro - 0.5) * 0.08 * prCloseM);
      diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(1.22, 0.88, 0.68), prRust);
    `,
    rough: /* glsl */`
      float prRustR = smoothstep(0.56, 0.84, prMed) * 0.10;
      roughnessFactor = clamp(roughnessFactor + (prMed - 0.5) * 0.14 + prRustR + (prMicro - 0.5) * 0.09 * prCloseR, 0.18, 0.96);
    `,
  },
  wood: {
    color: /* glsl */`
      float prCloseW = 1.0 - smoothstep(1.5, 9.0, prDist);
      diffuseColor.rgb *= mix(0.90, 1.10, 0.55 * prMacro + 0.45 * prMed)
        * (1.0 + (prDetail - 0.5) * 0.07 * prCloseW);
    `,
    rough: /* glsl */`
      roughnessFactor = clamp(roughnessFactor + (prMacro - 0.5) * 0.12 + (prMicro - 0.5) * 0.08 * prCloseR, 0.24, 0.96);
    `,
  },
  gold: {
    color: /* glsl */`
      diffuseColor.rgb *= mix(0.92, 1.08, 0.55 * prMacro + 0.45 * prMed);
    `,
    rough: /* glsl */`
      // Kaplanyan / Toksvig geometric curvature Specular AA: widens GGX lobe on thin distant gilded
      // moldings, organ pipes & lattice bars so sub-pixel specular highlights NEVER strobe in HDR Bloom!
      vec3 prDndu = dFdx(vPrWorldNormal);
      vec3 prDndv = dFdy(vPrWorldNormal);
      float prSpecAA = clamp(sqrt(dot(prDndu, prDndu) + dot(prDndv, prDndv)) * 0.72, 0.0, 0.58);
      float prDistAA = smoothstep(8.0, 28.0, prDist) * 0.16;
      roughnessFactor = clamp(sqrt(roughnessFactor * roughnessFactor + prSpecAA * prSpecAA) + prDistAA, 0.34, 0.92);
    `,
    postLight: /* glsl */`
      // Soft metallic HDR highlight shoulder (< 1.28 linear) preserves gleaming warm gold while preventing Bloom firefly flashing!
      float prGoldLum = dot(outgoingLight, vec3(0.2126, 0.7152, 0.0722));
      if (prGoldLum > 0.96) {
        float prExcess = prGoldLum - 0.96;
        float prTarget = 0.96 + 0.30 * (prExcess / (1.0 + prExcess));
        outgoingLight *= (prTarget / prGoldLum);
      }
    `,
  },
  city: {
    color: /* glsl */`
      float prCloseC = 1.0 - smoothstep(4.0, 18.0, prDist);
      diffuseColor.rgb *= mix(0.90, 1.10, 0.60 * prMacro + 0.40 * prMed)
        * (1.0 + (prDetail - 0.5) * 0.05 * prCloseC);
    `,
    rough: /* glsl */`
      roughnessFactor = clamp(roughnessFactor + (prMacro - 0.5) * 0.10 + (prMicro - 0.5) * 0.06 * prCloseR, 0.22, 0.98);
    `,
  },
};

function applyPhotorealShader(mat, variant) {
  if (!mat || !PR_SNIPPETS[variant] || mat.userData._photorealApplied) return;
  mat.userData._photorealApplied = variant;
  const spec = PR_SNIPPETS[variant];
  mat.customProgramCacheKey = () => `cathedral-pr-${variant}`;
  mat.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace(
        'void main() {',
        'varying vec3 vPrWorldPos;\nvarying vec3 vPrWorldNormal;\nvoid main() {'
      )
      .replace(
        '#include <worldpos_vertex>',
        `#include <worldpos_vertex>
        vec4 prWp = modelMatrix * vec4(transformed, 1.0);
        vPrWorldPos = prWp.xyz;
        vPrWorldNormal = normalize(mat3(modelMatrix) * objectNormal);`
      );

    let frag = shader.fragmentShader
      .replace(
        'void main() {',
        `varying vec3 vPrWorldPos;\nvarying vec3 vPrWorldNormal;\n${PR_NOISE_GLSL}\nvoid main() {`
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
        vec3 prWp = vPrWorldPos;
        vec3 prN = normalize(vPrWorldNormal);
        float prDist = length(vViewPosition);
        float prMacro = prNoise3(prWp * 0.052);
        float prMed = prNoise3(prWp * 0.28 + vec3(7.1, 2.3, 11.7));
        float prClose = 1.0 - smoothstep(2.5, 14.0, prDist);
        // Screen-space derivative (fwidth) anti-aliasing suppresses sub-pixel procedural noise shimmer when panning!
        float prFwWorld = length(fwidth(prWp));
        float prDetailAA = 1.0 - smoothstep(0.025, 0.12, prFwWorld);
        float prMicroAA = 1.0 - smoothstep(0.006, 0.032, prFwWorld);
        float prDetail = 0.5;
        float prMicro = 0.5;
        if (prClose > 0.002) {
          if (prDetailAA > 0.002) prDetail = mix(0.5, prNoise3(prWp * 4.8), prDetailAA);
          if (prMicroAA > 0.002) prMicro = mix(0.5, prNoise3(prWp * 19.5), prMicroAA);
        }
        float prVertWall = 1.0 - abs(prN.y);
        vec3 prPlazaBump = vec3(0.0);
        ${spec.color}`
      )
      .replace(
        '#include <roughnessmap_fragment>',
        `#include <roughnessmap_fragment>
        float prCloseR = 1.0 - smoothstep(1.5, 10.0, prDist);
        ${spec.rough}`
      );
    if (spec.normal) {
      frag = frag.replace(
        '#include <normal_fragment_maps>',
        `#include <normal_fragment_maps>\n${spec.normal}`
      );
    }
    if (spec.postLight) {
      frag = frag.replace(
        '#include <opaque_fragment>',
        `${spec.postLight}\n#include <opaque_fragment>`
      );
    }
    shader.fragmentShader = frag;
  };
  mat.needsUpdate = true;
}

function setupAnalyticalPlazaMat(mat) {
  if (!mat) return;
  for (const k of ['map', 'normalMap', 'roughnessMap']) {
    if (mat[k]) {
      mat[k].dispose();
      mat[k] = null;
    }
  }
  mat.color.setHex(0xffffff);
  mat.roughness = 0.86;
  mat.metalness = 0.0;
  mat.needsUpdate = true;
  wetPlazaMats.push({
    mat,
    origColor: mat.color.clone(),
    origRoughness: mat.roughness,
    origEnvInt: mat.envMapIntensity,
  });
  applyPhotorealShader(mat, 'plaza');
}

// === MODEL ENHANCEMENT (Cathedral + Blender Cityscape) ===
function enhanceLoadedModel(root, kind) {
  const volRayMat = kind === 'interior' ? createVolumetricGodRayMaterial() : null;

  root.traverse((child) => {
    if (kind === 'cityscape') {
      if (child.name === 'Anim_ICE_Train') animIceTrain = child;
      if (child.name === 'Anim_Regio_Train') animRegioTrain = child;
      if (child.name.startsWith('Anim_Rhine_Boat_') && child.children.length > 0) {
        const idx = child.name.endsWith('_2') ? 1 : (child.name.endsWith('_3') ? 2 : 0);
        const len = idx === 1 ? 56.0 : (idx === 2 ? 40.0 : 48.0);
        animRhineBoats.push({
          obj: child,
          idx,
          length: len,
          baseX: child.position.x,
          baseY: child.position.y,
          dir: idx === 1 ? 1 : -1, // Boat 2 glides South (+Z), Boats 1&3 glide North (-Z)
          speed: idx === 1 ? 4.2 : (idx === 2 ? 3.5 : 4.8),
        });
      }
    }

    if (!child.isMesh) return;
    const mat = child.material;
    if (!mat) return;

    // CRITICAL GPU WIN: Disable KHR_materials_transmission on all loaded glTF materials!
    // Previously Shrine_VitrineGlass had transmission=0.94 from Blender Cycles, silently forcing Three.js
    // to execute a FULL 2nd opaque render pass of the entire 1.79M-tri scene (3.58M tris!) whenever looking at the Cathedral!
    if ('transmission' in mat && mat.transmission > 0) mat.transmission = 0;

    // Enable 8x Anisotropic Filtering on EVERY PBR texture map (crisp close-ups, fast on laptop GPUs!)
    for (const texKey of ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'emissiveMap']) {
      if (mat[texKey]) {
        mat[texKey].anisotropy = MAX_ANISOTROPY;
        mat[texKey].needsUpdate = true;
      }
    }

    if (kind === 'interior') {
      // Tag deep interior choir/transept/belfry meshes that are 100% occluded behind stone walls when viewed from outside!
      if (
        child.name.includes('Choir_') ||
        child.name.includes('HighAltar_') ||
        child.name.includes('Shrine_') ||
        child.name.includes('Richter') ||
        child.name.includes('Volumetric_GodRays') ||
        child.name.includes('Gold_Relics') ||
        child.name.includes('Int_Art_') ||
        child.name.includes('Int_Relief_') ||
        child.name.includes('Int_Upper_Ironwork') ||
        child.name.includes('Int_SpiralStair')
      ) {
        deepInteriorMeshes.push(child);
      }
      if (child.name.includes('Int_Relief_Shrine')) {
        mat.side = THREE.DoubleSide;
        mat.metalness = 0.84;
        mat.roughness = 0.34;
        mat.envMapIntensity = 1.40;
        if (mat.normalScale) mat.normalScale.set(1.65, 1.65);
        child.castShadow = false;
        child.receiveShadow = true;
        applyPhotorealShader(mat, 'gold');
      } else if (child.name.includes('Int_Relief_HighAltar')) {
        mat.side = THREE.DoubleSide;
        mat.metalness = 0.04;
        mat.roughness = 0.32;
        mat.envMapIntensity = 1.15;
        if (mat.normalScale) mat.normalScale.set(1.55, 1.55);
        child.castShadow = false;
        child.receiveShadow = true;
      } else if (child.name.includes('Int_Art_')) {
        mat.side = THREE.DoubleSide;
        mat.envMapIntensity = child.name.includes('ChoirScreen') ? 0.55 : 1.35;
        mat.emissiveIntensity = child.name.includes('ChoirScreen') ? 0.22 : 0.34;
        child.castShadow = false;
        child.receiveShadow = true;
      } else if (child.name.includes('Choir_Apostle_Statues')) {
        mat.metalness = 0.55;
        mat.roughness = 0.42;
        mat.envMapIntensity = 1.35;
        child.castShadow = false;
        child.receiveShadow = true;
        applyPhotorealShader(mat, 'gold');
      } else if (child.name.includes('Volumetric_GodRays')) {
        child.material = volRayMat;
        child.castShadow = false;
        child.receiveShadow = false;
        child.renderOrder = 10;
        gtaoExcludeMeshes.push(child);
      } else if (child.name.includes('StainedGlass')) {
        mat.side = THREE.DoubleSide;
        const isRichter = child.name.includes('Richter');
        const isHeroLower = (
          child.name.includes('NorthAisle') ||
          child.name.includes('BavariaSouth') ||
          child.name.includes('ApseChapels') ||
          child.name.includes('TranseptAisles') ||
          child.name.includes('WestMilde') ||
          child.name.includes('NorthTrBaudri')
        );
        mat.emissiveIntensity = isRichter ? 1.75 : (isHeroLower ? 1.28 : 1.14);
        mat.roughness = 0.12;
        mat.envMapIntensity = 0.65;
        child.castShadow = false;
        child.receiveShadow = false;
      } else if (child.name.includes('HighAltar_BlackMarble')) {
        mat.roughness = 0.14;
        mat.metalness = 0.08;
        mat.envMapIntensity = 1.85;
        child.castShadow = true;
        child.receiveShadow = true;
      } else if (child.name.includes('HighAltar_CarraraSculpt')) {
        mat.roughness = 0.28;
        mat.metalness = 0.02;
        mat.envMapIntensity = 1.25;
        child.castShadow = true;
        child.receiveShadow = true;
      } else if (child.name.includes('Shrine_EnamelJewels')) {
        mat.roughness = 0.14;
        mat.metalness = 0.65;
        mat.envMapIntensity = 2.1;
        child.castShadow = false;
        child.receiveShadow = true;
      } else if (child.name.includes('Shrine_VitrineGlass')) {
        mat.transparent = true;
        mat.color.setHex(0x8ec4dc);
        mat.opacity = 0.045;
        mat.roughness = 0.02;
        mat.metalness = 0.16;
        mat.depthWrite = false;
        mat.side = THREE.DoubleSide;
        mat.envMapIntensity = 2.4;
        child.castShadow = false;
        child.receiveShadow = false;
        child.renderOrder = 8;
        gtaoExcludeMeshes.push(child);
      } else if (child.name.includes('Vault_Webbing')) {
        mat.side = THREE.DoubleSide;
        mat.envMapIntensity = 0.65;
        mat.roughness = Math.max(mat.roughness ?? 0.85, 0.90);
        if (mat.normalScale) mat.normalScale.set(0.45, 0.45);
        child.castShadow = false;
        child.receiveShadow = true;
        applyPhotorealShader(mat, 'int_stone');
      } else if (child.name.includes('Marble_Floor')) {
        // Authentic aged Cologne ceramic & stone mosaic floor: warm satin sheen, ZERO glaring sliding specular blobs!
        mat.roughness = 0.94; // Multiplies mosaic roughnessMap (~0.52..0.78) -> true effective roughness ~0.55..0.74
        mat.metalness = 0.0;
        mat.envMapIntensity = 0.42;
        if (mat.normalScale) mat.normalScale.set(0.30, 0.30);
        child.castShadow = false;
        child.receiveShadow = true;
      } else if (child.name.includes('Gold_Relics')) {
        mat.metalness = 0.84;
        mat.roughness = 0.36;
        mat.envMapIntensity = 1.25;
        child.castShadow = true;
        child.receiveShadow = true;
        applyPhotorealShader(mat, 'gold');
      } else {
        mat.envMapIntensity = 0.85;
        child.castShadow = !child.name.includes('Tracery') && !child.name.includes('Canopies');
        child.receiveShadow = true;
        if (child.name.includes('SpiralStair_Steps')) {
          applyPhotorealShader(mat, 'stair_stone');
        } else if (child.name.includes('Oak_Furnishings')) {
          applyPhotorealShader(mat, 'wood');
        } else if (child.name.includes('Upper_Ironwork')) {
          applyPhotorealShader(mat, 'steel');
        } else if (
          child.name.includes('Limestone_Piers_Walls') ||
          child.name.includes('Gothic_Tracery_Trim') ||
          child.name.includes('Vault_Ribs')
        ) {
          // Soften high-frequency mortar normal relief & keep dressed interior sandstone authentically matte (zero pan shimmer!)
          mat.roughness = Math.max(mat.roughness ?? 0.84, 0.88);
          if (mat.normalScale) mat.normalScale.set(0.52, 0.52);
          applyPhotorealShader(mat, 'int_stone');
        }
      }
    } else if (kind === 'exterior') {
      if (child.name.includes('Ext_Hero_Sculpt')) {
        // Permanently hide legacy baked mesh; replaced by standalone 180k/6k THREE.LOD in loadHeroSculptLODs()!
        child.visible = false;
        child.castShadow = false;
        child.receiveShadow = false;
        return;
      }
      const isPlaza = child.name.includes('Domplatte');
      const isGlass = child.name.includes('StainedGlass') || child.name.includes('Richter');
      const isFineSculpt = (
        child.name.includes('Statues') ||
        child.name.includes('Canopies') ||
        child.name.includes('Ext_Relief_')
      );
      if (isFineSculpt) extHighPolyMeshes.push(child);
      child.castShadow = !isPlaza && !isGlass && !isFineSculpt;
      child.receiveShadow = true;
      mat.envMapIntensity = isPlaza ? 0.55 : 0.95;
      if (child.name === 'Ext_Bell_DickerPitter') {
        animDickerPitterBell = child;
        mat.color.setHex(0x8c7045);
        mat.metalness = 0.82;
        mat.roughness = 0.34;
        mat.envMapIntensity = 1.95;
        child.castShadow = true;
        child.receiveShadow = true;
      } else if (child.name === 'Ext_Belfry_Bronze') {
        mat.color.setHex(0x8c7045);
        mat.metalness = 0.82;
        mat.roughness = 0.34;
        mat.envMapIntensity = 1.95;
        child.castShadow = true;
        child.receiveShadow = true;
      } else if (child.name === 'Ext_Belfry_Wood') {
        mat.side = THREE.FrontSide;
        mat.color.setHex(0x6c5440);
        mat.roughness = 0.78;
        mat.metalness = 0.04;
        mat.envMapIntensity = 0.62;
        child.castShadow = true;
        child.receiveShadow = true;
        applyPhotorealShader(mat, 'wood');
      } else if (child.name === 'Ext_TowerStair_Steps') {
        mat.side = THREE.FrontSide;
        mat.roughness = 0.82;
        mat.envMapIntensity = 0.72;
        child.castShadow = true;
        child.receiveShadow = true;
        applyPhotorealShader(mat, 'stair_stone');
      } else if (child.name === 'Ext_Tower_SteelDeck') {
        mat.side = THREE.FrontSide;
        mat.metalness = 0.78;
        mat.envMapIntensity = 1.25;
        child.castShadow = true;
        child.receiveShadow = true;
        applyPhotorealShader(mat, 'steel');
      } else if (child.name.includes('Ext_Relief_')) {
        mat.side = THREE.DoubleSide;
        mat.roughness = 0.76;
        if (mat.normalScale) mat.normalScale.set(1.70, 1.70);
      } else if (child.name.includes('Ext_Gothic_Statues')) {
        mat.roughness = 0.78;
        mat.envMapIntensity = 0.82;
        if (mat.normalScale) mat.normalScale.set(1.15, 1.15);
        applyPhotorealShader(mat, 'ext_stone');
      } else if (child.name.includes('Ext_Hero_Sculpt')) {
        // Superseded by standalone full-body 180k/6k THREE.LOD hero sculptures (HERO_SCULPT_REGISTRY)
        child.visible = false;
        child.castShadow = false;
        child.receiveShadow = false;
        gtaoExcludeMeshes.push(child);
      } else if (child.name.includes('Ext_Gothic_Canopies')) {
        mat.roughness = 0.82;
        mat.envMapIntensity = 0.80;
        if (mat.normalScale) mat.normalScale.set(1.10, 1.10);
        applyPhotorealShader(mat, 'ext_stone');
      }
      if (isPlaza) {
        setupAnalyticalPlazaMat(mat);
      }
      if (isGlass) {
        mat.side = THREE.DoubleSide;
        mat.emissiveIntensity = 0.08;
        mat.roughness = 0.08;
        mat.envMapIntensity = 1.6;
        if (!extStainedGlassMats.includes(mat)) extStainedGlassMats.push(mat);
      } else if (child.name.includes('Lead_Roofs')) {
        // Single-sided watertight lead roofs + softer roughness eliminates Moire & back-face seam artifacts!
        mat.side = THREE.FrontSide;
        mat.roughness = 0.62;
        mat.metalness = 0.34;
        mat.envMapIntensity = 0.85;
        if (mat.normalScale) mat.normalScale.set(0.50, 0.50);
      } else if (child.name.includes('Crossing_Fleche')) {
        mat.side = THREE.FrontSide;
        mat.roughness = 0.48;
        mat.metalness = 0.55;
        mat.envMapIntensity = 1.05;
        applyPhotorealShader(mat, 'steel');
      } else if (child.name.includes('Ext_Masonry_Main') || child.name.includes('Ext_Gothic_Trim_Spires')) {
        mat.side = THREE.FrontSide;
        mat.envMapIntensity = 0.92;
        if (mat.normalScale) mat.normalScale.set(0.85, 0.85);
        applyPhotorealShader(mat, 'ext_stone');
      } else if (child.name.includes('Bronze_Portals')) {
        // Authentic Cologne Cathedral weathered oxidized bronze-verdigris patina (matches real Hauptportal photos!)
        mat.color.setHex(0x4c6662);
        mat.roughness = 0.62;
        mat.metalness = 0.34;
        mat.envMapIntensity = 0.48;
        if (mat.normalScale) mat.normalScale.set(0.38, 0.38);
      } else if (child.name.includes('Golden_Star')) {
        mat.envMapIntensity = 2.2;
      }
    } else if (kind === 'cityscape') {
      if (child.name.includes('Rhine_Water')) {
        // Replaced cleanly by real-time planar-reflective `rhineReflector` (zero coplanar Z-fighting!)
        child.visible = false;
        child.castShadow = false;
        child.receiveShadow = false;
      } else if (child.name.includes('Night_Windows') || child.name.includes('Windows')) {
        cityWindowMats.push(mat);
        child.castShadow = false;
        child.receiveShadow = false;
      } else if (child.name.includes('LampGlobes')) {
        cityLampGlobeMats.push(mat);
        child.castShadow = false;
        child.receiveShadow = false;
      } else if (child.name.includes('Landmarks_Glass')) {
        mat.side = THREE.DoubleSide;
        mat.transparent = true;
        mat.opacity = 0.72;
        mat.envMapIntensity = 1.8;
        child.castShadow = false;
        child.receiveShadow = true;
      } else if (child.name.includes('Tree_Foliage')) {
        // AAA Alpha-Cutout Botanical European Plane-Tree Leaf Sprigs (crisp sky gaps & dappled leaf shadows!)
        mat.alphaTest = 0.42;
        mat.transparent = false;
        mat.depthWrite = true;
        mat.depthTest = true;
        mat.side = THREE.DoubleSide;
        mat.roughness = 0.72;
        mat.envMapIntensity = 0.90;
        mat.needsUpdate = true;
        child.castShadow = true;
        child.receiveShadow = true;
        gtaoExcludeMeshes.push(child);
      } else if (child.name.includes('Park_Lawns')) {
        mat.color.multiplyScalar(0.74);
        mat.roughness = 0.90;
        child.castShadow = false;
        child.receiveShadow = true;
        applyPhotorealShader(mat, 'city');
      } else {
        const isGround = child.name.includes('Terrain') || child.name.includes('Lawns');
        child.castShadow = !isGround && !child.name.includes('OldTown');
        child.receiveShadow = true;
        mat.envMapIntensity = 0.75;
        if (child.name.includes('Terrain')) {
          setupAnalyticalPlazaMat(mat);
        } else if (child.name.includes('Hohenzollern_Steel')) {
          applyPhotorealShader(mat, 'steel');
        } else if (child.name.includes('OldTown_Facades') || child.name.includes('Museum_Brick')) {
          applyPhotorealShader(mat, 'city');
        }
      }
    }
  });
}

const ASSET_BUILD_ID = typeof __ASSET_BUILD_ID__ !== 'undefined' ? __ASSET_BUILD_ID__ : '';

function loadGLB(url, onProgress) {
  const sep = url.includes('?') ? '&' : '?';
  const versionedUrl = ASSET_BUILD_ID ? `${url}${sep}v=${ASSET_BUILD_ID}` : url;
  return new Promise((resolve, reject) => {
    gltfLoader.load(versionedUrl, resolve, onProgress, reject);
  });
}

async function ensureInteriorLoaded(silent = false) {
  if (interiorRoot) return;
  if (interiorLoadingPromise) return interiorLoadingPromise;

  if (!silent) {
    loadingOverlay.classList.remove('fade-out');
    progressBar.style.width = '18%';
    loadingStatus.textContent = '正在加载 1:1 室内大殿模型、43.35m 肋拱与碰撞体...';
  }

  interiorLoadingPromise = (async () => {
    const [intGltf, colGltf] = await Promise.all([
      loadGLB('./models/interior.glb', (e) => {
        if (!silent && e.total > 0) progressBar.style.width = `${18 + Math.round((e.loaded / e.total) * 70)}%`;
      }),
      loadGLB('./models/collision.glb'),
      loadCollisionBitmap('./models/collision_map.png'),
    ]);

    interiorRoot = intGltf.scene;
    enhanceLoadedModel(interiorRoot, 'interior');
    // Immediately visible even in Exterior 360° mode so you can look straight INTO the open 9.3m West Portal!
    interiorRoot.visible = true;
    scene.add(interiorRoot);
    // Load standalone museum-grade 160k/8k Interior Hero PBR Treasures & Choir Sculptures asynchronously!
    loadInteriorHeroSculptLODs();

    collisionMeshes = [];
    colGltf.scene.updateMatrixWorld(true);
    colGltf.scene.traverse((c) => {
      if (c.isMesh) {
        c.material = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide });
        c.visible = false;
        collisionMeshes.push(c);
      }
    });
    scene.add(colGltf.scene);
    renderer.shadowMap.needsUpdate = true;

    if (!silent) {
      progressBar.style.width = '100%';
      loadingStatus.textContent = '无缝内外漫游场景就绪！';
      setTimeout(() => loadingOverlay.classList.add('fade-out'), 240);
    }
  })();

  return interiorLoadingPromise;
}

// === CAMERA FLY-TO HELPER (EXTERIOR 360°) ===
function flyToExteriorPreset(key, instant = false) {
  const p = EXT_PRESETS[key];
  if (!p) return;
  document.querySelectorAll('[data-ext-preset]').forEach((b) => {
    b.classList.toggle('active', b.dataset.extPreset === key);
  });
  if (key === 'tower97') {
    showToast('🔭 南塔 97.25 m 观景台视角 · 近观镂空四叶草石尖顶，远眺霍亨索伦桥与莱茵河！', 3800);
  } else if (key === 'postcard') {
    showToast('🌉 莱茵河东岸明信片视角 · 铁桥、莱茵河、ICE高铁与 157m 双塔同框！', 3600);
  } else if (key === 'portal_main') {
    showToast('🗿 中央主门（宽9.3m·山墙28.8m）· 圣母抱子中柱、旧约14圣像、外侧四皇帝、四层楣心浮雕与基督Α·Ω山墙！', 4600);
  } else if (key === 'portal_magi') {
    showToast('👑 左门·三王门 · 示巴女王、亚伯、约伯与三博士立像，楣心墙上层三博士朝拜 / 下层觐见希律王！', 4400);
  } else if (key === 'portal_peter') {
    showToast('🔑 右门·彼得门（1370–80帕勒工坊）· 十二使徒持标志物（彼得钥匙/安德烈X十字/保罗剑/多马角尺/巴多罗买刀）与彼得倒钉十字架！', 4800);
  } else if (key === 'west_detail') {
    showToast('📸 西立面花格近景 · 1:1 复刻双窗并列塔层、西大窗 12 辐玫瑰花窗、繁复镂空 Wimperg 与双层四叶草扶壁！', 4400);
  } else if (key === 'spire_top') {
    showToast('✨ 157m 塔顶十字花（Kreuzblume）与 109.12m 交叉厅铁塔 19 芒黄金伯利恒之星！', 4200);
  } else if (key === 'macro_madonna') {
    showToast('🗽 精雕近赏 · 圣母抱子中柱像与旧约左7像（支持滚轮继续推近至 2.6m 细看面容、胡须、深凹衣褶与诺亚方舟/摩西十诫/大卫竖琴）！', 5000);
  } else if (key === 'macro_peter') {
    showToast('⚔️ 精雕近赏 · 彼得门使徒雕像群与外侧皇帝像（可滚轮推近细看天国双钥匙、X形斜十字架、长剑、建筑角尺与冠冕细刻）！', 5000);
  } else if (key === 'portal_south') {
    showToast('🏛️ 南耳堂正门 (Südportal) · 13 尊独立精雕圣像、受难真 3D 高浮雕、哥特青铜大门与里希特彩窗！', 5000);
  } else if (key === 'portal_north') {
    showToast('🏛️ 北耳堂正门 (Nordportal) · 全新原创《圣母加冕与科隆诸圣》真 3D 浮雕、4 大教父与 4 大科隆主保圣人！', 5000);
  } else if (key === 'apse_ext') {
    showToast('⛪ 东端七座放射礼拜堂与飞扶壁群 · 纯净大教堂哥特结构力学之美！', 4400);
  }
  rhineReflector.userData._hasRendered = false;
  if (instant) {
    camera.fov = p.fov;
    camera.updateProjectionMatrix();
    camera.position.set(...p.pos);
    orbit.target.set(...p.target);
    orbit.update();
    flyAnim = null;
    return;
  }
  flyAnim = {
    startPos: camera.position.clone(),
    endPos: new THREE.Vector3(...p.pos),
    startTarget: orbit.target.clone(),
    endTarget: new THREE.Vector3(...p.target),
    startFov: camera.fov,
    endFov: p.fov,
    t: 0,
    duration: 1.15,
  };
}

// === V11 / V123 MULTI-FLOOR WALKABLE BOUNDS (20.2m Triforium, 533-Step South Tower Climb 0 -> 53 -> 70 -> 97.25m) ===
const STAIR_CX = -39.80;
const STAIR_CZ = 19.00; // Blender Y = -19.00 -> Three.js Z = +19.00
const STAIR_R_WALK = 1.15;
const STAIR_THETA_MIN = Math.PI * 0.5;
const STAIR_THETA_MAX = Math.PI * 0.5 + 10.0 * Math.PI; // 5 full revolutions (0.0m -> 20.20m)

// 1:1 Authentic 533-Step Cologne South Tower Climb (`build_upper_levels_v11.py` exact shared geometry!)
const TOWER_STAIR_CX = -46.30;
const TOWER_STAIR_CZ = 23.55;
const TOWER_STAIR_R_WALK = 0.82;
const TOWER_STONE_THETA_MIN = -Math.PI * 0.5;
const TOWER_BELL_THETA = 28.5 * Math.PI;         // 14.5 turns -> Step 291 (51.18m Bell Chamber North doorway)
const TOWER_STONE_THETA_MAX = 38.75 * Math.PI;   // +5.125 turns -> Step 386 (69.80m 70m NW Transfer Catwalk)
const TOWER_STEEL_CX = -53.00;
const TOWER_STEEL_CZ = 17.00;
const TOWER_STEEL_R_WALK = 1.24;
const TOWER_STEEL_THETA_MIN = -Math.PI * 0.25;
const TOWER_STEEL_THETA_MAX = 14.0 * Math.PI;    // 7.125 turns -> Step 533 (96.05m East Exit Skybridge)
const CATWALK_AX = -47.18;
const CATWALK_AZ = 22.67;
const CATWALK_BX = -51.55;
const CATWALK_BZ = 18.45;

function getSouthTowerStepNum() {
  if (fpState.level === 'tower_transfer_70m') return 386;
  if (fpState.level === 'tower_platform') return 533;
  if (fpState.level === 'south_stair_steel') {
    const f = Math.max(0, Math.min(1, (fpState.towerSteelTheta - TOWER_STEEL_THETA_MIN) / (TOWER_STEEL_THETA_MAX - TOWER_STEEL_THETA_MIN)));
    return Math.min(533, 387 + Math.round(f * 146));
  }
  if (fpState.level === 'south_stair_stone') {
    if (fpState.towerStoneTheta <= TOWER_BELL_THETA) {
      const f = Math.max(0, Math.min(1, (fpState.towerStoneTheta - TOWER_STONE_THETA_MIN) / (TOWER_BELL_THETA - TOWER_STONE_THETA_MIN)));
      return Math.max(1, Math.round(1 + f * 290));
    }
    const f = Math.max(0, Math.min(1, (fpState.towerStoneTheta - TOWER_BELL_THETA) / (TOWER_STONE_THETA_MAX - TOWER_BELL_THETA)));
    return Math.min(386, 291 + Math.round(f * 95));
  }
  return 0;
}

function isOnTriforiumWalk(x, z) {
  // 1. Access Bridge connecting Spiral Staircase Turret to South Nave Triforium (+ doorway entry pocket to trigger z > 17.00)
  if (Math.abs(x - STAIR_CX) <= 0.56 && z >= 7.11 && z <= 17.10) return true;
  if (x >= -40.35 && x <= -39.70 && z >= 17.00 && z <= 17.55) return true;
  // 2. South & North Nave + Choir Triforium Galleries (Z = +/- 7.22m, stopping cleanly at Crossing piers +/-7.08m)
  if (x >= -61.00 && x <= 44.85 && (x <= -7.08 || x >= 7.08) && Math.abs(Math.abs(z) - 7.22) <= 0.11) return true;
  // 3. West Wall Triforium Balcony beneath Great West Window
  if (x >= -61.00 && x <= -60.52 && Math.abs(z) <= 7.33) return true;
  // 4. South & North Transept East/West Triforium Galleries (X = +/- 7.22m)
  if (Math.abs(Math.abs(x) - 7.22) <= 0.11 && Math.abs(z) >= 7.08 && Math.abs(z) <= 34.55) return true;
  // 5. South Transept Gerhard Richter Balcony & North Transept Balcony (Z = +/- 34.325m)
  if (Math.abs(x) <= 7.33 && Math.abs(z) >= 34.10 && Math.abs(z) <= 34.55) return true;
  // 6. East Choir Apse Exact 7-Sided Polygonal Triforium Balcony overlooking High Altar & Golden Shrine!
  if (x >= 44.50) {
    const dx = x - 44.75;
    let maxProj = -Infinity;
    for (let i = 0; i < 7; i++) {
      const am = -Math.PI * 0.5 + (i + 0.5) * (Math.PI / 7);
      const p = dx * Math.cos(am) + z * Math.sin(am);
      if (p > maxProj) maxProj = p;
    }
    if (maxProj >= 6.95 && maxProj <= 7.15) return true;
  }
  return false;
}

function isOnBellChamberWalk(x, z) {
  // Timber visitor deck ringing the 24-ton St. Peter Bell pit inside South Tower Story 3 (cx=-53, cz=+17)
  if (x < -60.20 || x > -45.75 || z < 10.90 || z > 23.00) return false;
  if (x > -56.95 && x < -49.05 && z > 12.05 && z < 21.95) return false; // Central iron-railed bell swing pit
  // Wide 1.15m arched doorway flush to East wall (-45.75), seamlessly merging with open timber deck (ZERO pockets & >=0.24m BVH!)
  if (x >= -46.90 && x <= -45.75 && z >= 21.00 && z <= 22.10) return true;
  // Circular stairwell outer masonry drum (r_out = 1.48m + 0.32m body clearance = 1.80m)
  if (Math.hypot(x - TOWER_STAIR_CX, z - TOWER_STAIR_CZ) < 1.80) return false;
  return true;
}

function isOnTransferCatwalk(x, z) {
  const dx = CATWALK_BX - CATWALK_AX;
  const dz = CATWALK_BZ - CATWALK_AZ;
  const len2 = dx * dx + dz * dz;
  const proj = ((x - CATWALK_AX) * dx + (z - CATWALK_AZ) * dz) / len2;
  const distAlong = proj * Math.sqrt(len2);
  if (distAlong < 0.00 || distAlong > Math.sqrt(len2) + 0.15) return false;
  const px = CATWALK_AX + proj * dx;
  const pz = CATWALK_AZ + proj * dz;
  return Math.hypot(x - px, z - pz) <= 0.36;
}

function isOnTowerPlatformWalk(x, z) {
  // 96.05m Exit Skybridge inside Octagon (iron rails at z = 17 +/- 0.92 -> >= 0.38m solid margin)
  if (x >= -51.20 && x <= -44.55 && Math.abs(z - 17.00) <= 0.54) return true;
  // East Exit carved stone doorway portal (jambs at z = 17 +/- 1.03, pointed arch narrows overhead -> >= 0.30m solid margin)
  if (x > -44.55 && x <= -43.16 && Math.abs(z - 17.00) <= 0.56) return true;
  // 360° octagonal stone gallery ring (inner wall 9.03 / piers <= 9.21 -> >= 0.31m solid margin; outer coping >= 10.525 -> >= 0.525m solid margin, 0.70m to iron rail)
  const dx = Math.abs(x - (-53.0));
  const dz = Math.abs(z - 17.0);
  const octDist = Math.max(dx, dz, (dx + dz) * Math.SQRT1_2);
  return octDist >= 9.52 && octDist <= 10.00;
}

function getFloorElevationAt(x, z) {
  if (fpState.level === 'triforium') return 20.20;
  if (fpState.level === 'bell_chamber') return 51.18;
  if (fpState.level === 'tower_transfer_70m') return 69.80;
  if (fpState.level === 'tower_platform') return 96.05;
  if (fpState.level === 'south_stair_stone') {
    if (fpState.towerStoneTheta <= TOWER_BELL_THETA) {
      const f = Math.max(0, Math.min(1, (fpState.towerStoneTheta - TOWER_STONE_THETA_MIN) / (TOWER_BELL_THETA - TOWER_STONE_THETA_MIN)));
      return f * 51.18;
    }
    const f = Math.max(0, Math.min(1, (fpState.towerStoneTheta - TOWER_BELL_THETA) / (TOWER_STONE_THETA_MAX - TOWER_BELL_THETA)));
    return 51.18 + f * (69.80 - 51.18);
  }
  if (fpState.level === 'south_stair_steel') {
    const f = Math.max(0, Math.min(1, (fpState.towerSteelTheta - TOWER_STEEL_THETA_MIN) / (TOWER_STEEL_THETA_MAX - TOWER_STEEL_THETA_MIN)));
    return 69.80 + f * (96.05 - 69.80);
  }
  if (fpState.level === 'spiral_stair') {
    const frac = Math.max(0, Math.min(1, (fpState.stairTheta - STAIR_THETA_MIN) / (STAIR_THETA_MAX - STAIR_THETA_MIN)));
    return frac * 20.20;
  }
  // 1. Inside the Cathedral (exact Latin-Cross interior footprint!)
  if (isPointInsideCathedral(x, z)) {
    // High Altar Sanctuary Dais (3 steps up to 1.10m)
    if (x >= 26.2 && x <= 47.0 && Math.abs(z) <= 5.8) {
      const t = Math.max(0, Math.min(1, (x - 26.2) / 1.4));
      return 0.55 + t * 0.55;
    }
    // Central Choir Raised Platform (3 steps up to 0.55m)
    if (x >= 7.6 && x <= 51.8 && Math.abs(z) <= 6.95) {
      const t = Math.max(0, Math.min(1, (x - 7.6) / 1.4));
      return t * 0.55;
    }
    // 1960 Crossing Mass Altar 3-step walkable liturgical dais (|x| <= 3.0, |z| <= 3.4 -> +0.36m)
    if (Math.abs(x) <= 3.0 && Math.abs(z) <= 3.4) {
      const edgeDist = Math.min(3.0 - Math.abs(x), 3.4 - Math.abs(z));
      return Math.min(0.36, Math.max(0.0, (edgeDist / 0.72) * 0.36));
    }
    return 0.0;
  }

  // 2. East Rheingarten riverside park & 10-step descent (X > 132m)
  if (x >= 152.0) return -4.20;
  if (x > 132.0) {
    const t = (x - 132.0) / 20.0;
    return -1.20 - t * 3.0;
  }

  // 3. Exact 8-Step West Portal Grand Staircase (8 steps X=-76.18..-71.84, flat upper terrace X=-71.84..-64.50, |Z|<=27.5!)
  const az = Math.abs(z);
  if (x >= -76.18 && x <= -64.50 && az <= 27.5) {
    const t = Math.max(0, Math.min(1, (x - (-76.18)) / 4.34));
    return -1.20 + t * 1.197;
  }

  // 4. Exact 8-Step North & South Transept Portal Staircases (X in [-14.5..+14.5], |Z| in [36.75..47.775]!)
  if (Math.abs(x) <= 14.5 && az >= 36.75 && az <= 47.775) {
    const t = Math.max(0, Math.min(1, (47.775 - az) / 3.64));
    return -1.20 + t * 1.197;
  }

  // 5. Exact Stepped Cathedral Perimeter Granite Terrace Plinth (Z = -1.20 + 0.35 = -0.85m!) + South Tower 4-Step Entry
  const onMainPlinth = (x >= -72.33 && x <= 76.25 && az <= 32.27);
  const onTranseptPlinth = (Math.abs(x) <= 21.0 && az <= 44.625);
  if (onMainPlinth || onTranseptPlinth) {
    if (x >= -47.55 && x <= -45.05 && z >= 24.90 && z <= 27.70) {
      const t = Math.max(0, Math.min(1, (27.70 - z) / 2.80));
      return -0.85 + t * 0.85;
    }
    if (x >= -47.55 && x <= -45.05 && z >= 22.20 && z < 24.90) {
      return 0.0;
    }
    return -0.85;
  }

  // 6. Standard Domplatte Plaza & West Old Town streets
  return -1.20;
}

function teleportInterior(key) {
  autoWalkAnim = null;
  const p = INT_PRESETS[key];
  if (!p) return;
  document.querySelectorAll('[data-int-preset]').forEach((b) => {
    b.classList.toggle('active', b.dataset.intPreset === key);
  });
  fpState.level = p.level || 'ground';
  const floorY = getFloorElevationAt(p.pos[0], p.pos[2]);
  fpState.pos.set(p.pos[0], floorY + fpState.eyeHeight, p.pos[2]);
  fpState.yaw = p.yaw;
  fpState.pitch = p.pitch;
  fpState.targetYaw = p.yaw;
  fpState.targetPitch = p.pitch;
  // Gently animate the 24-ton St. Peter Bell when entering the 53m Bell Chamber!
  if (fpState.level === 'bell_chamber' && bellSwingEnergy < 0.35) bellSwingEnergy = 0.42;
  rhineReflector.userData._hasRendered = false;
  applyFirstPersonCamera();
  updateAtmosphericBlend(true);
  if (p.label) showToast(p.label, 4200);
}

function startAutoWalkInTour() {
  if (currentMode !== 'interior') return;
  fpState.level = 'ground';
  document.querySelectorAll('[data-int-preset]').forEach((b) => {
    b.classList.toggle('active', b.dataset.intPreset === 'plaza_entry');
  });
  fpState.pos.set(-88.0, -1.20 + fpState.eyeHeight, 0.0);
  fpState.yaw = -Math.PI * 0.5;
  fpState.pitch = 0.24;
  fpState.targetYaw = -Math.PI * 0.5;
  fpState.targetPitch = 0.24;
  autoWalkAnim = { t: 0, duration: 9.8, startX: -88.0, endX: -46.0 };
  showToast('🚶 正在以第一视角走上台阶，绕过圣母抱子中柱步入 9.3m 敞开中央主门！', 4200);
}

function applyFirstPersonCamera() {
  camera.position.copy(fpState.pos);
  const euler = new THREE.Euler(fpState.pitch, fpState.yaw, 0, 'YXZ');
  camera.quaternion.setFromEuler(euler);
}

function canMoveTo(fromPos, deltaVec) {
  const nx = fromPos.x + deltaVec.x;
  const nz = fromPos.z + deltaVec.z;
  // Upper walkable levels use exact analytical guardrails (zero falling off, zero clipping!)
  if (fpState.level === 'triforium') return isOnTriforiumWalk(nx, nz);
  if (fpState.level === 'bell_chamber') return isOnBellChamberWalk(nx, nz);
  if (fpState.level === 'tower_transfer_70m') return isOnTransferCatwalk(nx, nz);
  if (fpState.level === 'tower_platform') return isOnTowerPlatformWalk(nx, nz);

  // 1. Primary exact 0.25m 3D-sliced Blender collision bitmap (covers EVERY buttress, statue pedestal,
  //    splayed portal wall, pier, pew row, altar, shrine, house, fountain, bench, lamp & tree trunk!)
  if (collisionGrid) {
    if (isGridBlocked(nx, nz, fpState.radius)) return false;
    return true;
  }
  // 2. Fallback analytical + mesh raycast if bitmap hasn't decoded yet
  if (!isPointInsideCathedral(fromPos.x, fromPos.z) && !isPointInsideCathedral(nx, nz)) {
    if (hitsExteriorCathedralShell(nx, nz, fpState.radius)) return false;
  }
  if (collisionMeshes.length === 0) return true;
  const dist = deltaVec.length();
  if (dist < 1e-5) return true;
  const dir = deltaVec.clone().normalize();
  const footY = getFloorElevationAt(fromPos.x, fromPos.z);
  const origin = new THREE.Vector3(fromPos.x, footY + 1.2, fromPos.z);
  raycaster.set(origin, dir);
  raycaster.far = dist + fpState.radius;
  const hits = raycaster.intersectObjects(collisionMeshes, false);
  return hits.length === 0;
}

function enterHelicalStair(level, thetaField, startTheta, dirUp) {
  fpState.level = level;
  fpState[thetaField] = startTheta;
  fpState.stairEntryStartPos.copy(fpState.pos);
  fpState.stairBlendT = 0.0;
  fpState.stairManualLookTimer = 0.0;
  fpState.stairEntryDir = dirUp ? 1 : -1;
}

function stepHelicalStair(theta, cx, cz, radius, omegaBase, omegaSprint, dt) {
  fpState.stairManualLookTimer = Math.max(0, fpState.stairManualLookTimer - dt);
  const inFwd = (fpState.keys.forward ? 1 : 0) - (fpState.keys.backward ? 1 : 0);
  const inRight = (fpState.keys.right ? 1 : 0) - (fpState.keys.left ? 1 : 0);
  let mx = -Math.sin(fpState.yaw) * inFwd + Math.cos(fpState.yaw) * inRight;
  let mz = -Math.cos(fpState.yaw) * inFwd - Math.sin(fpState.yaw) * inRight;
  const mLen = Math.hypot(mx, mz);
  let along = 0;
  if (mLen > 1e-4) {
    mx /= mLen;
    mz /= mLen;
    // Project look/WASD move onto unit ascending spiral tangent (-sin θ, -cos θ)
    along = mx * (-Math.sin(theta)) + mz * (-Math.cos(theta));
  }
  let drive = 0;
  if (Math.abs(along) >= 0.15) {
    drive = Math.sign(along) * Math.min(1.0, Math.abs(along) * 1.25);
  } else if (fpState.stairBlendT < 1.0 && inFwd > 0 && inRight === 0) {
    drive = fpState.stairEntryDir * 0.65;
  }
  const speedScale = fpState.speed / 5.5;
  const omega = (fpState.keys.sprint ? omegaSprint : omegaBase) * speedScale;
  const dTh = drive * omega * dt;
  const nextTh = theta + dTh;
  const mouseActive = fpState.isDragging || fpState.stairManualLookTimer > 0;
  if (!mouseActive && dTh !== 0 && inFwd !== 0 && Math.abs(along) > 0.35) {
    fpState.yaw += dTh;
    fpState.targetYaw += dTh;
  }
  return { nextTh, dTh };
}

function applyHelicalPosition(cx, cz, radius, thClamped, dt) {
  fpState.stairBlendT = Math.min(1.0, fpState.stairBlendT + dt / 0.28);
  const s = fpState.stairBlendT * fpState.stairBlendT * (3.0 - 2.0 * fpState.stairBlendT);
  const tx = cx + radius * Math.cos(thClamped);
  const tz = cz - radius * Math.sin(thClamped);
  fpState.pos.x = fpState.stairEntryStartPos.x + (tx - fpState.stairEntryStartPos.x) * s;
  fpState.pos.z = fpState.stairEntryStartPos.z + (tz - fpState.stairEntryStartPos.z) * s;
}

function updateFirstPerson(dt) {
  const manualInput = fpState.keys.forward || fpState.keys.backward || fpState.keys.left || fpState.keys.right;
  if (manualInput && autoWalkAnim) autoWalkAnim = null;

  if (autoWalkAnim) {
    autoWalkAnim.t += dt / autoWalkAnim.duration;
    const k = Math.min(1, autoWalkAnim.t);
    const ease = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
    fpState.pos.x = autoWalkAnim.startX + (autoWalkAnim.endX - autoWalkAnim.startX) * ease;
    // Gracefully arc right past the Central Madonna & Child Trumeau Pillar through the wide open right doorway!
    fpState.pos.z = 2.35 * Math.exp(-Math.pow((fpState.pos.x - (-64.2)) / 9.2, 2.0));
    if (k < 0.32) fpState.pitch = 0.28 - (k / 0.32) * 0.22;
    else if (k < 0.65) fpState.pitch = 0.06;
    else fpState.pitch = 0.06 + ((k - 0.65) / 0.35) * 0.24;
    fpState.targetPitch = fpState.pitch;
    fpState.targetYaw = fpState.yaw;

    if (k >= 1) {
      autoWalkAnim = null;
      document.querySelectorAll('[data-int-preset]').forEach((b) => {
        b.classList.toggle('active', b.dataset.intPreset === 'portal');
      });
      showToast('已步入 43.35m 高哥特中殿！现在可用 WASD 自由漫游全殿', 3200);
    }
  } else {
    // Silky damped First-Person look interpolation (eliminates jagged raw pointer-event stepping!)
    const lookSmooth = 1.0 - Math.exp(-26.0 * dt);
    fpState.yaw += (fpState.targetYaw - fpState.yaw) * lookSmooth;
    fpState.pitch += (fpState.targetPitch - fpState.pitch) * lookSmooth;

    if (fpState.level === 'spiral_stair') {
      const { nextTh } = stepHelicalStair(fpState.stairTheta, STAIR_CX, STAIR_CZ, STAIR_R_WALK, 2.35, 5.00, dt);
      fpState.stairTheta = nextTh;
      if (fpState.stairBlendT >= 0.85 && nextTh < STAIR_THETA_MIN - 0.12) {
        fpState.level = 'ground';
        fpState.pos.set(STAIR_CX, fpState.eyeHeight, 16.50);
        showToast('已沿螺旋石梯回到南侧廊一楼地面', 2400);
      } else if (fpState.stairBlendT >= 0.85 && nextTh > STAIR_THETA_MAX + 0.08) {
        fpState.level = 'triforium';
        fpState.pos.set(STAIR_CX, 20.20 + fpState.eyeHeight, 16.40);
        showToast('🏛️ 已登上 20.2m 高空三层拱廊通道！向前走即可俯瞰 43.35m 主殿与里希特彩窗！', 3800);
      } else {
        applyHelicalPosition(STAIR_CX, STAIR_CZ, STAIR_R_WALK, Math.max(STAIR_THETA_MIN, Math.min(STAIR_THETA_MAX, nextTh)), dt);
      }
    } else if (fpState.level === 'south_stair_stone') {
      const prevTh = fpState.towerStoneTheta;
      const { nextTh } = stepHelicalStair(prevTh, TOWER_STAIR_CX, TOWER_STAIR_CZ, TOWER_STAIR_R_WALK, 2.45, 5.80, dt);
      fpState.towerStoneTheta = nextTh;
      if (fpState.stairBlendT >= 0.85 && nextTh < TOWER_STONE_THETA_MIN - 0.10) {
        fpState.level = 'ground';
        fpState.pos.set(TOWER_STAIR_CX, -0.85 + fpState.eyeHeight, 26.20);
        showToast('🏰 已沿第 1 级石阶走出南塔登顶入口（罗卡利广场）', 2600);
      } else if (fpState.stairBlendT >= 0.85 && ((prevTh < TOWER_BELL_THETA && nextTh >= TOWER_BELL_THETA) ||
                 (prevTh > TOWER_BELL_THETA && nextTh <= TOWER_BELL_THETA))) {
        fpState.level = 'bell_chamber';
        fpState.pos.set(TOWER_STAIR_CX, 51.18 + fpState.eyeHeight, 21.05);
        if (bellSwingEnergy < 0.35) bellSwingEnergy = 0.42;
        showToast('🔔 第 291/533 级：已登上 53m 大钟室！可前去观礼 24 吨巨钟，或走回门洞右侧向上台阶继续上爬（左侧下楼）！', 4200);
      } else if (fpState.stairBlendT >= 0.85 && nextTh > TOWER_STONE_THETA_MAX + 0.08) {
        fpState.level = 'tower_transfer_70m';
        fpState.pos.set(-47.75, 69.80 + fpState.eyeHeight, 22.12);
        showToast('⏫ 第 386/533 级：已步出石梯抵达 70m 高空连廊！前方接入八角顶镂空铁旋梯！', 4200);
      } else {
        applyHelicalPosition(TOWER_STAIR_CX, TOWER_STAIR_CZ, TOWER_STAIR_R_WALK, Math.max(TOWER_STONE_THETA_MIN, Math.min(TOWER_STONE_THETA_MAX, nextTh)), dt);
      }
    } else if (fpState.level === 'south_stair_steel') {
      const prevTh = fpState.towerSteelTheta;
      const { nextTh } = stepHelicalStair(prevTh, TOWER_STEEL_CX, TOWER_STEEL_CZ, TOWER_STEEL_R_WALK, 2.15, 5.10, dt);
      fpState.towerSteelTheta = nextTh;
      if (fpState.stairBlendT >= 0.85 && nextTh < TOWER_STEEL_THETA_MIN - 0.10) {
        fpState.level = 'tower_transfer_70m';
        fpState.pos.set(-51.05, 69.80 + fpState.eyeHeight, 18.92);
        showToast('⏫ 已回到 70m 高空钢格连廊（向东南可沿石梯下楼）', 2800);
      } else if (fpState.stairBlendT >= 0.85 && nextTh > TOWER_STEEL_THETA_MAX + 0.08) {
        fpState.level = 'tower_platform';
        fpState.pos.set(-50.30, 96.05 + fpState.eyeHeight, 17.00);
        showToast('🎉 第 533/533 级登顶！沿东侧天桥走出尖拱门即达 97.25m 露天观景台！', 4800);
      } else {
        applyHelicalPosition(TOWER_STEEL_CX, TOWER_STEEL_CZ, TOWER_STEEL_R_WALK, Math.max(TOWER_STEEL_THETA_MIN, Math.min(TOWER_STEEL_THETA_MAX, nextTh)), dt);
      }
    } else {
      const fwd = new THREE.Vector3(-Math.sin(fpState.yaw), 0, -Math.cos(fpState.yaw));
      const right = new THREE.Vector3(Math.cos(fpState.yaw), 0, -Math.sin(fpState.yaw));
      const move = new THREE.Vector3();
      if (fpState.keys.forward) move.add(fwd);
      if (fpState.keys.backward) move.sub(fwd);
      if (fpState.keys.right) move.add(right);
      if (fpState.keys.left) move.sub(right);

      if (move.lengthSq() > 0) {
        move.normalize();
        const mult = fpState.keys.sprint ? 2.2 : 1.0;
        const spd = fpState.speed * mult * dt;
        move.multiplyScalar(spd);

        // Substep movement in <= 0.14m increments: try combined (dx,dz) FIRST (smooth 45° & curved walking!),
        // then slide cleanly along X, Z, or +/-45°/+/-75° tangents so normal walking NEVER snags on doorways or curves!
        const nSub = Math.max(1, Math.ceil(spd / 0.14));
        const dx = move.x / nSub;
        const dz = move.z / nSub;
        const stepXY = new THREE.Vector3(dx, 0, dz);
        const stepX = new THREE.Vector3(dx, 0, 0);
        const stepZ = new THREE.Vector3(0, 0, dz);
        const slideVec = new THREE.Vector3();
        const slideAngles = [Math.PI * 0.25, -Math.PI * 0.25, Math.PI * 0.42, -Math.PI * 0.42];
        for (let s = 0; s < nSub; s++) {
          if (canMoveTo(fpState.pos, stepXY)) {
            fpState.pos.x += dx;
            fpState.pos.z += dz;
          } else {
            let slid = false;
            if (Math.abs(dx) > 1e-5 && canMoveTo(fpState.pos, stepX)) { fpState.pos.x += dx; slid = true; }
            if (Math.abs(dz) > 1e-5 && canMoveTo(fpState.pos, stepZ)) { fpState.pos.z += dz; slid = true; }
            if (!slid && Math.hypot(dx, dz) > 1e-5) {
              for (let ai = 0; ai < slideAngles.length; ai++) {
                const ca = Math.cos(slideAngles[ai]);
                const sa = Math.sin(slideAngles[ai]);
                slideVec.set((dx * ca - dz * sa) * 0.85, 0, (dx * sa + dz * ca) * 0.85);
                if (canMoveTo(fpState.pos, slideVec)) {
                  fpState.pos.x += slideVec.x;
                  fpState.pos.z += slideVec.z;
                  break;
                }
              }
            }
          }
        }

        // Seamless walk-in transitions into Nave Triforium Staircase & 533-Step South Tower Climb!
        if (fpState.level === 'ground' && Math.abs(fpState.pos.x - STAIR_CX) < 1.15 && fpState.pos.z > 17.45 && fpState.pos.z < 18.60) {
          enterHelicalStair('spiral_stair', 'stairTheta', STAIR_THETA_MIN + 0.10, true);
          showToast('🌀 已进入南塔螺旋石梯！按 W 朝面向方向上下楼（转头面朝下按 W 即可下楼），A/D 可侧步', 3800);
        } else if (fpState.level === 'triforium' && Math.abs(fpState.pos.x - STAIR_CX) < 0.85 && fpState.pos.z > 17.00) {
          enterHelicalStair('spiral_stair', 'stairTheta', STAIR_THETA_MAX - 0.28, false);
          showToast('🌀 已进入三层拱廊下楼螺旋石梯！按 W 朝面向方向走下台阶，A/D 可侧步', 3200);
        } else if (fpState.level === 'ground' && Math.abs(fpState.pos.x - TOWER_STAIR_CX) < 1.10 && fpState.pos.z > 23.70 && fpState.pos.z < 25.25) {
          enterHelicalStair('south_stair_stone', 'towerStoneTheta', TOWER_STONE_THETA_MIN + 0.10, true);
          showToast('🏰 已步入南塔 533 级石制螺旋梯！按 W 朝面向方向上下楼（转头面朝下按 W 即可下楼）', 3800);
        } else if (fpState.level === 'bell_chamber' && fpState.pos.x >= -46.98 && fpState.pos.x <= -45.65 && fpState.pos.z > 21.85) {
          if (fpState.pos.x < TOWER_STAIR_CX) {
            enterHelicalStair('south_stair_stone', 'towerStoneTheta', TOWER_BELL_THETA + 0.28, true);
            showToast('⬆️ 进入 53→70m 上段石梯（第 295/533 级），按 W 朝面向方向上下楼！', 3600);
          } else {
            enterHelicalStair('south_stair_stone', 'towerStoneTheta', TOWER_BELL_THETA - 0.32, false);
            showToast('⬇️ 进入 53→0m 下段石梯（第 287/533 级），按 W 朝面向方向走下台阶！', 3200);
          }
        } else if (fpState.level === 'tower_transfer_70m') {
          if (Math.hypot(fpState.pos.x - CATWALK_AX, fpState.pos.z - CATWALK_AZ) < 0.72) {
            enterHelicalStair('south_stair_stone', 'towerStoneTheta', TOWER_STONE_THETA_MAX - 0.32, false);
            showToast('⬇️ 回到 70→53m 石制螺旋梯（按 W 朝面向方向上下楼）', 2800);
          } else if (Math.hypot(fpState.pos.x - TOWER_STEEL_CX, fpState.pos.z - TOWER_STEEL_CZ) < 2.40) {
            enterHelicalStair('south_stair_steel', 'towerSteelTheta', TOWER_STEEL_THETA_MIN + 0.14, true);
            showToast('⏫ 已踏上 70→97.25m 八角采光镂空铁旋梯！按 W 朝面向方向上下楼（A/D 可侧步）！', 3600);
          }
        } else if (fpState.level === 'tower_platform' && fpState.pos.x < -50.85 && Math.abs(fpState.pos.z - 17.00) < 0.85) {
          enterHelicalStair('south_stair_steel', 'towerSteelTheta', TOWER_STEEL_THETA_MAX - 0.32, false);
          showToast('⬇️ 已进入第 533 级八角铁旋梯！按 W 朝面向方向走下台阶！', 3200);
        }

        // Free-roaming walkable Cologne city bounds: West Altstadt (-285m) -> Rhine Promenade (+212.5m), South Fischmarkt (-275m) -> Köln Hbf (+155m)!
        fpState.pos.x = Math.max(-285.0, Math.min(212.5, fpState.pos.x));
        fpState.pos.z = Math.max(-275.0, Math.min(155.0, fpState.pos.z));
      }
    }
  }

  const targetY = getFloorElevationAt(fpState.pos.x, fpState.pos.z) + fpState.eyeHeight;
  const onAnyStair = (fpState.level === 'spiral_stair' || fpState.level === 'south_stair_stone' || fpState.level === 'south_stair_steel');
  fpState.pos.y += (targetY - fpState.pos.y) * Math.min(1, dt * (onAnyStair ? 24 : 11));
  if (currentMode === 'interior' && fpState.level === 'south_stair_stone') {
    syncTowerStairLantern();
  }
  applyFirstPersonCamera();
  updateAtmosphericBlend();
}

let wasPanelOpenBeforeLock = false;

// === MODE SWITCHING ===
async function switchMode(mode) {
  if (mode === currentMode) return;
  wasPanelOpenBeforeLock = false;
  if (document.pointerLockElement) document.exitPointerLock();
  autoWalkAnim = null;

  if (mode === 'interior') {
    await ensureInteriorLoaded();
    uploadRootTexturesSync(interiorRoot);
    currentMode = 'interior';
    rhineReflector.userData._hasRendered = false;
    if (exteriorRoot) exteriorRoot.visible = true;
    if (cityscapeRoot) cityscapeRoot.visible = true;
    if (interiorRoot) interiorRoot.visible = true;
    extLights.visible = true;
    intLights.visible = true;
    skyDome.visible = true;

    orbit.enabled = false;
    flyAnim = null;
    camera.near = 0.15;
    camera.far = 2100;
    camera.fov = 64;
    camera.updateProjectionMatrix();

    btnModeExt.classList.remove('active');
    btnModeInt.classList.add('active');
    panelExterior.classList.add('hidden');
    panelInterior.classList.remove('hidden');
    teleportInterior('plaza_entry');
  } else {
    currentMode = 'exterior';
    camera.near = 1.0;
    camera.far = 2200;
    camera.updateProjectionMatrix();
    // Smart visibility keeps interior visible whenever zooming near the open 9.3m West Portal!
    if (exteriorRoot) exteriorRoot.visible = true;
    if (cityscapeRoot) cityscapeRoot.visible = true;
    intLights.visible = false;
    extLights.visible = true;
    skyDome.visible = true;

    orbit.enabled = true;
    btnModeInt.classList.remove('active');
    btnModeExt.classList.add('active');
    panelInterior.classList.add('hidden');
    panelExterior.classList.remove('hidden');

    rebuildLabelNodes('exterior');
    updateAtmosphericBlend(true);
    flyToExteriorPreset('hero', true);
    rhineReflector.userData._hasRendered = false;
    showToast('已切换至室外 360° 全景观看模式');
  }
}

function setControlPanelCollapsed(collapsed) {
  controlPanel.classList.toggle('collapsed', collapsed);
  btnToggleHud.textContent = collapsed ? '👁️ 显示' : '👁️ 隐藏';
}

function requestImmersivePointerLock() {
  if (currentMode !== 'interior') return;
  if (document.pointerLockElement === renderer.domElement) return;
  try {
    const maybePromise = renderer.domElement.requestPointerLock();
    if (maybePromise && typeof maybePromise.catch === 'function') {
      maybePromise.catch(() => {
        showToast('浏览器锁定冷却中，请 1 秒后再按 F 或双击画面', 2200);
      });
    }
  } catch {
    showToast('浏览器锁定冷却中，请 1 秒后再按 F 或双击画面', 2200);
  }
}

function toggleImmersivePointerLock() {
  if (document.pointerLockElement === renderer.domElement) {
    document.exitPointerLock();
  } else {
    requestImmersivePointerLock();
  }
}

// === INPUT EVENTS ===
window.addEventListener('keydown', (e) => {
  const tgt = e.target;
  const isTextInput = (tgt instanceof HTMLTextAreaElement) ||
    (tgt instanceof HTMLInputElement && !['range', 'checkbox', 'radio', 'button'].includes(tgt.type)) ||
    Boolean(tgt && tgt.isContentEditable);
  if (isTextInput || e.ctrlKey || e.metaKey || e.altKey) return;

  if (e.code === 'KeyH' && !e.repeat) {
    e.preventDefault();
    wasPanelOpenBeforeLock = false;
    setControlPanelCollapsed(!controlPanel.classList.contains('collapsed'));
    return;
  }

  if (currentMode !== 'interior') return;
  if (e.code === 'KeyF' && !e.repeat) {
    e.preventDefault();
    if (document.activeElement instanceof HTMLButtonElement) document.activeElement.blur();
    toggleImmersivePointerLock();
    return;
  }

  switch (e.code) {
    case 'KeyW': case 'ArrowUp':    fpState.keys.forward = true; break;
    case 'KeyS': case 'ArrowDown':  fpState.keys.backward = true; break;
    case 'KeyA': case 'ArrowLeft':  fpState.keys.left = true; break;
    case 'KeyD': case 'ArrowRight': fpState.keys.right = true; break;
    case 'ShiftLeft': case 'ShiftRight': fpState.keys.sprint = true; break;
  }
});
window.addEventListener('keyup', (e) => {
  switch (e.code) {
    case 'KeyW': case 'ArrowUp':    fpState.keys.forward = false; break;
    case 'KeyS': case 'ArrowDown':  fpState.keys.backward = false; break;
    case 'KeyA': case 'ArrowLeft':  fpState.keys.left = false; break;
    case 'KeyD': case 'ArrowRight': fpState.keys.right = false; break;
    case 'ShiftLeft': case 'ShiftRight': fpState.keys.sprint = false; break;
  }
});

function clearMovementKeys() {
  fpState.keys.forward = false;
  fpState.keys.backward = false;
  fpState.keys.left = false;
  fpState.keys.right = false;
  fpState.keys.sprint = false;
  fpState.isDragging = false;
}
window.addEventListener('blur', clearMovementKeys);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) clearMovementKeys();
});

btnPointerLock.addEventListener('click', () => {
  toggleImmersivePointerLock();
});
renderer.domElement.addEventListener('dblclick', () => {
  if (currentMode === 'interior' && !fpState.isPointerLocked) {
    requestImmersivePointerLock();
  }
});
document.addEventListener('pointerlockchange', () => {
  const locked = (document.pointerLockElement === renderer.domElement);
  fpState.isPointerLocked = locked;
  if (locked) fpState.isDragging = false;
  crosshair.classList.toggle('hidden', !locked);
  btnPointerLock.classList.toggle('active', locked);
  btnPointerLock.textContent = locked
    ? '🔓 解锁沉浸漫游 [快捷键 F / ESC]'
    : '🎯 锁屏沉浸漫游 [快捷键 F]';
  if (locked) {
    wasPanelOpenBeforeLock = !controlPanel.classList.contains('collapsed');
    setControlPanelCollapsed(true);
    showToast('🎯 已锁定沉浸漫游：WASD 步行 · 鼠标环顾 · 按 F 或 ESC 解锁', 2600);
  } else {
    if (wasPanelOpenBeforeLock && currentMode === 'interior') {
      setControlPanelCollapsed(false);
    }
    wasPanelOpenBeforeLock = false;
    if (currentMode === 'interior') {
      showToast('🔓 已解锁鼠标 · 按 F 或双击画面随时锁定 · 按 H 隐藏/显示面板', 2800);
    }
  }
});
document.addEventListener('pointerlockerror', () => {
  showToast('鼠标锁定请求未完成，请点击画面后再按 F 或双击画面', 2400);
});

renderer.domElement.addEventListener('pointerdown', (e) => {
  if (currentMode === 'interior' && !fpState.isPointerLocked) {
    fpState.isDragging = true;
    fpState.lastPointerX = e.clientX;
    fpState.lastPointerY = e.clientY;
  } else if (currentMode === 'exterior') {
    flyAnim = null;
  }
});
window.addEventListener('pointerup', () => { fpState.isDragging = false; });
window.addEventListener('pointermove', (e) => {
  if (currentMode !== 'interior') return;
  if (fpState.isPointerLocked) {
    fpState.targetYaw -= e.movementX * 0.0022;
    fpState.targetPitch -= e.movementY * 0.0022;
    if (Math.abs(e.movementX) + Math.abs(e.movementY) > 0) fpState.stairManualLookTimer = 0.55;
  } else if (fpState.isDragging) {
    const dx = e.clientX - fpState.lastPointerX;
    const dy = e.clientY - fpState.lastPointerY;
    fpState.lastPointerX = e.clientX;
    fpState.lastPointerY = e.clientY;
    fpState.targetYaw += dx * 0.0038;
    fpState.targetPitch += dy * 0.0038;
    fpState.stairManualLookTimer = 0.55;
  } else {
    return;
  }
  fpState.targetPitch = Math.max(-Math.PI * 0.46, Math.min(Math.PI * 0.48, fpState.targetPitch));
});

// UI Button Bindings
btnModeExt.addEventListener('click', () => switchMode('exterior'));
btnModeInt.addEventListener('click', () => switchMode('interior'));
btnAutoWalkIn.addEventListener('click', () => startAutoWalkInTour());
btnToggleRain.addEventListener('click', () => setRainMode(!isRaining));

btnRingBell.addEventListener('click', () => {
  audioEngine.ringDickerPitter();
  bellSwingEnergy = 1.0; // Physically swing the 24-ton 3D St. Peter Bell in the 53m Bell Chamber!
  btnToggleAudio.classList.add('active');
  btnToggleAudio.textContent = '🔊 空间音效';
  showToast('🔔 正在敲响科隆大教堂 24 吨“厚彼得”青铜大钟 (Dicker Pitter · C音 · 53m钟室内可观看真3D摆动！)', 4000);
});
btnToggleAudio.addEventListener('click', () => {
  const on = audioEngine.toggle();
  btnToggleAudio.classList.toggle('active', on);
  btnToggleAudio.textContent = on ? '🔊 空间音效' : '🔇 空间音效';
  showToast(on ? '🔊 已开启空间音效（室外莱茵河风 ↔ 步入大殿自动渐变管风琴）' : '🔇 已静音', 2800);
});

document.querySelectorAll('[data-ext-preset]').forEach((btn) => {
  btn.addEventListener('click', () => flyToExteriorPreset(btn.dataset.extPreset));
});
document.querySelectorAll('[data-time]').forEach((btn) => {
  btn.addEventListener('click', () => setExteriorPresetLighting(btn.dataset.time));
});
document.querySelectorAll('[data-int-preset]').forEach((btn) => {
  btn.addEventListener('click', () => teleportInterior(btn.dataset.intPreset));
});

sunHourInput.addEventListener('input', () => {
  document.querySelectorAll('.light-btn').forEach((b) => b.classList.remove('active'));
  applySunHour(parseFloat(sunHourInput.value), false);
});
sunHourInput.addEventListener('change', () => applySunHour(parseFloat(sunHourInput.value), true));

walkSpeedInput.addEventListener('input', () => {
  fpState.speed = parseFloat(walkSpeedInput.value);
  walkSpeedVal.textContent = fpState.speed.toFixed(1);
});

document.querySelectorAll('[data-move]').forEach((btn) => {
  const dir = btn.dataset.move;
  const start = (e) => { e.preventDefault(); fpState.keys[dir] = true; };
  const stop = () => { fpState.keys[dir] = false; };
  btn.addEventListener('pointerdown', start);
  btn.addEventListener('pointerup', stop);
  btn.addEventListener('pointerleave', stop);
  btn.addEventListener('pointercancel', stop);
});

function setGTAO(enabled) {
  useGTAO = !!enabled;
  gtaoPass.enabled = useGTAO;
  if (btnToggleAo) btnToggleAo.classList.toggle('active', useGTAO);
}

if (btnToggleAo) {
  btnToggleAo.addEventListener('click', () => {
    setGTAO(!useGTAO);
    showToast(useGTAO ? '🌓 已开启半分辨率 GTAO 实时接触阴影' : '已关闭实时 AO（最高帧率模式）', 2000);
  });
}

btnToggleBloom.addEventListener('click', () => {
  usePostBloom = !usePostBloom;
  bloomPass.enabled = usePostBloom;
  filmicGradePass.enabled = usePostBloom;
  btnToggleBloom.classList.toggle('active', usePostBloom);
  showToast(usePostBloom ? '已开启影院级 HDR 泛光与体积光影' : '已切换为标准高效渲染模式', 2000);
});
btnToggleLabels.addEventListener('click', () => {
  showLabels = !showLabels;
  btnToggleLabels.classList.toggle('active', showLabels);
  labelsLayer.classList.toggle('hidden', !showLabels);
});
btnToggleHud.addEventListener('click', () => {
  wasPanelOpenBeforeLock = false;
  setControlPanelCollapsed(!controlPanel.classList.contains('collapsed'));
});

window.addEventListener('resize', () => {
  const w = window.innerWidth;
  const h = window.innerHeight;
  const dpr = Math.min(window.devicePixelRatio, 1.35);
  const gw = Math.max(1, Math.floor(w));
  const gh = Math.max(1, Math.floor(h));
  const hw = Math.max(1, Math.floor(w * 0.5));
  const hh = Math.max(1, Math.floor(h * 0.5));
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  renderer.setPixelRatio(dpr);
  renderer.setSize(w, h);
  composer.setPixelRatio(dpr);
  composer.setSize(w, h);
  gtaoPass.setSize(gw, gh);
  bloomPass.setSize(hw, hh);
  filmicGradePass.uniforms.uResolution.value.set(w, h);
});

// === 3D DIMENSION LABELS WITH 2D DE-OVERLAPPING ===
const projVec = new THREE.Vector3();
function updateLabels() {
  if (!showLabels) return;
  if (currentMode === 'interior' && (fpState.level === 'south_stair_stone' || fpState.level === 'spiral_stair')) {
    for (const item of labelNodes) {
      if (item._vis !== false) { item.el.style.opacity = '0'; item._vis = false; }
    }
    return;
  }
  const w = window.innerWidth;
  const h = window.innerHeight;
  const panelCollapsed = controlPanel.classList.contains('collapsed');
  const panelOpenRight = !panelCollapsed && w > 860;
  const rightSafe = panelOpenRight ? (w - 320) : (w - 40);
  const bottomSafe = (!panelCollapsed && w <= 860) ? (h - Math.min(h * 0.42, 340) - 24) : (h - 30);

  const hideSkylineInFp = (currentMode === 'interior' && fpState.level === 'ground' && camera.position.x < 95.0 && camera.position.y < 14.0);
  let activePortalZone = null;
  if (currentMode === 'interior' && camera.position.x > -75.0 && camera.position.x < -58.0 && camera.position.y < 14.0) {
    activePortalZone = Math.abs(camera.position.z) < 9.0 ? 'main' : (camera.position.z < 0 ? 'magi' : 'peter');
  }

  const candidates = [];
  for (const item of labelNodes) {
    if ((hideSkylineInFp && item.skyline) || (activePortalZone && item.portalZone && item.portalZone !== activePortalZone)) {
      if (item._vis !== false) { item.el.style.opacity = '0'; item._vis = false; }
      continue;
    }
    const dist = camera.position.distanceTo(item.pos);
    if (dist < item.minDist || dist > item.maxDist) {
      if (item._vis !== false) { item.el.style.opacity = '0'; item._vis = false; }
      continue;
    }
    projVec.copy(item.pos).project(camera);
    if (projVec.z > 1.0 || projVec.z < -1.0) {
      if (item._vis !== false) { item.el.style.opacity = '0'; item._vis = false; }
      continue;
    }
    const sx = (projVec.x * 0.5 + 0.5) * w;
    const sy = (-projVec.y * 0.5 + 0.5) * h;
    if (sx < 50 || sx > rightSafe || sy < 68 || sy > bottomSafe) {
      if (item._vis !== false) { item.el.style.opacity = '0'; item._vis = false; }
      continue;
    }
    candidates.push({ item, dist, sx, sy });
  }
  candidates.sort((a, b) => a.dist - b.dist);
  const placed = [];
  for (const c of candidates) {
    const collides = placed.some((p) => Math.abs(c.sx - p.sx) < 155 && Math.abs(c.sy - p.sy) < 30);
    if (collides) {
      if (c.item._vis !== false) { c.item.el.style.opacity = '0'; c.item._vis = false; }
    } else {
      placed.push(c);
      if (c.item._vis !== true) { c.item.el.style.opacity = '1'; c.item._vis = true; }
      const lx = Math.round(c.sx);
      const ly = Math.round(c.sy);
      if (c.item._lx !== lx) { c.item.el.style.left = `${lx}px`; c.item._lx = lx; }
      if (c.item._ly !== ly) { c.item.el.style.top = `${ly}px`; c.item._ly = ly; }
    }
  }
}

// === LIVE CITY ANIMATIONS (ICE 3 + Opposite DB Regio Trains + 3 Rhine Cruise Ships with Live Kelvin Wakes!) ===
function updateCityAnimations(elapsed, dt) {
  if (animIceTrain) {
    // Sleek White ICE 3 High-Speed Train glides Westbound into Köln Hbf (X = 580 -> 165)
    const cycle = (elapsed * 22.0) % 520.0;
    animIceTrain.position.x = 580.0 - cycle;
    animIceTrain.visible = (animIceTrain.position.x > 165.0 && animIceTrain.position.x < 575.0);
  }
  if (animRegioTrain) {
    // Classic Red DB Regio Double-Decker Train glides Eastbound across Hohenzollern Bridge (X = 165 -> 585)
    const cycleR = ((elapsed + 11.0) * 18.0) % 540.0;
    animRegioTrain.position.x = 160.0 + cycleR;
    animRegioTrain.visible = (animRegioTrain.position.x > 168.0 && animRegioTrain.position.x < 578.0);
  }
  const rwU = rhineReflector.material.uniforms;
  for (const b of animRhineBoats) {
    b.obj.position.z += b.dir * b.speed * dt;
    if (b.obj.position.z < -460) b.obj.position.z = 460;
    if (b.obj.position.z > 460) b.obj.position.z = -460;
    // Gentle river wave bobbing
    b.obj.position.y = b.baseY + Math.sin(elapsed * 1.4 + b.baseX) * 0.08;
    // Feed exact live ship coordinates into the Rhine Mirror Water Kelvin wake shader!
    const uKey = b.idx === 0 ? 'uBoat0' : (b.idx === 1 ? 'uBoat1' : 'uBoat2');
    rwU[uKey].value.set(b.obj.position.x, b.obj.position.z, b.dir, b.length);
  }
}

function syncCameraFrustum() {
  let desiredNear = camera.near;
  let desiredFar = camera.far;
  if (currentMode === 'exterior') {
    const orbitDist = camera.position.distanceTo(orbit.target);
    desiredNear = Math.max(0.45, Math.min(1.6, orbitDist * 0.035));
    desiredFar = 2200;
  } else {
    const isTowerHigh = (
      fpState.level === 'bell_chamber' ||
      fpState.level === 'tower_platform' ||
      fpState.level === 'south_stair_stone' ||
      fpState.level === 'tower_transfer_70m' ||
      fpState.level === 'south_stair_steel'
    );
    const isTightSpace = (
      fpState.level === 'spiral_stair' ||
      fpState.level === 'south_stair_stone' ||
      fpState.level === 'south_stair_steel' ||
      fpState.level === 'triforium'
    );
    desiredNear = isTightSpace ? 0.14 : 0.26;
    desiredFar = (indoorBlend > 0.85 && !isTowerHigh) ? 450 : 2100;
  }
  if (Math.abs(camera.near - desiredNear) / Math.max(0.1, camera.near) > 0.06 || Math.abs(camera.far - desiredFar) > 20) {
    camera.near = desiredNear;
    camera.far = desiredFar;
    camera.updateProjectionMatrix();
  }
}

// === ANIMATION LOOP ===
const clock = new THREE.Clock();
let fpsFrames = 0;
let fpsAccum = 0;

let _lastGtaoRadius = 0.95;

function animate() {
  requestAnimationFrame(animate);
  mirrorFrameCounter++;
  const dt = Math.min(clock.getDelta(), 0.08);
  const elapsed = clock.elapsedTime;

  skyDome.material.uniforms.uTime.value = elapsed;
  rhineReflector.material.uniforms.uTime.value = elapsed;
  godRayUniforms.uTime.value = elapsed;
  dustMotes.material.uniforms.uTime.value = elapsed;
  candleFlames.material.uniforms.uTime.value = elapsed;
  if (isRaining) {
    rainMirror.material.uniforms.uTime.value = elapsed;
    rainStreakUniforms.uTime.value = elapsed;
    rainStreakUniforms.uCamPos.value.copy(camera.position);
  }
  updateBirds(elapsed);
  updateCityAnimations(elapsed, dt);

  // Live 3D pendulum swing animation for the 24-ton St. Petersglocke ("Dicker Pitter") in 53m Bell Chamber!
  if (animDickerPitterBell && bellSwingEnergy > 0.002) {
    bellSwingPhase += dt * 1.95; // Authentic massive 24-ton heavy bell ~3.2s full swing period!
    const swingAngle = Math.sin(bellSwingPhase) * 0.72 * bellSwingEnergy; // Up to ±41° majestic swing!
    animDickerPitterBell.rotation.x = swingAngle;
    bellSwingEnergy *= Math.exp(-dt * 0.085);
  } else if (animDickerPitterBell && Math.abs(animDickerPitterBell.rotation.x) > 0.001) {
    animDickerPitterBell.rotation.x *= Math.exp(-dt * 2.5);
  }

  if (currentMode === 'exterior') {
    if (flyAnim) {
      flyAnim.t += dt / flyAnim.duration;
      const k = Math.min(1, flyAnim.t);
      const ease = 1 - Math.pow(1 - k, 3);
      camera.position.lerpVectors(flyAnim.startPos, flyAnim.endPos, ease);
      orbit.target.lerpVectors(flyAnim.startTarget, flyAnim.endTarget, ease);
      camera.fov = flyAnim.startFov + (flyAnim.endFov - flyAnim.startFov) * ease;
      camera.updateProjectionMatrix();
      if (k >= 1) flyAnim = null;
    }
    orbit.update();
    updateSmartVisibility();
  } else {
    updateFirstPerson(dt);
  }
  syncCameraFrustum();
  updateAdaptiveSunShadow(false);

  if (useGTAO) {
    let targetGtaoR = 0.68;
    let targetGtaoBlend = 0.44;
    if (currentMode === 'exterior') {
      const orbitDist = camera.position.distanceTo(orbit.target);
      targetGtaoR = Math.min(2.6, Math.max(0.85, orbitDist * 0.016));
      targetGtaoBlend = 0.56;
    } else if (indoorBlend < 0.45) {
      targetGtaoR = 0.82;
      targetGtaoBlend = 0.52;
    }
    gtaoPass.blendIntensity = targetGtaoBlend;
    if (Math.abs(targetGtaoR - _lastGtaoRadius) > 0.04) {
      gtaoPass.updateGtaoMaterial({ radius: targetGtaoR });
      _lastGtaoRadius = targetGtaoR;
    }
  }

  // UE5 Screen-Space Volumetric Sun Shafts projection (smooth golden scatter around spires when facing sun!)
  if (usePostBloom && indoorBlend < 0.65 && currentSunHour < 19.6 && !isRaining) {
    const camFwd = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion);
    const sunAlign = camFwd.dot(currentSunDir);
    if (sunAlign > 0.15) {
      const sunWorld = camera.position.clone().addScaledVector(currentSunDir, 600.0);
      sunWorld.project(camera);
      filmicGradePass.uniforms.uSunScreen.value.set(sunWorld.x * 0.5 + 0.5, sunWorld.y * 0.5 + 0.5);
      const lowSunBoost = activeTime === 'sunset' || activeTime === 'mist' ? 1.0 : 0.65;
      filmicGradePass.uniforms.uSunShaft.value = Math.min(1.0, (sunAlign - 0.15) / 0.65) * (1.0 - indoorBlend) * lowSunBoost * 0.68;
    } else {
      filmicGradePass.uniforms.uSunShaft.value = 0.0;
    }
  } else {
    filmicGradePass.uniforms.uSunShaft.value = 0.0;
  }

  if (usePostBloom || useGTAO) {
    composer.render();
  } else {
    renderer.render(scene, camera);
    lastSceneCalls = renderer.info.render.calls;
    lastSceneTris = renderer.info.render.triangles;
  }
  updateLabels();

  fpsFrames++;
  fpsAccum += dt;
  if (fpsAccum >= 0.35) {
    const fps = Math.round(fpsFrames / fpsAccum);
    teleFps.textContent = `${fps} FPS`;
    if (currentMode === 'exterior') {
      teleAlt.textContent = `室外 · ${Math.max(0, camera.position.y + 1.2).toFixed(1)} m`;
    } else {
      let zone = indoorBlend >= 0.5 ? '殿内' : (fpState.pos.x > 135 ? '莱茵河畔' : (fpState.pos.x > -76.2 ? '门阶' : '广场'));
      let relH = indoorBlend >= 0.5 ? camera.position.y : (camera.position.y + (fpState.pos.x > 145 ? 4.2 : 1.2));
      if (fpState.level === 'spiral_stair') { zone = '螺旋石梯'; relH = camera.position.y; }
      else if (fpState.level === 'triforium') { zone = '三层拱廊'; relH = camera.position.y; }
      else if (fpState.level === 'bell_chamber') { zone = '53m大钟室'; relH = camera.position.y + 1.2; }
      else if (fpState.level === 'south_stair_stone') { zone = `南塔石梯 · 第${getSouthTowerStepNum()}/533级`; relH = camera.position.y + 1.2; }
      else if (fpState.level === 'tower_transfer_70m') { zone = '70m高空连廊 · 第386/533级'; relH = camera.position.y + 1.2; }
      else if (fpState.level === 'south_stair_steel') { zone = `八角镂空铁梯 · 第${getSouthTowerStepNum()}/533级`; relH = camera.position.y + 1.2; }
      else if (fpState.level === 'tower_platform') { zone = '97.25m南塔平台 (533级登顶)'; relH = camera.position.y + 1.2; }
      teleAlt.textContent = `${zone} · ${Math.max(0, relH).toFixed(2)} m`;
    }
    teleCalls.textContent = `${lastSceneCalls}`;
    teleTris.textContent = `${(lastSceneTris / 1000).toFixed(1)}k`;
    fpsFrames = 0;
    fpsAccum = 0;
  }
}

// === IDLE VRAM TEXTURE UPLOAD & ZERO-FLASH OFFSCREEN SHADER PRE-COMPILATION ===
function collectUniqueTextures(root) {
  if (!root) return [];
  const list = [];
  const seen = new Set();
  root.traverse((obj) => {
    if (!obj.isMesh || !obj.material) return;
    const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
    for (const mat of mats) {
      for (const texKey of ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'emissiveMap']) {
        const tex = mat[texKey];
        if (tex && !tex.userData._gpuUploaded && !seen.has(tex)) {
          seen.add(tex);
          list.push(tex);
        }
      }
    }
  });
  return list;
}

function uploadRootTexturesSync(root) {
  for (const tex of collectUniqueTextures(root)) {
    renderer.initTexture(tex);
    tex.userData._gpuUploaded = true;
  }
}

function buildWarmupProbeScene(hemiCount, pointCount) {
  const probe = new THREE.Scene();
  probe.environment = extEnvRT ? extEnvRT.texture : (intEnvRT ? intEnvRT.texture : null);
  probe.fog = scene.fog || new THREE.FogExp2(0xdbe8f5, 0.00058);
  for (let i = 0; i < hemiCount; i++) probe.add(new THREE.HemisphereLight(0xd4e9ff, 0x52493d, 0.5));
  const dirShadow = new THREE.DirectionalLight(0xfff1d6, 2.0);
  dirShadow.castShadow = true;
  probe.add(dirShadow);
  const dirFill = new THREE.DirectionalLight(0x8cb8e8, 0.5);
  dirFill.castShadow = false;
  probe.add(dirFill);
  for (let i = 0; i < pointCount; i++) probe.add(new THREE.PointLight(0xffcb7e, 1.0, 60, 1.4));
  return probe;
}

let gpuWarmupStarted = false;
async function runBackgroundGpuWarmup() {
  if (gpuWarmupStarted) return;
  gpuWarmupStarted = true;
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  // Phase A: Staggered VRAM texture upload (prioritize Interior -> eliminates West Portal entry freeze!)
  const texQueue = [
    ...collectUniqueTextures(interiorRoot),
    ...collectUniqueTextures(exteriorRoot),
    ...collectUniqueTextures(cityscapeRoot),
  ];
  for (let i = 0; i < texQueue.length; i += 2) {
    for (let j = i; j < Math.min(texQueue.length, i + 2); j++) {
      const tex = texQueue[j];
      if (!tex.userData._gpuUploaded) {
        renderer.initTexture(tex);
        tex.userData._gpuUploaded = true;
      }
    }
    await sleep(24);
  }

  // Phase B: Offscreen compileAsync across Interior Day (7pt), Night Exterior (6pt), and Night Interior (13pt)
  const combos = [
    [2, 7, [interiorRoot, exteriorRoot, cityscapeRoot]],
    [1, 6, [exteriorRoot, cityscapeRoot, interiorRoot]],
    [2, 13, [interiorRoot, exteriorRoot, cityscapeRoot]],
  ];
  for (const [hCount, pCount, roots] of combos) {
    const probe = buildWarmupProbeScene(hCount, pCount);
    for (const rt of roots) {
      if (!rt) continue;
      try {
        await renderer.compileAsync(rt, camera, probe);
      } catch (e) {
        console.warn('Background shader compileAsync skipped:', e);
      }
      await sleep(40);
    }
  }
}

// === STANDALONE MUSEUM-GRADE HERO SCULPTURE LOD SYSTEM ===
// Close-up (< lodDist): full-body pure high-poly museum geometry (180k tris, ZERO normal-bake artifacts!)
// Mid/Far (>= lodDist): ultra-light 6k silhouette LOD + skipped in Shadow/GTAO/Mirror passes -> 0 FPS drop!
const HERO_SCULPT_REGISTRY = [
  {
    id: 'west_trumeau_madonna',
    lod0: './models/sculpts/west_trumeau_madonna_lod0.glb',
    lod1: './models/sculpts/west_trumeau_madonna_lod1.glb',
    pos: [-65.32, 3.15, 0.0], // #01 West Main Portal Trumeau Socle
    rotY: Math.PI,            // Local +X -> -X (facing West Plaza)
    scale: 0.96,              // 2.38 m height (Z = 3.15..5.53 m, cleanly clear under Hero Gothic Baldachin!)
    lodDist: 26.0,
  },
  {
    id: 'west_main_02_john_baptist',
    lod0: './models/sculpts/west_main_02_john_baptist_lod0.glb',
    lod1: './models/sculpts/west_main_02_john_baptist_lod1.glb',
    pos: [-65.06, 3.10, -3.58], // #02 West Main Portal North Innermost Splayed Jamb (1.04m wide layout: Blender X=-65.06, Y=+3.58, Z=3.10)
    rotY: Math.PI + 0.703,      // Faces true 40-deg normal to splayed funnel wall toward portal walkway
    scale: 0.96,                // 2.25 m height (Z = 3.10..5.35 m, cleanly clear under Hero Baldachin canopy!)
    lodDist: 24.0,
  },
  {
    id: 'west_main_03_joachim',
    lod0: './models/sculpts/west_main_03_joachim_lod0.glb',
    lod1: './models/sculpts/west_main_03_joachim_lod1.glb',
    pos: [-65.85, 3.10, -4.25], // #03 West Main Portal North Jamb Slot 2 (Blender X=-65.85, Y=+4.25, Z=3.10)
    rotY: Math.PI + 0.703,      // Faces true 40-deg normal to splayed funnel wall beside #02 St. John
    scale: 0.96,                // 2.25 m height (Z = 3.10..5.35 m, cleanly clear under Hero Baldachin canopy!)
    lodDist: 24.0,
  },
  {
    id: 'west_main_04_elijah',
    lod0: './models/sculpts/west_main_04_elijah_lod0.glb',
    lod1: './models/sculpts/west_main_04_elijah_lod1.glb',
    pos: [-66.64, 3.10, -4.92], // #04 West Main Portal North Jamb Slot 3 (Blender X=-66.64, Y=+4.92, Z=3.10)
    rotY: Math.PI + 0.703,      // Faces true 40-deg normal to splayed funnel wall beside #03 St. Joachim
    scale: 0.96,                // 2.25 m height (Z = 3.10..5.35 m, cleanly clear under Hero Baldachin canopy!)
    lodDist: 24.0,
  },
  {
    id: 'west_main_05_david',
    lod0: './models/sculpts/west_main_05_david_lod0.glb',
    lod1: './models/sculpts/west_main_05_david_lod1.glb',
    pos: [-67.43, 3.10, -5.59], // #05 West Main Portal North Jamb Slot 4 (Blender X=-67.43, Y=+5.59, Z=3.10)
    rotY: Math.PI + 0.703,      // Faces true 40-deg normal to splayed funnel wall beside #04 Prophet Elijah
    scale: 0.96,                // 2.25 m height (Z = 3.10..5.35 m, cleanly clear under Hero Baldachin canopy!)
    lodDist: 24.0,
  },
  {
    id: 'west_main_06_moses',
    lod0: './models/sculpts/west_main_06_moses_lod0.glb',
    lod1: './models/sculpts/west_main_06_moses_lod1.glb',
    pos: [-68.22, 3.10, -6.26], // #06 West Main Portal North Jamb Slot 5 Outermost (Blender X=-68.22, Y=+6.26, Z=3.10)
    rotY: Math.PI + 0.703,      // Faces true 40-deg normal to splayed funnel wall beside #05 King David
    scale: 0.96,                // 2.25 m height (Z = 3.10..5.35 m, cleanly clear under Hero Baldachin canopy!)
    lodDist: 24.0,
  },
  {
    id: 'west_main_07_joseph',
    lod0: './models/sculpts/west_main_07_joseph_lod0.glb',
    lod1: './models/sculpts/west_main_07_joseph_lod1.glb',
    pos: [-65.06, 3.10, 3.58],  // #07 West Main Portal South Innermost Splayed Jamb (Blender X=-65.06, Y=-3.58, Z=3.10)
    rotY: Math.PI - 0.703,      // Faces true 40-deg normal to South splayed funnel wall opposite #02 St. John
    scale: 0.96,                // 2.25 m height (Z = 3.10..5.35 m, cleanly clear under Hero Baldachin canopy!)
    lodDist: 24.0,
  },
  {
    id: 'west_main_08_anne',
    lod0: './models/sculpts/west_main_08_anne_lod0.glb',
    lod1: './models/sculpts/west_main_08_anne_lod1.glb',
    pos: [-65.85, 3.10, 4.25],  // #08 West Main Portal South Jamb Slot 2 (Blender X=-65.85, Y=-4.25, Z=3.10)
    rotY: Math.PI - 0.703,      // Faces true 40-deg normal to South splayed funnel wall beside #07 St. Joseph
    scale: 0.96,                // 2.25 m height (Z = 3.10..5.35 m, cleanly clear under Hero Baldachin canopy!)
    lodDist: 24.0,
  },
  {
    id: 'west_main_09_elisha',
    lod0: './models/sculpts/west_main_09_elisha_lod0.glb',
    lod1: './models/sculpts/west_main_09_elisha_lod1.glb',
    pos: [-66.64, 3.10, 4.92],  // #09 West Main Portal South Jamb Slot 3 (Blender X=-66.64, Y=-4.92, Z=3.10)
    rotY: Math.PI - 0.703,      // Faces true 40-deg normal to South splayed funnel wall beside #08 St. Anne
    scale: 0.96,                // 2.25 m height (Z = 3.10..5.35 m, cleanly clear under Hero Baldachin canopy!)
    lodDist: 24.0,
  },
  {
    id: 'west_main_10_solomon',
    lod0: './models/sculpts/west_main_10_solomon_lod0.glb',
    lod1: './models/sculpts/west_main_10_solomon_lod1.glb',
    pos: [-67.43, 3.10, 5.59],  // #10 West Main Portal South Jamb Slot 4 (Blender X=-67.43, Y=-5.59, Z=3.10)
    rotY: Math.PI - 0.703,      // Faces true 40-deg normal to South splayed funnel wall beside #09 Prophet Elisha
    scale: 0.96,                // 2.25 m height (Z = 3.10..5.35 m, cleanly clear under Hero Baldachin canopy!)
    lodDist: 24.0,
  },
  {
    id: 'west_main_11_samuel',
    lod0: './models/sculpts/west_main_11_samuel_lod0.glb',
    lod1: './models/sculpts/west_main_11_samuel_lod1.glb',
    pos: [-68.22, 3.10, 6.26],  // #11 West Main Portal South Jamb Slot 5 (Blender X=-68.22, Y=-6.26, Z=3.10)
    rotY: Math.PI - 0.703,      // Faces true 40-deg normal to South splayed funnel wall beside #10 King Solomon
    scale: 0.96,                // 2.25 m height (Z = 3.10..5.35 m, cleanly clear under Hero Baldachin canopy!)
    lodDist: 24.0,
  },
  {
    id: 'west_main_12_noah',
    lod0: './models/sculpts/west_main_12_noah_lod0.glb',
    lod1: './models/sculpts/west_main_12_noah_lod1.glb',
    pos: [-69.06, 3.10, -6.88], // Blender (-69.06, +6.88, 3.10) — West Main Portal North Outer Fore-Porch Slot 1 (#12 Prophet Noah with Ark & Dove!)
    rotY: -Math.PI * 0.5,       // Faces South across fore-porch flush against North buttress cheek wall (|Y|=7.29)
    scale: 0.96,                // 2.25 m height (Z = 3.10..5.35 m, cleanly clear under Hero Baldachin canopy!)
    lodDist: 24.0,
  },
  {
    id: 'west_main_13_adam',
    lod0: './models/sculpts/west_main_13_adam_lod0.glb',
    lod1: './models/sculpts/west_main_13_adam_lod1.glb',
    pos: [-69.94, 3.10, -6.88], // Blender (-69.94, +6.88, 3.10) — West Main Portal North Outer Fore-Porch Slot 2 (#13 Adam!)
    rotY: -Math.PI * 0.5,       // Faces South across fore-porch flush beside #12 Prophet Noah
    scale: 0.96,                // 2.25 m height (Z = 3.10..5.35 m, cleanly clear under Hero Baldachin canopy!)
    lodDist: 24.0,
  },
  {
    id: 'west_main_14_abraham',
    lod0: './models/sculpts/west_main_14_abraham_lod0.glb',
    lod1: './models/sculpts/west_main_14_abraham_lod1.glb',
    pos: [-69.06, 3.10, 6.88],  // Blender (-69.06, -6.88, 3.10) — West Main Portal South Outer Fore-Porch Slot 1 (#14 Patriarch Abraham!)
    rotY: Math.PI * 0.5,        // Faces North across fore-porch flush against South buttress cheek wall (|Y|=7.29)
    scale: 0.96,                // 2.25 m height (Z = 3.10..5.35 m, cleanly clear under Hero Baldachin canopy!)
    lodDist: 24.0,
  },
  {
    id: 'west_main_15_eve',
    lod0: './models/sculpts/west_main_15_eve_lod0.glb',
    lod1: './models/sculpts/west_main_15_eve_lod1.glb',
    pos: [-69.94, 3.10, 6.88],  // Blender (-69.94, -6.88, 3.10) — West Main Portal South Outer Fore-Porch Slot 2 (#15 Eve — completes 15/15 Hauptportal!)
    rotY: Math.PI * 0.5,        // Faces North across fore-porch directly opposite #13 Adam!
    scale: 0.96,                // 2.25 m height (Z = 3.10..5.35 m, cleanly clear under Hero Baldachin canopy!)
    lodDist: 24.0,
  },
  {
    id: 'west_main_16_constantine',
    lod0: './models/sculpts/west_main_16_constantine_lod0.glb',
    lod1: './models/sculpts/west_main_16_constantine_lod1.glb',
    pos: [-70.98, 3.10, -7.95], // Blender (-70.98, +7.95, 3.10) — North Inner Buttress Front Slot 1 (#16 Emperor Constantine!)
    rotY: Math.PI,              // Faces West Plaza (-X)
    scale: 0.98,                // 2.33 m height (Z = 3.10..5.43 m, +11 cm clear under Z=5.54 Emperor canopy!)
    lodDist: 28.0,
  },
  {
    id: 'west_main_17_charlemagne',
    lod0: './models/sculpts/west_main_17_charlemagne_lod0.glb',
    lod1: './models/sculpts/west_main_17_charlemagne_lod1.glb',
    pos: [-70.98, 3.10, -9.25], // Blender (-70.98, +9.25, 3.10) — North Inner Buttress Front Slot 2 (#17 Emperor Charlemagne!)
    rotY: Math.PI,              // Faces West Plaza (-X)
    scale: 0.98,                // 2.33 m height (Z = 3.10..5.43 m, +11 cm clear under Z=5.54 Emperor canopy!)
    lodDist: 28.0,
  },
  {
    id: 'west_main_18_henry2',
    lod0: './models/sculpts/west_main_18_henry2_lod0.glb',
    lod1: './models/sculpts/west_main_18_henry2_lod1.glb',
    pos: [-70.98, 3.10, 7.95],  // Blender (-70.98, -7.95, 3.10) — South Inner Buttress Front Slot 1 (#18 Emperor Henry II!)
    rotY: Math.PI,              // Faces West Plaza (-X)
    scale: 0.98,                // 2.33 m height (Z = 3.10..5.43 m, +11 cm clear under Z=5.54 Emperor canopy!)
    lodDist: 28.0,
  },
  {
    id: 'west_main_19_stephen',
    lod0: './models/sculpts/west_main_19_stephen_lod0.glb',
    lod1: './models/sculpts/west_main_19_stephen_lod1.glb',
    pos: [-70.98, 3.10, 9.25],  // Blender (-70.98, -9.25, 3.10) — South Inner Buttress Front Slot 2 (#19 King St. Stephen!)
    rotY: Math.PI,              // Faces West Plaza (-X)
    scale: 0.98,                // 2.33 m height (Z = 3.10..5.43 m, +11 cm clear under Z=5.54 Emperor canopy!)
    lodDist: 28.0,
  },
  // === ST. PETER PORTAL (SOUTH SIDE PORTAL, Y_b = -13.15 m -> Z_three = +13.15 m, 1370-80 Parler Workshop) ===
  {
    id: 'west_peter_01_peter',
    lod0: './models/sculpts/west_peter_01_peter_lod0.glb',
    lod1: './models/sculpts/west_peter_01_peter_lod1.glb',
    pos: [-65.02, 2.48, 11.39], // Blender (-65.02, -11.39, 2.48) — St. Peter Portal Inner North Jamb 1 (#20 St. Peter!)
    rotY: Math.PI + 0.544,      // Exact 31.2 deg splay normal facing across Peter Portal threshold
    scale: 0.98,                // 1.88 m height (Z = 2.48..4.36 m, +10 cm clear under Z=4.46 canopy!)
    lodDist: 24.0,
  },
  {
    id: 'west_peter_02_paul',
    lod0: './models/sculpts/west_peter_02_paul_lod0.glb',
    lod1: './models/sculpts/west_peter_02_paul_lod1.glb',
    pos: [-65.02, 2.48, 14.91], // Blender (-65.02, -14.91, 2.48) — St. Peter Portal Inner South Jamb 1 (#23 St. Paul!)
    rotY: Math.PI - 0.544,      // Exact 31.2 deg splay normal directly facing St. Peter!
    scale: 0.98,                // 1.88 m height (Z = 2.48..4.36 m, +10 cm clear under Z=4.46 canopy!)
    lodDist: 24.0,
  },
  {
    id: 'west_peter_03_andrew',
    lod0: './models/sculpts/west_peter_03_andrew_lod0.glb',
    lod1: './models/sculpts/west_peter_03_andrew_lod1.glb',
    pos: [-65.83, 2.48, 10.90], // Blender (-65.83, -10.90, 2.48) — St. Peter Portal North Jamb 2 (#21 St. Andrew!)
    rotY: Math.PI + 0.544,
    scale: 0.98,
    lodDist: 24.0,
  },
  {
    id: 'west_peter_04_john',
    lod0: './models/sculpts/west_peter_04_john_lod0.glb',
    lod1: './models/sculpts/west_peter_04_john_lod1.glb',
    pos: [-66.64, 2.48, 10.41], // Blender (-66.64, -10.41, 2.48) — St. Peter Portal North Jamb 3 (#22 St. John!)
    rotY: Math.PI + 0.544,
    scale: 0.98,
    lodDist: 24.0,
  },
  {
    id: 'west_peter_05_bartholomew',
    lod0: './models/sculpts/west_peter_05_bartholomew_lod0.glb',
    lod1: './models/sculpts/west_peter_05_bartholomew_lod1.glb',
    pos: [-65.83, 2.48, 15.40], // Blender (-65.83, -15.40, 2.48) — St. Peter Portal South Jamb 2 (#24 St. Bartholomew!)
    rotY: Math.PI - 0.544,
    scale: 0.98,
    lodDist: 24.0,
  },
  {
    id: 'west_peter_06_matthew',
    lod0: './models/sculpts/west_peter_06_matthew_lod0.glb',
    lod1: './models/sculpts/west_peter_06_matthew_lod1.glb',
    pos: [-66.64, 2.48, 15.89], // Blender (-66.64, -15.89, 2.48) — St. Peter Portal South Jamb 3 (#25 St. Matthew!)
    rotY: Math.PI - 0.544,
    scale: 0.98,
    lodDist: 24.0,
  },
  {
    id: 'west_peter_07_james',
    lod0: './models/sculpts/west_peter_07_james_lod0.glb',
    lod1: './models/sculpts/west_peter_07_james_lod1.glb',
    pos: [-68.42, 2.48, 10.07], // Blender (-68.42, -10.07, 2.48) — St. Peter Portal Outer North Fore-Porch (#26 St. James!)
    rotY: -Math.PI * 0.5,
    scale: 0.98,
    lodDist: 24.0,
  },
  {
    id: 'west_peter_08_thomas',
    lod0: './models/sculpts/west_peter_08_thomas_lod0.glb',
    lod1: './models/sculpts/west_peter_08_thomas_lod1.glb',
    pos: [-68.42, 2.48, 16.23], // Blender (-68.42, -16.23, 2.48) — St. Peter Portal Outer South Fore-Porch (#27 St. Thomas!)
    rotY: Math.PI * 0.5,
    scale: 0.98,
    lodDist: 24.0,
  },
  // === THREE MAGI PORTAL (NORTH SIDE PORTAL, Y = +13.15m, DREIKÖNIGENPORTAL) — ALL 8 / 8 COMPLETE! ===
  {
    id: 'west_magi_01_caspar',
    lod0: './models/sculpts/west_magi_01_caspar_lod0.glb',
    lod1: './models/sculpts/west_magi_01_caspar_lod1.glb',
    pos: [-65.02, 2.48, -14.91], // Blender (-65.02, +14.91, 2.48) — Three Magi Portal North Jamb 1 (#28 King Caspar!)
    rotY: Math.PI + 0.544,
    scale: 0.98,
    lodDist: 24.0,
  },
  {
    id: 'west_magi_02_melchior',
    lod0: './models/sculpts/west_magi_02_melchior_lod0.glb',
    lod1: './models/sculpts/west_magi_02_melchior_lod1.glb',
    pos: [-65.83, 2.48, -15.40], // Blender (-65.83, +15.40, 2.48) — Three Magi Portal North Jamb 2 (#29 King Melchior!)
    rotY: Math.PI + 0.544,
    scale: 0.98,
    lodDist: 24.0,
  },
  {
    id: 'west_magi_03_sheba',
    lod0: './models/sculpts/west_magi_03_sheba_lod0.glb',
    lod1: './models/sculpts/west_magi_03_sheba_lod1.glb',
    pos: [-66.64, 2.48, -15.89], // Blender (-66.64, +15.89, 2.48) — Three Magi Portal North Jamb 3 (#30 Queen of Sheba!)
    rotY: Math.PI + 0.544,
    scale: 0.98,
    lodDist: 24.0,
  },
  {
    id: 'west_magi_04_balthazar',
    lod0: './models/sculpts/west_magi_04_balthazar_lod0.glb',
    lod1: './models/sculpts/west_magi_04_balthazar_lod1.glb',
    pos: [-65.02, 2.48, -11.39], // Blender (-65.02, +11.39, 2.48) — Three Magi Portal South Jamb 1 (#31 King Balthazar!)
    rotY: Math.PI - 0.544,
    scale: 0.98,
    lodDist: 24.0,
  },
  {
    id: 'west_magi_05_solomon',
    lod0: './models/sculpts/west_magi_05_solomon_lod0.glb',
    lod1: './models/sculpts/west_magi_05_solomon_lod1.glb',
    pos: [-65.83, 2.48, -10.90], // Blender (-65.83, +10.90, 2.48) — Three Magi Portal South Jamb 2 (#32 King Solomon!)
    rotY: Math.PI - 0.544,
    scale: 0.98,
    lodDist: 24.0,
  },
  {
    id: 'west_magi_06_isaiah',
    lod0: './models/sculpts/west_magi_06_isaiah_lod0.glb',
    lod1: './models/sculpts/west_magi_06_isaiah_lod1.glb',
    pos: [-66.64, 2.48, -10.41], // Blender (-66.64, +10.41, 2.48) — Three Magi Portal South Jamb 3 (#33 Prophet Isaiah!)
    rotY: Math.PI - 0.544,
    scale: 0.98,
    lodDist: 24.0,
  },
  {
    id: 'west_magi_07_abel',
    lod0: './models/sculpts/west_magi_07_abel_lod0.glb',
    lod1: './models/sculpts/west_magi_07_abel_lod1.glb',
    pos: [-68.42, 2.48, -16.23], // Blender (-68.42, +16.23, 2.48) — Three Magi Portal Outer North Fore-Porch (#34 Righteous Abel!)
    rotY: -Math.PI * 0.5,
    scale: 0.98,
    lodDist: 24.0,
  },
  {
    id: 'west_magi_08_job',
    lod0: './models/sculpts/west_magi_08_job_lod0.glb',
    lod1: './models/sculpts/west_magi_08_job_lod1.glb',
    pos: [-68.42, 2.48, -10.07], // Blender (-68.42, +10.07, 2.48) — Three Magi Portal Outer South Fore-Porch (#35 Patriarch Job!)
    rotY: Math.PI * 0.5,
    scale: 0.98,
    lodDist: 24.0,
  },
  // === WEST MAIN PORTAL HIGH GABLE WIMPERG CORE 5 (#36-#40: ENTHRONED CHRIST + 4 GREAT PROPHETS) ===
  {
    id: 'west_wimperg_01_christ',
    lod0: './models/sculpts/west_wimperg_01_christ_lod0.glb',
    lod1: './models/sculpts/west_wimperg_01_christ_lod1.glb',
    pos: [-69.08, 21.30, 0.00], // Blender (-69.08, 0.00, 21.30) — Wimperg Center Enthroned Christ Pantocrator (Α & Ω)!
    rotY: Math.PI,
    scale: 1.0,
    lodDist: 44.0,
  },
  {
    id: 'west_wimperg_02_isaiah',
    lod0: './models/sculpts/west_wimperg_02_isaiah_lod0.glb',
    lod1: './models/sculpts/west_wimperg_02_isaiah_lod1.glb',
    pos: [-69.06, 20.15, 1.82], // Blender (-69.06, -1.82, 20.15) — Wimperg Inner South Great Prophet Isaiah!
    rotY: Math.PI,
    scale: 1.0,
    lodDist: 40.0,
  },
  {
    id: 'west_wimperg_03_jeremiah',
    lod0: './models/sculpts/west_wimperg_03_jeremiah_lod0.glb',
    lod1: './models/sculpts/west_wimperg_03_jeremiah_lod1.glb',
    pos: [-69.06, 20.15, -1.82], // Blender (-69.06, +1.82, 20.15) — Wimperg Inner North Great Prophet Jeremiah!
    rotY: Math.PI,
    scale: 1.0,
    lodDist: 40.0,
  },
  {
    id: 'west_wimperg_04_ezekiel',
    lod0: './models/sculpts/west_wimperg_04_ezekiel_lod0.glb',
    lod1: './models/sculpts/west_wimperg_04_ezekiel_lod1.glb',
    pos: [-69.06, 18.75, 3.25], // Blender (-69.06, -3.25, 18.75) — Wimperg Outer South Great Prophet Ezekiel!
    rotY: Math.PI,
    scale: 1.0,
    lodDist: 40.0,
  },
  {
    id: 'west_wimperg_05_daniel',
    lod0: './models/sculpts/west_wimperg_05_daniel_lod0.glb',
    lod1: './models/sculpts/west_wimperg_05_daniel_lod1.glb',
    pos: [-69.06, 18.75, -3.25], // Blender (-69.06, +3.25, 18.75) — Wimperg Outer North Great Prophet Daniel!
    rotY: Math.PI,
    scale: 1.0,
    lodDist: 40.0,
  },
  // === WEST MAIN PORTAL WIMPERG GABLE WINGED ANGELS (#41-#46 LIVE; #47-#48 NEXT!) ===
  {
    id: 'west_wimperg_06_angel_trumpet',
    lod0: './models/sculpts/west_wimperg_06_angel_trumpet_lod0.glb',
    lod1: './models/sculpts/west_wimperg_06_angel_trumpet_lod1.glb',
    pos: [-69.12, 15.27, 6.2029], // Blender (-69.12, -6.2029, 15.27) — South Slope Lower Trumpet Angel (#41)
    rotY: 2.9216,
    scale: 1.0,
    lodDist: 38.0,
  },
  {
    id: 'west_wimperg_07_angel_harp',
    lod0: './models/sculpts/west_wimperg_07_angel_harp_lod0.glb',
    lod1: './models/sculpts/west_wimperg_07_angel_harp_lod1.glb',
    pos: [-69.12, 18.96, 4.6626], // Blender (-69.12, -4.6626, 18.96) — South Slope Mid-Low Gothic Harp Angel (#42)
    rotY: 2.9216,
    scale: 1.0,
    lodDist: 38.0,
  },
  {
    id: 'west_wimperg_08_angel_censer',
    lod0: './models/sculpts/west_wimperg_08_angel_censer_lod0.glb',
    lod1: './models/sculpts/west_wimperg_08_angel_censer_lod1.glb',
    pos: [-69.12, 22.65, 3.1224], // Blender (-69.12, -3.1224, 22.65) — South Slope Mid-High Censer Angel (#43)
    rotY: 2.9216,
    scale: 1.0,
    lodDist: 38.0,
  },
  {
    id: 'west_wimperg_09_angel_lute',
    lod0: './models/sculpts/west_wimperg_09_angel_lute_lod0.glb',
    lod1: './models/sculpts/west_wimperg_09_angel_lute_lod1.glb',
    pos: [-69.12, 26.34, 1.5822], // Blender (-69.12, -1.5822, 26.34) — South Slope Upper Lute Angel (#44)
    rotY: 2.9216,
    scale: 1.0,
    lodDist: 38.0,
  },
  {
    id: 'west_wimperg_10_angel_viola',
    lod0: './models/sculpts/west_wimperg_10_angel_viola_lod0.glb',
    lod1: './models/sculpts/west_wimperg_10_angel_viola_lod1.glb',
    pos: [-69.12, 15.27, -6.2029], // Blender (-69.12, +6.2029, 15.27) — North Slope Lower Fiddle/Vielle Angel (#45)
    rotY: 3.3616,
    scale: 1.0,
    lodDist: 38.0,
  },
  {
    id: 'west_wimperg_11_angel_scroll',
    lod0: './models/sculpts/west_wimperg_11_angel_scroll_lod0.glb',
    lod1: './models/sculpts/west_wimperg_11_angel_scroll_lod1.glb',
    pos: [-69.12, 18.96, -4.6626], // Blender (-69.12, +4.6626, 18.96) — North Slope Mid-Low GLORIA Scroll Angel (#46)
    rotY: 3.3616,
    scale: 1.0,
    lodDist: 38.0,
  },
  {
    id: 'west_wimperg_12_angel_palm',
    lod0: './models/sculpts/west_wimperg_12_angel_palm_lod0.glb',
    lod1: './models/sculpts/west_wimperg_12_angel_palm_lod1.glb',
    pos: [-69.12, 22.65, -3.1224], // Blender (-69.12, +3.1224, 22.65) — North Slope Mid-High Palm & Wreath Angel (#47)
    rotY: 3.3616,
    scale: 1.0,
    lodDist: 38.0,
  },
  {
    id: 'west_wimperg_13_angel_prayer',
    lod0: './models/sculpts/west_wimperg_13_angel_prayer_lod0.glb',
    lod1: './models/sculpts/west_wimperg_13_angel_prayer_lod1.glb',
    pos: [-69.12, 26.34, -1.5822], // Blender (-69.12, +1.5822, 26.34) — North Slope Upper Adoring Prayer Angel (#48 — WEST FACADE 48/48 COMPLETE!)
    rotY: 3.3616,
    scale: 1.0,
    lodDist: 38.0,
  },
  // === SOUTH TRANSEPT PORTAL (SÜDPORTAL, #80-#92) ===
  {
    id: 'south_trumeau_01_peter',
    lod0: './models/sculpts/south_trumeau_01_peter_lod0.glb',
    lod1: './models/sculpts/south_trumeau_01_peter_lod1.glb',
    pos: [0.00, 3.08, 38.03], // Blender (0.00, -38.03, 3.08) — South Transept Central Trumeau St. Peter (#80)
    rotY: -Math.PI * 0.5,
    scale: 1.0,
    lodDist: 32.0,
  },
  {
    id: 'south_jamb_02_paul',
    lod0: './models/sculpts/south_jamb_02_paul_lod0.glb',
    lod1: './models/sculpts/south_jamb_02_paul_lod1.glb',
    pos: [-3.74, 2.98, 37.81], // Blender (-3.74, -37.81, 2.98) — South Portal West Jamb St. Paul (#81)
    rotY: -Math.PI * 0.5 + 0.62,
    scale: 1.0,
    lodDist: 28.0,
  },
  {
    id: 'south_jamb_03_andrew',
    lod0: './models/sculpts/south_jamb_03_andrew_lod0.glb',
    lod1: './models/sculpts/south_jamb_03_andrew_lod1.glb',
    pos: [-4.20, 2.98, 38.46], // Blender (-4.20, -38.46, 2.98) — South Portal West Jamb St. Andrew (#82)
    rotY: -Math.PI * 0.5 + 0.62,
    scale: 1.0,
    lodDist: 28.0,
  },
  {
    id: 'south_jamb_09_helena',
    lod0: './models/sculpts/south_jamb_09_helena_lod0.glb',
    lod1: './models/sculpts/south_jamb_09_helena_lod1.glb',
    pos: [5.12, 3.12, 39.76], // Blender (+5.12, -39.76, 3.12) — South Portal East Outer Jamb Empress St. Helena (#88)
    rotY: -Math.PI * 0.5 - 0.62,
    scale: 1.0,
    lodDist: 28.0,
  },
  {
    id: 'south_jamb_04_james',
    lod0: './models/sculpts/south_jamb_04_james_lod0.glb',
    lod1: './models/sculpts/south_jamb_04_james_lod1.glb',
    pos: [-4.66, 2.98, 39.11], // Blender (-4.66, -39.11, 2.98) — South Portal West Jamb St. James the Greater (#83)
    rotY: -Math.PI * 0.5 + 0.62,
    scale: 1.0,
    lodDist: 28.0,
  },
  {
    id: 'south_jamb_05_john',
    lod0: './models/sculpts/south_jamb_05_john_lod0.glb',
    lod1: './models/sculpts/south_jamb_05_john_lod1.glb',
    pos: [-5.12, 3.12, 39.76], // Blender (-5.12, -39.76, 3.12) — South Portal West Outer Jamb St. John (#84)
    rotY: -Math.PI * 0.5 + 0.62,
    scale: 1.0,
    lodDist: 28.0,
  },
  {
    id: 'south_jamb_06_matthew',
    lod0: './models/sculpts/south_jamb_06_matthew_lod0.glb',
    lod1: './models/sculpts/south_jamb_06_matthew_lod1.glb',
    pos: [3.74, 2.98, 37.81], // Blender (+3.74, -37.81, 2.98) — South Portal East Inner Jamb St. Matthew (#85)
    rotY: -Math.PI * 0.5 - 0.62,
    scale: 1.0,
    lodDist: 28.0,
  },
  {
    id: 'south_jamb_07_simon',
    lod0: './models/sculpts/south_jamb_07_simon_lod0.glb',
    lod1: './models/sculpts/south_jamb_07_simon_lod1.glb',
    pos: [4.20, 2.98, 38.46], // Blender (+4.20, -38.46, 2.98) — South Portal East Jamb St. Simon (#86)
    rotY: -Math.PI * 0.5 - 0.62,
    scale: 1.0,
    lodDist: 28.0,
  },
  {
    id: 'south_jamb_08_thomas',
    lod0: './models/sculpts/south_jamb_08_thomas_lod0.glb',
    lod1: './models/sculpts/south_jamb_08_thomas_lod1.glb',
    pos: [4.66, 2.98, 39.11], // Blender (+4.66, -39.11, 2.98) — South Portal East Jamb St. Thomas (#87)
    rotY: -Math.PI * 0.5 - 0.62,
    scale: 1.0,
    lodDist: 28.0,
  },
  {
    id: 'south_side_10_mark',
    lod0: './models/sculpts/south_side_10_mark_lod0.glb',
    lod1: './models/sculpts/south_side_10_mark_lod1.glb',
    pos: [-13.64, 2.68, 38.03], // Blender (-13.64, -38.03, 2.68) — South West Side Portal St. Mark (#89)
    rotY: -Math.PI * 0.5 + 0.30,
    scale: 1.0,
    lodDist: 26.0,
  },
  {
    id: 'south_side_11_luke',
    lod0: './models/sculpts/south_side_11_luke_lod0.glb',
    lod1: './models/sculpts/south_side_11_luke_lod1.glb',
    pos: [-9.16, 2.68, 38.03], // Blender (-9.16, -38.03, 2.68) — South West Side Portal St. Luke (#90)
    rotY: -Math.PI * 0.5 - 0.30,
    scale: 1.0,
    lodDist: 26.0,
  },
  {
    id: 'south_side_12_philip',
    lod0: './models/sculpts/south_side_12_philip_lod0.glb',
    lod1: './models/sculpts/south_side_12_philip_lod1.glb',
    pos: [9.16, 2.68, 38.03], // Blender (+9.16, -38.03, 2.68) — South East Side Portal St. Philip (#91)
    rotY: -Math.PI * 0.5 + 0.30,
    scale: 1.0,
    lodDist: 26.0,
  },
  {
    id: 'south_side_13_jude',
    lod0: './models/sculpts/south_side_13_jude_lod0.glb',
    lod1: './models/sculpts/south_side_13_jude_lod1.glb',
    pos: [13.64, 2.68, 38.03], // Blender (+13.64, -38.03, 2.68) — South East Side Portal St. Jude (#92)
    rotY: -Math.PI * 0.5 - 0.30,
    scale: 1.0,
    lodDist: 26.0,
  },
  // === NORTH TRANSEPT PORTAL (NORDPORTAL, #93-#105) ===
  {
    id: 'north_trumeau_01_salvator',
    lod0: './models/sculpts/north_trumeau_01_salvator_lod0.glb',
    lod1: './models/sculpts/north_trumeau_01_salvator_lod1.glb',
    pos: [0.00, 3.08, -38.03], // Blender (0.00, +38.03, 3.08) — North Transept Central Trumeau Salvator Mundi (#93)
    rotY: Math.PI * 0.5,
    scale: 1.0,
    lodDist: 32.0,
  },
  {
    id: 'north_jamb_02_augustine',
    lod0: './models/sculpts/north_jamb_02_augustine_lod0.glb',
    lod1: './models/sculpts/north_jamb_02_augustine_lod1.glb',
    pos: [-3.74, 2.98, -37.81], // Blender (-3.74, +37.81, 2.98) — North Portal West Jamb St. Augustine (#94)
    rotY: Math.PI * 0.5 - 0.62,
    scale: 1.0,
    lodDist: 28.0,
  },
  {
    id: 'north_jamb_03_jerome',
    lod0: './models/sculpts/north_jamb_03_jerome_lod0.glb',
    lod1: './models/sculpts/north_jamb_03_jerome_lod1.glb',
    pos: [-4.20, 2.98, -38.46], // Blender (-4.20, +38.46, 2.98) — North Portal West Jamb St. Jerome (#95)
    rotY: Math.PI * 0.5 - 0.62,
    scale: 1.0,
    lodDist: 28.0,
  },
  {
    id: 'north_jamb_04_ambrose',
    lod0: './models/sculpts/north_jamb_04_ambrose_lod0.glb',
    lod1: './models/sculpts/north_jamb_04_ambrose_lod1.glb',
    pos: [-4.66, 2.98, -39.11], // Blender (-4.66, +39.11, 2.98) — North Portal West Jamb St. Ambrose (#96)
    rotY: Math.PI * 0.5 - 0.62,
    scale: 1.0,
    lodDist: 28.0,
  },
  {
    id: 'north_jamb_05_gregory',
    lod0: './models/sculpts/north_jamb_05_gregory_lod0.glb',
    lod1: './models/sculpts/north_jamb_05_gregory_lod1.glb',
    pos: [-5.12, 3.12, -39.76], // Blender (-5.12, +39.76, 3.12) — North Portal West Jamb Pope St. Gregory (#97)
    rotY: Math.PI * 0.5 - 0.62,
    scale: 1.0,
    lodDist: 28.0,
  },
  {
    id: 'north_jamb_06_ursula',
    lod0: './models/sculpts/north_jamb_06_ursula_lod0.glb',
    lod1: './models/sculpts/north_jamb_06_ursula_lod1.glb',
    pos: [3.74, 2.98, -37.81], // Blender (+3.74, +37.81, 2.98) — North Portal East Jamb St. Ursula (#98)
    rotY: Math.PI * 0.5 + 0.62,
    scale: 1.0,
    lodDist: 28.0,
  },
  {
    id: 'north_jamb_07_gereon',
    lod0: './models/sculpts/north_jamb_07_gereon_lod0.glb',
    lod1: './models/sculpts/north_jamb_07_gereon_lod1.glb',
    pos: [4.20, 2.98, -38.46], // Blender (+4.20, +38.46, 2.98) — North Portal East Jamb St. Gereon (#99)
    rotY: Math.PI * 0.5 + 0.62,
    scale: 1.0,
    lodDist: 28.0,
  },
  {
    id: 'north_jamb_08_severin',
    lod0: './models/sculpts/north_jamb_08_severin_lod0.glb',
    lod1: './models/sculpts/north_jamb_08_severin_lod1.glb',
    pos: [4.66, 2.98, -39.11], // Blender (+4.66, +39.11, 2.98) — North Portal East Jamb St. Severin (#100)
    rotY: Math.PI * 0.5 + 0.62,
    scale: 1.0,
    lodDist: 28.0,
  },
  {
    id: 'north_jamb_09_bruno',
    lod0: './models/sculpts/north_jamb_09_bruno_lod0.glb',
    lod1: './models/sculpts/north_jamb_09_bruno_lod1.glb',
    pos: [5.12, 3.12, -39.76], // Blender (+5.12, +39.76, 3.12) — North Portal East Jamb St. Bruno (#101)
    rotY: Math.PI * 0.5 + 0.62,
    scale: 1.0,
    lodDist: 28.0,
  },
  {
    id: 'north_side_10_albertus',
    lod0: './models/sculpts/north_side_10_albertus_lod0.glb',
    lod1: './models/sculpts/north_side_10_albertus_lod1.glb',
    pos: [-13.64, 2.68, -38.03], // Blender (-13.64, +38.03, 2.68) — North West Side Portal St. Albertus Magnus (#102)
    rotY: Math.PI * 0.5 - 0.30,
    scale: 1.0,
    lodDist: 26.0,
  },
  {
    id: 'north_side_11_heribert',
    lod0: './models/sculpts/north_side_11_heribert_lod0.glb',
    lod1: './models/sculpts/north_side_11_heribert_lod1.glb',
    pos: [-9.16, 2.68, -38.03], // Blender (-9.16, +38.03, 2.68) — North West Side Portal St. Heribert (#103)
    rotY: Math.PI * 0.5 + 0.30,
    scale: 1.0,
    lodDist: 26.0,
  },
  {
    id: 'north_side_12_anno',
    lod0: './models/sculpts/north_side_12_anno_lod0.glb',
    lod1: './models/sculpts/north_side_12_anno_lod1.glb',
    pos: [9.16, 2.68, -38.03], // Blender (+9.16, +38.03, 2.68) — North East Side Portal St. Anno II (#104)
    rotY: Math.PI * 0.5 - 0.30,
    scale: 1.0,
    lodDist: 26.0,
  },
  {
    id: 'north_side_13_cunibert',
    lod0: './models/sculpts/north_side_13_cunibert_lod0.glb',
    lod1: './models/sculpts/north_side_13_cunibert_lod1.glb',
    pos: [13.64, 2.68, -38.03], // Blender (+13.64, +38.03, 2.68) — North East Side Portal St. Cunibert (#105)
    rotY: Math.PI * 0.5 + 0.30,
    scale: 1.0,
    lodDist: 26.0,
  },
  // === FIVE EXTERIOR PORTAL TRUE-3D HIGH RELIEFS (2048px 32-bit EXR -> ~140k LOD0 + 2K Normal & Albedo!) ===
  {
    id: 'relief_01_west_main',
    lod0: './models/sculpts/relief_01_west_main_lod0.glb',
    lod1: './models/sculpts/relief_01_west_main_lod1.glb',
    pos: [-64.54, 9.21, 0.0], // Proud of stone backing wall (-64.45), facing -X cleanly!
    rotY: Math.PI,
    scale: 1.0,
    lodDist: 38.0,
    mode: 'pbr',
    castShadow: true,
    envMapIntensity: 0.80,
  },
  {
    id: 'relief_02_peter_tymp',
    lod0: './models/sculpts/relief_02_peter_tymp_lod0.glb',
    lod1: './models/sculpts/relief_02_peter_tymp_lod1.glb',
    pos: [-64.54, 6.31, 13.15], // Proud of stone backing wall, facing -X cleanly!
    rotY: Math.PI,
    scale: 1.0,
    lodDist: 34.0,
    mode: 'pbr',
    castShadow: true,
    envMapIntensity: 0.80,
  },
  {
    id: 'relief_03_magi_tymp',
    lod0: './models/sculpts/relief_03_magi_tymp_lod0.glb',
    lod1: './models/sculpts/relief_03_magi_tymp_lod1.glb',
    pos: [-64.54, 6.31, -13.15], // Proud of stone backing wall, facing -X cleanly!
    rotY: Math.PI,
    scale: 1.0,
    lodDist: 34.0,
    mode: 'pbr',
    castShadow: true,
    envMapIntensity: 0.80,
  },
  {
    id: 'relief_04_south_tymp',
    lod0: './models/sculpts/relief_04_south_tymp_lod0.glb',
    lod1: './models/sculpts/relief_04_south_tymp_lod1.glb',
    pos: [0.0, 8.35, 37.36], // Proud of South backing wall (Z=37.25), facing +Z (South)!
    rotY: -Math.PI * 0.5,
    scale: 1.0,
    lodDist: 38.0,
    mode: 'pbr',
    castShadow: true,
    envMapIntensity: 0.80,
  },
  {
    id: 'relief_05_north_tymp',
    lod0: './models/sculpts/relief_05_north_tymp_lod0.glb',
    lod1: './models/sculpts/relief_05_north_tymp_lod1.glb',
    pos: [0.0, 8.35, -37.36], // Proud of North backing wall (Z=-37.25), facing -Z (North)!
    rotY: Math.PI * 0.5,
    scale: 1.0,
    lodDist: 38.0,
    mode: 'pbr',
    castShadow: true,
    envMapIntensity: 0.80,
  },
];

// === INSTANCED MUSEUM-GRADE GOTHIC ARCHITECTURAL KIT (19x CANOPIES + 19x SOCLES = ONLY 2 DRAW CALLS!) ===
// Exact 1:1 Cologne Hauptportal layout coordinates (Three.js Y-up: [X_b, Z_b, -Y_b], rotY = rotZ_b)
function buildMainPortalArchKitSlots() {
  const socles = [];
  const canopies = [];
  const xp = -64.50;
  // Embed all 19 Hi3D socle bases 3.0cm below Z=0 (-0.030m -> 2.7cm into the -0.003m granite landing)
  // while scaling Y by 1.0097 so the upper statue seating plane stays exact to the millimeter!
  const socleBaseY = -0.030;
  const socleScaleBoost = 1.0097;
  // 1. Central Trumeau (#01 Madonna & Child)
  socles.push({ pos: [xp - 0.82, socleBaseY, 0.0], rotY: Math.PI, scale: [1.14, 1.02 * socleScaleBoost, 1.14] });
  canopies.push({ pos: [xp - 0.82, 5.64, 0.0], rotY: Math.PI, scale: [1.16, 1.18, 1.16] });
  // 2. 5+2 Old Testament Jamb Slots per side (SAT-verified zero-clash layout across all 50-deg corners & buttress walls!)
  for (const side of [1, -1]) {
    const facing = Math.PI + side * 0.703;
    for (let i = 0; i < 5; i++) {
      const frac = i / 4.0;
      const sx = xp - 0.56 - frac * 3.16;
      const sy = side * (3.58 + frac * 2.68);
      socles.push({ pos: [sx, socleBaseY, -sy], rotY: facing, scale: [0.84, 1.00 * socleScaleBoost, 0.84] });
      canopies.push({ pos: [sx, 5.48, -sy], rotY: facing, scale: [0.80, 0.96, 0.80] });
    }
    const outerFace = -side * (Math.PI * 0.5);
    for (const ox of [xp - 4.56, xp - 5.44]) {
      const oy = side * 6.88;
      socles.push({ pos: [ox, socleBaseY, -oy], rotY: outerFace, scale: [0.84, 1.00 * socleScaleBoost, 0.84] });
      canopies.push({ pos: [ox, 5.48, -oy], rotY: outerFace, scale: [0.80, 0.96, 0.80] });
    }
  }
  // 3. Four Outer Hero Emperors facing West Plaza (+11.3cm clear of slimmed front buttress plinth!)
  const empX = xp - 6.48;
  for (const ey of [7.95, 9.25, -7.95, -9.25]) {
    socles.push({ pos: [empX, socleBaseY, -ey], rotY: Math.PI, scale: [0.94, 1.00 * socleScaleBoost, 0.94] });
    canopies.push({ pos: [empX, 5.54, -ey], rotY: Math.PI, scale: [0.94, 1.00, 0.94] });
  }
  return { socles, canopies };
}

async function loadInstancedArchKit(kitId, lod0Url, lod1Url, slots, lodDist = 28.0, anchor = [-67.5, 4.0, 0.0]) {
  try {
    const [g0, g1] = await Promise.all([loadGLB(lod0Url), loadGLB(lod1Url)]);
    const makeInstanced = (sceneRoot) => {
      let srcMesh = null;
      sceneRoot.traverse((o) => { if (!srcMesh && o.isMesh) srcMesh = o; });
      if (!srcMesh) return null;
      const mat = srcMesh.material.clone();
      mat.color.setHex(0xffffff);
      mat.roughness = 0.85;
      mat.metalness = 0.0;
      mat.envMapIntensity = 0.68;
      mat.side = THREE.FrontSide;
      if (srcMesh.geometry && srcMesh.geometry.attributes && srcMesh.geometry.attributes.color) {
        mat.vertexColors = true;
      }
      applyPhotorealShader(mat, 'hero_stone');
      mat.needsUpdate = true;

      const inst = new THREE.InstancedMesh(srcMesh.geometry, mat, slots.length);
      inst.name = `HeroInst_${kitId}`;
      inst.castShadow = false;
      inst.receiveShadow = true;
      inst.frustumCulled = false;
      const dummy = new THREE.Object3D();
      const [ax, ay, az] = anchor;
      for (let i = 0; i < slots.length; i++) {
        const s = slots[i];
        dummy.position.set(s.pos[0] - ax, s.pos[1] - ay, s.pos[2] - az);
        dummy.rotation.set(0, s.rotY, 0);
        dummy.scale.set(s.scale[0], s.scale[1], s.scale[2]);
        dummy.updateMatrix();
        inst.setMatrixAt(i, dummy.matrix);
      }
      inst.instanceMatrix.needsUpdate = true;
      return inst;
    };

    const inst0 = makeInstanced(g0.scene);
    const inst1 = makeInstanced(g1.scene);
    if (!inst0 || !inst1) return;
    const lod = new THREE.LOD();
    lod.name = `HeroArchLOD_${kitId}`;
    lod.position.set(anchor[0], anchor[1], anchor[2]);
    lod.addLevel(inst0, 0.0);
    lod.addLevel(inst1, lodDist);
    exteriorRoot.add(lod);
    extHighPolyMeshes.push(lod);
    gtaoExcludeMeshes.push(lod);
  } catch (e) {
    console.warn(`Hero arch kit load skipped (${kitId}):`, e);
  }
}

async function loadHeroSculptLODs() {
  if (!exteriorRoot) return;
  // Mount Instanced Museum Gothic Baldachin Canopies & Blind-Tracery Socles across all 19 Main Portal slots (2 Draw Calls!)
  const portalKit = buildMainPortalArchKitSlots();
  loadInstancedArchKit(
    'hero_portal_canopy',
    './models/sculpts/hero_portal_canopy_lod0.glb',
    './models/sculpts/hero_portal_canopy_lod1.glb',
    portalKit.canopies,
    28.0
  );
  loadInstancedArchKit(
    'hero_tracery_socle',
    './models/sculpts/hero_tracery_socle_lod0.glb',
    './models/sculpts/hero_tracery_socle_lod1.glb',
    portalKit.socles,
    28.0
  );
  // Mount 75k Hi3D 9.50m Cologne Kreuzblume across Twin 157m Spires + Nave/Transept Gables + Domplatte Monument (1 Draw Call!)
  loadInstancedArchKit(
    'hero_kreuzblume',
    './models/sculpts/hero_kreuzblume_lod0.glb',
    './models/sculpts/hero_kreuzblume_lod1.glb',
    [
      { pos: [-53.00, 146.68, -17.00], rotY: 0.0, scale: [1.00, 1.00, 1.00] }, // North Tower 157.38m Summit
      { pos: [-53.00, 146.61,  17.00], rotY: 0.0, scale: [1.00, 1.00, 1.00] }, // South Tower 157.31m Summit
      { pos: [-63.83,  67.05,   0.00], rotY: 0.0, scale: [0.44, 0.44, 0.44] }, // Nave West Gable Summit
      { pos: [  0.00,  74.55,  37.71], rotY: 0.0, scale: [0.56, 0.56, 0.56] }, // South Transept Monumental Gable Summit
      { pos: [  0.00,  74.55, -37.71], rotY: 0.0, scale: [0.56, 0.56, 0.56] }, // North Transept Monumental Gable Summit
      { pos: [-88.00,  -0.26,  29.00], rotY: 0.0, scale: [1.00, 1.00, 1.00] }, // Domplatte 1:1 9.50m Monument
    ],
    140.0,
    [-40.0, 90.0, 0.0]
  );
  // Mount 85k Hi3D Cologne Gothic Gargoyles (Wasserspeier) across ALL 62 Flying-Buttress Pier Slots (1 Draw Call!)
  const gargoyleSlots = [];
  for (const bx of [-37.25, -29.75, -22.25, 22.25, 29.75, 37.25, 44.75]) {
    for (const sgn of [-1, 1]) {
      for (const gs of [-1, 1]) {
        const gAng = sgn * (Math.PI * 0.5) - sgn * gs * 0.54;
        gargoyleSlots.push({ pos: [bx + gs * 0.88, 22.95, -(sgn * 28.05)], rotY: gAng, scale: [1.00, 1.00, 1.00] });
      }
    }
  }
  for (const sgnY of [-1, 1]) {
    for (const sgnX of [-1, 1]) {
      const gDir = sgnX > 0 ? 0.0 : Math.PI;
      gargoyleSlots.push({ pos: [sgnX * 19.35, 22.95, -(sgnY * 29.75)], rotY: gDir, scale: [0.96, 0.96, 0.96] });
      for (const byM of [22.25, 29.75]) {
        gargoyleSlots.push({ pos: [sgnX * 19.35, 35.85, -(sgnY * byM)], rotY: gDir, scale: [0.90, 0.90, 0.90] });
      }
    }
  }
  const apseCx = 44.75;
  for (let idxA = 1; idxA <= 6; idxA++) {
    const ang = -0.5 * Math.PI + idxA * (Math.PI / 7.0);
    const dx = Math.cos(ang), dy = Math.sin(ang);
    const tx = -dy, ty = dx;
    for (const gs of [-1, 1]) {
      gargoyleSlots.push({
        pos: [apseCx + dx * 28.55 + tx * gs * 0.72, 22.95, -(dy * 28.55 + ty * gs * 0.72)],
        rotY: ang + gs * 0.42,
        scale: [0.96, 0.96, 0.96]
      });
    }
    gargoyleSlots.push({ pos: [apseCx + dx * 28.25, 33.75, -(dy * 28.25)], rotY: ang, scale: [0.90, 0.90, 0.90] });
  }
  loadInstancedArchKit(
    'hero_gargoyle',
    './models/sculpts/hero_gargoyle_lod0.glb',
    './models/sculpts/hero_gargoyle_lod1.glb',
    gargoyleSlots,
    58.0,
    [0.0, 24.0, 0.0]
  );
  const maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  for (const spec of HERO_SCULPT_REGISTRY) {
    try {
      const [g0, g1] = await Promise.all([loadGLB(spec.lod0), loadGLB(spec.lod1)]);
      const setupSculpt = (root) => {
        root.traverse((obj) => {
          if (!obj.isMesh) return;
          obj.castShadow = Boolean(spec.castShadow);
          obj.receiveShadow = true;  // Catches authentic portal canopy & gable sunlight/shadows
          obj.frustumCulled = true;
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          for (const mat of mats) {
            if (!mat) continue;
            if (spec.mode === 'pbr') {
              mat.side = THREE.DoubleSide;
              mat.envMapIntensity = spec.envMapIntensity ?? 0.82;
              for (const tex of [mat.map, mat.normalMap, mat.roughnessMap, mat.metalnessMap, mat.aoMap]) {
                if (tex) tex.anisotropy = maxAniso;
              }
              mat.needsUpdate = true;
              continue;
            }
            // Authentic 140-year Cologne Cathedral weathered Savonnières limestone:
            // Full physical patina & ray-traced soot AO carried directly in vertex colors + 3D porous stone shader!
            mat.color.setHex(0xffffff);
            mat.roughness = 0.82;
            mat.metalness = 0.0;
            mat.envMapIntensity = 0.70;
            mat.side = THREE.FrontSide;
            if (obj.geometry && obj.geometry.attributes && obj.geometry.attributes.color) {
              mat.vertexColors = true;
            }
            applyPhotorealShader(mat, 'hero_stone');
            mat.needsUpdate = true;
          }
        });
      };
      setupSculpt(g0.scene);
      setupSculpt(g1.scene);

      const lod = new THREE.LOD();
      lod.name = `HeroLOD_${spec.id}`;
      lod.position.set(spec.pos[0], spec.pos[1], spec.pos[2]);
      lod.rotation.y = spec.rotY;
      lod.scale.setScalar(spec.scale);
      lod.addLevel(g0.scene, 0.0);
      lod.addLevel(g1.scene, spec.lodDist);
      exteriorRoot.add(lod);

      // Exclude parent LOD container from Rhine/Rain mirror & GTAO depth passes (keeps LOD0/LOD1 child switching intact!)
      extHighPolyMeshes.push(lod);
      gtaoExcludeMeshes.push(lod);
    } catch (e) {
      console.warn(`Hero sculpt LOD load failed (${spec.id}):`, e);
    }
  }
}

// === INTERIOR CROWN-JEWEL TREASURES & CHOIR SCULPTURE REGISTRY (NATIVE 2K PBR + DOUBLE-LEVEL THREE.LOD) ===
const INTERIOR_HERO_REGISTRY = [
  {
    id: 'int_treasure_01_gero_cross',
    lod0: './models/sculpts/int_treasure_01_gero_cross_lod0.glb',
    lod1: './models/sculpts/int_treasure_01_gero_cross_lod1.glb',
    pos: [11.80, 3.45, -18.96], // Blender (11.80, 18.96, 3.45) — North Cross Chapel Gero Cross (c. 970) in front of 1683 Sunburst!
    rotY: -Math.PI * 0.5,
    scale: 1.0,
    lodDist: 28.0,
    mode: 'pbr',
    envMapIntensity: 1.15,
  },
  {
    id: 'int_treasure_02_milan_madonna',
    lod0: './models/sculpts/int_treasure_02_milan_madonna_lod0.glb',
    lod1: './models/sculpts/int_treasure_02_milan_madonna_lod1.glb',
    pos: [29.75, 1.68, 16.45], // Blender (29.75, -16.45, 1.68) — South Lady Chapel Mailänder Madonna (c. 1290)!
    rotY: -Math.PI * 0.65,
    scale: 1.0,
    lodDist: 28.0,
    mode: 'pbr',
    envMapIntensity: 1.35,
  },
  {
    id: 'int_treasure_03_st_christopher',
    lod0: './models/sculpts/int_treasure_03_st_christopher_lod0.glb',
    lod1: './models/sculpts/int_treasure_03_st_christopher_lod1.glb',
    pos: [13.45, 1.72, 14.35], // Blender (13.45, -14.35, 1.72) — South Choir Ambulatory 3.7m St. Christopher (1470)!
    rotY: Math.PI - 0.32,
    scale: 1.0,
    lodDist: 30.0,
    mode: 'pbr',
    envMapIntensity: 1.05,
  },
  {
    id: 'int_treasure_04_three_kings_shrine',
    lod0: './models/sculpts/int_treasure_04_three_kings_shrine_lod0.glb',
    lod1: './models/sculpts/int_treasure_04_three_kings_shrine_lod1.glb',
    pos: [39.00, 2.56, 0.00], // Blender (39.00, 0.00, 2.56) — High Sanctuary Golden Shrine of the Three Kings (1180-1225)!
    rotY: Math.PI,
    scale: 1.0,
    lodDist: 32.0,
    mode: 'pbr',
    envMapIntensity: 1.60,
  },
  // === CHOIR PIER POLYCHROME-GILT STATUES (CHORPFEILERFIGUREN, c. 1310-1330) — ALL 14 / 14 COMPLETE! ===
  {
    id: 'int_choir_01_christ',
    lod0: './models/sculpts/int_choir_01_christ_lod0.glb',
    lod1: './models/sculpts/int_choir_01_christ_lod1.glb',
    pos: [50.79, 5.16, -1.38], // Blender (50.79, +1.38, 5.16) — Apse Sanctuary Center-Right (#53 Christ Α·Ω!)
    rotY: 3.3660,
    scale: 1.0,
    lodDist: 28.0,
    mode: 'pbr',
    envMapIntensity: 1.35,
  },
  {
    id: 'int_choir_02_mary',
    lod0: './models/sculpts/int_choir_02_mary_lod0.glb',
    lod1: './models/sculpts/int_choir_02_mary_lod1.glb',
    pos: [50.79, 5.16, 1.38], // Blender (50.79, -1.38, 5.16) — Apse Sanctuary Center-Left (#54 Crowned Mary!)
    rotY: 2.9172,
    scale: 1.0,
    lodDist: 28.0,
    mode: 'pbr',
    envMapIntensity: 1.35,
  },
  {
    id: 'int_choir_03_peter',
    lod0: './models/sculpts/int_choir_03_peter_lod0.glb',
    lod1: './models/sculpts/int_choir_03_peter_lod1.glb',
    pos: [14.75, 4.76, 6.10], // Blender (14.75, -6.10, 4.76) — Straight Choir Pier 1 South (#55 Choir St. Peter!)
    rotY: 1.5708,
    scale: 1.0,
    lodDist: 28.0,
    mode: 'pbr',
    envMapIntensity: 1.35,
  },
  {
    id: 'int_choir_04_simon',
    lod0: './models/sculpts/int_choir_04_simon_lod0.glb',
    lod1: './models/sculpts/int_choir_04_simon_lod1.glb',
    pos: [47.44, 5.16, 5.59], // Blender (47.44, -5.59, 5.16) — Apse Sanctuary Pier 1 (#63 Choir St. Simon!)
    rotY: 2.0196,
    scale: 1.0,
    lodDist: 28.0,
    mode: 'pbr',
    envMapIntensity: 1.35,
  },
  {
    id: 'int_choir_05_philip',
    lod0: './models/sculpts/int_choir_05_philip_lod0.glb',
    lod1: './models/sculpts/int_choir_05_philip_lod1.glb',
    pos: [49.60, 5.16, 3.87], // Blender (49.60, -3.87, 5.16) — Apse Sanctuary Pier 2 (#64 Choir St. Philip!)
    rotY: 2.4684,
    scale: 1.0,
    lodDist: 28.0,
    mode: 'pbr',
    envMapIntensity: 1.35,
  },
  {
    id: 'int_choir_06_matthias',
    lod0: './models/sculpts/int_choir_06_matthias_lod0.glb',
    lod1: './models/sculpts/int_choir_06_matthias_lod1.glb',
    pos: [49.60, 5.16, -3.87], // Blender (49.60, +3.87, 5.16) — Apse Sanctuary Pier 5 (#65 Choir St. Matthias!)
    rotY: 3.8148,
    scale: 1.0,
    lodDist: 28.0,
    mode: 'pbr',
    envMapIntensity: 1.35,
  },
  {
    id: 'int_choir_07_jude',
    lod0: './models/sculpts/int_choir_07_jude_lod0.glb',
    lod1: './models/sculpts/int_choir_07_jude_lod1.glb',
    pos: [47.44, 5.16, -5.59], // Blender (47.44, +5.59, 5.16) — Apse Sanctuary Pier 6 (#66 Choir St. Jude!)
    rotY: 4.2636,
    scale: 1.0,
    lodDist: 28.0,
    mode: 'pbr',
    envMapIntensity: 1.35,
  },
  {
    id: 'int_choir_08_paul',
    lod0: './models/sculpts/int_choir_08_paul_lod0.glb',
    lod1: './models/sculpts/int_choir_08_paul_lod1.glb',
    pos: [14.75, 4.76, -6.10], // Blender (14.75, +6.10, 4.76) — Straight Choir Pier 1 North (#56 Choir St. Paul!)
    rotY: -1.5708,
    scale: 1.0,
    lodDist: 28.0,
    mode: 'pbr',
    envMapIntensity: 1.35,
  },
  {
    id: 'int_choir_09_andrew',
    lod0: './models/sculpts/int_choir_09_andrew_lod0.glb',
    lod1: './models/sculpts/int_choir_09_andrew_lod1.glb',
    pos: [22.25, 4.76, 6.10], // Blender (22.25, -6.10, 4.76) — Straight Choir Pier 2 South (#57 Choir St. Andrew!)
    rotY: 1.5708,
    scale: 1.0,
    lodDist: 28.0,
    mode: 'pbr',
    envMapIntensity: 1.35,
  },
  {
    id: 'int_choir_10_john',
    lod0: './models/sculpts/int_choir_10_john_lod0.glb',
    lod1: './models/sculpts/int_choir_10_john_lod1.glb',
    pos: [22.25, 4.76, -6.10], // Blender (22.25, +6.10, 4.76) — Straight Choir Pier 2 North (#58 Choir St. John!)
    rotY: -1.5708,
    scale: 1.0,
    lodDist: 28.0,
    mode: 'pbr',
    envMapIntensity: 1.35,
  },
  {
    id: 'int_choir_11_james',
    lod0: './models/sculpts/int_choir_11_james_lod0.glb',
    lod1: './models/sculpts/int_choir_11_james_lod1.glb',
    pos: [29.75, 4.76, 6.10], // Blender (29.75, -6.10, 4.76) — Straight Choir Pier 3 South (#59 Choir St. James!)
    rotY: 1.5708,
    scale: 1.0,
    lodDist: 28.0,
    mode: 'pbr',
    envMapIntensity: 1.35,
  },
  {
    id: 'int_choir_12_thomas',
    lod0: './models/sculpts/int_choir_12_thomas_lod0.glb',
    lod1: './models/sculpts/int_choir_12_thomas_lod1.glb',
    pos: [29.75, 4.76, -6.10], // Blender (29.75, +6.10, 4.76) — Straight Choir Pier 3 North (#60 Choir St. Thomas!)
    rotY: -1.5708,
    scale: 1.0,
    lodDist: 28.0,
    mode: 'pbr',
    envMapIntensity: 1.35,
  },
  {
    id: 'int_choir_13_bartholomew',
    lod0: './models/sculpts/int_choir_13_bartholomew_lod0.glb',
    lod1: './models/sculpts/int_choir_13_bartholomew_lod1.glb',
    pos: [37.25, 4.76, 6.10], // Blender (37.25, -6.10, 4.76) — Straight Choir Pier 4 South (#61 Choir St. Bartholomew!)
    rotY: 1.5708,
    scale: 1.0,
    lodDist: 28.0,
    mode: 'pbr',
    envMapIntensity: 1.35,
  },
  {
    id: 'int_choir_14_matthew',
    lod0: './models/sculpts/int_choir_14_matthew_lod0.glb',
    lod1: './models/sculpts/int_choir_14_matthew_lod1.glb',
    pos: [37.25, 4.76, -6.10], // Blender (37.25, +6.10, 4.76) — Straight Choir Pier 4 North (#62 Choir St. Matthew!)
    rotY: -1.5708,
    scale: 1.0,
    lodDist: 28.0,
    mode: 'pbr',
    envMapIntensity: 1.35,
  },
  // === EAST APSE RADIATING CHAPELS — 6 HISTORICAL RECUMBENT GOTHIC TOMB EFFIGIES (#74-#79, ALL 6 / 6 COMPLETE!) ===
  {
    id: 'int_tomb_01_arnsberg_knight',
    lod0: './models/sculpts/int_tomb_01_arnsberg_knight_lod0.glb',
    lod1: './models/sculpts/int_tomb_01_arnsberg_knight_lod1.glb',
    pos: [48.66, 1.02, 17.11], // Blender (48.66, -17.11, 1.02) — Stephanus Chapel 1371 Count Arnsberg Armored Knight!
    rotY: 3.3660,
    scale: 1.0,
    lodDist: 22.0,
    mode: 'pbr',
    envMapIntensity: 0.95,
  },
  {
    id: 'int_tomb_02_walram_bishop',
    lod0: './models/sculpts/int_tomb_02_walram_bishop_lod0.glb',
    lod1: './models/sculpts/int_tomb_02_walram_bishop_lod1.glb',
    pos: [55.69, 1.02, 13.72], // Blender (55.69, -13.72, 1.02) — Michaelis Chapel 1349 Archbishop Walram Carrara Marble!
    rotY: 3.8148,
    scale: 1.0,
    lodDist: 22.0,
    mode: 'pbr',
    envMapIntensity: 1.15,
  },
  {
    id: 'int_tomb_03_irmgardis_saint',
    lod0: './models/sculpts/int_tomb_03_irmgardis_saint_lod0.glb',
    lod1: './models/sculpts/int_tomb_03_irmgardis_saint_lod1.glb',
    pos: [60.56, 1.02, 7.61], // Blender (60.56, -7.61, 1.02) — Agnes Chapel 1280 St. Irmgardis Veiled Female Saint!
    rotY: 4.2636,
    scale: 1.0,
    lodDist: 22.0,
    mode: 'pbr',
    envMapIntensity: 0.95,
  },
  {
    id: 'int_tomb_04_konrad_bronze',
    lod0: './models/sculpts/int_tomb_04_konrad_bronze_lod0.glb',
    lod1: './models/sculpts/int_tomb_04_konrad_bronze_lod1.glb',
    pos: [60.56, 1.02, -7.61], // Blender (60.56, +7.61, 1.02) — Johannes Chapel 1261 Founder Konrad Dark Cast Bronze!
    rotY: 5.1612,
    scale: 1.0,
    lodDist: 22.0,
    mode: 'pbr',
    envMapIntensity: 1.65,
  },
  {
    id: 'int_tomb_05_philipp_heinsberg',
    lod0: './models/sculpts/int_tomb_05_philipp_heinsberg_lod0.glb',
    lod1: './models/sculpts/int_tomb_05_philipp_heinsberg_lod1.glb',
    pos: [55.69, 1.02, -13.72], // Blender (55.69, +13.72, 1.02) — Maternus Chapel 1300 Philipp 10-Tower City-Wall Tomb!
    rotY: 5.6100,
    scale: 1.0,
    lodDist: 22.0,
    mode: 'pbr',
    envMapIntensity: 0.95,
  },
  {
    id: 'int_tomb_06_engelbert_gilt',
    lod0: './models/sculpts/int_tomb_06_engelbert_gilt_lod0.glb',
    lod1: './models/sculpts/int_tomb_06_engelbert_gilt_lod1.glb',
    pos: [48.66, 1.02, -17.11], // Blender (48.66, +17.11, 1.02) — Engelbertus Chapel 1368 Engelbert III 24K Gilded Tomb!
    rotY: 2.9172,
    scale: 1.0,
    lodDist: 22.0,
    mode: 'pbr',
    envMapIntensity: 1.75,
  },
  // === EAST APSE RADIATING CHAPEL ALTAR PATRON SAINT STATUES (#67-#73) — ALL 7 / 7 COMPLETE! ===
  {
    id: 'int_chapel_01_stephen',
    lod0: './models/sculpts/int_chapel_01_stephen_lod0.glb',
    lod1: './models/sculpts/int_chapel_01_stephen_lod1.glb',
    pos: [49.41, 1.28, 20.415], // Blender (49.41, -20.415, 1.28) — Stephanus Chapel Altar (#67 St. Stephen, Warm Alabaster!)
    rotY: 1.7952,
    scale: 1.0,
    lodDist: 22.0,
    mode: 'pbr',
    envMapIntensity: 1.10,
  },
  {
    id: 'int_chapel_02_michael',
    lod0: './models/sculpts/int_chapel_02_michael_lod0.glb',
    lod1: './models/sculpts/int_chapel_02_michael_lod1.glb',
    pos: [57.81, 1.28, 16.372], // Blender (57.81, -16.372, 1.28) — Michaelis Chapel Altar (#68 Archangel Michael, Warm Alabaster!)
    rotY: 2.2440,
    scale: 1.0,
    lodDist: 22.0,
    mode: 'pbr',
    envMapIntensity: 1.10,
  },
  {
    id: 'int_chapel_03_agnes',
    lod0: './models/sculpts/int_chapel_03_agnes_lod0.glb',
    lod1: './models/sculpts/int_chapel_03_agnes_lod1.glb',
    pos: [63.62, 1.28, 9.086], // Blender (63.62, -9.086, 1.28) — Agnes Chapel Altar (#69 St. Agnes with Lamb, Warm Alabaster!)
    rotY: 2.6928,
    scale: 1.0,
    lodDist: 22.0,
    mode: 'pbr',
    envMapIntensity: 1.10,
  },
  {
    id: 'int_chapel_04_magi_king',
    lod0: './models/sculpts/int_chapel_04_magi_king_lod0.glb',
    lod1: './models/sculpts/int_chapel_04_magi_king_lod1.glb',
    pos: [65.69, 1.28, 0.000], // Blender (65.69, 0.000, 1.28) — Axial Three Kings Chapel Altar (#70 Magi King, 24K Gilded Gold!)
    rotY: 3.1416,
    scale: 1.0,
    lodDist: 24.0,
    mode: 'pbr',
    envMapIntensity: 1.75,
  },
  {
    id: 'int_chapel_05_john',
    lod0: './models/sculpts/int_chapel_05_john_lod0.glb',
    lod1: './models/sculpts/int_chapel_05_john_lod1.glb',
    pos: [63.62, 1.28, -9.086], // Blender (63.62, +9.086, 1.28) — Johannes Chapel Altar (#71 St. John with Chalice, Warm Alabaster!)
    rotY: 3.5904,
    scale: 1.0,
    lodDist: 22.0,
    mode: 'pbr',
    envMapIntensity: 1.10,
  },
  {
    id: 'int_chapel_06_maternus',
    lod0: './models/sculpts/int_chapel_06_maternus_lod0.glb',
    lod1: './models/sculpts/int_chapel_06_maternus_lod1.glb',
    pos: [57.81, 1.28, -16.372], // Blender (57.81, +16.372, 1.28) — Maternus Chapel Altar (#72 Bishop St. Maternus, Warm Alabaster!)
    rotY: 4.0392,
    scale: 1.0,
    lodDist: 22.0,
    mode: 'pbr',
    envMapIntensity: 1.10,
  },
  {
    id: 'int_chapel_07_engelbert',
    lod0: './models/sculpts/int_chapel_07_engelbert_lod0.glb',
    lod1: './models/sculpts/int_chapel_07_engelbert_lod1.glb',
    pos: [49.41, 1.28, -20.415], // Blender (49.41, +20.415, 1.28) — Engelbertus Chapel Altar (#73 Archbishop St. Engelbert, 24K Gilded Gold!)
    rotY: 4.4880,
    scale: 1.0,
    lodDist: 24.0,
    mode: 'pbr',
    envMapIntensity: 1.75,
  },
  // === HIGH ALTAR TRUE-3D WHITE CARRARA MARBLE RELIEF FRIEZE (Coronation of the Virgin + 12 Apostles!) ===
  {
    id: 'relief_06_highaltar_carrara',
    lod0: './models/sculpts/relief_06_highaltar_carrara_lod0.glb',
    lod1: './models/sculpts/relief_06_highaltar_carrara_lod1.glb',
    pos: [29.46, 1.23, 0.0], // Proud of 1322 Black-Marble High Altar front face (X=29.49)!
    rotY: Math.PI,
    scale: 1.0,
    lodDist: 26.0,
    mode: 'pbr',
    envMapIntensity: 1.35,
  },
];

let interiorHeroLoaded = false;
async function loadInteriorHeroSculptLODs() {
  if (!interiorRoot || interiorHeroLoaded) return;
  interiorHeroLoaded = true;
  const maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  for (const spec of INTERIOR_HERO_REGISTRY) {
    try {
      const [g0, g1] = await Promise.all([loadGLB(spec.lod0), loadGLB(spec.lod1)]);
      const setupInteriorSculpt = (root) => {
        root.traverse((obj) => {
          if (!obj.isMesh) return;
          obj.castShadow = false;
          obj.receiveShadow = true;
          obj.frustumCulled = true;
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          for (const mat of mats) {
            if (!mat) continue;
            if (spec.mode === 'pbr') {
              // Preserve native Hi3D 2K PBR textures &/or BVH vertex-colored metallic/marble finishes!
              mat.side = spec.id.startsWith('relief_') ? THREE.DoubleSide : THREE.FrontSide;
              mat.envMapIntensity = spec.envMapIntensity ?? 1.25;
              if (obj.geometry && obj.geometry.attributes && obj.geometry.attributes.color) {
                mat.vertexColors = true;
              }
              for (const tex of [mat.map, mat.normalMap, mat.roughnessMap, mat.metalnessMap, mat.aoMap]) {
                if (tex) tex.anisotropy = maxAniso;
              }
            } else {
              mat.color.setHex(0xffffff);
              mat.roughness = 0.82;
              mat.metalness = 0.0;
              mat.envMapIntensity = 0.70;
              mat.side = THREE.FrontSide;
              if (obj.geometry && obj.geometry.attributes && obj.geometry.attributes.color) {
                mat.vertexColors = true;
              }
              applyPhotorealShader(mat, 'hero_stone');
            }
            mat.needsUpdate = true;
          }
        });
      };
      setupInteriorSculpt(g0.scene);
      setupInteriorSculpt(g1.scene);

      const lod = new THREE.LOD();
      lod.name = `InteriorHeroLOD_${spec.id}`;
      lod.position.set(spec.pos[0], spec.pos[1], spec.pos[2]);
      lod.rotation.y = spec.rotY;
      lod.scale.setScalar(spec.scale);
      lod.addLevel(g0.scene, 0.0);
      lod.addLevel(g1.scene, spec.lodDist);
      interiorRoot.add(lod);

      extHighPolyMeshes.push(lod);
      gtaoExcludeMeshes.push(lod);
    } catch (e) {
      console.warn(`Interior hero sculpt LOD load failed (${spec.id}):`, e);
    }
  }
}

// === STEP 2: INSTANCED MUSEUM-GRADE SEATED ARCHIVOLTS (196) + BUTTRESS/TOWER NICHE SAINTS (75) — ONLY 11 DRAW CALLS! ===
let instancedArchNichesLoaded = false;
async function loadInstancedCathedralArchivoltsAndNiches() {
  if (!exteriorRoot || instancedArchNichesLoaded) return;
  instancedArchNichesLoaded = true;
  try {
    const resp = await fetch('./models/cathedral_instanced_slots.json');
    if (!resp.ok) return;
    const data = await resp.json();
    const archSlots = data.archivolts || [];
    const nicheSlots = data.niches || [];

    const extractFirstMesh = (gltf) => {
      let found = null;
      gltf.scene.traverse((o) => {
        if (!found && o.isMesh && o.geometry) found = o;
      });
      return found;
    };

    const makeStoneMat = (geo) => {
      const mat = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        roughness: 0.82,
        metalness: 0.0,
        envMapIntensity: 0.72,
        side: THREE.FrontSide,
        vertexColors: Boolean(geo.attributes && geo.attributes.color),
      });
      applyPhotorealShader(mat, 'hero_stone');
      return mat;
    };

    // 1. 196 Curved Portal Archivolt Seated Figures -> 3 dedicated sculpted Gothic seated prototypes (3 draw calls!)
    const archUrls = [
      './models/sculpts/archivolt_01_angel_prayer_lod0.glb',
      './models/sculpts/archivolt_02_prophet_scroll_lod0.glb',
      './models/sculpts/archivolt_03_angel_harp_lod0.glb',
    ];
    const archGltfs = await Promise.all(archUrls.map((u) => loadGLB(u)));
    const dummy = new THREE.Object3D();
    for (let k = 0; k < archGltfs.length; k++) {
      const src = extractFirstMesh(archGltfs[k]);
      if (!src) continue;
      const subset = archSlots.filter((_, idx) => idx % archGltfs.length === k);
      if (subset.length === 0) continue;
      const geo = src.geometry.clone();
      geo.computeBoundingBox();
      const meshH = Math.max(0.2, geo.boundingBox.max.y - geo.boundingBox.min.y);
      const inst = new THREE.InstancedMesh(geo, makeStoneMat(geo), subset.length);
      inst.name = `InstancedArchivolts_${k}`;
      inst.castShadow = false;
      inst.receiveShadow = true;
      inst.frustumCulled = false;
      for (let i = 0; i < subset.length; i++) {
        const s = subset[i];
        const sc = s.height / meshH;
        dummy.position.set(s.pos[0], s.pos[1], s.pos[2]);
        dummy.rotation.set(0, s.rotY, s.rotZ || 0, 'YXZ');
        dummy.scale.setScalar(sc);
        dummy.updateMatrix();
        inst.setMatrixAt(i, dummy.matrix);
      }
      inst.instanceMatrix.needsUpdate = true;
      exteriorRoot.add(inst);
      extHighPolyMeshes.push(inst);
      gtaoExcludeMeshes.push(inst);
    }

    // 2. 75 Standing Buttress & Tower Niche Saints -> 8 handcrafted cathedral stone saints (8 draw calls!)
    const nicheUrls = [
      './models/sculpts/west_main_04_elijah_lod1.glb',
      './models/sculpts/west_main_06_moses_lod1.glb',
      './models/sculpts/west_peter_01_peter_lod1.glb',
      './models/sculpts/west_peter_02_paul_lod1.glb',
      './models/sculpts/west_magi_01_caspar_lod1.glb',
      './models/sculpts/south_jamb_09_helena_lod1.glb',
      './models/sculpts/north_jamb_02_augustine_lod1.glb',
      './models/sculpts/north_jamb_07_gereon_lod1.glb',
    ];
    const nicheGltfs = await Promise.all(nicheUrls.map((u) => loadGLB(u)));
    for (let k = 0; k < nicheGltfs.length; k++) {
      const src = extractFirstMesh(nicheGltfs[k]);
      if (!src) continue;
      const subset = nicheSlots.filter((_, idx) => idx % nicheGltfs.length === k);
      if (subset.length === 0) continue;
      const geo = src.geometry.clone();
      geo.computeBoundingBox();
      const meshH = Math.max(0.2, geo.boundingBox.max.y - geo.boundingBox.min.y);
      const inst = new THREE.InstancedMesh(geo, makeStoneMat(geo), subset.length);
      inst.name = `InstancedNiches_${k}`;
      inst.castShadow = false;
      inst.receiveShadow = true;
      inst.frustumCulled = false;
      for (let i = 0; i < subset.length; i++) {
        const s = subset[i];
        const sc = s.height / meshH;
        dummy.position.set(s.pos[0], s.pos[1], s.pos[2]);
        dummy.rotation.set(0, s.rotY, 0);
        dummy.scale.setScalar(sc);
        dummy.updateMatrix();
        inst.setMatrixAt(i, dummy.matrix);
      }
      inst.instanceMatrix.needsUpdate = true;
      exteriorRoot.add(inst);
      extHighPolyMeshes.push(inst);
      gtaoExcludeMeshes.push(inst);
    }
  } catch (e) {
    console.warn('Instanced cathedral archivolts/niches load failed:', e);
  }
}

// === BOOTSTRAP (Pure Standalone 1:1 Cologne Cathedral + UE5-Style Cinematic Real-Time Renderer — ZERO Cityscape!) ===
async function init() {
  try {
    setExteriorPresetLighting('sunset');
    flyToExteriorPreset('hero', true);
    rebuildLabelNodes('exterior');

    loadingStatus.textContent = '正在加载纯净 1:1 科隆大教堂主体与仿 UE5 光影管线...';
    const extGltf = await loadGLB('./models/exterior.glb', (e) => {
      if (e.total > 0) progressBar.style.width = `${10 + Math.round((e.loaded / e.total) * 75)}%`;
    });
    exteriorRoot = extGltf.scene;
    enhanceLoadedModel(exteriorRoot, 'exterior');
    scene.add(exteriorRoot);
    renderer.shadowMap.needsUpdate = true;

    loadingStatus.textContent = '正在挂载 105 尊独立精雕、6 大真 3D 浮雕与 271 处拱券/壁龛像...';
    progressBar.style.width = '92%';
    // Load all 105 standalone hero sculptures + 6 true-3D reliefs + 271 instanced archivolt/niche statues asynchronously!
    loadHeroSculptLODs();
    loadInstancedCathedralArchivoltsAndNiches();

    applySunHour(currentSunHour, false);
    renderer.shadowMap.needsUpdate = true;

    progressBar.style.width = '100%';
    loadingStatus.textContent = '纯净 1:1 科隆大教堂（仿 UE5 影视级实时引擎）加载完成！';
    setTimeout(() => loadingOverlay.classList.add('fade-out'), 300);

    // Silently pre-load 1:1 Interior & Collision, then run staggered idle VRAM upload & shader pre-compile!
    const interiorPromise = ensureInteriorLoaded(true).catch((e) => console.warn('Background interior preload:', e));
    setTimeout(() => {
      interiorPromise.then(() => runBackgroundGpuWarmup());
    }, 1500);

    window.__cathedral = {
      switchMode,
      flyToExteriorPreset,
      teleportInterior,
      startAutoWalkInTour,
      setExteriorPresetLighting,
      applySunHour,
      setRainMode,
      setGTAO,
      ringBell: () => {
        bellSwingEnergy = 1.0;
        audioEngine.ringDickerPitter();
      },
    };

    animate();
  } catch (err) {
    console.error(err);
    loadingStatus.textContent = `加载模型失败: ${err.message}`;
  }
}

init();
