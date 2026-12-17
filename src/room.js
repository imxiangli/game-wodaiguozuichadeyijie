import {
  T,
  V,
  put,
  group,
  box,
  oval,
  flat,
  stick,
  tube,
  pi,
  shade,
  rand,
  label,
  bake,
  paint,
  surface,
} from './shape.js'
import { desks, post } from './layout.js'
const cream = 0xf4f1e7,
  metal = 0xaaa99f,
  dark = 0x45332a,
  edge = 0xb96023,
  blue = 0x1b596e
function deskBase(t) {
  const p = new T.Group()
  box(p, edge, 0, 0.829, 0, 1.095, 0.067, 0.747, 0.024, 2)
  box(p, t.wood, 0, 0.856, 0, 1.095, 0.067, 0.75, 0.025, 2)
  box(p, cream, 0, 0.699, 0.308, 1.014, 0.233, 0.025, 0.009)
  for (const a of [-1, 1]) {
    box(p, cream, a * 0.495, 0.701, 0, 0.031, 0.241, 0.64, 0.009)
    for (const b of [-1, 1]) {
      const x = a * 0.462,
        z = b * 0.267
      tube(p, metal, x, 0.418, z, 0.019, 0.797)
      tube(p, 0xc7c6be, x, 0.18, z, 0.024, 0.3)
      tube(p, dark, x, 0.032, z, 0.027, 0.055)
      shade(p, x, 0.008, z, 0.21, 0.16)
    }
    stick(p, metal, [a * 0.462, 0.23, -0.267], [a * 0.462, 0.23, 0.267], 0.016)
  }
  stick(p, metal, [-0.465, 0.23, 0.25], [0.465, 0.23, 0.25], 0.016)
  shade(p, 0, 0.005, -0.29, 1.72, 2.3)
  return bake(p)
}
function chairBase(t) {
  const p = new T.Group(),
    z = -0.605
  box(p, t.wood, 0, 0.455, z, 0.536, 0.047, 0.462, 0.019)
  box(p, t.wood, 0, 0.796, z - 0.211, 0.55, 0.28, 0.039, 0.019, 3)
  for (const a of [-1, 1]) {
    for (const b of [-1, 1]) {
      stick(p, metal, [a * 0.242, 0.022, z + b * 0.19], [a * 0.21, 0.457, z + b * 0.174], 0.018)
      tube(p, dark, a * 0.242, 0.024, z + b * 0.19, 0.023, 0.037)
    }
    stick(p, metal, [a * 0.204, 0.25, z - 0.174], [a * 0.204, 0.894, z - 0.183], 0.018)
    oval(p, metal, a * 0.205, 0.834, z - 0.234, 0.011, 0.011, 0.006)
    stick(p, metal, [a * 0.212, 0.29, z - 0.19], [a * 0.212, 0.29, z + 0.172], 0.012)
  }
  shade(p, 0, 0.006, -0.546, 0.86, 0.89)
  return bake(p)
}
function drawerBase() {
  const p = new T.Group()
  box(p, cream, 0, 0.588, 0, 0.945, 0.023, 0.61)
  box(p, cream, 0, 0.693, -0.307, 0.948, 0.229, 0.027, 0.009)
  for (const a of [-1, 1]) {
    box(p, cream, a * 0.464, 0.685, 0, 0.019, 0.193, 0.6)
    box(p, 0x221e1b, a * 0.092, 0.724, -0.346, 0.018, 0.02, 0.061)
  }
  box(p, 0x241e19, 0, 0.724, -0.37, 0.199, 0.021, 0.021, 0.006)
  shade(p, 0, 0.601, 0.099, 1.29, 0.67)
  return bake(p)
}
function pageBase(t, side) {
  const p = new T.Group()
  box(p, 0xa31e27, side * 0.206, 0.006, 0, 0.418, 0.012, 0.55, 0.005)
  box(p, 0xe2dbca, side * 0.203, 0.024, 0, 0.401, 0.026, 0.53, 0.005)
  flat(p, t.cover[side === 1 ? 1 : 0], side * 0.206, -0.0003, 0, 0.412, 0.543, pi / 2)
  flat(p, t.page[side === -1 ? 1 : 0], side * 0.203, 0.0374, 0, 0.401, 0.529, -pi / 2, pi)
  bake(p)
  for (const o of p.children) if (t.cover.includes(o.material)) o.name = 'cover'
  return p
}
export function furniture(world, t) {
  const base = deskBase(t),
    chair = chairBase(t),
    drawer = drawerBase(),
    page = [-1, 1].map((i) => pageBase(t, i))
  return desks.map(({ x, z, id }) => {
    const p = group(world, x, 0, z)
    p.add(base.clone())
    const tray = put(p, drawer.clone(), 0, 0, 0)
    const shadow = shade(p, 0, 0.891, 0.005, 1.29, 0.844)
    const book = group(p, 0, 0.891, -0.065)
    book.scale.set(0.925, 1, 0.9)
    book.rotation.y = id === 2 ? -0.027 : (rand() - 0.5) * 0.21
    const pages = page.map((p) => put(book, p.clone()))
    pages[0].rotation.z = -0.026
    pages[1].rotation.z = 0.026
    return { p, tray, book, pages, shadow, chair: put(p, chair.clone()) }
  })
}
function tubeLamp(p, x, z, y) {
  for (const a of [-1, 1]) stick(p, metal, [x, 0.36 + y, z + a * 0.53], [x, y, z + a * 0.53], 0.009)
  box(p, 0xc4c2b4, x, y, z, 0.269, 0.065, 1.65)
  for (const a of [-1, 1])
    stick(p, glow, [x + a * 0.06, y - 0.043, z - 0.78], [x + a * 0.06, y - 0.043, z + 0.78], 0.035)
}
const glow = new T.MeshBasicMaterial({ color: 0xfffee6 })
function walls(p, t) {
  flat(p, t.floor, 0, 0, 0, 13, 13, -pi / 2)
  flat(p, t.wall, 0, 4.85, 0, 12.65, 13, pi / 2)
  for (const a of [-1, 1]) {
    const z = 6.48 * a
    box(p, t.wall, 0, 2.425, z, 12.64, 4.85, 0.1)
    box(p, blue, 0, 0.082, z - 0.06 * a, 12.66, 0.164, 0.05)
    box(p, 0x487378, 0, 4.63, z - 0.09 * a, 12.7, 0.32, 0.09)
    box(p, blue, 0, 4.802, z - 0.133 * a, 12.68, 0.078, 0.14)
    box(p, t.wall, a * 6.26, 0.469, 0, 0.155, 0.938, 13)
    box(p, t.wall, a * 6.26, 4.396, 0, 0.155, 1.09, 13)
    box(p, blue, a * 6.167, 0.09, 0, 0.065, 0.18, 13)
    box(p, blue, a * 6.177, 4.65, 0, 0.117, 0.228, 13)
    box(p, blue, a * 6.19, 0.944, 0, 0.257, 0.095, 13)
    for (let i = -3; i <= 3; i++) {
      box(p, blue, a * 6.239, 2.444, i * 2.107, 0.137, 3, 0.075)
      box(p, 0x508094, a * 6.236, 2.41, i * 2.107 + 0.069, 0.06, 3, 0.025)
    }
    for (const y of [1, 3.27, 3.851]) box(p, blue, a * 6.215, y, 0, 0.131, 0.074, 13)
    for (const z of [-6.22, 0.04, 6.22]) {
      for (let i = 0; i < 7; i++)
        tube(
          p,
          i % 2 ? 0x237fa8 : 0x357fa7,
          a * (6.03 + 0.041 * Math.cos(i * 3)),
          2.48,
          z + (i - 3) * 0.081,
          0.079,
          3.166,
          0.061,
          7,
        )
      box(p, 0x155a83, a * 6, 2.04, z, 0.237, 0.119, 0.617)
    }
  }
  for (const z of [-3.8, 0, 3.8]) for (const x of [-3.51, 0, 3.51]) tubeLamp(p, x, z, 4.478)
  box(p, 0x5e6665, -1.65, 2.8, -6.396, 5.55, 2.364, 0.105)
  flat(p, t.board, -1.65, 2.8, -6.335, 5.41, 2.221)
  for (let x of [-5.32, 4.95]) {
    flat(p, t.notice, x, 2.55, -6.408, 2.995, 1.57)
  }
  for (let i = 0; i < 3; i++)
    for (let j = 0; j < 2; j++) {
      const x = 1.986 + i * 0.923,
        y = 2.15 + j * 0.74
      box(p, 0xcf2d1e, x, y, -6.371, 0.88, 0.677, 0.02)
      box(p, 0xffbe46, x, y, -6.353, 0.78, 0.59, 0.016)
    }
  label(p, '奖 状', 2.91, 2.97, -6.33, 0.414, 0.172, null, '#ab291e')
  box(p, 0x745440, 0, 2.208, 6.366, 7.127, 2.193, 0.124)
  flat(p, t.chalk, 0, 2.22, 6.29, 6.963, 2.04, 0, pi)
  box(p, 0xb77741, 0, 1.165, 6.213, 7.16, 0.079, 0.227)
  for (let i = 0; i < 7; i++)
    stick(
      p,
      i % 2 ? 0xffe9d9 : 0xfdedad,
      [i * 0.74 - 2.67, 1.221, 6.172],
      [i * 0.74 - 2.55, 1.221, 6.18],
      0.016,
    )
  label(p, '立 德 树 人       追 求 卓 越', 0, 3.737, 6.342, 6.54, 0.478, null, '#c72015', '900', pi)
  const clock = group(p, 0, 3.777, 6.325)
  tube(clock, dark, 0, 0, 0, 0.291, 0.074, 0.291, 36).rotation.x = pi / 2
  tube(clock, 0xfffff0, 0, 0, -0.04, 0.269, 0.012, 0.269, 36).rotation.x = pi / 2
  stick(clock, 0x202021, [0, 0, -0.053], [0.07, 0.16, -0.053], 0.013)
  stick(clock, 0x202021, [0, 0, -0.053], [-0.203, 0.09, -0.053], 0.009)
  for (let a of [-1, 1]) {
    flat(p, t.notice, a * 4.934, 2.116, 6.38, 2.111, 1.535, 0, pi)
    box(p, 0xede9dc, a * 4.68, 3.625, 6.238, 1.72, 0.485, 0.327, 0.06)
    box(p, 0x5f6464, a * 4.68, 3.477, 6.067, 1.51, 0.06, 0.02)
  }
  box(p, cream, 0, 0.53, 5.675, 1.621, 1.054, 0.642)
  box(p, t.wood, 0, 1.078, 5.676, 1.791, 0.094, 0.722, 0.034)
  box(p, t.wood, 0, 0.066, 5.675, 1.69, 0.128, 0.669)
  shade(p, 0, 0.008, 5.675, 3.5, 1.8)
}
function outdoors(scene, t, field) {
  const p = group(scene)
  for (const a of [-1, 1]) {
    flat(p, t.sky, a * 46, 15, 0, 96, 77, 0, (-a * pi) / 2)
    flat(p, t.sky, 0, 15, a * 46, 96, 77, 0, a < 0 ? 0 : pi)
    for (let j = 0; j < 7; j++) {
      const x = a * (23 + rand() * 12),
        z = j * 8 - 24
      const h = 4 + rand() * (field ? 17 : 5)
      const b = group(p, x, 0, z)
      b.rotation.y = (-a * pi) / 2
      box(b, j % 3 ? 0xece0bd : 0xc67f5c, 0, h * 0.5 - 2, 0, 7.5, h + 4, 6)
      for (let k = 0; k < h - 1; k += 1.7) box(b, 0x61929b, 0, k, 3.02, 7.44, 1.16, 0.04)
      for (let k = 0; k < 9; k++) box(b, 0xede6d1, k * 0.875 - 3.5, h / 2 - 2, 3.06, 0.097, h + 4, 0.08)
      if (field) {
        const o = b.clone()
        o.position.set(z, 0, x)
        o.rotation.y = a === 1 ? pi : 0
        p.add(o)
      }
    }
    for (let j = -8; j < 9; j++) {
      const x = a * (16 + rand() * 3),
        z = j * 2.61
      tube(p, 0x896243, x, 0.25, z, 0.21, 5)
      for (let n = 0; n < 3; n++)
        oval(
          p,
          [0x579537, 0x87b73f, 0x96c84b][n],
          x + rand() * 2,
          1.4 + rand() * 2,
          z + rand() * 2,
          1.21 + rand(),
          1.4,
          1.34,
          7,
        )
    }
  }
  const clouds = new T.MeshBasicMaterial({ color: 0xfffefa })
  for (let i = 0; i < 24; i++) {
    let x = rand() * 60 - 30,
      z = (i % 2 ? 1 : -1) * 36,
      y = 7 + rand() * 11
    if (i % 4 > 1) [x, z] = [z, x]
    for (let j = 0; j < 6; j++)
      oval(p, clouds, x + rand() * 6, y + rand() * 1.41, z + rand() * 5, 3, 1 + rand() * 0.54, 2, 7)
  }
  bake(p)
  p.children.forEach((o) => (o.castShadow = false))
}
function playground(p, t) {
  const grass = paint(
    surface(
      512,
      512,
      (c, w, h) => {
        c.fillStyle = '#98bc50'
        c.fillRect(0, 0, w, h)
        for (let j = 0; j < 10000; j++) {
          c.fillStyle = j % 2 ? '#43592322' : '#e4ed7633'
          c.fillRect(rand() * w, rand() * h, 2, 4)
        }
      },
      14,
    ),
  )
  flat(p, grass, 0, 0, 0, 38, 32, -pi / 2)
  for (const a of [-1, 1]) {
    flat(p, 0xbf543d, 0, 0.005, a * 10, 36, 5.8, -pi / 2)
    flat(p, 0xbf543d, a * 13, 0.004, 0, 6, 20, -pi / 2)
    for (let i = 0; i < 6; i++) {
      flat(p, cream, 0, 0.008, a * (7.11 + i * 1.15), 36, 0.074, -pi / 2)
      flat(p, cream, a * (10.1 + i * 1.16), 0.009, 0, 0.07, 14.2, -pi / 2)
    }
    box(p, 0xe6c59a, 0, 0.674, a * 13.49, 35, 1.35, 0.14)
    box(p, 0xe6c59a, a * 16.7, 0.674, 0, 0.14, 1.35, 27)
    for (let j = -4; j <= 4; j++) {
      tube(p, blue, j * 4, 1.82, a * 13.48, 0.047, 3.67)
      tube(p, blue, a * 16.7, 1.82, j * 3.3, 0.047, 3.67)
    }
    for (let j = 0; j < 9; j++) {
      box(p, blue, 0, 1.357 + j * 0.281, a * 13.48, 33.41, 0.019, 0.022)
      box(p, blue, a * 16.7, 1.357 + j * 0.281, 0, 0.025, 0.019, 27)
    }
    for (let i = 0; i < 119; i++) box(p, blue, i * 0.28 - 16.52, 2.49, a * 13.48, 0.021, 2.23, 0.02)
    for (let i = 0; i < 3; i++) {
      const x = a * (4 + i * 4.61)
      flat(p, t.notice, x, 1.32, -12.934, 3.42, 1.71)
      for (const d of [-1, 1]) tube(p, metal, x + d * 1.405, 1.198, -13, 0.042, 2.391)
      box(p, blue, x, 2.231, -12.993, 3.72, 0.086, 0.613)
    }
    box(p, a > 0 ? 0xc43630 : 0x236bb6, a * 6, 1.051, -5, 1.4, 2.1, 0.875, 0.049)
    label(p, '冰 凉 饮 品', a * 6, 1.811, -4.551, 1.21, 0.32, '#fbfcdd', '#126793')
    for (let j = 0; j < 3; j++)
      for (let k = 0; k < 6; k++)
        tube(
          p,
          [0xe96816, 0xfcce21, 0x47b96d][(j + k) % 3],
          a * 6 - 0.46 + 0.18 * k,
          0.743 + 0.292 * j,
          -4.527,
          0.068,
          0.211,
        )
  }
  box(p, cream, 0, 0.094, -7, 7.12, 0.188, 1.622)
  flat(p, cream, 0, 0.007, 0, 20, 0.067, -pi / 2)
}
export function buildEnvironment(scene, t, opts) {
  const field = opts.field
  const p = group(scene)
  if (field) playground(p, t)
  else walls(p, t)
  bake(p)
  if (!field) {
    p.children.forEach((o) => (o.castShadow = false))
    const panes = group(scene)
    for (let i = -3; i <= 3; i++) box(panes, blue, 6.245, 2.46, i * 2.107, 0.143, 3.06, 0.076)
    for (const y of [1, 3.27, 3.851]) box(panes, blue, 6.23, y, 0, 0.131, 0.074, 13)
    box(panes, blue, 6.3, 0.45, 0, 0.1, 0.9, 13)
    bake(panes)
  }
  // The shell is open to sunlight on both window walls.
  outdoors(scene, t, field)
  const poles = group(scene)
  for (let i = 0; i < 7; i++) {
    const { x, z } = post(i, field)
    tube(poles, 0xa46836, x, 1.118, z, 0.09, 2.224)
    tube(poles, 0x734328, x, 0.128, z, 0.151, 0.246)
    shade(poles, x, 0.009, z, 0.684, 0.574)
  }
  bake(poles)
  if (!field) return furniture(scene, t)
  return []
}
