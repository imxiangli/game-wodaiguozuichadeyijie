import { T, pi, tau, group, rand, box, oval, flat, tube, ring, bake, surface, paint } from './shape.js'
const white = 0xfffffb
function packet(name) {
  return paint(
    surface(256, 326, (c, w, h) => {
      const noodles = name === 'noodles',
        gum = name === 'gum'
      const colors = noodles ? ['#2138ae', '#ffffff'] : gum ? ['#f05199', '#ffd5f2'] : ['#fff147', '#ff9b07']
      const g = c.createLinearGradient(0, 0, 0, h)
      g.addColorStop(0, colors[0])
      g.addColorStop(0.57, colors[1])
      g.addColorStop(1, colors[0])
      c.fillStyle = g
      c.fillRect(0, 0, w, h)
      c.fillStyle = '#d42113'
      c.beginPath()
      c.ellipse(128, 112, 94, 69, -0.2, 0, tau)
      c.fill()
      c.font = 'italic bold 53px STHeiti, sans-serif'
      c.fillStyle = 'white'
      c.textAlign = 'center'
      c.fillText(noodles ? '脆脆面' : gum ? '泡泡糖' : '薯 片', 128, 126)
      for (let i = 0; i < 7; i++) {
        c.fillStyle = gum ? '#ff69b4' : '#ffcf47'
        c.strokeStyle = '#c27217'
        c.lineWidth = 3
        c.beginPath()
        c.ellipse(64 + rand() * 130, 211 + rand() * 59, 39, 21, i * 0.7, 0, tau)
        c.fill()
        c.stroke()
      }
      for (let i = 0; i < w; i += 4)
        for (let y of [0, 304]) {
          c.fillStyle = '#ffffff66'
          c.fillRect(i, y, 2, 22)
        }
    }),
  )
}
const models = {}
export function item(t, name) {
  if (!models[name]) {
    const p = new T.Group()
    if (name === 'phone') {
      box(p, 0x999698, 0, 0, 0, 0.133, 0.251, 0.017, 0.008, 3)
      box(p, white, 0, 0, 0.004, 0.131, 0.249, 0.014, 0.007, 3)
      flat(p, t.screen, 0, 0, 0.0113, 0.118, 0.193)
      box(p, 0x16191b, 0, 0.11, 0.0116, 0.03, 0.003, 0.001)
      ring(p, 0xb4b5b7, 0, -0.11, 0.0116, 0.01, 0.0015)
      oval(p, 0x212635, 0.043, 0.103, -0.009, 0.012, 0.012, 0.002)
    } else if (name === 'burger') {
      oval(p, 0xf59223, 0, -0.059, 0, 0.135, 0.036, 0.135, 24)
      tube(p, 0x763018, 0, -0.029, 0, 0.132, 0.036, 0.131, 26)
      box(p, 0xffcb20, 0, -0.003, 0, 0.218, 0.016, 0.218, 0.006).rotation.y = 0.12
      for (let j = 0; j < 14; j++)
        oval(p, 0x7dc322, 0.109 * Math.sin(j * 1.84), 0.009, 0.11 * Math.cos(j * 1.84), 0.038, 0.014, 0.038)
      tube(p, 0xd43610, 0, 0.022, 0, 0.117, 0.019, 0.117, 23)
      oval(p, 0xeb6c13, 0, 0.041, 0, 0.135, 0.071, 0.135, 30)
      for (let j = 0; j < 68; j++) {
        const a = j * 2.4,
          r = Math.sqrt(rand()) * 0.124
        oval(
          p,
          0xffefac,
          Math.cos(a) * r,
          0.042 + 0.071 * Math.sqrt(1 - (r * r) / 0.0184),
          Math.sin(a) * r,
          0.003,
          0.0027,
          0.0065,
          6,
        ).rotation.y = j
      }
    } else if (name === 'note') {
      box(p, 0xfcfbec, 0, 0, 0, 0.199, 0.123, 0.022, 0.01)
      for (let i = 0; i < 4; i++) box(p, 0x395684, 0, 0.04 - i * 0.021, 0.012, 0.113, 0.002, 0.002)
    } else if (name === 'puff') {
      oval(p, 0x9064ff, 0, 0, 0, 0.109, 0.109, 0.109, 20)
      for (let j = -1; j < 2; j++)
        ring(p, 0xffcf46, 0, j * 0.049, 0, j ? 0.098 : 0.109, 0.007).rotation.x = pi / 2
      oval(p, white, 0, 0, 0.098, 0.055, 0.05, 0.018)
      for (const x of [-0.021, 0.021]) oval(p, 0x352b55, x, 0, 0.115, 0.008)
    } else {
      const tex = packet(name)
      box(p, tex, 0, 0, 0, 0.229, 0.296, 0.084, 0.04, 3)
      for (let i of [-1, 1])
        box(
          p,
          name === 'noodles' ? 0x2d47b5 : name === 'gum' ? 0xee4496 : 0xffd92b,
          0,
          0.144 * i,
          0,
          0.226,
          0.019,
          0.022,
        )
    }
    models[name] = bake(p)
  }
  return models[name].clone()
}
