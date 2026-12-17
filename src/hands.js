import { T, group, oval, bake, stick } from './shape.js'
import { sweep, tint } from './model.js'
import { peach, sleeve, white, royal, navy } from './uniform.js'
const rose = 0xffad94,
  shade = 0xd78369
export function finger(g, base, mid, tip, r, detail = 10) {
  const unit = tip.map((n, i) => n - mid[i]),
    len = Math.hypot(...unit)
  const cap = (d, s, c) => [...tip.map((n, i) => n + (r * d * unit[i]) / len), r * s, c]
  const interp = (a, b, u) => a.map((x, i) => x + (b[i] - x) * u)
  sweep(
    g,
    [
      [...base, r * 0.84, tint(rose, 0.86)],
      [...interp(base, mid, 0.46), r * 1.06, peach],
      [...mid, r, peach],
      [...interp(mid, tip, 0.49), r * 0.956, peach],
      cap(0, 0.895, peach),
      cap(0.49, 0.746, peach),
      cap(0.79, 0.414, rose),
      cap(0.9, 0.01, rose),
    ],
    detail,
  )
}
function writingHand(g) {
  // The grip has its own reference frame. Pencil tip, thumb and forefinger
  // follow one rigid movement, leaving the other hand free to hold the page.
  sweep(
    g,
    [
      [-0.048, -0.12, 0.282, 0.041, shade, 0.038],
      [-0.036, -0.121, 0.336, 0.044, peach, 0.038],
      [-0.019, -0.118, 0.362, 0.059, peach, 0.05],
      [0.002, -0.118, 0.388, 0.064, peach, 0.052],
      [0.013, -0.12, 0.411, 0.052, peach, 0.047],
      [0.023, -0.135, 0.431, 0.027, rose, 0.027],
      [0.026, -0.133, 0.438, 0.001, shade],
    ],
    16,
  )
  finger(g, [0.016, -0.11, 0.359], [0.065, -0.104, 0.394], [0.085, -0.111, 0.445], 0.022)
  // Lacquered pen, silver ferrule, short clip and graphite nib.
  const tip = [0.132, -0.196, 0.519]
  const axis = [-0.165, 0.23, -0.143]
  const at = (t) => axis.map((x, i) => x * t + tip[i])
  const barrel = (a, b, r, c, r2 = r) => stick(g, c, at(a), at(b), r, r2, 14)
  barrel(0, 0.033, 0.0014, 0x292532, 0.0042)
  barrel(0.033, 0.116, 0.0042, 0xe7e2d5, 0.011)
  barrel(0.116, 0.18, 0.0115, 0xcd2235)
  barrel(0.18, 0.55, 0.0115, 0x9e172c)
  barrel(0.55, 0.579, 0.0123, 0xffdec2)
  barrel(0.579, 0.914, 0.0122, 0xec2635)
  barrel(0.914, 0.936, 0.0126, 0xe5a449)
  barrel(0.936, 1, 0.012, white)
  oval(g, white, ...at(1), 0.012, 0.011, 0.012)
  stick(
    g,
    white,
    at(0.94).map((v, i) => v + (i === 2 ? 0.013 : 0)),
    at(0.745).map((v, i) => v + (i === 2 ? 0.015 : 0)),
    0.0032,
  )
  finger(g, [-0.018, -0.096, 0.37], [0.013, -0.074, 0.449], [0.079, -0.109, 0.49], 0.0195, 12)
  finger(g, [-0.019, -0.108, 0.385], [0.013, -0.108, 0.441], [0.061, -0.137, 0.469], 0.0185)
  finger(g, [-0.032, -0.133, 0.38], [0.006, -0.138, 0.43], [0.043, -0.156, 0.453], 0.017)
  finger(g, [-0.02, -0.154, 0.373], [-0.001, -0.159, 0.418], [0.03, -0.173, 0.443], 0.015)
}
function restHand(g) {
  sweep(
    g,
    [
      [0.009, -0.125, 0.263, 0.036, shade, 0.035],
      [-0.032, -0.129, 0.312, 0.045, peach, 0.035],
      [-0.046, -0.14, 0.352, 0.056, peach, 0.04],
      [-0.058, -0.14, 0.384, 0.064, peach, 0.039],
      [-0.07, -0.139, 0.411, 0.056, peach, 0.03],
      [-0.07, -0.142, 0.436, 0.001, rose],
    ],
    16,
  )
  finger(g, [-0.071, -0.139, 0.352], [-0.113, -0.15, 0.378], [-0.135, -0.172, 0.42], 0.0185)
  for (let j = 0; j < 4; j++) {
    const x = -0.107 + 0.028 * j,
      z = [0.49, 0.493, 0.477, 0.455][j]
    finger(
      g,
      [x, -0.142, 0.397],
      [x + (j - 2) * 0.003, -0.149, 0.431],
      [x + (j - 2) * 0.006 - 0.006, -0.181, z],
      0.016 - j * 0.00065,
    )
  }
}
export function writing(d) {
  const g = new T.Group(),
    pen = d === -1
  sleeve(g, false, d, [0.107, -0.134, 0.16], pen ? [0.029, -0.117, 0.327] : [-0.044, -0.129, 0.325])
  if (pen) writingHand(g)
  else restHand(g)
  return bake(g)
}
export function arm(teacher, d) {
  const g = new T.Group(),
    len = teacher ? 0.485 : 0.41
  sleeve(g, teacher, d, [0.061, -0.222, 0.027], [0.022, -len, 0.071])
  const h = group(g, 0.022 * d, -len - 0.041, 0.072)
  h.scale.set(d * 0.85, 0.93, 0.91)
  oval(h, peach, 0, 0, 0, 0.042, 0.066, 0.052)
  for (let i = 0; i < 4; i++) {
    const z = 0.035 - i * 0.023
    finger(h, [0.009, -0.018, z], [0.007, -0.059, z], [-0.021, -0.079 + Math.abs(i - 1) * 0.008, z], 0.013, 8)
  }
  finger(h, [-0.01, 0.014, 0.026], [-0.026, -0.009, 0.059], [-0.035, -0.043, 0.058], 0.017, 8)
  return bake(g)
}
// Foreground hands share the uniform colours, with a thumb on the near
// surface of the held object and four fingers curling behind it.
function nearCuff(g, elbow, wrist) {
  const at = (t, r, c) => [...wrist.map((v, i) => v + (elbow[i] - v) * t), r, c]
  sweep(
    g,
    [
      at(1.3, 0.105, navy),
      at(1, 0.102, royal),
      at(0.59, 0.082, royal),
      at(0.49, 0.079, 0x2764df),
      at(0.46, 0.076, 0x2764df),
      at(0.42, 0.066, navy),
      at(0.4, 0.065, royal),
      at(0.32, 0.063, royal),
      at(0.305, 0.063, white),
      at(0.256, 0.062, white),
      at(0.244, 0.062, navy),
      at(0.195, 0.062, royal),
      at(0.18, 0.058, navy),
      at(0.178, 0.042, navy),
      at(0.168, 0.042, shade),
      at(0.07, 0.04, peach),
      at(0, 0.038, peach),
      at(-0.075, 0.028, peach),
      at(-0.145, 0.001, peach),
    ],
    26,
  )
}
export function grip(parent) {
  const p = group(parent)
  nearCuff(p, [-0.163, -0.217, 0.127], [-0.017, -0.045, 0.018])
  sweep(
    p,
    [
      [-0.035, -0.063, 0.026, 0.029, rose, 0.034],
      [-0.015, -0.039, 0.013, 0.054, peach, 0.04],
      [0.003, -0.004, 0.0, 0.056, peach, 0.042],
      [0.009, 0.03, 0, 0.049, peach, 0.038],
      [0.014, 0.052, -0.009, 0.037, peach, 0.026],
      [0.014, 0.061, -0.015, 0.001, peach],
    ],
    22,
  )
  for (let i = 0; i < 4; i++) {
    const y = 0.046 - i * 0.025,
      x = 0.084 - Math.abs(i - 1) * 0.01
    finger(p, [0.013, y, -0.013], [x * 0.68, y, -0.031], [x, y, -0.014], 0.014, 14)
  }
  finger(p, [-0.027, -0.02, 0.014], [0.023, 0.01, 0.047], [0.063, 0.021, 0.057], 0.022, 20)
  oval(p, 0xffdcbd, 0.065, 0.023, 0.075, 0.012, 0.011, 0.003, 16).rotation.z = 0.3
  return bake(p)
}
export function reach(parent) {
  const p = group(parent)
  nearCuff(p, [0.062, -0.048, 0.275], [0, -0.008, 0.06])
  sweep(
    p,
    [
      [0.002, -0.01, 0.067, 0.039, rose, 0.033],
      [0, -0.007, 0.042, 0.054, peach, 0.036],
      [0, 0, 0.01, 0.061, peach, 0.037],
      [0, 0.004, -0.024, 0.063, peach, 0.032],
      [0.003, 0.002, -0.043, 0.048, peach, 0.023],
      [0.003, 0, -0.051, 0.003, peach],
    ],
    24,
  )
  for (let i = 0; i < 4; i++) {
    const x = (i - 1.5) * 0.03,
      z = -0.094 + Math.abs(i - 1) * 0.012
    finger(
      p,
      [x, 0.006, -0.019],
      [x * 1.07, 0.009, z + 0.02],
      [x * 1.22, -0.025, z - 0.015],
      0.0165 - i * 0.0007,
      14,
    )
  }
  finger(p, [-0.035, -0.004, 0.021], [-0.065, -0.015, -0.012], [-0.077, -0.041, -0.044], 0.02, 16)
  return bake(p)
}
export function lifting() {
  const g = new T.Group()
  sleeve(g, false, -1, [0.096, -0.119, 0.178], [-0.016, 0.072, 0.322])
  oval(g, peach, 0.037, 0.093, 0.334, 0.047, 0.066, 0.045, 16)
  for (let i = 0; i < 4; i++) {
    const y = 0.135 - 0.024 * i
    finger(g, [0.023, y, 0.334], [0.057, y, 0.364], [0.095 - Math.abs(i - 1) * 0.009, y, 0.378], 0.013)
  }
  finger(g, [0.034, 0.092, 0.32], [0.066, 0.125, 0.301], [0.088, 0.139, 0.317], 0.016)
  return bake(g)
}
