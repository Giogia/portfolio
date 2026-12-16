// Hero background variants inspired by React Bits Pro effects.
// Each init* returns a pauseable cleanup, matching initLatentBg / initFaultyTerminal.
(function () {
  const VS = `
precision mediump float;
attribute vec2 position;
attribute vec2 uv;
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position, 0.0, 1.0);
}
`;

  function compile(gl, type, src) {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      console.error('hero-bg-variants shader error:', gl.getShaderInfoLog(sh));
      gl.deleteShader(sh);
      return null;
    }
    return sh;
  }

  function createPass(container, opts, fragmentSrc, onSetup) {
    opts = opts || {};
    const mobile = window.innerWidth < 768;
    const dprCap = opts.dpr ?? Math.min(window.devicePixelRatio || 1, mobile ? 1.15 : 1.4);
    const timeScale = opts.timeScale ?? (mobile ? 0.75 : 1);

    const canvas = document.createElement('canvas');
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.display = 'block';
    const gl = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'high-performance' });
    if (!gl) {
      console.warn('WebGL not available for hero variant');
      return window.initStaticBg ? window.initStaticBg(container) : function () {};
    }

    const failStatic = () => {
      if (canvas.parentElement === container) container.removeChild(canvas);
      const lose = gl.getExtension('WEBGL_lose_context');
      if (lose) lose.loseContext();
      return window.initStaticBg ? window.initStaticBg(container) : function () {};
    };

    container.appendChild(canvas);
    const vs = compile(gl, gl.VERTEX_SHADER, VS);
    const fs = compile(gl, gl.FRAGMENT_SHADER, fragmentSrc);
    if (!vs || !fs) return failStatic();

    const prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      console.error('hero-bg-variants link error:', gl.getProgramInfoLog(prog));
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
      uClick: U('uClick'),
    };

    const mouse = { x: 0.5, y: 0.5 };
    const smooth = { x: 0.5, y: 0.5 };
    let click = 0;
    let paused = false;
    let raf = 0;
    let resizeRaf = 0;
    let disposed = false;
    const timeOffset = Math.random() * 30;
    if (typeof onSetup === 'function') onSetup(gl, prog, U);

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
    function onDown() { click = 1; }
    function onUp() { click = 0; }

    const eventTarget = opts.eventTarget || container.parentElement || container;
    eventTarget.addEventListener('mousemove', onMove);
    eventTarget.addEventListener('touchmove', onTouch, { passive: true });
    eventTarget.addEventListener('mousedown', onDown);
    eventTarget.addEventListener('mouseup', onUp);
    eventTarget.addEventListener('touchstart', onDown, { passive: true });
    eventTarget.addEventListener('touchend', onUp);

    function frame(t) {
      if (paused) {
        raf = 0;
        return;
      }
      raf = requestAnimationFrame(frame);
      const elapsed = (t * 0.001 + timeOffset) * timeScale;
      gl.uniform1f(uni.iTime, elapsed);
      smooth.x += (mouse.x - smooth.x) * 0.07;
      smooth.y += (mouse.y - smooth.y) * 0.07;
      if (uni.uMouse) gl.uniform2f(uni.uMouse, smooth.x, smooth.y);
      if (uni.uClick) gl.uniform1f(uni.uClick, click);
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

    function cleanup() {
      disposed = true;
      stopLoop();
      if (resizeRaf) {
        cancelAnimationFrame(resizeRaf);
        resizeRaf = 0;
      }
      ro.disconnect();
      eventTarget.removeEventListener('mousemove', onMove);
      eventTarget.removeEventListener('touchmove', onTouch);
      eventTarget.removeEventListener('mousedown', onDown);
      eventTarget.removeEventListener('mouseup', onUp);
      eventTarget.removeEventListener('touchstart', onDown);
      eventTarget.removeEventListener('touchend', onUp);
      if (canvas.parentElement === container) container.removeChild(canvas);
      const lose = gl.getExtension('WEBGL_lose_context');
      if (lose) lose.loseContext();
    }
    cleanup.setPaused = function setPaused(v) {
      paused = !!v;
      if (paused) stopLoop();
      else startLoop();
    };
    return cleanup;
  }

  // --- Mosaic: saturated tile waves + extra motion ---
  const MOSAIC_FS = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying vec2 vUv;
uniform float iTime;
uniform vec3 iResolution;
uniform vec2 uMouse;

float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }

void main() {
  vec2 uv = vUv;
  float px = 10.0;
  vec2 res = iResolution.xy;
  float t = iTime * 0.95;
  // Domain warp before quantization — more lively tile motion
  vec2 warp = uv;
  warp += 0.035 * vec2(
    sin(uv.y * 8.0 + t * 1.1),
    cos(uv.x * 7.0 - t * 0.9)
  );
  warp += 0.04 * (uMouse - 0.5);
  vec2 guv = floor(warp * res / px) * px / res;

  float w1 = 0.5 + 0.5 * sin(guv.x * 8.0 + t) * cos(guv.y * 5.5 - t * 0.7);
  float w2 = 0.5 + 0.5 * sin((guv.x + guv.y) * 6.5 - t * 1.25);
  float w3 = 0.5 + 0.5 * cos(length(guv - 0.5 - 0.08 * vec2(sin(t * 0.4), cos(t * 0.35))) * 14.0 - t * 1.5);
  float pulse = 0.5 + 0.5 * sin(t * 0.6 + guv.x * 3.0);

  // Saturated but not neon-toy: rose / emerald / cobalt
  vec3 c1 = vec3(0.92, 0.22, 0.32);
  vec3 c2 = vec3(0.12, 0.78, 0.48);
  vec3 c3 = vec3(0.18, 0.42, 0.95);
  vec3 col = c1 * w1 + c2 * w2 + c3 * w3;
  col /= max(w1 + w2 + w3, 0.001);
  col = mix(col, col * col * 1.15, 0.25);
  col *= 0.75 + 0.35 * pulse;

  vec2 f = fract(warp * res / px);
  float edge = min(min(f.x, f.y), min(1.0 - f.x, 1.0 - f.y));
  float border = 1.0 - smoothstep(0.0, 0.09, edge);
  col *= 1.0 - border * 0.65;
  col += border * vec3(0.15, 0.18, 0.22);

  // Tile flicker + secondary ripple
  float n = hash(guv * 55.0 + floor(t * 3.0));
  col += (n - 0.5) * 0.05;
  float rip = 0.5 + 0.5 * sin(length(uv - uMouse) * 28.0 - t * 4.0);
  col += col * rip * 0.08;

  float vig = smoothstep(1.3, 0.12, length(uv - 0.5));
  col *= mix(0.55, 1.0, vig);
  gl_FragColor = vec4(col, 1.0);
}
`;

  // --- Lightspeed: sparse B/W radial streaks ---
  const LIGHTSPEED_FS = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying vec2 vUv;
uniform float iTime;
uniform vec3 iResolution;
uniform vec2 uMouse;
uniform float uClick;

float hash(float n){ return fract(sin(n) * 43758.5453); }

void main() {
  vec2 uv = (vUv - 0.5) * vec2(iResolution.z, 1.0);
  float stretch = mix(0.05, 0.02, uClick);
  uv.y *= stretch * 16.0;
  float ang = atan(uv.y, uv.x);
  float rad = length(uv);
  float speed = iTime * mix(0.42, 0.85, uClick);
  vec3 col = vec3(0.02);
  for (int i = 0; i < 6; i++) {
    float fi = float(i);
    float a = hash(fi * 13.1) * 6.28318;
    float r0 = hash(fi * 7.7);
    float r = fract(r0 + speed * (0.22 + hash(fi) * 0.55));
    float d = abs(fract((ang - a) / 6.28318 + 0.5) - 0.5) * 6.28318;
    float w = 0.012 + hash(fi * 3.3) * 0.014;
    float streak = smoothstep(w, 0.0, d) * smoothstep(0.0, 0.12, r) * smoothstep(1.15, 0.25, r);
    streak *= 0.5 + 0.5 * sin(r * 16.0 - speed * 5.0);
    float g = 0.75 + hash(fi + 5.0) * 0.25;
    col += vec3(g) * streak * (0.85 + uClick * 0.4);
  }
  float warp = 1.0 - length((uMouse - 0.5) * 1.2);
  col *= 0.9 + 0.15 * warp;
  col += vec3(0.03) * (1.0 - smoothstep(0.0, 0.5, rad));
  gl_FragColor = vec4(col, 1.0);
}
`;

  // --- Dotted waves: rising/falling dot grid ---
  const DOTTED_FS = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying vec2 vUv;
uniform float iTime;
uniform vec3 iResolution;
uniform vec2 uMouse;

void main() {
  vec2 res = iResolution.xy;
  float spacing = 18.0;
  vec2 uv = vUv * res;
  float row = floor(uv.y / spacing);
  float stagger = mod(row, 2.0) * 0.5 * spacing;
  vec2 cell = floor(vec2(uv.x - stagger, uv.y) / spacing);
  vec2 local = (vec2(uv.x - stagger, uv.y) - (cell + 0.5) * spacing) / spacing;

  vec2 p = (cell + 0.5) * spacing / res;
  p.x += stagger / res.x;
  float t = iTime * 0.85;
  float wave = sin(p.x * 9.0 + t) * cos(p.y * 7.0 - t * 0.8);
  wave += 0.35 * sin((p.x + p.y) * 11.0 - t * 1.3);
  float distM = length(p - uMouse);
  wave += 0.55 * sin(distM * 22.0 - t * 4.0) * exp(-distM * 3.5);

  float h = wave * 0.5 + 0.5;
  float radius = mix(0.02, 0.38, pow(h, 1.2));
  float d = length(local);
  float dot = smoothstep(radius, radius - 0.04, d);
  vec3 back = vec3(0.18, 0.08, 0.55);
  vec3 front = vec3(0.72, 0.62, 0.98);
  vec3 col = mix(back, front, h);
  float depth = mix(0.25, 1.0, h);
  vec3 bg = vec3(0.04, 0.04, 0.05);
  col = mix(bg, col * depth, dot);
  float fade = smoothstep(1.15, 0.25, length(vUv - 0.5) * 1.5);
  col *= mix(0.5, 1.0, fade);
  gl_FragColor = vec4(col, 1.0);
}
`;

  // --- Squircle shift: morphing squircle grid (no atan seam) ---
  const SQUIRCLE_FS = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying vec2 vUv;
uniform float iTime;
uniform vec3 iResolution;
uniform vec2 uMouse;

float sdSquircle(vec2 p, float n) {
  vec2 ap = abs(p);
  return pow(pow(ap.x, n) + pow(ap.y, n), 1.0 / n) - 1.0;
}

void main() {
  // Pixel-stable UV — avoid polar/atan (left-side branch cut)
  vec2 uv = (vUv - 0.5) * vec2(iResolution.x / max(iResolution.y, 1.0), 1.0);
  float t = iTime * 0.28;
  float ca = cos(t * 0.35);
  float sa = sin(t * 0.35);
  vec2 ru = mat2(ca, -sa, sa, ca) * uv;
  ru += (uMouse - 0.5) * 0.55;

  float freq = 18.0;
  vec2 guv = ru * freq;
  // Soft wave displace — continuous, no spiral seam
  guv += vec2(
    sin(guv.y * 0.55 + t) * 0.55,
    cos(guv.x * 0.5 - t * 0.8) * 0.45
  ) * 0.85;

  vec2 cell = floor(guv);
  vec2 f = fract(guv) * 2.0 - 1.0;
  float morph = 2.2 + 2.2 * (0.5 + 0.5 * sin(t * 0.9 + cell.x * 0.35 + cell.y * 0.4));
  float d = sdSquircle(f * 1.12, morph);
  float line = smoothstep(0.07, 0.0, abs(d));
  float fill = smoothstep(0.25, -0.02, d) * 0.12;

  // Darker mint / ice — keep hero text readable
  // Darker mint / ice — keep hero text readable
  vec3 tint = vec3(0.22, 0.48, 0.42);
  vec3 tint2 = vec3(0.28, 0.38, 0.55);
  vec3 col = vec3(0.0);
  col += mix(tint, tint2, 0.5 + 0.5 * sin(t + cell.x * 0.2)) * line * 1.15;
  col += tint * fill * 0.7;
  col.r += line * 0.06 * sin(t * 1.3 + length(ru) * 5.0);
  float fall = exp(-length(ru) * 1.45);
  col *= 0.28 + 0.75 * fall;
  col += vec3(0.01, 0.015, 0.02);
  gl_FragColor = vec4(col, 1.0);
}
`;

  // --- Neural tunnel: cool complementary filaments on near-black ---
  const NEURAL_FS = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying vec2 vUv;
uniform float iTime;
uniform vec3 iResolution;
uniform vec2 uMouse;
uniform vec3 uBase;
uniform vec3 uHot;
uniform vec3 uHot2;

float gyroid(vec3 p) {
  return abs(dot(sin(p), cos(p.yzx)));
}

void main() {
  vec2 uv = (vUv - 0.5) * vec2(iResolution.z, 1.0);
  uv += (uMouse - 0.5) * 0.22;
  float t = iTime * 0.55;
  vec3 ro = vec3(0.0, 0.0, t);
  vec3 rd = normalize(vec3(uv, 0.85));

  float dAcc = 0.0;
  float glow = 0.0;
  for (int i = 0; i < 28; i++) {
    vec3 p = ro + rd * dAcc;
    float s = 1.0;
    float d = 1e3;
    for (int o = 0; o < 5; o++) {
      float g = gyroid(p * s + float(o) * 1.7) - 0.7;
      d = min(d, g / s);
      p += 0.15 * cos(p.zxy * s);
      s *= 1.35;
    }
    d = abs(d) * 0.55 + 0.002;
    glow += exp(-d * 18.0);
    dAcc += d;
    if (dAcc > 8.0) break;
  }

  float bands = 0.5 + 0.5 * sin(dAcc * 4.5 + t * 2.0);
  vec3 filament = mix(uHot, uHot2, bands);
  // Original contribution — dark field, readable type, accents carry the hue
  vec3 col = uBase + filament * glow * 0.048 * (0.7 + 0.5 * bands);
  col = pow(col, vec3(1.05));
  // Soft box vignette — darkens left/right/top/bottom evenly (not corners-only)
  float ax = 1.0 - smoothstep(0.06, 0.62, abs(uv.x));
  float ay = 1.0 - smoothstep(0.1, 0.72, abs(uv.y));
  float vig = ax * ay;
  vig = vig * vig * (3.0 - 2.0 * vig);
  col *= mix(0.28, 1.0, vig);
  gl_FragColor = vec4(col, 1.0);
}
`;

  // --- Grain wave: grainy color ribbons ---
  const GRAIN_FS = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying vec2 vUv;
uniform float iTime;
uniform vec3 iResolution;
uniform vec2 uMouse;

float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }

void main() {
  vec2 uv = (vUv - 0.5) * vec2(iResolution.z, 1.0);
  uv *= 0.75;
  float t = iTime * 0.5;
  vec3 col = vec3(0.0);
  float mousePull = (uMouse.x - 0.5) * 0.35;

  for (int i = 0; i < 22; i++) {
    float fi = float(i);
    float y = (fi / 21.0 - 0.5) * 1.7;
    float speed = t * (1.0 + fi * 0.006);
    float amp = 0.22 + 0.08 * sin(fi * 0.7);
    float wave = sin(uv.x * 3.4 + speed + fi * 0.35 + mousePull) * amp;
    wave += 0.08 * sin(uv.x * 7.0 - speed * 1.3 + fi);
    float d = abs(uv.y - (y + wave));
    float line = smoothstep(0.035, 0.0, d);
    vec3 a = vec3(1.0, 0.4, 0.4);
    vec3 b = vec3(0.4, 0.4, 1.0);
    vec3 c = mix(a, b, fi / 21.0);
    col += c * line * (0.55 + 0.45 * (1.0 - fi / 21.0));
  }

  float g = hash(vUv * iResolution.xy + fract(iTime) * 20.0);
  col += (g - 0.5) * 0.12;
  col *= 0.9;
  float vig = smoothstep(1.3, 0.2, length(uv));
  col *= mix(0.35, 1.0, vig);
  gl_FragColor = vec4(col, 1.0);
}
`;

  window.initMosaicBg = function (container, opts) {
    return createPass(container, opts, MOSAIC_FS);
  };
  window.initLightspeedBg = function (container, opts) {
    return createPass(container, opts, LIGHTSPEED_FS);
  };
  window.initDottedWavesBg = function (container, opts) {
    return createPass(container, opts, DOTTED_FS);
  };
  window.initSquircleShiftBg = function (container, opts) {
    return createPass(container, opts, SQUIRCLE_FS);
  };
  window.initNeuralTunnelBg = function (container, opts) {
    // Near-black base (original contrast) + teal / orchid accents (~0.55 hue apart)
    const base = [0.02, 0.025, 0.04];
    const hot = [0.32, 0.78, 0.74];   // teal-cyan
    const hot2 = [0.72, 0.42, 0.68];  // soft orchid
    return createPass(container, opts, NEURAL_FS, (gl, prog, U) => {
      gl.uniform3fv(U('uBase'), new Float32Array(base));
      gl.uniform3fv(U('uHot'), new Float32Array(hot));
      gl.uniform3fv(U('uHot2'), new Float32Array(hot2));
    });
  };
  window.initGrainWaveBg = function (container, opts) {
    return createPass(container, opts, GRAIN_FS);
  };
})();
