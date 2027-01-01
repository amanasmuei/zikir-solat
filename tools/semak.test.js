const test = require('node:test')
const assert = require('node:assert')
const app = require('../app.json')

test('appId kekal', () => assert.strictEqual(app.app.appId, 20001))
test('skrin bulat pada grid 480', () =>
  assert.ok(app.targets.common.platforms.some((p) => p.st === 'r' && p.dw === 480)))
