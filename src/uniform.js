import { T, group, box, oval, curve, tau, surface, paint, bake } from './shape.js'
import { grid, loft, sweep, tint, signed } from './model.js'

export const royal = 0x1359d5,
  navy = 0x113e98,
  trim = 0x3274ec,
  white = 0xf3f7ff,
  peach = 0xffc4a3
const blazer = 0x302638,
  gold = 0xf7c65c
function schoolColours() {
  return paint(
    surface(1536, 768, (c, w, h) => {
      c.translate(w / 2, 0)
      function fill(d, color, strokeWidth) {
        const path = new Path2D(d)
        if (strokeWidth) {
          c.strokeStyle = color
          c.lineWidth = strokeWidth
          c.stroke(path)
        } else {
          c.fillStyle = color
          c.fill(path)
        }
      }
      c.fillStyle = '#1b60d9'
      c.fillRect(-w / 2, 0, w, h)
      for (let s of [-1, 1]) {
        c.save()
        c.scale(s, 1)
        fill('M-1 3 L282 186 Q177 390 187 705 H-1Z', '#fafbff')
        fill('M210 156 Q306 206 398 199 L392 213 Q310 217 205 174Z', '#93c8ff')
        fill('M232 290 C191 379 185 490 187 692', '#92b2df', 3)
        fill('M229 310 C208 393 201 490 207 692', '#76bafa', 8)
        fill('M772 136 Q552 146 453 229 L472 319 Q587 243 770 241Z', '#eff7ff')
        fill('M772 258 Q581 256 469 337', '#8cc8ff', 7)
        fill('M754 159 Q555 174 446 264', '#dae3f2', 4)
        fill('M140 492 L103 626', '#a6b7c7', 11)
        fill('M136 491 L99 624', '#e3e9f2', 8)
        c.restore()
      }
      // Embroidered school shield.
      c.save()
      c.translate(103, 329)
      c.scale(0.78, 0.76)
      const outline = 'M0 -55 Q25 -41 52 -40 L49 5 Q45 36 0 55 Q-45 36 -49 5 L-52 -40 Q-23 -40 0 -55'
      fill(outline, '#143b84')
      c.scale(0.88, 0.88)
      fill(outline, '#f4be45')
      c.scale(0.82, 0.82)
      fill(outline, '#1955ae')
      fill('M-36 2 Q-15 0 -3 11 L-3 32 Q-21 21 -36 24Z M36 2 Q15 0 3 11 L3 32 Q21 21 36 24Z', '#fffefa')
      fill('M0 -42 L6 -25 L26 -25 L10 -13 L17 4 L0 -6 L-16 4 L-10 -13 L-26 -25 L-6 -25Z', '#ffdb54')
      c.restore()
      c.fillStyle = '#7799c5'
      c.fillRect(-5, 59, 10, 670)
      for (let i = 60; i < 736; i += 8) {
        c.fillStyle = '#f7fcff'
        c.fillRect(-4, i, 8, 3)
      }
      const sh = c.createLinearGradient(0, 0, 0, h)
      sh.addColorStop(0, '#132454ad')
      sh.addColorStop(0.32, '#30356212')
      sh.addColorStop(0.46, '#142d4c01')
      sh.addColorStop(0.88, '#1e14572e')
      sh.addColorStop(1, '#12194c88')
      c.fillStyle = sh
      c.fillRect(-w / 2, 0, w, h)
    }),
  )
}
function trackSuit(p) {
  const body = [
    [-0.245, 0.007, 0.008],
    [-0.242, 0.158, 0.12],
    [-0.218, 0.188, 0.143],
    [-0.192, 0.19, 0.145],
    [-0.162, 0.204, 0.151],
    [-0.134, 0.2, 0.153],
    [-0.076, 0.196, 0.149],
    [0.002, 0.186, 0.154],
    [0.075, 0.193, 0.157],
    [0.116, 0.192, 0.153],
    [0.147, 0.183, 0.145, 0.014],
    [0.172, 0.168, 0.131, 0.027],
    [0.193, 0.14, 0.117, 0.039],
    [0.203, 0.108, 0.104, 0.039],
  ]
  // Lower the front of the neckline, then start the fold on exactly the same
  // section as the jacket. The trim can't cut into the shoulders when it turns.
  const neck = (a, y, rx, rz, dip = 0) => [
    signed(Math.sin(a), 0.81) * rx,
    y - dip * Math.max(0, 1 - Math.abs(a) / 1.23),
    signed(Math.cos(a), 0.81) * rz + 0.011,
  ]
  grid(
    p,
    56,
    body.length - 1,
    (u, v, i, j) => [...neck((u - 0.5) * tau, ...body[j]), null, u, j / 14],
    schoolColours(),
    true,
  )
  loft(
    p,
    [
      [-0.231, 0.18, 0.139, navy],
      [-0.22, 0.193, 0.148, royal],
      [-0.207, 0.195, 0.148, royal],
      [-0.203, 0.195, 0.148, white],
      [-0.199, 0.195, 0.148, white],
      [-0.195, 0.195, 0.148, navy],
    ],
    26,
    0.81,
  ).position.z = 0.011
  loft(
    p,
    [
      [0.145, 0.006, 0.025, 0xf5ae91],
      [0.179, 0.089, 0.099, 0xe89980],
      [0.247, 0.08, 0.092, 0xba705e],
      [0.32, 0.072, 0.068, 0xcf7464],
    ],
    28,
  )
  const collar = [
    [0.203, 0.108, 0.104, 0.039, royal],
    [0.206, 0.115, 0.112, 0.04, royal],
    [0.228, 0.113, 0.113, 0.047, trim],
    [0.229, 0.113, 0.113, 0.047, white],
    [0.234, 0.113, 0.113, 0.047, white],
    [0.235, 0.113, 0.113, 0.047, royal],
    [0.245, 0.108, 0.107, 0.045, navy],
    [0.245, 0.096, 0.098, 0.045, navy],
    [0.209, 0.089, 0.092, 0.032, navy],
    [0.2, 0.068, 0.079, 0.031, navy],
  ]
  grid(
    p,
    56,
    collar.length - 1,
    (u, v, i, j) => {
      const [y, rx, rz, dip, col] = collar[j]
      return [...neck((u - 0.5) * tau, y, rx, rz, dip), col]
    },
    0xffffff,
    true,
  )
  box(p, 0x637faa, 0, 0.157, 0.133, 0.021, 0.023, 0.012, 0.004).rotation.x = -0.652
  box(p, 0xebeef2, 0, 0.14, 0.149, 0.012, 0.034, 0.005, 0.002).rotation.x = -0.62
  box(p, 0x6176a4, 0, 0.131, 0.158, 0.005, 0.007, 0.002)
}
function formal(p) {
  loft(
    p,
    [
      [-0.251, 0.16, 0.127, 0x201b30],
      [-0.172, 0.149, 0.116, blazer],
      [-0.102, 0.137, 0.11, blazer],
      [-0.048, 0.145, 0.117, 0x36283b],
      [0.061, 0.164, 0.135, blazer],
      [0.147, 0.174, 0.134, 0x43344a],
      [0.205, 0.174, 0.115, blazer],
      [0.247, 0.121, 0.085, 0x382737],
      [0.269, 0.047, 0.058, 0x211826],
    ],
    32,
  )
  const pleats = [
    [-0.52, 0.257, 0.189, 0x443040],
    [-0.514, 0.26, 0.19, 0x725156],
    [-0.504, 0.259, 0.19, 0x624850],
    [-0.48, 0.252, 0.187, 0x654952],
    [-0.353, 0.201, 0.156, 0x735457],
    [-0.231, 0.163, 0.123, 0x503442],
    [-0.199, 0.147, 0.119, 0x403040],
  ]
  grid(
    p,
    96,
    pleats.length - 1,
    (u, v, i, j) => {
      const [y, rx, rz, col] = pleats[j]
      const f = (1 - v) * Math.sin(u * tau * 16)
      return [
        Math.sin(u * tau) * (rx + f * 0.009),
        y,
        Math.cos(u * tau) * (rz + f * 0.009),
        tint(col, 1 + f * 0.22),
      ]
    },
    0xffffff,
    true,
  )
  loft(
    p,
    [
      [-0.232, 0.165, 0.132, 0xc9aa87],
      [-0.228, 0.169, 0.134, white],
      [-0.187, 0.162, 0.13, 0xfff8df],
      [-0.184, 0.156, 0.127, 0xaa9278],
    ],
    28,
  )
  box(p, gold, 0, -0.21, 0.137, 0.061, 0.043, 0.012, 0.005)
  box(p, 0xfff4cf, 0, -0.21, 0.145, 0.039, 0.022, 0.009, 0.002)
  for (const a of [-1, 1]) {
    curve(
      p,
      0x675163,
      [
        [a * 0.111, 0.22, 0.099],
        [a * 0.124, 0.147, 0.101],
        [a * 0.043, 0.006, 0.134],
      ],
      0.006,
      6,
    )
    for (let i = 0; i < 3; i++) {
      oval(p, gold, a * 0.042, 0.017 - i * 0.08, 0.132 - i * 0.012, 0.013, 0.013, 0.008)
    }
  }
  // Scarf wraps the neck with a single hanging end.
  loft(
    p,
    [
      [0.158, 0.093, 0.111, 0xa52933],
      [0.184, 0.155, 0.157, 0xd72733],
      [0.207, 0.165, 0.164, 0xdb152c],
      [0.237, 0.16, 0.161, 0xff3540],
      [0.266, 0.14, 0.138, 0xb72230],
      [0.302, 0.096, 0.092, 0x8d1520],
    ],
    26,
  )
  sweep(
    p,
    [
      [0.046, 0.203, 0.135, 0.048, 0xb9111e, 0.044],
      [0.07, 0.146, 0.165, 0.059, 0xf02a39, 0.033],
      [0.095, 0.071, 0.174, 0.053, 0xff3941, 0.022],
      [0.113, 0.022, 0.16, 0.056, 0xbb172b, 0.014],
      [0.115, 0.018, 0.156, 0.05, 0xa30927, 0.008],
    ],
    16,
  )
  for (let i = -3; i <= 3; i++)
    curve(
      p,
      0xe52533,
      [
        [0.114 + i * 0.014, 0.028, 0.16],
        [0.118 + i * 0.014, 0.01, 0.159],
        [0.13 + i * 0.014, -0.012, 0.158],
      ],
      0.005,
      3,
    )
}
export function torso(teacher) {
  const p = new T.Group()
  if (teacher) formal(p)
  else trackSuit(p)
  return bake(p)
}
// Generate continuous fabric across the joint without intersecting elbow spheres.
export function sleeve(p, teacher, d, elbow, wrist) {
  const top = teacher ? blazer : royal
  const a = elbow,
    b = wrist
  const shoulder = (k, r, c) => [d * a[0] * k, a[1] * k, a[2] * k, r, c]
  const forearm = (k, r, c) => [
    d * (a[0] + (b[0] - a[0]) * k),
    a[1] + (b[1] - a[1]) * k,
    a[2] + (b[2] - a[2]) * k,
    r,
    c,
  ]
  const rows = [
    [-d * 0.063, 0.022, -0.012, 0.006, top],
    [-d * 0.032, 0.012, -0.014, 0.058, top],
    shoulder(0.025, 0.077, top),
    shoulder(0.164, 0.08, teacher ? blazer : trim),
    shoulder(0.186, 0.08, teacher ? blazer : white),
    shoulder(0.518, 0.075, teacher ? blazer : white),
    shoulder(0.54, 0.074, top),
    shoulder(0.61, 0.073, top),
    shoulder(0.627, 0.073, teacher ? blazer : white),
    shoulder(0.694, 0.072, teacher ? blazer : white),
    shoulder(0.715, 0.073, top),
    shoulder(0.835, 0.073, top),
    shoulder(0.948, 0.069, top),
    forearm(0.097, 0.068, top),
    forearm(0.215, 0.069, top),
    forearm(0.56, 0.067, top),
    forearm(0.709, 0.064, top),
    forearm(0.771, 0.063, top),
    forearm(0.81, 0.055, teacher ? blazer : navy),
    forearm(0.82, 0.054, teacher ? white : royal),
    forearm(0.88, 0.053, teacher ? white : royal),
    forearm(0.91, 0.053, white),
    forearm(0.945, 0.053, white),
    forearm(0.965, 0.052, teacher ? white : navy),
    forearm(1, 0.047, teacher ? white : navy),
    forearm(1.006, 0.001, navy),
  ]
  sweep(p, rows, 16)
}
export function legs(teacher, sitting, side) {
  const p = new T.Group()
  for (const s of [-1, 1]) {
    if (side && s !== side) continue
    const x = s * (teacher ? 0.084 : 0.099),
      z = sitting ? 0.278 : 0
    const leg = group(p, x, 0, z)
    if (teacher) {
      loft(
        leg,
        [
          [0.081, 0.039, 0.042, 0x29232d],
          [0.173, 0.039, 0.041, 0x3e303e],
          [0.371, 0.056, 0.055, 0x362434],
          [0.533, 0.053, 0.054, 0x3b2a38],
          [0.855, 0.069, 0.077, 0x241525],
        ],
        15,
      )
    } else {
      const trouser = sitting
        ? [
            [0, 0.527, -0.29, 0.087, navy],
            [0, 0.538, -0.179, 0.09, royal],
            [0, 0.521, -0.065, 0.095, royal],
            [0, 0.503, -0.019, 0.088, royal],
          ]
        : [
            [0, 0.85, 0, 0.094, navy],
            [0, 0.72, 0, 0.095, royal],
            [0, 0.52, 0, 0.085, royal],
          ]
      sweep(
        leg,
        [
          ...trouser,
          [0, 0.446, 0, 0.084, royal],
          [0, 0.37, 0, 0.086, royal],
          [0, 0.161, 0, 0.073, royal],
          [0, 0.142, 0, 0.061, navy],
          [0, 0.116, 0, 0.058, royal],
          [0, 0.105, 0, 0.055, navy],
        ],
        14,
      )
      curve(
        leg,
        white,
        [
          [s * 0.07, 0.175, 0],
          [s * 0.083, 0.366, 0],
          [s * 0.082, 0.471, 0],
          [s * 0.086, sitting ? 0.519 : 0.75, sitting ? -0.221 : 0],
        ],
        0.007,
        8,
      )
    }
    const leather = teacher ? 0x312532 : 0xc8313f
    loft(
      leg,
      [
        [0.009, 0.062, 0.12, teacher ? 0x201720 : 0x9996a0, 0, 0.043],
        [0.019, 0.08, 0.134, teacher ? 0x261b20 : white, 0, 0.043],
        [0.046, 0.08, 0.134, teacher ? 0x301827 : white, 0, 0.043],
        [0.05, 0.079, 0.131, leather, 0, 0.043],
        [0.089, 0.075, 0.125, leather, 0, 0.041],
        [0.102, 0.07, 0.109, leather, 0, 0.029],
        [0.126, 0.068, 0.078, leather, 0, 0],
        [0.139, 0.067, 0.075, teacher ? leather : white, 0, 0],
        [0.144, 0.047, 0.057, leather],
      ],
      18,
      0.83,
    )
    if (!teacher)
      for (let k = 0; k < 2; k++)
        curve(
          leg,
          white,
          [
            [-0.046, 0.113 - 0.01 * k, 0.07 + k * 0.024],
            [0, 0.131 - k * 0.011, 0.073 + k * 0.024],
            [0.046, 0.113 - 0.01 * k, 0.07 + k * 0.024],
          ],
          0.005,
          5,
        )
  }
  return bake(p)
}
