import { VERTEX_SHADER, FRAGMENT_SHADER } from './shaders.js';

/* About 30 frames a second: the fluid moves slowly enough that
   more frames would only spend battery. */
const FRAME_MS = 1000 / 30;

/* Drawing-buffer pixel budget. The fluid is soft, so a dense
   screen does not need every device pixel; the reed rims are
   computed in device pixels and stay crisp regardless. */
const MAX_PIXELS = 2.4e6;
const MIN_PIXELS = 0.7e6;
const MAX_SCALE = 2;

const PALETTE_FADE_MS = 1400;

/* Seconds of fluid time per second of wall time. */
const FLOW_SPEED = 0.8;

/* A random starting point, so every visit opens on a different
   state of the same fluid. */
const TIME_ORIGIN = 200 + Math.random() * 900;

function compile(gl, type, source) {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const log = gl.getShaderInfoLog(shader);
    gl.deleteShader(shader);
    throw new Error(`Shader failed to compile: ${log}`);
  }
  return shader;
}

function buildProgram(gl) {
  const program = gl.createProgram();
  gl.attachShader(program, compile(gl, gl.VERTEX_SHADER, VERTEX_SHADER));
  gl.attachShader(program, compile(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER));
  gl.bindAttribLocation(program, 0, 'a_position');
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    throw new Error(`Program failed to link: ${gl.getProgramInfoLog(program)}`);
  }
  return program;
}

function toLinearArray(ramp) {
  const out = new Float32Array(15);
  ramp.forEach((hex, i) => {
    const value = parseInt(hex.slice(1), 16);
    out[i * 3] = ((value >> 16) & 255) / 255;
    out[i * 3 + 1] = ((value >> 8) & 255) / 255;
    out[i * 3 + 2] = (value & 255) / 255;
  });
  return out;
}

const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/**
 * Returns null when WebGL is unavailable or the shader cannot
 * be built, so the caller can fall back to a solid colour.
 */
export function createFluidRenderer(canvas, { onLost, onRestored, onFirstFrame } = {}) {
  const attributes = {
    alpha: false,
    antialias: false,
    depth: false,
    stencil: false,
    premultipliedAlpha: false,
    preserveDrawingBuffer: false,
    powerPreference: 'low-power'
  };

  const gl = canvas.getContext('webgl', attributes) || canvas.getContext('experimental-webgl', attributes);
  if (!gl) return null;

  let program = null;
  let uniforms = null;

  function init() {
    program = buildProgram(gl);
    gl.useProgram(program);

    /* One triangle that covers the screen. */
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

    const at = (name) => gl.getUniformLocation(program, name);
    uniforms = {
      view: at('u_view'),
      scale: at('u_scale'),
      time: at('u_time'),
      ramp: at('u_ramp[0]'),
      reeds: at('u_reeds'),
      logo: at('u_logo'),
      band: at('u_band'),
      dim: at('u_dim')
    };
  }

  try {
    init();
  } catch (error) {
    console.warn('[fluid] WebGL unavailable, using a solid colour:', error);
    return null;
  }

  const state = {
    view: [1, 1],
    scale: 1,
    budget: MAX_PIXELS,
    reeds: 12,
    logo: [0, 0, 1, 1],
    band: [1e5, 1e5 + 1, 2e5, 2e5 + 1],
    dim: 0,
    ramp: null,
    rampFrom: null,
    rampTo: null,
    fadeStart: 0,
    elapsed: 0,
    animating: false,
    lost: false,
    drawn: false
  };

  let raf = 0;
  let lastFrame = 0;
  let lastTick = 0;

  /* Frame-rate watch: if the GPU cannot hold the target for a
     couple of seconds, shrink the pixel budget a step. */
  let watchStart = 0;
  let watchFrames = 0;

  function applySize() {
    const [w, h] = state.view;
    const dpr = window.devicePixelRatio || 1;
    const scale = Math.max(0.5, Math.min(dpr, MAX_SCALE, Math.sqrt(state.budget / (w * h))));
    const width = Math.max(1, Math.round(w * scale));
    const height = Math.max(1, Math.round(h * scale));
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    state.scale = width / w;
  }

  function currentRamp(now) {
    if (!state.rampTo) return state.ramp;
    const progress = Math.min(1, (now - state.fadeStart) / PALETTE_FADE_MS);
    const k = ease(progress);
    const out = state.ramp;
    for (let i = 0; i < 15; i++) out[i] = state.rampFrom[i] + (state.rampTo[i] - state.rampFrom[i]) * k;
    if (progress >= 1) {
      state.rampFrom = null;
      state.rampTo = null;
    }
    return out;
  }

  function draw(now) {
    if (state.lost || !state.ramp) return;
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(uniforms.view, state.view[0], state.view[1]);
    gl.uniform1f(uniforms.scale, state.scale);
    gl.uniform1f(uniforms.time, TIME_ORIGIN + state.elapsed);
    gl.uniform3fv(uniforms.ramp, currentRamp(now));
    gl.uniform1f(uniforms.reeds, state.reeds);
    gl.uniform4fv(uniforms.logo, state.logo);
    gl.uniform4fv(uniforms.band, state.band);
    gl.uniform1f(uniforms.dim, state.dim);
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    if (!state.drawn) {
      state.drawn = true;
      onFirstFrame?.();
    }
  }

  function loop(now) {
    raf = requestAnimationFrame(loop);
    const since = now - lastFrame;
    if (since < FRAME_MS - 1) return;
    lastFrame = now - (since % FRAME_MS);

    /* Time only advances while frames are being drawn, so a
       hidden tab resumes where it left off instead of jumping. */
    const step = lastTick ? Math.min(now - lastTick, 100) : 0;
    lastTick = now;
    state.elapsed += (step / 1000) * FLOW_SPEED;

    draw(now);
    watchBudget(now);
  }

  function watchBudget(now) {
    if (!watchStart) {
      watchStart = now;
      watchFrames = 0;
      return;
    }
    watchFrames++;
    const span = now - watchStart;
    if (span < 2500) return;
    const fps = (watchFrames * 1000) / span;
    if (fps < 22 && state.budget > MIN_PIXELS) {
      state.budget = Math.max(MIN_PIXELS, state.budget * 0.7);
      applySize();
    }
    watchStart = now;
    watchFrames = 0;
  }

  /* With nothing animating, changes are drawn on demand. */
  let pending = 0;
  function requestDraw() {
    if (state.animating || pending) return;
    pending = requestAnimationFrame((now) => {
      pending = 0;
      draw(now);
      /* Keep drawing on demand until a palette fade finishes. */
      if (state.rampTo) requestDraw();
    });
  }

  function handleLost(event) {
    event.preventDefault();
    state.lost = true;
    cancelAnimationFrame(raf);
    raf = 0;
    onLost?.();
  }

  function handleRestored() {
    try {
      init();
      state.lost = false;
      applySize();
      if (state.animating) {
        lastTick = 0;
        raf = requestAnimationFrame(loop);
      } else {
        requestDraw();
      }
      onRestored?.();
    } catch (error) {
      console.warn('[fluid] could not restore WebGL:', error);
    }
  }

  canvas.addEventListener('webglcontextlost', handleLost);
  canvas.addEventListener('webglcontextrestored', handleRestored);

  return {
    resize(width, height) {
      state.view = [Math.max(1, width), Math.max(1, height)];
      applySize();
      requestDraw();
    },

    setLayout({ reeds, logo, band }) {
      if (reeds) state.reeds = reeds;
      if (logo) state.logo = logo;
      if (band) state.band = band;
      requestDraw();
    },

    setDim(value) {
      state.dim = value;
      requestDraw();
    },

    setPalette(ramp, { instant = false } = {}) {
      const next = toLinearArray(ramp);
      if (!state.ramp || instant) {
        state.ramp = next;
        state.rampFrom = null;
        state.rampTo = null;
      } else {
        state.rampFrom = Float32Array.from(state.ramp);
        state.rampTo = next;
        state.fadeStart = performance.now();
      }
      requestDraw();
    },

    /* Animate the fluid, or hold a single still frame. */
    setAnimating(animating) {
      if (animating === state.animating) return;
      state.animating = animating;
      cancelAnimationFrame(raf);
      raf = 0;
      if (animating && !state.lost) {
        lastTick = 0;
        lastFrame = 0;
        watchStart = 0;
        raf = requestAnimationFrame(loop);
      } else {
        requestDraw();
      }
    },

    destroy() {
      cancelAnimationFrame(raf);
      cancelAnimationFrame(pending);
      canvas.removeEventListener('webglcontextlost', handleLost);
      canvas.removeEventListener('webglcontextrestored', handleRestored);
    }
  };
}
