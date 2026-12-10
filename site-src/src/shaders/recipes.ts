import { fragment } from './glsl';

/** Scrolltide Shaders: ORBS — 黑曜暖铜颗粒薄膜渐变，低饱和金属光池缓慢闭环漂移 */
export const ORBS = fragment(
  ['#09090b', '#e85d2a', '#d98245', '#993a17', '#f3f0ea'],
  { RADIUS: 0.38, INTENSITY: 1.15, GRAIN: 0.048, VIGNETTE: 0.25 },
  `
vec3 orb(vec2 p, vec2 centre, vec3 colour) {
  vec2 d = p - centre;
  return st_toLinear(colour) * INTENSITY * exp(-dot(d, d) / (RADIUS * RADIUS));
}

void main() {
  vec2 frag = gl_FragCoord.xy;
  vec2 p = (frag - 0.5 * u_resolution) / u_resolution.y;
  float a = TAU * u_progress;
  vec3 c = st_toLinear(PAL_0);
  c += orb(p, vec2(0.34 * cos(a), 0.2 * sin(2.0 * a)), PAL_1);
  c += orb(p, vec2(0.3 * cos(-a + 2.1), 0.24 * sin(-a + 2.1)), PAL_2);
  c += orb(p, vec2(0.36 * sin(2.0 * a + 4.2), 0.18 * cos(a + 4.2)), PAL_3);
  c = c / (1.0 + 0.55 * c);
  c = mix(c, st_toLinear(PAL_4), smoothstep(0.75, 1.4, max(c.r, max(c.g, c.b))) * 0.35);
  fragColor = vec4(st_finish(c, frag, u_progress), 1.0);
}`,
);

/** Scrolltide Shaders: CONTOURS — 黑曜石工程地形等高线 + 信号铜橙线条 + 胶片颗粒 */
export const CONTOURS = fragment(
  ['#09090b', '#121216', '#242329', '#e85d2a', '#e8e6e1'],
  { SCALE: 1.9, LINES: 10, WIDTH: 1.38, PERIOD_CELLS: 2, GRAIN: 0.024, VIGNETTE: 0.32 },
  `
void main() {
  vec2 frag = gl_FragCoord.xy;
  vec2 p = (frag - 0.5 * u_resolution) / u_resolution.y * SCALE;
  float n = st_fbm(p, u_progress, PERIOD_CELLS, 4);
  float h = n * LINES;
  float dist = abs(fract(h + 0.5) - 0.5) / max(fwidth(h), 1e-4);
  float line = 1.0 - smoothstep(WIDTH * 0.5 - 0.5, WIDTH * 0.5 + 0.5, dist);
  float level = n * 0.5 + 0.5;
  vec3 ground = st_ramp(0.08 + 0.22 * level);
  vec3 ink = st_ramp(0.5 + 0.45 * smoothstep(0.35, 0.85, level));
  fragColor = vec4(st_finish(mix(ground, ink, line * 0.62), frag, u_progress), 1.0);
}`,
);
