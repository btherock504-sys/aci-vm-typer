# v0.6.5 local validation

Validation date: December 28, 2026.

## Environment

- Node.js: v22.16.0.
- Chromium: 144.0.7559.96, headless, Debian GNU/Linux 13.
- Python Playwright for the UI suite. Browser extension, clipboard and target APIs are mocked.

## Passed

- Syntax checks: `panel.js`, `background.js`, `timing.js`, `lines.js`.
- `node tests/check.cjs`: supported URL/origin filtering, target listing, printable ASCII key mapping, modifiers and invalid request rejection.
- `node tests/lines.cjs`: line splitting, whitespace/newline preservation, normalization, document validation, exact comparisons and automatic/manual mode resolution.
- `node tests/stability.cjs`: keyboard event order, holds, modifier settling, burst pacing, key-up retry, failure/cancellation cleanup, focus protection and debugger detach.
- `node tests/timing.cjs`: 10 ms default base delay, range validation, retained document spacing and shared pacing estimates.
- `node tests/popout.cjs`: 360 × 340 window request, draft transfer, invalid sender/draft rejection, active-job protection and failed-window cleanup.
- `python tests/panel.py`: main/Settings navigation, draft retention, keyboard focus/Escape, automatic detection without automatic execution, explicit Start, exact submitted block text, manual line picker, text comparison, clipboard errors, invalid input, local preference persistence/migration, target selection, pop-out draft restoration, running/pending Stop behavior and absence of page JavaScript errors.
- Small-viewport layout checks: 360 × 310, 360 × 300, 320 × 280, 280 × 260 and 390 × 340. Start/Stop and Settings remain within the viewport in the tested cases; no horizontal overflow was found. At 360 × 300 and larger tested sizes, the default multiline view, including Paste/Clear and the warning, fits without scrolling the workspace. Very short or narrow windows may scroll the workspace while the actions remain separate.
- Screenshot review: light main view, dark main view, multiline view and Settings, using simulated target data.
- Source comparison with the supplied v0.6.4 ZIP: `timing.js`, `lines.js`, original four Node test files and every icon are byte-for-byte unchanged. The background worker changes only the pop-out width from 390 to 360. The manifest changes only the version from 0.6.4 to 0.6.5; permissions are unchanged.

## Not tested / not claimed

- Installation or execution as a real Chrome extension.
- Live ACI VM text delivery, missed/duplicated characters or performance.
- OS-specific browser window decorations, minimum sizes or real side-panel constraints.
- Screen-reader output or a formal accessibility audit.
- A GitHub commit, push or published release.

This is a compact-interface update. Passing mocked tests does not establish guest receipt or a guaranteed 10 ms end-to-end character rate.
