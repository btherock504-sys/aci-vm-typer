"""Optional local Chromium smoke test; extension APIs are mocked, not a live VM."""
from pathlib import Path
import os
import shutil
import base64
from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parents[1]
MOCK = r'''
(() => {
  window.sent = [];
  window.saved = {version:6, delay:180, countdown:3, theme:'dark'};
  window.clipboardText = 'clipboard first\n\nclipboard last\n';
  window.draft = {text:'first\nsecond', selected:1, target:'1', mode:'line'};
  window.chrome = {
    runtime:{sendMessage:async m=>{
      sent.push(m);
      if(m.type==='list')return {data:[{id:1,kind:'Embedded lab',title:'Mock lab',active:true,url:'https://labs.acilearning.com/lab/example'}]};
      if(m.type==='status'||m.type==='stop'||m.type==='start')return {data:{running:false,message:'Ready',total:0,done:0}};
      if(m.type==='popout')return {data:{id:2}};
      return {error:'Unexpected message'};
    }},
    storage:{local:{get:async()=>({settings:saved}),set:async x=>{saved=x.settings;}},session:{get:async()=>({draft}),remove:async()=>{draft=null;}}},
    permissions:{request:async()=>true}
  };
  Object.defineProperty(navigator,'clipboard',{configurable:true,value:{readText:async()=>clipboardText}});
})();
'''

def starts(page):
    return page.evaluate("sent.filter(m=>m.type==='start')")

with sync_playwright() as pw:
    executable = os.environ.get('CHROMIUM_EXECUTABLE') or shutil.which('chromium') or shutil.which('chromium-browser')
    browser = pw.chromium.launch(executable_path=executable, headless=True, args=['--no-sandbox'])
    page = browser.new_page(viewport={'width':390,'height':340})
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    # Inline the actual checked-in assets for a self-contained browser test.
    # No extension installation or network navigation is required.
    html = (ROOT / 'panel.html').read_text(encoding='utf-8')
    html = html.replace('<link rel="stylesheet" href="panel.css">', '<style>'+ (ROOT / 'panel.css').read_text(encoding='utf-8') +'</style>')
    for filename in ('icons/icon32.png', 'icons/icon128.png'):
        html = html.replace(filename, 'data:image/png;base64,'+base64.b64encode((ROOT / filename).read_bytes()).decode())
    for filename in ('timing.js','lines.js','panel.js'):
        html = html.replace('<script src="'+filename+'"></script>', '<script>'+(ROOT / filename).read_text(encoding='utf-8')+'</script>')
    html = html.replace('<body>', '<body><script>'+MOCK+'</script>', 1)
    page.set_content(html)
    expect(page.locator('#details')).to_contain_text('Embedded lab')
    expect(page.locator('#delay')).to_have_value('10')
    expect(page.locator('#countdown')).to_have_value('3')
    assert page.evaluate('saved.version') == 7
    assert page.evaluate('saved.delay') == 10
    assert page.evaluate('document.documentElement.dataset.theme') == 'dark'
    expect(page.locator('#start')).to_be_disabled()
    page.locator('#command').fill('one command')
    expect(page.locator('#detected')).to_have_text('Detected: Single line')
    expect(page.locator('#editorwarning')).to_be_hidden()
    expect(page.locator('#startlabel')).to_have_text('Type text')
    expect(page.locator('#start')).to_be_enabled()
    assert starts(page) == []  # Detection never initiates typing.
    page.locator('#start').click()
    assert starts(page)[-1]['mode'] == 'line'
    assert starts(page)[-1]['text'] == 'one command'
    assert starts(page)[-1]['confirmed'] is False
    assert starts(page)[-1]['delay'] == 10
    page.locator('#command').fill('first\n\n  last\n')
    expect(page.locator('#detected')).to_have_text('Detected: Continuous block')
    expect(page.locator('#editorwarning')).to_be_visible()
    expect(page.locator('#startlabel')).to_have_text('Type block in editor')
    expect(page.locator('#linepanel')).to_be_hidden()
    expect(page.locator('#start')).to_be_enabled()
    assert len(starts(page)) == 1
    box = page.locator('#start').bounding_box()
    assert box and box['y'] + box['height'] <= 340
    page.locator('#start').click()
    assert starts(page)[-1]['text'] == 'first\n\n  last\n'
    assert starts(page)[-1]['mode'] == 'document'
    assert starts(page)[-1]['confirmed'] is True
    assert starts(page)[-1]['delay'] == 10
    page.locator('#mode').select_option('line')
    expect(page.locator('#linepanel')).to_be_visible()
    expect(page.locator('#editorwarning')).to_be_hidden()
    page.locator('#line').select_option('2')
    page.locator('#start').click()
    assert starts(page)[-1]['text'] == '  last'
    assert starts(page)[-1]['mode'] == 'line'
    page.locator('#clear').click()
    page.locator('#command').fill('first\nsecond')
    expect(page.locator('#mode')).to_have_value('line')
    page.locator('#mode').select_option('auto')
    page.locator('#paste').click()
    expect(page.locator('#command')).to_have_value('clipboard first\n\nclipboard last\n')
    expect(page.locator('#detected')).to_have_text('Detected: Continuous block')
    expect(page.locator('#start')).to_be_enabled()
    page.locator('#settings summary').click()
    page.locator('[data-speed="180"]').click()
    expect(page.locator('#delay')).to_have_value('180')
    page.locator('[data-speed="10"]').click()
    expect(page.locator('#delay')).to_have_value('10')
    page.locator('#delay').fill('9')
    expect(page.locator('#start')).to_be_disabled()
    page.locator('#delay').fill('10')
    expect(page.locator('#start')).to_be_enabled()
    page.locator('#popout').click()
    assert page.evaluate("sent.filter(m=>m.type==='popout').at(-1).draft.mode") == 'auto'
    assert not errors, errors
    browser.close()
    print('PASS: Chromium panel with mocked APIs — auto detection, explicit Start, exact block, manual line override, clipboard, settings migration, fast preset, invalid delay, pop-out request and compact controls.')
