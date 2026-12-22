/**
 * Колодец света. Смотришь вверх в шахту из шести колец с чёткими кромками.
 * Шейдер считает не цвет, а глубину x от 0 (ядро) до 6 (тьма), и только в конце
 * берёт по ней цвет из палитры. Поэтому свет гаснет через свои же оттенки
 * (жёлтый, янтарь, вино), а не сереет. Ни шума, ни шагов по лучу: хватает и слабого телефона.
 */
export const WELL = `
precision highp float;
varying vec2 v;
uniform vec2 uRes, uAt, uLook, uStretch;
uniform float uR[6];
uniform vec3 uC[7];
uniform float uSoft, uDawn, uQuiet, uShade, uFloor, uLight, uLean;

float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }

vec3 ramp(float x) {
  vec3 c = uC[0];
  for (int i = 1; i < 7; i++) c = mix(c, uC[i], clamp(x - float(i - 1), 0., 1.));
  return c;
}

void main() {
  vec2 p = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y) - uAt;
  float core = uR[0];
  float x = 6.;

  for (int i = 5; i >= 0; i--) {
    float f = float(i) / 5.;
    float R = uR[i];
    float inner = 0.;
    // GLSL ES 1.0: индексы только из счётчика цикла.
    if (i == 1) inner = uR[0];
    if (i == 2) inner = uR[1];
    if (i == 3) inner = uR[2];
    if (i == 4) inner = uR[3];
    if (i == 5) inner = uR[4];

    // Чем ближе кольцо к ядру, тем оно глубже и тем сильнее сдвигается за взглядом.
    vec2 shift = uLook * core * .16 * (1. - f) + vec2(uLean * core * .3 * (1. - f), 0.);
    vec2 axis = R * mix(vec2(1.), uStretch, smoothstep(.1, 1., f));
    float d = length((p - shift) / axis);
    float w = mix(1.1 / min(axis.x, axis.y), .14 + .5 * f, uSoft);
    float inside = 1. - smoothstep(1. - w, 1. + w, d);

    // Свет переливается через кромку на соседнее, более глубокое кольцо.
    x -= exp(-max(0., d - 1.) * mix(4.6, 3., f)) * (1. - inside) * .34;

    float t = i == 0 ? d : clamp((d * R - inner) / max(1., R - inner), 0., 1.);
    float face = i == 0 ? .34 * smoothstep(.2, 1., t) : float(i) - .04 + .42 * t * t;
    x = mix(x, face, inside);
  }

  // Ядро горит всегда; кольца можно приглушить. Под орбом всегда стоит текст, там свет уходит вглубь.
  float around = smoothstep(.2, 1.6, x);
  float low = smoothstep(.95, 2.35, p.y / uFloor) * uShade;
  x += around * (uQuiet * 1.9 + low * 3.6) + (1. - uLight) * 2.6;

  vec3 col = ramp(clamp(x, 0., 6.));
  // Дизеринг: без него на тёмных переходах видны ступеньки.
  col += (hash(gl_FragCoord.xy) - .5) * mix(.016, .01, uDawn);
  gl_FragColor = vec4(clamp(col, 0., 1.), 1.);
}
`
