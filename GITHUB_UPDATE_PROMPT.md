# GitHub update prompt — v0.6.6

Update my existing ACI VM Typer GitHub repository to v0.6.6 using the attached `ACI-VM-Typer-v0.6.6-glass-ui.zip` as the source. Compare against the current repository before changing it. Apply the files inside `ACI-VM-Typer/` at the correct extension root; do not create an accidental nested extension folder.

**Release title:** v0.6.6 — Compact Glass Interface

## Changes to apply

- Restyle the compact pop-out and side panel with frosted-glass cards, translucent backgrounds, restrained cyan/blue/violet gradients, soft highlights, rounded borders and matching Settings.
- Preserve System, Light and Dark appearance choices. Keep text opaque, native dropdown menus solid, and keyboard focus/selected/disabled/Stop states clear.
- Use solid fallbacks for reduced transparency, increased contrast and missing backdrop-filter support. Support reduced motion and forced colors. Keep backgrounds static; do not add animation loops, remote assets or network calls.
- Keep the existing compact layout and 360 × 340 pop-out request. Do not move advanced settings back onto the main screen or introduce extra steps.
- Preserve automatic line-break detection, explicit user-initiated Type, the 10 ms default BASE delay, manual one-line mode, exact text preservation, editor-only block warnings, focus/keyboard/timing safeguards and pending/running Stop behavior.
- Preserve existing preferences, draft transfers, Settings navigation and verification tools. Keep icons, all runtime JavaScript and the original permission set unchanged when applying to the supplied v0.6.5 baseline.
- Update the manifest and visible version label to v0.6.6; include the revised README, test report and glass regression tests. The HTML changes only its version label; the visual work is in panel.css.

This effect is inside the extension UI. Do not claim that the native window reveals or blurs the user's desktop/VM behind it.

## Validation

```sh
node --check panel.js
node --check background.js
node --check lines.js
node --check timing.js
node tests/check.cjs
node tests/lines.cjs
node tests/stability.cjs
node tests/timing.cjs
node tests/popout.cjs
python tests/panel.py
python tests/glass.py
```

The browser suites require Python Playwright and Chromium; set `CHROMIUM_EXECUTABLE` as needed. Report missing prerequisites and failures honestly. These tests mock extension/clipboard APIs and are not real extension-installation or live ACI VM delivery tests. The unsupported-blur check simulates the fallback CSS branch, not an older browser engine. Review light/dark main and Settings screenshots at compact sizes.

Preserve unrelated files, licenses, repository configuration and newer changes. Resolve conflicts deliberately instead of blindly overwriting. Report the final diff and validation results. With repository write access and an intended branch configured, commit and push, then publish v0.6.6 with the updated ZIP. Otherwise provide the patch/commit instructions and clearly state that no publication occurred.

**Commit message:**
`feat(ui): add frosted-glass styling to compact interface`
