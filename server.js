import { createServer } from 'node:http'
import { readFileSync } from 'node:fs'
import { randomInt } from 'node:crypto'
import { networkInterfaces } from 'node:os'
import { WebSocketServer, WebSocket } from 'ws'
import { createGame, options, action, step } from './src/game.js'

const html = readFileSync(new URL('./index.html', import.meta.url))
const server = createServer((req, res) => {
  if (!['/', '/index.html'].includes(req.url.split('?')[0])) return res.writeHead(404).end()
  res.writeHead(200, { 'Content-Type': 'text/html;charset=utf-8', 'Cache-Control': 'no-cache' }).end(html)
})
const rooms = new Map()
const ws = new WebSocketServer({ server, maxPayload: 8192, perMessageDeflate: true })
const send = (c, m) => {
  if (c.readyState === WebSocket.OPEN) c.send(JSON.stringify(m))
}
const fail = (c, why) => send(c, { type: 'error', why })
function sendLobby(r) {
  for (const c of r.members)
    send(c, {
      type: 'room',
      code: r.code,
      count: r.members.length,
      host: c === r.members[0],
      role: c.player,
      opts: r.opts,
    })
}
function assign(r) {
  r.members.forEach((c, i) => {
    c.player = r.role && i < 2 ? 1 - i : i
  })
}
function leave(c) {
  const r = c.room
  if (!r) return
  c.room = null
  r.members.splice(r.members.indexOf(c), 1)
  if (!r.members.length) {
    rooms.delete(r.code)
    return
  }
  if (r.game) {
    const p = r.game.players[c.player]
    p.bot = true
    p.active = false
    p.using = false
    p.drawer = false
    delete r.inputs[c.player]
    for (const client of r.members) send(client, { type: 'gone', host: client === r.members[0] })
  } else {
    assign(r)
    sendLobby(r)
  }
}
function start(r) {
  assign(r)
  const o = { ...r.opts, count: Math.max(r.opts.count, r.members.length - 1, 1) }
  r.finished = false
  r.game = createGame(
    o,
    r.members.map((c) => c.player),
    true,
  )
  r.inputs = {}
  for (const c of r.members) send(c, { type: 'begin', role: c.player, s: r.game })
}
const finite = (n) => (Number.isFinite(n) ? Math.max(-1000, Math.min(1000, n)) : 0)
ws.on('connection', (c, req) => {
  if (
    req.headers.origin &&
    (!URL.canParse(req.headers.origin) || new URL(req.headers.origin).host !== req.headers.host)
  ) {
    c.close()
    return
  }
  c.on('error', () => leave(c))
  c.on('close', () => leave(c))
  c.on('message', (data, binary) => {
    const r = c.room
    if (binary) {
      if (r && r.game && data.length <= 4096 && data.length % 2 === 0)
        for (const other of r.members)
          if (other !== c && other.readyState === 1 && other.bufferedAmount < 65536)
            other.send(data, { binary: true, compress: false })
      return
    }
    let msg
    try {
      msg = JSON.parse(data)
    } catch {
      return
    }
    if (!msg || typeof msg.type !== 'string') return
    if (!r) {
      if (msg.type === 'create') {
        let code
        do {
          code = String(randomInt(10000, 100000))
        } while (rooms.has(code))
        c.room = { code, opts: options(msg.opts || {}), role: msg.role === 1 ? 1 : 0, members: [c] }
        rooms.set(code, c.room)
      } else if (msg.type === 'join') {
        const room = rooms.get(String(msg.code))
        if (!room) return fail(c, '房间号不存在')
        if (room.game) return fail(c, '该房间正在上课')
        if (room.members.length >= 8) return fail(c, '房间已满')
        c.room = room
        room.members.push(c)
      } else return
      assign(c.room)
      sendLobby(c.room)
      return
    }
    if (msg.type === 'start' && r.members[0] === c && (!r.game || r.game.result)) return start(r)
    if (msg.type === 'lobby' && r.members[0] === c && r.game?.result) {
      r.game = null
      assign(r)
      sendLobby(r)
      return
    }
    if (!r.game || r.game.result) return
    if (msg.type === 'input') {
      r.inputs[c.player] = {
        dx: finite(msg.dx),
        dz: finite(msg.dz),
        yaw: finite(msg.yaw),
        pitch: finite(msg.pitch),
        run: !!msg.run,
      }
    } else if (msg.type === 'act' && typeof msg.name === 'string') {
      action(r.game, c.player, {
        type: msg.name,
        target: Math.floor(finite(msg.target)),
        i: finite(msg.i),
        emoji: msg.emoji,
      })
    }
  })
})
let tick = 0
setInterval(() => {
  tick++
  for (const r of rooms.values()) {
    if (!r.game || r.finished) continue
    step(r.game, r.inputs, 1 / 30)
    if (tick % 2 === 0 || r.game.result) {
      r.finished = !!r.game.result
      const packet = JSON.stringify({ type: 'state', s: r.game })
      for (const c of r.members)
        if (c.readyState === 1 && (r.game.result || c.bufferedAmount < 128000)) c.send(packet)
    }
  }
}, 1000 / 30)
const port = Number(process.env.PORT || 5927)
server.listen(port, process.env.HOST || '0.0.0.0', () => {
  console.log('本机 http://localhost:' + port)
  for (const a of Object.values(networkInterfaces()).flat())
    if (a.family === 'IPv4' && !a.internal) console.log('局域网 http://' + a.address + ':' + port)
})
