export const clamp = (n, a, b) => Math.max(a, Math.min(b, n))
export const dist = (p, q) => Math.hypot(p.x - q.x, p.z - q.z)
export const between = (p, q) => Math.atan2(q.x - p.x, q.z - p.z)
export const wrap = (n) => Math.atan2(Math.sin(n), Math.cos(n))
export const deskXs = [-4.34, -3.23, -0.555, 0.555, 3.23, 4.34]
export const desks = Array.from({ length: 30 }, (_, i) => ({
  x: deskXs[i % 6],
  z: 3.45 - 1.8 * Math.floor(i / 6),
  id: i,
}))
export const seat = (i) => ({ x: desks[i].x, z: desks[i].z - 0.575 })
export const post = (i, field) => ({ x: (i - 3) * 0.88, z: field ? -6.8 : -5.95 })
export const spawn = { x: -0.522, z: 4.635, yaw: Math.PI, pitch: -0.101 }
export const defaultOptions = { field: false, seconds: 480, count: 3, goal: 100, night: false }
export const items = {
  burger: { name: '汉堡', time: 2.4, points: 3 },
  phone: { name: '手机', time: 1.2, points: 1 },
  chips: { name: '薯片', time: 1.8, points: 2 },
  noodles: { name: '干脆面', time: 1.6, points: 2 },
  gum: { name: '泡泡糖', time: 3.6, points: 6 },
  puff: { name: '彩烟球', time: 0.2, points: 0 },
  note: { name: '纸条', time: 0.35, points: 1 },
}
