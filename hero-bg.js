// Hero background helpers — generative WebGL + FaultyTerminal retro.
// initStaticBg remains as a WebGL-unavailable emergency fallback only (not a user mode).
(function () {
  const STORAGE_KEY = 'hero-bg-mode';
  const MODES = [
    'generative',
    'dotted',
    'squircle',
    'retro',
    'neural',
    'lightspeed',
    'mosaic',
    'grain',
  ];

  const MODE_META = {
    generative: {
      label: 'BG · GEN',
      aria: 'BG · GEN — generative latent field background. Click to change.',
    },
    mosaic: {
      label: 'BG · MOSAIC',
      aria: 'BG · MOSAIC — tiled wave mosaic background. Click to change.',
    },
    lightspeed: {
      label: 'BG · SPEED',
      aria: 'BG · SPEED — hyperspace streak background. Click to change.',
    },
    dotted: {
      label: 'BG · DOTS',
      aria: 'BG · DOTS — dotted wave field background. Click to change.',
    },
    squircle: {
      label: 'BG · SQUIRCLE',
      aria: 'BG · SQUIRCLE — shifting squircle grid background. Click to change.',
    },
    neural: {
      label: 'BG · NEURAL',
      aria: 'BG · NEURAL — neural tunnel background. Click to change.',
    },
    grain: {
      label: 'BG · GRAIN',
      aria: 'BG · GRAIN — grain wave ribbon background. Click to change.',
    },
    retro: {
      label: 'BG · RETRO',
      aria: 'BG · RETRO — retro terminal background. Click to change.',
    },
  };

  function prefersReducedMotion() {
    return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  function availableModes() {
    return MODES.slice();
  }

  function isAllowedMode(mode) {
    return MODES.indexOf(mode) !== -1;
  }

  function readStoredMode() {
    try {
      const v = localStorage.getItem(STORAGE_KEY);
      if (isAllowedMode(v)) return v;
    } catch (_) {}
    return null;
  }

  function writeStoredMode(mode) {
    try {
      if (!isAllowedMode(mode)) return;
      localStorage.setItem(STORAGE_KEY, mode);
    } catch (_) {}
  }

  function clearStoredMode() {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (_) {}
  }

  function isLocked() {
    return !!readStoredMode();
  }

  function resolveDefaultMode() {
    const stored = readStoredMode();
    if (stored) return stored;
    return MODES[Math.floor(Math.random() * MODES.length)];
  }

  function nextMode(mode) {
    const i = MODES.indexOf(mode);
    return MODES[((i === -1 ? 0 : i) + 1) % MODES.length];
  }

  function modeLabel(mode) {
    return (MODE_META[mode] && MODE_META[mode].label) || 'BG · GEN';
  }

  function modeAria(mode) {
    // Visible label must be a prefix of the accessible name (label-content-name).
    return (MODE_META[mode] && MODE_META[mode].aria) || MODE_META.generative.aria;
  }

  window.heroBgModes = {
    STORAGE_KEY,
    MODES,
    prefersReducedMotion,
    availableModes,
    isAllowedMode,
    readStoredMode,
    writeStoredMode,
    clearStoredMode,
    isLocked,
    resolveDefaultMode,
    nextMode,
    modeLabel,
    modeAria,
  };

  function compile(gl, type, src) {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      console.error('hero-bg shader error:', gl.getShaderInfoLog(sh));
      gl.deleteShader(sh);
      return null;
    }
    return sh;
  }

  function attachPauseableCleanup(cleanup, setPaused) {
    cleanup.setPaused = setPaused;
    return cleanup;
  }

  // --- Static: no RAF, colorful CSS echo of generative palette ---
  window.initStaticBg = function initStaticBg(container) {
    const el = document.createElement('div');
    el.className = 'hero-bg-static';
    el.setAttribute('aria-hidden', 'true');
    container.appendChild(el);
    return attachPauseableCleanup(function cleanup() {
      if (el.parentElement === container) container.removeChild(el);
    }, function () {});
  };

  // --- Generative: colorful domain-warped latent field ---
  const latentVS = `
precision mediump float;
attribute vec2 position;
attribute vec2 uv;
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position, 0.0, 1.0);
}
`;

  // Mobile-safe: prefer highp; hash stays fraction-stable when fbm coords grow on mediump.
  const latentFS = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying vec2 vUv;
uniform float iTime;
uniform vec3 iResolution;
uniform vec2 uMouse;
uniform float uMouseStrength;
uniform float uBrightness;

float hash(vec2 p) {
  // Classic large-constant hashes collapse on mediump Android once |p| grows in fbm.
  // Bring coords into [0,1) first so later multiplies keep usable fraction bits.
  vec2 q = fract(p * 0.1031);
  q += dot(q, q.yx + 33.33);
  return fract((q.x + q.y) * q.y);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  float a = hash(i);
  float b = hash(i + vec2(1.0, 0.0));
  float c = hash(i + vec2(0.0, 1.0));
  float d = hash(i + vec2(1.0, 1.0));
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(a, b, u.x) + (c - a) * u.y * (1.0 - u.x) + (d - b) * u.x * u.y;
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 5; i++) {
    v += a * noise(p);
    p = p * 2.02 + vec2(1.7, 9.2);
    a *= 0.5;
  }
  return v;
}

vec3 palette(float t) {
  // Saturated latent-space ramp: violet → magenta → cyan → orange
  vec3 c1 = vec3(0.45, 0.12, 0.85);
  vec3 c2 = vec3(0.95, 0.15, 0.55);
  vec3 c3 = vec3(0.05, 0.85, 0.95);
  vec3 c4 = vec3(1.0, 0.45, 0.12);
  float x = fract(t);
  if (x < 0.33) return mix(c1, c2, clamp(x / 0.33, 0.0, 1.0));
  if (x < 0.66) return mix(c2, c3, clamp((x - 0.33) / 0.33, 0.0, 1.0));
  return mix(c3, c4, clamp((x - 0.66) / 0.34, 0.0, 1.0));
}

void main() {
  vec2 uv = vUv;
  float aspect = iResolution.x / max(iResolution.y, 1.0);
  vec2 p = (uv - 0.5) * vec2(aspect, 1.0);
  p += (uMouse - 0.5) * uMouseStrength;

  float t = iTime * 0.12;
  // Domain warp — “traverse” a latent manifold
  vec2 q = vec2(fbm(p + t), fbm(p + vec2(5.2, 1.3) - t * 0.7));
  vec2 r = vec2(
    fbm(p + 4.0 * q + vec2(1.7, 9.2) + t * 0.35),
    fbm(p + 4.0 * q + vec2(8.3, 2.8) - t * 0.25)
  );
  float n = fbm(p + 3.5 * r);

  float hue = n * 1.4 + length(r) * 0.55 + t * 0.08;
  vec3 col = palette(hue);
  col = mix(col, palette(hue + 0.18 + q.x * 0.2), 0.45);
  // True corner pools: dark only where both axes are near the edge
  float ex = smoothstep(0.55, 1.25, abs(p.x));
  float ey = smoothstep(0.4, 1.2, abs(p.y));
  float corner = ex * ey;
  float vig = mix(1.0, 0.42, corner);
  col *= vig * uBrightness;
  col = pow(max(col, vec3(0.0)), vec3(0.93));
  gl_FragColor = vec4(col, 1.0);
}
`;

  window.initLatentBg = function initLatentBg(container, opts) {
    opts = opts || {};
    const mobile = window.innerWidth < 768 || /Android|iPhone|iPad|iPod/i.test(navigator.userAgent || '');
    const dprCap = opts.dpr ?? Math.min(window.devicePixelRatio || 1, mobile ? 1.15 : 1.5);
    const timeScale = opts.timeScale ?? (mobile ? 0.7 : 1);
    const mouseStrength = opts.mouseStrength ?? 0.22;
    const brightness = opts.brightness ?? 0.9;

    const canvas = document.createElement('canvas');
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.display = 'block';
    const gl = canvas.getContext('webgl', {
      antialias: false,
      alpha: false,
      depth: false,
      stencil: false,
      powerPreference: mobile ? 'low-power' : 'default',
      failIfMajorPerformanceCaveat: false,
    });
    if (!gl) {
      console.warn('WebGL not available for latent bg');
      return window.initStaticBg(container);
    }

    const failStatic = () => {
      if (canvas.parentElement === container) container.removeChild(canvas);
      const lose = gl.getExtension('WEBGL_lose_context');
      if (lose) lose.loseContext();
      return window.initStaticBg(container);
    };

    container.appendChild(canvas);

    const vs = compile(gl, gl.VERTEX_SHADER, latentVS);
    const fs = compile(gl, gl.FRAGMENT_SHADER, latentFS);
    if (!vs || !fs) return failStatic();

    const prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      console.error('latent bg link error:', gl.getProgramInfoLog(prog));
      return failStatic();
    }
    gl.useProgram(prog);

    const posBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, posBuf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const posLoc = gl.getAttribLocation(prog, 'position');
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    const uvBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, uvBuf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 2, 0, 0, 2]), gl.STATIC_DRAW);
    const uvLoc = gl.getAttribLocation(prog, 'uv');
    gl.enableVertexAttribArray(uvLoc);
    gl.vertexAttribPointer(uvLoc, 2, gl.FLOAT, false, 0, 0);

    const U = (n) => gl.getUniformLocation(prog, n);
    const uni = {
      iTime: U('iTime'),
      iResolution: U('iResolution'),
      uMouse: U('uMouse'),
      uMouseStrength: U('uMouseStrength'),
      uBrightness: U('uBrightness'),
    };
    gl.uniform1f(uni.uMouseStrength, mouseStrength);
    gl.uniform1f(uni.uBrightness, brightness);
    // Avoid uninitialized uniform flash on first frame (some Android drivers)
    gl.uniform1f(uni.iTime, 0);
    gl.uniform2f(uni.uMouse, 0.5, 0.5);

    const mouse = { x: 0.5, y: 0.5 };
    const smooth = { x: 0.5, y: 0.5 };
    let paused = false;
    let raf = 0;
    const timeOffset = Math.random() * 40;

    function resize() {
      const w = Math.max(1, container.clientWidth || container.offsetWidth || 1);
      const h = Math.max(1, container.clientHeight || container.offsetHeight || 1);
      const cw = Math.max(1, Math.floor(w * dprCap));
      const ch = Math.max(1, Math.floor(h * dprCap));
      if (cw === canvas.width && ch === canvas.height) return;
      canvas.width = cw;
      canvas.height = ch;
      gl.viewport(0, 0, cw, ch);
      gl.uniform3f(uni.iResolution, cw, ch, cw / Math.max(ch, 1));
    }

    let resizeRaf = 0;
    let disposed = false;
    const ro = new ResizeObserver(() => {
      if (disposed || resizeRaf) return;
      resizeRaf = requestAnimationFrame(() => {
        resizeRaf = 0;
        if (!disposed) resize();
      });
    });
    ro.observe(container);
    resize();

    function onMove(e) {
      const rect = container.getBoundingClientRect();
      mouse.x = (e.clientX - rect.left) / Math.max(rect.width, 1);
      mouse.y = 1 - (e.clientY - rect.top) / Math.max(rect.height, 1);
    }
    function onTouch(e) {
      if (!e.touches || !e.touches[0]) return;
      const rect = container.getBoundingClientRect();
      mouse.x = (e.touches[0].clientX - rect.left) / Math.max(rect.width, 1);
      mouse.y = 1 - (e.touches[0].clientY - rect.top) / Math.max(rect.height, 1);
    }
    // hero-bg is pointer-events:none — listen on the hero section instead
    const eventTarget = opts.eventTarget || container.parentElement || container;
    eventTarget.addEventListener('mousemove', onMove);
    eventTarget.addEventListener('touchmove', onTouch, { passive: true });

    function frame(t) {
      if (paused) {
        raf = 0;
        return;
      }
      raf = requestAnimationFrame(frame);
      const elapsed = (t * 0.001 + timeOffset) * timeScale;
      gl.uniform1f(uni.iTime, elapsed);
      smooth.x += (mouse.x - smooth.x) * 0.06;
      smooth.y += (mouse.y - smooth.y) * 0.06;
      gl.uniform2f(uni.uMouse, smooth.x, smooth.y);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    function startLoop() {
      if (raf || paused) return;
      raf = requestAnimationFrame(frame);
    }
    function stopLoop() {
      cancelAnimationFrame(raf);
      raf = 0;
    }
    startLoop();

    return attachPauseableCleanup(function cleanup() {
      disposed = true;
      stopLoop();
      if (resizeRaf) {
        cancelAnimationFrame(resizeRaf);
        resizeRaf = 0;
      }
      ro.disconnect();
      eventTarget.removeEventListener('mousemove', onMove);
      eventTarget.removeEventListener('touchmove', onTouch);
      if (canvas.parentElement === container) container.removeChild(canvas);
      const lose = gl.getExtension('WEBGL_lose_context');
      if (lose) lose.loseContext();
    }, function setPaused(v) {
      paused = !!v;
      if (paused) stopLoop();
      else startLoop();
    });
  };
})();
