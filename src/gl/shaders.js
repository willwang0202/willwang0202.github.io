/* Shaders for the background: a domain-warped fluid seen
   through a pane of vertical reeded glass.

   Everything runs in one full-screen pass. Each fragment works
   out which reed it sits behind, bends its own horizontal
   position the way that reed would, and evaluates the fluid
   once at the bent position. The fixed shading masks are then
   applied in screen space, so they stay put while the fluid
   moves beneath them. */

export const VERTEX_SHADER = `
attribute vec2 a_position;
void main() {
  gl_Position = vec4(a_position, 0.0, 1.0);
}
`;

export const FRAGMENT_SHADER = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif

uniform vec2 u_view;      // viewport in CSS pixels
uniform float u_scale;    // drawing-buffer pixels per CSS pixel
uniform float u_time;     // seconds, starting from a random offset
uniform vec3 u_ramp[5];   // palette, darkest to brightest
uniform float u_reeds;    // number of equal-width reeds
uniform vec4 u_logo;      // logo shade: centre xy, radii xy (CSS px, from top-left)
uniform vec4 u_band;      // copy shade, as y values from the top (CSS px):
                          // starts, fully dark, starts to clear, clear
uniform float u_dim;      // 0..1 extra dimming once the reader scrolls

/* Hash without sine (Dave Hoskins): stable across GPUs and
   well behaved for the coordinate range used here. */
float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

float hash11(float p) {
  p = fract(p * 0.1031);
  p *= p + 33.33;
  p *= p + p;
  return fract(p);
}

/* Value noise with quintic interpolation, so the warped field
   has no visible grid creases. */
float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  float a = hash12(i);
  float b = hash12(i + vec2(1.0, 0.0));
  float c = hash12(i + vec2(0.0, 1.0));
  float d = hash12(i + vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

/* Each octave is rotated by an irrational-ish angle and the
   layer's drift is added after every rotation, so octaves
   travel in different directions at similar screen speeds.
   The field therefore changes shape rather than sliding, and
   with drift rates that share no common period it never
   returns to an earlier state. */
const mat2 ROT = mat2(0.8018, 0.5976, -0.5976, 0.8018);

float fbm(vec2 p, vec2 drift) {
  float sum = 0.0;
  float amp = 0.5;
  for (int i = 0; i < 5; i++) {
    sum += amp * noise(p);
    p = ROT * p * 2.03 + drift;
    amp *= 0.5;
  }
  return sum;
}

vec3 ramp(float t) {
  t = clamp(t, 0.0, 1.0) * 4.0;
  vec3 c = mix(u_ramp[0], u_ramp[1], smoothstep(0.0, 1.0, t));
  c = mix(c, u_ramp[2], smoothstep(1.0, 2.0, t));
  c = mix(c, u_ramp[3], smoothstep(2.0, 3.0, t));
  c = mix(c, u_ramp[4], smoothstep(3.0, 4.0, t));
  return c;
}

/* Three FBM layers chained by two stages of domain warping:
   q warps r, r warps f. Each layer drifts on its own heading. */
vec3 fluid(vec2 css, out float lightOut) {
  float t = u_time;
  vec2 p = css / u_view.y * 1.05;

  vec2 q = vec2(
    fbm(p + vec2(0.0, 0.0), t * vec2(0.0213, 0.0131)),
    fbm(p + vec2(5.2, 1.3), t * vec2(-0.0167, 0.0191))
  );
  vec2 r = vec2(
    fbm(p + 2.4 * q + vec2(1.7, 9.2), t * vec2(0.0119, -0.0229)),
    fbm(p + 2.4 * q + vec2(8.3, 2.8), t * vec2(-0.0247, -0.0107))
  );
  float f = fbm(p + 2.2 * r, t * vec2(0.0089, 0.0157));

  /* Right-top bright, left-bottom dark: a diagonal light term
     in the scene behind the glass, so the glass bends it too. */
  vec2 uv = vec2(css.x / u_view.x, 1.0 - css.y / u_view.y);
  float light = smoothstep(0.02, 1.08, uv.x * 0.56 + uv.y * 0.44);
  lightOut = light;

  float tone = clamp((f - 0.5) * 1.5 + 0.5, 0.0, 1.0);
  float level = tone * 0.5 + light * 0.86 - 0.24 + (length(r) - 0.75) * 0.14;

  vec3 col = ramp(level);
  /* A little of the warp vector pushes colour toward the
     glow stop, which keeps large areas from going flat. */
  col = mix(col, u_ramp[3], clamp(q.y * q.y * 0.4, 0.0, 0.28) * light);
  return col;
}

void main() {
  vec2 frag = gl_FragCoord.xy / u_scale;
  vec2 css = vec2(frag.x, u_view.y - frag.y);   // CSS px, origin top-left

  /* ── Reeded glass ─────────────────────────────────────────
     Equal-width reeds. Inside each one the view is magnified
     like a cylindrical lens, bending harder toward the edges,
     and the whole reed samples the fluid with its own lateral
     offset. Neighbouring reeds therefore disagree about what
     is behind them, which is what makes the pane read as glass. */
  float w = u_view.x / u_reeds;
  float index = floor(css.x / w);
  float fx = fract(css.x / w);
  float local = fx * 2.0 - 1.0;

  float seed = hash11(index * 7.31 + 2.0);
  float offset = (seed - 0.5) * 1.15 * w;
  float power = 0.34 + 0.1 * hash11(index * 3.17 + 11.0);
  float bend = local * (power + 0.44 * local * local) * 0.5 * w;
  vec2 sampleAt = vec2((index + 0.5) * w + bend + offset, css.y);

  float light;
  vec3 col = fluid(sampleAt, light);

  /* Restrained shading across each reed: a touch brighter on
     the side that faces the light, slightly darker at the rims. */
  col *= 1.0 + 0.05 * local - 0.085 * local * local;
  col *= 0.975 + 0.05 * hash11(index * 5.71 + 3.0);

  /* ── Fixed shading for legibility ─────────────────────────
     In screen space, after the refraction, so the shaded areas
     never move with the fluid. */
  vec3 shade = u_ramp[0] * 0.62;

  float e = length((css - u_logo.xy) / u_logo.zw);
  col = mix(col, shade, (1.0 - smoothstep(0.3, 1.0, e)) * 0.84);

  float band = smoothstep(u_band.x, u_band.y, css.y) * (1.0 - smoothstep(u_band.z, u_band.w, css.y));
  float across = mix(1.0, 0.72, smoothstep(0.4, 1.0, css.x / u_view.x));
  col = mix(col, shade, band * 0.88 * across);

  col = mix(col, shade, u_dim * 0.6);

  /* Fine rim highlights on top, measured in device pixels so
     they stay about one pixel wide at any density. They take
     their strength from the light behind them, so they all but
     vanish in the shaded areas and the glass stays legible as
     glass everywhere else. */
  float lum = dot(col, vec3(0.2126, 0.7152, 0.0722));
  float dl = fx * w * u_scale;
  float dr = (1.0 - fx) * w * u_scale;
  float rim = exp(-dl * 1.15) * 0.26 + exp(-dl * 0.16) * 0.035;
  float edgeFactor = step(0.5, index);          // no rim at the screen's left edge
  col += u_ramp[4] * rim * (0.05 + 1.3 * lum) * edgeFactor;
  col *= 1.0 - exp(-dr * 0.75) * 0.22;

  /* Dither away banding in the long dark gradients. */
  col += (hash12(gl_FragCoord.xy + fract(u_time * 7.0) * 61.0) - 0.5) * (1.6 / 255.0);

  gl_FragColor = vec4(col, 1.0);
}
`;
