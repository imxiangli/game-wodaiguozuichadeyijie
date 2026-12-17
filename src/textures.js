import { surface, paint, rand, tau, T } from './shape.js'
function grain(c, w, h, power) {
  const d = c.getImageData(0, 0, w, h)
  for (let k = 0; k < d.data.length; k += 4) {
    const g = (rand() - 0.5) * power
    for (let j = 0; j < 3; j++) d.data[k + j] += g
  }
  c.putImageData(d, 0, 0)
}
function rect(c, x, y, w, h, col) {
  c.fillStyle = col
  c.fillRect(x, y, w, h)
}
function line(c, pts, col, lw = 1) {
  c.beginPath()
  pts.forEach(([x, y]) => c.lineTo(x, y))
  c.strokeStyle = col
  c.lineWidth = lw
  c.stroke()
}
function text(c, str, x, y, size, col = '#332827', center = false, weight = 500) {
  c.font = weight + ' ' + size + 'px STKaiti,KaiTi,"Songti SC",serif'
  c.fillStyle = col
  c.textAlign = center ? 'center' : 'left'
  c.fillText(str, x, y)
}
function wood(c, w, h) {
  rect(c, 0, 0, w, h, '#f8ac51')
  for (let j = 0; j < 1800; j++) {
    const y = rand() * h,
      x = rand() * w * 1.4 - w * 0.4,
      k = rand(),
      s = rand() * w * 0.8
    c.beginPath()
    c.moveTo(x, y)
    c.bezierCurveTo(x + 0.3 * s, y + 2, x + s * 0.7, y - 3, x + s, y)
    c.lineWidth = rand() ** 5 * 8 + 0.2
    c.strokeStyle = rand() < 0.54 ? 'rgba(255,239,157,' + k * 0.26 + ')' : 'rgba(147,52,5,' + k * 0.14 + ')'
    c.stroke()
  }
  for (let i = 0; i < 65; i++) rect(c, rand() * w, rand() * h, rand() * 27, 1, '#fff9cf55')
  grain(c, w, h, 9)
}
function floor(c, w, h) {
  rect(c, 0, 0, w, h, '#d2cfc4')
  const cols = [
    '#8f8880',
    '#999286',
    '#7d7262',
    '#514f4d',
    '#fafaf5',
    '#fffffa',
    '#fffcf2',
    '#eeeade',
    '#bfb9a9',
  ]
  for (let j = 0; j < 9400; j++) {
    const x = rand() * w,
      y = rand() * h,
      r = rand() ** 4 * 4.5 + 0.4
    c.beginPath()
    for (let i = 0; i < 5; i++)
      c.lineTo(x + r * Math.cos(i * 1.26) * (0.3 + rand()), y + r * Math.sin(i * 1.26) * (0.3 + rand()))
    c.fillStyle = cols[Math.floor(rand() * cols.length)]
    c.fill()
  }
  grain(c, w, h, 23)
  rect(c, 0, 0, 3, h, '#5b544e')
  rect(c, 0, 0, w, 3, '#777064')
  rect(c, 3, 3, 2, h, '#fffef6')
  rect(c, 3, 3, w, 2, '#fffef6')
}
const prose = [
  '子曰：“学而时习之，不亦说乎？有朋自远方来，',
  '不亦乐乎？人不知而不愠，不亦君子乎？”（《学而》）',
  '曾子曰：“吾日三省吾身。为人谋而不忠乎？与',
  '朋友交而不信乎？传不习乎？”（《学而》）',
  '子曰：“温故而知新，可以为师矣。”（《为政》）',
  '子曰：“学而不思则罔，思而不学则殆。”（《为政》）',
  '子曰：“知之者不如好之者，好之者不如乐之者。”',
  '子曰：“三人行，必有我师焉。择其善者而从之，',
  '其不善者而改之。”（《述而》）',
  '子在川上曰：“逝者如斯夫，不舍昼夜。”（《子罕》）',
  '子曰：“三军可夺帅也，匹夫不可夺志也。”（《子罕》）',
]
const words = [
  '上善若水。水善利万物而不争，处众人之所恶，故几于道。',
  '居善地，心善渊，与善仁，言善信，正善治，事善能，动善时。',
  '夫唯不争，故无尤。',
  '知人者智，自知者明。胜人者有力，自胜者强。知足者富，',
  '强行者有志。不失其所者久，死而不亡者寿。',
  '合抱之木，生于毫末。九层之台，起于累土。千里之行，始于足下。',
]
function scholar(c, x, y, scale, ink) {
  c.save()
  c.translate(x, y)
  c.scale(scale, scale)
  c.strokeStyle = ink
  c.lineCap = 'round'
  c.lineJoin = 'round'
  const wash = (d, style = ink, lw = 1) => {
    const path = new Path2D(d)
    c.fillStyle = style
    c.lineWidth = lw
    c.fill(path)
    c.stroke(path)
  }
  const stroke = (d, lw = 0.94) => {
    c.lineWidth = lw
    c.stroke(new Path2D(d))
  }
  const paper = ink === '#36251a' ? '#e4bf93' : '#302920'
  wash('M-70 52 Q-31 32 72 50 Q44 68 -70 52', ink + '77')
  wash(
    'M-19 -25 Q-41 -20 -47 1 L-55 22 Q-64 27 -70 42 L-61 45 L-68 51 Q-34 63 4 49 Q53 57 74 34 L59 31 Q63 17 40 10 L34 -10 Q31 -22 11 -29Z',
    ink + '55',
    1.6,
  )
  wash('M-17 -56 Q-11 -65 5 -60 Q18 -55 14 -46 L19 -39 L14 -38 Q17 -22 4 -22 L-13 -27Z', paper)
  wash(
    'M-13 -57 Q-25 -79 -6 -71 Q-1 -69 -5 -61 M-20 -32 Q-30 -64 -9 -64 Q6 -68 11 -57 Q-5 -61 -9 -43 L-16 -44 Q-15 -36 -10 -36 L-4 -27Z',
  )
  stroke('M4 -50 Q6 -53 12 -50 M6 -47 L10 -47 M-13 -42 Q-10 -43 -10 -38 M14 -36 L7 -35', 1.4)
  wash('M-8 -40 Q-3 -29 14 -32 Q22 -15 5 -3 L8 -14 Q2 -10 -2 -12 L-3 -23 L-9 -29Z', ink + 'd1')
  wash('M-16 -28 Q-31 -11 -11 20 L11 49 Q-13 32 -25 12 Q-33 -9 -20 -29Z', paper)
  wash('M-34 -14 Q-46 34 -9 40 L33 36 L39 17 L20 9 L-4 7 L-14 -5 Q-12 12 -32 17', ink + '66')
  wash('M-3 9 Q15 11 28 -1 L35 1 Q39 2 33 6 L29 9 L16 13 L4 16Z', paper)
  for (let i = 0; i < 9; i++) {
    c.save()
    c.translate(rand() * 3 - 1, rand() * 4 - 2)
    stroke(
      'M-3 7 Q-25 34 -34 24 M-55 36 Q-47 27 -47 9 M-39 1 Q-35 15 -29 10 M24 44 Q38 38 53 28 M40 16 Q57 19 54 29 M-58 47 Q-39 45 -23 51 M24 -16 Q18 -9 24 -3',
      0.44,
    )
    c.restore()
  }
  c.restore()
}
function bookpage(c, w, h, right) {
  rect(c, 0, 0, w, h, '#fffefa')
  const edge = c.createLinearGradient(0, 0, w, 0)
  edge.addColorStop(0, '#8872684d')
  edge.addColorStop(0.08, '#fffcf600')
  edge.addColorStop(0.94, '#fffcf600')
  edge.addColorStop(1, '#73585127')
  rect(c, 0, 0, w, h, edge)
  text(c, right ? '6' : '5', 65, 62, 26)
  text(c, right ? '《老子》四章' : '《论语》十二章', w * 0.54, 108, 30, '#94413c', true, 700)
  if (!right) {
    rect(c, 30, 150, 188, 305, '#211e1b')
    text(c, '孔 子 行 教 像', 47, 181, 20, '#e7d8bc')
    scholar(c, 119, 318, 1.13, '#e4d7b9')
    prose.forEach((l, i) => text(c, l, i < 7 ? 243 : 67, 170 + i * 46, i < 7 ? 14 : 17))
  } else {
    words.forEach((l, i) => text(c, l, 57, 165 + i * 39, 17))
    rect(c, 98, 407, 555, 253, '#d5b58d')
    for (let j = 0; j < 18; j++)
      for (let i = 0; i < 17; i++) text(c, words[j % 5][i] || '。', 111 + j * 14, 429 + i * 13, 11)
    scholar(c, 504, 543, 1.52, '#36251a')
  }
  for (let i = 0; i < 2; i++) {
    line(
      c,
      [
        [48 + i * 344, 714],
        [215 + i * 344, 714],
      ],
      '#92857a',
      2,
    )
    for (let j = 0; j < 13; j++)
      text(c, prose[(j + i) % 11].slice(0, j % 4 === 3 ? 15 : 25), 48 + i * 344, 746 + j * 17, 12)
  }
  grain(c, w, h, 6)
}
function bulletin(c, w, h) {
  rect(c, 0, 0, w, h, '#253032')
  grain(c, w, h, 18)
  text(c, '· 迎 接 新 世 纪 ·', w / 2, 144, 123, '#fffbe1', true, 700)
  const colors = ['#f4f0d9', '#b7edf3', '#e9b8d2', '#d2ee9e', '#faf2d9', '#84cee4']
  for (let j = 0; j < 6; j++) {
    const x = 62 + (j % 3) * 566,
      y = 191 + Math.floor(j / 3) * 265
    c.strokeStyle = colors[j]
    c.lineWidth = 5
    c.beginPath()
    c.roundRect(x, y, 535, 246, 28)
    c.stroke()
    text(
      c,
      ['星 星 火 炬', '好 书 推 荐', '学 习 园 地', '努 力 学 习', '校 园 风 采', '团 结 友 爱'][j],
      x + 260,
      y + 63,
      48,
      colors[j],
      true,
    )
    for (let i = 0; i < 4; i++)
      text(c, prose[i + j].slice(0, 18), x + 36, y + 110 + i * 33, 23, colors[(j + 4) % 6])
  }
  for (const x of [212, 1588]) {
    c.save()
    c.translate(x, 84)
    c.rotate(x === 212 ? -0.25 : 0.25)
    for (let i = 0; i < 5; i++)
      rect(c, -88, -46 + 19 * i, 176, 18, ['#f8c1bc', '#f3d5a3', '#a8cfcc', '#abbfe2', '#9caada'][i])
    text(c, '★', -28, 20, 72, '#fff9dc')
    c.restore()
  }
}
function notice(c, w, h) {
  rect(c, 0, 0, w, h, '#18877b')
  for (let j = 0; j < 10; j++) {
    const x = (j % 5) * 193 + 38,
      y = (j < 5 ? 20 : 260) + rand() * 24
    c.save()
    c.translate(x, y)
    c.rotate((rand() - 0.5) * 0.09)
    rect(c, 0, 0, 163, 204, ['#ffeeb9', '#a8d4ed', '#fbfbff', '#ffc7af', '#e1efae'][j % 5])
    text(c, ['课程表', '值日安排', '光荣榜', '阅读角', '班级公约'][j % 5], 80, 33, 22, '#7a4741', true)
    for (let i = 0; i < 10; i++) text(c, prose[i].slice(0, 12), 10, 57 + i * 14, 11, '#4a5860')
    c.restore()
  }
}
function phoneScreen(c, w, h) {
  const g = c.createLinearGradient(0, 0, 80, h)
  g.addColorStop(0, '#94e3e6')
  g.addColorStop(0.54, '#b0cde5')
  g.addColorStop(1, '#122846')
  rect(c, 0, 0, w, h, g)
  for (let i = 0; i < 80; i++) {
    c.beginPath()
    c.arc(rand() * w, rand() * h, rand() * 16, 0, tau)
    c.strokeStyle = '#fff9'
    c.stroke()
  }
  rect(c, 0, 0, w, 36, '#202d32')
  text(c, '●●●  5G                09:41                ▰', 12, 27, 21, 'white')
  rect(c, 0, h - 140, w, 140, '#ffffffff'.slice(0, 7) + '50')
  for (let i = 0; i < 24; i++) {
    const x = 24 + (i % 4) * 116,
      y = 60 + Math.floor(i / 4) * 123 + (i > 19 ? 32 : 0)
    const col = ['#31ce56', '#fdfcff', '#f6b411', '#405264', '#239bda', '#da4541', '#fa99c9', '#88ad35'][
      i % 8
    ]
    c.fillStyle = '#10212e66'
    c.beginPath()
    c.roundRect(x, y + 5, 87, 87, 19)
    c.fill()
    c.fillStyle = col
    c.beginPath()
    c.roundRect(x, y, 87, 87, 19)
    c.fill()
    text(
      c,
      [
        '●',
        '17',
        '✿',
        '◉',
        '▶',
        '♫',
        '♥',
        '☀',
        '✉',
        '▤',
        '◷',
        '◆',
        '★',
        '●',
        '♬',
        '⚙',
        '☁',
        '◈',
        '✈',
        '♪',
        '☎',
        '✉',
        '◉',
        '♫',
      ][i],
      x + 43,
      y + 62,
      50,
      col === '#fdfcff' ? '#27282b' : 'white',
      true,
      800,
    )
  }
}
function cover(c, w, h, front) {
  rect(c, 0, 0, w, h, '#b3373b')
  const spine = front ? 0 : w - 13
  rect(c, spine, 0, 13, h, '#7e262e')
  c.strokeStyle = '#f6cf95'
  c.lineWidth = 2.2
  c.strokeRect(26, 27, w - 52, h - 54)
  c.fillStyle = '#efc68b'
  if (front) {
    text(c, '语  文', w / 2, 208, 99, '#ffeac6', true, 600)
    text(c, '七 年 级  ·  上 册', w / 2, 268, 26, '#f6d59b', true, 500)
    c.beginPath()
    c.arc(340, 375, 35, 0, tau)
    c.fill()
  } else {
    rect(c, 53, 76, 79, 93, '#fcdda7')
    for (let i = 0; i < 15; i++) rect(c, 63 + i * 4, 87, i % 3 ? 1 : 3, 70, '#7e3431')
  }
  for (let j = 0; j < 3; j++) {
    const y = 446 + j * 38
    c.fillStyle = ['#cd6250', '#a52e37', '#812837'][j]
    c.beginPath()
    c.moveTo(28, h - 28)
    c.lineTo(28, y)
    for (let x = 28; x <= w - 28; x += 3) {
      c.lineTo(
        x,
        y - 34 * Math.sin((x + j * 140) / 79) - 32 * Math.sin((x + 30 * j) / 49) - 5 * Math.sin(x / 8),
      )
    }
    c.lineTo(w - 28, h - 28)
    c.fill()
  }
}

export function textures() {
  const t = {
    cover: [0, 1].map((i) => paint(surface(480, 624, (c, w, h) => cover(c, w, h, i)))),
    wood: paint(surface(768, 512, wood)),
    floor: paint(surface(512, 512, floor, 11)),
    page: [0, 1].map((i) => paint(surface(768, 1024, (c, w, h) => bookpage(c, w, h, i)))),
    board: paint(surface(1820, 745, bulletin)),
    notice: paint(surface(1024, 512, notice)),
    screen: paint(surface(480, 816, phoneScreen), true),
    wall: paint(
      surface(
        512,
        512,
        (c, w, h) => {
          rect(c, 0, 0, w, h, '#f6efdc')
          grain(c, w, h, 10)
        },
        3,
      ),
    ),
    chalk: paint(
      surface(1024, 512, (c, w, h) => {
        rect(c, 0, 0, w, h, '#174f42')
        grain(c, w, h, 15)
        for (let i = 0; i < 500; i++) rect(c, rand() * w, rand() * h, rand() * 160, rand() * 20, '#eeeeff05')
        text(c, '语 文', w * 0.5, 119, 69, '#fcfff1', true)
        text(c, '《论语》十二章', w * 0.5, 222, 55, '#fffbd5', true)
        text(c, '学而时习之，不亦说乎？', w * 0.5, 362, 48, '#fffcf3', true)
        text(c, '值日生', 870, 83, 27, '#fffcf3')
      }),
    ),
    sky: paint(
      surface(128, 512, (c, w, h) => {
        const g = c.createLinearGradient(0, 0, 0, h)
        g.addColorStop(0, '#298bfa')
        g.addColorStop(0.63, '#81d7ff')
        g.addColorStop(0.99, '#fffbe4')
        rect(c, 0, 0, w, h, g)
      }),
      true,
      { side: T.DoubleSide, fog: false },
    ),
  }
  return t
}
