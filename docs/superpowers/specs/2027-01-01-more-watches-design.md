# Design: support more watches

Status: draft, waiting for approval.

## Intent

Zikir Solat should run on more Amazfit watches than the one it was built for (Active 3 Premium, round, 466 x 466). This is the first of two projects. The second, sharing data between several watches, gets its own design.

## Goals

- Three groups of watches are supported: round on API 4.0+, square, and older watches on API 3.x.
- One codebase and one layout grid (480 wide). No per-model pages.
- The README says which models are supported, and how far each has been checked.
- The Active 3 Premium looks and behaves as it does today.

## Non-goals

- Syncing data between watches.
- Band screens, and watches below API 3.0 (Bip 5, T-Rex 2, GTR Mini, Band 7, GTR 3, GTS 3, GTS 4 mini).
- New features or a visual redesign.

## Anti-goals

- Calling a model "tested" when it has only been built or simulated.
- Breaking the current watch to fit another one.

## Constraints

- `app.json` has one target, `common`, with `{"st": "r", "dw": 480}` and API 4.0.
- All coordinates go through `px()`. Art for round screens lives in `assets/common.r` and the build scales it.
- The app has not yet run on any real watch.

## Approaches

| Option | Adds | Cost |
| --- | --- | --- |
| A. Round, API 4.0+ | 12 models at 466 or 480 px | Verification and README only |
| B. A plus square | Square models | Square build target, asset folder, layout fixes |
| C. Also API 3.x | Older models | Lower the API floor, check small screens |

Chosen: all three.

Order (a call made in this document): A, then C, then B. The conversation had suggested A then B. Checking the Zepp API reference afterwards showed C is probably much cheaper than first thought, so it moves ahead of B.

## Stage A: round, API 4.0+

Models: Active 3 Premium, Active 2 (Round), Active Max, Balance 2, Balance 3, Balance Ultra, Cheetah 2 Pro, Cheetah 2 Ultra, T-Rex 3, T-Rex 3 Pro (44 and 48 mm), T-Rex Ultra 2.

- No code change expected.
- Build, then check every screen in the simulator at 466 and 480.
- Add the model table to the README.

## Stage C: round, API 3.x

Models: Balance (3.7), GTR 4, Cheetah Pro (480), Cheetah Round and T-Rex Ultra (454), Falcon (416), all 3.6 or higher. Active Edge (360) is on 3.5 and is conditional.

Minimum API levels, from the Zepp reference:

- UI widgets, vibrator, router (including `back`), display, key events: 2.0.
- Alarm, notification, local storage, App Service: 3.0.
- Button `font` property: 3.6. `FILL_RECT` `alpha`: 3.0.
- `@zeppos/zml` base entries: 3.0. Its README also says "ZML 0.0.28 requires 3.6+".
- `alpha` on `TEXT`, used by every entrance animation: not documented. Check it in the simulator.

A floor of 3.6 avoids both open questions (button font and ZML), so ship at 3.6 first.

- Lower `compatible` and `minVersion` in `app.json` to 3.6. Keep `target` at 4.0 unless the build rejects it.
- Lower it further, for Active Edge (3.5) and Bip 5 Unity (3.0), only if the app launches, fetches prayer times and shows button text in a simulator at that level.
- Check that the App Service can still set alarms and send notifications on 3.x.
- Check readability at 416 and 360. At 360 the smallest text (18) draws at about 14 px. If it is unreadable, raise the small text sizes only where the screen is narrow.

## Stage B: square

Models: Active 2 (Square), Bip 6, Bip Max on API 4.2 and 5.0. Active, GTS 4, Cheetah (Square) on API 3.6, plus Bip 5 Unity (3.0, conditional as above).

Idea: reuse the round layout. With `{"st": "s", "dw": 480}`, a 390 x 450 screen should measure about 480 x 554 design units, so the 480 layout fits with room below. This is not proven: the Zepp docs show `dw` on square screens only in the Bip Max example.

- First step is a trial build of the home screen in the square simulator. If the idea fails, stop and revise this design before doing a separate layout.
- The trial also covers Bip Max, which needs `"_pikeCompatibled": 1` and a `{"st": "s", "sr": "w432", "dw": 480}` entry. The Zepp example uses `"dw": 432`, but that would leave a 480-wide layout 48 px too wide.
- Add the square platform entries and asset folders (`assets/common.s`, and probably `assets/common.w432-s`). Every asset folder needs images, fonts and the icon, so `tools/aset.py` and `tools/ikon.py` should write all of them.
- At 320 wide (Bip 5 Unity), size 18 text draws at 12 px. Check readability.
- Check corners that the round screen used to hide: sky, mosque silhouette, bead ring mask and scrolling lists.
- Square watches have a status bar. Hide it with `setStatusBarVisible` (`@zos/ui`, API 2.0, square only) if it covers the app.

## Physical button

Counting with the top button uses `KEY_UP`. The Zepp reference describes it as the up key on four- and five-button watches, and crown rotation on some two- and three-button watches. It says nothing about one-button watches. Tapping the screen works everywhere. The README should claim button counting only for models where it was checked, and crown rotation should be checked for accidental counts.

## How a model is labelled

| Label | Meaning |
| --- | --- |
| Built | `zeus build` succeeds for its target |
| Simulated | Every screen checked in the simulator at its screen size |
| Tested | Someone used it on the real watch, including an alarm firing |

A screen size with no simulator device image stays at "Built". No installed simulator was found on the development Mac, and the Zepp docs do not list which sizes it offers, so installing it and checking the available sizes comes first.

## Done when

Each stage builds, its screen sizes are checked in the simulator where an image exists, the 466 screens match screenshots taken before the first code change, and the README and CHANGELOG are updated. Each stage can be released on its own.

## Left to the builder

- Exact spacing adjustments on square and small screens.
- How the README table is laid out.
