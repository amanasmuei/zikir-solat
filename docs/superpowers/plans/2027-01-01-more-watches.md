# More Watches Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Run Zikir Solat on round API 4.0+ watches, round API 3.x watches and square watches.

**Architecture:** One codebase and one 480-wide layout. Support is added through `app.json` (API floor, screen platforms) and mirrored asset folders. Square support is gated on a trial build.

**Tech Stack:** Zepp OS, Zeus CLI 1.10.3, `@zeppos/zml` 0.0.50, Node `node:test`, Python with Playwright (asset generation only).

**Spec:** `docs/superpowers/specs/2027-01-01-more-watches-design.md`

## Global Constraints

- Order: Stage A (round 4.0+), then C (round 3.x), then B (square).
- One codebase, one layout grid 480 wide. No per-model pages.
- The 466 screens must match the screenshots taken before the first code change.
- API floor ships at 3.6. `target` stays 4.0 unless the build rejects it.
- `appId` is unchanged, so saved data survives an update.
- Labels: **Built** (`zeus build` succeeds), **Simulated** (every screen checked in the simulator at that size), **Tested** (used on the real watch, including an alarm firing). A size with no simulator image stays "Built".
- User-facing text, README and CHANGELOG are in Malay.
- Work on branch `lebih-jam`, not `main`.

## Build probe (2027-01-01, scratch copy, build only)

| Config | Result |
| --- | --- |
| As released (floor 4.0) | 2 packages: 466, 480 |
| Floor 3.6 | 6 packages: adds 360, 416, 454 and a second 480 |
| Floor 3.6, square platforms with `dw: 480`, `common.s` and `common.w432-s` | 10 packages: adds 390x450 (three chips) and 432x514. `tasbih.png` is resized to 390 and 432 wide, so `dw` is honoured |
| Same without `common.w432-s` | Build fails, so the folder is required |

No 320x380 package was produced at floor 3.6. Nothing here has been checked on screen.

## When the simulator cannot check something

- No square image: stop after Task 4, because the Task 5 gate cannot pass.
- Alarm, top button or crown cannot be simulated: record "not checked" in `docs/uji/peranti.md`, do not claim it in the README, and continue.

## Review Focus

1. Updating an existing install: zone, counts, qada and alarms should survive. (Task 3, step 5)
2. On 3.x with the app closed, prayer alarms should still fire and notify. (Task 3, step 5)
3. Long zone labels and prayer names on 360 and 320 wide screens should not be cut off. (Task 3, step 5; Task 5, step 4)
4. On square screens, the status bar and rounded corners should not cover the top text. (Task 5, step 2)
5. Turning the crown while wearing the watch should not add counts by accident. (Task 3, step 6)

---

### Task 1: Baseline

**Files:**
- Create: `docs/uji/peranti.md`, `docs/uji/asal-466/*.png`

**Interfaces:**
- Produces: the list of screen sizes the simulator offers, and the reference screenshots every later task compares against.

- [ ] **Step 1:** `git checkout -b lebih-jam`
- [ ] **Step 2 (needs the user):** install the Zepp OS simulator from https://docs.zepp.com/docs/guides/tools/simulator/download/ and sign in (`zeus login`).
- [ ] **Step 3:** download device images. In `docs/uji/peranti.md`, record for each of 466, 480, 454, 416, 360, 390x450, 432x514, 320x380: image name and API level, or "none".
- [ ] **Step 4:** run `zeus dev` on a 466 image. Screenshot these into `docs/uji/asal-466/`: home, set selection, niat, prayer times (top and scrolled), puasa, jejak, zone list. Expected: 8 or more PNG files.
- [ ] **Step 5:** commit, including the spec and this plan: `docs: reka bentuk, pelan dan skrin asal 466`

### Task 2: Stage A, config check and model list

**Files:**
- Create: `tools/semak.test.js`
- Modify: `package.json` (script `"test": "node --test tools/*.test.js"`), `README.md` (Status section)

**Interfaces:**
- Produces: `npm test`; README table with columns `Jam | Skrin | API | Status`, used by Tasks 3 to 5.

- [ ] **Step 1:** write `tools/semak.test.js`, which reads `app.json`:

```js
const test = require('node:test')
const assert = require('node:assert')
const app = require('../app.json')

test('appId kekal', () => assert.strictEqual(app.app.appId, 20001))
test('skrin bulat pada grid 480', () =>
  assert.ok(app.targets.common.platforms.some((p) => p.st === 'r' && p.dw === 480)))
```

- [ ] **Step 2:** run `npm test`. Expected: 2 pass (these guard existing behaviour).
- [ ] **Step 3:** run `zeus build`. Expected: a `.zab` in `dist/`.
- [ ] **Step 4:** check every screen on a 480 image. Expected: same layout as `asal-466`, nothing clipped.
- [ ] **Step 5:** add the README table with the 12 Stage A models: Active 3 Premium, Active 2 (Round), Active Max, Balance 2, Balance 3, Balance Ultra, Cheetah 2 Pro, Cheetah 2 Ultra, T-Rex 3, T-Rex 3 Pro (44mm, 48mm), T-Rex Ultra 2. Each model gets the label its size earned.
- [ ] **Step 6:** commit: `docs: senarai jam bulat API 4.0+`

### Task 3: Stage C, API floor 3.6

**Files:**
- Modify: `app.json` (`runtime.apiVersion`, `app.version` to `{ "code": 7, "name": "1.5.0" }`), `package.json` and `package-lock.json` version, `tools/semak.test.js`, `README.md` (badge, Keperluan, table), `CHANGELOG.md`

- [ ] **Step 1:** add the failing test:

```js
test('lantai API 3.6', () => {
  const { compatible, minVersion, target } = app.runtime.apiVersion
  assert.deepStrictEqual([compatible, minVersion, target], ['3.6', '3.6', '4.0'])
})
```

- [ ] **Step 2:** run `npm test`. Expected: FAIL, actual `'4.0'`.
- [ ] **Step 3:** set `compatible` and `minVersion` to `"3.6"`.
- [ ] **Step 4:** run `npm test` (all pass) and `zeus build` (succeeds).
- [ ] **Step 5:** on 3.6 or 3.7 images at 480, 454 and 416, check: every screen, entrance animations (`TEXT` alpha), button labels, prayer time download, longest zone label. Then close the app and confirm a scheduled alarm notifies. Separately, on a 466 or 480 image at API 4.0 or higher (1.4.1 needs 4.0), install 1.4.1, set zone, counts and qada, install this build, and confirm they remain.
- [ ] **Step 6:** on a crown image, count with the top button and rotate the crown. Record in `docs/uji/peranti.md` whether rotation counts. If it does, stop and ask the user whether to keep it.
- [ ] **Step 7:** if text is unreadable at 416, raise only the small sizes in `lib/widget.js` when the screen is round and `getDeviceInfo().width < 454`. Then recheck 466 against `docs/uji/asal-466/`: no visible difference apart from live time and date.
- [ ] **Step 8:** update README (3.x models: Balance, GTR 4, Cheetah Pro, Cheetah (Round), T-Rex Ultra, Falcon, each with its label) and CHANGELOG `## 1.5.0`.
- [ ] **Step 9:** commit: `v1.5.0: sokong jam bulat API 3.6`

### Task 4: Active Edge (conditional)

**Files:**
- Modify: `app.json`, `tools/semak.test.js`, `README.md`

- [ ] **Step 1:** if `peranti.md` has no 360 image at API 3.5, record "Active Edge: not checked" and skip this task.
- [ ] **Step 2:** change the floor test to `'3.5'`, see it fail, then set `compatible` and `minVersion` to `"3.5"`. Run `npm test` and `zeus build`.
- [ ] **Step 3:** on the 360 image, confirm the app launches, downloads prayer times, shows button text, notifies from an alarm and is readable. If any fails, revert Step 2.
- [ ] **Step 4:** add Active Edge to the README and commit: `Sokong Active Edge`

Bip 5 Unity (3.0) follows the same rule at the end of Task 6. The floor is global, so go to 3.0 only if Active Edge also passed, and rerun the 3.5 and 3.6 checks at the new floor.

### Task 5: Stage B trial (gate)

**Files:**
- Create: `tools/salin.py`, `assets/common.s/`, `assets/common.w432-s/`
- Modify: `app.json`, `tools/aset.py`, `tools/ikon.py`, `tools/semak.test.js`

**Interfaces:**
- Produces: `salin_aset() -> None` in `tools/salin.py`. Replaces `assets/common.s` and `assets/common.w432-s` with full copies of `assets/common.r`. Runs standalone, and `aset.py` and `ikon.py` (default output only) call it last.

- [ ] **Step 1:** add failing tests:

```js
const fs = require('node:fs')
const path = require('node:path')
const isi = (d) => fs.readdirSync(d, { recursive: true })
  .filter((f) => fs.statSync(path.join(d, f)).isFile()).sort()

test('platform segi empat', () => {
  const p = app.targets.common.platforms
  assert.ok(p.some((x) => x.st === 's' && !x.sr && x.dw === 480))
  assert.ok(p.some((x) => x.st === 's' && x.sr === 'w432' && x.dw === 480))
  assert.strictEqual(app.app._pikeCompatibled, 1)
})
for (const f of ['common.s', 'common.w432-s']) {
  test(f + ' sama dengan common.r', () => {
    const [a, b] = ['common.r', f].map((x) => path.join(__dirname, '../assets', x))
    assert.deepStrictEqual(isi(b), isi(a))
    for (const n of isi(a)) assert.ok(fs.readFileSync(path.join(a, n)).equals(fs.readFileSync(path.join(b, n))), n)
  })
}
```

- [ ] **Step 2:** run `npm test` (FAIL). Write `salin.py`, run it, add the two platforms and `_pikeCompatibled`. Run `npm test` (PASS) and `zeus build`. Open the home screen only on 390x450 and 432x514. Screenshot both into `docs/uji/`. Note whether a status bar covers the app.
- [ ] **Step 3 (gate):** the trial passes if the bead ring spans the width without clipping, and all buttons are visible and tappable. If it fails, or the build rejects `dw`, do not commit; report to the user with screenshots and revise the spec.
- [ ] **Step 4:** commit: `Cubaan skrin segi empat`

### Task 6: Stage B, square screens

**Files:**
- Create: `lib/skrin.js` (only if a status bar covers the app)
- Modify: `page/*.js`, `lib/senarai.js` as the screenshots require; `app.json` version `{ "code": 8, "name": "1.6.0" }`, `package.json`, `package-lock.json`, `README.md`, `CHANGELOG.md`

**Interfaces:**
- Consumes: `salin_aset()` from Task 5.
- Produces (if needed): `sediakanSkrin(): void` in `lib/skrin.js`, which calls `setStatusBarVisible(false)` from `@zos/ui` only when `getDeviceInfo().screenShape === SCREEN_SHAPE_SQUARE` (from `@zos/device`). Called first in every page's `build()`.

- [ ] **Step 1:** if Task 5 showed a status bar, add `sediakanSkrin()`.
- [ ] **Step 2:** check every screen on each square image. Look at sky and mosque corners, the edges of `tasbih.png`, scrolling lists, and top text against the status bar and rounded corners.
- [ ] **Step 3:** fix what is broken. Any position change must be conditional on square shape.
- [ ] **Step 4:** at 320x380 (if an image exists), check the smallest text (12 px) and longest zone label. Apply the Task 4 rule to Bip 5 Unity at floor `"3.0"`, only if Active Edge passed. Confirm the build produces a 320x380 package.
- [ ] **Step 5:** recheck 466 against `docs/uji/asal-466/`. Expected: no visible difference apart from live time and date. Run `npm test` and `zeus build`.
- [ ] **Step 6:** README table: Active 2 (Square), Bip 6, Bip Max, Active, GTS 4, Cheetah (Square), and Bip 5 Unity only if it passed. Update README "Keperluan" (no longer round only) and CHANGELOG `## 1.6.0`.
- [ ] **Step 7:** commit: `v1.6.0: sokong skrin segi empat`
