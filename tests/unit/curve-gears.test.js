import assert from 'node:assert/strict'
import { test } from 'node:test'
import { curveDrawing, curveFields, curveLink, curveReadings, initialCurve, normalizeCurve, readCurve } from '../../src/curve.js'
import { gearFields, gearStages, gearValues, presets, relativeBars, watts } from '../../src/gears.js'

const close = (actual, expected) => assert(Math.abs(actual - expected) < 1e-8, actual + ' vs ' + expected)
const base = 'https://example.test/site-carro-app/'

test('curve normalization clamps, snaps and rejects values off the finite scale', () => {
  assert.deepEqual(normalizeCurve({}), initialCurve)
  assert.deepEqual(normalizeCurve({ radius: -1, track: 45, turn: 89, wheel: NaN }), {
    radius: 3, track: 2.4, turn: 90, wheel: .32,
  })
  assert.deepEqual(normalizeCurve({ radius: 7.3, track: 1.76, turn: 178, wheel: .256 }), {
    radius: 7.5, track: 1.8, turn: 180, wheel: .26,
  })
})

test('query serialization round-trips curve hypotheses without editing the caller URL', () => {
  const url = new URL(base + '?tracao=awd#tracoes')
  const linked = curveLink(url, { radius: 10, track: 2, turn: 135, wheel: .4 })
  assert.equal(linked.hash, '#curva')
  assert.equal(linked.searchParams.get('tracao'), 'awd')
  assert.equal(url.hash, '#tracoes')
  assert.deepEqual(readCurve(linked), { radius: 10, track: 2, turn: 135, wheel: .4 })
  assert.deepEqual(readCurve(new URL(base + '?track=&turn=nan&wheel=Infinity&radius=%20')), initialCurve)
})

test('the ideal distance difference depends on track and angle, not center radius', () => {
  for (const radius of [3, 6, 15]) {
    for (const track of [1, 1.6, 2.4]) {
      const read = curveReadings({ radius, track, turn: 90, wheel: .3 })
      assert(read.inner.radius > 0)
      close(read.delta, track * Math.PI / 2)
      close(read.inner.distance, (radius - track / 2) * Math.PI / 2)
      close(read.outer.revolutions, read.outer.distance / (.6 * Math.PI))
    }
  }
})

test('the drawing supports both ends of the allowed turn range', () => {
  const turn = curveFields.find(field => field.id === 'turn')
  for (const angle of [turn.min, 90, turn.max]) {
    const plot = curveDrawing(curveReadings({ ...initialCurve, turn: angle }))
    for (const part of [plot.inner, plot.outer]) {
      assert.match(part.path, /^M .* A .* 0 0 1 /)
      assert(Number.isFinite(part.end.x))
      assert(Number.isFinite(part.end.y))
      assert(part.end.y <= 265)
    }
  }
})

test('each gear preset preserves power while multiplying the stage ratios', () => {
  for (const { first, second } of presets) {
    const [input, firstStage, output] = gearStages({ speed: 1200, torque: 40, first, second })
    close(firstStage.ratio, first)
    close(output.ratio, first * second)
    close(output.speed, input.speed / (first * second))
    close(output.torque, input.torque * first * second)
    close(output.power, watts(output.speed, output.torque))
    close(output.power, input.power)
  }
})

test('speed-up gearing is allowed and still obeys the ideal power relationship', () => {
  const [before, , after] = gearStages({ first: .5, second: .5, speed: 1000, torque: 50 })
  close(after.speed, 4000)
  close(after.torque, 12.5)
  close(after.power, before.power)
})

test('gear input clamps all fields and uses defaults for strings and infinity', () => {
  assert.deepEqual(gearValues({ speed: Infinity, torque: '100', first: 4.8, second: -.2 }), {
    speed: 1200, torque: 40, first: 4, second: .5,
  })
  for (const field of gearFields) {
    for (const [input, expected] of [[field.min - field.step, field.min], [field.max + field.step, field.max]]) {
      assert.equal(gearValues({ [field.id]: input })[field.id], expected)
    }
  }
})

test('a chart normalizes each metric independently and preserves stage identity', () => {
  const stages = gearStages({ first: 2, second: 2 })
  const speed = relativeBars(stages, 'speed')
  const torque = relativeBars(stages, 'torque')
  const power = relativeBars(stages, 'power')
  assert.deepEqual(speed.map(row => row.id), stages.map(stage => stage.id))
  assert.deepEqual(speed.map(row => row.share), [1, .5, .25])
  assert.deepEqual(torque.map(row => row.share), [.25, .5, 1])
  assert.deepEqual(power.map(row => row.share), [1, 1, 1])
})
