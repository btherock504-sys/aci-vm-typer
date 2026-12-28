# GitHub update prompt — v0.6.5

Update my existing ACI VM Typer repository from v0.6.4 to v0.6.5 using the attached `ACI-VM-Typer-v0.6.5-compact-ui.zip` as the source. Apply the files inside its `ACI-VM-Typer` folder to the corresponding extension root; do not create an accidental nested copy.

Release title: **v0.6.5 — Compact Pop-out & Dedicated Settings**

Compare the attached files with the repository before applying changes. Preserve unrelated files, repository configuration, licenses and any newer changes. Do not overwrite conflicting changes blindly.

Required behavior:
- Use a compact 360 × 340 pop-out request and the simplified main view: target VM, text editor, Paste/Clear, detected mode, Type/Stop and status.
- Keep delay/presets, countdown, manual mode selection, appearance, timing estimates, received-text verification and help inside the dedicated Settings view.
- Preserve the draft when navigating with Settings, Back, Done or Escape. Mode/speed labels should open the related setting. Keep Stop available during pending/running jobs, including in Settings.
- Preserve automatic line-break detection, explicit user-initiated typing, the visible editor-only block warning, manual one-line mode, text preservation and all existing timing/focus/keyboard safeguards.
- Retain the 10 ms default base delay and valid v0.6.4 preferences. Do not add permissions, analytics, remote services or network destinations.
- Keep the original artwork. Update version labels, documentation and tests to v0.6.5.

Validation:
```sh
node tests/check.cjs
node tests/lines.cjs
node tests/stability.cjs
node tests/timing.cjs
node tests/popout.cjs
python tests/panel.py
```

The browser suite requires Python Playwright and Chromium. Report unavailable prerequisites or failing tests honestly. It uses mocked extension APIs; do not describe it as a real extension-installation test or live ACI VM delivery verification.

Review the final diff and report changed files and test results. With repository write access and the intended branch configured, commit and push this update, then create a v0.6.5 release with the updated ZIP attached. If access or the release target is unavailable, provide the patch/commit instructions without claiming publication occurred.

Commit message:
`feat(ui): simplify pop-out and move advanced controls to settings`
