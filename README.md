# ACI VM Typer

A lightweight Chrome extension for typing text into browser-based virtual machines using simulated keyboard input.

Designed for productivity, with an Apple-inspired interface, adjustable typing speeds, continuous multiline support and a convenient pop-out window.

> **Disclaimer:** This is an independent, unofficial project. It is not affiliated with, endorsed by or maintained by ACI Learning.

## Authors

- HUMANarsonist
- Gintoki504 (co-author)

## Tutorial

New here? Read the [step-by-step tutorial](TUTORIAL.md) with screenshots for installation, single-command typing and continuous document typing.

## Features

- **VM Detection:** Detect supported embedded and pop-out ACI Learning VM pages.
- **Keyboard Input:** Transfer text through browser-level keyboard events.
- **Continuous Typing:** Automatically type multiple lines into text editors.
- **Single-Line Mode:** Type individual commands without automatically executing them.
- **Adjustable Speed:** Choose a typing delay appropriate for your environment.
- **Pop-out Window:** Use the extension in a separate, resizable window.
- **Modern Interface:** Minimalist Apple-inspired design with light and dark themes.
- **Emergency Stop:** Interrupt typing when needed.
- **Custom Icon:** Keyboard artwork in the Chrome toolbar, extension page, panel header and favicon.
- **Local Processing:** Text is processed locally without an external application server.

## Requirements

- Google Chrome 118 or newer
- A supported browser-based virtual machine
- Permission to use automated keyboard input in the target environment

## Installation

1. Download the ZIP file from the latest GitHub Release.
2. Extract the ZIP to a permanent folder.
3. Open `chrome://extensions/` in Google Chrome.
4. Enable **Developer mode**.
5. Click **Load unpacked**.
6. Select the extracted extension folder containing `manifest.json`.
7. Open the extension from the Chrome toolbar.

## Usage

### Single-line typing

1. Open your virtual machine.
2. Open ACI VM Typer.
3. Select the target VM.
4. Paste the text you want to type into the Command box.
5. Keep the typing mode on **One line — commands**.
6. Click **Type text**.
7. Focus the desired input field inside the VM during the countdown.
8. Verify the result before executing any command. Press Enter yourself.

### Continuous multiline typing

1. Open Notepad or another text editor inside the VM.
2. Paste your multiline text into the Command box.
3. Select **Continuous — Notepad / text files** as the typing mode.
4. Confirm the text-editor warning.
5. Click **Type text** and focus the editor during the countdown.
6. Wait for the typing process to finish.
7. Review and save the resulting file.

**Warning:** Continuous mode sends line breaks. Do not use it in a command shell unless you intend those line breaks to be interpreted as command input.

## Recommended Settings

For reliable typing, begin with a delay of approximately 180 ms per character (the **Stable** preset). Increase the delay if the VM drops characters or becomes unresponsive.

Actual performance depends on the browser, remote console and network conditions.

## Permissions and Privacy

The extension uses Chrome's debugging capabilities to dispatch keyboard input to a selected browser tab.

Chrome may display a notification while the extension is debugging a tab.

The extension makes no network requests and stores no command history. Settings are saved locally in Chrome storage. Clipboard access is optional and read only when you click **Paste**.

Only use the extension on systems where you have permission to automate input. Avoid transferring passwords, access tokens or other sensitive information.

## Known Limitations

- Compatibility is not guaranteed with every remote VM platform.
- Browser-level input dispatch does not guarantee that the guest operating system receives every character.
- Chrome debugger access can interfere with other debugging tools.
- The pop-out window is not guaranteed to stay above other windows.
- Keyboard mapping is primarily designed for the US layout.
- Only printable ASCII characters are supported (up to 4,000 characters per single line and 40,000 characters per document).

## Compatibility

The v0.6 release has been user-tested successfully with an ACI Learning virtual machine, including continuous multiline input into Notepad.

Testing on other platforms remains pending.

## Project Structure

```
aci-vm-typer/
├── manifest.json      Chrome extension manifest (Manifest V3)
├── background.js      Service worker: tab detection, key mapping, typing engine
├── panel.html         Side panel / pop-out window interface
├── panel.css          Interface styles
├── panel.js           Interface logic
├── lines.js           Line splitting and validation helpers
├── icons/             Extension and panel icons
├── tests/             Node.js checks run with mocked Chrome APIs
├── README.md
├── TUTORIAL.md        Step-by-step guide with screenshots
├── docs/screenshots/  Tutorial images
├── CHANGELOG.md
└── LICENSE
```

## Tests

Run the checks from the project folder:

```
node tests/check.cjs
node tests/lines.cjs
node tests/stability.cjs
```

They verify URL recognition, key mapping, invalid input handling, line helpers and keyboard event order using mocked Chrome APIs. They do not test live delivery to a VM.

## Contributing

Bug reports, feature suggestions and pull requests are welcome.

When reporting a bug, include the extension version, Chrome version, VM platform, reproduction steps and any relevant error messages. Do not include credentials or sensitive lab information.

## License

MIT. See the `LICENSE` file for details.
