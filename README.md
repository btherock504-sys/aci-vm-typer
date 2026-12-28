# ACI VM Typer v0.6.6 — Compact Glass Interface

An experimental Chrome MV3 typing utility for authorized ACI training labs. This release gives the existing compact interface a frosted-glass finish. It does not change the typing engine, permissions, storage schema or requested pop-out size.

## What's new

- **Light and dark glass:** translucent cards, static cyan/blue/violet background gradients, blurred backdrops, subtle inner highlights, rounded borders and soft shadows.
- **Matching Settings:** glass styling is applied to the existing Settings view. No extra controls were added to the main view.
- **Readable foregrounds:** text remains opaque; native dropdown options use solid backgrounds. Keyboard focus, selected speed, warnings, disabled controls and Stop remain distinguishable.
- **Accessibility fallbacks:** reduced-transparency and increased-contrast preferences remove the blur and use solid surfaces; reduced motion disables transitions; forced-color mode uses system colors. No animated backgrounds, image downloads, extra permissions, remote services or new JavaScript timers were added.
- **Same compact workflow:** the 360 × 340 pop-out request, automatic line-break detection, 10 ms default base delay, manual one-line mode, explicit Type action, editor-only block warning, Stop, draft preservation and saved preferences are unchanged.

**Scope of the glass effect:** This is styling inside the extension document. Its own gradient background supplies the color behind the translucent cards. This release does not implement a desktop-transparent native window or show the underlying VM through the pop-out.

## Everyday use

Select the target VM, paste the source, review the detected mode and click Type. Click inside the VM during the focus countdown. Speed, focus countdown, manual mode, theme, timing details, received-text verification and help remain in Settings. Back, Done or Escape returns to typing without clearing the draft. Stop remains accessible during pending or running jobs, including while Settings is open.

Appearance remains **Settings → Appearance → System / Light / Dark**. The glass treatment applies automatically to both themes; there is no new checkbox to enable it.

**Typing safety remains unchanged:** continuous blocks are for plain-text editors because existing line breaks send Enter. Detection uses source text, not the application inside the VM. A sent-event count does not prove guest receipt. The 10 ms setting is a base post-release delay, not a guaranteed end-to-end character interval. Key holds, modifier settling and document spacing still apply.

## Install or update

Extract the ZIP and use the `ACI-VM-Typer` folder containing `manifest.json`. For an existing unpacked installation, replace the files in the same extension folder and click **Reload** in `chrome://extensions`. Close old VM Typer panels/pop-outs and reopen the interface. Keep the same installed extension identity to retain its local preferences; a separately loaded copy may use different storage.

For a new unpacked installation, enable Developer mode and choose **Load unpacked**. The manifest still specifies Chrome 118 or later; this release was locally rendered and tested with Chromium 144, not Chrome 118.

## Validation

From the extension folder:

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

The browser tests require Python Playwright and Chromium. `CHROMIUM_EXECUTABLE` can point to an installed Chromium executable. `UI_SCREENSHOT_DIR` optionally saves screenshots of the actual checked-in UI using simulated VM data. The suites inline local assets into `about:blank` and mock Chrome/clipboard APIs. They do not contact a live VM.

`tests/panel.py` retains the functional regression checks; it now has a main guard so `tests/glass.py` can reuse its local page harness. The glass suite checks both themes, system/manual appearance, focus, five compact sizes per theme, Settings navigation, reduced transparency/motion, increased contrast, forced colors and the no-blur fallback declaration branch. The last check simulates that CSS branch in Chromium; it is not a separate old-browser test.

See `TEST_RESULTS.md` for the exact checks and limitations. Real extension installation, OS window transparency/decorations, formal accessibility conformance and live ACI VM text delivery/performance are not verified by these local tests.

## GitHub handoff

Use `GITHUB_UPDATE_PROMPT.md` with the ZIP to update the repository. This package is source code, not evidence of a GitHub commit, push or published release.

## CSS implementation references

- [MDN: backdrop-filter](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/backdrop-filter) — filtering behind partially transparent elements.
- [Chrome Developers: CSS prefers-reduced-transparency](https://developer.chrome.com/blog/css-prefers-reduced-transparency) — adapting surfaces to the user's reduced-transparency preference.

References checked December 28, 2026. Product behavior and local test results above are based on this package's source and executed tests, not on those external articles.

---

## Archived v0.6.5 and earlier documentation

The material below is retained from the supplied v0.6.5 ZIP. Its release-specific changes and verification statements describe those historical releases, not extra testing of v0.6.6.

# ACI VM Typer v0.6.5 — Compact pop-out & dedicated Settings

An experimental Chrome MV3 typing utility for authorized ACI training labs. This release reorganizes the interface without changing the keyboard dispatch or timing policy. The manifest still requires Chrome 118 or later.

## What's new

- **Smaller pop-out:** requests a 360 × 340 window, down from 390 × 340. Actual content space depends on browser/window decorations. The same compact interface is used in the side panel.
- **Focused main view:** target VM, source text, Paste/Clear, a detected-mode badge, and Type/Stop. The source editor uses the available space and scrolls internally for longer text.
- **Dedicated Settings view:** speed presets, custom base delay, focus countdown, manual one-line override, theme, timing estimates, text verification and help are off the main screen. Settings opens inside the existing window rather than expanding or opening another one.
- **Visible actions:** Type and Stop sit below the scrollable content. Settings replaces Type with Done; Stop remains available for a pending or running job. Back, Done or Escape returns to typing. Opening Settings does not send text or clear the draft.
- **Useful shortcuts:** click the detected-mode badge to open the mode setting, or the small speed/countdown label to open the delay setting. The line picker appears in the main view only when the manual one-line override is needed for multiline source.
- **Unchanged typing behavior:** automatic detection, the 10 ms default base delay, exact source preservation, explicit Start, the text-editor warning, keyboard safeguards and the original permission set are retained. The background worker changes only the requested pop-out width.
- **Preference compatibility:** valid v0.6.4 delay, countdown and theme settings are retained using the existing storage schema. The manual mode override remains workspace-specific, as before, and transfers with a pop-out draft. Invalid custom delays disable typing and are not saved.

## Everyday use

1. Select the correct ACI VM at the top. A single matching tab is selected automatically; multiple tabs require a selection.
2. Paste or type your source and review the mode badge. Detection uses actual line breaks, not visual wrapping or the guest application.
3. Click **Type text** for one line or **Type block in editor** for a continuous block, then click inside the VM during the countdown. Typing never starts merely because text was pasted or Settings was opened.
4. Use **Settings → Typing mode → One line — shell commands** for shell commands in multiline source. Choose the line in the main view and press Enter in the VM yourself when appropriate.
5. To check delivery, use **Settings → Verify received text**, if the VM allows copying text back. Compare uses the last text submitted from this workspace, or the current source selection before the first run.

**Safety:** Continuous blocks are for plain-text editors only: existing line breaks send Enter. The extension cannot identify the application inside the VM. A browser event count does not confirm guest receipt. The 10 ms value is only the base post-release delay; key holds, modifier settling and document spacing still apply. Stop and inspect the guest text before retrying an interrupted or incomplete run.

## Install or update

Extract the ZIP and select the `ACI-VM-Typer` folder containing `manifest.json` with **Load unpacked** on `chrome://extensions` (Developer mode enabled). For an existing unpacked installation, replace the files in the same extension folder, then click **Reload**. Close any old VM Typer panels/pop-outs and open the interface again. Disable duplicate older copies.

Existing locally saved preferences can be retained when updating the same installed extension. A separately loaded copy or different extension identity may have different storage.

## Validation

Run these five Node.js scripts from the extension folder:

```sh
node tests/check.cjs
node tests/lines.cjs
node tests/stability.cjs
node tests/timing.cjs
node tests/popout.cjs
```

The optional browser regression suite requires Python Playwright and Chromium:

```sh
python tests/panel.py
```

Set `CHROMIUM_EXECUTABLE` when Chromium is not on PATH. Set `UI_SCREENSHOT_DIR` to save the light, dark, multiline and Settings previews. The test inlines the actual checked-in assets into `about:blank` and mocks the Chrome/clipboard APIs; it does not contact a remote site or VM.

See `TEST_RESULTS.md` for the checks run for this release. Real Chrome extension installation, OS-specific window decorations, screen-reader use and live ACI VM text delivery have not been tested. Fast typing remains experimental; this UI release does not claim to resolve delivery issues on a real VM.

## GitHub handoff

`GITHUB_UPDATE_PROMPT.md` provides a repository-update prompt. This ZIP is an updated source artifact, not evidence of a commit, push or published GitHub release.

---

## Archived v0.6.4 release documentation

The following is preserved from the supplied v0.6.4 source. Its UI descriptions and validation statements refer to that earlier release, not to a separate test of v0.6.5.

# ACI VM Typer v0.6.4 — Automatic mode detection and Fast typing

Independent experimental Chrome MV3 extension for authorized ACI training labs. Requires Chrome 118+. The compact interface, custom icons, supported `/lab/` and `/console/` URLs, local-only design and existing permission set are unchanged.

## What's new

- **Automatic typing mode:** A single line uses command mode; any actual line break (LF, CRLF or CR, including a trailing newline) selects Continuous document mode. The panel updates the detected mode when text is typed, edited or pasted. Visual wrapping is not a line break. Detection never starts typing by itself.
- **One-click start:** The separate Continuous-mode confirmation checkbox is replaced by the explicitly labeled **Type block in editor** button and a visible warning beside the action. The extension detects the shape of pasted text, not which guest application is open. Continuous mode sends Enter for existing line breaks and must be used only in Notepad or another plain-text editor. Select **One line — shell commands** in the mode menu to use the line picker without sending Enter. This manual override remains selected in the current workspace until switched back to Automatic, including after editing, pasting or clearing text; it is carried into the pop-out draft.
- **Fast (10 ms):** The base post-key-release delay can be set to an integer from 10 to 300 ms for either mode, with Fast (10 ms), Normal (80 ms), Stable (180 ms) and Slow (250 ms) presets. Fast is the new default on installation and on migration from older settings. The migration preserves the v0.6.x countdown and supported theme preferences. Later v0.6.4 speed changes are saved locally.
- **Retained safeguards:** Key holds remain 40 ms, Shift settling 30 ms on each side, debugger attachment settling 500 ms, and the burst pause 300 ms after each 12 characters except the final character. Continuous mode retains 220 ms minimum space-related gaps, 550 ms minimum after a newline, and 100 ms additional separation for repeated physical keys. The 10 ms setting is a base delay, not a guaranteed 10 ms per character. The duration estimate and dispatcher use the same timing policy. Focus checks, Stop, key release cleanup and debugger detachment remain in place.
- **Exact text:** Existing blank lines, leading/trailing spaces and trailing newlines are preserved; CRLF/CR line endings are normalized to LF. No extra final Enter is appended. The verification tool still compares the source with guest text manually pasted back into the panel. Browser event counts are not guest receipt confirmation.

## Install or update

1. Extract the release ZIP. Open `chrome://extensions` in Chrome and enable Developer mode.
2. Disable any duplicate or earlier unpacked copy. Use **Load unpacked** and select the `ACI-VM-Typer` folder containing `manifest.json`, or replace the files in your existing unpacked extension and click **Reload**.
3. Open an authorized ACI lab and guest Notepad. Open VM Typer and select the target tab. Paste your source; the mode is detected automatically. Review the mode, click the appropriate Type button and focus the VM during the countdown.
4. For shell commands, choose the one-line override before starting if the source contains line breaks. Review each line and manually submit it when appropriate.
5. Verify the received text after a Fast test. If any characters are missing or duplicated, stop and use Stable or Slow. Do not blindly resend an interrupted block.

## Verification

Run these tests from the extension folder with Node.js:

```sh
node tests/check.cjs
node tests/lines.cjs
node tests/stability.cjs
node tests/timing.cjs
```

All four passed in local Node.js 22.16.0. The optional `python tests/panel.py` smoke test also passed in local headless Chromium using Python Playwright and mocked extension APIs. It checks automatic detection, exact request text, explicit Start, manual override, clipboard loading, settings migration, speed validation, pop-out request and compact controls. The test uses the checked-in assets inline and makes no network requests. It requires Python Playwright and Chromium (set `CHROMIUM_EXECUTABLE` if needed).

Live ACI VM delivery and actual Chrome extension installation were not tested. Fast typing is experimental and the original consistency issue has not been established as resolved on a real VM. The remote application cannot be identified from text alone.

---

## Historical release notes

The notes below describe older versions and their settings, not the current defaults or workflow.

# v0.6.3 — Document typing consistency and verification

This revision preserves the original interface, custom icon, supported ACI URLs, local-only design and permission set. It does not alter source text or automate shell submission.

- Continuous document mode enforces a minimum 180 ms base delay, including in the background worker. The prior 50 ms setting cannot override it. Old speed/countdown settings reset to Stable (180 ms) and 5 seconds; theme is retained if Chrome storage is retained.
- Key holds are 40 ms and Shift settling is 30 ms on each side. There is a 300 ms burst pause after every 12 characters except the final character. In document mode, spaces receive at least 220 ms separation, Enter at least 550 ms, and adjacent repeated physical keys receive another 100 ms. These are conservative engineering choices, not measured ACI delivery guarantees.
- The panel and worker share one timing policy; the displayed minimum duration excludes browser/VM processing overhead. The source editor does not visually wrap long lines.
- Verify received text: after typing, if the VM permits copying text back, copy the actual contents from guest Notepad and paste into the verification box. Compare checks against the last submitted text in this panel (or the currently selected source before the first run). It reports the first mismatch, line/column, lengths and whitespace-visible context. Only CRLF/CR versus LF encoding is normalized; no spaces, blank lines or trailing newlines are ignored. The verification text is held only in the open panel. An exact match means the pasted comparison text matches, not that the extension independently read the VM.
- Progress counts completed keyboard sequences, not confirmed guest characters. Do not blindly resend a completed or interrupted block. Use a fresh blank Notepad document for each test, with Word Wrap off and the caret at the start. Use Slow (250 ms) if differences persist. Only use continuous mode in a text editor.

Verification: four Node test scripts pass (`node tests/check.cjs`, `node tests/lines.cjs`, `node tests/stability.cjs`, `node tests/timing.cjs`). The compact panel was exercised in local Chromium with mocked extension APIs. Live ACI VM delivery, actual Chrome extension installation and remote keyboard handling were not tested. The exact cause of the original discrepancy has not been established. Older release notes below describe their respective versions, not current timings.

# v0.6.2 — Custom icon

User-supplied keyboard artwork added to the Chrome toolbar, extension management, panel header and page favicon. Compact layout, permissions and typing code retained. Chrome/OS may choose its own native window icon.

# v0.6.1 — Compact interface

The pop-out opens at 390 × 340 pixels (outer window size requested from Chrome) and remains resizable. Type and Stop, estimate, progress and status stay in a separate bottom area while the editor and settings scroll above. The side panel also keeps its actions visible. Typing behavior and permissions are unchanged.

# v0.6 — Continuous document mode

For Notepad or another plain-text editor only, paste a multiline block, choose Continuous, confirm the text-editor warning, then click Type entire block and focus the VM during countdown. Existing line breaks (including blank lines and trailing newline) send Enter; no extra final Enter is added. Never use continuous mode in a shell. The extension cannot identify the guest application. Single-line mode remains the default. Use Stable (180 ms) for reliability.

# v0.5 — Stability update

This version retains the v0.4 interface, pop-out and one-line-at-a-time input. Default speed is now Stable (180 ms) and countdown 5 seconds. Old timing preferences are not imported unless saved by v0.5; theme is retained when storage is retained. Normal is 80 ms; Slow is 250 ms. Each character has a 25 ms hold; shifted keys have 15 ms settling before key-down and after key-up; attachment settles for 500 ms; every 16 characters there is a 200 ms extra pause (except after the final character). The focus guard remains active between characters. Stop interrupts timing waits and releases attempted keys before detaching; outstanding browser calls cannot be interrupted immediately. Key-down is never retried. A failed key-up is retried once. If a character is interrupted, its delivery is uncertain: check actual guest text before retrying. No Enter is sent. Browser event acknowledgement is not guest delivery confirmation. This update does not detect black screens or repair remote display connections. No live ACI or Chrome runtime test was performed for this release. Test in Notepad before PowerShell. If the screen goes black, stop, wait for debugger detachment, and check whether manual input works; if it persists with the extension disabled, contact ACI support.

# ACI VM Typer v0.4.0
Independent experimental Chrome MV3 extension for authorized ACI training labs. Requires Chrome 118+. Based on v0.3, retaining its keyboard mapping and focus checks. Embedded `/lab/` and pop-out `/console/` tabs are supported as candidates.

## Upgrade
1. Extract the ZIP to a new folder. In chrome://extensions disable or remove earlier versions (avoid running two copies).
2. Enable Developer mode, click Load unpacked, and select the ACI-VM-Typer folder containing manifest.json. Alternatively replace your existing extension files, click Reload and reopen the panel.
3. Click the extension toolbar icon to open its side panel.

## Workflow
1. Unlock the VM and open guest Notepad for your first test. Choose the correct target tab in the panel.
2. Copy a command or a block of lines from your lab instructions. Click Paste from clipboard (optional clipboard permission; click again if focus is lost during permission prompt), or paste into the box with Ctrl+V. The button replaces the workspace with clipboard text; review it. The extension only reads clipboard on this button click; it never monitors the clipboard.
3. Choose the desired line in the dropdown or use Previous/Next. The preview shows the exact selected line. Empty lines and unsupported characters are not sent.
4. Use Normal (80 ms) and 5 seconds initially. Press Type line, then click inside the guest before the countdown ends.
5. Verify the received line. In PowerShell, press Enter yourself only when you want to submit it. Return to the panel and choose Next to send another line. No automatic line advancement or execution. A blank final line must also be entered manually if required by the exercise.
6. Stop with Stop, Chrome's debugger Cancel, or by moving focus away from the selected page/window. A keyboard event already in flight can still complete.

## Scope and privacy
US layout, printable ASCII only, 1–4000 characters per line, up to 40,000 characters in the workspace. Newline separators are used only for choosing lines; no Enter/Tab/control characters are generated. Leading/trailing spaces within a line are preserved. Typing speeds are delays, not guaranteed delivery speeds. No network requests or persistent command storage. A draft is temporarily held in Chrome session storage when opening the separate window and removed when that window loads. Settings (theme, speed and countdown) are saved locally. The panel can lose its draft when closed or reloaded. ClipboardRead is optional and requested on the Paste button. Debugger permission is broad; Chrome displays a warning and the extension attempts to detach at completion or cancellation. Scripting access is restricted to the ACI host; the top-level document focus probe cannot prove guest app focus. Dispatch counts do not prove delivery.

## Tests
Run `node tests/check.cjs` and `node tests/lines.cjs` from this folder. They verify URL recognition, key mapping, invalid input and line selection helpers using mocked Chrome APIs. The redesigned interface was tested in Chromium with mocked extension APIs; actual Chrome popup creation and live VM delivery are not verified in this build.

## Pop-out window and appearance
Click Pop out in the header to open a separate resizable Chrome window. The current command, line selection, and target are copied into it. Close the original panel if desired; the two editors are not synchronized. Start typing, then click the VM during the countdown. The window is not always on top. Settings offers System, Light and Dark appearances; normal delay is 80 ms, default countdown is 3 seconds. For the first test, use 5 seconds if more time is needed.
