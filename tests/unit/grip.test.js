import assert from 'node:assert/strict'
import { test } from 'node:test'
import { gripReadings, initialGrip, normalizeGrip, surfaces } from '../../src/grip.js'

test('available force is limited by powered axles rather than all four wheels', () => {
  const result = gripReadings({ front: 30, rear: 60, demand: 70 })
  assert.deepEqual(result, [
    { code: 'FWD', available: 30, usable: 30, unmet: 40, reserve: 0 },
    { code: 'RWD', available: 60, usable: 60, unmet: 10, reserve: 0 },
    { code: 'AWD', available: 90, usable: 70, unmet: 0, reserve: 20 },
  ])
})

test('a zero demand uses none of the positive limit; zero available meets no positive demand', () => {
  for (const row of gripReadings({ front: 100, rear: 100, demand: 0 })) {
    assert.equal(row.usable, 0)
    assert.equal(row.available, row.reserve)
    assert.equal(row.unmet, 0)
  }
  for (const row of gripReadings({ front: 0, rear: 0, demand: 100 })) {
    assert.equal(row.usable, 0)
    assert.equal(row.reserve, 0)
    assert.equal(row.unmet, 100)
  }
})

test('surface examples exchange the two single-axle limits without changing the combined limit', () => {
  const before = gripReadings({ ...initialGrip, ...surfaces[1] })
  const after = gripReadings({ ...initialGrip, ...surfaces[2] })
  assert.equal(before[0].available, after[1].available)
  assert.equal(before[1].available, after[0].available)
  assert.deepEqual(before[2], after[2])
})

test('invalid and fractional entries normalize to the bounded control range', () => {
  assert.deepEqual(normalizeGrip({ front: -1, rear: 110, demand: 72 }), { front: 0, rear: 100, demand: 70 })
  assert.deepEqual(normalizeGrip({ front: NaN, rear: '90', demand: Infinity }), initialGrip)
})
