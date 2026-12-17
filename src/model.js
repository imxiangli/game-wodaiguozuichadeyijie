// Sections run along a spine. Vertex colours carry the soft occlusion under
// cuffs, collars and fringes even when many actors share a draw call.
import { T, V, mesh, tau } from './shape.js'
const colour = (c) => (c.isColor ? c : new T.Color(c))
export const tint = (c, f) => colour(c).clone().multiplyScalar(f)
export const mix = (a, b, f) => colour(a).clone().lerp(colour(b), f)
export const smooth = (a, b, x) => T.MathUtils.smoothstep((x - a) / (b - a), 0, 1)
export const signed = (x, n) => Math.sign(x) * Math.pow(Math.abs(x), n)
export function grid(parent, across, along, sample, material = 0xffffff, weld = false) {
  const pos = [],
    colors = [],
    uv = [],
    indices = []
  const stride = across + 1
  for (let j = 0; j <= along; j++)
    for (let i = 0; i <= across; i++) {
      const [x, y, z, c, u = i / across, v = j / along] = sample(i / across, j / along, i, j)
      pos.push(x, y, z)
      uv.push(u, v)
      if (c != null) colour(c).toArray(colors, colors.length)
      if (j && i) {
        const k = j * stride + i
        indices.push(k - stride - 1, k - stride, k, k - stride - 1, k, k - 1)
      }
    }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  if (colors.length) g.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  g.setIndex(indices)
  g.computeVertexNormals()
  if (weld) {
    const n = g.attributes.normal
    for (let i = 0; i < n.count; i += stride) {
      const a = V()
        .fromBufferAttribute(n, i)
        .add(V().fromBufferAttribute(n, i + across))
        .normalize()
      n.setXYZ(i, a.x, a.y, a.z)
      n.setXYZ(i + across, a.x, a.y, a.z)
    }
  }
  return mesh(parent, g, material, 0, 0, 0)
}
// Closed horizontal rings, ordered from the lower edge to the crown.
export function loft(parent, sections, n = 24, power = 1, material) {
  return grid(
    parent,
    n,
    sections.length - 1,
    (u, v, i, j) => {
      const [y, rx, rz, c, dx = 0, dz = 0] = sections[j],
        a = (u - 0.5) * tau
      return [dx + rx * signed(Math.sin(a), power), y, dz + rz * signed(Math.cos(a), power), c, u, v]
    },
    material,
    true,
  )
}
// Sweep a variable-radius cross section along a bent limb. Parallel-transport
// the cross-section axes so that seams stay on one side when a joint turns.
export function sweep(parent, rows, n = 12, ref = [1, 0, 0]) {
  const centres = rows.map((r) => V(...r.slice(0, 3)))
  let width = V(...ref).normalize()
  const axes = centres.map((p, i) => {
    const prev = centres[Math.max(i - 1, 0)],
      next = centres[Math.min(i + 1, centres.length - 1)]
    const dir = next.clone().sub(p).normalize().add(p.clone().sub(prev).normalize()).normalize()
    if (Math.abs(width.dot(dir)) > 0.995) width = Math.abs(dir.z) < 0.9 ? V(0, 0, 1) : V(0, 1, 0)
    const other = width.clone().cross(dir).normalize()
    width = dir.clone().cross(other).normalize()
    return [width, other]
  })
  return grid(
    parent,
    n,
    rows.length - 1,
    (u, v, i, j) => {
      const [x, y, z, r, c, h = r] = rows[j]
      const [a, b] = axes[j],
        f = Math.sin(u * tau) * r,
        g = Math.cos(u * tau) * h
      return [x + a.x * f + b.x * g, y + a.y * f + b.y * g, z + a.z * f + b.z * g, c]
    },
    0xffffff,
    true,
  )
}
