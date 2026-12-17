import { T, V, group, pi, box, oval, tube, bake } from './shape.js'
import { textures } from './textures.js'
import { buildEnvironment } from './room.js'
import { person } from './people.js'
import { item } from './props.js'
import { grip, reach } from './hands.js'

import { desks, clamp } from './layout.js'

export function makeView(canvas) {
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
    powerPreference: 'high-performance',
  })
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFSoftShadowMap
  const scene = new T.Scene(),
    t = textures()
  const cam = new T.PerspectiveCamera(61, 1, 0.028, 100)
  cam.rotation.order = 'YXZ'
  scene.add(cam)
  scene.background = new T.Color(0x9ee4ff)
  const hemi = new T.HemisphereLight(0xfffaff, 0xffedde, 1.83)
  const sun = new T.DirectionalLight(0xfff9ee, 1.62)
  sun.position.set(9.2, 5.1, 3.2)
  sun.castShadow = true
  const shadow = sun.shadow
  shadow.mapSize.set(2048, 2048)
  Object.assign(shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 0.2, far: 28 })
  shadow.normalBias = 0.006
  shadow.bias = -0.00022
  shadow.radius = 2
  const fill = new T.DirectionalLight(0xe7f5ff, 1.16)
  fill.position.set(-3.6, 4.6, 6.8)
  scene.add(hemi, sun, fill)
  let world
  const worlds = new Map()
  let figures = [],
    furniture = [],
    opts
  function resize() {
    const w = innerWidth,
      h = innerHeight
    cam.aspect = w / h
    cam.fov = cam.aspect < 1.18 ? 76 : 61
    cam.updateProjectionMatrix()
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.8, Math.sqrt(2350000 / (w * h))))
    renderer.setSize(w, h, false)
  }
  window.addEventListener('resize', resize)
  resize()
  const torch = new T.SpotLight(0xfff3cf, 0, 18, 0.58, 0.62, 1.1)
  cam.add(torch)
  torch.target = group(cam, 0, 0, -4)
  const hands = new T.Scene(),
    handsCamera = cam.clone(false)
  const soft = new T.HemisphereLight(0xfffaff, 0xffe6dc, 2.11),
    key = new T.DirectionalLight(0xfffbf3, 1.48)
  key.position.set(2, 3, 2)
  hands.add(soft, key)
  const hold = group(hands),
    left = grip(hold),
    held = group(hold),
    right = reach(hands)
  const tray = group(scene),
    trayItems = [0, 1, 2].map(() => group(tray))
  const effects = group(scene),
    fx = new Map()
  const pool = group(scene)
  let drawer = 0
  function setup(s) {
    if (world) scene.remove(world)
    opts = s.opts
    const k = opts.field ? 'field' : 'class'
    if (!worlds.has(k)) {
      const obj = new T.Group()
      worlds.set(k, [obj, buildEnvironment(obj, t, opts)])
    }
    ;[world, furniture] = worlds.get(k)
    scene.add(world)
    for (const obj of figures) obj.dispose()
    pool.clear()
    figures = s.players.map((p) => person(pool, p.style, p.id === 0))
    const range = opts.field ? 21 : 9
    Object.assign(shadow.camera, { left: -range, right: range, top: range, bottom: -range, far: range * 4 })
    sun.position.set(9.2, 5.1, 3.2).multiplyScalar(opts.field ? 2 : 1)
    shadow.camera.updateProjectionMatrix()
    const night = opts.night
    sun.intensity = night ? 0.37 : 1.62
    hemi.intensity = night ? 0.38 : 1.83
    fill.intensity = night ? 0.15 : 1.16
    hemi.color.set(night ? 0x8cafff : 0xfffaff)
    sun.color.set(night ? 0x639aff : 0xfff9ee)
    t.sky.color.set(night ? 0x141a39 : 0xffffff)
    scene.background.set(night ? 0x141a39 : 0x298bfa)
    scene.fog = night ? new T.FogExp2(0x11142e, 0.071) : new T.Fog(0xfff4e9, 8, 55)
    drawer = 0
  }
  function updateObject(holder, name) {
    if (holder.userData.item === name) return
    holder.clear()
    holder.userData.item = name
    if (name) holder.add(item(t, name))
  }
  function placeItems(s, me, dt, time) {
    const seated = me.seat >= 0
    const target = me.drawer ? 1 : 0
    drawer += (target - drawer) * (1 - Math.exp(-dt * 16))
    if (Math.abs(drawer - target) < 0.002) drawer = target
    for (let i = 0; i < furniture.length; i++) {
      const { book, pages, tray: draw, shadow } = furniture[i]
      const mine = me.seat === i
      furniture[i].chair.visible = !mine
      const up = mine || s.players.some((p) => p.seat === i && (p.held || p.drawer))
      book.rotation.x = mine ? -1.45 : up ? -1.17 : 0
      book.scale.z = up && !mine ? 0.765 : 0.9
      book.scale.x = up && !mine ? 0.851 : 0.925
      book.position.z = up ? 0.075 : -0.065
      book.position.y = mine ? 1.139 : up ? 1.086 : 0.891
      book.rotation.y = up ? 0 : i === 2 ? -0.027 : 0.058 * Math.cos(i * 3.61)
      for (const page of pages) for (const mesh of page.children) if (mesh.name === 'cover') mesh.visible = up
      pages[0].rotation.z = up ? -0.245 : -0.021
      pages[1].rotation.z = -pages[0].rotation.z
      shadow.scale.y = up ? 0.25 : 0.842
      draw.position.z = mine ? -0.511 * drawer : up ? -0.36 : 0
    }
    tray.visible = drawer > 0.02 && seated && !me.held
    if (tray.visible) {
      const d = desks[me.seat]
      tray.position.set(d.x, 0.693, d.z - 0.511 * drawer)
      trayItems.forEach((slot, i) => {
        updateObject(slot, me.items[i])
        slot.position.set(0.294 - i * 0.294, 0, 0)
        if (me.items[i] === 'burger') slot.rotation.set(0.3, 0.7, 0)
        else slot.rotation.set(-pi / 2, pi + 0.13 * Math.sin(i + 2), 0, 'YXZ')
      })
    }
    hold.visible = !!me.held
    right.visible = me.drawer && seated
    if (hold.visible) {
      const phone = me.held === 'phone',
        lift = me.using ? Math.sin(time * 7) * 0.021 + 0.052 : 0
      updateObject(held, me.held)
      hold.position.set(
        phone ? 0.018 : -0.061,
        -0.126 + lift + 0.003 * Math.sin(time * 2.1),
        -0.505 + lift * 0.77,
      )
      hold.rotation.set(phone ? -0.17 : 0.25, phone ? -0.18 : -0.34, phone ? -0.265 : 0.21)
      const food = me.held === 'burger' || me.held === 'puff'
      left.position.set(
        phone ? -0.085 : food ? -0.131 : -0.129,
        phone ? -0.036 : -0.022,
        phone ? -0.039 : food ? 0.076 : 0.004,
      )
      left.rotation.z = phone ? 0.15 : -0.19
    }
    right.position.set(0.215, -0.075, -0.49)
    right.rotation.set(0.536, 0.46, -0.155)
  }
  function updateFX(s, time) {
    const keys = new Set()
    for (const f of s.effects) {
      const key = f.type + f.start
      keys.add(key)
      if (!fx.has(key)) {
        const o = group(effects)
        if (f.type === 'chalk') tube(o, 0xfffeed, 0, 0, 0, 0.023, 0.18)
        else if (f.type === 'eraser') {
          box(o, 0xc27b37, 0, 0, 0, 0.266, 0.087, 0.144, 0.02)
          box(o, 0x311f1b, 0, 0.047, 0, 0.266, 0.024, 0.144)
        } else if (f.type === 'cloud') {
          const mat = new T.MeshBasicMaterial({
            color: 0xc5b5fc,
            transparent: true,
            opacity: 0.32,
            depthWrite: false,
          })
          for (let i = 0; i < 17; i++)
            oval(o, mat, Math.sin(i * 4.1), Math.sin(i * 3), Math.cos(i * 1.7), 1.18)
        } else o.add(item(t, f.type))
        fx.set(key, bake(o))
      }
      const o = fx.get(key),
        k = clamp((s.time - f.start) / f.life, 0, 1)
      if (f.type === 'cloud') {
        o.position.set(f.x, 1.27, f.z)
        o.rotation.y = time * 0.18
        o.scale.setScalar(Math.min(1, k * 30, (1 - k) * 8))
      } else {
        o.position.set(
          f.xx + (f.x - f.xx) * k,
          1.24 + (f.y - 1.24) * k + Math.sin(k * pi) * 0.31,
          f.zz + (f.z - f.zz) * k,
        )
        o.rotation.set(k * 14, k * 7, 1)
      }
    }
    for (const [key, o] of fx)
      if (!keys.has(key)) {
        o.removeFromParent()
        o.children.forEach((m) => m.geometry.dispose())
        fx.delete(key)
      }
  }
  function frame(s, id, time, dt = 0.016) {
    const me = s.players[id]
    for (const p of s.players) {
      const obj = figures[p.id]
      const distance = Math.hypot(p.x - me.x, p.z - me.z)
      obj.update(p, time, p.id !== id && (!p.carried || id !== 0) && distance > 0.31, distance)
      if (p.carried) {
        const a = s.players[0]
        obj.root.position.set(a.x + 0.41 * Math.cos(a.yaw), 0.491, a.z - 0.41 * Math.sin(a.yaw))
        obj.root.rotation.y = a.yaw + pi
      }
      if (p.held || obj.prop.userData.item) updateObject(obj.prop, p.held)
    }
    placeItems(s, me, dt, time)
    const seated = me.seat >= 0
    const bob = me.moving && !me.low ? Math.sin(time * 12) * 0.026 : 0
    const h = me.low ? 0.284 : me.carried ? 1.98 : !id ? 1.423 : seated ? 1.492 : 1.53
    const aim = me.pitch
    cam.position.set(me.x, h + me.y + bob + 0.234 * drawer, me.z - (seated ? 0.124 + 0.315 * drawer : 0))
    const pitch = seated ? aim * (1 - drawer) - 0.911 * drawer : aim
    cam.rotation.set(pitch, me.yaw + pi, me.stun > 0 ? 0.103 * Math.sin(time * 11) : 0, 'YXZ')
    torch.intensity = me.light ? 8.2 : 0
    updateFX(s, time)
    renderer.autoClear = true
    renderer.render(scene, cam)
    if (hold.visible || right.visible) {
      handsCamera.projectionMatrix.copy(cam.projectionMatrix)
      if (opts.field) right.visible = false
      renderer.autoClear = false
      renderer.clearDepth()
      renderer.render(hands, handsCamera)
    }
  }
  function project(x, y, z) {
    const v = V(x, y, z).project(cam)
    return {
      x: ((v.x + 1) * innerWidth) / 2,
      y: ((1 - v.y) * innerHeight) / 2,
      visible: v.z < 1 && v.z > 0 && Math.abs(v.x) < 1 && Math.abs(v.y) < 1,
    }
  }
  const ray = new T.Raycaster()
  function pick(s, x, y) {
    ray.setFromCamera({ x: (x / innerWidth) * 2 - 1, y: 1 - (y / innerHeight) * 2 }, cam)
    let found = 0,
      best = 1e5
    for (const a of s.players.slice(1)) {
      const obj = figures[a.id]
      if (!obj.root.visible || a.jail >= 0) continue
      for (const b of [obj.head, obj.suit]) {
        const pt = b.getWorldPosition(V()),
          d = pt.distanceTo(cam.position),
          r = 0.3 + Math.min(0.13, d * 0.012)
        if (ray.ray.distanceToPoint(pt) < r && d < best) {
          found = a.id
          best = d
        }
      }
    }
    return found
  }
  return { setup, frame, cam, project, pick, renderer }
}
