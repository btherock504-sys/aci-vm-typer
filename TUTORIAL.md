# ACI VM Typer: Step-by-Step Tutorial

This guide walks you through installing ACI VM Typer and using both typing modes.

> The screenshots below show the real extension panel with sample data. Your own VM name and tab title will be different.

![Main panel of ACI VM Typer](docs/screenshots/main-panel.webp)

---

## 1. Install the extension

1. Download `ACI-VM-Typer-v0.6.zip` from the latest GitHub Release.
2. Extract the ZIP to a folder you will keep. Do not run the extension from inside the ZIP.
3. Open Google Chrome and go to `chrome://extensions/`.
4. Turn on **Developer mode** in the top-right corner.
5. Click **Load unpacked**.
6. Select the extracted folder that contains `manifest.json`.
7. Click the puzzle-piece icon in the Chrome toolbar and pin **VM Typer** so it is easy to open.

---

## 2. Open your VM and select the target

1. Log in to ACI Learning and open your virtual machine lab in a Chrome tab.
2. Click the **VM Typer** icon in the toolbar. The side panel opens.
3. Check the **Target VM** box. It should show your lab tab, for example `ACI Skill Labs — Skill Labs | ACI Learning`.
4. If the list is empty, open the lab tab and click **Refresh**.

![Selecting the target VM](docs/screenshots/main-panel.webp)

The green dot means a supported VM tab is connected.

---

## 3. Type a single command

Use this mode when you want to type a command and run it yourself.

1. Paste your command into the **Command** box, for example `ipconfig /all`.
2. Keep **Typing mode** on **One line — commands**.
3. Click **Type text**.
4. A countdown starts. Click inside the input field of the VM window during the countdown.
5. Watch the command appear. Review it, then press **Enter** yourself.

The panel says **Type line 1** when your text has more than one line. Pick the line you want in the **Selected line** list, or use **Previous** and **Next**.

![Multiple lines and settings](docs/screenshots/lines-and-settings.webp)

---

## 4. Type a whole document in continuous mode

Use this mode for Notepad or another text editor. It types every line in one run and keeps blank lines.

1. Open Notepad or a text editor inside the VM.
2. Paste your text into the **Command** box.
3. Change **Typing mode** to **Continuous — Notepad / text files**.
4. Tick the checkbox: **I have focused a text editor, not a command shell.**
5. Click **Type entire block**.
6. Click inside the editor during the countdown.
7. Wait until the progress bar finishes, then review and save the file.

![Continuous mode with the confirmation checkbox](docs/screenshots/continuous-mode.webp)

> **Warning:** Continuous mode sends Enter for every line break. Never use it in a command shell unless you want those lines to run as commands.

---

## 5. Adjust speed if characters are dropped

Open **Settings** at the bottom of the panel.

- **Delay (ms):** how long the extension waits between keys. Start with `180`.
- **Countdown:** how many seconds you have to click into the VM. Default is `5 seconds`.
- **Presets:** `Normal` (80 ms), `Stable` (180 ms) and `Slow` (250 ms).
- **Appearance:** System, Light or Dark theme.

`Stable` is recommended. Raise the delay to `250` if the VM is slow or drops characters. The panel shows a minimum estimated time for the text you entered.

---

## 6. Use the pop-out window

Click **Pop out** in the top-right corner to move the panel into its own resizable window. This helps when the side panel covers the VM. Use one window at a time.

---

## 7. Stop typing safely

Click **■ Stop** at any time. Typing stops after the current key. You can also close the VM tab.

---

## 8. Quick checklist

- [ ] Lab tab is open in Chrome
- [ ] Target VM shows a green dot
- [ ] Command is printable ASCII only, 4,000 characters per line or 40,000 per document
- [ ] Mode matches your target: commands for a shell, continuous for a text editor
- [ ] You clicked inside the VM during the countdown
- [ ] You pressed Enter yourself in command mode

---

## Troubleshooting

| Problem | What to do |
| --- | --- |
| No ACI tab appears | Open the lab tab, then click **Refresh**. |
| Typing starts in the wrong place | Click inside the VM input field during the countdown. |
| Characters are missing | Increase the delay to 250 ms and try again. |
| **Type text** stays disabled | Check the target VM, remove unsupported characters, or tick the continuous-mode checkbox. |
| Clipboard button does not work | Allow clipboard permission, or click the box and press Ctrl+V. |
| Chrome shows a debugging notice | This is normal. The extension uses Chrome debugging to send keys. |

For more details, see the main [README](README.md) and [CHANGELOG](CHANGELOG.md).
