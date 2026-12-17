import test from 'node:test'
import assert from 'node:assert/strict'
import { createGame, action, step, context, mult, free, inSmoke } from '../src/game.js'
import { between, post } from '../src/layout.js'

function advance(s, n) {
  for (let i = 0; i < Math.ceil(n * 30); i++) step(s, {}, 1 / 30)
}
function act(s, id, type, extra = {}) {
  action(s, id, { type, ...extra })
}
function strike(s, id, weapon = 'chalk') {
  const [t] = s.players,
    target = s.players[id]
  t.x = target.x
  t.z = target.z + 1.54
  t.yaw = between(t, target)
  act(s, 0, weapon, { target: id })
  advance(s, 0.18)
  assert.ok(target.stun > 0)
}
function catchAndPost(s, id) {
  strike(s, id)
  act(s, 0, 'interact')
  assert.equal(s.players[0].carry, id)
  Object.assign(s.players[0], post(1, s.opts.field))
  assert.equal(context(s, s.players[0]).far, false)
  act(s, 0, 'interact')
}
test('one to seven students in either arena, and twenty classmates', () => {
  for (const field of [false, true])
    for (const [count, goal] of [
      [1, 10],
      [2, 25],
      [3, 50],
      [4, 80],
      [5, 120],
      [6, 150],
      [7, 200],
    ]) {
      const s = createGame({ count, field })
      assert.equal(s.players.length, count + 21)
      assert.equal(s.goal, goal)
      assert.equal(new Set(s.players.slice(1).map((p) => p.home)).size, count + 20)
    }
})
test('teacher wins by capture', () => {
  const g = createGame({ count: 1 })
  catchAndPost(g, 1)
  assert.equal(g.result, 'teacher')
  assert.ok(g.message.includes('罚站'))
})
test('teacher wins on timeout, early score overrides bell', () => {
  const g = createGame({ count: 1, seconds: 60 }, [0, 1])
  advance(g, 61)
  assert.equal(g.result, 'teacher')
  assert.match(g.message, /下课/)
  const win = createGame({ count: 1, goal: 10 }, [0, 1])
  act(win, 1, 'interact')
  act(win, 1, 'item', { i: 1 })
  act(win, 1, 'use')
  advance(win, 1.4)
  assert.equal(win.result, 'student')
  assert.equal(win.score, 1)
})
test('NPC error costs stamina and does not count as a real player', () => {
  const g = createGame({ count: 1 })
  catchAndPost(g, 2)
  assert.ok(g.players[0].stamina < 51)
  assert.equal(g.result, '')
  assert.equal(free(g).length, 1)
})
test('eraser area damage, cooldown and recover via blackboard', () => {
  const g = createGame({ count: 3 }),
    [t] = g.players
  strike(g, 2, 'eraser')
  const neighbor = g.players.find((p) => p.home === 2)
  assert.ok(neighbor.stun > 0)
  const stamina = t.stamina
  act(g, 0, 'eraser', { target: neighbor.id })
  assert.equal(t.stamina, stamina)
  t.x = -1.91
  t.z = 5.2
  advance(g, 3)
  act(g, 0, 'interact')
  advance(g, 4)
  assert.ok(t.stamina > 95)
})
test('put back, interrupted item use, refill, and smoke', () => {
  const g = createGame({ count: 1 }, [0, 1]),
    p = g.players[1]
  act(g, 1, 'interact')
  act(g, 1, 'item', { i: 0 })
  act(g, 1, 'back')
  assert.equal(p.items[0], 'burger')
  act(g, 1, 'interact')
  act(g, 1, 'item', { i: 2 })
  act(g, 1, 'use')
  advance(g, 1)
  act(g, 1, 'release')
  advance(g, 2)
  assert.equal(g.score, 0)
  act(g, 1, 'use')
  advance(g, 1)
  assert.equal(g.score, 2)
  act(g, 1, 'interact')
  assert.equal(p.items[2], 'puff')
  act(g, 1, 'item', { i: 2 })
  act(g, 1, 'use')
  advance(g, 1)
  assert.ok(inSmoke(g, { x: p.x, z: p.z + 4 }))
  advance(g, 21)
  assert.equal(g.effects.length, 0)
})
test('captured teammate increases multiplier and can be rescued', () => {
  const g = createGame({ count: 2 }, [0, 1, 2]),
    p = g.players[2]
  catchAndPost(g, 1)
  assert.ok(mult(g) > 1)
  act(g, 2, 'space')
  Object.assign(p, post(1, false))
  p.z += 0.9
  act(g, 2, 'interact')
  advance(g, 0.85)
  assert.equal(g.players[1].jail, -1)
  assert.equal(mult(g), 1)
})
test('solo players can finish against bots', () => {
  const g = createGame({ count: 3 })
  advance(g, 481)
  assert.equal(g.result, 'student')
  const a = createGame({ count: 1 }, [1])
  act(a, 1, 'interact')
  act(a, 1, 'item', { i: 1 })
  act(a, 1, 'use')
  advance(a, 3)
  assert.ok(a.score >= 2)
})
