import { fragment } from './glsl';

/** Scrolltide Shaders: ORBS — Drop-a-Line 暗黑暖光颗粒渐变，电影级光池缓慢闭环漂移 */
export const ORBS = fragment(
  ['#050507', '#ff5a26', '#ffb347', '#c0481e', '#fff4e6'],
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

/** Scrolltide Shaders: ORBS_LIGHT — 珍珠白基底 + 珊瑚/晴空/芒果/丁香柔和极光流体光池 */
export const ORBS_LIGHT = fragment(
  ['#faf8f4', '#ff6b4a', '#38bdf8', '#fbbf24', '#a78bfa'],
  { RADIUS: 0.44, INTENSITY: 0.68, GRAIN: 0.022, VIGNETTE: 0.04 },
  `
float orbWeight(vec2 p, vec2 centre) {
  vec2 d = p - centre;
  return clamp(INTENSITY * exp(-dot(d, d) / (RADIUS * RADIUS)), 0.0, 0.78);
}

void main() {
  vec2 frag = gl_FragCoord.xy;
  vec2 p = (frag - 0.5 * u_resolution) / u_resolution.y;
  float a = TAU * u_progress;
  vec3 c = st_toLinear(PAL_0);
  c = mix(c, st_toLinear(PAL_1), orbWeight(p, vec2(0.34 * cos(a), 0.18 * sin(2.0 * a))));
  c = mix(c, st_toLinear(PAL_2), orbWeight(p, vec2(0.32 * cos(-a + 2.1), 0.22 * sin(-a + 2.1))));
  c = mix(c, st_toLinear(PAL_3), orbWeight(p, vec2(0.36 * sin(2.0 * a + 4.2), 0.16 * cos(a + 4.2))) * 0.78);
  c = mix(c, st_toLinear(PAL_4), orbWeight(p, vec2(-0.28 * sin(a + 1.1), 0.22 * cos(2.0 * a))) * 0.7);
  fragColor = vec4(st_finish(c, frag, u_progress), 1.0);
}`,
);

/** Scrolltide Shaders: CONTOURS — 工程地形等高线 + 胶片颗粒 */
export const CONTOURS = fragment(
  ['#050507', '#111116', '#25242b', '#ff5a26', '#f5f5f7'],
  { SCALE: 1.9, LINES: 10, WIDTH: 1.35, PERIOD_CELLS: 2, GRAIN: 0.024, VIGNETTE: 0.32 },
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
  fragColor = vec4(st_finish(mix(ground, ink, line * 0.55), frag, u_progress), 1.0);
}`,
);

/** Scrolltide Shaders: CONTOURS_LIGHT — 珍珠白基底 + 珊瑚橙与晴空蓝工程等高线动态地形 */
export const CONTOURS_LIGHT = fragment(
  ['#fbf9f5', '#edf3fc', '#dfeafa', '#ff5a36', '#0ea5e9'],
  { SCALE: 1.9, LINES: 10, WIDTH: 1.55, PERIOD_CELLS: 2, GRAIN: 0.018, VIGNETTE: 0.03 },
  `
void main() {
  vec2 frag = gl_FragCoord.xy;
  vec2 p = (frag - 0.5 * u_resolution) / u_resolution.y * SCALE;
  float n = st_fbm(p, u_progress, PERIOD_CELLS, 4);
  float h = n * LINES;
  float dist = abs(fract(h + 0.5) - 0.5) / max(fwidth(h), 1e-4);
  float line = 1.0 - smoothstep(WIDTH * 0.5 - 0.5, WIDTH * 0.5 + 0.5, dist);
  float level = clamp(n * 0.5 + 0.5, 0.0, 1.0);
  vec3 ground = mix(st_toLinear(PAL_0), st_toLinear(PAL_2), level * 0.78);
  vec3 ink = mix(st_toLinear(PAL_3), st_toLinear(PAL_4), smoothstep(0.28, 0.78, level));
  fragColor = vec4(st_finish(mix(ground, ink, line * 0.62), frag, u_progress), 1.0);
}`,
);
