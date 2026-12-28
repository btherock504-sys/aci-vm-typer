# ACI VM Typer v0.6.6 — Local validation

Validation date: December 28, 2026.

## Environment

- Node.js v22.16.0.
- Chromium 144.0.7559.96, headless; Debian GNU/Linux 13 (trixie).
- Python 3.13.5 with Playwright for browser tests.
- All extension/clipboard APIs and VM target data in browser tests are mocked. No live VM is contacted.

## Passed

- JavaScript syntax checks: `background.js`, `panel.js`, `lines.js`, `timing.js`.
- `node tests/check.cjs`: URL/origin recognition, target listing, printable ASCII key mappings, representative modifiers and invalid-request rejection.
- `node tests/lines.cjs`: splitting, whitespace/newline preservation, normalization, validation, exact comparison, automatic block/line detection and manual one-line override.
- `node tests/stability.cjs`: keyboard event order, key holds, modifier settling, burst pacing, key-up retry, failure/cancellation cleanup, focus guard and debugger detach.
- `node tests/timing.cjs`: 10 ms base delay, validation/clamping, retained document safeguards and pacing estimates.
- `node tests/popout.cjs`: unchanged 360 × 340 pop-out request, exact draft transfer, invalid draft/sender rejection, active-job protection and failure cleanup.
- `python tests/panel.py`: existing compact-interface functional regressions, including Settings focus/Escape/draft retention, explicit Start, exact submitted block text, manual line selection, comparison, clipboard failures, input validation, preference persistence/migration, target selection and running/pending Stop.
- `python tests/glass.py`: translucent backgrounds with opaque text, backdrop blur in both themes, opaque native options, System/Light/Dark appearance, keyboard focus, draft retention and no automatic typing on appearance/navigation changes.
- Glass layout in **five viewport sizes per theme**: 360 × 310, 360 × 300, 320 × 280, 280 × 260 and 390 × 340. Type/Stop or Done/Stop stay on-screen in the tested main and Settings states. No horizontal overflow was found. Small windows may scroll the content above the actions.
- Emulated accessibility media: reduced transparency switches the glass surfaces to opaque fills without blur; reduced motion disables transitions; increased contrast and forced colors remove blur. Functional controls remain available in the tested states.
- The no-blur fallback declaration branch was exercised by changing only its feature-query condition in the browser test harness. This is **branch simulation**, not a test on a browser lacking backdrop-filter.
- The glass suite recorded no page JavaScript errors or unexpected HTTP/HTTPS asset requests.
- Actual UI screenshots saved with simulated target data: light/dark main views, light/dark Settings and light/dark block mode. Light/dark main and Settings views were visually inspected.

## Source integrity versus the supplied v0.6.5 ZIP

- `background.js`, `panel.js`, `timing.js` and `lines.js` are byte-for-byte unchanged.
- All original five Node test files and all four PNG icons are byte-for-byte unchanged.
- The manifest changes only `version`, from `0.6.5` to `0.6.6`. No permissions, hosts, API declarations or minimum-version requirement changed.
- `panel.html` changes only the visible version label. `panel.css` implements the styling and fallback rules.
- `tests/panel.py` adds an import-safe main guard so the new `tests/glass.py` can reuse its mock harness. The original browser assertions are retained.
- README, GitHub prompt and this report were updated for the new release.

## Not tested / not claimed

- Installation/execution as a real Chrome extension, including native side-panel/window behavior.
- Live ACI VM delivery, missed/duplicated characters, throughput or a guaranteed 10 ms per-character rate.
- OS-native desktop transparency, real window decorations/minimum sizes, or performance on low-powered devices.
- Chrome 118 compatibility in an actual Chrome 118 runtime; the package retains the existing minimum version but tests ran on Chromium 144.
- Screen-reader output or formal accessibility/contrast conformance. Media emulation and visual checks are not an accessibility certification.
- A GitHub commit, push or published release.

This is a styling release. Passing mock-based tests does not verify receipt inside the guest VM.
