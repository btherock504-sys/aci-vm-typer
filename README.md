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
