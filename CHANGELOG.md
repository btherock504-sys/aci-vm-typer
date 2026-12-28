# Changelog

All notable changes to ACI VM Typer are documented here.

## v0.6.6 — Compact Glass Interface

- Restyled the compact pop-out and side panel with frosted-glass cards, translucent surfaces, soft cyan/blue/violet gradients and matching Settings.
- Kept System, Light and Dark appearance, opaque text, solid native dropdowns and clear focus, selected, disabled and Stop states.
- Added solid fallbacks for reduced transparency, increased contrast and missing backdrop blur. Supports reduced motion and forced colors. Static backgrounds only.
- Layout, 360 x 340 pop-out, typing behavior, safeguards, icons, runtime JavaScript and permissions are unchanged.
- Updated manifest, README, test report and glass regression tests.

## v0.6.5 — Compact Pop-out & Dedicated Settings

- Pop-out window request is now 360 × 340, down from 390 × 340.
- Main view is simplified: target VM, text editor, Paste/Clear, detected mode, Type/Stop and status.
- Delay, presets, countdown, manual mode, appearance, timing estimates, text verification and help moved to a dedicated Settings view.
- Draft is kept across Settings, Back, Done and Escape. Stop stays available for pending or running jobs.
- Typing behavior, safeguards, permissions, icons and v0.6.4 preferences are retained.
- Updated manifest, README, version labels and tests.

## v0.6.4 — Automatic Mode Detection & Fast Typing

- Automatically detect single-line and continuous text. A single line uses command mode; any real line break selects Continuous document mode.
- Removed the separate Continuous mode confirmation checkbox. The explicit Type button and the text-editor warning remain.
- Added a 10 ms default base delay for both typing modes and a new Fast (10 ms) speed preset.
- Kept manual one-line mode for shell commands as an override.
- Kept the existing UI design, custom icons, permissions, security safeguards and text verification.
- Updated the manifest, README, version labels and automated tests.

## v0.6.2 — Custom Icon

- Added a custom keyboard icon for the Chrome toolbar, extension management page, panel header and page favicon.
- Kept the compact interface, permissions and typing code from v0.6.1.

## v0.6.1 — Compact Interface

- Pop-out window now opens compact (390 × 340 pixels) and stays resizable.
- Type and Stop, estimate, progress and status stay visible while editor and settings scroll above.
- Side panel keeps its actions visible too.

## v0.6.0 — Continuous Typing

- Added continuous multiline typing mode.
- Added automatic line-break handling.
- Added support for blank lines and indentation.
- Added continuous progress tracking.
- Added a text-editor confirmation safeguard.
- Preserved single-line typing mode.

## v0.5.0 — Stability Improvements

- Improved key hold and release timing.
- Added periodic pauses during typing.
- Improved modifier key handling.
- Added additional cancellation and recovery handling.
- Introduced a slower default typing configuration.

## v0.4.0 — Interface Redesign

- Introduced an Apple-inspired interface.
- Added an independent pop-out window.
- Added light and dark themes.
- Improved layout and button organization.
- Added collapsible settings.

## v0.3.0 — Workflow Improvements

- Added clipboard paste controls.
- Added a multiline command workspace.
- Added line navigation and preview.
- Added typing speed presets.

## v0.2.0 — VM Detection

- Added embedded VM page detection.
- Improved pop-out VM detection.
- Added manual target selection.
- Improved connection diagnostics.

## v0.1.0 — Initial Prototype

- Introduced browser-level keyboard input.
- Added text entry and adjustable typing delay.
- Added countdown and emergency stop controls.

These release notes describe the versions developed during this project. They do not imply that every version was independently tested on multiple VM platforms.
