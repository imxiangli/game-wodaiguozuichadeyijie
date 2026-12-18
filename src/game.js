// The same deterministic rules run locally and on the room host.
import { desks, seat, dist, between, wrap, clamp, spawn, post, defaultOptions, items } from './layout.js'
const catchRange = 3.35
const openingTime = 3
const suspicion = 0.45
const thresholds = [0, 10, 25, 50, 80, 120, 150, 200],
  drain = [0, 1.9, 1.8, 1.7, 1.6, 1.4, 1.2, 1]
const order = [
  2, 7, 11, 12, 13, 15, 16, 17, 18, 20, 21, 23, 24, 26, 27, 28, 29, 0, 5, 22, 6, 4, 8, 19, 1, 14, 10, 9, 3,
  25,
]
const positions = [14, 3, 25, 19, 8, 4, 22]
const cloneAt = (p, q) => {
  p.x = q.x
  p.z = q.z
}
export function options(o = {}) {
  const n = (k, a, b) => clamp(Math.round(Number(o[k]) || defaultOptions[k]), a, b)
  return {
    field: !!o.field,
    night: !!o.night && !o.field,
    count: n('count', 1, 7),
    seconds: n('seconds', 60, 1200),
    goal: n('goal', 10, 400),
  }
}
export function createGame(settings = {}, humans = [0], shuffle = false) {
  const opts = options(settings),
    { count, field } = opts
  const players = []
  const taken = positions.slice(0, count)
  const ids = taken.concat(order.filter((i) => !taken.includes(i)).slice(0, 20))
  // Keep the local student's desk for the introductory view. In other
  // rounds, shuffle the hidden roles among occupied desks.
  if (shuffle) {
    const first = humans.includes(1) && !humans.includes(0) ? 1 : 0
    for (let i = ids.length - 1; i > first; i--) {
      const j = first + Math.floor(Math.random() * (i - first + 1))
      ;[ids[i], ids[j]] = [ids[j], ids[i]]
    }
  }
  for (let id = 0; id <= count + 20; id++) {
    const desk = ids[id - 1],
      xy = !id ? spawn : seat(desk)
    const p = {
      id,
      style: !id ? 6 : desk === 2 ? 0 : desk === 3 ? 1 : desk === 13 ? 3 : (desk * 3 + 4) % 8,
      bot: !humans.includes(id),
      npc: id > count,
      seat: !id || field ? -1 : desk,
      home: desk,
      x: xy.x,
      z: xy.z,
      yaw: !id ? Math.PI : 0,
      pitch: !id ? spawn.pitch : -0.115,
      y: 0,
      vy: 0,
      low: false,
      stun: 0,
      jail: -1,
      carried: false,
      held: '',
      drawer: false,
      items: ['burger', 'phone', 'chips'],
      running: false,
      moving: false,
      use: 0,
      using: false,
      risk: 0,
      interact: 0,
      active: false,
      emoji: '',
      emoteTime: 0,
      next: 2 + id * 1.59,
      plan: 0,
      service: 0,
      wait: 0,
      step: 0,
    }
    if (field) {
      if (id) {
        p.x = xy.x * 1.83
        p.z = xy.z * 1.58 + 1.4
        p.yaw = id * 2.386
      } else {
        p.x = -1
        p.z = 8.55
        p.pitch = -0.033
      }
    }
    players.push(p)
  }
  Object.assign(players[0], {
    stamina: 100,
    carry: -1,
    chalk: 0,
    eraser: 0,
    writing: false,
    cool: 0,
    writeTime: 0,
    light: opts.night,
    focus: 0,
  })
  const s = {
    opts,
    players,
    time: 0,
    limit: opts.seconds,
    goal: Math.round((thresholds[count] * opts.goal) / 100),
    score: 0,
    result: '',
    message: '',
    serial: 0,
    events: [],
    effects: [],
    sequence: 0,
    scan: 0,
    power: 0,
    rescueTime: 32,
  }
  if (field && humans.includes(1)) {
    Object.assign(players[1], { x: 6.75, z: 9.92, yaw: -2.79, pitch: -0.086 })
    Object.assign(players[0], { x: -3, z: 4.83 })
  }
  if (humans.includes(1) && !humans.includes(0) && !field)
    Object.assign(players[0], { x: -1.94, z: 2.17, yaw: 2.72 })
  return s
}
export const students = (s) => s.players.slice(1, s.opts.count + 1)
export const free = (s) => students(s).filter((a) => a.jail < 0 && !a.carried)
export const mult = (s) => Math.min(2.5, Math.pow(s.opts.count / Math.max(1, free(s).length), 0.65))
const report = (s, text, to = -1, sound = 'tap') => {
  s.events.push({ id: ++s.serial, text, to, sound, time: s.time })
  if (s.events.length > 12) s.events.shift()
}
function award(s, p, n) {
  const before = s.score,
    score = n * mult(s)
  s.score = Math.min(s.goal, s.score + score)
  const q = Math.floor((s.score * 4) / s.goal) - Math.floor((before * 4) / s.goal)
  if (q && s.score < s.goal) {
    s.power += q
    report(s, '侦查已就绪 · 按 R 开启', 0, 'bell')
  }
  if (!p.bot) report(s, '捣蛋值 +' + Number(score.toFixed(1)), p.id, 'score')
  if (s.score >= s.goal) finish(s, 'student', '捣蛋值已集满')
}
function finish(s, winner, why) {
  if (s.result) return
  s.result = winner
  s.message = why
  report(s, why, -1, 'bell')
}
function clear(p) {
  p.drawer = false
  p.held = ''
  p.using = false
  p.use = 0
  p.active = false
  p.interact = 0
}
function stand(p) {
  if (p.seat >= 0) p.z -= 0.296
  p.seat = -1
  p.pitch = -0.06
  p.low = false
  clear(p)
}
function within(p, q, d, angle = 1.04) {
  return dist(p, q) < d && Math.abs(wrap(between(p, q) - p.yaw)) < angle
}
export function inSmoke(s, p, q = p) {
  return s.effects.some((f) => {
    if (f.type !== 'cloud') return false
    const x = q.x - p.x,
      z = q.z - p.z
    const u = clamp(((f.x - p.x) * x + (f.z - p.z) * z) / (x * x + z * z || 1), 0, 1)
    return Math.hypot(f.x - p.x - u * x, f.z - p.z - u * z) < 1.98
  })
}
function choose(list, p, limit, pred = () => true) {
  let target = null,
    d = limit
  for (const item of list) {
    const r = dist(p, item)
    if (r <= d && pred(item)) {
      target = item
      d = r
    }
  }
  return target
}
export function context(s, p) {
  const t = s.players[0],
    field = s.opts.field
  if (p.stun > 0 || p.jail >= 0 || p.carried) return null
  if (p === t) {
    if (t.carry >= 0) {
      const spots = Array.from({ length: 7 }, (_, i) => ({ ...post(i, field), i })).filter(
        (o) => !s.players.some((a) => a.jail === o.i),
      )
      const spot = choose(spots, t, 100)
      return { kind: 'post', label: '罚站', target: spot.i, point: spot, far: dist(spot, t) > 2 }
    }
    const hit = choose(s.players.slice(1), p, catchRange, (a) => a.stun > 0 && a.jail < 0)
    if (hit) return { kind: 'catch', label: '抓住', target: hit.id }
    if (!field && p.z > 4.28 && Math.abs(p.x) < 4.2 && p.stamina < 99.95)
      return { kind: 'write', label: '写板书', hold: true }
    if (field && p.z > 7.2 && p.stamina < 100) return { kind: 'write', label: '休息', hold: true }
  } else if (p.seat >= 0) {
    return { kind: 'drawer', label: p.drawer ? '关抽屉' : '开抽屉' }
  } else {
    const jail = choose(students(s), p, 1.91, (a) => a.jail >= 0)
    if (jail) return { kind: 'rescue', label: '营救', target: jail.id, hold: true }
    if (!field) {
      const desk = choose(
        desks.map((d) => ({ ...seat(d.id), id: d.id })),
        p,
        1.49,
        (d) => !s.players.some((o) => o.seat === d.id),
      )
      if (desk) return { kind: 'sit', label: '坐下', target: desk.id }
    }
    if (field) return { kind: 'drawer', label: p.drawer ? '收起' : '拿道具' }
  }
  return null
}
function punish(s, p, index) {
  const t = s.players[0]
  p.carried = false
  t.carry = -1
  p.stun = 0
  if (p.npc) {
    t.stamina = Math.max(0, t.stamina - 40)
    report(s, '认错人了！体力 −40', 0, 'bad')
    if (!s.opts.field && !s.players.some((a) => a.seat === p.home)) {
      p.seat = p.home
      cloneAt(p, seat(p.home))
      p.yaw = 0
    }
  } else {
    p.jail = index
    p.yaw = 0
    cloneAt(p, post(index, s.opts.field))
    p.z += 0.24
    t.stamina = Math.min(100, t.stamina + [0, 1, 2, 5, 10, 15, 20, 25][s.opts.count])
    report(s, '抓到一名捣蛋学生！', -1, 'catch')
    if (students(s).every((a) => a.jail >= 0)) finish(s, 'teacher', '捣蛋学生已全部罚站')
  }
}
function rescue(s, target) {
  target.jail = -1
  target.z += 0.75
  target.risk = 0
  target.next = s.time + 5
  target.wait = 3
  report(s, '同学获救，重回课堂', -1, 'score')
}
function moveItem(p, idx) {
  const current = p.items[idx]
  if (!current) return
  if (p.held) p.items[p.slot] = p.held
  p.held = current
  p.items[idx] = ''
  p.slot = idx
  p.use = 0
  p.using = false
}
function putBack(p) {
  if (p.held) p.items[p.slot] = p.held
  clear(p)
}
function refill(s, p) {
  for (let i = 0; i < 3; i++)
    if (!p.items[i])
      p.items[i] = ['chips', 'puff', 'gum', 'noodles', 'burger', 'note', 'phone'][(s.sequence++ + p.id) % 7]
}
function interact(s, p) {
  const ctx = context(s, p)
  if (!ctx) return
  const t = s.players[0]
  switch (ctx.kind) {
    case 'catch': {
      if (t.stamina < 1) {
        report(s, '先去黑板前恢复体力', 0)
        break
      }
      const a = s.players[ctx.target]
      stand(a)
      a.stun = 0
      a.carried = true
      t.carry = a.id
      t.stamina--
      report(s, '带到后排的罚站柱', 0, 'catch')
      break
    }
    case 'post':
      if (!ctx.far) punish(s, s.players[t.carry], ctx.target)
      else report(s, '靠近后排的罚站柱', 0)
      break
    case 'sit':
      p.seat = ctx.target
      cloneAt(p, seat(p.seat))
      p.yaw = 0
      p.pitch = -0.12
      p.low = false
      break
    case 'drawer':
      if (p.drawer || p.held) putBack(p)
      else {
        refill(s, p)
        p.drawer = true
        if (!s.opts.field) {
          p.yaw = 0
          p.pitch = -0.115
        }
      }
      break
    case 'write':
    case 'rescue':
      p.active = true
      break
  }
}
function fire(s, type, p, target, end) {
  const q = target ? s.players[target] : null
  const a = q || end || { x: p.x + Math.sin(p.yaw) * 7, z: p.z + Math.cos(p.yaw) * 7 }
  const d = dist(a, p)
  s.effects.push({
    type,
    from: p.id,
    x: a.x,
    z: a.z,
    xx: p.x,
    zz: p.z,
    y: q ? (q.low ? 0.32 : 1.48) : 1.26,
    target,
    start: s.time,
    life: clamp(d / 16, 0.095, 0.78),
  })
}
function shoot(s, t, cmd) {
  if (t.carry >= 0 || t.writing) return
  const special = cmd.type === 'eraser',
    cost = special ? 20 : 8
  if (t[cmd.type] > 0) {
    report(s, '还在冷却中', 0)
    return
  }
  if (t.stamina < cost) {
    report(s, s.opts.field ? '到红色跑道休息' : '到讲台前按住写板书，恢复体力', 0)
    return
  }
  t.stamina -= cost
  t[cmd.type] = special ? 25 : 1.25
  const target = s.players[cmd.target]
  const valid =
    target &&
    target.id &&
    target.jail < 0 &&
    dist(t, target) < (special ? 18 : 30) &&
    within(t, target, 31, 1.64)
  fire(s, cmd.type, t, valid ? target.id : 0)
  report(s, '', 0, 'whoosh')
}
export function action(s, id, cmd) {
  const p = s.players[id]
  if (!p || s.result || p.npc) return
  if (cmd.type === 'release') {
    p.active = false
    p.using = false
    return
  }
  if (p.stun > 0 || p.carried || p.jail >= 0) return
  switch (cmd.type) {
    case 'interact':
      interact(s, p)
      break
    case 'space':
      if (p.seat >= 0) {
        stand(p)
        break
      }
      if (p.low) p.low = false
      else if (p.y === 0) p.vy = 4.12
      break
    case 'chalk':
    case 'eraser':
      if (id === 0) shoot(s, p, cmd)
      break
    case 'low':
      if (id && p.seat < 0) p.low = !p.low
      break
    case 'item':
      if (id && p.drawer && [0, 1, 2].includes(cmd.i)) {
        moveItem(p, cmd.i)
        p.drawer = false
        if (p.held) {
          p.pitch = -0.395
          report(s, items[p.held].name + ' · 按住使用', id, 'open')
        }
      }
      break
    case 'back':
      if (id) {
        putBack(p)
        p.pitch = -0.11
      } else if (p.carry >= 0) {
        s.players[p.carry].carried = false
        p.carry = -1
      }
      break
    case 'use':
      if (!p.held) break
      if (['puff', 'note'].includes(p.held)) {
        fire(s, p.held, p, 0, { x: p.x + Math.sin(p.yaw) * 4, z: p.z + Math.cos(p.yaw) * 4 })
        if (p.held === 'note') award(s, p, 1)
        clear(p)
        p.pitch = -0.11
      } else p.using = true
      break
    case 'emote':
      if (['😆', '😴', '😱', '🤫', '😇', '🙋'].includes(cmd.emoji)) {
        p.emoji = cmd.emoji
        p.emoteTime = 3
        report(s, '', -1, 'laugh')
      }
      break
    case 'light':
      if (!id && s.opts.night) p.light = !p.light
      break
    case 'scan':
      if (!id && s.power > 0 && !s.scan) {
        s.power--
        s.scan = 12
        report(s, '正在侦查可疑动作', 0, 'bell')
      }
      break
  }
}
function hit(s, f) {
  if (f.type === 'puff') {
    s.effects.push({ type: 'cloud', x: f.x, z: f.z, start: s.time, life: 20 })
    return
  }
  if (!['chalk', 'eraser'].includes(f.type)) return
  const p = s.players[f.target]
  if (!p || !p.id || p.carried || p.jail >= 0 || dist(f, p) > (f.type === 'eraser' ? 1.2 : 0.81)) {
    report(s, '没打中，再瞄准一点', 0)
    return
  }
  for (const a of s.players.slice(1)) {
    if ((a === p || (f.type === 'eraser' && dist(a, p) < 1.2)) && !a.carried && a.jail < 0) {
      a.stun = 3
      a.risk = 0
      clear(a)
      a.low = false
      a.next = s.time + 6
      report(s, '被点名了！', a.id, 'bad')
    }
  }
  report(s, '命中！靠近后按 E 抓住', 0, 'hit')
}
function walk(s, p, x, z) {
  const field = s.opts.field,
    w = field ? 16.2 : 5.94,
    h = field ? 13 : 6.12
  function fits(x, z) {
    if (!field && !p.bot) {
      if (Math.abs(x) < 1.07 && Math.abs(z - 5.675) < 0.52) return false
      if (
        !p.low &&
        p.y < 0.57 &&
        !desks.some((d) => Math.abs(d.x - p.x) < 0.683 && Math.abs(d.z - p.z) < 0.487) &&
        desks.some((d) => Math.abs(d.x - x) < 0.683 && Math.abs(d.z - z) < 0.487)
      )
        return false
    }
    return true
  }
  if (fits(p.x + x, p.z)) p.x = clamp(p.x + x, -w, w)
  if (fits(p.x, p.z + z)) p.z = clamp(p.z + z, -h, h)
}
function control(s, p, cmd, dt) {
  if (!cmd) return
  if (!p.drawer && !p.writing) {
    p.yaw = p.seat >= 0 ? clamp(wrap(cmd.yaw), -1.85, 1.85) : wrap(cmd.yaw)
    p.pitch = clamp(cmd.pitch, -1.29, 1.26)
  }
  p.running = false
  if (p.seat >= 0 || p.active || p.drawer) return
  const n = Math.max(1, Math.hypot(cmd.dx, cmd.dz))
  p.moving = Math.hypot(cmd.dx, cmd.dz) > 0.05
  p.running = !p.id && cmd.run && p.stamina > 0 && p.moving
  const speed = (dt * (p.low ? 1.35 : p.running ? 6.9 : p.carry >= 0 ? 3.2 : 3.37)) / n
  const sn = Math.sin(p.yaw),
    cs = Math.cos(p.yaw)
  walk(s, p, (cmd.dz * sn - cmd.dx * cs) * speed, (cmd.dz * cs + cmd.dx * sn) * speed)
}
function approach(s, p, goal, dt, speed) {
  const d = dist(p, goal)
  if (d < 0.13) return true
  let next = goal
  if (!s.opts.field && Math.abs(p.z - goal.z) > 0.14) {
    const lanes = [-5.46, -1.93, 1.93, 5.46]
    const crosses = desks.some(
      (a) => Math.min(p.z, goal.z) < a.z + 0.48 && Math.max(p.z, goal.z) > a.z - 0.48,
    )
    if (crosses) {
      const cost = (x) => Math.abs(p.x - x) * 1.08 + Math.abs(goal.x - x)
      const lane = lanes.reduce((a, b) => (cost(a) < cost(b) ? a : b))
      next = Math.abs(p.x - lane) > 0.09 ? { x: lane, z: p.z } : { x: lane, z: goal.z }
    }
  }
  p.yaw = between(p, next)
  p.moving = true
  const k = Math.min((speed * dt) / Math.max(0.001, dist(p, next)), 1)
  walk(s, p, (next.x - p.x) * k, (next.z - p.z) * k)
  return d < 0.24
}
function studentAI(s, p, dt) {
  const t = s.players[0],
    field = s.opts.field
  if (field && !p.service) {
    if (!p.point || dist(p, p.point) < 0.42)
      p.point = { x: Math.sin(++p.step * 7 + p.id * 3.2) * 10, z: Math.cos(p.step * 1.58 + p.id) * 6.8 }
    approach(s, p, p.point, dt, 1.32 + 0.32 * (p.id % 4))
  } else if (!field && p.seat < 0 && !p.service) {
    if (s.players.some((b) => b.seat === p.home)) {
      const empty = desks.find((d) => !s.players.some((a) => a.seat === d.id))
      if (empty) p.home = empty.id
    }
    if (approach(s, p, seat(p.home), dt, 2.37)) {
      p.seat = p.home
      p.yaw = 0
      cloneAt(p, seat(p.seat))
    }
    return
  }
  if (p.npc) return
  const jailed = students(s).find((b) => b.jail >= 0)
  if (
    jailed &&
    (p.service || (s.time > s.rescueTime && !free(s).some((a) => a.service) && dist(t, jailed) > 4))
  ) {
    if (!p.service) {
      p.service = 1
      stand(p)
      s.rescueTime = s.time + 38
    }
    approach(s, p, jailed, dt, 2.41)
    p.active = dist(p, jailed) < 1.8
    return
  }
  if (!jailed && p.service) {
    p.service = 0
    p.active = false
  }
  if (p.held) {
    p.using = true
  } else if (s.time >= p.next) {
    p.held = ['phone', 'burger', 'chips', 'noodles'][(p.id + p.step++) % 4]
    p.use = 0
    p.using = true
    p.next = s.time + 7.5 + ((p.id * 1.77 + p.step * 4.17) % 6)
  } else if (!field) p.yaw = 0.05 * Math.sin(s.time * 1.54 + p.id) + (s.time > p.next - 1 ? 0.49 : 0)
}
export function suspicious(s, p) {
  return p.risk >= suspicion && (p.held || p.drawer) && !inSmoke(s, s.players[0], p)
}
function teacherAI(s, t, dt) {
  const field = s.opts.field
  if (!field && s.time < openingTime && t.carry < 0) {
    if (approach(s, t, { x: -1.93, z: 5.8 }, dt, 1.45)) {
      t.yaw = 0
      t.active = true
    }
    return
  }
  if (t.carry >= 0) {
    const ctx = context(s, t)
    if (ctx.far) approach(s, t, ctx.point, dt, 4.2)
    else interact(s, t)
    return
  }
  const stunned = choose(free(s), t, 18, (a) => a.stun > 0)
  if (stunned && t.stamina >= 1) {
    if (dist(stunned, t) <= catchRange) interact(s, t)
    else approach(s, t, stunned, dt, 6.2)
    return
  }
  if (t.stamina < 20 || t.active) {
    const goal = { x: -1.73, z: field ? 9 : 5.8 }
    if (dist(t, goal) > 0.35) approach(s, t, goal, dt, 3.6)
    else {
      t.active = t.stamina < 94
      t.yaw = 0
    }
    return
  }
  const target = free(s)
    .filter((p) => p.risk >= suspicion && !inSmoke(s, t, p))
    .sort((a, b) => b.risk - a.risk)[0]
  if (target && target.risk >= 1.15 && t.chalk === 0) {
    t.yaw = between(t, target)
    shoot(s, t, { type: 'chalk', target: target.id })
    target.risk = 0.28
    return
  }
  if (target && suspicious(s, target)) {
    t.yaw = between(t, target)
    return
  }
  const route = field
    ? [
        [4, 4],
        [-7, -2],
        [6, -4],
        [7, 6],
        [-4, 3],
      ]
    : [
        [-1.93, 4.76],
        [-1.93, -4.76],
        [1.93, -4.76],
        [1.93, 4.76],
      ]
  const [x, z] = route[t.step % route.length]
  if (t.wait > 0) {
    t.wait -= dt
    t.yaw = between(t, { x: 0, z: 0 }) + Math.sin(s.time * 1.5) * 0.88
  } else if (approach(s, t, { x, z }, dt, 1.39)) {
    t.step++
    t.wait = 3.3
  }
}
function useItem(s, p, dt) {
  if (!p.held || !p.using) return
  const item = items[p.held]
  p.use += dt / item.time
  if (p.use >= 1) {
    award(s, p, item.points)
    if (p.held === 'phone' && !p.bot) p.use = 0
    else {
      clear(p)
      p.pitch = -0.115
    }
  }
}
function manageState(s, p, dt) {
  const t = s.players[0]
  if (!p.id) {
    p.chalk = Math.max(0, p.chalk - dt)
    p.eraser = Math.max(0, p.eraser - dt)
    p.cool = Math.max(0, p.cool - dt)
    const write = p.active && context(s, p)?.kind === 'write' && p.cool <= 0
    if (write) {
      p.yaw = 0
      p.pitch = 0.24
      p.stamina += dt * (6.9 + 1.1 * s.opts.count)
      p.writeTime += dt
      if (p.stamina >= 100 || p.writeTime >= 10) {
        p.cool = 5
        p.writeTime = 0
        p.active = false
        report(s, '体力已恢复', 0, 'score')
      }
    } else {
      p.active = false
      p.stamina -= dt * (drain[s.opts.count] * (s.opts.field ? 0.2 : 1) + (p.running ? 4 : 0))
      p.writeTime = Math.max(0, p.writeTime - dt * 2)
      if (p.writing) {
        p.yaw = Math.PI
        p.pitch = -0.105
      }
    }
    p.writing = !!write
    p.stamina = clamp(p.stamina, 0, 100)
    return
  }
  if (p.npc) return
  if (p.active) {
    const ctx = context(s, p)
    if (ctx?.kind === 'rescue') {
      p.interact += dt / (0.4 + 0.3 * free(s).length)
      if (p.interact >= 1) {
        rescue(s, s.players[ctx.target])
        p.active = false
        p.service = 0
        p.interact = 0
      }
    } else p.active = false
  } else p.interact = 0
  const risky = p.using
    ? 1
    : p.held
      ? 0.52
      : p.drawer
        ? 0.26
        : p.moving
          ? p.low
            ? 0.15
            : 0.55
          : p.emoteTime > 0
            ? 0.4
            : 0
  const seen = (!t.bot || s.opts.field || s.time >= openingTime) && !t.writing && within(t, p, 14, 1.28) && !inSmoke(s, t, p)
  p.risk = clamp(p.risk + dt * (seen && risky ? 1.18 * risky * (dist(t, p) < 3 ? 1.51 : 1) : -1.35), 0, 1.54)
  useItem(s, p, dt)
}
export function step(s, inputs, dt) {
  if (s.result) return
  s.time += dt
  s.scan = Math.max(0, s.scan - dt)
  for (let i = s.effects.length - 1; i >= 0; i--) {
    const f = s.effects[i]
    if (s.time >= f.start + f.life) {
      s.effects.splice(i, 1)
      hit(s, f)
    }
  }
  for (const p of s.players) {
    p.moving = false
    p.y = Math.max(0, p.y + p.vy * dt)
    p.vy = p.y > 0 ? p.vy - dt * 10.6 : 0
    p.emoteTime = Math.max(0, p.emoteTime - dt)
    if (p.carried) {
      cloneAt(p, s.players[0])
      continue
    }
    if (p.jail >= 0) continue
    if (p.stun > 0) {
      p.stun = Math.max(0, p.stun - dt)
      continue
    }
    if (p.bot) {
      if (p.id) studentAI(s, p, dt)
      else teacherAI(s, p, dt)
    } else control(s, p, inputs[p.id], dt)
    manageState(s, p, dt)
    if (s.result) return
  }
  if (s.time >= s.limit) finish(s, 'teacher', '下课铃响，捣蛋值未达标')
}
