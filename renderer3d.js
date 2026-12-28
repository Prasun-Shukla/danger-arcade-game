/*
 * DANGER — Real-Time Three.js 3D Arena Renderer
 * ---------------------------------------------
 * Renders active matches in real 3D with ACESFilmic tone mapping, soft PCF
 * directional shadows, matte/satin PBR materials, procedural CanvasTextures
 * for all 6 arenas (including EMERALD TURF), true 3D karts with spinning &
 * steering wheels, floating rotating pickup cubes on dark pads, solid timber
 * logs/stumps, animated magma/water-moat danger zones, 3D trails/weapons/VFX,
 * and smooth camera transitions across TOP, CHASE, and TACTICAL modes.
 */
(function (global) {
  'use strict';

  function clamp(v, min, max) { return v < min ? min : v > max ? max : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function normAngle(a) {
    while (a > Math.PI) a -= Math.PI * 2;
    while (a < -Math.PI) a += Math.PI * 2;
    return a;
  }
  function hash2(i, j, s) {
    const v = Math.sin(i * 127.1 + j * 311.7 + s * 74.7) * 43758.5453;
    return v - Math.floor(v);
  }
  function hexToInt(hex, fallback) {
    if (typeof hex === 'number') return hex;
    if (typeof hex !== 'string') return fallback;
    const clean = hex.trim().replace(/^#/, '');
    if (clean.length === 3) {
      const r = clean[0] + clean[0], g = clean[1] + clean[1], b = clean[2] + clean[2];
      return parseInt(r + g + b, 16) || fallback;
    }
    const n = parseInt(clean.slice(0, 6), 16);
    return Number.isFinite(n) ? n : fallback;
  }
  function traceRoundRect(ctx, x, y, w, h, r) {
    const rad = clamp(r, 0, Math.min(w, h) * 0.5);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.lineTo(x + w - rad, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
    ctx.lineTo(x + w, y + h - rad);
    ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
    ctx.lineTo(x + rad, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
    ctx.lineTo(x, y + rad);
    ctx.quadraticCurveTo(x, y, x + rad, y);
    ctx.closePath();
  }

  const MAP_ID_ALIASES = Object.freeze({
    glacial_grid: 'ice_glacier',
    void_reactor: 'desert_canyon',
    molten_foundry: 'magma_keep',
    cyber_stadium: 'neon_rooftop',
    overgrown_dome: 'jungle_ruins',
  });
  function resolveMapId(rawId) {
    const k = typeof rawId === 'string' ? rawId.trim().toLowerCase() : '';
    const mapped = MAP_ID_ALIASES[k] || k;
    return MAP_LIGHTING[mapped] ? mapped : 'emerald_turf';
  }

  const MAP_LIGHTING = Object.freeze({
    emerald_turf: {
      bg: 0x6ec1f5, fog: 0xaad9f7, fogDensity: 0.00008, exposure: 1.00,
      hemiSky: 0xdff2ff, hemiGround: 0x2e803a, hemiInt: 0.78,
      keyColor: 0xfff6e0, keyInt: 1.88,
      rimColor: 0x99dcff, rimInt: 0.54,
      standCol: 0x5c6d7e, curbA: '#e01b24', curbB: '#ffffff', wallColor: 0x265436, apronColor: 0x2c823b,
    },
    ice_glacier: {
      bg: 0x8cd5fa, fog: 0xc8eeff, fogDensity: 0.00009, exposure: 1.00,
      hemiSky: 0xf0fbff, hemiGround: 0x5ca4cc, hemiInt: 0.86,
      keyColor: 0xfffef8, keyInt: 1.92,
      rimColor: 0x7ae4ff, rimInt: 0.62,
      standCol: 0x6088a6, curbA: '#2dd4ff', curbB: '#ffffff', wallColor: 0x7cb8d8, apronColor: 0xcbeeff,
      skyZenith: '#1c6ec4', skyMid: '#6cc8ff', skyHorizon: '#e8f9ff', skyGlow: '#ffffff',
    },
    desert_canyon: {
      bg: 0xdca064, fog: 0xe8c496, fogDensity: 0.00009, exposure: 1.00,
      hemiSky: 0xffecc9, hemiGround: 0x8f4e27, hemiInt: 0.80,
      keyColor: 0xfff0cc, keyInt: 2.02,
      rimColor: 0xff9b42, rimInt: 0.62,
      standCol: 0x8a4d2f, curbA: '#d95d39', curbB: '#f5deb3', wallColor: 0x9e4b28, apronColor: 0xb8703b,
      skyZenith: '#2a72b8', skyMid: '#d9a46c', skyHorizon: '#ffe4a8', skyGlow: '#fff4d4',
    },
    magma_keep: {
      bg: 0x331410, fog: 0x4d1d12, fogDensity: 0.00012, exposure: 1.04,
      hemiSky: 0xffc896, hemiGround: 0x29110d, hemiInt: 0.68,
      keyColor: 0xffe6c7, keyInt: 2.24,
      rimColor: 0xff6d1c, rimInt: 0.94,
      standCol: 0x302327, curbA: '#ff7b1c', curbB: '#261e24', wallColor: 0x2d2329, apronColor: 0x1a0d0b,
      skyZenith: '#1c0a12', skyMid: '#5e1d12', skyHorizon: '#e8621c', skyGlow: '#ffb74d',
    },
    neon_rooftop: {
      bg: 0x112247, fog: 0x193161, fogDensity: 0.00010, exposure: 1.04,
      hemiSky: 0x99d1ff, hemiGround: 0x1b2640, hemiInt: 0.74,
      keyColor: 0xf4f8ff, keyInt: 2.18,
      rimColor: 0x00e5ff, rimInt: 0.90,
      standCol: 0x24314a, curbA: '#00e5ff', curbB: '#ff2fd4', wallColor: 0x25324a, apronColor: 0x0d1526,
      skyZenith: '#0a1530', skyMid: '#1a3568', skyHorizon: '#38bdf8', skyGlow: '#ff49b0',
    },
    jungle_ruins: {
      bg: 0x5ab8a8, fog: 0x8bc9ad, fogDensity: 0.00010, exposure: 1.00,
      hemiSky: 0xdffce8, hemiGround: 0x2f5e36, hemiInt: 0.80,
      keyColor: 0xfff6d8, keyInt: 1.94,
      rimColor: 0x6ee798, rimInt: 0.58,
      standCol: 0x4c5d48, curbA: '#22c55e', curbB: '#eab308', wallColor: 0x4a5944, apronColor: 0x2c4f31,
      skyZenith: '#1b6d78', skyMid: '#5ac0b0', skyHorizon: '#d6f5c6', skyGlow: '#f7ffd9',
    },
  });

  const DEFAULT_ARENA_THEME = 'day_turf';

  const PICKUP_COLORS = Object.freeze({
    bomb: '#ff2a55',
    ghost: '#6dffc9',
    shield: '#00e5ff',
    turbo: '#ffb703',
    emp: '#7aa2ff',
    oil: '#b45cff',
    rocket1: '#e879f9',
    rocket3: '#ffb703',
  });

  const KART_DIMENSIONS_FALLBACK = { length: 46, width: 28 };

  const ALL_KART_SLOTS = Object.freeze(['blue', 'cyan', 'red', 'orange']);

  const KART_PAINT_TABLE = Object.freeze({
    blue: Object.freeze({
      primary: 0x0066ff, mid: 0x003bb8, dark: 0x041333, neon: 0x00aaff, edge: 0x99ddff,
      canopy: 0x051428, under: 0x0077ff, helm: 0xeaf2fa, crest: 0x00e5ff, flame: 0x00d8ff,
      glow: 0x00c8ff, shield: 0x00e5ff, shieldEq: 0xa5f3fc, ghost: 0x0077ff,
    }),
    cyan: Object.freeze({
      primary: 0x06b6d4, mid: 0x0e7490, dark: 0x062834, neon: 0x38f2ff, edge: 0xa5f3fc,
      canopy: 0x041f29, under: 0x06b6d4, helm: 0xcffafe, crest: 0x22d3ee, flame: 0x38f2ff,
      glow: 0x22d3ee, shield: 0x38f2ff, shieldEq: 0xcffafe, ghost: 0x06b6d4,
    }),
    green: Object.freeze({
      primary: 0x16a34a, mid: 0x15803d, dark: 0x052e16, neon: 0x4ade80, edge: 0xbbf7d0,
      canopy: 0x052010, under: 0x22c55e, helm: 0xdcfce7, crest: 0x4ade80, flame: 0x4ade80,
      glow: 0x22c55e, shield: 0x4ade80, shieldEq: 0xbbf7d0, ghost: 0x16a34a,
    }),
    red: Object.freeze({
      primary: 0xdc143c, mid: 0x8f0820, dark: 0x2a030c, neon: 0xffa81c, edge: 0xff9aa8,
      canopy: 0x1e0610, under: 0xe00d30, helm: 0xd91834, crest: 0xffb830, flame: 0xff7b1c,
      glow: 0xff8c1a, shield: 0xff4d72, shieldEq: 0xffa6b8, ghost: 0xe61c3d,
    }),
    orange: Object.freeze({
      primary: 0xea580c, mid: 0x9a3412, dark: 0x331105, neon: 0xff9f1c, edge: 0xfed7aa,
      canopy: 0x240c04, under: 0xf97316, helm: 0xffedd5, crest: 0xff9f1c, flame: 0xff9f1c,
      glow: 0xf97316, shield: 0xff9f1c, shieldEq: 0xfed7aa, ghost: 0xea580c,
    }),
    yellow: Object.freeze({
      primary: 0xca8a04, mid: 0x854d0e, dark: 0x2e1a03, neon: 0xfde047, edge: 0xfef08a,
      canopy: 0x221403, under: 0xeab308, helm: 0xfef9c3, crest: 0xfacc15, flame: 0xfde047,
      glow: 0xfacc15, shield: 0xfde047, shieldEq: 0xfef08a, ghost: 0xeab308,
    }),
  });

  function resolveOwnerHazardColors(owner, isFfa) {
    const raw = String(owner || 'blue').toLowerCase();
    if (raw === 'cyan' && isFfa) {
      return {
        bombDome: 0x22c55e, bombRing: 0x4ade80, bombStud: 0x86efac, bombStudEm: 0x15803d, bombSpark: 0xbbf7d0,
        oilBase: 0x062313, oilRim: 0x4ade80, oilSheen: 0x22c55e,
        rocketAccent: 0x4ade80, rocketEm: 0x16a34a, rocketFlame: 0x86efac, rocketHalo: 0x22c55e,
      };
    }
    if (raw === 'orange' && isFfa) {
      return {
        bombDome: 0xeab308, bombRing: 0xfde047, bombStud: 0xfef08a, bombStudEm: 0xa16207, bombSpark: 0xfef9c3,
        oilBase: 0x261d06, oilRim: 0xfde047, oilSheen: 0xeab308,
        rocketAccent: 0xfde047, rocketEm: 0xca8a04, rocketFlame: 0xfef08a, rocketHalo: 0xeab308,
      };
    }
    if (raw === 'red' || raw === 'joiner' || raw === 'orange') {
      return {
        bombDome: 0xff2e3b, bombRing: 0xff4522, bombStud: 0xff8c1a, bombStudEm: 0xff3b1f, bombSpark: 0xffa62b,
        oilBase: 0x260c09, oilRim: 0xff4d24, oilSheen: 0xff8c1a,
        rocketAccent: 0xff3b1f, rocketEm: 0xff2200, rocketFlame: 0xff5a1f, rocketHalo: 0xff4500,
      };
    }
    return {
      bombDome: 0x00aaff, bombRing: 0x00e5ff, bombStud: 0x38bdf8, bombStudEm: 0x0066ff, bombSpark: 0x45f3ff,
      oilBase: 0x071a30, oilRim: 0x00c8ff, oilSheen: 0x2f81f7,
      rocketAccent: 0x00b4ff, rocketEm: 0x0066ff, rocketFlame: 0x72f3ff, rocketHalo: 0x00aaff,
    };
  }

  class DangerRenderer3D {
    constructor(canvas, opts = {}) {
      this.canvas = canvas || null;
      this.THREE = global.THREE || null;
      this.available = false;
      this.fallbackReason = '';
      this.usedSafeProfile = false;
      this.renderer = null;
      this.scene = null;
      this.camera = null;
      this.currentMapId = '';
      this.currentBoundsKey = '';
      this.currentDangerKey = '';
      this.mapGroup = null;
      this.dynamicGroup = null;
      this.dangerGroup = null;
      this.dangerTopMat = null;
      this.dangerTopTex = null;
      this.dangerRimMat = null;
      this.dangerBadge = null;
      this.lavaFallTex = null;
      this.spillPuddleMats = [];
      this.steamPool = [];
      this.lavaCurtains = [];
      this.lavaSpillNotches = [];
      this.floorTexCache = new Map();
      this.skyTexCache = new Map();
      this.iconTexCache = new Map();
      this.sharedTex = {};
      this.studioEnvTex = null;
      this.boostMats = [];
      this.cornerTorches = [];
      this.crowdData = null;
      this._crowdAnimAccum = 0;
      this.karts = {};
      this.ghostClones = { blue: [], cyan: [], red: [], orange: [] };
      this.pickupPool = [];
      this.rocketPool = [];
      this.bombPool = [];
      this.empPool = [];
      this.oilPool = [];
      this.burstPool = [];
      this.driftPool = [];
      this.scorchPool = [];
      this.fxPool = [];
      this.trails = {};
      this.pillarMeshes = [];
      this.barrierMeshes = [];
      this.angledMeshes = [];
      this.lights = {};
      this.camState = {
        initialized: false,
        mode: '',
        pos: null,
        look: null,
        fov: 52,
        roll: 0,
        extraY: 0,
        prevFocusX: null,
        prevFocusZ: null,
        settleTimer: 0,
      };
      this.lastTime = 0;
      this.vw = 0;
      this.vh = 0;
      this.opts = opts;

      this._init();
    }

    _logFallback(reason) {
      const msg = String(reason || 'Unknown WebGL error');
      this.fallbackReason = msg;
      console.warn('[DANGER 3D Fallback]', msg);
    }

    _createWebGLRenderer(THREE) {
      const baseOpts = {
        canvas: this.canvas,
        alpha: false,
        powerPreference: 'default',
        failIfMajorPerformanceCaveat: false,
        preserveDrawingBuffer: false,
      };
      const errors = [];
      // Attempt 1: Standard WebGL2/WebGL with antialiasing & integrated-GPU-safe options
      try {
        const r = new THREE.WebGLRenderer(Object.assign({ antialias: true }, baseOpts));
        return { renderer: r, safeMode: false };
      } catch (err1) {
        errors.push(`std: ${err1 && err1.message ? err1.message : err1}`);
      }
      // Attempt 2: Retry once with antialias disabled for integrated/software GPUs (e.g., Edge ANGLE/WARP)
      try {
        const r = new THREE.WebGLRenderer(Object.assign({ antialias: false }, baseOpts));
        return { renderer: r, safeMode: true };
      } catch (err2) {
        errors.push(`noAA: ${err2 && err2.message ? err2.message : err2}`);
      }
      // Attempt 3: Explicit WebGL1 context fallback if WebGL2 driver creation fails
      try {
        if (this.canvas && typeof this.canvas.getContext === 'function') {
          const glOpts = {
            antialias: false,
            alpha: false,
            powerPreference: 'default',
            failIfMajorPerformanceCaveat: false,
            preserveDrawingBuffer: false,
          };
          const gl1 = this.canvas.getContext('webgl', glOpts) || this.canvas.getContext('experimental-webgl', glOpts);
          if (gl1 && typeof gl1.getParameter === 'function') {
            const r = new THREE.WebGLRenderer({
              canvas: this.canvas,
              context: gl1,
              antialias: false,
              alpha: false,
              preserveDrawingBuffer: false,
            });
            return { renderer: r, safeMode: true };
          }
        }
      } catch (err3) {
        errors.push(`webgl1: ${err3 && err3.message ? err3.message : err3}`);
      }
      throw new Error(errors.join(' | ') || 'WebGL context creation failed');
    }

    _init() {
      const THREE = this.THREE;
      if (!THREE || !THREE.WebGLRenderer) {
        this.available = false;
        this._logFallback('THREE.WebGLRenderer missing (vendor/three.min.js not loaded)');
        return;
      }
      if (!this.canvas) {
        this.available = false;
        this._logFallback('Missing #arena-3d-canvas element');
        return;
      }
      try {
        const created = this._createWebGLRenderer(THREE);
        const renderer = created.renderer;
        const safeMode = Boolean(created.safeMode);
        this.usedSafeProfile = safeMode;
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.12;
        if (THREE.sRGBEncoding !== undefined) {
          renderer.outputEncoding = THREE.sRGBEncoding;
        } else if (THREE.SRGBColorSpace !== undefined) {
          renderer.outputColorSpace = THREE.SRGBColorSpace;
        }
        try {
          renderer.shadowMap.enabled = !safeMode;
          if (!safeMode) renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        } catch (_) {
          if (renderer.shadowMap) renderer.shadowMap.enabled = false;
        }
        renderer.setPixelRatio(Math.min(global.devicePixelRatio || 1, safeMode ? 1 : 1.5));

        const scene = new THREE.Scene();
        scene.background = new THREE.Color(0x060b16);
        scene.fog = new THREE.FogExp2(0x060b16, 0.00042);

        const camera = new THREE.PerspectiveCamera(52, 16 / 9, 4, 9000);
        camera.zoom = 1;
        camera.position.set(0, 650, 120);
        camera.lookAt(0, 0, 0);

        const hemi = new THREE.HemisphereLight(0x99ccff, 0x162238, 0.85);
        scene.add(hemi);

        const keyLight = new THREE.DirectionalLight(0xfff5e8, 1.55);
        keyLight.position.set(-420, 760, -340);
        keyLight.castShadow = !safeMode;
        keyLight.shadow.mapSize.set(1024, 1024);
        keyLight.shadow.camera.near = 100;
        keyLight.shadow.camera.far = 3400;
        keyLight.shadow.camera.left = -1050;
        keyLight.shadow.camera.right = 1050;
        keyLight.shadow.camera.top = 750;
        keyLight.shadow.camera.bottom = -750;
        keyLight.shadow.bias = -0.0005;
        keyLight.shadow.normalBias = 0.04;
        scene.add(keyLight);

        const rimLight = new THREE.DirectionalLight(0x38e8ff, 0.55);
        rimLight.position.set(480, 320, 520);
        scene.add(rimLight);

        this.renderer = renderer;
        this.scene = scene;
        this.camera = camera;
        this.lights = { hemi, keyLight, rimLight };
        this.camState.pos = new THREE.Vector3();
        this.camState.look = new THREE.Vector3();
        this._scratchPos = new THREE.Vector3();
        this._scratchLook = new THREE.Vector3();

        this.mapGroup = new THREE.Group();
        this.dangerGroup = new THREE.Group();
        this.dynamicGroup = new THREE.Group();
        this.cutsceneGroup = new THREE.Group();
        this.cutsceneGroup.visible = false;
        this.cutsceneActors = null;
        this.victoryGroup = new THREE.Group();
        this.victoryGroup.visible = false;
        this.victoryConfettiPool = [];
        this._victoryConfettiFired = false;
        this._victoryFlashSprite = null;
        scene.add(this.mapGroup);
        scene.add(this.dangerGroup);
        scene.add(this.dynamicGroup);
        scene.add(this.cutsceneGroup);
        scene.add(this.victoryGroup);

        this._initSharedTextures();
        if (!safeMode) {
          this._initStudioEnvMap();
        }
        this._initPools();
        this._bindContextRecovery();
        this._bindZoomLock();
        this.available = true;
        this.fallbackReason = '';
      } catch (err) {
        this.available = false;
        this._logFallback(err && err.message ? err.message : String(err));
      }
    }

    _bindZoomLock() {
      if (!this.canvas || this._zoomLockBound) return;
      this._zoomLockBound = true;
      if (this.canvas.style) {
        this.canvas.style.touchAction = 'none';
        this.canvas.style.overscrollBehavior = 'none';
      }
      if (typeof this.canvas.addEventListener !== 'function') return;
      const blockZoom = (ev) => {
        if (ev && typeof ev.preventDefault === 'function') ev.preventDefault();
      };
      const blockPinch = (ev) => {
        if (ev && ev.touches && ev.touches.length > 1 && typeof ev.preventDefault === 'function') {
          ev.preventDefault();
        }
      };
      this.canvas.addEventListener('wheel', blockZoom, { passive: false });
      this.canvas.addEventListener('gesturestart', blockZoom, { passive: false });
      this.canvas.addEventListener('gesturechange', blockZoom, { passive: false });
      this.canvas.addEventListener('gestureend', blockZoom, { passive: false });
      this.canvas.addEventListener('touchstart', blockPinch, { passive: false });
      this.canvas.addEventListener('touchmove', blockPinch, { passive: false });
    }

    _bindContextRecovery() {
      if (!this.canvas || typeof this.canvas.addEventListener !== 'function' || this._contextRecoveryBound) return;
      this._contextRecoveryBound = true;
      this.canvas.addEventListener('webglcontextlost', (ev) => {
        if (ev && typeof ev.preventDefault === 'function') ev.preventDefault();
        this.available = false;
        this._logFallback('WebGL context lost');
      }, false);
      this.canvas.addEventListener('webglcontextrestored', () => {
        this.currentMapId = '';
        this.currentBoundsKey = '';
        this.currentDangerKey = '';
        this.floorTexCache.clear();
        this.skyTexCache.clear();
        this.iconTexCache.clear();
        try {
          this._initSharedTextures();
          if (!this.usedSafeProfile) this._initStudioEnvMap();
          this.available = true;
          this.fallbackReason = '';
        } catch (err) {
          this.available = false;
          this._logFallback(`WebGL context restore failed: ${err && err.message ? err.message : err}`);
        }
      }, false);
    }

    _initStudioEnvMap() {
      const THREE = this.THREE;
      try {
        const cv = document.createElement('canvas');
        cv.width = 256; cv.height = 128;
        const ctx = cv.getContext('2d');
        // Dark neutral studio bounce below, crisp slate-blue horizon, deep top ambient
        const bg = ctx.createLinearGradient(0, 0, 0, 128);
        bg.addColorStop(0.0, '#2a3648');
        bg.addColorStop(0.38, '#1b2433');
        bg.addColorStop(0.56, '#141a26');
        bg.addColorStop(0.75, '#0b0e16');
        bg.addColorStop(1.0, '#07090e');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, 256, 128);

        // Bright overhead twin softbox strips for crisp toy-clearcoat highlights
        const topBox = ctx.createLinearGradient(0, 8, 0, 44);
        topBox.addColorStop(0, 'rgba(255,255,255,0)');
        topBox.addColorStop(0.28, 'rgba(248,252,255,0.98)');
        topBox.addColorStop(0.55, 'rgba(255,255,255,1)');
        topBox.addColorStop(1, 'rgba(220,240,255,0)');
        ctx.fillStyle = topBox;
        ctx.fillRect(14, 8, 228, 36);
        ctx.fillStyle = 'rgba(255,255,255,0.92)';
        ctx.fillRect(36, 16, 86, 10);
        ctx.fillRect(138, 16, 86, 10);

        // Warm key-side band (left azimuth)
        const warm = ctx.createRadialGradient(58, 56, 4, 58, 56, 52);
        warm.addColorStop(0, 'rgba(255, 240, 206, 0.96)');
        warm.addColorStop(0.55, 'rgba(255, 204, 136, 0.42)');
        warm.addColorStop(1, 'rgba(255, 180, 100, 0)');
        ctx.fillStyle = warm;
        ctx.fillRect(0, 10, 128, 92);

        // Cool rim-side band (right azimuth)
        const cool = ctx.createRadialGradient(196, 54, 4, 196, 54, 54);
        cool.addColorStop(0, 'rgba(200, 242, 255, 0.95)');
        cool.addColorStop(0.55, 'rgba(104, 198, 255, 0.40)');
        cool.addColorStop(1, 'rgba(60, 150, 255, 0)');
        ctx.fillStyle = cool;
        ctx.fillRect(128, 10, 128, 92);

        const eqTex = this._configureTex(new THREE.CanvasTexture(cv), 1, 1, true);
        if (THREE.EquirectangularReflectionMapping !== undefined) {
          eqTex.mapping = THREE.EquirectangularReflectionMapping;
        }
        if (THREE.PMREMGenerator && this.renderer && typeof this.renderer.getContext === 'function') {
          const pmrem = new THREE.PMREMGenerator(this.renderer);
          if (typeof pmrem.compileEquirectangularShader === 'function') pmrem.compileEquirectangularShader();
          this.studioEnvTex = pmrem.fromEquirectangular(eqTex).texture;
          if (typeof pmrem.dispose === 'function') pmrem.dispose();
          if (typeof eqTex.dispose === 'function') eqTex.dispose();
        } else {
          this.studioEnvTex = eqTex;
        }
      } catch (err) {
        this.studioEnvTex = null;
      }
    }

    _configureTex(tex, repeatX = 1, repeatY = 1, isColor = true) {
      const THREE = this.THREE;
      if (isColor) {
        if (THREE.sRGBEncoding !== undefined) tex.encoding = THREE.sRGBEncoding;
        else if (THREE.SRGBColorSpace !== undefined) tex.colorSpace = THREE.SRGBColorSpace;
      }
      if (repeatX !== 1 || repeatY !== 1) {
        tex.wrapS = THREE.RepeatWrapping;
        tex.wrapT = THREE.RepeatWrapping;
        tex.repeat.set(repeatX, repeatY);
      }
      if (this.renderer && this.renderer.capabilities && typeof this.renderer.capabilities.getMaxAnisotropy === 'function') {
        tex.anisotropy = Math.min(8, this.renderer.capabilities.getMaxAnisotropy());
      }
      tex.needsUpdate = true;
      return tex;
    }

    _initSharedTextures() {
      const THREE = this.THREE;

      // High-res longitudinal fluted bark grain texture (512x512, matte brown timber)
      // Vertical furrows map along CylinderGeometry V (log/stump length) so grain runs naturally without stretching
      const barkCv = document.createElement('canvas');
      barkCv.width = 512; barkCv.height = 512;
      const bk = barkCv.getContext('2d');
      bk.fillStyle = '#4e2b15';
      bk.fillRect(0, 0, 512, 512);
      for (let i = 0; i < 64; i++) {
        const x = (i / 64) * 512;
        const w = 4 + hash2(i, 1, 9) * 6.5;
        bk.fillStyle = i % 3 === 0 ? 'rgba(24, 10, 4, 0.72)' : i % 2 === 0 ? 'rgba(116, 69, 39, 0.42)' : 'rgba(54, 28, 13, 0.56)';
        bk.fillRect(x, 0, w, 512);
        // Crisp walnut bevel ridge highlight beside dark furrow
        if (i % 3 === 0) {
          bk.fillStyle = 'rgba(176, 124, 76, 0.28)';
          bk.fillRect(x + w, 0, 2.0, 512);
        }
      }
      // Fine jagged bark ridge cracks & cross fibers
      for (let i = 0; i < 680; i++) {
        const gx = hash2(i, 2, 13) * 512;
        const gy = hash2(i, 3, 13) * 512;
        const gl = 14 + hash2(i, 4, 13) * 44;
        bk.fillStyle = hash2(i, 5, 13) > 0.62 ? 'rgba(218, 176, 122, 0.22)' : 'rgba(22, 10, 4, 0.44)';
        bk.fillRect(gx, gy, hash2(i, 11, 13) > 0.5 ? 2.2 : 1.3, gl);
      }
      // Subtle forest moss flecks
      for (let i = 0; i < 22; i++) {
        bk.fillStyle = i % 2 === 0 ? 'rgba(54, 124, 64, 0.38)' : 'rgba(84, 152, 76, 0.24)';
        bk.beginPath();
        bk.ellipse(hash2(i, 6, 17) * 512, hash2(i, 7, 17) * 512, 5 + hash2(i, 8, 17) * 7, 10 + hash2(i, 9, 17) * 18, 0, 0, Math.PI * 2);
        bk.fill();
      }
      this.sharedTex.bark = this._configureTex(new THREE.CanvasTexture(barkCv), 1, 1, true);
      this.sharedTex.bark.wrapS = THREE.RepeatWrapping;
      this.sharedTex.bark.wrapT = THREE.RepeatWrapping;

      // High-res wood cut end-grain texture (512x512, crisp tan rings)
      const ringCv = document.createElement('canvas');
      ringCv.width = 512; ringCv.height = 512;
      const rg = ringCv.getContext('2d');
      const rGrad = rg.createRadialGradient(232, 224, 16, 256, 256, 252);
      rGrad.addColorStop(0, '#f3d9ac');
      rGrad.addColorStop(0.55, '#dcb37b');
      rGrad.addColorStop(0.86, '#b98952');
      rGrad.addColorStop(0.92, '#4b2914');
      rGrad.addColorStop(1, '#2f1809');
      rg.fillStyle = rGrad;
      rg.fillRect(0, 0, 512, 512);
      for (let rad = 28; rad <= 212; rad += 20) {
        rg.strokeStyle = rad % 40 === 0 ? 'rgba(112, 68, 30, 0.56)' : 'rgba(150, 98, 48, 0.40)';
        rg.lineWidth = rad % 60 === 0 ? 5.2 : 3.2;
        rg.beginPath();
        for (let k = 0; k <= 40; k++) {
          const a = (k / 40) * Math.PI * 2;
          const wob = 1 + Math.sin(a * 3 + rad * 0.05) * 0.036;
          const px = 256 + Math.cos(a) * rad * wob;
          const py = 256 + Math.sin(a) * rad * wob;
          if (k === 0) rg.moveTo(px, py); else rg.lineTo(px, py);
        }
        rg.stroke();
      }
      rg.fillStyle = '#784a22';
      rg.beginPath(); rg.arc(256, 256, 15, 0, Math.PI * 2); rg.fill();
      rg.strokeStyle = 'rgba(54, 26, 10, 0.62)';
      rg.lineWidth = 6.0;
      rg.beginPath(); rg.moveTo(256, 256); rg.lineTo(408, 324); rg.stroke();
      this.sharedTex.woodEnd = this._configureTex(new THREE.CanvasTexture(ringCv), 1, 1, true);

      // Asymmetric churning molten magma pool texture (dark fractured basalt slabs + meandering hot channels, NO round crust discs)
      const lavaCv = document.createElement('canvas');
      lavaCv.width = 512; lavaCv.height = 512;
      const lv = lavaCv.getContext('2d');
      lv.fillStyle = '#190404';
      lv.fillRect(0, 0, 512, 512);
      // Broad uneven glowing under-magma basins (deep dark-red edges -> hot orange interior)
      for (let i = 0; i < 16; i++) {
        const lx = hash2(i, 1, 31) * 512, ly = hash2(i, 2, 31) * 512;
        const lr = 58 + hash2(i, 3, 31) * 112;
        const lg = lv.createRadialGradient(lx, ly, 4, lx, ly, lr);
        lg.addColorStop(0, 'rgba(255, 196, 48, 0.92)');
        lg.addColorStop(0.28, 'rgba(255, 72, 0, 0.85)');
        lg.addColorStop(0.64, 'rgba(116, 12, 6, 0.72)');
        lg.addColorStop(1, 'rgba(22, 4, 5, 0)');
        lv.fillStyle = lg;
        lv.save();
        lv.translate(lx, ly);
        lv.rotate(hash2(i, 4, 31) * Math.PI);
        lv.scale(1.0, 0.45 + hash2(i, 5, 31) * 0.45);
        lv.beginPath(); lv.arc(0, 0, lr, 0, Math.PI * 2); lv.fill();
        lv.restore();
      }
      // Meandering interconnected molten river channels
      for (let i = 0; i < 18; i++) {
        const sx = hash2(i, 1, 52) * 512, sy = hash2(i, 2, 52) * 512;
        const c1x = sx + (hash2(i, 3, 52) - 0.5) * 190, c1y = sy + (hash2(i, 4, 52) - 0.5) * 190;
        const ex = sx + (hash2(i, 5, 52) - 0.5) * 310, ey = sy + (hash2(i, 6, 52) - 0.5) * 310;
        const mx = (sx + ex) * 0.5 + (hash2(i, 7, 52) - 0.5) * 110;
        const my = (sy + ey) * 0.5 + (hash2(i, 8, 52) - 0.5) * 110;
        const passes = [
          { col: 'rgba(128, 18, 6, 0.72)', w: 24 },
          { col: 'rgba(255, 78, 0, 0.88)', w: 11 },
          { col: 'rgba(255, 198, 56, 0.94)', w: 4.5 },
          { col: 'rgba(255, 245, 180, 0.88)', w: 1.6 },
        ];
        for (const ps of passes) {
          lv.strokeStyle = ps.col; lv.lineWidth = ps.w; lv.lineCap = 'round';
          lv.beginPath(); lv.moveTo(sx, sy); lv.quadraticCurveTo(c1x, c1y, mx, my); lv.quadraticCurveTo(mx, my, ex, ey); lv.stroke();
        }
      }
      // Angular fractured dark basalt crust slabs (asymmetric shards breaking up magma flow)
      for (let i = 0; i < 34; i++) {
        const cx = hash2(i, 1, 77) * 512, cy = hash2(i, 2, 77) * 512;
        const rx = 20 + hash2(i, 3, 77) * 54;
        const ry = 10 + hash2(i, 4, 77) * 28;
        const rot = hash2(i, 5, 77) * Math.PI * 2;
        const verts = 5 + (i % 4);
        lv.save(); lv.translate(cx, cy); lv.rotate(rot);
        lv.beginPath();
        for (let k = 0; k < verts; k++) {
          const a = (k / verts) * Math.PI * 2 + (hash2(i, k, 78) - 0.5) * 0.45;
          const j = 0.58 + hash2(i, k + 9, 78) * 0.56;
          const px = Math.cos(a) * rx * j, py = Math.sin(a) * ry * j;
          if (k === 0) lv.moveTo(px, py); else lv.lineTo(px, py);
        }
        lv.closePath();
        lv.fillStyle = i % 3 === 0 ? '#140608' : i % 2 === 0 ? '#200809' : '#2a0b0a';
        lv.fill();
        lv.strokeStyle = 'rgba(255, 84, 0, 0.42)';
        lv.lineWidth = 2.0;
        lv.stroke();
        lv.restore();
      }
      // Fine white-gold fracture veins
      for (let i = 0; i < 20; i++) {
        const sx = hash2(i, 5, 35) * 512, sy = hash2(i, 6, 35) * 512;
        const mx = sx + (hash2(i, 7, 35) - 0.5) * 140, my = sy + (hash2(i, 8, 35) - 0.5) * 140;
        const ex = sx + (hash2(i, 9, 35) - 0.5) * 240, ey = sy + (hash2(i, 10, 35) - 0.5) * 240;
        lv.strokeStyle = 'rgba(255, 92, 0, 0.85)';
        lv.lineWidth = 4.6;
        lv.beginPath(); lv.moveTo(sx, sy); lv.quadraticCurveTo(mx, my, ex, ey); lv.stroke();
        lv.strokeStyle = 'rgba(255, 240, 146, 0.92)';
        lv.lineWidth = 1.6;
        lv.beginPath(); lv.moveTo(sx, sy); lv.quadraticCurveTo(mx, my, ex, ey); lv.stroke();
      }
      this.sharedTex.lava = this._configureTex(new THREE.CanvasTexture(lavaCv), 2, 2, true);
      this.sharedTex.lava.wrapS = THREE.RepeatWrapping;
      this.sharedTex.lava.wrapT = THREE.RepeatWrapping;

      // Vertical falling molten lava curtain/waterfall texture (tileable vertically for downward UV scroll)
      const lfCv = document.createElement('canvas');
      lfCv.width = 128; lfCv.height = 256;
      const lf = lfCv.getContext('2d');
      lf.clearRect(0, 0, 128, 256);
      const baseFallG = lf.createLinearGradient(0, 0, 128, 0);
      baseFallG.addColorStop(0, 'rgba(60, 8, 4, 0)');
      baseFallG.addColorStop(0.14, 'rgba(138, 18, 4, 0.82)');
      baseFallG.addColorStop(0.5, 'rgba(255, 98, 0, 0.96)');
      baseFallG.addColorStop(0.86, 'rgba(138, 18, 4, 0.82)');
      baseFallG.addColorStop(1, 'rgba(60, 8, 4, 0)');
      lf.fillStyle = baseFallG;
      lf.fillRect(0, 0, 128, 256);
      // Tileable downward molten streaks & cooling crust flecks
      for (let i = 0; i < 24; i++) {
        const x = 14 + hash2(i, 1, 93) * 100;
        const w = 4 + hash2(i, 2, 93) * 14;
        const y0 = hash2(i, 3, 93) * 256;
        const len = 46 + hash2(i, 4, 93) * 110;
        const col = i % 5 === 0 ? 'rgba(38, 8, 8, 0.78)' : i % 3 === 0 ? 'rgba(255, 240, 138, 0.92)' : 'rgba(255, 168, 24, 0.86)';
        lf.fillStyle = col;
        for (const dy of [-256, 0, 256]) {
          lf.beginPath();
          lf.roundRect ? lf.roundRect(x - w * 0.5, y0 + dy, w, len, w * 0.45) : lf.rect(x - w * 0.5, y0 + dy, w, len);
          lf.fill();
        }
      }
      this.sharedTex.lavaFall = this._configureTex(new THREE.CanvasTexture(lfCv), 1, 1, true);
      this.sharedTex.lavaFall.wrapS = THREE.ClampToEdgeWrapping;
      this.sharedTex.lavaFall.wrapT = THREE.RepeatWrapping;

      // Water moat animated tile texture (EMERALD TURF)
      const moatCv = document.createElement('canvas');
      moatCv.width = 256; moatCv.height = 256;
      const mt = moatCv.getContext('2d');
      mt.fillStyle = '#0a4457';
      mt.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 20; i++) {
        const mx = hash2(i, 1, 41) * 256, my = hash2(i, 2, 41) * 256;
        const mr = 22 + hash2(i, 3, 41) * 46;
        const mg = mt.createRadialGradient(mx, my, 2, mx, my, mr);
        mg.addColorStop(0, 'rgba(103, 232, 249, 0.52)');
        mg.addColorStop(0.5, 'rgba(14, 116, 144, 0.44)');
        mg.addColorStop(1, 'rgba(6, 38, 52, 0)');
        mt.fillStyle = mg;
        mt.beginPath(); mt.arc(mx, my, mr, 0, Math.PI * 2); mt.fill();
      }
      mt.strokeStyle = 'rgba(186, 246, 255, 0.42)';
      mt.lineWidth = 2.2;
      for (let r = 0; r < 10; r++) {
        const ry = (r / 10) * 256 + 12;
        mt.beginPath();
        for (let x = 0; x <= 256; x += 16) {
          const y = ry + Math.sin((x / 256) * Math.PI * 2 + r * 0.9) * 6;
          if (x === 0) mt.moveTo(x, y); else mt.lineTo(x, y);
        }
        mt.stroke();
      }
      this.sharedTex.moat = this._configureTex(new THREE.CanvasTexture(moatCv), 2, 2, true);
      this.sharedTex.moat.wrapS = THREE.RepeatWrapping;
      this.sharedTex.moat.wrapT = THREE.RepeatWrapping;

      // Industrial hazard stripes (molten_foundry barriers)
      const hazCv = document.createElement('canvas');
      hazCv.width = 128; hazCv.height = 128;
      const hz = hazCv.getContext('2d');
      hz.fillStyle = '#241d19';
      hz.fillRect(0, 0, 128, 128);
      hz.fillStyle = '#e59a1a';
      for (let x = -128; x < 256; x += 32) {
        hz.beginPath();
        hz.moveTo(x, 128); hz.lineTo(x + 16, 128);
        hz.lineTo(x + 16 + 128, 0); hz.lineTo(x + 128, 0);
        hz.closePath(); hz.fill();
      }
      this.sharedTex.hazard = this._configureTex(new THREE.CanvasTexture(hazCv), 1, 1, true);
      this.sharedTex.hazard.wrapS = THREE.RepeatWrapping;
      this.sharedTex.hazard.wrapT = THREE.RepeatWrapping;

      // Crisp grounded contact shadow disc (rich dark core for strong kart grounding)
      const shCv = document.createElement('canvas');
      shCv.width = 128; shCv.height = 128;
      const sh = shCv.getContext('2d');
      const sg = sh.createRadialGradient(64, 64, 12, 64, 64, 60);
      sg.addColorStop(0, 'rgba(0, 0, 0, 0.90)');
      sg.addColorStop(0.58, 'rgba(0, 0, 0, 0.62)');
      sg.addColorStop(0.84, 'rgba(0, 0, 0, 0.22)');
      sg.addColorStop(1, 'rgba(0, 0, 0, 0)');
      sh.fillStyle = sg;
      sh.fillRect(0, 0, 128, 128);
      this.sharedTex.shadow = this._configureTex(new THREE.CanvasTexture(shCv), 1, 1, true);

      // Soft radial glow sprite texture for 3D rocket tail halo
      const rgCv = document.createElement('canvas');
      rgCv.width = 64; rgCv.height = 64;
      const rgl = rgCv.getContext('2d');
      const rgg = rgl.createRadialGradient(32, 32, 2, 32, 32, 30);
      rgg.addColorStop(0, 'rgba(255, 255, 255, 1.0)');
      rgg.addColorStop(0.28, 'rgba(255, 245, 210, 0.72)');
      rgg.addColorStop(0.62, 'rgba(255, 210, 120, 0.24)');
      rgg.addColorStop(1, 'rgba(255, 180, 60, 0)');
      rgl.fillStyle = rgg;
      rgl.fillRect(0, 0, 64, 64);
      this.sharedTex.rocketGlow = this._configureTex(new THREE.CanvasTexture(rgCv), 1, 1, true);

      // Tapered alpha-gradient speed ribbon texture (u=0 transparent tail -> u=1 bright head, soft v edges)
      const rbCv = document.createElement('canvas');
      rbCv.width = 128; rbCv.height = 32;
      const rbx = rbCv.getContext('2d');
      const rbg = rbx.createLinearGradient(0, 0, 128, 0);
      rbg.addColorStop(0, 'rgba(255, 255, 255, 0)');
      rbg.addColorStop(0.35, 'rgba(255, 255, 255, 0.35)');
      rbg.addColorStop(0.82, 'rgba(255, 255, 255, 0.88)');
      rbg.addColorStop(1, 'rgba(255, 255, 255, 1.0)');
      rbx.fillStyle = rbg;
      rbx.fillRect(0, 0, 128, 32);
      rbx.globalCompositeOperation = 'destination-in';
      const rbvg = rbx.createLinearGradient(0, 0, 0, 32);
      rbvg.addColorStop(0, 'rgba(0, 0, 0, 0)');
      rbvg.addColorStop(0.24, 'rgba(0, 0, 0, 1)');
      rbvg.addColorStop(0.76, 'rgba(0, 0, 0, 1)');
      rbvg.addColorStop(1, 'rgba(0, 0, 0, 0)');
      rbx.fillStyle = rbvg;
      rbx.fillRect(0, 0, 128, 32);
      this.sharedTex.rocketRibbon = this._configureTex(new THREE.CanvasTexture(rbCv), 1, 1, true);

      // Bright crisp daytime outdoor stadium sky dome texture (EMERALD TURF)
      const skyCv = document.createElement('canvas');
      skyCv.width = 512; skyCv.height = 256;
      const sk = skyCv.getContext('2d');
      const skG = sk.createLinearGradient(0, 0, 0, 256);
      skG.addColorStop(0, '#3687cf');
      skG.addColorStop(0.36, '#6bbef0');
      skG.addColorStop(0.58, '#bce5fc');
      skG.addColorStop(0.78, '#dcf1ff');
      skG.addColorStop(1, '#98d2f0');
      sk.fillStyle = skG;
      sk.fillRect(0, 0, 512, 256);
      // Subtle clean daytime sun halo
      const sunG = sk.createRadialGradient(148, 122, 6, 148, 122, 82);
      sunG.addColorStop(0, 'rgba(255, 252, 238, 0.72)');
      sunG.addColorStop(0.4, 'rgba(255, 244, 212, 0.28)');
      sunG.addColorStop(1, 'rgba(255, 244, 212, 0)');
      sk.fillStyle = sunG;
      sk.fillRect(0, 0, 512, 256);
      this.sharedTex.daySky = this._configureTex(new THREE.CanvasTexture(skyCv), 1, 1, true);

      // Balanced matte outdoor stadium crowd texture (EMERALD TURF — no blown-out glow)
      const crDayCv = document.createElement('canvas');
      crDayCv.width = 256; crDayCv.height = 128;
      const cd = crDayCv.getContext('2d');
      cd.fillStyle = '#556474';
      cd.fillRect(0, 0, 256, 128);
      for (let row = 0; row < 6; row++) {
        const y = row * 21 + 4;
        cd.fillStyle = row % 2 === 0 ? 'rgba(220,230,240,0.12)' : 'rgba(24,32,42,0.28)';
        cd.fillRect(0, y, 256, 8);
        for (let col = 0; col < 32; col++) {
          const r = hash2(col, row, 99);
          if (r < 0.24) continue;
          const tint = r > 0.78 ? '#1d6cc2' : r > 0.56 ? '#be2836' : r > 0.42 ? '#c99b1e' : '#cbd5e1';
          cd.fillStyle = tint;
          cd.beginPath(); cd.arc(col * 8 + 4, y + 6, 2.7, 0, Math.PI * 2); cd.fill();
        }
      }
      this.sharedTex.crowdDay = this._configureTex(new THREE.CanvasTexture(crDayCv), 6, 1, true);
      this.sharedTex.crowdDay.wrapS = THREE.RepeatWrapping;
      this.sharedTex.crowdDay.wrapT = THREE.RepeatWrapping;

      // Striped referee jersey texture for 3D pre-match handshake scene
      const rjCv = document.createElement('canvas');
      rjCv.width = 128; rjCv.height = 128;
      const rj = rjCv.getContext('2d');
      rj.fillStyle = '#f8fafc';
      rj.fillRect(0, 0, 128, 128);
      rj.fillStyle = '#11161f';
      for (let x = 0; x < 128; x += 16) rj.fillRect(x, 0, 8, 128);
      this.sharedTex.refJersey = this._configureTex(new THREE.CanvasTexture(rjCv), 1, 1, true);

      // Boost pad chevron texture
      const bpCv = document.createElement('canvas');
      bpCv.width = 128; bpCv.height = 128;
      const bp = bpCv.getContext('2d');
      bp.fillStyle = '#071b21';
      bp.fillRect(0, 0, 128, 128);
      bp.strokeStyle = '#38f8b0';
      bp.lineWidth = 5;
      bp.strokeRect(6, 6, 116, 116);
      bp.lineCap = 'round'; bp.lineJoin = 'round';
      for (const ox of [44, 78]) {
        bp.strokeStyle = ox === 78 ? '#ffffff' : '#38f8b0';
        bp.lineWidth = 10;
        bp.beginPath();
        bp.moveTo(ox - 18, 32); bp.lineTo(ox + 16, 64); bp.lineTo(ox - 18, 96);
        bp.stroke();
      }
      this.sharedTex.boostPad = this._configureTex(new THREE.CanvasTexture(bpCv), 1, 1, true);

      // Distant stadium crowd stand texture (softly darkened for depth)
      const crCv = document.createElement('canvas');
      crCv.width = 256; crCv.height = 128;
      const cr = crCv.getContext('2d');
      cr.fillStyle = '#0a111f';
      cr.fillRect(0, 0, 256, 128);
      for (let row = 0; row < 6; row++) {
        const y = row * 21 + 4;
        cr.fillStyle = row % 2 === 0 ? 'rgba(255,255,255,0.035)' : 'rgba(0,0,0,0.22)';
        cr.fillRect(0, y, 256, 8);
        for (let col = 0; col < 32; col++) {
          const r = hash2(col, row, 88);
          if (r < 0.22) continue;
          const tint = r > 0.78 ? '#1f4e6e' : r > 0.56 ? '#5e1e33' : '#263042';
          cr.fillStyle = tint;
          cr.beginPath(); cr.arc(col * 8 + 4, y + 6, 2.8, 0, Math.PI * 2); cr.fill();
        }
      }
      cr.fillStyle = 'rgba(2, 5, 12, 0.42)';
      cr.fillRect(0, 0, 256, 128);
      this.sharedTex.crowd = this._configureTex(new THREE.CanvasTexture(crCv), 6, 1, true);
      this.sharedTex.crowd.wrapS = THREE.RepeatWrapping;
      this.sharedTex.crowd.wrapT = THREE.RepeatWrapping;
    }

    _getPickupIconTex(key) {
      if (this.iconTexCache.has(key)) return this.iconTexCache.get(key);
      const THREE = this.THREE;
      const color = PICKUP_COLORS[key] || '#00e5ff';
      const cv = document.createElement('canvas');
      cv.width = 192; cv.height = 192;
      const c = cv.getContext('2d');

      // Dark matte cube face with bold emissive bevel rim
      c.fillStyle = '#0c1322';
      c.fillRect(0, 0, 192, 192);
      const bg = c.createRadialGradient(96, 96, 14, 96, 96, 108);
      bg.addColorStop(0, color + '3d');
      bg.addColorStop(1, '#090f1c');
      c.fillStyle = bg;
      c.fillRect(0, 0, 192, 192);
      traceRoundRect(c, 12, 12, 168, 168, 26);
      c.strokeStyle = color;
      c.lineWidth = 10;
      c.stroke();
      traceRoundRect(c, 22, 22, 148, 148, 18);
      c.strokeStyle = 'rgba(255,255,255,0.28)';
      c.lineWidth = 2.5;
      c.stroke();

      c.save();
      c.translate(96, 96);
      if (key === 'bomb') {
        c.fillStyle = '#1b1d28';
        c.strokeStyle = '#ff6b81';
        c.lineWidth = 5;
        c.beginPath(); c.arc(0, 10, 42, 0, Math.PI * 2); c.fill(); c.stroke();
        c.fillStyle = '#ff2a55';
        c.beginPath(); c.arc(-14, -4, 12, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#475569';
        c.fillRect(-12, -40, 24, 16);
        c.strokeStyle = '#ffd166'; c.lineWidth = 6; c.lineCap = 'round';
        c.beginPath(); c.moveTo(0, -40); c.quadraticCurveTo(18, -58, 34, -46); c.stroke();
        c.fillStyle = '#fff3b0';
        c.beginPath(); c.arc(36, -46, 10, 0, Math.PI * 2); c.fill();
      } else if (key === 'ghost') {
        c.fillStyle = '#6dffc9';
        c.strokeStyle = '#e6fff5';
        c.lineWidth = 4;
        c.beginPath();
        c.moveTo(-38, 44);
        c.lineTo(-38, -8);
        c.arc(0, -8, 38, Math.PI, 0, false);
        c.lineTo(38, 44);
        c.lineTo(24, 30); c.lineTo(10, 44); c.lineTo(0, 30); c.lineTo(-10, 44); c.lineTo(-24, 30);
        c.closePath(); c.fill(); c.stroke();
        c.fillStyle = '#07221d';
        c.beginPath(); c.ellipse(-15, -6, 8, 12, 0.16, 0, Math.PI * 2); c.fill();
        c.beginPath(); c.ellipse(15, -6, 8, 12, -0.16, 0, Math.PI * 2); c.fill();
      } else if (key === 'shield') {
        c.fillStyle = 'rgba(0,229,255,0.28)';
        c.strokeStyle = '#72f3ff';
        c.lineWidth = 8;
        c.beginPath();
        c.moveTo(0, -52); c.lineTo(44, -32); c.lineTo(38, 12);
        c.quadraticCurveTo(22, 42, 0, 56);
        c.quadraticCurveTo(-22, 42, -38, 12);
        c.lineTo(-44, -32); c.closePath(); c.fill(); c.stroke();
        c.fillStyle = '#ffffff';
        c.beginPath(); c.arc(0, -2, 11, 0, Math.PI * 2); c.fill();
      } else if (key === 'turbo') {
        c.fillStyle = '#ffd166';
        c.strokeStyle = '#fff8dc';
        c.lineWidth = 4;
        c.beginPath();
        c.moveTo(10, -54); c.lineTo(-32, 8); c.lineTo(2, 8);
        c.lineTo(-10, 54); c.lineTo(34, -8); c.lineTo(0, -8);
        c.closePath(); c.fill(); c.stroke();
      } else if (key === 'emp') {
        c.strokeStyle = '#7aa2ff'; c.lineWidth = 8;
        c.beginPath(); c.arc(0, 0, 44, 0, Math.PI * 2); c.stroke();
        c.strokeStyle = '#9be7ff'; c.lineWidth = 5;
        c.beginPath(); c.arc(0, 0, 28, 0, Math.PI * 2); c.stroke();
        c.fillStyle = '#ffffff';
        c.beginPath();
        c.moveTo(8, -28); c.lineTo(-14, 4); c.lineTo(2, 4); c.lineTo(-8, 28); c.lineTo(14, -4); c.lineTo(-2, -4);
        c.closePath(); c.fill();
      } else if (key === 'oil') {
        c.fillStyle = '#6c2bd9';
        c.strokeStyle = '#d8b4fe';
        c.lineWidth = 6;
        c.beginPath();
        c.moveTo(0, -48);
        c.bezierCurveTo(38, -2, 42, 36, 0, 44);
        c.bezierCurveTo(-42, 36, -38, -2, 0, -48);
        c.closePath(); c.fill(); c.stroke();
        c.fillStyle = 'rgba(255,255,255,0.65)';
        c.beginPath(); c.ellipse(-12, 10, 7, 15, -0.3, 0, Math.PI * 2); c.fill();
      } else if (key === 'rocket1' || key === 'rocket3') {
        const drawRkt = (ox, oy, ang, sc, col) => {
          c.save();
          c.translate(ox, oy); c.rotate(ang); c.scale(sc, sc);
          c.fillStyle = col; c.strokeStyle = '#ffffff'; c.lineWidth = 3.5;
          c.beginPath();
          c.moveTo(0, -34); c.lineTo(12, -10); c.lineTo(12, 20); c.lineTo(-12, 20); c.lineTo(-12, -10);
          c.closePath(); c.fill(); c.stroke();
          c.fillStyle = '#ff6b6b';
          c.beginPath(); c.moveTo(-12, 10); c.lineTo(-22, 24); c.lineTo(-12, 22); c.closePath(); c.fill();
          c.beginPath(); c.moveTo(12, 10); c.lineTo(22, 24); c.lineTo(12, 22); c.closePath(); c.fill();
          c.fillStyle = '#fff3b0';
          c.beginPath(); c.moveTo(-6, 20); c.lineTo(0, 34); c.lineTo(6, 20); c.closePath(); c.fill();
          c.restore();
        };
        if (key === 'rocket1') {
          drawRkt(-2, -10, 0.42, 1.05, '#e879f9');
        } else {
          drawRkt(-30, -2, -0.26, 0.72, '#ffb703');
          drawRkt(30, -2, 0.26, 0.72, '#ffb703');
          drawRkt(0, -14, 0, 0.84, '#ffe066');
        }
        // Unmistakable x1 / x3 pill badge at bottom of cube face
        c.fillStyle = '#090f1d';
        c.strokeStyle = color;
        c.lineWidth = 4;
        traceRoundRect(c, -28, 30, 56, 30, 12);
        c.fill(); c.stroke();
        c.fillStyle = '#ffffff';
        c.font = '900 22px Orbitron, "Segoe UI", system-ui, sans-serif';
        c.textAlign = 'center'; c.textBaseline = 'middle';
        c.fillText(key === 'rocket3' ? 'x3' : 'x1', 0, 46);
      }
      c.restore();

      const tex = this._configureTex(new THREE.CanvasTexture(cv), 1, 1, true);
      this.iconTexCache.set(key, tex);
      return tex;
    }

    _getFloorTexture(mapId, width, height) {
      const key = `${mapId}`;
      if (this.floorTexCache.has(key)) return this.floorTexCache.get(key);
      const THREE = this.THREE;
      const cw = 1024;
      const ch = Math.max(512, Math.round(cw * (height / Math.max(1, width))));
      const cv = document.createElement('canvas');
      cv.width = cw; cv.height = ch;
      const ctx = cv.getContext('2d');
      const cx = cw * 0.5, cy = ch * 0.5, minD = Math.min(cw, ch);

      if (mapId === 'emerald_turf') {
        // Rich saturated emerald & lime checkered grass (bright daytime stadium look)
        const cols = 12, rows = 8;
        const sqW = cw / cols, sqH = ch / rows;
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const isLight = (r + c) % 2 === 0;
            ctx.fillStyle = isLight ? '#2f8a3e' : '#1d662d';
            ctx.fillRect(c * sqW, r * sqH, sqW + 0.5, sqH + 0.5);
            ctx.fillStyle = isLight ? 'rgba(220, 255, 190, 0.045)' : 'rgba(6, 22, 10, 0.08)';
            ctx.fillRect(c * sqW, r * sqH, sqW, sqH * 0.5);
          }
        }
        // Fine matte organic grass blade grain
        for (let i = 0; i < 2400; i++) {
          const x = hash2(i, 1, 77) * cw, y = hash2(i, 2, 77) * ch, v = hash2(i, 3, 77);
          ctx.fillStyle = v > 0.55 ? 'rgba(164, 232, 134, 0.16)' : 'rgba(8, 32, 14, 0.24)';
          ctx.fillRect(x, y, v > 0.78 ? 2 : 1.2, v > 0.4 ? 4 : 2.5);
        }
        // Soft mowed racing lane guide band
        const trPadX = cw * 0.085, trPadY = ch * 0.105;
        const trW = cw - trPadX * 2, trH = ch - trPadY * 2;
        const trR = Math.min(trW, trH) * 0.26;
        traceRoundRect(ctx, trPadX, trPadY, trW, trH, trR);
        ctx.strokeStyle = 'rgba(196, 232, 180, 0.095)';
        ctx.lineWidth = minD * 0.15;
        ctx.stroke();

        // Crisp cream outer & inner drive lines + dashed center guide
        const outerP = minD * 0.055;
        traceRoundRect(ctx, outerP, outerP * 0.95, cw - outerP * 2, ch - outerP * 1.9, trR * 1.08);
        ctx.strokeStyle = 'rgba(244, 241, 222, 0.62)';
        ctx.lineWidth = 4.2;
        ctx.stroke();
        const innerP = minD * 0.165;
        traceRoundRect(ctx, innerP, innerP * 0.95, cw - innerP * 2, ch - innerP * 1.9, trR * 0.72);
        ctx.strokeStyle = 'rgba(244, 241, 222, 0.42)';
        ctx.lineWidth = 3.0;
        ctx.stroke();
        const midP = (outerP + innerP) * 0.5;
        traceRoundRect(ctx, midP, midP * 0.95, cw - midP * 2, ch - midP * 1.9, trR * 0.9);
        ctx.strokeStyle = 'rgba(244, 241, 222, 0.64)';
        ctx.lineWidth = 3.2;
        ctx.setLineDash([24, 20]);
        ctx.stroke();
        ctx.setLineDash([]);

        // Midfield painted line & center circle
        ctx.strokeStyle = 'rgba(244, 241, 222, 0.36)';
        ctx.lineWidth = 3.0;
        ctx.beginPath(); ctx.arc(cx, cy, minD * 0.25, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(cx, outerP * 0.95); ctx.lineTo(cx, ch - outerP * 0.95); ctx.stroke();

        // Corner turn chevron markers pointing clockwise flow
        const corners = [
          [cw * 0.105, ch * 0.145, -Math.PI * 0.25],
          [cw * 0.895, ch * 0.145, Math.PI * 0.25],
          [cw * 0.895, ch * 0.855, Math.PI * 0.75],
          [cw * 0.105, ch * 0.855, -Math.PI * 0.75],
        ];
        for (const [tx, ty, ang] of corners) {
          ctx.save(); ctx.translate(tx, ty); ctx.rotate(ang);
          for (let k = -1; k <= 1; k++) {
            const ox = k * 14;
            ctx.strokeStyle = k === 0 ? 'rgba(244, 211, 94, 0.86)' : 'rgba(244, 241, 222, 0.72)';
            ctx.lineWidth = 3.6; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
            ctx.beginPath(); ctx.moveTo(ox - 7, -10); ctx.lineTo(ox + 6, 0); ctx.lineTo(ox - 7, 10); ctx.stroke();
          }
          ctx.restore();
        }
      } else if (mapId === 'ice_glacier') {
        // Bright alpine packed snowfield + glossy arctic frozen-lake center drifting oval
        const bg = ctx.createRadialGradient(cx, cy, 40, cx, cy, cw * 0.70);
        bg.addColorStop(0, '#eaf9ff'); bg.addColorStop(1, '#bde6fa');
        ctx.fillStyle = bg; ctx.fillRect(0, 0, cw, ch);
        // Sculpted snow drift bands & subtle frost sparkle
        for (let i = 0; i < 60; i++) {
          const sx = hash2(i, 1, 31) * cw, sy = hash2(i, 2, 31) * ch, sr = 28 + hash2(i, 3, 31) * 56;
          ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.45)' : 'rgba(125,211,252,0.22)';
          ctx.beginPath(); ctx.ellipse(sx, sy, sr, sr * 0.48, 0.3, 0, Math.PI * 2); ctx.fill();
        }
        // Dashed arctic track line around outer snow loop
        traceRoundRect(ctx, cw * 0.055, ch * 0.065, cw * 0.89, ch * 0.87, minD * 0.16);
        ctx.strokeStyle = 'rgba(14, 116, 144, 0.30)'; ctx.lineWidth = 4.0;
        ctx.setLineDash([24, 20]); ctx.stroke(); ctx.setLineDash([]);
        // Center glossy frozen-lake drifting sheet
        const lakeG = ctx.createRadialGradient(cx, cy, 20, cx, cy, cw * 0.32);
        lakeG.addColorStop(0, '#72e0ff'); lakeG.addColorStop(0.72, '#38bdf8'); lakeG.addColorStop(1, '#bae6fd');
        ctx.fillStyle = lakeG;
        ctx.beginPath(); ctx.ellipse(cx, cy, cw * 0.30, ch * 0.32, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.90)'; ctx.lineWidth = 6.0; ctx.stroke();
        // Diagonal specular sheen & fracture veins across the frozen lake
        ctx.strokeStyle = 'rgba(240, 253, 255, 0.56)'; ctx.lineWidth = 2.2;
        for (let k = 0; k < 8; k++) {
          const a = (k / 8) * Math.PI * 2 + 0.2;
          ctx.beginPath();
          ctx.moveTo(cx + Math.cos(a) * minD * 0.11, cy + Math.sin(a) * minD * 0.11);
          ctx.lineTo(cx + Math.cos(a + 0.18) * cw * 0.26, cy + Math.sin(a + 0.18) * ch * 0.27);
          ctx.stroke();
        }
      } else if (mapId === 'desert_canyon') {
        // Warm sunlit sandstone flagstones + terracotta canyon seams + outer golden sand-drift dunes
        const bg = ctx.createRadialGradient(cx, cy, 40, cx, cy, cw * 0.72);
        bg.addColorStop(0, '#dfa564'); bg.addColorStop(1, '#b8763e');
        ctx.fillStyle = bg; ctx.fillRect(0, 0, cw, ch);
        const stW = 64, stH = 48;
        for (let r = 0; r < ch / stH; r++) {
          const off = (r % 2) * (stW * 0.5);
          for (let c = -1; c <= cw / stW; c++) {
            const sh = hash2(c, r, 61);
            ctx.fillStyle = sh > 0.55 ? 'rgba(248,205,146,0.24)' : 'rgba(148,72,30,0.16)';
            ctx.fillRect(c * stW + off + 2, r * stH + 2, stW - 4, stH - 4);
          }
        }
        for (let i = 0; i < 1800; i++) {
          const x = hash2(i, 1, 63) * cw, y = hash2(i, 2, 63) * ch, v = hash2(i, 3, 63);
          ctx.fillStyle = v > 0.55 ? 'rgba(255,235,196,0.18)' : 'rgba(120,48,18,0.22)';
          ctx.fillRect(x, y, 2.2, 1.8);
        }
        // Outer golden sand-drift patches with dune ripples
        for (const [fx, fy, rot] of [[0.13, 0.15, -0.22], [0.87, 0.15, 0.22], [0.13, 0.85, 0.22], [0.87, 0.85, -0.22]]) {
          ctx.save(); ctx.translate(cw * fx, ch * fy); ctx.rotate(rot);
          const sg = ctx.createRadialGradient(0, 0, 8, 0, 0, cw * 0.16);
          sg.addColorStop(0, 'rgba(248, 206, 134, 0.80)'); sg.addColorStop(1, 'rgba(222, 158, 86, 0.10)');
          ctx.fillStyle = sg;
          ctx.beginPath(); ctx.ellipse(0, 0, cw * 0.155, ch * 0.175, 0, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = 'rgba(255, 236, 194, 0.48)'; ctx.lineWidth = 2.6;
          for (let w = -2; w <= 2; w++) {
            ctx.beginPath(); ctx.moveTo(-cw * 0.095, w * 14); ctx.quadraticCurveTo(0, w * 14 - 8, cw * 0.095, w * 14); ctx.stroke();
          }
          ctx.restore();
        }
        traceRoundRect(ctx, cw * 0.055, ch * 0.065, cw * 0.89, ch * 0.87, minD * 0.12);
        ctx.strokeStyle = 'rgba(124, 45, 18, 0.36)'; ctx.lineWidth = 4.0; ctx.stroke();
      } else if (mapId === 'magma_keep') {
        // Dark volcanic basalt stone tiles + stone bridge paving + glowing magma cracks
        const bg = ctx.createRadialGradient(cx, cy, 40, cx, cy, cw * 0.68);
        bg.addColorStop(0, '#2a2228'); bg.addColorStop(1, '#141015');
        ctx.fillStyle = bg; ctx.fillRect(0, 0, cw, ch);
        const bs = 64;
        for (let r = 0; r < ch / bs; r++) {
          for (let c = 0; c < cw / bs; c++) {
            const sh = hash2(c, r, 23);
            ctx.fillStyle = sh > 0.55 ? '#2f272d' : '#211b20';
            ctx.fillRect(c * bs + 2, r * bs + 2, bs - 4, bs - 4);
            ctx.strokeStyle = sh > 0.72 ? 'rgba(255, 98, 12, 0.34)' : 'rgba(10, 7, 10, 0.72)';
            ctx.lineWidth = 2.0; ctx.strokeRect(c * bs + 2, r * bs + 2, bs - 4, bs - 4);
          }
        }
        // Carved stone bridge approaches on all 4 cardinal crossings
        ctx.fillStyle = 'rgba(78, 66, 74, 0.58)';
        ctx.fillRect(cx - cw * 0.068, 0, cw * 0.136, ch * 0.16);
        ctx.fillRect(cx - cw * 0.068, ch * 0.84, cw * 0.136, ch * 0.16);
        ctx.fillRect(0, cy - ch * 0.075, cw * 0.15, ch * 0.15);
        ctx.fillRect(cw * 0.85, cy - ch * 0.075, cw * 0.15, ch * 0.15);
        ctx.strokeStyle = 'rgba(255, 130, 24, 0.44)'; ctx.lineWidth = 4.0;
        ctx.strokeRect(26, 26, cw - 52, ch - 52);
        ctx.beginPath(); ctx.arc(cx, cy, minD * 0.27, 0, Math.PI * 2); ctx.stroke();
      } else if (mapId === 'neon_rooftop') {
        // Sleek brushed metallic slate rooftop deck + diagonal neon ribbons + side corridor racing lanes
        const bg = ctx.createRadialGradient(cx, cy, 40, cx, cy, cw * 0.68);
        bg.addColorStop(0, '#232e42'); bg.addColorStop(1, '#121824');
        ctx.fillStyle = bg; ctx.fillRect(0, 0, cw, ch);
        ctx.strokeStyle = 'rgba(0, 229, 255, 0.15)'; ctx.lineWidth = 1.8;
        for (let x = 0; x <= cw; x += 64) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, ch); ctx.stroke(); }
        for (let y = 0; y <= ch; y += 64) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(cw, y); ctx.stroke(); }
        // Side corridor racing stripes
        ctx.strokeStyle = 'rgba(0, 229, 255, 0.40)'; ctx.lineWidth = 4.2;
        ctx.setLineDash([28, 22]);
        ctx.beginPath(); ctx.moveTo(cw * 0.10, ch * 0.085); ctx.lineTo(cw * 0.90, ch * 0.085); ctx.moveTo(cw * 0.10, ch * 0.915); ctx.lineTo(cw * 0.90, ch * 0.915); ctx.stroke();
        ctx.setLineDash([]);
        // Diagonal glowing cyber attack lanes
        ctx.strokeStyle = 'rgba(255, 47, 212, 0.34)'; ctx.lineWidth = 4.6;
        ctx.beginPath(); ctx.moveTo(cw * 0.14, ch * 0.16); ctx.lineTo(cw * 0.86, ch * 0.84); ctx.stroke();
        ctx.strokeStyle = 'rgba(0, 229, 255, 0.34)';
        ctx.beginPath(); ctx.moveTo(cw * 0.86, ch * 0.16); ctx.lineTo(cw * 0.14, ch * 0.84); ctx.stroke();
        ctx.strokeStyle = 'rgba(0, 229, 255, 0.44)'; ctx.lineWidth = 4.4;
        ctx.beginPath(); ctx.arc(cx, cy, minD * 0.26, 0, Math.PI * 2); ctx.stroke();
        ctx.strokeStyle = 'rgba(255, 47, 212, 0.36)'; ctx.lineWidth = 2.6;
        ctx.beginPath(); ctx.arc(cx, cy, minD * 0.31, 0, Math.PI * 2); ctx.stroke();
      } else {
        // jungle_ruins: mossy weathered stone temple courtyard + carved center pillar ring + 4 mud/water pools
        const bg = ctx.createRadialGradient(cx, cy, 40, cx, cy, cw * 0.70);
        bg.addColorStop(0, '#5c6a51'); bg.addColorStop(1, '#394734');
        ctx.fillStyle = bg; ctx.fillRect(0, 0, cw, ch);
        const fs = 64;
        for (let r = 0; r < ch / fs; r++) {
          for (let c = 0; c < cw / fs; c++) {
            const sh = hash2(c, r, 47);
            ctx.fillStyle = sh > 0.6 ? '#67755c' : sh > 0.3 ? '#55644c' : '#45543e';
            ctx.fillRect(c * fs + 2, r * fs + 2, fs - 4, fs - 4);
            ctx.strokeStyle = 'rgba(34, 108, 48, 0.50)'; ctx.lineWidth = 3.0;
            ctx.strokeRect(c * fs + 2, r * fs + 2, fs - 4, fs - 4);
          }
        }
        // Ancient temple carved stone-ring guideline
        ctx.strokeStyle = 'rgba(234, 179, 8, 0.44)'; ctx.lineWidth = 5.0;
        ctx.beginPath(); ctx.ellipse(cx, cy, cw * 0.205, ch * 0.275, 0, 0, Math.PI * 2); ctx.stroke();
        ctx.strokeStyle = 'rgba(134, 239, 172, 0.34)'; ctx.lineWidth = 2.8;
        ctx.beginPath(); ctx.ellipse(cx, cy, cw * 0.245, ch * 0.32, 0, 0, Math.PI * 2); ctx.stroke();
        // 4 shallow mud/water patches
        for (const [mx, my, ang] of [[0.16, 0.24, -0.32], [0.84, 0.24, 0.32], [0.16, 0.76, 0.32], [0.84, 0.76, -0.32]]) {
          ctx.save(); ctx.translate(cw * mx, ch * my); ctx.rotate(ang);
          const mg = ctx.createRadialGradient(0, 0, 6, 0, 0, cw * 0.095);
          mg.addColorStop(0, 'rgba(48, 68, 40, 0.90)'); mg.addColorStop(0.7, 'rgba(34, 64, 52, 0.76)'); mg.addColorStop(1, 'rgba(36, 70, 44, 0.08)');
          ctx.fillStyle = mg;
          ctx.beginPath(); ctx.ellipse(0, 0, cw * 0.088, ch * 0.105, 0, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = 'rgba(134, 239, 172, 0.42)'; ctx.lineWidth = 2.6; ctx.stroke();
          ctx.restore();
        }
      }

      // Soft directional edge vignette so center playfield reads crisply
      const isBrightMap = mapId === 'emerald_turf' || mapId === 'ice_glacier' || mapId === 'desert_canyon' || mapId === 'jungle_ruins';
      const vig = ctx.createRadialGradient(cx, cy, minD * 0.28, cx, cy, Math.max(cw, ch) * 0.68);
      vig.addColorStop(0, 'rgba(0,0,0,0)');
      vig.addColorStop(1, mapId === 'emerald_turf' ? 'rgba(8,32,14,0.12)' : (isBrightMap ? 'rgba(10,18,24,0.14)' : 'rgba(2,4,10,0.32)'));
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, cw, ch);

      const tex = this._configureTex(new THREE.CanvasTexture(cv), 1, 1, true);
      this.floorTexCache.set(key, tex);
      return tex;
    }

    _clearGroup(group) {
      while (group.children.length > 0) {
        const ch = group.children[0];
        group.remove(ch);
      }
    }

    _initPools() {
      const THREE = this.THREE;

      // Pickup cube pool (dark circular pad + glowing torus rim + rotating icon cube)
      const padGeo = new THREE.CylinderGeometry(18, 19.5, 2.2, 24);
      const rimGeo = new THREE.TorusGeometry(19, 2.1, 8, 28);
      const cubeGeo = new THREE.BoxGeometry(18, 18, 18);
      const edgeGeo = new THREE.EdgesGeometry(cubeGeo);
      const pShadowGeo = new THREE.PlaneGeometry(34, 34);
      for (let i = 0; i < 16; i++) {
        const g = new THREE.Group();
        const padMat = new THREE.MeshStandardMaterial({ color: 0x090e18, roughness: 0.78, metalness: 0.25 });
        const pad = new THREE.Mesh(padGeo, padMat);
        pad.position.y = 1.1;
        pad.receiveShadow = true;
        g.add(pad);

        const rimMat = new THREE.MeshStandardMaterial({ color: 0x00e5ff, emissive: 0x00e5ff, emissiveIntensity: 1.28, roughness: 0.22 });
        const rim = new THREE.Mesh(rimGeo, rimMat);
        rim.rotation.x = Math.PI * 0.5;
        rim.position.y = 2.0;
        g.add(rim);

        const pSh = new THREE.Mesh(pShadowGeo, new THREE.MeshBasicMaterial({ map: this.sharedTex.shadow, transparent: true, opacity: 0.72, depthWrite: false }));
        pSh.rotation.x = -Math.PI * 0.5;
        pSh.position.y = 2.4;
        g.add(pSh);

        const cubeMat = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0x162238, emissiveIntensity: 0.46, roughness: 0.24, metalness: 0.14 });
        const cube = new THREE.Mesh(cubeGeo, cubeMat);
        cube.position.y = 21;
        cube.castShadow = false; // small pooled pickup already has contact shadow
        const edgeMat = new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.86 });
        cube.add(new THREE.LineSegments(edgeGeo, edgeMat));
        g.add(cube);

        g.visible = false;
        this.dynamicGroup.add(g);
        this.pickupPool.push({ group: g, rimMat, cube, cubeMat, edgeMat, iconKey: '' });
      }

      // Rocket pool (calibrated 1.2x arcade missiles + tightened tail halo + tapered speed-ribbon trail)
      const rBodyGeo = new THREE.CylinderGeometry(3.2, 3.6, 18, 12);
      const rBandGeo = new THREE.CylinderGeometry(3.48, 3.75, 3.0, 12);
      const rNoseGeo = new THREE.ConeGeometry(3.45, 9.5, 12);
      const rFinGeo = new THREE.BoxGeometry(2.0, 5.2, 7.6);
      const rDorsalGeo = new THREE.BoxGeometry(5.6, 5.0, 1.5);
      const rFlameGeo = new THREE.ConeGeometry(3.2, 18.5, 10);
      const rCoreFlameGeo = new THREE.ConeGeometry(1.6, 11.5, 8);
      const maxRibbonPts = 24;
      for (let i = 0; i < 18; i++) {
        const g = new THREE.Group();
        g.scale.set(1.2, 1.2, 1.2);
        const bMat = new THREE.MeshStandardMaterial({ color: 0x161c28, emissive: 0x0b101b, emissiveIntensity: 0.2, roughness: 0.26, metalness: 0.88 });
        const body = new THREE.Mesh(rBodyGeo, bMat);
        body.rotation.z = -Math.PI * 0.5;
        body.castShadow = false; // fast small projectile skips shadow-pass bloat
        g.add(body);
        const accentMat = new THREE.MeshStandardMaterial({ color: 0xffb703, emissive: 0xff9f1c, emissiveIntensity: 1.15, roughness: 0.22, metalness: 0.35 });
        const band = new THREE.Mesh(rBandGeo, accentMat);
        band.rotation.z = -Math.PI * 0.5;
        band.position.x = -3.8;
        g.add(band);
        const nose = new THREE.Mesh(rNoseGeo, accentMat);
        nose.rotation.z = -Math.PI * 0.5;
        nose.position.x = 13.5;
        g.add(nose);
        for (let k = 0; k < 2; k++) {
          const fin = new THREE.Mesh(rFinGeo, accentMat);
          fin.position.set(-7.2, 0, k === 0 ? 4.8 : -4.8);
          g.add(fin);
        }
        const dorsal = new THREE.Mesh(rDorsalGeo, accentMat);
        dorsal.position.set(-6.4, 4.4, 0);
        g.add(dorsal);
        const flameGroup = new THREE.Group();
        flameGroup.position.x = -9.0;
        const flameMat = new THREE.MeshBasicMaterial({ color: 0xffd166, transparent: true, opacity: 0.94, blending: THREE.AdditiveBlending, depthWrite: false });
        const flame = new THREE.Mesh(rFlameGeo, flameMat);
        flame.rotation.z = Math.PI * 0.5;
        flame.position.x = -9.25;
        flameGroup.add(flame);
        const coreFlameMat = new THREE.MeshBasicMaterial({ color: 0xfffce0, transparent: true, opacity: 0.98, blending: THREE.AdditiveBlending, depthWrite: false });
        const coreFlame = new THREE.Mesh(rCoreFlameGeo, coreFlameMat);
        coreFlame.rotation.z = Math.PI * 0.5;
        coreFlame.position.x = -5.75;
        flameGroup.add(coreFlame);
        g.add(flameGroup);
        const haloMat = new THREE.SpriteMaterial({ map: this.sharedTex.rocketGlow, color: 0xffb703, transparent: true, opacity: 0.68, blending: THREE.AdditiveBlending, depthWrite: false });
        const halo = new THREE.Sprite(haloMat);
        halo.position.x = -12.5;
        halo.scale.set(19, 19, 1);
        g.add(halo);
        g.visible = false;
        this.dynamicGroup.add(g);

        // World-space crossed tapered speed-ribbon trail (horizontal + slim vertical fin)
        const ribPositions = new Float32Array((maxRibbonPts - 1) * 12 * 3);
        const ribUvs = new Float32Array((maxRibbonPts - 1) * 12 * 2);
        const ribGeo = new THREE.BufferGeometry();
        ribGeo.setAttribute('position', new THREE.BufferAttribute(ribPositions, 3));
        ribGeo.setAttribute('uv', new THREE.BufferAttribute(ribUvs, 2));
        ribGeo.setDrawRange(0, 0);
        const ribMat = new THREE.MeshBasicMaterial({
          map: this.sharedTex.rocketRibbon, color: 0xffb703, transparent: true, opacity: 0.9, side: THREE.DoubleSide, depthWrite: false,
        });
        const ribbonMesh = new THREE.Mesh(ribGeo, ribMat);
        ribbonMesh.frustumCulled = false;
        ribbonMesh.visible = false;
        this.dynamicGroup.add(ribbonMesh);

        this.rocketPool.push({
          group: g, bodyMat: bMat, accentMat, flameGroup, flame, flameMat, coreFlameMat, halo, haloMat,
          ribbonMesh, ribGeo, ribPositions, ribUvs, ribMat, maxRibbonPts,
        });
      }

      // Bomb/Mine pool (metallic casing, 4 perimeter studs, blinking dome, fuse stem, flickering spark & pulsing danger ring)
      const mBaseGeo = new THREE.CylinderGeometry(11.5, 13.8, 6.2, 16);
      const mDomeGeo = new THREE.SphereGeometry(8.6, 14, 10);
      const mStudGeo = new THREE.BoxGeometry(3.2, 2.8, 3.2);
      const mFuseGeo = new THREE.CylinderGeometry(1.1, 1.3, 6.5, 6);
      const mSparkGeo = new THREE.OctahedronGeometry(2.8, 0);
      const mRingGeo = new THREE.RingGeometry(16, 20.5, 28);
      for (let i = 0; i < 18; i++) {
        const g = new THREE.Group();
        const sh = new THREE.Mesh(
          new THREE.PlaneGeometry(34, 34),
          new THREE.MeshBasicMaterial({ map: this.sharedTex.shadow, transparent: true, opacity: 0.72, depthWrite: false })
        );
        sh.rotation.x = -Math.PI * 0.5; sh.position.y = 0.25;
        g.add(sh);
        const base = new THREE.Mesh(mBaseGeo, new THREE.MeshStandardMaterial({ color: 0x1a202c, roughness: 0.48, metalness: 0.65 }));
        base.position.y = 3.1; base.castShadow = false; // mine already has contact shadow blob
        g.add(base);
        const studMat = new THREE.MeshStandardMaterial({ color: 0xff9f1c, emissive: 0xff4500, emissiveIntensity: 0.45, roughness: 0.38 });
        for (let k = 0; k < 4; k++) {
          const a = (k / 4) * Math.PI * 2 + Math.PI * 0.25;
          const stud = new THREE.Mesh(mStudGeo, studMat);
          stud.position.set(Math.cos(a) * 10.6, 5.4, Math.sin(a) * 10.6);
          stud.rotation.y = -a;
          g.add(stud);
        }
        const domeMat = new THREE.MeshStandardMaterial({ color: 0xff2a55, emissive: 0xff2a55, emissiveIntensity: 0.95, roughness: 0.22 });
        const dome = new THREE.Mesh(mDomeGeo, domeMat);
        dome.position.y = 6.2;
        g.add(dome);
        const fuse = new THREE.Mesh(mFuseGeo, new THREE.MeshStandardMaterial({ color: 0x4b3621, roughness: 0.9 }));
        fuse.position.set(1.6, 15.2, 0);
        fuse.rotation.z = -0.34;
        g.add(fuse);
        const sparkMat = new THREE.MeshBasicMaterial({ color: 0xfff3a0, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false });
        const spark = new THREE.Mesh(mSparkGeo, sparkMat);
        spark.position.set(3.2, 18.8, 0);
        g.add(spark);
        const rMat = new THREE.MeshBasicMaterial({ color: 0xff2a55, transparent: true, opacity: 0.85, side: THREE.DoubleSide, depthWrite: false });
        const ring = new THREE.Mesh(mRingGeo, rMat);
        ring.rotation.x = -Math.PI * 0.5;
        ring.position.y = 0.85;
        g.add(ring);
        g.visible = false;
        this.dynamicGroup.add(g);
        this.bombPool.push({ group: g, studMat, domeMat, spark, sparkMat, ring, ringMat: rMat });
      }

      // EMP expanding ring pool
      const empGeo = new THREE.TorusGeometry(1, 0.05, 8, 42);
      for (let i = 0; i < 8; i++) {
        const mat = new THREE.MeshBasicMaterial({ color: 0x7df9ff, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false });
        const m = new THREE.Mesh(empGeo, mat);
        m.rotation.x = Math.PI * 0.5;
        m.position.y = 6;
        m.visible = false;
        this.dynamicGroup.add(m);
        this.empPool.push({ mesh: m, mat });
      }

      // Oil slick puddle pool (glossy ground-hugging dark oil + organic lobe + crisp owner-colored rim)
      const oilGeo = new THREE.CylinderGeometry(1, 1, 1.0, 24);
      const oilRimGeo = new THREE.TorusGeometry(1, 0.085, 6, 30);
      const OilMatCls = THREE.MeshPhysicalMaterial || THREE.MeshStandardMaterial;
      for (let i = 0; i < 14; i++) {
        const g = new THREE.Group();
        const oilParams = { color: 0x0b1626, roughness: 0.06, metalness: 0.85, transparent: true, opacity: 0.95 };
        if (OilMatCls === THREE.MeshPhysicalMaterial) { oilParams.clearcoat = 1.0; oilParams.clearcoatRoughness = 0.05; }
        const oilMat = new OilMatCls(oilParams);
        const puddle = new THREE.Mesh(oilGeo, oilMat);
        puddle.position.y = 0.55;
        g.add(puddle);
        const lobe = new THREE.Mesh(oilGeo, oilMat);
        lobe.position.set(0.32, 0.52, -0.22);
        lobe.scale.set(0.66, 0.95, 0.72);
        g.add(lobe);
        const rimMat = new THREE.MeshBasicMaterial({ color: 0x00e5ff, transparent: true, opacity: 0.92 });
        const rim = new THREE.Mesh(oilRimGeo, rimMat);
        rim.rotation.x = Math.PI * 0.5;
        rim.position.y = 1.18;
        g.add(rim);
        const outerSheenMat = new THREE.MeshBasicMaterial({ color: 0x2f81f7, transparent: true, opacity: 0.62, blending: THREE.AdditiveBlending, depthWrite: false });
        const outerSheen = new THREE.Mesh(oilRimGeo, outerSheenMat);
        outerSheen.rotation.x = Math.PI * 0.5;
        outerSheen.scale.set(1.08, 1.08, 1);
        outerSheen.position.y = 1.22;
        g.add(outerSheen);
        g.visible = false;
        this.dynamicGroup.add(g);
        this.oilPool.push({ group: g, oilMat, rimMat, outerSheenMat });
      }

      // Pickup burst ring pool
      const bRingGeo = new THREE.TorusGeometry(1, 0.075, 8, 32);
      for (let i = 0; i < 16; i++) {
        const mat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending, depthWrite: false });
        const m = new THREE.Mesh(bRingGeo, mat);
        m.rotation.x = Math.PI * 0.5;
        m.position.y = 8;
        m.visible = false;
        this.dynamicGroup.add(m);
        this.burstPool.push({ mesh: m, mat });
      }

      // Drift skid decals
      const dmGeo = new THREE.PlaneGeometry(1, 2.4);
      for (let i = 0; i < 140; i++) {
        const mat = new THREE.MeshBasicMaterial({ color: 0x160f09, transparent: true, opacity: 0.45, depthWrite: false });
        const m = new THREE.Mesh(dmGeo, mat);
        m.rotation.x = -Math.PI * 0.5;
        m.position.y = 0.25;
        m.visible = false;
        this.dynamicGroup.add(m);
        this.driftPool.push({ mesh: m, mat });
      }

      // Scorch mark decals
      const scGeo = new THREE.CircleGeometry(1, 18);
      for (let i = 0; i < 24; i++) {
        const mat = new THREE.MeshBasicMaterial({ color: 0x0a090c, transparent: true, opacity: 0.6, depthWrite: false });
        const m = new THREE.Mesh(scGeo, mat);
        m.rotation.x = -Math.PI * 0.5;
        m.position.y = 0.3;
        m.visible = false;
        this.dynamicGroup.add(m);
        this.scorchPool.push({ mesh: m, mat });
      }

      // Explosion / particle pool
      const fxGeo = new THREE.SphereGeometry(1, 8, 6);
      for (let i = 0; i < 120; i++) {
        const mat = new THREE.MeshBasicMaterial({ color: 0xffd166, transparent: true, opacity: 0.9, depthWrite: false });
        const m = new THREE.Mesh(fxGeo, mat);
        m.visible = false;
        this.dynamicGroup.add(m);
        this.fxPool.push({ mesh: m, mat });
      }

      // Short-lived capped 3D skill activation cue pool (rocket muzzle flash, shield ripple/hit, bomb shockwave, ghost burst)
      this.skillCuePool = [];
      const cueRingGeo = new THREE.TorusGeometry(1, 0.085, 8, 28);
      const cueFlashGeo = new THREE.SphereGeometry(1, 10, 8);
      for (let i = 0; i < 18; i++) {
        const g = new THREE.Group();
        const rMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false });
        const ring = new THREE.Mesh(cueRingGeo, rMat);
        ring.rotation.x = Math.PI * 0.5;
        g.add(ring);
        const fMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false });
        const flash = new THREE.Mesh(cueFlashGeo, fMat);
        g.add(flash);
        g.visible = false;
        this.dynamicGroup.add(g);
        this.skillCuePool.push({ group: g, ring, rMat, flash, fMat, active: false, kind: '', age: 0, ttl: 0.35, baseX: 0, baseZ: 0, angle: 0, startR: 8, maxR: 56 });
      }

      // Capped 3D tumbling debris burst pool (bomb detonations)
      this.debrisPool = [];
      const debGeo = new THREE.BoxGeometry(3.8, 3.0, 2.6);
      for (let i = 0; i < 28; i++) {
        const mat = new THREE.MeshStandardMaterial({ color: 0xff9f1c, emissive: 0xff4500, emissiveIntensity: 0.5, roughness: 0.6 });
        const m = new THREE.Mesh(debGeo, mat);
        m.visible = false;
        this.dynamicGroup.add(m);
        this.debrisPool.push({ mesh: m, mat, active: false, age: 0, ttl: 0.55, vx: 0, vy: 0, vz: 0, rx: 0, rz: 0 });
      }

      // Capped ghost phase-shift burst clone pool (3 offset translucent silhouette shells per activation)
      this.phaseBurstPool = [];
      const pbGeo = new THREE.BoxGeometry(34, 10, 20);
      for (let i = 0; i < 6; i++) {
        const mat = new THREE.MeshBasicMaterial({ color: 0x6dffc9, transparent: true, opacity: 0.6, blending: THREE.AdditiveBlending, depthWrite: false });
        const m = new THREE.Mesh(pbGeo, mat);
        m.visible = false;
        this.dynamicGroup.add(m);
        this.phaseBurstPool.push({ mesh: m, mat, active: false, age: 0, ttl: 0.42, baseX: 0, baseZ: 0, dx: 0, dz: 0, angle: 0 });
      }
    }

    static buildKartModel(THREE, spec, paintOrIsRed, sharedTex, isGhostClone = false, envMap = null) {
      const g = new THREE.Group();
      // Unified toy-clearcoat arcade paint standard across all 4 slots (blue, cyan/green, red, orange/yellow)
      const paintKey = typeof paintOrIsRed === 'string' && KART_PAINT_TABLE[paintOrIsRed]
        ? paintOrIsRed
        : (paintOrIsRed ? 'red' : 'blue');
      const paint = KART_PAINT_TABLE[paintKey] || KART_PAINT_TABLE.blue;
      const primary = paint.primary;
      const midCol = paint.mid;
      const darkCol = paint.dark;
      const cavityCol = 0x090d14;
      const neonCol = paint.neon;
      const edgeCol = paint.edge;
      const secCol = 0xf4f8fc;

      const MatCls = THREE.MeshPhysicalMaterial || THREE.MeshStandardMaterial;
      const materials = [];
      const mkMat = (color, opts = {}) => {
        const params = {
          color,
          roughness: opts.roughness !== undefined ? opts.roughness : 0.24,
          metalness: opts.metalness !== undefined ? opts.metalness : 0.30,
          emissive: opts.emissive !== undefined ? opts.emissive : 0x000000,
          emissiveIntensity: opts.emissiveIntensity !== undefined ? opts.emissiveIntensity : 0,
          transparent: Boolean(isGhostClone || opts.transparent),
          opacity: isGhostClone ? 0.35 : (opts.opacity !== undefined ? opts.opacity : 1),
        };
        if (envMap && opts.envMapIntensity !== 0) {
          params.envMap = envMap;
          params.envMapIntensity = opts.envMapIntensity !== undefined ? opts.envMapIntensity : 0.85;
        }
        if (opts.clearcoat && MatCls === THREE.MeshPhysicalMaterial) {
          params.clearcoat = opts.clearcoat;
          params.clearcoatRoughness = opts.clearcoatRoughness !== undefined ? opts.clearcoatRoughness : 0.08;
          if (params.reflectivity === undefined) params.reflectivity = 0.9;
        }
        const m = new MatCls(params);
        materials.push(m);
        return m;
      };

      const bodyMat = mkMat(primary, { roughness: 0.16, metalness: 0.26, clearcoat: 1.0, clearcoatRoughness: 0.05, envMapIntensity: 1.28 });
      const midMat = mkMat(midCol, { roughness: 0.20, metalness: 0.26, clearcoat: 0.88, clearcoatRoughness: 0.08, envMapIntensity: 1.05 });
      const darkMat = mkMat(darkCol, { roughness: 0.54, metalness: 0.24, envMapIntensity: 0.35 });
      const cavityMat = mkMat(cavityCol, { roughness: 0.90, metalness: 0.10, envMapIntensity: 0 });
      const trimMat = mkMat(neonCol, { roughness: 0.18, metalness: 0.28, emissive: neonCol, emissiveIntensity: isGhostClone ? 0.55 : 0.42, envMapIntensity: 1.05 });
      const secMat = mkMat(secCol, { roughness: 0.16, metalness: 0.20, clearcoat: 0.95, clearcoatRoughness: 0.07, envMapIntensity: 1.20 });
      const canopyMat = mkMat(paint.canopy, { roughness: 0.06, metalness: 0.9, envMapIntensity: 1.45 });
      const tireMat = mkMat(0x11151d, { roughness: 0.92, metalness: 0.04, envMapIntensity: 0 });
      const rimMat = mkMat(neonCol, { roughness: 0.20, metalness: 0.72, emissive: neonCol, emissiveIntensity: 0.26, envMapIntensity: 1.22 });
      const alloyMat = mkMat(0xe2ebf5, { roughness: 0.16, metalness: 0.92, envMapIntensity: 1.45 });

      const bodyGroup = new THREE.Group();
      g.add(bodyGroup);

      // Tightly grounded dark contact shadow + subtle soft chassis underglow halo
      let shadowMesh = null;
      if (!isGhostClone && sharedTex && sharedTex.shadow) {
        shadowMesh = new THREE.Mesh(
          new THREE.PlaneGeometry(54, 40),
          new THREE.MeshBasicMaterial({ map: sharedTex.shadow, transparent: true, opacity: 0.94, depthWrite: false })
        );
        shadowMesh.rotation.x = -Math.PI * 0.5;
        shadowMesh.position.y = 0.28;
        g.add(shadowMesh);
      }
      if (!isGhostClone && sharedTex && sharedTex.rocketGlow) {
        const under = new THREE.Mesh(
          new THREE.PlaneGeometry(36, 20),
          new THREE.MeshBasicMaterial({
            map: sharedTex.rocketGlow,
            color: paint.under,
            transparent: true, opacity: 0.24, blending: THREE.AdditiveBlending, depthWrite: false,
          })
        );
        under.rotation.x = -Math.PI * 0.5;
        under.position.set(-1, 0.36, 0);
        g.add(under);
      }

      // Recessed dark under-chassis tub & wheel-well backing cavities
      const underTub = new THREE.Mesh(new THREE.BoxGeometry(36, 3.0, 23.0), cavityMat);
      underTub.position.set(-1, 3.2, 0);
      bodyGroup.add(underTub);
      for (const [wx, wz, wr] of [[-12.6, -12.0, 7.2], [-12.6, 12.0, 7.2], [13.2, -11.2, 5.9], [13.2, 11.2, 5.9]]) {
        const well = new THREE.Mesh(new THREE.BoxGeometry(wr * 1.85, wr * 1.15, 2.2), cavityMat);
        well.position.set(wx, wr * 0.86, wz);
        bodyGroup.add(well);
      }

      // Main chassis tub + subtle crisp specular edge highlight + white center racing stripe
      const chassisGeo = new THREE.BoxGeometry(37, 7.6, 20.6);
      const chassis = new THREE.Mesh(chassisGeo, bodyMat);
      chassis.position.set(-1, 6.4, 0);
      chassis.castShadow = !isGhostClone;
      chassis.receiveShadow = !isGhostClone;
      if (!isGhostClone && THREE.EdgesGeometry && THREE.LineSegments) {
        const edgeMat = new THREE.LineBasicMaterial({ color: edgeCol, transparent: true, opacity: 0.22 });
        chassis.add(new THREE.LineSegments(new THREE.EdgesGeometry(chassisGeo), edgeMat));
      }
      bodyGroup.add(chassis);

      // Sloped front nose hood + racing stripe
      const nose = new THREE.Mesh(new THREE.BoxGeometry(17, 4.8, 13.8), bodyMat);
      nose.position.set(17.2, 5.2, 0);
      nose.rotation.z = -0.14;
      nose.castShadow = !isGhostClone;
      bodyGroup.add(nose);
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(31, 0.8, 4.2), secMat);
      stripe.position.set(6.8, 10.3, 0);
      stripe.rotation.z = -0.05;
      bodyGroup.add(stripe);

      // Chunky front bumper splitter lip
      const bumper = new THREE.Mesh(new THREE.BoxGeometry(6.8, 2.8, 20.5), darkMat);
      bumper.position.set(22.8, 3.4, 0);
      bumper.castShadow = !isGhostClone;
      bodyGroup.add(bumper);

      // Sculpted side pods + visible hinged GTA-style side doors / cockpit hatches + subtle chassis accents
      let doorLeftPivot = null;
      let doorRightPivot = null;
      for (const sgn of [-1, 1]) {
        const podFront = new THREE.Mesh(new THREE.BoxGeometry(5.6, 6.2, 6.8), midMat);
        podFront.position.set(7.4, 6.0, sgn * 11.4);
        podFront.castShadow = !isGhostClone;
        bodyGroup.add(podFront);
        const podRear = new THREE.Mesh(new THREE.BoxGeometry(5.6, 6.2, 6.8), midMat);
        podRear.position.set(-9.4, 6.0, sgn * 11.4);
        podRear.castShadow = !isGhostClone;
        bodyGroup.add(podRear);
        const sill = new THREE.Mesh(new THREE.BoxGeometry(11.4, 2.0, 6.8), cavityMat);
        sill.position.set(-1.0, 3.8, sgn * 11.2);
        bodyGroup.add(sill);
        // Hinged side door anchored at front pillar edge (swings outward cleanly on boarding/exit)
        const dPivot = new THREE.Group();
        dPivot.position.set(4.6, 6.8, sgn * 14.1);
        const doorSkin = new THREE.Mesh(new THREE.BoxGeometry(11.2, 4.6, 1.4), bodyMat);
        doorSkin.position.set(-5.6, 0, -sgn * 0.7);
        doorSkin.castShadow = !isGhostClone;
        dPivot.add(doorSkin);
        const doorTrim = new THREE.Mesh(new THREE.BoxGeometry(10.6, 1.2, 1.55), trimMat);
        doorTrim.position.set(-5.6, 1.5, -sgn * 0.65);
        dPivot.add(doorTrim);
        const handle = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.7, 0.65), alloyMat);
        handle.position.set(-8.8, 0.6, sgn * 0.12);
        dPivot.add(handle);
        bodyGroup.add(dPivot);
        if (sgn < 0) doorLeftPivot = dPivot;
        else doorRightPivot = dPivot;
      }

      // Rear engine cowl
      const cowl = new THREE.Mesh(new THREE.BoxGeometry(16, 7.0, 13.4), midMat);
      cowl.position.set(-10, 11.0, 0);
      cowl.castShadow = !isGhostClone;
      bodyGroup.add(cowl);

      // Recessed cockpit seat interior + hinged canopy windshield (swings open during 3D boarding!)
      const seatBase = new THREE.Mesh(new THREE.BoxGeometry(8.8, 2.2, 8.8), cavityMat);
      seatBase.position.set(0.4, 9.6, 0);
      bodyGroup.add(seatBase);
      const seatBack = new THREE.Mesh(new THREE.BoxGeometry(2.4, 4.4, 7.6), darkMat);
      seatBack.position.set(-2.6, 11.4, 0);
      bodyGroup.add(seatBack);
      const dashGlow = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.2, 7.2), trimMat);
      dashGlow.position.set(6.4, 10.6, 0);
      bodyGroup.add(dashGlow);

      const canopyPivot = new THREE.Group();
      canopyPivot.position.set(3.6, 10.6, -5.2);
      const canopy = new THREE.Mesh(new THREE.BoxGeometry(10.4, 4.8, 10.8), canopyMat);
      canopy.position.set(0, 1.0, 5.2);
      canopy.rotation.z = -0.32;
      canopyPivot.add(canopy);
      bodyGroup.add(canopyPivot);

      const helmetGroup = new THREE.Group();
      helmetGroup.position.set(-1.5, 15.6, 0);
      const helmMat = mkMat(paint.helm, { roughness: 0.14, metalness: 0.25, clearcoat: 1.0, clearcoatRoughness: 0.06, envMapIntensity: 1.15 });
      const helm = new THREE.Mesh(
        new THREE.SphereGeometry(4.8, 18, 14),
        helmMat
      );
      helm.castShadow = !isGhostClone;
      helmetGroup.add(helm);
      const collar = new THREE.Mesh(new THREE.CylinderGeometry(3.7, 4.2, 1.8, 12), cavityMat);
      collar.position.set(0, -3.5, 0);
      helmetGroup.add(collar);
      const visorMat = mkMat(0x050912, { roughness: 0.06, metalness: 0.94, envMapIntensity: 1.45 });
      const visor = new THREE.Mesh(
        new THREE.BoxGeometry(4.2, 2.8, 8.2),
        visorMat
      );
      visor.position.set(2.3, 0.35, 0);
      helmetGroup.add(visor);
      const browMat = mkMat(0xf8fafc, { roughness: 0.15, metalness: 0.65, envMapIntensity: 1.25 });
      const visorBrow = new THREE.Mesh(
        new THREE.BoxGeometry(3.8, 0.65, 7.6),
        browMat
      );
      visorBrow.position.set(2.55, 1.95, 0);
      helmetGroup.add(visorBrow);
      const crestMat = mkMat(paint.crest, { roughness: 0.18, metalness: 0.45, clearcoat: 0.9, envMapIntensity: 1.2 });
      const crest = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.72, 0.85), crestMat);
      crest.position.set(-0.6, 4.55, 0);
      crest.rotation.z = -0.18;
      helmetGroup.add(crest);
      bodyGroup.add(helmetGroup);

      // Sculpted rear spoiler / wing with crisp subtle edge highlight
      const wingW = spec.wingStyle === 'dread_double' ? 31 : spec.wingStyle === 'f1_twin' ? 29 : 26;
      const wingH = spec.wingH ? clamp(spec.wingH * 0.92, 13.5, 21.5) : 15.5;
      for (const sgn of [-1, 1]) {
        const strut = new THREE.Mesh(new THREE.BoxGeometry(3.4, wingH - 9, 1.8), darkMat);
        strut.position.set(-16.5, 9 + (wingH - 9) * 0.5, sgn * 6.8);
        bodyGroup.add(strut);
      }
      const bladeGeo = new THREE.BoxGeometry(7.2, 1.8, wingW);
      const blade = new THREE.Mesh(bladeGeo, bodyMat);
      blade.position.set(-17, wingH, 0);
      blade.rotation.z = 0.14;
      blade.castShadow = !isGhostClone;
      if (!isGhostClone && THREE.EdgesGeometry && THREE.LineSegments) {
        blade.add(new THREE.LineSegments(
          new THREE.EdgesGeometry(bladeGeo),
          new THREE.LineBasicMaterial({ color: edgeCol, transparent: true, opacity: 0.24 })
        ));
      }
      bodyGroup.add(blade);
      for (const sgn of [-1, 1]) {
        const plate = new THREE.Mesh(new THREE.BoxGeometry(8.8, 5.6, 1.3), secMat);
        plate.position.set(-17, wingH, sgn * (wingW * 0.5));
        bodyGroup.add(plate);
      }

      // Rear tail-light strip & dark diffuser cavity
      const diffuser = new THREE.Mesh(new THREE.BoxGeometry(2.6, 3.6, 17.8), cavityMat);
      diffuser.position.set(-19.2, 5.0, 0);
      bodyGroup.add(diffuser);
      const tail = new THREE.Mesh(new THREE.BoxGeometry(1.5, 2.2, 17.6), trimMat);
      tail.position.set(-19.6, 7.8, 0);
      bodyGroup.add(tail);

      // Strengthened twin chrome exhaust nozzles, dual-layer thruster cones & grounded rear halo
      const flames = [];
      let rearGlow = null;
      for (const sgn of [-1, 1]) {
        const noz = new THREE.Mesh(new THREE.CylinderGeometry(2.0, 2.4, 5.0, 12), alloyMat);
        noz.rotation.z = Math.PI * 0.5;
        noz.position.set(-20.9, 6.4, sgn * 5.0);
        bodyGroup.add(noz);
        if (!isGhostClone) {
          const fGroup = new THREE.Group();
          fGroup.position.set(-22.8, 6.4, sgn * 5.0);
          const fMat = new THREE.MeshBasicMaterial({
            color: paint.flame,
            transparent: true, opacity: 0.92, blending: THREE.AdditiveBlending, depthWrite: false,
          });
          const fMesh = new THREE.Mesh(new THREE.ConeGeometry(2.6, 15.5, 10), fMat);
          fMesh.rotation.z = Math.PI * 0.5;
          fMesh.position.x = -7.75;
          fGroup.add(fMesh);
          const coreMat = new THREE.MeshBasicMaterial({
            color: 0xfffce8, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false,
          });
          const coreMesh = new THREE.Mesh(new THREE.ConeGeometry(1.25, 9.5, 8), coreMat);
          coreMesh.rotation.z = Math.PI * 0.5;
          coreMesh.position.x = -4.75;
          fGroup.add(coreMesh);
          bodyGroup.add(fGroup);
          flames.push({ mesh: fGroup, mat: fMat });
        }
      }
      if (!isGhostClone && sharedTex && sharedTex.rocketGlow) {
        const rgMat = new THREE.SpriteMaterial({
          map: sharedTex.rocketGlow,
          color: paint.glow,
          transparent: true, opacity: 0.44, blending: THREE.AdditiveBlending, depthWrite: false,
        });
        rearGlow = new THREE.Sprite(rgMat);
        rearGlow.position.set(-23.8, 6.2, 0);
        rearGlow.scale.set(22, 16, 1);
        bodyGroup.add(rearGlow);
      }

      // 4 chunkier real 3D wheels with gleaming rims (front steer + all spin)
      const wheelSpecs = [
        { x: -12.6, z: -15.4, r: 6.7, w: 6.0, front: false },
        { x: -12.6, z: 15.4, r: 6.7, w: 6.0, front: false },
        { x: 13.2, z: -14.2, r: 5.4, w: 4.8, front: true },
        { x: 13.2, z: 14.2, r: 5.4, w: 4.8, front: true },
      ];
      const frontPivots = [];
      const spinWheels = [];
      for (const ws of wheelSpecs) {
        const pivot = new THREE.Group();
        pivot.position.set(ws.x, ws.r, ws.z);
        const spin = new THREE.Group();
        const tire = new THREE.Mesh(new THREE.CylinderGeometry(ws.r, ws.r, ws.w, 18), tireMat);
        tire.rotation.x = Math.PI * 0.5;
        tire.castShadow = !isGhostClone;
        spin.add(tire);
        const hub = new THREE.Mesh(new THREE.CylinderGeometry(ws.r * 0.58, ws.r * 0.58, ws.w + 0.5, 10), alloyMat);
        hub.rotation.x = Math.PI * 0.5;
        spin.add(hub);
        const rimCap = new THREE.Mesh(new THREE.CylinderGeometry(ws.r * 0.36, ws.r * 0.36, ws.w + 0.85, 10), rimMat);
        rimCap.rotation.x = Math.PI * 0.5;
        spin.add(rimCap);
        const spoke = new THREE.Mesh(new THREE.BoxGeometry(ws.r * 1.12, ws.r * 0.24, ws.w + 0.95), darkMat);
        spin.add(spoke);
        pivot.add(spin);
        g.add(pivot);
        if (ws.front) frontPivots.push(pivot);
        spinWheels.push({ spin, r: ws.r });
      }

      // Shield dome, EMP stun ring & oil skid spin arcs (real karts only)
      let shieldGroup = null;
      let stunRing = null;
      let skidArc = null;
      if (!isGhostClone) {
        shieldGroup = new THREE.Group();
        const dome = new THREE.Mesh(
          new THREE.SphereGeometry(28.5, 22, 16),
          new THREE.MeshBasicMaterial({
            color: paint.shield,
            transparent: true, opacity: 0.24, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending,
          })
        );
        dome.position.y = 11.2;
        dome.scale.set(1.18, 0.8, 0.95);
        shieldGroup.add(dome);
        const eq = new THREE.Mesh(
          new THREE.TorusGeometry(30.5, 1.25, 8, 32),
          new THREE.MeshBasicMaterial({ color: paint.shieldEq, transparent: true, opacity: 0.82, blending: THREE.AdditiveBlending, depthWrite: false })
        );
        eq.rotation.x = Math.PI * 0.5;
        eq.position.y = 10.5;
        eq.scale.set(1.14, 0.9, 1);
        shieldGroup.add(eq);
        const meridian = new THREE.Mesh(
          new THREE.TorusGeometry(28.5, 0.75, 6, 28, Math.PI),
          new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.45, blending: THREE.AdditiveBlending, depthWrite: false })
        );
        meridian.position.y = 11;
        meridian.scale.set(1.16, 0.82, 1);
        shieldGroup.add(meridian);
        shieldGroup.visible = false;
        g.add(shieldGroup);

        stunRing = new THREE.Mesh(
          new THREE.TorusGeometry(24, 1.5, 6, 20),
          new THREE.MeshBasicMaterial({ color: 0x7df9ff, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false })
        );
        stunRing.rotation.x = Math.PI * 0.5;
        stunRing.position.y = 16;
        stunRing.visible = false;
        g.add(stunRing);

        skidArc = new THREE.Group();
        const arcGeo = new THREE.TorusGeometry(27, 1.2, 6, 20, Math.PI * 0.72);
        const arcMat = new THREE.MeshBasicMaterial({ color: 0x9b72cf, transparent: true, opacity: 0.46, blending: THREE.AdditiveBlending, depthWrite: false });
        for (let k = 0; k < 2; k++) {
          const arc = new THREE.Mesh(arcGeo, arcMat);
          arc.rotation.x = Math.PI * 0.5;
          arc.rotation.z = k * Math.PI;
          arc.position.y = 3.2;
          skidArc.add(arc);
        }
        skidArc.visible = false;
        g.add(skidArc);
      }

      return {
        group: g, bodyGroup, shadowMesh, materials, bodyMat, trimMat, helmMat, visorMat, browMat, crestMat, flames, rearGlow, frontPivots, spinWheels,
        doorLeftPivot, doorRightPivot, canopyPivot, helmetGroup, shieldGroup, stunRing, skidArc, wheelAngle: 0, lastX: null, lastZ: null,
        kartId: spec.id || 'default', paintKey, paint, _driverSig: '',
      };
    }

    _buildKartModel(spec, paintOrIsRed, isGhostClone = false) {
      return DangerRenderer3D.buildKartModel(this.THREE, spec, paintOrIsRed, this.sharedTex, isGhostClone, this.studioEnvTex);
    }

    _ensureKart(slot, kartId, spec, paintKeyOverride = null) {
      const existing = this.karts[slot];
      const nextId = kartId || 'default';
      const paintKey = (paintKeyOverride && KART_PAINT_TABLE[paintKeyOverride])
        ? paintKeyOverride
        : (KART_PAINT_TABLE[slot] ? slot : (slot === 'red' ? 'red' : 'blue'));
      if (existing && existing.kartId === nextId && existing.paintKey === paintKey) return existing;
      if (existing) this.dynamicGroup.remove(existing.group);
      const built = this._buildKartModel(spec || { id: nextId }, paintKey, false);
      this.dynamicGroup.add(built.group);
      this.karts[slot] = built;

      // Refresh ghost afterimage clones for this kart
      if (!this.ghostClones[slot]) this.ghostClones[slot] = [];
      for (const old of this.ghostClones[slot]) this.dynamicGroup.remove(old.group);
      this.ghostClones[slot] = [];
      for (let i = 0; i < 5; i++) {
        const cl = this._buildKartModel(spec || { id: nextId }, paintKey, true);
        cl.group.visible = false;
        this.dynamicGroup.add(cl.group);
        this.ghostClones[slot].push(cl);
      }
      return built;
    }

    _ensureTrail(slot, colorHex) {
      const THREE = this.THREE;
      const resolvedHex = hexToInt(colorHex, slot === 'red' ? 0xff2a55 : slot === 'cyan' ? 0x38f2ff : slot === 'orange' ? 0xff9f1c : 0x00e5ff);
      if (this.trails[slot]) {
        if (colorHex && this.trails[slot].mat && this.trails[slot]._colorHex !== resolvedHex) {
          this.trails[slot].mat.color.setHex(resolvedHex);
          this.trails[slot]._colorHex = resolvedHex;
        }
        return this.trails[slot];
      }
      const maxPts = 128;
      const positions = new Float32Array((maxPts - 1) * 6 * 3);
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      geo.setDrawRange(0, 0);
      const mat = new THREE.MeshBasicMaterial({
        color: resolvedHex,
        transparent: true, opacity: 0.72, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.frustumCulled = false;
      this.dynamicGroup.add(mesh);

      const corePos = new Float32Array((maxPts - 1) * 2 * 3);
      const coreGeo = new THREE.BufferGeometry();
      coreGeo.setAttribute('position', new THREE.BufferAttribute(corePos, 3));
      coreGeo.setDrawRange(0, 0);
      const coreLine = new THREE.LineSegments(coreGeo, new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85 }));
      coreLine.frustumCulled = false;
      this.dynamicGroup.add(coreLine);

      this.trails[slot] = { maxPts, positions, geo, mesh, mat, corePos, coreGeo, coreLine, _colorHex: resolvedHex };
      return this.trails[slot];
    }

    _getSkyTexture(rawMapId) {
      const mapId = resolveMapId(rawMapId);
      if (mapId === 'emerald_turf' && this.sharedTex.daySky) return this.sharedTex.daySky;
      if (this.skyTexCache && this.skyTexCache.has(mapId)) return this.skyTexCache.get(mapId);
      const THREE = this.THREE;
      const theme = MAP_LIGHTING[mapId] || MAP_LIGHTING.neon_rooftop;
      try {
        const cv = document.createElement('canvas');
        cv.width = 256; cv.height = 128;
        const ctx = cv.getContext('2d');
        const g = ctx.createLinearGradient(0, 0, 0, 128);
        g.addColorStop(0.0, theme.skyZenith || '#102454');
        g.addColorStop(0.38, theme.skyMid || '#1f4e8f');
        g.addColorStop(0.56, theme.skyHorizon || '#4ac8ff');
        g.addColorStop(0.68, theme.skyGlow || '#ffffff');
        g.addColorStop(1.0, theme.skyZenith || '#102454');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, 256, 128);
        // Subtle stylized atmospheric horizon wisps
        ctx.fillStyle = 'rgba(255,255,255,0.16)';
        for (let i = 0; i < 6; i++) {
          const wx = (i * 47 + 16) % 256;
          const wy = 44 + (i % 3) * 7;
          ctx.beginPath();
          ctx.ellipse(wx, wy, 24 + (i % 2) * 12, 4.5, 0, 0, Math.PI * 2);
          ctx.fill();
        }
        const tex = this._configureTex(new THREE.CanvasTexture(cv), 1, 1, true);
        if (this.skyTexCache) this.skyTexCache.set(mapId, tex);
        return tex;
      } catch (_) {
        return this.sharedTex.daySky || null;
      }
    }

    _buildStadiumCrowd3D(b, mapId, theme) {
      const THREE = this.THREE;
      if (!THREE.InstancedMesh) return;
      const isDay = mapId === 'emerald_turf';
      const isBrightStands = isDay || mapId === 'ice_glacier' || mapId === 'desert_canyon' || mapId === 'jungle_ruins';
      const riserCol = isDay ? 0x3b4958 : (mapId === 'ice_glacier' ? 0x4b7496 : mapId === 'desert_canyon' ? 0x6e3a20 : mapId === 'magma_keep' ? 0x24181c : mapId === 'jungle_ruins' ? 0x394a36 : 0x162238);
      const deckCol = isDay ? 0x627385 : (mapId === 'ice_glacier' ? 0x89bad8 : mapId === 'desert_canyon' ? 0xa8603a : mapId === 'magma_keep' ? 0x3b2a30 : mapId === 'jungle_ruins' ? 0x576b51 : 0x283858);
      const lipCol = isBrightStands ? 0x1c2530 : 0x070b14;
      const railHex = hexToInt(theme.curbA, 0x00e5ff);
      const riserMat = new THREE.MeshStandardMaterial({ color: riserCol, roughness: 0.90, metalness: 0.08 });
      const deckMat = new THREE.MeshStandardMaterial({ color: deckCol, roughness: 0.78, metalness: 0.10 });
      const lipMat = new THREE.MeshBasicMaterial({ color: lipCol, transparent: true, opacity: 0.62 });
      const fasciaMat = new THREE.MeshStandardMaterial({ color: railHex, emissive: railHex, emissiveIntensity: isDay ? 0.14 : 0.45, roughness: 0.36, metalness: 0.30 });

      const crowdGroup = new THREE.Group();
      const tierCount = 4;
      const baseInset = 64; // Clears perimeter walls (wallT=18) cleanly so fans are never occluded
      const tierDepth = 42;
      const tierRise = 26;
      const baseY = 30; // Inner front row starts right above perimeter wall height (26–28)

      // Stepped architectural concrete bleachers (riser + tread deck + dark row-shadow lip + fascia rail)
      const sides = [
        { axis: 'x', sign: -1, span: b.width, offset: b.height * 0.5, yaw: 0 }, // north (faces +Z)
        { axis: 'x', sign: 1, span: b.width, offset: b.height * 0.5, yaw: Math.PI }, // south (faces -Z)
        { axis: 'z', sign: -1, span: b.height, offset: b.width * 0.5, yaw: Math.PI * 0.5 }, // west (faces +X)
        { axis: 'z', sign: 1, span: b.height, offset: b.width * 0.5, yaw: -Math.PI * 0.5 }, // east (faces -X)
      ];
      const spectators = [];
      const maxSpectators = 460;
      const outfitPalette = [0x00d8ff, 0xff2a55, 0xffd166, 0x34d399, 0xa855f7, 0xff7b1c, 0x3b82f6, 0xf8fafc, 0xf472b6, 0x22c55e];
      const skinPalette = [0xf2c8a2, 0xe6b08a, 0xc98b63, 0x8d5a3b, 0xfadcc2, 0x3a4962, 0xd8b4fe];
      const stickPalette = isDay ? [0xffd166, 0x00d4ff, 0xff2a55, 0xffffff] : [railHex, 0xffd166, 0xff2a55, 0x00f0ff, 0x6dffc9];
      const bannerPalette = [0x00c8ff, 0xff2a55, 0xffb703, 0x22c55e, railHex];

      for (let t = 0; t < tierCount; t++) {
        const inset = baseInset + t * tierDepth;
        const deckY = baseY + t * tierRise;
        const boxH = deckY + 2;
        const spanPad = inset * 2 + tierDepth;
        for (const s of sides) {
          const isNS = s.axis === 'x';
          const len = s.span + spanPad + (isNS ? tierDepth : -tierDepth * 0.02);
          const posDist = s.offset + inset + tierDepth * 0.5;
          const posX = isNS ? 0 : s.sign * posDist;
          const posZ = isNS ? s.sign * posDist : 0;
          const riser = new THREE.Mesh(
            new THREE.BoxGeometry(isNS ? len : tierDepth, boxH, isNS ? tierDepth : len),
            riserMat
          );
          riser.position.set(posX, boxH * 0.5 - 2, posZ);
          riser.receiveShadow = true;
          crowdGroup.add(riser);

          const deck = new THREE.Mesh(
            new THREE.BoxGeometry(isNS ? len + 2 : tierDepth + 2, 3.0, isNS ? tierDepth + 2 : len + 2),
            deckMat
          );
          deck.position.set(posX, deckY + 0.5, posZ);
          deck.receiveShadow = true;
          crowdGroup.add(deck);

          // Dark overhang lip shadow along front edge of each row for crisp row-depth separation
          const lipDist = s.offset + inset - 0.6;
          const lip = new THREE.Mesh(
            new THREE.BoxGeometry(isNS ? len : 2.6, 5.2, isNS ? 2.6 : len),
            lipMat
          );
          lip.position.set(isNS ? 0 : s.sign * lipDist, deckY - 2.6, isNS ? s.sign * lipDist : 0);
          crowdGroup.add(lip);

          if (t === 0) {
            const fascia = new THREE.Mesh(
              new THREE.BoxGeometry(isNS ? len : 3.2, 3.8, isNS ? 3.2 : len),
              fasciaMat
            );
            fascia.position.set(isNS ? 0 : s.sign * (lipDist - 0.8), deckY + 4.4, isNS ? s.sign * (lipDist - 0.8) : 0);
            crowdGroup.add(fascia);
          }

          // Place stylized 3D spectators along each tier row facing inward toward the arena
          if (spectators.length >= maxSpectators) continue;
          const usableSpan = s.span + inset * 1.1;
          const targetStep = isNS ? Math.max(58, usableSpan / 34) : Math.max(58, usableSpan / 18);
          const count = Math.max(6, Math.floor(usableSpan / targetStep));
          for (let i = 0; i < count && spectators.length < maxSpectators; i++) {
            const seed = hash2(t * 7 + i, s.sign + (isNS ? 3 : 9), mapId.length * 13);
            if (seed < 0.08) continue; // natural seat gap rhythm
            const along = -usableSpan * 0.5 + (i + 0.5 + (hash2(i, t, 41) - 0.5) * 0.45) * (usableSpan / count);
            const depthOff = (hash2(t, i, 77) - 0.5) * 14;
            const dFromCenter = s.offset + inset + tierDepth * 0.52 + depthOff;
            const sx = isNS ? along : s.sign * dFromCenter;
            const sz = isNS ? s.sign * dFromCenter : along;
            const idx = spectators.length;
            spectators.push({
              x: sx, y: deckY + 2.0, z: sz,
              yaw: s.yaw + (hash2(i, t, 91) - 0.5) * 0.36,
              phase: idx * 0.47 + (isNS ? along : along * 0.9) * 0.006,
              scale: 0.92 + hash2(i, t, 19) * 0.24,
              outfit: outfitPalette[Math.floor(hash2(i, t, 23) * outfitPalette.length) % outfitPalette.length],
              skin: skinPalette[Math.floor(hash2(i, t, 31) * skinPalette.length) % skinPalette.length],
              stickCol: stickPalette[idx % stickPalette.length],
              hasStick: hash2(i, t, 53) > 0.66,
              bannerCol: bannerPalette[idx % bannerPalette.length],
              hasBanner: (t >= 1 && t <= 2 && i % 9 === 4),
            });
          }
        }
      }

      if (spectators.length > 0) {
        const total = spectators.length;
        const stickFans = spectators.filter((sp) => sp.hasStick);
        const bannerFans = spectators.filter((sp) => sp.hasBanner);

        const torsoMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.42, metalness: 0.14 });
        const headMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.46, metalness: 0.08 });
        const armMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.42, metalness: 0.12 });
        const torsoInst = new THREE.InstancedMesh(new THREE.CylinderGeometry(5.6, 4.4, 11.8, 7), torsoMat, total);
        const headInst = new THREE.InstancedMesh(new THREE.SphereGeometry(3.85, 8, 6), headMat, total);
        const armGeo = new THREE.CylinderGeometry(1.45, 1.2, 8.6, 6);
        const armLInst = new THREE.InstancedMesh(armGeo, armMat, total);
        const armRInst = new THREE.InstancedMesh(armGeo, armMat, total);
        torsoInst.frustumCulled = false;
        headInst.frustumCulled = false;
        armLInst.frustumCulled = false;
        armRInst.frustumCulled = false;

        let stickInst = null;
        if (stickFans.length > 0) {
          stickInst = new THREE.InstancedMesh(
            new THREE.CylinderGeometry(0.7, 0.65, 12.5, 5),
            new THREE.MeshBasicMaterial({ color: 0xffffff }),
            stickFans.length
          );
          stickInst.frustumCulled = false;
          crowdGroup.add(stickInst);
        }
        let bannerInst = null;
        if (bannerFans.length > 0) {
          bannerInst = new THREE.InstancedMesh(
            new THREE.PlaneGeometry(24, 11.5),
            new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide }),
            bannerFans.length
          );
          bannerInst.frustumCulled = false;
          crowdGroup.add(bannerInst);
        }

        this._crowdDummy = this._crowdDummy || new THREE.Object3D();
        this._crowdColor = this._crowdColor || new THREE.Color();
        const c = this._crowdColor;
        for (let i = 0; i < total; i++) {
          const sp = spectators[i];
          if (typeof torsoInst.setColorAt === 'function') {
            torsoInst.setColorAt(i, c.setHex(sp.outfit));
            headInst.setColorAt(i, c.setHex(sp.skin));
            armLInst.setColorAt(i, c.setHex(sp.outfit));
            armRInst.setColorAt(i, c.setHex(sp.outfit));
          }
        }
        if (torsoInst.instanceColor) torsoInst.instanceColor.needsUpdate = true;
        if (headInst.instanceColor) headInst.instanceColor.needsUpdate = true;
        if (armLInst.instanceColor) armLInst.instanceColor.needsUpdate = true;
        if (armRInst.instanceColor) armRInst.instanceColor.needsUpdate = true;

        if (stickInst && typeof stickInst.setColorAt === 'function') {
          for (let i = 0; i < stickFans.length; i++) stickInst.setColorAt(i, c.setHex(stickFans[i].stickCol));
          if (stickInst.instanceColor) stickInst.instanceColor.needsUpdate = true;
        }
        if (bannerInst && typeof bannerInst.setColorAt === 'function') {
          for (let i = 0; i < bannerFans.length; i++) bannerInst.setColorAt(i, c.setHex(bannerFans[i].bannerCol));
          if (bannerInst.instanceColor) bannerInst.instanceColor.needsUpdate = true;
        }

        crowdGroup.add(torsoInst);
        crowdGroup.add(headInst);
        crowdGroup.add(armLInst);
        crowdGroup.add(armRInst);
        this.crowdData = { group: crowdGroup, spectators, stickFans, bannerFans, torsoInst, headInst, armLInst, armRInst, stickInst, bannerInst };
        this._updateStadiumCrowd3D(0, true);
      }
      this.mapGroup.add(crowdGroup);
    }

    _updateStadiumCrowd3D(time, force = false, cheerBoost = 1.0) {
      const cd = this.crowdData;
      if (!cd || !cd.group || !cd.group.visible) return;
      if (!force && (this._crowdAnimAccum || 0) < 0.066) return;
      this._crowdAnimAccum = 0;
      const d = this._crowdDummy || new this.THREE.Object3D();
      const { spectators, stickFans, bannerFans, torsoInst, headInst, armLInst, armRInst, stickInst, bannerInst } = cd;

      for (let i = 0; i < spectators.length; i++) {
        const sp = spectators[i];
        const sc = sp.scale;
        const wave = Math.max(0, Math.sin(time * 2.1 + sp.phase));
        const hop = Math.pow(wave, 2.0) * 3.8 * cheerBoost;
        const cosY = Math.cos(sp.yaw), sinY = Math.sin(sp.yaw);
        const by = sp.y + hop;

        // Torso
        d.position.set(sp.x, by + 5.9 * sc, sp.z);
        d.rotation.set(0, sp.yaw, Math.sin(time * 3.4 + sp.phase) * 0.06);
        d.scale.set(0.92 * sc, sc, 0.78 * sc);
        d.updateMatrix();
        torsoInst.setMatrixAt(i, d.matrix);

        // Head
        d.position.set(sp.x, by + 15.1 * sc, sp.z);
        d.rotation.set(Math.sin(time * 2.5 + sp.phase) * 0.12, sp.yaw, 0);
        d.scale.set(sc, sc, sc);
        d.updateMatrix();
        headInst.setMatrixAt(i, d.matrix);

        // Left cheering arm
        const lSwing = 0.55 + Math.sin(time * 6.5 + sp.phase) * 0.52 * cheerBoost;
        d.position.set(sp.x - cosY * 6.0 * sc, by + (9.8 + lSwing * 3.2) * sc, sp.z + sinY * 6.0 * sc);
        d.rotation.set(0, sp.yaw, lSwing * 1.15);
        d.scale.set(sc, sc, sc);
        d.updateMatrix();
        armLInst.setMatrixAt(i, d.matrix);

        // Right cheering arm
        const rSwing = 0.65 + Math.sin(time * 6.5 + sp.phase + 0.9) * 0.56 * cheerBoost;
        d.position.set(sp.x + cosY * 6.0 * sc, by + (9.8 + rSwing * 3.2) * sc, sp.z - sinY * 6.0 * sc);
        d.rotation.set(0, sp.yaw, -rSwing * 1.18);
        d.scale.set(sc, sc, sc);
        d.updateMatrix();
        armRInst.setMatrixAt(i, d.matrix);
      }
      torsoInst.instanceMatrix.needsUpdate = true;
      headInst.instanceMatrix.needsUpdate = true;
      armLInst.instanceMatrix.needsUpdate = true;
      armRInst.instanceMatrix.needsUpdate = true;

      if (stickInst) {
        for (let i = 0; i < stickFans.length; i++) {
          const sp = stickFans[i];
          const sc = sp.scale;
          const wave = Math.max(0, Math.sin(time * 2.1 + sp.phase));
          const hop = Math.pow(wave, 2.0) * 3.8 * cheerBoost;
          const cosY = Math.cos(sp.yaw), sinY = Math.sin(sp.yaw);
          const rSwing = 0.65 + Math.sin(time * 6.5 + sp.phase + 0.9) * 0.56 * cheerBoost;
          d.position.set(sp.x + cosY * 7.6 * sc, sp.y + hop + (18.2 + rSwing * 4.4) * sc, sp.z - sinY * 7.6 * sc);
          d.rotation.set(0, sp.yaw, -rSwing * 0.55);
          d.scale.set(sc, sc, sc);
          d.updateMatrix();
          stickInst.setMatrixAt(i, d.matrix);
        }
        stickInst.instanceMatrix.needsUpdate = true;
      }

      if (bannerInst) {
        for (let i = 0; i < bannerFans.length; i++) {
          const sp = bannerFans[i];
          const sc = sp.scale;
          const sway = Math.sin(time * 3.2 + sp.phase) * 0.14;
          d.position.set(sp.x, sp.y + (26.5 + Math.sin(time * 2.6 + sp.phase) * 2.2 * cheerBoost) * sc, sp.z);
          d.rotation.set(0, sp.yaw, sway);
          d.scale.set(sc, sc, sc);
          d.updateMatrix();
          bannerInst.setMatrixAt(i, d.matrix);
        }
        bannerInst.instanceMatrix.needsUpdate = true;
      }
    }

    _rebuildArena(arena) {
      const THREE = this.THREE;
      const b = arena.bounds;
      const mapId = resolveMapId(arena.mapId);
      const theme = MAP_LIGHTING[mapId] || MAP_LIGHTING.emerald_turf;
      this.arenaTheme = DEFAULT_ARENA_THEME;

      this._clearGroup(this.mapGroup);
      this.boostMats = [];
      this.cornerTorches = [];
      this.extraHazardTexs = [];
      this.extraHazardMats = [];
      this.mapParticles = null;
      this.crowdData = null;
      this._crowdAnimAccum = 0;
      this.pillarMeshes = [];
      this.barrierMeshes = [];
      this.angledMeshes = [];

      // Update scene atmosphere, exposure & calibrated lighting rig
      this.scene.background.setHex(theme.bg);
      this.scene.fog.color.setHex(theme.fog);
      this.scene.fog.density = theme.fogDensity;
      if (this.renderer && theme.exposure) { this.renderer.toneMappingExposure = theme.exposure; }
      this.lights.hemi.color.setHex(theme.hemiSky);
      this.lights.hemi.groundColor.setHex(theme.hemiGround);
      this.lights.hemi.intensity = theme.hemiInt;
      this.lights.keyLight.color.setHex(theme.keyColor);
      this.lights.keyLight.intensity = theme.keyInt;
      this.lights.rimLight.color.setHex(theme.rimColor);
      this.lights.rimLight.intensity = theme.rimInt;

      // Fit directional shadow frustum cleanly around the expanded arena
      const hw = b.width * 0.56 + 80;
      const hh = b.height * 0.56 + 80;
      this.lights.keyLight.shadow.camera.left = -Math.max(hw, 750);
      this.lights.keyLight.shadow.camera.right = Math.max(hw, 750);
      this.lights.keyLight.shadow.camera.top = Math.max(hh, 550);
      this.lights.keyLight.shadow.camera.bottom = -Math.max(hh, 550);
      this.lights.keyLight.shadow.camera.updateProjectionMatrix();

      // Main floor plane with cached procedural CanvasTexture
      const floorTex = this._getFloorTexture(mapId, b.width, b.height);
      const floorMat = new THREE.MeshStandardMaterial({
        map: floorTex,
        roughness: mapId === 'ice_glacier' ? 0.42 : mapId === 'emerald_turf' ? 0.84 : mapId === 'desert_canyon' ? 0.90 : mapId === 'neon_rooftop' ? 0.56 : 0.78,
        metalness: mapId === 'neon_rooftop' ? 0.28 : mapId === 'ice_glacier' ? 0.14 : 0.06,
      });
      const floor = new THREE.Mesh(new THREE.PlaneGeometry(b.width, b.height), floorMat);
      floor.rotation.x = -Math.PI * 0.5;
      floor.receiveShadow = true;
      this.mapGroup.add(floor);

      // 3D Surface Zone Overlays (frozen lake on ICE GLACIER, sand drifts on DESERT CANYON, mud pools on JUNGLE RUINS)
      if (mapId !== 'emerald_turf' && Array.isArray(arena.surfaceZones) && arena.surfaceZones.length > 0) {
        for (const z of arena.surfaceZones) {
          if (!z || z.shape !== 'ellipse') continue;
          const zx = z.x - b.centerX, zz = z.y - b.centerY;
          if (z.kind === 'ice') {
            const iceMat = new THREE.MeshStandardMaterial({
              color: 0x8be9ff, emissive: 0x1e88b8, emissiveIntensity: 0.14,
              roughness: 0.08, metalness: 0.26, transparent: true, opacity: 0.44,
            });
            const disc = new THREE.Mesh(new THREE.CircleGeometry(1, 36), iceMat);
            disc.rotation.x = -Math.PI * 0.5;
            disc.scale.set(z.rx, z.ry, 1);
            disc.position.set(zx, 0.28, zz);
            disc.receiveShadow = true;
            this.mapGroup.add(disc);
          } else if (z.kind === 'sand') {
            const sandMat = new THREE.MeshStandardMaterial({
              color: 0xe8b574, roughness: 0.96, metalness: 0.02, transparent: true, opacity: 0.52,
            });
            const patch = new THREE.Mesh(new THREE.CircleGeometry(1, 24), sandMat);
            patch.rotation.x = -Math.PI * 0.5;
            patch.rotation.z = -(z.angle || 0);
            patch.scale.set(z.rx, z.ry, 1);
            patch.position.set(zx, 0.24, zz);
            patch.receiveShadow = true;
            this.mapGroup.add(patch);
          } else if (z.kind === 'mud') {
            const bankMat = new THREE.MeshStandardMaterial({ color: 0x3b4d32, roughness: 0.94, metalness: 0.02 });
            const bank = new THREE.Mesh(new THREE.CircleGeometry(1, 24), bankMat);
            bank.rotation.x = -Math.PI * 0.5;
            bank.rotation.z = -(z.angle || 0);
            bank.scale.set(z.rx * 1.08, z.ry * 1.08, 1);
            bank.position.set(zx, 0.20, zz);
            bank.receiveShadow = true;
            this.mapGroup.add(bank);
            const mudMat = new THREE.MeshStandardMaterial({
              color: 0x3a5a46, emissive: 0x10281c, emissiveIntensity: 0.14,
              roughness: 0.14, metalness: 0.18, transparent: true, opacity: 0.82,
            });
            const pool = new THREE.Mesh(new THREE.CircleGeometry(1, 24), mudMat);
            pool.rotation.x = -Math.PI * 0.5;
            pool.rotation.z = -(z.angle || 0);
            pool.scale.set(z.rx, z.ry, 1);
            pool.position.set(zx, 0.34, zz);
            pool.receiveShadow = true;
            this.mapGroup.add(pool);
          }
        }
      }

      // 3D Recessed Lava Channels with Crystal-Clear Driveable Glass Bridge Panels (MAGMA KEEP — empty on EMERALD TURF)
      if (mapId !== 'emerald_turf' && Array.isArray(arena.extraHazards) && arena.extraHazards.length > 0) {
        if (!this.sharedTex.glassDeck) {
          const gcv = document.createElement('canvas');
          gcv.width = 128; gcv.height = 128;
          const gctx = gcv.getContext('2d');
          // Crystal-clear neutral tint with crisp thin edge hairline only (zero milky fill, zero cream/yellow glare)
          gctx.clearRect(0, 0, 128, 128);
          gctx.fillStyle = 'rgba(203, 213, 225, 0.85)';
          gctx.fillRect(0, 0, 128, 128);
          gctx.strokeStyle = 'rgba(255, 255, 255, 0.95)';
          gctx.lineWidth = 4;
          gctx.strokeRect(2, 2, 124, 124);
          this.sharedTex.glassDeck = this._configureTex(new THREE.CanvasTexture(gcv), 1, 1, true);
        }
        const rimMat = new THREE.MeshStandardMaterial({ color: 0x161116, roughness: 0.88, metalness: 0.20 });
        const railMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.34, metalness: 0.72 });
        const seamMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.36, metalness: 0.64 });
        const glassMat = new THREE.MeshBasicMaterial({
          color: 0xcbd5e1,
          map: this.sharedTex.glassDeck,
          transparent: true,
          opacity: 0.10,
          depthWrite: false,
          fog: false,
        });
        for (const hz of arena.extraHazards) {
          const hx = hz.x + hz.w * 0.5 - b.centerX;
          const hzPos = hz.y + hz.h * 0.5 - b.centerY;
          const isGlass = Boolean(hz.glassCover);
          // Dark basalt sunken trough border (strictly below the lava surface so it never occludes lava)
          const rim = new THREE.Mesh(new THREE.BoxGeometry(hz.w + 8, 0.55, hz.h + 8), rimMat);
          rim.position.set(hx, 0.28, hzPos);
          rim.receiveShadow = true;
          this.mapGroup.add(rim);
          // High-contrast unlit animated glowing molten lava clearly visible underneath (zero shadow/fog dulling)
          const lavaTex = this.sharedTex && this.sharedTex.lava ? this.sharedTex.lava.clone() : null;
          if (lavaTex) {
            lavaTex.needsUpdate = true;
            lavaTex.wrapS = lavaTex.wrapT = THREE.RepeatWrapping;
            lavaTex.repeat.set(Math.max(1, hz.w / 62), Math.max(1, hz.h / 62));
            this.extraHazardTexs.push(lavaTex);
          }
          const lavaMat = new THREE.MeshBasicMaterial({
            color: 0xffffff,
            map: lavaTex || undefined,
            fog: false,
          });
          this.extraHazardMats.push(lavaMat);
          const plane = new THREE.Mesh(new THREE.PlaneGeometry(hz.w, hz.h), lavaMat);
          plane.rotation.x = -Math.PI * 0.5;
          plane.position.set(hx, 0.90, hzPos);
          plane.renderOrder = 0;
          this.mapGroup.add(plane);
          if (isGlass) {
            // Crystal-clear glass panel cleanly separated above lava (opacity 0.10, zero emissive, renderOrder 2)
            const glassDeck = new THREE.Mesh(new THREE.PlaneGeometry(hz.w + 1, hz.h + 1), glassMat);
            glassDeck.rotation.x = -Math.PI * 0.5;
            glassDeck.position.set(hx, 1.35, hzPos);
            glassDeck.renderOrder = 2;
            this.mapGroup.add(glassDeck);
            // Thin sleek metallic edge rails + crisp cross-seams so it reads unmistakably as a driveable glass bridge
            const horiz = hz.w >= hz.h;
            const railThick = 3.0;
            const railH = 1.35;
            if (horiz) {
              for (const sgn of [-1, 1]) {
                const rail = new THREE.Mesh(new THREE.BoxGeometry(hz.w + 6, railH, railThick), railMat);
                rail.position.set(hx, railH * 0.5 + 0.35, hzPos + sgn * (hz.h * 0.5 + railThick * 0.45));
                rail.renderOrder = 3;
                this.mapGroup.add(rail);
              }
              const segs = Math.max(2, Math.round(hz.w / 56));
              for (let k = 0; k <= segs; k++) {
                const mx = hx - hz.w * 0.5 + (k / segs) * hz.w;
                const mullion = new THREE.Mesh(new THREE.BoxGeometry(k === 0 || k === segs ? 2.6 : 1.7, 0.42, hz.h + 2), seamMat);
                mullion.position.set(mx, 1.44, hzPos);
                mullion.renderOrder = 3;
                this.mapGroup.add(mullion);
              }
            } else {
              for (const sgn of [-1, 1]) {
                const rail = new THREE.Mesh(new THREE.BoxGeometry(railThick, railH, hz.h + 6), railMat);
                rail.position.set(hx + sgn * (hz.w * 0.5 + railThick * 0.45), railH * 0.5 + 0.35, hzPos);
                rail.renderOrder = 3;
                this.mapGroup.add(rail);
              }
              const segs = Math.max(2, Math.round(hz.h / 56));
              for (let k = 0; k <= segs; k++) {
                const mz = hzPos - hz.h * 0.5 + (k / segs) * hz.h;
                const mullion = new THREE.Mesh(new THREE.BoxGeometry(hz.w + 2, 0.42, k === 0 || k === segs ? 2.6 : 1.7), seamMat);
                mullion.position.set(hx, 1.44, mz);
                mullion.renderOrder = 3;
                this.mapGroup.add(mullion);
              }
            }
          }
        }
      }

      // Vibrant stylized sky gradient dome across ALL 6 maps (replaces flat dark horizons)
      const skyTex = this._getSkyTexture(mapId);
      if (skyTex) {
        const skyDome = new THREE.Mesh(
          new THREE.SphereGeometry(4200, 24, 16),
          new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide, fog: false, depthWrite: false })
        );
        skyDome.position.y = -60;
        this.mapGroup.add(skyDome);
      }

      // Outer stadium apron
      const apron = new THREE.Mesh(
        new THREE.PlaneGeometry(b.width + 1800, b.height + 1800),
        new THREE.MeshStandardMaterial({ color: theme.apronColor || 0x050912, roughness: 0.96, metalness: 0.03 })
      );
      apron.rotation.x = -Math.PI * 0.5;
      apron.position.y = -2.2;
      apron.receiveShadow = true;
      this.mapGroup.add(apron);

      // Ultra-high-detail 3D InstancedMesh stepped stadium crowd across all 6 maps (replaces flat dot-stripes)
      this._buildStadiumCrowd3D(b, mapId, theme);

      // Solid 3D beveled perimeter walls + alternating curb blocks
      const wallH = mapId === 'emerald_turf' ? 28 : 26, wallT = 18;
      const wallMat = new THREE.MeshStandardMaterial({ color: theme.wallColor, roughness: mapId === 'emerald_turf' ? 0.78 : 0.62, metalness: mapId === 'emerald_turf' ? 0.08 : 0.24 });
      const railCol = hexToInt(theme.curbA, 0x00e5ff);
      const railMat = new THREE.MeshStandardMaterial({ color: railCol, emissive: railCol, emissiveIntensity: mapId === 'emerald_turf' ? 0.06 : 0.42, roughness: 0.4 });
      const walls = [
        [b.width + wallT * 2, wallH, wallT, 0, -b.height * 0.5 - wallT * 0.5],
        [b.width + wallT * 2, wallH, wallT, 0, b.height * 0.5 + wallT * 0.5],
        [wallT, wallH, b.height, -b.width * 0.5 - wallT * 0.5, 0],
        [wallT, wallH, b.height, b.width * 0.5 + wallT * 0.5, 0],
      ];
      for (const [w, h, d, x, z] of walls) {
        const wm = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), wallMat);
        wm.position.set(x, h * 0.5, z);
        wm.castShadow = true; wm.receiveShadow = true;
        this.mapGroup.add(wm);
        const cap = new THREE.Mesh(new THREE.BoxGeometry(w, 2.4, d * 0.5), railMat);
        cap.position.set(x, h + 1.2, z);
        this.mapGroup.add(cap);
      }

      // Vibrant satin alternating perimeter rumble curb blocks
      const curbACol = hexToInt(theme.curbA, 0xffffff);
      const curbBCol = hexToInt(theme.curbB, 0xba3830);
      const curbMatA = new THREE.MeshStandardMaterial({ color: curbACol, emissive: curbACol, emissiveIntensity: 0.08, roughness: 0.46, metalness: 0.14 });
      const curbMatB = new THREE.MeshStandardMaterial({ color: curbBCol, emissive: curbBCol, emissiveIntensity: 0.06, roughness: 0.46, metalness: 0.14 });
      const curbLen = 46, curbH = 3.2, curbW = 12;
      const nX = Math.max(8, Math.floor(b.width / curbLen));
      const segX = b.width / nX;
      for (let i = 0; i < nX; i++) {
        const mat = i % 2 === 0 ? curbMatA : curbMatB;
        const cx = -b.width * 0.5 + (i + 0.5) * segX;
        for (const sz of [-1, 1]) {
          const cb = new THREE.Mesh(new THREE.BoxGeometry(segX - 1.5, curbH, curbW), mat);
          cb.position.set(cx, curbH * 0.5, sz * (b.height * 0.5 - curbW * 0.48));
          cb.receiveShadow = true;
          this.mapGroup.add(cb);
        }
      }
      const nZ = Math.max(6, Math.floor(b.height / curbLen));
      const segZ = b.height / nZ;
      for (let i = 0; i < nZ; i++) {
        const mat = i % 2 === 0 ? curbMatA : curbMatB;
        const cz = -b.height * 0.5 + (i + 0.5) * segZ;
        for (const sx of [-1, 1]) {
          const cb = new THREE.Mesh(new THREE.BoxGeometry(curbW, curbH, segZ - 1.5), mat);
          cb.position.set(sx * (b.width * 0.5 - curbW * 0.48), curbH * 0.5, cz);
          cb.receiveShadow = true;
          this.mapGroup.add(cb);
        }
      }

      // Boost pads
      for (const pad of arena.boostPads || []) {
        const pg = new THREE.Group();
        pg.position.set(pad.x - b.centerX, 0.7, pad.y - b.centerY);
        pg.rotation.y = -pad.angle;
        const base = new THREE.Mesh(
          new THREE.BoxGeometry(pad.radius * 1.9, 1.4, pad.radius * 1.5),
          new THREE.MeshStandardMaterial({ color: 0x0b1c22, roughness: 0.5, metalness: 0.4 })
        );
        base.receiveShadow = true;
        pg.add(base);
        const topMat = new THREE.MeshStandardMaterial({
          map: this.sharedTex.boostPad, emissiveMap: this.sharedTex.boostPad,
          emissive: 0x38f8b0, emissiveIntensity: 0.65, roughness: 0.35,
        });
        const top = new THREE.Mesh(new THREE.PlaneGeometry(pad.radius * 1.78, pad.radius * 1.38), topMat);
        top.rotation.x = -Math.PI * 0.5;
        top.position.y = 0.8;
        pg.add(top);
        this.mapGroup.add(pg);
        this.boostMats.push(topMat);
      }

      // 4-Corner Stadium Flame Braziers (always visible in 3D TOP/CHASE/TACTICAL, cutscenes & victory lap)
      const brazierMat = new THREE.MeshStandardMaterial({ color: 0x1b2230, roughness: 0.46, metalness: 0.72 });
      const ringMat = new THREE.MeshStandardMaterial({ color: 0xff9f1c, emissive: 0xff5a00, emissiveIntensity: 0.55, roughness: 0.3, metalness: 0.6 });
      const cOffX = b.width * 0.5 - 22;
      const cOffZ = b.height * 0.5 - 22;
      const corners = [[-cOffX, -cOffZ], [cOffX, -cOffZ], [-cOffX, cOffZ], [cOffX, cOffZ]];
      for (let i = 0; i < corners.length; i++) {
        const [cx, cz] = corners[i];
        const tg = new THREE.Group();
        tg.position.set(cx, 0, cz);
        const ped = new THREE.Mesh(new THREE.CylinderGeometry(8.5, 11.5, 22, 8), brazierMat);
        ped.position.y = 11; ped.castShadow = true;
        tg.add(ped);
        const bowl = new THREE.Mesh(new THREE.CylinderGeometry(11.8, 8.2, 6.2, 10), brazierMat);
        bowl.position.y = 23.5;
        tg.add(bowl);
        const trim = new THREE.Mesh(new THREE.TorusGeometry(11.6, 1.1, 6, 14), ringMat);
        trim.rotation.x = Math.PI * 0.5; trim.position.y = 26.2;
        tg.add(trim);
        const fPivot = new THREE.Group();
        fPivot.position.y = 26.5;
        const outerMat = new THREE.MeshBasicMaterial({
          color: 0xff6b00, transparent: true, opacity: 0.90, blending: THREE.AdditiveBlending, depthWrite: false,
        });
        const outer = new THREE.Mesh(new THREE.ConeGeometry(8.2, 34, 9), outerMat);
        outer.position.y = 17;
        fPivot.add(outer);
        const coreMat = new THREE.MeshBasicMaterial({
          color: 0xfff3b0, transparent: true, opacity: 0.94, blending: THREE.AdditiveBlending, depthWrite: false,
        });
        const core = new THREE.Mesh(new THREE.ConeGeometry(4.4, 22, 8), coreMat);
        core.position.y = 11;
        fPivot.add(core);
        tg.add(fPivot);
        let halo = null;
        if (this.sharedTex && this.sharedTex.rocketGlow) {
          const hMat = new THREE.SpriteMaterial({
            map: this.sharedTex.rocketGlow, color: 0xff9f1c, transparent: true, opacity: 0.58,
            blending: THREE.AdditiveBlending, depthWrite: false,
          });
          halo = new THREE.Sprite(hMat);
          halo.position.y = 34;
          halo.scale.set(44, 44, 1);
          tg.add(halo);
        }
        this.mapGroup.add(tg);
        this.cornerTorches.push({ group: tg, flame: fPivot, outerMat, coreMat, halo, idx: i });
      }

      // Map-specific solid 3D pillars / tree stumps / crystals / canyon rocks / obsidian / temple columns
      for (const p of arena.pillars || []) {
        const px = p.x - b.centerX, pz = p.y - b.centerY;
        const g = new THREE.Group();
        g.position.set(px, 0, pz);
        if (p.isStump) {
          const h = 24;
          const stumpBarkTex = this.sharedTex.bark.clone();
          stumpBarkTex.needsUpdate = true;
          stumpBarkTex.repeat.set(2, 1);
          const stumpMatSide = new THREE.MeshStandardMaterial({ map: stumpBarkTex, roughness: 0.92, metalness: 0.02 });
          const stumpMatTop = new THREE.MeshStandardMaterial({ map: this.sharedTex.woodEnd, roughness: 0.86, metalness: 0.02 });
          const body = new THREE.Mesh(new THREE.CylinderGeometry(p.radius * 0.96, p.radius * 1.08, h, 18), [stumpMatSide, stumpMatTop, stumpMatSide]);
          body.position.y = h * 0.5;
          body.castShadow = true; body.receiveShadow = true;
          g.add(body);
          const sh = new THREE.Mesh(new THREE.PlaneGeometry(p.radius * 3.1, p.radius * 3.1), new THREE.MeshBasicMaterial({ map: this.sharedTex.shadow, transparent: true, opacity: 0.72, depthWrite: false }));
          sh.rotation.x = -Math.PI * 0.5; sh.position.y = 0.25;
          g.add(sh);
        } else if (p.isCrystal) {
          const h = 42;
          const cryMat = new THREE.MeshStandardMaterial({
            color: 0x9beaff, emissive: 0x2ca4db, emissiveIntensity: 0.30, roughness: 0.14, metalness: 0.22, transparent: true, opacity: 0.84,
          });
          const cry = new THREE.Mesh(new THREE.CylinderGeometry(p.radius * 0.74, p.radius * 1.02, h, 6), cryMat);
          cry.position.y = h * 0.5;
          cry.castShadow = true; cry.receiveShadow = true;
          g.add(cry);
          const tip = new THREE.Mesh(new THREE.ConeGeometry(p.radius * 0.74, 16, 6), cryMat);
          tip.position.y = h + 8;
          g.add(tip);
          const sh = new THREE.Mesh(new THREE.PlaneGeometry(p.radius * 3.1, p.radius * 3.1), new THREE.MeshBasicMaterial({ map: this.sharedTex.shadow, transparent: true, opacity: 0.58, depthWrite: false }));
          sh.rotation.x = -Math.PI * 0.5; sh.position.y = 0.25;
          g.add(sh);
        } else if (p.isCanyonRock) {
          // Layered terracotta canyon sandstone mesa pillar
          const h = 34;
          const baseMat = new THREE.MeshStandardMaterial({ color: 0xa84c27, roughness: 0.92, metalness: 0.03 });
          const midMat = new THREE.MeshStandardMaterial({ color: 0xc96b3b, roughness: 0.88, metalness: 0.03 });
          const capMat = new THREE.MeshStandardMaterial({ color: 0xe39b5e, roughness: 0.86, metalness: 0.02 });
          const low = new THREE.Mesh(new THREE.CylinderGeometry(p.radius * 0.98, p.radius * 1.12, h * 0.48, 8), baseMat);
          low.position.y = h * 0.24; low.castShadow = true; low.receiveShadow = true; g.add(low);
          const mid = new THREE.Mesh(new THREE.CylinderGeometry(p.radius * 0.86, p.radius * 0.96, h * 0.36, 8), midMat);
          mid.position.y = h * 0.66; mid.castShadow = true; mid.receiveShadow = true; g.add(mid);
          const cap = new THREE.Mesh(new THREE.CylinderGeometry(p.radius * 0.94, p.radius * 0.82, h * 0.20, 8), capMat);
          cap.position.y = h * 0.92; cap.castShadow = true; g.add(cap);
          const sh = new THREE.Mesh(new THREE.PlaneGeometry(p.radius * 3.2, p.radius * 3.2), new THREE.MeshBasicMaterial({ map: this.sharedTex.shadow, transparent: true, opacity: 0.66, depthWrite: false }));
          sh.rotation.x = -Math.PI * 0.5; sh.position.y = 0.25; g.add(sh);
        } else if (p.isObsidian) {
          // Jagged volcanic dark obsidian obelisk with molten orange vein ring
          const h = 40;
          const obsMat = new THREE.MeshStandardMaterial({ color: 0x221822, roughness: 0.34, metalness: 0.45 });
          const veinMat = new THREE.MeshStandardMaterial({ color: 0xff7b1c, emissive: 0xff4500, emissiveIntensity: 1.05, roughness: 0.3 });
          const body = new THREE.Mesh(new THREE.CylinderGeometry(p.radius * 0.78, p.radius * 1.06, h, 6), obsMat);
          body.position.y = h * 0.5; body.castShadow = true; body.receiveShadow = true; g.add(body);
          const peak = new THREE.Mesh(new THREE.ConeGeometry(p.radius * 0.78, 12, 6), obsMat);
          peak.position.y = h + 6; peak.castShadow = true; g.add(peak);
          const band = new THREE.Mesh(new THREE.TorusGeometry(p.radius * 0.90, 1.9, 6, 6), veinMat);
          band.rotation.x = Math.PI * 0.5; band.position.y = h * 0.55; g.add(band);
          const sh = new THREE.Mesh(new THREE.PlaneGeometry(p.radius * 3.2, p.radius * 3.2), new THREE.MeshBasicMaterial({ map: this.sharedTex.shadow, transparent: true, opacity: 0.76, depthWrite: false }));
          sh.rotation.x = -Math.PI * 0.5; sh.position.y = 0.25; g.add(sh);
        } else if (p.isTempleStone) {
          // Weathered ancient stone temple ring column with stepped plinth, mossy band & carved capital
          const h = 36;
          const stoneMat = new THREE.MeshStandardMaterial({ color: 0x6c7461, roughness: 0.90, metalness: 0.04 });
          const darkStoneMat = new THREE.MeshStandardMaterial({ color: 0x4b5443, roughness: 0.92, metalness: 0.04 });
          const mossMat = new THREE.MeshStandardMaterial({ color: 0x2f8544, roughness: 0.88 });
          const plinth = new THREE.Mesh(new THREE.BoxGeometry(p.radius * 2.1, 6, p.radius * 2.1), darkStoneMat);
          plinth.position.y = 3; plinth.castShadow = true; plinth.receiveShadow = true; g.add(plinth);
          const shaft = new THREE.Mesh(new THREE.CylinderGeometry(p.radius * 0.82, p.radius * 0.92, h - 10, 12), stoneMat);
          shaft.position.y = 6 + (h - 10) * 0.5; shaft.castShadow = true; shaft.receiveShadow = true; g.add(shaft);
          const capital = new THREE.Mesh(new THREE.BoxGeometry(p.radius * 2.15, 5.5, p.radius * 2.15), stoneMat);
          capital.position.y = h - 1.5; capital.castShadow = true; g.add(capital);
          const mossRing = new THREE.Mesh(new THREE.TorusGeometry(p.radius * 0.88, 2.2, 6, 14), mossMat);
          mossRing.rotation.x = Math.PI * 0.5; mossRing.position.y = h - 6; g.add(mossRing);
          const sh = new THREE.Mesh(new THREE.PlaneGeometry(p.radius * 3.2, p.radius * 3.2), new THREE.MeshBasicMaterial({ map: this.sharedTex.shadow, transparent: true, opacity: 0.70, depthWrite: false }));
          sh.rotation.x = -Math.PI * 0.5; sh.position.y = 0.25; g.add(sh);
        } else {
          const h = 30;
          const rimCol = hexToInt(p.color, 0x00e5ff);
          const pMat = new THREE.MeshStandardMaterial({
            color: mapId === 'neon_rooftop' ? 0x222d42 : 0x1f3254,
            roughness: 0.42, metalness: 0.48,
          });
          const body = new THREE.Mesh(new THREE.CylinderGeometry(p.radius * 0.96, p.radius * 1.04, h, 18), pMat);
          body.position.y = h * 0.5;
          body.castShadow = true; body.receiveShadow = true;
          g.add(body);
          const collar = new THREE.Mesh(new THREE.TorusGeometry(p.radius * 0.98, 1.8, 8, 22), new THREE.MeshStandardMaterial({ color: rimCol, emissive: rimCol, emissiveIntensity: 0.95 }));
          collar.rotation.x = Math.PI * 0.5; collar.position.y = h;
          g.add(collar);
          const sh = new THREE.Mesh(new THREE.PlaneGeometry(p.radius * 3.1, p.radius * 3.1), new THREE.MeshBasicMaterial({ map: this.sharedTex.shadow, transparent: true, opacity: 0.72, depthWrite: false }));
          sh.rotation.x = -Math.PI * 0.5; sh.position.y = 0.25;
          g.add(sh);
        }
        this.mapGroup.add(g);
        this.pillarMeshes.push({ data: p, group: g });
      }

      // Angled bumper / capsule barriers (NEON ROOFTOP diagonal deflectors)
      for (const ap of arena.angledPillars || []) {
        const len = Math.hypot(ap.bx - ap.ax, ap.by - ap.ay);
        const midX = (ap.ax + ap.bx) * 0.5 - b.centerX;
        const midZ = (ap.ay + ap.by) * 0.5 - b.centerY;
        const g = new THREE.Group();
        g.position.set(midX, 0, midZ);
        g.rotation.y = -ap.angle;
        const rimCol = hexToInt(ap.color, 0x00e5ff);
        const mat = new THREE.MeshStandardMaterial({ color: mapId === 'ice_glacier' ? 0x8be4ff : 0x243147, roughness: 0.36, metalness: 0.44 });
        const box = new THREE.Mesh(new THREE.BoxGeometry(len + ap.radius * 2, 24, ap.radius * 2), mat);
        box.position.y = 12;
        box.castShadow = true; box.receiveShadow = true;
        g.add(box);
        const trim = new THREE.Mesh(new THREE.BoxGeometry(len + ap.radius * 1.9, 2.6, ap.radius * 2.08), new THREE.MeshStandardMaterial({ color: rimCol, emissive: rimCol, emissiveIntensity: 0.88 }));
        trim.position.y = 24.5;
        g.add(trim);
        const apSh = new THREE.Mesh(new THREE.PlaneGeometry(len + ap.radius * 3.2, ap.radius * 3.2), new THREE.MeshBasicMaterial({ map: this.sharedTex.shadow, transparent: true, opacity: 0.68, depthWrite: false }));
        apSh.rotation.x = -Math.PI * 0.5; apSh.position.y = 0.25;
        g.add(apSh);
        this.mapGroup.add(g);
        this.angledMeshes.push({ data: ap, group: g });
      }

      // Map-specific solid barriers (fallen logs on EMERALD TURF untouched; bespoke styles for Maps 1-5)
      for (const br of arena.barriers || []) {
        const cx = br.x + br.w * 0.5 - b.centerX;
        const cz = br.y + br.h * 0.5 - b.centerY;
        const g = new THREE.Group();
        g.position.set(cx, 0, cz);
        if (br.style === 'log') {
          const horiz = br.w >= br.h;
          const length = horiz ? br.w : br.h;
          const rad = (horiz ? br.h : br.w) * 0.52;
          const logBarkTex = this.sharedTex.bark.clone();
          logBarkTex.needsUpdate = true;
          logBarkTex.repeat.set(2, Math.max(2, Math.round(length / Math.max(28, rad * 2.4))));
          const barkMat = new THREE.MeshStandardMaterial({ map: logBarkTex, roughness: 0.92, metalness: 0.02 });
          const endMat = new THREE.MeshStandardMaterial({ map: this.sharedTex.woodEnd, roughness: 0.85, metalness: 0.02 });
          const cyl = new THREE.Mesh(new THREE.CylinderGeometry(rad, rad * 1.03, length, 18), [barkMat, endMat, endMat]);
          cyl.position.y = rad * 0.94;
          if (horiz) cyl.rotation.z = Math.PI * 0.5;
          else cyl.rotation.x = Math.PI * 0.5;
          cyl.castShadow = true; cyl.receiveShadow = true;
          g.add(cyl);
          // Grounded contact shadow under fallen log
          const sh = new THREE.Mesh(new THREE.PlaneGeometry(br.w + 22, br.h + 22), new THREE.MeshBasicMaterial({ map: this.sharedTex.shadow, transparent: true, opacity: 0.72, depthWrite: false }));
          sh.rotation.x = -Math.PI * 0.5; sh.position.y = 0.25;
          g.add(sh);
        } else if (br.style === 'ice_block') {
          const h = 26;
          const iceMat = new THREE.MeshStandardMaterial({ color: 0xa6ecff, emissive: 0x2b9ed4, emissiveIntensity: 0.18, roughness: 0.14, metalness: 0.22, transparent: true, opacity: 0.84 });
          const snowCapMat = new THREE.MeshStandardMaterial({ color: 0xf4fbff, roughness: 0.86, metalness: 0.02 });
          const body = new THREE.Mesh(new THREE.BoxGeometry(br.w, h, br.h), iceMat);
          body.position.y = h * 0.5; body.castShadow = true; body.receiveShadow = true; g.add(body);
          const snowCap = new THREE.Mesh(new THREE.BoxGeometry(br.w * 0.96, 3.8, br.h * 0.96), snowCapMat);
          snowCap.position.y = h + 1.8; snowCap.receiveShadow = true; g.add(snowCap);
          const bSh = new THREE.Mesh(new THREE.PlaneGeometry(br.w + 20, br.h + 20), new THREE.MeshBasicMaterial({ map: this.sharedTex.shadow, transparent: true, opacity: 0.54, depthWrite: false }));
          bSh.rotation.x = -Math.PI * 0.5; bSh.position.y = 0.25; g.add(bSh);
        } else if (br.style === 'sandstone') {
          const h = 28;
          const wallM = new THREE.MeshStandardMaterial({ color: 0xb55930, roughness: 0.92, metalness: 0.03 });
          const capM = new THREE.MeshStandardMaterial({ color: 0xdca064, roughness: 0.86, metalness: 0.02 });
          const body = new THREE.Mesh(new THREE.BoxGeometry(br.w, h, br.h), wallM);
          body.position.y = h * 0.5; body.castShadow = true; body.receiveShadow = true; g.add(body);
          const cap = new THREE.Mesh(new THREE.BoxGeometry(br.w * 1.03, 4.2, br.h * 1.03), capM);
          cap.position.y = h + 2.0; cap.castShadow = true; g.add(cap);
          const bSh = new THREE.Mesh(new THREE.PlaneGeometry(br.w + 22, br.h + 22), new THREE.MeshBasicMaterial({ map: this.sharedTex.shadow, transparent: true, opacity: 0.66, depthWrite: false }));
          bSh.rotation.x = -Math.PI * 0.5; bSh.position.y = 0.25; g.add(bSh);
        } else if (br.style === 'obsidian') {
          const h = 25;
          const obsM = new THREE.MeshStandardMaterial({ color: 0x261d26, roughness: 0.44, metalness: 0.38 });
          const glowM = new THREE.MeshStandardMaterial({ color: 0xff7b1c, emissive: 0xff4500, emissiveIntensity: 0.85, roughness: 0.3 });
          const body = new THREE.Mesh(new THREE.BoxGeometry(br.w, h, br.h), obsM);
          body.position.y = h * 0.5; body.castShadow = true; body.receiveShadow = true; g.add(body);
          const cap = new THREE.Mesh(new THREE.BoxGeometry(br.w * 0.96, 2.8, br.h * 0.96), glowM);
          cap.position.y = h + 1.4; g.add(cap);
          const bSh = new THREE.Mesh(new THREE.PlaneGeometry(br.w + 22, br.h + 22), new THREE.MeshBasicMaterial({ map: this.sharedTex.shadow, transparent: true, opacity: 0.74, depthWrite: false }));
          bSh.rotation.x = -Math.PI * 0.5; bSh.position.y = 0.25; g.add(bSh);
        } else if (br.style === 'ruin_stone') {
          const h = 26;
          const stM = new THREE.MeshStandardMaterial({ color: 0x5c6652, roughness: 0.92, metalness: 0.04 });
          const mossM = new THREE.MeshStandardMaterial({ color: 0x2f8544, roughness: 0.88 });
          const body = new THREE.Mesh(new THREE.BoxGeometry(br.w, h, br.h), stM);
          body.position.y = h * 0.5; body.castShadow = true; body.receiveShadow = true; g.add(body);
          const cap = new THREE.Mesh(new THREE.BoxGeometry(br.w * 1.02, 3.6, br.h * 1.02), mossM);
          cap.position.y = h + 1.8; g.add(cap);
          const bSh = new THREE.Mesh(new THREE.PlaneGeometry(br.w + 22, br.h + 22), new THREE.MeshBasicMaterial({ map: this.sharedTex.shadow, transparent: true, opacity: 0.68, depthWrite: false }));
          bSh.rotation.x = -Math.PI * 0.5; bSh.position.y = 0.25; g.add(bSh);
        } else {
          // NEON ROOFTOP sleek metallic bumper barriers
          const h = 24;
          const body = new THREE.Mesh(new THREE.BoxGeometry(br.w, h, br.h), new THREE.MeshStandardMaterial({ color: 0x222e42, roughness: 0.38, metalness: 0.54 }));
          body.position.y = h * 0.5; body.castShadow = true; body.receiveShadow = true; g.add(body);
          const rimCol = hexToInt(br.color, 0x00e5ff);
          const cap = new THREE.Mesh(
            new THREE.BoxGeometry(br.w * 0.98, 2.8, br.h * 0.98),
            new THREE.MeshStandardMaterial({ color: rimCol, emissive: rimCol, emissiveIntensity: 0.78, roughness: 0.3 })
          );
          cap.position.y = h + 1.4; g.add(cap);
          const bSh = new THREE.Mesh(new THREE.PlaneGeometry(br.w + 22, br.h + 22), new THREE.MeshBasicMaterial({ map: this.sharedTex.shadow, transparent: true, opacity: 0.68, depthWrite: false }));
          bSh.rotation.x = -Math.PI * 0.5; bSh.position.y = 0.25; g.add(bSh);
        }
        this.mapGroup.add(g);
        this.barrierMeshes.push({ data: br, group: g });
      }

      // Stylized outdoor decorative trees & perimeter props (EMERALD TURF kept 100% untouched; bespoke worlds for Maps 1-5)
      if (mapId === 'emerald_turf') {
        const trunkMat = new THREE.MeshStandardMaterial({ map: this.sharedTex.bark, roughness: 0.94 });
        const leafMatA = new THREE.MeshStandardMaterial({ color: 0x1f8536, roughness: 0.88 });
        const leafMatB = new THREE.MeshStandardMaterial({ color: 0x36ab44, roughness: 0.88 });
        const addTree = (tx, tz, rad, height = 26, tiered = false) => {
          const tg = new THREE.Group();
          tg.position.set(tx, 0, tz);
          const tr = new THREE.Mesh(new THREE.CylinderGeometry(rad * 0.24, rad * 0.34, height, 8), trunkMat);
          tr.position.y = height * 0.5; tr.castShadow = true;
          tg.add(tr);
          const c1 = new THREE.Mesh(new THREE.DodecahedronGeometry(rad, 0), leafMatA);
          c1.position.y = height + rad * 0.45; c1.castShadow = true;
          tg.add(c1);
          if (tiered) {
            const c2 = new THREE.Mesh(new THREE.DodecahedronGeometry(rad * 0.68, 0), leafMatB);
            c2.position.y = height + rad * 1.25; c2.castShadow = true;
            tg.add(c2);
          }
          this.mapGroup.add(tg);
        };
        for (const t of arena.trees || []) {
          addTree(t.x - b.centerX, t.y - b.centerY, Math.max(14, t.radius * 0.82), 26, false);
        }
        const hwA = b.width * 0.5 + 48;
        const hhA = b.height * 0.5 + 48;
        const outerTrees = [
          [-hwA, -hhA + 20, 26, 34], [-hwA + 160, -hhA - 2, 22, 30], [hwA - 160, -hhA - 2, 24, 32], [hwA, -hhA + 20, 27, 36],
          [-hwA, hhA - 20, 25, 32], [hwA, hhA - 20, 26, 34],
          [-hwA - 10, -b.height * 0.22, 23, 30], [-hwA - 10, b.height * 0.24, 24, 32],
          [hwA + 10, -b.height * 0.24, 24, 30], [hwA + 10, b.height * 0.22, 23, 32],
          [-b.width * 0.24, -hhA - 6, 20, 28], [b.width * 0.24, -hhA - 6, 21, 28],
          [-b.width * 0.12, hhA + 2, 20, 26], [b.width * 0.12, hhA + 2, 22, 28],
        ];
        for (const [tx, tz, tr, th] of outerTrees) addTree(tx, tz, tr, th, true);
      } else {
        this._buildMapWorldProps3D(b, mapId, arena);
        this._buildMapParticles3D(b, mapId);
      }

      this.currentMapId = mapId;
      this.currentBoundsKey = `${Math.round(b.width)}x${Math.round(b.height)}`;
      this.currentDangerKey = '';
    }

    _buildMapWorldProps3D(b, mapId, arena) {
      const THREE = this.THREE;
      const hwA = b.width * 0.5 + 46;
      const hhA = b.height * 0.5 + 46;
      if (mapId === 'ice_glacier') {
        // Outer sculpted snowbanks + snow-covered alpine pine trees
        const snowMat = new THREE.MeshStandardMaterial({ color: 0xf4fbff, roughness: 0.88, metalness: 0.02 });
        const pineMat = new THREE.MeshStandardMaterial({ color: 0x1b5e4a, roughness: 0.88 });
        const trunkMat = new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.94 });
        const bankPositions = [
          [-hwA + 80, -hhA + 12, 46], [0, -hhA + 8, 54], [hwA - 80, -hhA + 12, 48],
          [-hwA + 90, hhA - 12, 44], [hwA - 90, hhA - 12, 46],
          [-hwA + 10, 0, 48], [hwA - 10, 0, 48],
        ];
        for (const [bx, bz, br] of bankPositions) {
          const mound = new THREE.Mesh(new THREE.SphereGeometry(br, 10, 8), snowMat);
          mound.scale.set(1.5, 0.36, 1.0);
          mound.position.set(bx, br * 0.12, bz);
          mound.receiveShadow = true;
          this.mapGroup.add(mound);
        }
        const pineSpots = [
          [-hwA, -hhA + 18, 22], [-hwA + 170, -hhA - 2, 19], [hwA - 170, -hhA - 2, 20], [hwA, -hhA + 18, 23],
          [-hwA, hhA - 18, 21], [hwA, hhA - 18, 22], [-hwA - 8, -b.height * 0.24, 19], [-hwA - 8, b.height * 0.24, 20],
          [hwA + 8, -b.height * 0.24, 20], [hwA + 8, b.height * 0.24, 19],
        ];
        for (const [px, pz, rad] of pineSpots) {
          const pg = new THREE.Group();
          pg.position.set(px, 0, pz);
          const tr = new THREE.Mesh(new THREE.CylinderGeometry(rad * 0.18, rad * 0.26, 22, 7), trunkMat);
          tr.position.y = 11; pg.add(tr);
          for (let tier = 0; tier < 3; tier++) {
            const rT = rad * (1.0 - tier * 0.24);
            const yT = 26 + tier * 15;
            const c = new THREE.Mesh(new THREE.ConeGeometry(rT, 22, 8), pineMat);
            c.position.y = yT; c.castShadow = true; pg.add(c);
            const cap = new THREE.Mesh(new THREE.ConeGeometry(rT * 0.66, 10, 8), snowMat);
            cap.position.y = yT + 7; pg.add(cap);
          }
          this.mapGroup.add(pg);
        }
      } else if (mapId === 'desert_canyon') {
        // Terracotta boulders/mesas + iconic green saguaro cacti lining outer canyon rim
        const rockMatA = new THREE.MeshStandardMaterial({ color: 0xb8592e, roughness: 0.92 });
        const rockMatB = new THREE.MeshStandardMaterial({ color: 0xd68549, roughness: 0.90 });
        const cactusMat = new THREE.MeshStandardMaterial({ color: 0x2f8544, roughness: 0.82 });
        const rocks = [
          [-hwA - 6, -hhA + 22, 30], [hwA + 6, -hhA + 22, 32], [-hwA - 6, hhA - 22, 28], [hwA + 6, hhA - 22, 30],
          [-b.width * 0.22, -hhA - 4, 24], [b.width * 0.22, -hhA - 4, 26],
        ];
        for (let i = 0; i < rocks.length; i++) {
          const [rx, rz, rr] = rocks[i];
          const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(rr, 0), i % 2 === 0 ? rockMatA : rockMatB);
          rock.scale.set(1.25, 0.78, 1.05);
          rock.position.set(rx, rr * 0.42, rz);
          rock.castShadow = true;
          this.mapGroup.add(rock);
        }
        const cacti = [
          [-hwA + 150, -hhA - 2], [hwA - 150, -hhA - 2], [-hwA - 8, -b.height * 0.18], [-hwA - 8, b.height * 0.22],
          [hwA + 8, -b.height * 0.22], [hwA + 8, b.height * 0.18], [-b.width * 0.14, hhA + 2], [b.width * 0.14, hhA + 2],
        ];
        for (let i = 0; i < cacti.length; i++) {
          const [cx, cz] = cacti[i];
          const cg = new THREE.Group();
          cg.position.set(cx, 0, cz);
          cg.rotation.y = i * 1.1;
          const stem = new THREE.Mesh(new THREE.CylinderGeometry(5.5, 6.2, 40, 8), cactusMat);
          stem.position.y = 20; stem.castShadow = true; cg.add(stem);
          const armL = new THREE.Mesh(new THREE.CylinderGeometry(3.8, 4.2, 16, 7), cactusMat);
          armL.position.set(-9, 25, 0); cg.add(armL);
          const jL = new THREE.Mesh(new THREE.BoxGeometry(9, 4.5, 4.5), cactusMat);
          jL.position.set(-5, 19, 0); cg.add(jL);
          const armR = new THREE.Mesh(new THREE.CylinderGeometry(3.6, 4.0, 14, 7), cactusMat);
          armR.position.set(9, 29, 0); cg.add(armR);
          const jR = new THREE.Mesh(new THREE.BoxGeometry(9, 4.5, 4.5), cactusMat);
          jR.position.set(5, 24, 0); cg.add(jR);
          this.mapGroup.add(cg);
        }
      } else if (mapId === 'magma_keep') {
        // Jagged outer volcanic obsidian rock spires framing the fortress caldera
        const spireMat = new THREE.MeshStandardMaterial({ color: 0x201720, roughness: 0.46, metalness: 0.34 });
        const lavaCrackMat = new THREE.MeshStandardMaterial({ color: 0xff6d00, emissive: 0xff3d00, emissiveIntensity: 0.95 });
        const spires = [
          [-hwA - 4, -hhA + 18, 22, 68], [hwA + 4, -hhA + 18, 24, 74], [-hwA - 4, hhA - 18, 22, 64], [hwA + 4, hhA - 18, 24, 70],
          [-b.width * 0.24, -hhA - 6, 18, 56], [b.width * 0.24, -hhA - 6, 19, 58],
          [-hwA - 10, -b.height * 0.24, 18, 52], [hwA + 10, b.height * 0.24, 18, 54],
        ];
        for (const [sx, sz, sr, sh] of spires) {
          const sp = new THREE.Mesh(new THREE.ConeGeometry(sr, sh, 6), spireMat);
          sp.position.set(sx, sh * 0.48, sz); sp.castShadow = true;
          this.mapGroup.add(sp);
          const glow = new THREE.Mesh(new THREE.TorusGeometry(sr * 0.72, 1.5, 5, 6), lavaCrackMat);
          glow.rotation.x = Math.PI * 0.5; glow.position.set(sx, 8, sz);
          this.mapGroup.add(glow);
        }
      } else if (mapId === 'neon_rooftop') {
        // Dramatic 3D City Skyline backdrop rising beyond the stadium stands!
        if (!this.sharedTex.skylineWin) {
          const cv = document.createElement('canvas');
          cv.width = 128; cv.height = 256;
          const ctx = cv.getContext('2d');
          ctx.fillStyle = '#0e172a'; ctx.fillRect(0, 0, 128, 256);
          for (let y = 10; y < 246; y += 16) {
            for (let x = 8; x < 120; x += 16) {
              const lit = hash2(x, y, 91);
              if (lit > 0.36) {
                ctx.fillStyle = lit > 0.82 ? '#ff49b0' : lit > 0.58 ? '#38bdf8' : '#fef08a';
                ctx.fillRect(x, y, 9, 8);
              } else {
                ctx.fillStyle = '#18243d';
                ctx.fillRect(x, y, 9, 8);
              }
            }
          }
          this.sharedTex.skylineWin = this._configureTex(new THREE.CanvasTexture(cv), 1, 2, true);
        }
        const bldgMat = new THREE.MeshStandardMaterial({
          map: this.sharedTex.skylineWin,
          emissiveMap: this.sharedTex.skylineWin,
          emissive: 0x88ccff,
          emissiveIntensity: 0.48,
          roughness: 0.5, metalness: 0.35,
        });
        const spireGlowC = new THREE.MeshBasicMaterial({ color: 0x00e5ff });
        const spireGlowM = new THREE.MeshBasicMaterial({ color: 0xff2fd4 });
        const ringX = b.width * 0.5 + 310;
        const ringZ = b.height * 0.5 + 310;
        const towers = [];
        for (let i = -3; i <= 3; i++) {
          towers.push([i * (b.width * 0.26), -ringZ - (Math.abs(i) % 2) * 55, 110, 260 + ((i + 5) % 3) * 110, 110]);
          towers.push([i * (b.width * 0.26), ringZ + (Math.abs(i) % 2) * 55, 110, 240 + ((i + 4) % 3) * 95, 110]);
        }
        for (let j = -2; j <= 2; j++) {
          towers.push([-ringX - (Math.abs(j) % 2) * 45, j * (b.height * 0.32), 110, 250 + ((j + 3) % 3) * 105, 110]);
          towers.push([ringX + (Math.abs(j) % 2) * 45, j * (b.height * 0.32), 110, 250 + ((j + 4) % 3) * 100, 110]);
        }
        for (let i = 0; i < towers.length; i++) {
          const [tx, tz, tw, th, td] = towers[i];
          const box = new THREE.Mesh(new THREE.BoxGeometry(tw, th, td), bldgMat);
          box.position.set(tx, th * 0.5 - 30, tz);
          this.mapGroup.add(box);
          const ant = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 2.5, 42, 5), i % 2 === 0 ? spireGlowC : spireGlowM);
          ant.position.set(tx, th - 10, tz);
          this.mapGroup.add(ant);
        }
      } else if (mapId === 'jungle_ruins') {
        // Lush tropical rainforest trees + perimeter hanging vines along the courtyard walls
        const trunkMat = new THREE.MeshStandardMaterial({ map: this.sharedTex.bark, roughness: 0.94 });
        const leafMatA = new THREE.MeshStandardMaterial({ color: 0x16803d, roughness: 0.84 });
        const leafMatB = new THREE.MeshStandardMaterial({ color: 0x4ade80, roughness: 0.84 });
        const vineMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.86 });
        const addJungleTree = (tx, tz, rad, height = 34) => {
          const tg = new THREE.Group();
          tg.position.set(tx, 0, tz);
          const tr = new THREE.Mesh(new THREE.CylinderGeometry(rad * 0.22, rad * 0.36, height, 8), trunkMat);
          tr.position.y = height * 0.5; tr.castShadow = true; tg.add(tr);
          const crown = new THREE.Mesh(new THREE.DodecahedronGeometry(rad * 1.08, 0), leafMatA);
          crown.scale.set(1.25, 0.72, 1.25);
          crown.position.y = height + rad * 0.4; crown.castShadow = true; tg.add(crown);
          const topCrown = new THREE.Mesh(new THREE.DodecahedronGeometry(rad * 0.72, 0), leafMatB);
          topCrown.position.y = height + rad * 0.98; tg.add(topCrown);
          this.mapGroup.add(tg);
        };
        for (const t of arena.trees || []) {
          addJungleTree(t.x - b.centerX, t.y - b.centerY, Math.max(14, t.radius * 0.80), 28);
        }
        const outerJungle = [
          [-hwA, -hhA + 18, 26, 38], [-hwA + 170, -hhA - 2, 23, 34], [hwA - 170, -hhA - 2, 24, 36], [hwA, -hhA + 18, 27, 40],
          [-hwA, hhA - 18, 25, 36], [hwA, hhA - 18, 26, 38],
          [-hwA - 8, -b.height * 0.22, 24, 34], [-hwA - 8, b.height * 0.22, 24, 34],
          [hwA + 8, -b.height * 0.22, 24, 34], [hwA + 8, b.height * 0.22, 24, 34],
        ];
        for (const [tx, tz, tr, th] of outerJungle) addJungleTree(tx, tz, tr, th);
        // Draped vines hanging over the inner wall crests
        const vineCount = 14;
        for (let i = 0; i < vineCount; i++) {
          const frac = (i + 0.5) / vineCount - 0.5;
          for (const sz of [-1, 1]) {
            const vH = 12 + (i % 3) * 5;
            const v = new THREE.Mesh(new THREE.BoxGeometry(5, vH, 3.2), vineMat);
            v.position.set(frac * b.width * 0.88, 26 - vH * 0.45, sz * (b.height * 0.5 + 1.5));
            this.mapGroup.add(v);
          }
        }
      }
    }

    _buildMapParticles3D(b, mapId) {
      const THREE = this.THREE;
      if (mapId === 'emerald_turf' || typeof THREE.Points !== 'function' || typeof THREE.PointsMaterial !== 'function') return;
      const count = 96;
      const positions = new Float32Array(count * 3);
      const vels = new Float32Array(count * 3);
      const hw = b.width * 0.55;
      const hh = b.height * 0.55;
      let col = 0xffffff, size = 7, opacity = 0.72;
      if (mapId === 'ice_glacier') { col = 0xffffff; size = 7.5; opacity = 0.82; }
      else if (mapId === 'desert_canyon') { col = 0xfde68a; size = 6.0; opacity = 0.55; }
      else if (mapId === 'magma_keep') { col = 0xff8a1c; size = 7.2; opacity = 0.86; }
      else if (mapId === 'neon_rooftop') { col = 0x38e8ff; size = 5.5; opacity = 0.62; }
      else if (mapId === 'jungle_ruins') { col = 0xbef264; size = 7.0; opacity = 0.78; }
      for (let i = 0; i < count; i++) {
        positions[i * 3] = (hash2(i, 1, 101) * 2 - 1) * hw;
        positions[i * 3 + 1] = 14 + hash2(i, 2, 101) * 145;
        positions[i * 3 + 2] = (hash2(i, 3, 101) * 2 - 1) * hh;
        if (mapId === 'ice_glacier') {
          vels[i * 3] = -12 + hash2(i, 4, 101) * 24;
          vels[i * 3 + 1] = -(24 + hash2(i, 5, 101) * 26);
          vels[i * 3 + 2] = -8 + hash2(i, 6, 101) * 16;
        } else if (mapId === 'desert_canyon') {
          vels[i * 3] = 32 + hash2(i, 4, 101) * 34;
          vels[i * 3 + 1] = -3 + hash2(i, 5, 101) * 6;
          vels[i * 3 + 2] = -10 + hash2(i, 6, 101) * 20;
        } else if (mapId === 'magma_keep') {
          vels[i * 3] = -10 + hash2(i, 4, 101) * 20;
          vels[i * 3 + 1] = 22 + hash2(i, 5, 101) * 30;
          vels[i * 3 + 2] = -10 + hash2(i, 6, 101) * 20;
        } else if (mapId === 'jungle_ruins') {
          vels[i * 3] = -12 + hash2(i, 4, 101) * 24;
          vels[i * 3 + 1] = -6 + hash2(i, 5, 101) * 14;
          vels[i * 3 + 2] = -12 + hash2(i, 6, 101) * 24;
        } else {
          vels[i * 3] = -14 + hash2(i, 4, 101) * 28;
          vels[i * 3 + 1] = 8 + hash2(i, 5, 101) * 14;
          vels[i * 3 + 2] = -14 + hash2(i, 6, 101) * 28;
        }
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      const mat = new THREE.PointsMaterial({
        color: col, size, transparent: true, opacity, depthWrite: false,
        map: this.sharedTex && this.sharedTex.rocketGlow ? this.sharedTex.rocketGlow : null,
        blending: (mapId === 'magma_keep' || mapId === 'neon_rooftop' || mapId === 'jungle_ruins') ? THREE.AdditiveBlending : THREE.NormalBlending,
      });
      const points = new THREE.Points(geo, mat);
      points.frustumCulled = false;
      this.mapGroup.add(points);
      this.mapParticles = { points, geo, mat, positions, vels, count, hw, hh, mapId };
    }

    _updateMapParticles3D(dt, time) {
      if (this.extraHazardTexs && this.extraHazardTexs.length > 0) {
        for (let i = 0; i < this.extraHazardTexs.length; i++) {
          this.extraHazardTexs[i].offset.x = (time * 0.045 + i * 0.13) % 1;
          this.extraHazardTexs[i].offset.y = (time * 0.035) % 1;
        }
      }
      if (this.extraHazardMats && this.extraHazardMats.length > 0) {
        const pulse = 0.5 + 0.5 * Math.sin(time * 3.4);
        const em = 1.15 + 0.35 * pulse;
        for (let i = 0; i < this.extraHazardMats.length; i++) {
          const m = this.extraHazardMats[i];
          if (typeof m.emissiveIntensity === 'number') {
            m.emissiveIntensity = em;
          } else if (m.color && typeof m.color.setRGB === 'function') {
            m.color.setRGB(1.0, 0.90 + 0.10 * pulse, 0.84 + 0.14 * pulse);
          }
        }
      }
      const mp = this.mapParticles;
      if (!mp || !mp.positions || !mp.geo) return;
      const pos = mp.positions;
      const vel = mp.vels;
      const hw = mp.hw, hh = mp.hh;
      for (let i = 0; i < mp.count; i++) {
        const idx = i * 3;
        const sway = Math.sin(time * 1.8 + i * 0.7) * 8;
        pos[idx] += (vel[idx] + sway) * dt;
        pos[idx + 1] += vel[idx + 1] * dt;
        pos[idx + 2] += vel[idx + 2] * dt;
        if (pos[idx] > hw) pos[idx] = -hw;
        else if (pos[idx] < -hw) pos[idx] = hw;
        if (pos[idx + 2] > hh) pos[idx + 2] = -hh;
        else if (pos[idx + 2] < -hh) pos[idx + 2] = hh;
        if (pos[idx + 1] < 8) pos[idx + 1] = 158;
        else if (pos[idx + 1] > 165) pos[idx + 1] = 10;
      }
      const attr = mp.geo.attributes && mp.geo.attributes.position;
      if (attr) attr.needsUpdate = true;
    }

    _buildDangerShape(THREE, shapeKind) {
      const s = new THREE.Shape();
      if (shapeKind === 'octagon') {
        const half = 0.5, cut = 0.29289;
        const pts = [
          [-half + cut, -half], [half - cut, -half], [half, -half + cut], [half, half - cut],
          [half - cut, half], [-half + cut, half], [-half, half - cut], [-half, -half + cut],
        ];
        s.moveTo(pts[0][0], pts[0][1]);
        for (let i = 1; i < pts.length; i++) s.lineTo(pts[i][0], pts[i][1]);
        s.closePath();
        return [s];
      }
      if (shapeKind === 'hexagon') {
        for (let k = 0; k < 6; k++) {
          const a = (k * Math.PI) / 3;
          const x = Math.cos(a) * 0.56, y = Math.sin(a) * 0.56;
          if (k === 0) s.moveTo(x, y); else s.lineTo(x, y);
        }
        s.closePath();
        return [s];
      }
      if (shapeKind === 'stadium') {
        const r = 0.34, w = 0.62;
        s.absarc(-w * 0.5, 0, r, Math.PI * 0.5, Math.PI * 1.5, false);
        s.absarc(w * 0.5, 0, r, -Math.PI * 0.5, Math.PI * 0.5, false);
        s.closePath();
        return [s];
      }
      if (shapeKind === 'split-pill') {
        const shapes = [];
        for (const oy of [-0.26, 0.26]) {
          const sp = new THREE.Shape();
          const r = 0.16, w = 0.72;
          sp.absarc(-w * 0.5, oy, r, Math.PI * 0.5, Math.PI * 1.5, false);
          sp.absarc(w * 0.5, oy, r, -Math.PI * 0.5, Math.PI * 0.5, false);
          sp.closePath();
          shapes.push(sp);
        }
        return shapes;
      }
      // rect
      s.moveTo(-0.5, -0.5); s.lineTo(0.5, -0.5); s.lineTo(0.5, 0.5); s.lineTo(-0.5, 0.5); s.closePath();
      return [s];
    }

    _sanitizeObjectFinite(root) {
      const THREE = this.THREE;
      if (!root) return;
      const fixNum = (v, fb = 0, lo = -4000, hi = 4000) => (Number.isFinite(v) ? clamp(v, lo, hi) : fb);
      root.traverse((obj) => {
        if (obj.position) {
          obj.position.x = fixNum(obj.position.x, 0, -4000, 4000);
          obj.position.y = fixNum(obj.position.y, 0, -200, 2000);
          obj.position.z = fixNum(obj.position.z, 0, -4000, 4000);
        }
        if (obj.scale) {
          obj.scale.x = fixNum(obj.scale.x, 1, 0.001, 2000);
          obj.scale.y = fixNum(obj.scale.y, 1, 0.001, 2000);
          obj.scale.z = fixNum(obj.scale.z, 1, 0.001, 2000);
        }
        if (obj.rotation) {
          if (!Number.isFinite(obj.rotation.x)) obj.rotation.x = 0;
          if (!Number.isFinite(obj.rotation.y)) obj.rotation.y = 0;
          if (!Number.isFinite(obj.rotation.z)) obj.rotation.z = 0;
        }
        const geo = obj.geometry;
        if (geo && geo.attributes && geo.attributes.position && geo.attributes.position.array) {
          const arr = geo.attributes.position.array;
          let patched = false;
          for (let i = 0; i < arr.length; i++) {
            if (!Number.isFinite(arr[i])) { arr[i] = 0; patched = true; }
          }
          if (patched) geo.attributes.position.needsUpdate = true;
          if (typeof geo.computeBoundingSphere === 'function') {
            geo.computeBoundingSphere();
            const bs = geo.boundingSphere;
            if (!bs || !Number.isFinite(bs.radius) || bs.radius > 4000) {
              geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0, 0), 1);
            }
          }
        }
      });
    }

    _ensureDangerZone(shapeKind, isMoat) {
      const key = `${shapeKind}|${isMoat ? 'moat' : 'lava'}`;
      if (this.currentDangerKey === key) return;
      const THREE = this.THREE;
      this._clearGroup(this.dangerGroup);

      const shapes = this._buildDangerShape(THREE, shapeKind);
      const srcTex = isMoat ? this.sharedTex.moat : this.sharedTex.lava;
      const topTex = srcTex.clone();
      topTex.needsUpdate = true;
      topTex.wrapS = THREE.RepeatWrapping;
      topTex.wrapT = THREE.RepeatWrapping;
      topTex.repeat.set(1.6, 1.6);

      const sideMat = new THREE.MeshStandardMaterial({
        color: isMoat ? 0x163844 : 0x181113,
        emissive: isMoat ? 0x0e7490 : 0x4b0f04,
        emissiveIntensity: isMoat ? 0.48 : 0.32,
        roughness: isMoat ? 0.48 : 0.94,
      });
      const topMat = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map: topTex,
        emissiveMap: topTex,
        emissive: isMoat ? 0x22d3ee : 0xff5a00,
        emissiveIntensity: isMoat ? 0.72 : 1.12,
        roughness: isMoat ? 0.24 : 0.34,
        metalness: isMoat ? 0.35 : 0.08,
      });
      const rimMat = new THREE.MeshBasicMaterial({
        color: isMoat ? 0x67e8f9 : 0xff7b00,
        transparent: true, opacity: isMoat ? 0.94 : 0.72,
      });

      this.lavaFallTex = null;
      this.spillPuddleMats = [];
      this.lavaCurtains = [];
      this.lavaSpillNotches = [];
      this.emberPool = [];
      this.steamPool = [];

      if (isMoat) {
        const basaltMat = new THREE.MeshStandardMaterial({ color: 0x1f2b30, roughness: 0.90, metalness: 0.06 });
        const depth = 9;
        for (const sh of shapes) {
          const collarGeo = new THREE.ExtrudeGeometry(sh, { depth: depth * 0.62, bevelEnabled: true, bevelThickness: 1.8, bevelSize: 0.062, bevelSegments: 2 });
          collarGeo.rotateX(-Math.PI * 0.5);
          const collar = new THREE.Mesh(collarGeo, basaltMat);
          collar.receiveShadow = true;
          this.dangerGroup.add(collar);

          const geo = new THREE.ExtrudeGeometry(sh, { depth, bevelEnabled: true, bevelThickness: 1.6, bevelSize: 0.026, bevelSegments: 2 });
          geo.rotateX(-Math.PI * 0.5);
          const mesh = new THREE.Mesh(geo, [topMat, sideMat]);
          mesh.castShadow = true; mesh.receiveShadow = true;
          this.dangerGroup.add(mesh);

          const rimPts = sh.getPoints(36).map((p) => new THREE.Vector3(p.x, depth + 2.2, -p.y));
          const rimLine = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(rimPts), rimMat);
          this.dangerGroup.add(rimLine);
        }
      } else {
        // Safe standard Three.js primitives ONLY (no custom vertex winding, no tilted non-uniform rocks)
        const basaltDarkMat = new THREE.MeshStandardMaterial({ color: 0x191214, roughness: 0.94, metalness: 0.06 });
        const basaltMidMat = new THREE.MeshStandardMaterial({ color: 0x261a1b, roughness: 0.92, metalness: 0.06 });
        const stoneGeo = new THREE.BoxGeometry(1, 1, 1);

        const fallTex = this.sharedTex.lavaFall ? this.sharedTex.lavaFall.clone() : topTex.clone();
        fallTex.needsUpdate = true;
        fallTex.wrapS = THREE.ClampToEdgeWrapping;
        fallTex.wrapT = THREE.RepeatWrapping;
        fallTex.repeat.set(1, 1);
        this.lavaFallTex = fallTex;

        const fallMat = new THREE.MeshBasicMaterial({
          map: fallTex, color: 0xffb347, transparent: true, opacity: 0.92, side: THREE.DoubleSide, depthWrite: false,
        });
        const dripMat = new THREE.MeshBasicMaterial({
          map: fallTex, color: 0xff6b00, transparent: true, opacity: 0.80, side: THREE.DoubleSide, depthWrite: false,
        });
        const fallPlaneGeo = new THREE.PlaneGeometry(1, 1);
        const puddleGeo = new THREE.CircleGeometry(1, 16);
        const glowRimMat = new THREE.MeshBasicMaterial({ color: 0xff6a00, transparent: true, opacity: 0.86 });
        const notchesPerShape = shapes.length > 1 ? 2 : 3;

        for (let si = 0; si < shapes.length; si++) {
          const sh = shapes[si];
          const samplePts = (sh.getSpacedPoints ? sh.getSpacedPoints(36) : sh.getPoints(36)).slice();
          if (samplePts.length > 2) {
            const first = samplePts[0], last = samplePts[samplePts.length - 1];
            if (Math.hypot(last.x - first.x, last.y - first.y) < 1e-4) samplePts.pop();
          }
          let cx = 0, cz = 0;
          const worldPts = samplePts.map((p) => { const wx = p.x, wz = -p.y; cx += wx; cz += wz; return { x: wx, z: wz }; });
          cx /= Math.max(1, worldPts.length); cz /= Math.max(1, worldPts.length);

          // Clean matte dark basalt basin plinth (standard ExtrudeGeometry)
          const baseGeo = new THREE.ExtrudeGeometry(sh, { depth: 11.5, bevelEnabled: true, bevelThickness: 1.4, bevelSize: 0.048, bevelSegments: 2 });
          baseGeo.rotateX(-Math.PI * 0.5);
          const baseMesh = new THREE.Mesh(baseGeo, [basaltDarkMat, sideMat]);
          baseMesh.castShadow = true; baseMesh.receiveShadow = true;
          this.dangerGroup.add(baseMesh);

          // Recessed animated molten lava surface (inset 0.90 inside basalt border, standard ShapeGeometry)
          const innerShape = new THREE.Shape();
          const rimPts = [];
          for (let i = 0; i < worldPts.length; i++) {
            const wp = worldPts[i];
            const ix = lerp(cx, wp.x, 0.90), iz = lerp(cz, wp.z, 0.90);
            if (i === 0) innerShape.moveTo(ix, -iz); else innerShape.lineTo(ix, -iz);
            rimPts.push(new THREE.Vector3(lerp(cx, wp.x, 0.915), 13.4, lerp(cz, wp.z, 0.915)));
          }
          innerShape.closePath();
          const poolGeo = new THREE.ShapeGeometry(innerShape);
          poolGeo.rotateX(-Math.PI * 0.5);
          const poolMesh = new THREE.Mesh(poolGeo, topMat);
          poolMesh.position.y = 13.2;
          this.dangerGroup.add(poolMesh);

          // Clamped glowing orange edge strip (standard LineLoop, no custom index winding)
          const glowLoop = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(rimPts), glowRimMat);
          this.dangerGroup.add(glowLoop);

          // Pick asymmetric spill notch indices around perimeter
          const nPts = worldPts.length;
          const notchIdx = [];
          for (let k = 0; k < notchesPerShape; k++) {
            const jitter = Math.floor((hash2(si * 7 + k, 2, 108) - 0.5) * 4);
            const idx = (Math.floor((k / notchesPerShape) * nPts + nPts * 0.14) + jitter + nPts) % nPts;
            notchIdx.push(idx);
          }
          const isInNotch = (idx) => notchIdx.some((ni) => {
            const d = Math.abs(idx - ni);
            return Math.min(d, nPts - d) <= 1;
          });

          // Upright dark basalt rim blocks (yaw-only rotation -> ZERO shearing spikes under dSize scaling)
          for (let i = 0; i < nPts; i += 2) {
            if (isInNotch(i)) continue;
            const pPrev = worldPts[(i - 1 + nPts) % nPts];
            const pCur = worldPts[i];
            const pNext = worldPts[(i + 1) % nPts];
            const tx = pNext.x - pPrev.x, tz = pNext.z - pPrev.z;
            let nx = -tz, nz = tx;
            const nLen = Math.hypot(nx, nz) || 1;
            nx /= nLen; nz /= nLen;
            if (nx * (pCur.x - cx) + nz * (pCur.z - cz) < 0) { nx = -nx; nz = -nz; }
            const rMesh = new THREE.Mesh(stoneGeo, i % 4 === 0 ? basaltMidMat : basaltDarkMat);
            const wSc = 0.068 + hash2(i, si, 111) * 0.036;
            const dSc = 0.048 + hash2(i, si, 112) * 0.024;
            const hSc = 4.6 + hash2(i, si, 113) * 4.4;
            rMesh.position.set(pCur.x - nx * 0.012, 12.6 + hSc * 0.5, pCur.z - nz * 0.012);
            rMesh.scale.set(wSc, hSc, dSc);
            rMesh.rotation.y = Math.atan2(nx, nz);
            rMesh.castShadow = true; rMesh.receiveShadow = true;
            this.dangerGroup.add(rMesh);
          }

          // Vertical PlaneGeometry lava-fall curtains, side drips & flat CircleGeometry spill puddles at each notch
          for (let ni = 0; ni < notchIdx.length; ni++) {
            const idx = notchIdx[ni];
            const pPrev = worldPts[(idx - 1 + nPts) % nPts];
            const pCur = worldPts[idx];
            const pNext = worldPts[(idx + 1) % nPts];
            const tx = pNext.x - pPrev.x, tz = pNext.z - pPrev.z;
            let nx = -tz, nz = tx;
            const nLen = Math.hypot(nx, nz) || 1;
            nx /= nLen; nz /= nLen;
            if (nx * (pCur.x - cx) + nz * (pCur.z - cz) < 0) { nx = -nx; nz = -nz; }
            const tanX = -nz, tanZ = nx;
            const yaw = Math.atan2(nx, nz);

            const halfW = 0.065 + hash2(ni, si, 121) * 0.022;
            const mainCurtain = new THREE.Mesh(fallPlaneGeo, fallMat);
            mainCurtain.position.set(pCur.x + nx * 0.062, 6.9, pCur.z + nz * 0.062);
            mainCurtain.scale.set(halfW * 2, 13.4, 1);
            mainCurtain.rotation.y = yaw;
            this.dangerGroup.add(mainCurtain);
            this.lavaCurtains.push(mainCurtain);

            // Narrow flanking molten drips beside main cascade (vertical planes, yaw-only)
            for (const sgn of [-1, 1]) {
              const dx = pCur.x + tanX * sgn * (halfW + 0.028) + nx * 0.058;
              const dz = pCur.z + tanZ * sgn * (halfW + 0.028) + nz * 0.058;
              const drip = new THREE.Mesh(fallPlaneGeo, dripMat);
              drip.position.set(dx, 6.7, dz);
              drip.scale.set(0.036, 13.0, 1);
              drip.rotation.y = yaw;
              this.dangerGroup.add(drip);
              this.lavaCurtains.push(drip);
            }

            // Grounded molten spill-puddle apron at cliff base
            const pdMat = new THREE.MeshBasicMaterial({
              color: 0xff5a00, map: topTex, transparent: true, opacity: 0.88, depthWrite: false,
            });
            const pd = new THREE.Mesh(puddleGeo, pdMat);
            pd.rotation.x = -Math.PI * 0.5;
            pd.position.set(pCur.x + nx * 0.092, 0.45, pCur.z + nz * 0.092);
            pd.scale.set(halfW * 1.45, halfW * 0.92, 1);
            this.dangerGroup.add(pd);
            this.spillPuddleMats.push(pdMat);

            this.lavaSpillNotches.push({ x: clamp(pCur.x + nx * 0.05, -0.5, 0.5), z: clamp(pCur.z + nz * 0.05, -0.5, 0.5) });
          }
        }

        // Capped rising ember sparks kept inside a tight bounding box around the pit
        const eGeo = new THREE.BoxGeometry(0.022, 2.4, 0.022);
        for (let i = 0; i < 16; i++) {
          const eMat = new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? 0xffe46b : 0xff6b00, transparent: true, opacity: 0.85, depthWrite: false });
          const em = new THREE.Mesh(eGeo, eMat);
          this.dangerGroup.add(em);
          const notch = this.lavaSpillNotches.length > 0 && i < 10 ? this.lavaSpillNotches[i % this.lavaSpillNotches.length] : null;
          this.emberPool.push({
            mesh: em, mat: eMat,
            bx: notch ? notch.x : (hash2(i, 1, 91) - 0.5) * 0.52,
            bz: notch ? notch.z : (hash2(i, 2, 91) - 0.5) * 0.52,
            ang: (i / 16) * Math.PI * 2,
            rad: notch ? 0.045 : 0.09 + hash2(i, 3, 91) * 0.16,
            speed: 0.34 + hash2(i, 4, 91) * 0.36,
            phase: hash2(i, 5, 91),
          });
        }

        // Capped faint warm edge steam sprites near spill notches (tight bounds, FPS-safe)
        if (this.sharedTex.rocketGlow && this.lavaSpillNotches.length > 0) {
          for (let i = 0; i < 12; i++) {
            const notch = this.lavaSpillNotches[i % this.lavaSpillNotches.length];
            const sMat = new THREE.SpriteMaterial({
              map: this.sharedTex.rocketGlow, color: 0xffd2a6, transparent: true, opacity: 0.18, depthWrite: false,
            });
            const sm = new THREE.Sprite(sMat);
            this.dangerGroup.add(sm);
            this.steamPool.push({
              sprite: sm, mat: sMat,
              bx: clamp(notch.x + (hash2(i, 6, 131) - 0.5) * 0.06, -0.52, 0.52),
              bz: clamp(notch.z + (hash2(i, 7, 131) - 0.5) * 0.06, -0.52, 0.52),
              speed: 0.18 + hash2(i, 8, 131) * 0.16,
              phase: hash2(i, 9, 131),
              baseSize: 0.09 + hash2(i, 10, 131) * 0.05,
            });
          }
        }
      }

      // Floating DANGER badge sprite (matte charcoal-slate hazard tag)
      const bCv = document.createElement('canvas');
      bCv.width = 256; bCv.height = 68;
      const bc = bCv.getContext('2d');
      bc.clearRect(0, 0, bCv.width, bCv.height);
      bc.shadowBlur = 0;
      bc.shadowColor = 'transparent';
      traceRoundRect(bc, 6, 6, 244, 56, 14);
      bc.fillStyle = 'rgba(22, 27, 34, 0.82)';
      bc.fill();
      bc.strokeStyle = isMoat ? 'rgba(56, 189, 248, 0.45)' : 'rgba(229, 169, 60, 0.45)';
      bc.lineWidth = 2.2;
      bc.stroke();
      bc.fillStyle = '#f0f4f8';
      bc.font = '600 28px "Segoe UI", system-ui, -apple-system, sans-serif';
      if ('letterSpacing' in bc) bc.letterSpacing = '4px';
      bc.textAlign = 'center'; bc.textBaseline = 'middle';
      bc.fillText('DANGER', 'letterSpacing' in bc ? 130 : 128, 35);
      const spTex = this._configureTex(new THREE.CanvasTexture(bCv), 1, 1, true);
      const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: spTex, transparent: true, depthTest: true, toneMapped: false }));
      sprite.position.set(0, 36, 0);
      sprite.scale.set(78, 21, 1);
      this.dangerGroup.add(sprite);

      this.dangerTopMat = topMat;
      this.dangerTopTex = topTex;
      this.dangerRimMat = rimMat;
      this.dangerBadge = sprite;
      this.currentDangerKey = key;
      this._sanitizeObjectFinite(this.dangerGroup);
    }

    handleResize(vw, vh) {
      if (!this.available || !this.renderer || !this.camera) return;
      const w = Math.max(1, vw || global.innerWidth || 1280);
      const h = Math.max(1, vh || global.innerHeight || 720);
      this.vw = w; this.vh = h;
      this.renderer.setSize(w, h, false);
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
    }

    getDangerBadgeRect(bounds, vw, vh) {
      if (!this.available || !this.dangerBadge || !this.dangerBadge.visible || !bounds) return null;
      const p = this.projectToScreen(bounds.centerX, bounds.centerY, this.dangerBadge.position.y, bounds, vw, vh);
      if (!p) return null;
      const halfW = 58, halfH = 22;
      return { left: p.x - halfW, right: p.x + halfW, top: p.y - halfH, bottom: p.y + halfH, cx: p.x, cy: p.y };
    }

    projectToScreen(worldX, worldY, zUp, bounds, vw, vh) {
      if (!this.available || !this.camera || !bounds) return null;
      const v = new this.THREE.Vector3(worldX - bounds.centerX, zUp || 0, worldY - bounds.centerY);
      v.project(this.camera);
      if (v.z < -1 || v.z > 1) return null;
      return {
        x: (v.x * 0.5 + 0.5) * vw,
        y: (-v.y * 0.5 + 0.5) * vh,
      };
    }

    resetCamera(soft = false) {
      if (soft && this.camState.initialized) {
        this.camState.settleTimer = 0.45;
        this.camState.prevFocusX = null;
        this.camState.prevFocusZ = null;
      } else {
        this.camState.initialized = false;
        this.camState.extraY = 0;
        this.camState.prevFocusX = null;
        this.camState.prevFocusZ = null;
        this.camState.settleTimer = 0;
      }
    }

    spawnDebrisBurst(worldX, worldY, colorHex, count = 12) {
      if (!this.available || !this.debrisPool || !this.lastBounds) return;
      const b = this.lastBounds;
      const wx = worldX - b.centerX, wz = worldY - b.centerY;
      let spawned = 0;
      for (const d of this.debrisPool) {
        if (d.active) continue;
        const a = (spawned / Math.max(1, count)) * Math.PI * 2 + (Math.random() - 0.5) * 0.5;
        const spd = 120 + Math.random() * 190;
        d.active = true; d.age = 0; d.ttl = 0.44 + Math.random() * 0.24;
        d.vx = Math.cos(a) * spd; d.vz = Math.sin(a) * spd; d.vy = 110 + Math.random() * 150;
        d.rx = (Math.random() - 0.5) * 18; d.rz = (Math.random() - 0.5) * 18;
        d.mesh.position.set(wx, 8, wz);
        d.mat.color.setHex(spawned % 3 === 0 ? 0xffe066 : spawned % 2 === 0 ? hexToInt(colorHex, 0xff5400) : 0x262630);
        d.mesh.visible = true;
        spawned++;
        if (spawned >= count) break;
      }
    }

    spawnPhaseBurst(worldX, worldY, angle, colorHex) {
      if (!this.available || !this.phaseBurstPool || !this.lastBounds) return;
      const b = this.lastBounds;
      const wx = worldX - b.centerX, wz = worldY - b.centerY;
      const col = hexToInt(colorHex, 0x6dffc9);
      const offsets = [-1, 0, 1];
      let idx = 0;
      for (const pb of this.phaseBurstPool) {
        if (pb.active) continue;
        const off = offsets[idx];
        const perpX = -Math.sin(angle || 0), perpZ = Math.cos(angle || 0);
        const backX = -Math.cos(angle || 0), backZ = -Math.sin(angle || 0);
        pb.active = true; pb.age = 0; pb.ttl = 0.42;
        pb.baseX = wx; pb.baseZ = wz;
        pb.dx = (perpX * off * 36) + backX * (off === 0 ? 34 : 14);
        pb.dz = (perpZ * off * 36) + backZ * (off === 0 ? 34 : 14);
        pb.angle = angle || 0;
        pb.mat.color.setHex(col);
        pb.mesh.position.set(wx, 9, wz);
        pb.mesh.rotation.y = -pb.angle;
        pb.mesh.visible = true;
        idx++;
        if (idx >= offsets.length) break;
      }
    }

    spawnSkillCue(kind, worldX, worldY, angle, colorHex) {
      if (!this.available || !this.skillCuePool || !this.lastBounds) return;
      let slot = this.skillCuePool.find((c) => !c.active);
      if (!slot) slot = this.skillCuePool[0];
      const b = this.lastBounds;
      const col = hexToInt(colorHex, kind === 'rocket' ? 0xffb703 : (kind === 'bomb' || kind === 'bomb_blast') ? 0xff2a55 : (kind === 'shield' || kind === 'shield_hit') ? 0x00e5ff : kind === 'ghost' ? 0x6dffc9 : kind === 'turbo' ? 0xffd166 : kind === 'oil' ? 0xb45cff : 0x7aa2ff);
      slot.active = true;
      slot.kind = kind;
      slot.age = 0;
      slot.angle = angle || 0;
      slot.baseX = worldX - b.centerX + (kind === 'rocket' ? Math.cos(slot.angle) * 26 : 0);
      slot.baseZ = worldY - b.centerY + (kind === 'rocket' ? Math.sin(slot.angle) * 26 : 0);
      slot.rMat.color.setHex(col);
      slot.fMat.color.setHex(kind === 'rocket' || kind === 'bomb_blast' ? 0xfff3b0 : kind === 'shield_hit' ? 0xffffff : col);
      slot.ttl = kind === 'rocket' ? 0.28 : kind === 'bomb_blast' ? 0.44 : kind === 'bomb' ? 0.38 : kind === 'shield_hit' ? 0.26 : kind === 'shield' ? 0.44 : kind === 'ghost' ? 0.5 : kind === 'turbo' ? 0.36 : 0.36;
      slot.startR = kind === 'rocket' ? 6 : kind === 'bomb_blast' ? 14 : kind === 'shield_hit' ? 8 : kind === 'turbo' ? 16 : 12;
      slot.maxR = kind === 'rocket' ? 38 : kind === 'bomb_blast' ? 112 : kind === 'bomb' ? 64 : kind === 'shield_hit' ? 46 : kind === 'shield' ? 64 : kind === 'ghost' ? 88 : kind === 'turbo' ? 74 : 58;
      slot.ring.rotation.set(kind === 'rocket' ? 0 : Math.PI * 0.5, kind === 'rocket' ? -slot.angle + Math.PI * 0.5 : 0, 0);
      slot.group.position.set(slot.baseX, kind === 'bomb' || kind === 'bomb_blast' ? 4 : 12, slot.baseZ);
      slot.group.visible = true;
      if (kind === 'bomb_blast') {
        this.spawnDebrisBurst(worldX, worldY, colorHex || '#ff5400', 12);
      } else if (kind === 'ghost') {
        this.spawnPhaseBurst(worldX, worldY, slot.angle, colorHex || '#6dffc9');
      }
    }

    render(game, vw, vh, dt, time) {
      if (!this.available || !game || !game.arena || !game.arena.bounds) return false;
      const THREE = this.THREE;
      const safeDt = clamp(dt || 0.016, 0.001, 0.05);
      const b = game.arena.bounds;
      this.lastBounds = b;
      if (this.vw !== vw || this.vh !== vh) this.handleResize(vw, vh);

      const bKey = `${Math.round(b.width)}x${Math.round(b.height)}`;
      const resolvedMapId = resolveMapId(game.arena.mapId);
      if (this.currentMapId !== resolvedMapId || this.currentBoundsKey !== bKey) {
        this._rebuildArena(game.arena);
      }

      // Danger hazard zone (always molten red/orange-yellow lava basin across all 6 maps)
      const isMoat = false;
      const dShape = (game.arena.mapConfig && game.arena.mapConfig.dangerShape) || 'rect';
      this._ensureDangerZone(dShape, isMoat);
      const rawDSize = game.dangerBox ? game.dangerBox.size : 100;
      const dSize = Number.isFinite(rawDSize) ? clamp(rawDSize, 4, 1600) : 100;
      this.dangerGroup.scale.set(dSize, 1, dSize);
      if (this.dangerBadge) {
        this.dangerBadge.visible = dSize >= 46;
        const bSx = clamp(dSize * 0.46, 44, 108) / dSize;
        const bSy = clamp(dSize * 0.122, 12, 29);
        this.dangerBadge.scale.set(Number.isFinite(bSx) ? bSx : 1, Number.isFinite(bSy) ? bSy : 18, 1);
        this.dangerBadge.position.y = 35 + Math.sin(time * 3.0) * 2.0;
      }
      if (this.dangerTopTex) {
        this.dangerTopTex.offset.x = (time * 0.035) % 1;
        this.dangerTopTex.offset.y = (time * 0.025) % 1;
      }
      if (this.lavaFallTex) {
        this.lavaFallTex.offset.y = (time * 0.92) % 1;
      }
      if (this.dangerTopMat) {
        const pulse = 0.5 + 0.5 * Math.sin((game.dangerBox && game.dangerBox.pulsePhase) || time * 3.2);
        this.dangerTopMat.emissiveIntensity = 1.12 + pulse * 0.56;
      }
      if (this.spillPuddleMats && this.spillPuddleMats.length > 0) {
        for (let i = 0; i < this.spillPuddleMats.length; i++) {
          this.spillPuddleMats[i].opacity = 0.78 + 0.14 * Math.sin(time * 3.6 + i * 1.4);
        }
      }
      if (this.emberPool && this.emberPool.length > 0) {
        for (const eb of this.emberPool) {
          const ep = (time * eb.speed + eb.phase) % 1;
          eb.mesh.position.set(
            clamp((eb.bx || 0) + Math.cos(eb.ang + time * 0.65) * eb.rad, -0.54, 0.54),
            clamp(14 + ep * 32, 14, 48),
            clamp((eb.bz || 0) + Math.sin(eb.ang + time * 0.65) * eb.rad, -0.54, 0.54)
          );
          eb.mat.opacity = (1 - ep) * 0.88;
        }
      }
      if (this.steamPool && this.steamPool.length > 0) {
        for (const st of this.steamPool) {
          const sp = (time * st.speed + st.phase) % 1;
          const sc = clamp(st.baseSize + sp * 0.07, 0.06, 0.22);
          st.sprite.position.set(
            clamp(st.bx + Math.sin(time * 1.1 + st.phase * 6) * 0.02, -0.56, 0.56),
            clamp(10 + sp * 24, 10, 36),
            clamp(st.bz, -0.56, 0.56)
          );
          st.sprite.scale.set(sc, clamp(12 + sp * 16, 12, 30), 1);
          st.mat.opacity = Math.sin(sp * Math.PI) * 0.18;
        }
      }

      // Pulse boost pads & animate map-specific lava channels + ambient particles
      const bpPulse = 0.5 + 0.5 * Math.sin(time * 5.0);
      for (const bm of this.boostMats) bm.emissiveIntensity = 0.55 + bpPulse * 0.45;
      this._updateMapParticles3D(safeDt, time);
      const isVictoryLap = Boolean(game.state === 'celebration' && game.celebrationIsFinal);
      this._updateCornerTorches(game, time, isVictoryLap ? 1.85 : 1.0);
      this._crowdAnimAccum = (this._crowdAnimAccum || 0) + safeDt;
      this._updateStadiumCrowd3D(time, false, isVictoryLap ? 1.65 : (game.isOvertime ? 1.35 : 1.0));

      // Ensure pre-match & victory 3D cutscene actors stay hidden & karts latched during normal gameplay
      if (this.cutsceneGroup && this.cutsceneGroup.visible) {
        this.cutsceneGroup.visible = false;
        this.camState.settleTimer = Math.max(this.camState.settleTimer || 0, 0.45);
        if (this.renderer && typeof this.renderer.setScissorTest === 'function') {
          this.renderer.setScissorTest(false);
          this.renderer.setViewport(0, 0, vw, vh);
        }
      }
      if (this.victoryGroup && this.victoryGroup.visible) {
        this.victoryGroup.visible = false;
        this._victoryConfettiFired = false;
        this.camState.settleTimer = Math.max(this.camState.settleTimer || 0, 0.45);
      }

      // Sync Karts + Spinning/Steering Wheels + Thrusters + Ghost Clones + Trails (supports 2P & 4P modes)
      const isOverdrive = Boolean(game.activeEvent && game.activeEvent.type === 'overdrive');
      const isFfaMode = Boolean(game.onlineMatchMode === 'ffa');
      const isTwoVsTwo = Boolean(game.onlineMatchMode === '2v2' && (typeof game.isMultiOnlineMode !== 'function' || game.isMultiOnlineMode()));
      const getSpec = typeof this.opts.getKart3DSpec === 'function' ? this.opts.getKart3DSpec : (id) => ({ id });
      const carEntries = (typeof game.getRenderCars === 'function')
        ? game.getRenderCars()
        : [['blue', game.blueCar], ['red', game.redCar]];
      const activeRenderSlots = new Set();
      const localDriverSlot = (typeof game.getLocalOnlineSlot === 'function' && game.redController === 'online1v1')
        ? game.getLocalOnlineSlot()
        : 'blue';

      for (const [slot, car] of carEntries) {
        if (!slot) continue;
        activeRenderSlots.add(slot);
        const spec = getSpec(car && car.kartId);
        // Strict 2-color override in 2V2 TEAM: Blue Team (P1 & P2) = blue, Red Team (P3 & P4) = red
        const paintKey = isTwoVsTwo
          ? ((slot === 'blue' || slot === 'cyan') ? 'blue' : 'red')
          : ((car && car.palette && car.palette.paintKey) || (KART_PAINT_TABLE[slot] ? slot : 'blue'));
        const km = this._ensureKart(slot, car && car.kartId, spec, paintKey);
        const paint = km.paint || KART_PAINT_TABLE[paintKey] || KART_PAINT_TABLE.blue;
        const alive = Boolean(car && car.alive);
        km.group.visible = alive;
        if (alive) {
          const tx = car.x - b.centerX, tz = car.y - b.centerY;
          const isBoosted = car.turboTimer > 0 || car.boostPadTimer > 0 || car.nearMissBoostTimer > 0 || isOverdrive || (isVictoryLap && car.alive);
          const useCustomDriver = !isTwoVsTwo && slot === localDriverSlot;
          this._applyDriverToKart(km, useCustomDriver ? this._getDriverMeta(car && car.driverId) : null, isTwoVsTwo ? (paintKey === 'red') : (!useCustomDriver && slot === 'red'), paint);
          const stunWobble = car.stunTimer > 0 ? Math.sin(time * 36) * 0.14 : 0;
          km.group.position.set(tx, 0, tz);
          km.group.rotation.y = -car.headingAngle + stunWobble;
          km.bodyGroup.rotation.x = clamp((car.bankAngle || 0) * 0.24, -0.22, 0.22);
          km.bodyGroup.position.y = Math.sin((car.thrusterPhase || 0) * 0.9) * 0.35 + (isBoosted ? 0.45 : 0);

          // Spin wheels proportional to travel distance
          if (km.lastX !== null) {
            const dist = Math.hypot(tx - km.lastX, tz - km.lastZ);
            if (dist < 180) km.wheelAngle += dist / 5.5;
          }
          km.lastX = tx; km.lastZ = tz;
          for (const sw of km.spinWheels) sw.spin.rotation.z = -km.wheelAngle;
          const steerAng = clamp(-(car.frontWheelAngle || 0), -0.52, 0.52);
          for (const pv of km.frontPivots) pv.rotation.y = steerAng;

          // Boost thruster cones (scale along nozzle axis X) + grounded rear glow halo
          for (const fl of km.flames) {
            const len = isBoosted ? 1.55 + Math.sin(time * 42) * 0.30 : 0.72 + Math.sin(time * 24) * 0.14;
            fl.mesh.scale.set(len, 1, 1);
            fl.mat.color.setHex(isBoosted ? 0xffd166 : paint.flame);
            fl.mat.opacity = isBoosted ? 0.96 : 0.78;
          }
          if (km.rearGlow) {
            const gs = isBoosted ? 27 + Math.sin(time * 36) * 4 : 19 + Math.sin(time * 22) * 2;
            km.rearGlow.scale.set(gs, gs * 0.72, 1);
            km.rearGlow.material.color.setHex(isBoosted ? 0xffd166 : paint.glow);
            km.rearGlow.material.opacity = isBoosted ? 0.76 : 0.42;
          }

          // Ghost phase transparency preserving vivid team/slot color readability
          const isGhost = car.ghostTimer > 0;
          const gAlpha = isGhost ? 0.48 : 1;
          const gExpFlash = isGhost && car.ghostTimer < 0.55 && Math.sin(time * 42) > 0;
          for (const mat of km.materials) {
            mat.transparent = isGhost;
            mat.opacity = isGhost ? gAlpha : 1;
          }
          km.bodyMat.emissive.setHex(isGhost ? (gExpFlash ? 0xffffff : paint.ghost) : 0x000000);
          km.bodyMat.emissiveIntensity = isGhost ? (gExpFlash ? 0.88 : 0.42) : 0;
          if (km.shadowMesh) km.shadowMesh.material.opacity = isGhost ? 0.34 : 0.94;
          if (km.canopyPivot) km.canopyPivot.rotation.x = 0;
          if (km.doorLeftPivot) km.doorLeftPivot.rotation.y = 0;
          if (km.doorRightPivot) km.doorRightPivot.rotation.y = 0;
          if (km.helmetGroup) km.helmetGroup.visible = true;
          if (km.shieldGroup) {
            km.shieldGroup.visible = Boolean(car.hasShield);
            km.shieldGroup.rotation.y = time * 2.0;
          }
          if (km.stunRing) {
            km.stunRing.visible = car.stunTimer > 0;
            if (car.stunTimer > 0) km.stunRing.rotation.z = time * 11;
          }
          if (km.skidArc) {
            const isSkid = car.skidTimer > 0;
            km.skidArc.visible = isSkid;
            if (isSkid) km.skidArc.rotation.y = time * 14 * (car.skidDir || 1);
          }
        }

        // Ghost afterimage clones
        const gTrail = (car && car.ghostTrail) || [];
        const clones = this.ghostClones[slot] || [];
        for (let i = 0; i < clones.length; i++) {
          const cl = clones[i];
          const gi = gTrail[i];
          if (gi && alive) {
            cl.group.visible = true;
            cl.group.position.set(gi.x - b.centerX, 0, gi.y - b.centerY);
            cl.group.rotation.y = -gi.angle;
            const k = clamp(1 - gi.age / 0.38, 0.08, 0.44);
            for (const mat of cl.materials) mat.opacity = k * 0.72;
          } else {
            cl.group.visible = false;
          }
        }

        // Active lethal 3D ribbon trail
        const tr = this._ensureTrail(slot, car && car.palette ? car.palette.neon : null);
        const pts = (car && alive && typeof car.getVisibleTrailPoints === 'function') ? car.getVisibleTrailPoints() : [];
        if (pts.length >= 2) {
          const segs = Math.min(pts.length - 1, tr.maxPts - 1);
          const startIdx = pts.length - 1 - segs;
          let pi = 0, ci = 0;
          const h = 10.5;
          for (let s = 0; s < segs; s++) {
            const p0 = pts[startIdx + s], p1 = pts[startIdx + s + 1];
            const x0 = p0.x - b.centerX, z0 = p0.y - b.centerY;
            const x1 = p1.x - b.centerX, z1 = p1.y - b.centerY;
            tr.positions[pi++] = x0; tr.positions[pi++] = 1.0; tr.positions[pi++] = z0;
            tr.positions[pi++] = x1; tr.positions[pi++] = 1.0; tr.positions[pi++] = z1;
            tr.positions[pi++] = x1; tr.positions[pi++] = h; tr.positions[pi++] = z1;
            tr.positions[pi++] = x0; tr.positions[pi++] = 1.0; tr.positions[pi++] = z0;
            tr.positions[pi++] = x1; tr.positions[pi++] = h; tr.positions[pi++] = z1;
            tr.positions[pi++] = x0; tr.positions[pi++] = h; tr.positions[pi++] = z0;

            tr.corePos[ci++] = x0; tr.corePos[ci++] = h; tr.corePos[ci++] = z0;
            tr.corePos[ci++] = x1; tr.corePos[ci++] = h; tr.corePos[ci++] = z1;
          }
          tr.geo.attributes.position.needsUpdate = true;
          tr.geo.setDrawRange(0, segs * 6);
          tr.coreGeo.attributes.position.needsUpdate = true;
          tr.coreGeo.setDrawRange(0, segs * 2);
          tr.mesh.visible = true; tr.coreLine.visible = true;
        } else {
          tr.mesh.visible = false; tr.coreLine.visible = false;
        }
      }

      // Hide any inactive kart slots (e.g. cyan/orange in 1v1 or disconnected players)
      for (const slot of ALL_KART_SLOTS) {
        if (activeRenderSlots.has(slot)) continue;
        if (this.karts[slot] && this.karts[slot].group) this.karts[slot].group.visible = false;
        for (const cl of this.ghostClones[slot] || []) cl.group.visible = false;
        if (this.trails[slot]) {
          this.trails[slot].mesh.visible = false;
          this.trails[slot].coreLine.visible = false;
        }
      }

      // Sync floating rotating 3D pickup cubes on dark circular pads
      const pItems = (game.powerUps && game.powerUps.items) || [];
      for (let i = 0; i < this.pickupPool.length; i++) {
        const slot = this.pickupPool[i];
        const it = pItems[i];
        if (!it) { slot.group.visible = false; continue; }
        slot.group.visible = true;
        const iconKey = it.type === 'rocket' ? (it.rocketVariant === 'triple' ? 'rocket3' : 'rocket1') : it.type;
        const colHex = hexToInt(PICKUP_COLORS[iconKey], 0x00e5ff);
        if (slot.iconKey !== iconKey) {
          slot.cubeMat.map = this._getPickupIconTex(iconKey);
          slot.cubeMat.needsUpdate = true;
          slot.iconKey = iconKey;
        }
        slot.rimMat.color.setHex(colHex);
        slot.rimMat.emissive.setHex(colHex);
        slot.edgeMat.color.setHex(colHex);
        const sc = clamp(it.spawnScale || 1, 0.05, 1.35);
        slot.group.position.set(it.x - b.centerX, 0, it.y - b.centerY);
        slot.group.scale.set(sc, sc, sc);
        slot.cube.position.y = 20 + Math.sin(time * 3.2 + (it.pulsePhase || 0)) * 3.8;
        slot.cube.rotation.y = time * 1.65 + (it.pulsePhase || 0);
        slot.cube.rotation.x = Math.sin(time * 1.4 + i) * 0.22;
      }

      // Sync calibrated 1.2x high-contrast rockets, tightened tail halo & tapered speed-ribbon trail
      const rockets = (game.weapons && game.weapons.rockets) || [];
      const rocketY = 19;
      for (let i = 0; i < this.rocketPool.length; i++) {
        const slot = this.rocketPool[i];
        const r = rockets[i];
        if (!r) { slot.group.visible = false; if (slot.ribbonMesh) slot.ribbonMesh.visible = false; continue; }
        slot.group.visible = true;
        slot.group.position.set(r.x - b.centerX, rocketY, r.y - b.centerY);
        slot.group.rotation.y = -r.angle;
        const rCols = resolveOwnerHazardColors(r.owner, isFfaMode);
        const accentHex = rCols.rocketAccent;
        const emissiveHex = rCols.rocketEm;
        const flameHex = rCols.rocketFlame;
        const haloHex = rCols.rocketHalo;
        if (slot.accentMat) {
          slot.accentMat.color.setHex(accentHex);
          slot.accentMat.emissive.setHex(emissiveHex);
        }
        if (slot.flameMat) slot.flameMat.color.setHex(flameHex);
        if (slot.haloMat) slot.haloMat.color.setHex(haloHex);
        if (slot.flameGroup) {
          slot.flameGroup.scale.set(0.88 + Math.sin(time * 56 + i) * 0.22, 1.0, 1.0);
        }
        if (slot.halo) {
          const hs = 18.5 + Math.sin(time * 42 + i) * 3.0;
          slot.halo.scale.set(hs, hs, 1);
        }
        // Build crossed world-space tapered speed-ribbon anchored behind tail nozzle (always visible on frame 1!)
        if (slot.ribbonMesh) {
          const tailOffX = -Math.cos(r.angle) * 11.2;
          const tailOffY = -Math.sin(r.angle) * 11.2;
          const rawTrail = (r.trail && r.trail.length >= 1)
            ? r.trail.slice(-(slot.maxRibbonPts - 1))
            : [{ x: Number.isFinite(r.prevX) ? r.prevX : (r.x - Math.cos(r.angle) * 26), y: Number.isFinite(r.prevY) ? r.prevY : (r.y - Math.sin(r.angle) * 26) }];
          const pts = rawTrail.map((pt) => ({ x: pt.x + tailOffX, y: pt.y + tailOffY }));
          pts.push({ x: r.x + tailOffX, y: r.y + tailOffY });
          if (pts.length >= 2) {
            const segs = Math.min(pts.length - 1, slot.maxRibbonPts - 1);
            const pos = slot.ribPositions;
            const uvs = slot.ribUvs;
            let pi = 0, ui = 0;
            for (let s = 0; s < segs; s++) {
              const p0 = pts[s], p1 = pts[s + 1];
              const u0 = s / segs, u1 = (s + 1) / segs;
              const dx = p1.x - p0.x, dz = p1.y - p0.y;
              const len = Math.hypot(dx, dz) || 1;
              const nx = -dz / len, nz = dx / len;
              const w0 = 9.8 * u0, w1 = 9.8 * u1;
              const h0 = 5.4 * u0, h1 = 5.4 * u1;
              const x0 = p0.x - b.centerX, z0 = p0.y - b.centerY;
              const x1 = p1.x - b.centerX, z1 = p1.y - b.centerY;
              // Horizontal tapered ribbon
              pos[pi++] = x0 - nx * w0 * 0.5; pos[pi++] = rocketY; pos[pi++] = z0 - nz * w0 * 0.5;
              pos[pi++] = x1 - nx * w1 * 0.5; pos[pi++] = rocketY; pos[pi++] = z1 - nz * w1 * 0.5;
              pos[pi++] = x1 + nx * w1 * 0.5; pos[pi++] = rocketY; pos[pi++] = z1 + nz * w1 * 0.5;
              pos[pi++] = x0 - nx * w0 * 0.5; pos[pi++] = rocketY; pos[pi++] = z0 - nz * w0 * 0.5;
              pos[pi++] = x1 + nx * w1 * 0.5; pos[pi++] = rocketY; pos[pi++] = z1 + nz * w1 * 0.5;
              pos[pi++] = x0 + nx * w0 * 0.5; pos[pi++] = rocketY; pos[pi++] = z0 + nz * w0 * 0.5;
              uvs[ui++] = u0; uvs[ui++] = 0; uvs[ui++] = u1; uvs[ui++] = 0; uvs[ui++] = u1; uvs[ui++] = 1;
              uvs[ui++] = u0; uvs[ui++] = 0; uvs[ui++] = u1; uvs[ui++] = 1; uvs[ui++] = u0; uvs[ui++] = 1;
              // Slim vertical cross-ribbon for low CHASE angle readability
              pos[pi++] = x0; pos[pi++] = rocketY - h0 * 0.5; pos[pi++] = z0;
              pos[pi++] = x1; pos[pi++] = rocketY - h1 * 0.5; pos[pi++] = z1;
              pos[pi++] = x1; pos[pi++] = rocketY + h1 * 0.5; pos[pi++] = z1;
              pos[pi++] = x0; pos[pi++] = rocketY - h0 * 0.5; pos[pi++] = z0;
              pos[pi++] = x1; pos[pi++] = rocketY + h1 * 0.5; pos[pi++] = z1;
              pos[pi++] = x0; pos[pi++] = rocketY + h0 * 0.5; pos[pi++] = z0;
              uvs[ui++] = u0; uvs[ui++] = 0; uvs[ui++] = u1; uvs[ui++] = 0; uvs[ui++] = u1; uvs[ui++] = 1;
              uvs[ui++] = u0; uvs[ui++] = 0; uvs[ui++] = u1; uvs[ui++] = 1; uvs[ui++] = u0; uvs[ui++] = 1;
            }
            slot.ribGeo.attributes.position.needsUpdate = true;
            slot.ribGeo.attributes.uv.needsUpdate = true;
            slot.ribGeo.setDrawRange(0, segs * 12);
            slot.ribMat.color.setHex(accentHex);
            slot.ribbonMesh.visible = true;
          } else {
            slot.ribbonMesh.visible = false;
          }
        }
      }

      // Sync bombs/mines (owner-coded across all 4 slots for bright turf readability)
      const mines = (game.weapons && game.weapons.mines) || [];
      for (let i = 0; i < this.bombPool.length; i++) {
        const slot = this.bombPool[i];
        const m = mines[i];
        if (!m) { slot.group.visible = false; continue; }
        slot.group.visible = true;
        slot.group.position.set(m.x - b.centerX, 0, m.y - b.centerY);
        const mCols = resolveOwnerHazardColors(m.owner, isFfaMode);
        slot.domeMat.color.setHex(mCols.bombDome);
        slot.domeMat.emissive.setHex(mCols.bombDome);
        slot.ringMat.color.setHex(mCols.bombRing);
        if (slot.studMat) {
          slot.studMat.color.setHex(mCols.bombStud);
          slot.studMat.emissive.setHex(mCols.bombStudEm);
        }
        const blink = 0.5 + 0.5 * Math.sin(time * (m.proxAlert > 0.2 ? 20 : 8) + i);
        slot.domeMat.emissiveIntensity = 0.72 + blink * 1.05;
        const rs = 0.94 + blink * 0.34;
        slot.ring.scale.set(rs, rs, 1);
        slot.ringMat.opacity = 0.62 + blink * 0.36;
        if (slot.spark) {
          const spScale = 0.72 + Math.abs(Math.sin(time * 38 + i * 2.1)) * 0.85;
          slot.spark.scale.set(spScale, spScale, spScale);
          slot.spark.rotation.y = time * 16 + i;
          slot.sparkMat.color.setHex(blink > 0.55 ? 0xffffff : mCols.bombSpark);
        }
      }

      // Sync tactical EMP pulses
      const emps = (game.tactical && game.tactical.emps) || [];
      for (let i = 0; i < this.empPool.length; i++) {
        const slot = this.empPool[i];
        const e = emps[i];
        if (!e) { slot.mesh.visible = false; continue; }
        const t = clamp(e.age / Math.max(0.01, e.ttl), 0, 1);
        const rad = Math.max(2, e.maxR * (1 - Math.pow(1 - t, 2.2)));
        slot.mesh.visible = true;
        slot.mesh.position.set(e.x - b.centerX, 7 + Math.sin(time * 24 + i) * 1.2, e.y - b.centerY);
        slot.mesh.scale.set(rad, rad, 1);
        slot.mat.opacity = (1 - t) * 0.9;
      }

      // Sync oil slicks (owner-coded across all 4 slots for bright turf readability)
      const oils = (game.tactical && game.tactical.oils) || [];
      for (let i = 0; i < this.oilPool.length; i++) {
        const slot = this.oilPool[i];
        const o = oils[i];
        if (!o) { slot.group.visible = false; continue; }
        slot.group.visible = true;
        slot.group.position.set(o.x - b.centerX, 0, o.y - b.centerY);
        const r = Math.max(10, o.radius || 32);
        slot.group.scale.set(r, 1, r * 0.88);
        const oCols = resolveOwnerHazardColors(o.owner, isFfaMode);
        if (slot.oilMat) slot.oilMat.color.setHex(oCols.oilBase);
        slot.rimMat.color.setHex(oCols.oilRim);
        if (slot.outerSheenMat) slot.outerSheenMat.color.setHex(oCols.oilSheen);
        const fade = o.ttl - o.age < 1.2 ? clamp((o.ttl - o.age) / 1.2, 0, 1) : 1;
        slot.rimMat.opacity = (0.86 + 0.12 * Math.sin(time * 4 + i)) * fade;
        if (slot.outerSheenMat) slot.outerSheenMat.opacity = (0.56 + 0.16 * Math.cos(time * 3.2 + i)) * fade;
      }

      // Sync pickup burst rings
      const bursts = (game.tactical && game.tactical.bursts) || [];
      for (let i = 0; i < this.burstPool.length; i++) {
        const slot = this.burstPool[i];
        const br = bursts[i];
        if (!br) { slot.mesh.visible = false; continue; }
        const t = clamp(br.age / Math.max(0.01, br.ttl), 0, 1);
        const r = Math.max(2, br.maxR * (1 - Math.pow(1 - t, 3)));
        slot.mesh.visible = true;
        slot.mesh.position.set(br.x - b.centerX, 8 + t * 18, br.y - b.centerY);
        slot.mesh.scale.set(r, r, 1);
        slot.mat.color.setStyle(`rgb(${br.rgb})`);
        slot.mat.opacity = (1 - t) * 0.88;
      }

      // Sync drift skid marks
      const dms = (game.effects && game.effects.driftMarks) || [];
      const isTurf = game.arena.mapId === 'emerald_turf';
      const dmStart = Math.max(0, dms.length - this.driftPool.length);
      for (let i = 0; i < this.driftPool.length; i++) {
        const slot = this.driftPool[i];
        const dm = dms[dmStart + i];
        if (!dm) { slot.mesh.visible = false; continue; }
        const len = Math.hypot(dm.x2 - dm.x1, dm.y2 - dm.y1);
        if (len < 0.5) { slot.mesh.visible = false; continue; }
        const mx = (dm.x1 + dm.x2) * 0.5 - b.centerX;
        const mz = (dm.y1 + dm.y2) * 0.5 - b.centerY;
        slot.mesh.visible = true;
        slot.mesh.position.set(mx, 0.25, mz);
        slot.mesh.rotation.z = -Math.atan2(dm.y2 - dm.y1, dm.x2 - dm.x1);
        slot.mesh.scale.set(len, isTurf ? 1.2 : 0.85, 1);
        slot.mat.color.setHex(isTurf ? 0x1a1109 : 0x64748b);
        slot.mat.opacity = clamp((1 - dm.age / dm.life) * (isTurf ? 0.56 : 0.2), 0, 0.6);
      }

      // Sync scorch decals
      const scs = (game.effects && game.effects.scorchMarks) || [];
      for (let i = 0; i < this.scorchPool.length; i++) {
        const slot = this.scorchPool[i];
        const sc = scs[i];
        if (!sc) { slot.mesh.visible = false; continue; }
        const rad = Math.max(8, sc.radius || 28);
        slot.mesh.visible = true;
        slot.mesh.position.set(sc.x - b.centerX, 0.3, sc.y - b.centerY);
        slot.mesh.scale.set(rad, rad, 1);
        slot.mat.opacity = clamp((1 - sc.age / Math.max(0.1, sc.ttl)) * 0.62, 0, 0.65);
      }

      // Sync explosion / fire / smoke particles
      const ptsFx = (game.effects && game.effects.particles) || [];
      for (let i = 0; i < this.fxPool.length; i++) {
        const slot = this.fxPool[i];
        const p = ptsFx[i];
        if (!p) { slot.mesh.visible = false; continue; }
        const t = clamp(p.age / Math.max(0.01, p.life), 0, 1);
        const rad = Math.max(1.2, (p.size || 4) * (p.kind === 'smoke' ? (p.alpha ? (0.9 + t * 1.15) : (1.2 + t * 2.2)) : (1.1 - t * 0.55)));
        slot.mesh.visible = true;
        slot.mesh.position.set(p.x - b.centerX, (p.kind === 'smoke' ? (p.alpha ? (18 + t * 16) : (12 + t * 28)) : 8 + t * 18), p.y - b.centerY);
        slot.mesh.scale.set(rad, rad, rad);
        slot.mat.color.setHex(hexToInt(p.color, 0xffb703));
        slot.mat.opacity = clamp((1 - t) * (p.kind === 'smoke' ? (p.alpha || 0.52) : 0.9), 0, 0.95);
      }

      // Animate short-lived 3D skill activation cues
      for (const cue of this.skillCuePool || []) {
        if (!cue.active) continue;
        cue.age += safeDt;
        const t = cue.age / Math.max(0.01, cue.ttl);
        if (t >= 1) { cue.active = false; cue.group.visible = false; continue; }
        const ease = 1 - Math.pow(1 - t, 3);
        const rad = lerp(cue.startR, cue.maxR, ease);
        cue.ring.scale.set(rad, rad, 1);
        cue.rMat.opacity = (1 - t) * 0.92;
        if (cue.kind === 'rocket') {
          const step = ease * 36;
          cue.group.position.set(cue.baseX + Math.cos(cue.angle) * step, 12, cue.baseZ + Math.sin(cue.angle) * step);
          cue.flash.visible = t < 0.55;
          const fr = lerp(16, 2, t / 0.55);
          cue.flash.scale.set(fr, fr, fr);
          cue.fMat.opacity = (1 - t / 0.55) * 0.9;
        } else if (cue.kind === 'shield' || cue.kind === 'ghost') {
          cue.group.position.set(cue.baseX, (cue.kind === 'ghost' ? 10 + ease * 20 : 12), cue.baseZ);
          cue.flash.visible = true;
          const fr = lerp(18, cue.maxR * 0.72, ease);
          cue.flash.scale.set(fr, fr * 0.62, fr);
          cue.fMat.opacity = (1 - t) * (cue.kind === 'shield' ? 0.34 : 0.28);
        } else if (cue.kind === 'bomb_blast') {
          cue.group.position.set(cue.baseX, 5, cue.baseZ);
          cue.flash.visible = t < 0.48;
          const fr = lerp(24, 52, ease);
          cue.flash.scale.set(fr, fr * 0.58, fr);
          cue.fMat.opacity = (1 - t / 0.48) * 0.85;
        } else if (cue.kind === 'shield_hit') {
          cue.group.position.set(cue.baseX, 13, cue.baseZ);
          cue.flash.visible = true;
          const fr = lerp(18, 34, ease);
          cue.flash.scale.set(fr, fr, fr);
          cue.fMat.opacity = (1 - t) * 0.92;
        } else {
          cue.group.position.set(cue.baseX, cue.kind === 'bomb' ? 3.5 : 8, cue.baseZ);
          cue.flash.visible = t < 0.35;
          const fr = lerp(14, 4, t / 0.35);
          cue.flash.scale.set(fr, fr * 0.5, fr);
          cue.fMat.opacity = (1 - t / 0.35) * 0.55;
        }
      }

      // Animate capped 3D debris bursts (bomb detonation chunks)
      for (const d of this.debrisPool || []) {
        if (!d.active) continue;
        d.age += safeDt;
        if (d.age >= d.ttl) { d.active = false; d.mesh.visible = false; continue; }
        d.vy -= 420 * safeDt;
        d.mesh.position.x += d.vx * safeDt;
        d.mesh.position.y = Math.max(2, d.mesh.position.y + d.vy * safeDt);
        d.mesh.position.z += d.vz * safeDt;
        d.mesh.rotation.x += d.rx * safeDt;
        d.mesh.rotation.z += d.rz * safeDt;
        const sc = 1 - (d.age / d.ttl) * 0.72;
        d.mesh.scale.set(sc, sc, sc);
      }

      // Animate ghost phase-shift burst silhouette clones
      for (const pb of this.phaseBurstPool || []) {
        if (!pb.active) continue;
        pb.age += safeDt;
        const t = pb.age / Math.max(0.01, pb.ttl);
        if (t >= 1) { pb.active = false; pb.mesh.visible = false; continue; }
        const ease = 1 - Math.pow(1 - t, 3);
        pb.mesh.position.set(pb.baseX + pb.dx * ease, 9 + ease * 8, pb.baseZ + pb.dz * ease);
        pb.mat.opacity = (1 - t) * 0.56;
      }

      // Smooth 3D Camera Controller (TOP, CHASE, TACTICAL)
      this._updateCamera(game, safeDt, vw, vh);

      this.renderer.render(this.scene, this.camera);
      return true;
    }

    _getHandshakeSpec() {
      // Exact forward reach computed from articulated torso lean + upper-arm + forearm + glove lengths
      const lean = 0.16;
      const shoulderZ = 5.3;
      const shoulderY = 9.0;
      const upperLen = 4.5;
      const foreReach = 5.4; // forearm (4.3) + gloved hand center (1.1)
      const shAng = 1.04;
      const elAng = 0.69; // total angle (shAng - lean + elAng = 1.57 rad -> straight forward grip!)
      const forwardReach = shoulderY * Math.sin(lean) + upperLen * Math.sin(shAng - lean) + foreReach * Math.sin(shAng - lean + elAng);
      // Slight inward yaw/roll brings right hand from z=±5.3 to z=±2.6; offsetting actors z=∓2.6 joins both palms at z=0!
      return { lean, shoulderZ, shAng, elAng, armInward: 0.25, sideOffsetZ: 2.6, halfSepX: forwardReach - 0.55 };
    }

    _getDriverMeta(driverId) {
      if (typeof this.opts.getDriverMeta === 'function') {
        const m = this.opts.getDriverMeta(driverId);
        if (m && typeof m === 'object') return m;
      }
      return {
        id: driverId || 'spark',
        accent: '#00e5ff', secondary: '#72f3ff',
        suitDark: '#0b1018', suitMid: '#182433', suitLight: '#2c445e',
        helmBase: '#121822', helmHi: '#344c66', visor: '#00d8f5', visorAlt: '#72f3ff',
      };
    }

    _updateCornerTorches(game, time, boostMult = 1.0) {
      if (!this.cornerTorches || this.cornerTorches.length === 0) return;
      const pyroJets = (game && game.pyro && Array.isArray(game.pyro.jets)) ? game.pyro.jets : [];
      for (const ct of this.cornerTorches) {
        let jetBoost = 0;
        for (const j of pyroJets) {
          if (j && j.ignited && j.nz && j.nz.isCorner && (j.nozzleIdx % 4) === ct.idx) {
            const p = clamp((j.age || 0) / Math.max(0.1, j.duration || 0.56), 0, 1);
            jetBoost = Math.max(jetBoost, Math.sin(p * Math.PI) * (j.heightScale || 1.0) * 1.9);
          }
        }
        const flick = 0.88 + Math.sin(time * 18 + ct.idx * 1.9) * 0.16 + Math.sin(time * 31 + ct.idx * 0.7) * 0.08;
        const hScale = clamp((boostMult * 0.92 + jetBoost) * flick, 0.55, 3.6);
        const wScale = clamp((0.88 + jetBoost * 0.28) * (0.94 + Math.sin(time * 22 + ct.idx) * 0.08), 0.7, 1.85);
        ct.flame.scale.set(wScale, hScale, wScale);
        ct.outerMat.opacity = clamp(0.72 + jetBoost * 0.14 + Math.sin(time * 24 + ct.idx) * 0.08, 0.5, 0.96);
        ct.coreMat.opacity = clamp(0.84 + jetBoost * 0.12, 0.6, 0.98);
        if (ct.halo) {
          const hs = clamp(38 + hScale * 18 + jetBoost * 16, 36, 98);
          ct.halo.scale.set(hs, hs, 1);
          ct.halo.material.opacity = clamp(0.36 + hScale * 0.16, 0.28, 0.82);
        }
      }
    }

    _applyDriverToKart(km, driverMeta, isRed, paint = null) {
      if (!km || !km.helmMat) return;
      const pKey = km.paintKey || (isRed ? 'red' : 'blue');
      const sig = driverMeta ? `drv_${driverMeta.id || 'spark'}` : (isRed ? 'red_stock' : `slot_${pKey}`);
      if (km._driverSig === sig) return;
      km._driverSig = sig;
      if (isRed) {
        km.helmMat.color.setHex(0xd91834);
        if (km.visorMat) km.visorMat.color.setHex(0x050912);
        if (km.browMat) km.browMat.color.setHex(0xffe5b8);
        if (km.crestMat) km.crestMat.color.setHex(0xffb830);
      } else if (driverMeta) {
        km.helmMat.color.setHex(hexToInt(driverMeta.helmBase, 0x182433));
        if (km.visorMat) {
          km.visorMat.color.setHex(0x050912);
          if (km.visorMat.emissive) {
            km.visorMat.emissive.setHex(hexToInt(driverMeta.visor, 0x00d8f5));
            km.visorMat.emissiveIntensity = 0.42;
          }
        }
        if (km.browMat) km.browMat.color.setHex(driverMeta.id === 'spark' ? 0xf8fafc : hexToInt(driverMeta.helmHi, 0xf8fafc));
        if (km.crestMat) km.crestMat.color.setHex(hexToInt(driverMeta.accent, 0x00e5ff));
      } else if (paint) {
        km.helmMat.color.setHex(paint.helm);
        if (km.visorMat) km.visorMat.color.setHex(0x050912);
        if (km.browMat) km.browMat.color.setHex(0xf8fafc);
        if (km.crestMat) km.crestMat.color.setHex(paint.crest);
      }
    }

    _applyDriverAppearance(actor, driverMeta, isRed) {
      if (!actor || !actor.mats) return;
      const m = actor.mats;
      const sig = isRed ? 'red_stock' : `${driverMeta && driverMeta.id ? driverMeta.id : 'spark'}`;
      if (actor._driverSig === sig) return;
      actor._driverSig = sig;
      if (isRed) {
        if (m.suitMat) m.suitMat.color.setHex(0xdc143c);
        if (m.pantsMat) m.pantsMat.color.setHex(0x820c24);
        if (m.accentMat) m.accentMat.color.setHex(0xffb830);
        if (m.panelMat) m.panelMat.color.setHex(0xf8fafc);
        if (m.helmMat) m.helmMat.color.setHex(0xb91230);
        if (m.browMat) m.browMat.color.setHex(0xffd166);
        if (m.visorMat) {
          m.visorMat.color.setHex(0x090c14);
          if (m.visorMat.emissive) { m.visorMat.emissive.setHex(0xff2a55); m.visorMat.emissiveIntensity = 0.14; }
        }
        if (m.crestMat) m.crestMat.color.setHex(0xffb830);
        if (actor.crownRing) actor.crownRing.visible = false;
      } else if (driverMeta) {
        const suitHex = hexToInt(driverMeta.suitMid, 0x182433);
        const darkHex = hexToInt(driverMeta.suitDark, 0x0b1018);
        const lightHex = hexToInt(driverMeta.suitLight, 0x2c445e);
        const accHex = hexToInt(driverMeta.accent, 0x00e5ff);
        const helmHex = hexToInt(driverMeta.helmBase, 0x121822);
        const hiHex = hexToInt(driverMeta.helmHi, 0x344c66);
        const visorHex = hexToInt(driverMeta.visor, 0x00d8f5);
        if (m.suitMat) m.suitMat.color.setHex(suitHex);
        if (m.pantsMat) m.pantsMat.color.setHex(darkHex);
        if (m.accentMat) m.accentMat.color.setHex(accHex);
        if (m.panelMat) m.panelMat.color.setHex(lightHex);
        if (m.helmMat) m.helmMat.color.setHex(helmHex);
        if (m.browMat) m.browMat.color.setHex(hiHex);
        if (m.visorMat) {
          m.visorMat.color.setHex(visorHex);
          if (m.visorMat.emissive) { m.visorMat.emissive.setHex(visorHex); m.visorMat.emissiveIntensity = 0.28; }
        }
        if (m.crestMat) m.crestMat.color.setHex(accHex);
        if (actor.crownRing) {
          actor.crownRing.visible = driverMeta.id === 'sovereign';
          if (actor.crownMat) actor.crownMat.color.setHex(accHex);
        }
      }
    }

    _buildCharacter3D(role) {
      const THREE = this.THREE;
      const isRef = role === 'ref';
      const isCam = role === 'cam';
      const isRed = role === 'red';
      const root = new THREE.Group();
      if (this.sharedTex && this.sharedTex.shadow) {
        const sh = new THREE.Mesh(
          new THREE.PlaneGeometry(24, 20),
          new THREE.MeshBasicMaterial({ map: this.sharedTex.shadow, transparent: true, opacity: 0.72, depthWrite: false })
        );
        sh.rotation.x = -Math.PI * 0.5;
        sh.position.y = 0.25;
        root.add(sh);
      }
      const MatCls = THREE.MeshPhysicalMaterial || THREE.MeshStandardMaterial;
      const suitHex = isRef ? 0xffffff : isCam ? 0x263142 : (isRed ? 0xdc143c : 0x182433);
      const pantsHex = isRef ? 0x161b24 : isCam ? 0x182030 : (isRed ? 0x820c24 : 0x0b1018);
      const accentHex = isRed ? 0xffb830 : 0x00e5ff;
      const suitParams = { color: suitHex, roughness: isCam ? 0.58 : 0.24, metalness: isCam ? 0.14 : 0.30 };
      if (this.studioEnvTex) { suitParams.envMap = this.studioEnvTex; suitParams.envMapIntensity = isCam ? 0.35 : 0.92; }
      if (MatCls === THREE.MeshPhysicalMaterial && !isRef && !isCam) { suitParams.clearcoat = 0.75; suitParams.clearcoatRoughness = 0.12; }
      const refJerseyParams = { map: this.sharedTex.refJersey, roughness: 0.42, metalness: 0.10 };
      if (this.studioEnvTex) { refJerseyParams.envMap = this.studioEnvTex; refJerseyParams.envMapIntensity = 0.48; }
      const suitMat = isRef && this.sharedTex.refJersey
        ? new MatCls(refJerseyParams)
        : new MatCls(suitParams);
      const accParams = { color: accentHex, roughness: 0.18, metalness: 0.48 };
      if (this.studioEnvTex) { accParams.envMap = this.studioEnvTex; accParams.envMapIntensity = 1.2; }
      if (MatCls === THREE.MeshPhysicalMaterial) { accParams.clearcoat = 0.9; accParams.clearcoatRoughness = 0.08; }
      const accentMat = new MatCls(accParams);
      const pantsParams = { color: pantsHex, roughness: 0.44, metalness: 0.18 };
      if (this.studioEnvTex) { pantsParams.envMap = this.studioEnvTex; pantsParams.envMapIntensity = 0.45; }
      const pantsMat = new THREE.MeshStandardMaterial(pantsParams);
      const bootParams = { color: 0x0f141e, roughness: 0.36, metalness: 0.28 };
      if (this.studioEnvTex) { bootParams.envMap = this.studioEnvTex; bootParams.envMapIntensity = 0.65; }
      const bootMat = new THREE.MeshStandardMaterial(bootParams);
      const darkTrimMat = new THREE.MeshStandardMaterial({ color: 0x0d111a, roughness: 0.46, metalness: 0.26 });
      const gloveMat = new MatCls({ color: (isRef || isCam) ? 0xf1c29b : 0xf4f8fc, roughness: 0.26, metalness: 0.16 });
      const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.22, metalness: 0.15 });
      const panelParams = { color: isRed ? 0xf8fafc : 0x2c445e, roughness: 0.26, metalness: 0.28 };
      if (this.studioEnvTex) { panelParams.envMap = this.studioEnvTex; panelParams.envMapIntensity = 0.82; }
      const panelMat = new MatCls(panelParams);
      let helmMat = null, browMat = null, visorMat = null, crestMat = null, crownRing = null, crownMat = null;

      // Hips placed so foot soles rest cleanly at y = 0.0
      const body = new THREE.Group();
      body.position.y = 10.6;
      root.add(body);

      // Contoured pelvis + tapered chest torso + collar + shoulder armor
      const pelvis = new THREE.Mesh(new THREE.CylinderGeometry(3.85, 3.35, 3.4, 12), pantsMat);
      pelvis.position.y = 0.8; pelvis.scale.set(0.84, 1, 1); pelvis.castShadow = true;
      body.add(pelvis);

      const belt = new THREE.Mesh(new THREE.CylinderGeometry(4.0, 3.95, 1.1, 12), bootMat);
      belt.position.y = 2.4; belt.scale.set(0.86, 1, 1);
      body.add(belt);

      const chest = new THREE.Mesh(new THREE.CylinderGeometry(5.05, 3.85, 7.6, 12), suitMat);
      chest.position.y = 6.2; chest.scale.set(0.80, 1, 1.0); chest.castShadow = true;
      body.add(chest);

      // Raised collar ring & sculpted shoulders
      const collar = new THREE.Mesh(new THREE.TorusGeometry(2.5, 0.56, 8, 16), isRef ? bootMat : isCam ? darkTrimMat : whiteMat);
      collar.rotation.x = Math.PI * 0.5;
      collar.position.y = 10.1;
      body.add(collar);
      for (const sgn of [-1, 1]) {
        const shPad = new THREE.Mesh(new THREE.SphereGeometry(2.25, 12, 10), isRef ? suitMat : isCam ? darkTrimMat : accentMat);
        shPad.position.set(0, 9.1, sgn * 4.8);
        shPad.scale.set(0.95, 0.82, 1.05);
        shPad.castShadow = true;
        body.add(shPad);
      }

      if (!isRef && !isCam) {
        const chestPanel = new THREE.Mesh(new THREE.BoxGeometry(1.1, 6.8, 2.5), panelMat);
        chestPanel.position.set(3.45, 6.3, 0);
        body.add(chestPanel);
        const stripe = new THREE.Mesh(new THREE.BoxGeometry(1.22, 5.8, 0.72), accentMat);
        stripe.position.set(3.52, 6.3, 0);
        body.add(stripe);
        const buckle = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.3, 2.2), accentMat);
        buckle.position.set(3.38, 2.4, 0);
        body.add(buckle);
      } else if (isCam) {
        const vest = new THREE.Mesh(new THREE.CylinderGeometry(5.2, 4.15, 6.6, 12), new THREE.MeshStandardMaterial({ color: 0x3b495c, roughness: 0.76 }));
        vest.position.y = 6.0; vest.scale.set(0.82, 1, 1.02);
        body.add(vest);
        const strap = new THREE.Mesh(new THREE.BoxGeometry(7.2, 1.0, 1.8), new THREE.MeshStandardMaterial({ color: 0xffb703, roughness: 0.45 }));
        strap.position.set(0.2, 9.5, 0);
        body.add(strap);
      } else {
        // Referee V-collar stripe & lanyard cord holding whistle
        const vNeck = new THREE.Mesh(new THREE.BoxGeometry(1.0, 3.0, 1.6), bootMat);
        vNeck.position.set(3.8, 8.6, 0);
        body.add(vNeck);
        const lanyard = new THREE.Mesh(new THREE.TorusGeometry(2.6, 0.22, 6, 14, Math.PI), bootMat);
        lanyard.rotation.set(0.35, Math.PI * 0.5, Math.PI);
        lanyard.position.set(2.9, 9.3, 0);
        body.add(lanyard);
      }

      // Segmented Thigh -> Knee -> Shin -> Contoured Boot
      const makeLeg = (zOff) => {
        const hip = new THREE.Group();
        hip.position.set(0, 0.4, zOff);
        const thigh = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.48, 4.6, 10), pantsMat);
        thigh.position.y = -2.3; thigh.castShadow = true;
        hip.add(thigh);
        const knee = new THREE.Group();
        knee.position.y = -4.6;
        const kneeCap = new THREE.Mesh(new THREE.SphereGeometry(1.42, 10, 8), isRef ? pantsMat : darkTrimMat);
        knee.add(kneeCap);
        const shin = new THREE.Mesh(new THREE.CylinderGeometry(1.42, 1.18, 4.4, 10), pantsMat);
        shin.position.y = -2.2; shin.castShadow = true;
        knee.add(shin);
        const boot = new THREE.Mesh(new THREE.BoxGeometry(4.4, 1.85, 2.95), bootMat);
        boot.position.set(0.85, -4.9, 0); boot.castShadow = true;
        knee.add(boot);
        const toe = new THREE.Mesh(new THREE.SphereGeometry(1.22, 10, 8), bootMat);
        toe.position.set(2.65, -4.95, 0); toe.scale.set(1.0, 0.72, 1.1);
        knee.add(toe);
        hip.add(knee);
        body.add(hip);
        return { hip, knee };
      };
      const lLeg = makeLeg(-2.3);
      const rLeg = makeLeg(2.3);

      // Segmented Upper Arm -> Elbow -> Forearm -> Gloved Hand (exact reach matches _getHandshakeSpec)
      const makeArm = (zOff) => {
        const shoulder = new THREE.Group();
        shoulder.position.set(0, 9.0, zOff);
        const upper = new THREE.Mesh(new THREE.CylinderGeometry(1.52, 1.28, 4.5, 10), suitMat);
        upper.position.y = -2.25; upper.castShadow = true;
        shoulder.add(upper);
        const elbow = new THREE.Group();
        elbow.position.y = -4.5;
        const elbowCap = new THREE.Mesh(new THREE.SphereGeometry(1.22, 10, 8), isRef ? suitMat : darkTrimMat);
        elbow.add(elbowCap);
        const fore = new THREE.Mesh(new THREE.CylinderGeometry(1.24, 1.05, 4.3, 10), suitMat);
        fore.position.y = -2.15; fore.castShadow = true;
        elbow.add(fore);
        const cuff = new THREE.Mesh(new THREE.CylinderGeometry(1.22, 1.16, 0.9, 10), isRef ? bootMat : accentMat);
        cuff.position.y = -4.1;
        elbow.add(cuff);
        const glove = new THREE.Mesh(new THREE.SphereGeometry(1.52, 12, 10), gloveMat);
        glove.position.y = -5.4; glove.scale.set(1.12, 0.96, 0.92);
        elbow.add(glove);
        shoulder.add(elbow);
        body.add(shoulder);
        return { shoulder, elbow };
      };
      const lArm = makeArm(-5.3);
      const rArm = makeArm(5.3);

      // Contoured Head / Glossy Racing Helmet with Curved Wrap-Around Visor
      const head = new THREE.Group();
      head.position.set(0, 13.4, 0);
      if (isRef) {
        const neck = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.9, 2.0, 10), new THREE.MeshStandardMaterial({ color: 0xf1c29b, roughness: 0.65 }));
        neck.position.y = -2.4; head.add(neck);
        const skin = new THREE.Mesh(new THREE.SphereGeometry(3.65, 16, 14), new THREE.MeshStandardMaterial({ color: 0xf1c29b, roughness: 0.62 }));
        skin.scale.set(0.98, 1.05, 0.94); skin.castShadow = true;
        head.add(skin);
        const cap = new THREE.Mesh(new THREE.SphereGeometry(3.88, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.56), bootMat);
        cap.position.y = 0.6;
        head.add(cap);
        const capStripe = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.5, 1.1), whiteMat);
        capStripe.position.set(0.4, 4.15, 0);
        head.add(capStripe);
        const brim = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.55, 6.2), bootMat);
        brim.position.set(3.0, 1.25, 0); brim.rotation.z = -0.14;
        head.add(brim);
        const whistle = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.72, 1.8, 10), new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.92, roughness: 0.18 }));
        whistle.rotation.z = Math.PI * 0.5;
        whistle.position.set(3.1, -1.8, 0);
        head.add(whistle);
      } else if (isCam) {
        const neck = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.9, 2.0, 10), new THREE.MeshStandardMaterial({ color: 0xeab690, roughness: 0.65 }));
        neck.position.y = -2.4; head.add(neck);
        const skin = new THREE.Mesh(new THREE.SphereGeometry(3.6, 16, 14), new THREE.MeshStandardMaterial({ color: 0xeab690, roughness: 0.62 }));
        skin.scale.set(0.98, 1.05, 0.94); skin.castShadow = true;
        head.add(skin);
        const cap = new THREE.Mesh(new THREE.SphereGeometry(3.82, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.56), new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.72 }));
        cap.position.y = 0.6; head.add(cap);
        const brim = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.55, 5.8), new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.72 }));
        brim.position.set(-2.9, 1.25, 0); brim.rotation.z = 0.14;
        head.add(brim);
      } else {
        // Matching clearcoat oval racing helmet + driver-colored wrap-around visor + sleek tapered aero ridge
        const helmParams = { color: isRed ? 0xb91230 : 0x121822, roughness: 0.13, metalness: 0.28 };
        if (this.studioEnvTex) { helmParams.envMap = this.studioEnvTex; helmParams.envMapIntensity = 1.25; }
        if (MatCls === THREE.MeshPhysicalMaterial) { helmParams.clearcoat = 1.0; helmParams.clearcoatRoughness = 0.05; }
        helmMat = new MatCls(helmParams);
        const helm = new THREE.Mesh(new THREE.SphereGeometry(4.35, 18, 14), helmMat);
        helm.scale.set(1.06, 0.96, 0.96); helm.castShadow = true;
        head.add(helm);
        const chin = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.8, 5.8), darkTrimMat);
        chin.position.set(2.4, -2.0, 0);
        head.add(chin);
        const visorParams = { color: isRed ? 0x090c14 : 0x00d8f5, roughness: 0.05, metalness: 0.92 };
        if (this.studioEnvTex) { visorParams.envMap = this.studioEnvTex; visorParams.envMapIntensity = 1.45; }
        visorMat = new MatCls(visorParams);
        const visor = new THREE.Mesh(new THREE.CylinderGeometry(4.42, 4.35, 2.35, 16, 1, false, Math.PI * 0.20, Math.PI * 0.60), visorMat);
        visor.position.set(0.35, 0.25, 0);
        head.add(visor);
        const browParams = { color: isRed ? 0xffd166 : 0x344c66, roughness: 0.16, metalness: 0.45 };
        if (this.studioEnvTex) { browParams.envMap = this.studioEnvTex; browParams.envMapIntensity = 1.15; }
        browMat = new MatCls(browParams);
        const brow = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.48, 6.0), browMat);
        brow.position.set(3.15, 1.68, 0);
        head.add(brow);
        const crestParams = { color: accentHex, roughness: 0.18, metalness: 0.46 };
        if (this.studioEnvTex) { crestParams.envMap = this.studioEnvTex; crestParams.envMapIntensity = 1.25; }
        if (MatCls === THREE.MeshPhysicalMaterial) { crestParams.clearcoat = 0.95; crestParams.clearcoatRoughness = 0.06; }
        crestMat = new MatCls(crestParams);
        const crest = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.56, 0.72), crestMat);
        crest.position.set(-0.65, 4.18, 0);
        crest.rotation.z = -0.18;
        head.add(crest);
        crownMat = new THREE.MeshBasicMaterial({ color: 0xffd166, transparent: true, opacity: 0.9 });
        crownRing = new THREE.Mesh(new THREE.TorusGeometry(4.1, 0.26, 6, 20), crownMat);
        crownRing.rotation.x = Math.PI * 0.5;
        crownRing.position.set(-0.2, 4.85, 0);
        crownRing.visible = false;
        head.add(crownRing);
      }
      body.add(head);

      // Role props: party popper cone on Referee's forearm; DSLR camera + strobe bulb on Cameraman
      let popper = null;
      let cameraProp = null;
      let flashBulb = null;
      if (isRef) {
        popper = new THREE.Group();
        const cone = new THREE.Mesh(
          new THREE.ConeGeometry(2.0, 6.8, 10),
          new THREE.MeshStandardMaterial({ color: 0xffb703, emissive: 0xff6b00, emissiveIntensity: 0.32, roughness: 0.35 })
        );
        cone.rotation.z = -Math.PI * 0.5;
        cone.position.x = 3.0;
        popper.add(cone);
        popper.position.set(0.4, -5.2, 0);
        popper.visible = false;
        rArm.elbow.add(popper);
      }
      if (isCam) {
        cameraProp = new THREE.Group();
        const dslr = new THREE.Mesh(
          new THREE.BoxGeometry(4.4, 3.8, 6.2),
          new THREE.MeshStandardMaterial({ color: 0x11161f, roughness: 0.38, metalness: 0.65 })
        );
        cameraProp.add(dslr);
        const lens = new THREE.Mesh(
          new THREE.CylinderGeometry(1.45, 1.7, 4.2, 12),
          new THREE.MeshStandardMaterial({ color: 0x0b0f18, roughness: 0.12, metalness: 0.92 })
        );
        lens.rotation.z = Math.PI * 0.5;
        lens.position.set(3.2, 0, 0);
        cameraProp.add(lens);
        const strobe = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.6, 2.2), new THREE.MeshBasicMaterial({ color: 0xffffff }));
        strobe.position.set(1.2, 2.5, 0);
        cameraProp.add(strobe);
        flashBulb = strobe;
        cameraProp.position.set(6.4, 11.4, 0);
        body.add(cameraProp);
      }
      return {
        root, body,
        leftLeg: lLeg.hip, rightLeg: rLeg.hip, leftKnee: lLeg.knee, rightKnee: rLeg.knee,
        leftArm: lArm.shoulder, rightArm: rArm.shoulder, leftElbow: lArm.elbow, rightElbow: rArm.elbow,
        head, popper, cameraProp, flashBulb, crownRing, crownMat,
        mats: { suitMat, pantsMat, accentMat, panelMat, helmMat, browMat, visorMat, crestMat },
        _driverSig: '',
      };
    }

    _applySlotDriverAppearance(actor, paintKey, driverMeta = null) {
      if (!actor || !actor.mats) return;
      const pk = String(paintKey || 'blue').toLowerCase();
      if (pk === 'red') {
        this._applyDriverAppearance(actor, null, true);
        return;
      }
      if (pk === 'blue' && driverMeta) {
        this._applyDriverAppearance(actor, driverMeta, false);
        return;
      }
      const m = actor.mats;
      const sig = `slot_${pk}`;
      if (actor._driverSig === sig) return;
      actor._driverSig = sig;
      const presets = {
        blue: { suit: 0x1b6ef3, pants: 0x0a2559, accent: 0x38bdf8, panel: 0xf0f7ff, helm: 0x14387a, brow: 0x93c5fd, visor: 0x00d8f5, crest: 0x38bdf8 },
        cyan: { suit: 0x0891b2, pants: 0x083344, accent: 0x22d3ee, panel: 0xecfeff, helm: 0x155e75, brow: 0xa5f3fc, visor: 0x38f2ff, crest: 0x22d3ee },
        green: { suit: 0x16a34a, pants: 0x052e16, accent: 0x4ade80, panel: 0xf0fdf4, helm: 0x14532d, brow: 0xbbf7d0, visor: 0x4ade80, crest: 0x4ade80 },
        orange: { suit: 0xea580c, pants: 0x431407, accent: 0xff9f1c, panel: 0xfff7ed, helm: 0x7c2d12, brow: 0xfed7aa, visor: 0xff9f1c, crest: 0xff9f1c },
        yellow: { suit: 0xca8a04, pants: 0x2e1a03, accent: 0xfde047, panel: 0xfefce8, helm: 0x713f12, brow: 0xfef08a, visor: 0xfacc15, crest: 0xfde047 },
      };
      const pal = presets[pk] || presets.blue;
      if (m.suitMat) m.suitMat.color.setHex(pal.suit);
      if (m.pantsMat) m.pantsMat.color.setHex(pal.pants);
      if (m.accentMat) m.accentMat.color.setHex(pal.accent);
      if (m.panelMat) m.panelMat.color.setHex(pal.panel);
      if (m.helmMat) m.helmMat.color.setHex(pal.helm);
      if (m.browMat) m.browMat.color.setHex(pal.brow);
      if (m.visorMat) {
        m.visorMat.color.setHex(0x090c14);
        if (m.visorMat.emissive) {
          m.visorMat.emissive.setHex(pal.visor);
          m.visorMat.emissiveIntensity = 0.28;
        }
      }
      if (m.crestMat) m.crestMat.color.setHex(pal.crest);
      if (actor.crownRing) actor.crownRing.visible = false;
    }

    _ensureCutsceneActors() {
      if (this.cutsceneActors) return this.cutsceneActors;
      this.cutsceneActors = {
        blue: this._buildCharacter3D('blue'),
        cyan: this._buildCharacter3D('blue'),
        red: this._buildCharacter3D('red'),
        orange: this._buildCharacter3D('red'),
        ref: this._buildCharacter3D('ref'),
        cam: this._buildCharacter3D('cam'),
      };
      this.cutsceneGroup.add(this.cutsceneActors.blue.root);
      this.cutsceneGroup.add(this.cutsceneActors.cyan.root);
      this.cutsceneGroup.add(this.cutsceneActors.red.root);
      this.cutsceneGroup.add(this.cutsceneActors.orange.root);
      this.cutsceneGroup.add(this.cutsceneActors.ref.root);
      this.cutsceneGroup.add(this.cutsceneActors.cam.root);
      this._initVictoryFxPool();
      return this.cutsceneActors;
    }

    _initVictoryFxPool() {
      const THREE = this.THREE;
      if (this.victoryConfettiPool && this.victoryConfettiPool.length > 0) return;
      this.victoryConfettiPool = [];
      const geo = new THREE.PlaneGeometry(3.2, 1.5);
      const colors = [0xffb703, 0x00e5ff, 0xff2a55, 0xffffff, 0x34d399, 0xa855f7];
      for (let i = 0; i < 36; i++) {
        const mat = new THREE.MeshBasicMaterial({ color: colors[i % colors.length], side: THREE.DoubleSide, transparent: true, opacity: 0.95 });
        const m = new THREE.Mesh(geo, mat);
        m.visible = false;
        this.victoryGroup.add(m);
        this.victoryConfettiPool.push({ mesh: m, mat, active: false, age: 0, ttl: 1.9, vx: 0, vy: 0, vz: 0, rx: 0, ry: 0 });
      }
      if (this.sharedTex && this.sharedTex.rocketGlow) {
        const fm = new THREE.SpriteMaterial({ map: this.sharedTex.rocketGlow, color: 0xffffff, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
        this._victoryFlashSprite = new THREE.Sprite(fm);
        this._victoryFlashSprite.visible = false;
        this.victoryGroup.add(this._victoryFlashSprite);
      }
    }

    _spawnVictoryConfetti3D(wx, wz, wy = 24) {
      for (let i = 0; i < this.victoryConfettiPool.length; i++) {
        const c = this.victoryConfettiPool[i];
        const a = (i / this.victoryConfettiPool.length) * Math.PI * 2 + (hash2(i, 1, 141) - 0.5) * 0.45;
        const spd = 45 + hash2(i, 2, 141) * 115;
        c.active = true; c.age = 0; c.ttl = 1.45 + hash2(i, 3, 141) * 0.75;
        c.vx = Math.cos(a) * spd; c.vz = Math.sin(a) * spd; c.vy = 115 + hash2(i, 4, 141) * 110;
        c.rx = (hash2(i, 5, 141) - 0.5) * 14; c.ry = (hash2(i, 6, 141) - 0.5) * 14;
        c.mesh.position.set(wx, wy, wz);
        c.mesh.visible = true;
      }
    }

    _resetActorPose(a) {
      if (!a) return;
      a.root.scale.set(1, 1, 1);
      a.body.position.y = 10.6;
      a.body.rotation.set(0, 0, 0);
      a.leftLeg.rotation.set(0, 0, 0);
      a.rightLeg.rotation.set(0, 0, 0);
      if (a.leftKnee) a.leftKnee.rotation.set(0, 0, 0);
      if (a.rightKnee) a.rightKnee.rotation.set(0, 0, 0);
      a.leftArm.rotation.set(0, 0, 0);
      a.rightArm.rotation.set(0, 0, 0);
      if (a.leftElbow) a.leftElbow.rotation.set(0, 0, 0);
      if (a.rightElbow) a.rightElbow.rotation.set(0, 0, 0);
      a.head.rotation.set(0, 0, 0);
      if (a.popper) a.popper.visible = false;
    }

    renderVictory(_game, _vw, _vh, _dt, _vicState) {
      // Disabled: original pre-3D intro/handshake and live 3D victory lap are used instead of 3D character cutscenes
      if (this.victoryGroup) this.victoryGroup.visible = false;
      if (this.cutsceneGroup) this.cutsceneGroup.visible = false;
      return { ok: false, flashAlpha: 0 };
    }

    _renderVictory3DDisabled(game, vw, vh, dt, vicState) {
      if (!this.available || !game || !game.arena || !game.arena.bounds || !vicState) return { ok: false, flashAlpha: 0 };
      const THREE = this.THREE;
      const safeDt = clamp(dt || 0.016, 0.001, 0.05);
      const b = game.arena.bounds;
      this.lastBounds = b;
      if (this.vw !== vw || this.vh !== vh) this.handleResize(vw, vh);

      const bKey = `${Math.round(b.width)}x${Math.round(b.height)}`;
      const resolvedMapId = resolveMapId(game.arena.mapId);
      if (this.currentMapId !== resolvedMapId || this.currentBoundsKey !== bKey) {
        this._rebuildArena(game.arena);
      }

      // Live volcanic lava basin behind hero celebration
      const dShape = (game.arena.mapConfig && game.arena.mapConfig.dangerShape) || 'rect';
      this._ensureDangerZone(dShape, false);
      const rawDSize = game.dangerBox ? game.dangerBox.size : 100;
      const dSize = Number.isFinite(rawDSize) ? clamp(rawDSize, 4, 1600) : 100;
      this.dangerGroup.scale.set(dSize, 1, dSize);
      const elapsed = Math.max(0, vicState.elapsed || 0);
      const isRoundHandshake = !vicState.isMatchEnd;
      const dur = isRoundHandshake
        ? Math.max(0.8, vicState.duration || 1.5)
        : Math.max(4.0, vicState.duration || 5.8);
      const tNorm = clamp(elapsed / dur, 0, 1);
      if (this.dangerBadge) this.dangerBadge.visible = false;
      if (this.dangerTopTex) { this.dangerTopTex.offset.x = (elapsed * 0.035) % 1; this.dangerTopTex.offset.y = (elapsed * 0.025) % 1; }
      if (this.lavaFallTex) this.lavaFallTex.offset.y = (elapsed * 0.92) % 1;

      // Hide combat pools
      for (const p of this.pickupPool) p.group.visible = false;
      for (const r of this.rocketPool) { r.group.visible = false; if (r.ribbonMesh) r.ribbonMesh.visible = false; }
      for (const m of this.bombPool) m.group.visible = false;
      for (const e of this.empPool) e.mesh.visible = false;
      for (const o of this.oilPool) o.group.visible = false;
      for (const br of this.burstPool) br.mesh.visible = false;
      for (const fx of this.fxPool) fx.mesh.visible = false;
      for (const tr of Object.values(this.trails || {})) { tr.mesh.visible = false; tr.coreLine.visible = false; }

      const winSlot = vicState.winner === 'red' ? 'red' : 'blue';
      const loseSlot = winSlot === 'blue' ? 'red' : 'blue';
      const winCar = winSlot === 'blue' ? game.blueCar : game.redCar;
      const loseCar = loseSlot === 'blue' ? game.blueCar : game.redCar;
      const getSpec = typeof this.opts.getKart3DSpec === 'function' ? this.opts.getKart3DSpec : (id) => ({ id });

      const winKm = this._ensureKart(winSlot, winCar && winCar.kartId, getSpec(winCar && winCar.kartId));
      const loseKm = this._ensureKart(loseSlot, loseCar && loseCar.kartId, getSpec(loseCar && loseCar.kartId));
      const ss = (v) => { const c = clamp(v, 0, 1); return c * c * (3 - 2 * c); };

      // Move shared actors cleanly into victoryGroup while visible & apply live equipped driver appearance
      const actors = this._ensureCutsceneActors();
      const blueDriverMeta = this._getDriverMeta(game.blueCar && game.blueCar.driverId || game.equippedDriverId);
      this._applyDriverAppearance(actors.blue, blueDriverMeta, false);
      this._applyDriverAppearance(actors.red, null, true);
      this._applyDriverToKart(this._ensureKart('blue', game.blueCar && game.blueCar.kartId, getSpec(game.blueCar && game.blueCar.kartId)), blueDriverMeta, false);
      this._applyDriverToKart(this._ensureKart('red', game.redCar && game.redCar.kartId, getSpec(game.redCar && game.redCar.kartId)), null, true);
      this._updateCornerTorches(game, elapsed, isRoundHandshake ? 1.25 : 2.0);
      this.cutsceneGroup.visible = false;
      this.victoryGroup.visible = true;
      for (const k of ['blue', 'red', 'ref', 'cam']) {
        if (actors[k].root.parent !== this.victoryGroup) this.victoryGroup.add(actors[k].root);
        this._resetActorPose(actors[k]);
        actors[k].root.visible = false;
      }

      // Brief ~2.4s non-final round end: Top-view stadium/crowd + Referee whistle shot -> quick BLUE & RED handshake
      // (doors closed, NO exit, NO celebrate emote, NO popper/confetti/flash/cam)
      if (isRoundHandshake) {
        this._victoryConfettiFired = false;
        for (const c of this.victoryConfettiPool || []) { c.active = false; c.mesh.visible = false; }
        if (this._victoryFlashSprite) this._victoryFlashSprite.visible = false;

        // Place handshake on solid open floor outside the expanding lava pit & inside perimeter walls
        const pitClear = dSize * 0.5 + 48;
        const maxX = Math.max(40, b.width * 0.34);
        const maxZ = Math.max(40, b.height * 0.30);
        let hx = clamp((winCar ? winCar.x : b.centerX) - b.centerX, -maxX, maxX);
        let hz = clamp((winCar ? winCar.y : b.centerY) - b.centerY, -maxZ, maxZ);
        if (Math.abs(hx) < pitClear && Math.abs(hz) < pitClear) {
          const ang = (Math.abs(hx) + Math.abs(hz) > 1) ? Math.atan2(hz, hx) : Math.PI * 0.5;
          const pushX = Math.cos(ang) * (pitClear + 14);
          const pushZ = Math.sin(ang) * (pitClear + 14);
          if (Math.abs(pushX) <= maxX && Math.abs(pushZ) <= maxZ) {
            hx = pushX; hz = pushZ;
          } else {
            hx = 0; hz = clamp(pitClear, -maxZ, maxZ);
          }
        }

        // Park both karts behind the drivers with doors/canopies shut & helmets stowed
        const blueKm = this._ensureKart('blue', game.blueCar && game.blueCar.kartId, getSpec(game.blueCar && game.blueCar.kartId));
        const redKm = this._ensureKart('red', game.redCar && game.redCar.kartId, getSpec(game.redCar && game.redCar.kartId));
        for (const [km, px, pz, headingRad] of [[blueKm, clamp(hx - 48, -b.width * 0.42, b.width * 0.42), clamp(hz - 24, -b.height * 0.40, b.height * 0.40), 0.28], [redKm, clamp(hx + 48, -b.width * 0.42, b.width * 0.42), clamp(hz - 24, -b.height * 0.40, b.height * 0.40), Math.PI - 0.28]]) {
          km.group.visible = true;
          km.group.position.set(px, 0, pz);
          km.group.rotation.y = -headingRad;
          km.bodyGroup.rotation.x = 0; km.bodyGroup.position.y = 0;
          if (km.helmetGroup) km.helmetGroup.visible = false;
          if (km.canopyPivot) km.canopyPivot.rotation.x = 0;
          if (km.doorLeftPivot) km.doorLeftPivot.rotation.y = 0;
          if (km.doorRightPivot) km.doorRightPivot.rotation.y = 0;
          if (km.shieldGroup) km.shieldGroup.visible = false;
          if (km.stunRing) km.stunRing.visible = false;
          if (km.skidArc) km.skidArc.visible = false;
          for (const fl of km.flames || []) { fl.mesh.scale.set(0.45, 1, 1); fl.mat.opacity = 0.4; }
        }
        for (const cl of this.ghostClones.blue || []) cl.group.visible = false;
        for (const cl of this.ghostClones.red || []) cl.group.visible = false;

        const hs = this._getHandshakeSpec();
        const refSplit = Math.min(1.05, dur * 0.44);
        const inRefTop = elapsed < refSplit;

        // Referee stands behind midpoint blowing whistle during Phase 1, then lowers arm to observe handshake
        actors.ref.root.visible = true;
        actors.ref.root.position.set(hx, 0, clamp(hz - 22, -b.height * 0.36, b.height * 0.36));
        actors.ref.root.rotation.y = -Math.PI * 0.5;
        if (actors.ref.popper) actors.ref.popper.visible = false;
        if (inRefTop) {
          const whU = ss(clamp(elapsed / 0.24, 0, 1));
          actors.ref.leftArm.rotation.z = 1.25 * whU;
          if (actors.ref.leftElbow) actors.ref.leftElbow.rotation.z = 1.4 * whU;
          actors.ref.rightArm.rotation.z = 1.45 * whU + Math.sin(elapsed * 16) * 0.14;
        } else {
          actors.ref.leftArm.rotation.z = 0.12;
          actors.ref.rightArm.rotation.z = 0.18;
        }

        // Exact palm-contact handshake pose between BLUE and RED articulated drivers
        const hsElapsed = Math.max(0, elapsed - refSplit * 0.85);
        const walkU = ss(clamp(hsElapsed / 0.30, 0, 1));
        const releaseU = ss(clamp((elapsed - Math.max(refSplit + 0.45, dur - 0.22)) / 0.22, 0, 1));
        const hsU = inRefTop ? 0 : walkU * (1 - releaseU * 0.30);
        const shaking = !inRefTop && hsElapsed >= 0.30 && elapsed < Math.max(refSplit + 0.45, dur - 0.18);
        const hsWave = shaking ? Math.sin((hsElapsed - 0.30) * 19) * 0.22 : 0;
        const nod = shaking ? Math.sin((hsElapsed - 0.30) * 10) * 0.14 : 0;
        const stride = (!inRefTop && walkU < 0.96) ? Math.sin(elapsed * 18) * 0.48 * (1 - walkU) : 0;

        for (const [slot, dirX, faceYaw] of [['blue', -1, 0], ['red', 1, Math.PI]]) {
          const a = actors[slot];
          a.root.visible = true;
          a.root.position.set(hx + dirX * lerp(hs.halfSepX + 7.5, hs.halfSepX, inRefTop ? 0 : walkU), 0, hz + dirX * hs.sideOffsetZ * hsU);
          a.root.rotation.y = faceYaw;
          a.body.rotation.z = -hs.lean * hsU;
          a.leftLeg.rotation.z = stride; a.rightLeg.rotation.z = -stride;
          if (a.leftKnee) a.leftKnee.rotation.z = -Math.max(0, stride) * 0.65;
          if (a.rightKnee) a.rightKnee.rotation.z = -Math.max(0, -stride) * 0.65;
          a.leftArm.rotation.z = -stride * 0.5;
          a.rightArm.rotation.set(-hs.armInward * hsU, 0, hs.shAng * hsU);
          if (a.rightElbow) a.rightElbow.rotation.z = hs.elAng * hsU + hsWave;
          a.head.rotation.z = nod;
        }

        // Phase 1: Overhead stadium/crowd + referee whistle shot -> Phase 2: Smooth swoop to 3/4 handshake -> preserve user's selected cameraMode
        const tPos = this._scratchPos || (this._scratchPos = new THREE.Vector3());
        const tLook = this._scratchLook || (this._scratchLook = new THREE.Vector3());
        let tFov = 50;
        if (inRefTop) {
          const sweepU = ss(elapsed / Math.max(0.1, refSplit));
          const ang = lerp(-0.18, 0.18, sweepU);
          tPos.set(Math.sin(ang) * 90 + hx * 0.25, lerp(540, 440, sweepU), Math.max(b.height * 0.26, 210));
          tLook.set(hx * 0.45, 16, hz * 0.45);
          tFov = 52;
        } else {
          const orbit = Math.sin(clamp((elapsed - refSplit) / Math.max(0.2, dur - refSplit), 0, 1) * Math.PI) * 0.18 - 0.09;
          const dist = lerp(82, 68, walkU) + releaseU * 14;
          tPos.set(hx + Math.sin(orbit) * dist, 34, hz + Math.cos(orbit) * dist);
          tLook.set(hx, 18.5, hz - 6);
          tFov = 48;
        }
        if (!this.camState.initialized) {
          this.camState.pos.copy(tPos); this.camState.look.copy(tLook); this.camState.fov = tFov;
          this.camState.initialized = true;
        } else {
          const a = elapsed < 0.08 ? 0.58 : (1 - Math.exp((inRefTop ? -7.5 : -8.5) * safeDt));
          this.camState.pos.lerp(tPos, a); this.camState.look.lerp(tLook, a); this.camState.fov = lerp(this.camState.fov, tFov, a);
        }
        this.camState.mode = game.cameraMode || 'chase';
        this.camState.settleTimer = 0.55;
        this.camera.position.copy(this.camState.pos);
        this.camera.lookAt(this.camState.look);
        if (Math.abs(this.camera.fov - this.camState.fov) > 0.05) {
          this.camera.fov = this.camState.fov;
          this.camera.updateProjectionMatrix();
        }
        this.renderer.render(this.scene, this.camera);
        return { ok: true, flashAlpha: 0 };
      }

      const wx = clamp((winCar ? winCar.x : b.centerX) - b.centerX, -b.width * 0.36, b.width * 0.36);
      const wz = clamp((winCar ? winCar.y : b.centerY) - b.centerY, -b.height * 0.34, b.height * 0.34);
      const heading = winCar && Number.isFinite(winCar.headingAngle) ? winCar.headingAngle : -Math.PI * 0.5;
      const fwdX = Math.cos(heading), fwdZ = Math.sin(heading);
      // Pick side pointing toward arena center so actors never step past perimeter wall
      const pX = -fwdZ, pZ = fwdX;
      const sideSign = ((wx + pX * 40) * (wx + pX * 40) + (wz + pZ * 40) * (wz + pZ * 40)) <= ((wx - pX * 40) * (wx - pX * 40) + (wz - pZ * 40) * (wz - pZ * 40)) ? 1 : -1;
      const sX = pX * sideSign, sZ = pZ * sideSign;

      winKm.group.visible = true;
      winKm.group.position.set(wx, 0, wz);
      winKm.group.rotation.y = -heading;
      winKm.bodyGroup.rotation.x = 0; winKm.bodyGroup.position.y = 0;
      if (winKm.shieldGroup) winKm.shieldGroup.visible = false;
      if (winKm.stunRing) winKm.stunRing.visible = false;
      if (winKm.skidArc) winKm.skidArc.visible = false;
      for (const fl of winKm.flames || []) { fl.mesh.scale.set(0.55, 1, 1); fl.mat.opacity = 0.52; }
      for (const cl of this.ghostClones[winSlot] || []) cl.group.visible = false;
      loseKm.group.visible = false;
      for (const cl of this.ghostClones[loseSlot] || []) cl.group.visible = false;

      const winActor = actors[winSlot];
      const loseActor = actors[loseSlot];
      const refActor = actors.ref;
      const camActor = actors.cam;

      // Hero stage coordinates beside the winning kart (door hinge matches local sideSign)
      const hs = this._getHandshakeSpec();
      const winDoor = sideSign > 0 ? winKm.doorRightPivot : winKm.doorLeftPivot;
      const winDoorSign = sideSign > 0 ? 1 : -1;
      const otherDoor = sideSign > 0 ? winKm.doorLeftPivot : winKm.doorRightPivot;
      if (otherDoor) otherDoor.rotation.y = 0;

      const standX = wx + sX * 26, standZ = wz + sZ * 26;
      const refX = standX + fwdX * 22 + sX * 14, refZ = standZ + fwdZ * 22 + sZ * 14;
      const camPosX = standX + fwdX * 44 + sX * 42, camPosZ = standZ + fwdZ * 44 + sZ * 42;
      // Shared grip point computed strictly from articulated arm/forearm reach (ZERO gap)
      const gripX = standX + fwdX * hs.halfSepX;
      const gripZ = standZ + fwdZ * hs.halfSepX;
      const oppTargetX = gripX + fwdX * hs.halfSepX - sX * hs.sideOffsetZ;
      const oppTargetZ = gripZ + fwdZ * hs.halfSepX - sZ * hs.sideOffsetZ;
      const oppStartX = oppTargetX + fwdX * 44 + sX * 16, oppStartZ = oppTargetZ + fwdZ * 44 + sZ * 16;
      const heroLookYaw = -Math.atan2(camPosZ - standZ, camPosX - standX);

      // 5-Beat Choreographed Pacing (~5.8s total)
      const beat1End = 1.15;
      const beat2End = 2.25;
      const beat3End = 3.35;
      const beat4End = 4.45;
      const popTime = 2.55;
      const flashTime = 3.75;

      let flashAlpha = 0;
      if (elapsed < 0.1) this._victoryConfettiFired = false;

      if (elapsed < beat1End) {
        // Beat 1: Side door swings open + hinged canopy lifts -> driver crouches/steps out beside kart
        const openU = ss(clamp(elapsed / 0.38, 0, 1));
        if (winKm.canopyPivot) winKm.canopyPivot.rotation.x = -1.18 * openU;
        if (winDoor) winDoor.rotation.y = winDoorSign * 1.08 * openU;
        if (winKm.helmetGroup) winKm.helmetGroup.visible = elapsed < 0.32;
        const stepU = ss(clamp((elapsed - 0.28) / (beat1End - 0.28), 0, 1));
        winActor.root.visible = stepU > 0.05;
        winActor.root.position.set(lerp(wx, standX, stepU), 0, lerp(wz, standZ, stepU));
        winActor.root.rotation.y = lerp(-heading, heroLookYaw, stepU);
        winActor.body.position.y = lerp(8.0, 10.6, stepU) + Math.sin(stepU * Math.PI) * 2.2;
        winActor.body.rotation.z = -0.22 * (1 - stepU);
        const sc = lerp(0.76, 1.0, stepU);
        winActor.root.scale.set(sc, sc, sc);
        winActor.leftLeg.rotation.z = Math.sin(stepU * Math.PI) * 0.48;
        winActor.rightLeg.rotation.z = -Math.sin(stepU * Math.PI) * 0.48;
        if (winActor.leftKnee) winActor.leftKnee.rotation.z = -Math.abs(Math.sin(stepU * Math.PI)) * 0.55;
        if (winActor.rightKnee) winActor.rightKnee.rotation.z = -Math.abs(Math.sin(stepU * Math.PI)) * 0.55;
      } else {
        const closeU = ss(clamp((elapsed - beat1End) / 0.36, 0, 1));
        if (winKm.canopyPivot) winKm.canopyPivot.rotation.x = -1.18 * (1 - closeU);
        if (winDoor) winDoor.rotation.y = winDoorSign * 1.08 * (1 - closeU);
        if (winKm.helmetGroup) winKm.helmetGroup.visible = false;
        winActor.root.visible = true;
        winActor.root.position.set(standX, 0, standZ);
        winActor.root.rotation.y = heroLookYaw;
      }

      if (elapsed >= beat1End && elapsed < beat2End) {
        // Beat 2: Celebratory arcade arms-up fist-pump & bounce emote (bent elbows/knees)
        const bounce = Math.abs(Math.sin((elapsed - beat1End) * 9.5)) * 4.0;
        const pump = Math.sin((elapsed - beat1End) * 14) * 0.32;
        winActor.body.position.y = 10.6 + bounce;
        winActor.leftArm.rotation.z = 2.45 + pump;
        winActor.rightArm.rotation.z = 2.45 - pump;
        if (winActor.leftElbow) winActor.leftElbow.rotation.z = 0.55;
        if (winActor.rightElbow) winActor.rightElbow.rotation.z = 0.55;
        winActor.head.rotation.z = Math.sin((elapsed - beat1End) * 9) * 0.14;
      } else if (elapsed >= beat2End && elapsed < beat4End) {
        const cheer = Math.sin(elapsed * 8) * 0.14;
        winActor.body.position.y = 10.6 + Math.abs(Math.sin(elapsed * 5)) * 1.4;
        winActor.leftArm.rotation.z = 2.3 + cheer;
        winActor.rightArm.rotation.z = 2.3 - cheer;
        if (winActor.leftElbow) winActor.leftElbow.rotation.z = 0.45;
        if (winActor.rightElbow) winActor.rightElbow.rotation.z = 0.45;
      }

      // Beat 3: Referee walks/slides in & pops party popper -> capped 36-piece 3D confetti burst
      if (elapsed >= beat2End) {
        const refInU = ss(clamp((elapsed - beat2End) / 0.38, 0, 1));
        const rStartX = refX + fwdX * 42 + sX * 26, rStartZ = refZ + fwdZ * 42 + sZ * 26;
        refActor.root.visible = true;
        refActor.root.position.set(lerp(rStartX, refX, refInU), 0, lerp(rStartZ, refZ, refInU));
        refActor.root.rotation.y = -Math.atan2(standZ - refZ, standX - refX);
        const stride = refInU < 0.96 ? Math.sin(elapsed * 20) * 0.52 : 0;
        refActor.leftLeg.rotation.z = stride; refActor.rightLeg.rotation.z = -stride;
        if (refActor.leftKnee) refActor.leftKnee.rotation.z = -Math.max(0, stride) * 0.65;
        if (refActor.rightKnee) refActor.rightKnee.rotation.z = -Math.max(0, -stride) * 0.65;
        if (refActor.popper) refActor.popper.visible = elapsed < beat4End;
        const aimU = ss(clamp((elapsed - (beat2End + 0.25)) / 0.22, 0, 1));
        const recoil = elapsed >= popTime && elapsed < popTime + 0.22 ? Math.sin(((elapsed - popTime) / 0.22) * Math.PI) * 0.40 : 0;
        refActor.rightArm.rotation.z = 1.15 * aimU + recoil;
        if (refActor.rightElbow) refActor.rightElbow.rotation.z = 0.42 * aimU;
        if (elapsed >= popTime && !this._victoryConfettiFired) {
          this._victoryConfettiFired = true;
          this._spawnVictoryConfetti3D(refX, refZ, 26);
        }
      }

      // Animate capped 3D confetti/streamer burst (FPS-safe)
      for (const c of this.victoryConfettiPool || []) {
        if (!c.active) continue;
        c.age += safeDt;
        if (c.age >= c.ttl) { c.active = false; c.mesh.visible = false; continue; }
        c.vy -= 180 * safeDt;
        c.mesh.position.x += c.vx * safeDt;
        c.mesh.position.y = Math.max(0.8, c.mesh.position.y + c.vy * safeDt);
        c.mesh.position.z += c.vz * safeDt;
        c.mesh.rotation.x += c.rx * safeDt;
        c.mesh.rotation.y += c.ry * safeDt;
        c.mat.opacity = clamp((1 - c.age / c.ttl) * 1.15, 0, 0.95);
      }

      // Beat 4: 3D Cameraman frames winner/referee & fires crisp clamped camera-flash pulse
      if (elapsed >= beat3End) {
        const camInU = ss(clamp((elapsed - beat3End) / 0.36, 0, 1));
        const cStartX = camPosX + fwdX * 36 + sX * 26, cStartZ = camPosZ + fwdZ * 36 + sZ * 26;
        camActor.root.visible = true;
        camActor.root.position.set(lerp(cStartX, camPosX, camInU), 0, lerp(cStartZ, camPosZ, camInU));
        camActor.root.rotation.y = -Math.atan2(standZ - camPosZ, standX - camPosX);
        const fAge = elapsed - flashTime;
        if (fAge >= 0 && fAge < 0.32) {
          const fu = 1 - fAge / 0.32;
          flashAlpha = fu * fu * 0.38; // brief clamped brightness
          if (this._victoryFlashSprite) {
            this._victoryFlashSprite.visible = true;
            this._victoryFlashSprite.position.set(camPosX + (standX - camPosX) * 0.16, 24, camPosZ + (standZ - camPosZ) * 0.16);
            this._victoryFlashSprite.scale.set(22 + (1 - fu) * 24, 22 + (1 - fu) * 24, 1);
            this._victoryFlashSprite.material.opacity = clamp(fu * 0.92, 0, 0.92);
          }
        } else if (this._victoryFlashSprite) {
          this._victoryFlashSprite.visible = false;
        }
      } else if (this._victoryFlashSprite) {
        this._victoryFlashSprite.visible = false;
      }

      // Beat 5: Opposing driver steps inward & meets winner at exact shared palm grip point (ZERO gap)
      if (elapsed >= beat4End) {
        const walkU = ss(clamp((elapsed - beat4End) / 0.52, 0, 1));
        const hsU = ss(clamp((elapsed - (beat4End + 0.40)) / 0.24, 0, 1));
        const hsWave = elapsed >= beat4End + 0.56 ? Math.sin((elapsed - (beat4End + 0.56)) * 18) * 0.22 : 0;
        const nod = elapsed >= beat4End + 0.56 ? Math.sin((elapsed - (beat4End + 0.56)) * 10) * 0.14 : 0;

        loseActor.root.visible = true;
        loseActor.root.position.set(lerp(oppStartX, oppTargetX, walkU), 0, lerp(oppStartZ, oppTargetZ, walkU));
        winActor.root.position.set(standX + sX * hs.sideOffsetZ * hsU * 0.5, 0, standZ + sZ * hs.sideOffsetZ * hsU * 0.5);
        const faceOppYaw = -heading;
        winActor.root.rotation.y = faceOppYaw;
        loseActor.root.rotation.y = faceOppYaw + Math.PI;
        const stride = walkU < 0.95 ? Math.sin(elapsed * 18) * 0.55 : 0;
        loseActor.leftLeg.rotation.z = stride; loseActor.rightLeg.rotation.z = -stride;
        if (loseActor.leftKnee) loseActor.leftKnee.rotation.z = -Math.max(0, stride) * 0.65;
        if (loseActor.rightKnee) loseActor.rightKnee.rotation.z = -Math.max(0, -stride) * 0.65;
        // Lean slightly forward & clasp right palms together at exact reach
        winActor.body.rotation.z = -hs.lean * hsU;
        loseActor.body.rotation.z = -hs.lean * hsU;
        winActor.rightArm.rotation.set(-hs.armInward * hsU, 0, hs.shAng * hsU);
        loseActor.rightArm.rotation.set(-hs.armInward * hsU, 0, lerp(-stride * 0.6, hs.shAng, hsU));
        if (winActor.rightElbow) winActor.rightElbow.rotation.z = hs.elAng * hsU + hsWave;
        if (loseActor.rightElbow) loseActor.rightElbow.rotation.z = hs.elAng * hsU + hsWave;
        winActor.leftArm.rotation.z = 0.15;
        winActor.head.rotation.z = nod;
        loseActor.head.rotation.z = nod;
      }

      // Tight punchy CHASE hero camera across all 5 beats
      const tPos = this._scratchPos || (this._scratchPos = new THREE.Vector3());
      const tLook = this._scratchLook || (this._scratchLook = new THREE.Vector3());
      let tFov = 48;
      if (elapsed < beat2End) {
        tPos.set(standX + sX * 68 - fwdX * 52, 42, standZ + sZ * 68 - fwdZ * 52);
        tLook.set(lerp(wx, standX, 0.72), 18, lerp(wz, standZ, 0.72));
      } else if (elapsed < beat3End) {
        tPos.set(standX + sX * 82 - fwdX * 36, 44, standZ + sZ * 82 - fwdZ * 36);
        tLook.set(lerp(standX, refX, 0.45), 20, lerp(standZ, refZ, 0.45));
      } else if (elapsed < beat4End) {
        tPos.set(standX + sX * 92 + fwdX * 14, 42, standZ + sZ * 92 + fwdZ * 14);
        tLook.set(lerp(standX, refX, 0.35), 20, lerp(standZ, refZ, 0.35));
      } else {
        const pull = ss(clamp((tNorm - 0.85) / 0.15, 0, 1));
        tPos.set(standX + sX * lerp(78, 96, pull) - fwdX * lerp(40, 56, pull), lerp(36, 52, pull), standZ + sZ * lerp(78, 96, pull) - fwdZ * lerp(40, 56, pull));
        tLook.set(lerp(standX, oppTargetX, 0.45), 20, lerp(standZ, oppTargetZ, 0.45));
        tFov = lerp(47, 50, pull);
      }

      if (!this.camState.initialized) {
        this.camState.pos.copy(tPos); this.camState.look.copy(tLook); this.camState.fov = tFov;
        this.camState.initialized = true;
      } else {
        const a = 1 - Math.exp(-6.5 * safeDt);
        this.camState.pos.lerp(tPos, a); this.camState.look.lerp(tLook, a); this.camState.fov = lerp(this.camState.fov, tFov, a);
      }
      this.camState.mode = 'chase';
      this.camState.settleTimer = 0.5;
      this.camera.position.copy(this.camState.pos);
      this.camera.lookAt(this.camState.look);
      if (Math.abs(this.camera.fov - this.camState.fov) > 0.05) {
        this.camera.fov = this.camState.fov;
        this.camera.updateProjectionMatrix();
      }
      this.renderer.render(this.scene, this.camera);
      return { ok: true, flashAlpha };
    }

    renderCutscene(game, vw, vh, dt, cutState) {
      // Keep 1V1 / AI / Local 2P pre-3D intro completely intact; render 3D 4-slot split screen & ceremony for 4P modes (2V2 & FFA)
      if (!game || typeof game.isMultiOnlineMode !== 'function' || !game.isMultiOnlineMode()) {
        if (this.cutsceneGroup) this.cutsceneGroup.visible = false;
        if (this.victoryGroup) this.victoryGroup.visible = false;
        return false;
      }
      return this._renderMulti4PCutscene(game, vw, vh, dt, cutState);
    }

    _computeMultiCeremonyLayout(game, b, dSize) {
      const hs = this._getHandshakeSpec();
      const mode = (game && game.onlineMatchMode === '2v2') ? '2v2' : 'ffa';
      const activeSlots = (game && typeof game.getActiveSlots === 'function')
        ? game.getActiveSlots()
        : ALL_KART_SLOTS.slice();
      const activeSet = new Set(activeSlots);
      // Fixed clear anchor for Referee in the open north apron (clear of both north wall and center danger pit)
      const zRef = clamp(-dSize * 0.5 - 86, -b.height * 0.36, -86);
      const zMeet = zRef + 28;
      const zGate = -b.height * 0.44;
      const slots = {};

      if (mode === '2v2') {
        const blueActive = ['blue', 'cyan'].filter((s) => activeSet.has(s));
        const redActive = ['red', 'orange'].filter((s) => activeSet.has(s));
        const blueRep = blueActive[0] || 'blue';
        const blueFlank = blueActive[1] || (blueRep === 'blue' ? 'cyan' : 'blue');
        const redRep = redActive[0] || 'red';
        const redFlank = redActive[1] || (redRep === 'red' ? 'orange' : 'red');

        slots[blueRep] = {
          active: activeSet.has(blueRep),
          role: 'rep',
          side: 'left',
          gateX: -24, gateZ: zGate,
          standbyX: -38, standbyZ: zMeet - 4,
          meetX: -hs.halfSepX, meetZ: zMeet - hs.sideOffsetZ,
          faceYaw: 0,
          standbyYaw: -0.15,
        };
        slots[blueFlank] = {
          active: activeSet.has(blueFlank),
          role: 'flank',
          side: 'left',
          gateX: -54, gateZ: zGate - 10,
          standbyX: -66, standbyZ: zRef + 8,
          meetX: -66, meetZ: zRef + 8,
          faceYaw: -0.38,
          standbyYaw: -0.38,
        };
        slots[redRep] = {
          active: activeSet.has(redRep),
          role: 'rep',
          side: 'right',
          gateX: 24, gateZ: zGate,
          standbyX: 38, standbyZ: zMeet + 4,
          meetX: hs.halfSepX, meetZ: zMeet + hs.sideOffsetZ,
          faceYaw: Math.PI,
          standbyYaw: Math.PI + 0.15,
        };
        slots[redFlank] = {
          active: activeSet.has(redFlank),
          role: 'flank',
          side: 'right',
          gateX: 54, gateZ: zGate - 10,
          standbyX: 66, standbyZ: zRef + 8,
          meetX: 66, meetZ: zRef + 8,
          faceYaw: Math.PI + 0.38,
          standbyYaw: Math.PI + 0.38,
        };
        return { mode, ref: { x: 0, z: zRef, gateZ: zGate - 8 }, zMeet, hs, slots, pairs: [[blueRep, redRep]] };
      }

      // FFA (SOLO): all 4 players spawn in distinct non-overlapping slots around Referee;
      // Pair 1 shakes cleanly on Side A (front-left) and Pair 2 shakes cleanly on Side B (front-right).
      const pairs = (game && typeof game.getFfaCeremonyPairs === 'function')
        ? game.getFfaCeremonyPairs(activeSlots)
        : (activeSlots.length >= 4
          ? [[activeSlots[0], activeSlots[1]], [activeSlots[2], activeSlots[3]]]
          : activeSlots.length === 3
            ? [[activeSlots[0], activeSlots[1]], [activeSlots[2]]]
            : [[activeSlots[0] || 'blue', activeSlots[1] || 'red']]);

      const pairCenters = pairs.length >= 2 && pairs[1].length >= 2
        ? [{ cx: -54, cz: zMeet + 4 }, { cx: 54, cz: zMeet + 4 }]
        : pairs.length >= 2
          ? [{ cx: -42, cz: zMeet + 4 }, { cx: 46, cz: zMeet + 4 }]
          : [{ cx: 0, cz: zMeet }];

      const standbyXMap = pairs.length >= 2 && pairs[1].length >= 2
        ? [[-82, -28], [28, 82]]
        : pairs.length >= 2
          ? [[-68, -18], [46]]
          : [[-36, 36]];

      for (let pi = 0; pi < pairs.length; pi++) {
        const pair = pairs[pi] || [];
        const center = pairCenters[pi] || { cx: 0, cz: zMeet };
        const sxs = standbyXMap[pi] || [center.cx - 24, center.cx + 24];
        if (pair.length >= 2) {
          const leftSlot = pair[0];
          const rightSlot = pair[1];
          slots[leftSlot] = {
            active: activeSet.has(leftSlot),
            role: 'rep',
            pairIndex: pi,
            side: 'left',
            gateX: sxs[0], gateZ: zGate,
            standbyX: sxs[0], standbyZ: zRef + 4,
            meetX: center.cx - hs.halfSepX, meetZ: center.cz - hs.sideOffsetZ,
            faceYaw: 0,
            standbyYaw: -0.25,
          };
          slots[rightSlot] = {
            active: activeSet.has(rightSlot),
            role: 'rep',
            pairIndex: pi,
            side: 'right',
            gateX: sxs[1], gateZ: zGate,
            standbyX: sxs[1], standbyZ: zRef + 6,
            meetX: center.cx + hs.halfSepX, meetZ: center.cz + hs.sideOffsetZ,
            faceYaw: Math.PI,
            standbyYaw: Math.PI + 0.25,
          };
        } else if (pair.length === 1) {
          const soloSlot = pair[0];
          slots[soloSlot] = {
            active: activeSet.has(soloSlot),
            role: 'flank',
            pairIndex: pi,
            side: 'right',
            gateX: sxs[0], gateZ: zGate,
            standbyX: center.cx, standbyZ: center.cz,
            meetX: center.cx, meetZ: center.cz,
            faceYaw: -Math.PI * 0.5,
            standbyYaw: -Math.PI * 0.5,
          };
        }
      }
      for (const s of ALL_KART_SLOTS) {
        if (!slots[s]) {
          slots[s] = { active: false, role: 'none', gateX: 0, gateZ: zGate, standbyX: 0, standbyZ: zRef, meetX: 0, meetZ: zMeet, faceYaw: 0, standbyYaw: 0 };
        }
      }
      return { mode, ref: { x: 0, z: zRef, gateZ: zGate - 8 }, zMeet, hs, slots, pairs };
    }

    _renderMulti4PCutscene(game, vw, vh, dt, cutState) {
      if (!this.available || !game || !game.arena || !game.arena.bounds || !cutState) return false;
      const THREE = this.THREE;
      const safeDt = clamp(dt || 0.016, 0.001, 0.05);
      const b = game.arena.bounds;
      this.lastBounds = b;
      if (this.vw !== vw || this.vh !== vh) this.handleResize(vw, vh);

      const bKey = `${Math.round(b.width)}x${Math.round(b.height)}`;
      const resolvedMapId = resolveMapId(game.arena.mapId);
      if (this.currentMapId !== resolvedMapId || this.currentBoundsKey !== bKey) {
        this._rebuildArena(game.arena);
      }

      // Live arena hazard basin & crowd atmosphere during 4P intro
      const dShape = (game.arena.mapConfig && game.arena.mapConfig.dangerShape) || 'rect';
      this._ensureDangerZone(dShape, false);
      const rawDSize = game.dangerBox ? game.dangerBox.size : 100;
      const dSize = Number.isFinite(rawDSize) ? clamp(rawDSize, 4, 1600) : 100;
      this.dangerGroup.scale.set(dSize, 1, dSize);
      const time = cutState.elapsed || 0;
      if (this.dangerBadge) this.dangerBadge.visible = false;
      if (this.dangerTopTex) { this.dangerTopTex.offset.x = (time * 0.035) % 1; this.dangerTopTex.offset.y = (time * 0.025) % 1; }
      if (this.lavaFallTex) this.lavaFallTex.offset.y = (time * 0.92) % 1;
      this._updateMapParticles3D(safeDt, time);
      this._updateCornerTorches(game, time, Boolean(cutState.inCrowdCut) ? 1.75 : 1.15);
      this._crowdAnimAccum = (this._crowdAnimAccum || 0) + safeDt;
      this._updateStadiumCrowd3D(time, false, Boolean(cutState.inCrowdCut) ? 1.55 : 1.15);

      // Hide combat pools during pre-match ceremony
      for (const p of this.pickupPool) p.group.visible = false;
      for (const r of this.rocketPool) { r.group.visible = false; if (r.ribbonMesh) r.ribbonMesh.visible = false; }
      for (const m of this.bombPool) m.group.visible = false;
      for (const e of this.empPool) e.mesh.visible = false;
      for (const o of this.oilPool) o.group.visible = false;
      for (const br of this.burstPool) br.mesh.visible = false;
      for (const fx of this.fxPool) fx.mesh.visible = false;
      for (const tr of Object.values(this.trails || {})) { tr.mesh.visible = false; tr.coreLine.visible = false; }

      const isTwoVsTwo = game.onlineMatchMode === '2v2';
      const activeSlots = (typeof game.getActiveSlots === 'function') ? game.getActiveSlots() : ALL_KART_SLOTS.slice();
      const activeSet = new Set(activeSlots);
      const localSlot = (typeof game.getLocalOnlineSlot === 'function') ? game.getLocalOnlineSlot() : 'blue';
      const getSpec = typeof this.opts.getKart3DSpec === 'function' ? this.opts.getKart3DSpec : (id) => ({ id });

      const paintForSlot = (slot) => {
        if (isTwoVsTwo) return (slot === 'blue' || slot === 'cyan') ? 'blue' : 'red';
        if (slot === 'cyan') return 'green';
        if (slot === 'orange') return 'yellow';
        return slot === 'red' ? 'red' : 'blue';
      };

      // Sync all 4 karts on their spawn corners with strict 2v2 / FFA colors
      for (const slot of ALL_KART_SLOTS) {
        const car = typeof game.getCarBySlot === 'function' ? game.getCarBySlot(slot) : null;
        const paintKey = paintForSlot(slot);
        const km = this._ensureKart(slot, car && car.kartId, getSpec(car && car.kartId), paintKey);
        const paint = km.paint || KART_PAINT_TABLE[paintKey] || KART_PAINT_TABLE.blue;
        const showKart = Boolean(car && activeSet.has(slot));
        km.group.visible = showKart;
        if (showKart) {
          km.group.position.set(car.x - b.centerX, 0, car.y - b.centerY);
          km.group.rotation.y = -car.headingAngle;
          km.bodyGroup.rotation.x = 0;
          km.bodyGroup.position.y = 0;
          const useCustomDriver = !isTwoVsTwo && slot === localSlot;
          this._applyDriverToKart(km, useCustomDriver ? this._getDriverMeta(car && car.driverId) : null, isTwoVsTwo ? (paintKey === 'red') : (!useCustomDriver && slot === 'red'), paint);
          if (km.shieldGroup) km.shieldGroup.visible = false;
          if (km.stunRing) km.stunRing.visible = false;
          if (km.skidArc) km.skidArc.visible = false;
          for (const cl of this.ghostClones[slot] || []) cl.group.visible = false;
        }
      }

      const actors = this._ensureCutsceneActors();
      this.victoryGroup.visible = false;
      this.cutsceneGroup.visible = true;
      for (const k of ['blue', 'cyan', 'red', 'orange', 'ref']) {
        if (actors[k] && actors[k].root.parent !== this.cutsceneGroup) this.cutsceneGroup.add(actors[k].root);
        this._resetActorPose(actors[k]);
        if (actors[k]) actors[k].root.visible = false;
      }
      if (actors.cam) actors.cam.root.visible = false;

      // Apply strict 2v2 / FFA driver appearance to all 4 cutscene driver actors
      for (const slot of ALL_KART_SLOTS) {
        const car = typeof game.getCarBySlot === 'function' ? game.getCarBySlot(slot) : null;
        const paintKey = paintForSlot(slot);
        const useCustomDriver = !isTwoVsTwo && slot === localSlot && paintKey === 'blue';
        this._applySlotDriverAppearance(actors[slot], paintKey, useCustomDriver ? this._getDriverMeta(car && car.driverId || game.equippedDriverId) : null);
      }

      const ss = (v) => { const c = clamp(v, 0, 1); return c * c * (3 - 2 * c); };
      const layout = this._computeMultiCeremonyLayout(game, b, dSize);
      const p = clamp(cutState.p || 0, 0, 1);
      const splitB = clamp(cutState.splitB || 0, 0, 1);
      const isQuick = Boolean(cutState.isQuick);
      const inColdOpen = Boolean(cutState.inColdOpen);
      const inCrowdCut = Boolean(cutState.inCrowdCut);
      const bp = isQuick ? clamp(p / 0.72, 0, 1) : clamp((p - 0.375) / 0.425, 0, 1);
      const isRev = isQuick ? p >= 0.558 : p >= 0.788;

      const tPos = this._scratchPos || (this._scratchPos = new THREE.Vector3());
      const tLook = this._scratchLook || (this._scratchLook = new THREE.Vector3());
      let tFov = 50;

      // Ensure full viewport before any non-split pass
      this.renderer.setScissorTest(false);
      this.renderer.setViewport(0, 0, vw, vh);
      this.camera.aspect = Math.max(0.4, vw / Math.max(1, vh));

      if (!isQuick && (inColdOpen || p < 0.375)) {
        // ACT 1: Clean Non-Overlapping Handshake Ceremony (2V2 Team Reps or FFA Dual Simultaneous Pairs)
        const hs = layout.hs;
        const walkU = inColdOpen ? ss(time / Math.max(0.1, cutState.coldDur || 2.0)) : 1.0;
        const stride = inColdOpen ? Math.sin(time * 12) * 0.52 * (1 - Math.max(0, walkU - 0.85) / 0.15) : 0;

        // Referee centered at fixed anchor (0, 0, zRef)
        actors.ref.root.visible = true;
        actors.ref.root.position.set(layout.ref.x, 0, lerp(layout.ref.gateZ, layout.ref.z, walkU));
        actors.ref.root.rotation.y = -Math.PI * 0.5;
        actors.ref.leftLeg.rotation.z = stride; actors.ref.rightLeg.rotation.z = -stride;
        if (actors.ref.leftKnee) actors.ref.leftKnee.rotation.z = -Math.max(0, stride) * 0.65;
        if (actors.ref.rightKnee) actors.ref.rightKnee.rotation.z = -Math.max(0, -stride) * 0.65;
        actors.ref.leftArm.rotation.z = -stride * 0.65; actors.ref.rightArm.rotation.z = stride * 0.65;

        const stepU = !inColdOpen ? ss(clamp((p - 0.04) / 0.12, 0, 1)) : 0;
        const hsU = !inColdOpen ? ss(clamp((p - 0.13) / 0.08, 0, 1)) * (1 - ss(clamp((p - 0.32) / 0.05, 0, 1)) * 0.45) : 0;
        const inClasp = !inColdOpen && p >= 0.19 && p < 0.33;
        const hsWave = inClasp ? Math.sin((p - 0.19) * 84) * 0.22 : 0;
        const nod = inClasp ? Math.sin((p - 0.19) * 42) * 0.12 : 0;
        const stepStride = (!inColdOpen && stepU > 0.02 && stepU < 0.96) ? Math.sin(time * 16) * 0.46 * Math.sin(stepU * Math.PI) : 0;

        if (!inColdOpen && p >= 0.12) {
          // Referee initiates & observes ceremony cleanly from center anchor
          actors.ref.rightArm.rotation.z = 1.25 * (1 - ss(clamp((p - 0.29) / 0.06, 0, 1)) * 0.72);
          if (actors.ref.leftElbow && p < 0.24) {
            actors.ref.leftArm.rotation.z = 1.08;
            actors.ref.leftElbow.rotation.z = 1.28;
          }
        }

        for (const slot of ALL_KART_SLOTS) {
          const info = layout.slots[slot];
          const a = actors[slot];
          const km = this.karts[slot];
          if (km) {
            if (km.helmetGroup) km.helmetGroup.visible = false;
            if (km.canopyPivot) km.canopyPivot.rotation.x = 0;
            if (km.doorLeftPivot) km.doorLeftPivot.rotation.y = 0;
            if (km.doorRightPivot) km.doorRightPivot.rotation.y = 0;
            for (const fl of km.flames || []) { fl.mesh.scale.set(0.45, 1, 1); fl.mat.opacity = 0.4; }
          }
          if (!a || !info || !info.active) continue;
          a.root.visible = true;
          if (inColdOpen) {
            a.root.position.set(lerp(info.gateX, info.standbyX, walkU), 0, lerp(info.gateZ, info.standbyZ, walkU));
            a.root.rotation.y = lerp(-Math.PI * 0.5, info.standbyYaw, ss((walkU - 0.58) / 0.42));
            a.leftLeg.rotation.z = stride; a.rightLeg.rotation.z = -stride;
            if (a.leftKnee) a.leftKnee.rotation.z = -Math.max(0, stride) * 0.65;
            if (a.rightKnee) a.rightKnee.rotation.z = -Math.max(0, -stride) * 0.65;
            a.leftArm.rotation.z = -stride * 0.65; a.rightArm.rotation.z = stride * 0.65;
          } else if (info.role === 'rep') {
            // Rep steps forward cleanly to exact arm-reach mark and performs non-overlapping handshake
            a.root.position.set(lerp(info.standbyX, info.meetX, stepU), 0, lerp(info.standbyZ, info.meetZ, stepU));
            a.root.rotation.y = lerp(info.standbyYaw, info.faceYaw, stepU);
            a.body.rotation.z = -hs.lean * hsU;
            a.leftLeg.rotation.z = stepStride; a.rightLeg.rotation.z = -stepStride;
            if (a.leftKnee) a.leftKnee.rotation.z = -Math.max(0, stepStride) * 0.65;
            if (a.rightKnee) a.rightKnee.rotation.z = -Math.max(0, -stepStride) * 0.65;
            a.leftArm.rotation.z = -stepStride * 0.5;
            a.rightArm.rotation.set(-hs.armInward * hsU, 0, hs.shAng * hsU);
            if (a.rightElbow) a.rightElbow.rotation.z = hs.elAng * hsU + hsWave;
            a.head.rotation.z = nod;
          } else {
            // Non-rep flank teammates (2v2 P2/P4 or 3P FFA solo) stand cleanly clear & cheer
            a.root.position.set(info.standbyX, 0, info.standbyZ);
            a.root.rotation.y = info.faceYaw;
            const cheerPulse = inClasp ? (0.4 + 0.3 * Math.sin(time * 12 + (info.side === 'left' ? 0 : 1.5))) : 0.12;
            a.body.position.y = 10.6 + (inClasp ? Math.abs(Math.sin(time * 8)) * 0.65 : 0);
            a.leftArm.rotation.z = 0.65 * cheerPulse;
            a.rightArm.rotation.z = 0.95 * cheerPulse;
            if (a.rightElbow) a.rightElbow.rotation.z = 0.45 * cheerPulse;
            a.head.rotation.z = inClasp ? Math.sin(time * 6) * 0.08 : 0;
          }
        }

        // Wide 3/4 ceremony camera cleanly framing Referee + all 4 drivers (zero clipped flanks)
        const orbit = inColdOpen ? lerp(-0.18, 0.06, walkU) : Math.sin(p * 6.2) * 0.14;
        const dist = inColdOpen ? lerp(178, 152, walkU) : lerp(152, 134, stepU);
        const focusZ = lerp(layout.ref.gateZ + 20, layout.ref.z + 18, walkU);
        tPos.set(Math.sin(orbit) * dist, inColdOpen ? lerp(64, 52, walkU) : lerp(52, 46, stepU), focusZ + Math.cos(orbit) * dist);
        tLook.set(0, 18, focusZ - 4);
        tFov = 50;
      } else if (inCrowdCut) {
        // ACT 2: Live 3D stadium & crowd cutaway pan
        const u = clamp(cutState.crowdCutU || 0, 0, 1);
        const ang = lerp(-0.92, 0.92, u);
        tPos.set(Math.sin(ang) * b.width * 0.36, 176 + Math.sin(u * Math.PI) * 34, Math.cos(ang) * b.height * 0.44);
        tLook.set(0, 18, 0);
        tFov = 54;
        actors.ref.root.visible = true;
        actors.ref.root.position.set(layout.ref.x, 0, layout.ref.z);
        actors.ref.root.rotation.y = -Math.PI * 0.5;
        for (const slot of ALL_KART_SLOTS) {
          const km = this.karts[slot];
          if (!km || !activeSet.has(slot)) continue;
          if (km.helmetGroup) km.helmetGroup.visible = false;
          if (km.canopyPivot) km.canopyPivot.rotation.x = 0;
          if (km.doorLeftPivot) km.doorLeftPivot.rotation.y = 0;
          if (km.doorRightPivot) km.doorRightPivot.rotation.y = 0;
          for (const fl of km.flames || []) { fl.mesh.scale.set(0.65 + Math.sin(time * 28) * 0.14, 1, 1); fl.mat.opacity = 0.62; }
        }
      } else {
        // ACT 3: 4-Player Boarding Animation (walk to corner kart -> open door & canopy -> climb in -> close latch -> rev)
        actors.ref.root.visible = bp < 0.30 || p >= 0.86;
        actors.ref.root.position.set(layout.ref.x, 0, layout.ref.z);
        actors.ref.root.rotation.y = -Math.PI * 0.5;
        if (p >= 0.88) {
          const whU = ss(clamp((p - 0.88) / 0.05, 0, 1));
          actors.ref.leftArm.rotation.z = 1.2 * whU;
          if (actors.ref.leftElbow) actors.ref.leftElbow.rotation.z = 1.35 * whU;
          actors.ref.rightArm.rotation.z = 1.4 * whU;
        }

        const boardAnchors = {};
        for (const slot of ALL_KART_SLOTS) {
          const car = typeof game.getCarBySlot === 'function' ? game.getCarBySlot(slot) : null;
          const km = this.karts[slot];
          const a = actors[slot];
          if (!car || !km || !activeSet.has(slot)) continue;
          const cx = car.x - b.centerX, cz = car.y - b.centerY;
          const hX = Math.cos(car.headingAngle), hZ = Math.sin(car.headingAngle);
          // Choose the kart side facing inward toward arena center so driver and camera never clip walls
          const pX = -hZ, pZ = hX;
          const inDot = (-cx) * pX + (-cz) * pZ;
          const sideSign = inDot >= 0 ? 1 : -1;
          const sX = pX * sideSign, sZ = pZ * sideSign;
          const bx = cx + sX * 26, bz = cz + sZ * 26;
          const walkStartX = cx + sX * 56 - hX * 26;
          const walkStartZ = cz + sZ * 56 - hZ * 26;
          boardAnchors[slot] = { cx, cz, bx, bz, hX, hZ, sX, sZ, sideSign };

          const door = sideSign >= 0 ? km.doorRightPivot : km.doorLeftPivot;
          const otherDoor = sideSign >= 0 ? km.doorLeftPivot : km.doorRightPivot;
          if (otherDoor) otherDoor.rotation.y = 0;

          if (bp < 0.34) {
            const u = ss(bp / 0.34);
            const swing = Math.sin(bp * 46) * 0.62;
            a.root.visible = true;
            a.root.position.set(lerp(walkStartX, bx, u), 0, lerp(walkStartZ, bz, u));
            a.root.rotation.y = -Math.atan2(bz - walkStartZ, bx - walkStartX);
            a.leftLeg.rotation.z = swing; a.rightLeg.rotation.z = -swing;
            if (a.leftKnee) a.leftKnee.rotation.z = -Math.max(0, swing) * 0.65;
            if (a.rightKnee) a.rightKnee.rotation.z = -Math.max(0, -swing) * 0.65;
            a.leftArm.rotation.z = -swing * 0.7; a.rightArm.rotation.z = swing * 0.7;
            if (km.canopyPivot) km.canopyPivot.rotation.x = 0;
            if (door) door.rotation.y = 0;
            if (km.helmetGroup) km.helmetGroup.visible = false;
          } else if (bp < 0.54) {
            const u = ss((bp - 0.34) / 0.20);
            a.root.visible = true;
            a.root.position.set(bx, 0, bz);
            a.root.rotation.y = -Math.atan2(cz - bz, cx - bx);
            a.rightArm.rotation.z = 1.05 * u;
            if (a.rightElbow) a.rightElbow.rotation.z = 0.55 * u;
            if (km.canopyPivot) km.canopyPivot.rotation.x = -1.18 * u;
            if (door) door.rotation.y = sideSign * 1.08 * u;
            if (km.helmetGroup) km.helmetGroup.visible = false;
          } else if (bp < 0.76) {
            const u = ss((bp - 0.54) / 0.22);
            const sc = lerp(1.0, 0.72, u);
            a.root.visible = true;
            a.root.position.set(lerp(bx, cx, u), 0, lerp(bz, cz, u));
            a.body.position.y = lerp(10.6, 6.8, u) + Math.sin(u * Math.PI) * 1.0;
            a.body.rotation.z = -0.26 * Math.sin(u * Math.PI);
            a.root.rotation.y = -car.headingAngle;
            a.root.scale.set(sc, sc, sc);
            a.leftLeg.rotation.z = 0.56; a.rightLeg.rotation.z = 0.50;
            if (a.leftKnee) a.leftKnee.rotation.z = -0.76;
            if (a.rightKnee) a.rightKnee.rotation.z = -0.70;
            if (km.canopyPivot) km.canopyPivot.rotation.x = -1.18;
            if (door) door.rotation.y = sideSign * 1.08;
            if (km.helmetGroup) km.helmetGroup.visible = u > 0.70;
          } else {
            const u = ss(clamp((bp - 0.76) / 0.16, 0, 1));
            a.root.visible = false;
            if (km.canopyPivot) km.canopyPivot.rotation.x = -1.18 * (1 - u);
            if (door) door.rotation.y = sideSign * 1.08 * (1 - u);
            if (km.helmetGroup) km.helmetGroup.visible = true;
          }

          for (const fl of km.flames || []) {
            const len = isRev ? (1.42 + Math.sin(time * 52) * 0.28) : 0.42;
            fl.mesh.scale.set(len, 1, 1);
            fl.mat.opacity = isRev ? 0.94 : 0.42;
          }
          if (km.rearGlow) {
            const gs = isRev ? 25 + Math.sin(time * 40) * 4 : 15;
            km.rearGlow.scale.set(gs, gs * 0.72, 1);
            km.rearGlow.material.opacity = isRev ? 0.76 : 0.26;
          }
        }

        // 4-Slot 2x2 Split Screen using WebGL setViewport / setScissor during boarding beat
        const useQuadSplit = splitB > 0.02 && p < 0.855;
        if (useQuadSplit) {
          const halfW = Math.max(1, Math.floor(vw * 0.5));
          const halfH = Math.max(1, Math.floor(vh * 0.5));
          const rightW = Math.max(1, vw - halfW);
          const topH = Math.max(1, vh - halfH);
          // WebGL origin is bottom-left: P1 top-left, P2 top-right, P3 bottom-left, P4 bottom-right
          const quads = [
            { slot: 'blue', x: 0, y: halfH, w: halfW, h: topH },
            { slot: 'cyan', x: halfW, y: halfH, w: rightW, h: topH },
            { slot: 'red', x: 0, y: 0, w: halfW, h: halfH },
            { slot: 'orange', x: halfW, y: 0, w: rightW, h: halfH },
          ];
          const wallInset = 24;
          const minX = -b.width * 0.5 + wallInset, maxX = b.width * 0.5 - wallInset;
          const minZ = -b.height * 0.5 + wallInset, maxZ = b.height * 0.5 - wallInset;
          const localAnchor = boardAnchors[localSlot] || boardAnchors.blue || { cx: 0, cz: 0, bx: 0, bz: 0, hX: 1, hZ: 0, sX: 0, sZ: 1 };

          this.renderer.setScissorTest(true);
          try {
            for (const q of quads) {
              const anc = boardAnchors[q.slot];
              const cornerFallbacks = {
                blue: { cx: -b.width * 0.33, cz: -b.height * 0.28, hX: 0.77, hZ: 0.64, sX: -0.64, sZ: 0.77 },
                cyan: { cx: -b.width * 0.33, cz: b.height * 0.28, hX: 0.77, hZ: -0.64, sX: 0.64, sZ: 0.77 },
                red: { cx: b.width * 0.33, cz: -b.height * 0.28, hX: -0.77, hZ: 0.64, sX: -0.64, sZ: -0.77 },
                orange: { cx: b.width * 0.33, cz: b.height * 0.28, hX: -0.77, hZ: -0.64, sX: 0.64, sZ: -0.77 },
              };
              const ref = anc || cornerFallbacks[q.slot];
              const orbitU = clamp(bp, 0, 1);
              const qCamX = clamp(ref.cx + ref.sX * lerp(84, 64, orbitU) - ref.hX * lerp(48, 72, orbitU), minX, maxX);
              const qCamZ = clamp(ref.cz + ref.sZ * lerp(84, 64, orbitU) - ref.hZ * lerp(48, 72, orbitU), minZ, maxZ);
              const qCamY = lerp(46, 56, orbitU);
              const qLookX = anc ? lerp(anc.bx, anc.cx, 0.55) : ref.cx;
              const qLookZ = anc ? lerp(anc.bz, anc.cz, 0.55) : ref.cz;

              this.renderer.setViewport(q.x, q.y, q.w, q.h);
              this.renderer.setScissor(q.x, q.y, q.w, q.h);
              this.camera.aspect = Math.max(0.4, q.w / Math.max(1, q.h));
              this.camera.fov = 48;
              this.camera.updateProjectionMatrix();
              this.camera.position.set(qCamX, qCamY, qCamZ);
              this.camera.lookAt(qLookX, 14, qLookZ);
              this.renderer.render(this.scene, this.camera);

              // Seed camState from the local player's quadrant so exit transition glides seamlessly
              if (q.slot === localSlot) {
                this.camState.pos.set(qCamX, qCamY, qCamZ);
                this.camState.look.set(qLookX, 14, qLookZ);
                this.camState.fov = 48;
                this.camState.initialized = true;
              }
            }
          } finally {
            this.renderer.setScissorTest(false);
            this.renderer.setViewport(0, 0, vw, vh);
            this.camera.aspect = Math.max(0.4, vw / Math.max(1, vh));
            this.camera.updateProjectionMatrix();
          }
          if (!this.camState.initialized && localAnchor) {
            this.camState.pos.set(clamp(localAnchor.cx + localAnchor.sX * 64 - localAnchor.hX * 72, minX, maxX), 56, clamp(localAnchor.cz + localAnchor.sZ * 64 - localAnchor.hZ * 72, minZ, maxZ));
            this.camState.look.set(localAnchor.cx, 14, localAnchor.cz);
            this.camState.fov = 48;
            this.camState.initialized = true;
          }
          this.camState.settleTimer = 0.65;
          return true;
        }

        // Smooth full-screen handoff from boarding straight into the active player's selected camera angle
        this.camState.settleTimer = 0.65;
        this._updateCamera(game, safeDt, vw, vh);
        this.renderer.render(this.scene, this.camera);
        return true;
      }

      if (!this.camState.initialized) {
        this.camState.pos.copy(tPos);
        this.camState.look.copy(tLook);
        this.camState.fov = tFov;
        this.camState.initialized = true;
      } else {
        const a = 1 - Math.exp(-6.2 * safeDt);
        this.camState.pos.lerp(tPos, a);
        this.camState.look.lerp(tLook, a);
        this.camState.fov = lerp(this.camState.fov, tFov, a);
      }
      this.camState.mode = game.cameraMode || 'chase';
      this.camState.settleTimer = 0.55;

      this.camera.position.copy(this.camState.pos);
      this.camera.lookAt(this.camState.look);
      this.camera.updateProjectionMatrix();
      this.renderer.render(this.scene, this.camera);
      return true;
    }

    _renderCutscene3DDisabled(game, vw, vh, dt, cutState) {
      if (!this.available || !game || !game.arena || !game.arena.bounds || !cutState || !cutState.rig) return false;
      const THREE = this.THREE;
      const safeDt = clamp(dt || 0.016, 0.001, 0.05);
      const b = game.arena.bounds;
      this.lastBounds = b;
      if (this.vw !== vw || this.vh !== vh) this.handleResize(vw, vh);

      const bKey = `${Math.round(b.width)}x${Math.round(b.height)}`;
      const resolvedMapId = resolveMapId(game.arena.mapId);
      if (this.currentMapId !== resolvedMapId || this.currentBoundsKey !== bKey) {
        this._rebuildArena(game.arena);
      }

      // Keep DANGER molten volcanic lava basin live during cutscene
      const dShape = (game.arena.mapConfig && game.arena.mapConfig.dangerShape) || 'rect';
      this._ensureDangerZone(dShape, false);
      const rawDSize = game.dangerBox ? game.dangerBox.size : 100;
      const dSize = Number.isFinite(rawDSize) ? clamp(rawDSize, 4, 1600) : 100;
      this.dangerGroup.scale.set(dSize, 1, dSize);
      const time = cutState.elapsed || 0;
      if (this.dangerBadge) this.dangerBadge.visible = false;
      if (this.dangerTopTex) { this.dangerTopTex.offset.x = (time * 0.035) % 1; this.dangerTopTex.offset.y = (time * 0.025) % 1; }
      if (this.lavaFallTex) this.lavaFallTex.offset.y = (time * 0.92) % 1;
      for (const eb of this.emberPool || []) {
        const ep = (time * eb.speed + eb.phase) % 1;
        eb.mesh.position.set(clamp((eb.bx || 0) + Math.cos(eb.ang + time * 0.65) * eb.rad, -0.54, 0.54), clamp(14 + ep * 32, 14, 48), clamp((eb.bz || 0) + Math.sin(eb.ang + time * 0.65) * eb.rad, -0.54, 0.54));
        eb.mat.opacity = (1 - ep) * 0.85;
      }

      // Hide combat pools during cutscene
      for (const p of this.pickupPool) p.group.visible = false;
      for (const r of this.rocketPool) { r.group.visible = false; if (r.ribbonMesh) r.ribbonMesh.visible = false; }
      for (const m of this.bombPool) m.group.visible = false;
      for (const e of this.empPool) e.mesh.visible = false;
      for (const o of this.oilPool) o.group.visible = false;
      for (const br of this.burstPool) br.mesh.visible = false;
      for (const fx of this.fxPool) fx.mesh.visible = false;
      for (const tr of Object.values(this.trails || {})) { tr.mesh.visible = false; tr.coreLine.visible = false; }

      // Sync both 3D karts on spawn pads
      const getSpec = typeof this.opts.getKart3DSpec === 'function' ? this.opts.getKart3DSpec : (id) => ({ id });
      for (const [slot, car] of [['blue', game.blueCar], ['red', game.redCar]]) {
        const km = this._ensureKart(slot, car && car.kartId, getSpec(car && car.kartId));
        km.group.visible = Boolean(car);
        if (car) {
          km.group.position.set(car.x - b.centerX, 0, car.y - b.centerY);
          km.group.rotation.y = -car.headingAngle;
          km.bodyGroup.rotation.x = 0;
          km.bodyGroup.position.y = 0;
          if (km.shieldGroup) km.shieldGroup.visible = false;
          if (km.stunRing) km.stunRing.visible = false;
          if (km.skidArc) km.skidArc.visible = false;
          for (const cl of this.ghostClones[slot] || []) cl.group.visible = false;
        }
      }

      // Drive articulated 3D drivers, referee & hinged canopy boarding (matching equipped driver appearance)
      const actors = this._ensureCutsceneActors();
      const blueDriverMeta = this._getDriverMeta(game.blueCar && game.blueCar.driverId || game.equippedDriverId);
      this._applyDriverAppearance(actors.blue, blueDriverMeta, false);
      this._applyDriverAppearance(actors.red, null, true);
      this._applyDriverToKart(this.karts.blue, blueDriverMeta, false);
      this._applyDriverToKart(this.karts.red, null, true);
      this._updateCornerTorches(game, time, Boolean(cutState.inCrowdCut) ? 1.75 : 1.15);
      this.victoryGroup.visible = false;
      this.cutsceneGroup.visible = true;
      for (const k of ['blue', 'red', 'ref']) {
        if (actors[k].root.parent !== this.cutsceneGroup) this.cutsceneGroup.add(actors[k].root);
      }
      if (actors.cam) actors.cam.root.visible = false;
      const ss = (v) => { const c = clamp(v, 0, 1); return c * c * (3 - 2 * c); };
      const rig = cutState.rig;
      const p = clamp(cutState.p || 0, 0, 1);
      const isQuick = Boolean(cutState.isQuick);
      const inColdOpen = Boolean(cutState.inColdOpen);
      const inCrowdCut = Boolean(cutState.inCrowdCut);
      const rx = rig.refX - b.centerX, rz = rig.refY - b.centerY;
      const yMeetZ = rig.yMeet - b.centerY;

      this._resetActorPose(actors.blue);
      this._resetActorPose(actors.red);
      this._resetActorPose(actors.ref);

      const bp = isQuick ? clamp(p / 0.78, 0, 1) : clamp((p - 0.375) / 0.56, 0, 1);
      const isRev = isQuick ? p >= 0.558 : p >= 0.788;
      const focusCar = typeof game.getFocusCarForCamera === 'function' ? game.getFocusCarForCamera() : game.blueCar;
      const focusSlot = focusCar === game.redCar ? 'red' : 'blue';

      const tPos = this._scratchPos || (this._scratchPos = new THREE.Vector3());
      const tLook = this._scratchLook || (this._scratchLook = new THREE.Vector3());
      let tFov = 48;

      if (!isQuick && (inColdOpen || p < 0.375)) {
        // Act 1: Trio walk-in + exact-reach 3D handshake / referee gesture
        const hs = this._getHandshakeSpec();
        const walkU = inColdOpen ? ss(cutState.elapsed / Math.max(0.1, cutState.coldDur || 2.0)) : 1.0;
        const gateZ = (rig.gateY - b.centerY) - 24;
        const stride = inColdOpen ? Math.sin(cutState.elapsed * 12) * 0.55 * (1 - Math.max(0, walkU - 0.85) / 0.15) : 0;
        actors.ref.root.visible = true;
        actors.ref.root.position.set(rx, 0, lerp(gateZ, rz - 7, walkU));
        actors.ref.root.rotation.y = -Math.PI * 0.5;
        actors.ref.leftLeg.rotation.z = stride; actors.ref.rightLeg.rotation.z = -stride;
        if (actors.ref.leftKnee) actors.ref.leftKnee.rotation.z = -Math.max(0, stride) * 0.65;
        if (actors.ref.rightKnee) actors.ref.rightKnee.rotation.z = -Math.max(0, -stride) * 0.65;
        actors.ref.leftArm.rotation.z = -stride * 0.7; actors.ref.rightArm.rotation.z = stride * 0.7;

        const hsU = !inColdOpen ? ss(clamp((p - 0.08) / 0.11, 0, 1)) : 0;
        const hsWave = !inColdOpen && p >= 0.18 && p < 0.34 ? Math.sin((p - 0.18) * 86) * 0.22 : 0;
        const nod = !inColdOpen && p >= 0.20 && p < 0.35 ? Math.sin((p - 0.20) * 42) * 0.14 : 0;
        if (!inColdOpen && p >= 0.14) {
          // Referee signal + brief whistle gesture
          actors.ref.rightArm.rotation.z = 1.35 + (p > 0.28 ? -0.95 * ss((p - 0.28) / 0.06) : 0);
          if (actors.ref.leftElbow && p < 0.26) {
            actors.ref.leftArm.rotation.z = 1.15;
            actors.ref.leftElbow.rotation.z = 1.35;
          }
        }

        // Exact reach placement: palms meet cleanly at shared center grip point (rx, yMeetZ)
        for (const [slot, dirX, faceYaw] of [['blue', -1, 0], ['red', 1, Math.PI]]) {
          const a = actors[slot];
          const km = this.karts[slot];
          a.root.visible = true;
          const meetX = rx + dirX * lerp(hs.halfSepX + 6.0, hs.halfSepX, hsU);
          const meetZ = yMeetZ + dirX * hs.sideOffsetZ * hsU;
          a.root.position.set(lerp(rx + dirX * 28, meetX, walkU), 0, lerp(gateZ + 12, meetZ, walkU));
          a.root.rotation.y = inColdOpen ? lerp(-Math.PI * 0.5, faceYaw, ss((walkU - 0.6) / 0.4)) : faceYaw;
          a.body.rotation.z = -hs.lean * hsU;
          a.leftLeg.rotation.z = stride; a.rightLeg.rotation.z = -stride;
          if (a.leftKnee) a.leftKnee.rotation.z = -Math.max(0, stride) * 0.65;
          if (a.rightKnee) a.rightKnee.rotation.z = -Math.max(0, -stride) * 0.65;
          a.leftArm.rotation.z = -stride * 0.7;
          a.rightArm.rotation.set(inColdOpen ? 0 : -hs.armInward * hsU, 0, inColdOpen ? stride * 0.7 : hs.shAng * hsU);
          if (a.rightElbow) a.rightElbow.rotation.z = inColdOpen ? 0 : (hs.elAng * hsU + hsWave);
          a.head.rotation.z = nod;
          if (km) {
            if (km.helmetGroup) km.helmetGroup.visible = false;
            if (km.canopyPivot) km.canopyPivot.rotation.x = 0;
            if (km.doorLeftPivot) km.doorLeftPivot.rotation.y = 0;
            if (km.doorRightPivot) km.doorRightPivot.rotation.y = 0;
            for (const fl of km.flames || []) { fl.mesh.scale.set(0.45, 1, 1); fl.mat.opacity = 0.4; }
          }
        }

        // Close 3/4 CHASE hero framing on drivers & referee
        const orbit = inColdOpen ? -0.25 + walkU * 0.28 : Math.sin(p * 7.5) * 0.22;
        const dist = inColdOpen ? lerp(114, 88, walkU) : lerp(88, 72, hsU);
        const midZ = lerp(gateZ, yMeetZ - 2, walkU);
        tPos.set(rx + Math.sin(orbit) * dist, inColdOpen ? lerp(44, 34, walkU) : 32, midZ + Math.cos(orbit) * dist);
        tLook.set(rx, 19, midZ - 2);
        tFov = 48;
      } else if (inCrowdCut) {
        // Post-boarding real-time 3D stadium/crowd sweep (drivers seated inside closed karts, torches flaring)
        const u = clamp(cutState.crowdCutU || 0, 0, 1);
        const ang = lerp(-0.95, 0.95, u);
        tPos.set(Math.sin(ang) * b.width * 0.36, 178 + Math.sin(u * Math.PI) * 38, Math.cos(ang) * b.height * 0.44);
        tLook.set(0, 18, 0);
        tFov = 54;
        actors.ref.root.visible = true;
        actors.ref.root.position.set(rx, 0, rz - 7);
        actors.ref.root.rotation.y = -Math.PI * 0.5;
        actors.blue.root.visible = false;
        actors.red.root.visible = false;
        for (const slot of ['blue', 'red']) {
          const km = this.karts[slot];
          if (!km) continue;
          if (km.helmetGroup) km.helmetGroup.visible = true;
          if (km.canopyPivot) km.canopyPivot.rotation.x = 0;
          if (km.doorLeftPivot) km.doorLeftPivot.rotation.y = 0;
          if (km.doorRightPivot) km.doorRightPivot.rotation.y = 0;
          for (const fl of km.flames || []) {
            fl.mesh.scale.set(1.22 + Math.sin(time * 42) * 0.22, 1, 1);
            fl.mat.opacity = 0.88;
          }
        }
      } else {
        // Act 3: GTA-Style 3D Boarding Sequence (walk -> open hinged door + canopy -> crouch into seat -> shut -> rev)
        actors.ref.root.visible = bp < 0.28;
        actors.ref.root.position.set(rx, 0, rz - 7);
        actors.ref.root.rotation.y = -Math.PI * 0.5;

        for (const side of rig.sides || []) {
          const slot = side.team;
          const a = actors[slot];
          const car = side.car;
          const km = this.karts[slot];
          if (!car || !km) continue;
          const cx = car.x - b.centerX, cz = car.y - b.centerY;
          const bx = side.board.x - b.centerX, bz = side.board.y - b.centerY;
          // Pick matching hinged side door on the boarding side of the kart
          const hX = Math.cos(car.headingAngle), hZ = Math.sin(car.headingAngle);
          const localSideZ = (bx - cx) * (-hZ) + (bz - cz) * hX;
          const door = localSideZ >= 0 ? km.doorRightPivot : km.doorLeftPivot;
          const doorSign = localSideZ >= 0 ? 1 : -1;
          const otherDoor = localSideZ >= 0 ? km.doorLeftPivot : km.doorRightPivot;
          if (otherDoor) otherDoor.rotation.y = 0;
          const mx = isQuick ? lerp(bx, cx - hX * 30, 0.5) : (side.xMeet - b.centerX);
          const mz = isQuick ? lerp(bz, cz - hZ * 30, 0.5) : (side.yMeet - b.centerY);

          if (bp < 0.36) {
            const u = ss(bp / 0.36);
            const swing = Math.sin(bp * 46) * 0.65;
            a.root.visible = true;
            a.root.position.set(lerp(mx, bx, u), 0, lerp(mz, bz, u));
            a.root.rotation.y = -Math.atan2(bz - mz, bx - mx);
            a.leftLeg.rotation.z = swing; a.rightLeg.rotation.z = -swing;
            if (a.leftKnee) a.leftKnee.rotation.z = -Math.max(0, swing) * 0.65;
            if (a.rightKnee) a.rightKnee.rotation.z = -Math.max(0, -swing) * 0.65;
            a.leftArm.rotation.z = -swing * 0.72; a.rightArm.rotation.z = swing * 0.72;
            if (km.canopyPivot) km.canopyPivot.rotation.x = 0;
            if (door) door.rotation.y = 0;
            if (km.helmetGroup) km.helmetGroup.visible = false;
          } else if (bp < 0.56) {
            const u = ss((bp - 0.36) / 0.20);
            a.root.visible = true;
            a.root.position.set(bx, 0, bz);
            a.root.rotation.y = -Math.atan2(cz - bz, cx - bx);
            a.rightArm.rotation.z = 1.05 * u;
            if (a.rightElbow) a.rightElbow.rotation.z = 0.55 * u;
            if (km.canopyPivot) km.canopyPivot.rotation.x = -1.18 * u;
            if (door) door.rotation.y = doorSign * 1.08 * u;
            if (km.helmetGroup) km.helmetGroup.visible = false;
          } else if (bp < 0.74) {
            const u = ss((bp - 0.56) / 0.18);
            const sc = lerp(1.0, 0.72, u);
            a.root.visible = true;
            a.root.position.set(lerp(bx, cx, u), 0, lerp(bz, cz, u));
            a.body.position.y = lerp(10.6, 6.8, u) + Math.sin(u * Math.PI) * 0.9;
            a.body.rotation.z = -0.26 * Math.sin(u * Math.PI);
            a.root.rotation.y = -car.headingAngle;
            a.root.scale.set(sc, sc, sc);
            a.leftLeg.rotation.z = 0.58; a.rightLeg.rotation.z = 0.52;
            if (a.leftKnee) a.leftKnee.rotation.z = -0.78;
            if (a.rightKnee) a.rightKnee.rotation.z = -0.72;
            if (km.canopyPivot) km.canopyPivot.rotation.x = -1.18;
            if (door) door.rotation.y = doorSign * 1.08;
            if (km.helmetGroup) km.helmetGroup.visible = u > 0.72;
          } else {
            const u = ss(clamp((bp - 0.74) / 0.14, 0, 1));
            a.root.visible = false;
            if (km.canopyPivot) km.canopyPivot.rotation.x = -1.18 * (1 - u);
            if (door) door.rotation.y = doorSign * 1.08 * (1 - u);
            if (km.helmetGroup) km.helmetGroup.visible = true;
          }

          for (const fl of km.flames || []) {
            const len = isRev ? (1.42 + Math.sin(time * 52) * 0.28) : 0.42;
            fl.mesh.scale.set(len, 1, 1);
            fl.mat.opacity = isRev ? 0.94 : 0.42;
          }
          if (km.rearGlow) {
            const gs = isRev ? 25 + Math.sin(time * 40) * 4 : 15;
            km.rearGlow.scale.set(gs, gs * 0.72, 1);
            km.rearGlow.material.opacity = isRev ? 0.76 : 0.26;
          }
        }

        // Smooth 3/4 boarding -> active CHASE handoff behind focus kart
        const fx = focusCar ? focusCar.x - b.centerX : 0;
        const fz = focusCar ? focusCar.y - b.centerY : 0;
        const yaw = focusCar ? focusCar.headingAngle : -Math.PI * 0.5;
        const pullU = ss(clamp((bp - 0.72) / 0.28, 0, 1));
        const perpX = -Math.sin(yaw), perpZ = Math.cos(yaw);
        const sideSign = focusSlot === 'red' ? -1 : 1;
        const distBack = lerp(112, 164, pullU);
        const sideOff = lerp(58 * sideSign, 0, pullU);
        const camH = lerp(50, 116, pullU);
        const lookAhead = lerp(8, 38, pullU);
        tPos.set(fx - Math.cos(yaw) * distBack + perpX * sideOff, camH, fz - Math.sin(yaw) * distBack + perpZ * sideOff);
        tLook.set(fx + Math.cos(yaw) * lookAhead, lerp(13, 15, pullU), fz + Math.sin(yaw) * lookAhead);
        tFov = lerp(50, 54, pullU);
      }

      if (!this.camState.initialized) {
        this.camState.pos.copy(tPos);
        this.camState.look.copy(tLook);
        this.camState.fov = tFov;
        this.camState.initialized = true;
      } else {
        const a = 1 - Math.exp(-6.2 * safeDt);
        this.camState.pos.lerp(tPos, a);
        this.camState.look.lerp(tLook, a);
        this.camState.fov = lerp(this.camState.fov, tFov, a);
      }
      this.camState.mode = game.cameraMode || 'chase';
      this.camState.settleTimer = 0.5;

      this.camera.position.copy(this.camState.pos);
      this.camera.lookAt(this.camState.look);
      if (Math.abs(this.camera.fov - this.camState.fov) > 0.05) {
        this.camera.fov = this.camState.fov;
        this.camera.updateProjectionMatrix();
      }
      this.renderer.render(this.scene, this.camera);
      return true;
    }

    _segDistSq2D(px, pz, ax, az, bx, bz) {
      const abx = bx - ax, abz = bz - az;
      const lenSq = abx * abx + abz * abz;
      const t = lenSq > 1e-6 ? clamp(((px - ax) * abx + (pz - az) * abz) / lenSq, 0, 1) : 0;
      const dx = px - (ax + abx * t), dz = pz - (az + abz * t);
      return dx * dx + dz * dz;
    }

    _updateCamera(game, dt, vw, vh) {
      const THREE = this.THREE;
      const b = game.arena.bounds;
      const mode = game.cameraMode || 'top';
      const aspect = Math.max(0.4, vw / Math.max(1, vh));
      const shake = (game.effects && typeof game.effects.getShakeOffset === 'function') ? game.effects.getShakeOffset() : { x: 0, y: 0 };
      const focus = typeof game.getFocusCarForCamera === 'function' ? game.getFocusCarForCamera() : game.blueCar;
      const fx = focus ? focus.x - b.centerX : 0;
      const fz = focus ? focus.y - b.centerY : 0;
      const rawFocusX = focus ? focus.x : b.centerX;
      const rawFocusY = focus ? focus.y : b.centerY;
      const inStab = Boolean(focus && focus.wallStabTimer > 0);

      // Detect abrupt mid-match respawn/teleport jump (>160u) so camera glides instead of snapping
      if (this.camState.initialized && this.camState.prevFocusX !== null) {
        const jumpDist = Math.hypot(fx - this.camState.prevFocusX, fz - this.camState.prevFocusZ);
        if (jumpDist > 160) this.camState.settleTimer = Math.max(this.camState.settleTimer || 0, 0.42);
      }
      this.camState.prevFocusX = fx;
      this.camState.prevFocusZ = fz;
      this.camState.settleTimer = Math.max(0, (this.camState.settleTimer || 0) - dt);

      const tPos = this._scratchPos || (this._scratchPos = new THREE.Vector3());
      const tLook = this._scratchLook || (this._scratchLook = new THREE.Vector3());
      let tFov = 50;
      let targetExtraY = 0;

      if (mode === 'chase') {
        const isOverdrive = Boolean(game.activeEvent && game.activeEvent.type === 'overdrive');
        const isBoosted = Boolean(focus && (focus.turboTimer > 0 || focus.boostPadTimer > 0 || focus.nearMissBoostTimer > 0 || isOverdrive));
        const yaw = (game.chaseCam && game.chaseCam.initialized) ? game.chaseCam.yaw : (focus ? focus.headingAngle : -Math.PI * 0.5);
        const baseSpd = (focus && focus.constructor && typeof focus.constructor.getBaseSpeed === 'function')
          ? Math.max(1, focus.constructor.getBaseSpeed(b.minDim))
          : 1;
        const speedScale = (focus && Number.isFinite(focus._speedFactor)) ? Math.abs(focus._speedFactor) : 1;
        const curSpd = (focus && focus.alive && typeof focus.getEffectiveSpeed === 'function')
          ? focus.getEffectiveSpeed(b.minDim, isOverdrive) * speedScale
          : (isBoosted ? baseSpd * 1.25 : baseSpd);
        const spdRatio = clamp(curSpd / baseSpd, 0, 1.45);
        const boostFactor = clamp((spdRatio - 0.95) / 0.45, 0, 1) * 0.65 + (isBoosted ? 0.35 : 0);

        // Tight, lower arcade chase view so the kart fills the lower-center frame with crisp rear 3/4 depth
        const distBack = lerp(144, 162, clamp(boostFactor, 0, 1));
        const baseHeight = lerp(90, 82, clamp(boostFactor, 0, 1));

        // Velocity-blended forward look-ahead (damped on wall scrapes to avoid whip/jitter)
        const travelAng = (focus && Number.isFinite(focus.travelAngle)) ? focus.travelAngle : yaw;
        let angDiff = travelAng - yaw;
        while (angDiff > Math.PI) angDiff -= Math.PI * 2;
        while (angDiff < -Math.PI) angDiff += Math.PI * 2;
        const velDir = yaw + angDiff * (inStab ? 0.12 : 0.3);
        const lookAhead = lerp(48, 84, clamp((spdRatio - 0.5) / 0.85, 0, 1)) * (inStab ? 0.55 : 1.0);

        let camX = fx - Math.cos(yaw) * distBack;
        let camZ = fz - Math.sin(yaw) * distBack;

        // Clamp camera strictly inside arena bounds so perimeter walls never block or dominate the sightline
        const wallInset = 22;
        const minX = -b.width * 0.5 + wallInset, maxX = b.width * 0.5 - wallInset;
        const minZ = -b.height * 0.5 + wallInset, maxZ = b.height * 0.5 - wallInset;
        camX = clamp(camX, minX, maxX);
        camZ = clamp(camZ, minZ, maxZ);
        const actualDist = Math.hypot(fx - camX, fz - camZ);
        if (actualDist < distBack * 0.90) {
          targetExtraY = Math.max(targetExtraY, (distBack * 0.90 - actualDist) * 0.68);
        }

        const arena = game.arena || {};
        const worldCamX = camX + b.centerX, worldCamY = camZ + b.centerY;
        for (const p of arena.pillars || []) {
          const dCam = Math.hypot(worldCamX - p.x, worldCamY - p.y);
          if (dCam < p.radius + 26) {
            targetExtraY = Math.max(targetExtraY, 64);
          } else if (this._segDistSq2D(p.x, p.y, worldCamX, worldCamY, rawFocusX, rawFocusY) < (p.radius + 14) * (p.radius + 14)) {
            targetExtraY = Math.max(targetExtraY, 54);
          }
        }
        for (const br of arena.barriers || []) {
          const pad = 16;
          const bx0 = br.x - pad, bx1 = br.x + br.w + pad;
          const by0 = br.y - pad, by1 = br.y + br.h + pad;
          let blocked = (worldCamX >= bx0 && worldCamX <= bx1 && worldCamY >= by0 && worldCamY <= by1);
          if (!blocked) {
            for (const st of [0.2, 0.4, 0.6, 0.8]) {
              const sx = lerp(worldCamX, rawFocusX, st);
              const sy = lerp(worldCamY, rawFocusY, st);
              if (sx >= bx0 && sx <= bx1 && sy >= by0 && sy <= by1) { blocked = true; break; }
            }
          }
          if (blocked) targetExtraY = Math.max(targetExtraY, br.style === 'log' ? 58 : 52);
        }
        for (const ap of arena.angledPillars || []) {
          const clrSq = (ap.radius + 18) * (ap.radius + 18);
          let blocked = this._segDistSq2D(worldCamX, worldCamY, ap.ax, ap.ay, ap.bx, ap.by) < clrSq;
          if (!blocked) {
            for (const st of [0.25, 0.5, 0.75]) {
              const sx = lerp(worldCamX, rawFocusX, st);
              const sy = lerp(worldCamY, rawFocusY, st);
              if (this._segDistSq2D(sx, sy, ap.ax, ap.ay, ap.bx, ap.by) < clrSq) { blocked = true; break; }
            }
          }
          if (blocked) targetExtraY = Math.max(targetExtraY, 54);
        }
        targetExtraY = clamp(targetExtraY, 0, 110);

        const extRate = targetExtraY > (this.camState.extraY || 0) ? 7.8 : 3.0;
        this.camState.extraY = this.camState.initialized
          ? lerp(this.camState.extraY || 0, targetExtraY, 1 - Math.exp(-extRate * dt))
          : targetExtraY;

        const sx = clamp(shake.x, -7, 7) * 0.55;
        const sy = clamp(shake.y, -5, 5) * 0.30;
        tPos.set(camX + sx, baseHeight + this.camState.extraY + sy, camZ);
        tLook.set(fx + Math.cos(velDir) * lookAhead, 18, fz + Math.sin(velDir) * lookAhead);

        // Subtle, clamped boost FOV kick (zero nausea/jitter)
        const boostKick = clamp((spdRatio - 1.0) * 9.0, 0, 5.0) + (isBoosted ? 1.5 : 0);
        tFov = clamp(54 + boostKick, 54, 60.5);
      } else if (mode === 'tactical') {
        // Balanced angled view framing curbs, logs/pillars & lava zones across aspect ratios
        this.camState.extraY = lerp(this.camState.extraY || 0, 0, 1 - Math.exp(-4.0 * dt));
        const halfFovRad = (52 * Math.PI) / 360;
        const tanHalf = Math.tan(halfFovRad);
        const fitH = (b.height * 0.68) / tanHalf;
        const fitW = (b.width * 0.66) / (tanHalf * aspect);
        const dCenter = Math.max(fitH, fitW, 820);
        tPos.set(
          lerp(0, fx, 0.12) + clamp(shake.x, -8, 8) * 0.35,
          dCenter * 0.84,
          dCenter * 0.60 + clamp(shake.y, -8, 8) * 0.30
        );
        tLook.set(lerp(0, fx, 0.08), 0, b.height * 0.02);
        tFov = 52;
      } else {
        // TOP: clean elevated overhead 3D framing entire expanded arena, curbs & hazards
        this.camState.extraY = lerp(this.camState.extraY || 0, 0, 1 - Math.exp(-4.0 * dt));
        const halfFovRad = (48 * Math.PI) / 360;
        const fitH = (b.height * 0.64) / Math.tan(halfFovRad);
        const fitW = (b.width * 0.58) / (Math.tan(halfFovRad) * aspect);
        const topY = Math.max(fitH, fitW, 700);
        tPos.set(clamp(shake.x, -8, 8) * 0.30, topY, b.height * 0.13 + clamp(shake.y, -8, 8) * 0.30);
        tLook.set(0, 0, -b.height * 0.01);
        tFov = 48;
      }

      if (!this.camState.initialized) {
        this.camState.pos.copy(tPos);
        this.camState.look.copy(tLook);
        this.camState.fov = tFov;
        this.camState.initialized = true;
      } else {
        const settling = this.camState.settleTimer > 0;
        const posRate = mode === 'chase' ? (settling ? 4.8 : inStab ? 5.4 : 8.8) : 5.2;
        const lookRate = mode === 'chase' ? (settling ? 7.2 : inStab ? 7.5 : 12.2) : 5.8;
        const fovRate = mode === 'chase' ? 4.2 : 5.0;
        const pAlpha = 1 - Math.exp(-posRate * dt);
        const lAlpha = 1 - Math.exp(-lookRate * dt);
        const fAlpha = 1 - Math.exp(-fovRate * dt);
        if (settling && mode === 'chase') {
          const dx = (tPos.x - this.camState.pos.x) * pAlpha;
          const dy = (tPos.y - this.camState.pos.y) * pAlpha;
          const dz = (tPos.z - this.camState.pos.z) * pAlpha;
          const stepLen = Math.hypot(dx, dy, dz);
          const maxStep = 95;
          const scale = stepLen > maxStep ? maxStep / stepLen : 1;
          this.camState.pos.set(this.camState.pos.x + dx * scale, this.camState.pos.y + dy * scale, this.camState.pos.z + dz * scale);
        } else {
          this.camState.pos.lerp(tPos, pAlpha);
        }
        this.camState.look.lerp(tLook, lAlpha);
        this.camState.fov = lerp(this.camState.fov, tFov, fAlpha);
      }
      this.camState.mode = mode;

      this.camera.position.copy(this.camState.pos);
      this.camera.lookAt(this.camState.look);
      if (Math.abs(this.camera.fov - this.camState.fov) > 0.05) {
        this.camera.fov = this.camState.fov;
        this.camera.updateProjectionMatrix();
      }
    }
  }

  global.DangerRenderer3D = DangerRenderer3D;
})(typeof window !== 'undefined' ? window : globalThis);
