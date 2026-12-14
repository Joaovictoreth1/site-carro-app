import assert from 'node:assert/strict'
import { test } from 'node:test'
import { axes, comparisonRows, decodeLayout, findLayout, layoutLink, layouts, poweredAxes, powerPath } from '../../src/drivetrain.js'

const base = 'https://example.test/site-carro-app/'

test('the diagram and model share the same ordered axle identifiers', () => {
  assert.deepEqual(axes.map(axis => axis.id), ['front', 'rear'])
  assert(axes[0].position < 0)
  assert(axes[1].position > 0)
  assert.deepEqual(layouts.map(layout => layout.code), ['FWD', 'RWD', 'AWD'])
})

for (const [id, expected] of [['fwd', ['front']], ['rwd', ['rear']], ['awd', ['front', 'rear']]]) {
  test(id + ' connects only its motricity paths', () => {
    const layout = findLayout(id)
    assert.deepEqual(poweredAxes(layout), expected)
    assert.deepEqual(powerPath(layout).map(part => part.id), ['motor', 'transmissao', ...expected])
    assert(powerPath(layout).every(part => part.detail))
  })
}

test('comparison never turns AWD axle availability into a torque ratio', () => {
  const rows = comparisonRows(findLayout('fwd'), findLayout('awd'))
  assert.deepEqual(rows.slice(0, 2).map(({ left, right }) => [left, right]), [['Sim', 'Sim'], ['Não', 'Sim']])
  assert.deepEqual(rows.slice(2, 3).map(({ left, right }) => [left, right]), [['Dianteiro', 'Dianteiro']])
  assert.match(rows.at(-1).right, /não .*menor distância de frenagem/)
})

test('all comparison pairs transpose mechanically when swapped', () => {
  for (const left of layouts) {
    for (const right of layouts) {
      const direct = comparisonRows(left, right)
      const swapped = comparisonRows(right, left)
      assert.deepEqual(direct.map(({ label, left, right }) => ({ label, left: right, right: left })), swapped)
    }
  }
})

test('invalid and missing drivetrain query resolve to the original default', () => {
  for (const query of ['', '?tracao=', '?tracao=AWD', '?tracao=unknown']) {
    assert.equal(decodeLayout(new URL(base + query)).id, 'fwd')
  }
  assert.equal(decodeLayout(new URL(base + '?tracao=rwd')).id, 'rwd')
})

test('share link preserves deployment subdirectory and unrelated query', () => {
  const url = new URL(base + '?radius=8&tracao=fwd#notas')
  const next = layoutLink(url, 'awd')
  assert.equal(next.pathname, '/site-carro-app/')
  assert.equal(next.searchParams.get('radius'), '8')
  assert.equal(next.searchParams.get('tracao'), 'awd')
  assert.equal(next.hash, '#tracoes')
  assert.equal(url.searchParams.get('tracao'), 'fwd')
  assert.equal(url.hash, '#notas')
  assert.equal(layoutLink(next, 'invalid').searchParams.has('tracao'), false)
})
