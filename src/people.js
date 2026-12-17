import { face, animateEyes } from './portrait.js'
import { T, group, box, pi, shade, bake, put } from './shape.js'
import { torso, legs } from './uniform.js'
import { arm, writing, lifting } from './hands.js'
const heads = new Map(),
  parts = new Map()
function part(p, key, fn, ...pos) {
  if (!parts.has(key)) parts.set(key, fn())
  return put(p, parts.get(key).clone(), ...pos)
}
export function person(scene, style, teacher = false) {
  const root = group(scene)
  shade(root, 0, 0.012, 0, 0.91, 0.65)
  const body = group(root),
    suit = group(body)
  if (!heads.has(style + ':' + teacher)) heads.set(style + ':' + teacher, face(style, teacher))
  const head = put(suit, heads.get(style + ':' + teacher).clone(), 0, 0.493, 0)
  const blink = animateEyes(head)
  if (teacher) head.scale.setScalar(1.055)
  part(suit, 'body' + teacher, () => torso(teacher))
  const sitting = part(body, 'seated', () => legs(false, true))
  const walking = group(body, 0, 0.786, 0)
  const gait = [-1, 1].map((s) =>
    part(walking, 'walk' + teacher + s, () => legs(teacher, false, s), 0, -0.786, 0),
  )
  for (const leg of gait) {
    const pivot = group(walking)
    pivot.add(leg)
  }
  const arms = [-1, 1].map((s) =>
    part(suit, 'arm' + teacher + s, () => arm(teacher, s), s * 0.179, teacher ? 0.212 : 0.134, 0),
  )
  const writingArms = teacher
    ? []
    : [-1, 1].map((s) => part(suit, 'desk' + s, () => writing(s), s * 0.179, 0.162, 0))
  const dizzy = part(
    suit,
    'stun',
    () => {
      const stars = new T.Group()
      for (let j = 0; j < 3; j++) {
        const star = group(stars, 0.215 * Math.cos(j * 2.094), 0, 0.215 * Math.sin(j * 2.094))
        for (let k = 0; k < 3; k++)
          box(star, 0xffc116, 0, 0, 0, 0.031, 0.129, 0.038).rotation.z = (k * pi) / 3
      }
      return bake(stars)
    },
    0,
    0.914,
    0,
  )
  const raise = group(suit, -0.179, 0.162, 0)
  if (!teacher) part(raise, 'raised', lifting)
  const prop = group(raise)
  const palmShadow = shade(body, 0.119, 0.937, 0.434, 0.252, 0.173)
  const penShadow = shade(body, -0.102, 0.936, 0.465, 0.244, 0.151)

  return {
    root,
    dispose() {
      blink.dispose()
    },
    head,
    suit,
    prop,
    body,
    update(p, time, show = true, distance = 0) {
      root.visible = show
      if (!show) return
      const sittingDown = p.seat >= 0,
        work = p.held || p.using,
        phase = time * 1.46 + p.id * 11.5
      const eyePhase = (time + p.id * 1.74) % (3.47 + (p.id % 5) * 0.55)
      const bend =
        teacher || !sittingDown || work || style === 0
          ? 0
          : style === 1
            ? 0.315
            : 0.34 * Math.min(1, Math.max(0, (Math.sin(phase * 0.41) - 0.25) * 2.8))
      const reading = work || p.drawer ? 1 : Math.min(1, bend * 3)
      blink(p.stun > 0 ? 0 : Math.min(1, Math.abs(eyePhase - 1.2) * 10), reading)
      root.position.set(p.x, p.y || 0, p.z)
      root.rotation.y = sittingDown ? 0 : p.yaw
      const low = p.low,
        walk = !sittingDown && p.moving
      const swing = walk ? Math.cos(time * 11 + p.id) : 0
      body.rotation.x = low ? 1.47 : 0
      body.position.y = low ? 0.177 : 0
      body.position.z = low ? -1.07 : 0
      suit.position.y =
        (teacher ? 1.273 : sittingDown ? 0.964 : 1.001) +
        (sittingDown ? 0.0012 : 0.004) * Math.sin(phase) +
        Math.abs(swing) * 0.039
      suit.rotation.x = sittingDown ? 0 : p.stun > 0 ? 0.15 : 0
      sitting.visible = sittingDown
      walking.visible = !sittingDown
      walking.children.forEach((leg, i) => {
        leg.rotation.x = swing * (i ? 0.52 : -0.52)
        leg.position.y = 0.008 + Math.abs(swing) * 0.014
      })
      head.rotation.y =
        (sittingDown ? Math.max(-1.42, Math.min(1.42, p.yaw || 0)) : 0) + 0.038 * Math.sin(phase * 0.79)
      head.rotation.x = low
        ? -0.74
        : p.stun > 0
          ? 0.49
          : work || p.drawer
            ? 0.235
            : bend + (!p.bot ? -p.pitch * 0.6 : 0) + 0.038 * Math.sin(phase)
      head.rotation.z = p.stun > 0 ? 0.29 : Math.cos(phase * 0.71) * 0.025
      arms.forEach((a, i) => {
        const up = !teacher && i === 0 && !!work
        const searching = sittingDown && i === 0 && p.drawer
        a.visible = teacher || searching || (!sittingDown && !up)
        a.rotation.x = searching
          ? -0.19
          : teacher && p.writing && i === 0
            ? -2.44 + 0.23 * Math.sin(time * 11)
            : swing * (i === 0 ? 0.65 : -0.65)
        a.rotation.z = 0
        if (!teacher) {
          writingArms[i].visible = sittingDown && !up && !(i === 0 && p.drawer)
          writingArms[i].rotation.y = (i === 0 ? 0.058 : 0.013) * Math.sin(phase * 3.7)
        }
      })
      raise.visible = !teacher && !!work
      const phone = p.held === 'phone',
        eating = p.using && !phone
      raise.rotation.x = eating ? -0.236 - 0.08 * Math.sin(time * 6) : -0.081 + 0.03 * Math.sin(time * 4)
      prop.position.set(phone ? 0.108 : 0.138, phone ? 0.112 : 0.11, phone ? 0.352 : 0.314)
      palmShadow.visible = penShadow.visible = sittingDown && !work && !p.drawer && distance < 3.75
      prop.rotation.y = pi
      prop.scale.setScalar(phone ? 0.89 : 0.72)
      dizzy.visible = p.stun > 0
      dizzy.rotation.y = time * 4.1
    },
  }
}
