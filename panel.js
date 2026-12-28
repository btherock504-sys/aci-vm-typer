'use strict';
const $ = id => document.getElementById(id);
const isPopup = new URLSearchParams(location.search).has('popup');
if (isPopup) document.documentElement.classList.add('popup');
let preferredTarget = '', initialized = false, opening = false, lastExpected = null;
let tabs = [], running = false, refreshing = false, polling = false, pending = false;
let stopRequested = false, reading = false, lines = [''], selected = 0;
let settingsOpen = false, settingsReturnFocus = null;
const resolvedMode = () => resolveMode($('command').value, $('mode').value);
const docMode = () => resolvedMode() === 'document';
const chosenText = () => docMode() ? documentText($('command').value) : (lines[selected] ?? '');
const locked = () => running || pending || reading;

async function send(message) {
  const response = await chrome.runtime.sendMessage(message);
  if (!response || response.error) throw Error(response?.error || 'No extension response');
  return response.data;
}
function note(text) { $('notice').textContent = text; }
function rebuild(reset = false) {
  lines = splitLines($('command').value);
  selected = reset ? Math.max(0, lines.findIndex(validLine)) : Math.min(selected, lines.length - 1);
  $('line').replaceChildren(...lines.map((line, index) => new Option(lineLabel(line, index), index)));
  $('line').value = String(selected);
  update();
}
function update() {
  const target = tabs.find(tab => String(tab.id) === $('target').value);
  const documentMode = docMode(), text = chosenText();
  const valid = documentMode ? validDocument(text) : validLine(text), busy = locked();
  const delay = Number($('delay').value), wait = Number($('countdown').value);
  const speedValid = validDelay(delay), effective = effectiveDelay(delay);
  const hasSource = $('command').value.length > 0;
  const showLinePicker = !documentMode && lines.length > 1;

  $('details').textContent = target
    ? `${target.kind} · ${target.active ? 'Active tab' : 'Inactive tab'}\n${target.url}`
    : 'No ACI tab selected. Open an authorized lab, then refresh the target list.';
  $('target').title = target ? `${target.title}\n${target.url}` : 'Select an ACI lab or console tab';
  $('dot').classList.toggle('ready', !!target);
  $('linepanel').hidden = !showLinePicker;
  $('linepreview').hidden = !showLinePicker;
  $('docinfo').hidden = !documentMode;
  $('editorwarning').hidden = !documentMode || settingsOpen;
  $('mode').disabled = busy;
  $('detected').textContent = $('mode').value === 'line' ? 'One line · Manual'
    : !hasSource ? 'Auto detect' : documentMode ? 'Auto · Block' : 'Auto · Single line';
  $('detected').title = $('mode').value === 'line'
    ? 'Manual one-line mode. Change to Automatic in Settings.'
    : documentMode ? 'Line breaks detected. Text editors only; open Settings to change mode.'
    : 'Automatic line-break detection. Open Settings to change mode.';
  $('count').textContent = `${$('command').value.length.toLocaleString('en')} chars${lines.length > 1 ? ` · ${lines.length.toLocaleString('en')} lines` : ''}`;
  $('linecount').textContent = `Line ${selected + 1} of ${lines.length}`;
  $('preview').textContent = text || '(empty)';
  $('estimate').textContent = valid && speedValid
    ? `Minimum paced time: ${(pacedTime(text, delay, documentMode, wait) / 1000).toFixed(1)} s (including countdown, plus browser overhead).`
    : !hasSource ? 'Paste or type text to see a timing estimate.'
    : !speedValid ? 'Enter a whole-number delay from 10 to 300 ms.'
    : 'Use printable ASCII (4,000 per command or 40,000 per block).';
  $('effective').textContent = !speedValid ? 'The base delay must be a whole number from 10 to 300 ms.'
    : documentMode ? `Document base delay: ${effective} ms after key release; extra spacing for repeats, spaces and line breaks.`
    : `Command base delay: ${effective} ms after key release. Key holds and Shift settling are additional.`;

  let validation = '';
  if (!speedValid) validation = 'Set a whole-number delay from 10 to 300 ms in Settings.';
  else if (hasSource && !valid) validation = !text.trim() ? 'Enter text, or choose a nonblank line.'
    : 'Use printable ASCII only: up to 4,000 characters per command or 40,000 per block.';
  else if (hasSource && !target) validation = tabs.length ? 'Choose the target VM above.' : 'Open an ACI lab, then refresh the target list.';
  $('validation').textContent = validation;
  $('validation').hidden = !validation;
  $('delay').setAttribute('aria-invalid', String(!speedValid));
  $('command').setAttribute('aria-invalid', String(hasSource && !valid));

  $('start').disabled = !initialized || busy || settingsOpen || !target || !valid || !speedValid;
  $('stop').disabled = !running && !pending;
  for (const id of ['target', 'command', 'clear', 'paste', 'refresh', 'delay', 'countdown', 'line', 'compare', 'actual', 'compareclear']) {
    $(id).disabled = busy || (id === 'target' && !tabs.length) || (id === 'refresh' && refreshing);
  }
  $('prev').disabled = busy || selected <= 0;
  $('next').disabled = busy || selected >= lines.length - 1;
  document.querySelectorAll('[data-speed]').forEach(button => {
    button.disabled = busy;
    button.setAttribute('aria-pressed', String(Number(button.dataset.speed) === delay));
  });
  $('startlabel').textContent = pending ? 'Starting…' : running ? 'Typing…'
    : documentMode ? 'Type block in editor' : lines.length > 1 ? `Type line ${selected + 1}` : 'Type text';
  $('summaryinfo').textContent = speedValid ? `${effective} ms · ${wait}s` : 'Check speed';
  $('summaryinfo').title = speedValid ? `${effective} ms base delay · ${wait}-second focus countdown. Open Settings.` : 'Correct the delay in Settings.';
  $('popout').disabled = busy || opening || !initialized;
}

// Settings is a separate view, not a modal or a new window. Stop stays reachable.
function showSettings(open, focusId = 'settings-back') {
  if (open && !settingsOpen) settingsReturnFocus = document.activeElement;
  settingsOpen = open;
  $('typing-view').hidden = open;
  $('settings-view').hidden = !open;
  $('settings-toggle').setAttribute('aria-expanded', String(open));
  $('start').hidden = open;
  $('settings-done').hidden = !open;
  update();
  if (open) {
    const focus = $(focusId);
    (focus && !focus.disabled ? focus : $('settings-back')).focus();
  } else {
    const focus = settingsReturnFocus;
    (focus?.isConnected && !focus.disabled && focus.getClientRects().length ? focus : $('settings-toggle')).focus();
  }
}
$('settings-toggle').onclick = () => showSettings(!settingsOpen);
$('settings-back').onclick = $('settings-done').onclick = () => showSettings(false);
$('detected').onclick = () => showSettings(true, 'mode');
$('summaryinfo').onclick = () => showSettings(true, 'delay');
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && settingsOpen && !event.defaultPrevented) {
    event.preventDefault();
    showSettings(false);
  }
});

async function refresh() {
  if (refreshing || locked()) return;
  refreshing = true;
  update();
  try {
    const old = $('target').value || preferredTarget;
    const found = await send({type: 'list'});
    if (locked()) return;
    tabs = found;
    $('target').replaceChildren(...tabs.map(tab => new Option(`${tab.kind} — ${tab.title}`, tab.id)));
    if (tabs.some(tab => String(tab.id) === old)) $('target').value = old;
    else if (tabs.length > 1) {
      $('target').prepend(new Option('Choose target VM…', ''));
      $('target').value = '';
    }
    if (!tabs.length) $('target').append(new Option('Open an ACI lab, then refresh', ''));
  } catch (error) { note(error.message); }
  finally { refreshing = false; update(); }
}
async function poll() {
  if (polling) return;
  polling = true;
  try {
    const state = await send({type: 'status'});
    running = state.running;
    const message = state.message === 'Ready' ? 'Ready · Focus the VM after starting.' : state.message;
    $('status').textContent = message + (state.total ? `\n${state.done}/${state.total} keyboard sequences sent` : '');
    $('status').title = $('status').textContent;
    $('progress').max = state.total || 1;
    $('progress').value = state.done || 0;
    $('progress').hidden = !state.running && !state.total;
    update();
  } catch (error) { $('status').textContent = error.message; }
  finally { polling = false; }
}
$('refresh').onclick = refresh;
$('target').onchange = () => { preferredTarget = $('target').value; update(); };
$('command').oninput = () => { note(''); $('comparison').textContent = ''; rebuild(true); };
$('clear').onclick = () => {
  $('command').value = '';
  $('comparison').textContent = '';
  note('');
  rebuild(true);
  $('command').focus();
};
function choose(index) { selected = index; $('line').value = String(index); update(); }
$('line').onchange = () => choose(Number($('line').value));
$('prev').onclick = () => choose(selected - 1);
$('next').onclick = () => choose(selected + 1);
$('mode').onchange = update;
$('delay').oninput = update;
$('delay').onchange = saveSettings;
$('countdown').onchange = () => { update(); saveSettings(); };
document.querySelectorAll('[data-speed]').forEach(button => button.onclick = () => {
  $('delay').value = button.dataset.speed;
  update();
  saveSettings();
});
$('paste').onclick = async () => {
  if (locked()) return;
  reading = true;
  update();
  try {
    const allowed = await chrome.permissions.request({permissions: ['clipboardRead']});
    if (!allowed) throw Error('Clipboard permission declined. Click the text box and press Ctrl+V instead.');
    const text = await navigator.clipboard.readText();
    if (!text) throw Error('Clipboard contains no text.');
    if (text.length > 40000) throw Error('Clipboard exceeds 40,000 characters. Paste a smaller block.');
    $('command').value = text;
    $('comparison').textContent = '';
    note('');
    rebuild(true);
  } catch (error) { note(error.message); }
  finally { reading = false; update(); }
};
$('start').onclick = async () => {
  if (locked() || settingsOpen || $('start').disabled) return;
  const expected = chosenText(), mode = resolvedMode();
  note('');
  pending = true;
  stopRequested = false;
  update();
  try {
    // Only an explicit click starts typing. The warning and editor-specific
    // action acknowledge block mode; they do not identify the guest application.
    const state = await send({type: 'start', id: Number($('target').value), text: expected,
      mode, confirmed: mode === 'document', delay: Number($('delay').value), countdown: Number($('countdown').value)});
    running = state.running;
    lastExpected = expected;
    $('comparison').textContent = '';
    if (stopRequested) { await send({type: 'stop'}); note('Stop requested.'); }
    else note(''); // The live status below the actions shows the countdown.
  } catch (error) { note(error.message); }
  finally { pending = false; update(); void poll(); }
};
$('stop').onclick = async () => {
  if (pending) stopRequested = true;
  try { await send({type: 'stop'}); await poll(); }
  catch (error) { note(error.message); }
};
$('compare').onclick = () => {
  const expected = lastExpected ?? chosenText(), result = compareText(expected, $('actual').value);
  const basis = lastExpected !== null ? 'Last submitted text' : 'Current selected source';
  $('comparison').textContent = result.match
    ? `${basis}: exact match (${result.length} characters; newline encoding normalized).`
    : `${basis}: first difference at line ${result.line}, column ${result.column}.\nExpected: ${visibleText(result.expected)} | Received: ${visibleText(result.actual)}\nLengths: ${result.expectedLength} expected / ${result.actualLength} received\nExpected context: ${visibleText(result.expectedContext)}\nReceived context: ${visibleText(result.actualContext)}\n· = space; ↵ = line break; ⇥ = tab.`;
};
$('compareclear').onclick = () => { $('actual').value = ''; $('comparison').textContent = ''; };
$('actual').oninput = () => { $('comparison').textContent = ''; };
function applyTheme() { document.documentElement.dataset.theme = $('theme').value; }
async function saveSettings() {
  // Keep the existing storage schema, preserving v0.6.4 speed preferences.
  if (!validDelay(Number($('delay').value))) return;
  try {
    await chrome.storage.local.set({settings: {version: 7, delay: Number($('delay').value),
      countdown: Number($('countdown').value), theme: $('theme').value}});
  } catch (error) { note('Could not save settings: ' + error.message); }
}
$('theme').onchange = () => { applyTheme(); saveSettings(); };
$('popout').onclick = async () => {
  if (locked() || opening) return;
  opening = true;
  update();
  try {
    const draft = {text: $('command').value, selected, target: $('target').value, mode: $('mode').value};
    await send({type: 'popout', draft});
    note('Separate window opened. Use one workspace at a time.');
  } catch (error) { note(error.message); }
  finally { opening = false; update(); }
};
async function init() {
  $('delay').value = String(VM_TIMING.defaultDelay);
  if (isPopup) $('popout').hidden = true;
  try {
    const {settings} = await chrome.storage.local.get('settings');
    if (settings) {
      if (settings.version === 7 && validDelay(settings.delay)) $('delay').value = settings.delay;
      if ([6, 7].includes(settings.version) && [2, 3, 5, 8].includes(settings.countdown)) $('countdown').value = settings.countdown;
      if (['system', 'light', 'dark'].includes(settings.theme)) $('theme').value = settings.theme;
      if (settings.version !== 7) await saveSettings();
    }
    if (isPopup) {
      const {draft} = await chrome.storage.session.get('draft');
      await chrome.storage.session.remove('draft');
      if (draft && typeof draft.text === 'string') {
        $('command').value = draft.text.slice(0, 40000);
        preferredTarget = String(draft.target || '');
        $('mode').value = draft.mode === 'line' ? 'line' : 'auto';
        lines = splitLines($('command').value);
        selected = Math.max(0, Math.min(Number(draft.selected) || 0, lines.length - 1));
      }
    }
  } catch (error) { note(error.message); }
  applyTheme();
  initialized = true;
  rebuild(false);
  await refresh();
  void poll();
  setInterval(poll, 400);
  setInterval(refresh, 2000);
}
void init();
