const test = require('node:test')
const assert = require('node:assert')
const app = require('../app.json')

test('appId kekal', () => assert.strictEqual(app.app.appId, 20001))
test('skrin bulat pada grid 480', () =>
  assert.ok(app.targets.common.platforms.some((p) => p.st === 'r' && p.dw === 480)))

test('lantai API 3.6', () => {
  const { compatible, minVersion, target } = app.runtime.apiVersion
  assert.deepStrictEqual([compatible, minVersion, target], ['3.6', '3.6', '4.0'])
})
