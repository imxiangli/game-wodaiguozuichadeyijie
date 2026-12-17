import * as T from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
export { T }
export const pi = Math.PI,
  tau = 2 * pi,
  V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z)
export function put(p, o, x = 0, y = 0, z = 0) {
  p.add(o)
  o.position.set(x, y, z)
  return o
}
export function group(p, ...pos) {
  return put(p, new T.Group(), ...pos)
}
let seed = 713
export function rand() {
  seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
  return seed / 4294967296
}
export function surface(w, h, draw, repeat = 1) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  const ctx = c.getContext('2d')
  draw(ctx, w, h)
  const tex = new T.CanvasTexture(c)
  tex.colorSpace = T.SRGBColorSpace
  tex.anisotropy = 8
  tex.wrapS = tex.wrapT = T.RepeatWrapping
  tex.repeat.set(repeat, repeat)
  return tex
}
export function paint(map, basic = false, other = {}) {
  return new (basic ? T.MeshBasicMaterial : T.MeshLambertMaterial)({ map, ...other })
}
const mats = new Map(),
  geoCache = new Map()
export function mat(c) {
  if (c.isMaterial) return c
  if (!mats.has(c)) mats.set(c, new T.MeshLambertMaterial({ color: c }))
  return mats.get(c)
}
function cache(k, fn) {
  if (!geoCache.has(k)) geoCache.set(k, fn())
  return geoCache.get(k)
}
export function mesh(p, geom, c, x, y, z) {
  const o = put(p, new T.Mesh(geom, mat(c)), x, y, z)
  o.castShadow = o.receiveShadow = !o.material.transparent && !o.material.isMeshBasicMaterial
  return o
}
const cube = new T.BoxGeometry(),
  planeGeom = new T.PlaneGeometry()
export function box(p, c, x, y, z, w, h, d, r = 0, n = 1) {
  const geom = r ? cache([w, h, d, r, n].join(), () => new RoundedBoxGeometry(w, h, d, n, r)) : cube
  const o = mesh(p, geom, c, x, y, z)
  if (!r) o.scale.set(w, h, d)
  return o
}
export function flat(p, c, x, y, z, w, h, rx = 0, ry = 0, rz = 0) {
  const o = mesh(p, planeGeom, c, x, y, z)
  o.scale.set(w, h, 1)
  o.rotation.set(rx, ry, rz, 'YXZ')
  o.castShadow = false
  return o
}
export function oval(p, c, x, y, z, rx, ry = rx, rz = rx, n = 12) {
  const o = mesh(
    p,
    cache('s' + n, () => new T.SphereGeometry(1, n, Math.max(6, Math.round(n * 0.68)))),
    c,
    x,
    y,
    z,
  )
  o.scale.set(rx, ry, rz)
  return o
}
export function tube(p, c, x, y, z, r, h, r2 = r, n = 14) {
  const o = mesh(
    p,
    cache('c' + [n, r / r2], () => new T.CylinderGeometry(r / r2, 1, 1, n)),
    c,
    x,
    y,
    z,
  )
  o.scale.set(r2, h, r2)
  return o
}
export function stick(p, c, a, b, r, s = r, n = 10) {
  const va = V(...a),
    vb = V(...b),
    v = vb.clone().sub(va),
    m = va.add(vb).multiplyScalar(0.5)
  const o = tube(p, c, m.x, m.y, m.z, s, v.length(), r, n)
  o.quaternion.setFromUnitVectors(V(0, 1, 0), v.normalize())
  return o
}
export function curve(p, c, pts, r, n = 12) {
  const spline = new T.CatmullRomCurve3(pts.map((a) => V(...a)))
  return mesh(p, new T.TubeGeometry(spline, n, r, 7, false), c, 0, 0, 0)
}
export function ring(p, c, x, y, z, r, s, n = 32) {
  return mesh(
    p,
    cache('r' + [r, s, n], () => new T.TorusGeometry(r, s, 7, n)),
    c,
    x,
    y,
    z,
  )
}
const vertex = new T.MeshLambertMaterial({ vertexColors: true })
// Bake rigid pieces together. Materials with a map remain separate so the UVs stay intact.
export function bake(root) {
  root.updateWorldMatrix(true, true)
  const inverse = root.matrixWorld.clone().invert(),
    sets = new Map()
  root.traverse((o) => {
    if (!o.isMesh) return
    let m = o.material
    const colored = !m.isMeshBasicMaterial && !m.transparent && !m.map && !m.vertexColors
    let g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone()
    const matrix = new T.Matrix4().multiplyMatrices(inverse, o.matrixWorld)
    g.applyMatrix4(matrix)
    // Once baked, mirrored hands no longer inherit Three's automatic face winding correction.
    if (matrix.determinant() < 0) {
      for (const attr of Object.values(g.attributes)) {
        const n = attr.itemSize,
          a = attr.array
        for (let i = 0; i < a.length; i += n * 3)
          for (let j = i; j < i + n; j++) {
            const v = a[j]
            a[j] = a[j + n]
            a[j + n] = v
          }
      }
    }
    if (colored && g.attributes.color) {
      m = vertex
    } else if (colored) {
      const rgb = new Float32Array(3 * g.attributes.position.count)
      for (let i = 0; i < rgb.length; i += 3) m.color.toArray(rgb, i)
      g.setAttribute('color', new T.BufferAttribute(rgb, 3))
      m = vertex
    }
    if (!sets.has(m)) sets.set(m, [])
    sets.get(m).push(g)
  })
  root.clear()
  for (const [m, gs] of sets) {
    const geom = mergeGeometries(gs)
    mesh(root, geom, m, 0, 0, 0)
    for (const g of gs) g.dispose()
  }
  return root
}
let shadeMat
export function shade(p, x, y, z, w, d, tilt = 0) {
  if (!shadeMat)
    shadeMat = paint(
      surface(128, 128, (c) => {
        const g = c.createRadialGradient(64, 64, 1, 64, 64, 64)
        for (const [t, a] of [
          [0, 0.47],
          [0.5, 0.26],
          [0.8, 0.08],
          [1, 0],
        ])
          g.addColorStop(t, 'rgba(60,30,12,' + a + ')')
        c.fillStyle = g
        c.fillRect(0, 0, 128, 128)
      }),
      true,
      { transparent: true, depthWrite: false },
    )
  const o = flat(p, shadeMat, x, y, z, w, d, -pi / 2)
  o.rotation.y = tilt
  return o
}
export function label(p, text, x, y, z, w, h, bg, fg, font = 'bold', angle = 0) {
  const tex = surface(1024, Math.round((1024 * h) / w), (c, W, H) => {
    if (bg) {
      c.fillStyle = bg
      c.fillRect(0, 0, W, H)
    }
    c.font = font + ' ' + Math.round(H * 0.86) + 'px STKaiti, KaiTi, "PingFang SC", sans-serif'
    c.fillStyle = fg
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.fillText(text, W / 2, H * 0.55, W * 0.97)
  })
  return flat(p, paint(tex, false, { transparent: !bg }), x, y, z, w, h, 0, angle)
}
