import{aL as gs,aH as vs,aM as ws,j as Lo,aN as ft,a1 as bs,al as xs,am as ys,a as Et,h as b,V as u,aO as Ie,aK as yt,aP as Ms,aQ as Bo,a0 as Kt,aR as Zt,D as Ue,l as $t,aS as Ss,G as Ro,I as lt,O as Jt,aT as Ps,aj as Ee,aU as Is,X as ne,aV as zo,J as De,ap as je,U as Qt,B as Ce,$ as Yo,Y as Ds,H as W,aW as Cs,aX as Go,aY as Ts,ae as V,aZ as eo,ao as ks}from"./three-core-BOXuFKHY.js";import{E as Es,R as As,G as Ho,U as Fs,S as Ws,O as Ls,a as No,b as Bs,D as Rs,c as zs}from"./three-addons-QnN5Zmyh.js";(function(){const s=document.createElement("link").relList;if(s&&s.supports&&s.supports("modulepreload"))return;for(const o of document.querySelectorAll('link[rel="modulepreload"]'))t(o);new MutationObserver(o=>{for(const l of o)if(l.type==="childList")for(const n of l.addedNodes)n.tagName==="LINK"&&n.rel==="modulepreload"&&t(n)}).observe(document,{childList:!0,subtree:!0});function r(o){const l={};return o.integrity&&(l.integrity=o.integrity),o.referrerPolicy&&(l.referrerPolicy=o.referrerPolicy),o.crossOrigin==="use-credentials"?l.credentials="include":o.crossOrigin==="anonymous"?l.credentials="omit":l.credentials="same-origin",l}function t(o){if(o.ep)return;o.ep=!0;const l=r(o);fetch(o.href,l)}})();class Ys{constructor(){this.ctx=null,this.enabled=!1,this.masterGain=null,this.windGain=null,this.rainGain=null,this.rainFilter=null,this.organGain=null,this.reverbNode=null,this.indoorBlend=0,this.isRaining=!1}_initContext(){if(this.ctx)return;const s=window.AudioContext||window.webkitAudioContext;this.ctx=new s,this.masterGain=this.ctx.createGain(),this.masterGain.gain.value=0,this.masterGain.connect(this.ctx.destination);const r=this.ctx.sampleRate,t=Math.floor(r*4.2),o=this.ctx.createBuffer(2,t,r);for(let I=0;I<2;I++){const j=o.getChannelData(I);for(let H=0;H<t;H++){const Ae=H/t,Fe=Math.pow(1-Ae,2.8)*(1-Math.exp(-H/(r*.03)));j[H]=(Math.random()*2-1)*Fe*.55}}this.reverbNode=this.ctx.createConvolver(),this.reverbNode.buffer=o;const l=this.ctx.createGain();l.gain.value=.65,this.reverbNode.connect(l),l.connect(this.masterGain);const n=r*4,i=this.ctx.createBuffer(1,n,r),d=i.getChannelData(0);let p=0,c=0,h=0;for(let I=0;I<n;I++){const j=Math.random()*2-1;p=.997*p+j*.029,c=.985*c+j*.032,h=.95*h+j*.048,d[I]=(p+c+h)*.35}const m=this.ctx.createBufferSource();m.buffer=i,m.loop=!0;const g=this.ctx.createBiquadFilter();g.type="bandpass",g.frequency.value=340,g.Q.value=.9;const y=this.ctx.createOscillator(),f=this.ctx.createGain();y.frequency.value=.11,f.gain.value=130,y.connect(f),f.connect(g.frequency),y.start(),this.windGain=this.ctx.createGain(),this.windGain.gain.value=.22,m.connect(g),g.connect(this.windGain),this.windGain.connect(this.masterGain),m.start();const v=this.ctx.createBuffer(1,r*3,r),C=v.getChannelData(0);for(let I=0;I<C.length;I++){const j=Math.random()*2-1,H=Math.random()<.0018?(Math.random()*2-1)*1.4:0;C[I]=j*.22+H}const P=this.ctx.createBufferSource();P.buffer=v,P.loop=!0,this.rainFilter=this.ctx.createBiquadFilter(),this.rainFilter.type="lowpass",this.rainFilter.frequency.value=3200,this.rainGain=this.ctx.createGain(),this.rainGain.gain.value=0,P.connect(this.rainFilter),this.rainFilter.connect(this.rainGain),this.rainGain.connect(this.masterGain),P.start(),this.organGain=this.ctx.createGain(),this.organGain.gain.value=0;const z=this.ctx.createBiquadFilter();z.type="lowpass",z.frequency.value=920,z.connect(this.organGain),this.organGain.connect(this.masterGain),this.organGain.connect(this.reverbNode),[{f:73.42,type:"triangle",g:.26},{f:110,type:"sine",g:.16},{f:146.83,type:"sawtooth",g:.06},{f:185,type:"triangle",g:.09},{f:220,type:"sine",g:.11},{f:293.66,type:"sine",g:.06}].forEach((I,j)=>{const H=this.ctx.createOscillator();H.type=I.type,H.frequency.value=I.f;const Ae=this.ctx.createOscillator(),Fe=this.ctx.createGain();Ae.frequency.value=.07+j*.023,Fe.gain.value=.28,Ae.connect(Fe),Fe.connect(H.frequency),Ae.start();const xt=this.ctx.createGain();xt.gain.value=I.g,H.connect(xt),xt.connect(z),H.start()})}toggle(){this._initContext(),this.ctx.state==="suspended"&&this.ctx.resume(),this.enabled=!this.enabled;const s=this.ctx.currentTime;return this.masterGain.gain.cancelScheduledValues(s),this.masterGain.gain.setTargetAtTime(this.enabled?.52:0,s,.35),this.setIndoorBlend(this.indoorBlend),this.enabled}setIndoorBlend(s){if(this.indoorBlend=Math.max(0,Math.min(1,s)),!this.ctx||!this.enabled)return;const r=this.ctx.currentTime;if(this.windGain.gain.setTargetAtTime(.24*(1-.85*this.indoorBlend),r,.35),this.organGain.gain.setTargetAtTime(.02+.36*this.indoorBlend,r,.45),this.rainGain&&this.rainFilter){const t=this.isRaining?.34*(1-.72*this.indoorBlend):0;this.rainGain.gain.setTargetAtTime(t,r,.35),this.rainFilter.frequency.setTargetAtTime(3400-2700*this.indoorBlend,r,.35)}}setRaining(s){this.isRaining=!!s,this.setIndoorBlend(this.indoorBlend)}ringDickerPitter(){this._initContext(),this.ctx.state==="suspended"&&this.ctx.resume(),this.enabled||(this.enabled=!0,this.masterGain.gain.setTargetAtTime(.55,this.ctx.currentTime,.08),this.setIndoorBlend(this.indoorBlend));const s=this.ctx.currentTime,r=130.81,t=[{ratio:.5,gain:.42,decay:7.5},{ratio:1,gain:.38,decay:6.2},{ratio:1.188,gain:.24,decay:4.8},{ratio:1.5,gain:.18,decay:4},{ratio:2,gain:.22,decay:3.4},{ratio:2.514,gain:.1,decay:2.2},{ratio:3.011,gain:.08,decay:1.7}],o=this.ctx.createGain();o.gain.value=.72,o.connect(this.masterGain),o.connect(this.reverbNode);for(const l of t){const n=this.ctx.createOscillator();n.type="sine",n.frequency.setValueAtTime(r*l.ratio,s);const i=this.ctx.createGain();i.gain.setValueAtTime(1e-4,s),i.gain.linearRampToValueAtTime(l.gain,s+.015),i.gain.exponentialRampToValueAtTime(1e-4,s+l.decay),n.connect(i),i.connect(o),n.start(s),n.stop(s+l.decay+.1)}setTimeout(()=>{try{o.disconnect()}catch{}},8500)}}const Gs=document.getElementById("canvas-container"),At=document.getElementById("loading-overlay"),Me=document.getElementById("progress-bar"),be=document.getElementById("loading-status"),Ft=document.getElementById("labels-layer"),Xe=document.getElementById("control-panel"),po=document.getElementById("panel-exterior"),uo=document.getElementById("panel-interior"),Wt=document.getElementById("btn-mode-exterior"),Lt=document.getElementById("btn-mode-interior"),Bt=document.getElementById("btn-toggle-rain"),Hs=document.getElementById("btn-ring-bell"),Ye=document.getElementById("btn-toggle-audio"),nt=document.getElementById("btn-toggle-ao"),mo=document.getElementById("btn-toggle-bloom"),ho=document.getElementById("btn-toggle-labels"),Uo=document.getElementById("btn-toggle-hud"),Rt=document.getElementById("btn-pointer-lock"),Ns=document.getElementById("btn-auto-walkin"),_o=document.getElementById("walk-speed"),Us=document.getElementById("walk-speed-val"),Oe=document.getElementById("sun-hour"),js=document.getElementById("sun-hour-val"),Os=document.getElementById("crosshair"),Mt=document.getElementById("toast"),fo=document.getElementById("tele-alt"),Vs=document.getElementById("tele-fps"),Xs=document.getElementById("tele-calls"),qs=document.getElementById("tele-tris"),qe=new Ys,x=new gs({antialias:!0,powerPreference:"high-performance"});x.setPixelRatio(Math.min(window.devicePixelRatio,1.35));x.setSize(window.innerWidth,window.innerHeight);const Ks=Math.min(16,x.capabilities.getMaxAnisotropy());x.toneMapping=vs;x.toneMappingExposure=1.02;x.shadowMap.enabled=!0;x.shadowMap.type=ws;x.shadowMap.autoUpdate=!1;x.shadowMap.needsUpdate=!0;x.outputColorSpace=Lo;Gs.appendChild(x.domElement);const A=new ft,_=new bs(46,window.innerWidth/window.innerHeight,1,2800),zt=x.getPixelRatio(),jo=new xs(Math.max(1,Math.floor(window.innerWidth*zt)),Math.max(1,Math.floor(window.innerHeight*zt)),{type:ys,samples:x.capabilities.isWebGL2?4:0});jo.texture.name="EffectComposer.msaaRT";const q=new Es(x,jo);q.setPixelRatio(zt);q.setSize(window.innerWidth,window.innerHeight);const Zs=new As(A,_);let Yt=0,Gt=0;const $s={enabled:!0,needsSwap:!1,clear:!1,setSize(){},render(e){Yt=e.info.render.calls,Gt=e.info.render.triangles}},Oo=Math.max(1,Math.floor(window.innerWidth)),Vo=Math.max(1,Math.floor(window.innerHeight)),Xo=Math.max(1,Math.floor(window.innerWidth*.5)),qo=Math.max(1,Math.floor(window.innerHeight*.5)),K=new Ho(A,_,Oo,Vo,void 0,{radius:1.05,distanceExponent:1.55,thickness:1.35,distanceFallOff:.94,scale:.96,samples:16,screenSpaceRadius:!1},{lumaPhi:12,depthPhi:3.2,normalPhi:6,radius:6,radiusExponent:2,rings:3,samples:12});K.blendIntensity=.62;K.output=Ho.OUTPUT.Default;const gt=new Fs(new Et(Xo,qo),.22,.46,1.18),Js={name:"FilmicGradeShader",uniforms:{tDiffuse:{value:null},uResolution:{value:new Et(window.innerWidth,window.innerHeight)},uVignette:{value:.11},uSharpen:{value:.24},uSunScreen:{value:new Et(.5,.5)},uSunColor:{value:new b(16758892)},uSunShaft:{value:0}},vertexShader:`
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,fragmentShader:`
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
  `},le=new Ws(Js),Qs=new Ls;q.addPass(Zs);q.addPass($s);q.addPass(K);q.addPass(gt);q.addPass(le);q.addPass(Qs);K.setSize(Oo,Vo);gt.setSize(Xo,qo);let re=!0,me=!0;function ea(){const e=new Bo(1450,36,24),s=new Ee({side:Is,depthWrite:!1,uniforms:{topColor:{value:new b(2183828)},midColor:{value:new b(7118804)},horizonColor:{value:new b(14412021)},bottomColor:{value:new b(5397094)},sunDir:{value:new u(-.65,.45,.6).normalize()},sunColor:{value:new b(16773582)},mieStrength:{value:.35},uTime:{value:0},uNightFactor:{value:0}},vertexShader:`
      varying vec3 vSkyDir;
      void main() {
        vSkyDir = position;
        // Center sky dome on active camera & clamp far-plane z so indoor camera.far=450m NEVER clips sky black!
        vec4 wp = vec4(position + cameraPosition, 1.0);
        vec4 clipPos = projectionMatrix * viewMatrix * wp;
        gl_Position = vec4(clipPos.xy, clipPos.w * 0.99999, clipPos.w);
      }
    `,fragmentShader:`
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
    `}),r=new ne(e,s);return r.frustumCulled=!1,r}const Q=ea();A.add(Q);const ta={color:{value:new b(13492462)},tDiffuse:{value:null},textureMatrix:{value:null},uTime:{value:0},uSunDir:{value:new u(-.65,.45,.6).normalize()},uSunColor:{value:new b(16773582)},uSkyHorizon:{value:new b(14412021)},uSkyTop:{value:new b(2183828)},uNightFactor:{value:0},uFogColor:{value:new b(14412021)},uFogDensity:{value:58e-5},uBoat0:{value:new yt(292,140,-1,48)},uBoat1:{value:new yt(428,-120,1,56)},uBoat2:{value:new yt(358,320,-1,40)}},oa={name:"RhineMirrorWaterShader",uniforms:ta,vertexShader:`
    uniform mat4 textureMatrix;
    varying vec4 vUv;
    varying vec3 vWorldPos;
    void main() {
      vec4 wp = modelMatrix * vec4(position, 1.0);
      vWorldPos = wp.xyz;
      vUv = textureMatrix * vec4(position, 1.0);
      gl_Position = projectionMatrix * viewMatrix * wp;
    }
  `,fragmentShader:`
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
  `},F=new No(new Ie(300,1160),{textureWidth:512,textureHeight:512,multisample:0,clipBias:.006,color:13492462,shader:oa});F.rotation.x=-Math.PI/2;F.position.set(365,-6.2,0);F.visible=!1;A.add(F);function sa(){const e=new zo(1280,72);e.rotateX(-Math.PI/2);const s=new Ee({transparent:!1,depthWrite:!0,uniforms:{uInnerColor:{value:new b(5393735)},uOuterColor:{value:new b(3815220)},uFogColor:{value:new b(14412021)},uNightFactor:{value:0}},vertexShader:`
      varying vec3 vWorldPos;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,fragmentShader:`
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
    `}),r=new ne(e,s);return r.position.set(0,-1.62,0),r.receiveShadow=!0,r}const Ht=sa();A.add(Ht);let Ko=0;F.onBeforeRender;F.onBeforeRender=function(){};const to=new Ms(x);to.compileEquirectangularShader();let he=null,it=null;const aa=new Bo(50,24,16);function ra(){const e=new ft;e.add(new ne(aa,Q.material));const s=Q.material.uniforms,r=s.uNightFactor.value,t=new b(5196096).lerp(s.horizonColor.value,.24).multiplyScalar(1-.72*r),o=new ne(new zo(46,24),new De({color:t,side:W}));o.rotation.x=-Math.PI/2,o.position.y=-3.5,e.add(o);const l=new ne(new Ie(36,70),new De({color:s.horizonColor.value.clone().lerp(new b(4879764),.45).multiplyScalar(1-.65*r),side:W}));l.rotation.x=-Math.PI/2,l.position.set(16,-3.2,0),e.add(l);const n=to.fromScene(e,.025);he&&he.dispose(),he=n}function la(){const e=new ft;e.background=new b(1446158);const s=(r,t,o,l,n=[0,0,0])=>{const i=new ne(new Ie(l[0],l[1]),new De({color:new b(r).multiplyScalar(t),side:W}));i.position.set(...o),i.rotation.set(...n),e.add(i)};s(2629915,.85,[0,14,0],[32,32],[Math.PI/2,0,0]),s(5391670,.75,[0,-11,0],[30,30],[-Math.PI/2,0,0]),s(10009052,1.35,[0,7.5,-13],[22,6],[0,0,0]),s(3829728,2,[-5,3,-13],[5,11],[0,0,0]),s(13911642,1.9,[5,3,-13],[5,11],[0,0,0]),s(16760426,2.3,[-6,3.5,13],[5,11],[0,Math.PI,0]),s(14168652,2.1,[0,4,13],[4,11],[0,Math.PI,0]),s(3040491,2,[6,3.5,13],[4,11],[0,Math.PI,0]),s(16765562,2.25,[13,3.5,0],[11,13],[0,-Math.PI/2,0]),s(16769202,1.85,[-13,4,0],[11,13],[0,Math.PI/2,0]),it=to.fromScene(e,.04)}la();const Z=new Kt,O=new Kt;A.add(Z);A.add(O);const te=new Zt(13953535,5392701,.85);Z.add(te);const X=new u(-.65,.45,.6).normalize(),M=new Ue(16773590,3.1);M.position.set(-145,130,125);M.castShadow=!0;M.shadow.mapSize.set(4096,4096);M.shadow.camera.near=20;M.shadow.camera.far=520;const vt=98;M.shadow.camera.left=-vt;M.shadow.camera.right=vt;M.shadow.camera.top=vt;M.shadow.camera.bottom=-vt;M.shadow.bias=-14e-5;M.shadow.normalBias=.024;M.shadow.radius=2;Z.add(M);Z.add(M.target);const go=new u(9999,9999,9999);let vo=-1;const wo=new u,ee=new u,ie=new u,St=new u,na=new u(0,1,0);function Zo(e=!1){let s=98,r=6.5;if(D==="exterior"){const i=_.position.distanceTo(B.target);i>68?(ee.set(0,35,0),s=98):(ee.copy(B.target),s=Math.max(20,Math.min(58,i*1.05)))}else S>.45?(ee.copy(_.position),s=48,r=14):(wo.set(0,0,-1).applyQuaternion(_.quaternion),ee.copy(_.position).addScaledVector(wo,12),s=36);if(M.shadow.normalBias=S>.45?.048:.024,!e&&Math.abs(s-vo)<=4&&ee.distanceTo(go)<=r)return;const t=2*s/4096;ie.crossVectors(na,X),ie.lengthSq()<1e-5?ie.set(1,0,0):ie.normalize(),St.crossVectors(X,ie).normalize();const o=Math.round(ee.dot(ie)/t)*t,l=Math.round(ee.dot(St)/t)*t,n=ee.dot(X);M.target.position.set(0,0,0).addScaledVector(ie,o).addScaledVector(St,l).addScaledVector(X,n),M.target.updateMatrixWorld(),M.position.copy(M.target.position).addScaledVector(X,220),M.updateMatrixWorld(),M.shadow.camera.left=-s,M.shadow.camera.right=s,M.shadow.camera.top=s,M.shadow.camera.bottom=-s,M.shadow.camera.updateProjectionMatrix(),go.copy(ee),vo=s,x.shadowMap.needsUpdate=!0}const Ve=new Ue(9222376,.58);Ve.position.set(130,65,-110);Z.add(Ve);const ue=new Ue(16765600,.42);ue.position.set(90,-45,-80);Z.add(ue);const Le=[],ia=[[-74,10,-20],[-74,10,20],[-54,105,0],[0,14,44],[64,14,0],[365,24,-22]];for(const[e,s,r]of ia){const t=new $t(16757852,0,210,1.25);t.position.set(e,s,r),Z.add(t),Le.push(t)}const $o=new Zt(15257512,1906452,.34);O.add($o);const ca=[{pos:[-42,15,0],color:16763774,baseInt:140,dist:76},{pos:[-2,22,6],color:16765586,baseInt:190,dist:88},{pos:[34.2,8,0],color:16761938,baseInt:180,dist:56},{pos:[4.2,14.5,-25],color:16762998,baseInt:120,dist:64},{pos:[30.5,8,17.5],color:16764800,baseInt:135,dist:48},{pos:[57,9,0],color:16763770,baseInt:145,dist:52},{pos:[-53,56.5,17],color:16764808,baseInt:110,dist:32}],tt=ca.map(e=>{const s=new $t(e.color,e.baseInt,e.dist,1.48);return s.position.set(...e.pos),O.add(s),{light:s,spec:e,baseInt:e.baseInt}});function Jo(e=.55+.45*S){const s=tt[5];if(!s)return;const r=s.light;D==="interior"&&a.level==="south_stair_stone"?(r.intensity=22,r.distance=14,r.decay=1.6,r.position.set(a.pos.x,a.pos.y+.65,a.pos.z)):(r.intensity=s.baseInt*e,r.distance=s.spec.dist,r.decay=1.48,r.position.set(...s.spec.pos))}const oo={uTime:{value:0},uOpacity:{value:.13}};function pa(){return new Ee({transparent:!0,depthWrite:!1,side:W,blending:je,uniforms:oo,vertexShader:`
      varying vec2 vUv;
      varying vec3 vWorldPos;
      void main() {
        vUv = uv;
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,fragmentShader:`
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
    `})}function da(){const e=new Kt,s=o=>{const l=document.createElement("canvas");l.width=256,l.height=256;const n=l.getContext("2d"),i=n.createRadialGradient(128,128,10,128,128,124);i.addColorStop(0,o[0]),i.addColorStop(.45,o[1]),i.addColorStop(1,"rgba(0,0,0,0)"),n.fillStyle=i,n.fillRect(0,0,256,256);const d=new Cs(l);return d.colorSpace=Lo,d},r=s(["rgba(255,205,115,0.28)","rgba(255,145,65,0.10)"]),t=s(["rgba(255,88,118,0.34)","rgba(72,138,255,0.16)"]);for(const o of[-33.5,-26,-18.5,-11,11,18.5]){const l=new ne(new Ie(8.2,10.8),new De({map:r,transparent:!0,depthWrite:!1,blending:je,opacity:.24}));l.rotation.x=-Math.PI/2,l.position.set(o,o>8?.58:.03,-4.6),e.add(l)}for(const[o,l,n]of[[-2.6,15.5,9],[0,16.5,11],[2.6,15.5,9]]){const i=new ne(new Ie(n,n*1.15),new De({map:t,transparent:!0,depthWrite:!1,blending:je,opacity:.3}));i.rotation.x=-Math.PI/2,i.position.set(o,.03,l),e.add(i)}return e}O.add(da());function ua(){const s=new Float32Array(1800),r=new Float32Array(600);for(let l=0;l<600;l++)s[l*3+0]=-52+Math.random()*98,s[l*3+1]=1.2+Math.random()*34,s[l*3+2]=(Math.random()-.5)*28,r[l]=Math.random()*Math.PI*2;const t=new Qt;t.setAttribute("position",new Ce(s,3)),t.setAttribute("aPhase",new Ce(r,1));const o=new Ee({transparent:!0,depthWrite:!1,blending:je,uniforms:{uTime:{value:0},uAlpha:{value:.36}},vertexShader:`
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
    `,fragmentShader:`
      uniform float uAlpha;
      varying float vTwinkle;
      void main() {
        float d = length(gl_PointCoord - vec2(0.5));
        float soft = smoothstep(0.5, 0.05, d);
        gl_FragColor = vec4(1.0, 0.90, 0.68, soft * vTwinkle * uAlpha);
      }
    `});return new Yo(t,o)}const wt=ua();O.add(wt);function ma(){const e=[];for(const l of[-1.9,-1.3,-.7,.7,1.3,1.9])e.push([30.9,3.84,-l]);for(const[l,n]of[[-11.5,-5.2],[-11.5,5.2],[5.2,-5.6],[5.2,5.6]])for(let i=-2;i<=2;i++)e.push([l+i*.24,1.46,-n]);for(const l of[-1.18,-.614,.614,1.18])e.push([.22,2.46,-l]);for(const l of[-1.12,-.582,.582,1.12])e.push([36.36,2.32,-(-18.8+l)]);for(const l of[-1.56,-.811,.811,1.56])e.push([-33.5+l,2.28,-20.91]);for(const l of[-1.75,-.91,.91,1.75])e.push([13.21,2.3,-(28.2+l)]);for(let l=0;l<7;l++){const n=-Math.PI*.5+(l+.5)*(Math.PI/7),i=-Math.sin(n),d=Math.cos(n),p=44.75+20.36*Math.cos(n),c=20.36*Math.sin(n);for(const h of[-.92,.92])e.push([p+i*h,2.21,-(c+d*h)])}const s=new Float32Array(e.length*3),r=new Float32Array(e.length);e.forEach((l,n)=>{s[n*3+0]=l[0],s[n*3+1]=l[1],s[n*3+2]=l[2],r[n]=n*1.37});const t=new Qt;t.setAttribute("position",new Ce(s,3)),t.setAttribute("aPhase",new Ce(r,1));const o=new Ee({transparent:!0,depthWrite:!1,blending:je,uniforms:{uTime:{value:0}},vertexShader:`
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
    `,fragmentShader:`
      varying float vFlicker;
      void main() {
        vec2 uv = gl_PointCoord - vec2(0.5);
        float d = length(vec2(uv.x * 1.35, uv.y));
        float core = smoothstep(0.45, 0.0, d);
        vec3 col = mix(vec3(1.0, 0.42, 0.08), vec3(1.0, 0.94, 0.72), core);
        gl_FragColor = vec4(col * 1.45, core * vFlicker);
      }
    `});return new Yo(t,o)}const so=ma();O.add(so);const ao=20,ro=new Ss(.42,1.45,3);ro.scale(2.8,1,.22);ro.rotateX(Math.PI/2);const ha=new Ro({color:16052715,roughness:.7}),ct=new lt(ro,ha,ao),_a=Array.from({length:ao},(e,s)=>({cx:s<12?-45+s%3*18:290+s%4*45,cy:s<12?78+s%5*14:26+s%4*10,cz:s<12?s%2===0?-12:12:-90+s%5*45,r:22+s%5*9,speed:(.14+s%4*.04)*(s%2===0?1:-1),phase:s*.95}));Z.add(ct);const Ke=new Jt;function fa(e){for(let s=0;s<ao;s++){const r=_a[s],t=r.phase+e*r.speed,o=r.cx+Math.cos(t)*r.r,l=r.cz+Math.sin(t)*r.r,n=r.cy+Math.sin(e*1.3+r.phase)*2.4;Ke.position.set(o,n,l),Ke.rotation.set(0,-t+(r.speed>0?0:Math.PI),Math.sin(e*7.5+r.phase)*.28),Ke.updateMatrix(),ct.setMatrixAt(s,Ke.matrix)}ct.instanceMatrix.needsUpdate=!0}const B=new Bs(_,x.domElement);B.enableDamping=!0;B.dampingFactor=.06;B.minDistance=2.6;B.maxDistance=760;B.maxPolarAngle=Math.PI*.495;const Qo=new Rs;Qo.setDecoderPath("./draco/");const es=new zs;es.setDRACOLoader(Qo);let D="exterior",E=null,Be=null,T=null,pt=[],dt=null;const ga=-290,va=-168,bo=.25;let xe=2048,ye=1808;function wa(e){return new Promise(s=>{const r=new Image;r.crossOrigin="anonymous",r.onload=()=>{xe=r.width,ye=r.height;const t=document.createElement("canvas");t.width=xe,t.height=ye;const o=t.getContext("2d",{willReadFrequently:!0});o.drawImage(r,0,0);const l=o.getImageData(0,0,xe,ye).data,n=new Uint8Array(xe*ye);for(let i=0,d=0;i<n.length;i++,d+=4)n[i]=l[d]>127?1:0;dt=n,s(!0)},r.onerror=()=>s(!1),r.src=e})}function ba(e,s,r=.34){if(!dt)return!1;const t=[[0,0],[r,0],[-r,0],[0,r],[0,-r],[r*.72,r*.72],[-r*.72,r*.72],[r*.72,-r*.72],[-r*.72,-r*.72]];for(let o=0;o<t.length;o++){const l=e+t[o][0],n=s+t[o][1],i=Math.floor((l-ga)/bo),d=Math.floor((-n-va)/bo);if(i<0||i>=xe||d<0||d>=ye)return!0;const p=ye-1-d;if(dt[p*xe+i])return!0}return!1}let Ze=null,Re=!0,ut="afternoon",Te=15.5,S=0,ge=null,ve=null,we=null,oe=0,xo=0;const ts=[],os=[],ss=[],Nt=[];let L=null,N=null;const a={pos:new u(-88,.45,0),level:"ground",stairTheta:Math.PI*.5,towerStoneTheta:-Math.PI*.5,towerSteelTheta:-Math.PI*.25,stairEntryDir:1,stairManualLookTimer:0,stairBlendT:1,stairEntryStartPos:new u,yaw:-Math.PI*.5,pitch:.2,targetYaw:-Math.PI*.5,targetPitch:.2,speed:5.5,eyeHeight:1.65,radius:.36,isPointerLocked:!1,isDragging:!1,lastPointerX:0,lastPointerY:0,keys:{forward:!1,backward:!1,left:!1,right:!1,sprint:!1}};let U=!1;const as=[],se=[],Ut=[],J=[],Pt=new Ps,xa={hero:{pos:[-210,98,178],target:[-6,66,0],fov:46},postcard:{pos:[545,34,155],target:[55,50,-8],fov:38},portal_main:{pos:[-96.5,11.2,4.5],target:[-64.5,13,0],fov:46},portal_magi:{pos:[-84.5,7.2,-11.5],target:[-64.5,8.8,-13.15],fov:46},portal_peter:{pos:[-84.5,7.2,15.2],target:[-64.5,8.8,13.15],fov:46},macro_madonna:{pos:[-72.2,4.45,-1.5],target:[-65,4.15,.9],fov:38},macro_peter:{pos:[-74.8,3.2,16.2],target:[-64.8,5.6,13.15],fov:44},portal_south:{pos:[-8.5,6.8,59.5],target:[0,9.2,37.2],fov:54},portal_north:{pos:[8.5,6.8,-59.5],target:[0,9.2,-37.2],fov:54},apse_ext:{pos:[118,28,-42],target:[48,22,0],fov:48},tower97:{pos:[-41,96.8,17],target:[260,18,-12],fov:54},west:{pos:[-204,58,10],target:[-53,84,0],fov:50},west_detail:{pos:[-110,26,2],target:[-64.5,38,0],fov:48},spire_top:{pos:[-114,150,74],target:[-28,132,4],fov:46},aerial:{pos:[-155,245,245],target:[75,18,0],fov:44}},ya={plaza_entry:{pos:[-88,.45,0],yaw:-Math.PI*.5,pitch:.2,label:"西大门外广场 · 走上台阶绕过圣母抱子中柱步入敞开的中央主门！"},portal:{pos:[-54,1.65,0],yaw:-Math.PI*.5,pitch:.15,label:"西主门内 · 左右双侧为卡拉拉大理石圣水盆，正望 100m 哥特中殿轴线！"},bavaria:{pos:[-26,1.65,9],yaw:Math.PI,pitch:.42,label:"🎨 南侧廊 · 1848年巴伐利亚五扇全套叙事彩窗（施洗约翰·三博士朝拜·哀悼基督·五旬节·圣司提反）"},nave:{pos:[-30,1.65,2.2],yaw:-Math.PI*.42,pitch:.28,label:"中殿 · 抬头可见北侧燕巢管风琴与 43.35m 哥特肋拱"},klarenaltar:{pos:[-33.5,1.65,-17.2],yaw:0,pitch:.14,label:"📜 北外侧廊 · 1350年《克拉拉祭坛》5.6m 宽12幅金箔双翼多联画，两侧紧邻哥特橡木三联忏悔室！"},pulpit_chris:{pos:[-12.2,1.65,-1.1],yaw:-Math.PI*.36,pitch:.2,label:"⛪ 1522年精雕哥特橡木布道坛（含螺旋木梯与尖塔回声华盖）与正中 1960年交叉厅青铜弥撒祭坛！"},crossing:{pos:[-4,1.65,0],yaw:-Math.PI*.5,pitch:.34,label:"十字交叉厅 · 正前方为 1960年弥撒祭坛与青铜读经台，仰望 43.35m 肋拱与唱诗班席"},richter:{pos:[0,1.65,-8],yaw:Math.PI,pitch:.34,label:"南耳堂 · 2007年格哈德·里希特像素彩窗（72种中世纪玻璃色 + 真实镜像对称列阵！）"},north_organ:{pos:[5.2,1.65,-28.2],yaw:-Math.PI*.5,pitch:.28,label:"🎹 北耳堂 · 上方为 1948年克莱斯悬挑主大管风琴（5300根音管），下方为 1520年安特卫普橡木浮雕《阿吉洛尔夫祭坛》！"},st_chris_murals:{pos:[8.5,1.65,11.6],yaw:-Math.PI*.62,pitch:.18,label:"🗿 1470年 3.8米高巨型《圣克里斯托弗背负幼年基督》石雕（持黄金十字圣球），左侧绵延 1340年唱诗班隔墙壁画！"},lady_chapel:{pos:[26.2,1.65,19],yaw:-Math.PI*.48,pitch:.1,label:"🖼️ 南圣母礼拜堂 · 正中为 1442年斯特凡·洛赫纳《城市守护神三联画》(Dombild)，左侧石柱前为 1290年《米兰圣母像》！"},apse_chapels:{pos:[54.5,1.65,-8.2],yaw:-Math.PI*.34,pitch:.02,label:"⚱️ 东端回廊七座放射礼拜堂 · 近赏 1261年大教堂奠基人霍赫施塔登青铜卧像墓与 1300年海因斯贝格科隆城墙塔楼墓！"},altar:{pos:[25.2,2.2,1.2],yaw:-Math.PI*.44,pitch:-.02,label:"✨ 1322年高祭坛 · 4.6m整块比利时黑大理石台面 + 白色卡拉拉大理石哥特壁龛（圣母加冕与十二使徒）！"},shrine:{pos:[35.4,2.75,1.6],yaw:-Math.PI*.38,pitch:.04,label:"👑 1:1 黄金三王圣龛（2.22×1.12×1.54m）· 三重石棺巴西利卡造型、蓝宝珐琅镶边、正立面三博士朝拜与两侧24先知使徒！"},gero:{pos:[11.8,1.65,-13.2],yaw:0,pitch:.26,level:"ground",label:"✝️ 北侧廊十字礼拜堂 · 公元970年盖罗橡木十字架（阿尔卑斯山以北最古大型受难像）与 1683年巴洛克24道金芒祭坛！"},spiral_entry:{pos:[-39.8,1.65,14.2],yaw:Math.PI,pitch:.12,level:"ground",label:"🌀 南侧廊螺旋石梯入口 · 向前步入哥特尖拱门即可沿 112 级螺旋石阶亲自盘旋登上 20.2m 三层拱廊！"},triforium:{pos:[-7.22,21.85,22],yaw:Math.PI*.88,pitch:.04,level:"triforium",label:"🏛️ 20.2m 高空三层拱廊 (Triforium) · 可自由沿回廊步行至里希特彩窗正下方阳台、平视燕巢管风琴与俯瞰 43m 中殿！"},south_tower_entry:{pos:[-46.3,-.85+1.65,29.2],yaw:0,pitch:.14,level:"ground",label:"🏰 南塔登顶入口 (Eingang Turmbesteigung) · 直行步上花岗岩台阶进门，可亲脚爬完 533 级石梯与镂空铁梯直上 97.25m！（按住 Shift 可快速攀登）"},bell_chamber:{pos:[-47.2,52.83,17],yaw:Math.PI*.5,pitch:.24,level:"bell_chamber",label:"🔔 南塔 53m 大钟室 · 可观 24 吨“厚彼得”青铜巨钟，或走回东南角石梯口左侧继续上爬至 70m 与 97.25m 塔顶！"},tower_steel_stair:{pos:[-48.2,71.45,21.65],yaw:Math.PI*.25,pitch:.3,level:"tower_transfer_70m",label:"⏫ 70m 八角露天镂空铁梯连廊 · 前行接入中央铁旋梯攀登第 387–533 级，穿出采光八角顶直上 97.25m 观景台！"},tower_platform:{pos:[-43.16,97.7,17],yaw:-Math.PI*.44,pitch:-.08,level:"tower_platform",label:"🗼 南塔 97.25m 露天观景台 · 用 WASD 可绕八角石栏 360° 步行，亦可经东侧尖拱门沿天桥与铁梯下楼返回！"},rhine_walk:{pos:[210.5,-2.55,38],yaw:-Math.PI*.3,pitch:.06,level:"ground",label:"东侧莱茵河畔步道 · 近观霍亨索伦桥、ICE高铁与莱茵河游船！"}},Ma=[{text:"北塔尖顶 · 157.38 m",pos:new u(-53,156.5,-17),skyline:!0},{text:"南塔观景台 · 97.25 m",pos:new u(-62.5,96.5,25),skyline:!0},{text:"中央铁塔 · 109.12 m",pos:new u(0,108.5,0),skyline:!0},{text:"中央主门 · 宽9.3m / 山墙28.8m（敞开可步入）",pos:new u(-67,14.5,0),minDist:34},{text:"圣母抱子中柱像 (Trumeau)",pos:new u(-65.7,3.05,0),maxDist:30,portalZone:"main"},{text:"左5+2像：外墙亚当·诺亚(方舟) / 斜框摩西(十诫)·大卫(竖琴)·以利亚·约阿希姆·施洗约翰",pos:new u(-67.2,5.2,-5.8),maxDist:30,portalZone:"main"},{text:"右5+2像：斜框约瑟(百合)·圣安娜·以利沙·所罗门·撒母耳 / 外墙亚伯拉罕·夏娃",pos:new u(-67.2,5.2,5.8),maxDist:30,portalZone:"main"},{text:"外侧四皇帝：君士坦丁·查理曼·亨利二世·圣斯蒂芬",pos:new u(-71,5.6,-8.6),maxDist:30,portalZone:"main"},{text:"四层楣心浮雕：堕落 → 方舟/十诫/金牛犊 → 报喜/诞生 → 论道/受洗",pos:new u(-64.8,13.8,0),maxDist:30,portalZone:"main"},{text:"山墙：基督坐像(Α·Ω书) · 四大先知 · 外缘八位天使",pos:new u(-66.5,22.8,0),maxDist:36,portalZone:"main"},{text:"左门·三王门：亚伯/示巴女王/三博士 · 上层三博士朝拜 / 下层见希律王",pos:new u(-66.2,9.8,-13.15),maxDist:30,portalZone:"magi"},{text:"右门·彼得门(1370帕勒工坊)：彼得钥匙·安德烈X十字·保罗剑·多马角尺·巴多罗买刀",pos:new u(-66.4,5.2,13.15),maxDist:30,portalZone:"peter"},{text:"彼得门楣心墙：彼得倒钉十字架 & 保罗殉道",pos:new u(-64.8,9.6,13.15),maxDist:30,portalZone:"peter"},{text:"南耳堂正门 (Südportal) · 受难楣心浮雕与门柱群像",pos:new u(0,12,39),maxDist:52},{text:"南塔登顶入口 (533级直上97.25m)",pos:new u(-46.3,3.2,27.6),maxDist:44},{text:"北耳堂正门 · 圣母加冕真 3D 浮雕 & 13 圣像",pos:new u(0,12.2,-38.8),maxDist:52},{text:"东端七座放射礼拜堂与飞扶壁群",pos:new u(64,22,0),skyline:!0}],Sa=[{text:"中殿四分肋架拱顶 · 43.35 m",pos:new u(-18,42.5,0)},{text:"1848年巴伐利亚五扇全套彩窗 (Bayernfenster)",pos:new u(-26,13.5,22.4)},{text:"1508年北侧廊五扇文艺复兴彩窗与《克拉拉祭坛》",pos:new u(-33.5,5.2,-21.2),maxDist:32},{text:"哥特橡木三联忏悔室 (Beichtstühle)",pos:new u(-25.8,3.8,-21.5),maxDist:26},{text:"燕巢管风琴 (Schwalbennestorgel)",pos:new u(-26,23,-5.8)},{text:"1522年精雕哥特橡木布道坛 (Kanzel)",pos:new u(-8.75,6.2,-5.45),maxDist:34},{text:"1960年交叉厅弥撒祭坛与青铜读经台",pos:new u(0,2.7,0),maxDist:28},{text:"2007年里希特南耳堂彩窗（72色镜像像素）",pos:new u(0,31,34.8)},{text:"1948年克莱斯北耳堂主大管风琴（5300音管）",pos:new u(12.2,16.5,-28.2),maxDist:45},{text:"1520年安特卫普橡木浮雕《阿吉洛尔夫祭坛》",pos:new u(13.5,5.4,-28.2),maxDist:28},{text:"1470年 3.8m巨型《圣克里斯托弗》石雕",pos:new u(13.45,5.8,14.35),maxDist:30},{text:"1340年南唱诗班隔墙壁画（圣母生平·三博士·圣菲利克斯）",pos:new u(26,4.4,7.6),maxDist:32},{text:"1340年北唱诗班隔墙壁画（圣彼得·教宗西尔维斯特·海伦娜）",pos:new u(26,4.4,-7.6),maxDist:32},{text:"1290年《米兰圣母像》(Mailänder Madonna)",pos:new u(29.75,4.8,16.45),maxDist:26},{text:"1442年斯特凡·洛赫纳《城市守护神三联画》(Dombild)",pos:new u(36.8,5,18.8),maxDist:32},{text:"1261年大教堂奠基人霍赫施塔登青铜卧像墓",pos:new u(60.56,2.5,-7.61),maxDist:24},{text:"1300年海因斯贝格大主教“科隆城墙塔楼墓”",pos:new u(55.69,2.5,-13.72),maxDist:24},{text:"公元970年盖罗十字架与1683巴洛克金芒祭坛",pos:new u(11.8,5.2,-19.2)},{text:"1308年哥特橡木唱诗班席 (Chorgestühl)",pos:new u(18,4.6,-5.4)},{text:"1322年黑白大理石高祭坛（圣母加冕+十二使徒）",pos:new u(30.5,4.9,-2.4)},{text:"1:1 黄金三王圣龛（2.22×1.12×1.54m）",pos:new u(39,5.2,0)},{text:"1865年米尔德《末日审判》西正立面大彩窗",pos:new u(-61,34,0),maxDist:75},{text:"1260年大教堂最古《旧约新约圣经窗》",pos:new u(67.2,11.2,0),maxDist:34},{text:"14世纪唱诗班高窗“四十八位君王” (Königsfenster)",pos:new u(50,34,0)},{text:"🌀 螺旋石梯入口 · 通往 20.2m 三层拱廊",pos:new u(-39.8,3.6,16.6),maxDist:28},{text:"🏰 南塔登顶入口 (1→533级直达97.25m)",pos:new u(-46.3,3.2,27.6),maxDist:38},{text:"🔔 24吨“厚彼得”圣彼得青铜大钟 (1923 · Ø3.22m)",pos:new u(-53,56.5,17),maxDist:24},{text:"🌀 53m 大钟室楼梯口（左进↑70m / 右进↓地面）",pos:new u(-46.3,53.5,22),maxDist:16},{text:"⏫ 70m 八角铁梯连廊 (第387→533级直达塔顶)",pos:new u(-50,71.5,20),maxDist:22}];let jt=[],rs="exterior";function lo(e){rs=e,Ft.innerHTML="",jt=(e==="exterior"?Ma:Sa).map(r=>{const t=document.createElement("div");return t.className="dim-pin",t.textContent=r.text,Ft.appendChild(t),{el:t,pos:r.pos,minDist:r.minDist??(r.maxDist?3.5:8.5),maxDist:r.maxDist??1/0,skyline:!!r.skyline,portalZone:r.portalZone||null}})}function w(e,s=3200){Mt.textContent=e,Mt.classList.remove("hidden"),clearTimeout(w._timer),w._timer=setTimeout(()=>Mt.classList.add("hidden"),s)}let ce=.85,ze=.58;const Pa={name:"RainPuddleMirrorShader",uniforms:{color:{value:new b(12110040)},tDiffuse:{value:null},textureMatrix:{value:null},uTime:{value:0},uNightFactor:{value:0}},vertexShader:`
    uniform mat4 textureMatrix;
    varying vec4 vUv;
    varying vec3 vWorldPos;
    void main() {
      vec4 wp = modelMatrix * vec4(position, 1.0);
      vWorldPos = wp.xyz;
      vUv = textureMatrix * vec4(position, 1.0);
      gl_Position = projectionMatrix * viewMatrix * wp;
    }
  `,fragmentShader:`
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
  `},R=new No(new Ie(375,310),{textureWidth:512,textureHeight:512,multisample:0,clipBias:.003,color:13951728,shader:Pa});R.rotation.x=-Math.PI/2;R.position.set(-52,-1.152,0);R.material.transparent=!0;R.material.depthWrite=!1;R.material.polygonOffset=!0;R.material.polygonOffsetFactor=-4;R.material.polygonOffsetUnits=-4;R.renderOrder=4;R.visible=!1;A.add(R);const Ia=R.onBeforeRender;R.onBeforeRender=function(e,s,r,t,o,l){if(!U||S>.94||Ko%2!==0)return;const n=T?T.visible:!1,i=Se.visible,d=O.visible,p=F.visible;T&&(T.visible=!1),Se.visible=!1,O.visible=!1,F.visible=!1;for(const c of se)c.visible=!1;Ia.call(this,e,s,r,t,o,l);for(const c of se)c.visible=!0;T&&(T.visible=n),Se.visible=i,O.visible=d,F.visible=p};const Ot={uTime:{value:0},uCamPos:{value:new u},uOpacity:{value:.36}};function Da(){const s=new Float32Array(13200),r=new Float32Array(2200*2*3),t=46,o=26;for(let d=0;d<2200;d++){const p=(Math.random()-.5)*t,c=Math.random()*o,h=(Math.random()-.5)*t,m=17.5+Math.random()*8.5,g=Math.random()*o;for(let y=0;y<2;y++){const f=(d*2+y)*3;s[f+0]=p,s[f+1]=c,s[f+2]=h,r[f+0]=y,r[f+1]=m,r[f+2]=g}}const l=new Qt;l.setAttribute("position",new Ce(s,3)),l.setAttribute("aMeta",new Ce(r,3));const n=new Ee({transparent:!0,depthWrite:!1,uniforms:Ot,vertexShader:`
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
    `,fragmentShader:`
      uniform float uOpacity;
      varying float vAlpha;
      void main() {
        if (vAlpha < 0.02) discard;
        gl_FragColor = vec4(0.78, 0.86, 0.96, vAlpha * uOpacity);
      }
    `}),i=new Ds(l,n);return i.frustumCulled=!1,i.visible=!1,i.renderOrder=12,i}const Se=Da();A.add(Se);const Ca=new u(0,6,38),Ta=K.overrideVisibility.bind(K);K.overrideVisibility=function(){Ta();const e=this._visibilityCache,s=r=>{r&&(e.has(r)||e.set(r,r.visible),r.visible=!1)};if(s(Q),s(F),s(R),s(Se),s(wt),s(so),_.position.distanceTo(ns)>36&&_.position.distanceTo(Ca)>36)for(const r of se)s(r);S>.55&&s(Be);for(const r of J)s(r)};function ls(e){U=!!e,Bt.classList.toggle("active",U),Bt.textContent=U?"🌧️ 雨天镜面·开":"🌧️ 雨天积水",R.visible=U,Se.visible=U;for(const s of as)U?(s.mat.roughness=.22,s.mat.envMapIntensity=1.9,s.mat.color.copy(s.origColor).multiplyScalar(.62)):(s.mat.roughness=s.origRoughness,s.mat.envMapIntensity=s.origEnvInt,s.mat.color.copy(s.origColor));qe.setRaining(U),ke(Te,!0),w(U?"🌧️ 已开启科隆雨天与镜面积水倒影（配合 🌙 夜景或门外广场视角更具大片质感！）":"☀️ 已恢复晴朗天气（镜面积水渲染已完全关闭）",3800)}function ke(e,s=!0){Te=e;const r=Math.floor(e),t=Math.round((e-r)*60);js.textContent=`${String(r).padStart(2,"0")}:${String(t).padStart(2,"0")}`,Oe.value=e;const o=Math.max(0,Math.min(1,(e-6.5)/13)),l=e>=19.75,n=l?.12:Math.max(.06,Math.sin(o*Math.PI)*.92),i=Math.PI*(.12+o*.86),d=new u(Math.cos(i)*Math.cos(n),Math.sin(n),Math.sin(i)*Math.cos(n)).normalize(),p=Q.material.uniforms;p.sunDir.value.copy(d);let c=0;if(l)c=1,p.topColor.value.setHex(330004),p.midColor.value.setHex(791592),p.horizonColor.value.setHex(1581885),p.bottomColor.value.setHex(461071),p.sunColor.value.setHex(8956648),p.mieStrength.value=.12,M.color.setHex(8168156),M.intensity=.45,X.set(110,145,-110).normalize(),te.color.setHex(2965611),te.groundColor.setHex(1183758),ce=.45,ze=.14,te.intensity=ce,Ve.intensity=ze,Le.forEach(f=>{f.intensity=300,f.visible=!0});else{const f=Math.pow(1-Math.min(1,n/.58),2);c=Math.max(0,(f-.55)/.45)*.55,p.topColor.value.setHex(2053017).lerp(new b(1778764),f*.85),p.midColor.value.setHex(7053012).lerp(new b(10181224),f*.82),p.horizonColor.value.setHex(14412021).lerp(new b(15897430),f*.92),p.bottomColor.value.setHex(6712955).lerp(new b(3812659),f*.85),p.sunColor.value.setHex(16773583).lerp(new b(16751688),f),p.mieStrength.value=.3+f*.65,X.copy(d),M.color.setHex(16773588).lerp(new b(16748092),f*.88),M.intensity=2.95+f*.55,te.color.setHex(13953535).lerp(new b(16760460),f*.75),te.groundColor.setHex(5392701).lerp(new b(3220777),f*.7),ce=.88-f*.25,ze=.6-f*.28,te.intensity=ce,Ve.intensity=ze;const v=f>.55?(f-.55)*340:0;Le.forEach(C=>{C.intensity=v,C.visible=v>1})}if(U){const f=l?.45:.72;p.topColor.value.lerp(new b(l?594207:3885404),f),p.midColor.value.lerp(new b(l?1187122:6057344),f),p.horizonColor.value.lerp(new b(l?1714242:9017512),f),p.mieStrength.value*=.22,M.intensity*=l?.85:.42,ce*=l?1.05:.88,te.intensity=ce,l?Le.forEach(v=>{v.intensity*=.72}):Le.forEach(v=>{v.intensity=Math.max(v.intensity,180),v.visible=!0})}if(p.uNightFactor.value=c,R.material.uniforms.uNightFactor.value=c,ut==="mist"&&!l&&(p.topColor.value.lerp(new b(6126236),.55),p.midColor.value.lerp(new b(10269641),.62),p.horizonColor.value.lerp(new b(13819368),.72),M.intensity*=.78,p.mieStrength.value=.72),ue.position.set(-X.x*110,-48,-X.z*110),l)ue.color.setHex(3822212),ue.intensity=.22;else{const f=Math.pow(1-Math.min(1,n/.58),2);ue.color.setHex(16769208).lerp(new b(16752212),f*.85),ue.intensity=.48+f*.34}Ht.material.uniforms.uFogColor.value.copy(p.horizonColor.value),Ht.material.uniforms.uNightFactor.value=c,le.uniforms.uSunColor.value.copy(p.sunColor.value),Zo(!0),F.userData._hasRendered=!1;const h=F.material.uniforms;h.uSunDir.value.copy(d),h.uSunColor.value.copy(p.sunColor.value),h.uSkyHorizon.value.copy(p.horizonColor.value),h.uSkyTop.value.copy(p.topColor.value),h.uNightFactor.value=c;const m=l?2.1:n<.26?.55:.08;for(const f of Nt)f.emissiveIntensity=m;const g=l?2.3:c>.1?c*1.4:.06;for(const f of os)f.emissiveIntensity=g;const y=l?2.8:c>.1?c*1.8:.18;for(const f of ss)f.emissiveIntensity=y;s&&(ra(),S<.5&&(A.environment=he.texture)),bt(!0)}function Vt(e){ut=e,document.querySelectorAll(".light-btn").forEach(r=>{r.classList.toggle("active",r.dataset.time===e)}),ke({morning:8.5,mist:7.75,afternoon:15.5,sunset:17.85,night:20.5}[e]??17.85,!0)}const yo=new b,ka=new b(2235417),$e=new b,ns=new u(-64.5,4,0);function Xt(){if(D==="exterior"){if(E&&(E.visible=!0),T){const l=_.position.distanceTo(ns),n=l<135;if(T.visible=n,n){const i=l<48;for(const d of Ut)d.visible=i}}return}T&&(T.visible=!0);const e=a.level==="bell_chamber"||a.level==="tower_platform"||a.level==="south_stair_stone"||a.level==="tower_transfer_70m"||a.level==="south_stair_steel",s=-Math.sin(a.yaw),r=a.pos.x>-98&&a.pos.x<=-61&&Math.abs(a.pos.z)<22&&s>.1,t=S>.02||e||r;for(const l of Ut)l.visible=t;if(e){E&&(E.visible=!0);return}const o=S>.85&&(a.pos.x>-48&&s>.25||a.pos.x>-34&&Math.abs(a.pos.z)>13.5||a.pos.x>46.5);E&&(E.visible=!o)}function mt(e,s){return e>=-64.6&&e<=-61.5&&Math.abs(s)<=3.25||e>=-61.8&&e<=44.75&&Math.abs(s)<=22.6||e>=-15.4&&e<=15.4&&Math.abs(s)<=35.6||e>=44.75&&Math.hypot(e-44.75,s)<=22.8}function Ea(e,s,r=.36){const t=Math.abs(s);if(s>22&&s<28.5&&Math.abs(e- -46.3)<.85)return!1;if(e>=-65-r&&e<=-41+r&&t>=3.15-r&&t<=28.4+r||e>=-41.5-r&&e<=44.75+r&&t<=24.4+r)return!0;if(t>=24-r&&t<=29+r){for(const o of[-37.25,-29.75,-22.25,22.25,29.75,37.25,44.75])if(Math.abs(e-o)<=1.35+r)return!0}if(Math.abs(e)<=16.6+r&&t<=38.2+r)return!0;if(t>=37.5-r&&t<=43.3+r){for(const o of[-15.5,-7.4,7.4,15.5])if(Math.abs(e-o)<=1.45+r)return!0}return e>=44&&Math.hypot(e-44.75,s)<=26.2+r}function bt(e=!1){let s=0;if(D==="interior")if(a.level==="tower_platform"||a.level==="south_stair_steel"||a.level==="tower_transfer_70m")s=.08;else if(a.level==="bell_chamber")s=.38;else if(a.level==="south_stair_stone")s=.72;else if(a.level==="triforium"||a.level==="spiral_stair")s=1;else{const i=a.pos.x,d=a.pos.z;mt(i,d)&&(s=Math.max(0,Math.min(1,(i- -64.6)/6.6)))}if(!e&&Math.abs(s-S)<.002){Xt();return}S=s,Xt(),Z.visible=!0,Q.visible=!0,ct.visible=!0,te.intensity=ce*(1-.68*S),Ve.intensity=ze*(1-.78*S);const r=S>=.45?it.texture:he.texture;A.environment!==r&&(A.environment=r),A.environmentIntensity=.74-S*.22,O.visible=D==="interior";const t=.55+.45*S;for(let i=0;i<tt.length;i++)tt[i].light.intensity=tt[i].baseInt*t;Jo(t),$o.intensity=.14+.18*S,oo.uOpacity.value=.04+.095*S,wt.material.uniforms.uAlpha.value=.36*S,yo.copy(Q.material.uniforms.horizonColor.value),$e.copy(yo).lerp(ka,S);const o=Te>=19.75?95e-5:58e-5,l=o+(.0022-o)*S;A.fog?(A.fog.color.copy($e),A.fog.density=l):A.fog=new Go($e.getHex(),l),F.material.uniforms.uFogColor.value.copy($e),F.material.uniforms.uFogDensity.value=l;const n=Te>=19.75?1.12:1.02;if(x.toneMappingExposure=n-S*.08,qe.setIndoorBlend(S),D==="interior"){const i=S>=.5?"interior":"exterior";rs!==i&&lo(i)}}const Aa=`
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
`,Mo={ext_stone:{color:`
      float prTon = mix(0.87, 1.13, 0.62 * prMacro + 0.38 * prMed);
      float prRainCol = prNoise2(vec2(prWp.x * 0.48 + prWp.z * 0.37, prWp.y * 0.055));
      float prDrip = smoothstep(0.46, 0.80, prRainCol) * prVertWall;
      float prLedge = smoothstep(0.55, 0.92, prN.y) * smoothstep(0.35, 0.72, prMed);
      float prDamp = (1.0 - smoothstep(-1.2, 4.5, prWp.y)) * (0.72 + 0.28 * prMed);
      float prWind = smoothstep(62.0, 128.0, prWp.y);
      float prGrain = (0.60 * prDetail + 0.40 * prMicro - 0.5) * 0.09 * prClose;
      diffuseColor.rgb *= prTon * (1.0 - 0.16 * prDrip - 0.14 * prLedge - 0.18 * prDamp) * (1.0 + prGrain);
      diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(0.95, 0.99, 1.07) * 1.06, prWind * 0.42);
    `,rough:`
      float prDampR = (1.0 - smoothstep(-1.2, 3.0, prWp.y)) * (0.72 + 0.28 * prMed);
      float prLedgeR = smoothstep(0.55, 0.92, prN.y) * smoothstep(0.35, 0.72, prMed);
      roughnessFactor = clamp(roughnessFactor + (prMacro - 0.5) * 0.14 - 0.16 * prDampR + 0.06 * prLedgeR + (prMicro - 0.5) * 0.10 * prCloseR, 0.22, 0.98);
    `},hero_stone:{color:`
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
    `,rough:`
      // Porous antique limestone: soot-filled crevices & dusty ledges matte (0.95), rain-worn ridges subtly satin (0.74)
      float prHeroCloseR = 1.0 - smoothstep(1.5, 10.0, prDist);
      float prDustR = smoothstep(0.55, 0.92, prN.y) * 0.07;
      float prCavR = clamp(1.0 - dot(diffuseColor.rgb, vec3(0.333)) * 2.6, 0.0, 1.0) * 0.13;
      roughnessFactor = clamp(roughnessFactor + prDustR + prCavR + (prDetail - 0.5) * 0.10 + (prMicro - 0.5) * 0.09 * prHeroCloseR, 0.68, 0.97);
    `,normal:`
      vec3 prHeroBumpV = (viewMatrix * vec4(prPlazaBump, 0.0)).xyz;
      normal = normalize(normal + prHeroBumpV);
    `},int_stone:{color:`
      float prCloseS = 1.0 - smoothstep(2.0, 11.0, prDist);
      float prFloorAge = (1.0 - smoothstep(-0.4, 2.2, prWp.y)) * 0.11;
      float prVaultAge = smoothstep(32.0, 43.0, prWp.y) * 0.08;
      diffuseColor.rgb *= mix(0.92, 1.08, 0.58 * prMacro + 0.42 * prMed) * (1.0 - prFloorAge - prVaultAge)
        * (1.0 + (0.60 * prDetail + 0.40 * prMicro - 0.5) * 0.07 * prCloseS);
    `,rough:`
      float prFloorAgeR = (1.0 - smoothstep(-0.4, 2.2, prWp.y)) * 0.06;
      roughnessFactor = clamp(roughnessFactor + (prMed - 0.5) * 0.12 - prFloorAgeR + (prMicro - 0.5) * 0.09 * prCloseR, 0.24, 0.98);
    `},stair_stone:{color:`
      float prCloseSt = 1.0 - smoothstep(1.8, 10.5, prDist);
      diffuseColor.rgb *= mix(0.91, 1.09, 0.52 * prMacro + 0.48 * prMed)
        * (1.0 + (0.60 * prDetail + 0.40 * prMicro - 0.5) * 0.08 * prCloseSt);
    `,rough:`
      roughnessFactor = clamp(roughnessFactor + (prMed - 0.5) * 0.13 + (prMicro - 0.5) * 0.10 * prCloseR, 0.24, 0.98);
    `},plaza:{color:`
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
    `,rough:`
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
    `,normal:`
      vec3 prViewBump = (viewMatrix * vec4(prPlazaBump, 0.0)).xyz;
      normal = normalize(normal + prViewBump * (1.0 - smoothstep(18.0, 65.0, prDist)));
    `},steel:{color:`
      float prCloseM = 1.0 - smoothstep(1.5, 8.0, prDist);
      float prRust = smoothstep(0.56, 0.84, prMed) * 0.24;
      diffuseColor.rgb *= mix(0.88, 1.12, 0.50 * prMacro + 0.50 * prMed)
        * (1.0 + (prMicro - 0.5) * 0.08 * prCloseM);
      diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(1.22, 0.88, 0.68), prRust);
    `,rough:`
      float prRustR = smoothstep(0.56, 0.84, prMed) * 0.10;
      roughnessFactor = clamp(roughnessFactor + (prMed - 0.5) * 0.14 + prRustR + (prMicro - 0.5) * 0.09 * prCloseR, 0.18, 0.96);
    `},wood:{color:`
      float prCloseW = 1.0 - smoothstep(1.5, 9.0, prDist);
      diffuseColor.rgb *= mix(0.90, 1.10, 0.55 * prMacro + 0.45 * prMed)
        * (1.0 + (prDetail - 0.5) * 0.07 * prCloseW);
    `,rough:`
      roughnessFactor = clamp(roughnessFactor + (prMacro - 0.5) * 0.12 + (prMicro - 0.5) * 0.08 * prCloseR, 0.24, 0.96);
    `},gold:{color:`
      diffuseColor.rgb *= mix(0.92, 1.08, 0.55 * prMacro + 0.45 * prMed);
    `,rough:`
      // Kaplanyan / Toksvig geometric curvature Specular AA: widens GGX lobe on thin distant gilded
      // moldings, organ pipes & lattice bars so sub-pixel specular highlights NEVER strobe in HDR Bloom!
      vec3 prDndu = dFdx(vPrWorldNormal);
      vec3 prDndv = dFdy(vPrWorldNormal);
      float prSpecAA = clamp(sqrt(dot(prDndu, prDndu) + dot(prDndv, prDndv)) * 0.72, 0.0, 0.58);
      float prDistAA = smoothstep(8.0, 28.0, prDist) * 0.16;
      roughnessFactor = clamp(sqrt(roughnessFactor * roughnessFactor + prSpecAA * prSpecAA) + prDistAA, 0.34, 0.92);
    `,postLight:`
      // Soft metallic HDR highlight shoulder (< 1.28 linear) preserves gleaming warm gold while preventing Bloom firefly flashing!
      float prGoldLum = dot(outgoingLight, vec3(0.2126, 0.7152, 0.0722));
      if (prGoldLum > 0.96) {
        float prExcess = prGoldLum - 0.96;
        float prTarget = 0.96 + 0.30 * (prExcess / (1.0 + prExcess));
        outgoingLight *= (prTarget / prGoldLum);
      }
    `},city:{color:`
      float prCloseC = 1.0 - smoothstep(4.0, 18.0, prDist);
      diffuseColor.rgb *= mix(0.90, 1.10, 0.60 * prMacro + 0.40 * prMed)
        * (1.0 + (prDetail - 0.5) * 0.05 * prCloseC);
    `,rough:`
      roughnessFactor = clamp(roughnessFactor + (prMacro - 0.5) * 0.10 + (prMicro - 0.5) * 0.06 * prCloseR, 0.22, 0.98);
    `}};function k(e,s){if(!e||!Mo[s]||e.userData._photorealApplied)return;e.userData._photorealApplied=s;const r=Mo[s];e.customProgramCacheKey=()=>`cathedral-pr-${s}`,e.onBeforeCompile=t=>{t.vertexShader=t.vertexShader.replace("void main() {",`varying vec3 vPrWorldPos;
varying vec3 vPrWorldNormal;
void main() {`).replace("#include <worldpos_vertex>",`#include <worldpos_vertex>
        vec4 prWp = modelMatrix * vec4(transformed, 1.0);
        vPrWorldPos = prWp.xyz;
        vPrWorldNormal = normalize(mat3(modelMatrix) * objectNormal);`);let o=t.fragmentShader.replace("void main() {",`varying vec3 vPrWorldPos;
varying vec3 vPrWorldNormal;
${Aa}
void main() {`).replace("#include <color_fragment>",`#include <color_fragment>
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
        ${r.color}`).replace("#include <roughnessmap_fragment>",`#include <roughnessmap_fragment>
        float prCloseR = 1.0 - smoothstep(1.5, 10.0, prDist);
        ${r.rough}`);r.normal&&(o=o.replace("#include <normal_fragment_maps>",`#include <normal_fragment_maps>
${r.normal}`)),r.postLight&&(o=o.replace("#include <opaque_fragment>",`${r.postLight}
#include <opaque_fragment>`)),t.fragmentShader=o},e.needsUpdate=!0}function So(e){if(e){for(const s of["map","normalMap","roughnessMap"])e[s]&&(e[s].dispose(),e[s]=null);e.color.setHex(16777215),e.roughness=.86,e.metalness=0,e.needsUpdate=!0,as.push({mat:e,origColor:e.color.clone(),origRoughness:e.roughness,origEnvInt:e.envMapIntensity}),k(e,"plaza")}}function is(e,s){const r=s==="interior"?pa():null;e.traverse(t=>{if(s==="cityscape"&&(t.name==="Anim_ICE_Train"&&(ge=t),t.name==="Anim_Regio_Train"&&(ve=t),t.name.startsWith("Anim_Rhine_Boat_")&&t.children.length>0)){const l=t.name.endsWith("_2")?1:t.name.endsWith("_3")?2:0,n=l===1?56:l===2?40:48;ts.push({obj:t,idx:l,length:n,baseX:t.position.x,baseY:t.position.y,dir:l===1?1:-1,speed:l===1?4.2:l===2?3.5:4.8})}if(!t.isMesh)return;const o=t.material;if(o){"transmission"in o&&o.transmission>0&&(o.transmission=0);for(const l of["map","normalMap","roughnessMap","metalnessMap","emissiveMap"])o[l]&&(o[l].anisotropy=Ks,o[l].needsUpdate=!0);if(s==="interior")if((t.name.includes("Choir_")||t.name.includes("HighAltar_")||t.name.includes("Shrine_")||t.name.includes("Richter")||t.name.includes("Volumetric_GodRays")||t.name.includes("Gold_Relics")||t.name.includes("Int_Art_")||t.name.includes("Int_Relief_")||t.name.includes("Int_Upper_Ironwork")||t.name.includes("Int_SpiralStair"))&&Ut.push(t),t.name.includes("Int_Relief_Shrine"))o.side=W,o.metalness=.84,o.roughness=.34,o.envMapIntensity=1.4,o.normalScale&&o.normalScale.set(1.65,1.65),t.castShadow=!1,t.receiveShadow=!0,k(o,"gold");else if(t.name.includes("Int_Relief_HighAltar"))o.side=W,o.metalness=.04,o.roughness=.32,o.envMapIntensity=1.15,o.normalScale&&o.normalScale.set(1.55,1.55),t.castShadow=!1,t.receiveShadow=!0;else if(t.name.includes("Int_Art_"))o.side=W,o.envMapIntensity=t.name.includes("ChoirScreen")?.55:1.35,o.emissiveIntensity=t.name.includes("ChoirScreen")?.22:.34,t.castShadow=!1,t.receiveShadow=!0;else if(t.name.includes("Choir_Apostle_Statues"))o.metalness=.55,o.roughness=.42,o.envMapIntensity=1.35,t.castShadow=!1,t.receiveShadow=!0,k(o,"gold");else if(t.name.includes("Volumetric_GodRays"))t.material=r,t.castShadow=!1,t.receiveShadow=!1,t.renderOrder=10,J.push(t);else if(t.name.includes("StainedGlass")){o.side=W;const l=t.name.includes("Richter"),n=t.name.includes("NorthAisle")||t.name.includes("BavariaSouth")||t.name.includes("ApseChapels")||t.name.includes("TranseptAisles")||t.name.includes("WestMilde")||t.name.includes("NorthTrBaudri");o.emissiveIntensity=l?1.75:n?1.28:1.14,o.roughness=.12,o.envMapIntensity=.65,t.castShadow=!1,t.receiveShadow=!1}else t.name.includes("HighAltar_BlackMarble")?(o.roughness=.14,o.metalness=.08,o.envMapIntensity=1.85,t.castShadow=!0,t.receiveShadow=!0):t.name.includes("HighAltar_CarraraSculpt")?(o.roughness=.28,o.metalness=.02,o.envMapIntensity=1.25,t.castShadow=!0,t.receiveShadow=!0):t.name.includes("Shrine_EnamelJewels")?(o.roughness=.14,o.metalness=.65,o.envMapIntensity=2.1,t.castShadow=!1,t.receiveShadow=!0):t.name.includes("Shrine_VitrineGlass")?(o.transparent=!0,o.color.setHex(9356508),o.opacity=.045,o.roughness=.02,o.metalness=.16,o.depthWrite=!1,o.side=W,o.envMapIntensity=2.4,t.castShadow=!1,t.receiveShadow=!1,t.renderOrder=8,J.push(t)):t.name.includes("Vault_Webbing")?(o.side=W,o.envMapIntensity=.65,o.roughness=Math.max(o.roughness??.85,.9),o.normalScale&&o.normalScale.set(.45,.45),t.castShadow=!1,t.receiveShadow=!0,k(o,"int_stone")):t.name.includes("Marble_Floor")?(o.roughness=.94,o.metalness=0,o.envMapIntensity=.42,o.normalScale&&o.normalScale.set(.3,.3),t.castShadow=!1,t.receiveShadow=!0):t.name.includes("Gold_Relics")?(o.metalness=.84,o.roughness=.36,o.envMapIntensity=1.25,t.castShadow=!0,t.receiveShadow=!0,k(o,"gold")):(o.envMapIntensity=.85,t.castShadow=!t.name.includes("Tracery")&&!t.name.includes("Canopies"),t.receiveShadow=!0,t.name.includes("SpiralStair_Steps")?k(o,"stair_stone"):t.name.includes("Oak_Furnishings")?k(o,"wood"):t.name.includes("Upper_Ironwork")?k(o,"steel"):(t.name.includes("Limestone_Piers_Walls")||t.name.includes("Gothic_Tracery_Trim")||t.name.includes("Vault_Ribs"))&&(o.roughness=Math.max(o.roughness??.84,.88),o.normalScale&&o.normalScale.set(.52,.52),k(o,"int_stone")));else if(s==="exterior"){if(t.name.includes("Ext_Hero_Sculpt")){t.visible=!1,t.castShadow=!1,t.receiveShadow=!1;return}const l=t.name.includes("Domplatte"),n=t.name.includes("StainedGlass")||t.name.includes("Richter"),i=t.name.includes("Statues")||t.name.includes("Canopies")||t.name.includes("Ext_Relief_");i&&se.push(t),t.castShadow=!l&&!n&&!i,t.receiveShadow=!0,o.envMapIntensity=l?.55:.95,t.name==="Ext_Bell_DickerPitter"?(we=t,o.color.setHex(9203781),o.metalness=.82,o.roughness=.34,o.envMapIntensity=1.95,t.castShadow=!0,t.receiveShadow=!0):t.name==="Ext_Belfry_Bronze"?(o.color.setHex(9203781),o.metalness=.82,o.roughness=.34,o.envMapIntensity=1.95,t.castShadow=!0,t.receiveShadow=!0):t.name==="Ext_Belfry_Wood"?(o.side=V,o.color.setHex(7099456),o.roughness=.78,o.metalness=.04,o.envMapIntensity=.62,t.castShadow=!0,t.receiveShadow=!0,k(o,"wood")):t.name==="Ext_TowerStair_Steps"?(o.side=V,o.roughness=.82,o.envMapIntensity=.72,t.castShadow=!0,t.receiveShadow=!0,k(o,"stair_stone")):t.name==="Ext_Tower_SteelDeck"?(o.side=V,o.metalness=.78,o.envMapIntensity=1.25,t.castShadow=!0,t.receiveShadow=!0,k(o,"steel")):t.name.includes("Ext_Relief_")?(o.side=W,o.roughness=.76,o.normalScale&&o.normalScale.set(1.7,1.7)):t.name.includes("Ext_Gothic_Statues")?(o.roughness=.78,o.envMapIntensity=.82,o.normalScale&&o.normalScale.set(1.15,1.15),k(o,"ext_stone")):t.name.includes("Ext_Hero_Sculpt")?(t.visible=!1,t.castShadow=!1,t.receiveShadow=!1,J.push(t)):t.name.includes("Ext_Gothic_Canopies")&&(o.roughness=.82,o.envMapIntensity=.8,o.normalScale&&o.normalScale.set(1.1,1.1),k(o,"ext_stone")),l&&So(o),n?(o.side=W,o.emissiveIntensity=.08,o.roughness=.08,o.envMapIntensity=1.6,Nt.includes(o)||Nt.push(o)):t.name.includes("Lead_Roofs")?(o.side=V,o.roughness=.62,o.metalness=.34,o.envMapIntensity=.85,o.normalScale&&o.normalScale.set(.5,.5)):t.name.includes("Crossing_Fleche")?(o.side=V,o.roughness=.48,o.metalness=.55,o.envMapIntensity=1.05,k(o,"steel")):t.name.includes("Ext_Masonry_Main")||t.name.includes("Ext_Gothic_Trim_Spires")?(o.side=V,o.envMapIntensity=.92,o.normalScale&&o.normalScale.set(.85,.85),k(o,"ext_stone")):t.name.includes("Bronze_Portals")?(o.color.setHex(5006946),o.roughness=.62,o.metalness=.34,o.envMapIntensity=.48,o.normalScale&&o.normalScale.set(.38,.38)):t.name.includes("Golden_Star")&&(o.envMapIntensity=2.2)}else if(s==="cityscape")if(t.name.includes("Rhine_Water"))t.visible=!1,t.castShadow=!1,t.receiveShadow=!1;else if(t.name.includes("Night_Windows")||t.name.includes("Windows"))os.push(o),t.castShadow=!1,t.receiveShadow=!1;else if(t.name.includes("LampGlobes"))ss.push(o),t.castShadow=!1,t.receiveShadow=!1;else if(t.name.includes("Landmarks_Glass"))o.side=W,o.transparent=!0,o.opacity=.72,o.envMapIntensity=1.8,t.castShadow=!1,t.receiveShadow=!0;else if(t.name.includes("Tree_Foliage"))o.alphaTest=.42,o.transparent=!1,o.depthWrite=!0,o.depthTest=!0,o.side=W,o.roughness=.72,o.envMapIntensity=.9,o.needsUpdate=!0,t.castShadow=!0,t.receiveShadow=!0,J.push(t);else if(t.name.includes("Park_Lawns"))o.color.multiplyScalar(.74),o.roughness=.9,t.castShadow=!1,t.receiveShadow=!0,k(o,"city");else{const l=t.name.includes("Terrain")||t.name.includes("Lawns");t.castShadow=!l&&!t.name.includes("OldTown"),t.receiveShadow=!0,o.envMapIntensity=.75,t.name.includes("Terrain")?So(o):t.name.includes("Hohenzollern_Steel")?k(o,"steel"):(t.name.includes("OldTown_Facades")||t.name.includes("Museum_Brick"))&&k(o,"city")}}})}const Fa="mx4s2orv";function $(e,s){const r=e.includes("?")?"&":"?",t=`${e}${r}v=${Fa}`;return new Promise((o,l)=>{es.load(t,o,s,l)})}async function cs(e=!1){if(!T)return Ze||(e||(At.classList.remove("fade-out"),Me.style.width="18%",be.textContent="正在加载 1:1 室内大殿模型、43.35m 肋拱与碰撞体..."),Ze=(async()=>{const[s,r]=await Promise.all([$("./models/interior.glb",t=>{!e&&t.total>0&&(Me.style.width=`${18+Math.round(t.loaded/t.total*70)}%`)}),$("./models/collision.glb"),wa("./models/collision_map.png")]);T=s.scene,is(T,"interior"),T.visible=!0,A.add(T),$a(),pt=[],r.scene.updateMatrixWorld(!0),r.scene.traverse(t=>{t.isMesh&&(t.material=new De({side:W}),t.visible=!1,pt.push(t))}),A.add(r.scene),x.shadowMap.needsUpdate=!0,e||(Me.style.width="100%",be.textContent="无缝内外漫游场景就绪！",setTimeout(()=>At.classList.add("fade-out"),240))})(),Ze)}function ht(e,s=!1){const r=xa[e];if(r){if(document.querySelectorAll("[data-ext-preset]").forEach(t=>{t.classList.toggle("active",t.dataset.extPreset===e)}),e==="tower97"?w("🔭 南塔 97.25 m 观景台视角 · 近观镂空四叶草石尖顶，远眺霍亨索伦桥与莱茵河！",3800):e==="postcard"?w("🌉 莱茵河东岸明信片视角 · 铁桥、莱茵河、ICE高铁与 157m 双塔同框！",3600):e==="portal_main"?w("🗿 中央主门（宽9.3m·山墙28.8m）· 圣母抱子中柱、旧约14圣像、外侧四皇帝、四层楣心浮雕与基督Α·Ω山墙！",4600):e==="portal_magi"?w("👑 左门·三王门 · 示巴女王、亚伯、约伯与三博士立像，楣心墙上层三博士朝拜 / 下层觐见希律王！",4400):e==="portal_peter"?w("🔑 右门·彼得门（1370–80帕勒工坊）· 十二使徒持标志物（彼得钥匙/安德烈X十字/保罗剑/多马角尺/巴多罗买刀）与彼得倒钉十字架！",4800):e==="west_detail"?w("📸 西立面花格近景 · 1:1 复刻双窗并列塔层、西大窗 12 辐玫瑰花窗、繁复镂空 Wimperg 与双层四叶草扶壁！",4400):e==="spire_top"?w("✨ 157m 塔顶十字花（Kreuzblume）与 109.12m 交叉厅铁塔 19 芒黄金伯利恒之星！",4200):e==="macro_madonna"?w("🗽 精雕近赏 · 圣母抱子中柱像与旧约左7像（支持滚轮继续推近至 2.6m 细看面容、胡须、深凹衣褶与诺亚方舟/摩西十诫/大卫竖琴）！",5e3):e==="macro_peter"?w("⚔️ 精雕近赏 · 彼得门使徒雕像群与外侧皇帝像（可滚轮推近细看天国双钥匙、X形斜十字架、长剑、建筑角尺与冠冕细刻）！",5e3):e==="portal_south"?w("🏛️ 南耳堂正门 (Südportal) · 13 尊独立精雕圣像、受难真 3D 高浮雕、哥特青铜大门与里希特彩窗！",5e3):e==="portal_north"?w("🏛️ 北耳堂正门 (Nordportal) · 全新原创《圣母加冕与科隆诸圣》真 3D 浮雕、4 大教父与 4 大科隆主保圣人！",5e3):e==="apse_ext"&&w("⛪ 东端七座放射礼拜堂与飞扶壁群 · 纯净大教堂哥特结构力学之美！",4400),F.userData._hasRendered=!1,s){_.fov=r.fov,_.updateProjectionMatrix(),_.position.set(...r.pos),B.target.set(...r.target),B.update(),L=null;return}L={startPos:_.position.clone(),endPos:new u(...r.pos),startTarget:B.target.clone(),endTarget:new u(...r.target),startFov:_.fov,endFov:r.fov,t:0,duration:1.15}}}const pe=-39.8,Po=19,Io=1.15,Ge=Math.PI*.5,ot=Math.PI*.5+10*Math.PI,de=-46.3,qt=23.55,Do=.82,_e=-Math.PI*.5,Y=28.5*Math.PI,He=38.75*Math.PI,It=-53,Dt=17,Co=1.24,fe=-Math.PI*.25,Ne=14*Math.PI,st=-47.18,at=22.67,Wa=-51.55,La=18.45;function To(){if(a.level==="tower_transfer_70m")return 386;if(a.level==="tower_platform")return 533;if(a.level==="south_stair_steel"){const e=Math.max(0,Math.min(1,(a.towerSteelTheta-fe)/(Ne-fe)));return Math.min(533,387+Math.round(e*146))}if(a.level==="south_stair_stone"){if(a.towerStoneTheta<=Y){const s=Math.max(0,Math.min(1,(a.towerStoneTheta-_e)/(Y-_e)));return Math.max(1,Math.round(1+s*290))}const e=Math.max(0,Math.min(1,(a.towerStoneTheta-Y)/(He-Y)));return Math.min(386,291+Math.round(e*95))}return 0}function Ba(e,s){if(Math.abs(e-pe)<=.56&&s>=7.11&&s<=17.1||e>=-40.35&&e<=-39.7&&s>=17&&s<=17.55||e>=-61&&e<=44.85&&(e<=-7.08||e>=7.08)&&Math.abs(Math.abs(s)-7.22)<=.11||e>=-61&&e<=-60.52&&Math.abs(s)<=7.33||Math.abs(Math.abs(e)-7.22)<=.11&&Math.abs(s)>=7.08&&Math.abs(s)<=34.55||Math.abs(e)<=7.33&&Math.abs(s)>=34.1&&Math.abs(s)<=34.55)return!0;if(e>=44.5){const r=e-44.75;let t=-1/0;for(let o=0;o<7;o++){const l=-Math.PI*.5+(o+.5)*(Math.PI/7),n=r*Math.cos(l)+s*Math.sin(l);n>t&&(t=n)}if(t>=6.95&&t<=7.15)return!0}return!1}function Ra(e,s){return e<-60.2||e>-45.75||s<10.9||s>23||e>-56.95&&e<-49.05&&s>12.05&&s<21.95?!1:e>=-46.9&&e<=-45.75&&s>=21&&s<=22.1?!0:!(Math.hypot(e-de,s-qt)<1.8)}function za(e,s){const r=Wa-st,t=La-at,o=r*r+t*t,l=((e-st)*r+(s-at)*t)/o,n=l*Math.sqrt(o);if(n<0||n>Math.sqrt(o)+.15)return!1;const i=st+l*r,d=at+l*t;return Math.hypot(e-i,s-d)<=.36}function Ya(e,s){if(e>=-51.2&&e<=-44.55&&Math.abs(s-17)<=.54||e>-44.55&&e<=-43.16&&Math.abs(s-17)<=.56)return!0;const r=Math.abs(e- -53),t=Math.abs(s-17),o=Math.max(r,t,(r+t)*Math.SQRT1_2);return o>=9.52&&o<=10}function no(e,s){if(a.level==="triforium")return 20.2;if(a.level==="bell_chamber")return 51.18;if(a.level==="tower_transfer_70m")return 69.8;if(a.level==="tower_platform")return 96.05;if(a.level==="south_stair_stone")return a.towerStoneTheta<=Y?Math.max(0,Math.min(1,(a.towerStoneTheta-_e)/(Y-_e)))*51.18:51.18+Math.max(0,Math.min(1,(a.towerStoneTheta-Y)/(He-Y)))*(69.8-51.18);if(a.level==="south_stair_steel")return 69.8+Math.max(0,Math.min(1,(a.towerSteelTheta-fe)/(Ne-fe)))*(96.05-69.8);if(a.level==="spiral_stair")return Math.max(0,Math.min(1,(a.stairTheta-Ge)/(ot-Ge)))*20.2;if(mt(e,s)){if(e>=26.2&&e<=47&&Math.abs(s)<=5.8)return .55+Math.max(0,Math.min(1,(e-26.2)/1.4))*.55;if(e>=7.6&&e<=51.8&&Math.abs(s)<=6.95)return Math.max(0,Math.min(1,(e-7.6)/1.4))*.55;if(Math.abs(e)<=3&&Math.abs(s)<=3.4){const l=Math.min(3-Math.abs(e),3.4-Math.abs(s));return Math.min(.36,Math.max(0,l/.72*.36))}return 0}if(e>=152)return-4.2;if(e>132)return-1.2-(e-132)/20*3;const r=Math.abs(s);if(e>=-76.18&&e<=-64.5&&r<=27.5)return-1.2+Math.max(0,Math.min(1,(e- -76.18)/4.34))*1.197;if(Math.abs(e)<=14.5&&r>=36.75&&r<=47.775)return-1.2+Math.max(0,Math.min(1,(47.775-r)/3.64))*1.197;const t=e>=-72.33&&e<=76.25&&r<=32.27,o=Math.abs(e)<=21&&r<=44.625;return t||o?e>=-47.55&&e<=-45.05&&s>=24.9&&s<=27.7?-.85+Math.max(0,Math.min(1,(27.7-s)/2.8))*.85:e>=-47.55&&e<=-45.05&&s>=22.2&&s<24.9?0:-.85:-1.2}function io(e){N=null;const s=ya[e];if(!s)return;document.querySelectorAll("[data-int-preset]").forEach(t=>{t.classList.toggle("active",t.dataset.intPreset===e)}),a.level=s.level||"ground";const r=no(s.pos[0],s.pos[2]);a.pos.set(s.pos[0],r+a.eyeHeight,s.pos[2]),a.yaw=s.yaw,a.pitch=s.pitch,a.targetYaw=s.yaw,a.targetPitch=s.pitch,a.level==="bell_chamber"&&oe<.35&&(oe=.42),F.userData._hasRendered=!1,ds(),bt(!0),s.label&&w(s.label,4200)}function ps(){D==="interior"&&(a.level="ground",document.querySelectorAll("[data-int-preset]").forEach(e=>{e.classList.toggle("active",e.dataset.intPreset==="plaza_entry")}),a.pos.set(-88,-1.2+a.eyeHeight,0),a.yaw=-Math.PI*.5,a.pitch=.24,a.targetYaw=-Math.PI*.5,a.targetPitch=.24,N={t:0,duration:9.8,startX:-88,endX:-46},w("🚶 正在以第一视角走上台阶，绕过圣母抱子中柱步入 9.3m 敞开中央主门！",4200))}function ds(){_.position.copy(a.pos);const e=new Ts(a.pitch,a.yaw,0,"YXZ");_.quaternion.setFromEuler(e)}function Je(e,s){const r=e.x+s.x,t=e.z+s.z;if(a.level==="triforium")return Ba(r,t);if(a.level==="bell_chamber")return Ra(r,t);if(a.level==="tower_transfer_70m")return za(r,t);if(a.level==="tower_platform")return Ya(r,t);if(dt)return!ba(r,t,a.radius);if(!mt(e.x,e.z)&&!mt(r,t)&&Ea(r,t,a.radius))return!1;if(pt.length===0)return!0;const o=s.length();if(o<1e-5)return!0;const l=s.clone().normalize(),n=no(e.x,e.z),i=new u(e.x,n+1.2,e.z);return Pt.set(i,l),Pt.far=o+a.radius,Pt.intersectObjects(pt,!1).length===0}function ae(e,s,r,t){a.level=e,a[s]=r,a.stairEntryStartPos.copy(a.pos),a.stairBlendT=0,a.stairManualLookTimer=0,a.stairEntryDir=t?1:-1}function Ct(e,s,r,t,o,l,n){a.stairManualLookTimer=Math.max(0,a.stairManualLookTimer-n);const i=(a.keys.forward?1:0)-(a.keys.backward?1:0),d=(a.keys.right?1:0)-(a.keys.left?1:0);let p=-Math.sin(a.yaw)*i+Math.cos(a.yaw)*d,c=-Math.cos(a.yaw)*i-Math.sin(a.yaw)*d;const h=Math.hypot(p,c);let m=0;h>1e-4&&(p/=h,c/=h,m=p*-Math.sin(e)+c*-Math.cos(e));let g=0;Math.abs(m)>=.15?g=Math.sign(m)*Math.min(1,Math.abs(m)*1.25):a.stairBlendT<1&&i>0&&d===0&&(g=a.stairEntryDir*.65);const y=a.speed/5.5,f=(a.keys.sprint?l:o)*y,v=g*f*n,C=e+v;return!(a.isDragging||a.stairManualLookTimer>0)&&v!==0&&i!==0&&Math.abs(m)>.35&&(a.yaw+=v,a.targetYaw+=v),{nextTh:C,dTh:v}}function Tt(e,s,r,t,o){a.stairBlendT=Math.min(1,a.stairBlendT+o/.28);const l=a.stairBlendT*a.stairBlendT*(3-2*a.stairBlendT),n=e+r*Math.cos(t),i=s-r*Math.sin(t);a.pos.x=a.stairEntryStartPos.x+(n-a.stairEntryStartPos.x)*l,a.pos.z=a.stairEntryStartPos.z+(i-a.stairEntryStartPos.z)*l}function Ga(e){if((a.keys.forward||a.keys.backward||a.keys.left||a.keys.right)&&N&&(N=null),N){N.t+=e/N.duration;const o=Math.min(1,N.t),l=o<.5?2*o*o:1-Math.pow(-2*o+2,2)/2;a.pos.x=N.startX+(N.endX-N.startX)*l,a.pos.z=2.35*Math.exp(-Math.pow((a.pos.x- -64.2)/9.2,2)),o<.32?a.pitch=.28-o/.32*.22:o<.65?a.pitch=.06:a.pitch=.06+(o-.65)/.35*.24,a.targetPitch=a.pitch,a.targetYaw=a.yaw,o>=1&&(N=null,document.querySelectorAll("[data-int-preset]").forEach(n=>{n.classList.toggle("active",n.dataset.intPreset==="portal")}),w("已步入 43.35m 高哥特中殿！现在可用 WASD 自由漫游全殿",3200))}else{const o=1-Math.exp(-26*e);if(a.yaw+=(a.targetYaw-a.yaw)*o,a.pitch+=(a.targetPitch-a.pitch)*o,a.level==="spiral_stair"){const{nextTh:l}=Ct(a.stairTheta,pe,Po,Io,2.35,5,e);a.stairTheta=l,a.stairBlendT>=.85&&l<Ge-.12?(a.level="ground",a.pos.set(pe,a.eyeHeight,16.5),w("已沿螺旋石梯回到南侧廊一楼地面",2400)):a.stairBlendT>=.85&&l>ot+.08?(a.level="triforium",a.pos.set(pe,20.2+a.eyeHeight,16.4),w("🏛️ 已登上 20.2m 高空三层拱廊通道！向前走即可俯瞰 43.35m 主殿与里希特彩窗！",3800)):Tt(pe,Po,Io,Math.max(Ge,Math.min(ot,l)),e)}else if(a.level==="south_stair_stone"){const l=a.towerStoneTheta,{nextTh:n}=Ct(l,de,qt,Do,2.45,5.8,e);a.towerStoneTheta=n,a.stairBlendT>=.85&&n<_e-.1?(a.level="ground",a.pos.set(de,-.85+a.eyeHeight,26.2),w("🏰 已沿第 1 级石阶走出南塔登顶入口（罗卡利广场）",2600)):a.stairBlendT>=.85&&(l<Y&&n>=Y||l>Y&&n<=Y)?(a.level="bell_chamber",a.pos.set(de,51.18+a.eyeHeight,21.05),oe<.35&&(oe=.42),w("🔔 第 291/533 级：已登上 53m 大钟室！可前去观礼 24 吨巨钟，或走回门洞右侧向上台阶继续上爬（左侧下楼）！",4200)):a.stairBlendT>=.85&&n>He+.08?(a.level="tower_transfer_70m",a.pos.set(-47.75,69.8+a.eyeHeight,22.12),w("⏫ 第 386/533 级：已步出石梯抵达 70m 高空连廊！前方接入八角顶镂空铁旋梯！",4200)):Tt(de,qt,Do,Math.max(_e,Math.min(He,n)),e)}else if(a.level==="south_stair_steel"){const l=a.towerSteelTheta,{nextTh:n}=Ct(l,It,Dt,Co,2.15,5.1,e);a.towerSteelTheta=n,a.stairBlendT>=.85&&n<fe-.1?(a.level="tower_transfer_70m",a.pos.set(-51.05,69.8+a.eyeHeight,18.92),w("⏫ 已回到 70m 高空钢格连廊（向东南可沿石梯下楼）",2800)):a.stairBlendT>=.85&&n>Ne+.08?(a.level="tower_platform",a.pos.set(-50.3,96.05+a.eyeHeight,17),w("🎉 第 533/533 级登顶！沿东侧天桥走出尖拱门即达 97.25m 露天观景台！",4800)):Tt(It,Dt,Co,Math.max(fe,Math.min(Ne,n)),e)}else{const l=new u(-Math.sin(a.yaw),0,-Math.cos(a.yaw)),n=new u(Math.cos(a.yaw),0,-Math.sin(a.yaw)),i=new u;if(a.keys.forward&&i.add(l),a.keys.backward&&i.sub(l),a.keys.right&&i.add(n),a.keys.left&&i.sub(n),i.lengthSq()>0){i.normalize();const d=a.keys.sprint?2.2:1,p=a.speed*d*e;i.multiplyScalar(p);const c=Math.max(1,Math.ceil(p/.14)),h=i.x/c,m=i.z/c,g=new u(h,0,m),y=new u(h,0,0),f=new u(0,0,m),v=new u,C=[Math.PI*.25,-Math.PI*.25,Math.PI*.42,-Math.PI*.42];for(let P=0;P<c;P++)if(Je(a.pos,g))a.pos.x+=h,a.pos.z+=m;else{let z=!1;if(Math.abs(h)>1e-5&&Je(a.pos,y)&&(a.pos.x+=h,z=!0),Math.abs(m)>1e-5&&Je(a.pos,f)&&(a.pos.z+=m,z=!0),!z&&Math.hypot(h,m)>1e-5)for(let G=0;G<C.length;G++){const I=Math.cos(C[G]),j=Math.sin(C[G]);if(v.set((h*I-m*j)*.85,0,(h*j+m*I)*.85),Je(a.pos,v)){a.pos.x+=v.x,a.pos.z+=v.z;break}}}a.level==="ground"&&Math.abs(a.pos.x-pe)<1.15&&a.pos.z>17.45&&a.pos.z<18.6?(ae("spiral_stair","stairTheta",Ge+.1,!0),w("🌀 已进入南塔螺旋石梯！按 W 朝面向方向上下楼（转头面朝下按 W 即可下楼），A/D 可侧步",3800)):a.level==="triforium"&&Math.abs(a.pos.x-pe)<.85&&a.pos.z>17?(ae("spiral_stair","stairTheta",ot-.28,!1),w("🌀 已进入三层拱廊下楼螺旋石梯！按 W 朝面向方向走下台阶，A/D 可侧步",3200)):a.level==="ground"&&Math.abs(a.pos.x-de)<1.1&&a.pos.z>23.7&&a.pos.z<25.25?(ae("south_stair_stone","towerStoneTheta",_e+.1,!0),w("🏰 已步入南塔 533 级石制螺旋梯！按 W 朝面向方向上下楼（转头面朝下按 W 即可下楼）",3800)):a.level==="bell_chamber"&&a.pos.x>=-46.98&&a.pos.x<=-45.65&&a.pos.z>21.85?a.pos.x<de?(ae("south_stair_stone","towerStoneTheta",Y+.28,!0),w("⬆️ 进入 53→70m 上段石梯（第 295/533 级），按 W 朝面向方向上下楼！",3600)):(ae("south_stair_stone","towerStoneTheta",Y-.32,!1),w("⬇️ 进入 53→0m 下段石梯（第 287/533 级），按 W 朝面向方向走下台阶！",3200)):a.level==="tower_transfer_70m"?Math.hypot(a.pos.x-st,a.pos.z-at)<.72?(ae("south_stair_stone","towerStoneTheta",He-.32,!1),w("⬇️ 回到 70→53m 石制螺旋梯（按 W 朝面向方向上下楼）",2800)):Math.hypot(a.pos.x-It,a.pos.z-Dt)<2.4&&(ae("south_stair_steel","towerSteelTheta",fe+.14,!0),w("⏫ 已踏上 70→97.25m 八角采光镂空铁旋梯！按 W 朝面向方向上下楼（A/D 可侧步）！",3600)):a.level==="tower_platform"&&a.pos.x<-50.85&&Math.abs(a.pos.z-17)<.85&&(ae("south_stair_steel","towerSteelTheta",Ne-.32,!1),w("⬇️ 已进入第 533 级八角铁旋梯！按 W 朝面向方向走下台阶！",3200)),a.pos.x=Math.max(-285,Math.min(212.5,a.pos.x)),a.pos.z=Math.max(-275,Math.min(155,a.pos.z))}}}const r=no(a.pos.x,a.pos.z)+a.eyeHeight,t=a.level==="spiral_stair"||a.level==="south_stair_stone"||a.level==="south_stair_steel";a.pos.y+=(r-a.pos.y)*Math.min(1,e*(t?24:11)),D==="interior"&&a.level==="south_stair_stone"&&Jo(),ds(),bt()}let Pe=!1;async function co(e){e!==D&&(Pe=!1,document.pointerLockElement&&document.exitPointerLock(),N=null,e==="interior"?(await cs(),ja(T),D="interior",F.userData._hasRendered=!1,E&&(E.visible=!0),T&&(T.visible=!0),Z.visible=!0,O.visible=!0,Q.visible=!0,B.enabled=!1,L=null,_.near=.15,_.far=2100,_.fov=64,_.updateProjectionMatrix(),Wt.classList.remove("active"),Lt.classList.add("active"),po.classList.add("hidden"),uo.classList.remove("hidden"),io("plaza_entry")):(D="exterior",_.near=1,_.far=2200,_.updateProjectionMatrix(),E&&(E.visible=!0),O.visible=!1,Z.visible=!0,Q.visible=!0,B.enabled=!0,Lt.classList.remove("active"),Wt.classList.add("active"),uo.classList.add("hidden"),po.classList.remove("hidden"),lo("exterior"),bt(!0),ht("hero",!0),F.userData._hasRendered=!1,w("已切换至室外 360° 全景观看模式")))}function _t(e){Xe.classList.toggle("collapsed",e),Uo.textContent=e?"👁️ 显示":"👁️ 隐藏"}function us(){if(D==="interior"&&document.pointerLockElement!==x.domElement)try{const e=x.domElement.requestPointerLock();e&&typeof e.catch=="function"&&e.catch(()=>{w("浏览器锁定冷却中，请 1 秒后再按 F 或双击画面",2200)})}catch{w("浏览器锁定冷却中，请 1 秒后再按 F 或双击画面",2200)}}function ms(){document.pointerLockElement===x.domElement?document.exitPointerLock():us()}window.addEventListener("keydown",e=>{const s=e.target;if(!(s instanceof HTMLTextAreaElement||s instanceof HTMLInputElement&&!["range","checkbox","radio","button"].includes(s.type)||s&&s.isContentEditable||e.ctrlKey||e.metaKey||e.altKey)){if(e.code==="KeyH"&&!e.repeat){e.preventDefault(),Pe=!1,_t(!Xe.classList.contains("collapsed"));return}if(D==="interior"){if(e.code==="KeyF"&&!e.repeat){e.preventDefault(),document.activeElement instanceof HTMLButtonElement&&document.activeElement.blur(),ms();return}switch(e.code){case"KeyW":case"ArrowUp":a.keys.forward=!0;break;case"KeyS":case"ArrowDown":a.keys.backward=!0;break;case"KeyA":case"ArrowLeft":a.keys.left=!0;break;case"KeyD":case"ArrowRight":a.keys.right=!0;break;case"ShiftLeft":case"ShiftRight":a.keys.sprint=!0;break}}}});window.addEventListener("keyup",e=>{switch(e.code){case"KeyW":case"ArrowUp":a.keys.forward=!1;break;case"KeyS":case"ArrowDown":a.keys.backward=!1;break;case"KeyA":case"ArrowLeft":a.keys.left=!1;break;case"KeyD":case"ArrowRight":a.keys.right=!1;break;case"ShiftLeft":case"ShiftRight":a.keys.sprint=!1;break}});function hs(){a.keys.forward=!1,a.keys.backward=!1,a.keys.left=!1,a.keys.right=!1,a.keys.sprint=!1,a.isDragging=!1}window.addEventListener("blur",hs);document.addEventListener("visibilitychange",()=>{document.hidden&&hs()});Rt.addEventListener("click",()=>{ms()});x.domElement.addEventListener("dblclick",()=>{D==="interior"&&!a.isPointerLocked&&us()});document.addEventListener("pointerlockchange",()=>{const e=document.pointerLockElement===x.domElement;a.isPointerLocked=e,e&&(a.isDragging=!1),Os.classList.toggle("hidden",!e),Rt.classList.toggle("active",e),Rt.textContent=e?"🔓 解锁沉浸漫游 [快捷键 F / ESC]":"🎯 锁屏沉浸漫游 [快捷键 F]",e?(Pe=!Xe.classList.contains("collapsed"),_t(!0),w("🎯 已锁定沉浸漫游：WASD 步行 · 鼠标环顾 · 按 F 或 ESC 解锁",2600)):(Pe&&D==="interior"&&_t(!1),Pe=!1,D==="interior"&&w("🔓 已解锁鼠标 · 按 F 或双击画面随时锁定 · 按 H 隐藏/显示面板",2800))});document.addEventListener("pointerlockerror",()=>{w("鼠标锁定请求未完成，请点击画面后再按 F 或双击画面",2400)});x.domElement.addEventListener("pointerdown",e=>{D==="interior"&&!a.isPointerLocked?(a.isDragging=!0,a.lastPointerX=e.clientX,a.lastPointerY=e.clientY):D==="exterior"&&(L=null)});window.addEventListener("pointerup",()=>{a.isDragging=!1});window.addEventListener("pointermove",e=>{if(D==="interior"){if(a.isPointerLocked)a.targetYaw-=e.movementX*.0022,a.targetPitch-=e.movementY*.0022,Math.abs(e.movementX)+Math.abs(e.movementY)>0&&(a.stairManualLookTimer=.55);else if(a.isDragging){const s=e.clientX-a.lastPointerX,r=e.clientY-a.lastPointerY;a.lastPointerX=e.clientX,a.lastPointerY=e.clientY,a.targetYaw+=s*.0038,a.targetPitch+=r*.0038,a.stairManualLookTimer=.55}else return;a.targetPitch=Math.max(-Math.PI*.46,Math.min(Math.PI*.48,a.targetPitch))}});Wt.addEventListener("click",()=>co("exterior"));Lt.addEventListener("click",()=>co("interior"));Ns.addEventListener("click",()=>ps());Bt.addEventListener("click",()=>ls(!U));Hs.addEventListener("click",()=>{qe.ringDickerPitter(),oe=1,Ye.classList.add("active"),Ye.textContent="🔊 空间音效",w("🔔 正在敲响科隆大教堂 24 吨“厚彼得”青铜大钟 (Dicker Pitter · C音 · 53m钟室内可观看真3D摆动！)",4e3)});Ye.addEventListener("click",()=>{const e=qe.toggle();Ye.classList.toggle("active",e),Ye.textContent=e?"🔊 空间音效":"🔇 空间音效",w(e?"🔊 已开启空间音效（室外莱茵河风 ↔ 步入大殿自动渐变管风琴）":"🔇 已静音",2800)});document.querySelectorAll("[data-ext-preset]").forEach(e=>{e.addEventListener("click",()=>ht(e.dataset.extPreset))});document.querySelectorAll("[data-time]").forEach(e=>{e.addEventListener("click",()=>Vt(e.dataset.time))});document.querySelectorAll("[data-int-preset]").forEach(e=>{e.addEventListener("click",()=>io(e.dataset.intPreset))});Oe.addEventListener("input",()=>{document.querySelectorAll(".light-btn").forEach(e=>e.classList.remove("active")),ke(parseFloat(Oe.value),!1)});Oe.addEventListener("change",()=>ke(parseFloat(Oe.value),!0));_o.addEventListener("input",()=>{a.speed=parseFloat(_o.value),Us.textContent=a.speed.toFixed(1)});document.querySelectorAll("[data-move]").forEach(e=>{const s=e.dataset.move,r=o=>{o.preventDefault(),a.keys[s]=!0},t=()=>{a.keys[s]=!1};e.addEventListener("pointerdown",r),e.addEventListener("pointerup",t),e.addEventListener("pointerleave",t),e.addEventListener("pointercancel",t)});function _s(e){me=!!e,K.enabled=me,nt&&nt.classList.toggle("active",me)}nt&&nt.addEventListener("click",()=>{_s(!me),w(me?"🌓 已开启半分辨率 GTAO 实时接触阴影":"已关闭实时 AO（最高帧率模式）",2e3)});mo.addEventListener("click",()=>{re=!re,gt.enabled=re,le.enabled=re,mo.classList.toggle("active",re),w(re?"已开启影院级 HDR 泛光与体积光影":"已切换为标准高效渲染模式",2e3)});ho.addEventListener("click",()=>{Re=!Re,ho.classList.toggle("active",Re),Ft.classList.toggle("hidden",!Re)});Uo.addEventListener("click",()=>{Pe=!1,_t(!Xe.classList.contains("collapsed"))});window.addEventListener("resize",()=>{const e=window.innerWidth,s=window.innerHeight,r=Math.min(window.devicePixelRatio,1.35),t=Math.max(1,Math.floor(e)),o=Math.max(1,Math.floor(s)),l=Math.max(1,Math.floor(e*.5)),n=Math.max(1,Math.floor(s*.5));_.aspect=e/s,_.updateProjectionMatrix(),x.setPixelRatio(r),x.setSize(e,s),q.setPixelRatio(r),q.setSize(e,s),K.setSize(t,o),gt.setSize(l,n),le.uniforms.uResolution.value.set(e,s)});const We=new u;function Ha(){if(!Re)return;if(D==="interior"&&(a.level==="south_stair_stone"||a.level==="spiral_stair")){for(const c of jt)c._vis!==!1&&(c.el.style.opacity="0",c._vis=!1);return}const e=window.innerWidth,s=window.innerHeight,r=Xe.classList.contains("collapsed"),o=!r&&e>860?e-320:e-40,l=!r&&e<=860?s-Math.min(s*.42,340)-24:s-30,n=D==="interior"&&a.level==="ground"&&_.position.x<95&&_.position.y<14;let i=null;D==="interior"&&_.position.x>-75&&_.position.x<-58&&_.position.y<14&&(i=Math.abs(_.position.z)<9?"main":_.position.z<0?"magi":"peter");const d=[];for(const c of jt){if(n&&c.skyline||i&&c.portalZone&&c.portalZone!==i){c._vis!==!1&&(c.el.style.opacity="0",c._vis=!1);continue}const h=_.position.distanceTo(c.pos);if(h<c.minDist||h>c.maxDist){c._vis!==!1&&(c.el.style.opacity="0",c._vis=!1);continue}if(We.copy(c.pos).project(_),We.z>1||We.z<-1){c._vis!==!1&&(c.el.style.opacity="0",c._vis=!1);continue}const m=(We.x*.5+.5)*e,g=(-We.y*.5+.5)*s;if(m<50||m>o||g<68||g>l){c._vis!==!1&&(c.el.style.opacity="0",c._vis=!1);continue}d.push({item:c,dist:h,sx:m,sy:g})}d.sort((c,h)=>c.dist-h.dist);const p=[];for(const c of d)if(p.some(m=>Math.abs(c.sx-m.sx)<155&&Math.abs(c.sy-m.sy)<30))c.item._vis!==!1&&(c.item.el.style.opacity="0",c.item._vis=!1);else{p.push(c),c.item._vis!==!0&&(c.item.el.style.opacity="1",c.item._vis=!0);const m=Math.round(c.sx),g=Math.round(c.sy);c.item._lx!==m&&(c.item.el.style.left=`${m}px`,c.item._lx=m),c.item._ly!==g&&(c.item.el.style.top=`${g}px`,c.item._ly=g)}}function Na(e,s){if(ge){const t=e*22%520;ge.position.x=580-t,ge.visible=ge.position.x>165&&ge.position.x<575}if(ve){const t=(e+11)*18%540;ve.position.x=160+t,ve.visible=ve.position.x>168&&ve.position.x<578}const r=F.material.uniforms;for(const t of ts){t.obj.position.z+=t.dir*t.speed*s,t.obj.position.z<-460&&(t.obj.position.z=460),t.obj.position.z>460&&(t.obj.position.z=-460),t.obj.position.y=t.baseY+Math.sin(e*1.4+t.baseX)*.08;const o=t.idx===0?"uBoat0":t.idx===1?"uBoat1":"uBoat2";r[o].value.set(t.obj.position.x,t.obj.position.z,t.dir,t.length)}}function Ua(){let e=_.near,s=_.far;if(D==="exterior"){const r=_.position.distanceTo(B.target);e=Math.max(.45,Math.min(1.6,r*.035)),s=2200}else{const r=a.level==="bell_chamber"||a.level==="tower_platform"||a.level==="south_stair_stone"||a.level==="tower_transfer_70m"||a.level==="south_stair_steel";e=a.level==="spiral_stair"||a.level==="south_stair_stone"||a.level==="south_stair_steel"||a.level==="triforium"?.14:.26,s=S>.85&&!r?450:2100}(Math.abs(_.near-e)/Math.max(.1,_.near)>.06||Math.abs(_.far-s)>20)&&(_.near=e,_.far=s,_.updateProjectionMatrix())}const ko=new ks;let kt=0,Qe=0,Eo=.95;function fs(){requestAnimationFrame(fs),Ko++;const e=Math.min(ko.getDelta(),.08),s=ko.elapsedTime;if(Q.material.uniforms.uTime.value=s,F.material.uniforms.uTime.value=s,oo.uTime.value=s,wt.material.uniforms.uTime.value=s,so.material.uniforms.uTime.value=s,U&&(R.material.uniforms.uTime.value=s,Ot.uTime.value=s,Ot.uCamPos.value.copy(_.position)),fa(s),Na(s,e),we&&oe>.002){xo+=e*1.95;const r=Math.sin(xo)*.72*oe;we.rotation.x=r,oe*=Math.exp(-e*.085)}else we&&Math.abs(we.rotation.x)>.001&&(we.rotation.x*=Math.exp(-e*2.5));if(D==="exterior"){if(L){L.t+=e/L.duration;const r=Math.min(1,L.t),t=1-Math.pow(1-r,3);_.position.lerpVectors(L.startPos,L.endPos,t),B.target.lerpVectors(L.startTarget,L.endTarget,t),_.fov=L.startFov+(L.endFov-L.startFov)*t,_.updateProjectionMatrix(),r>=1&&(L=null)}B.update(),Xt()}else Ga(e);if(Ua(),Zo(!1),me){let r=.68,t=.44;if(D==="exterior"){const o=_.position.distanceTo(B.target);r=Math.min(2.6,Math.max(.85,o*.016)),t=.56}else S<.45&&(r=.82,t=.52);K.blendIntensity=t,Math.abs(r-Eo)>.04&&(K.updateGtaoMaterial({radius:r}),Eo=r)}if(re&&S<.65&&Te<19.6&&!U){const t=new u(0,0,-1).applyQuaternion(_.quaternion).dot(X);if(t>.15){const o=_.position.clone().addScaledVector(X,600);o.project(_),le.uniforms.uSunScreen.value.set(o.x*.5+.5,o.y*.5+.5);const l=ut==="sunset"||ut==="mist"?1:.65;le.uniforms.uSunShaft.value=Math.min(1,(t-.15)/.65)*(1-S)*l*.68}else le.uniforms.uSunShaft.value=0}else le.uniforms.uSunShaft.value=0;if(re||me?q.render():(x.render(A,_),Yt=x.info.render.calls,Gt=x.info.render.triangles),Ha(),kt++,Qe+=e,Qe>=.35){const r=Math.round(kt/Qe);if(Vs.textContent=`${r} FPS`,D==="exterior")fo.textContent=`室外 · ${Math.max(0,_.position.y+1.2).toFixed(1)} m`;else{let t=S>=.5?"殿内":a.pos.x>135?"莱茵河畔":a.pos.x>-76.2?"门阶":"广场",o=S>=.5?_.position.y:_.position.y+(a.pos.x>145?4.2:1.2);a.level==="spiral_stair"?(t="螺旋石梯",o=_.position.y):a.level==="triforium"?(t="三层拱廊",o=_.position.y):a.level==="bell_chamber"?(t="53m大钟室",o=_.position.y+1.2):a.level==="south_stair_stone"?(t=`南塔石梯 · 第${To()}/533级`,o=_.position.y+1.2):a.level==="tower_transfer_70m"?(t="70m高空连廊 · 第386/533级",o=_.position.y+1.2):a.level==="south_stair_steel"?(t=`八角镂空铁梯 · 第${To()}/533级`,o=_.position.y+1.2):a.level==="tower_platform"&&(t="97.25m南塔平台 (533级登顶)",o=_.position.y+1.2),fo.textContent=`${t} · ${Math.max(0,o).toFixed(2)} m`}Xs.textContent=`${Yt}`,qs.textContent=`${(Gt/1e3).toFixed(1)}k`,kt=0,Qe=0}}function rt(e){if(!e)return[];const s=[],r=new Set;return e.traverse(t=>{if(!t.isMesh||!t.material)return;const o=Array.isArray(t.material)?t.material:[t.material];for(const l of o)for(const n of["map","normalMap","roughnessMap","metalnessMap","emissiveMap"]){const i=l[n];i&&!i.userData._gpuUploaded&&!r.has(i)&&(r.add(i),s.push(i))}}),s}function ja(e){for(const s of rt(e))x.initTexture(s),s.userData._gpuUploaded=!0}function Oa(e,s){const r=new ft;r.environment=he?he.texture:it?it.texture:null,r.fog=A.fog||new Go(14412021,58e-5);for(let l=0;l<e;l++)r.add(new Zt(13953535,5392701,.5));const t=new Ue(16773590,2);t.castShadow=!0,r.add(t);const o=new Ue(9222376,.5);o.castShadow=!1,r.add(o);for(let l=0;l<s;l++)r.add(new $t(16763774,1,60,1.4));return r}let Ao=!1;async function Va(){if(Ao)return;Ao=!0;const e=t=>new Promise(o=>setTimeout(o,t)),s=[...rt(T),...rt(E),...rt(Be)];for(let t=0;t<s.length;t+=2){for(let o=t;o<Math.min(s.length,t+2);o++){const l=s[o];l.userData._gpuUploaded||(x.initTexture(l),l.userData._gpuUploaded=!0)}await e(24)}const r=[[2,7,[T,E,Be]],[1,6,[E,Be,T]],[2,13,[T,E,Be]]];for(const[t,o,l]of r){const n=Oa(t,o);for(const i of l)if(i){try{await x.compileAsync(i,_,n)}catch(d){console.warn("Background shader compileAsync skipped:",d)}await e(40)}}}const Xa=[{id:"west_trumeau_madonna",lod0:"./models/sculpts/west_trumeau_madonna_lod0.glb",lod1:"./models/sculpts/west_trumeau_madonna_lod1.glb",pos:[-65.32,3.15,0],rotY:Math.PI,scale:.96,lodDist:26},{id:"west_main_02_john_baptist",lod0:"./models/sculpts/west_main_02_john_baptist_lod0.glb",lod1:"./models/sculpts/west_main_02_john_baptist_lod1.glb",pos:[-65.06,3.1,-3.58],rotY:Math.PI+.703,scale:.96,lodDist:24},{id:"west_main_03_joachim",lod0:"./models/sculpts/west_main_03_joachim_lod0.glb",lod1:"./models/sculpts/west_main_03_joachim_lod1.glb",pos:[-65.85,3.1,-4.25],rotY:Math.PI+.703,scale:.96,lodDist:24},{id:"west_main_04_elijah",lod0:"./models/sculpts/west_main_04_elijah_lod0.glb",lod1:"./models/sculpts/west_main_04_elijah_lod1.glb",pos:[-66.64,3.1,-4.92],rotY:Math.PI+.703,scale:.96,lodDist:24},{id:"west_main_05_david",lod0:"./models/sculpts/west_main_05_david_lod0.glb",lod1:"./models/sculpts/west_main_05_david_lod1.glb",pos:[-67.43,3.1,-5.59],rotY:Math.PI+.703,scale:.96,lodDist:24},{id:"west_main_06_moses",lod0:"./models/sculpts/west_main_06_moses_lod0.glb",lod1:"./models/sculpts/west_main_06_moses_lod1.glb",pos:[-68.22,3.1,-6.26],rotY:Math.PI+.703,scale:.96,lodDist:24},{id:"west_main_07_joseph",lod0:"./models/sculpts/west_main_07_joseph_lod0.glb",lod1:"./models/sculpts/west_main_07_joseph_lod1.glb",pos:[-65.06,3.1,3.58],rotY:Math.PI-.703,scale:.96,lodDist:24},{id:"west_main_08_anne",lod0:"./models/sculpts/west_main_08_anne_lod0.glb",lod1:"./models/sculpts/west_main_08_anne_lod1.glb",pos:[-65.85,3.1,4.25],rotY:Math.PI-.703,scale:.96,lodDist:24},{id:"west_main_09_elisha",lod0:"./models/sculpts/west_main_09_elisha_lod0.glb",lod1:"./models/sculpts/west_main_09_elisha_lod1.glb",pos:[-66.64,3.1,4.92],rotY:Math.PI-.703,scale:.96,lodDist:24},{id:"west_main_10_solomon",lod0:"./models/sculpts/west_main_10_solomon_lod0.glb",lod1:"./models/sculpts/west_main_10_solomon_lod1.glb",pos:[-67.43,3.1,5.59],rotY:Math.PI-.703,scale:.96,lodDist:24},{id:"west_main_11_samuel",lod0:"./models/sculpts/west_main_11_samuel_lod0.glb",lod1:"./models/sculpts/west_main_11_samuel_lod1.glb",pos:[-68.22,3.1,6.26],rotY:Math.PI-.703,scale:.96,lodDist:24},{id:"west_main_12_noah",lod0:"./models/sculpts/west_main_12_noah_lod0.glb",lod1:"./models/sculpts/west_main_12_noah_lod1.glb",pos:[-69.06,3.1,-6.88],rotY:-Math.PI*.5,scale:.96,lodDist:24},{id:"west_main_13_adam",lod0:"./models/sculpts/west_main_13_adam_lod0.glb",lod1:"./models/sculpts/west_main_13_adam_lod1.glb",pos:[-69.94,3.1,-6.88],rotY:-Math.PI*.5,scale:.96,lodDist:24},{id:"west_main_14_abraham",lod0:"./models/sculpts/west_main_14_abraham_lod0.glb",lod1:"./models/sculpts/west_main_14_abraham_lod1.glb",pos:[-69.06,3.1,6.88],rotY:Math.PI*.5,scale:.96,lodDist:24},{id:"west_main_15_eve",lod0:"./models/sculpts/west_main_15_eve_lod0.glb",lod1:"./models/sculpts/west_main_15_eve_lod1.glb",pos:[-69.94,3.1,6.88],rotY:Math.PI*.5,scale:.96,lodDist:24},{id:"west_main_16_constantine",lod0:"./models/sculpts/west_main_16_constantine_lod0.glb",lod1:"./models/sculpts/west_main_16_constantine_lod1.glb",pos:[-70.98,3.1,-7.95],rotY:Math.PI,scale:.98,lodDist:28},{id:"west_main_17_charlemagne",lod0:"./models/sculpts/west_main_17_charlemagne_lod0.glb",lod1:"./models/sculpts/west_main_17_charlemagne_lod1.glb",pos:[-70.98,3.1,-9.25],rotY:Math.PI,scale:.98,lodDist:28},{id:"west_main_18_henry2",lod0:"./models/sculpts/west_main_18_henry2_lod0.glb",lod1:"./models/sculpts/west_main_18_henry2_lod1.glb",pos:[-70.98,3.1,7.95],rotY:Math.PI,scale:.98,lodDist:28},{id:"west_main_19_stephen",lod0:"./models/sculpts/west_main_19_stephen_lod0.glb",lod1:"./models/sculpts/west_main_19_stephen_lod1.glb",pos:[-70.98,3.1,9.25],rotY:Math.PI,scale:.98,lodDist:28},{id:"west_peter_01_peter",lod0:"./models/sculpts/west_peter_01_peter_lod0.glb",lod1:"./models/sculpts/west_peter_01_peter_lod1.glb",pos:[-65.02,2.48,11.39],rotY:Math.PI+.544,scale:.98,lodDist:24},{id:"west_peter_02_paul",lod0:"./models/sculpts/west_peter_02_paul_lod0.glb",lod1:"./models/sculpts/west_peter_02_paul_lod1.glb",pos:[-65.02,2.48,14.91],rotY:Math.PI-.544,scale:.98,lodDist:24},{id:"west_peter_03_andrew",lod0:"./models/sculpts/west_peter_03_andrew_lod0.glb",lod1:"./models/sculpts/west_peter_03_andrew_lod1.glb",pos:[-65.83,2.48,10.9],rotY:Math.PI+.544,scale:.98,lodDist:24},{id:"west_peter_04_john",lod0:"./models/sculpts/west_peter_04_john_lod0.glb",lod1:"./models/sculpts/west_peter_04_john_lod1.glb",pos:[-66.64,2.48,10.41],rotY:Math.PI+.544,scale:.98,lodDist:24},{id:"west_peter_05_bartholomew",lod0:"./models/sculpts/west_peter_05_bartholomew_lod0.glb",lod1:"./models/sculpts/west_peter_05_bartholomew_lod1.glb",pos:[-65.83,2.48,15.4],rotY:Math.PI-.544,scale:.98,lodDist:24},{id:"west_peter_06_matthew",lod0:"./models/sculpts/west_peter_06_matthew_lod0.glb",lod1:"./models/sculpts/west_peter_06_matthew_lod1.glb",pos:[-66.64,2.48,15.89],rotY:Math.PI-.544,scale:.98,lodDist:24},{id:"west_peter_07_james",lod0:"./models/sculpts/west_peter_07_james_lod0.glb",lod1:"./models/sculpts/west_peter_07_james_lod1.glb",pos:[-68.42,2.48,10.07],rotY:-Math.PI*.5,scale:.98,lodDist:24},{id:"west_peter_08_thomas",lod0:"./models/sculpts/west_peter_08_thomas_lod0.glb",lod1:"./models/sculpts/west_peter_08_thomas_lod1.glb",pos:[-68.42,2.48,16.23],rotY:Math.PI*.5,scale:.98,lodDist:24},{id:"west_magi_01_caspar",lod0:"./models/sculpts/west_magi_01_caspar_lod0.glb",lod1:"./models/sculpts/west_magi_01_caspar_lod1.glb",pos:[-65.02,2.48,-14.91],rotY:Math.PI+.544,scale:.98,lodDist:24},{id:"west_magi_02_melchior",lod0:"./models/sculpts/west_magi_02_melchior_lod0.glb",lod1:"./models/sculpts/west_magi_02_melchior_lod1.glb",pos:[-65.83,2.48,-15.4],rotY:Math.PI+.544,scale:.98,lodDist:24},{id:"west_magi_03_sheba",lod0:"./models/sculpts/west_magi_03_sheba_lod0.glb",lod1:"./models/sculpts/west_magi_03_sheba_lod1.glb",pos:[-66.64,2.48,-15.89],rotY:Math.PI+.544,scale:.98,lodDist:24},{id:"west_magi_04_balthazar",lod0:"./models/sculpts/west_magi_04_balthazar_lod0.glb",lod1:"./models/sculpts/west_magi_04_balthazar_lod1.glb",pos:[-65.02,2.48,-11.39],rotY:Math.PI-.544,scale:.98,lodDist:24},{id:"west_magi_05_solomon",lod0:"./models/sculpts/west_magi_05_solomon_lod0.glb",lod1:"./models/sculpts/west_magi_05_solomon_lod1.glb",pos:[-65.83,2.48,-10.9],rotY:Math.PI-.544,scale:.98,lodDist:24},{id:"west_magi_06_isaiah",lod0:"./models/sculpts/west_magi_06_isaiah_lod0.glb",lod1:"./models/sculpts/west_magi_06_isaiah_lod1.glb",pos:[-66.64,2.48,-10.41],rotY:Math.PI-.544,scale:.98,lodDist:24},{id:"west_magi_07_abel",lod0:"./models/sculpts/west_magi_07_abel_lod0.glb",lod1:"./models/sculpts/west_magi_07_abel_lod1.glb",pos:[-68.42,2.48,-16.23],rotY:-Math.PI*.5,scale:.98,lodDist:24},{id:"west_magi_08_job",lod0:"./models/sculpts/west_magi_08_job_lod0.glb",lod1:"./models/sculpts/west_magi_08_job_lod1.glb",pos:[-68.42,2.48,-10.07],rotY:Math.PI*.5,scale:.98,lodDist:24},{id:"west_wimperg_01_christ",lod0:"./models/sculpts/west_wimperg_01_christ_lod0.glb",lod1:"./models/sculpts/west_wimperg_01_christ_lod1.glb",pos:[-69.08,21.3,0],rotY:Math.PI,scale:1,lodDist:44},{id:"west_wimperg_02_isaiah",lod0:"./models/sculpts/west_wimperg_02_isaiah_lod0.glb",lod1:"./models/sculpts/west_wimperg_02_isaiah_lod1.glb",pos:[-69.06,20.15,1.82],rotY:Math.PI,scale:1,lodDist:40},{id:"west_wimperg_03_jeremiah",lod0:"./models/sculpts/west_wimperg_03_jeremiah_lod0.glb",lod1:"./models/sculpts/west_wimperg_03_jeremiah_lod1.glb",pos:[-69.06,20.15,-1.82],rotY:Math.PI,scale:1,lodDist:40},{id:"west_wimperg_04_ezekiel",lod0:"./models/sculpts/west_wimperg_04_ezekiel_lod0.glb",lod1:"./models/sculpts/west_wimperg_04_ezekiel_lod1.glb",pos:[-69.06,18.75,3.25],rotY:Math.PI,scale:1,lodDist:40},{id:"west_wimperg_05_daniel",lod0:"./models/sculpts/west_wimperg_05_daniel_lod0.glb",lod1:"./models/sculpts/west_wimperg_05_daniel_lod1.glb",pos:[-69.06,18.75,-3.25],rotY:Math.PI,scale:1,lodDist:40},{id:"west_wimperg_06_angel_trumpet",lod0:"./models/sculpts/west_wimperg_06_angel_trumpet_lod0.glb",lod1:"./models/sculpts/west_wimperg_06_angel_trumpet_lod1.glb",pos:[-69.12,15.27,6.2029],rotY:2.9216,scale:1,lodDist:38},{id:"west_wimperg_07_angel_harp",lod0:"./models/sculpts/west_wimperg_07_angel_harp_lod0.glb",lod1:"./models/sculpts/west_wimperg_07_angel_harp_lod1.glb",pos:[-69.12,18.96,4.6626],rotY:2.9216,scale:1,lodDist:38},{id:"west_wimperg_08_angel_censer",lod0:"./models/sculpts/west_wimperg_08_angel_censer_lod0.glb",lod1:"./models/sculpts/west_wimperg_08_angel_censer_lod1.glb",pos:[-69.12,22.65,3.1224],rotY:2.9216,scale:1,lodDist:38},{id:"west_wimperg_09_angel_lute",lod0:"./models/sculpts/west_wimperg_09_angel_lute_lod0.glb",lod1:"./models/sculpts/west_wimperg_09_angel_lute_lod1.glb",pos:[-69.12,26.34,1.5822],rotY:2.9216,scale:1,lodDist:38},{id:"west_wimperg_10_angel_viola",lod0:"./models/sculpts/west_wimperg_10_angel_viola_lod0.glb",lod1:"./models/sculpts/west_wimperg_10_angel_viola_lod1.glb",pos:[-69.12,15.27,-6.2029],rotY:3.3616,scale:1,lodDist:38},{id:"west_wimperg_11_angel_scroll",lod0:"./models/sculpts/west_wimperg_11_angel_scroll_lod0.glb",lod1:"./models/sculpts/west_wimperg_11_angel_scroll_lod1.glb",pos:[-69.12,18.96,-4.6626],rotY:3.3616,scale:1,lodDist:38},{id:"west_wimperg_12_angel_palm",lod0:"./models/sculpts/west_wimperg_12_angel_palm_lod0.glb",lod1:"./models/sculpts/west_wimperg_12_angel_palm_lod1.glb",pos:[-69.12,22.65,-3.1224],rotY:3.3616,scale:1,lodDist:38},{id:"west_wimperg_13_angel_prayer",lod0:"./models/sculpts/west_wimperg_13_angel_prayer_lod0.glb",lod1:"./models/sculpts/west_wimperg_13_angel_prayer_lod1.glb",pos:[-69.12,26.34,-1.5822],rotY:3.3616,scale:1,lodDist:38},{id:"south_trumeau_01_peter",lod0:"./models/sculpts/south_trumeau_01_peter_lod0.glb",lod1:"./models/sculpts/south_trumeau_01_peter_lod1.glb",pos:[0,3.08,38.03],rotY:-Math.PI*.5,scale:1,lodDist:32},{id:"south_jamb_02_paul",lod0:"./models/sculpts/south_jamb_02_paul_lod0.glb",lod1:"./models/sculpts/south_jamb_02_paul_lod1.glb",pos:[-3.74,2.98,37.81],rotY:-Math.PI*.5+.62,scale:1,lodDist:28},{id:"south_jamb_03_andrew",lod0:"./models/sculpts/south_jamb_03_andrew_lod0.glb",lod1:"./models/sculpts/south_jamb_03_andrew_lod1.glb",pos:[-4.2,2.98,38.46],rotY:-Math.PI*.5+.62,scale:1,lodDist:28},{id:"south_jamb_09_helena",lod0:"./models/sculpts/south_jamb_09_helena_lod0.glb",lod1:"./models/sculpts/south_jamb_09_helena_lod1.glb",pos:[5.12,3.12,39.76],rotY:-Math.PI*.5-.62,scale:1,lodDist:28},{id:"south_jamb_04_james",lod0:"./models/sculpts/south_jamb_04_james_lod0.glb",lod1:"./models/sculpts/south_jamb_04_james_lod1.glb",pos:[-4.66,2.98,39.11],rotY:-Math.PI*.5+.62,scale:1,lodDist:28},{id:"south_jamb_05_john",lod0:"./models/sculpts/south_jamb_05_john_lod0.glb",lod1:"./models/sculpts/south_jamb_05_john_lod1.glb",pos:[-5.12,3.12,39.76],rotY:-Math.PI*.5+.62,scale:1,lodDist:28},{id:"south_jamb_06_matthew",lod0:"./models/sculpts/south_jamb_06_matthew_lod0.glb",lod1:"./models/sculpts/south_jamb_06_matthew_lod1.glb",pos:[3.74,2.98,37.81],rotY:-Math.PI*.5-.62,scale:1,lodDist:28},{id:"south_jamb_07_simon",lod0:"./models/sculpts/south_jamb_07_simon_lod0.glb",lod1:"./models/sculpts/south_jamb_07_simon_lod1.glb",pos:[4.2,2.98,38.46],rotY:-Math.PI*.5-.62,scale:1,lodDist:28},{id:"south_jamb_08_thomas",lod0:"./models/sculpts/south_jamb_08_thomas_lod0.glb",lod1:"./models/sculpts/south_jamb_08_thomas_lod1.glb",pos:[4.66,2.98,39.11],rotY:-Math.PI*.5-.62,scale:1,lodDist:28},{id:"south_side_10_mark",lod0:"./models/sculpts/south_side_10_mark_lod0.glb",lod1:"./models/sculpts/south_side_10_mark_lod1.glb",pos:[-13.64,2.68,38.03],rotY:-Math.PI*.5+.3,scale:1,lodDist:26},{id:"south_side_11_luke",lod0:"./models/sculpts/south_side_11_luke_lod0.glb",lod1:"./models/sculpts/south_side_11_luke_lod1.glb",pos:[-9.16,2.68,38.03],rotY:-Math.PI*.5-.3,scale:1,lodDist:26},{id:"south_side_12_philip",lod0:"./models/sculpts/south_side_12_philip_lod0.glb",lod1:"./models/sculpts/south_side_12_philip_lod1.glb",pos:[9.16,2.68,38.03],rotY:-Math.PI*.5+.3,scale:1,lodDist:26},{id:"south_side_13_jude",lod0:"./models/sculpts/south_side_13_jude_lod0.glb",lod1:"./models/sculpts/south_side_13_jude_lod1.glb",pos:[13.64,2.68,38.03],rotY:-Math.PI*.5-.3,scale:1,lodDist:26},{id:"north_trumeau_01_salvator",lod0:"./models/sculpts/north_trumeau_01_salvator_lod0.glb",lod1:"./models/sculpts/north_trumeau_01_salvator_lod1.glb",pos:[0,3.08,-38.03],rotY:Math.PI*.5,scale:1,lodDist:32},{id:"north_jamb_02_augustine",lod0:"./models/sculpts/north_jamb_02_augustine_lod0.glb",lod1:"./models/sculpts/north_jamb_02_augustine_lod1.glb",pos:[-3.74,2.98,-37.81],rotY:Math.PI*.5-.62,scale:1,lodDist:28},{id:"north_jamb_03_jerome",lod0:"./models/sculpts/north_jamb_03_jerome_lod0.glb",lod1:"./models/sculpts/north_jamb_03_jerome_lod1.glb",pos:[-4.2,2.98,-38.46],rotY:Math.PI*.5-.62,scale:1,lodDist:28},{id:"north_jamb_04_ambrose",lod0:"./models/sculpts/north_jamb_04_ambrose_lod0.glb",lod1:"./models/sculpts/north_jamb_04_ambrose_lod1.glb",pos:[-4.66,2.98,-39.11],rotY:Math.PI*.5-.62,scale:1,lodDist:28},{id:"north_jamb_05_gregory",lod0:"./models/sculpts/north_jamb_05_gregory_lod0.glb",lod1:"./models/sculpts/north_jamb_05_gregory_lod1.glb",pos:[-5.12,3.12,-39.76],rotY:Math.PI*.5-.62,scale:1,lodDist:28},{id:"north_jamb_06_ursula",lod0:"./models/sculpts/north_jamb_06_ursula_lod0.glb",lod1:"./models/sculpts/north_jamb_06_ursula_lod1.glb",pos:[3.74,2.98,-37.81],rotY:Math.PI*.5+.62,scale:1,lodDist:28},{id:"north_jamb_07_gereon",lod0:"./models/sculpts/north_jamb_07_gereon_lod0.glb",lod1:"./models/sculpts/north_jamb_07_gereon_lod1.glb",pos:[4.2,2.98,-38.46],rotY:Math.PI*.5+.62,scale:1,lodDist:28},{id:"north_jamb_08_severin",lod0:"./models/sculpts/north_jamb_08_severin_lod0.glb",lod1:"./models/sculpts/north_jamb_08_severin_lod1.glb",pos:[4.66,2.98,-39.11],rotY:Math.PI*.5+.62,scale:1,lodDist:28},{id:"north_jamb_09_bruno",lod0:"./models/sculpts/north_jamb_09_bruno_lod0.glb",lod1:"./models/sculpts/north_jamb_09_bruno_lod1.glb",pos:[5.12,3.12,-39.76],rotY:Math.PI*.5+.62,scale:1,lodDist:28},{id:"north_side_10_albertus",lod0:"./models/sculpts/north_side_10_albertus_lod0.glb",lod1:"./models/sculpts/north_side_10_albertus_lod1.glb",pos:[-13.64,2.68,-38.03],rotY:Math.PI*.5-.3,scale:1,lodDist:26},{id:"north_side_11_heribert",lod0:"./models/sculpts/north_side_11_heribert_lod0.glb",lod1:"./models/sculpts/north_side_11_heribert_lod1.glb",pos:[-9.16,2.68,-38.03],rotY:Math.PI*.5+.3,scale:1,lodDist:26},{id:"north_side_12_anno",lod0:"./models/sculpts/north_side_12_anno_lod0.glb",lod1:"./models/sculpts/north_side_12_anno_lod1.glb",pos:[9.16,2.68,-38.03],rotY:Math.PI*.5-.3,scale:1,lodDist:26},{id:"north_side_13_cunibert",lod0:"./models/sculpts/north_side_13_cunibert_lod0.glb",lod1:"./models/sculpts/north_side_13_cunibert_lod1.glb",pos:[13.64,2.68,-38.03],rotY:Math.PI*.5+.3,scale:1,lodDist:26},{id:"relief_01_west_main",lod0:"./models/sculpts/relief_01_west_main_lod0.glb",lod1:"./models/sculpts/relief_01_west_main_lod1.glb",pos:[-64.54,9.21,0],rotY:Math.PI,scale:1,lodDist:38,mode:"pbr",castShadow:!0,envMapIntensity:.8},{id:"relief_02_peter_tymp",lod0:"./models/sculpts/relief_02_peter_tymp_lod0.glb",lod1:"./models/sculpts/relief_02_peter_tymp_lod1.glb",pos:[-64.54,6.31,13.15],rotY:Math.PI,scale:1,lodDist:34,mode:"pbr",castShadow:!0,envMapIntensity:.8},{id:"relief_03_magi_tymp",lod0:"./models/sculpts/relief_03_magi_tymp_lod0.glb",lod1:"./models/sculpts/relief_03_magi_tymp_lod1.glb",pos:[-64.54,6.31,-13.15],rotY:Math.PI,scale:1,lodDist:34,mode:"pbr",castShadow:!0,envMapIntensity:.8},{id:"relief_04_south_tymp",lod0:"./models/sculpts/relief_04_south_tymp_lod0.glb",lod1:"./models/sculpts/relief_04_south_tymp_lod1.glb",pos:[0,8.35,37.36],rotY:-Math.PI*.5,scale:1,lodDist:38,mode:"pbr",castShadow:!0,envMapIntensity:.8},{id:"relief_05_north_tymp",lod0:"./models/sculpts/relief_05_north_tymp_lod0.glb",lod1:"./models/sculpts/relief_05_north_tymp_lod1.glb",pos:[0,8.35,-37.36],rotY:Math.PI*.5,scale:1,lodDist:38,mode:"pbr",castShadow:!0,envMapIntensity:.8}];function qa(){const e=[],s=[];e.push({pos:[-64.5-.82,-.03,0],rotY:Math.PI,scale:[1.14,1.02*1.0097,1.14]}),s.push({pos:[-64.5-.82,5.64,0],rotY:Math.PI,scale:[1.16,1.18,1.16]});for(const n of[1,-1]){const i=Math.PI+n*.703;for(let p=0;p<5;p++){const c=p/4,h=-64.5-.56-c*3.16,m=n*(3.58+c*2.68);e.push({pos:[h,-.03,-m],rotY:i,scale:[.84,1*1.0097,.84]}),s.push({pos:[h,5.48,-m],rotY:i,scale:[.8,.96,.8]})}const d=-n*(Math.PI*.5);for(const p of[-64.5-4.56,-64.5-5.44]){const c=n*6.88;e.push({pos:[p,-.03,-c],rotY:d,scale:[.84,1*1.0097,.84]}),s.push({pos:[p,5.48,-c],rotY:d,scale:[.8,.96,.8]})}}const l=-64.5-6.48;for(const n of[7.95,9.25,-7.95,-9.25])e.push({pos:[l,-.03,-n],rotY:Math.PI,scale:[.94,1*1.0097,.94]}),s.push({pos:[l,5.54,-n],rotY:Math.PI,scale:[.94,1,.94]});return{socles:e,canopies:s}}async function et(e,s,r,t,o=28,l=[-67.5,4,0]){try{const[n,i]=await Promise.all([$(s),$(r)]),d=m=>{let g=null;if(m.traverse(G=>{!g&&G.isMesh&&(g=G)}),!g)return null;const y=g.material.clone();y.color.setHex(16777215),y.roughness=.85,y.metalness=0,y.envMapIntensity=.68,y.side=V,g.geometry&&g.geometry.attributes&&g.geometry.attributes.color&&(y.vertexColors=!0),k(y,"hero_stone"),y.needsUpdate=!0;const f=new lt(g.geometry,y,t.length);f.name=`HeroInst_${e}`,f.castShadow=!1,f.receiveShadow=!0,f.frustumCulled=!1;const v=new Jt,[C,P,z]=l;for(let G=0;G<t.length;G++){const I=t[G];v.position.set(I.pos[0]-C,I.pos[1]-P,I.pos[2]-z),v.rotation.set(0,I.rotY,0),v.scale.set(I.scale[0],I.scale[1],I.scale[2]),v.updateMatrix(),f.setMatrixAt(G,v.matrix)}return f.instanceMatrix.needsUpdate=!0,f},p=d(n.scene),c=d(i.scene);if(!p||!c)return;const h=new eo;h.name=`HeroArchLOD_${e}`,h.position.set(l[0],l[1],l[2]),h.addLevel(p,0),h.addLevel(c,o),E.add(h),se.push(h),J.push(h)}catch(n){console.warn(`Hero arch kit load skipped (${e}):`,n)}}async function Ka(){if(!E)return;const e=qa();et("hero_portal_canopy","./models/sculpts/hero_portal_canopy_lod0.glb","./models/sculpts/hero_portal_canopy_lod1.glb",e.canopies,28),et("hero_tracery_socle","./models/sculpts/hero_tracery_socle_lod0.glb","./models/sculpts/hero_tracery_socle_lod1.glb",e.socles,28),et("hero_kreuzblume","./models/sculpts/hero_kreuzblume_lod0.glb","./models/sculpts/hero_kreuzblume_lod1.glb",[{pos:[-53,146.68,-17],rotY:0,scale:[1,1,1]},{pos:[-53,146.61,17],rotY:0,scale:[1,1,1]},{pos:[-63.83,67.05,0],rotY:0,scale:[.44,.44,.44]},{pos:[0,74.55,37.71],rotY:0,scale:[.56,.56,.56]},{pos:[0,74.55,-37.71],rotY:0,scale:[.56,.56,.56]},{pos:[-88,-.26,29],rotY:0,scale:[1,1,1]}],140,[-40,90,0]);const s=[];for(const o of[-37.25,-29.75,-22.25,22.25,29.75,37.25,44.75])for(const l of[-1,1])for(const n of[-1,1]){const i=l*(Math.PI*.5)-l*n*.54;s.push({pos:[o+n*.88,22.95,-(l*28.05)],rotY:i,scale:[1,1,1]})}for(const o of[-1,1])for(const l of[-1,1]){const n=l>0?0:Math.PI;s.push({pos:[l*19.35,22.95,-(o*29.75)],rotY:n,scale:[.96,.96,.96]});for(const i of[22.25,29.75])s.push({pos:[l*19.35,35.85,-(o*i)],rotY:n,scale:[.9,.9,.9]})}const r=44.75;for(let o=1;o<=6;o++){const l=-.5*Math.PI+o*(Math.PI/7),n=Math.cos(l),i=Math.sin(l),d=-i,p=n;for(const c of[-1,1])s.push({pos:[r+n*28.55+d*c*.72,22.95,-(i*28.55+p*c*.72)],rotY:l+c*.42,scale:[.96,.96,.96]});s.push({pos:[r+n*28.25,33.75,-(i*28.25)],rotY:l,scale:[.9,.9,.9]})}et("hero_gargoyle","./models/sculpts/hero_gargoyle_lod0.glb","./models/sculpts/hero_gargoyle_lod1.glb",s,58,[0,24,0]);const t=Math.min(8,x.capabilities.getMaxAnisotropy());for(const o of Xa)try{const[l,n]=await Promise.all([$(o.lod0),$(o.lod1)]),i=p=>{p.traverse(c=>{if(!c.isMesh)return;c.castShadow=!!o.castShadow,c.receiveShadow=!0,c.frustumCulled=!0;const h=Array.isArray(c.material)?c.material:[c.material];for(const m of h)if(m){if(o.mode==="pbr"){m.side=W,m.envMapIntensity=o.envMapIntensity??.82;for(const g of[m.map,m.normalMap,m.roughnessMap,m.metalnessMap,m.aoMap])g&&(g.anisotropy=t);m.needsUpdate=!0;continue}m.color.setHex(16777215),m.roughness=.82,m.metalness=0,m.envMapIntensity=.7,m.side=V,c.geometry&&c.geometry.attributes&&c.geometry.attributes.color&&(m.vertexColors=!0),k(m,"hero_stone"),m.needsUpdate=!0}})};i(l.scene),i(n.scene);const d=new eo;d.name=`HeroLOD_${o.id}`,d.position.set(o.pos[0],o.pos[1],o.pos[2]),d.rotation.y=o.rotY,d.scale.setScalar(o.scale),d.addLevel(l.scene,0),d.addLevel(n.scene,o.lodDist),E.add(d),se.push(d),J.push(d)}catch(l){console.warn(`Hero sculpt LOD load failed (${o.id}):`,l)}}const Za=[{id:"int_treasure_01_gero_cross",lod0:"./models/sculpts/int_treasure_01_gero_cross_lod0.glb",lod1:"./models/sculpts/int_treasure_01_gero_cross_lod1.glb",pos:[11.8,3.45,-18.96],rotY:-Math.PI*.5,scale:1,lodDist:28,mode:"pbr",envMapIntensity:1.15},{id:"int_treasure_02_milan_madonna",lod0:"./models/sculpts/int_treasure_02_milan_madonna_lod0.glb",lod1:"./models/sculpts/int_treasure_02_milan_madonna_lod1.glb",pos:[29.75,1.68,16.45],rotY:-Math.PI*.65,scale:1,lodDist:28,mode:"pbr",envMapIntensity:1.35},{id:"int_treasure_03_st_christopher",lod0:"./models/sculpts/int_treasure_03_st_christopher_lod0.glb",lod1:"./models/sculpts/int_treasure_03_st_christopher_lod1.glb",pos:[13.45,1.72,14.35],rotY:Math.PI-.32,scale:1,lodDist:30,mode:"pbr",envMapIntensity:1.05},{id:"int_treasure_04_three_kings_shrine",lod0:"./models/sculpts/int_treasure_04_three_kings_shrine_lod0.glb",lod1:"./models/sculpts/int_treasure_04_three_kings_shrine_lod1.glb",pos:[39,2.56,0],rotY:Math.PI,scale:1,lodDist:32,mode:"pbr",envMapIntensity:1.6},{id:"int_choir_01_christ",lod0:"./models/sculpts/int_choir_01_christ_lod0.glb",lod1:"./models/sculpts/int_choir_01_christ_lod1.glb",pos:[50.79,5.16,-1.38],rotY:3.366,scale:1,lodDist:28,mode:"pbr",envMapIntensity:1.35},{id:"int_choir_02_mary",lod0:"./models/sculpts/int_choir_02_mary_lod0.glb",lod1:"./models/sculpts/int_choir_02_mary_lod1.glb",pos:[50.79,5.16,1.38],rotY:2.9172,scale:1,lodDist:28,mode:"pbr",envMapIntensity:1.35},{id:"int_choir_03_peter",lod0:"./models/sculpts/int_choir_03_peter_lod0.glb",lod1:"./models/sculpts/int_choir_03_peter_lod1.glb",pos:[14.75,4.76,6.1],rotY:1.5708,scale:1,lodDist:28,mode:"pbr",envMapIntensity:1.35},{id:"int_choir_04_simon",lod0:"./models/sculpts/int_choir_04_simon_lod0.glb",lod1:"./models/sculpts/int_choir_04_simon_lod1.glb",pos:[47.44,5.16,5.59],rotY:2.0196,scale:1,lodDist:28,mode:"pbr",envMapIntensity:1.35},{id:"int_choir_05_philip",lod0:"./models/sculpts/int_choir_05_philip_lod0.glb",lod1:"./models/sculpts/int_choir_05_philip_lod1.glb",pos:[49.6,5.16,3.87],rotY:2.4684,scale:1,lodDist:28,mode:"pbr",envMapIntensity:1.35},{id:"int_choir_06_matthias",lod0:"./models/sculpts/int_choir_06_matthias_lod0.glb",lod1:"./models/sculpts/int_choir_06_matthias_lod1.glb",pos:[49.6,5.16,-3.87],rotY:3.8148,scale:1,lodDist:28,mode:"pbr",envMapIntensity:1.35},{id:"int_choir_07_jude",lod0:"./models/sculpts/int_choir_07_jude_lod0.glb",lod1:"./models/sculpts/int_choir_07_jude_lod1.glb",pos:[47.44,5.16,-5.59],rotY:4.2636,scale:1,lodDist:28,mode:"pbr",envMapIntensity:1.35},{id:"int_choir_08_paul",lod0:"./models/sculpts/int_choir_08_paul_lod0.glb",lod1:"./models/sculpts/int_choir_08_paul_lod1.glb",pos:[14.75,4.76,-6.1],rotY:-1.5708,scale:1,lodDist:28,mode:"pbr",envMapIntensity:1.35},{id:"int_choir_09_andrew",lod0:"./models/sculpts/int_choir_09_andrew_lod0.glb",lod1:"./models/sculpts/int_choir_09_andrew_lod1.glb",pos:[22.25,4.76,6.1],rotY:1.5708,scale:1,lodDist:28,mode:"pbr",envMapIntensity:1.35},{id:"int_choir_10_john",lod0:"./models/sculpts/int_choir_10_john_lod0.glb",lod1:"./models/sculpts/int_choir_10_john_lod1.glb",pos:[22.25,4.76,-6.1],rotY:-1.5708,scale:1,lodDist:28,mode:"pbr",envMapIntensity:1.35},{id:"int_choir_11_james",lod0:"./models/sculpts/int_choir_11_james_lod0.glb",lod1:"./models/sculpts/int_choir_11_james_lod1.glb",pos:[29.75,4.76,6.1],rotY:1.5708,scale:1,lodDist:28,mode:"pbr",envMapIntensity:1.35},{id:"int_choir_12_thomas",lod0:"./models/sculpts/int_choir_12_thomas_lod0.glb",lod1:"./models/sculpts/int_choir_12_thomas_lod1.glb",pos:[29.75,4.76,-6.1],rotY:-1.5708,scale:1,lodDist:28,mode:"pbr",envMapIntensity:1.35},{id:"int_choir_13_bartholomew",lod0:"./models/sculpts/int_choir_13_bartholomew_lod0.glb",lod1:"./models/sculpts/int_choir_13_bartholomew_lod1.glb",pos:[37.25,4.76,6.1],rotY:1.5708,scale:1,lodDist:28,mode:"pbr",envMapIntensity:1.35},{id:"int_choir_14_matthew",lod0:"./models/sculpts/int_choir_14_matthew_lod0.glb",lod1:"./models/sculpts/int_choir_14_matthew_lod1.glb",pos:[37.25,4.76,-6.1],rotY:-1.5708,scale:1,lodDist:28,mode:"pbr",envMapIntensity:1.35},{id:"int_tomb_01_arnsberg_knight",lod0:"./models/sculpts/int_tomb_01_arnsberg_knight_lod0.glb",lod1:"./models/sculpts/int_tomb_01_arnsberg_knight_lod1.glb",pos:[48.66,1.02,17.11],rotY:3.366,scale:1,lodDist:22,mode:"pbr",envMapIntensity:.95},{id:"int_tomb_02_walram_bishop",lod0:"./models/sculpts/int_tomb_02_walram_bishop_lod0.glb",lod1:"./models/sculpts/int_tomb_02_walram_bishop_lod1.glb",pos:[55.69,1.02,13.72],rotY:3.8148,scale:1,lodDist:22,mode:"pbr",envMapIntensity:1.15},{id:"int_tomb_03_irmgardis_saint",lod0:"./models/sculpts/int_tomb_03_irmgardis_saint_lod0.glb",lod1:"./models/sculpts/int_tomb_03_irmgardis_saint_lod1.glb",pos:[60.56,1.02,7.61],rotY:4.2636,scale:1,lodDist:22,mode:"pbr",envMapIntensity:.95},{id:"int_tomb_04_konrad_bronze",lod0:"./models/sculpts/int_tomb_04_konrad_bronze_lod0.glb",lod1:"./models/sculpts/int_tomb_04_konrad_bronze_lod1.glb",pos:[60.56,1.02,-7.61],rotY:5.1612,scale:1,lodDist:22,mode:"pbr",envMapIntensity:1.65},{id:"int_tomb_05_philipp_heinsberg",lod0:"./models/sculpts/int_tomb_05_philipp_heinsberg_lod0.glb",lod1:"./models/sculpts/int_tomb_05_philipp_heinsberg_lod1.glb",pos:[55.69,1.02,-13.72],rotY:5.61,scale:1,lodDist:22,mode:"pbr",envMapIntensity:.95},{id:"int_tomb_06_engelbert_gilt",lod0:"./models/sculpts/int_tomb_06_engelbert_gilt_lod0.glb",lod1:"./models/sculpts/int_tomb_06_engelbert_gilt_lod1.glb",pos:[48.66,1.02,-17.11],rotY:2.9172,scale:1,lodDist:22,mode:"pbr",envMapIntensity:1.75},{id:"int_chapel_01_stephen",lod0:"./models/sculpts/int_chapel_01_stephen_lod0.glb",lod1:"./models/sculpts/int_chapel_01_stephen_lod1.glb",pos:[49.41,1.28,20.415],rotY:1.7952,scale:1,lodDist:22,mode:"pbr",envMapIntensity:1.1},{id:"int_chapel_02_michael",lod0:"./models/sculpts/int_chapel_02_michael_lod0.glb",lod1:"./models/sculpts/int_chapel_02_michael_lod1.glb",pos:[57.81,1.28,16.372],rotY:2.244,scale:1,lodDist:22,mode:"pbr",envMapIntensity:1.1},{id:"int_chapel_03_agnes",lod0:"./models/sculpts/int_chapel_03_agnes_lod0.glb",lod1:"./models/sculpts/int_chapel_03_agnes_lod1.glb",pos:[63.62,1.28,9.086],rotY:2.6928,scale:1,lodDist:22,mode:"pbr",envMapIntensity:1.1},{id:"int_chapel_04_magi_king",lod0:"./models/sculpts/int_chapel_04_magi_king_lod0.glb",lod1:"./models/sculpts/int_chapel_04_magi_king_lod1.glb",pos:[65.69,1.28,0],rotY:3.1416,scale:1,lodDist:24,mode:"pbr",envMapIntensity:1.75},{id:"int_chapel_05_john",lod0:"./models/sculpts/int_chapel_05_john_lod0.glb",lod1:"./models/sculpts/int_chapel_05_john_lod1.glb",pos:[63.62,1.28,-9.086],rotY:3.5904,scale:1,lodDist:22,mode:"pbr",envMapIntensity:1.1},{id:"int_chapel_06_maternus",lod0:"./models/sculpts/int_chapel_06_maternus_lod0.glb",lod1:"./models/sculpts/int_chapel_06_maternus_lod1.glb",pos:[57.81,1.28,-16.372],rotY:4.0392,scale:1,lodDist:22,mode:"pbr",envMapIntensity:1.1},{id:"int_chapel_07_engelbert",lod0:"./models/sculpts/int_chapel_07_engelbert_lod0.glb",lod1:"./models/sculpts/int_chapel_07_engelbert_lod1.glb",pos:[49.41,1.28,-20.415],rotY:4.488,scale:1,lodDist:24,mode:"pbr",envMapIntensity:1.75},{id:"relief_06_highaltar_carrara",lod0:"./models/sculpts/relief_06_highaltar_carrara_lod0.glb",lod1:"./models/sculpts/relief_06_highaltar_carrara_lod1.glb",pos:[29.46,1.23,0],rotY:Math.PI,scale:1,lodDist:26,mode:"pbr",envMapIntensity:1.35}];let Fo=!1;async function $a(){if(!T||Fo)return;Fo=!0;const e=Math.min(8,x.capabilities.getMaxAnisotropy());for(const s of Za)try{const[r,t]=await Promise.all([$(s.lod0),$(s.lod1)]),o=n=>{n.traverse(i=>{if(!i.isMesh)return;i.castShadow=!1,i.receiveShadow=!0,i.frustumCulled=!0;const d=Array.isArray(i.material)?i.material:[i.material];for(const p of d)if(p){if(s.mode==="pbr"){p.side=s.id.startsWith("relief_")?W:V,p.envMapIntensity=s.envMapIntensity??1.25,i.geometry&&i.geometry.attributes&&i.geometry.attributes.color&&(p.vertexColors=!0);for(const c of[p.map,p.normalMap,p.roughnessMap,p.metalnessMap,p.aoMap])c&&(c.anisotropy=e)}else p.color.setHex(16777215),p.roughness=.82,p.metalness=0,p.envMapIntensity=.7,p.side=V,i.geometry&&i.geometry.attributes&&i.geometry.attributes.color&&(p.vertexColors=!0),k(p,"hero_stone");p.needsUpdate=!0}})};o(r.scene),o(t.scene);const l=new eo;l.name=`InteriorHeroLOD_${s.id}`,l.position.set(s.pos[0],s.pos[1],s.pos[2]),l.rotation.y=s.rotY,l.scale.setScalar(s.scale),l.addLevel(r.scene,0),l.addLevel(t.scene,s.lodDist),T.add(l),se.push(l),J.push(l)}catch(r){console.warn(`Interior hero sculpt LOD load failed (${s.id}):`,r)}}let Wo=!1;async function Ja(){if(!(!E||Wo)){Wo=!0;try{const e=await fetch("./models/cathedral_instanced_slots.json");if(!e.ok)return;const s=await e.json(),r=s.archivolts||[],t=s.niches||[],o=h=>{let m=null;return h.scene.traverse(g=>{!m&&g.isMesh&&g.geometry&&(m=g)}),m},l=h=>{const m=new Ro({color:16777215,roughness:.82,metalness:0,envMapIntensity:.72,side:V,vertexColors:!!(h.attributes&&h.attributes.color)});return k(m,"hero_stone"),m},n=["./models/sculpts/archivolt_01_angel_prayer_lod0.glb","./models/sculpts/archivolt_02_prophet_scroll_lod0.glb","./models/sculpts/archivolt_03_angel_harp_lod0.glb"],i=await Promise.all(n.map(h=>$(h))),d=new Jt;for(let h=0;h<i.length;h++){const m=o(i[h]);if(!m)continue;const g=r.filter((C,P)=>P%i.length===h);if(g.length===0)continue;const y=m.geometry.clone();y.computeBoundingBox();const f=Math.max(.2,y.boundingBox.max.y-y.boundingBox.min.y),v=new lt(y,l(y),g.length);v.name=`InstancedArchivolts_${h}`,v.castShadow=!1,v.receiveShadow=!0,v.frustumCulled=!1;for(let C=0;C<g.length;C++){const P=g[C],z=P.height/f;d.position.set(P.pos[0],P.pos[1],P.pos[2]),d.rotation.set(0,P.rotY,P.rotZ||0,"YXZ"),d.scale.setScalar(z),d.updateMatrix(),v.setMatrixAt(C,d.matrix)}v.instanceMatrix.needsUpdate=!0,E.add(v),se.push(v),J.push(v)}const p=["./models/sculpts/west_main_04_elijah_lod1.glb","./models/sculpts/west_main_06_moses_lod1.glb","./models/sculpts/west_peter_01_peter_lod1.glb","./models/sculpts/west_peter_02_paul_lod1.glb","./models/sculpts/west_magi_01_caspar_lod1.glb","./models/sculpts/south_jamb_09_helena_lod1.glb","./models/sculpts/north_jamb_02_augustine_lod1.glb","./models/sculpts/north_jamb_07_gereon_lod1.glb"],c=await Promise.all(p.map(h=>$(h)));for(let h=0;h<c.length;h++){const m=o(c[h]);if(!m)continue;const g=t.filter((C,P)=>P%c.length===h);if(g.length===0)continue;const y=m.geometry.clone();y.computeBoundingBox();const f=Math.max(.2,y.boundingBox.max.y-y.boundingBox.min.y),v=new lt(y,l(y),g.length);v.name=`InstancedNiches_${h}`,v.castShadow=!1,v.receiveShadow=!0,v.frustumCulled=!1;for(let C=0;C<g.length;C++){const P=g[C],z=P.height/f;d.position.set(P.pos[0],P.pos[1],P.pos[2]),d.rotation.set(0,P.rotY,0),d.scale.setScalar(z),d.updateMatrix(),v.setMatrixAt(C,d.matrix)}v.instanceMatrix.needsUpdate=!0,E.add(v),se.push(v),J.push(v)}}catch(e){console.warn("Instanced cathedral archivolts/niches load failed:",e)}}}async function Qa(){try{Vt("sunset"),ht("hero",!0),lo("exterior"),be.textContent="正在加载纯净 1:1 科隆大教堂主体与仿 UE5 光影管线...",E=(await $("./models/exterior.glb",r=>{r.total>0&&(Me.style.width=`${10+Math.round(r.loaded/r.total*75)}%`)})).scene,is(E,"exterior"),A.add(E),x.shadowMap.needsUpdate=!0,be.textContent="正在挂载 105 尊独立精雕、6 大真 3D 浮雕与 271 处拱券/壁龛像...",Me.style.width="92%",Ka(),Ja(),ke(Te,!1),x.shadowMap.needsUpdate=!0,Me.style.width="100%",be.textContent="纯净 1:1 科隆大教堂（仿 UE5 影视级实时引擎）加载完成！",setTimeout(()=>At.classList.add("fade-out"),300);const s=cs(!0).catch(r=>console.warn("Background interior preload:",r));setTimeout(()=>{s.then(()=>Va())},1500),window.__cathedral={switchMode:co,flyToExteriorPreset:ht,teleportInterior:io,startAutoWalkInTour:ps,setExteriorPresetLighting:Vt,applySunHour:ke,setRainMode:ls,setGTAO:_s,ringBell:()=>{oe=1,qe.ringDickerPitter()}},fs()}catch(e){console.error(e),be.textContent=`加载模型失败: ${e.message}`}}Qa();
