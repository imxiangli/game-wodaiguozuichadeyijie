import { makeView } from './view.js'
import { createGame, action, step, students, context, free, inSmoke, suspicious } from './game.js'
import { clamp, wrap, dist, between, items, desks, defaultOptions } from './layout.js'
import { icon, button } from './icons.js'
import { sounds } from './sound.js'
const $ = (id) => document.getElementById(id)
const canvas = $('view')
let world
try {
  world = makeView(canvas)
} catch (err) {
  $('overlay').hidden = false
  $('panel').innerHTML = '<h1>无法启动 3D 教室</h1><p>请在支持 WebGL 2 的浏览器里开启硬件加速后重试。</p>'
  throw err
}
let noticeTimer
function note(message, ms = 2050) {
  clearTimeout(noticeTimer)
  $('notice').textContent = message
  $('notice').hidden = !message
  noticeTimer = setTimeout(() => ($('notice').hidden = true), ms)
}
const audio = sounds(note)
let s,
  id,
  playing = false,
  overlay = '',
  socket = null,
  room = null,
  serial = 0,
  layout = '',
  config,
  role
let yaw,
  pitch,
  joyX = 0,
  joyZ = 0,
  run = false,
  viewFinger = null,
  stickFinger = null,
  dragX = 0,
  dragY = 0,
  moved = 0
let keys = new Set(),
  heldAtStart = false,
  hold = null,
  nextInput = 0,
  lastStance = '',
  time = 0
const me = () => s.players[id]
const clock = (n) => Math.floor(n / 60) + ':' + String(Math.floor(n % 60)).padStart(2, '0')
function send(data) {
  if (socket && socket.readyState === 1) socket.send(JSON.stringify(data))
}
function clearInput() {
  if (hold) act('release')
  keys.clear()
  hold = null
  run = false
  joyX = joyZ = 0
  stickFinger = viewFinger = null
  $('knob').style.transform = ''
  $('emojis').hidden = true
}
function pose() {
  const p = me()
  return [p.seat, p.jail, p.stun > 0, p.writing, p.drawer, p.held, p.carried].join('/')
}
function resetLook() {
  lastStance = pose()
  yaw = me().yaw
  pitch = me().pitch
}
function start(game, user, online = false) {
  clearInput()
  s = game
  id = user
  serial = 0
  layout = ''
  time = 0
  playing = online
  nextInput = 0
  config = { ...s.opts }
  role = id ? 1 : 0
  resetLook()
  world.setup(s)
  world.frame(s, id, time)
  closePanel()
  note('')
  drawTop()
  hud()
}
function solo(who, opts = config) {
  const replay = !!s && playing
  disconnect()
  start(createGame(opts, [who], replay), who)
}
function activate() {
  if (overlay || s.result) return false
  audio.init()
  if (!playing) {
    playing = true
    audio.play('bell')
    note(
      !id
        ? '观察小动作，点学生丢粉笔'
        : s.opts.field
          ? '在操场上躲开老师，使用道具得分'
          : '趁老师转身，打开抽屉',
      2500,
    )
  }
  return true
}
function act(type, extra = {}) {
  if (!s || s.result || (overlay && type !== 'release')) return
  if (socket) {
    send({ type: 'act', name: type, ...extra })
  } else {
    action(s, id, { type, ...extra })
    if (lastStance !== pose()) resetLook()
  }
}
function shoot(type = 'chalk', x = innerWidth / 2, y = innerHeight / 2) {
  act(type, { target: world.pick(s, x, y) })
}
function closePanel() {
  $('overlay').hidden = true
  overlay = ''
  $('panel').innerHTML = ''
}
const maps = ['日常教室', '停电自习', '校园操场']
function map() {
  return config.field ? 2 : config.night ? 1 : 0
}
const btn = (key, label, cs = '') => '<button data-do="' + key + '" class="' + cs + '">' + label + '</button>'
const opts = (key, list, labs) =>
  '<select aria-label="' +
  key +
  '" name="' +
  key +
  '">' +
  list
    .map(
      (n, i) =>
        '<option value="' + n + '" ' + (config[key] === n ? 'selected' : '') + '>' + labs(n) + '</option>',
    )
    .join('') +
  '</select>'
const modeName = (i) => (i === 0 ? '老师' : '学生')
function panel(page) {
  if (page === 'end' || page === 'lobby') {
    audio.off()
    drawTop()
  }
  if (!overlay) clearInput()
  overlay = page
  $('overlay').hidden = false
  note('')
  let title = '',
    html = '',
    back = page === 'menu' ? 'resume' : 'menu'
  const footer = (...b) => '<footer>' + b.join('') + '</footer>'
  if (page === 'menu') {
    title = '我带过的最差一届'
    if (socket && room) {
      html =
        '<p>房间 <strong>' +
        room.code +
        '</strong>　' +
        modeName(id) +
        '　·　' +
        maps[map()] +
        '</p><p>联机对局仍在进行。</p>' +
        footer(btn('help', '玩法说明'), btn('leave', '离开房间')) +
        footer(btn('resume', '继续上课', 'gold'))
    } else {
      html =
        '<div class="line"><span>我的身份</span>' +
        [0, 1].map((i) => btn('role' + i, modeName(i), role === i ? 'active' : 'minor')).join('') +
        '</div>' +
        '<div class="line"><span>上课地点</span>' +
        maps.map((v, i) => btn('map' + i, v, map() === i ? 'active' : 'minor')).join('') +
        '</div>' +
        '<div class="line"><span>捣蛋学生</span>' +
        opts('count', [1, 2, 3, 4, 5, 6, 7], (v) => v + ' 人') +
        '<span>捣蛋目标</span>' +
        opts('goal', [10, 25, 50, 75, 100, 150, 200, 300, 400], (v) => v + '%') +
        '</div>' +
        '<div class="line"><span>上课时长</span>' +
        opts('seconds', [60, 120, 180, 300, 480, 600, 900, 1200], (v) => v / 60 + ' 分钟') +
        btn('help', '玩法说明', 'minor') +
        '</div>' +
        '<p class="tips">拖动画面转头，摇杆或 WASD 移动。设置在新一局生效。</p>' +
        footer(
          btn('rooms', '好友联机'),
          btn('new', '重新开局'),
          btn('resume', playing ? '继续上课' : '返回课堂', 'gold'),
        )
    }
  } else if (page === 'help') {
    title = '怎么玩'
    html =
      '<p>一名老师面对 1～7 名捣蛋学生和 20 名普通同学。学生合力攒满捣蛋值即胜。老师让全员罚站，或坚持到下课时捣蛋值还没满，就能获胜。</p>' +
      '<h2>老师</h2><p>观察谁在偷吃或玩手机，直接点那位学生，或对准后丢粉笔。右键用黑板擦。命中后靠近按 E 抓住，带到教室后排的木柱按 E 罚站。认错人扣 40 体力。</p>' +
      '<p>按住 Shift 奔跑。到前排黑板附近按住 E 写板书恢复体力。操场上到起点一侧的红色跑道休息。持续观察会标出可疑学生。每达到四分之一目标可侦查 12 秒。夜间按 F 开关手电。</p>' +
      '<h2>学生</h2><p>按 E 拉抽屉，点物品或按 1、2、3 选取。按住使用键或鼠标左键捣蛋，Q 收好。老师朝你看时要小心。空格起身或跳跃，Ctrl 趴下，靠近空座按 E 坐下，靠近罚站队友按住 E 营救。G 发表情。</p>' +
      '<h2>通用操作</h2><p>拖动画面或按方向键转头。WASD 或摇杆移动。按 Esc 打开菜单。单人对局可用右上角按钮换阵营，换阵营会重新开局。</p>' +
      footer(btn('menu', '返回菜单'), btn('resume', '继续上课', 'gold'))
  } else if (page === 'rooms') {
    title = '好友联机'
    html =
      '<p>同一服务器内最多 8 人。房主选好身份和地点后创建房间，好友输入房间号加入。缺少的角色由电脑补位。</p>'
    if (location.protocol === 'file:') {
      html +=
        '<h2>当前为离线版</h2><p>在项目目录运行 npm start，然后用浏览器打开终端里显示的地址。同一网络的好友也可以用该局域网地址加入。</p>' +
        footer(btn('menu', '返回菜单'))
    } else {
      html +=
        '<p>我当 <strong>' +
        modeName(role) +
        '</strong>　 ·　' +
        maps[map()] +
        '　 ·　' +
        config.seconds / 60 +
        ' 分钟</p>' +
        footer(btn('create', '创建房间', 'gold')) +
        '<div class="line"><input id="roomCode" aria-label="房间号" placeholder="五位房间号" maxlength="5" inputmode="numeric" autocomplete="off">' +
        btn('join', '加入房间') +
        '</div>'
    }
  } else if (page === 'lobby') {
    title = '课间准备'
    back = 'leave'
    const name = room.opts.field ? maps[2] : room.opts.night ? maps[1] : maps[0]
    html =
      '<p class="summary">房间号　' +
      room.code +
      '</p><p>已加入 ' +
      room.count +
      ' / 8 人　 ·　我的身份为' +
      modeName(room.role) +
      '</p><p>' +
      name +
      '　 ·　' +
      room.opts.seconds / 60 +
      ' 分钟</p><p>把房间号告诉同一服务器的好友。' +
      (room.host ? '人齐后即可上课。' : '等待房主上课。') +
      '</p>' +
      footer(btn('leave', '离开房间'), room.host ? btn('onlineStart', '开始上课', 'gold') : '')
  } else if (page === 'end') {
    back = ''
    title = s.result === 'teacher' ? '老师获胜！' : '学生获胜！'
    html =
      '<h2>' +
      s.message +
      '</h2><p>捣蛋值　' +
      Math.floor(s.score) +
      ' / ' +
      s.goal +
      '</p><p>罚站人数　' +
      students(s).filter((p) => p.jail >= 0).length +
      ' / ' +
      s.opts.count +
      '</p><p>上课用时　' +
      clock(s.time) +
      '</p>'
    html += socket
      ? footer(btn('leave', '离开房间'), room.host ? btn('lobby', '返回课间', 'gold') : '等待房主返回课间')
      : footer(btn('swap', '换阵营'), btn('setup', '调整设置'), btn('again', '再来一局', 'gold'))
  } else if (page === 'swap') {
    title = '换个身份？'
    html =
      '<p>当前进度会重置，新一局你将扮演' +
      modeName(id ? 0 : 1) +
      '。</p>' +
      footer(btn('resume', '继续本局'), btn('swap', '切换身份', 'gold'))
  }
  $('panel').innerHTML = '<header><h1>' + title + '</h1>' + (back ? btn(back, '×') : '') + '</header>' + html
}
$('panel').addEventListener('change', (e) => {
  if (e.target.tagName === 'SELECT') config[e.target.name] = Number(e.target.value)
})
$('panel').addEventListener('click', (e) => {
  const k = e.target.closest('button')?.dataset.do
  if (!k) return
  audio.init()
  audio.play()
  if (k.startsWith('role')) {
    role = +k.slice(-1)
    panel('menu')
  } else if (k.startsWith('map')) {
    config.field = k === 'map2'
    config.night = k === 'map1'
    panel('menu')
  } else if (k === 'resume') {
    if (s.result) panel('end')
    else closePanel()
  } else if (k === 'new') solo(role)
  else if (k === 'swap') solo(id ? 0 : 1, s.opts)
  else if (k === 'again') solo(id, s.opts)
  else if (k === 'setup') panel('menu')
  else if (k === 'leave') solo(0, s.opts)
  else if (k === 'onlineStart') send({ type: 'start' })
  else if (k === 'lobby') send({ type: 'lobby' })
  else if (k === 'create' || k === 'join') connect(k)
  else panel(k)
})
function disconnect() {
  if (!socket) return
  audio.off()
  socket.onclose = null
  socket.close()
  socket = null
  room = null
}
function connect(type) {
  const code = $('roomCode').value.trim()
  if (type === 'join' && !/^\d{5}$/.test(code)) return note('请输入五位房间号')
  disconnect()
  const ws = new WebSocket((location.protocol === 'https:' ? 'wss:' : 'ws:') + '//' + location.host)
  socket = ws
  ws.binaryType = 'arraybuffer'
  ws.onopen = () => send({ type, code, opts: config, role })
  ws.onmessage = (e) => {
    if (ws !== socket) return
    if (e.data instanceof ArrayBuffer) {
      audio.voice(e.data)
      return
    }
    const m = JSON.parse(e.data)
    if (m.type === 'room') {
      room = m
      panel('lobby')
    }
    if (m.type === 'error') {
      disconnect()
      note(m.why)
    }
    if (m.type === 'gone') {
      room.host = m.host
      note('一名玩家离开，已由电脑接管')
      if (s.result) panel('end')
    }
    if (m.type === 'begin') start(m.s, m.role, true)
    if (m.type === 'state') {
      s = m.s
      if (pose() !== lastStance) resetLook()
    }
  }
  ws.onclose = () => {
    if (ws !== socket) return
    const joined = !!room
    disconnect()
    if (joined) solo(0, s.opts)
    note('服务器连接已中断')
  }
}
function drawTop() {
  $('top').innerHTML =
    button('menu', 'menu', '菜单 · Esc') +
    button(
      'mic',
      'mic',
      audio.live ? '关闭麦克风' : '打开联机麦克风',
      audio.live ? 'live' : '',
      '',
      !audio.live,
    ) +
    button('sound', 'ear', audio.mute ? '开启声音' : '静音', '', '', audio.mute)
  $('switches').innerHTML =
    (id ? button('emote', 'emote', '表情 · G') : '') +
    (!socket ? button('switch', 'switch', '切换为' + modeName(id ? 0 : 1), '', '换身份') : '')
}
const emojis = ['😆', '😴', '😱', '🤫', '😇', '🙋']
$('emojis').innerHTML = emojis.map((v, i) => '<button data-id="emoji' + i + '">' + v + '</button>').join('')
function controls(ctx) {
  const p = me(),
    t = s.players[0]
  const stamp = [
    id,
    p.seat >= 0,
    ctx?.kind,
    ctx?.far,
    ctx?.label,
    p.held,
    p.drawer,
    p.stun > 0,
    p.jail,
    p.carried,
    p.low,
    s.power,
    s.scan > 0,
    p.light,
    Math.ceil(t.eraser),
    t.carry,
    Math.ceil(t.cool),
    p.items.join(''),
  ].join(';')
  if (stamp === layout) return
  layout = stamp
  const locked = p.stun > 0 || p.jail >= 0 || p.carried
  $('stick').hidden = locked || p.seat >= 0
  let out = ''
  if (!locked && !id) {
    out += button('run', 'run', '按住奔跑 · Shift', 'run', '奔跑')
    if (t.carry < 0) {
      out += button('chalk', 'chalk', '丢粉笔 · 点击同学或按 J', 'a', '丢粉笔')
      out += button(
        'eraser',
        'eraser',
        '黑板擦 · 鼠标右键',
        'b',
        t.eraser > 0 ? Math.ceil(t.eraser) + ' 秒' : '黑板擦',
      )
      if (s.power && !s.scan) out += button('scan', 'scan', '侦查 · R', 'scan', '侦查')
    } else out += button('back', 'back', '放下 · Q', 'a', '放下')
    if (s.opts.night) out += button('light', 'light', '手电 · F', 'd', t.light ? '关灯' : '开灯')
  } else if (!locked) {
    if (p.seat < 0)
      out += button('low', p.low ? 'stand' : 'low', '切换趴下 · Ctrl', 'left', p.low ? '站起' : '趴下')
    if (p.seat >= 0) out += button('space', 'stand', '起身 · 空格', '', '起身')
    if (p.held) {
      const toss = ['note', 'puff'].includes(p.held)
      out += button(
        'use',
        toss ? 'throw' : 'chalk',
        '使用 · 按住鼠标左键',
        'a',
        toss ? '投掷' : '使用',
        false,
        toss ? '' : '按住',
      )
      out += button('back', 'back', '放回 · Q', 'c', '放回')
    }
  }
  if (ctx && !locked && !p.held) {
    const symbol = { drawer: 'drawer', write: 'write', sit: 'sit', post: 'stand' }[ctx.kind] || 'back'
    const text = ctx.kind === 'write' && p.cool > 0 ? Math.ceil(p.cool) + ' 秒' : ctx.label
    out += button(
      'interact',
      symbol,
      ctx.label + ' · E',
      (id ? 'a' : '') + (['catch', 'rescue'].includes(ctx.kind) ? ' ready' : ''),
      text,
      false,
      ctx.hold ? '按住' : '',
    )
  }
  $('controls').innerHTML = out
  $('things').hidden = !p.drawer
  if (p.drawer) {
    $('things').className = s.opts.field ? 'field' : ''
    $('things').innerHTML = p.items
      .map(
        (k, i) =>
          '<button aria-label="' +
          items[k]?.name +
          '" data-id="item' +
          i +
          '">' +
          (s.opts.field
            ? { burger: '🍔', phone: '📱', chips: '🍟', noodles: '🍜', note: '✉️', puff: '🟣', gum: '🍬' }[k]
            : '') +
          '<span>' +
          items[k]?.name +
          '</span></button>',
      )
      .join('')
  }
}
function set(el, text) {
  if (el.textContent !== text) el.textContent = text
  el.hidden = !text
}
function hud() {
  const p = me(),
    t = s.players[0],
    ctx = context(s, p)
  controls(ctx)
  $('score').hidden = !playing
  if (playing) {
    set($('clock'), clock(Math.ceil(Math.max(0, s.limit - s.time))))
    set($('points'), '捣蛋 ' + Math.floor(s.score) + '/' + s.goal)
    set($('caught'), '罚站 ' + students(s).filter((a) => a.jail >= 0).length + '/' + s.opts.count)
    const bar = $('energy').firstElementChild
    bar.style.width = (id ? (s.score / s.goal) * 100 : t.stamina) + '%'
    bar.style.background = id ? '#ea8a30' : t.stamina < 25 ? '#c73e22' : '#639145'
  }
  if (p.drawer && !s.opts.field) {
    const d = desks[p.seat]
    ;[...$('things').children].forEach((b, i) => {
      const pt = world.project(d.x + 0.294 - i * 0.294, 0.69, d.z - 0.511)
      b.style.left = pt.x + 'px'
      b.style.top = pt.y + 'px'
    })
  }
  let hint = '',
    marks = ''
  function marker(a, txt, y = 2.05) {
    const v = world.project(a.x, y, a.z)
    if (v.visible)
      marks += '<span class="pin" style="left:' + v.x + 'px;top:' + v.y + 'px">' + txt + '</span>'
  }
  function guide(a, label) {
    const angle = wrap(between(p, a) - p.yaw)
    return (
      (Math.abs(angle) < 0.36 ? '↑ ' : angle < 0 ? '→ ' : '← ') + label + '　' + dist(a, p).toFixed(1) + ' m'
    )
  }
  if (p.jail >= 0) hint = '正在罚站，等待队友营救'
  else if (p.carried) hint = '被老师抓住了'
  else if (p.stun > 0) hint = '眩晕中　' + p.stun.toFixed(1) + ' 秒'
  else if (!id && ctx?.kind === 'post') {
    hint = ctx.far ? guide(ctx.point, '罚站柱') : '按 E 让学生罚站'
    marker(ctx.point, '罚站柱', 2.3)
  } else if (!id && t.stamina < 18 && !p.writing)
    hint = s.opts.field ? '到起点跑道休息' : guide({ x: 0, z: 5.6 }, '讲台前写板书')
  else if (id && p.active) hint = '正在营救'
  else if (id && students(s).some((a) => a.jail >= 0) && !p.held && !p.drawer) {
    const a = students(s).find((a) => a.jail >= 0)
    hint = guide(a, '营救同学')
  } else if (p.writing) hint = '恢复体力　' + Math.ceil(p.stamina) + ' / 100'
  else if (id && s.opts.field && p.held) hint = items[p.held].name
  for (const a of s.players) {
    if (a.emoteTime > 0) marker(a, a.emoji)
    if (!id && a.stun > 0) marker(a, '★ ' + a.stun.toFixed(1))
    else if (!id && ((s.scan > 0 && a.held) || suspicious(s, a))) marker(a, '可疑！')
    if (id && a.jail >= 0 && a !== p) marker(a, '营救')
  }
  if ($('marks').innerHTML !== marks) $('marks').innerHTML = marks
  set($('hint'), hint)
  set($('warning'), id && p.risk > 0.26 && p.stun <= 0 ? '老师在看你！' : '')
  const prog = p.interact || p.use
  $('progress').hidden = !prog
  if (prog) $('progress').firstElementChild.style.width = prog * 100 + '%'
  for (const ev of s.events) {
    if (ev.id <= serial) continue
    serial = ev.id
    if (ev.to === id || ev.to === -1) {
      if (ev.text) note(ev.text)
      audio.play(ev.sound)
    }
  }
}
function perform(k, source) {
  if (k === 'menu') {
    audio.init()
    panel('menu')
    return
  }
  if (k === 'switch') {
    if (playing) panel('swap')
    else solo(id ? 0 : 1, s.opts)
    return
  }
  if (k === 'mic' || k === 'sound') {
    audio.init()
    if (k === 'mic') audio.toggle(socket).then(drawTop)
    else {
      audio.mute = !audio.mute
      drawTop()
      audio.play()
      note(audio.mute ? '已静音' : '已开启声音')
    }
    return
  }
  if (!activate()) return
  if (k === 'emote') {
    $('emojis').hidden = !$('emojis').hidden
    return
  }
  if (k.startsWith('emoji')) {
    act('emote', { emoji: emojis[+k.slice(-1)] })
    $('emojis').hidden = true
    return
  }
  if (k === 'run') {
    run = true
    return
  }
  if (k === 'chalk' || k === 'eraser') {
    shoot(k)
    return
  }
  if (k.startsWith('item')) {
    act('item', { i: +k.slice(-1) })
    return
  }
  if (k === 'interact' || k === 'use') {
    hold = source
    audio.play(k === 'interact' ? 'open' : 'tap')
  }
  act(k)
}
function release(source) {
  if (hold === source) {
    act('release')
    hold = null
  }
}
const activeButtons = new Map()
$('hud').addEventListener('pointerdown', (e) => {
  const b = e.target.closest('button')
  if (!b || overlay) return
  e.preventDefault()
  const key = b.dataset.id
  activeButtons.set(e.pointerId, b)
  b.classList.add('on')
  perform(key, e.pointerId)
})
const stick = $('stick')
function joystick(e) {
  const b = stick.getBoundingClientRect(),
    h = b.width / 2
  const x = (e.clientX - b.left - h) / h,
    z = (b.top + h - e.clientY) / h,
    m = Math.max(0.67, Math.hypot(x, z))
  joyX = x / m
  joyZ = z / m
  $('knob').style.transform = 'translate(' + joyX * h * 0.54 + 'px,' + -joyZ * h * 0.54 + 'px)'
}
stick.addEventListener('pointerdown', (e) => {
  if (!activate()) return
  e.preventDefault()
  stickFinger = e.pointerId
  joystick(e)
})
window.addEventListener('contextmenu', (e) => e.preventDefault())
canvas.addEventListener('pointerdown', (e) => {
  if (!activate()) return
  e.preventDefault()
  $('emojis').hidden = true
  if (e.button === 2) {
    if (!id) shoot('eraser', e.clientX, e.clientY)
    else act('back')
    return
  }
  if (e.button !== 0 || viewFinger !== null) return
  viewFinger = e.pointerId
  dragX = e.clientX
  dragY = e.clientY
  moved = 0
  heldAtStart = !!me().held
  if (heldAtStart) perform('use', viewFinger)
})
function look(dx, dy) {
  const p = me()
  if (p.drawer || p.writing) return
  yaw = wrap(yaw - dx)
  if (p.seat >= 0) yaw = clamp(yaw, -1.85, 1.85)
  pitch = clamp(pitch - dy, -1.29, 1.26)
}
window.addEventListener('pointermove', (e) => {
  if (overlay) return
  if (stickFinger === e.pointerId) {
    joystick(e)
    return
  }
  if (viewFinger !== e.pointerId) return
  const x = e.clientX - dragX,
    y = e.clientY - dragY
  dragX = e.clientX
  dragY = e.clientY
  moved += Math.hypot(x, y)
  look((x * 3.21) / innerWidth, (y * 2.04) / innerHeight)
})
function pointerEnd(e) {
  const b = activeButtons.get(e.pointerId)
  if (b) {
    if (b.dataset.id === 'run') run = false
    b.classList.remove('on')
    activeButtons.delete(e.pointerId)
  }
  release(e.pointerId)
  if (stickFinger === e.pointerId) {
    stickFinger = null
    joyX = joyZ = 0
    $('knob').style.transform = ''
  }
  if (viewFinger === e.pointerId) {
    viewFinger = null
    if (!overlay && e.type === 'pointerup' && moved < 7) {
      if (!id) shoot('chalk', e.clientX, e.clientY)
      else if (
        !heldAtStart &&
        !me().held &&
        me().seat >= 0 &&
        !me().drawer &&
        e.clientY > innerHeight * 0.57
      ) {
        act('interact')
        audio.play('open')
      }
    }
  }
}
window.addEventListener('pointerup', pointerEnd)
window.addEventListener('pointercancel', pointerEnd)
window.addEventListener('blur', () => {
  clearInput()
  if (!socket && playing && !s.result && !overlay) panel('menu')
})
window.addEventListener('keydown', (e) => {
  if (e.code === 'Escape' && !e.repeat) {
    if (s.result) return
    if (overlay === 'lobby') return
    if (overlay) {
      closePanel()
      return
    }
    panel('menu')
    return
  }
  if (overlay || e.metaKey || e.altKey || e.repeat) return
  const k = e.code
  const actionKey = {
    KeyE: 'interact',
    Space: 'space',
    KeyQ: 'back',
    KeyJ: id ? 'use' : 'chalk',
    KeyK: 'eraser',
    KeyG: 'emote',
    ControlLeft: 'low',
    KeyC: 'low',
    KeyR: 'scan',
    KeyF: 'light',
    Digit1: 'item0',
    Digit2: 'item1',
    Digit3: 'item2',
  }[k]
  if (!actionKey && !/^(Key[WASD]|Arrow.+|ShiftLeft)$/.test(k)) return
  e.preventDefault()
  keys.add(k)
  activate()
  if (actionKey) perform(actionKey, k)
})
window.addEventListener('keyup', (e) => {
  keys.delete(e.code)
  release(e.code)
})
const pressed = (k) => +keys.has(k)
let last = performance.now()
function frame(now) {
  requestAnimationFrame(frame)
  if (overlay && !socket) {
    last = now
    return
  }
  let dt = clamp((now - last) / 1000, 0, 0.25)
  last = now
  if (!overlay) time += dt
  if ((playing || socket) && !s.result) {
    if (!overlay)
      look(
        (pressed('ArrowRight') - pressed('ArrowLeft')) * dt * 2.26,
        (pressed('ArrowDown') - pressed('ArrowUp')) * dt * 1.48,
      )
    const input = {
      dx: joyX + pressed('KeyD') - pressed('KeyA'),
      dz: joyZ + pressed('KeyW') - pressed('KeyS'),
      yaw,
      pitch,
      run: run || keys.has('ShiftLeft'),
    }
    if (socket) {
      if (overlay === 'lobby') return
      if (now >= nextInput) {
        send({ type: 'input', ...input })
        nextInput = now + 35
      }
      if (!me().drawer && !me().writing) {
        me().yaw = yaw
        me().pitch = pitch
      }
    } else {
      let remaining = dt
      while (remaining > 0 && !s.result) {
        const slice = Math.min(remaining, 1 / 30)
        step(s, { [id]: input }, slice)
        remaining -= slice
      }
      if (pose() !== lastStance) resetLook()
    }
  }
  if (overlay === 'lobby') return
  world.frame(s, id, time, dt)
  hud()
  if (s.result && overlay !== 'end' && (socket || !['menu', 'help', 'rooms'].includes(overlay))) panel('end')
}
solo(0, defaultOptions)
requestAnimationFrame(frame)
