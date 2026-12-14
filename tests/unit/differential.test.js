import assert from 'node:assert/strict'
import { test } from 'node:test'
import { differentialReadings, examples, fields, indicator, normalizeDifferential, rotationText } from '../../src/differential.js'

test('symmetric differential keeps the carrier equal to the wheel average throughout the range', () => {
  for (const carrier of [0, 60, 120]) {
    for (let offset = -120; offset <= 120; offset += 5) {
      const result = differentialReadings({ carrier, offset })
      assert.equal(result.carrier, result.average)
      assert.equal(result.right - result.carrier, offset)
      assert.equal(result.carrier - result.left, offset)
      assert.equal(result.separation, 2 * Math.abs(offset))
    }
  }
})

test('examples distinguish same direction, stationary and counterrotating cases', () => {
  const readings = examples.map(differentialReadings)
  assert.deepEqual(readings.map(({ left, right }) => [left, right]), [[60, 60], [40, 80], [0, 120], [-30, 30]])
  assert.deepEqual(readings.at(-1), { carrier: 0, right: 30, left: -30, average: 0, separation: 60 })
})

test('sign reversal exchanges the two wheel readings without changing the carrier', () => {
  const input = { carrier: 75, offset: -60 }
  const before = differentialReadings(input)
  const after = differentialReadings({ ...input, offset: -input.offset })
  assert.equal(before.left, after.right)
  assert.equal(before.right, after.left)
  assert.equal(before.separation, after.separation)
})

test('normalizing snaps and constrains the controls without letting nonfinite readings through', () => {
  assert.deepEqual(normalizeDifferential({ carrier: Infinity, offset: '0' }), { carrier: 60, offset: 0 })
  assert.deepEqual(normalizeDifferential({ carrier: 62, offset: -9 }), { carrier: 60, offset: -10 })
  for (const { id, min, max } of fields) {
    assert.equal(normalizeDifferential({ [id]: min - 50 })[id], min)
    assert.equal(normalizeDifferential({ [id]: max + 50 })[id], max)
  }
})

test('signed bar uses its center as zero and does not extend outside the track', () => {
  assert.deepEqual(indicator(60), { start: 50, extent: 12.5, direction: 'positive' })
  assert.deepEqual(indicator(-60), { start: 37.5, extent: 12.5, direction: 'negative' })
  assert.deepEqual(indicator(-420), { start: 0, extent: 50, direction: 'negative' })
  assert.equal(indicator(0).extent, 0)
  assert.deepEqual([-1, 0, 1].map(rotationText), ['Sentido negativo', 'Parado', 'Sentido positivo'])
})
