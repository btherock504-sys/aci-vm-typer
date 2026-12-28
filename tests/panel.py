"""Local Chromium UI regression tests. Chrome APIs/clipboard are mocked, not a live VM.

Run: python tests/panel.py
Optional: CHROMIUM_EXECUTABLE=/path/to/chromium UI_SCREENSHOT_DIR=/tmp/previews
Assets are inlined into about:blank; no remote site or VM is contacted.
"""
from pathlib import Path
import base64
import json
import os
import shutil
from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parents[1]
MOCK = r'''
(() => {
  const setup = window.testSetup || {};
  window.sent = [];
  window.saved = setup.settings || {version:6, delay:180, countdown:3, theme:'dark'};
  window.clipboardText = 'clipboard first\n\nclipboard last\n';
  window.clipboardAllowed = true;
  window.draft = setup.draft || null;
  window.mockTabs = setup.tabs || [{id:1,kind:'Embedded lab',title:'Training VM',active:true,url:'https://labs.acilearning.com/lab/example'}];
  window.mockState = {running:false,message:'Ready',total:0,done:0};
  window.startRuns = false;
  window.holdStart = false;
  window.chrome = {
    runtime:{sendMessage:async m=>{
      sent.push(m);
      if(m.type==='list')return {data:mockTabs};
      if(m.type==='status')return {data:mockState};
      if(m.type==='stop') {
        mockState = {running:false,message:'Stopped by user',total:0,done:0};
        return {data:mockState};
      }
      if(m.type==='start') {
        if(holdStart)await new Promise(resolve=>window.releaseStart=resolve);
        if(startRuns)mockState = {running:true,message:'Click inside VM Notepad — 3s',total:m.text.length,done:0};
        return {data:mockState};
      }
      if(m.type==='popout')return {data:{id:2}};
      return {error:'Unexpected message'};
    }},
    storage:{local:{get:async()=>({settings:saved}),set:async x=>{saved=x.settings;}},session:{get:async()=>({draft}),remove:async()=>{draft=null;}}},
    permissions:{request:async()=>clipboardAllowed}
  };
  Object.defineProperty(navigator,'clipboard',{configurable:true,value:{readText:async()=>clipboardText}});
})();
'''


def source_html(setup):
    html = (ROOT / 'panel.html').read_text(encoding='utf-8')
    html = html.replace('<link rel="stylesheet" href="panel.css">', '<style>' + (ROOT / 'panel.css').read_text(encoding='utf-8') + '</style>')
    for filename in ('icons/icon32.png', 'icons/icon128.png'):
        html = html.replace(filename, 'data:image/png;base64,' + base64.b64encode((ROOT / filename).read_bytes()).decode())
    for filename in ('timing.js', 'lines.js', 'panel.js'):
        html = html.replace('<script src="' + filename + '"></script>', '<script>' + (ROOT / filename).read_text(encoding='utf-8') + '</script>')
    config = json.dumps(setup).replace('<', '\\u003c')
    return html.replace('<body>', '<body><script>window.testSetup=' + config + ';' + MOCK + '</script>', 1)


def starts(page):
    return page.evaluate("sent.filter(m=>m.type==='start')")


def on_screen(page, selector):
    box = page.locator(selector).bounding_box()
    viewport = page.viewport_size
    assert box, selector
    assert box['x'] >= -1 and box['y'] >= -1, (selector, box)
    assert box['x'] + box['width'] <= viewport['width'] + 1, (selector, box)
    assert box['y'] + box['height'] <= viewport['height'] + 1, (selector, box)


def open_settings(page):
    page.locator('#settings-toggle').click()
    expect(page.locator('#settings-view')).to_be_visible()
    expect(page.locator('#typing-view')).to_be_hidden()
    expect(page.locator('#start')).to_be_hidden()


def run():
    with sync_playwright() as pw:
        executable = os.environ.get('CHROMIUM_EXECUTABLE') or shutil.which('chromium') or shutil.which('chromium-browser')
        browser = pw.chromium.launch(executable_path=executable, headless=True, args=['--no-sandbox'])
        errors = []

        def new_page(setup=None, popup=False, size=(360, 310)):
            page = browser.new_page(viewport={'width': size[0], 'height': size[1]})
            page.on('pageerror', lambda error: errors.append(str(error)))
            html = source_html(setup or {})
            if popup:
                page.evaluate("history.replaceState(null, '', 'about:blank?popup=1')")
            page.set_content(html)
            expect(page.locator('#details')).not_to_have_text('Searching for ACI tabs…')
            return page

        page = new_page()
        # Older settings migrate to Fast while retaining countdown and theme.
        expect(page.locator('#delay')).to_have_value('10')
        expect(page.locator('#countdown')).to_have_value('3')
        assert page.evaluate('saved.version') == 7
        assert page.evaluate('saved.delay') == 10
        assert page.evaluate('document.documentElement.dataset.theme') == 'dark'
        expect(page.locator('#settings-view')).to_be_hidden()
        expect(page.locator('#mode')).to_be_hidden()
        expect(page.locator('#verify')).to_be_hidden()
        expect(page.locator('#start')).to_be_disabled()
        expect(page.locator('#progress')).to_be_hidden()
        assert page.locator('[id]').evaluate_all('(nodes)=>new Set(nodes.map(n=>n.id)).size===nodes.length')

        page.locator('#command').fill('one command')
        expect(page.locator('#detected')).to_have_text('Auto · Single line')
        expect(page.locator('#editorwarning')).to_be_hidden()
        expect(page.locator('#startlabel')).to_have_text('Type text')
        expect(page.locator('#start')).to_be_enabled()
        assert starts(page) == []  # Automatic detection does not start typing.
        page.locator('#start').click()
        first = starts(page)[-1]
        assert (first['mode'], first['text'], first['confirmed'], first['delay']) == ('line', 'one command', False, 10)

        page.locator('#command').fill('first\n\n  last\n')
        expect(page.locator('#detected')).to_have_text('Auto · Block')
        expect(page.locator('#editorwarning')).to_be_visible()
        expect(page.locator('#startlabel')).to_have_text('Type block in editor')
        expect(page.locator('#linepanel')).to_be_hidden()
        assert len(starts(page)) == 1
        on_screen(page, '#start')
        on_screen(page, '#stop')
        page.locator('#start').click()
        block = starts(page)[-1]
        assert block['text'] == 'first\n\n  last\n'
        assert block['mode'] == 'document' and block['confirmed'] is True and block['delay'] == 10

        # Settings replaces the editor; navigation and preferences never send text.
        open_settings(page)
        expect(page.locator('#settings-toggle')).to_have_attribute('aria-expanded', 'true')
        expect(page.locator('#settings-back')).to_be_focused()
        assert len(starts(page)) == 2
        page.locator('#mode').select_option('line')
        page.locator('#settings-done').click()
        expect(page.locator('#typing-view')).to_be_visible()
        expect(page.locator('#settings-toggle')).to_be_focused()
        expect(page.locator('#linepanel')).to_be_visible()
        expect(page.locator('#editorwarning')).to_be_hidden()
        expect(page.locator('#command')).to_have_value('first\n\n  last\n')
        page.locator('#line').select_option('2')
        page.locator('#start').click()
        assert starts(page)[-1]['text'] == '  last'
        assert starts(page)[-1]['mode'] == 'line'
        page.locator('#prev').click()
        expect(page.locator('#start')).to_be_disabled()  # Blank line, manual mode.
        page.locator('#next').click()
        expect(page.locator('#start')).to_be_enabled()

        # Comparison remains exact and uses the last submitted source.
        open_settings(page)
        page.locator('#verify summary').click()
        page.locator('#actual').fill('  last')
        page.locator('#compare').click()
        expect(page.locator('#comparison')).to_contain_text('Last submitted text: exact match')
        page.locator('#actual').fill(' last')
        page.locator('#compare').click()
        expect(page.locator('#comparison')).to_contain_text('first difference at line 1, column 2')
        page.locator('#compareclear').click()
        expect(page.locator('#actual')).to_have_value('')
        expect(page.locator('#comparison')).to_be_empty()
        page.locator('#settings-done').click()

        page.locator('#clear').click()
        expect(page.locator('#command')).to_be_focused()
        page.locator('#command').fill('first\nsecond')
        expect(page.locator('#mode')).to_have_value('line')
        page.locator('#detected').click()
        expect(page.locator('#mode')).to_be_focused()
        page.locator('#mode').select_option('auto')
        page.keyboard.press('Escape')
        expect(page.locator('#typing-view')).to_be_visible()
        expect(page.locator('#detected')).to_be_focused()
        page.locator('#paste').click()
        expect(page.locator('#command')).to_have_value('clipboard first\n\nclipboard last\n')
        expect(page.locator('#detected')).to_have_text('Auto · Block')

        # Speed, countdown and appearance are in Settings and persisted locally.
        page.locator('#summaryinfo').click()
        expect(page.locator('#delay')).to_be_focused()
        page.locator('[data-speed="180"]').click()
        expect(page.locator('#delay')).to_have_value('180')
        page.locator('[data-speed="10"]').click()
        expect(page.locator('#delay')).to_have_value('10')
        page.locator('[data-speed="3"]').click()
        expect(page.locator('#delay')).to_have_value('3')
        assert page.evaluate('saved.delay') == 3
        page.locator('[data-speed="10"]').click()
        page.locator('#delay').fill('2')
        expect(page.locator('#validation')).to_be_visible()
        expect(page.locator('#delay')).to_have_attribute('aria-invalid', 'true')
        page.locator('#settings-done').click()
        expect(page.locator('#start')).to_be_disabled()
        expect(page.locator('#summaryinfo')).to_have_text('Check speed')
        assert page.evaluate('saved.delay') == 10  # Invalid values are not saved.
        page.locator('#summaryinfo').click()
        page.locator('[data-speed="80"]').click()
        page.locator('#countdown').select_option('2')
        page.locator('#theme').select_option('light')
        expect(page.locator('html')).to_have_attribute('data-theme', 'light')
        assert page.evaluate('saved') == {'version': 7, 'delay': 80, 'countdown': 2, 'theme': 'light'}
        page.locator('#settings-back').click()
        expect(page.locator('#start')).to_be_enabled()
        expect(page.locator('#summaryinfo')).to_have_text('80 ms · 2s')
        page.locator('#popout').click()
        request = page.evaluate("sent.filter(m=>m.type==='popout').at(-1)")
        assert request['draft']['mode'] == 'auto'
        assert request['draft']['text'] == 'clipboard first\n\nclipboard last\n'

        # Clipboard and input failures remain visible outside Settings.
        page.evaluate('clipboardAllowed=false')
        page.locator('#paste').click()
        expect(page.locator('#notice')).to_contain_text('Clipboard permission declined')
        page.evaluate("clipboardAllowed=true; clipboardText='a'.repeat(40001)")
        page.locator('#paste').click()
        expect(page.locator('#notice')).to_contain_text('exceeds 40,000')
        page.locator('#command').fill('non-ASCII: é')
        expect(page.locator('#start')).to_be_disabled()
        expect(page.locator('#validation')).to_contain_text('printable ASCII')
        page.locator('#command').fill('')
        expect(page.locator('#validation')).to_be_hidden()
        page.close()

        # Existing v0.6.4 settings and the pop-out draft are retained.
        popup = new_page({'settings': {'version':7, 'delay':180, 'countdown':8, 'theme':'light'},
                          'draft': {'text':'first\nsecond', 'selected':1, 'target':'1', 'mode':'line'}}, popup=True)
        expect(popup.locator('#popout')).to_be_hidden()
        expect(popup.locator('#command')).to_have_value('first\nsecond')
        expect(popup.locator('#line')).to_have_value('1')
        expect(popup.locator('#mode')).to_have_value('line')
        expect(popup.locator('#delay')).to_have_value('180')
        expect(popup.locator('#countdown')).to_have_value('8')
        assert popup.evaluate('draft') is None
        assert starts(popup) == []
        popup.close()

        # Target selection is explicit when several VMs are present.
        targets = [{'id':1,'kind':'Embedded lab','title':'First','active':True,'url':'https://labs.acilearning.com/lab/1'},
                   {'id':2,'kind':'Pop-out VM','title':'Second','active':True,'url':'https://labs.acilearning.com/console/2'}]
        multi = new_page({'tabs': targets})
        multi.locator('#command').fill('example')
        expect(multi.locator('#start')).to_be_disabled()
        expect(multi.locator('#target')).to_have_value('')
        multi.locator('#target').select_option('2')
        multi.locator('#refresh').click()
        expect(multi.locator('#target')).to_have_value('2')
        expect(multi.locator('#start')).to_be_enabled()
        multi.evaluate('mockTabs=[]')
        multi.locator('#refresh').click()
        expect(multi.locator('#start')).to_be_disabled()
        expect(multi.locator('#validation')).to_contain_text('Open an ACI lab')
        multi.close()

        # A running job locks editable fields; Stop is available in Settings too.
        busy = new_page(popup=True)
        busy.locator('#command').fill('first\nsecond')
        busy.evaluate('startRuns=true')
        busy.locator('#start').click()
        expect(busy.locator('#stop')).to_be_enabled()
        expect(busy.locator('#command')).to_be_disabled()
        expect(busy.locator('#progress')).to_be_visible()
        open_settings(busy)
        for selector in ('#mode', '#delay', '#countdown', '#actual', '#compare', '[data-speed="10"]'):
            expect(busy.locator(selector)).to_be_disabled()
        on_screen(busy, '#stop')
        busy.locator('#stop').click()
        expect(busy.locator('#stop')).to_be_disabled()
        expect(busy.locator('#settings-done')).to_be_visible()
        busy.locator('#settings-done').click()
        expect(busy.locator('#start')).to_be_enabled()
        busy.close()

        # Stop while the Start request is pending is replayed after acceptance.
        pending = new_page(popup=True)
        pending.locator('#command').fill('example')
        pending.evaluate('startRuns=true; holdStart=true')
        pending.locator('#start').click()
        expect(pending.locator('#stop')).to_be_enabled()
        open_settings(pending)
        pending.locator('#stop').click()
        pending.evaluate('releaseStart()')
        pending.wait_for_function("sent.filter(m=>m.type==='stop').length===2")
        expect(pending.locator('#stop')).to_be_disabled()
        assert pending.evaluate('mockState.running') is False
        pending.close()

        # Narrow/short pop-outs: no horizontal overflow and actions stay on-screen.
        for width, height in ((360, 310), (360, 300), (320, 280), (280, 260), (390, 340), (420, 430)):
            compact = new_page(popup=True, size=(width, height))
            compact.locator('#command').fill('first\n\nlast\n')
            for selector in ('#start', '#stop', '#settings-toggle', '#editorwarning'):
                on_screen(compact, selector)
            assert compact.evaluate('document.documentElement.scrollWidth <= innerWidth')
            assert compact.locator('#typing-view').evaluate('(node)=>node.scrollWidth<=node.clientWidth')
            if width >= 420 and height >= 430:
                for selector in ('#target', '#paste', '#clear', '#detected'):
                    on_screen(compact, selector)
                assert compact.locator('#typing-view').evaluate('(node)=>node.scrollHeight<=node.clientHeight'), (width, height)
            open_settings(compact)
            for selector in ('#settings-done', '#stop', '#settings-toggle'):
                on_screen(compact, selector)
            assert compact.locator('#settings-view').evaluate('(node)=>node.scrollWidth<=node.clientWidth')
            # Every settings section can be reached without moving the pinned actions.
            compact.locator('#help summary').scroll_into_view_if_needed()
            on_screen(compact, '#settings-done')
            compact.close()

        # Save optional screenshots of the actual checked-in UI with simulated data.
        screenshot_dir = os.environ.get('UI_SCREENSHOT_DIR')
        if screenshot_dir:
            destination = Path(screenshot_dir)
            destination.mkdir(parents=True, exist_ok=True)
            preview = new_page({'settings': {'version':7, 'delay':10, 'countdown':5, 'theme':'light'}}, popup=True)
            preview.locator('#command').fill('Get-Service | Select-Object -First 5')
            preview.screenshot(path=str(destination / 'compact-light.png'))
            open_settings(preview)
            preview.locator('#theme').select_option('dark')
            preview.locator('#settings-done').click()
            preview.screenshot(path=str(destination / 'compact-dark.png'))
            preview.locator('#command').fill('Session notes\n\nConnection checked.\nReady for the next step.')
            preview.screenshot(path=str(destination / 'compact-block.png'))
            open_settings(preview)
            preview.locator('#settings-view').evaluate('(node)=>node.scrollTop=0')
            preview.screenshot(path=str(destination / 'compact-settings.png'))
            preview.close()

        assert not errors, errors
        browser.close()
        print('PASS: Chromium UI — compact layout, Settings navigation/focus/Escape, auto detection, explicit Start, exact block text, manual line selection, text verification, clipboard failures, settings persistence/migration, target selection, pop-out draft, input validation, running/pending Stop, pinned actions at five viewport sizes, no horizontal overflow or JavaScript errors. Chrome APIs are mocked; no live VM delivery tested.')


if __name__ == "__main__":
    run()
