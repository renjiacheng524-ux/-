/** Version, precision, the uniforms the runtime sets, and the output. Every fragment starts with it. */
export const HEADER = `#version 300 es
precision highp float;
precision highp int;
uniform vec2 u_resolution;   // drawing buffer, device pixels
uniform float u_time;        // seconds into the loop
uniform float u_progress;    // 0-1 through the loop
uniform float u_period;      // seconds per loop
uniform int u_seed;
out vec4 fragColor;
#define TAU 6.28318530718
`;

export const NOISE = `
// A 32-bit integer finaliser (constants from Chris Wellons' hash-prospector, public domain).
uint st_mix(uint x) {
  x ^= x >> 16; x *= 0x7feb352du;
  x ^= x >> 15; x *= 0x846ca68bu;
  x ^= x >> 16;
  return x;
}

// Hashes an integer lattice point. Negative coordinates are fine: int to uint keeps the bits.
uint st_hash(ivec3 c) {
  uvec3 u = uvec3(c);
  return st_mix(u.x * 0x8da6b343u ^ st_mix(u.y * 0xd8163841u ^ st_mix(u.z * 0xcb1ab31fu ^ uint(u_seed))));
}

// 0-1, 24 bits of it.
float st_rand(ivec3 c) {
  return float(st_hash(c) >> 8) * (1.0 / 16777216.0);
}

vec3 st_grad(ivec3 c) {
  uint h = st_hash(c);
  return vec3(float(h & 1023u), float((h >> 10) & 1023u), float((h >> 20) & 1023u)) / 511.5 - 1.0;
}

// Gradient noise, roughly -1 to 1. Its z axis repeats every \`period\` cells; z must be >= 0.
float st_noise(vec3 p, int period) {
  ivec3 i = ivec3(floor(p));
  vec3 f = fract(p);
  vec3 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  int z0 = i.z % period;
  int z1 = (z0 + 1) % period;
  float a = dot(st_grad(ivec3(i.x,     i.y,     z0)), f - vec3(0.0, 0.0, 0.0));
  float b = dot(st_grad(ivec3(i.x + 1, i.y,     z0)), f - vec3(1.0, 0.0, 0.0));
  float c = dot(st_grad(ivec3(i.x,     i.y + 1, z0)), f - vec3(0.0, 1.0, 0.0));
  float d = dot(st_grad(ivec3(i.x + 1, i.y + 1, z0)), f - vec3(1.0, 1.0, 0.0));
  float e = dot(st_grad(ivec3(i.x,     i.y,     z1)), f - vec3(0.0, 0.0, 1.0));
  float g = dot(st_grad(ivec3(i.x + 1, i.y,     z1)), f - vec3(1.0, 0.0, 1.0));
  float h = dot(st_grad(ivec3(i.x,     i.y + 1, z1)), f - vec3(0.0, 1.0, 1.0));
  float k = dot(st_grad(ivec3(i.x + 1, i.y + 1, z1)), f - vec3(1.0, 1.0, 1.0));
  return 1.6 * mix(mix(mix(a, b, u.x), mix(c, d, u.x), u.y), mix(mix(e, g, u.x), mix(h, k, u.x), u.y), u.z);
}

// fbm that loops at progress 1: octave k runs its z through period * 2^k cells.
float st_fbm(vec2 p, float progress, int period, int octaves) {
  float sum = 0.0;
  float amp = 0.5;
  int per = period;
  mat2 turn = mat2(0.8, 0.6, -0.6, 0.8);
  for (int k = 0; k < 8; k++) {
    if (k >= octaves) break;
    sum += amp * st_noise(vec3(p, progress * float(per)), per);
    p = turn * p * 2.03 + vec2(13.1, 7.7);
    amp *= 0.5;
    per *= 2;
  }
  return sum;
}
`;

export const COLOR = `
#ifndef GRAIN
#define GRAIN 0.035
#endif
#ifndef VIGNETTE
#define VIGNETTE 0.35
#endif

vec3 st_toLinear(vec3 c) { return pow(c, vec3(2.2)); }
vec3 st_toSrgb(vec3 c) { return pow(max(c, 0.0), vec3(1.0 / 2.2)); }

vec3 st_ramp(float x) {
  x = clamp(x, 0.0, 1.0) * 4.0;
  vec3 c = mix(st_toLinear(PAL_0), st_toLinear(PAL_1), smoothstep(0.0, 1.0, x));
  c = mix(c, st_toLinear(PAL_2), smoothstep(1.0, 2.0, x));
  c = mix(c, st_toLinear(PAL_3), smoothstep(2.0, 3.0, x));
  return mix(c, st_toLinear(PAL_4), smoothstep(3.0, 4.0, x));
}

vec3 st_finish(vec3 linear, vec2 frag, float progress) {
  vec2 uv = frag / u_resolution;
  float edge = 1.0 - smoothstep(0.2, 1.2, length((uv - 0.5) * vec2(u_resolution.x / u_resolution.y, 1.0)) * 1.1);
  linear *= mix(1.0 - VIGNETTE, 1.0, edge);
  int frame = int(progress * u_period * 24.0);
  ivec3 cell = ivec3(ivec2(frag), frame);
  vec3 c = st_toSrgb(linear);
  c += (st_rand(cell) - 0.5) * GRAIN;
  c += (st_rand(cell + ivec3(0, 0, 7919)) + st_rand(cell + ivec3(0, 0, 104729)) - 1.0) / 255.0;
  return clamp(c, 0.0, 1.0);
}
`;

export function vec3(hex: string) {
  const n = parseInt(hex.replace('#', ''), 16);
  return `vec3(${[(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => (v / 255).toFixed(3)).join(', ')})`;
}

export function fragment(
  palette: [string, string, string, string, string],
  defines: Record<string, number | string>,
  main: string,
) {
  const pal = palette.map((hex, i) => `#define PAL_${i} ${vec3(hex)}`).join('\n');
  const tune = Object.entries(defines)
    .map(([k, v]) => `#define ${k} ${typeof v === 'number' ? (Number.isInteger(v) && !/^(PERIOD_CELLS|OCTAVES|STEPS)$/.test(k) ? v.toFixed(1) : String(v)) : v}`)
    .join('\n');
  return `${HEADER}\n${pal}\n${tune}\n${NOISE}\n${COLOR}\n${main}`;
}
