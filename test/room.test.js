import test from 'node:test'
import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import WebSocket from 'ws'
function waitFor(ws, check) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('no packet for ' + check)), 4000)
    function packet(buf) {
      const m = JSON.parse(buf)
      if (!check(m)) return
      ws.off('message', packet)
      clearTimeout(timer)
      resolve(m)
    }
    ws.on('message', packet)
  })
}
function send(c, type, payload = {}) {
  c.send(JSON.stringify({ type, ...payload }))
}
test('eight players, host transfer, shared score, full room and replacement bots', async () => {
  const port = 20000 + Math.floor(Math.random() * 12000)
  const server = spawn(process.execPath, ['server.js'], {
    env: { ...process.env, HOST: '127.0.0.1', PORT: port },
  })
  const members = []
  try {
    await once(server.stdout, 'data')
    for (let i = 0; i < 9; i++) {
      const c = new WebSocket('ws://127.0.0.1:' + port)
      members.push(c)
      await once(c, 'open')
    }
    const [host, teacher] = members
    send(host, 'create', { opts: { count: 1, goal: 10 }, role: 1 })
    const lobby = await waitFor(host, (m) => m.type === 'room')
    assert.equal(lobby.host, true)
    assert.equal(lobby.role, 1)
    for (let i = 1; i < 8; i++) {
      const c = members[i]
      send(c, 'join', { code: lobby.code })
      const info = await waitFor(c, (m) => m.type === 'room')
      assert.equal(info.count, i + 1)
      assert.equal(info.role, i === 1 ? 0 : i)
    }
    send(members[8], 'join', { code: lobby.code })
    assert.match((await waitFor(members[8], (m) => m.type === 'error')).why, /已满/)
    const begin = members.slice(0, 8).map((c) => waitFor(c, (m) => m.type === 'begin'))
    send(host, 'start')
    const states = await Promise.all(begin)
    assert.equal(new Set(states.map((m) => m.role)).size, 8)
    assert.equal(states[0].s.goal, 20)
    assert.equal(states[0].s.players.filter((p) => !p.bot).length, 8)
    send(host, 'act', { name: 'interact' })
    send(host, 'act', { name: 'item', i: 1 })
    send(host, 'act', { name: 'use' })
    const proof = await waitFor(teacher, (m) => m.type === 'state' && m.s.score > 0)
    assert.equal(proof.s.players[1].held, 'phone')
    send(teacher, 'input', { dx: 1, dz: 0, pitch: 0, yaw: Math.PI })
    const move = await waitFor(host, (m) => m.type === 'state' && m.s.players[0].x > 0)
    assert.ok(move.s.players[0].moving)
    host.close()
    const gone = await waitFor(teacher, (m) => m.type === 'gone')
    assert.equal(gone.host, true)
    const fill = await waitFor(teacher, (m) => m.type === 'state' && m.s.players[1].bot)
    assert.equal(fill.s.players[1].bot, true)
  } finally {
    members.forEach((c) => c.terminate())
    server.kill()
  }
})
