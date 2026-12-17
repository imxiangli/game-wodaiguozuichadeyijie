import { T, group, box, oval, curve, ring, pi, tau, bake, paint, surface } from './shape.js'
import { grid, sweep, mix, tint, smooth } from './model.js'

const palettes = [
  [0x231b25, 0x57382e],
  [0x171621, 0x413446],
  [0x37202a, 0x744632],
  [0x29203b, 0x64507c],
  [0x261e24, 0x574244],
  [0x251921, 0x53333b],
  [0x512223, 0xa64f35],
  [0x231928, 0x54374b],
]
const complexions = ['#ffcaab', '#ffc69f', '#f2ad86', '#ffd2b5', '#efb491', '#ffbf98', '#ffd1b1', '#ffccac']
function path(c, d, color, width) {
  const p = new Path2D(d)
  if (width) {
    c.lineWidth = width
    c.strokeStyle = color
    c.stroke(p)
  } else {
    c.fillStyle = color
    c.fill(p)
  }
}
function ellipse(c, x, y, w, h, fill) {
  c.beginPath()
  c.ellipse(x, y, w, h, 0, 0, tau)
  c.fillStyle = fill
  c.fill()
}
function diffuse(c, x, y, w, h, col) {
  c.save()
  c.translate(x, y)
  c.scale(w, h)
  const g = c.createRadialGradient(0, 0, 0, 0, 0, 1)
  g.addColorStop(0, col)
  g.addColorStop(1, col.slice(0, 7) + '00')
  ellipse(c, 0, 0, 1, 1, g)
  c.restore()
}
function grad(c, y1, y2, ...colors) {
  const g = c.createLinearGradient(0, y1, 0, y2)
  colors.forEach((col, i) => g.addColorStop(i / (colors.length - 1), col))
  return g
}
function skinMap(style, teacher, specs) {
  const base = complexions[style]
  return surface(864, 672, (c) => {
    c.scale(1.2, 1.2)
    c.translate(360, 290)
    c.lineCap = 'round'
    c.fillStyle = base
    c.fillRect(-360, -290, 720, 560)
    c.fillStyle = grad(c, -186, 247, '#8f292b96', '#cf764217', '#ffedb904', '#ff753f12', '#b0443552')
    c.fillRect(-360, -290, 720, 560)
    diffuse(c, 0, -4, 228, 290, '#fff2cf5e')
    for (const s of [-1, 1]) {
      c.save()
      c.scale(s, 1)
      diffuse(c, 167, 77, 85, 55, '#f5485653')
      diffuse(c, 170, 72, 57, 23, '#ff7c7763')
      diffuse(c, 101, -10, 90, 59, '#a146373d')
      if (specs) {
        c.beginPath()
        c.ellipse(106, 1, 87, 84, 0, 0, tau)
        c.strokeStyle = '#7a46253d'
        c.lineWidth = 9
        c.shadowColor = '#82442180'
        c.shadowBlur = 10
        c.stroke()
        c.shadowBlur = 0
      }
      if (style === 0 || style === 2 || style === 5) {
        for (const [x, y, r] of [
          [139, 63, 2.3],
          [155, 69, 2.8],
          [169, 59, 2.3],
          [180, 72, 1.8],
        ])
          ellipse(c, x, y, r, r, '#b76042af')
      }
      const slope = style === 1 ? 12 : style === 2 ? -8 : teacher ? 1 : 4
      c.translate(0, -(specs ? 99 : 87))
      c.rotate(-slope * 0.012)
      path(c, 'M52 7 Q93 -21 151 -1 Q158 4 149 5 Q103 -6 58 16 Q48 17 52 7', '#482329')
      c.restore()
    }
    diffuse(c, 0, 53, 29, 16, '#cd534764')
    path(c, 'M-9 49 Q0 57 10 48', '#b353407f', 2.7)
    ellipse(c, -3, 33, 6, 3, '#fff4d9a9')
    diffuse(c, 0, 143, 51, 17, '#de604839')
    diffuse(c, 0, 169, 61, 18, '#ffe7ca82')
    if (teacher || style === 2 || style === 7) {
      path(c, 'M-52 102 Q-3 116 50 99 Q44 135 6 140 Q-29 143 -52 102', '#8b3840')
      path(c, 'M-46 105 Q-2 117 44 104 L38 112 Q-1 122 -40 113', '#fff8ed')
      path(c, 'M-19 133 Q4 119 26 131 Q5 145 -19 133', '#ff8882')
    } else if (style === 1 || style === 4) {
      path(c, 'M-34 113 Q-8 123 36 105', '#8a3b36', 6.5)
    } else {
      path(c, 'M-46 107 Q-6 138 46 104 M-46 108 l1 -3 M45 105 l0 -3', '#893835', 6.5)
    }
  })
}
function eyeMap(style, teacher) {
  const lashes = teacher || [3, 5, 7].includes(style)
  return surface(768, 240, (c) => {
    c.scale(1.5, 1.5)
    c.translate(256, 80)
    c.lineCap = 'round'
    for (const sign of [-1, 1]) {
      c.save()
      c.scale(sign, 1)
      c.translate(102, 0)
      c.rotate(style === 1 ? -0.094 : style === 4 ? 0.04 : -0.027)
      c.scale(style === 4 ? 0.91 : 1, teacher ? 1 : style === 1 ? 0.92 : 0.94)
      const contour =
        'M-54 6 C-54 -31 -34 -53 3 -54 C41 -54 59 -23 57 10 C55 45 34 58 0 58 C-35 58 -54 39 -54 6Z'
      path(c, contour, '#8b473e88', 4)
      path(c, contour, grad(c, -52, 55, '#c4b4b9', '#fffafd', '#fffef7', '#fff5e9'))
      c.save()
      c.clip(new Path2D(contour))
      c.translate(-5, 3)
      const iris =
        style === 3 || style === 7 ? '#85668a' : style === 1 ? '#725648' : teacher ? '#967344' : '#b86c3b'
      ellipse(c, 0, 0, 37, 47, '#321d27')
      ellipse(c, 0, 0, 33, 43, grad(c, -39, 41, '#1e1726', '#573235', iris, '#ffbf6c'))
      ellipse(c, 0, -5, 23.5, 33, '#231824')
      for (let i = 0; i < 7; i++) {
        const a = 0.7 + i * 0.285
        const x = 28 * Math.cos(a),
          y = 35 * Math.sin(a)
        path(c, 'M' + x + ' ' + y + 'l' + -x * 0.09 + ' ' + -y * 0.08, '#ffe0a264', 2)
      }
      ellipse(c, -sign * 14, -22, 10.7, 11.7, '#ffffff')
      ellipse(c, sign * 13, 17, 5.5, 5.5, '#ffffff')
      ellipse(c, -sign * 10, 30, 5, 2.8, '#fff1cf')
      c.restore()
      path(
        c,
        'M-55 8 C-60 -68 43 -86 58 -14 L' +
          (lashes ? '73 -26 Q68 -6 53 3' : '58 2') +
          ' C39 -64 -44 -63 -55 8',
        '#301723',
      )
      if (lashes) path(c, 'M52 -19 Q66 -31 64 -38 Q73 -23 57 -11Z', '#321829')
      c.restore()
    }
  })
}
// Eyes are painted directly on the curved face. UVs stay attached at every
// viewing angle, including when a pupil looks down or blinks.
function faceSurface(p, style, teacher, specs) {
  const skin = skinMap(style, teacher, specs),
    eyes = eyeMap(style, teacher)
  for (const t of [skin, eyes]) t.wrapS = t.wrapT = T.ClampToEdgeWrapping
  const material = paint(skin)
  material.name = 'portrait'
  material.userData = { eyes }
  grid(
    p,
    64,
    36,
    (u, v) => {
      // Sample the visible face more densely than the back of the head.
      const a = (u - 0.5) * tau - 0.49 * Math.sin((u - 0.5) * tau)
      const lat = (v - 0.5) * pi
      const y = Math.sin(lat) * 0.257 + 0.002
      const q = Math.pow(Math.cos(lat), 0.91)
      const r = 0.244 * q * (1 + 0.077 * Math.sin(lat) + 0.081 * Math.exp(-(((y + 0.1) / 0.081) ** 2)))
      const x = Math.sin(a) * r
      const z = Math.cos(a)
      const nose =
        0.023 * Math.exp(-((x / 0.026) ** 2) - ((y + 0.04) / 0.029) ** 2) +
        0.009 * Math.exp(-((x / 0.032) ** 2) - (y / 0.05) ** 2)
      const cheek = 0.009 * Math.exp(-(((Math.abs(x) - 0.13) / 0.07) ** 2) - ((y + 0.081) / 0.055) ** 2)
      const depth = z > 0 ? 0.222 * q * z ** 0.71 + nose + cheek : 0.223 * q * z
      return [x, y, depth, null, 0.5 + (a * 0.236) / 0.72, (y + 0.27) / 0.56]
    },
    material,
    true,
  )
}
export function animateEyes(root) {
  let openness, live
  const focus = { value: 0 }
  root.traverse((m) => {
    if (m.material?.name !== 'portrait') return
    const eyes = m.material.userData.eyes
    // Keep the maps and shader program shared, only the blink timing varies.
    const mat = m.material
    live = paint(mat.map)
    m.material = live
    openness = { value: 1 }
    live.onBeforeCompile = (shader) => {
      shader.uniforms.eyes = { value: eyes }
      shader.uniforms.lid = openness
      shader.uniforms.eyeFocus = focus
      shader.fragmentShader =
        'uniform sampler2D eyes; uniform float lid; uniform float eyeFocus;\n' +
        shader.fragmentShader.replace(
          '#include <map_fragment>',
          `
    #include <map_fragment>
    vec2 mm = (vMapUv - vec2(.5,.482142857)) * vec2(720.,560.);
    float y = (mm.y + (1.0-lid)*19.)/max(.052,lid);
    y += 10.0 * eyeFocus * (1.0 - smoothstep(22.0,55.0,abs(y)));
    vec4 eye = texture2D(eyes, vec2(mm.x/512.+.5, y/160.+.5));
    float x = (abs(mm.x)-102.)/55.;
    float shut = (1.-smoothstep(3.,6.,abs(mm.y+20.-12.*x*x)))*(1.-smoothstep(.95,1.06,abs(x)));
    diffuseColor.rgb = mix(diffuseColor.rgb,eye.rgb,eye.a*smoothstep(.05,.2,lid));
    diffuseColor.rgb = mix(diffuseColor.rgb,vec3(.043,.017,.021),shut*(1.-smoothstep(.08,.26,lid)));
   `,
        )
    }
  })
  const blink = (t, down) => {
    openness.value = t
    focus.value = down
  }
  blink.dispose = () => live.dispose()
  return blink
}
function hairShape(p, style, teacher) {
  const [low, high] = palettes[style]
  const bob = teacher || style === 3 || style === 6
  const side = style === 1 || style === 5 || style === 6 || teacher
  const direction = style === 1 || style === 5 ? -1 : 1
  const part = side ? 0.51 * direction : style === 4 ? -0.22 : 0.12
  const locks = style === 3 ? 3.8 : side ? 2.04 : 2.94
  grid(
    p,
    104,
    19,
    (u, v, i, j) => {
      const a = (u - 0.5) * tau,
        abs = Math.abs(a)
      const frontal = smooth(1.51, 0.99, abs)
      const bang = side
        ? 0.114 + 0.067 * Math.exp(-(((a - part) / 0.34) ** 2)) - 0.071 * smooth(0.66, 1.15, abs)
        : 0.136 + 0.027 * Math.cos(a * 2.2) - 0.058 * smooth(0.72, 1.18, abs)
      const wave = (a - part) * locks + 0.13 * Math.sin(7 * a) + 0.11
      const tip = T.MathUtils.lerp((0.5 - 0.5 * Math.cos(wave * tau)) ** 0.74, 0.5, smooth(2.88, pi, abs))
      const yfront = bang + (0.026 * tip - 0.018) * smooth(1.35, 1.03, abs)
      const yback = bob ? -0.215 + 0.021 * Math.cos(a * 4) : -0.026 - 0.11 * smooth(1.42, 2.75, abs)
      const bottom = T.MathUtils.lerp(yback, yfront, frontal)
      const t = Math.max(0, (j - 1) / 18)
      const angle = Math.acos(Math.max(-1, (Math.max(bob ? 0.007 : -0.12, bottom) - 0.015) / 0.294)) * (1 - t)
      const y =
        bob && bottom < 0.007
          ? bottom + (0.309 - bottom) * Math.sin((pi * t) / 2)
          : 0.015 + 0.294 * Math.cos(angle)
      const spin = a + Math.sin(t * pi) * (0.24 * Math.cos(a) * direction - 0.23 * Math.sin(a - part))
      const vol = 1 + 0.029 * (1 - tip) + 0.009 * Math.sin(a * 13)
      const crown = Math.sqrt(Math.max(0, 1 - Math.max(0, (y - 0.015) / 0.294) ** 2))
      const r = (bob ? crown : Math.sin(angle)) * vol * (j === 0 ? 0.75 : 1)
      const taper = smooth(0, 0.48, t)
      const glow = (0.22 + 0.69 * taper) * (0.85 + 0.14 * Math.sin(a * 6 + 0.7)) + 0.19 * (1 - tip)
      const line = 0.73 + 0.27 * (1 - tip ** 5) + 0.11 * Math.cos(a * 12 + t * 0.9)
      const colour = mix(low, high, Math.max(0, glow * line))
      const edge = j === 0 ? 0.37 : 1
      return [
        0.261 * Math.sin(spin) * r + 0.019 * direction * t * t,
        y + (j === 0 ? 0.016 : 0),
        -0.016 + 0.261 * Math.cos(spin) * r,
        tint(colour, edge),
      ]
    },
    0xffffff,
    true,
  )
  // Small overlapping side locks hide the hairline behind the ear.
  for (const s of [-1, 1]) {
    const long = bob || style === 7
    sweep(
      p,
      [
        [0.192 * s, 0.157, 0.078, 0.023, high, 0.044],
        [0.218 * s, 0.106, 0.087, 0.03, high, 0.065],
        [0.23 * s, 0.042, 0.085, 0.028, mix(low, high, 0.54), 0.059],
        [0.224 * s, -0.014, 0.086, 0.023, mix(low, high, 0.22), 0.041],
        [s * 0.21, long ? -0.157 : -0.052, 0.102, 0.013, low, 0.025],
        [s * (long ? 0.193 : 0.204), long ? -0.19 : -0.073, 0.105, 0.001, low, 0.001],
      ],
      10,
    )
  }
  if (style === 5 || style === 7) {
    const tie = style === 5 ? 0xed6a56 : 0xf5bd46
    for (const s of style === 5 ? [0] : [-1, 1]) {
      const x = s * 0.191,
        z = s ? -0.17 : -0.245
      oval(p, tie, x, 0.063, z, 0.084, 0.081, 0.088, 16)
      sweep(
        p,
        [
          [x, 0.076, z, 0.059, low],
          [x + s * 0.056, 0.135, z - 0.082, 0.105, high],
          [x + s * 0.108, 0.055, z - 0.174, 0.12, high],
          [x + s * 0.122, -0.106, z - 0.181, 0.094, mix(low, high, 0.52)],
          [x + s * 0.164, -0.202, z - 0.16, 0.046, low],
          [x + s * 0.18, -0.223, z - 0.13, 0.002, low],
        ],
        16,
      )
    }
  }
  if (style === 3 || style === 7) {
    for (const k of [0, 0.031]) {
      curve(
        p,
        style === 3 ? 0xffcd62 : 0xf98e9a,
        [
          [0.18, 0.143 - k, 0.154],
          [0.203, 0.126 - k, 0.129],
          [0.225, 0.11 - k, 0.101],
        ],
        0.008,
        6,
      )
    }
  }
  if (style === 0 || style === 2) {
    sweep(
      p,
      [
        [-0.045, 0.23, -0.01, 0.038, low],
        [0.006, 0.281, -0.019, 0.037, high],
        [0.056, 0.331, -0.025, 0.026, high],
        [0.112, 0.346, -0.026, 0.013, high],
        [0.15, 0.337, -0.019, 0.001, high],
      ],
      10,
      [0, 1, 0],
    )
  }
}
function spectacles(g, style) {
  const frame = style === 0 ? 0x2c1f26 : 0x70402a,
    brass = 0xe5a250
  for (const s of [-1, 1]) {
    const lens = group(g, 0.104 * s, -0.004, 0.224)
    lens.rotation.y = s * 0.178
    ring(lens, frame, 0, 0, 0, 0.088, 0.0067, 48)
    // A short crescent catches the light at the rim without masking the eyes.
    const pts = []
    for (let j = 0; j <= 6; j++) {
      const angle = (0.58 + j * 0.049) * pi
      pts.push([Math.cos(angle) * 0.081, Math.sin(angle) * 0.081, 0.004])
    }
    curve(lens, 0xfff6de, pts, 0.0021, 9)
    box(lens, frame, s * 0.092, 0.019, 0, 0.025, 0.018, 0.018, 0.006)
    oval(lens, brass, s * 0.094, 0.02, 0.009, 0.0045)
    curve(
      g,
      frame,
      [
        [s * 0.198, 0.014, 0.205],
        [s * 0.23, 0.012, 0.147],
        [s * 0.246, 0.004, 0.065],
        [s * 0.247, -0.02, -0.011],
      ],
      0.0065,
      10,
    )
  }
  curve(
    g,
    frame,
    [
      [-0.019, 0.012, 0.239],
      [-0.008, 0.016, 0.242],
      [0.008, 0.016, 0.242],
      [0.019, 0.012, 0.239],
    ],
    0.006,
    8,
  )
}
export function face(style, teacher) {
  const g = new T.Group()
  const glasses = (style === 0 || style === 4) && !teacher
  faceSurface(g, style, teacher, glasses)
  hairShape(g, style, teacher)
  const skin = new T.Color(complexions[style])
  for (const s of [-1, 1]) {
    const ear = group(g, s * 0.235, -0.049, 0)
    ear.rotation.y = s * 0.63
    ear.rotation.z = -s * 0.18
    oval(ear, tint(skin, 0.92), 0, 0, 0, 0.051, 0.066, 0.033, 18)
    oval(ear, mix(skin, 0xdd5e54, 0.58), 0, 0.001, 0.022, 0.032, 0.041, 0.014, 16)
    curve(
      ear,
      mix(skin, 0xff8271, 0.3),
      [
        [-0.012, -0.023, 0.035],
        [0.006, -0.014, 0.036],
        [0.009, 0.001, 0.036],
        [-0.002, 0.009, 0.036],
      ],
      0.006,
      7,
    )
    if (teacher) oval(ear, 0xffdf97, s * 0.009, -0.051, 0.022, 0.014)
  }
  if (glasses) spectacles(g, style)
  return bake(g)
}
